import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const context = { window: {} };
const bankSource = readFileSync(new URL("../question-bank/batch-02.js", import.meta.url), "utf8");
const editorialSource = readFileSync(
  new URL("../question-bank/batch-02-editorial-explanations.js", import.meta.url),
  "utf8"
);

vm.runInNewContext(bankSource, context, { filename: "batch-02.js" });
const questionsBefore = new Map(
  context.window.SKD_BATCH_02.questions.map((question) => [
    question.id,
    JSON.stringify({ answer: question.a ?? null, scores: question.scores ?? null })
  ])
);
vm.runInNewContext(editorialSource, context, { filename: "batch-02-editorial-explanations.js" });

const questions = context.window.SKD_BATCH_02.questions;
const byId = new Map(questions.map((question) => [question.id, question]));
const expectedIds = [
  "SKD26-SET01-TWK-001",
  "SKD26-SET01-TWK-002",
  "SKD26-SET01-TWK-003",
  "SKD26-SET01-TWK-004",
  "SKD26-SET01-TWK-005",
  "SKD26-SET01-TKP-004",
  "SKD26-SET01-TKP-007",
  "SKD26-SET01-TKP-023",
  "SKD26-SET01-TKP-026",
  "SKD26-SET01-TKP-037"
];
const requiredKeys = ["A", "B", "C", "D", "E"];

test("Step 10 attaches ten item-specific five-option explanations", () => {
  assert.equal(context.window.SKD_BATCH_02_EDITORIAL_EXPLANATION_COUNT, expectedIds.length);
  const allTexts = [];

  for (const id of expectedIds) {
    const question = byId.get(id);
    assert.ok(question, `missing question ${id}`);

    const isTkp = ["pel", "jej", "sos", "tik", "pro", "rad"].includes(question.k);
    const field = isTkp ? "score_rationales" : "option_explanations";
    const explanations = question[field];

    assert.ok(explanations, `${id} has no ${field}`);
    assert.deepEqual(Object.keys(explanations).sort(), requiredKeys);
    for (const key of requiredKeys) {
      const explanation = explanations[key];
      assert.ok(typeof explanation === "string" && explanation.trim().length >= 65,
        `${id} option ${key} needs a specific explanation`);
      allTexts.push(explanation);
    }

    if (isTkp) {
      for (let index = 0; index < 5; index += 1) {
        const key = requiredKeys[index];
        assert.ok(explanations[key].startsWith(`Skor ${question.scores[index]} —`),
          `${id} option ${key} explanation must match its existing score`);
      }
    }

    const before = questionsBefore.get(id);
    const after = JSON.stringify({ answer: question.a ?? null, scores: question.scores ?? null });
    assert.equal(after, before, `${id} answer key or TKP scores changed`);
  }

  assert.equal(new Set(allTexts).size, allTexts.length,
    "every option explanation must be item-specific rather than copied from a template");
});
