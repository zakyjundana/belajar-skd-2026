import test from "node:test";
import assert from "node:assert/strict";
import { webcrypto } from "node:crypto";

globalThis.crypto ??= webcrypto;

import {
  createSessionCookie,
  getCurrentUser,
  revokeCurrentSession
} from "../functions/_lib/auth.js";

const USER = {
  id: "user-123",
  email: "learner@example.invalid",
  display_name: "Learner",
  email_verified_at: "2026-12-10T00:00:00.000Z",
  session_version: 2
};
const SECRET = "session-secret-for-tests-".repeat(3);

class MockDB {
  constructor() {
    this.sessions = [];
    this.user = { ...USER };
  }

  prepare(sql) {
    let params = [];
    return {
      bind(...values) {
        params = values;
        return this;
      },
      run: async () => {
        if (sql.includes("INSERT INTO auth_sessions")) {
          const [sessionHash, userId, expiresAt] = params;
          this.sessions.push({ sessionHash, userId, expiresAt, revokedAt: null });
          return { meta: { changes: 1 } };
        }
        if (sql.includes("UPDATE auth_sessions SET revoked_at")) {
          const [revokedAt, sessionHash, userId, expiresAt] = params;
          const row = this.sessions.find((item) =>
            item.sessionHash === sessionHash &&
            item.userId === userId &&
            item.revokedAt === null &&
            item.expiresAt > expiresAt
          );
          if (!row) return { meta: { changes: 0 } };
          row.revokedAt = revokedAt;
          return { meta: { changes: 1 } };
        }
        return { meta: { changes: 0 } };
      },
      first: async () => {
        if (sql.includes("INNER JOIN auth_sessions")) {
          const [userId, sessionHash, now, version] = params;
          const row = this.sessions.find((item) =>
            item.userId === userId &&
            item.sessionHash === sessionHash &&
            item.revokedAt === null &&
            item.expiresAt > now
          );
          return row && this.user.id === userId &&
            this.user.email_verified_at &&
            Number(this.user.session_version) === version
            ? this.user
            : null;
        }
        if (sql.includes("FROM users WHERE id = ?")) {
          const [userId, version] = params;
          return this.user.id === userId &&
            this.user.email_verified_at &&
            Number(this.user.session_version) === version
            ? this.user
            : null;
        }
        return null;
      }
    };
  }
}

function requestWithCookie(cookie) {
  return new Request("https://belajarskd.pages.dev/api/auth/me", {
    headers: { Cookie: cookie.split(";")[0] }
  });
}

test("new sessions are signed, stored as hashes, and accepted by the server", async () => {
  const DB = new MockDB();
  const env = { DB, SESSION_SECRET: SECRET };
  const cookie = await createSessionCookie(USER.id, env, USER.session_version);

  assert.match(cookie, /^bskd_session=[A-Za-z0-9_-]+\.[A-Za-z0-9_-]{43};/);
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /Secure/);
  assert.match(cookie, /SameSite=Lax/);
  assert.match(cookie, /Max-Age=604800/);
  assert.equal(DB.sessions.length, 1);
  assert.match(DB.sessions[0].sessionHash, /^[a-f0-9]{64}$/);
  assert.notEqual(DB.sessions[0].sessionHash, cookie.split("=")[1].split(".")[0]);

  const user = await getCurrentUser(requestWithCookie(cookie), env);
  assert.equal(user.id, USER.id);
});

test("logout revokes a session on the server, not only in the browser", async () => {
  const DB = new MockDB();
  const env = { DB, SESSION_SECRET: SECRET };
  const cookie = await createSessionCookie(USER.id, env, USER.session_version);
  const request = requestWithCookie(cookie);

  assert.equal(await getCurrentUser(request, env) !== null, true);
  assert.equal(await revokeCurrentSession(request, env), true);
  assert.equal(await getCurrentUser(request, env), null);
  assert.equal(await revokeCurrentSession(request, env), false);
});

test("tampered and oversized cookies are rejected", async () => {
  const DB = new MockDB();
  const env = { DB, SESSION_SECRET: SECRET };
  const cookie = await createSessionCookie(USER.id, env, USER.session_version);
  const token = cookie.split(";")[0];
  const [name, value] = token.split("=");
  const [payload, signature] = value.split(".");
  const tampered = name + "=" + payload + "." + (signature[0] === "A" ? "B" : "A") + signature.slice(1);

  assert.equal(await getCurrentUser(requestWithCookie(tampered), env), null);
  assert.equal(await getCurrentUser(requestWithCookie("bskd_session=" + "x".repeat(1025)), env), null);
});

test("pre-Step-04 signed sessions remain valid until their existing expiry", async () => {
  const DB = new MockDB();
  const env = { DB, SESSION_SECRET: SECRET };
  const payload = btoa(JSON.stringify({
    sub: USER.id,
    ver: USER.session_version,
    exp: Math.floor(Date.now() / 1000) + 60
  })).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signatureBytes = new Uint8Array(await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(payload)
  ));
  const binary = Array.from(signatureBytes, (byte) => String.fromCharCode(byte)).join("");
  const signature = btoa(binary).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
  const request = requestWithCookie("bskd_session=" + payload + "." + signature);

  assert.equal((await getCurrentUser(request, env)).id, USER.id);
  assert.equal(await revokeCurrentSession(request, env), false);
});


test("changing the account session version invalidates every registered session", async () => {
  const DB = new MockDB();
  const env = { DB, SESSION_SECRET: SECRET };
  const first = await createSessionCookie(USER.id, env, USER.session_version);
  const second = await createSessionCookie(USER.id, env, USER.session_version);

  assert.ok(await getCurrentUser(requestWithCookie(first), env));
  assert.ok(await getCurrentUser(requestWithCookie(second), env));

  DB.user.session_version += 1;

  assert.equal(await getCurrentUser(requestWithCookie(first), env), null);
  assert.equal(await getCurrentUser(requestWithCookie(second), env), null);
});

test("revoking one device session does not revoke another device session", async () => {
  const DB = new MockDB();
  const env = { DB, SESSION_SECRET: SECRET };
  const first = await createSessionCookie(USER.id, env, USER.session_version);
  const second = await createSessionCookie(USER.id, env, USER.session_version);

  await revokeCurrentSession(requestWithCookie(first), env);

  assert.equal(await getCurrentUser(requestWithCookie(first), env), null);
  assert.ok(await getCurrentUser(requestWithCookie(second), env));
});
