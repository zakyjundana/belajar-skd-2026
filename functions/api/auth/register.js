import { emailDeliveryConfigured, sendVerificationEmail } from "../../_lib/email.js";
import { createAuthToken } from "../../_lib/auth-tokens.js";
import { hashPassword } from "../../_lib/password.js";
import { isRateLimited } from "../../_lib/rate-limit.js";
import { errorResponse, isSameOrigin, json, readJson } from "../../_lib/http.js";

const genericMessage = "Kalau alamat email bisa didaftarkan, link verifikasi akan dikirim ke inbox.";

function validEmail(value) {
  return typeof value === "string" && value.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export async function onRequestPost({ request, env }) {
  if (!isSameOrigin(request)) return errorResponse("Origin tidak valid.", 403);
  if (!env.DB || !env.SESSION_SECRET) return errorResponse("Layanan akun belum dikonfigurasi.", 503);
  if (!emailDeliveryConfigured(env)) return errorResponse("Email verifikasi belum dikonfigurasi oleh admin.", 503);

  const body = await readJson(request);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  const displayName = typeof body?.display_name === "string" ? body.display_name.trim().slice(0, 120) : null;

  if (!validEmail(email)) return errorResponse("Format email belum benar.");
  if (password.length < 12 || password.length > 128) {
    return errorResponse("Password harus 12-128 karakter.");
  }
  if (await isRateLimited(env, request, "register", email, 5, 3600)) {
    return errorResponse("Terlalu banyak percobaan. Coba lagi satu jam lagi.", 429);
  }

  let user = await env.DB.prepare(
    "SELECT id, display_name, email_verified_at FROM users WHERE email = ? COLLATE NOCASE LIMIT 1"
  ).bind(email).first();

  if (user?.email_verified_at) {
    return json({ ok: true, message: genericMessage }, 202);
  }

  if (!user) {
    const passwordData = await hashPassword(password);
    user = { id: crypto.randomUUID(), display_name: displayName };
    try {
      await env.DB.prepare(
        "INSERT INTO users (id, email, display_name, password_hash, password_salt, password_iterations) VALUES (?, ?, ?, ?, ?, ?)"
      ).bind(
        user.id, email, displayName, passwordData.hash, passwordData.salt, passwordData.iterations
      ).run();
    } catch {
      return json({ ok: true, message: genericMessage }, 202);
    }
  } else {
    const passwordData = await hashPassword(password);
    await env.DB.prepare(
      "UPDATE users SET display_name = COALESCE(display_name, ?), password_hash = ?, password_salt = ?, password_iterations = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ? AND email_verified_at IS NULL"
    ).bind(
      displayName, passwordData.hash, passwordData.salt, passwordData.iterations, user.id
    ).run();
  }

  const token = await createAuthToken(env, user.id, "email_verification", 24 * 60 * 60);
  try {
    await sendVerificationEmail(env, request, email, displayName || user.display_name, token);
  } catch {
    return errorResponse("Akun tersimpan, tetapi email verifikasi belum berhasil dikirim. Coba kirim ulang setelah konfigurasi email diperiksa.", 502);
  }

  return json({ ok: true, message: genericMessage }, 202);
}
