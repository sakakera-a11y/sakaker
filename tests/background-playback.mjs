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
 const css=html.match(/<style[^>]*>[\s\S]*?<\/style>/gi).filter(l=>l.includes('sakGlobalVideoWrap')||l.includes('sakSiteVideoPreview#sakSiteVideoPreview')).join('');
 const icon=html.slice(html.indexOf('<div id="sakSiteVideoPreview"'),html.indexOf('<div id="videoBoxFixed">'));
 const chrome=await chromium.launch({channel:'chrome',headless:true});
 const feeds={3:'https://jmp2.uk/plu-5d2c571faeb3e2738ae27933.m3u8',4:'https://jmp2.uk/plu-662a69daa0a74e00087a1c72.m3u8',5:'https://jmp2.uk/plu-5ca525b650be2571e3943c63.m3u8',9:'https://bbc-antiquesroadshowuk-1-us.roku.wurl.tv/playlist.m3u8'};
 async function trial(n,mobile,typed,link,kind){
   const p=await chrome.newPage({viewport:mobile?{width:390,height:844}:{width:1366,height:768},isMobile:mobile,hasTouch:mobile});
   try{
    const cd=await p.context().newCDPSession(p);
    await cd.send('Media.enable');
    const issues=new Set();
    await cd.send('Network.enable');
    cd.on('Network.loadingFailed',e=>issues.add(e.corsErrorStatus?.corsError||e.errorText));
    const url='https://sakaker.co/preview-fixture';
    await p.route(url,r=>r.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">'+css+'<body>'+icon+'<button style="position:fixed;top:0;left:0;z-index:2147483647">Tune</button></body>'}));
    await p.goto(url);
    await p.addScriptTag({url:typed?'https://cdn.jsdelivr.net/npm/shaka-player@4.12.8/dist/shaka-player.compiled.js':'https://cdn.jsdelivr.net/npm/video.js@8.23.4/dist/video.min.js'});
    await p.evaluate(async ({link,typed})=>{
      const holder=document.querySelector('#sakSiteVideoPreview .video-circle');
      const v=document.createElement('video');v.id='sakGlobalVideo';v.style.cssText='width:100%;height:100%;object-fit:contain';v.muted=true;v.playsInline=true;v.controls=true;
      holder.replaceChildren(v);
      for(let el=v;el&&el!==document.body;el=el.parentElement){el.hidden=false;el.style.setProperty('display','block','important');el.style.setProperty('visibility','visible','important');el.style.setProperty('opacity','1','important')}
      let player;
      if(typed){
        shaka.polyfill.installAll();
        player=new shaka.Player();
        await player.attach(v);
        player.configure({manifest:{retryParameters:{maxAttempts:2}},streaming:{preferNativeHls:false}});
        player.addEventListener('error',e=>window.playError=e.detail.code);
      }else{
        player=videojs(v,{fill:true,controls:false,muted:true,html5:{vhs:{overrideNative:true},nativeAudioTracks:false,nativeVideoTracks:false}});
        player.on('error',()=>window.playError=player.error()?.code);
      }
      document.querySelector('body>button:last-of-type').onclick=async()=>{
       try{
        if(typed){await player.load(link,null,'application/vnd.apple.mpegurl');await v.play()}
        else{player.src({type:'application/vnd.apple.mpegurl',src:link});await player.play()}
       }catch(e){window.playError=e.code||e.name}
      };
    },{link,typed});
    await p.getByText('Tune',{exact:true}).click({timeout:4000});
    await p.waitForFunction(()=>{const v=document.querySelector('#sakSiteVideoPreview .video-circle video');return window.playError||v.error||v.currentTime>7&&v.getVideoPlaybackQuality().totalVideoFrames>80},null,{timeout:21000}).catch(()=>{});
    const state=await p.evaluate(()=>{const v=document.querySelector('#sakSiteVideoPreview .video-circle video');return [v.currentTime,v.videoWidth,v.getVideoPlaybackQuality().totalVideoFrames,v.error?.code,window.playError,v.getBoundingClientRect().width]});
    console.log('BEN_TEST',n,mobile?'phone':'desktop',typed?'Shaka':'VideoJS',kind,JSON.stringify(state),JSON.stringify([...issues].slice(-4)));
    if(state[2]>80&&!mobile){const thumb=await p.locator('#sakSiteVideoPreview .video-circle video').screenshot({type:'jpeg',quality:45,timeout:2500});console.log('BEN_THUMB',n,typed,thumb.toString('base64'))}
   }catch(e){console.log('BEN_EXCEPTION',n,e.name,e.message.split('http')[0].split('\\n')[0].slice(0,90))}
   finally{await p.close()}
 }
 for(const [n,source] of ['4','5','3','9'].map(n=>[n,feeds[n]])){
    const test=async(link,kind)=>Promise.all([false,true].flatMap(mobile=>[true,false].map(typed=>trial(n,mobile,typed,link,kind))));
    if(n==='9'){await test(source,'public');continue}
    try{
      const r=await fetch(source,{redirect:'manual',signal:AbortSignal.timeout(10000)});
      console.log('BEN_TEST redirect',n,r.status);
      if(!r.headers.has('location'))continue;
      const target=new URL(r.headers.get('location'));
      if(target.origin==='https://ipv4.pluto.tv'&&target.pathname.includes(source.slice(-29,-5)))await test(target.href,'destination');
    }catch(e){console.log('BEN_EXCEPTION',n,e.name)}
 }
 await chrome.close();
}finally{await browser.close()}