# Belajar SKD 2026 — Accounts & Voluntary Donations

This document describes the account and donation payment foundation. The product model is a one-time, voluntary donation: supporters choose their own amount, and one verified donation grants permanent access to the learning features. There are no packages, subscriptions, or recurring charges.

## Architecture

- Cloudflare Pages Functions: account, access, checkout, payment-status, and KlikQRIS webhook routes.
- Cloudflare D1: separate Preview and Production databases.
- Email/password accounts: PBKDF2-HMAC-SHA-256 password hashes with per-user random salt.
- Resend: transactional email for account verification and password recovery.
- KlikQRIS In-House: dynamic QRIS invoice creation and provider status verification.
- Sessions: signed, HttpOnly, Secure, SameSite=Lax cookies.

## Mandatory visitor registration

- Every public site page, article, learning page, and static content asset requires a verified account session.
- Visitors without a valid, email-verified session are redirected to `/account.html` with their requested path saved as `next`.
- The account page remains public so visitors can register, verify their email, log in, recover their password, and log out.
- All `/api/auth/*` routes remain reachable without a session for the registration and account lifecycle.
- `/api/health` remains public for service monitoring.
- `/api/webhooks/klikqris` remains public because KlikQRIS must be able to send payment notifications; its handler validates the provider signature and verifies status server-side.
- All other API endpoints return a JSON `401 AUTH_REQUIRED` response unless the request has a valid session. The middleware uses the existing signed HttpOnly session cookie and verifies the session against D1, including email verification and session version.
- A requested destination is kept briefly in browser local storage so it can survive the email-verification link opening in the same browser. It is cleared after a successful return redirect or after two hours.
- This is an account-access gate, not a donation gate. Donation/payment switches remain independent and Production payments stay disabled.

## Donation product

- Route: `/donate.html`.
- The donor chooses a whole-Rupiah amount; no fixed price or plan selection is shown.
- Checkout accepts Rp1–Rp9,999,000 requested amount. The small headroom allows KlikQRIS to add a unique amount while keeping the final QRIS total within the BI Rp10,000,000 per-transaction ceiling.
- The final amount shown to the payer always comes from KlikQRIS `total_amount`, not the requested amount.
- A donation is recorded as `payments.plan_code = 'donation_once'`.
- Only a provider-verified `PAID` donation grants permanent access. Donations do not create time-limited subscriptions.
- Existing active legacy subscriptions remain recognized until their original expiry; old package plans are deactivated by migration 0003.
- Access is checked by `GET /api/access`. Protected learning routes are Materi, Latihan, Tryout, and Sumber.
- Payment status is checked by `GET /api/payments/{order_id}`; the page also polls while an invoice is pending.

## Database migrations

Apply these migrations to both D1 databases in order:

1. `migrations/0001_payment_foundation.sql`
2. `migrations/0002_email_password_auth.sql`
3. `migrations/0003_voluntary_donations.sql`

Migration 0003 disables the unused draft premium plans and activates the `donation_once` plan row (its `price_idr = 1` is only a foreign-key placeholder; each actual donation amount is stored on the payment). The provider QR URL remains stored in `payments.qris_url`.

| Environment | D1 database | Binding |
|---|---|---|
| Preview | `belajar-skd-payments` | `DB` |
| Production | `belajar-skd-production` | `DB` |

## Configuration and safe rollout

Environment switches:

- `PAYMENTS_ENABLED=true` enables invoice creation.
- `KLIKQRIS_MODE=sandbox` uses the sandbox endpoints; `live` uses production KlikQRIS endpoints.
- `DONATION_ACCESS_GATE=true` enables the donor-only learning-route gate. It is effective only when `PAYMENTS_ENABLED=true`.

Keep the gate disabled until the Preview D1 migration is applied, sandbox credentials are configured, and create/status/webhook flows have passed. Then test the complete flow in Preview before applying migration 0003 and enabling live payments in Production.

As last recorded in the rollout notes, Preview and Production still had `PAYMENTS_ENABLED=false`, `KLIKQRIS_MODE=sandbox`, and no KlikQRIS API credentials configured. Secret values cannot be read back through the Cloudflare API; credential presence must be checked in the dashboard or through a successful sandbox transaction.

## Temporarily hidden public donation UI

- Main navigation, homepage, and account page do not advertise donations.
- When `PAYMENTS_ENABLED=false` (Production), `/donate.html` displays a temporary-unavailable message and cannot create invoices.
- Preview remains available for owner-controlled integration testing when `PAYMENTS_ENABLED=true`.
- Preview can use `KLIKQRIS_MODE=live` with the matching Live PG KlikQRIS API Key and Merchant ID. This calls the real payment gateway: invoice creation can create a real payable transaction. Do not scan/pay the invoice unless intentionally testing a real transaction.
- Production must stay `PAYMENTS_ENABLED=false` and the donation access gate must remain off until the full flow has been verified.

## KlikQRIS integration

Production base URL: `https://klikqris.com/api`  
Sandbox base URL: `https://klikqris.com/api/sandbox`

- POST `/qris/create`
- GET `/qris/status/{order_id}`
- Callback: POST `/api/webhooks/klikqris`

The backend compares the callback signature and then calls the KlikQRIS status endpoint before recording a payment. It verifies order ID, signature, and final total amount. The provider's `total_amount` is authoritative because KlikQRIS may add a unique amount.

## Important implementation boundary

The route gate is currently a product-level UI restriction backed by a server-verified entitlement. The question-bank JavaScript assets are still served as static public files, so a technically determined visitor could inspect those assets directly. Truly private question delivery would require moving the question bank behind authenticated server endpoints or another private content layer.

Learning progress remains in browser localStorage and is not synchronized across devices.
