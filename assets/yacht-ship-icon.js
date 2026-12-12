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
  }function placeBesideAI(){
  const btn=document.getElementById(LAUNCHER_ID);
  const topActions=document.getElementById('sakakerTopCenterActions');
  const ai=topActions&&topActions.querySelector('#sakakerAIToolsLauncher');
  const download=topActions&&topActions.querySelector('.sakaker-top-download');
  if(!btn||!topActions) return;
  const anchor=ai?ai.nextSibling:download;
  if(btn.parentElement!==topActions||btn!==anchor) topActions.insertBefore(btn,anchor||null);
  btn.style.removeProperty('left');
  btn.style.removeProperty('top');
  btn.style.setProperty('visibility','visible','important');
  btn.style.setProperty('pointer-events','auto','important');
}
