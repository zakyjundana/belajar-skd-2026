import { json } from "../_lib/http.js";

export async function onRequestGet({ env }) {
  if (!env.DB) return json({ ok: false, error: "Database belum dikonfigurasi." }, 503);
  const result = await env.DB.prepare(
    "SELECT code, name, description, price_idr, duration_days FROM plans WHERE is_active = 1 ORDER BY price_idr ASC"
  ).all();
  return json({ ok: true, plans: result.results || [] });
}
