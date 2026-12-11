import {
  applyVerifiedPayment,
  verifyPaymentData,
  verifyPaymentWithProvider
} from "../../../_lib/payment.js";
import { getKlikQrisStatus, parseIdr, safeEqual } from "../../../_lib/klikqris.js";
import { errorResponse, json } from "../../../_lib/http.js";

const MAX_BATCH_SIZE = 20;
const MIN_AGE_MINUTES = 5;
const MAX_QRIS_TOTAL_IDR = 10000000;

function getBearerToken(request) {
  const header = request.headers.get("authorization") || "";
  const match = /^Bearer ([^\s]+)$/i.exec(header);
  return match ? match[1] : "";
}

function safeProviderSnapshot(data) {
  return JSON.stringify({
    order_id: data.order_id,
    amount: data.amount,
    total_amount: data.total_amount,
    status: data.status,
    paid_at: data.paid_at || data.payment_date || null,
    expired_at: data.expired_at || null,
    signature: data.signature
  });
}

export async function onRequestPost({ request, env }) {
  if (request.method !== "POST") {
    return errorResponse("Method tidak diizinkan.", 405, { Allow: "POST" });
  }

  const configuredSecret = env.PAYMENT_RECONCILE_SECRET;
  if (typeof configuredSecret !== "string" || configuredSecret.length < 32 || configuredSecret.length > 256) {
    return errorResponse("Rekonsiliasi belum dikonfigurasi.", 503);
  }
  const suppliedSecret = getBearerToken(request);
  if (!suppliedSecret || !safeEqual(suppliedSecret, configuredSecret)) {
    return errorResponse("Unauthorized.", 401);
  }

  // This route must never activate or run payment operations while the
  // environment-level payment switch is off.
  if (env.PAYMENTS_ENABLED !== "true") {
    return errorResponse("Rekonsiliasi pembayaran sedang dinonaktifkan.", 503);
  }
  if (!env.DB || !env.KLIKQRIS_API_KEY || !env.KLIKQRIS_MERCHANT_ID) {
    return errorResponse("Konfigurasi KlikQRIS belum lengkap.", 503);
  }

  const query = await env.DB.prepare(
    "SELECT id, order_id, user_id, plan_code, amount_requested, amount_due, status, provider_signature, qris_url, direct_url, expires_at, updated_at " +
    "FROM payments WHERE status = 'PENDING' " +
    "AND julianday(updated_at) <= julianday('now', ? ) " +
    "ORDER BY updated_at ASC LIMIT ?"
  ).bind("-" + MIN_AGE_MINUTES + " minutes", MAX_BATCH_SIZE).all();

  const candidates = Array.isArray(query?.results) ? query.results : [];
  const summary = {
    scanned: candidates.length,
    invoices_recovered: 0,
    marked_paid: 0,
    marked_expired: 0,
    still_pending: 0,
    concurrent_updates: 0,
    failed: 0,
    results: []
  };

  for (const payment of candidates) {
    const missingMetadata = !payment.provider_signature ||
      parseIdr(payment.amount_due) === null ||
      parseIdr(payment.amount_due) <= 0;

    try {
      let verification;
      if (missingMetadata) {
        const providerData = await getKlikQrisStatus(env, payment.order_id);
        verification = verifyPaymentData(payment, providerData, {
          allowSignatureRecovery: true
        });
      } else {
        verification = await verifyPaymentWithProvider(env, payment);
      }

      if (verification.status === "UNKNOWN") {
        throw new Error("Unknown provider status");
      }

      let currentPayment = payment;
      if (missingMetadata) {
        const update = await env.DB.prepare(
          "UPDATE payments SET amount_due = ?, provider_signature = ?, " +
          "qris_url = COALESCE(?, qris_url), direct_url = COALESCE(?, direct_url), " +
          "expires_at = COALESCE(?, expires_at), provider_status_json = ?, " +
          "updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') " +
          "WHERE order_id = ? AND status = 'PENDING'"
        ).bind(
          verification.totalAmount,
          verification.providerSignature,
          typeof verification.providerData.qris_url === "string" ? verification.providerData.qris_url : null,
          typeof verification.providerData.direct_url === "string" ? verification.providerData.direct_url : null,
          typeof verification.providerData.expired_at === "string" ? verification.providerData.expired_at : null,
          safeProviderSnapshot(verification.providerData),
          payment.order_id
        ).run();

        if (update?.meta?.changes === 0) {
          summary.concurrent_updates += 1;
          summary.results.push({ order_id: payment.order_id, result: "concurrent_update" });
          continue;
        }

        currentPayment = {
          ...payment,
          amount_due: verification.totalAmount,
          provider_signature: verification.providerSignature,
          qris_url: verification.providerData.qris_url || payment.qris_url,
          direct_url: verification.providerData.direct_url || payment.direct_url,
          expires_at: verification.providerData.expired_at || payment.expires_at
        };
        summary.invoices_recovered += 1;
      }

      if (verification.status === "PAID" || verification.status === "EXPIRED") {
        const finalStatus = await applyVerifiedPayment(
          env,
          currentPayment,
          verification,
          verification.providerData
        );
        if (finalStatus === "PAID") summary.marked_paid += 1;
        else if (finalStatus === "EXPIRED") summary.marked_expired += 1;
        summary.results.push({ order_id: payment.order_id, result: finalStatus.toLowerCase() });
      } else {
        summary.still_pending += 1;
        summary.results.push({
          order_id: payment.order_id,
          result: missingMetadata ? "invoice_recovered_pending" : "still_pending"
        });
      }
    } catch (error) {
      summary.failed += 1;
      summary.results.push({ order_id: payment.order_id, result: "verification_failed" });
      console.warn(
        "Payment reconciliation item failed",
        error instanceof Error ? error.name : "unknown"
      );
    }
  }

  return json({ ok: true, ...summary }, 200, { "cache-control": "no-store" });
}
