(()=>{'use strict';
const POSTER='/قلعة%20زمردية%20تحت%20ضوء%20القمر.png';
const RETIRED=['sakakerMainVideoBackground','sakakerSiteBirdsVideo','sakSiteGeminiBackground'];
const STYLE_ID='sakSiteStaticBackgroundOnly';
function removeOldMainVideos(root=document){
 RETIRED.forEach(id=>root.querySelectorAll?.('#'+id).forEach(video=>{
  try{video.pause();}catch(_){}
  video.querySelectorAll?.('source').forEach(source=>source.remove());
  video.removeAttribute?.('src');
  video.remove?.();
 }));
}
function apply(){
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
  style.textContent=`html{background:#02090b!important}
   html body:not(.locked){background-color:#02090b!important;background-image:url("${POSTER}")!important;background-position:center center!important;background-size:cover!important;background-repeat:no-repeat!important;background-attachment:fixed!important}
   html body:not(.locked) #sakakerMainVideoBackground,html body:not(.locked) #sakakerSiteBirdsVideo{display:none!important;visibility:hidden!important;opacity:0!important;pointer-events:none!important}`;
  document.head.appendChild(style);
 }
 removeOldMainVideos();
 apply();
 new MutationObserver(records=>{
  for(const record of records)for(const node of record.addedNodes){
   if(node.nodeType!==1)continue;
   if(RETIRED.includes(node.id)){
    try{node.pause?.();}catch(_){}
    node.querySelectorAll?.('source').forEach(source=>source.remove());
    node.removeAttribute?.('src');node.remove?.();
   }else removeOldMainVideos(node);
  }
  if(!document.body.classList.contains('locked'))apply();
 }).observe(document.documentElement,{childList:true,subtree:true});
 new MutationObserver(()=>{if(!document.body.classList.contains('locked'))apply();})
  .observe(document.body,{attributes:true,attributeFilter:['class']});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
window.addEventListener('pageshow',install);
})();
