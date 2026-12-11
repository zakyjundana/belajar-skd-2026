import test from "node:test";
import assert from "node:assert/strict";
import { webcrypto } from "node:crypto";

globalThis.crypto ??= webcrypto;

import { createSessionCookie } from "../functions/_lib/auth.js";
import { onRequestGet, onRequestPut } from "../functions/api/progress.js";

const ORIGIN = "https://belajarskd.pages.dev";
const SESSION_SECRET = "progress-sync-test-session-secret-123456789";
const USER = {
  id: "progress-user-a",
  email: "learner@example.invalid",
  display_name: "Learner",
  email_verified_at: "2026-12-11T00:00:00.000Z",
  session_version: 0
};

class ProgressD1 {
  constructor(user = USER) {
    this.user = { ...user };
    this.sessions = [];
    this.row = null;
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
          db.sessions = db.sessions.filter((item) => item.expiresAt > params[0]);
          return { meta: { changes: 0 } };
        }
        if (sql.includes("INSERT INTO auth_sessions")) {
          const [sessionHash, userId, expiresAt] = params;
          db.sessions.push({ sessionHash, userId, expiresAt, revokedAt: null });
          return { meta: { changes: 1 } };
        }
        if (sql.includes("INSERT INTO user_learning_progress")) {
          const [userId, progressJson, updatedAt] = params;
          if (db.row) throw new Error("UNIQUE constraint failed");
          db.row = { user_id: userId, revision: 1, progress_json: progressJson, updated_at: updatedAt };
          return { meta: { changes: 1 } };
        }
        if (sql.includes("UPDATE user_learning_progress")) {
          const [progressJson, updatedAt, userId, expectedRevision] = params;
          if (!db.row || db.row.user_id !== userId || db.row.revision !== expectedRevision) {
            return { meta: { changes: 0 } };
          }
          db.row = {
            ...db.row,
            progress_json: progressJson,
            revision: db.row.revision + 1,
            updated_at: updatedAt
          };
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
        if (sql.includes("FROM user_learning_progress")) {
          return db.row && db.row.user_id === params[0] ? { ...db.row } : null;
        }
        return null;
      }
    };
  }
}

async function contextFor(user = USER) {
  const DB = new ProgressD1(user);
  const env = { DB, SESSION_SECRET };
  const cookie = await createSessionCookie(user.id, env, user.session_version);
  return { DB, env, cookie: cookie.split(";")[0] };
}

function request(method, cookie, body, origin = ORIGIN) {
  return new Request(ORIGIN + "/api/progress", {
    method,
    headers: {
      ...(cookie ? { Cookie: cookie } : {}),
      ...(origin ? { Origin: origin } : {}),
      ...(body ? { "Content-Type": "application/json" } : {})
    },
    ...(body ? { body: JSON.stringify(body) } : {})
  });
}

function validProgress() {
  return {
    version: 1,
    stats: {
      "device_123456": {
        nas: { n: 10, c: 5 },
        sil: { n: 5, c: 5 }
      }
    },
    practiceHistory: [{
      id: "p-session-1",
      d: "11/12/2026 13.15",
      createdAt: "2026-12-11T04:00:00.000Z",
      k: "nas",
      subtest: "TWK",
      title: "Nasionalisme",
      total: 2,
      score: 5,
      max: 10,
      pct: 50,
      correct: 1,
      incorrect: 1,
      bestScores: 0,
      tkp: false
    }],
    tryoutHistory: [{
      id: "t-session-1",
      d: "11/12/2026 12.00",
      createdAt: "2026-12-11T03:00:00.000Z",
      TWK: 65,
      TIU: 80,
      TKP: 166,
      ok: true,
      r: "k".repeat(110)
    }]
  };
}

test("anonymous visitors cannot read another user's learning progress", async () => {
  const { DB, env } = await contextFor();
  const response = await onRequestGet({ request: request("GET"), env });

  assert.equal(response.status, 401);
  assert.equal(DB.row, null);
});

test("an authenticated account starts with an empty revision-zero snapshot", async () => {
  const { DB, env, cookie } = await contextFor();
  const response = await onRequestGet({ request: request("GET", cookie), env });
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(body.userId, USER.id);
  assert.equal(body.revision, 0);
  assert.equal(body.progress, null);
  assert.equal(DB.row, null);
});

