import test from "node:test";
import assert from "node:assert/strict";
import { webcrypto } from "node:crypto";

globalThis.crypto ??= webcrypto;

import {
  hashPassword,
  isValidNewPassword,
  verifyPassword
} from "../functions/_lib/password.js";

const PEPPER = "a".repeat(64);
const PASSWORD = "belajar SKD adalah perjalanan aman";

function toHex(bytes) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function legacyHash(password, salt, iterations = 100_000) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const result = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations, hash: "SHA-256" },
    key,
    256
  );
  return toHex(new Uint8Array(result));
}

test("new password hashes use version 1, pepper, unique salt, and supported iterations", async () => {
  const stored = await hashPassword(PASSWORD, PEPPER);
  assert.equal(stored.version, 1);
  assert.equal(stored.iterations, 100_000);
  assert.equal(stored.salt.length, 32);
  assert.equal(stored.hash.length, 64);
  assert.equal(await verifyPassword(PASSWORD, stored.salt, stored.hash, stored.iterations, stored.version, PEPPER), true);
});

test("a wrong password or wrong pepper never verifies", async () => {
  const stored = await hashPassword(PASSWORD, PEPPER);
  assert.equal(await verifyPassword("password yang salah sekali", stored.salt, stored.hash, stored.iterations, 1, PEPPER), false);
  assert.equal(await verifyPassword(PASSWORD, stored.salt, stored.hash, stored.iterations, 1, "b".repeat(64)), false);
});

test("version 1 normalizes equivalent Unicode forms consistently", async () => {
  const composed = "café adalah passphrase yang panjang";
  const decomposed = "cafe\u0301 adalah passphrase yang panjang";
  const stored = await hashPassword(composed, PEPPER);
  assert.equal(await verifyPassword(decomposed, stored.salt, stored.hash, stored.iterations, 1, PEPPER), true);
});

test("legacy version 0 hashes remain verifiable without a pepper", async () => {
  const salt = new Uint8Array(16).fill(7);
  const hash = await legacyHash(PASSWORD, salt);
  assert.equal(await verifyPassword(PASSWORD, toHex(salt), hash, 100_000, 0), true);
  assert.equal(await verifyPassword("wrong legacy password", toHex(salt), hash, 100_000, 0), false);
});

test("unsupported iteration counts and malformed hashes are rejected safely", async () => {
  const stored = await hashPassword(PASSWORD, PEPPER);
  assert.equal(await verifyPassword(PASSWORD, stored.salt, stored.hash, 600_000, 1, PEPPER), false);
  assert.equal(await verifyPassword(PASSWORD, "bad-salt", stored.hash, 100_000, 1, PEPPER), false);
});

test("new password policy counts normalized Unicode code points", () => {
  assert.equal(isValidNewPassword("12345678901234"), false);
  assert.equal(isValidNewPassword("123456789012345"), true);
  assert.equal(isValidNewPassword("😀".repeat(15)), true);
  assert.equal(isValidNewPassword("a".repeat(129)), false);
});

test("short verified legacy passwords can be re-hashed without forcing an immediate reset", async () => {
  const legacyPassword = "short123";
  const salt = new Uint8Array(16).fill(9);
  const oldHash = await legacyHash(legacyPassword, salt);
  assert.equal(isValidNewPassword(legacyPassword), false);
  assert.equal(await verifyPassword(legacyPassword, toHex(salt), oldHash, 100_000, 0), true);

  const upgraded = await hashPassword(legacyPassword, PEPPER);
  assert.equal(upgraded.version, 1);
  assert.equal(await verifyPassword(legacyPassword, upgraded.salt, upgraded.hash, upgraded.iterations, 1, PEPPER), true);
});
