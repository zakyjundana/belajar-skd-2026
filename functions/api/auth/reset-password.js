import { hashAuthToken } from "../../_lib/auth-tokens.js";
import { hashPassword, isValidNewPassword } from "../../_lib/password.js";
import { isRateLimited } from "../../_lib/rate-limit.js";
import { errorResponse, isSameOrigin, json, readJson } from "../../_lib/http.js";

export async function onRequestPost({ request, env }) {
  if (!isSameOrigin(request)) return errorResponse("Origin tidak valid.", 403);
  if (!env.DB || !env.SESSION_SECRET) return errorResponse("Layanan akun belum dikonfigurasi.", 503);
  if (!env.PASSWORD_PEPPER) return errorResponse("Layanan keamanan password belum dikonfigurasi.", 503);

  const body = await readJson(request);
  const token = typeof body?.token === "string" ? body.token : "";
  const password = typeof body?.password === "string" ? body.password : "";
  if (!/^[a-f0-9]{64}$/i.test(token)) return errorResponse("Link reset tidak valid atau sudah kedaluwarsa.", 400);
  if (!isValidNewPassword(password)) return errorResponse("Password harus minimal 15 dan maksimal 128 karakter.");
  if (await isRateLimited(env, request, "reset-password", "", 5, 3600)) {
    return errorResponse("Terlalu banyak percobaan. Coba lagi nanti.", 429);
  }

  const tokenHash = await hashAuthToken(token);
  const now = new Date().toISOString();
  const row = await env.DB.prepare(
    "SELECT user_id FROM auth_tokens WHERE token_hash = ? AND purpose = 'password_reset' AND consumed_at IS NULL AND expires_at > ? LIMIT 1"
  ).bind(tokenHash, now).first();
  if (!row) return errorResponse("Link reset tidak valid atau sudah kedaluwarsa.", 400);

  const passwordData = await hashPassword(password, env.PASSWORD_PEPPER);
  const results = await env.DB.batch([
    env.DB.prepare(
      "UPDATE users SET password_hash = ?, password_salt = ?, password_iterations = ?, password_version = ?, session_version = session_version + 1, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = (SELECT user_id FROM auth_tokens WHERE token_hash = ? AND purpose = 'password_reset' AND consumed_at IS NULL AND expires_at > ? LIMIT 1)"
    ).bind(passwordData.hash, passwordData.salt, passwordData.iterations, passwordData.version, tokenHash, now),
    env.DB.prepare(
      "UPDATE auth_tokens SET consumed_at = ? WHERE token_hash = ? AND purpose = 'password_reset' AND consumed_at IS NULL AND expires_at > ?"
    ).bind(now, tokenHash, now)
  ]);

  const changed = Number(results?.[0]?.meta?.changes || 0);
  if (!changed) return errorResponse("Link reset tidak valid atau sudah kedaluwarsa.", 400);
  return json({ ok: true, message: "Password berhasil diganti. Silakan login kembali." });
}
