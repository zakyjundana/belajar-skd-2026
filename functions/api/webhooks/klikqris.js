import { applyVerifiedPayment, verifyPaymentWithProvider, normalizeProviderStatus } from "../../_lib/payment.js";
import { errorResponse, json, readJson } from "../../_lib/http.js";
import { parseIdr, safeEqual } from "../../_lib/klikqris.js";

export async function onRequestPost({ request, env }) {
  if (!env.DB || !env.KLIKQRIS_API_KEY || !env.KLIKQRIS_MERCHANT_ID) {
    return errorResponse("Webhook belum dikonfigurasi.", 503);
  }

  const body = await readJson(request);
  if (!body || typeof body !== "object") return errorResponse("Payload tidak valid.");
  const payload = body.data && typeof body.data === "object" ? body.data : body;
  const orderId = typeof payload.order_id === "string" ? payload.order_id : "";
  const signature = typeof payload.signature === "string" ? payload.signature : "";
  const callbackStatus = normalizeProviderStatus(payload.status);
  if (!orderId || orderId.length > 128 || !signature || signature.length > 1024) {
    return errorResponse("Order ID atau signature tidak valid.");
  }

  const payment = await env.DB.prepare(
    "SELECT order_id, user_id, plan_code, amount_requested, amount_due, status, provider_signature FROM payments WHERE order_id = ? LIMIT 1"
  ).bind(orderId).first();
  if (!payment) return errorResponse("Transaksi tidak dikenal.", 404);
  if (!payment.provider_signature || !safeEqual(signature, payment.provider_signature)) {
    return errorResponse("Signature callback tidak cocok.", 401);
  }

  if (payment.status === "PAID" || payment.status === "EXPIRED") {
    return json({ ok: true, received: true, duplicate: true });
  }

  if (callbackStatus !== "PAID" && callbackStatus !== "EXPIRED") {
    return errorResponse("Status callback tidak dikenali.", 400);
  }

  try {
    const verification = await verifyPaymentWithProvider(env, payment);
    if (verification.status !== callbackStatus) {
      return errorResponse("Status callback belum cocok dengan status provider.", 409);
    }

    if (payload.total_amount !== undefined) {
      const callbackAmount = parseIdr(payload.total_amount);
      if (callbackAmount === null || callbackAmount !== Number(payment.amount_due)) {
        return errorResponse("Nominal callback tidak cocok.", 409);
      }
    }

    const finalStatus = await applyVerifiedPayment(env, payment, verification, body);
    return json({ ok: true, received: true, status: finalStatus });
  } catch {
    return errorResponse("Callback belum dapat diverifikasi. Silakan retry.", 503);
  }
}
