/* SAKAKER — collect all existing homepage launchers in the unified dock.
   Move original DOM nodes (never clone) so existing click handlers and modal logic remain intact.
   The music launcher/player is intentionally excluded. */
(()=>{'use strict';
 if(window.__sakMainDockRequestedIconsV2)return;
 window.__sakMainDockRequestedIconsV2=true;
 const floating=[
  '#sakCastleForumIcon','#sakEmeraldChessIcon','#liveFlasher',
  '#castleStoriesIndexCard','#sakCastleStoriesBtn',
  '#sakakerOfficialYoutubeCard','#sakNewsLaunch','#visitorPostsCard',
  '#sakCastleTourBtn','#emeraldLibraryButton','#pongGame-btn',
  '#sakakerBusinessAd','#sakakerBusinessIcon','#sakShoppingIcon',
  '#sakCreativeIcon','#sakChatIcon','#sakCastleIndexIcon',
  '#shipIcon_new','#facebookVideoIcon'
 ];
 const excluded=node=>!node||node.id==='emOpenBtn'||node.closest('#emeraldMusicHost,#sakEntertainmentStationRuntime,#loginOverlay,[role="dialog"],dialog');
 function moveNode(node,host){
  if(excluded(node)||!node.isConnected)return;
  const wrapper=node.closest('.sakaker-utility-slot');
  const target=wrapper&&!excluded(wrapper)?wrapper:node;
  if(target===host||host.contains(target))return;
  target.removeAttribute('data-sak-entertainment-grouped');
  target.removeAttribute('data-sak-entertainment-hidden');
  if(target.parentElement!==host)host.appendChild(target);
  for(const [p,v] of Object.entries({
   display:'flex',visibility:'visible',opacity:'1','pointer-events':'auto',
   position:'relative',inset:'auto',top:'auto',right:'auto',bottom:'auto',left:'auto',
   transform:'none',flex:'0 0 auto','max-width':'none'
  }))target.style.setProperty(p,v,'important');
 }
 function move(){
  const host=document.getElementById('sakakerAllIconsDock');
  if(!host||document.body.classList.contains('locked'))return;
  // All original homepage icon cards, including cards created later by feature scripts.
  document.querySelectorAll('main .cards .icon-card, .cards .icon-card').forEach(node=>moveNode(node,host));
  // Standalone launchers that are not part of the main .cards collection.
  floating.forEach(selector=>document.querySelectorAll(selector).forEach(node=>moveNode(node,host)));
  // Preserve music exclusion even if its host is moved by another legacy routine.
  const music=document.getElementById('emeraldMusicHost');
  if(music&&host.contains(music))music.remove();
 }
 function start(){
  move();let pending=false;
  const observer=new MutationObserver(()=>{
   if(pending)return;pending=true;
   requestAnimationFrame(()=>{pending=false;move();});
  });
  observer.observe(document.documentElement,{childList:true,subtree:true});
  window.addEventListener('load',move);
  window.addEventListener('pageshow',move);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();