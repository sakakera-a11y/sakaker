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
assert.equal(new Set(saved.savedSections.movies.map(f=>f.id)).size,saved.savedSections.movies.length);
assert.ok(!saved.savedSections.movies.some(f=>f.id==="1xGQVwFK3mR3Oo8xESjaChKrje_JhNyr_")||!saved.savedSections.movies.some(f=>f.id==="1N3hiT_lmljIPEob59zNqaFuKXTH-IeyG"));
const originalFetch=globalThis.fetch;
try{
 const hash="a".repeat(32),other="b".repeat(32);
 const film={id:"film",name:"Movie.mp4",mimeType:"video/mp4",md5Checksum:hash};
 const song={id:"song",name:"Song.mp3",mimeType:"audio/mpeg",md5Checksum:"c".repeat(32)};
 const pages=[{files:[{...film,id:"copy",name:"نسخة من Movie.mp4"},{id:"bad",name:"Text",mimeType:"text/plain"}],nextPageToken:"next"},{files:[film,film,{...film,id:"renamed",name:"Different.mp4"},{...film,id:"different",md5Checksum:other},{id:"orphan",name:"نسخة من Solo.mp4",mimeType:"video/mp4"},{...song,id:"songcopy",name:"نسخة من Song.mp3"},song,{...song,id:"songrenamed",name:"Other.mp3"},{...song,id:"song2",md5Checksum:"d".repeat(32)}]}];
 globalThis.fetch=async url=>{assert.equal(new URL(url).hostname,"www.googleapis.com");assert.match(new URL(url).searchParams.get("fields"),/md5Checksum/);assert.equal(new URL(url).searchParams.get("supportsAllDrives"),"true");return Response.json(pages.shift());};
 const env={GOOGLE_DRIVE_API_KEY:"test-only",ASSETS:assets};
 const live=await (await onRequestGet({request,env})).json();assert.equal(live.source,"live");assert.equal(live.sections.movies[0].id,"film");assert.deepEqual(live.sections.movies.map(f=>f.id),["film","different","orphan"]);assert.ok(!("md5Checksum" in live.sections.movies[0]));assert.deepEqual(live.sections["umm-kulthum"].map(f=>f.id),["song","song2"]);
 globalThis.fetch=async()=>Response.json({files:[],incompleteSearch:true});
 const partial=await (await onRequestGet({request,env})).json();assert.equal(partial.source,"saved");assert.equal(partial.reason,"drive_incomplete");
 globalThis.fetch=async()=>Response.json({files:[],nextPageToken:"loop"});
 const loop=await (await onRequestGet({request,env})).json();assert.equal(loop.reason,"drive_incomplete");
 globalThis.fetch=async()=>new Response("",{status:403});
 const failed=await (await onRequestGet({request,env})).json();assert.equal(failed.source,"saved");assert.equal(failed.reason,"drive_request_failed");assert.equal(failed.upstreamStatus,403);
 globalThis.fetch=async()=>{throw Error("offline")};
 const offline=await (await onRequestGet({request,env})).json();assert.equal(offline.source,"saved");assert.equal(offline.reason,"drive_unavailable");
}finally{globalThis.fetch=originalFetch;}
// Validate cache migration against the actual browser implementation.
const html=await readFile(new URL("../index.html",import.meta.url),"utf8");
const helper=html.match(/function valid\(v\)\{return Array\.isArray\(v\)\?\[\.\.\.new Map[\s\S]*?function migrateMovies\(v\)\{[\s\S]*?\n    \}/)?.[0];
assert.ok(helper,"cache migration helper exists");
const migrate=new Function(helper+"\nreturn migrateMovies;")();
const original={id:"1N3hiT_lmljIPEob59zNqaFuKXTH-IeyG",name:"WHGW1726.MP4",mimeType:"video/mp4"};
const movies=[original,{id:"unique",name:"Unique.mp4",mimeType:"video/mp4"}];
const copy={...original,id:"1xGQVwFK3mR3Oo8xESjaChKrje_JhNyr_",name:"نسخة من "+original.name};
assert.deepEqual(migrate([copy,...movies,original]),movies);
assert.deepEqual(migrate([copy]),[copy]);
console.log("PASS: content deduplication across pages, saved-index fallback and legacy cache migration");
