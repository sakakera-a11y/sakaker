(()=>{'use strict';
const POSTER='/%D9%82%D9%84%D8%B9%D8%A9%20%D8%B2%D9%85%D8%B1%D8%AF%D9%8A%D8%A9%20%D8%AA%D8%AD%D8%AA%20%D8%B6%D9%88%D8%A1%20%D8%A7%D9%84%D9%82%D9%85%D8%B1.png';
const VIDEO='/3c36bf17-f44a-4221-ad37-695c82e178ba.mp4?v=20261224-home-video-v1';
const RETIRED=['sakakerMainVideoBackground','sakakerSiteBirdsVideo','sakSiteGeminiBackground'];
const VIDEO_ID='sakakerHomepageVideoBackground';
const STYLE_ID='sakSiteVideoBackgroundStyle';
function removeOldMainVideos(root=document){
 RETIRED.forEach(id=>root.querySelectorAll?.('#'+id).forEach(video=>{
  try{video.pause();}catch(_){}
  video.querySelectorAll?.('source').forEach(source=>source.remove());
  video.removeAttribute?.('src');video.remove?.();
 }));
}
function applyPoster(){
 if(!document.body||document.body.classList.contains('locked'))return;
 const body=document.body;
 body.style.setProperty('background-color','#02090b','important');
 body.style.setProperty('background-image',`url("${POSTER}")`,'important');
 body.style.setProperty('background-position','center center','important');
 body.style.setProperty('background-size','cover','important');
 body.style.setProperty('background-repeat','no-repeat','important');
 body.style.setProperty('background-attachment','fixed','important');
}
function install(){
 if(!document.body)return;
 let style=document.getElementById(STYLE_ID);
 if(!style){
  style=document.createElement('style');style.id=STYLE_ID;
  style.textContent=`
   html{background:#02090b!important}
   html body:not(.locked){isolation:isolate;background-color:#02090b!important;background-image:url("${POSTER}")!important;background-position:center center!important;background-size:cover!important;background-repeat:no-repeat!important;background-attachment:fixed!important}
   html body:not(.locked) #${VIDEO_ID}{position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;height:100dvh!important;object-fit:cover!important;object-position:center center!important;z-index:-1!important;display:block!important;opacity:0!important;visibility:hidden!important;pointer-events:none!important;background:#02090b!important}
   html body:not(.locked) #${VIDEO_ID}.sak-video-ready{opacity:1!important;visibility:visible!important}
   html body.locked #${VIDEO_ID}{display:none!important}
   @media(prefers-reduced-motion:reduce){html body:not(.locked) #${VIDEO_ID}{display:none!important}}
  `;
  document.head.appendChild(style);
 }
 removeOldMainVideos();
 applyPoster();
 if(!document.body.classList.contains('locked')&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
  let video=document.getElementById(VIDEO_ID);
  if(!video){
   video=document.createElement('video');video.id=VIDEO_ID;
   video.muted=true;video.defaultMuted=true;video.loop=true;video.autoplay=true;video.playsInline=true;
   video.setAttribute('muted','');video.setAttribute('autoplay','');video.setAttribute('loop','');video.setAttribute('playsinline','');
   video.preload='metadata';video.setAttribute('aria-hidden','true');video.tabIndex=-1;
   video.poster=POSTER;video.src=VIDEO;
   video.addEventListener('canplay',()=>video.classList.add('sak-video-ready'),{once:false});
   video.addEventListener('error',()=>video.classList.remove('sak-video-ready'));
   document.body.prepend(video);
  }
  const attempt=video.play?.();if(attempt?.catch)attempt.catch(()=>video.classList.remove('sak-video-ready'));
 }
 new MutationObserver(records=>{
  for(const record of records)for(const node of record.addedNodes){
   if(node.nodeType!==1)continue;
   if(RETIRED.includes(node.id)){try{node.pause?.();}catch(_){}node.removeAttribute?.('src');node.remove?.();}
   else removeOldMainVideos(node);
  }
  if(!document.body.classList.contains('locked'))applyPoster();
 }).observe(document.documentElement,{childList:true,subtree:true});
 new MutationObserver(()=>{
  if(document.body.classList.contains('locked')){const v=document.getElementById(VIDEO_ID);if(v){v.pause();v.classList.remove('sak-video-ready');}}
  else{applyPoster();const v=document.getElementById(VIDEO_ID);if(v){const p=v.play?.();if(p?.catch)p.catch(()=>v.classList.remove('sak-video-ready'));}}
 }).observe(document.body,{attributes:true,attributeFilter:['class']});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
window.addEventListener('pageshow',install);
})();
