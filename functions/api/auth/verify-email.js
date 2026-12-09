import { hashAuthToken } from "../../_lib/auth-tokens.js";
import { errorResponse, isSameOrigin, json, readJson } from "../../_lib/http.js";

export async function onRequestPost({ request, env }) {
  if (!isSameOrigin(request)) return errorResponse("Origin tidak valid.", 403);
  if (!env.DB) return errorResponse("Layanan akun belum dikonfigurasi.", 503);

  const body = await readJson(request);
  const token = typeof body?.token === "string" ? body.token : "";
  if (!/^[a-f0-9]{64}$/i.test(token)) return errorResponse("Link verifikasi tidak valid atau sudah kedaluwarsa.", 400);

  const tokenHash = await hashAuthToken(token);
  const now = new Date().toISOString();
  const results = await env.DB.batch([
    env.DB.prepare(
      "UPDATE users SET email_verified_at = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = (SELECT user_id FROM auth_tokens WHERE token_hash = ? AND purpose = 'email_verification' AND consumed_at IS NULL AND expires_at > ? LIMIT 1)"
    ).bind(now, tokenHash, now),
    env.DB.prepare(
      "UPDATE auth_tokens SET consumed_at = ? WHERE token_hash = ? AND purpose = 'email_verification' AND consumed_at IS NULL AND expires_at > ?"
    ).bind(now, tokenHash, now)
  ]);

  const changed = Number(results?.[0]?.meta?.changes || 0);
  if (!changed) return errorResponse("Link verifikasi tidak valid atau sudah kedaluwarsa.", 400);
  return json({ ok: true, message: "Email berhasil diverifikasi. Sekarang kamu bisa login." });
}
