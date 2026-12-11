import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const context = { window: {} };
vm.runInNewContext(
  readFileSync(new URL("../question-bank/batch-02.js", import.meta.url), "utf8"),
  context
);
const batch = context.window.SKD_BATCH_02;

test("editorial batch 02 contains 1,100 questions in the expected distribution", () => {
  assert.equal(batch.question_count, 1100);
  assert.deepEqual({ ...batch.distribution }, { TWK: 300, TIU: 350, TKP: 450 });
  assert.equal(batch.questions.length, 1100);
});

test("every question has a unique id, five distinct options, and an explanation", () => {
  const ids = new Set();
  for (const question of batch.questions) {
    assert.ok(question.id);
    assert.ok(!ids.has(question.id), question.id);
    ids.add(question.id);
    assert.equal(question.o.length, 5, question.id);
    assert.equal(new Set(question.o).size, 5, question.id);
    assert.ok(question.p && question.p.trim(), question.id);
    assert.ok(question.k, question.id);
  }
});

test("objective answer indexes and TKP score maps are valid", () => {
  for (const question of batch.questions) {
    if (question.tkp) {
      assert.deepEqual([...question.scores].sort(), [1, 2, 3, 4, 5], question.id);
    } else {
      assert.ok(Number.isInteger(question.a), question.id);
      assert.ok(question.a >= 0 && question.a < 5, question.id);
    }
  }
});

test("every tryout TIU pool has enough editorial questions for its selection quota", () => {
  const required = { sil: 4, ana: 6, ind: 3, hit: 5, der: 5, kec: 2, cer: 3, fan: 2, fse: 2, fma: 3 };
  const counts = Object.create(null);
  for (const question of batch.questions) counts[question.k] = (counts[question.k] || 0) + 1;
  for (const [key, amount] of Object.entries(required)) assert.ok((counts[key] || 0) >= amount, key);
});

test("figural matrix prompts retain a structured grid", () => {
  const items = batch.questions.filter(q => q.topic === "Figural – Matriks simbol");
  assert.equal(items.length, 10);
  for (const item of items) assert.match(item.q, /<table><tbody>/, item.id);
});
