/**
 * Firebase Auth helper proxy for the Sakaker Cloudflare Pages project.
 * Handles only /__/auth/*; all other site paths remain static assets.
 *
 * Pages route: /__/auth/*
 */
const FIREBASE_AUTH_ORIGIN = "https://sakaker-9247f.firebaseapp.com";
const FIREBASE_AUTH_HOST = "sakaker-9247f.firebaseapp.com";
const AUTH_PREFIX = "/__/auth/";

export async function onRequest({ request }) {
  const incoming = new URL(request.url);

  if (!incoming.pathname.startsWith(AUTH_PREFIX)) {
    return new Response("Not found", { status: 404 });
  }

  if (!["GET", "POST", "OPTIONS", "HEAD"].includes(request.method)) {
    return new Response("Method not allowed", {
      status: 405,
      headers: { Allow: "GET, POST, OPTIONS, HEAD" }
    });
  }

  const upstreamUrl = new URL(
    incoming.pathname + incoming.search,
    FIREBASE_AUTH_ORIGIN
  );

  const upstreamRequest = new Request(upstreamUrl.toString(), request);
  const upstreamResponse = await fetch(upstreamRequest, {
    redirect: "manual"
  });

  const headers = new Headers(upstreamResponse.headers);

  // Keep Firebase helper redirects on the custom site hostname.
  const location = headers.get("Location");
  if (location) {
    try {
      const target = new URL(location, FIREBASE_AUTH_ORIGIN);
      if (target.hostname === FIREBASE_AUTH_HOST) {
        target.protocol = incoming.protocol;
        target.host = incoming.host;
        headers.set("Location", target.toString());
      }
    } catch {
      // Preserve unusual Location values unchanged.
    }
  }

  // Remove Firebase's cookie Domain so cookies are scoped to sakaker.co.
  if (typeof headers.getSetCookie === "function") {
    const cookies = headers.getSetCookie().map((cookie) =>
      cookie.replace(/;\\s*Domain=\\.?sakaker-9247f\\.firebaseapp\\.com/ig, "")
    );
    headers.delete("Set-Cookie");
    for (const cookie of cookies) headers.append("Set-Cookie", cookie);
  } else {
    const cookie = headers.get("Set-Cookie");
    if (cookie) {
      headers.set(
        "Set-Cookie",
        cookie.replace(/;\\s*Domain=\\.?sakaker-9247f\\.firebaseapp\\.com/ig, "")
      );
    }
  }

  headers.set("Cache-Control", "no-store");
  headers.delete("Content-Length");

  return new Response(upstreamResponse.body, {
    status: upstreamResponse.status,
    statusText: upstreamResponse.statusText,
    headers
  });
}
