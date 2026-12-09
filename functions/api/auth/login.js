import { createSessionCookie } from "../../_lib/auth.js";
import { burnPasswordWork, verifyPassword } from "../../_lib/password.js";
import { isRateLimited } from "../../_lib/rate-limit.js";
import { errorResponse, isSameOrigin, json, readJson } from "../../_lib/http.js";

export async function onRequestPost({ request, env }) {
  if (!isSameOrigin(request)) return errorResponse("Origin tidak valid.", 403);
  if (!env.DB || !env.SESSION_SECRET) return errorResponse("Layanan akun belum dikonfigurasi.", 503);

  const body = await readJson(request);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  if (!email || email.length > 254 || !password || password.length > 128) {
    return errorResponse("Email atau password salah.", 401);
  }

  if (await isRateLimited(env, request, "login", email, 10, 15 * 60)) {
    return errorResponse("Terlalu banyak percobaan login. Coba lagi 15 menit lagi.", 429);
  }

  const user = await env.DB.prepare(
    "SELECT id, email, display_name, password_hash, password_salt, password_iterations, email_verified_at, session_version FROM users WHERE email = ? COLLATE NOCASE LIMIT 1"
  ).bind(email).first();

  if (!user || !user.password_hash || !user.password_salt) {
    await burnPasswordWork(password);
    return errorResponse("Email atau password salah.", 401);
  }

  const valid = await verifyPassword(
    password, user.password_salt, user.password_hash, Number(user.password_iterations)
  );
  if (!valid) return errorResponse("Email atau password salah.", 401);
  if (!user.email_verified_at) {
    return json({
      ok: false,
      code: "EMAIL_NOT_VERIFIED",
      error: "Email belum diverifikasi. Cek inbox atau kirim ulang link verifikasi."
    }, 403);
  }

  const cookie = await createSessionCookie(user.id, env.SESSION_SECRET, Number(user.session_version || 0));
  return json({
    ok: true,
    user: { id: user.id, email: user.email, displayName: user.display_name }
  }, 200, { "set-cookie": cookie });
}
