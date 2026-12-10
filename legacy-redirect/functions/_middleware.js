// Keep the previous Cloudflare Pages address alive while moving to belajarskd.pages.dev.
// Preserve the original path and query string so bookmarks and shared links continue working.
export function onRequest({ request }) {
  const incoming = new URL(request.url);
  const destination = new URL(
    incoming.pathname + incoming.search,
    "https://belajarskd.pages.dev"
  );

  // 308 preserves the HTTP method and body for requests to legacy API routes.
  return Response.redirect(destination.toString(), 308);
}
