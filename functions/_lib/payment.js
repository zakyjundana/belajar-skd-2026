import { getKlikQrisStatus, parseIdr, safeEqual } from "./klikqris.js";

export function normalizeProviderStatus(value) {
  const status = String(value || "").toUpperCase();
  if (status === "PAID" || status === "SUCCESS") return "PAID";
  if (status === "EXPIRED") return "EXPIRED";
  if (status === "PENDING") return "PENDING";
  return "UNKNOWN";
}

/**
 * Validate a status response returned by the authenticated KlikQRIS merchant API.
 *
 * Signature recovery is deliberately opt-in and is used only by the protected
 * reconciliation endpoint when an invoice was created upstream but its first
 * response was not persisted locally. In that case, the merchant-authenticated
 * status response must also echo the originally requested amount.
 */
export function verifyPaymentData(payment, providerData, { allowSignatureRecovery = false } = {}) {
  if (!providerData || typeof providerData !== "object" ||
      providerData.order_id !== payment.order_id) {
    throw new Error("KlikQRIS order verification failed");
  }

  const providerSignature = typeof providerData.signature === "string"
    ? providerData.signature.trim()
    : "";
  if (!providerSignature) throw new Error("KlikQRIS signature is missing");

  if (payment.provider_signature) {
    if (!safeEqual(providerSignature, String(payment.provider_signature))) {
      throw new Error("KlikQRIS signature verification failed");
    }
  } else if (!allowSignatureRecovery) {
    throw new Error("Stored payment signature is missing");
  }

  const requestedAmount = parseIdr(payment.amount_requested);
  const hasProviderAmount = providerData.amount !== undefined;
  const providerAmount = hasProviderAmount ? parseIdr(providerData.amount) : null;
  if (requestedAmount === null ||
      (hasProviderAmount && (providerAmount === null || providerAmount !== requestedAmount)) ||
      (!payment.provider_signature && providerAmount !== requestedAmount)) {
    throw new Error("KlikQRIS requested amount verification failed");
  }

  const totalAmount = parseIdr(providerData.total_amount);
  if (totalAmount === null || totalAmount < requestedAmount || totalAmount > 10000000) {
    throw new Error("KlikQRIS total amount verification failed");
  }

  if (payment.amount_due !== null && typeof payment.amount_due !== "undefined") {
    const recordedTotal = parseIdr(payment.amount_due);
    if (recordedTotal === null || recordedTotal !== totalAmount) {
      throw new Error("KlikQRIS amount verification failed");
    }
  }

  const status = normalizeProviderStatus(providerData.status);
  if (status === "UNKNOWN") throw new Error("KlikQRIS status is not recognized");

  return {
    status,
    totalAmount,
    paidAt: providerData.paid_at || providerData.payment_date || null,
    providerSignature,
    providerData
  };
}

export async function verifyPaymentWithProvider(env, payment) {
  const providerData = await getKlikQrisStatus(env, payment.order_id);
  return verifyPaymentData(payment, providerData);
}

export async function applyVerifiedPayment(env, payment, verification, eventPayload) {
  const now = new Date().toISOString();
  const status = verification.status;
  if (status !== "PAID" && status !== "EXPIRED") return payment.status;

  const payloadText = JSON.stringify(eventPayload || verification.providerData || {});
  const eventSignature = String(verification.providerData.signature || payment.provider_signature || "");

  if (status === "PAID") {
    await env.DB.batch([
      env.DB.prepare(
        "UPDATE payments SET status = 'PAID', paid_at = COALESCE(paid_at, ?), provider_status_json = ?, updated_at = ? WHERE order_id = ? AND status = 'PENDING'"
      ).bind(verification.paidAt || now, JSON.stringify(verification.providerData), now, payment.order_id),
      env.DB.prepare(
        "INSERT OR IGNORE INTO subscriptions (id, user_id, payment_id, plan_code, starts_at, ends_at) " +
        "SELECT lower(hex(randomblob(16))), p.user_id, p.id, p.plan_code, " +
        "COALESCE((SELECT MAX(s.ends_at) FROM subscriptions s WHERE s.user_id = p.user_id AND s.ends_at > strftime('%Y-%m-%dT%H:%M:%fZ', 'now')), strftime('%Y-%m-%dT%H:%M:%fZ', 'now')), " +
        "strftime('%Y-%m-%dT%H:%M:%fZ', COALESCE((SELECT MAX(s.ends_at) FROM subscriptions s WHERE s.user_id = p.user_id AND s.ends_at > strftime('%Y-%m-%dT%H:%M:%fZ', 'now')), strftime('%Y-%m-%dT%H:%M:%fZ', 'now')), '+' || pl.duration_days || ' days') " +
        "FROM payments p JOIN plans pl ON pl.code = p.plan_code " +
        "WHERE p.order_id = ? AND p.status = 'PAID' AND p.plan_code <> 'donation_once' AND NOT EXISTS (SELECT 1 FROM subscriptions s WHERE s.payment_id = p.id)"
      ).bind(payment.order_id),
      env.DB.prepare(
        "INSERT OR IGNORE INTO payment_events (id, order_id, provider_status, signature, payload_json) VALUES (?, ?, ?, ?, ?)"
      ).bind(crypto.randomUUID(), payment.order_id, "PAID", eventSignature, payloadText)
    ]);
  } else {
    await env.DB.batch([
      env.DB.prepare(
        "UPDATE payments SET status = 'EXPIRED', provider_status_json = ?, updated_at = ? WHERE order_id = ? AND status = 'PENDING'"
      ).bind(JSON.stringify(verification.providerData), now, payment.order_id),
      env.DB.prepare(
        "INSERT OR IGNORE INTO payment_events (id, order_id, provider_status, signature, payload_json) VALUES (?, ?, ?, ?, ?)"
      ).bind(crypto.randomUUID(), payment.order_id, "EXPIRED", eventSignature, payloadText)
    ]);
  }

  const latest = await env.DB.prepare(
    "SELECT status FROM payments WHERE order_id = ? LIMIT 1"
  ).bind(payment.order_id).first();
  return latest ? latest.status : status;
}
