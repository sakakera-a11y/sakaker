import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const html=fs.readFileSync(process.argv[2]||'index.html','utf8');
const sw=fs.readFileSync(process.argv[3]||'sw.js','utf8');
const script=id=>{const match=html.match(new RegExp('<script id="'+id+'">([\\s\\S]*?)<\\/script>'));assert(match,id);return match[1]};
const ids=['sak-login-nature-staged-loading','sakaker-watermark-clock-js','sak-celestial-countdown-js','sakCastleMediaColorTimer'];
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
const style=html.match(/<style id="sak-login-nature-rotation-20261216">([\s\S]*?)<\/style>/)[1];
assert.equal((style.match(/url\("\/assets\/login-nature\/anime-mountain-lake\.webp"\)/g)||[]).length,1);
const naturePreload='href="/assets/login-nature/anime-mountain-lake.webp" fetchpriority="high"';
assert(html.includes(naturePreload) && html.indexOf(naturePreload)<html.indexOf('</head>'));
assert(!/<link[^>]+rel="preload"[^>]+href="\/assets\/login-castle\/castle\.webp"/.test(html));
assert(script('sak-login-nature-staged-loading').includes("image.fetchPriority='low'"));
assert.equal((html.match(/data-sak-facebook-src="https:\/\/www\.facebook\.com\/plugins\//g)||[]).length,3);
assert(!/<iframe[^>]+\ssrc="https:\/\/www\.facebook\.com\/plugins\//.test(html));
assert(html.includes('frame.src=frame.dataset.sakFacebookSrc'));
const headers=fs.readFileSync('_headers','utf8');
for(const ext of ['js','css','mjs','json'])assert(headers.includes('/*.'+ext+'\n  ! Cache-Control\n  Cache-Control: public, max-age=0, must-revalidate'));
assert(headers.includes('/sw.js\n  ! Cache-Control\n  Cache-Control: no-cache, must-revalidate'));
assert.equal((html.match(/<div class="sak-nature-scene sak-nature-/g)||[]).length,12);
assert(style.includes('transition:opacity 1.2s'));
assert(style.includes('prefers-reduced-motion'));
assert(style.includes('sakCharacterFrames 2.2s steps(1,end)'));
assert(style.includes('background-size:200% 200%'));
assert(style.includes('.sak-nature-scene::after{animation:none!important'));
assert(script('sak-login-nature-staged-loading').includes('STEP=10000'));
const characterNames=Array.from(script('sak-login-nature-staged-loading').match(/const characters=\[([^\]]+)\]/)[1].matchAll(/'([^']+)'/g),m=>m[1]);
assert.equal(characterNames.length,12);
assert.equal(new Set(characterNames).size,6);
for(const name of new Set(characterNames)){
 const image=fs.readFileSync('assets/login-nature/character-'+name+'.webp');
 assert.equal(image.subarray(0,4).toString(),'RIFF');
 assert.equal(image.subarray(8,12).toString(),'WEBP');
 assert(image.byteLength<400000,name);
}

function harness({locked=true,reduced=false,slow=false}={}){
 let time=0,hidden=false,serial=0;const timers=new Map(),listeners={},observers=[],loaded=[],characters=[],pending=[];
 const classes=()=>{const values=new Set();return{contains:name=>values.has(name),toggle(name,value){if(value)values.add(name);else values.delete(name)}}};
 const scenes=Array.from({length:12},(_,i)=>({classList:classes(),style:{setProperty(key,value){if(key==='--sak-character-image'){characters.push(i);assert(value.includes('character-')&&value.includes('.webp'));return;}assert.equal(key,'--sak-scene-image');loaded.push(i);assert(value.includes('anime-')&&value.includes('.webp'));}}}));
 const body={classList:{contains:()=>locked}},host={classList:classes(),querySelectorAll:()=>scenes};
 const motion={matches:reduced,addEventListener:(name,fn)=>listeners.motion=fn};
 const document={body,get hidden(){return hidden},getElementById:()=>host,addEventListener:(name,fn)=>listeners[name]=fn};
 class Image{set src(url){assert(url.endsWith('.webp'));if(slow)pending.push(this);else this.onload()}}
 vm.runInNewContext(script('sak-login-nature-staged-loading'),{document,Image,matchMedia:()=>motion,MutationObserver:class{constructor(fn){observers.push(fn)}observe(){}},setTimeout:(fn,ms)=>{const id=++serial;timers.set(id,{fn,due:time+ms});return id},clearTimeout:id=>timers.delete(id)});
 function advance(target){while(true){const due=[...timers].sort((a,b)=>a[1].due-b[1].due)[0];if(!due||due[1].due>target)break;time=due[1].due;timers.delete(due[0]);due[1].fn()}time=target}
 return {loaded,characters,timers,advance,current:()=>scenes.findIndex(s=>s.classList.contains('is-current')),previous:()=>scenes.findIndex(s=>s.classList.contains('is-previous')),finish:()=>pending.shift()?.onload(),fail:()=>pending.shift()?.onerror(),lock:value=>{locked=value;observers.forEach(fn=>fn())},hide:value=>{hidden=value;listeners.visibilitychange()},motion:value=>{motion.matches=value;listeners.motion()}};
}
{
 const h=harness();assert.equal(h.current(),0);assert.deepEqual(h.loaded,[1]);assert.deepEqual(h.characters,[0,1]);h.advance(9999);assert.equal(h.current(),0);
 for(let i=1;i<=12;i++){h.advance(i*10000);assert.equal(h.current(),i%12);assert.equal(h.previous(),(i-1)%12);}
 assert.deepEqual(h.loaded,[1,2,3,4,5,6,7,8,9,10,11]);
 assert.deepEqual(h.characters,[0,1,2,3,4,5,6,7,8,9,10,11]);
}
{
 const h=harness({locked:false});h.advance(90000);assert.deepEqual(h.loaded,[]);assert.deepEqual(h.characters,[]);assert.equal(h.timers.size,0);
 h.lock(true);assert.deepEqual(h.loaded,[1]);h.advance(100000);assert.equal(h.current(),1);
 h.hide(true);h.advance(160000);assert.equal(h.current(),1);assert.equal(h.timers.size,0);
 h.hide(false);h.advance(170000);assert.equal(h.current(),2);
 h.lock(false);assert.equal(h.timers.size,0);
}
{
 const h=harness({reduced:true});h.advance(90000);assert.deepEqual(h.loaded,[]);assert.deepEqual(h.characters,[0]);assert.equal(h.current(),0);assert.equal(h.timers.size,0);
 h.motion(false);h.advance(100000);assert.equal(h.current(),1);
 h.motion(true);assert.equal(h.current(),0);assert.equal(h.previous(),-1);assert.equal(h.timers.size,0);
}
{
 const h=harness({slow:true});h.advance(10000);assert.equal(h.current(),0);h.finish();h.advance(20000);assert.equal(h.current(),1);
 h.fail();h.advance(30000);assert.equal(h.current(),1);h.finish();h.advance(40000);assert.equal(h.current(),3);
}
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
 assert.equal(await request('/assets/login-nature/anime-mountain-lake.webp','image'),cached);assert.equal(fetches,0);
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
 assert.equal(await request('/assets/login-nature/anime-mountain-lake.webp','image'),cached);
 assert.equal(await request('/api/profile',''),undefined);
 assert.equal(await request('/','document','navigate',new Headers({Authorization:'test'})),undefined);
 assert.equal(await request('/assets/song.mp3','audio','cors',new Headers({Range:'bytes=0-99'})),undefined);
 assert.equal(fetches,count);
}
console.log('PASS: staged nature images, animated characters, reduced motion, login/visibility, efficient clock/countdowns, and repeat-visit cache');
