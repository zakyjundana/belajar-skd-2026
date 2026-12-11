import { createAuthToken } from "../../_lib/auth-tokens.js";
import { emailDeliveryConfigured, sendVerificationEmail } from "../../_lib/email.js";
import { isRateLimited } from "../../_lib/rate-limit.js";
import { errorResponse, isSameOrigin, json, readJson } from "../../_lib/http.js";

const genericMessage = "Kalau akun belum terverifikasi, link baru akan dikirim ke inbox.";

function logDispatchFailure(error) {
  console.warn(
    "Verification resend dispatch failed",
    error instanceof Error ? error.name : "unknown"
  );
}

export async function onRequestPost({ request, env }) {
  if (!isSameOrigin(request)) return errorResponse("Origin tidak valid.", 403);
  if (!env.DB || !env.SESSION_SECRET || !emailDeliveryConfigured(env)) return errorResponse("Layanan email belum dikonfigurasi.", 503);

  const body = await readJson(request);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!email || email.length > 254) return errorResponse("Email belum benar.");
  if (await isRateLimited(env, request, "resend-verification", email, 3, 3600, {
    identityMaximum: 3,
    ipMaximum: 30
  })) {
    return errorResponse("Terlalu banyak permintaan. Coba lagi nanti.", 429);
  }

  const user = await env.DB.prepare(
    "SELECT id, email, display_name, email_verified_at FROM users WHERE email = ? COLLATE NOCASE LIMIT 1"
  ).bind(email).first();

  if (user && !user.email_verified_at) {
    try {
      const token = await createAuthToken(env, user.id, "email_verification", 24 * 60 * 60);
      await sendVerificationEmail(env, request, user.email, user.display_name, token);
    } catch (error) {
      logDispatchFailure(error);
    }
  }

  return json({ ok: true, message: genericMessage }, 202);
}
