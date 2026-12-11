import { createSessionCookie } from "../../_lib/auth.js";
import { burnPasswordWork, hashPassword, verifyPassword } from "../../_lib/password.js";
import { isRateLimited } from "../../_lib/rate-limit.js";
import { errorResponse, isSameOrigin, json, readJson } from "../../_lib/http.js";

async function upgradeLegacyPassword(env, user, password) {
  try {
    const passwordData = await hashPassword(password, env.PASSWORD_PEPPER);
    await env.DB.prepare(
      "UPDATE users SET password_hash = ?, password_salt = ?, password_iterations = ?, password_version = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ? AND password_version = 0 AND password_hash = ? AND password_salt = ? AND password_iterations = ?"
    ).bind(
      passwordData.hash,
      passwordData.salt,
      passwordData.iterations,
      passwordData.version,
      user.id,
      user.password_hash,
      user.password_salt,
      Number(user.password_iterations)
    ).run();
  } catch (error) {
    // A failed background rehash must never prevent an otherwise valid login.
    console.error("Legacy password rehash failed.", error instanceof Error ? error.name : "unknown");
  }
}

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!isSameOrigin(request)) return errorResponse("Origin tidak valid.", 403);
  if (!env.DB || !env.SESSION_SECRET) return errorResponse("Layanan akun belum dikonfigurasi.", 503);

  const body = await readJson(request);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  if (!email || email.length > 254 || !password || Array.from(password).length > 128) {
    return errorResponse("Email atau password salah.", 401);
  }

  if (await isRateLimited(env, request, "login", email, 10, 15 * 60, {
    identityMaximum: 20,
    ipMaximum: 100
  })) {
    return errorResponse("Terlalu banyak percobaan login. Coba lagi 15 menit lagi.", 429);
  }

  const user = await env.DB.prepare(
    "SELECT id, email, display_name, password_hash, password_salt, password_iterations, password_version, email_verified_at, session_version FROM users WHERE email = ? COLLATE NOCASE LIMIT 1"
  ).bind(email).first();

  if (!user || !user.password_hash || !user.password_salt) {
    await burnPasswordWork(password, env.PASSWORD_PEPPER);
    return errorResponse("Email atau password salah.", 401);
  }

  const passwordVersion = Number(user.password_version || 0);
  if (passwordVersion === 1 && !env.PASSWORD_PEPPER) {
    return errorResponse("Layanan keamanan password belum dikonfigurasi.", 503);
  }

  const valid = await verifyPassword(
    password,
    user.password_salt,
    user.password_hash,
    Number(user.password_iterations),
    passwordVersion,
    env.PASSWORD_PEPPER
  );
  if (!valid) return errorResponse("Email atau password salah.", 401);
  if (!user.email_verified_at) {
    return json({
      ok: false,
      code: "EMAIL_NOT_VERIFIED",
      error: "Email belum diverifikasi. Cek inbox atau kirim ulang link verifikasi."
    }, 403);
  }

  // Existing v0 passwords remain valid. When the new pepper is configured,
  // upgrade them after successful authentication without delaying the login.
  if (passwordVersion === 0 && env.PASSWORD_PEPPER && typeof context.waitUntil === "function") {
    context.waitUntil(upgradeLegacyPassword(env, user, password));
  }

  const cookie = await createSessionCookie(user.id, env.SESSION_SECRET, Number(user.session_version || 0));
  return json({
    ok: true,
    user: { id: user.id, email: user.email, displayName: user.display_name }
  }, 200, { "set-cookie": cookie });
}
