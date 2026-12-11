import test from "node:test";
import assert from "node:assert/strict";

import { onRequestPost } from "../functions/api/internal/payments/reconcile.js";

const SECRET = "payment-reconcile-test-secret-0123456789";
const PAYMENT = {
  id: "payment-1",
  order_id: "BSKD-DON-RECOVERY-1",
  user_id: "user-1",
  plan_code: "donation_once",
  amount_requested: 5000,
  amount_due: null,
  status: "PENDING",
  provider_signature: null,
  qris_url: null,
  direct_url: null,
  expires_at: null,
  updated_at: "2026-12-11T00:00:00.000Z"
};

function makeRequest(token = SECRET) {
  return new Request("https://belajarskd.pages.dev/api/internal/payments/reconcile", {
    method: "POST",
    headers: token ? { Authorization: "Bearer " + token } : {}
  });
}

function makeEnv({ payment = PAYMENT } = {}) {
  const writes = [];
  const DB = {
    prepare(sql) {
      let params = [];
      return {
        bind(...values) {
          params = values;
          return this;
        },
        async all() {
          assert.match(sql, /FROM payments WHERE status = 'PENDING'/);
          assert.equal(params[1], 20);
          return { results: [{ ...payment }] };
        },
        async run() {
          writes.push({ sql, params });
          return { meta: { changes: 1 } };
        },
        async first() {
          return { status: "PENDING" };
        }
      };
    },
    async batch() {
      throw new Error("No payment-state transition expected in this test");
    }
  };

  const env = {
    DB,
    PAYMENTS_ENABLED: "true",
    PAYMENT_RECONCILE_SECRET: SECRET,
    KLIKQRIS_API_KEY: "sandbox-api-key",
    KLIKQRIS_MERCHANT_ID: "sandbox-merchant",
    KLIKQRIS_MODE: "sandbox"
  };
  return { env, writes };
}

test("reconciliation requires a separate high-entropy bearer secret", async () => {
  const { env, writes } = makeEnv();
  const response = await onRequestPost({ request: makeRequest("wrong-token"), env });

  assert.equal(response.status, 401);
  assert.equal(writes.length, 0);
});

test("reconciliation stays disabled when the payment switch is off", async () => {
  const { env, writes } = makeEnv();
  env.PAYMENTS_ENABLED = "false";
  const response = await onRequestPost({ request: makeRequest(), env });

  assert.equal(response.status, 503);
  assert.equal(writes.length, 0);
});

test("reconciliation restores missing invoice metadata from authenticated provider status", async () => {
  const { env, writes } = makeEnv();
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    assert.match(String(url), /\/qris\/status\/BSKD-DON-RECOVERY-1$/);
    return new Response(JSON.stringify({
      status: true,
      data: {
        order_id: PAYMENT.order_id,
        amount: "5000.00",
        total_amount: "5100.00",
        status: "PENDING",
        signature: "verified-provider-signature",
        qris_url: "https://klikqris.com/storage/qris_RECOVERY.png",
        expired_at: "2026-12-11 01:00:00"
      }
    }), { status: 200, headers: { "content-type": "application/json" } });
  };

  try {
    const response = await onRequestPost({ request: makeRequest(), env });
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.ok, true);
    assert.equal(body.scanned, 1);
    assert.equal(body.invoices_recovered, 1);
    assert.equal(body.still_pending, 1);
    assert.equal(writes.length, 1);
    assert.match(writes[0].sql, /SET amount_due = \?, provider_signature = \?/);
    assert.equal(writes[0].params[0], 5100);
    assert.equal(writes[0].params[1], "verified-provider-signature");
    assert.equal(body.results[0].result, "invoice_recovered_pending");
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("reconciliation does not persist an invoice when provider amount does not match the request", async () => {
  const { env, writes } = makeEnv();
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response(JSON.stringify({
    status: true,
    data: {
      order_id: PAYMENT.order_id,
      amount: "5500.00",
      total_amount: "5600.00",
      status: "PENDING",
      signature: "verified-provider-signature"
    }
  }), { status: 200, headers: { "content-type": "application/json" } });

  try {
    const response = await onRequestPost({ request: makeRequest(), env });
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.failed, 1);
    assert.equal(body.invoices_recovered, 0);
    assert.equal(writes.length, 0);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
