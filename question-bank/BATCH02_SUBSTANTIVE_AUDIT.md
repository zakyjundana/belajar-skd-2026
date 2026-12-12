# Batch 02 — substantive audit report

**Audit date:** 12 December 2026  
**Scope:** all 1,100 records in `question-bank/batch-02.js`  
**Status:** interim audit; `review_required`  
**Purpose:** improve editorial correctness and alignment with the official SKD competency framework. This is not a government publication, BKN answer key, independent SME sign-off, or psychometric validation.

## 1. Official reference basis

The content mapping in this pass uses **Keputusan Menteri PANRB Nomor 674 Tahun 2026**, especially Lampiran II (SKD competency domains) and Lampiran I (test composition, time and scoring rules).

- [Official KepmenPANRB No. 674/2026 PDF](https://data-jdih.menpan.go.id/dokumen/2026kepmenpanrb674.pdf)
- [JDIH Kementerian PANRB document record](https://jdih.menpan.go.id/dokumen-hukum/keputusan-menteri-pendayagunaan-aparatur-negara-dan-reformasi-birokrasi-nomor-674-tahun-2026-tentang-2140)
- [BKN — planned CASN 2026/2027 schedule information](https://www.bkn.go.id/dimulai-27-november-bkn-siapkan-proses-pendaftaran-casn-2026-2027-yang-lebih-sederhana-mudah-dan-transparan/)

The government source establishes the competency framework and scoring range. It does **not** certify these editorial questions or publish per-option TKP answer scores.

## 2. Full-bank structural audit

| Check | Result |
|---|---:|
| Total Batch 02 records | 1,100 |
| TWK / TIU / TKP | 300 / 350 / 450 |
| Exact duplicate prompts | 0 |
| Missing topic or difficulty labels | 0 |
| Structural errors in automated audit | 0 |
| Full A–E option explanations | 455 / 1,100 (41%) |
| Questions still missing five item-specific option explanations | 645 / 1,100 (59%) |
| Reused rationale texts | 91 rationale groups across 802 records |

The duplicate-prompt issue in TIU percentage items was corrected by changing the underlying data and rechecking the keyed answer, not by weakening the duplicate detector.

The repeated-rationale observation is an editorial warning: contextual variations often reuse the same rationale text. A correct shared principle can be useful, but an explanation should still address the actual facts and options in each question.

## 3. Substantive corrections completed

### TWK — 50 items revised

Five ten-item archetypes had been placed under subject labels that did not describe their actual content. They were rewritten and remapped:

| Item family | Revised competency focus |
|---|---|
| TWK-020 | Bahasa Indonesia — standard language and clear official digital communication |
| TWK-021 | Integritas — honesty and trustworthiness in records and work processes |
| TWK-022 | Integritas — personal accountability and correction of one's own errors |
| TWK-023 | Nasionalisme — national/public interest above narrow organisational interests |
| TWK-024 | Bela Negara — public preparedness and responsible participation |

The rest of the TWK bank still requires a question-by-question explanation and factual review. The five revisions improve domain mapping; they do not amount to legal or constitutional certification of all 300 TWK questions.

### TIU — 200 items revised or specifically checked

- **40 Analitis items** were rewritten as constraint-based reasoning problems (precedence, schedules, valid combinations and one-to-one assignments). They are no longer verbal word-analogy questions under the Analitis label.
- **40 Penalaran Induktif items** were rewritten around observable patterns and generalisation. Each item now states a reproducible numeric pattern, and its key is checked against that rule.
- **10 Analogi Figural items** were rewritten as visual-direction transformation analogies: the transformation from the first arrow pair must be applied to a second arrow.
- **10 Matriks Figural items** were diversified into multiple rules (shape cycles, direction rotations, row/column relationships and element-count progressions), rather than ten repetitions of one checkerboard rule.
- **60 percentage items** were checked for whole-count arithmetic. 51 prompts had totals adjusted so the stated percentage yields an exact integer; nine were already exact. Distractors and keys were recalculated, and explanations were standardised with units.
- **50 ratio items** were checked and normalised for consistent units in the stem, key and explanation.
- **40 work-rate items** were checked against the combined-rate formula.
- **30 numeric-series items** were checked for constant-difference, geometric and alternating-difference patterns.
- **50 syllogism items** use five recurring logical forms. Ten conditional items had awkward wording about a report being issued corrected; their explanation states the modus-tollens inference explicitly.

The numerical, series, ratio, work-rate and revised domain checks are protected by automated tests. Automated arithmetic checks do not replace an independent review of wording, ambiguity or difficulty.

### TKP — all 450 items internally calibrated

- 45 archetypes × 10 contextual variants.
- Each option set has exactly one instance of each editorial score from 1 to 5.
- Five A–E score explanations are attached to every Batch 02 TKP item.
- The audit reports 450 items with calibrated mappings and no repeated option text with conflicting scores.

These are **internal editorial judgments**. KepmenPANRB establishes that TKP options are weighted from 1 to 5; it does not provide the official score for each option in this privately authored bank. The 450 mappings are not official BKN keys and have not been psychometrically calibrated or approved by an independent subject-matter panel.

## 4. Automated validation

The current CI workflow runs:

1. `npm test`
2. `npm run audit:questions`
3. `npm run audit:tkp-scores`

The latest completed run on the audit branch passed. The audit reports 1,100 unique prompts, zero structural errors, and complete topic/difficulty labels; the TKP audit reports 45 calibrated archetypes and 450 aligned score/rationale records.

## 5. Open review requirements — do not mark final

1. **645 objective questions still need option-by-option explanations.** The current question-specific rationale field is not equivalent to five justified explanations for each option.
2. **91 repeated rationale groups across 802 records need an editorial pass.** Confirm that each scenario variation is actually addressed and not merely receiving a copied generic explanation.
3. **Independent subject-matter review remains outstanding** for TWK legal/constitutional references, TIU reasoning and edge cases, and TKP option ordering.
4. **Psychometric review has not been done.** There are no pilot-response statistics, item-discrimination metrics, or evidence that difficulty labels are empirically calibrated.
5. **Authenticated browser testing of the learning/tryout flows remains a separate release gate.**

Keep `content_review_status: "review_required"`. Do not describe Batch 02 as final, official, government-endorsed or expert-validated.

## 6. Editorial disclosure

All Batch 02 questions are independently authored practice material mapped to the official competency framework. They are not official BKN/PANRB questions, leaked CAT questions or government-endorsed answer keys. For actual selection rules, eligibility and personal exam schedules, users must follow the latest government and recruiting-agency announcements.
