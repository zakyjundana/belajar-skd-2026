// Password verifier format:
// v0 = legacy PBKDF2-HMAC-SHA256 over the raw UTF-8 password.
// v1 = HMAC-SHA256(pepper, NFKC(password)) pre-hashed with PBKDF2-HMAC-SHA256.
//
// Cloudflare Workers production currently rejects PBKDF2 iteration counts above
// 100,000 (workerd DEFAULT_MAX_PBKDF2_ITERATIONS). Do not increase this value
// in this runtime without a verified platform change and a deployed test.
const PBKDF2_ITERATIONS = 100_000;
const HASH_BITS = 256;
const LEGACY_PASSWORD_VERSION = 0;
const CURRENT_PASSWORD_VERSION = 1;
const MIN_PASSWORD_CODE_POINTS = 15;
const MAX_PASSWORD_CODE_POINTS = 128;

function bytesToHex(bytes) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function hexToBytes(value) {
  if (typeof value !== "string" || !/^[a-f0-9]+$/i.test(value) || value.length % 2) {
    throw new Error("Invalid hexadecimal value");
  }
  const result = new Uint8Array(value.length / 2);
  for (let i = 0; i < result.length; i++) {
    result[i] = parseInt(value.slice(i * 2, i * 2 + 2), 16);
  }
  return result;
}

function randomBytes(length) {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return bytes;
}

function normalizedPassword(password) {
  if (typeof password !== "string") throw new TypeError("Password must be a string");
  return password.normalize("NFKC");
}

export function isValidNewPassword(password) {
  if (typeof password !== "string") return false;
  const length = Array.from(normalizedPassword(password)).length;
  return length >= MIN_PASSWORD_CODE_POINTS && length <= MAX_PASSWORD_CODE_POINTS;
}

async function passwordMaterial(password, version, pepper) {
  if (version === LEGACY_PASSWORD_VERSION) {
    return new TextEncoder().encode(password);
  }

  if (version !== CURRENT_PASSWORD_VERSION) {
    throw new Error("Unsupported password version");
  }
  if (typeof pepper !== "string" || new TextEncoder().encode(pepper).length < 32) {
    throw new Error("PASSWORD_PEPPER is missing or too short");
  }

  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(pepper),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const digest = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(normalizedPassword(password))
  );
  return new Uint8Array(digest);
}

async function derive(password, salt, iterations, version, pepper) {
  const material = await passwordMaterial(password, version, pepper);
  const key = await crypto.subtle.importKey("raw", material, "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations, hash: "SHA-256" },
    key,
    HASH_BITS
  );
  return new Uint8Array(bits);
}

function constantTimeEqual(left, right) {
  if (left.length !== right.length) return false;
  let mismatch = 0;
  for (let i = 0; i < left.length; i++) mismatch |= left[i] ^ right[i];
  return mismatch === 0;
}

export async function hashPassword(password, pepper) {
  // Callers that accept a new credential must enforce isValidNewPassword().
  // This function also re-hashes verified legacy credentials, which may be
  // shorter than today's policy and must remain usable without forcing reset.
  if (typeof password !== "string") throw new TypeError("Password must be a string");
  const salt = randomBytes(16);
  const hash = await derive(password, salt, PBKDF2_ITERATIONS, CURRENT_PASSWORD_VERSION, pepper);
  return {
    salt: bytesToHex(salt),
    hash: bytesToHex(hash),
    iterations: PBKDF2_ITERATIONS,
    version: CURRENT_PASSWORD_VERSION
  };
}

export async function verifyPassword(
  password,
  saltHex,
  hashHex,
  iterations = PBKDF2_ITERATIONS,
  version = LEGACY_PASSWORD_VERSION,
  pepper
) {
  try {
    const salt = hexToBytes(saltHex);
    const expected = hexToBytes(hashHex);
    if (
      typeof password !== "string" ||
      salt.length !== 16 ||
      expected.length !== HASH_BITS / 8 ||
      !Number.isInteger(iterations) ||
      iterations !== PBKDF2_ITERATIONS ||
      ![LEGACY_PASSWORD_VERSION, CURRENT_PASSWORD_VERSION].includes(version)
    ) {
      return false;
    }
    const actual = await derive(password, salt, iterations, version, pepper);
    return constantTimeEqual(actual, expected);
  } catch {
    return false;
  }
}

export async function burnPasswordWork(password, pepper) {
  const salt = new Uint8Array(16);
  const version = typeof pepper === "string" && new TextEncoder().encode(pepper).length >= 32
    ? CURRENT_PASSWORD_VERSION
    : LEGACY_PASSWORD_VERSION;
  const materialPassword = typeof password === "string" ? password : "";
  await derive(materialPassword, salt, PBKDF2_ITERATIONS, version, pepper);
}
