import { getCurrentUser } from "./_lib/auth.js";

const PUBLIC_PAGE_PATHS = new Set(["/account.html"]);
const PUBLIC_API_PATHS = new Set([
  "/api/health",
  "/api/webhooks/klikqris"
]);

function isPublicRequest(pathname) {
  return PUBLIC_PAGE_PATHS.has(pathname) ||
    PUBLIC_API_PATHS.has(pathname) ||
    pathname.startsWith("/api/auth/");
}

function unauthorizedApiResponse() {
  return new Response(JSON.stringify({
    ok: false,
    code: "AUTH_REQUIRED",
    error: "Silakan daftar atau login terlebih dahulu."
  }), {
    status: 401,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff"
    }
  });
}

export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);

  // Keep the short account alias out of the protected-page redirect flow.
  // The account form is served from /account.html.
  if ((url.pathname === "/account" || url.pathname === "/account/") &&
      (request.method === "GET" || request.method === "HEAD")) {
    return Response.redirect(new URL("/account.html", url.origin).toString(), 308);
  }

  // Registration, verification, login, password recovery, logout,
  // health checks, and the payment-provider webhook must remain reachable
  // without an existing visitor session.
  if (isPublicRequest(url.pathname)) return context.next();

  const user = await getCurrentUser(request, env);
  if (user) return context.next();

  // API callers need a machine-readable 401 rather than an HTML redirect.
  if (url.pathname.startsWith("/api/")) return unauthorizedApiResponse();

  // Only navigational requests are redirected. Do not turn anonymous
  // writes to non-API paths into redirects.
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response("Login required.", {
      status: 401,
      headers: { "cache-control": "no-store" }
    });
  }

  const requestedPath = url.pathname + url.search;
  const loginUrl = new URL("/account.html", url.origin);
  loginUrl.searchParams.set("next", requestedPath);

  return new Response(null, {
    status: 302,
    headers: {
      location: loginUrl.toString(),
      "cache-control": "no-store",
      "vary": "Cookie",
      "referrer-policy": "no-referrer"
    }
  });
}
