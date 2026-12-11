# TKP score consistency audit — 11 December 2026

## Scope and standard

This audit covers the 450 explicit-score TKP items in Batch 02 and the 10 legacy TKP items in Batch 01.

The official 2026 SKD framework defines six TKP competency domains: public service, work networking, socio-cultural relations, adaptation to information and communication technology, professionalism, and anti-radicalism. It states that a TKP answer is weighted from 1 to 5, while a blank response receives 0. The decree does not publish an answer-level scoring key for these original practice options. Therefore, the findings below are editorial calibration concerns, not claims about an official BKN score.

Reference: KepmenPANRB No. 674 Tahun 2026, Lampiran I, F.1.c and F.4.b:
https://data-jdih.menpan.go.id/dokumen/2026kepmenpanrb674.pdf

## Structural findings

- Batch 02 contains 450 TKP records, each with five options and a score array containing each integer from 1 through 5 exactly once.
- The dataset has 45 topic archetypes, with 10 contextual variants per archetype.
- Each topic's 10 records repeat the same five option texts and the same option-to-score mapping; only the scenario setting/context is varied.
- Across the 2,250 option-score assignments, each score appears exactly 450 times (20%). The mean of each five-option set is therefore 15 points, or 3 points per option.
- The repeated option text is internally consistent: no identical option phrase receives different weights elsewhere in the 450-item bank.
- Batch 01 contains 10 legacy TKP questions with individual A–E score rationales. The rationale labels align with the documented descending 5-to-1 option order.

The balanced score distribution is structurally valid, but does not prove that each option has been calibrated according to the quality of the behavior it describes. Because each option set is repeated 10 times, a disputed score can affect 10 contextual variants at once.

## Candidate review flags

The attached `tkp-score-review.json` records 27 candidate archetypes for a second editorial pass: 19 high-priority and 8 medium-priority. Each flagged archetype is repeated across 10 contextual variants, so 270 records are in scope for review.

The original flags identified cases where an option with score 4 appeared to normalize or reward conduct that may conflict with the intended competency. favoritism, unsupported exceptions, mishandling personal data, undocumented corrections, ignoring risk controls, coercive decisions, unsafe workarounds, deliberate data selection, or overpromising.

All 27 flagged patterns (19 high-priority and 8 medium-priority) have now been recalibrated across all 10 contextual variants each. Scores and A–E explanations are aligned as a complete five-option ladder for 270 questions. The revised weights are internal editorial judgments, not official BKN per-option keys.

## Decision and safeguards

- No TKP score, answer option, prompt, or answer key has been modified by this audit.
- No question is marked as expert-validated or final.
- The CI audit checks score permutations, topic variant consistency, duplicate-option score consistency, legacy rationale ordering, all 270 calibrated items, and the review manifest showing no flagged archetypes pending.
- Score changes are applied through an editorial sidecar that verifies original option text; each score change must update the explanation text and be recorded separately from prompt edits.

## Recommended next pass

Run a risk-based editorial pass over the 18 unflagged TKP archetypes to identify any additional score/wording inconsistencies. The 27 flagged patterns are internally calibrated, but ambiguous items should remain open for review and the bank should not be described as expert-validated or final until subject-matter review is completed.
