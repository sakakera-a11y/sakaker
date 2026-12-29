/**
 * Sakaker Firebase Authentication reverse proxy for Cloudflare Workers.
 *
 * Deploy this Worker, then attach the route:
 *   sakaker.co/__/auth/*
 *
 * This is a transparent proxy (not a 302 redirect), as required by Firebase.
 * It deliberately handles only Firebase Auth helper requests and leaves all
 * other site traffic on the existing GitHub Pages origin.
 */
const FIREBASE_AUTH_ORIGIN = "https://sakaker-9247f.firebaseapp.com";
const AUTH_PREFIX = "/__/auth/";

export default {
  async fetch(request) {
    const incoming = new URL(request.url);

    // Never proxy the main website or unrelated paths.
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

    // Keep any Firebase helper redirects on the public site hostname.
    const location = headers.get("Location");
    if (location) {
      try {
        const target = new URL(location, FIREBASE_AUTH_ORIGIN);
        if (target.hostname === "sakaker-9247f.firebaseapp.com") {
          target.protocol = incoming.protocol;
          target.host = incoming.host;
          headers.set("Location", target.toString());
        }
      } catch (_) {
        // Preserve unusual Location values unchanged.
      }
    }

    // Cookies issued for firebaseapp.com must be host-scoped when proxied.
    // Keep all other cookie attributes (Secure, HttpOnly, SameSite, Path).
    if (typeof headers.getSetCookie === "function") {
      const cookies = headers.getSetCookie().map(cookie =>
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
};
