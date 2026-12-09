async function digestHex(value) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function isRateLimited(env, request, scope, identity, maximum, windowSeconds) {
  if (!env.DB || !env.SESSION_SECRET) return true;
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const material = [env.SESSION_SECRET, scope, ip, identity || ""].join("|");
  const key = await digestHex(material);
  const now = Math.floor(Date.now() / (windowSeconds * 1000)) * windowSeconds;
  const expiresAt = now + windowSeconds * 2;
  await env.DB.prepare("DELETE FROM auth_rate_limits WHERE expires_at < ?").bind(now).run();

  const result = await env.DB.prepare(
    "INSERT INTO auth_rate_limits (rate_key, window_started, attempts, expires_at) VALUES (?, ?, 1, ?) " +
    "ON CONFLICT(rate_key) DO UPDATE SET " +
    "attempts = CASE WHEN auth_rate_limits.window_started < excluded.window_started THEN 1 ELSE auth_rate_limits.attempts + 1 END, " +
    "window_started = CASE WHEN auth_rate_limits.window_started < excluded.window_started THEN excluded.window_started ELSE auth_rate_limits.window_started END, " +
    "expires_at = excluded.expires_at RETURNING attempts"
  ).bind(key, now, expiresAt).first();

  return !result || Number(result.attempts) > maximum;
}
