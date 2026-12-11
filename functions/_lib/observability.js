const LOGGABLE_STATUSES = new Set([401, 403, 429]);
const INCIDENT_RETENTION_DAYS = 30;

const KNOWN_ROUTES = new Set([
  "/account", "/account/", "/account.html",
  "/api/health", "/api/webhooks/klikqris",
  "/api/auth/login", "/api/auth/register",
  "/api/auth/forgot-password", "/api/auth/resend-verification",
  "/api/auth/reset-password", "/api/auth/verify-email",
  "/api/auth/logout", "/api/auth/me",
  "/api/access", "/api/checkout/create", "/api/plans"
]);

function routeLabel(pathname) {
  if (/^\/api\/payments\/[^/]+\/?$/.test(pathname)) {
    return "/api/payments/:order_id";
  }
  if (KNOWN_ROUTES.has(pathname)) return pathname;
  return pathname.startsWith("/api/") ? "/api/:unknown" : "/:page";
}

function errorClass(error) {
  const name = error && typeof error.name === "string" ? error.name : "Error";
  return /^[A-Za-z][A-Za-z0-9_]{0,59}$/.test(name) ? name : "Error";
}

function methodLabel(request) {
  const method = typeof request?.method === "string" ? request.method.toUpperCase() : "";
  return /^[A-Z_-]{1,16}$/.test(method) ? method : "OTHER";
}

function coloLabel(request) {
  const colo = request?.cf?.colo;
  return typeof colo === "string" && /^[A-Z0-9]{3,4}$/.test(colo) ? colo : null;
}

function emitLog(record) {
  try {
    console.log(JSON.stringify(record));
  } catch {
    // Observability must never change the request outcome.
  }
}

async function storeIncident(env, event) {
  if (!env?.DB) return;

  const now = new Date().toISOString();
  const expiresAt = new Date(
    Date.now() + INCIDENT_RETENTION_DAYS * 24 * 60 * 60 * 1000
  ).toISOString();

  await env.DB.batch([
    env.DB.prepare(
      "INSERT OR IGNORE INTO incident_events " +
      "(id, request_id, event_type, route, method, status, duration_ms, error_name, colo, occurred_at, expires_at) " +
      "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
    ).bind(
      crypto.randomUUID(),
      event.requestId,
      event.eventType,
      event.route,
      event.method,
      event.status,
      event.durationMs,
      event.errorName,
      event.colo,
      now,
      expiresAt
    ),
    env.DB.prepare(
      "DELETE FROM incident_events WHERE expires_at <= ?"
    ).bind(now)
  ]);
}

function withRequestId(response, requestId) {
  const headers = new Headers(response.headers);
  headers.set("x-request-id", requestId);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}

function internalErrorResponse(requestId, isApiRequest) {
  if (isApiRequest) {
    return new Response(JSON.stringify({
      ok: false,
      code: "INTERNAL_ERROR",
      error: "Terjadi kesalahan pada server. Coba lagi nanti.",
      requestId
    }), {
      status: 500,
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "no-store",
        "x-content-type-options": "nosniff"
      }
    });
  }

  return new Response("Internal Server Error. Reference: " + requestId, {
    status: 500,
    headers: { "cache-control": "no-store" }
  });
}

/**
 * Emit sanitized request/error logs. Only server failures are written to D1;
 * 401/403/429 remain live-only to avoid turning abusive traffic into writes.
 */
export async function observeRequest(context, response, requestId, startedAt, error = null) {
  const request = context.request;
  const url = new URL(request.url);
  const status = response.status;
  const isApi = url.pathname.startsWith("/api/");
  const isIncident = status >= 500;
  const isDenied = LOGGABLE_STATUSES.has(status);

  if (!isIncident && !isDenied) return response;

  const event = {
    timestamp: new Date().toISOString(),
    service: "belajarskd-pages",
    event: error ? "request.unhandled_exception" : isIncident ? "request.server_error" :
      status === 429 ? "request.rate_limited" : "request.denied",
    request_id: requestId,
    method: methodLabel(request),
    route: routeLabel(url.pathname),
    status,
    duration_ms: Math.max(0, Date.now() - startedAt),
    error_name: error ? errorClass(error) : null,
    colo: coloLabel(request)
  };

  emitLog(event);

  if (isIncident) {
    const storedEvent = {
      requestId,
      eventType: error ? "UNHANDLED_EXCEPTION" : "HTTP_5XX",
      method: methodLabel(request),
      route: routeLabel(url.pathname),
      status,
      durationMs: event.duration_ms,
      errorName: event.error_name,
      colo: event.colo
    };

    const write = storeIncident(context.env, storedEvent).catch((persistError) => {
      emitLog({
        timestamp: new Date().toISOString(),
        service: "belajarskd-pages",
        event: "incident.persistence_failed",
        request_id: requestId,
        error_name: errorClass(persistError)
      });
    });

    if (typeof context.waitUntil === "function") {
      context.waitUntil(write);
    } else {
      await write;
    }
  }

  return response;
}

export { internalErrorResponse, withRequestId };
