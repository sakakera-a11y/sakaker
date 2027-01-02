import assert from 'node:assert/strict';
import fs from 'node:fs';
import {chromium} from 'playwright';

const html=fs.readFileSync('index.html','utf8');
const style=html.match(/<style id="sak-login-firefly-video-background">[\s\S]*?<\/style>/)?.[0];
const markup=html.match(/<video id="sakLoginFireflyVideo"[\s\S]*?<\/video>/)?.[0];
const control=html.match(/<script id="sak-login-firefly-video-control">[\s\S]*?<\/script>/)?.[0];
assert(style&&markup&&control,'actual login markup, style and controller required');
const fixture='<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;height:100%;}#loginOverlay,#sakLoginNatureBackground{position:fixed;inset:0;}#loginOverlay{z-index:10;}body:not(.locked) #loginOverlay{display:none;}</style>'+style+'</head><body class="locked"><div id="loginOverlay"><div id="sakLoginNatureBackground">'+markup+'</div></div>'+control+'<script src="/assets/site-background.js"></script></body></html>';
const tvStyle=html.match(/<style id="sak-tv-home">[\s\S]*?<\/style>/)[0];
const tvDetect=html.match(/<script id="sak-tv-display">[\s\S]*?<\/script>/)[0];
const tvFixture=fixture.replace('</head>',tvStyle+'</head>').replace(control,tvDetect+'<div id="sakSiteVideoPreview"></div>'+control);
const sizes=[[320,720],[360,800],[390,844],[430,932],[844,390],[768,1024],[1024,768],[1366,768],[1920,1080],[2560,1440]];
const browser=await chromium.launch({headless:true,executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||undefined});
const origin='http://127.0.0.1:9001';
const loginId='sakLoginFireflyVideo',homeId='sakakerHomepageVideoBackground';
const reports=[];
async function inspect(page,id){
 return page.evaluate(id=>{
  const v=document.getElementById(id);if(!v)return null;
  const r=v.getBoundingClientRect(),s=getComputedStyle(v);
  return {src:v.currentSrc,time:v.currentTime,ready:v.readyState,network:v.networkState,paused:v.paused,muted:v.muted,loop:v.loop,inline:v.playsInline,display:s.display,opacity:s.opacity,fit:s.objectFit,cover:r.width>=innerWidth-1&&r.height>=innerHeight-1,mp4:v.canPlayType('video/mp4; codecs="avc1.64001f"'),webm:v.canPlayType('video/webm; codecs="vp9"'),error:v.error?.message||null};
 },id);
}
async function waitPlay(page,id){
 try{await page.waitForFunction(id=>{const v=document.getElementById(id);return v&&!v.paused&&v.readyState>=2&&v.currentTime>0&&getComputedStyle(v).opacity==='1';},id,{timeout:15000})}catch{}
 return inspect(page,id);
}
try{
 for(const [width,height] of sizes){
  const tv=width===1920;
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,userAgent:tv?'Nadko Ben Browser':undefined});
  const requests=[],responses=[];page.on('request',r=>requests.push(r.url()));page.on('response',r=>{if(/\.(mp4|webm)(\?|$)/.test(r.url()))responses.push({path:new URL(r.url()).pathname,status:r.status()})});
  await page.route(origin+'/background-fixture',r=>r.fulfill({status:200,contentType:'text/html',body:tv?tvFixture:fixture}));
  const row={viewport:width+'x'+height};
  try{
   await page.goto(origin+'/background-fixture',{waitUntil:'domcontentloaded',timeout:20000});
   row.login=await waitPlay(page,loginId);
   row.noHomeLoad=!requests.some(u=>/Firefly%20\.mp4|home-background-v1\.webm/.test(u));
   await page.evaluate(()=>document.body.classList.remove('locked'));
   row.home=await waitPlay(page,homeId);
   row.loginPaused=await page.evaluate(id=>document.getElementById(id).paused,loginId);
   if(width===390||width===1366){
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.waitForTimeout(200);
    row.reducedMotion=await page.evaluate(id=>{const v=document.getElementById(id);return !!v&&v.paused&&getComputedStyle(v).display==='none'},homeId);
    await page.emulateMedia({reducedMotion:'no-preference'});
   }
   if(tv){
    if(row.login.mp4)assert.equal(new URL(row.login.src).pathname,'/gemini_video_birds_login.mp4');
    assert(await page.evaluate(()=>document.documentElement.hasAttribute('data-sak-tv')&&!document.querySelector('#sakLoginFireflyVideo source[src]')));
    for(const mode of ['sak-tv-mini-active','sak-tv-player-open']){
     await page.evaluate(mode=>document.getElementById('sakSiteVideoPreview').classList.add(mode),mode);
     await page.waitForFunction(id=>{const v=document.getElementById(id);return v.paused&&!v.querySelector('source')},homeId,{timeout:3000});
     await page.evaluate(mode=>document.getElementById('sakSiteVideoPreview').classList.remove(mode),mode);
     assert((await waitPlay(page,homeId)).time>0);
    }
    await page.evaluate(()=>document.body.classList.add('locked'));
    assert((await waitPlay(page,loginId)).time>0);
    assert(await page.evaluate(id=>document.getElementById(id).paused,homeId));
   }
   row.responses=responses;
   const valid=v=>v&&v.ready>=2&&!v.paused&&v.time>0&&v.muted&&v.loop&&v.inline&&v.cover&&v.fit==='cover'&&v.opacity==='1';
   row.pass=!!(valid(row.login)&&valid(row.home)&&/gemini_video_birds_login\.mp4|birds-v1\.webm/.test(row.login.src)&&/home-background-v1\.webm|Firefly%20\.mp4/.test(row.home.src)&&row.noHomeLoad&&row.loginPaused&&row.reducedMotion!==false);
  }catch(e){row.error=String(e);row.pass=false}
  console.log('VIDEO BACKGROUND '+JSON.stringify(row));reports.push(row);await page.close();
 }
 // Reduced motion on first load must keep both video downloads completely absent.
 const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
 const requests=[];page.on('request',r=>requests.push(r.url()));
 await page.route(origin+'/background-fixture',r=>r.fulfill({status:200,contentType:'text/html',body:fixture}));
 await page.goto(origin+'/background-fixture',{waitUntil:'domcontentloaded'});await page.waitForTimeout(1500);
 await page.evaluate(()=>document.body.classList.remove('locked'));await page.waitForTimeout(1500);
 const reducedInitial=!requests.some(u=>/\.(mp4|webm)(\?|$)/.test(u));
 console.log('BACKGROUND REDUCED INITIAL '+reducedInitial);await page.close();
 assert(reducedInitial,'reduced-motion preference must not fetch video');
 assert(reports.every(r=>r.pass),'one or more video background playback checks failed');
 console.log('PASS: both video backgrounds play, fill all ten viewport sizes, and respect visibility and reduced motion.');

 // Exercise the production live player with deterministic local media.
 const directory=html.split('<script id="sakaker-global-live-directory-js">')[1].split('</script>')[0];
 for(const [mode,width,height] of [['phone',390,844],['desktop',1366,768],['tv',1920,1080]]){
   const p=await browser.newPage({viewport:{width,height},isMobile:mode==='phone',hasTouch:mode==='phone'});
   try{
     await p.route(origin+'/live-fixture',r=>r.fulfill({contentType:'text/html',body:
       '<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><body><button id="liveFlasher"></button><div id="liveVideosContainer"></div></body></html>'}));
     await p.goto(origin+'/live-fixture');
     await p.evaluate(tv=>{
       if(tv)document.documentElement.setAttribute('data-sak-tv','');
       localStorage.setItem('sakaker-tv-last-channel-v1','5Cops.us');
       localStorage.setItem('sakaker-live-favorites-v1',JSON.stringify({'5Cops.us':true,'DW.de':true}));
       window.Hls={}; // no network preload for direct WebM playback
       const originalFetch=window.fetch.bind(window);
       window.fetch=async url=>url.startsWith('/api/channel-filter')
         ?originalFetch('/assets/channel-snapshot.json')
         :new Response(JSON.stringify({streams:window.sources.map(url=>({url}))}));
       const interval=window.setInterval;
       window.setInterval=(fn,delay,...args)=>{
         if(fn.name==='checkPicture')window.checkStream=fn;
         return interval(fn,delay,...args);
       };
     },mode==='tv');
     await p.addScriptTag({content:directory.replace(/\}\)\(\);\s*$/,
       'window.liveTest={refreshFilter,openGlobalChannel,closePlayer,usableSource,check(data){fieldIndex={};data.fields.forEach((key,i)=>fieldIndex[key]=i);allRows=catalogRows(data);rebuildNumbering();return numberedRows.map(ch=>ch.id)}};})();')});
     const filtered=await p.evaluate(async()=>{
       await liveTest.refreshFilter();
       const data={fields:['id','name','search','online','browser','streams'],channels:[
         ['Test.de','Test channel','',1,1,1],['5Cops.us','5 Cops','Pluto',1,1,1],
         ['MBC4.ae','MBC 4','',1,1,1],['DW.de','DW English','',1,1,1],
         ['no','No link','',1,1,0],['external','External','',1,0,1],['down','Down','',0,1,1]
       ]};
       const ids=liveTest.check(data);
       return [ids.slice(1),localStorage.getItem('sakaker-tv-last-channel-v1'),
         JSON.parse(localStorage.getItem('sakaker-live-favorites-v1')),
         ['https://jmp2.uk/plu-test.m3u8','https://ipv4.pluto.tv/master.m3u8','https://cdn.plutotv.net/stream'].every(url=>!liveTest.usableSource({url}))];
     });
     assert.deepEqual(filtered,[['DW.de','Test.de','5Cops.us'],'5Cops.us',{'5Cops.us':true,'DW.de':true},true]);
     await p.evaluate(async()=>{
       window.v=document.getElementById('sakGlobalVideo');
       v.muted=true;
       window.media=location.origin+'/assets/login-castle/login-background-v1.webm';
       window.channel={id:'Test.de',name:'Test channel',country:'DE',score:100};
       window.sources=[location.origin+'/missing-test.webm',media];
       await liveTest.openGlobalChannel(channel);
     });
     const playing=()=>p.waitForFunction(()=>v.currentTime>0.25 && v.getVideoPlaybackQuality().totalVideoFrames>1 && getComputedStyle(v).visibility==='visible',null,{timeout:10000});
     await playing();
     await p.evaluate(()=>{
       v.pause();
       for(let i=0;i<6;i++)checkStream();
       if(v.src!==media || !v.paused)throw Error('manual pause lost');
       return v.play();
     });
     await p.evaluate(()=>{
       for(let i=0;i<6;i++)checkStream();
       if(!document.getElementById('sakGlobalPlayerMessage').textContent.includes('Reconnecting'))throw Error('stall did not trigger recovery');
     });
     await p.waitForFunction(()=>v.src.endsWith('/missing-test.webm') || document.getElementById('sakGlobalPlayerMessage').style.display==='none',null,{timeout:8000});
     await playing();
     await p.evaluate(async()=>{
       v.dispatchEvent(new Event('error'));
       window.sources=[media+'?next'];
       await liveTest.openGlobalChannel({...channel,id:'Other.us',name:'Other channel'});
     });
     await p.waitForFunction(()=>v.src.endsWith('?next') && v.currentTime>2.2,null,{timeout:10000});
     assert(await p.evaluate(()=>{liveTest.closePlayer(false);return v.paused&&!v.getAttribute('src')}));
     await p.evaluate(async()=>{
       const blocked='http://example.org/unsupported.m3u8';
       window.sources=[blocked,media+'?allowed'];
       await liveTest.openGlobalChannel(channel);
     });
     await playing();
     assert(await p.evaluate(()=>v.src.endsWith('?allowed')&&document.getElementById('sakGlobalOpenStream').href.endsWith('?allowed')));
     await p.evaluate(()=>liveTest.closePlayer(false));
     console.log('PASS live player',mode,'fallback, frames, pause, stall recovery, switch and close');
   }finally{await p.close()}
 }
}finally{await browser.close()}
