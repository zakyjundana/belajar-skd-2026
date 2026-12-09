import { createSessionCookie } from "../../_lib/auth.js";
import { errorResponse, isSameOrigin, json, readJson } from "../../_lib/http.js";
import { verifyGoogleIdToken } from "../../_lib/google.js";

export async function onRequestPost({ request, env }) {
  if (!isSameOrigin(request)) return errorResponse("Origin tidak valid.", 403);
  if (!env.DB || !env.SESSION_SECRET || !env.GOOGLE_CLIENT_ID) {
    return errorResponse("Google sign-in belum dikonfigurasi.", 503);
  }

  const body = await readJson(request);
  if (!body || typeof body.credential !== "string") {
    return errorResponse("Google credential wajib diisi.");
  }

  let identity;
  try {
    identity = await verifyGoogleIdToken(body.credential, env.GOOGLE_CLIENT_ID);
  } catch (error) {
    return errorResponse(error.message || "Google sign-in gagal.", 401);
  }

  let user = await env.DB.prepare(
    "SELECT id FROM users WHERE google_sub = ? OR email = ? COLLATE NOCASE LIMIT 1"
  ).bind(identity.googleSub, identity.email).first();

  if (user) {
    await env.DB.prepare(
      "UPDATE users SET email = ?, display_name = ?, google_sub = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ?"
    ).bind(identity.email, identity.displayName, identity.googleSub, user.id).run();
  } else {
    user = { id: crypto.randomUUID() };
    await env.DB.prepare(
      "INSERT INTO users (id, email, display_name, google_sub) VALUES (?, ?, ?, ?)"
    ).bind(user.id, identity.email, identity.displayName, identity.googleSub).run();
  }

  const cookie = await createSessionCookie(user.id, env.SESSION_SECRET);
  return json({ ok: true, user: { id: user.id, email: identity.email, displayName: identity.displayName } }, 200, {
    "set-cookie": cookie
  });
}
