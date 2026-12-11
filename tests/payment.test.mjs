import test from "node:test";
import assert from "node:assert/strict";

import { verifyPaymentWithProvider } from "../functions/_lib/payment.js";
import { onRequestPost as klikQrisWebhook } from "../functions/api/webhooks/klikqris.js";

const payment = {
  order_id: "BSKD-DON-TEST-ORDER",
  user_id: "user-test",
  plan_code: "donation_once",
  amount_requested: 9900,
  amount_due: 10000,
  status: "PENDING",
  provider_signature: "trusted-provider-signature"
};
const env = {
  KLIKQRIS_API_KEY: "test-api-key",
  KLIKQRIS_MERCHANT_ID: "test-merchant",
  KLIKQRIS_MODE: "sandbox"
};

function providerFetch(totalAmount = 10000) {
  return async () => new Response(JSON.stringify({
    status: true,
    data: {
      order_id: payment.order_id,
      signature: payment.provider_signature,
      total_amount: totalAmount,
      status: "PAID",
      paid_at: "2026-12-11T00:00:00.000Z"
    }
  }), {
    status: 200,
    headers: { "content-type": "application/json" }
  });
}

test("provider status verification rejects fractional Rupiah totals", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = providerFetch(10000.5);
  try {
    await assert.rejects(
      verifyPaymentWithProvider(env, payment),
      /amount verification failed/
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("webhook rejects a rounded fractional callback amount before applying a payment", async () => {
  let batchCalls = 0;
  const DB = {
    prepare(sql) {
      return {
        bind() { return this; },
        async first() { return payment; }
      };
    },
    async batch() {
      batchCalls += 1;
      return [];
    }
  };
  const originalFetch = globalThis.fetch;
  globalThis.fetch = providerFetch(10000);

  try {
    const request = new Request("https://belajarskd.pages.dev/api/webhooks/klikqris", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        order_id: payment.order_id,
        signature: payment.provider_signature,
        status: "PAID",
        total_amount: 10000.5
      })
    });
    const response = await klikQrisWebhook({ request, env: { ...env, DB } });

    assert.equal(response.status, 409);
    assert.equal(batchCalls, 0);
    assert.match((await response.json()).error, /nominal callback tidak cocok/i);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
