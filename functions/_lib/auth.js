const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;
const SESSION_COOKIE_NAME = "bskd_session";
const SESSION_ID_PATTERN = /^[A-Za-z0-9_-]{43}$/;
const BASE64URL_PATTERN = /^[A-Za-z0-9_-]+$/;

function encodeBase64Url(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

function decodeBase64Url(value) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(normalized + "=".repeat((4 - normalized.length % 4) % 4));
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

async function sign(value, secret) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value)));
}

async function hashSessionId(sessionId) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(sessionId));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function getCookie(request, name) {
  const cookie = request.headers.get("Cookie") || "";
  const prefix = name + "=";
  const part = cookie.split(";").map((item) => item.trim()).find((item) => item.startsWith(prefix));
  return part ? part.slice(prefix.length) : null;
}

async function readSignedSession(request, secret) {
  if (!secret) return null;
  const token = getCookie(request, SESSION_COOKIE_NAME);
  if (!token || token.length > 1024) return null;

  const parts = token.split(".");
  if (parts.length !== 2 ||
      parts[0].length > 512 ||
      !BASE64URL_PATTERN.test(parts[0]) ||
      !/^[A-Za-z0-9_-]{43}$/.test(parts[1])) {
    return null;
  }

  try {
    const expectedBytes = await sign(parts[0], secret);
    const actualBytes = decodeBase64Url(parts[1]);
    if (actualBytes.length !== expectedBytes.length) return null;

    let diff = 0;
    for (let i = 0; i < actualBytes.length; i++) diff |= actualBytes[i] ^ expectedBytes[i];
    if (diff !== 0) return null;

    const payload = JSON.parse(new TextDecoder().decode(decodeBase64Url(parts[0])));
    const now = Math.floor(Date.now() / 1000);
    if (!payload || typeof payload.sub !== "string" || !payload.sub ||
        payload.sub.length > 128 ||
        !Number.isSafeInteger(payload.exp) || payload.exp <= now ||
        !Number.isSafeInteger(payload.ver) || payload.ver < 0) {
      return null;
    }

    // A missing sid is accepted only for pre-Step-04 cookies. Those cookies
    // naturally age out at the existing seven-day absolute expiry.
    if (payload.sid !== undefined &&
        (typeof payload.sid !== "string" || !SESSION_ID_PATTERN.test(payload.sid))) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

export async function createSessionCookie(userId, env, sessionVersion = 0) {
  if (!env?.DB || !env?.SESSION_SECRET) {
    throw new Error("Session storage is not configured.");
  }
  if (typeof userId !== "string" || !userId || userId.length > 128) {
    throw new TypeError("Invalid session user ID.");
  }

  const version = Number(sessionVersion) || 0;
  if (!Number.isSafeInteger(version) || version < 0) {
    throw new TypeError("Invalid session version.");
  }

  const sessionIdBytes = new Uint8Array(32);
  crypto.getRandomValues(sessionIdBytes);
  const sessionId = encodeBase64Url(sessionIdBytes);
  const sessionHash = await hashSessionId(sessionId);
  const expiresAt = new Date((Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS) * 1000).toISOString();

  // Opportunistically prune old rows so the session table does not grow forever.
  const now = new Date().toISOString();
  await env.DB.prepare(
    "DELETE FROM auth_sessions WHERE expires_at <= ? OR revoked_at IS NOT NULL"
  ).bind(now).run();

  await env.DB.prepare(
    "INSERT INTO auth_sessions (session_hash, user_id, expires_at) VALUES (?, ?, ?)"
  ).bind(sessionHash, userId, expiresAt).run();

  const payload = encodeBase64Url(new TextEncoder().encode(JSON.stringify({
    sub: userId,
    ver: version,
    sid: sessionId,
    exp: Math.floor(new Date(expiresAt).getTime() / 1000)
  })));
  const signature = encodeBase64Url(await sign(payload, env.SESSION_SECRET));

  return SESSION_COOKIE_NAME + "=" + payload + "." + signature +
    "; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=" + SESSION_TTL_SECONDS;
}

export function clearSessionCookie() {
  return SESSION_COOKIE_NAME + "=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0";
}

export async function getCurrentUser(request, env) {
  if (!env?.DB || !env?.SESSION_SECRET) return null;
  const payload = await readSignedSession(request, env.SESSION_SECRET);
  if (!payload) return null;

  try {
    if (payload.sid) {
      const sessionHash = await hashSessionId(payload.sid);
      return await env.DB.prepare(
        "SELECT u.id, u.email, u.display_name, u.email_verified_at, u.session_version FROM users u INNER JOIN auth_sessions s ON s.user_id = u.id WHERE u.id = ? AND s.session_hash = ? AND s.revoked_at IS NULL AND s.expires_at > ? AND u.email_verified_at IS NOT NULL AND u.session_version = ? LIMIT 1"
      ).bind(
        payload.sub,
        sessionHash,
        new Date().toISOString(),
        payload.ver
      ).first();
    }

    // Backward compatibility for signed cookies issued before server-side
    // session records existed. They remain bounded by their original expiry.
    return await env.DB.prepare(
      "SELECT id, email, display_name, email_verified_at, session_version FROM users WHERE id = ? AND email_verified_at IS NOT NULL AND session_version = ? LIMIT 1"
    ).bind(payload.sub, payload.ver).first();
  } catch {
    return null;
  }
}

export async function revokeCurrentSession(request, env) {
  if (!env?.DB || !env?.SESSION_SECRET) {
    throw new Error("Session storage is not configured.");
  }
  const payload = await readSignedSession(request, env.SESSION_SECRET);
  if (!payload?.sid) return false;

  const sessionHash = await hashSessionId(payload.sid);
  const result = await env.DB.prepare(
    "UPDATE auth_sessions SET revoked_at = ? WHERE session_hash = ? AND user_id = ? AND revoked_at IS NULL AND expires_at > ?"
  ).bind(
    new Date().toISOString(),
    sessionHash,
    payload.sub,
    new Date().toISOString()
  ).run();

  return Number(result?.meta?.changes || 0) > 0;
}
