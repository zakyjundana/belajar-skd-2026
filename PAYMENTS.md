# Belajar SKD 2026 — Accounts & Payment Infrastructure

This document describes the account and payment foundation currently deployed to Cloudflare Pages. Production checkout remains disabled; Premium plan rows are draft values and inactive.

## Architecture

- Cloudflare Pages Functions: account and payment API routes.
- Cloudflare D1: separate databases for Preview and Production.
- Email/password accounts: PBKDF2-HMAC-SHA-256 password hashes with per-user random salt.
- Resend: transactional email for account verification and password recovery (sending subdomain DNS verified; sender, reply-to and API-key Secret entries configured in Cloudflare Preview and Production; end-to-end delivery test pending).
- KlikQRIS In-House: dynamic QRIS invoice creation and provider status verification.
- Sessions: signed, HttpOnly, Secure, SameSite=Lax cookies. Password reset increments the user's session version and invalidates prior sessions.

## Account page and API routes

The account UI is at `/account.html` and is linked from the main navigation.

- POST `/api/auth/register`
- POST `/api/auth/login`
- POST `/api/auth/verify-email`
- POST `/api/auth/resend-verification`
- POST `/api/auth/forgot-password`
- POST `/api/auth/reset-password`
- GET `/api/auth/me`
- POST `/api/auth/logout`

Registration requires an 8-128 character password and email verification. Verification links expire after 24 hours; password-reset links expire after 30 minutes. Both are single-use, and only their SHA-256 token hashes are stored in D1.

Passwords use PBKDF2-HMAC-SHA-256 with 100,000 iterations and a unique 16-byte random salt per account. This is the maximum iteration count supported by the current Cloudflare Workers WebCrypto runtime; requesting more throws `NotSupportedError` and causes registration to fail. It is below OWASP's 600,000-iteration PBKDF2-HMAC-SHA-256 recommendation, so treat it as a platform-constrained compromise while this app runs on this runtime. Auth endpoints use D1-backed rate limits.

## Transactional email — end-to-end test pending

The backend sends email through the Resend HTTP API. The following variables must remain configured in each Cloudflare Pages environment. Cloudflare currently has entries for these settings in Preview and Production; the API key values are redacted by Cloudflare, so successful delivery still needs to be confirmed with an end-to-end test:

- `RESEND_API_KEY` — Secret; use a Resend key with Sending Access scoped to the verified sending domain.
- `EMAIL_FROM` — plain text; recommended sender: `Belajar SKD 2026 <akun@mail.vibeshotstud.xyz>`.
- `EMAIL_REPLY_TO` — optional plain-text email address for replies. This is already configured in both Preview and Production to the owner's primary inbox. The code reads this variable; do not hardcode the mailbox address.
- `PUBLIC_APP_URL` — already configured separately for Preview and Production.

### Domain and DNS setup

Use `mail.vibeshotstud.xyz` as the dedicated sending subdomain in Resend. The Cloudflare zone for `vibeshotstud.xyz` is active. Its apex currently has Titan MX and SPF records, so do not replace or edit the root-domain mail records for this integration.

1. Completed: `mail.vibeshotstud.xyz` was added to Resend, and its DKIM and both SPF CNAME records show Verified. Resend's Enable Sending toggle is on; Enable Receiving is off.
2. Completed: the DNS records were added only to the `mail` subdomain; existing apex Titan MX/SPF records were left unchanged.
3. Completed: a restricted Sending Access API key was created and Secret entries exist in both Cloudflare Preview and Production. Do not expose the key in GitHub or chat.
4. Pending: test registration, email verification, login, forgot password and reset password in Preview with a real inbox.
5. Only after Preview passes, perform the equivalent end-to-end smoke test on Production.

A dedicated paid mailbox is not required just to send from the verified subdomain. The primary inbox is used as `EMAIL_REPLY_TO`, so replies are delivered to an address that can receive mail.

Never put the API key in GitHub, frontend code, or chat. Do not use a made-up sender address. The sending domain must be verified and controlled by the account owner. Resend's guide: https://resend.com/guides/email/custom-domain-email-without-mailbox

## D1 databases and environment status

The migrations below have already been applied to both databases:

1. `migrations/0001_payment_foundation.sql`
2. `migrations/0002_email_password_auth.sql`

| Environment | D1 database | Binding | Status |
|---|---|---|---|
| Preview | `belajar-skd-payments` | `DB` | Migrated; separate from Production |
| Production | `belajar-skd-production` | `DB` | Migrated; separate from Preview |

Both environments now have a `SESSION_SECRET`, a `PUBLIC_APP_URL`, `EMAIL_FROM`, `EMAIL_REPLY_TO`, and a `RESEND_API_KEY` Secret entry; `PAYMENTS_ENABLED=false`. Preview and Production health checks have returned `database: true`. The Secret values are not readable through the Cloudflare API, and email delivery has not yet been confirmed end to end.

Two draft package rows are seeded inactive:
- `premium_30d`: Rp49,000 / 30 days
- `premium_90d`: Rp99,000 / 90 days

These are planning values only, not approved prices. Keep `is_active = 0` until pricing and Premium access rules are confirmed.

## KlikQRIS endpoints

Production base URL: `https://klikqris.com/api`  
Sandbox base URL: `https://klikqris.com/api/sandbox`

- POST `/qris/create`
- GET `/qris/status/{order_id}`
- Callback: POST `/api/webhooks/klikqris`

The backend stores the returned transaction signature, compares it with the callback signature, and calls the KlikQRIS status endpoint before recording a payment. It checks order ID, signature and total amount. The displayed amount must come from the provider's `total_amount` because KlikQRIS may add a unique amount.

## Current safety switches

Preview and Production:
- `PAYMENTS_ENABLED=false`
- `KLIKQRIS_MODE=sandbox`
- Plan rows remain inactive.
- No KlikQRIS API credentials have been configured as part of this rollout.

Do not turn on payments or live mode until sandbox create/status/callback tests pass, exactly one subscription is created for a paid transaction, prices are approved, and support/refund procedures are ready.

## Remaining product work

- Configure and verify Resend in Preview; run the complete email-auth test.
- Add the production Resend key and sender only after Preview passes.
- Run the complete production account smoke test.
- Implement server-side Premium entitlements and learning-feature restrictions.
- Complete KlikQRIS sandbox testing before enabling any checkout.
- The learning app still stores learning progress in localStorage; account login does not yet sync progress between devices.
