/* SAKAKER — unified homepage icon dock.
   Preserve original nodes and handlers; collect every launcher into the closed dock. */
(()=>{'use strict';
 if(window.__sakMainDockRequestedIconsV14)return;
 window.__sakMainDockRequestedIconsV14=true;
 const visibilityStyleId='sakaker-main-dock-visibility-v13';
 function ensureDockVisibilityStyle(){
  if(document.getElementById(visibilityStyleId))return;
  const style=document.createElement('style');style.id=visibilityStyleId;
  style.textContent='#sakakerAllIconsDock:not(.sakaker-main-menu-open){display:none!important;visibility:hidden!important;pointer-events:none!important}html body #sakakerAllIconsDock{gap:2px!important;column-gap:2px!important}html body #sakakerAllIconsDock > *{margin-inline:0!important}html body #sakakerAllIconsDock > :empty,html body #sakakerAllIconsDock > [hidden],html body #sakakerAllIconsDock > [aria-hidden="true"]{display:none!important}html body #sakakerAllIconsDock .icon-card,html body #sakakerAllIconsDock .sakaker-utility-slot{margin-inline:0!important}';
  (document.head||document.documentElement).appendChild(style);
 }
 const dockId='sakakerAllIconsDock';
 const floating=['#liveFlasher','#emeraldLibraryButton','#pongGame-btn','#sakakerOfficialYoutubeCard','#sakNewsLaunch','#visitorPostsCard','#sakCastleTourBtn','#castleStoriesIndexCard','#sakCastleForumIcon','#sakEmeraldChessIcon','#sakCreativeIcon','#sakChatIcon','#sakCastleIndexIcon','#shipIcon_new','#sakakerBusinessAd','#sakShoppingIcon','#sakEmeraldChessIcon','#sakAudioVideoIcon','#sakAgeCard','#sakCastleStoriesBtn','.video-top-container-fixed','#sakSecondStreamCorner','.video-top-container-fixed','#sakSecondStreamCorner'];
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
  // Utility slots are intentionally transferred into the unified dock.
  // Original nodes are moved (not cloned), so their click handlers and feature
  // state remain intact. The utility wrapper is flattened below by collect().
  if(excluded(t)||t===d)return;
  // Keep the launcher's own hidden/visible state and all feature-owned data attributes.
  // CSS owns sizing, flex layout, and visibility; the collector only reparents nodes.
  if(t.parentElement!==d)d.appendChild(t);
  // Reset fixed/floating placement only for ordinary launchers. Utility slots and
  // their children retain the responsive sizing rules from the dock stylesheet.
  if(!t.classList.contains('sakaker-utility-slot')){
   for(const [k,v] of Object.entries({position:'relative',inset:'auto',transform:'none'}))
    t.style.setProperty(k,v,'important');
  }else{
   // Former utility children used #sakakerUtilityDock-scoped positioning rules.
   // Reapply only their placement reset after leaving that legacy wrapper.
   const child=t.querySelector('#facebookVideoIcon,#liveFlasher,#emeraldLibraryButton,#pongGame-btn,#shipIcon_new,#sakakerBusinessAd,.launcher');
   if(child){
    for(const [k,v] of Object.entries({position:'relative',inset:'auto',top:'auto',right:'auto',bottom:'auto',left:'auto',margin:'0',maxWidth:'100%',maxHeight:'100%'}))
     child.style.setProperty(k,v,'important');
   }
  }
 }
 function styleLaunchers(d){
  const en=(document.documentElement.lang||'ar').toLowerCase().startsWith('en');
  const labels=[
   ['.sak-learning-launch[data-sak-activity="riddle"]',en?'Riddles':'الألغاز'],
   ['#sakNewsLaunch',en?'Site News':'أخبار الموقع'],
   ['#emeraldLibraryButton',en?'Video Library':'مكتبة الفيديو'],
   ['#sakShoppingIcon',en?'Shopping & offers':'التسوق والعروض']
  ];
  for(const [selector,label] of labels){
   const el=d.querySelector(selector);
   if(el){el.setAttribute('aria-label',label);el.title=label;}
  }
 }
 function collect(){
  if(!document.body)return;ensureDockVisibilityStyle();const d=host();
  // Move the original homepage icon collection as one unit first. This catches cards
  // that are not individually marked as launchers while preserving their original handlers.
  document.querySelectorAll('body .cards').forEach(n=>move(n,d));
  // Collect only icon launchers from the old center group; leave its video and clock content untouched.
  document.querySelectorAll('#sakakerCenterFeatureDock > *').forEach(n=>{
   // Move every direct child that is an icon/launcher, including legacy wrappers
   // whose clickable icon is nested one level deeper; leave clock and media players alone.
   if(n.matches('#sakakerWatermarkClock,video,audio,iframe')||n.querySelector('video,audio,iframe,#sakakerWatermarkClock'))return;
   if(n.matches('#shipIcon_new,#sakakerBusinessAd,.launcher,.icon-card,.sakaker-utility-slot,.sakaker-dock-entry,a,button,[role="button"]')||
      n.querySelector('.launcher,.icon-card,.sakaker-dock-entry,a,button,[role="button"],img,svg'))move(n,d);
  });
  const center=document.getElementById('sakakerCenterFeatureDock');
  if(center&&!center.children.length)center.remove();
  // Flatten the legacy utility wrapper into the shared dock. Move original nodes
  // (never clone them), preserving click handlers while avoiding a nested flex container.
  document.querySelectorAll('body #sakakerUtilityDock').forEach(n=>{
   if(excluded(n)||n===d)return;
   [...n.children].forEach(child=>move(child,d));
   if(!n.children.length)n.remove();
  });
  document.querySelectorAll('.icon-card').forEach(n=>move(n,d));
  // Catch launchers and utility slots that are not .icon-card (the common source of stray icons).
  document.querySelectorAll('.launcher,.sakaker-utility-slot,.sakaker-dock-entry').forEach(n=>move(n,d));
  // Riddles lives in a legacy hidden learning dock; move its original button out.
  document.querySelectorAll('#sakLearningDock .sak-learning-launch[data-sak-activity="riddle"]').forEach(n=>move(n,d));
  // These launchers may be created after page load by their own feature modules.
  ['#emeraldLibraryButton','#sakShoppingIcon','#sakAgeCard','#sakCastleStoriesBtn','#liveFlasher','#visitorPostsCard','#sakNewsLaunch','#sakCastleIndexIcon'].forEach(sel=>document.querySelectorAll(sel).forEach(n=>move(n,d)));
  floating.forEach(sel=>document.querySelectorAll(sel).forEach(n=>move(n,d)));
  const learning=document.getElementById('sakLearningDock');
  if(learning&&!learning.children.length)learning.remove();
  const visitorSection=document.getElementById('visitorPostsSection');
  if(visitorSection&&!visitorSection.querySelector('#visitorPostsCard,.visitor-posts-launcher'))visitorSection.remove();
  styleLaunchers(d);
 }
 function start(){
  collect();let q=false;
  const candidateSelector=[
   '.cards','.icon-card','.launcher','.sakaker-utility-slot','.sakaker-dock-entry',
   '#sakakerCenterFeatureDock','#sakakerUtilityDock','#sakLearningDock',
   '#liveFlasher','#emeraldLibraryButton','#pongGame-btn','#sakakerOfficialYoutubeCard',
   '#sakNewsLaunch','#visitorPostsCard','#sakCastleTourBtn','#castleStoriesIndexCard',
   '#sakCastleForumIcon','#sakEmeraldChessIcon','#sakCreativeIcon','#sakChatIcon',
   '#sakCastleIndexIcon','#shipIcon_new','#sakakerBusinessAd','#sakShoppingIcon',
   '#sakAudioVideoIcon','#sakAgeCard','#sakCastleStoriesBtn'
  ].join(',');
  function containsLauncher(node){
   if(!node||node.nodeType!==1)return false;
   if(node.closest&&node.closest('#'+dockId))return false;
   try{return node.matches(candidateSelector)||!!node.querySelector(candidateSelector);}
   catch(_){return false;}
  }
  const obs=new MutationObserver(records=>{
   if(q)return;
   let relevant=false;
   for(const record of records){
    if(record.target&&record.target.closest&&record.target.closest('#'+dockId))continue;
    for(const node of record.addedNodes){if(containsLauncher(node)){relevant=true;break;}}
    if(relevant)break;
   }
   if(!relevant)return;
   q=true;requestAnimationFrame(()=>{q=false;collect();});
  });
  obs.observe(document.body,{childList:true,subtree:true});
  addEventListener('load',collect);addEventListener('pageshow',collect);
  document.addEventListener('click',e=>{if(e.target.closest('#siteLangToggle'))setTimeout(collect,80);},true);
  [800,2200,5000,9000].forEach(ms=>setTimeout(collect,ms));
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();