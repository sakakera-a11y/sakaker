/* SAKAKER — unified homepage icon dock.
   Preserve original nodes and handlers; collect every launcher into the closed dock. */
(()=>{'use strict';
 if(window.__sakMainDockRequestedIconsV14)return;
 window.__sakMainDockRequestedIconsV14=true;
 const visibilityStyleId='sakaker-main-dock-visibility-v13';
 function ensureDockVisibilityStyle(){
  if(document.getElementById(visibilityStyleId))return;
  const style=document.createElement('style');style.id=visibilityStyleId;
  style.textContent=`
  #sakakerAllIconsDock:not(.sakaker-main-menu-open){display:none!important;visibility:hidden!important;pointer-events:none!important}
  html body #sakakerAllIconsDock{display:flex!important;flex-flow:row nowrap!important;align-items:center!important;gap:8px!important;column-gap:8px!important;max-width:calc(100vw - 16px)!important;overflow-x:auto!important;overflow-y:hidden!important;overscroll-behavior-x:contain!important}
  html body #sakakerAllIconsDock > *{position:relative!important;inset:auto!important;top:auto!important;right:auto!important;bottom:auto!important;left:auto!important;transform:none!important;translate:none!important;flex:0 0 auto!important;margin:0!important}
  html body #sakakerAllIconsDock > :empty,html body #sakakerAllIconsDock > [hidden],html body #sakakerAllIconsDock > [aria-hidden="true"]{display:none!important}
  html body #sakakerAllIconsDock .icon-card,html body #sakakerAllIconsDock .sakaker-utility-slot{margin-inline:0!important}
  /* The live-channel circle belongs to the top quick-actions row, never the dock. */
  html body #sakakerTopCenterActions{position:fixed!important;top:max(48px,calc(env(safe-area-inset-top) + 44px))!important;left:50%!important;right:auto!important;bottom:auto!important;transform:translateX(-50%)!important;display:flex!important;flex-flow:row nowrap!important;align-items:center!important;justify-content:center!important;gap:clamp(7px,2vw,12px)!important;width:max-content!important;max-width:calc(100vw - 16px)!important;z-index:2147483647!important;pointer-events:none!important}
  html body #sakakerTopCenterActions>*{position:relative!important;inset:auto!important;transform:none!important;flex:0 0 auto!important;pointer-events:auto!important}
  html body #sakakerTopCenterActions #liveFlasher{display:flex!important;visibility:visible!important;opacity:1!important;position:relative!important;width:48px!important;height:48px!important;min-width:48px!important;min-height:48px!important;max-width:48px!important;max-height:48px!important;border-radius:50%!important;overflow:hidden!important;pointer-events:auto!important}
  html body #sakSecondStreamCorner{display:flex!important;visibility:visible!important;opacity:1!important;position:fixed!important;left:max(8px,env(safe-area-inset-left))!important;right:auto!important;top:auto!important;bottom:max(10px,env(safe-area-inset-bottom))!important;width:76px!important;height:76px!important;min-width:76px!important;min-height:76px!important;max-width:76px!important;max-height:76px!important;transform:none!important;z-index:2147483647!important;pointer-events:none!important}
  html body #sakSecondStreamCorner #sakSecondStreamCircle,html body #sakSecondStreamCorner #sakSecondStreamCircleSecure{display:flex!important;visibility:visible!important;opacity:1!important;position:relative!important;pointer-events:auto!important;width:100%!important;height:100%!important;max-width:100%!important;max-height:100%!important}
  html body #sakakerAllIconsDock.sakaker-main-menu-open #sakakerBusinessAd{position:relative!important;inset:auto!important;top:auto!important;right:auto!important;bottom:auto!important;left:auto!important;transform:none!important;translate:none!important;z-index:auto!important;flex:0 0 68px!important;width:68px!important;height:76px!important;max-width:68px!important;margin:0!important}
  @media(max-width:700px){html body #sakakerVisitorCounter{left:calc(50% + 44px)!important;right:auto!important;bottom:max(6px,env(safe-area-inset-bottom))!important;transform:translateX(-50%)!important;width:calc(100vw - 108px)!important;max-width:calc(100vw - 108px)!important;box-sizing:border-box!important}}
  @media(max-width:600px){html body #sakakerTopCenterActions #liveFlasher{width:42px!important;height:42px!important;min-width:42px!important;min-height:42px!important;max-width:42px!important;max-height:42px!important}html body #sakSecondStreamCorner{width:66px!important;height:66px!important;min-width:66px!important;min-height:66px!important;max-width:66px!important;max-height:66px!important}html body #sakakerVisitorCounter{left:calc(50% + 38px)!important;width:calc(100vw - 92px)!important;max-width:calc(100vw - 92px)!important}}
  @media(max-width:370px){html body #sakSecondStreamCorner{width:60px!important;height:60px!important;min-width:60px!important;min-height:60px!important;max-width:60px!important;max-height:60px!important}html body #sakakerVisitorCounter{left:calc(50% + 34px)!important;width:calc(100vw - 82px)!important;max-width:calc(100vw - 82px)!important}}
  `;
  (document.head||document.documentElement).appendChild(style);
 }
 const dockId='sakakerAllIconsDock';
 function normalizeLegacyIconsPanel(){
  // Retire the older independent icon-panel toggle. The unified dock is the
  // sole visibility controller for homepage launchers.
  document.querySelectorAll('main > section.cards.sakaker-icons-collapsible, #sakakerAllIconsDock > section.cards.sakaker-icons-collapsible').forEach(panel=>{
   panel.classList.remove('sakaker-icons-collapsible','sakaker-icons-open');
   panel.removeAttribute('aria-hidden');
   panel.style.removeProperty('display');
   panel.style.removeProperty('visibility');
  });
  const legacyToggle=document.getElementById('sakakerMainIconsToggle');
  if(legacyToggle)legacyToggle.remove();
 }
 const floating=['#liveFlasher','#sakSecondStreamCorner','#emeraldLibraryButton','#pongGame-btn','#sakakerOfficialYoutubeCard','#sakNewsLaunch','#visitorPostsCard','#sakCastleTourBtn','#castleStoriesIndexCard','#sakCastleForumIcon','#sakEmeraldChessIcon','#sakCreativeIcon','#sakChatIcon','#shipIcon_new','#sakakerBusinessAd','#sakShoppingIcon','#sakEmeraldChessIcon','#sakAudioVideoIcon' ,'#sakAgeCard','#sakCastleStoriesBtn'];
 const excluded=n=>!n||n.id==='emOpenBtn'||!!n.closest('#liveFlasher,#sakSecondStreamCorner,.video-top-container-fixed,#emeraldMusicHost,#sakEntertainmentStationRuntime,#loginOverlay,dialog,[role="dialog"],#sakVideoLibraryPageOverlay,#sakLearningModal')||!!n.querySelector('#liveFlasher,#sakSecondStreamCorner,.video-top-container-fixed');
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
  if(!document.body)return;
  // These two original floating circles must remain outside the dock.
  document.querySelectorAll('#sakSecondStreamCorner,.video-top-container-fixed').forEach(n=>{if(!n.closest('#loginOverlay,dialog,[role="dialog"]')&&n.parentElement!==document.body)document.body.appendChild(n);});
  normalizeLegacyIconsPanel();ensureDockVisibilityStyle();const d=host();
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
  // Remove the standalone Riddles launcher; AI World takes its place in the icon collection.
  document.querySelectorAll('#sakLearningDock .sak-learning-launch[data-sak-activity="riddle"],#sakakerAllIconsDock .sak-learning-launch[data-sak-activity="riddle"]').forEach(n=>n.remove());
  // These launchers may be created after page load by their own feature modules.
  ['#emeraldLibraryButton','#sakShoppingIcon','#sakAgeCard','#sakCastleStoriesBtn','#liveFlasher','#sakSecondStreamCorner','#visitorPostsCard','#sakNewsLaunch'].forEach(sel=>document.querySelectorAll(sel).forEach(n=>move(n,d)));
  floating.forEach(sel=>document.querySelectorAll(sel).forEach(n=>move(n,d)));
  const learning=document.getElementById('sakLearningDock');
  if(learning&&!learning.children.length)learning.remove();
  const visitorSection=document.getElementById('visitorPostsSection');
  if(visitorSection&&!visitorSection.querySelector('#visitorPostsCard,.visitor-posts-launcher'))visitorSection.remove();
  styleLaunchers(d);
  ensureAITools();
 }
 function start(){
  collect();let q=false;
  const candidateSelector=[
   '.cards','.icon-card','.launcher','.sakaker-utility-slot','.sakaker-dock-entry',
   '#sakakerCenterFeatureDock','#sakakerUtilityDock','#sakLearningDock',
   '#liveFlasher','#emeraldLibraryButton','#pongGame-btn','#sakakerOfficialYoutubeCard',
   '#sakNewsLaunch','#visitorPostsCard','#sakCastleTourBtn','#castleStoriesIndexCard',
   '#sakCastleForumIcon','#sakEmeraldChessIcon','#sakCreativeIcon','#sakChatIcon',
   '#shipIcon_new','#sakakerBusinessAd','#sakShoppingIcon',
   '#sakAudioVideoIcon','#sakAgeCard','#sakCastleStoriesBtn','#sakSecondStreamCorner'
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
  addEventListener('pageshow',e=>{if(e.persisted)collect();});
  document.addEventListener('click',e=>{if(e.target.closest('#siteLangToggle'))setTimeout(collect,80);},true);
  
 }
 /* SAKAKER AI TOOLS — one bilingual launcher inside the existing unified dock. */
 const aiTools=[
  {name:'ChatGPT',ar:'شات جي بي تي',en:'ChatGPT',url:'https://chatgpt.com/',mark:'✳'},
  {name:'Gemini',ar:'جيميني',en:'Gemini',url:'https://gemini.google.com/',mark:'✦'},
  {name:'Claude',ar:'كلود',en:'Claude',url:'https://claude.ai/',mark:'✴'},
  {name:'Copilot',ar:'كوبايلوت',en:'Copilot',url:'https://copilot.microsoft.com/',mark:'◈'},
  {name:'DeepSeek',ar:'ديب سيك',en:'DeepSeek',url:'https://chat.deepseek.com/',mark:'深'},
  {name:'Grok',ar:'غروك',en:'Grok',url:'https://grok.com/',mark:'𝕏'},
  {name:'Perplexity',ar:'بيربلكسيتي',en:'Perplexity',url:'https://www.perplexity.ai/',mark:'⌕'},
  {name:'Meta AI',ar:'ميتا AI',en:'Meta AI',url:'https://www.meta.ai/',mark:'∞'},
  {name:'NotebookLM',ar:'نوتبوك إل إم',en:'NotebookLM',url:'https://notebooklm.google.com/',mark:'▤'}
 ];
 function ensureAITools(){
  const d=document.getElementById(dockId);if(!d)return;
  let tile=document.getElementById('sakakerAIToolsLauncher');
  // The visible green puzzle tile is rendered outside the dock on some homepage
  // layouts. Find it globally and replace it in its exact position, not only in d.
  const oldPuzzleCard=document.querySelector('.cards .sak-text-library-card, .sakLearningDock .sak-learning-launch[data-sak-activity="riddle"], #sakLearningDock .sak-learning-launch[data-sak-activity="riddle"]');
  if(!tile){
   tile=document.createElement('button');tile.id='sakakerAIToolsLauncher';tile.type='button';
   tile.setAttribute('aria-haspopup','dialog');
   tile.addEventListener('click',openAITools);
  }
  if(oldPuzzleCard && oldPuzzleCard!==tile){
   tile.className=(oldPuzzleCard.className||'')+' sakaker-ai-tools-launcher';
   tile.removeAttribute('data-sak-activity');
   oldPuzzleCard.replaceWith(tile);
  }else if(tile.parentElement!==d && !tile.isConnected){
   d.appendChild(tile);
  }else if(tile.isConnected && tile.parentElement!==d){
   // Keep an already-positioned AI launcher where it was placed.
  }
  const en=(document.documentElement.lang||'ar').toLowerCase().startsWith('en');
  tile.innerHTML='<span class="sakaker-ai-tools-symbol" aria-hidden="true">👤</span><span class="sakaker-ai-tools-label"></span>';
  tile.querySelector('.sakaker-ai-tools-label').textContent=en?'AI World':'عالم الذكاء الاصطناعي';
  tile.setAttribute('aria-label',en?'Open AI tools':'فتح أدوات الذكاء الاصطناعي');
  tile.title=en?'AI World':'عالم الذكاء الاصطناعي';
  // Put AI World in the top quick-action row, between Music Studio and Download.
  const topActions=document.getElementById('sakakerTopCenterActions');
  const topDownload=topActions&&topActions.querySelector('.sakaker-top-download');
  if(topActions && topDownload && tile.parentElement!==topActions)topActions.insertBefore(tile,topDownload);
  let style=document.getElementById('sakaker-ai-tools-style');
  if(!style){
   style=document.createElement('style');style.id='sakaker-ai-tools-style';
   style.textContent=`
    #sakakerAIToolsLauncher{display:flex;flex:0 0 78px;min-width:78px;max-width:88px;min-height:72px;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:6px 4px;border:1px solid rgba(0,255,204,.55);border-radius:14px;background:linear-gradient(145deg,rgba(0,55,51,.96),rgba(5,24,38,.96));color:#fff;font:800 11px/1.35 Tajawal,Tahoma,Arial,sans-serif;text-align:center;cursor:pointer;box-shadow:0 0 12px rgba(0,255,204,.16);touch-action:manipulation}
    #sakakerAIToolsLauncher .sakaker-ai-tools-symbol{font-size:27px;line-height:1;color:#ffe58a;text-shadow:0 0 10px rgba(255,215,0,.65)}
    #sakakerAIToolsModal{position:fixed;inset:0;z-index:2147483647;display:none;align-items:center;justify-content:center;padding:14px;box-sizing:border-box;background:rgba(0,0,0,.82);backdrop-filter:blur(8px)}
    #sakakerAIToolsModal.is-open{display:flex}
    #sakakerAIToolsModal .sakaker-ai-tools-panel{width:min(560px,96vw);max-height:88dvh;overflow:auto;box-sizing:border-box;padding:18px;border:1px solid rgba(0,255,204,.58);border-radius:20px;background:linear-gradient(145deg,#052e2b,#071b2b);color:#fff;box-shadow:0 0 28px rgba(0,255,204,.24);font-family:Tajawal,Tahoma,Arial,sans-serif}
    #sakakerAIToolsModal .sakaker-ai-tools-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:8px}
    #sakakerAIToolsModal h2{margin:0;color:#ffe58a;font-size:20px}
    #sakakerAIToolsModal .sakaker-ai-tools-close{width:34px;height:34px;border:1px solid #ffd700;border-radius:50%;background:#102c2b;color:#ffd700;font-size:20px;cursor:pointer}
    #sakakerAIToolsModal .sakaker-ai-tools-note{margin:0 0 14px;color:#c9e5df;font-size:13px;line-height:1.7}
    #sakakerAIToolsModal .sakaker-ai-tools-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}
    #sakakerAIToolsModal .sakaker-ai-tool{display:flex;min-height:74px;flex-direction:column;align-items:center;justify-content:center;gap:5px;padding:8px 4px;border:1px solid rgba(0,255,204,.28);border-radius:13px;background:rgba(255,255,255,.055);color:#fff;text-decoration:none;text-align:center;font-size:12px;font-weight:800}
    #sakakerAIToolsModal .sakaker-ai-tool-mark{font-size:23px;color:#ffe58a;line-height:1}
    #sakakerAIToolsModal .sakaker-ai-tool:focus-visible,#sakakerAIToolsModal button:focus-visible{outline:2px solid #fff;outline-offset:2px}
    @media(max-width:420px){#sakakerAIToolsModal .sakaker-ai-tools-grid{grid-template-columns:repeat(2,minmax(0,1fr))}#sakakerAIToolsModal .sakaker-ai-tools-panel{padding:14px}}
   `;
   (document.head||document.documentElement).appendChild(style);
  }
  let modal=document.getElementById('sakakerAIToolsModal');
  if(!modal){
   modal=document.createElement('div');modal.id='sakakerAIToolsModal';modal.setAttribute('aria-hidden','true');
   modal.innerHTML='<section class="sakaker-ai-tools-panel" role="dialog" aria-modal="true" aria-labelledby="sakakerAIToolsTitle"><div class="sakaker-ai-tools-head"><h2 id="sakakerAIToolsTitle"></h2><button class="sakaker-ai-tools-close" type="button" aria-label="Close">×</button></div><p class="sakaker-ai-tools-note"></p><div class="sakaker-ai-tools-grid"></div></section>';
   modal.addEventListener('click',e=>{if(e.target===modal||e.target.closest('.sakaker-ai-tools-close'))closeAITools();});
   document.body.appendChild(modal);
  }
  const englishNow=(document.documentElement.lang||'ar').toLowerCase().startsWith('en');
  modal.dir=englishNow?'ltr':'rtl';
  modal.querySelector('#sakakerAIToolsTitle').textContent=englishNow?'AI World':'عالم الذكاء الاصطناعي';
  modal.querySelector('.sakaker-ai-tools-note').textContent=englishNow?'Choose an official AI service. Some services may require an account or subscription.':'اختر الأداة من موقعها الرسمي. قد تتطلب بعض الخدمات حساباً أو اشتراكاً.';
  modal.querySelector('.sakaker-ai-tools-close').setAttribute('aria-label',englishNow?'Close':'إغلاق');
  const grid=modal.querySelector('.sakaker-ai-tools-grid');grid.replaceChildren();
  aiTools.forEach(tool=>{
   const a=document.createElement('a');a.className='sakaker-ai-tool';a.href=tool.url;a.target='_blank';a.rel='noopener noreferrer';
   const mark=document.createElement('span');mark.className='sakaker-ai-tool-mark';mark.textContent=tool.mark;
   const label=document.createElement('span');label.textContent=englishNow?tool.en:tool.ar;
   a.append(mark,label);grid.appendChild(a);
  });
 }
 function openAITools(){ensureAITools();const m=document.getElementById('sakakerAIToolsModal');if(m){m.classList.add('is-open');m.setAttribute('aria-hidden','false');}}
 function closeAITools(){const m=document.getElementById('sakakerAIToolsModal');if(m){m.classList.remove('is-open');m.setAttribute('aria-hidden','true');}}
 document.addEventListener('keydown',e=>{if(e.key==='Escape')closeAITools();});
 const aiLangObserver=new MutationObserver(()=>{ensureAITools();if(document.getElementById('sakakerAIToolsModal')){const m=document.getElementById('sakakerAIToolsModal');if(m.classList.contains('is-open'))openAITools();}});
 aiLangObserver.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});

  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();