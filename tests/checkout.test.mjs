import test from "node:test";
import assert from "node:assert/strict";
import { webcrypto } from "node:crypto";

globalThis.crypto ??= webcrypto;

import { createSessionCookie } from "../functions/_lib/auth.js";
import { onRequestPost as createCheckout } from "../functions/api/checkout/create.js";

const USER = {
  id: "checkout-user",
  email: "learner@example.invalid",
  display_name: "Learner",
  email_verified_at: "2026-12-11T00:00:00.000Z",
  session_version: 0
};
const SESSION_SECRET = "checkout-hardening-test-secret-".repeat(2);
const KEY = "checkout-idempotency-key-123";

class CheckoutDB {
  constructor({ raceOnInsert = false, payment = null } = {}) {
    this.user = { ...USER };
    this.sessions = [];
    this.payments = payment ? [{ ...payment }] : [];
    this.raceOnInsert = raceOnInsert;
    this.insertCalls = 0;
  }

  prepare(sql) {
    const db = this;
    let params = [];
    return {
      bind(...values) {
        params = values;
        return this;
      },
      async run() {
        if (sql.includes("DELETE FROM auth_sessions")) {
          return { meta: { changes: 0 } };
        }
        if (sql.includes("INSERT INTO auth_sessions")) {
          const [sessionHash, userId, expiresAt] = params;
          db.sessions.push({ sessionHash, userId, expiresAt, revokedAt: null });
          return { meta: { changes: 1 } };
        }
        if (sql.includes("INSERT INTO payments")) {
          db.insertCalls += 1;
          const [id, orderId, userId, planCode, amount, idempotencyKey] = params;
          if (db.raceOnInsert) {
            db.raceOnInsert = false;
            db.payments.push({
              id: "winner-payment",
              order_id: "BSKD-DON-RACE-WINNER",
              user_id: userId,
              plan_code: planCode,
              amount_requested: amount,
              idempotency_key: idempotencyKey,
              amount_due: null,
              status: "PENDING",
              provider_signature: null,
              qris_url: null,
              direct_url: null
            });
            throw new Error("UNIQUE constraint failed: payments.user_id, payments.idempotency_key");
          }
          db.payments.push({
            id, order_id: orderId, user_id: userId, plan_code: planCode,
            amount_requested: amount, idempotency_key: idempotencyKey,
            amount_due: null, status: "PENDING"
          });
          return { meta: { changes: 1 } };
        }
        return { meta: { changes: 1 } };
      },
      async first() {
        if (sql.includes("INNER JOIN auth_sessions")) {
          const [userId, sessionHash, now, version] = params;
          const session = db.sessions.find((item) =>
            item.userId === userId &&
            item.sessionHash === sessionHash &&
            item.revokedAt === null &&
            item.expiresAt > now
          );
          return session && db.user.id === userId &&
            Number(db.user.session_version) === version &&
            db.user.email_verified_at ? db.user : null;
        }
        if (sql.includes("FROM plans WHERE code = ?")) {
          return { code: "donation_once", name: "Donasi Sukarela" };
        }
        if (sql.includes("FROM payments WHERE user_id = ? AND idempotency_key = ?")) {
          const [userId, key] = params;
          return db.payments.find((row) =>
            row.user_id === userId && row.idempotency_key === key
          ) || null;
        }
        return null;
      }
    };
  }
}

async function makeContext(options = {}) {
  const DB = new CheckoutDB(options);
  const env = {
    DB,
    SESSION_SECRET,
    PAYMENTS_ENABLED: "true",
    KLIKQRIS_API_KEY: "test-api-key",
    KLIKQRIS_MERCHANT_ID: "test-merchant",
    KLIKQRIS_MODE: "sandbox"
  };
  const cookie = await createSessionCookie(USER.id, env, USER.session_version);
  const request = new Request("https://belajarskd.pages.dev/api/checkout/create", {
    method: "POST",
    headers: {
      Cookie: cookie.split(";")[0],
      Origin: "https://belajarskd.pages.dev",
      "Content-Type": "application/json",
      "Idempotency-Key": KEY
    },
    body: JSON.stringify({ amount: 5000, idempotency_key: KEY })
  });
  return { DB, env, request };
}

test("a uniqueness race returns a retryable processing response and does not create a second invoice", async () => {
  const { DB, env, request } = await makeContext({ raceOnInsert: true });
  const response = await createCheckout({ request, env });

  assert.equal(response.status, 409);
  assert.equal(response.headers.get("retry-after"), "2");
  assert.equal(DB.insertCalls, 1);
  assert.equal(DB.payments.length, 1);
  assert.match((await response.json()).error, /masih disiapkan/i);
});

test("an incomplete existing payment is not returned as a ready QRIS invoice", async () => {
  const payment = {
    id: "pending-payment",
    order_id: "BSKD-DON-PENDING",
    user_id: USER.id,
    amount_requested: 5000,
    idempotency_key: KEY,
    amount_due: null,
    status: "PENDING",
    provider_signature: null,
    qris_url: null,
    direct_url: null
  };
  const { DB, env, request } = await makeContext({ payment });
  const response = await createCheckout({ request, env });

  assert.equal(response.status, 409);
  assert.equal(response.headers.get("retry-after"), "2");
  assert.equal(DB.insertCalls, 0);
});

test("a complete existing payment is reused without making another provider request", async () => {
  const payment = {
    id: "ready-payment",
    order_id: "BSKD-DON-READY",
    user_id: USER.id,
    amount_requested: 5000,
    idempotency_key: KEY,
    amount_due: 5100,
    status: "PENDING",
    provider_signature: "provider-signature",
    qris_url: "https://klikqris.com/qris/example.png",
    direct_url: "https://klikqris.com/pay/example"
  };
  const { DB, env, request } = await makeContext({ payment });
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => {
    throw new Error("Provider must not be called for a reused idempotency key");
  };

  try {
    const response = await createCheckout({ request, env });
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.equal(body.reused, true);
    assert.equal(body.orderId, payment.order_id);
    assert.equal(body.amountDue, 5100);
    assert.equal(DB.insertCalls, 0);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("reusing an idempotency key for a different amount is rejected", async () => {
  const payment = {
    id: "existing-payment",
    order_id: "BSKD-DON-EXISTING",
    user_id: USER.id,
    amount_requested: 7000,
    idempotency_key: KEY,
    amount_due: 7100,
    status: "PENDING",
    provider_signature: "provider-signature",
    qris_url: "https://klikqris.com/qris/example.png"
  };
  const { env, request } = await makeContext({ payment });
  const response = await createCheckout({ request, env });

  assert.equal(response.status, 409);
  assert.match((await response.json()).error, /nominal lain/i);
});
