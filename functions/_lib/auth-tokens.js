function bytesToHex(bytes) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function hashAuthToken(token) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return bytesToHex(new Uint8Array(digest));
}

export async function createAuthToken(env, userId, purpose, expiresInSeconds) {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  const token = bytesToHex(bytes);
  const tokenHash = await hashAuthToken(token);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + expiresInSeconds * 1000).toISOString();

  await env.DB.prepare(
    "DELETE FROM auth_tokens WHERE user_id = ? AND purpose = ? AND consumed_at IS NULL"
  ).bind(userId, purpose).run();

  await env.DB.prepare(
    "INSERT INTO auth_tokens (id, user_id, purpose, token_hash, expires_at) VALUES (?, ?, ?, ?, ?)"
  ).bind(crypto.randomUUID(), userId, purpose, tokenHash, expiresAt).run();

  return token;
}
