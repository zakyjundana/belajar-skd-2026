# Step 06 — API & Business Logic Hardening

## Scope

This step hardens checkout idempotency and whole-Rupiah validation without changing the D1 schema, provider credentials, or payment environment switches.

## Changes

- The existing `UNIQUE(user_id, idempotency_key)` constraint remains the concurrency boundary for checkout creation.
- Checkout now handles the case where another simultaneous request wins that unique-key insert. It re-reads the winning payment rather than returning an unhandled database error or creating another provider invoice.
- When the winning request has inserted a pending payment but has not yet completed invoice creation, checkout returns HTTP 409 with `Retry-After: 2`. It does not expose an incomplete QRIS invoice as ready for payment.
- A reused key with a different requested amount still returns HTTP 409. A completed invoice is returned as the existing transaction without calling the provider again.
- `parseIdr` accepts non-negative safe integer numbers and digit strings; provider strings with a zero-only decimal suffix such as `"1000.00"` are accepted to match KlikQRIS responses. Non-zero fractional values, exponent-form strings, unsafe integers, and malformed amounts are rejected rather than rounded.
- Provider status totals are checked using the stricter parser. If a webhook includes `total_amount`, that amount is also checked strictly against the recorded invoice total.
- Invoice creation checks the provider order ID, a bounded non-empty signature, a valid whole-Rupiah total within the configured ceiling, and the requested `amount` when the provider includes it.

## Payment-state behavior

- The existing state update remains conditional on `status = 'PENDING'`.
- Payment status and the associated subscription/event writes remain grouped in D1 `batch()` operations.
- Subscription insertion continues to be idempotent through the unique `subscriptions.payment_id` constraint and `INSERT OR IGNORE`.
- Provider verification remains authoritative: webhook callbacks are not trusted on their own; the backend checks order ID, signature, status, and invoice total with KlikQRIS before applying a transition.
- Repeated callbacks for already `PAID` or `EXPIRED` payments remain acknowledged as duplicates.

## Test coverage

The automated tests cover strict Rupiah parsing, fractional provider/callback amount rejection, checkout unique-key races, incomplete invoice responses, same-key reuse, and amount mismatch conflicts. CI runs the complete Node test suite.

## Operational boundary

No production or preview payment flags, gateway modes, API keys, merchant IDs, or database migrations are changed by this step. Production payments remain disabled and the QRIS mode remains sandbox. A successful mocked/unit test suite is not a substitute for a real provider sandbox transaction; do not enable live payments until a complete sandbox create/status/webhook cycle has been tested.

## Known limitations

- If the provider request succeeds but the subsequent D1 invoice update itself fails, the row can remain pending without a complete invoice. Reuse returns a retryable 409 rather than creating a second invoice. That state requires operational investigation; this step does not introduce background reconciliation.
- A payment already recorded as `EXPIRED` remains terminal in the current implementation. Reconciliation for any provider-specific late-paid-after-expiry behavior is not included without confirmation of KlikQRIS's documented state guarantees.
