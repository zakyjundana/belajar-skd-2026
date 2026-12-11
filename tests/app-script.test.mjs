import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { Script, runInNewContext } from "node:vm";

test("the browser application bundle parses as a classic script", async () => {
  const source = await readFile(new URL("../assets/app.js", import.meta.url), "utf8");
  assert.ok(source.length > 0);
  assert.doesNotThrow(() => new Script(source, { filename: "assets/app.js" }));
});

test("outbound progress payload is trimmed below the API parser limit without changing local history", async () => {
  const source = await readFile(new URL("../assets/app.js", import.meta.url), "utf8");
  const start = source.indexOf("const MAX_PROGRESS_REQUEST_BYTES=15*1024;");
  const end = source.indexOf("function scheduleProgressSync(delay){", start);
  assert.ok(start >= 0 && end > start, "progress request size helper should exist");

  const helperSource = source.slice(start, end) + "\nglobalThis.buildProgressRequestBody = buildProgressRequestBody;";
  const sandbox = { TextEncoder, cleanDeviceStats: (value) => value };
  runInNewContext(helperSource, sandbox);

  const topicKeys = [
    "nas", "int", "bel", "kon", "bhs", "sil", "ana", "ind", "hit", "der", "kec",
    "cer", "fan", "fse", "fma", "pel", "jej", "sos", "tik", "pro", "rad"
  ];
  const stats = {};
  for (let device = 0; device < 16; device += 1) {
    const id = "device_" + String(device).padStart(2, "0");
    stats[id] = Object.fromEntries(topicKeys.map((key) => [key, { n: 100000000, c: 100000000 }]));
  }

  const practiceHistory = Array.from({ length: 30 }, (_, index) => ({
    id: "practice-" + index,
    createdAt: new Date(Date.UTC(2026, 11, 11, 12, 0, 0) - index * 60000).toISOString(),
    d: "11/12/2026 12.00",
    k: "nas",
    subtest: "TWK",
    title: "T".repeat(100),
    total: 10,
    score: 50,
    max: 50,
    pct: 100,
    correct: 10,
    incorrect: 0,
    bestScores: 0,
    tkp: false
  }));
  const tryoutHistory = Array.from({ length: 10 }, (_, index) => ({
    id: "tryout-" + index,
    createdAt: new Date(Date.UTC(2026, 11, 11, 12, 0, 0) - index * 3600000).toISOString(),
    d: "11/12/2026 12.00",
    TWK: 100,
    TIU: 100,
    TKP: 200,
    ok: true,
    r: "k".repeat(110)
  }));
  const progress = { version: 1, stats, practiceHistory, tryoutHistory };

  const body = sandbox.buildProgressRequestBody("progress-user-a", 1, progress);
  const outbound = JSON.parse(body);

  assert.ok(Buffer.byteLength(body, "utf8") <= 15 * 1024);
  assert.deepEqual(JSON.parse(JSON.stringify(outbound.progress.stats)), stats);
  assert.ok(
    outbound.progress.practiceHistory.length < practiceHistory.length ||
    outbound.progress.tryoutHistory.length < tryoutHistory.length
  );
  assert.equal(progress.practiceHistory.length, 30);
  assert.equal(progress.tryoutHistory.length, 10);
});

test("practice counters are serialized across tabs or use a tab-scoped identity", async () => {
  const source = await readFile(new URL("../assets/app.js", import.meta.url), "utf8");
  assert.match(source, /navigator\.locks\.request/);
  assert.match(source, /sessionStorage\.getItem\(key\)/);
  assert.match(source, /await rec\(it\.k,sc,5\)/);
});
