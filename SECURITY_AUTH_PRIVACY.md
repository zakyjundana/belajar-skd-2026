# Account privacy and abuse protection — Step 07

## Scope

This step hardens public email-account lifecycle endpoints without changing the payment system.

## Account enumeration protection

Registration, forgot-password, and resend-verification keep their generic HTTP 202 response when an account is already verified, does not exist, is not eligible for the requested action, or an email dispatch/token-creation attempt fails after the request has passed basic validation and configuration checks.

Email dispatch failures are logged using only the error class name. Email addresses, one-time tokens, provider response bodies, and secrets are not logged.

A 202 response means the request was accepted for privacy; it is not a guarantee that the provider delivered an email. Users who do not receive a message should check spam and retry later. Operational delivery health should be monitored through the email provider dashboard rather than exposing per-account delivery state to anonymous callers.

Configuration failures detected before account lookup may still return HTTP 503 consistently to all callers.

## Email verification abuse protection

- `POST /api/auth/verify-email` now uses the existing D1-backed rate limiter.
- The limit is 10 attempts per client IP per fixed one-hour window.
- The limiter reuses `auth_rate_limits` and `SESSION_SECRET`; only the SHA-256 digest of the bucket material is stored.
- The route fails closed if its D1 limiter or session secret is unavailable.
- Rate limiting occurs before hashing the submitted token or executing token-consumption D1 writes.

The token remains 256 bits of random entropy, stored only as a SHA-256 hash, single-use, and time-limited.

## Operational impact

- No D1 migration.
- No new Cloudflare secret.
- No change to payment flags, KlikQRIS credentials, or gateway mode.
- No changes to Production configuration are required; normal code deployment is sufficient.
- Email delivery errors no longer produce account-specific HTTP 502 responses. This reduces account-enumeration signals but means a 202 cannot be used as a delivery receipt.

## Tests

Run `npm test`. `tests/auth-privacy.test.mjs` covers identical responses when email delivery fails, the IP rate limit on verification attempts, successful token consumption below the limit, and fail-closed behavior when limiter configuration is missing.
