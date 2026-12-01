const ACTIVE_WINDOW_MS = 60_000;
const DEFAULT_TIME_ZONE = "Asia/Riyadh";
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
function localDay(timeZone = DEFAULT_TIME_ZONE, now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
  return values.year + "-" + values.month + "-" + values.day;
}
async function readCounts(db, env = {}) {
  const timeZone = env.VISITOR_TIME_ZONE || DEFAULT_TIME_ZONE, day = localDay(timeZone);
  const [todayResult, activeResult] = await Promise.all([
    db.prepare("SELECT COUNT(*) AS count FROM daily_visitor_marks WHERE day = ?1").bind(day).first(),
    db.prepare("SELECT COUNT(*) AS count FROM active_sessions WHERE last_seen >= ?1").bind(Date.now() - ACTIVE_WINDOW_MS).first()
  ]);
  return { today: Number(todayResult?.count || 0), online: Number(activeResult?.count || 0), timezone: timeZone, todayAvailable: true };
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
  try { return json(request, await readCounts(env.VISITOR_DB, env), 200, env); }
  catch (error) { console.error("Visitor counter read failed", error); return json(request, { error: "counter_unavailable" }, 503, env); }
}
export async function onRequestPost({ request, env }) {
  if (!validRequest(request, env)) return json(request, { error: "origin_not_allowed" }, 403, env);
  if (!env.VISITOR_DB) return json(request, { error: "counter_not_configured" }, 503, env);
  try {
    const body = await request.json();
    if (!validId(body?.sessionId) || !validId(body?.visitorId)) return json(request, { error: "invalid_visitor_or_session_id" }, 400, env);
    const now = Date.now(), timeZone = env.VISITOR_TIME_ZONE || DEFAULT_TIME_ZONE, day = localDay(timeZone);
    const [sessionHash, visitorHash] = await Promise.all([hashId(body.sessionId), hashId(body.visitorId)]);
    await env.VISITOR_DB.batch([
      env.VISITOR_DB.prepare("INSERT INTO active_sessions (session_hash, last_seen) VALUES (?1, ?2) ON CONFLICT(session_hash) DO UPDATE SET last_seen = excluded.last_seen").bind(sessionHash, now),
      env.VISITOR_DB.prepare("DELETE FROM active_sessions WHERE last_seen < ?1").bind(now - ACTIVE_WINDOW_MS),
      env.VISITOR_DB.prepare("INSERT OR IGNORE INTO daily_visitor_marks (day, visitor_hash, first_seen) VALUES (?1, ?2, ?3)").bind(day, visitorHash, now)
    ]);
    return json(request, await readCounts(env.VISITOR_DB, env), 200, env);
  } catch (error) { console.error("Visitor counter update failed", error); return json(request, { error: "counter_unavailable" }, 503, env); }
}
