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
  #sakakerVisitorCounter{
    visibility:hidden!important;opacity:0!important;pointer-events:none!important;
  }
  #${LAUNCHER_ID}{
    position:fixed!important;inset:auto!important;
    width:82px!important;height:58px!important;min-width:82px!important;min-height:58px!important;
    max-width:82px!important;max-height:58px!important;margin:0!important;padding:0!important;
    display:grid!important;place-items:center!important;
    visibility:hidden!important;opacity:1!important;pointer-events:none!important;
    border:0!important;border-radius:0!important;background:transparent!important;
    background-image:none!important;box-shadow:none!important;backdrop-filter:none!important;
    overflow:visible!important;z-index:2147483005!important;cursor:pointer!important;
    touch-action:manipulation!important;box-sizing:border-box!important;
  }
  #${LAUNCHER_ID} span{position:relative!important;z-index:2!important;display:block!important;width:52px!important;color:#fff8d5!important;font:900 10px/1.5 Tahoma,Arial,sans-serif!important;text-align:center!important;text-shadow:0 1px 3px #00352f,0 0 6px #f6b83f!important;pointer-events:none!important}
  /* نقل إطار النجمة الملون إلى أيقونة سكاكر بزنس نفسها */
  #${LAUNCHER_ID}::before{
    content:""!important;position:absolute!important;left:2px!important;top:-10px!important;
    width:78px!important;height:78px!important;z-index:0!important;pointer-events:none!important;
    clip-path:polygon(50% 0%,61.5% 35.2%,98% 35.2%,68.2% 56.8%,79.4% 91%,50% 70%,20.6% 91%,31.8% 56.8%,2% 35.2%,38.5% 35.2%)!important;
    background:conic-gradient(from 0deg,#fff4a8,#f6b83f,#fff8d8,#25e6bd,#fff4a8,#f6b83f)!important;
    opacity:.82!important;filter:drop-shadow(0 0 5px #fff) drop-shadow(0 0 12px #ffd76a)!important;
    animation:sakBusinessStarTurn 7s linear infinite!important;
  }
  #${LAUNCHER_ID}::after{
    content:""!important;position:absolute!important;left:-1px!important;top:-13px!important;
    width:84px!important;height:84px!important;z-index:0!important;pointer-events:none!important;
    clip-path:polygon(50% 0%,61.5% 35.2%,98% 35.2%,68.2% 56.8%,79.4% 91%,50% 70%,20.6% 91%,31.8% 56.8%,2% 35.2%,38.5% 35.2%)!important;
    background:transparent!important;filter:drop-shadow(0 0 5px #fff) drop-shadow(0 0 10px #25e6bd)!important;
    opacity:.72!important;
  }
  @keyframes sakBusinessStarTurn{to{filter:hue-rotate(360deg) drop-shadow(0 0 5px #fff) drop-shadow(0 0 12px #ffd76a)}}
  #${LAUNCHER_ID}::after{
    content:'abwalqmrzmrd'!important;position:absolute!important;left:50%!important;bottom:-9px!important;
    transform:translateX(-50%)!important;color:#ffe56b!important;-webkit-text-fill-color:#ffe56b!important;
    font:700 7px/1 Tajawal,Arial,sans-serif!important;white-space:nowrap!important;
    text-shadow:0 1px 2px #000,0 0 5px #000!important;pointer-events:none!important;
  }
  @media(max-width:600px){
    #${LAUNCHER_ID}{width:76px!important;height:52px!important;min-width:76px!important;min-height:52px!important;max-width:76px!important;max-height:52px!important}
    #${LAUNCHER_ID}::before{width:72px!important;height:72px!important;left:2px!important;top:-10px!important}
    #${LAUNCHER_ID}::after{width:78px!important;height:78px!important;left:-1px!important;top:-13px!important;bottom:auto!important}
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
  // Remove the ship artwork entirely; keep the glowing star frame and business label.
  btn.querySelectorAll('img,svg').forEach(node=>node.remove());
  btn.innerHTML='<span>سكاكر بزنس</span>';
  const en=(document.documentElement.lang||'').toLowerCase().startsWith('en');
  btn.setAttribute('aria-label',en?'Open Sakaker Business':'فتح موقع Sakaker Business');
  btn.title=en?'Open Sakaker Business':'فتح موقع Sakaker Business';
  return btn;
}
function placeAbovePayment(){
  const btn=document.getElementById(LAUNCHER_ID);
  const counter=document.getElementById('sakakerVisitorCounter');
  if(!btn||!counter) return;
  const cr=counter.getBoundingClientRect();
  if(!cr.width||!cr.height) return;
  const w=btn.offsetWidth||82, h=btn.offsetHeight||58;
  let left=cr.left+(cr.width-w)/2;
  let top=cr.top+(cr.height-h)/2;
  left=Math.max(8,Math.min(innerWidth-w-8,left));
  top=Math.max(8,Math.min(innerHeight-h-8,top));
  btn.style.setProperty('left',Math.round(left)+'px','important');
  btn.style.setProperty('top',Math.round(top)+'px','important');
  btn.style.setProperty('visibility','visible','important');
  btn.style.setProperty('pointer-events','auto','important');
}

function run(){
  installStyle();
  removeDuplicateBusinessStar();
  hideReturnedLegacyShip();
  ensureLauncher();
  placeAbovePayment();
}

if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',run,{once:true}); else run();
window.addEventListener('resize',placeAbovePayment,{passive:true});
window.addEventListener('orientationchange',()=>setTimeout(placeAbovePayment,180),{passive:true});
[250,700,1500,3000].forEach(ms=>setTimeout(run,ms));
new MutationObserver(()=>{hideReturnedLegacyShip();removeDuplicateBusinessStar();placeAbovePayment();}).observe(document.documentElement,{childList:true,subtree:true});
})();
