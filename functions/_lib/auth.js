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

function getCookie(request, name) {
  const cookie = request.headers.get("Cookie") || "";
  const prefix = name + "=";
  const part = cookie.split(";").map((item) => item.trim()).find((item) => item.startsWith(prefix));
  return part ? part.slice(prefix.length) : null;
}

export async function createSessionCookie(userId, secret, sessionVersion = 0) {
  const payload = encodeBase64Url(new TextEncoder().encode(JSON.stringify({
    sub: userId,
    ver: Number(sessionVersion) || 0,
    exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7
  })));
  const signature = encodeBase64Url(await sign(payload, secret));
  return "bskd_session=" + payload + "." + signature + "; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=604800";
}

export function clearSessionCookie() {
  return "bskd_session=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0";
}

export async function getCurrentUser(request, env) {
  if (!env.DB || !env.SESSION_SECRET) return null;
  const token = getCookie(request, "bskd_session");
  if (!token) return null;

  const parts = token.split(".");
  if (parts.length !== 2) return null;

  try {
    const expected = encodeBase64Url(await sign(parts[0], env.SESSION_SECRET));
    const actualBytes = decodeBase64Url(parts[1]);
    const expectedBytes = decodeBase64Url(expected);
    if (actualBytes.length !== expectedBytes.length) return null;

    let diff = 0;
    for (let i = 0; i < actualBytes.length; i++) diff |= actualBytes[i] ^ expectedBytes[i];
    if (diff !== 0) return null;

    const payload = JSON.parse(new TextDecoder().decode(decodeBase64Url(parts[0])));
    if (!payload.sub || !Number.isInteger(payload.exp) ||
        payload.exp <= Math.floor(Date.now() / 1000) || !Number.isInteger(payload.ver)) {
      return null;
    }

    const user = await env.DB.prepare(
      "SELECT id, email, display_name, email_verified_at, session_version FROM users WHERE id = ? LIMIT 1"
    ).bind(payload.sub).first();

    if (!user || !user.email_verified_at ||
        Number(user.session_version || 0) !== payload.ver) return null;

    return user;
  } catch {
    return null;
  }
}
