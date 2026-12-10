// Keep the previous Cloudflare Pages address alive while moving to belajarskd.pages.dev.
// Preserve the original path and query string so bookmarks and shared links continue working.
const SECURITY_HEADERS = {
  "Content-Security-Policy": "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; script-src 'self' https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob: https://klikqris.com https://*.klikqris.com; connect-src 'self' https://fonts.googleapis.com https://fonts.gstatic.com https://cloudflareinsights.com; frame-src 'none'; upgrade-insecure-requests",
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  "X-Permitted-Cross-Domain-Policies": "none"
};

export function onRequest({ request }) {
  const incoming = new URL(request.url);
  const destination = new URL(
    incoming.pathname + incoming.search,
    "https://belajarskd.pages.dev"
  );

  const response = Response.redirect(destination.toString(), 308);
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
    headers.set(name, value);
  }
  return new Response(null, { status: response.status, headers });
}
