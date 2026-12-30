/** Preserve streaming bodies, cookies, media ranges and cache directives. */
export function secureResponse(response) {
  const headers = new Headers(response.headers);
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("X-Frame-Options", "SAMEORIGIN");
  // Start with one day, without affecting other subdomains or preload lists.
  headers.set("Strict-Transport-Security", "max-age=86400");
  headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  // Do not restrict script-src until Next streaming and third-party scripts
  // have a tested nonce/hash policy. These directives do not block hydration.
  headers.set(
    "Content-Security-Policy",
    "frame-ancestors 'self'; base-uri 'self'; object-src 'none'",
  );
  headers.delete("X-Powered-By");
  headers.delete("X-OpenNext");
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
