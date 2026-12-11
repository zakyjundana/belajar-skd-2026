# Password hardening — Step 02

## Stored verifier versions

- **Version 0 (legacy):** PBKDF2-HMAC-SHA-256, 100,000 iterations, 128-bit per-user random salt, raw UTF-8 password input. Existing accounts keep working.
- **Version 1 (current):** HMAC-SHA-256 using a separate server-side `PASSWORD_PEPPER` over the NFKC-normalized password, then PBKDF2-HMAC-SHA-256 with 100,000 iterations and a fresh 128-bit salt. The database stores `password_version = 1`; the pepper is never stored in D1.
- The algorithm version is explicit so future changes do not silently reinterpret existing hashes.

## Why PBKDF2 remains at 100,000

OWASP currently recommends 600,000 iterations for PBKDF2-HMAC-SHA-256. Cloudflare Workers production has a runtime ceiling of 100,000 iterations in workerd; exceeding it throws `NotSupportedError`. Increasing the number in this project would therefore break password hashing on Workers rather than strengthen it. References:
- Cloudflare workerd discussion of the production PBKDF2 iteration ceiling: https://github.com/cloudflare/workerd/issues/1346
- OWASP Password Storage Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html
- Cloudflare Web Crypto support: https://developers.cloudflare.com/workers/runtime-apis/web-crypto/

The pepper is defense-in-depth against a database-only compromise; it does **not** make PBKDF2 at 100,000 iterations equivalent to the stronger memory-hard KDFs OWASP prefers, or to PBKDF2's 600,000-iteration FIPS setting. A future move to a password KDF that can run safely in the selected hosting environment (preferably Argon2id) should be evaluated separately.

## New password policy

- New registrations and password resets require 15–128 Unicode code points after NFKC normalization.
- Spaces and passphrases are allowed; no uppercase/number/symbol composition rules are imposed.
- Existing passwords are not rejected at login merely because they are shorter than 15 characters. A successfully verified legacy password can still be re-hashed to v1 even when shorter than 15; the 15-character minimum applies only when the user chooses a new password or resets it.
- NIST SP 800-63B-4 specifies a 15-character minimum for single-factor passwords and says not to impose composition rules: https://pages.nist.gov/800-63-4/sp800-63b.html

## Migration behavior

1. Migration `0004_password_version.sql` adds `password_version INTEGER NOT NULL DEFAULT 0`; it does not rewrite password hashes.
2. Existing accounts are tagged version 0 by default.
3. Registration and password reset require `PASSWORD_PEPPER` and create version 1 hashes.
4. A successful login with a version 0 hash schedules a compare-and-swap rehash using `context.waitUntil()`. The login response is not delayed; failed background rehash does not deny a valid login.
5. Version 1 login requires the same `PASSWORD_PEPPER`. Do not rotate this secret without a versioned pepper-rotation plan.

## Secret management and Production rollout

- Generate an independent secret of at least 32 random bytes for `PASSWORD_PEPPER`. Do not reuse `SESSION_SECRET`, Resend keys, or any other secret.
- Preview and Production use different random `PASSWORD_PEPPER` secrets because they use different D1 databases.
- The Preview and Production Pages environments have both been configured with their respective secret.
- Migration `0004_password_version.sql` has been applied to both Preview and Production D1 databases.
- A Production D1 backup was exported and successfully restored into a separate test database before the Production migration.
- Step 02 is merged into `main` and deployed to the `belajarskd` Production Pages project. Existing accounts remain compatible and are upgraded to v1 after successful logins where background rehash succeeds.
- Keep the pepper in a secure password manager/secret vault. Cloudflare does not reveal secret values after they are set.

## Tests

Run `npm test`. Password tests cover v0 compatibility, v1 pepper verification, wrong-password and wrong-pepper rejection, Unicode normalization, malformed hashes, the runtime iteration ceiling, and the new password-length policy.
