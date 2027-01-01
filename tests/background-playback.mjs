import assert from 'node:assert/strict';
import fs from 'node:fs';
import {chromium} from 'playwright';

const html=fs.readFileSync('index.html','utf8');
const style=html.match(/<style id="sak-login-firefly-video-background">[\s\S]*?<\/style>/)?.[0];
const markup=html.match(/<video id="sakLoginFireflyVideo"[\s\S]*?<\/video>/)?.[0];
const control=html.match(/<script id="sak-login-firefly-video-control">[\s\S]*?<\/script>/)?.[0];
assert(style&&markup&&control,'actual login markup, style and controller required');
const fixture='<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;height:100%;}#loginOverlay,#sakLoginNatureBackground{position:fixed;inset:0;}#loginOverlay{z-index:10;}body:not(.locked) #loginOverlay{display:none;}</style>'+style+'</head><body class="locked"><div id="loginOverlay"><div id="sakLoginNatureBackground">'+markup+'</div></div>'+control+'<script src="/assets/site-background.js"></script></body></html>';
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
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
  const requests=[],responses=[];page.on('request',r=>requests.push(r.url()));page.on('response',r=>{if(/\.(mp4|webm)(\?|$)/.test(r.url()))responses.push({path:new URL(r.url()).pathname,status:r.status()})});
  await page.route(origin+'/background-fixture',r=>r.fulfill({status:200,contentType:'text/html',body:fixture}));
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
   row.responses=responses;
   const valid=v=>v&&v.ready>=2&&!v.paused&&v.time>0&&v.muted&&v.loop&&v.inline&&v.cover&&v.fit==='cover'&&v.opacity==='1';
   row.pass=!!(valid(row.login)&&valid(row.home)&&/login-background-v1\.webm|3c36bf17/.test(row.login.src)&&/home-background-v1\.webm|Firefly%20\.mp4/.test(row.home.src)&&row.noHomeLoad&&row.loginPaused&&row.reducedMotion!==false);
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
       window.Hls={}; // no network preload for direct WebM playback
       window.fetch=async()=>new Response(JSON.stringify({streams:window.sources.map(url=>({url}))}));
       const interval=window.setInterval;
       window.setInterval=(fn,delay,...args)=>{
         if(fn.name==='checkPicture')window.checkStream=fn;
         return interval(fn,delay,...args);
       };
     },mode==='tv');
     await p.addScriptTag({content:directory.replace(/\}\)\(\);\s*$/,
       'window.liveTest={openGlobalChannel,closePlayer};})();')});
     await p.evaluate(async()=>{
       window.v=document.getElementById('sakGlobalVideo');
       v.muted=true;
       window.media=location.origin+'/assets/login-castle/login-background-v1.webm';
       window.channel={id:'PlutoTVTelenovelasClasicas.de',name:'Pluto TV Telenovelas Clasicas',country:'DE',score:100};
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
       await liveTest.openGlobalChannel({...channel,id:'5Cops.us',name:'5 Cops'});
     });
     await p.waitForFunction(()=>v.src.endsWith('?next') && v.currentTime>2.2,null,{timeout:10000});
     assert(await p.evaluate(()=>{liveTest.closePlayer(false);return v.paused&&!v.getAttribute('src')}));
     const order=await p.evaluate(async()=>{
       const publicLink='https://jmp2.uk/plu-662a69daa0a74e00087a1c72.m3u8';
       const direct=media+'?direct';
       window.sources=[publicLink,direct];
       window.Hls={isSupported:()=>false};
       // Observe the first selection before the unsupported HLS fallback.
       const native=v.canPlayType;
       v.canPlayType=()=> 'maybe';
       const seen=[];
       const descriptor=Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,'src');
       Object.defineProperty(v,'src',{configurable:true,set(url){seen.push(url)}});
       await liveTest.openGlobalChannel(channel);
       liveTest.closePlayer(false);
       delete v.src;
       v.canPlayType=native;
       return seen[0]===direct;
     });
     assert.equal(order,mode!=='tv');
     if(mode!=='tv'){
       await p.evaluate(async()=>{
         window.sources=[1,2,3].map(n=>location.origin+'/missing-'+n+'.webm').concat(media+'?fourth');
         await liveTest.openGlobalChannel(channel);
       });
       await playing();
       assert(await p.evaluate(()=>v.src.endsWith('?fourth')));
       await p.evaluate(()=>liveTest.closePlayer(false));
     }
     const plutoResult=await p.evaluate(async()=>{
       const url='https://jmp2.uk/plu-662a69daa0a74e00087a1c72.m3u8';
       window.sources=[url];
       const engines=[];
       // Simulate a browser advertising native HLS and a failed manifest on both engines.
       v.canPlayType=()=> 'maybe';
       Object.defineProperty(v,'src',{configurable:true,set(){engines.push('native');queueMicrotask(()=>v.dispatchEvent(new Event('error')))}});
       window.Hls={isSupported(){engines.push('mse');return false}};
       await liveTest.openGlobalChannel(channel);
       await new Promise(resolve=>setTimeout(resolve,2400));
       const file=document.querySelector('#sakPlutoOptions a[download]');
       const hasSource=!!file && decodeURIComponent(file.href).endsWith(url+'\n');
       liveTest.closePlayer(false);
       return {engines,hasSource,cleared:!document.getElementById('sakPlutoOptions')};
     });
     assert.deepEqual(plutoResult,{engines:mode==='tv'?['native','mse']:['mse','native'],hasSource:mode!=='tv',cleared:true});
     console.log('PASS live player',mode,'fallback, frames, pause, stall recovery, switch and close');
   }finally{await p.close()}
 }
 const {execFileSync}=await import('node:child_process');
 const root=fs.mkdtempSync('/tmp/sak-worker-test-');
 execFileSync('npm',['install','--prefix',root,'--no-fund','--no-audit','miniflare@3'],{stdio:'inherit',timeout:75000});
 const {createRequire}=await import('node:module');
 const {Miniflare}=createRequire(root+'/test.cjs')('miniflare');
 // Local-only harness. The simulator accepts no external URLs and has no network binding.
 const playlists=new Map(),seenTags=new Set();
 const ids={3:'5d2c571faeb3e2738ae27933',4:'662a69daa0a74e00087a1c72',5:'5ca525b650be2571e3943c63'};
 const mf=new Miniflare({
   host:'127.0.0.1',modules:true,compatibilityDate:'2024-11-01',
   script:`export default {async fetch(req,env){
      const u=new URL(req.url);
      if(req.method!=='GET'||u.search||!u.pathname.startsWith('/test-only/'))return new Response(null,{status:404});
      const r=await env.FIXTURE.fetch(req);
      if(!r.ok)return r;
      return new Response(r.body,{headers:{'Content-Type':'application/vnd.apple.mpegurl','Cache-Control':'private, no-store'}});
   }}`,
   serviceBindings:{FIXTURE:async req=>{
     const path=new URL(req.url).pathname;
     const item=playlists.get(path);
     if(!item)return new Response(null,{status:404});
     try{
       const r=await fetch(item.url,{redirect:'error',signal:AbortSignal.timeout(9000)});
       if(!r.ok)return new Response(null,{status:502});
       const body=await r.text();
       const methods=[...new Set([...body.matchAll(/#EXT-X-(?:SESSION-)?KEY:.*?METHOD=([A-Z0-9-]+)/g)].map(m=>m[1]))];
       const tag=[body.trimStart().startsWith('#EXTM3U'),body.length>300000,methods.join(',')].join(' ');
       if(!seenTags.has(tag)){seenTags.add(tag);console.log('W_CHECK manifest',tag)}
       if(!body.trimStart().startsWith('#EXTM3U')||body.length>300000)return new Response(null,{status:415});
       function resource(raw){
         const ref=new URL(raw,item.url);
         if(ref.protocol!=='https:')throw Error();
         if(!item.master)return ref.href;
         if(ref.hostname!=='ipv4.pluto.tv'||!ref.pathname.endsWith('.m3u8'))throw Error();
         const local='/test-only/'+crypto.randomUUID()+'.m3u8';
         playlists.set(local,{url:ref.href});
         return local;
       }
       const fixture=body.trimStart().split(/\r?\n/).map(l=>!l?l:l.startsWith('#')?l.replace(/URI="([^"]+)"/g,(_,value)=>'URI="'+resource(value)+'"'):resource(l)).join('\n');
       return new Response(fixture);
     }catch{return new Response(null,{status:503})}
   }}
 });
 await mf.ready;
 console.log('W_CHECK emulator ready');
 const css=html.match(/<style[^>]*>[\s\S]*?<\/style>/gi).filter(l=>l.includes('sakGlobalVideoWrap')||l.includes('sakSiteVideoPreview#sakSiteVideoPreview')).join('');
 const icon=html.slice(html.indexOf('<div id="sakSiteVideoPreview"'),html.indexOf('<div id="videoBoxFixed">'));
 const id='662a69daa0a74e00087a1c72';
 const chrome=await chromium.launch({channel:'chrome',headless:true});
 const originPreview='https://sakaker.co';
 const base='https://dearbulut.github.io/iptv/api/v1/';
 const data=await (await fetch(base+'search.json')).json();
 const details={};
 async function runPreview(mode,name,url){
   const mobile=mode==='phone';
   const p=await chrome.newPage({viewport:mobile?{width:390,height:844}:{width:1366,height:768},isMobile:mobile,hasTouch:mobile});
   const responses=[],errors=[];
   const hosts=new Set();
   p.on('response',r=>{if(['xhr','fetch','media'].includes(r.request().resourceType()))hosts.add(new URL(r.url()).hostname+' '+r.status())});
   p.on('response',r=>{if(r.url().endsWith('/api/pluto-classics'))console.log('INLINE_API',mode,r.status(),r.headers()['content-type'])});
   const cdp=await p.context().newCDPSession(p);
   await cdp.send('Network.enable');
   cdp.on('Network.loadingFailed',e=>errors.push([e.corsErrorStatus?.corsError,e.blockedReason,e.errorText]));
   p.on('response',r=>{if(r.url().includes(id)) console.log('INLINE_HTTP',name,mode,new URL(r.url()).hostname,r.status(),r.headers()['access-control-allow-origin'])});
   p.on('response',r=>{if(['xhr','fetch','media'].includes(r.request().resourceType()))responses.push(r.status())});
   p.on('requestfailed',r=>errors.push(r.failure()?.errorText?.split(' ')[0]));
   const markers=new Set();
   p.on('response',r=>{const path=new URL(r.url()).pathname;
     for(const match of path.match(/slate|fallback|offline|unsupported|restricted|unavailable|channel-not|geo-block|bumpers|countdown/gi)||[])markers.add(match);
   });
   p.on('pageerror',e=>errors.push(e.name));
   try{
    await p.route(originPreview+'/preview-fixture',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html lang="en"><meta name="viewport" content="width=device-width">'+css+'<body>'+icon+'<button id="liveFlasher"></button><div id="liveVideosContainer"></div></body></html>'}));
    await p.goto(originPreview+'/preview-fixture');
    if(name!=='control')await p.addScriptTag({url:'https://cdn.jsdelivr.net/npm/hls.js@1/dist/hls.min.js'});
    await p.addScriptTag({content:directory.replace('!tv && plutoLink(url) &&','!tv && (url.includes("/test-only/") || plutoLink(url)) &&').replace(/\}\)\(\);\s*$/,
      'window.liveTest={openGlobalChannel,closePlayer,set(data){fieldIndex={};data.fields.forEach((key,i)=>fieldIndex[key]=i);allRows=data.channels.map(rowObject);directoryReady=true;rebuildNumbering();return numberedRows.filter(isPluto).map(ch=>[numberedRows.indexOf(ch)+1,ch.id,ch.name,ch.streams])},play(n){return openGlobalChannel(numberedRows[n-1])}};})();')});
    const rows=await p.evaluate(data=>liveTest.set(data),data);
    if(name==='index'){
      console.log('DIRECTORY',rows.length,JSON.stringify(rows.slice(0,12)));
      for(const n of [3,4,5]){
        if(rows.find(x=>x[0]===n)?.[1]!==({3:'5Cops.us',4:'PlutoTVTelenovelasClasicas.de',5:'80sRewind.us'})[n])continue;
        const r=await fetch('https://jmp2.uk/plu-'+ids[n]+'.m3u8',{redirect:'manual'});
        console.log('W_CHECK redirect',n,r.status);
        if(!r.headers.has('location'))continue;
        const target=new URL(r.headers.get('location'));
        if(target.origin==='https://ipv4.pluto.tv'&&target.pathname.includes(ids[n]))details[n]=target.href;
      }
      return;
    }
    if(!details[name])return;
    const path='/test-only/'+crypto.randomUUID()+'.m3u8';
    playlists.set(path,{url:details[name],master:true});
    const summary={calls:0,bytes:0,statuses:{}};
    await p.route(originPreview+'/test-only/**',async route=>{
      const r=await mf.dispatchFetch(route.request().url());
      const body=await r.text();
      summary.calls++;
      summary.bytes+=body.length;
      summary.statuses[r.status]=(summary.statuses[r.status]||0)+1;
      await route.fulfill({status:r.status,body,contentType:'application/vnd.apple.mpegurl',headers:{'Cache-Control':'no-store'}});
    });
    await p.route(base+'channels/**',r=>r.fulfill({json:{streams:[{url:originPreview+path}]}}));
    await p.evaluate(async n=>{
      await liveTest.play(n);
      liveTest.closePlayer(true);
      window.readPreview=()=>{
        const v=document.querySelector('#sakSiteVideoPreview .video-circle #sakGlobalVideo');
        if(!v)return {missing:true};
        const r=v.getBoundingClientRect();
        return {w:r.width,h:r.height,visible:getComputedStyle(v).visibility==='visible'&&r.width>0&&r.height>0,muted:v.muted,time:v.currentTime,frames:v.getVideoPlaybackQuality().totalVideoFrames,videoWidth:v.videoWidth,error:v.error?.code,h264:v.canPlayType('video/mp4; codecs="avc1.64001f"')};
      };
    },Number(name));
    await p.waitForFunction(()=>readPreview().visible && readPreview().frames>1,null,{timeout:26000}).catch(()=>{});
    const a=await p.evaluate(()=>readPreview());
    const samples=[];
    if(a.frames>0)for(let i=0;i<9;i++){
      await p.waitForTimeout(5000);
      const preview=p.locator('#sakSiteVideoPreview .video-circle #sakGlobalVideo');
      const img=await preview.screenshot({timeout:3500});
      if(i===7){
        const thumb=await preview.screenshot({type:'jpeg',quality:48,timeout:3500});
        console.log('PREVIEW_SAMPLE',name,mode,thumb.toString('base64'));
      }
      const stats=await p.evaluate(async b64=>{
        const im=new Image();im.src='data:image/png;base64,'+b64;await im.decode();
        const ctx=document.createElement('canvas').getContext('2d');ctx.drawImage(im,0,0,64,36);
        const data=ctx.getImageData(0,0,64,36).data;
        let diff=0;
        if(window.previous)for(let n=0;n<data.length;n+=4)if(Math.abs(previous[n]-data[n])>18)diff++;
        window.previous=data;
        return [Math.round(readPreview().time),diff,document.getElementById('sakGlobalVideo').webkitAudioDecodedByteCount>0];
      },img.toString('base64'));
      samples.push(stats);
    }
    console.log('W_CHECK',mode,name,JSON.stringify(summary),JSON.stringify([...markers,...hosts]),JSON.stringify(samples));
    const b=await p.evaluate(()=>readPreview());
    const pass=a.visible&&b.visible&&b.muted&&b.time>a.time+39&&b.frames>a.frames+350&&b.videoWidth>0&&samples.at(-1)?.[2]&&!markers.has('slate');
    console.log('W_CHECK frames',mode,name,pass,b.frames,JSON.stringify(errors.slice(0,5)));
   }catch(e){console.log('INLINE_EXCEPTION',mode,name,e.name,errors)}
   finally{await p.close()}
 }
 await runPreview('desktop','index');
 for(const n of [3,4,5])await Promise.all(['phone','desktop'].map(mode=>runPreview(mode,n)));
 await chrome.close();await mf.dispose();
}finally{await browser.close()}

