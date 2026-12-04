/* SAKAKER — collect homepage icon cards from every original container.
   Moving originals preserves click handlers; music/audio-video is excluded. */
(()=>{'use strict';
 if(window.__sakMainDockRequestedIconsV4)return;
 window.__sakMainDockRequestedIconsV4=true;
 const dockId='sakakerAllIconsDock';
 const floating=['#liveFlasher','#emeraldLibraryButton','#pongGame-btn','#sakakerOfficialYoutubeCard','#sakNewsLaunch','#visitorPostsCard','#sakCastleTourBtn','#castleStoriesIndexCard','#sakCastleForumIcon','#sakEmeraldChessIcon','#sakCreativeIcon','#sakChatIcon','#sakCastleIndexIcon','#shipIcon_new','#sakakerBusinessAd','#sakakerBusinessIcon','#sakShoppingIcon'];
 const excluded=n=>!n||n.id==='emOpenBtn'||!!n.closest('#emeraldMusicHost,#sakEntertainmentStationRuntime,#loginOverlay,dialog,[role="dialog"],#sakVideoLibraryPageOverlay');
 function host(){
  let d=document.getElementById(dockId);
  if(!d){d=document.createElement('div');d.id=dockId;d.setAttribute('role','group');d.setAttribute('aria-label','أيقونات الموقع | Website icons');document.body.appendChild(d);}
  return d;
 }
 function move(n,d){
  if(excluded(n)||!n.isConnected)return;
  const t=n.closest('.sakaker-utility-slot')||n;
  if(excluded(t)||t===d||d.contains(t))return;
  t.removeAttribute('data-sak-entertainment-grouped');t.removeAttribute('data-sak-entertainment-hidden');
  if(t.parentElement!==d)d.appendChild(t);
  for(const [k,v] of Object.entries({display:'flex',visibility:'visible',opacity:'1','pointer-events':'auto',position:'relative',inset:'auto',transform:'none',flex:'0 0 auto','max-width':'none'}))t.style.setProperty(k,v,'important');
 }
 function collect(){
  if(!document.body)return;const d=host();
  // Crucial: cards are not all descendants of .cards; include every homepage icon-card.
  document.querySelectorAll('.icon-card').forEach(n=>move(n,d));
  floating.forEach(sel=>document.querySelectorAll(sel).forEach(n=>move(n,d)));
  // Do not move the music host, player, or music launcher.
 }
 function start(){
  collect();let q=false;
  const obs=new MutationObserver(()=>{if(q)return;q=true;requestAnimationFrame(()=>{q=false;collect();});});
  obs.observe(document.documentElement,{childList:true,subtree:true});
  addEventListener('load',collect);addEventListener('pageshow',collect);
  setTimeout(collect,1000);setTimeout(collect,3000);setTimeout(collect,6500);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();