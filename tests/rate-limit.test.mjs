import test from "node:test";
import assert from "node:assert/strict";
import { isRateLimited } from "../functions/_lib/rate-limit.js";

class MemoryD1 {
  constructor() {
    this.rows = new Map();
  }

  prepare(sql) {
    const database = this;
    return {
      bind(...values) {
        return {
          async run() {
            if (sql.startsWith("DELETE FROM auth_rate_limits")) {
              const [before] = values;
              for (const [key, row] of database.rows) {
                if (row.expiresAt < before) database.rows.delete(key);
              }
            }
            return { success: true };
          },

          async first() {
            if (!sql.includes("RETURNING attempts")) {
              throw new Error("Unexpected query in rate-limit test double.");
            }

            const [key, windowStarted, expiresAt] = values;
            const current = database.rows.get(key);
            const next = !current || current.windowStarted < windowStarted
              ? { windowStarted, attempts: 1, expiresAt }
              : { ...current, attempts: current.attempts + 1, expiresAt };

            database.rows.set(key, next);
            return { attempts: next.attempts };
          }
        };
      }
    };
  }
}

function makeEnv() {
  return { DB: new MemoryD1(), SESSION_SECRET: "test-session-secret" };
}

function request(ip) {
  return new Request("https://belajarskd.pages.dev/api/auth/login", {
    headers: { "CF-Connecting-IP": ip }
  });
}

test("combined IP and identity bucket blocks repeated attempts for the same pair", async () => {
  const env = makeEnv();

  assert.equal(await isRateLimited(env, request("203.0.113.1"), "login", "user@example.com", 2, 900), false);
  assert.equal(await isRateLimited(env, request("203.0.113.1"), "login", "user@example.com", 2, 900), false);
  assert.equal(await isRateLimited(env, request("203.0.113.1"), "login", "user@example.com", 2, 900), true);
});

test("identity bucket applies across different IP addresses", async () => {
  const env = makeEnv();
  const limits = { identityMaximum: 2, ipMaximum: 100 };

  assert.equal(await isRateLimited(env, request("203.0.113.1"), "forgot-password", "user@example.com", 20, 3600, limits), false);
  assert.equal(await isRateLimited(env, request("203.0.113.2"), "forgot-password", "user@example.com", 20, 3600, limits), false);
  assert.equal(await isRateLimited(env, request("203.0.113.3"), "forgot-password", "user@example.com", 20, 3600, limits), true);
});

test("IP bucket applies across different identities", async () => {
  const env = makeEnv();
  const limits = { identityMaximum: 100, ipMaximum: 2 };

  assert.equal(await isRateLimited(env, request("203.0.113.9"), "register", "one@example.com", 20, 3600, limits), false);
  assert.equal(await isRateLimited(env, request("203.0.113.9"), "register", "two@example.com", 20, 3600, limits), false);
  assert.equal(await isRateLimited(env, request("203.0.113.9"), "register", "three@example.com", 20, 3600, limits), true);
});

test("rate limiting fails closed when its D1 or session secret is unavailable", async () => {
  assert.equal(await isRateLimited({}, request("203.0.113.1"), "login", "user@example.com", 10, 900), true);
  assert.equal(await isRateLimited({ DB: new MemoryD1() }, request("203.0.113.1"), "login", "user@example.com", 10, 900), true);
});
