async function digestHex(value) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function incrementBucket(env, material, windowStarted, expiresAt) {
  const key = await digestHex(material);
  const result = await env.DB.prepare(
    "INSERT INTO auth_rate_limits (rate_key, window_started, attempts, expires_at) VALUES (?, ?, 1, ?) " +
    "ON CONFLICT(rate_key) DO UPDATE SET " +
    "attempts = CASE WHEN auth_rate_limits.window_started < excluded.window_started THEN 1 ELSE auth_rate_limits.attempts + 1 END, " +
    "window_started = CASE WHEN auth_rate_limits.window_started < excluded.window_started THEN excluded.window_started ELSE auth_rate_limits.window_started END, " +
    "expires_at = excluded.expires_at RETURNING attempts"
  ).bind(key, windowStarted, expiresAt).first();

  return result ? Number(result.attempts) : Number.POSITIVE_INFINITY;
}

/**
 * Applies a fixed-window limit to the exact IP+identity pair and optional
 * independent IP and identity buckets. Bucket keys are one-way digests; raw
 * email addresses and IP addresses are never stored in auth_rate_limits.
 */
export async function isRateLimited(
  env,
  request,
  scope,
  identity,
  maximum,
  windowSeconds,
  { identityMaximum, ipMaximum } = {}
) {
  if (!env.DB || !env.SESSION_SECRET) return true;
  if (!Number.isSafeInteger(maximum) || maximum < 1 ||
      !Number.isSafeInteger(windowSeconds) || windowSeconds < 1) return true;

  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const normalizedIdentity = typeof identity === "string" ? identity.trim().toLowerCase() : "";
  const windowStarted = Math.floor(Date.now() / (windowSeconds * 1000)) * windowSeconds;
  const expiresAt = windowStarted + windowSeconds * 2;

  const buckets = [{
    material: [env.SESSION_SECRET, scope, ip, normalizedIdentity].join("|"),
    maximum
  }];

  if (normalizedIdentity && Number.isSafeInteger(identityMaximum) && identityMaximum > 0) {
    buckets.push({
      material: [env.SESSION_SECRET, scope, "identity", normalizedIdentity].join("|"),
      maximum: identityMaximum
    });
  }

  if (Number.isSafeInteger(ipMaximum) && ipMaximum > 0) {
    buckets.push({
      material: [env.SESSION_SECRET, scope, "ip", ip].join("|"),
      maximum: ipMaximum
    });
  }

  try {
    await env.DB.prepare("DELETE FROM auth_rate_limits WHERE expires_at < ?").bind(windowStarted).run();

    let limited = false;
    for (const bucket of buckets) {
      const attempts = await incrementBucket(env, bucket.material, windowStarted, expiresAt);
      if (attempts > bucket.maximum) limited = true;
    }
    return limited;
  } catch {
    // Fail closed if the abuse-control store is unavailable.
    return true;
  }
}
