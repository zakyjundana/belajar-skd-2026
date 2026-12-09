import { clearSessionCookie } from "../../_lib/auth.js";
import { errorResponse, isSameOrigin, json } from "../../_lib/http.js";

export async function onRequestPost({ request }) {
  if (!isSameOrigin(request)) return errorResponse("Origin tidak valid.", 403);
  return json({ ok: true }, 200, { "set-cookie": clearSessionCookie() });
}
