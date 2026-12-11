import { clearSessionCookie, revokeCurrentSession } from "../../_lib/auth.js";
import { errorResponse, isSameOrigin, json } from "../../_lib/http.js";

export async function onRequestPost({ request, env }) {
  if (!isSameOrigin(request)) return errorResponse("Origin tidak valid.", 403);

  try {
    await revokeCurrentSession(request, env);
  } catch {
    return json(
      { ok: false, error: "Sesi belum berhasil dicabut di server. Coba lagi." },
      503,
      { "set-cookie": clearSessionCookie() }
    );
  }

  return json({ ok: true }, 200, { "set-cookie": clearSessionCookie() });
}
