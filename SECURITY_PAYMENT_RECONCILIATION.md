# Payment reconciliation and recovery — Step 07

## Purpose

Recover payment records when a KlikQRIS invoice was created successfully but the corresponding invoice metadata was not persisted to D1, and reconcile old pending payments when a webhook was delayed or missed.

This is an operational recovery path, not a payment activation change.

## Protected endpoint

`POST /api/internal/payments/reconcile`

The endpoint:

- Requires a dedicated `PAYMENT_RECONCILE_SECRET` bearer token (32–256 characters).
- Requires `PAYMENTS_ENABLED=true` and valid KlikQRIS API credentials for the same Pages environment.
- Selects at most 20 `PENDING` records that have not been updated for at least five minutes.
- Queries the authenticated KlikQRIS merchant status endpoint for each candidate.
- Verifies order ID, provider signature, requested amount, final total, and provider status before changing D1.
- Recovers missing invoice metadata (amount due, signature, QR URL/direct URL, expiry) from the authenticated merchant API response.
- Applies verified `PAID` or `EXPIRED` transitions using the existing idempotent D1 batch path. A verified `PENDING` result only refreshes the invoice metadata.
- Does not trust the webhook payload as the source of payment truth and does not create another provider invoice.

The reconciliation route is in the middleware's exact public API allowlist only so a scheduler can call it without a visitor login. Its handler fails closed unless the separate bearer secret is configured and matches.

## Preview setup and manual test

1. Generate a new random secret of at least 32 bytes. Do not reuse `SESSION_SECRET`, `PASSWORD_PEPPER`, Resend credentials, or the KlikQRIS API key.
2. Add `PAYMENT_RECONCILE_SECRET` as a **Secret** in the Cloudflare Pages **Preview** environment only. Use the same value in the caller/scheduler.
3. Keep Preview on KlikQRIS sandbox and enable `PAYMENTS_ENABLED=true` only in Preview for the controlled sandbox test.
4. After deploying this branch to Preview, call:

```sh
curl --fail-with-body -X POST \
  "$PREVIEW_URL/api/internal/payments/reconcile" \
  -H "Authorization: Bearer $PAYMENT_RECONCILE_SECRET"
```

The response contains aggregate counts and per-order outcomes. Do not paste the bearer token into tickets, logs, screenshots, or chat.

## Production safety

- No D1 migration is required.
- This change does not change payment flags, gateway mode, credentials, merchant ID, or production configuration.
- Production payments remain disabled; do not enable Live payments as part of this step.
- Do not configure the reconciliation secret in Production while payment operations remain disabled.
- A scheduled caller is intentionally not added here. First validate the endpoint against a controlled Preview sandbox transaction, then add a scheduler targeting only the intended environment.

## Boundaries

- Only old `PENDING` rows are scanned. `FAILED` rows caused by ambiguous create-request timeouts are not automatically revived in this step.
- The batch is capped at 20 records per invocation to bound provider calls and D1 work. Run the endpoint again to process the next batch.
- A provider status response that fails identity, signature, amount, or status validation is left untouched and reported as `verification_failed`.
- A transaction that changes concurrently (for example, a webhook completes it during reconciliation) is not overwritten by the recovery update.
- Provider-specific late-paid-after-expiry behavior remains governed by the existing terminal-state policy; this step does not reopen an `EXPIRED` payment.

## Validation

Run `npm test`. New tests cover bearer-secret enforcement, the disabled-payment guard, metadata recovery from the merchant-authenticated status API, and rejection of mismatched requested amounts.
