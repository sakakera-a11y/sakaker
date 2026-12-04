/* SAKAKER — place existing requested launchers in the unified main icon dock.
   Relocates original DOM nodes only; preserves their existing click handlers. */
(()=>{'use strict';
 if(window.__sakMainDockRequestedIcons)return;
 window.__sakMainDockRequestedIcons=true;
 const entries=[
  ['#sakCastleForumIcon','forum'],['#sakEmeraldChessIcon','station'],
  ['#liveFlasher','liveChannels'],['#sakCastleStoriesBtn','castleStories'],
  ['#sakakerOfficialYoutubeCard','sakakerOfficial'],['#sakNewsLaunch','castleNewspaper'],
  ['#visitorPostsCard','visitorPosts'],['#sakCastleTourBtn','castleTour']
 ];
 function move(){
  const host=document.getElementById('sakakerAllIconsDock');
  if(!host||document.body.classList.contains('locked'))return;
  for(const [selector,key] of entries){
   const node=document.querySelector(selector);
   if(!node||!node.isConnected||node.closest('#sakEntertainmentStationRuntime,#loginOverlay'))continue;
   node.removeAttribute('data-sak-entertainment-grouped');
   node.removeAttribute('data-sak-entertainment-hidden');
   const wrapper=node.closest('.sakaker-utility-slot');
   if(wrapper){
    wrapper.removeAttribute('data-sak-entertainment-grouped');
    wrapper.removeAttribute('data-sak-entertainment-hidden');
    if(wrapper.parentElement!==host)host.appendChild(wrapper);
   }else if(node.parentElement!==host)host.appendChild(node);
   node.dataset.sakakerRequestedDockKey=key;
   for(const [p,v] of Object.entries({display:'flex',visibility:'visible',opacity:'1','pointer-events':'auto',position:'relative',inset:'auto',flex:'0 0 auto','max-width':'none'}))node.style.setProperty(p,v,'important');
  }
 }
 function start(){
  move();let pending=false;
  new MutationObserver(()=>{if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;move();});})
   .observe(document.documentElement,{childList:true,subtree:true});
  window.addEventListener('load',move,{once:true});window.addEventListener('pageshow',move);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();