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
const style=html.match(/<style id="sak-login-emerald-gateway-style">([\s\S]*?)<\/style>/)[1];
const wide='/assets/login-nature/emerald-gateway-wide-v1.webp';
const portrait='/assets/login-nature/emerald-gateway-portrait-v1.webp';
for(const [path,orientation] of [[wide,'landscape'],[portrait,'portrait']]){
 const preload='href="'+path+'" media="(orientation: '+orientation+')" fetchpriority="high"';
 assert(html.includes(preload) && html.indexOf(preload)<html.indexOf('</head>'));
 const image=fs.readFileSync('.'+path);
 assert.equal(image.subarray(0,4).toString(),'RIFF');
 assert.equal(image.subarray(8,12).toString(),'WEBP');
 assert(image.byteLength<150000,path+' exceeds 150 KB');
 assert(!sw.split('self.addEventListener')[0].includes(path),'Do not preload both orientations during service-worker installation');
}
assert(html.includes('<source media="(orientation: portrait)" srcset="'+portrait+'">'));
assert(html.includes('<img src="'+wide+'" alt=""'));
assert(!html.includes('sak-login-nature-staged-loading'));
assert(!/<link[^>]+rel="preload"[^>]+href="\/assets\/login-castle\/castle\.webp"/.test(html));
assert.equal((html.match(/class="sak-castle-effect sak-castle-/g)||[]).length,4);
for(const name of ['sakCastleTwinkle','sakCastleGlow','sakCastleFalls','sakCastleRipples'])assert(style.includes('@keyframes '+name));
assert(style.includes('object-fit:cover')&&style.includes('pointer-events:none'));
assert(style.includes('prefers-reduced-motion:reduce')&&style.includes('animation:none!important'));
assert(style.includes('animation-play-state:paused!important'));
const motionScript=script('sak-login-castle-motion');
assert(!/setInterval|setTimeout|requestAnimationFrame|new Image/.test(motionScript));
{
 let hidden=false,paused;const events={};
 const document={getElementById:()=>({classList:{toggle:(name,value)=>{assert.equal(name,'is-paused');paused=value}}}),get hidden(){return hidden},addEventListener:(event,fn)=>events[event]=fn};
 vm.runInNewContext(motionScript,{document});assert.equal(paused,false);
 hidden=true;events.visibilitychange();assert.equal(paused,true);
 hidden=false;events.visibilitychange();assert.equal(paused,false);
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
 let fetches=0,handler;const cached={id:'cached'},fresh={id:'fresh',ok:false};
 const cache={match:async()=>cached};const self={location:{origin:'https://sakaker.test'},addEventListener:(event,fn)=>{if(event==='fetch')handler=fn}};
 vm.runInNewContext(sw,{self,caches:{open:async()=>cache},fetch:async()=>{fetches++;return fresh},URL,Response,Request});
 async function request(path,destination){let result;handler({request:{url:'https://sakaker.test'+path,method:'GET',destination,mode:'cors',headers:new Headers()},respondWith:p=>result=p,waitUntil(){}});return result;}
 assert.equal(await request(wide,'image'),cached);assert.equal(fetches,0);
 assert.equal(await request('/assets/castle-index.js?v=20261217','script'),fresh);assert.equal(fetches,1);
}

// Exercise navigation, code freshness, offline fallback, and scoped cache cleanup.
{
 const listeners={},deleted=[],stored=[];let fetches=0,network='ok',claims=0;
 const cached=new Response('cached release'),fresh=()=>new Response('fresh release');
 const cache={match:async()=>cached,put:async(req,response)=>stored.push([req.url,await response.text()])};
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
 assert.equal(await (await request('/assets/main-dock-requested-icons.js','script')).text(),'fresh release');
 assert.equal(await (await request('/assets/live-media-refresh.css?v=1','style')).text(),'fresh release');
 network='private';const before=stored.length;
 assert.equal(await (await request('/','document','navigate')).text(),'private');
 assert.equal(stored.length,before);
 network='offline';assert.equal(await request('/','document','navigate'),cached);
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
assert(siteBackground.includes("document.body.appendChild(style)"));
assert(siteBackground.includes("قلعة%20زمردية%20تحت%20ضوء%20القمر.png"));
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