test("an authenticated user can save and retrieve a validated progress snapshot", async () => {
  const { DB, env, cookie } = await contextFor();
  const body = { expectedUserId: USER.id, expectedRevision: 0, progress: validProgress(), userId: "someone-else" };
  const saveResponse = await onRequestPut({
    request: request("PUT", cookie, body),
    env
  });
  const saved = await saveResponse.json();

  assert.equal(saveResponse.status, 200);
  assert.equal(saved.userId, USER.id);
  assert.equal(saved.revision, 1);
  assert.equal(DB.row.user_id, USER.id);

  const readResponse = await onRequestGet({ request: request("GET", cookie), env });
  const current = await readResponse.json();
  assert.equal(current.revision, 1);
  assert.deepEqual(current.progress, validProgress());
});

test("optimistic revision checks prevent one device from overwriting a newer snapshot", async () => {
  const { DB, env, cookie } = await contextFor();
  const first = await onRequestPut({
    request: request("PUT", cookie, { expectedUserId: USER.id, expectedRevision: 0, progress: validProgress() }),
    env
  });
  assert.equal(first.status, 200);

  const changed = validProgress();
  changed.stats.device_123456.nas.c = 10;
  const stale = await onRequestPut({
    request: request("PUT", cookie, { expectedUserId: USER.id, expectedRevision: 0, progress: changed }),
    env
  });

  assert.equal(stale.status, 409);
  assert.equal(DB.row.revision, 1);
  assert.equal(JSON.parse(DB.row.progress_json).stats.device_123456.nas.c, 5);
});

test("invalid topic counters and malformed question history are rejected", async () => {
  const { DB, env, cookie } = await contextFor();
  const invalidTopic = validProgress();
  invalidTopic.stats.device_123456.unknown = { n: 5, c: 5 };

  const response = await onRequestPut({
    request: request("PUT", cookie, { expectedUserId: USER.id, expectedRevision: 0, progress: invalidTopic }),
    env
  });
  assert.equal(response.status, 400);
  assert.equal(DB.row, null);

  const invalidHistory = validProgress();
  invalidHistory.tryoutHistory[0].r = "not-a-question-result";
  const second = await onRequestPut({
    request: request("PUT", cookie, { expectedUserId: USER.id, expectedRevision: 0, progress: invalidHistory }),
    env
  });
  assert.equal(second.status, 400);
  assert.equal(DB.row, null);
});

test("a different signed-in account cannot read the first account's progress snapshot", async () => {
  const first = await contextFor(USER);
  first.DB.row = {
    user_id: USER.id,
    revision: 1,
    progress_json: JSON.stringify(validProgress()),
    updated_at: "2026-12-11T04:10:00.000Z"
  };

  const secondUser = {
    ...USER,
    id: "progress-user-b",
    email: "second@example.invalid"
  };
  const secondCookie = await createSessionCookie(
    secondUser.id,
    { DB: first.DB, SESSION_SECRET },
    secondUser.session_version
  );
  first.DB.user = secondUser;

  const response = await onRequestGet({
    request: request("GET", secondCookie.split(";")[0]),
    env: first.env
  });
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(body.userId, secondUser.id);
  assert.equal(body.revision, 0);
  assert.equal(body.progress, null);
  assert.equal(first.DB.row.user_id, USER.id);
});

test("a progress write is rejected if the signed-in account changed after the sync read", async () => {
  const { DB, env, cookie } = await contextFor(USER);
  const response = await onRequestPut({
    request: request("PUT", cookie, {
      expectedUserId: "progress-user-b",
      expectedRevision: 0,
      progress: validProgress()
    }),
    env
  });
  const body = await response.json();

  assert.equal(response.status, 409);
  assert.equal(body.accountChanged, true);
  assert.equal(DB.row, null);
});

test("cross-origin writes are rejected before progress data is stored", async () => {
  const { DB, env, cookie } = await contextFor();
  const response = await onRequestPut({
    request: request("PUT", cookie, { expectedUserId: USER.id, expectedRevision: 0, progress: validProgress() }, "https://attacker.example"),
    env
  });

  assert.equal(response.status, 403);
  assert.equal(DB.row, null);
});
