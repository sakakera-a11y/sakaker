import test from "node:test";
import assert from "node:assert/strict";
import { webcrypto } from "node:crypto";
globalThis.crypto ??= webcrypto;
const source = await (await import("node:fs/promises")).readFile(new URL("../functions/api/visitor-counter.js", import.meta.url), "utf8");
const counter = await import(`data:text/javascript;base64,${Buffer.from(source).toString("base64")}`);
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
const migration = readFileSync(new URL("../migrations/0001_visitor_counter.sql",import.meta.url),"utf8");
function fakeD1() {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec(migration);
  function prepare(sql) {
    const query = sqlite.prepare(sql);
    return {bind(...args) {
      const params=Object.fromEntries(args.map((v,i)=>["?"+(i+1),v]));
      return {first:()=>query.get(params),execute:()=>({results:query.all(params)})};
    }};
  }
  return {sqlite, prepare, batch:items=>items.map(item=>item.execute())};
}
function makeRequest(method = "GET", body) { return new Request("https://sakaker-pages-test.pages.dev/api/visitor-counter", { method, headers: { Origin: "https://sakaker-pages-test.pages.dev", ...(body === undefined ? {} : { "Content-Type": "application/json" }) }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) }); }
const ids = { sessionId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", visitorId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb" };
test("GMT week includes Thursday and excludes the next Thursday, including at New Year",async t=>{
  const db=fakeD1(),env={VISITOR_DB:db};
  const at=t.mock.method(Date,"now",()=>Date.parse("2027-01-02T03:00:00Z"));
  const mark=db.sqlite.prepare("INSERT INTO daily_visitor_marks VALUES (?,?,?)");
  const seed=(day,id,time)=>mark.run(day,id,Date.parse(time));
  seed("2026-12-24","earlier","2026-12-23T23:59:59Z");
  seed("2026-12-24","a","2026-12-24T00:00:00Z");
  seed("2026-12-27","a","2026-12-27T06:00:00Z");
  seed("2026-12-31","b","2026-12-30T23:59:59Z");
  seed("2026-12-31","new","2026-12-31T00:00:00Z");
  seed("2027-01-01","new","2027-01-01T06:00:00Z");
  const get=async()=> (await counter.onRequestGet({request:makeRequest(),env})).json();
  const post=async body=>(await counter.onRequestPost({request:makeRequest("POST",body),env})).json();
  const first=await get();
  assert.equal(first.weekly,3);
  assert.equal(first.start,"2026-12-24");assert.equal(first.end,"2026-12-30");
  assert.equal(first.previous,undefined);assert.equal(first.timezone,"GMT");
  assert(!("today" in first || "online" in first));
  // Legacy daily marks from the same browser on different days both count.
  assert.equal((await post(ids)).weekly,3);
  await post(ids);
  await post({visitId:ids.sessionId});
  assert.equal(db.sqlite.prepare("SELECT count(*) n FROM active_sessions").get().n,0);
  assert.equal(db.sqlite.prepare("SELECT count(*) n FROM daily_visitor_marks WHERE day LIKE 'visits:%'").get().n,1);
  at.mock.mockImplementation(()=>Date.parse("2027-01-02T03:31:00Z"));
  await post({visitId:ids.visitorId});
  assert.equal((await get()).weekly,3);
  at.mock.mockImplementation(()=>Date.parse("2027-01-06T23:59:59.999Z"));
  assert.equal((await get()).resetInMs,1);
  at.mock.mockImplementation(()=>Date.parse("2027-01-07T00:00:00Z"));
  assert.equal((await get()).weekly,4);
  const next=await post(ids);
  assert.equal(next.weekly,4);
  assert.equal(next.start,"2026-12-31");assert.equal(next.end,"2027-01-06");
  await post({visitId:"cccccccc-cccc-4ccc-8ccc-cccccccccccc"});
  at.mock.mockImplementation(()=>Date.parse("2027-01-14T00:00:00Z"));
  assert.equal((await get()).weekly,1);
  at.mock.mockImplementation(()=>Date.parse("2027-01-21T00:00:00Z"));
  assert.equal((await get()).weekly,0);
});
test("GET reports missing D1 binding", async () => { const r=await counter.onRequestGet({request:makeRequest(),env:{}}); assert.equal(r.status,503); assert.deepEqual(await r.json(),{error:"counter_not_configured"}); });
test("rejects cross-origin requests", async () => { const req=new Request("https://sakaker-pages-test.pages.dev/api/visitor-counter",{headers:{Origin:"https://attacker.example"}}); const r=await counter.onRequestGet({request:req,env:{VISITOR_DB:fakeD1()}}); assert.equal(r.status,403); assert.deepEqual(await r.json(),{error:"origin_not_allowed"}); });
test("rejects missing visitor identifiers", async () => { const r=await counter.onRequestPost({request:makeRequest("POST",{sessionId:ids.sessionId}),env:{VISITOR_DB:fakeD1()}}); assert.equal(r.status,400); assert.deepEqual(await r.json(),{error:"invalid_visit_id"}); });
test("the home page loads one versioned weekly counter and isolates the signature", () => {
  const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");
  const html = read("index.html");
  const entries = [...html.matchAll(/<script[^>]+src="\/?assets\/((?:visitor-counter|sakaker-live)\.js[^"]*)"/g)];
  assert.equal(entries.length, 1);
  assert.match(entries[0][1], /^visitor-counter\.js\?v=.+/);
  assert.ok(read("assets/sakaker-live.js").includes('import "./' + entries[0][1] + '"'));
  assert.doesNotMatch(html, /id="svc(?:Today|Online|Total)"/);
  assert.match(html, /<bdi dir="ltr">© <span id="sakSignatureYears"[^\n]*Sakaker\.co<\/span><\/bdi>/);
  assert.doesNotMatch(html.split('id="sakakerVisitorCounter"')[1].split("</div>")[0], /svc-icon|👥/);
  assert.doesNotMatch(read("assets/visitor-counter.js"), /svc-icon|👥/);
});
