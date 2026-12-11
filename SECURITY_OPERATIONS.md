# Step 07 — Monitoring, Logging & Incident Recovery

## What changed

### Request correlation

- Every Pages Function response now has a server-generated `x-request-id`.
- Client-supplied request IDs are ignored.
- The ID is suitable for support reports and correlating a response with the deployment's live Function log stream.

### Structured, privacy-minimized logs

The middleware emits one-line JSON logs for:
- `request.denied`: HTTP 401/403.
- `request.rate_limited`: HTTP 429.
- `request.server_error`: HTTP 5xx.
- `request.unhandled_exception`: an exception escaping a Pages Function.
- `incident.persistence_failed`: the D1 incident write failed.

Logs include timestamp, service, event, generated request ID, method, route label, status, elapsed milliseconds, a sanitized exception class, and Cloudflare colo when available.

The logger deliberately does not include request URLs/query strings, headers, cookies, bodies, tokens, email addresses, client IP addresses, exception messages, or stack traces. Payment status URLs are normalized to `/api/payments/:order_id`.

### D1 incident history

- Migration: `migrations/0006_incident_events.sql`.
- Persistent D1 records are written for server failures (HTTP 5xx) and unhandled exceptions only.
- `incident_events` stores request ID, event type, normalized route, method, status, duration, sanitized error class, colo, and timestamps.
- Records expire after 30 days. Old rows are removed when a new incident record is written.
- No authentication abuse identifiers or payment payloads are stored here. 401/403/429 records are live logs only; rate-limit counters remain in the existing hashed `auth_rate_limits` table.
- The incident table has no public API route. Query it through an authorized Cloudflare D1 console/API session only.

### Health endpoint

`GET /api/health` remains public and checks whether D1 is reachable. It returns only service/database health; it no longer exposes payment enablement or gateway mode.

## Viewing live Pages Function logs

Cloudflare Pages Function logs are available from the Cloudflare Dashboard for each deployment:

1. Open **Workers & Pages**.
2. Select the Pages project (`belajarskd` or the redirect-only legacy project).
3. Open the target deployment.
4. Select **View details → Functions** and start the log stream.
5. Reproduce the issue or use the request ID and time from the user's report.

Cloudflare documents that Pages Function logs are live streams and are not retained after the stream ends. Native platform invocation records are separate from the custom JSON events emitted by this application and may contain request metadata such as URL and headers. Restrict access to the Cloudflare deployment log view and treat those native logs as sensitive; do not copy raw URLs, headers, or legacy query-token links into tickets. The custom JSON events and D1 incident table omit those fields. The D1 incident table is the durable 30-day record for HTTP 5xx/unhandled exceptions. It is not a full request archive or a replacement for a dedicated SIEM.

## Useful D1 queries

Recent server incidents:

```sql
SELECT occurred_at, request_id, event_type, route, method,
       status, duration_ms, error_name, colo
FROM incident_events
WHERE expires_at > strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
ORDER BY occurred_at DESC
LIMIT 100;
```

Incident counts by type for the last 24 hours:

```sql
SELECT event_type, status, COUNT(*) AS total
FROM incident_events
WHERE occurred_at >= strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-1 day')
GROUP BY event_type, status
ORDER BY total DESC;
```

Do not copy raw request headers, browser cookies, email reset links, tokens, or provider payloads into support tickets or logs.

## Incident response checklist

### 1. Triage

- Record the UTC/WIB time, affected URL, HTTP status, and response `x-request-id`.
- Check `GET /api/health`. A 503 means the D1 dependency check failed; it does not by itself prove the entire site is down.
- Inspect live logs for the exact deployment and correlate by request ID.
- Query `incident_events` for the same request ID or affected period.
- Check the latest successful Cloudflare Pages deployment and whether the incident began immediately after a release.

### 2. Stop the bleeding

- If a new deployment is causing widespread 5xx errors, use Cloudflare Pages deployment rollback to return to the last known-good code deployment.
- A code rollback does **not** roll back D1 schema or data. Keep migrations and data recovery as separate operations.
- If payment/provider behavior is suspect, keep Production `PAYMENTS_ENABLED=false` and `KLIKQRIS_MODE=sandbox` while investigating. Do not create test invoices against a live Preview configuration.

### 3. Credential response

- Rotate only the credential confirmed or reasonably suspected to be compromised, through the Cloudflare dashboard/provider console.
- Rotating `SESSION_SECRET` invalidates signed sessions and requires users to log in again.
- Do not casually rotate `PASSWORD_PEPPER`: version-1 password hashes depend on it. Rotation requires a planned password-reset/migration strategy.
- Never paste secret values into GitHub issues, logs, commit messages, or this incident table.

### 4. D1 recovery

- Before a schema change or restore, make a fresh Production D1 export and verify it.
- Prefer restoring into a separate D1 database first. Run SQLite `integrity_check` and `foreign_key_check`, then compare critical row counts.
- Do not overwrite the live Production D1 from an old backup as a first response. Confirm the restore point and impact, then deliberately change the binding only after validation.
- After recovery, check `/api/health`, account login, `/api/access`, and the latest incident records.

### 5. Close-out

Record incident start/end, affected deployment, request IDs, root cause, actions taken, and follow-up work. Keep tokens, customer identifiers, raw IP addresses, and secret material out of the report.

## Operational boundaries and known limitations

- Pages Function logs in the Cloudflare Dashboard are not retained; only the minimal 5xx incident records are persisted for 30 days.
- 401/403/429 logs are available in the live stream only. Authentication rate-limit counters remain hashed and expire according to the existing rate-limit logic.
- D1 incident logging is best-effort. If D1 itself is unavailable, the application still returns its response and emits a sanitized persistence-failure console event, but cannot write a D1 incident record.
- No external alerting, pager, third-party log export, or scheduled uptime monitor was added.
- Cloudflare Web Analytics/RUM is visitor-performance analytics, not a substitute for backend incident logs.
- Production payment flags, gateway mode, account secrets, and existing user/payment rows are not changed by this step.
