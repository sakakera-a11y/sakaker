const ALLOWED_HOSTS = new Set(["sakaker.co", "www.sakaker.co"]);
const PREVIEW_HOST_SUFFIX = ".sakaker-pages-test.pages.dev";
function normalizeAllowedOrigins(env = {}) {
  const values = new Set();
  for (const item of String(env.ALLOWED_ORIGINS || env.ALLOWED_ORIGIN || "").split(",")) {
    const value = item.trim(); if (!value) continue;
    values.add(value);
    try { values.add(new URL(value).origin); values.add(new URL(value).hostname); } catch (_) {}
  }
  return values;
}
function isAllowedHost(hostname) {
  return ALLOWED_HOSTS.has(hostname) || hostname === "sakaker-pages-test.pages.dev"
    || hostname.endsWith(PREVIEW_HOST_SUFFIX) || hostname === "localhost" || hostname === "127.0.0.1"
    || /(^|\.)vercel\.app$/i.test(hostname) || /(^|\.)pages\.dev$/i.test(hostname);
}
function isAllowedOrigin(origin, env = {}) {
  if (!origin) return true;
  try {
    const url = new URL(origin), allowed = normalizeAllowedOrigins(env);
    return allowed.has(origin) || allowed.has(url.origin) || allowed.has(url.hostname) || isAllowedHost(url.hostname);
  } catch (_) { return false; }
}
function json(request, body, status = 200, env = {}) {
  const origin = request.headers.get("Origin"), requestOrigin = new URL(request.url).origin;
  const headers = { "Cache-Control": "no-store", "Content-Type": "application/json; charset=utf-8", "Vary": "Origin" };
  if (origin && isAllowedOrigin(origin, env)) {
    headers["Access-Control-Allow-Origin"] = origin; headers["Access-Control-Allow-Credentials"] = "true";
  } else if (origin === requestOrigin) headers["Access-Control-Allow-Origin"] = origin;
  return new Response(JSON.stringify(body), { status, headers });
}
function validRequest(request, env = {}) {
  const url = new URL(request.url), origin = request.headers.get("Origin");
  return isAllowedHost(url.hostname) && (!origin || origin === url.origin || isAllowedOrigin(origin, env));
}
function validId(value) { return typeof value === "string" && /^[a-f0-9-]{36}$/i.test(value); }
async function hashId(value) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, "0")).join("");
}
const DAY = 86400000;
const WEEK = 7 * DAY;
const iso = ms => new Date(ms).toISOString().slice(0, 10);

// Unix epoch was a Thursday at 00:00 GMT. Both ranges are half-open.
async function counts(db, visitHash) {
  const now = Date.now();
  const start = Math.floor(now / WEEK) * WEEK;
  const prior = start - WEEK, next = start + WEEK;
  // Reuse the existing indexed key without overwriting any historical daily marks.
  const key = "visits:" + iso(start);
  // The legacy day is Riyadh-local, so include the next Thursday's date in
  // the indexed lookup and use the recorded timestamp for the exact GMT cutoff.
  const query = db.prepare(`
    SELECT COUNT(*) AS weekly
    FROM daily_visitor_marks
    WHERE (day BETWEEN ?1 AND ?2 OR day = ?3)
      AND first_seen >= ?4 AND first_seen < ?5
  `).bind(iso(prior), iso(start), "visits:" + iso(prior), prior, start);
  let row;
  if (visitHash) {
    const insert = db.prepare(
      `INSERT OR IGNORE INTO daily_visitor_marks (day, visitor_hash, first_seen)
       SELECT ?1, ?2, ?3 WHERE NOT EXISTS (
         SELECT 1 FROM daily_visitor_marks WHERE day = ?4 AND visitor_hash = ?2
       )`
    ).bind(key, visitHash, now, "visits:" + iso(prior));
    const results = await db.batch([insert, query]);
    row = results[1].results[0];
  } else {
    row = await query.first();
  }
  return {
    timezone: "GMT", weekly: Number(row.weekly), start: iso(prior), end: iso(start - DAY),
    resetInMs: next - now
  };
}
export async function onRequestOptions({ request, env }) {
  if (!validRequest(request, env)) return json(request, { error: "origin_not_allowed" }, 403, env);
  const origin = request.headers.get("Origin");
  const headers = { "Access-Control-Allow-Origin": origin || new URL(request.url).origin,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400", "Vary": "Origin" };
  if (origin && isAllowedOrigin(origin, env)) headers["Access-Control-Allow-Credentials"] = "true";
  return new Response(null, { status: 204, headers });
}
export async function onRequestGet({ request, env }) {
  if (!validRequest(request, env)) return json(request, { error: "origin_not_allowed" }, 403, env);
  if (!env.VISITOR_DB) return json(request, { error: "counter_not_configured" }, 503, env);
  try { return json(request, await counts(env.VISITOR_DB), 200, env); }
  catch (error) { console.error("Visitor counter read failed", error); return json(request, { error: "counter_unavailable" }, 503, env); }
}
export async function onRequestPost({ request, env }) {
  if (!validRequest(request, env)) return json(request, { error: "origin_not_allowed" }, 403, env);
  if (!env.VISITOR_DB) return json(request, { error: "counter_not_configured" }, 503, env);
  try {
    const body = await request.json();
    // Older pages send heartbeats. Reuse their session key so they cannot inflate the total.
    const visitId = body?.visitId ?? (validId(body?.visitorId) ? body.sessionId : null);
    if (!validId(visitId)) return json(request, { error: "invalid_visit_id" }, 400, env);
    return json(request, await counts(env.VISITOR_DB, await hashId(visitId)), 200, env);
  } catch (error) { console.error("Visitor counter update failed", error); return json(request, { error: "counter_unavailable" }, 503, env); }
}
