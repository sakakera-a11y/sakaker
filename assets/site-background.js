(()=>{'use strict';
const VIDEO='/gemini_generated_video_5b142333.mp4';
const FALLBACK='/قلعة%20زمردية%20تحت%20ضوء%20القمر.png';
const STYLE='sakSiteBackgroundOnlyStyle';
const ID='sakSiteBackgroundVideo';
let video=null;
function locked(){return document.body?.classList.contains('locked')||!!document.getElementById('loginOverlay')?.offsetParent;}
function installStyle(){
 if(document.getElementById(STYLE))return;
 const style=document.createElement('style');style.id=STYLE;
 style.textContent=`html{background:#02090b!important}
 html body:not(.locked){background-color:#02090b!important;background-image:url("${FALLBACK}")!important;background-position:center center!important;background-size:cover!important;background-repeat:no-repeat!important;background-attachment:fixed!important;isolation:isolate!important}
 #${ID}{position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;height:100dvh!important;max-width:none!important;max-height:none!important;object-fit:cover!important;object-position:center center!important;z-index:-1!important;pointer-events:none!important;background:#02090b url("${FALLBACK}") center/cover no-repeat!important}
 html body.locked #${ID}{display:none!important}
 @media(prefers-reduced-motion:reduce){html body:not(.locked){background-image:url("${FALLBACK}")!important}#${ID}{display:none!important}}`;
 document.body.appendChild(style);
}
function install(){
 if(!document.body)return;
 installStyle();
 if(locked()||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
 video=document.getElementById(ID);
 if(!video){
  video=document.createElement('video');video.id=ID;video.setAttribute('aria-hidden','true');
  video.autoplay=true;video.loop=true;video.muted=true;video.defaultMuted=true;video.playsInline=true;
  video.setAttribute('playsinline','');video.setAttribute('webkit-playsinline','');
  video.preload='metadata';video.poster=FALLBACK;video.src=VIDEO;
  video.addEventListener('error',()=>{video.pause();video.style.setProperty('display','none','important')});
  video.addEventListener('loadeddata',()=>video.style.removeProperty('display'));
  document.body.prepend(video);
 }else if(video.getAttribute('src')!==VIDEO){
  video.pause();video.src=VIDEO;video.poster=FALLBACK;video.preload='metadata';video.load();
 }
 video.muted=true;video.defaultMuted=true;video.loop=true;video.playsInline=true;
 video.play().catch(()=>{ /* The fallback artwork remains visible if autoplay is blocked. */ });
}
function sync(){
 if(!document.body)return;
 if(locked()){if(video)video.pause();return}
 install();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',sync,{once:true});else sync();
if(document.body)new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class']});
window.addEventListener('pageshow',sync);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!locked()&&video)video.play().catch(()=>{})});
})();