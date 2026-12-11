import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { auditTkpScores } from "../scripts/audit-tkp-scores.mjs";

function loadBank(path, globalName) {
  const context = { window: {} };
  vm.runInNewContext(readFileSync(new URL(path, import.meta.url), "utf8"), context);
  return context.window[globalName];
}

const batch01 = loadBank("../question-bank/batch-01.js", "SKD_BATCH_01");
const batch02 = loadBank("../question-bank/batch-02.js", "SKD_BATCH_02");
const reviewManifest = JSON.parse(
  readFileSync(new URL("../question-bank/tkp-score-review.json", import.meta.url), "utf8")
);
const report = auditTkpScores(batch01, batch02, reviewManifest);

test("all Batch 02 TKP items use each score from 1 to 5 exactly once", () => {
  assert.equal(report.batch02QuestionCount, 450);
  assert.deepEqual(report.scoreDistribution, { 1: 450, 2: 450, 3: 450, 4: 450, 5: 450 });
});

test("context variants retain a consistent option-to-score mapping within each topic", () => {
  assert.equal(report.topicCount, 45);
  assert.equal(report.distinctOptionScoreMappings, 45);
  assert.equal(report.conflictingRepeatedOptionTexts, 0);
  assert.equal(report.uniquePromptCount, 450);
});

test("legacy TKP rationales remain aligned to the documented 5-to-1 option order", () => {
  assert.equal(report.legacyTkpQuestionCount, 10);
  assert.equal(report.errors.length, 0);
});

test("unresolved editorial candidates remain flagged rather than silently re-scored", () => {
  assert.equal(report.reviewFlagCount, 27);
  assert.equal(report.highPriorityReviewFlags, 19);
  assert.equal(report.mediumPriorityReviewFlags, 8);
  assert.equal(report.averageScorePerAnsweredItem, 3);
  assert.equal(reviewManifest.status, "review_required");
});
