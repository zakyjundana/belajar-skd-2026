// Cloudflare Workers WebCrypto rejects PBKDF2 iteration counts above 100,000.
// Keep new hashes at the maximum supported runtime value to avoid production 1101 exceptions.
const PBKDF2_ITERATIONS = 100000;
const HASH_BITS = 256;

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

async function derive(password, salt, iterations) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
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

export async function hashPassword(password) {
  const salt = randomBytes(16);
  const hash = await derive(password, salt, PBKDF2_ITERATIONS);
  return {
    salt: bytesToHex(salt),
    hash: bytesToHex(hash),
    iterations: PBKDF2_ITERATIONS
  };
}

export async function verifyPassword(password, saltHex, hashHex, iterations = PBKDF2_ITERATIONS) {
  try {
    const salt = hexToBytes(saltHex);
    const expected = hexToBytes(hashHex);
    if (salt.length !== 16 || expected.length !== HASH_BITS / 8 ||
        !Number.isInteger(iterations) || iterations !== PBKDF2_ITERATIONS) {
      return false;
    }
    const actual = await derive(password, salt, iterations);
    return constantTimeEqual(actual, expected);
  } catch {
    return false;
  }
}

export async function burnPasswordWork(password) {
  const salt = new Uint8Array(16);
  await derive(password, salt, PBKDF2_ITERATIONS);
}
