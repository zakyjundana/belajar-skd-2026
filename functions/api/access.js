import { getCurrentUser } from "../_lib/auth.js";
import { errorResponse, json } from "../_lib/http.js";

export async function onRequestGet({ request, env }) {
  const user = await getCurrentUser(request, env);
  if (!user) return errorResponse("Silakan login terlebih dahulu.", 401);

  const subscription = await env.DB.prepare(
    "SELECT MAX(ends_at) AS premium_until FROM subscriptions WHERE user_id = ? AND ends_at > strftime('%Y-%m-%dT%H:%M:%fZ', 'now')"
  ).bind(user.id).first();

  const premiumUntil = subscription && subscription.premium_until
    ? subscription.premium_until
    : null;

  return json({
    ok: true,
    premium: Boolean(premiumUntil),
    premiumUntil
  });
}
