import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const html=fs.readFileSync(process.argv[2]||'index.html','utf8');
const sw=fs.readFileSync(process.argv[3]||'sw.js','utf8');
const script=id=>{const match=html.match(new RegExp('<script id="'+id+'">([\\s\\S]*?)<\\/script>'));assert(match,id);return match[1]};
const ids=['sak-login-castle-motion','sakaker-watermark-clock-js','sak-celestial-countdown-js','sakCastleMediaColorTimer'];
for(const id of ids)new vm.Script(script(id));
new vm.Script(sw);
const cacheName=sw.match(/const CACHE = '(sakaker-static-v\d+-\d{8}-[a-z0-9-]+)'/);
assert(cacheName,'Service worker must have a release-scoped cache name');
const cacheKey=cacheName[1];
assert(html.includes("register('/sw.js?v="+cacheKey+"',{updateViaCache:'none'})"),'Registration URL must change with each cache release');
const iconGenerator=fs.readFileSync('.github/scripts/apply_new_icon_assets.py','utf8');
assert(!iconGenerator.includes('sw_path.write_text') && !iconGenerator.includes('sakaker-static-v18'),'Android icon generator must not reset website cache');
assert.equal(JSON.parse(fs.readFileSync('sakaker-official-app/icon-assets/launcher-assets.json','utf8')).cache_version,cacheKey);
for(const icon of ['/ic_launcher_round.png','/sakaker-zamrud-icon-192.png','/sakaker-zamrud-icon-512.png'])assert.equal(sw.split("'"+icon+"'").length-1,1,icon+' must not be duplicated');
assert(sw.includes("[...new Set(["));
assert(sw.includes("if (cached)"));
assert(sw.includes("const fresh = fetch(request, {cache: 'no-cache'})"));
const loginVideoStyle=html.match(/<style id="sak-login-firefly-video-background">([\s\S]*?)<\/style>/)[1];
const loginVideoSource='<source data-src="/3c36bf17-f44a-4221-ad37-695c82e178ba.mp4?v=20261224-home-video-v2" type="video/mp4">';
const wide='/assets/login-nature/emerald-gateway-wide-v1.webp';
assert(html.includes(loginVideoSource));
assert(html.includes('<source data-src="/assets/login-castle/login-background-v1.webm" type="video/webm">'));
assert(fs.statSync('assets/login-castle/login-background-v1.webm').size<fs.statSync('3c36bf17-f44a-4221-ad37-695c82e178ba.mp4').size);
assert(fs.statSync('assets/login-castle/home-background-v1.webm').size<fs.statSync('Firefly .mp4').size);
assert(html.includes('<link rel="preload" as="image" href="/assets/login-castle/home-video-poster-v1.webp" fetchpriority="high">'));
assert(!html.includes('emerald-gateway-portrait-v1.webp" media="(orientation: portrait)"'));
const firefly=fs.readFileSync('./Firefly .mp4');
assert.equal(firefly.subarray(4,8).toString(),'ftyp','Firefly background must be a valid MP4 asset');
assert(loginVideoStyle.includes('object-fit:cover')&&loginVideoStyle.includes('pointer-events:none'));
assert(loginVideoStyle.includes('prefers-reduced-motion:reduce')&&loginVideoStyle.includes('display:none!important'));
assert(html.includes("if(document.getElementById('sakLoginFireflyVideo')) return;"));
const motionScript=script('sak-login-firefly-video-control');
assert(!/setInterval|requestAnimationFrame/.test(motionScript));
assert(motionScript.includes('requestIdleCallback')&&motionScript.includes('source.dataset.src')&&motionScript.includes('connection.saveData'));
assert(html.includes('webkit-playsinline preload="none"'));
assert(fs.statSync('assets/login-castle/home-video-poster-v1.webp').size<650000);
assert(motionScript.includes("document.addEventListener('visibilitychange',sync)"));
// Drive the login controller through paint, visibility, reduced motion and data saving.
{
 const callbacks={},events={},idle=[];let locked=true,sourceSet=false,loads=0,plays=0,pauses=0;
 const source={dataset:{src:'/login.mp4'},hasAttribute:()=>sourceSet,set src(v){assert.equal(v,'/login.mp4');sourceSet=true;}};
 const video={paused:true,readyState:0,querySelectorAll:()=>[source],load(){loads++},play(){plays++;this.paused=false;return Promise.resolve()},pause(){pauses++;this.paused=true},classList:{add(){},remove(){}},addEventListener:(e,f)=>events[e]=f};
 const motion={matches:false,addEventListener:(e,f)=>callbacks.motion=f};
 const connection={saveData:false,effectiveType:'4g',addEventListener:(e,f)=>callbacks.connection=f};
 const document={body:{classList:{contains:()=>locked}},hidden:false,readyState:'loading',getElementById:()=>video,addEventListener:(e,f)=>callbacks[e]=f};
 const window={matchMedia:()=>motion,requestIdleCallback:f=>idle.push(f),addEventListener:(e,f)=>callbacks[e]=f};
 class MutationObserver{constructor(f){callbacks.lock=f}observe(){}}
 vm.runInNewContext(motionScript,{document,window,navigator:{connection},MutationObserver});
 assert.equal(loads,0);assert.equal(idle.length,0);
 document.readyState='complete';connection.saveData=true;callbacks.DOMContentLoaded();assert.equal(idle.length,0);
 connection.saveData=false;callbacks.connection();assert.equal(idle.length,1);idle.shift()();
 assert.equal(loads,1);assert.equal(plays,1);assert.equal(video.paused,false);
 motion.matches=true;callbacks.motion();assert.equal(video.paused,true);
 motion.matches=false;callbacks.motion();assert.equal(plays,2);
 document.hidden=true;callbacks.visibilitychange();assert.equal(video.paused,true);
 document.hidden=false;callbacks.visibilitychange();assert.equal(plays,3);
 locked=false;callbacks.lock();assert.equal(video.paused,true);assert.equal(loads,1);assert(pauses>=3);
}
assert.equal((html.match(/data-sak-facebook-src="https:\/\/www\.facebook\.com\/plugins\//g)||[]).length,3);
assert(!/<iframe[^>]+\ssrc="https:\/\/www\.facebook\.com\/plugins\//.test(html));
assert(html.includes('frame.src=frame.dataset.sakFacebookSrc'));
const headers=fs.readFileSync('_headers','utf8');
for(const ext of ['js','css','mjs','json'])assert(headers.includes('/*.'+ext+'\n  ! Cache-Control\n  Cache-Control: public, max-age=0, must-revalidate'));
assert(headers.includes('/sw.js\n  ! Cache-Control\n  Cache-Control: no-cache, must-revalidate'));
assert(!script('sakaker-watermark-clock-js').includes('setInterval'));
assert(script('sakaker-watermark-clock-js').includes('label.data=value'));
assert(script('sak-celestial-countdown-js').includes('el.firstChild.data=value'));
assert(script('sak-celestial-countdown-js').includes("document.hidden||document.body.classList.contains('locked')"));
assert(!script('sakCastleMediaColorTimer').includes('setInterval'));
{
 let fetches=0,handler;const cached={id:'cached'},fresh=new Response('fresh',{headers:{'Cache-Control':'no-store'}});
 const cache={match:async()=>cached};const self={location:{origin:'https://sakaker.test'},addEventListener:(event,fn)=>{if(event==='fetch')handler=fn}};
 vm.runInNewContext(sw,{self,caches:{open:async()=>cache},fetch:async()=>{fetches++;return fresh},URL,Response,Request});
 async function request(path,destination){let result;handler({request:{url:'https://sakaker.test'+path,method:'GET',destination,mode:'cors',headers:new Headers()},respondWith:p=>result=p,waitUntil(){}});return result;}
 assert.equal(await request(wide,'image'),cached);assert.equal(fetches,0);
 assert.equal(await request('/assets/login-castle/home-video-poster-v1.webp','image'),cached);
 assert.equal(fetches,0,'cached versioned poster must not trigger a duplicate download');
 assert.equal(await request('/assets/castle-index.js?v=20261217','script'),fresh);assert.equal(fetches,1);
}

// Exercise navigation, code freshness, offline fallback, and scoped cache cleanup.
{
 const listeners={},deleted=[],stored=[];let fetches=0,network='ok',claims=0;
 const cached=new Response('cached release'),fresh=()=>new Response('fresh release');
 let reads=0;
 const cache={match:async()=>{reads++;return cached},put:async(req,response)=>stored.push([req.url,await response.text()])};
 const self={location:{origin:'https://sakaker.test'},addEventListener:(name,fn)=>listeners[name]=fn,clients:{claim:async()=>claims++}};
 const caches={open:async name=>{assert.equal(name,cacheKey);return cache},keys:async()=>['sakaker-static-v18-old',cacheKey,'unrelated-user-data'],delete:async name=>deleted.push(name)};
 const fetch=async(request,options)=>{
  fetches++;assert.equal(options.cache,'no-cache');
  if(network==='offline')throw Error('offline');
  if(network==='server-error')return new Response('unavailable',{status:503});
  if(network==='private')return new Response('private',{headers:{'Cache-Control':'private, no-store'}});
  return fresh();
 };
 vm.runInNewContext(sw,{self,caches,fetch,URL,Response,Request});
 const background=[];listeners.activate({waitUntil:p=>background.push(p)});await Promise.all(background.splice(0));
 assert.deepEqual(deleted,['sakaker-static-v18-old']);assert.equal(claims,1);
 async function request(path,destination,mode='cors',headers=new Headers()){
  let result;
  listeners.fetch({request:{url:'https://sakaker.test'+path,method:'GET',destination,mode,headers},respondWith:p=>result=p,waitUntil:p=>background.push(p)});
  if(!result)return undefined;
  const response=await result;await Promise.all(background.splice(0));return response;
 }
 assert.equal(await (await request('/','document','navigate')).text(),'fresh release');
 assert.equal(stored.length,1);
 for(const path of ['/?tv=1','/?tv=1&v=336','/index.html?tv=1']){
  assert.equal(await (await request(path,'document','navigate')).text(),'fresh release');
 }
 assert.equal(stored.length,1);
 assert.equal(await request('/?tv=1&code=test','document','navigate'),undefined);
 assert.equal(await request('/?tv=1&v=336','document','navigate',new Headers({Authorization:'test'})),undefined);
 assert.equal(await (await request('/assets/main-dock-requested-icons.js','script')).text(),'fresh release');
 assert.equal(await (await request('/assets/live-media-refresh.css?v=1','style')).text(),'fresh release');
 assert.equal(reads,0,'online navigation and code should not wait on disk reads');
 network='private';const before=stored.length;
 assert.equal(await (await request('/','document','navigate')).text(),'private');
 assert.equal(stored.length,before);
 network='offline';assert.equal(await request('/','document','navigate'),cached);
 assert.equal(await request('/?tv=1','document','navigate'),cached);
 assert.equal(await request('/assets/main-dock-requested-icons.js','script'),cached);
 network='server-error';assert.equal(await request('/index.html','document','navigate'),cached);
 assert.equal(await request('/assets/live-media-refresh.css','style'),cached);
 const count=fetches;
 assert.equal(await request(wide,'image'),cached);
 assert.equal(await request('/api/profile',''),undefined);
 assert.equal(await request('/','document','navigate',new Headers({Authorization:'test'})),undefined);
 assert.equal(await request('/assets/song.mp3','audio','cors',new Headers({Range:'bytes=0-99'})),undefined);
 assert.equal(fetches,count);
}
// The first-paint stylesheet and lazy media work are mandatory for login performance.
assert(html.indexOf('id="sak-login-first-paint-critical"')<html.indexOf('</head>'));
const birds=script('sakaker-birds-video-background-final-js');
assert(birds.includes("makeVideo('sakakerLoginBirdsVideo')"));
assert(birds.includes("if(locked && !document.hidden){start(loginVideo);return;}"));
assert(!birds.includes("makeVideo('sakakerSiteBirdsVideo')"));
assert(html.includes("retired=['sakakerMainVideoBackground','sakakerSiteBirdsVideo','sakSiteGeminiBackground']"));
const siteBackground=fs.readFileSync('assets/site-background.js','utf8');
assert(siteBackground.includes("document.head.appendChild(style)"));
assert(siteBackground.includes("const POSTER='"+wide+"'"));
assert(siteBackground.includes("const VIDEO='/Firefly%20.mp4?"));
assert(siteBackground.includes("const WEBM='/assets/login-castle/home-background-v1.webm'"));
assert.equal(fs.readFileSync('./3c36bf17-f44a-4221-ad37-695c82e178ba.mp4').subarray(4,8).toString(),'ftyp');
assert(siteBackground.includes("sakSiteGeminiBackground"));
assert(siteBackground.includes("const RETIRED=['sakakerMainVideoBackground','sakakerSiteBirdsVideo','sakSiteGeminiBackground']"));
const finalIcons=fs.readFileSync('assets/final-three-icons.js','utf8');
assert(!finalIcons.includes("sakSiteGeminiBackground"));
assert(!finalIcons.includes("/gemini_generated_video_5b142333.mp4"));
assert(!finalIcons.includes("sakSiteBackgroundVideo"));
new vm.Script(siteBackground);
new vm.Script(finalIcons);
assert(html.includes('window.sakLoadPayPalSDK=function()')&&html.includes('await (window.sakLoadPayPalSDK?.()||window.sakPayPalReady)'));
assert(html.includes("media=\"print\" onload=\"this.media='all'\""));
assert(fs.readFileSync('assets/live-media-refresh.js','utf8').includes("document.body?.classList.contains('locked')||scheduled"));
assert(fs.readFileSync('assets/shopping/launcher.js','utf8').includes("queued||document.body.classList.contains('locked')"));
console.log('PASS: responsive castle artwork, bounded image sizes, visibility/reduced motion, efficient clock/countdowns, and repeat-visit cache');

// The existing gold hint must have its final geometry in the head, not after the body.
assert(html.indexOf('id="sak-login-gold-message-at-brand-position-20261225"')<html.indexOf('</head>'));
assert(html.includes('#loginOverlay#loginOverlay#loginOverlay > #sakLoginPianoFooter'));
assert(script('sak-shopping-when-unlocked').includes("document.body.classList.contains('locked')"));
assert(!/<script[^>]*src="\/assets\/shopping\/launcher\.js/.test(html));
