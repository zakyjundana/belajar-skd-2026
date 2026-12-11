import test from "node:test";
import assert from "node:assert/strict";
import { webcrypto } from "node:crypto";

globalThis.crypto ??= webcrypto;

import { onRequest as middleware } from "../functions/_middleware.js";
import { observeRequest } from "../functions/_lib/observability.js";
import { onRequestGet as health } from "../functions/api/health.js";

class IncidentDB {
  constructor() {
    this.batches = [];
  }

  prepare(sql) {
    const statement = { sql, params: [] };
    statement.bind = (...params) => {
      statement.params = params;
      return statement;
    };
    statement.first = async () => ({ ok: 1 });
    return statement;
  }

  async batch(statements) {
    this.batches.push(statements.map((statement) => ({
      sql: statement.sql,
      params: [...statement.params]
    })));
    return [];
  }
}

function makeContext({
  url = "https://belajarskd.pages.dev/api/health",
  status = 200,
  body = { ok: true },
  error = null
} = {}) {
  const request = new Request(url, {
    headers: {
      Cookie: "bskd_session=must-not-be-logged",
      Authorization: "Bearer must-not-be-logged",
      "CF-Connecting-IP": "203.0.113.99"
    }
  });
  const DB = new IncidentDB();
  const waits = [];
  const context = {
    request,
    env: { DB },
    next: async () => {
      if (error) throw error;
      return new Response(JSON.stringify(body), {
        status,
        headers: { "content-type": "application/json" }
      });
    },
    waitUntil(promise) {
      waits.push(promise);
    }
  };
  return { context, DB, waits };
}

async function withCapturedLogs(callback) {
  const records = [];
  const originalLog = console.log;
  console.log = (...values) => records.push(values.join(" "));
  try {
    const value = await callback();
    return { value, records };
  } finally {
    console.log = originalLog;
  }
}

test("public health check reports dependency state without exposing payment configuration", async () => {
  const response = await health({
    env: {
      DB: { prepare: () => ({ first: async () => ({ ok: 1 }) }) },
      PAYMENTS_ENABLED: "true",
      KLIKQRIS_MODE: "live"
    }
  });

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    ok: true,
    service: "belajar-skd-api",
    database: true
  });
});

test("middleware attaches a server-generated request ID and preserves security headers", async () => {
  const { context } = makeContext();
  const response = await middleware(context);

  assert.equal(response.status, 200);
  assert.match(response.headers.get("x-request-id"), /^[0-9a-f-]{36}$/i);
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  assert.equal(response.headers.get("x-frame-options"), "DENY");
});

test("unknown path segments are normalized before being written to live logs", async () => {
  const secretPath = "/api/auth/reset/sensitive-email@example.com/token-value";
  const request = new Request("https://belajarskd.pages.dev" + secretPath);
  const context = {
    request,
    env: {},
    next: async () => new Response("should not reach handler", { status: 200 })
  };

  const { value: response, records } = await withCapturedLogs(() => middleware(context));
  const serialized = records.join("\n");

  assert.equal(response.status, 401);
  assert.equal(serialized.includes("/api/:unknown"), true);
  assert.equal(serialized.includes("sensitive-email@example.com"), false);
  assert.equal(serialized.includes("token-value"), false);
});

test("429 responses emit a sanitized live log but do not create persistent D1 writes", async () => {
  const { context, DB } = makeContext({
    url: "https://belajarskd.pages.dev/api/health?token=query-secret",
    status: 429,
    body: { ok: false, error: "Rate limited" }
  });

  const { value: response, records } = await withCapturedLogs(() => middleware(context));
  const body = await response.json();
  const serialized = records.join("\n");

  assert.equal(response.status, 429);
  assert.match(body.requestId || response.headers.get("x-request-id"), /^[0-9a-f-]{36}$/i);
  assert.equal(DB.batches.length, 0);
  assert.match(serialized, /request.rate_limited/);
  assert.match(serialized, /\/api\/health/);
  for (const secret of [
    "query-secret",
    "must-not-be-logged",
    "203.0.113.99",
    "Authorization",
    "CF-Connecting-IP"
  ]) {
    assert.equal(serialized.includes(secret), false, "log leaked " + secret);
  }
});

