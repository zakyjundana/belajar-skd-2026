function bytesToHex(bytes) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

const TOKEN_PURPOSES = new Set(["email_verification", "password_reset"]);
const MAX_TOKEN_TTL_SECONDS = 24 * 60 * 60;

export async function hashAuthToken(token) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return bytesToHex(new Uint8Array(digest));
}

export async function createAuthToken(env, userId, purpose, expiresInSeconds) {
  if (!env?.DB || typeof userId !== "string" || !userId ||
      !TOKEN_PURPOSES.has(purpose) ||
      !Number.isSafeInteger(expiresInSeconds) ||
      expiresInSeconds < 1 || expiresInSeconds > MAX_TOKEN_TTL_SECONDS) {
    throw new TypeError("Invalid authentication token parameters.");
  }

  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  const token = bytesToHex(bytes);
  const tokenHash = await hashAuthToken(token);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + expiresInSeconds * 1000).toISOString();

  // Only the newest outstanding token for a purpose is needed. Remove old
  // consumed and expired records too, so repeated requests do not accumulate.
  await env.DB.batch([
    env.DB.prepare(
      "DELETE FROM auth_tokens WHERE user_id = ? AND purpose = ?"
    ).bind(userId, purpose),
    env.DB.prepare(
      "INSERT INTO auth_tokens (id, user_id, purpose, token_hash, expires_at) VALUES (?, ?, ?, ?, ?)"
    ).bind(crypto.randomUUID(), userId, purpose, tokenHash, expiresAt)
  ]);

  return token;
}
