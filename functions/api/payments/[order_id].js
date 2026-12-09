import { getCurrentUser } from "../../_lib/auth.js";
import { verifyPaymentWithProvider, applyVerifiedPayment } from "../../_lib/payment.js";
import { errorResponse, json } from "../../_lib/http.js";

export async function onRequestGet({ request, env, params }) {
  const user = await getCurrentUser(request, env);
  if (!user) return errorResponse("Silakan login terlebih dahulu.", 401);

  const orderId = String(params.order_id || "");
  const payment = await env.DB.prepare(
    "SELECT order_id, user_id, plan_code, amount_requested, amount_due, status, provider_signature, qris_url, qris_image, direct_url, expires_at, paid_at, created_at FROM payments WHERE order_id = ? AND user_id = ? LIMIT 1"
  ).bind(orderId, user.id).first();
  if (!payment) return errorResponse("Transaksi tidak ditemukan.", 404);

  if (payment.status === "PENDING" && env.KLIKQRIS_API_KEY && env.KLIKQRIS_MERCHANT_ID) {
    try {
      const verified = await verifyPaymentWithProvider(env, payment);
      if (verified.status === "PAID" || verified.status === "EXPIRED") {
        await applyVerifiedPayment(env, payment, verified, verified.providerData);
      }
    } catch {
      // Preserve PENDING when the provider cannot be reached or verified.
    }
  }

  const latest = await env.DB.prepare(
    "SELECT p.order_id, p.plan_code, p.amount_requested, p.amount_due, p.status, p.qris_url, p.qris_image, p.direct_url, p.expires_at, p.paid_at, " +
    "EXISTS(SELECT 1 FROM payments d WHERE d.user_id = p.user_id AND d.plan_code = 'donation_once' AND d.status = 'PAID') AS donated, " +
    "(SELECT MAX(s.ends_at) FROM subscriptions s WHERE s.user_id = p.user_id AND s.ends_at > strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) AS premium_until " +
    "FROM payments p WHERE p.order_id = ? AND p.user_id = ? LIMIT 1"
  ).bind(orderId, user.id).first();

  return json({ ok: true, payment: latest });
}
