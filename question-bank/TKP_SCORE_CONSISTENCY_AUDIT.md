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

The 19 high-priority patterns have since been recalibrated across all 10 contextual variants each. Scores and A–E explanations are now aligned as a complete five-option ladder. Eight medium-priority patterns remain pending. The revised weights are internal editorial judgements, not official BKN per-option keys.

## Decision and safeguards

- No TKP score, answer option, prompt, or answer key has been modified by this audit.
- No question is marked as expert-validated or final.
- The CI audit checks score permutations, topic variant consistency, duplicate-option score consistency, legacy rationale ordering, all 190 calibrated items, and the pending medium-priority review manifest.
- Score changes, once approved as an editorial decision, must update the explanation text and be recorded separately from prompt edits.

## Recommended next pass

Re-rank the 20 high-priority candidates first. For each one, write a brief score ladder (5 to 1) tied to observable behavior, then test the changed scores against all 10 context variants. Review the 7 medium-priority items afterward. Keep any genuinely ambiguous options out of the “final” bank until the wording or scoring rationale is clarified.
