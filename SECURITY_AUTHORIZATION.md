# Authorization and data ownership — Step 05

## Route access model

The Pages middleware is the first access-control layer:

| Route group | Access |
| --- | --- |
| `/account`, `/account/`, `/account.html` | Public registration and account lifecycle page |
| `/assets/account.js`, `/favicon.svg` | Public bootstrap assets required by the account page |
| `/api/auth/login`, `register`, `forgot-password`, `resend-verification`, `reset-password`, `verify-email`, `logout`, `me` | Explicitly allowlisted public account endpoints; sensitive POST handlers also enforce same-origin |
| `/api/health` | Public operational health endpoint |
| `/api/webhooks/klikqris` | Public provider callback; protected by stored invoice signature and server-to-server provider status verification |
| All other API routes, pages, and static assets | Require a valid verified-account session |

Unknown `/api/auth/*` paths are not public by default. Adding a new public endpoint requires an explicit allowlist entry and its own handler-level validation.

## User-owned data boundaries

- `GET /api/access`: donation and subscription entitlement queries bind both lookups to the authenticated `user.id`.
- `POST /api/checkout/create`: the payment owner is always sourced from the verified session. A client-supplied `user_id` is ignored. Idempotency lookup is scoped to `(user_id, idempotency_key)`.
- `GET /api/payments/{order_id}`: both the initial payment lookup and the subsequent status/entitlement lookup require `order_id` **and** the authenticated `user.id`. A foreign order returns 404.
- `POST /api/webhooks/klikqris`: intentionally has no end-user session because the payment provider must call it. It can only update an existing invoice after matching the signature stored for that invoice and confirming the order, signature, amount, and final status through the server-side provider API.
- `GET /api/plans`: returns active plan catalogue data only; it does not read or mutate user-owned records.
- `GET /api/progress` and `PUT /api/progress`: require a valid verified-account session. Both read/write only the `user_learning_progress` row selected by the authenticated `user.id`; PUT also enforces same-origin and optimistic revision checks. The client sends the user ID observed by GET only as an assertion, and the server returns HTTP 409 if the current session no longer matches it.

No route currently accepts a caller-provided user ID to choose which user's private payment or entitlement records should be read or written.

## Known product boundary

The production donation/payment switches remain disabled. The optional donation gate in the client navigation is a product-level feature gate, not a separate server-side entitlement boundary for the static question-bank files. If donor-only access is ever enabled, question-bank delivery must be moved behind a server-side authorization check or a private content layer before treating donation status as a security boundary. Account-session access to static learning assets remains enforced by the Pages middleware.

## Test coverage

`tests/authorization.test.mjs` covers:

- Explicit public authentication route allowlisting and default-deny behavior for unknown auth paths.
- 404 isolation when a user requests another user's payment order.
- Successful read of the authenticated user's own order.
- User-scoped payment and subscription entitlement queries.
- Checkout ignoring client-supplied `user_id` and not reusing another user's idempotency key.

Run `npm test`.
