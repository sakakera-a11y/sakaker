/* SAKAKER — unified icon dock. Preserve original nodes and actions. */
(()=>{'use strict';
 if(window.__sakMainDockRequestedIconsV6)return;
 window.__sakMainDockRequestedIconsV6=true;
 const dockId='sakakerAllIconsDock';
 const floating=['#liveFlasher','#emeraldLibraryButton','#pongGame-btn','#sakakerOfficialYoutubeCard','#sakNewsLaunch','#visitorPostsCard','#sakCastleTourBtn','#castleStoriesIndexCard','#sakCastleForumIcon','#sakEmeraldChessIcon','#sakCreativeIcon','#sakChatIcon','#sakCastleIndexIcon','#shipIcon_new','#sakakerBusinessAd','#sakakerBusinessIcon','#sakShoppingIcon'];
 const excluded=n=>!n||n.id==='emOpenBtn'||!!n.closest('#emeraldMusicHost,#sakEntertainmentStationRuntime,#loginOverlay,dialog,[role="dialog"],#sakVideoLibraryPageOverlay,#sakLearningModal');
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
  document.querySelectorAll('.icon-card').forEach(n=>move(n,d));
  // Explicitly collect the three launchers requested: riddles, video library, shopping.
  document.querySelectorAll('#sakLearningDock .sak-learning-launch[data-sak-activity="riddle"]').forEach(n=>move(n,d));
  ['#emeraldLibraryButton','#sakShoppingIcon'].forEach(sel=>document.querySelectorAll(sel).forEach(n=>move(n,d)));
  floating.forEach(sel=>document.querySelectorAll(sel).forEach(n=>move(n,d)));
  const learning=document.getElementById('sakLearningDock');
  if(learning&&!learning.children.length)learning.remove();
  const riddle=d.querySelector('.sak-learning-launch[data-sak-activity="riddle"]');
  if(riddle){
   riddle.style.setProperty('width','var(--sak-cell,58px)','important');
   riddle.style.setProperty('min-height','var(--sak-row,72px)','important');
   riddle.style.setProperty('height','var(--sak-row,72px)','important');
   riddle.style.setProperty('padding','2px','important');
   riddle.style.setProperty('border-radius','12px','important');
   riddle.style.setProperty('font-size','9px','important');
   riddle.style.setProperty('flex','0 0 auto','important');
  }
  const video=d.querySelector('#emeraldLibraryButton');
  if(video){
   for(const [k,v] of Object.entries({width:'var(--sak-cell,58px)',height:'var(--sak-row,72px)',minWidth:'var(--sak-cell,58px)',maxWidth:'var(--sak-cell,58px)',padding:'2px',margin:'0',borderRadius:'12px',fontSize:'9px',lineHeight:'1.2',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',flex:'0 0 auto',position:'relative',inset:'auto',transform:'none'}))video.style.setProperty(k,v,'important');
  }
 }
 function start(){
  collect();let q=false;
  const obs=new MutationObserver(()=>{if(q)return;q=true;requestAnimationFrame(()=>{q=false;collect();});});
  obs.observe(document.documentElement,{childList:true,subtree:true});
  addEventListener('load',collect);addEventListener('pageshow',collect);
  setTimeout(collect,800);setTimeout(collect,2200);setTimeout(collect,5000);setTimeout(collect,9000);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();