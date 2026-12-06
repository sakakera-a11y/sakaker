(()=>{'use strict';
if(window.__sakCastleManuscriptsInstalled)return;window.__sakCastleManuscriptsInstalled=true;
const BASE='/assets/castle-manuscripts/';
const ICON='/assets/castle-manuscripts-download-icon.jpg';
const FILES=[['castle-manuscripts-icon.jpg','مخطوطات القلعة','Castle Manuscripts'],['castle-manuscript-chinese.jpg','المخطوط الصيني','Chinese Manuscript'],['castle-manuscript-greek.jpg','المخطوط الإغريقي','Greek Manuscript']];
const $=(s,r=document)=>r.querySelector(s),lang=()=>document.documentElement.lang==='en';
function makeLauncher(){
 const dock=$('#sakakerAllIconsDock');
 if(!dock)return false;
 const anchor=$('#visitorPostsSection');
 if(anchor){anchor.style.setProperty('visibility','hidden','important');anchor.style.setProperty('pointer-events','none','important');}
 const slot=$('#sakCastleManuscriptsSlot');
 let b=$('#sakCastleManuscriptsLauncher');
 if(!b){
  b=document.createElement('button');b.type='button';b.id='sakCastleManuscriptsLauncher';
  b.className='sak-ostrich-icon sakaker-dock-entry';b.dataset.sakakerDockKey='castleManuscripts';
  b.setAttribute('aria-label','مخطوطات القلعة');b.title='مخطوطات القلعة | Castle Manuscripts';
  b.innerHTML='<span class="sak-ostrich-art"><img src="'+ICON+'" alt="" loading="eager" decoding="async"></span><span class="sak-ostrich-name">مخطوطات القلعة</span>';
  b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();window.location.assign('/download-app.html');});
 }
 if(b.parentElement!==dock)dock.appendChild(b);
 if(slot)slot.remove();
 const tour=$('#sakCastleTourBtn');
 if(tour&&tour.parentElement===dock&&tour.nextElementSibling!==b)tour.insertAdjacentElement('afterend',b);
 return true;
}
function shell(){const m=document.createElement('div');m.id='sakCastleManuscriptsModal';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.style.cssText='position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(5,9,12,.9);backdrop-filter:blur(10px)';
 const p=document.createElement('section');p.style.cssText='position:relative;width:min(980px,96vw);max-height:92dvh;overflow:auto;border:1px solid #d9b45d;border-radius:18px;background:linear-gradient(145deg,#17130c,#292015);box-shadow:0 0 32px #c99c3c55;padding:18px;color:#fff4d5;direction:rtl;font-family:Tajawal,Tahoma,Arial,sans-serif';
 const h=document.createElement('header');h.textContent=lang()?'Castle Manuscripts':'مخطوطات القلعة';h.style.cssText='text-align:center;margin:0 45px 14px;font-size:clamp(19px,4vw,27px);font-weight:900;color:#f5d98b';
 const x=document.createElement('button');x.type='button';x.textContent='×';x.setAttribute('aria-label',lang()?'Close':'إغلاق');x.style.cssText='position:absolute;top:10px;inset-inline-end:10px;width:40px;height:40px;border:1px solid #e4c477;border-radius:50%;background:#5a421b;color:white;font-size:27px;cursor:pointer';x.onclick=()=>m.remove();
 const st=document.createElement('p');st.id='sakCastleManuscriptsStatus';st.style.cssText='text-align:center;color:#ead9b1;margin:6px 0 14px';st.textContent=lang()?'Loading manuscripts…':'جارٍ تحميل المخطوطات…';
 const g=document.createElement('div');g.id='sakCastleManuscriptsGrid';g.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:14px';p.append(x,h,st,g);m.appendChild(p);m.addEventListener('click',e=>{if(e.target===m)m.remove()});document.body.appendChild(m);return {m,st,g}}
async function unzip(){const r=await fetch(BASE+'castle-manuscripts-images.zip');if(!r.ok)throw Error('ZIP unavailable');const a=await r.arrayBuffer(),v=new DataView(a),u=new Uint8Array(a);let e=-1;for(let i=u.length-22;i>=Math.max(0,u.length-65558);i--)if(v.getUint32(i,true)===0x06054b50){e=i;break}if(e<0)throw Error('Invalid ZIP');const n=v.getUint16(e+10,true);let q=v.getUint32(e+16,true),out={};for(let k=0;k<n;k++){if(v.getUint32(q,true)!==0x02014b50)break;const method=v.getUint16(q+10,true),size=v.getUint32(q+20,true),nl=v.getUint16(q+28,true),el=v.getUint16(q+30,true),cl=v.getUint16(q+32,true),off=v.getUint32(q+42,true),name=new TextDecoder().decode(u.slice(q+46,q+46+nl));q+=46+nl+el+cl;const f=FILES.find(x=>name.endsWith(x[0]));if(!f)continue;const ln=v.getUint16(off+26,true),le=v.getUint16(off+28,true),bytes=u.slice(off+30+ln+le,off+30+ln+le+size);let data=bytes;if(method===8){if(!window.DecompressionStream)throw Error('Decompression unsupported');data=new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer())}else if(method!==0)continue;out[f[0]]=URL.createObjectURL(new Blob([data],{type:'image/jpeg'}))}return out}
async function openGallery(){const {m,st,g}=shell();try{const images=await unzip();for(const f of FILES){if(!images[f[0]])continue;const card=document.createElement('article');card.style.cssText='min-width:0;padding:10px;border:1px solid #9d7938;border-radius:13px;background:#0e0d0a';const im=document.createElement('img');im.src=images[f[0]];im.alt=lang()?f[2]:f[1];im.style.cssText='display:block;width:100%;height:auto;max-height:65dvh;object-fit:contain;border-radius:8px;background:#080808';const cap=document.createElement('div');cap.textContent=lang()?f[2]:f[1];cap.style.cssText='padding:9px 3px 2px;text-align:center;font-weight:800;color:#f5d98b';card.append(im,cap);g.appendChild(card)}st.textContent=g.children.length?(lang()?'Manuscripts collection':'مجموعة المخطوطات'):(lang()?'No images found in archive.':'لم يتم العثور على صور في الأرشيف.')}catch(err){st.textContent=lang()?'Could not load archive.':'تعذر تحميل الأرشيف.';const a=document.createElement('a');a.href=BASE+'castle-manuscripts-images.zip';a.download='castle-manuscripts-images.zip';a.textContent=lang()?'Download image archive':'تحميل أرشيف الصور';a.style.cssText='display:block;text-align:center;color:#ffe29a;padding:12px';g.appendChild(a)}}
const css=document.createElement('style');css.textContent='#sakCastleManuscriptsLauncher{position:relative!important;inset:auto!important;display:flex!important;flex:0 0 58px!important;align-items:center!important;justify-content:center!important;width:58px!important;min-width:58px!important;height:58px!important;min-height:58px!important;margin:0!important;padding:0!important;pointer-events:auto!important;touch-action:manipulation!important;background:transparent!important;border:0!important;box-shadow:none!important;cursor:pointer;touch-action:manipulation}#sakCastleManuscriptsLauncher .sak-ostrich-art{display:grid;place-items:center;width:54px;height:54px;filter:drop-shadow(0 0 6px #e9c56b)}#sakCastleManuscriptsLauncher .sak-ostrich-name{display:none!important}#sakCastleManuscriptsLauncher img{display:block;width:100%;height:100%;object-fit:contain;border-radius:8px}';document.head.appendChild(css);
let n=0;const timer=setInterval(()=>{n++;if(makeLauncher()||n>80)clearInterval(timer)},250);new MutationObserver(makeLauncher).observe(document.documentElement,{childList:true,subtree:true});
})();