# Account progress sync — Step 08

## Purpose

Keep learning progress available when a learner changes device or browser. The browser remains usable offline; signed-in progress is backed up to the learner's own account and merged on the next successful connection.

Payment, donation, and access-gate behavior are not part of this step.

## Data stored

The account snapshot contains only:
- Cumulative practice counters grouped by topic and device.
- The 30 most recent practice-session summaries.
- The 10 most recent tryout summaries, including the 110-character result board used by the homepage.

It does not store question text, selected answers, passwords, session cookies, email tokens, or payment information.

## Merge behavior

- Practice counters are monotonic per-device counters. Where supported, the browser uses the Web Locks API to serialize counter updates across tabs sharing a device ID. Browsers without Web Locks use a session-scoped tab ID to prevent concurrent tabs from overwriting the same counter. A merge takes the maximum counter for a given device and topic, then totals all counter identities.
- Practice and tryout summaries carry unique record IDs. A merge unions records by ID, sorts by creation time, and retains the most recent 30 practice sessions and 10 tryouts.
- Writes use an account-scoped revision number. If two devices save concurrently, the older revision receives HTTP 409; the client fetches the latest snapshot, merges, and retries rather than blindly overwriting it.
- When a different account signs in on the same browser, the previous account's cached progress is cleared before the new account's progress is loaded. Existing legacy local progress without an owner marker is imported to the first account that syncs on that browser.

## API and access control

- `GET /api/progress`: returns only the snapshot belonging to the authenticated, email-verified user.
- `PUT /api/progress`: requires the same-origin Origin header, a valid session, a revision number, and a strictly validated progress payload.
- The server derives `user_id` from the verified session. The client includes the account ID seen in GET only as an assertion; PUT returns 409 if that identity no longer matches the live session, preventing a tab/account switch from mixing snapshots. It is never used as a row selector.
- Request bodies use the existing 16 KiB streaming JSON limit.
- Unknown topic keys, invalid counters, duplicate/invalid record IDs, malformed history, and invalid tryout result boards are rejected.
- The endpoint remains behind the default authenticated API middleware; no public-route exception is added.

## Migration and deployment

Migration `0006_user_learning_progress.sql` creates one D1 row per account. No existing user, session, question-bank, or payment rows are modified.

1. Export a current Preview D1 backup.
2. Apply `migrations/0006_user_learning_progress.sql` to the **Preview D1 database only**.
3. Deploy this branch to Pages Preview and confirm that a signed-in learner can start with an empty account snapshot.
4. Complete a practice session and a tryout, reload the page, and confirm the dashboard/history persist.
5. Sign in to the same account in another browser/device and confirm the merged counters and histories load. Make a change on both devices and confirm revision conflicts are merged rather than lost.
6. Back up Production D1 before applying the migration to Production. Only deploy to `main` after the Preview flow and migration have been verified.

The migration can be run from the Cloudflare dashboard's D1 Console by selecting the Preview database and executing the SQL file. Do not run it against Production until Preview verification is complete.

## Operational limits

- Up to 16 counter identities are retained in a snapshot (one shared device ID where Web Locks are available, or one session-scoped tab ID otherwise).
- A maximum of 30 practice summaries and 10 tryout summaries are retained; cumulative topic counters remain available beyond those history limits.
- Outbound sync JSON is kept at or below 15 KiB, below the shared 16 KiB request parser limit. If necessary, only the oldest history summaries are omitted from the cloud snapshot; local browser history and cumulative counters remain intact.
- Offline activity remains in localStorage and is uploaded when the browser is online and the account session is valid.
- If the database table is unavailable, the app shows a sync warning but keeps the local progress intact.

## Tests

Run `npm test`. `tests/progress.test.mjs` covers anonymous denial, empty reads, account-scoped writes, revision conflicts, invalid payload rejection, and cross-origin write rejection.
