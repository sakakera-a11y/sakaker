import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const html=fs.readFileSync(process.argv[2]||'index.html','utf8');
const sw=fs.readFileSync(process.argv[3]||'sw.js','utf8');
const script=id=>{const match=html.match(new RegExp('<script id="'+id+'">([\\s\\S]*?)<\\/script>'));assert(match,id);return match[1]};
const ids=['sak-login-nature-staged-loading','sakaker-watermark-clock-js','sak-celestial-countdown-js','sakCastleMediaColorTimer'];
for(const id of ids)new vm.Script(script(id));
new vm.Script(sw);
const style=html.match(/<style id="sak-login-nature-rotation-20261216">([\s\S]*?)<\/style>/)[1];
assert.equal((style.match(/background-image:url\(/g)||[]).length,1);
assert.equal((style.match(/background-image:var\(--sak-scene-image,none\)/g)||[]).length,8);
assert(html.includes('href="/assets/login-nature/mountain-lake.webp" fetchpriority="high"'));

function harness({locked=true,reduced=false}={}){
 let time=0,hidden=false,serial=0;const timers=new Map(),listeners={},observers=[],loaded=[];
 const scenes=Array.from({length:9},(_,i)=>({style:{setProperty(key,value){assert.equal(key,'--sak-scene-image');loaded.push(i);assert(value.includes('.webp'));}}}));
 const body={classList:{contains:()=>locked}};
 const motion={matches:reduced,addEventListener:(name,fn)=>listeners.motion=fn};
 const document={body,get hidden(){return hidden},getElementById:()=>({querySelectorAll:()=>scenes}),addEventListener:(name,fn)=>listeners[name]=fn};
 vm.runInNewContext(script('sak-login-nature-staged-loading'),{document,performance:{now:()=>time},matchMedia:()=>motion,MutationObserver:class{constructor(fn){observers.push(fn)}observe(){}},setTimeout:(fn,ms)=>{const id=++serial;timers.set(id,{fn,due:time+ms});return id},clearTimeout:id=>timers.delete(id)});
 function advance(target){while(true){const due=[...timers].sort((a,b)=>a[1].due-b[1].due)[0];if(!due||due[1].due>target)break;time=due[1].due;timers.delete(due[0]);due[1].fn()}time=target}
 return {loaded,timers,advance,lock:value=>{locked=value;observers.forEach(fn=>fn())},hide:value=>{hidden=value;listeners.visibilitychange()},motion:value=>{motion.matches=value;listeners.motion()}};
}
{
 const h=harness();assert.deepEqual(h.loaded,[]);h.advance(17999);assert.deepEqual(h.loaded,[]);
 h.advance(18000);assert.deepEqual(h.loaded,[1]);h.advance(48000);assert.deepEqual(h.loaded,[1,2]);
 h.advance(258000);assert.deepEqual(h.loaded,[1,2,3,4,5,6,7,8]);assert.equal(h.timers.size,0);
}
{
 const h=harness();h.lock(false);h.advance(90000);assert.deepEqual(h.loaded,[]);assert.equal(h.timers.size,0);
 h.lock(true);h.advance(108000);assert.deepEqual(h.loaded,[1]);h.hide(true);h.advance(159000);assert.deepEqual(h.loaded,[1]);h.hide(false);assert(h.loaded.includes(2));assert(h.loaded.includes(1));
}
{
 const h=harness({reduced:true});h.advance(90000);assert.deepEqual(h.loaded,[]);h.motion(false);h.advance(108000);assert.deepEqual(h.loaded,[1]);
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
 assert.equal(await request('/assets/login-nature/mountain-lake.webp','image'),cached);assert.equal(fetches,0);
 assert.equal(await request('/assets/castle-index.js?v=20261217','script'),fresh);assert.equal(fetches,1);
}
console.log('PASS: staged nature images, reduced motion, login/visibility, efficient clock/countdowns, and repeat-visit cache');
