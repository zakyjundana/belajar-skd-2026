import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { parseCsv } from "../scripts/analyze-pilot-responses.mjs";

const read = (path) => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const source = read("question-bank/batch-02.js");
const context = { window: {} };
vm.runInNewContext(source, context, { filename: "batch-02.js" });
const bank = context.window.SKD_BATCH_02;
const packet = JSON.parse(read("question-bank/tkp-independent-review-packet.json"));
const csv = parseCsv(read("question-bank/tkp-independent-review-response-template.csv"));

test("blind packet contains all 450 TKP variants across 45 archetypes", () => {
  assert.equal(packet.question_count, 450);
  assert.equal(packet.questions.length, 450);
  assert.equal(new Set(packet.questions.map((q) => q.question_id)).size, 450);
  assert.equal(new Set(packet.questions.map((q) => q.archetype_id)).size, 45);
});

test("blind packet hides internal scores, rationales, difficulty and review priorities", () => {
  for (const q of packet.questions) {
    assert.equal("scores" in q, false, q.question_id);
    assert.equal("score_rationales" in q, false, q.question_id);
    assert.equal("a" in q, false, q.question_id);
    assert.equal("difficulty" in q, false, q.question_id);
    assert.equal("priority" in q, false, q.question_id);
    assert.equal("review_focus" in q, false, q.question_id);
    assert.equal(q.options.length, 5, q.question_id);
  }
});

test("blind packet option text matches source exactly but shuffles the prior order", () => {
  const sourceById = new Map(bank.questions.filter((q) => q.id.includes("-TKP-")).map((q) => [q.id, q]));
  let changedOrderCount = 0;
  for (const q of packet.questions) {
    const original = sourceById.get(q.question_id);
    assert.ok(original, q.question_id);
    const reviewed = q.options.map((o) => o.text).slice().sort();
    const expected = [...original.o].sort();
    assert.equal(JSON.stringify(reviewed), JSON.stringify(expected), q.question_id);
    if (!q.options.every((o, index) => o.text === original.o[index])) changedOrderCount += 1;
  }
  assert.ok(changedOrderCount >= 400, "most items must conceal the original score order");
});

test("blind CSV has one response row per question and 22 consistent columns", () => {
  assert.equal(csv.length, 450);
  const headers = Object.keys(csv[0]);
  assert.equal(headers.length, 22);
  assert.ok(headers.includes("review_score_A"));
  assert.ok(headers.includes("review_score_E"));
  assert.ok(headers.includes("decision"));
  assert.ok(headers.includes("reviewer_code"));
  assert.ok(csv.every((row) => row.question_id && row.option_A && row.option_E));
});
