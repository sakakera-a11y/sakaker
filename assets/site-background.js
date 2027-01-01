(()=>{'use strict';
const tv=document.documentElement.hasAttribute('data-sak-tv');
function channelActive(){
 const preview=document.getElementById('sakSiteVideoPreview');
 return tv&&(preview?.classList.contains('sak-tv-mini-active')||preview?.classList.contains('sak-tv-player-open'));
}
const POSTER='/assets/login-nature/emerald-gateway-wide-v1.webp';
const VIDEO='/Firefly%20.mp4?v=20261227-background-swap-v1';
const WEBM='/assets/login-castle/home-background-v1.webm';
const RETIRED=['sakakerMainVideoBackground','sakakerSiteBirdsVideo','sakSiteGeminiBackground'];
const VIDEO_ID='sakakerHomepageVideoBackground';
const STYLE_ID='sakSiteVideoBackgroundStyle';
let observerStarted=false;
const motion=window.matchMedia?.('(prefers-reduced-motion: reduce)')||{matches:false};
const connection=navigator.connection||navigator.mozConnection||navigator.webkitConnection;
function isLogin(){return document.body?.classList.contains('locked')||!!document.getElementById('loginOverlay')?.classList.contains('active');}
function removeOldMainVideos(root=document){
 RETIRED.forEach(id=>root.querySelectorAll?.('#'+id).forEach(video=>{
  try{video.pause();}catch(_){}
  video.querySelectorAll?.('source').forEach(source=>source.remove());
  video.removeAttribute?.('src');video.remove?.();
 }));
}
function installStyle(){
 if(document.getElementById(STYLE_ID))return;
 const style=document.createElement('style');style.id=STYLE_ID;
 style.textContent=`
 html{background:#02090b!important}
 html body:not(.locked){isolation:isolate;background-color:#02090b!important;background-image:url("${POSTER}")!important;background-position:center center!important;background-size:cover!important;background-repeat:no-repeat!important;background-attachment:fixed!important}
 html body:not(.locked) #${VIDEO_ID}{position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;height:100dvh!important;object-fit:cover!important;object-position:center center!important;z-index:0!important;display:block!important;opacity:0!important;visibility:hidden!important;pointer-events:none!important;background:#02090b!important;transition:opacity .45s ease!important}
 html body:not(.locked) #${VIDEO_ID}.sak-video-ready{opacity:1!important;visibility:visible!important}
 html body.locked #${VIDEO_ID}{display:none!important;visibility:hidden!important}
 @media(prefers-reduced-motion:reduce){html body:not(.locked) #${VIDEO_ID}{display:none!important}}
 `;
 document.head.appendChild(style);
}
function applyPoster(){
 if(tv||!document.body||isLogin())return;
 const body=document.body;
 body.style.setProperty('background-color','#02090b','important');
 body.style.setProperty('background-image',`url("${POSTER}")`,'important');
 body.style.setProperty('background-position','center center','important');
 body.style.setProperty('background-size','cover','important');
 body.style.setProperty('background-repeat','no-repeat','important');
 body.style.setProperty('background-attachment','fixed','important');
}
function connectionIsConstrained(){
 return !!(connection&&(connection.saveData||/^(slow-2g|2g)$/.test(connection.effectiveType||'')));
}
function active(){return !isLogin()&&!document.hidden&&!motion.matches&&!connectionIsConstrained()&&!channelActive();}
function scheduleVideoLoad(video){
 if(video.dataset.sakLoadScheduled==='1'||video.dataset.sakVideoLoaded==='1')return;
 if(!active())return;
 video.dataset.sakLoadScheduled='1';
 const load=()=>{
  video.dataset.sakLoadScheduled='0';
  if(!video.isConnected||!active())return;
  video.dataset.sakVideoLoaded='1';
  const formats=[[WEBM,'video/webm'],[VIDEO,'video/mp4']];
  if(tv)formats.reverse();
  for(const [src,type] of formats){
   const source=document.createElement('source');source.src=src;source.type=type;video.appendChild(source);
  }
  video.load();
  const result=video.play?.();
  if(result?.then)result.then(()=>{if(active())video.classList.add('sak-video-ready');}).catch(()=>{});
 };
 if('requestIdleCallback' in window)window.requestIdleCallback(load,{timeout:2500});
 else window.setTimeout(load,1200);
}
function ensureVideo(){
 if(!document.body||!active())return;
 let video=document.getElementById(VIDEO_ID);
 if(!video){
  video=document.createElement('video');
  video.id=VIDEO_ID;video.muted=true;video.defaultMuted=true;video.loop=true;video.autoplay=false;video.playsInline=true;
  video.setAttribute('muted','');video.setAttribute('loop','');video.setAttribute('playsinline','');
  video.preload='none';video.setAttribute('aria-hidden','true');video.tabIndex=-1;video.poster=POSTER;
  if(!tv)video.addEventListener('canplay',()=>{if(active())video.classList.add('sak-video-ready');});
  video.addEventListener('playing',()=>{if(active())video.classList.add('sak-video-ready');});
  video.addEventListener('error',()=>video.classList.remove('sak-video-ready'));
  document.body.prepend(video);
 }
 if(!tv&&video.readyState>=3)video.classList.add('sak-video-ready');
 if(video.dataset.sakVideoLoaded==='1'&&video.paused&&!document.hidden){
  const result=video.play?.();
  if(result?.catch)result.catch(()=>{});
 }
 scheduleVideoLoad(video);
}
function sync(){
 if(!document.body)return;
 if(!isLogin())applyPoster();
 if(!active()){
  const v=document.getElementById(VIDEO_ID);
  if(v){
   v.pause();v.classList.remove('sak-video-ready');
   // Release the TV decoder before starting the login video or a channel.
   if(tv&&v.dataset.sakVideoLoaded==='1'){
    v.dataset.sakVideoLoaded='0';
    v.querySelectorAll('source').forEach(source=>source.remove());v.load();
   }
  }
  return;
 }
 ensureVideo();
}
function install(){
 if(!document.body)return;
 installStyle();removeOldMainVideos();sync();
 if(!observerStarted){
  observerStarted=true;
  if(tv){
   const preview=document.getElementById('sakSiteVideoPreview');
   if(preview)new MutationObserver(sync).observe(preview,{attributes:true,attributeFilter:['class']});
   const retry=()=>{if(document.getElementById(VIDEO_ID)?.paused&&active())ensureVideo();};
   document.addEventListener('keydown',retry,true);
   document.addEventListener('click',retry,true);
  }
  if(!tv)new MutationObserver(records=>{
   for(const record of records)for(const node of record.addedNodes){
    if(node.nodeType!==1)continue;
    if(RETIRED.includes(node.id)){try{node.pause?.();}catch(_){}node.querySelectorAll?.('source').forEach(source=>source.remove());node.removeAttribute?.('src');node.remove?.();}
    else if(RETIRED.some(id=>node.querySelector?.('#'+id)))removeOldMainVideos(node);
   }
  }).observe(document.documentElement,{childList:true,subtree:true});
  new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class']});
  new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
 }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
window.addEventListener('pageshow',install);
document.addEventListener('visibilitychange',sync);
if(motion.addEventListener)motion.addEventListener('change',sync);else motion.addListener?.(sync);
connection?.addEventListener?.('change',sync);
})();