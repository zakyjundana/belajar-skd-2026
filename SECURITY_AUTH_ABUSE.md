# Authentication abuse protection — Step 03

## Scope

This step adds independent rate-limit buckets to the existing D1-backed authentication limiter and places a strict size ceiling on JSON request bodies handled by the shared API parser.

No database migration or new Cloudflare secret is required. Existing `auth_rate_limits` storage and `SESSION_SECRET` are reused.

## Rate-limit dimensions

The limiter now checks up to three independent fixed-window buckets:

1. **IP + identity:** preserves the existing per-client/per-email limit.
2. **Identity:** limits attempts against one email address even when requests come from different IP addresses.
3. **IP:** limits high-volume requests from one client across different email addresses.

Only SHA-256 digests of the bucket material are stored. Raw email addresses and IP addresses are not written to `auth_rate_limits`.

| Endpoint | IP + identity | Identity across IPs | IP across identities | Window |
| --- | ---: | ---: | ---: | --- |
| Login | 10 | 20 | 100 | 15 minutes |
| Register | 5 | 5 | 30 | 1 hour |
| Forgot password | 3 | 3 | 30 | 1 hour |
| Resend verification | 3 | 3 | 30 | 1 hour |
| Reset password | 5 (IP only) | — | — | 1 hour |

A request is rejected with HTTP 429 when any applicable bucket exceeds its limit. The limiter fails closed if its D1-backed store cannot be used.

## Request body limit

The shared `readJson()` parser reads request streams incrementally and rejects JSON bodies larger than 16 KiB. This protects authentication JSON endpoints and the checkout JSON endpoint without relying only on a client-supplied `Content-Length` header.

## Operational notes

- Fixed windows continue to use the existing `auth_rate_limits` table and its expiry index.
- This is application-level throttling, not a substitute for Cloudflare WAF or platform-level DDoS protection.
- The limits should be reviewed against real traffic before being tightened. The IP ceilings are intentionally higher than per-email ceilings to reduce friction for users sharing school, campus, office, or household networks.
- The isolated Pages Preview environment has its own `SESSION_SECRET` and D1 binding so auth endpoints can be smoke-tested without Production credentials.
- Preview does not have a Resend sending credential; registration and password-reset email delivery are therefore not part of the Preview smoke test.
- Production rollout requires only a normal Pages code deployment; there is no D1 schema or secret change.

## Tests

Run `npm test`. New tests verify the combined bucket, cross-IP identity bucket, cross-identity IP bucket, fail-closed behavior, JSON parsing, malformed input, and the 16 KiB body ceiling.
