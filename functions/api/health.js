import { json } from "../_lib/http.js";

export async function onRequestGet({ env }) {
  let database = false;
  try {
    if (env.DB) {
      await env.DB.prepare("SELECT 1 AS ok").first();
      database = true;
    }
  } catch {
    database = false;
  }

  return json({
    ok: database,
    service: "belajar-skd-api",
    database,
    paymentsEnabled: env.PAYMENTS_ENABLED === "true",
    paymentMode: env.KLIKQRIS_MODE === "live" ? "live" : "sandbox"
  }, database ? 200 : 503);
}
