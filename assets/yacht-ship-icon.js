(()=>{
'use strict';
const BUSINESS_URL='https://business.sakaker.co/';
const LAUNCHER_ID='sakYachtPaymentLauncher';
const IMAGE_ID='sakYachtPaymentImage';

function installStyle(){
  if(document.getElementById('sakYachtPaymentStyle')) return;
  const st=document.createElement('style');
  st.id='sakYachtPaymentStyle';
  st.textContent=`
  #shipIcon_new,#sakakerBusinessAd,#sakakerBusinessIcon,
  .sakaker-utility-slot[data-sakaker-util="ship"],
  .sakaker-utility-slot[data-sakaker-util="business"],
  #sakakerAllIconsDock .sak-hide-legacy-ship{
    display:none!important;visibility:hidden!important;opacity:0!important;pointer-events:none!important;
  }
  #${LAUNCHER_ID}{
    position:relative!important;inset:auto!important;left:auto!important;top:auto!important;
    flex:0 0 78px!important;width:78px!important;min-width:78px!important;max-width:88px!important;
    height:72px!important;min-height:72px!important;max-height:72px!important;margin:0!important;padding:6px 4px!important;
    display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:0!important;
    visibility:visible!important;opacity:1!important;pointer-events:auto!important;
    border:1px solid rgba(0,255,204,.55)!important;border-radius:14px!important;
    background:linear-gradient(145deg,rgba(0,55,51,.96),rgba(5,24,38,.96))!important;
    box-shadow:0 0 12px rgba(0,255,204,.16)!important;backdrop-filter:none!important;
    overflow:visible!important;z-index:auto!important;cursor:pointer!important;
    touch-action:manipulation!important;box-sizing:border-box!important;
  }
  #${LAUNCHER_ID} svg{display:block!important;width:62px!important;height:42px!important;overflow:visible!important;background:transparent!important;filter:drop-shadow(0 1px 2px rgba(0,0,0,.75)) drop-shadow(0 0 4px rgba(255,213,105,.45))!important;pointer-events:none!important}
  #${LAUNCHER_ID}::after{
    content:attr(data-label)!important;position:static!important;transform:none!important;color:#ffe58a!important;-webkit-text-fill-color:#ffe58a!important;
    font:800 9px/1.2 Tajawal,Tahoma,Arial,sans-serif!important;white-space:nowrap!important;
    text-shadow:0 1px 2px #000!important;pointer-events:none!important;
  }
  @media(max-width:600px){
    #${LAUNCHER_ID}{flex-basis:74px!important;width:74px!important;min-width:74px!important;max-width:82px!important;height:72px!important;min-height:72px!important;max-height:72px!important}
    #${LAUNCHER_ID} svg{width:58px!important;height:40px!important}
    #${LAUNCHER_ID}::after{font-size:8px!important}
  }`;
  document.head.appendChild(st);
}
function visibleRect(el){
  if(!el) return null;
  const cs=getComputedStyle(el);
  if(cs.display==='none'||cs.visibility==='hidden'||Number(cs.opacity)===0) return null;
  const r=el.getBoundingClientRect();
  return r.width>0&&r.height>0?r:null;
}

function meta(el){
  return [el.id,el.className,el.getAttribute('aria-label'),el.title,el.textContent].filter(Boolean).join(' ');
}

function removeDuplicateBusinessStar(){
  document.querySelectorAll('#sakakerBusinessAd,#sakakerBusinessIcon,.sakaker-utility-slot[data-sakaker-util="business"]').forEach(el=>{
    if(el && el.id!==LAUNCHER_ID) el.remove();
  });
}

function hideReturnedLegacyShip(){
  const dock=document.getElementById('sakakerAllIconsDock');
  if(!dock) return;
  dock.querySelectorAll('button,a,[role="button"],.icon-card,.launcher,.sakaker-utility-slot').forEach(el=>{
    if(el.id===LAUNCHER_ID) return;
    if(/(^|\s)(السفينة|سفينة|ship)(\s|$)/i.test(meta(el))) el.classList.add('sak-hide-legacy-ship');
  });
  dock.querySelector('.sakaker-utility-slot[data-sakaker-util="ship"]')?.classList.add('sak-hide-legacy-ship');
}

function ensureLauncher(){
  let btn=document.getElementById(LAUNCHER_ID);
  if(!btn){
    btn=document.createElement('button');
    btn.id=LAUNCHER_ID;btn.type='button';
    btn.addEventListener('click',()=>{window.location.href=BUSINESS_URL;});
    document.body.appendChild(btn);
  }
  // Remove the old Facebook-blue circular PNG and use a clean, transparent ocean-liner emblem.
  btn.querySelectorAll('img').forEach(img=>img.remove());
  if(!btn.querySelector('svg.sak-titanic-liner')){
    btn.innerHTML='<svg class="sak-titanic-liner" viewBox="0 0 180 110" role="img" aria-label="Luxury ocean liner"><defs><linearGradient id="sakYachtHull" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#31495d"/><stop offset=".6" stop-color="#0b1b2a"/><stop offset="1" stop-color="#02080e"/></linearGradient><linearGradient id="sakYachtDeck" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffdf0"/><stop offset="1" stop-color="#c5b58f"/></linearGradient></defs><g stroke-linejoin="round"><path d="M8 65H171L153 88Q145 96 123 97H48Q22 93 8 65Z" fill="url(#sakYachtHull)" stroke="#e7c36f" stroke-width="2.5"/><path d="M15 67Q88 74 165 67" fill="none" stroke="#fff0b3" stroke-width="1.5"/><path d="M24 61L37 43H140L158 64Z" fill="url(#sakYachtDeck)" stroke="#d6b15e" stroke-width="1.6"/><path d="M39 43L49 33H132L142 43Z" fill="#fff8e8" stroke="#c49a4d"/><path d="M53 33L61 25H119L130 33Z" fill="#fff9e9" stroke="#c49a4d"/><path d="M42 41V28M137 42V29" stroke="#b28d4e" stroke-width="1.3"/><g fill="#bd7e39" stroke="#f5d98f" stroke-width="1.3"><path d="M53 27V12H65V27Z"/><path d="M76 25V9H88V25Z"/><path d="M99 25V9H111V25Z"/><path d="M122 27V12H134V27Z"/></g><g fill="#172638"><path d="M51 11H67V15H51Z"/><path d="M74 8H90V12H74Z"/><path d="M97 8H113V12H97Z"/><path d="M120 11H136V15H120Z"/></g><path d="M19 61H151M32 43H145" stroke="#927545" stroke-width="1"/><g fill="#f4dc9d" stroke="#9d783b" stroke-width=".5">'+Array.from({length:15},(_,i)=>'<circle cx="'+(31+i*8)+'" cy="81" r="1.8"/>').join('')+'</g><path d="M11 100Q42 94 73 100T135 100T171 100" fill="none" stroke="#e5c16b" stroke-width="2" stroke-linecap="round"/><path d="M30 106Q61 101 91 106T151 106" fill="none" stroke="#8ed8d2" stroke-width="1.4" stroke-linecap="round"/></g></svg>';
  }
  const en=(document.documentElement.lang||'').toLowerCase().startsWith('en');
  btn.setAttribute('aria-label',en?'Open Sakaker Business':'فتح سكاكر بزنس');
  btn.title=en?'Sakaker Business':'سكاكر بزنس';
  btn.setAttribute('data-label',en?'Sakaker Business':'سكاكر بزنس');
  return btn;
}
function placeBesideAI(){
  const btn=document.getElementById(LAUNCHER_ID);
  const topActions=document.getElementById('sakakerTopCenterActions');
  const ai=topActions&&topActions.querySelector('#sakakerAIToolsLauncher');
  const download=topActions&&topActions.querySelector('.sakaker-top-download');
  if(!btn||!topActions) return;
  // Keep Business immediately beside AI World, with both ahead of Download.
  const anchor=ai?ai.nextSibling:download;
  if(btn.parentElement!==topActions||btn!==anchor) topActions.insertBefore(btn,anchor||null);
  btn.style.removeProperty('left');
  btn.style.removeProperty('top');
  btn.style.setProperty('visibility','visible','important');
  btn.style.setProperty('pointer-events','auto','important');
}

function run(){
  installStyle();
  removeDuplicateBusinessStar();
  hideReturnedLegacyShip();
  ensureLauncher();
  placeBesideAI();
}

if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',run,{once:true}); else run();
window.addEventListener('resize',placeBesideAI,{passive:true});
window.addEventListener('orientationchange',()=>setTimeout(placeBesideAI,180),{passive:true});
[250,700,1500,3000].forEach(ms=>setTimeout(run,ms));
new MutationObserver(()=>{hideReturnedLegacyShip();removeDuplicateBusinessStar();placeBesideAI();}).observe(document.documentElement,{childList:true,subtree:true});
})();