test("5xx responses create a minimal 30-day incident event in D1", async () => {
  const request = new Request(
    "https://belajarskd.pages.dev/api/payments/order-secret?token=query-secret",
    {
      headers: {
        Cookie: "bskd_session=must-not-be-logged",
        Authorization: "Bearer must-not-be-logged",
        "CF-Connecting-IP": "203.0.113.99"
      }
    }
  );
  const DB = new IncidentDB();
  const waits = [];
  const context = {
    request,
    env: { DB },
    waitUntil(promise) { waits.push(promise); }
  };
  const requestId = "33333333-3333-4333-8333-333333333333";
  const response = new Response(JSON.stringify({ ok: false }), { status: 503 });

  const { value, records } = await withCapturedLogs(() =>
    observeRequest(context, response, requestId, Date.now() - 7)
  );
  await Promise.all(waits);

  assert.equal(value.status, 503);
  assert.equal(DB.batches.length, 1);

  const statements = DB.batches[0];
  assert.match(statements[0].sql, /INSERT OR IGNORE INTO incident_events/);
  assert.match(statements[1].sql, /DELETE FROM incident_events/);
  const stored = statements[0].params;
  assert.equal(stored[1], requestId);
  assert.equal(stored[2], "HTTP_5XX");
  assert.equal(stored[3], "/api/payments/:order_id");
  assert.equal(stored[4], "GET");
  assert.equal(stored[5], 503);
  assert.equal(stored[7], null);
  assert.equal(stored.includes("order-secret"), false);
  assert.equal(stored.includes("query-secret"), false);
  assert.equal(stored.includes("must-not-be-logged"), false);
  assert.equal(stored.includes("203.0.113.99"), false);

  const expiry = new Date(stored[10]).getTime();
  const occurred = new Date(stored[9]).getTime();
  assert.ok(expiry - occurred >= 29 * 24 * 60 * 60 * 1000);
  assert.ok(expiry - occurred <= 31 * 24 * 60 * 60 * 1000);

  const serialized = records.join("\\n");
  assert.match(serialized, /request.server_error/);
  assert.equal(serialized.includes("order-secret"), false);
  assert.equal(serialized.includes("query-secret"), false);
  assert.equal(serialized.includes("203.0.113.99"), false);
});

test("uncaught API exceptions return a generic error and store no exception message or stack", async () => {
  const secretMessage = "password reset token and private customer data";
  const { context, DB, waits } = makeContext({
    error: new Error(secretMessage)
  });

  const { value: response, records } = await withCapturedLogs(() => middleware(context));
  await Promise.all(waits);

  const bodyText = await response.text();
  const serialized = records.join("\n");
  const stored = DB.batches[0][0].params;

  assert.equal(response.status, 500);
  assert.equal((await (async () => JSON.parse(bodyText))()).code, "INTERNAL_ERROR");
  assert.equal(bodyText.includes(secretMessage), false);
  assert.equal(serialized.includes(secretMessage), false);
  assert.equal(stored[2], "UNHANDLED_EXCEPTION");
  assert.equal(stored[7], "Error");
  assert.equal(stored.includes(secretMessage), false);
});

test("logging does not alter a request when incident persistence fails", async () => {
  const { context } = makeContext({
    status: 500,
    body: { ok: false }
  });
  context.env.DB.batch = async () => {
    throw new Error("database is unavailable");
  };
  const waits = [];
  context.waitUntil = (promise) => waits.push(promise);

  const { value: response, records } = await withCapturedLogs(() => middleware(context));
  await Promise.all(waits);

  assert.equal(response.status, 500);
  assert.match(records.join("\n"), /incident.persistence_failed/);
  assert.equal(records.join("\n").includes("database is unavailable"), false);
});
