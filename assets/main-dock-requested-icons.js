/* SAKAKER — unified homepage icon dock.
   Preserve original nodes and handlers; collect every launcher into the closed dock. */
(()=>{'use strict';
 if(window.__sakMainDockRequestedIconsV10)return;
 window.__sakMainDockRequestedIconsV10=true;
 const visibilityStyleId='sakaker-main-dock-visibility-v10';
 function ensureDockVisibilityStyle(){
  if(document.getElementById(visibilityStyleId))return;
  const style=document.createElement('style');style.id=visibilityStyleId;
  style.textContent='#sakakerAllIconsDock:not(.sakaker-main-menu-open){display:none!important;visibility:hidden!important;pointer-events:none!important}';
  (document.head||document.documentElement).appendChild(style);
 }
 const dockId='sakakerAllIconsDock';
 const floating=['#liveFlasher','#emeraldLibraryButton','#pongGame-btn','#sakakerOfficialYoutubeCard','#sakNewsLaunch','#visitorPostsCard','#sakCastleTourBtn','#castleStoriesIndexCard','#sakCastleForumIcon','#sakEmeraldChessIcon','#sakCreativeIcon','#sakChatIcon','#sakCastleIndexIcon','#shipIcon_new','#sakakerBusinessAd','#sakakerBusinessIcon','#sakShoppingIcon','#sakEmeraldChessIcon','#sakAudioVideoIcon'];
 const excluded=n=>!n||n.id==='emOpenBtn'||!!n.closest('#emeraldMusicHost,#sakEntertainmentStationRuntime,#loginOverlay,dialog,[role="dialog"],#sakVideoLibraryPageOverlay,#sakLearningModal');
 function host(){
  ensureDockVisibilityStyle();
  let d=document.getElementById(dockId);
  if(!d){d=document.createElement('div');d.id=dockId;d.setAttribute('role','group');d.setAttribute('aria-label','أيقونات الموقع | Website icons');d.classList.add('sakaker-main-menu-collapsed');document.body.appendChild(d);}
  else if(!d.classList.contains('sakaker-main-menu-open'))d.classList.add('sakaker-main-menu-collapsed');
  return d;
 }
 function move(n,d){
  if(excluded(n)||!n.isConnected)return;
  const t=n.closest('.sakaker-utility-slot')||n;
  if(excluded(t)||t===d)return;
  t.removeAttribute('data-sak-entertainment-grouped');t.removeAttribute('data-sak-entertainment-hidden');
  if(t.parentElement!==d)d.appendChild(t);
  for(const [k,v] of Object.entries({display:'flex',visibility:'visible',opacity:'1','pointer-events':'auto',position:'relative',inset:'auto',transform:'none',flex:'0 0 auto','max-width':'none'}))t.style.setProperty(k,v,'important');
 }
 function styleLaunchers(d){
  const riddle=d.querySelector('.sak-learning-launch[data-sak-activity="riddle"]');
  if(riddle){
   const en=document.documentElement.lang==='en';
   riddle.setAttribute('aria-label',en?'Riddles':'الألغاز');
   riddle.title=en?'Riddles':'الألغاز';
   for(const [k,v] of Object.entries({width:'var(--sak-cell,58px)',minWidth:'var(--sak-cell,58px)',maxWidth:'var(--sak-cell,58px)',minHeight:'var(--sak-row,72px)',height:'var(--sak-row,72px)',padding:'2px',borderRadius:'12px',fontSize:'9px',lineHeight:'1.2',flex:'0 0 auto',position:'relative',inset:'auto',transform:'none',margin:'0'}))riddle.style.setProperty(k,v,'important');
  }
  const video=d.querySelector('#emeraldLibraryButton');
  if(video){
   const en=document.documentElement.lang==='en';
   video.setAttribute('aria-label',en?'Video Library':'مكتبة الفيديو');
   video.title=en?'Video Library':'مكتبة الفيديو';
   for(const [k,v] of Object.entries({width:'var(--sak-cell,58px)',height:'var(--sak-row,72px)',minWidth:'var(--sak-cell,58px)',maxWidth:'var(--sak-cell,58px)',padding:'2px',margin:'0',borderRadius:'12px',fontSize:'9px',lineHeight:'1.2',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',flex:'0 0 auto',position:'relative',inset:'auto',transform:'none'}))video.style.setProperty(k,v,'important');
  }
  const shop=d.querySelector('#sakShoppingIcon');
  if(shop){const en=document.documentElement.lang==='en';shop.setAttribute('aria-label',en?'Shopping & offers':'التسوق والعروض');shop.title=en?'Shopping & offers':'التسوق والعروض';}
 }
 function collect(){
  if(!document.body)return;ensureDockVisibilityStyle();const d=host();
  // Move the original homepage icon collection as one unit first. This catches cards
  // that are not individually marked as launchers while preserving their original handlers.
  document.querySelectorAll('body .cards').forEach(n=>move(n,d));
  // Merge the site's existing utility-icon container into this same dock.
  // Moving the original container preserves its children, handlers, and avoids cloned duplicates.
  document.querySelectorAll('body #sakakerUtilityDock').forEach(n=>move(n,d));
  document.querySelectorAll('.icon-card').forEach(n=>move(n,d));
  // Catch launchers and utility slots that are not .icon-card (the common source of stray icons).
  document.querySelectorAll('.launcher,.sakaker-utility-slot').forEach(n=>move(n,d));
  // Riddles lives in a legacy hidden learning dock; move its original button out.
  document.querySelectorAll('#sakLearningDock .sak-learning-launch[data-sak-activity="riddle"]').forEach(n=>move(n,d));
  // These launchers may be created after page load by their own feature modules.
  ['#emeraldLibraryButton','#sakShoppingIcon'].forEach(sel=>document.querySelectorAll(sel).forEach(n=>move(n,d)));
  floating.forEach(sel=>document.querySelectorAll(sel).forEach(n=>move(n,d)));
  const learning=document.getElementById('sakLearningDock');
  if(learning&&!learning.children.length)learning.remove();
  styleLaunchers(d);
 }
 function start(){
  collect();let q=false;
  const obs=new MutationObserver(()=>{if(q)return;q=true;requestAnimationFrame(()=>{q=false;collect();});});
  obs.observe(document.documentElement,{childList:true,subtree:true});
  addEventListener('load',collect);addEventListener('pageshow',collect);
  document.addEventListener('click',e=>{if(e.target.closest('#siteLangToggle'))setTimeout(collect,80);},true);
  [800,2200,5000,9000].forEach(ms=>setTimeout(collect,ms));
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();