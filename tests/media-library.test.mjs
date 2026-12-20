import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
// Import the Pages module independent of package.json's module type.
const code=await readFile(new URL("../functions/api/media-library.js",import.meta.url),"utf8");
const {onRequestGet}=await import("data:text/javascript;base64,"+Buffer.from(code).toString("base64"));
const saved=JSON.parse(await readFile(new URL("../media-library.json",import.meta.url),"utf8"));
const request=new Request("https://sakaker.co/api/media-library");
const assets={fetch:async req=>{assert.equal(new URL(req.url).pathname,"/media-library.json");return Response.json(saved);}};
const fallback=await onRequestGet({request,env:{ASSETS:assets}});
assert.equal(fallback.status,200);assert.equal(fallback.headers.get("Cache-Control"),"no-store");
const cached=await fallback.json();assert.equal(cached.source,"saved");assert.equal(cached.reason,"missing_configuration");
assert.deepEqual(cached.sections,saved.savedSections);
const missing=await onRequestGet({request,env:{}});assert.equal(missing.status,503);
const originalFetch=globalThis.fetch;
try{
 const pages=[{files:[{id:"film",name:"Movie",mimeType:"video/mp4"},{id:"bad",name:"Text",mimeType:"text/plain"}],nextPageToken:"next"},{files:[{id:"song",name:"Song",mimeType:"audio/mpeg"}]}];
 globalThis.fetch=async url=>{assert.equal(new URL(url).hostname,"www.googleapis.com");return Response.json(pages.shift());};
 const env={GOOGLE_DRIVE_API_KEY:"test-only",ASSETS:assets};
 const live=await (await onRequestGet({request,env})).json();assert.equal(live.source,"live");assert.equal(live.sections.movies[0].id,"film");assert.equal(live.sections.movies.length,1);assert.equal(live.sections["umm-kulthum"][0].id,"song");
 globalThis.fetch=async()=>new Response("",{status:403});
 const failed=await (await onRequestGet({request,env})).json();assert.equal(failed.source,"saved");assert.equal(failed.reason,"drive_request_failed");assert.equal(failed.upstreamStatus,403);
 globalThis.fetch=async()=>{throw Error("offline")};
 const offline=await (await onRequestGet({request,env})).json();assert.equal(offline.source,"saved");assert.equal(offline.reason,"drive_unavailable");
}finally{globalThis.fetch=originalFetch;}
console.log("PASS: live pagination, media classification and saved-index fallback");
