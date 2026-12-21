import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs/promises";

// Original tiny test signal: no external audio dependency, simulated slow sample CDN.
const rate=22050,n=rate/2|0,wav=Buffer.alloc(44+n*2);
wav.write("RIFF",0);wav.writeUInt32LE(wav.length-8,4);wav.write("WAVEfmt ",8);wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);wav.writeUInt32LE(rate,24);wav.writeUInt32LE(rate*2,28);wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);wav.write("data",36);wav.writeUInt32LE(n*2,40);
for(let i=0;i<n;i++)wav.writeInt16LE(Math.round(Math.sin(i*2*Math.PI*440/rate)*3000),44+i*2);
const browser=await chromium.launch({headless:true,args:["--autoplay-policy=no-user-gesture-required"]});
const report=[];
try{
 for(const [width,height] of [[390,844],[1366,768]]){
  const page=await browser.newPage({viewport:{width,height}});
  const requests=new Map();
  const cold="https://cdn.jsdelivr.net/gh/gleitz/midi-js-soundfonts@master/FluidR3_GM/violin-mp3/F9.mp3";
  await page.route("**/*",async route=>{
    const u=route.request().url();
    if(u.startsWith("http://127.0.0.1:9001/"))return route.continue();
    if(u.includes("midi-js-soundfonts")&&u.endsWith(".mp3")){
     requests.set(u,(requests.get(u)||0)+1);
     if(u===cold)await new Promise(resolve=>setTimeout(resolve,1900));
     return route.fulfill({status:200,contentType:"audio/wav",headers:{"Access-Control-Allow-Origin":"*"},body:wav});
    }
    return route.abort();
  });
  await page.goto("http://127.0.0.1:9001/index.html",{waitUntil:"domcontentloaded",timeout:30000});
  await page.waitForFunction(()=>window.__sakNoteEngineV4&&window.__sakPianoLoginPrimeRequested>0,{},{timeout:15000});
  await page.evaluate(()=>{document.body.classList.add("locked");document.activeElement?.blur()});
  const before=await page.evaluate(()=>({...window.__sakNoteEngineStats}));
  await page.keyboard.down("1");
  await page.waitForFunction(b=>{const s=window.__sakNoteEngineStats;return s.samplePlays+s.instantPlays>b.samplePlays+b.instantPlays},before,{timeout:3000});
  const login=await page.evaluate(()=>({stats:{...window.__sakNoteEngineStats},panel:!!document.getElementById("emPanel"),locked:document.body.classList.contains("locked")}));
  assert.ok(login.stats.lastStartMs<100,"Login key attack delayed");
  assert.ok(login.locked&&!login.panel,"Keyboard opened a window on login");
  await page.keyboard.up("1");
  await page.waitForFunction(()=>window.__sakNoteEngineStats.activeVoices===0,null,{timeout:5000});
  const first=await page.evaluate(async url=>{const s=window.__sakNoteEngineStats,before={...s};const voice=window.sakCachedNote(url);voice.loop=true;voice.volume=.5;window.__testHeldNote=voice;await voice.play();return {before,after:{...s}}},cold);
  assert.ok(first.after.instantPlays>first.before.instantPlays&&first.after.lastStartMs<100,"Cold note did not start immediately");
  await page.waitForTimeout(1400);
  assert.ok(await page.evaluate(()=>window.__sakNoteEngineStats.activeVoices>0),"Sustain ended before the sample arrived");
  await page.waitForFunction(n=>window.__sakNoteEngineStats.samplePlays>n,first.after.samplePlays,{timeout:7000});
  await page.evaluate(()=>window.__testHeldNote.pause());
  await page.waitForFunction(()=>window.__sakNoteEngineStats.activeVoices===0,null,{timeout:5000});
  const repeat=await page.evaluate(async url=>{const s=window.__sakNoteEngineStats,before={...s},voice=window.sakCachedNote(url);voice.loop=true;await voice.play();const after={...s};voice.pause();return {before,after}},cold);
  assert.ok(repeat.after.samplePlays>repeat.before.samplePlays&&repeat.after.instantPlays===repeat.before.instantPlays,"Repeat did not use a prepared real sample");
  assert.equal(requests.get(cold),1,"Repeated note downloaded again");
  assert.ok(repeat.after.peakFetch<=6&&repeat.after.lastStartMs<100,"Playback queue or attack budget exceeded");
  await page.evaluate(()=>{document.body.classList.remove("locked");const login=document.getElementById("loginOverlay");login.style.setProperty("display","none","important");login.setAttribute("aria-hidden","true")});
  await page.waitForSelector("#sakEmeraldChessIcon",{state:"attached",timeout:10000});
  const station=page.locator("#sakEntertainmentStation");
  await page.evaluate(()=>{
    document.body.classList.remove("locked");
    const login=document.getElementById("loginOverlay");
    login?.style.setProperty("display","none","important");
    login?.setAttribute("aria-hidden","true");
    document.getElementById("sakEmeraldChessIcon")?.click();
  });
  await station.waitFor({state:"visible",timeout:5000});
  const music=page.locator('#sakEntertainmentGrid .sak-ent-item[data-action="music"]');
  await music.waitFor({state:"visible",timeout:5000});
  await music.click();
  await page.waitForSelector('#emPanel[data-sak-entertainment-music-studio="1"] .emKey',{state:"visible",timeout:10000});
  await page.waitForSelector("#sakPianoScroll",{state:"attached",timeout:10000});
  await page.waitForTimeout(300);
  const key=page.locator("#emPanel .emKey").first();
  await key.hover({timeout:10000}); // actionability checks stable geometry and receives-events
  const keyBefore=await page.evaluate(()=>{
    window.__tonePointerTrace=null;
    const before=window.__sakNoteEngineStats.instantPlays+window.__sakNoteEngineStats.samplePlays;
    document.addEventListener("pointerdown",e=>{
      const el=e.target.closest(".emKey"),s=window.__sakNoteEngineStats;
      window.__tonePointerTrace={hit:!!el,handler:typeof el?.onpointerdown,after:s.instantPlays+s.samplePlays,before,ms:s.lastStartMs,target:e.target?.outerHTML?.slice(0,160)};
    },{once:true});
    return before;
  });
  await page.mouse.down();
  const keyAfter=await page.evaluate(()=>({count:window.__sakNoteEngineStats.instantPlays+window.__sakNoteEngineStats.samplePlays,trace:window.__tonePointerTrace}));
  assert.ok(keyAfter.count>keyBefore&&keyAfter.trace?.hit&&keyAfter.trace.after>keyBefore,"Studio note did not start on pointerdown: "+JSON.stringify(keyAfter));
  await page.mouse.up();
  report.push({viewport:`${width}x${height}`,loginAttackMs:login.stats.lastStartMs,coldAttackMs:first.after.lastStartMs,repeatAttackMs:repeat.after.lastStartMs,coldDownloads:requests.get(cold),sustain:true,pointerDown:true,peakFetch:repeat.after.peakFetch});
  await page.close();
 }
}finally{await browser.close();await fs.mkdir("artifacts",{recursive:true});await fs.writeFile("artifacts/instrument-note-performance.json",JSON.stringify(report,null,2))}
console.log(JSON.stringify({passed:true,report},null,2));
