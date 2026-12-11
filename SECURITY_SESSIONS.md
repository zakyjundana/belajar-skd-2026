# Session and token security — Step 04

## Session cookies

- Sessions are signed with HMAC-SHA-256 using the existing server-side `SESSION_SECRET`.
- The cookie remains `HttpOnly`, `Secure`, `SameSite=Lax`, and `Path=/`, with a seven-day absolute lifetime.
- New sessions include a cryptographically random 256-bit session ID. Only the SHA-256 hash of that ID is stored in D1.
- Every authenticated request verifies the signature, expiry, user verification state, account `session_version`, and matching non-revoked `auth_sessions` row.
- Logout marks the individual session row as revoked and clears the browser cookie. A copied cookie therefore stops authenticating after server-side revocation.
- Password reset still increments `users.session_version`, invalidating every session for that account.
- Expired and revoked session rows are pruned opportunistically when a new session is created.

## Compatibility rollout

- Cookies issued before this migration do not contain a session ID. They remain accepted under the original signature, seven-day expiry, and `session_version` checks so deployment does not force every active learner to log in again.
- A legacy cookie cannot be individually revoked server-side because no session record exists for it. Clearing it on logout removes it from that browser; a copied legacy cookie can remain valid only until its original expiry or until the account's `session_version` changes.
- A successful new login creates a revocable server-side session. All newly issued sessions support individual logout.

## One-time email tokens

- Email verification and password-reset tokens remain 256-bit random values. D1 stores only SHA-256 hashes, with purpose and expiry checks.
- Issuing a replacement token removes the prior token rows for the same user and purpose, including consumed rows, preventing token-row accumulation.
- New verification and reset links carry their one-time token in the URL fragment, which browsers do not send in HTTP requests or referrer headers. The page removes the fragment immediately and keeps the token in memory only for the verification/reset request.
- Previously sent links that still use query parameters remain supported. The account page sets `Referrer-Policy: no-referrer` and `Cache-Control: no-store` to reduce exposure while those links are used.

## Migration and rollout

1. Apply `0005_revocable_sessions.sql` to the isolated Preview D1 database.
2. Deploy the branch to Pages Preview and validate login/session lookup/logout plus existing legacy-cookie compatibility.
3. Back up Production D1 and apply the same migration to the Production D1 database.
4. Merge the reviewed pull request and verify the Production deployment.
5. No new Cloudflare secret or payment configuration change is required.

## Tests

Run `npm test`. Session tests cover signed issuance, hash-only session storage, session lookup, server-side logout revocation, tampered and oversized cookie rejection, and pre-migration cookie compatibility.
