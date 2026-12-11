import test from "node:test";
import assert from "node:assert/strict";

import { onRequestPost as register } from "../functions/api/auth/register.js";
import { onRequestPost as forgotPassword } from "../functions/api/auth/forgot-password.js";
import { onRequestPost as resendVerification } from "../functions/api/auth/resend-verification.js";
import { onRequestPost as verifyEmail } from "../functions/api/auth/verify-email.js";

const ORIGIN = "https://belajarskd.pages.dev";
const SESSION_SECRET = "auth-privacy-test-session-secret-123456789";
const EMAIL_ENV = {
  SESSION_SECRET,
  PASSWORD_PEPPER: "test-password-pepper-0123456789",
  RESEND_API_KEY: "test-resend-key",
  EMAIL_FROM: "Belajar SKD <noreply@example.test>"
};

function makeDb(user, { rateAttempts = 1, verifiedChanges = 1 } = {}) {
  const state = { batchCalls: 0, selectCalls: 0, writes: [] };
  const DB = {
    prepare(sql) {
      let values = [];
      return {
        bind(...params) {
          values = params;
          return this;
        },
        async run() {
          state.writes.push({ sql, values });
          return { meta: { changes: 1 } };
        },
        async first() {
          if (sql.includes("RETURNING attempts")) {
            return { attempts: rateAttempts };
          }
          if (sql.includes("FROM users WHERE email = ?")) {
            state.selectCalls += 1;
            return typeof user === "function" ? user(values) : user;
          }
          return null;
        }
      };
    },
    async batch(statements) {
      state.batchCalls += 1;
      return statements.map((_, index) => ({
        meta: { changes: index === 0 ? verifiedChanges : 1 }
      }));
    }
  };
  return { DB, state };
}

function postRequest(path, body) {
  return new Request(ORIGIN + path, {
    method: "POST",
    headers: {
      Origin: ORIGIN,
      "Content-Type": "application/json",
      "CF-Connecting-IP": "203.0.113.42"
    },
    body: JSON.stringify(body)
  });
}

async function withEmailProviderDown(callback) {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response("provider unavailable", { status: 503 });
  try {
    return await callback();
  } finally {
    globalThis.fetch = originalFetch;
  }
}

async function responseSnapshot(response) {
  return { status: response.status, body: await response.json() };
}

test("registration response is identical for verified accounts and failed verification delivery", async () => {
  const knownVerified = {
    id: "verified-user",
    display_name: "Learner",
    email_verified_at: "2026-12-01T00:00:00.000Z"
  };
  const knownUnverified = {
    id: "unverified-user",
    display_name: "Learner",
    email_verified_at: null
  };
  const verifiedContext = makeDb(knownVerified);
  const pendingContext = makeDb(knownUnverified);
  const input = { email: "learner@example.test", password: "long passphrase 123" };

  const verifiedResponse = await register({
    request: postRequest("/api/auth/register", input),
    env: { ...EMAIL_ENV, DB: verifiedContext.DB }
  });
  const failedDeliveryResponse = await withEmailProviderDown(() => register({
    request: postRequest("/api/auth/register", input),
    env: { ...EMAIL_ENV, DB: pendingContext.DB }
  }));

  assert.deepEqual(
    await responseSnapshot(failedDeliveryResponse),
    await responseSnapshot(verifiedResponse)
  );
  assert.equal(failedDeliveryResponse.status, 202);
});

test("forgot-password response does not disclose an email delivery failure", async () => {
  const unknownContext = makeDb(null);
  const knownContext = makeDb({
    id: "verified-user",
    email: "learner@example.test",
    display_name: "Learner",
    email_verified_at: "2026-12-01T00:00:00.000Z"
  });
  const input = { email: "learner@example.test" };

  const unknownResponse = await forgotPassword({
    request: postRequest("/api/auth/forgot-password", input),
    env: { ...EMAIL_ENV, DB: unknownContext.DB }
  });
  const failedDeliveryResponse = await withEmailProviderDown(() => forgotPassword({
    request: postRequest("/api/auth/forgot-password", input),
    env: { ...EMAIL_ENV, DB: knownContext.DB }
  }));

  assert.deepEqual(
    await responseSnapshot(failedDeliveryResponse),
    await responseSnapshot(unknownResponse)
  );
  assert.equal(failedDeliveryResponse.status, 202);
});

test("resend-verification response does not disclose an email delivery failure", async () => {
  const unknownContext = makeDb(null);
  const knownContext = makeDb({
    id: "unverified-user",
    email: "learner@example.test",
    display_name: "Learner",
    email_verified_at: null
  });
  const input = { email: "learner@example.test" };

  const unknownResponse = await resendVerification({
    request: postRequest("/api/auth/resend-verification", input),
    env: { ...EMAIL_ENV, DB: unknownContext.DB }
  });
  const failedDeliveryResponse = await withEmailProviderDown(() => resendVerification({
    request: postRequest("/api/auth/resend-verification", input),
    env: { ...EMAIL_ENV, DB: knownContext.DB }
  }));

  assert.deepEqual(
    await responseSnapshot(failedDeliveryResponse),
    await responseSnapshot(unknownResponse)
  );
  assert.equal(failedDeliveryResponse.status, 202);
});

test("email verification attempts are rate-limited by client IP before token hashing or D1 writes", async () => {
  const context = makeDb(null, { rateAttempts: 11 });
  const response = await verifyEmail({
    request: postRequest("/api/auth/verify-email", { token: "a".repeat(64) }),
    env: { ...EMAIL_ENV, DB: context.DB }
  });

  assert.equal(response.status, 429);
  assert.equal(context.state.batchCalls, 0);
  assert.equal(context.state.selectCalls, 0);
});

test("email verification succeeds below the rate limit and consumes the token", async () => {
  const context = makeDb(null, { rateAttempts: 1, verifiedChanges: 1 });
  const response = await verifyEmail({
    request: postRequest("/api/auth/verify-email", { token: "b".repeat(64) }),
    env: { ...EMAIL_ENV, DB: context.DB }
  });

  assert.equal(response.status, 200);
  assert.equal(context.state.batchCalls, 1);
  assert.match((await response.json()).message, /berhasil diverifikasi/i);
});

test("email verification fails closed when the limiter secret is missing", async () => {
  const context = makeDb(null);
  const response = await verifyEmail({
    request: postRequest("/api/auth/verify-email", { token: "c".repeat(64) }),
    env: { DB: context.DB }
  });

  assert.equal(response.status, 503);
  assert.equal(context.state.batchCalls, 0);
});
