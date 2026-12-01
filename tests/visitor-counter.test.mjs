import test from "node:test";
import assert from "node:assert/strict";
import { webcrypto } from "node:crypto";
globalThis.crypto ??= webcrypto;
const source = await (await import("node:fs/promises")).readFile(new URL("../functions/api/visitor-counter.js", import.meta.url), "utf8");
const counter = await import(`data:text/javascript;base64,${Buffer.from(source).toString("base64")}`);
function fakeD1() {
  const sessions = new Map(), marks = new Map();
  function statement(sql, params = []) { return { sql, params, bind(...values) { return statement(sql, values); }, async first() {
    if (sql.includes("FROM active_sessions")) return { count: [...sessions.values()].filter(t => t >= Number(params[0])).length };
    if (sql.includes("FROM daily_visitor_marks")) return { count: [...marks.keys()].filter(k => k.startsWith(params[0] + "|")).length };
    throw new Error("Unexpected D1 query: " + sql);
  }}; }
  return { sessions, marks, prepare: sql => statement(sql), async batch(items) { for (const item of items) {
    if (item.sql.includes("INSERT INTO active_sessions")) { const [id, t] = item.params; sessions.set(id, t); }
    else if (item.sql.includes("DELETE FROM active_sessions")) { for (const [k,t] of sessions) if (t < item.params[0]) sessions.delete(k); }
    else if (item.sql.includes("INSERT OR IGNORE INTO daily_visitor_marks")) { const [day,id,t] = item.params; const k = day + "|" + id; if (!marks.has(k)) marks.set(k,t); }
    else throw new Error("Unexpected D1 statement: " + item.sql);
  }}};
}
function makeRequest(method = "GET", body) { return new Request("https://sakaker-pages-test.pages.dev/api/visitor-counter", { method, headers: { Origin: "https://sakaker-pages-test.pages.dev", ...(body === undefined ? {} : { "Content-Type": "application/json" }) }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) }); }
const ids = { sessionId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", visitorId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb" };
test("GET returns Riyadh-local daily visits and active sessions", async () => { const db = fakeD1(); const r = await counter.onRequestGet({ request: makeRequest(), env: { VISITOR_DB: db } }); assert.equal(r.status,200); const b = await r.json(); assert.equal(b.today,0); assert.equal(b.online,0); assert.equal(b.timezone,"Asia/Riyadh"); assert.equal(b.todayAvailable,true); });
test("POST counts one daily visit per persistent visitor and refreshes active sessions", async () => { const db=fakeD1(), env={VISITOR_DB:db}; const r=await counter.onRequestPost({request:makeRequest("POST",ids),env}); assert.equal(r.status,200); let b=await r.json(); assert.equal(b.today,1); assert.equal(b.online,1); assert.equal(db.marks.size,1); const r2=await counter.onRequestPost({request:makeRequest("POST",{...ids,sessionId:"cccccccc-cccc-4ccc-8ccc-cccccccccccc"}),env}); b=await r2.json(); assert.equal(b.today,1); assert.equal(b.online,2); assert.equal(db.marks.size,1); });
test("GET reports missing D1 binding", async () => { const r=await counter.onRequestGet({request:makeRequest(),env:{}}); assert.equal(r.status,503); assert.deepEqual(await r.json(),{error:"counter_not_configured"}); });
test("rejects cross-origin requests", async () => { const req=new Request("https://sakaker-pages-test.pages.dev/api/visitor-counter",{headers:{Origin:"https://attacker.example"}}); const r=await counter.onRequestGet({request:req,env:{VISITOR_DB:fakeD1()}}); assert.equal(r.status,403); assert.deepEqual(await r.json(),{error:"origin_not_allowed"}); });
test("rejects malformed visitor or session identifiers", async () => { const r=await counter.onRequestPost({request:makeRequest("POST",{sessionId:ids.sessionId}),env:{VISITOR_DB:fakeD1()}}); assert.equal(r.status,400); assert.deepEqual(await r.json(),{error:"invalid_visitor_or_session_id"}); });