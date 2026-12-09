import { getCurrentUser } from "../../_lib/auth.js";
import { createKlikQrisInvoice, parseIdr } from "../../_lib/klikqris.js";
import { errorResponse, isSameOrigin, json, readJson } from "../../_lib/http.js";

const DONATION_PLAN = "donation_once";
const MAX_DONATION_IDR = 9999000;
const MAX_QRIS_TOTAL_IDR = 10000000;

export async function onRequestPost({ request, env }) {
  if (!isSameOrigin(request)) return errorResponse("Origin tidak valid.", 403);
  if (env.PAYMENTS_ENABLED !== "true") return errorResponse("Donasi QRIS sedang disiapkan dan belum aktif.", 503);
  if (!env.DB || !env.KLIKQRIS_API_KEY || !env.KLIKQRIS_MERCHANT_ID) {
    return errorResponse("Konfigurasi KlikQRIS belum lengkap.", 503);
  }

  const user = await getCurrentUser(request, env);
  if (!user) return errorResponse("Silakan login terlebih dahulu.", 401);

  const body = await readJson(request);
  const amount = body && typeof body.amount !== "undefined" ? parseIdr(body.amount) : null;
  if (!Number.isSafeInteger(amount) || Number(body.amount) !== amount ||
      amount < 1 || amount > MAX_DONATION_IDR) {
    return errorResponse("Masukkan nominal donasi bilangan bulat dari Rp1 sampai Rp9.999.000.");
  }

  const plan = await env.DB.prepare(
    "SELECT code, name FROM plans WHERE code = ? AND is_active = 1 LIMIT 1"
  ).bind(DONATION_PLAN).first();
  if (!plan) return errorResponse("Sistem donasi belum diaktifkan.", 503);

  const idempotencyKey = request.headers.get("Idempotency-Key") ||
    (body && typeof body.idempotency_key === "string" ? body.idempotency_key : "");
  if (!/^[A-Za-z0-9_-]{12,80}$/.test(idempotencyKey)) {
    return errorResponse("Idempotency-Key wajib diisi (12-80 karakter).");
  }

  const existing = await env.DB.prepare(
    "SELECT order_id, amount_requested, amount_due, status, qris_url, direct_url, expires_at FROM payments WHERE user_id = ? AND idempotency_key = ? LIMIT 1"
  ).bind(user.id, idempotencyKey).first();
  if (existing) {
    if (Number(existing.amount_requested) !== amount) {
      return errorResponse("Kunci transaksi ini sudah digunakan untuk nominal lain. Buat donasi baru.", 409);
    }
    return json({
      ok: true, reused: true, orderId: existing.order_id,
      amountRequested: existing.amount_requested, amountDue: existing.amount_due,
      status: existing.status, qrisUrl: existing.qris_url,
      qrisImage: existing.qris_url, directUrl: existing.direct_url,
      expiresAt: existing.expires_at
    });
  }

  const paymentId = crypto.randomUUID();
  const random = crypto.randomUUID().replace(/-/g, "").slice(0, 12).toUpperCase();
  const orderId = "BSKD-DON-" + Date.now().toString(36).toUpperCase() + "-" + random;

  await env.DB.prepare(
    "INSERT INTO payments (id, order_id, user_id, plan_code, amount_requested, idempotency_key) VALUES (?, ?, ?, ?, ?, ?)"
  ).bind(paymentId, orderId, user.id, plan.code, amount, idempotencyKey).run();

  let invoice;
  try {
    invoice = await createKlikQrisInvoice(env, {
      order_id: orderId,
      id_merchant: env.KLIKQRIS_MERCHANT_ID,
      amount,
      keterangan: "Donasi sukarela Belajar SKD 2026",
      callback_url: new URL("/api/webhooks/klikqris", new URL(request.url).origin).toString()
    });
  } catch (error) {
    const diagnostic = error && error.diagnostic
      ? error.diagnostic
      : {
          kind: error && error.name === "TimeoutError" ? "TIMEOUT" : "NETWORK_OR_PROVIDER_ERROR",
          errorName: error && typeof error.name === "string" ? error.name.slice(0, 60) : "Error"
        };
    await env.DB.prepare(
      "UPDATE payments SET status = 'FAILED', provider_create_json = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ? AND status = 'PENDING'"
    ).bind(JSON.stringify(diagnostic), paymentId).run();
    console.error("KlikQRIS invoice creation failed", JSON.stringify({ orderId, ...diagnostic }));
    return errorResponse("Tidak dapat membuat invoice QRIS. Silakan coba lagi.", 502);
  }

  const amountDue = parseIdr(invoice.total_amount);
  const qrisUrl = invoice.qris_url || invoice.qris_image || null;
  if (invoice.order_id !== orderId || !invoice.signature || amountDue === null ||
      amountDue < amount || amountDue > MAX_QRIS_TOTAL_IDR ||
      (!invoice.qris_url && !invoice.qris_image && !invoice.direct_url)) {
    await env.DB.prepare(
      "UPDATE payments SET status = 'FAILED', provider_create_json = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ?"
    ).bind(JSON.stringify({ message: "Unexpected KlikQRIS response" }), paymentId).run();
    return errorResponse("Respons invoice QRIS tidak sesuai format atau melewati batas transaksi.", 502);
  }

  await env.DB.prepare(
    "UPDATE payments SET amount_due = ?, provider_signature = ?, qris_url = ?, direct_url = ?, expires_at = ?, provider_create_json = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ?"
  ).bind(
    amountDue, String(invoice.signature), qrisUrl,
    invoice.direct_url || null, invoice.expired_at || null,
    JSON.stringify({
      order_id: invoice.order_id, amount: invoice.amount,
      total_amount: invoice.total_amount, status: invoice.status,
      expired_at: invoice.expired_at || null
    }),
    paymentId
  ).run();

  return json({
    ok: true, reused: false, orderId, amountRequested: amount,
    amountDue, status: "PENDING", qrisUrl,
    qrisImage: invoice.qris_image || qrisUrl, directUrl: invoice.direct_url || null,
    expiresAt: invoice.expired_at || null
  }, 201);
}
