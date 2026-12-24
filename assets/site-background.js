(()=>{'use strict';
const POSTER='/قلعة%20زمردية%20تحت%20ضوء%20القمر.png';
const SRC='/gemini_generated_video_5b142333.mp4';
const STYLE='sakSiteBackgroundOnlyStyle', ID='sakSiteGeminiBackground';
const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
let video=null, failed=false;
function removeVideo(){
 if(!video)return;
 const old=video;video=null;
 old.pause();old.removeAttribute('src');old.load();old.remove();
}
function showPoster(){
 if(video)video.dataset.ready='false';
}
function sync(){
 if(document.body.classList.contains('locked')){removeVideo();failed=false;return;}
 if(motion.matches||navigator.connection?.saveData){removeVideo();return;}
 if(document.hidden||document.body.classList.contains('sak-media-heavy-open')){
  video?.pause();return;
 }
 if(failed)return;
 if(!video){
  const existing=document.getElementById(ID);
  if(existing instanceof HTMLVideoElement){video=existing;}
  else{
   const next=document.createElement('video');video=next;next.id=ID;
   next.muted=true;next.defaultMuted=true;next.loop=true;next.autoplay=true;next.playsInline=true;
   next.poster=POSTER;next.preload='metadata';
   next.setAttribute('muted','');next.setAttribute('playsinline','');
   next.setAttribute('webkit-playsinline','');next.setAttribute('poster',POSTER);
   next.setAttribute('aria-hidden','true');next.setAttribute('tabindex','-1');
   next.disablePictureInPicture=true;
   document.body.prepend(next);next.src=SRC;
  }
 }
 if(video&&!video.dataset.sakGeminiLifecycle){
  video.dataset.sakGeminiLifecycle='1';
  video.addEventListener('playing',()=>{if(video)video.dataset.ready='true';});
  video.addEventListener('waiting',showPoster);
  video.addEventListener('stalled',showPoster);
  video.addEventListener('error',()=>{if(video){failed=true;removeVideo();}});
 }
 if(video&&video.paused){
  const current=video;
  current.play().catch(()=>{showPoster();});
 }
}
function install(){
 if(document.getElementById(STYLE)){sync();return;}
 const style=document.createElement('style');style.id=STYLE;
 style.textContent=`html{background:#02090b!important}
 /* The castle artwork remains visible until the video is actually playing. */
 html body:not(.locked){
  position:relative!important;isolation:isolate!important;
  background-color:#02090b!important;
  background-image:url("${POSTER}")!important;
  background-position:center center!important;
  background-size:cover!important;
  background-repeat:no-repeat!important;
  background-attachment:fixed!important;
 }
 html body.locked{background-image:none!important}
 html body:not(.locked) > #${ID}{
  display:block!important;visibility:visible!important;position:fixed!important;inset:0!important;
  width:100vw!important;height:100vh!important;height:100dvh!important;max-width:none!important;max-height:none!important;
  margin:0!important;padding:0!important;border:0!important;object-fit:cover!important;object-position:center!important;
  opacity:0!important;z-index:-2!important;pointer-events:none!important;transform:none!important;
  transition:opacity .65s ease!important;
 }
 html body:not(.locked) > #${ID}[data-ready="true"]{opacity:1!important}
 html body.locked > #${ID]{display:none!important}
 @media(prefers-reduced-motion:reduce){html body > #${ID}{display:none!important}}`;
 document.body.appendChild(style);
 new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class']});
 document.addEventListener('visibilitychange',sync);
 if(motion.addEventListener)motion.addEventListener('change',sync);else motion.addListener(sync);
 navigator.connection?.addEventListener?.('change',sync);
 document.addEventListener('pointerdown',()=>{if(video?.paused)sync();},{passive:true});
 sync();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
window.addEventListener('pageshow',install);
})();