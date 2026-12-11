import test from "node:test";
import assert from "node:assert/strict";
import { readJson } from "../functions/_lib/http.js";

test("readJson parses a valid small JSON request", async () => {
  const request = new Request("https://belajarskd.pages.dev/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "test@example.com", password: "long passphrase" })
  });

  assert.deepEqual(await readJson(request), {
    email: "test@example.com",
    password: "long passphrase"
  });
});

test("readJson rejects malformed JSON", async () => {
  const request = new Request("https://belajarskd.pages.dev/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{not-json"
  });

  assert.equal(await readJson(request), null);
});

test("readJson rejects bodies larger than 16 KiB even without a Content-Length header", async () => {
  const request = new Request("https://belajarskd.pages.dev/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ data: "x".repeat(20 * 1024) })
  });

  assert.equal(await readJson(request), null);
});

test("readJson returns null when no request body is present", async () => {
  const request = new Request("https://belajarskd.pages.dev/api/auth/login", {
    method: "POST"
  });

  assert.equal(await readJson(request), null);
});
