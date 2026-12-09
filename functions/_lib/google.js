function base64UrlToBytes(value) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(normalized + "=".repeat((4 - normalized.length % 4) % 4));
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

function decodePart(value) {
  return JSON.parse(new TextDecoder().decode(base64UrlToBytes(value)));
}

let cachedKeys = null;
let keysExpiresAt = 0;

async function getGoogleKeys() {
  if (cachedKeys && Date.now() < keysExpiresAt) return cachedKeys;
  const response = await fetch("https://www.googleapis.com/oauth2/v3/certs", {
    headers: { "Accept": "application/json" }
  });
  if (!response.ok) throw new Error("Unable to retrieve Google signing keys");

  const data = await response.json();
  cachedKeys = data.keys || [];
  const cacheControl = response.headers.get("cache-control") || "";
  const maxAge = Number((cacheControl.match(/max-age=(\\d+)/) || [])[1] || 3600);
  keysExpiresAt = Date.now() + Math.min(maxAge, 3600) * 1000;
  return cachedKeys;
}

export async function verifyGoogleIdToken(token, clientId) {
  if (!clientId || typeof token !== "string") throw new Error("Google sign-in is not configured");
  const parts = token.split(".");
  if (parts.length !== 3) throw new Error("Invalid Google credential");

  const header = decodePart(parts[0]);
  const claims = decodePart(parts[1]);
  if (header.alg !== "RS256" || !header.kid) throw new Error("Unsupported Google token");

  const now = Math.floor(Date.now() / 1000);
  const issuerOk = claims.iss === "accounts.google.com" || claims.iss === "https://accounts.google.com";
  if (!issuerOk || claims.aud !== clientId || !claims.sub || !claims.email ||
      claims.email_verified !== true || !claims.exp || claims.exp <= now ||
      (claims.iat && claims.iat > now + 60)) {
    throw new Error("Google credential claims are invalid");
  }

  const jwk = (await getGoogleKeys()).find((key) => key.kid === header.kid);
  if (!jwk) throw new Error("Google signing key not found");

  const publicKey = await crypto.subtle.importKey(
    "jwk",
    jwk,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["verify"]
  );

  const valid = await crypto.subtle.verify(
    "RSASSA-PKCS1-v1_5",
    publicKey,
    base64UrlToBytes(parts[2]),
    new TextEncoder().encode(parts[0] + "." + parts[1])
  );
  if (!valid) throw new Error("Google credential signature is invalid");

  return {
    googleSub: claims.sub,
    email: String(claims.email).toLowerCase(),
    displayName: typeof claims.name === "string" ? claims.name.slice(0, 120) : null
  };
}
