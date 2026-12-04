/* SAKAKER — unified homepage icon dock (robust collection pass).
   Move original nodes, never clone them, preserving their existing handlers.
   The music/audio-video player remains outside the dock. */
(()=>{'use strict';
 if(window.__sakMainDockRequestedIconsV3)return;
 window.__sakMainDockRequestedIconsV3=true;
 const dockId='sakakerAllIconsDock';
 const floating=[
  '#liveFlasher','#emeraldLibraryButton','#pongGame-btn',
  '#sakakerOfficialYoutubeCard','#sakNewsLaunch','#visitorPostsCard',
  '#sakCastleTourBtn','#castleStoriesIndexCard','#sakCastleForumIcon',
  '#sakEmeraldChessIcon','#sakCreativeIcon','#sakChatIcon',
  '#sakCastleIndexIcon','#emeraldLibraryButton','#shipIcon_new',
  '#sakakerBusinessAd','#sakakerBusinessIcon','#sakShoppingIcon'
 ];
 const excluded=node=>!node||node.id==='emOpenBtn'||
  !!node.closest('#emeraldMusicHost,#sakEntertainmentStationRuntime,#loginOverlay,[role="dialog"],dialog,video,iframe');
 function getDock(){
  let dock=document.getElementById(dockId);
  if(!dock){
   dock=document.createElement('div');dock.id=dockId;
   dock.setAttribute('role','group');
   dock.setAttribute('aria-label','أيقونات الموقع | Website icons');
   document.body.appendChild(dock);
  }
  return dock;
 }
 function moveNode(node,host){
  if(excluded(node)||!node.isConnected)return;
  let target=node.closest('.sakaker-utility-slot')||node;
  if(excluded(target)||target===host||host.contains(target))return;
  target.removeAttribute('data-sak-entertainment-grouped');
  target.removeAttribute('data-sak-entertainment-hidden');
  if(target.parentElement!==host)host.appendChild(target);
  target.style.setProperty('display','flex','important');
  target.style.setProperty('visibility','visible','important');
  target.style.setProperty('opacity','1','important');
  target.style.setProperty('pointer-events','auto','important');
  target.style.setProperty('position','relative','important');
  target.style.setProperty('inset','auto','important');
  target.style.setProperty('transform','none','important');
  target.style.setProperty('flex','0 0 auto','important');
  target.style.setProperty('max-width','none','important');
 }
 function move(){
  if(!document.body)return;
  const host=getDock();
  // Main homepage cards, including cards inserted later by feature modules.
  document.querySelectorAll('.cards .icon-card').forEach(node=>{
   if(!node.closest('dialog,[role="dialog"],#loginOverlay'))moveNode(node,host);
  });
  // Standalone launchers are moved individually, preserving their original actions.
  floating.forEach(selector=>document.querySelectorAll(selector).forEach(node=>moveNode(node,host)));
  // Deliberately do not move #emeraldMusicHost or #emOpenBtn.
 }
 function start(){
  move();let queued=false;
  const observer=new MutationObserver(()=>{
   if(queued)return;queued=true;
   requestAnimationFrame(()=>{queued=false;move();});
  });
  observer.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
  window.addEventListener('load',move);
  window.addEventListener('pageshow',move);
  // One delayed reconciliation for launchers created by deferred feature scripts.
  setTimeout(move,1200);setTimeout(move,3500);setTimeout(move,7000);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();