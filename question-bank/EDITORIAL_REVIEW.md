# Step 10 — Editorial explanation batch

## Scope

This first release adds option-by-option explanations to 10 Batch 02 items:
- 5 TWK questions covering Pancasila principles.
- 5 TKP questions covering technology adaptation, self-development, team leadership, time management, and knowledge transfer.

The explanations are maintained in `batch-02-editorial-explanations.js`, separate from the source question bank. The file attaches notes by stable question ID after Batch 02 loads and before the application initializes.

## Integrity safeguards

- Objective answer indices are not changed.
- TKP score arrays are not changed; each explanation is checked against the existing score at the corresponding original option position.
- The application already maps explanation letters through the option shuffle, so randomized A–E display remains aligned with the original option.
- Automated tests require exactly five explanations per enriched item, enforce non-empty item-specific text, and verify that answer keys and score arrays remain byte-for-byte equivalent at the tested fields.
- The question-bank audit loads the editorial sidecar and counts TKP score rationales as well as objective option explanations.

## Editorial status

These are internally drafted AI-assisted learning explanations, not a certified or independent subject-matter review. They explain the existing answer and score assignments; they do not certify that every underlying question or scoring rubric is substantively final. Further expansion should follow in reviewed batches, with questionable TKP score ordering or legal/factual claims flagged rather than rationalized automatically.

## Next review priorities

1. Independently review TKP option-score ordering before extending rationales to more items.
2. Add source-backed references where TWK questions test specific constitutional, statutory, or institutional facts.
3. Extend coverage in small batches and keep the answer-key change log separate from explanation edits.
