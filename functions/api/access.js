import { getCurrentUser } from "../_lib/auth.js";
import { errorResponse, json } from "../_lib/http.js";

function donationGateEnabled(env) {
  return env.PAYMENTS_ENABLED === "true" && env.DONATION_ACCESS_GATE === "true";
}

export async function onRequestGet({ request, env }) {
  const requiresDonation = donationGateEnabled(env);
  const user = await getCurrentUser(request, env);
  if (!user) {
    return json({
      ok: false,
      authenticated: false,
      requiresDonation,
      donated: false,
      fullAccess: !requiresDonation,
      paymentEnabled: env.PAYMENTS_ENABLED === "true",
      paymentMode: env.KLIKQRIS_MODE === "live" ? "live" : "sandbox"
    }, 401);
  }

  const entitlement = await env.DB.prepare(
    "SELECT " +
    "EXISTS(SELECT 1 FROM payments WHERE user_id = ? AND plan_code = 'donation_once' AND status = 'PAID') AS donated, " +
    "(SELECT MAX(ends_at) FROM subscriptions WHERE user_id = ? AND ends_at > strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) AS premium_until"
  ).bind(user.id, user.id).first();

  const donated = Boolean(entitlement && entitlement.donated);
  const premiumUntil = entitlement && entitlement.premium_until ? entitlement.premium_until : null;
  const legacyPremium = Boolean(premiumUntil);

  return json({
    ok: true,
    authenticated: true,
    userId: user.id,
    requiresDonation,
    donated,
    legacyPremium,
    premiumUntil,
    fullAccess: !requiresDonation || donated || legacyPremium,
    paymentEnabled: env.PAYMENTS_ENABLED === "true",
    paymentMode: env.KLIKQRIS_MODE === "live" ? "live" : "sandbox"
  });
}
