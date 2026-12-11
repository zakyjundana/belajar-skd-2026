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

  // Keep this public dependency check deliberately small. Operational
  // switches and provider mode are not needed by anonymous health probes.
  return json({
    ok: database,
    service: "belajar-skd-api",
    database
  }, database ? 200 : 503);
}
