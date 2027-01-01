/* SAKAKER - unified launcher registry and homepage dock controller.
   Production deployment refresh: 2026-12-15.
   One registry owns launcher placement, Castle Index actions, and live media controls. */
(()=>{'use strict';
 if(window.__sakMainDockRequestedIconsV16)return;
 window.__sakMainDockRequestedIconsV16=true;

 const DOCK_ID='sakakerAllIconsDock';
 const REGISTRY_VERSION='17.0';
 const $=id=>document.getElementById(id);
 const isEn=()=>String(document.documentElement.lang||'ar').toLowerCase().startsWith('en');
 let livePreviousOverflow=null;
 let aiReturnFocus=null;
 let refreshQueued=false;
 let bottomCornerNodes=[], bottomCornerResize=null;

 function closeCastleIndex(){
  const modal=$('sakCastleIndexModal');
  if(!modal?.classList.contains('is-open'))return;
  if(typeof window.sakakerCloseCastleIndex==='function')window.sakakerCloseCastleIndex(false);
  else {modal.classList.remove('is-open');document.documentElement.style.overflow='';}
 }
 function callFirst(names,args=[]){
  for(const name of names){
   const fn=window[name];
   if(typeof fn==='function'){
    try{fn(...args);return true}
    catch(error){console.warn('[SAKAKER registry] '+name+' failed',error)}
   }
  }
  return false;
 }
 function clickFirst(selectors,{allowHidden=false}={}){
  for(const selector of selectors){
   const node=document.querySelector(selector);
   if(!node)continue;
   if(!allowHidden){
    const style=getComputedStyle(node),rect=node.getBoundingClientRect();
    if(style.display==='none'||style.visibility==='hidden'||Number(style.opacity)===0||!rect.width||!rect.height)continue;
   }
   node.click();
   return true;
  }
  return false;
 }
 function navigate(url,{newTab=false}={}){
  if(newTab){
   const opened=window.open(url,'_blank','noopener,noreferrer');
   if(opened)opened.opener=null;
  }else location.assign(url);
  return true;
 }
 function openShipDirect(){
  const dialog=$('sakShipDialog');
  if(dialog){
   if(!dialog.open)$('shipIcon_new')?.click();
   return dialog.open;
  }
  const popup=$('shipPopup_new');
  if(!popup)return navigate('https://business.sakaker.co/');
  popup.hidden=false;
  popup.style.display='block';
  popup.setAttribute('aria-hidden','false');
  document.body.classList.add('sakaker-ship-open');
  document.body.style.overflow='hidden';
  requestAnimationFrame(()=>$('closeShip_new')?.focus());
  return true;
 }
 async function openChessDirect(){
  if(callFirst(['openSakakerChess','openChess']))return true;
  try{
   const module=await import('/assets/chess/chess-app.js?v=20260930-5');
   if(typeof module.openChess==='function'){
    await module.openChess();
    return true;
   }
  }catch(error){console.warn('[SAKAKER registry] chess import failed',error)}
  return false;
 }

 function focusLiveMenu(){
  const menu=document.querySelector('#sakSiteVideoPreview .sak-tv-list');
  const target=menu?.getClientRects().length?menu:$('loginLiveChannelsButton');
  target?.focus({preventScroll:true});
 }
 function setLiveOpen(open,event){
  if(event){
   event.preventDefault();
   event.stopPropagation();
   event.stopImmediatePropagation();
  }
  const popup=$('livePopup');
  if(!popup){
   if(open)location.assign('/live.html');
   return false;
  }
  const body=document.body;
  const launcher=$('liveFlasher');
  const loginTrigger=$('loginLiveChannelsButton');
  if(open){
   const globalPlayer=$('sakGlobalPlayerOverlay');
   if(globalPlayer)globalPlayer.style.setProperty('display','none','important');
   body.classList.remove('sak-global-player-open');
   if(livePreviousOverflow===null)livePreviousOverflow=body.style.overflow;
   popup.hidden=false;
   popup.style.setProperty('display','flex','important');
   popup.style.setProperty('visibility','visible','important');
   popup.style.setProperty('opacity','1','important');
   popup.style.setProperty('pointer-events','auto','important');
   popup.setAttribute('aria-hidden','false');
   body.classList.add('sakaker-live-popup-open');
   body.style.overflow='hidden';
   launcher?.setAttribute('aria-expanded','true');
   loginTrigger?.setAttribute('aria-expanded','true');
   requestAnimationFrame(()=>$('closePopup')?.focus());
  }else{
   popup.style.setProperty('display','none','important');
   popup.style.setProperty('visibility','hidden','important');
   popup.style.setProperty('opacity','0','important');
   popup.style.setProperty('pointer-events','none','important');
   popup.setAttribute('aria-hidden','true');
   body.classList.remove('sakaker-live-popup-open');
   if(livePreviousOverflow!==null){
    body.style.overflow=livePreviousOverflow;
    livePreviousOverflow=null;
   }
   launcher?.setAttribute('aria-expanded','false');
   loginTrigger?.setAttribute('aria-expanded','false');
   if(event)focusLiveMenu();
  }
  return true;
 }
 function openLivePopup(event){return setLiveOpen(true,event)}
 function toggleLivePopup(event){
  const popup=$('livePopup');
  const open=!!popup&&popup.getAttribute('aria-hidden')==='false'&&document.body.classList.contains('sakaker-live-popup-open');
  return setLiveOpen(!open,event);
 }
 function ensureLiveStyle(){
  const id='sakaker-live-registry-style-v16';
  if($(id))return;
  const style=document.createElement('style');
  style.id=id;
  style.textContent=`
   html body #livePopup #liveVideosContainer{
    background:
     radial-gradient(circle at 18% 12%,#eef0f3 0 1px,transparent 2px) 0 0/29px 31px,
     radial-gradient(circle at 72% 68%,#c7cbd2 0 1px,transparent 2px) 0 0/43px 47px,
     linear-gradient(135deg,#79500d,#513606 48%,#87601b 76%,#4c3208)!important;
    border-color:#d9dce2!important;
    box-shadow:0 24px 90px #0009,inset 0 1px #fff8,0 0 28px #d5d8df55!important
   }
  `;
  (document.head||document.documentElement).appendChild(style);
 }
 function bindCleanLiveControl(id,handler){
  const old=$(id);
  if(!old)return null;
  if(old.dataset.sakCleanLiveControl==='1')return old;
  const clean=old.cloneNode(true);
  clean.removeAttribute('onclick');
  clean.onclick=null;
  clean.dataset.sakCleanLiveControl='1';
  old.replaceWith(clean);
  clean.addEventListener('click',handler,{capture:true});
  return clean;
 }
 function ensureLiveControls(){
  ensureLiveStyle();
  window.toggleLivePopup=toggleLivePopup;
  window.closeLivePopup=event=>setLiveOpen(false,event);
  const title=$('sakGlobalLiveTitle');
  const label=isEn()?'Castle Radio & TV':'راديو وتلفزيون القلعة';
  if(title&&title.textContent!==label)title.textContent=label;
  const popup=$('livePopup');
  if(popup&&!document.body.classList.contains('sakaker-live-popup-open')){
   popup.style.setProperty('display','none','important');
   popup.style.setProperty('visibility','hidden','important');
   popup.style.setProperty('pointer-events','none','important');
   popup.setAttribute('aria-hidden','true');
  }
  const live=bindCleanLiveControl('liveFlasher',openLivePopup);
  if(live)live.setAttribute('aria-expanded',String(!!popup&&popup.getAttribute('aria-hidden')==='false'));
  bindCleanLiveControl('loginLiveChannelsButton',openLivePopup);
  bindCleanLiveControl('closePopup',event=>setLiveOpen(false,event));
  if(window.__sakLiveDelegationV16)return;
  window.__sakLiveDelegationV16=true;
  const liveEventTarget=event=>{
   const path=typeof event.composedPath==='function'?event.composedPath():[];
   return path.find(node=>node instanceof Element&&node.matches?.('#liveFlasher,#loginLiveChannelsButton,#closePopup'))||
    (event.target instanceof Element?event.target.closest('#liveFlasher,#loginLiveChannelsButton,#closePopup'):null);
  };
  const settleLiveState=(open,event)=>{
   if(event){
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
   }
   // pointerup and click can both schedule this transition. A second close
   // must not steal focus from a different launcher the user has selected.
   setTimeout(()=>{
    const popup=$('livePopup');
    const currentlyOpen=popup?.getAttribute('aria-hidden')==='false'&&document.body.classList.contains('sakaker-live-popup-open');
    if(open===!!currentlyOpen)return;
    const active=document.activeElement;
    setLiveOpen(open);
    if(!open&&(active===document.body||active===$('closePopup')||popup?.contains(active)))focusLiveMenu();
   },0);
  };
  window.addEventListener('pointerup',event=>{
   const target=liveEventTarget(event);
   if(!target||('button' in event&&event.button!==0))return;
   settleLiveState(target.id!=='closePopup',event);
  },true);
  window.addEventListener('click',event=>{
   const target=liveEventTarget(event);
   if(!target)return;
   settleLiveState(target.id!=='closePopup',event);
  },true);
  window.addEventListener('keydown',event=>{
   const target=liveEventTarget(event);
   if(target&&(event.key==='Enter'||event.key===' ')){
    settleLiveState(target.id!=='closePopup',event);
    return;
   }
   if(event.key==='Escape'&&document.body.classList.contains('sakaker-live-popup-open')){
    settleLiveState(false,event);
   }
  },true);
 }

 function openNewspaperTab(tab){
  if(typeof window.sakakerOpenCastleNewspaper==='function')return window.sakakerOpenCastleNewspaper(tab||'crossword');
  const launcher=$('sakCastleNewspaperLauncher');
  if(!launcher)return false;
  if(!$('sakCastleNewspaperDialog')?.open)launcher.click();
  if(!tab)return true;
  const target=$('sakCastleNewspaperDialog')?.querySelector('[data-tab="'+tab+'"]');
  if(!target)return false;
  target.click();
  return true;
 }
 function launchStationGame(key){
  const station=$('sakEmeraldChessIcon');
  if(!station||document.body.classList.contains('locked'))return false;
  station.click();
  const game=document.querySelector('#sakEntertainmentStation[open] [data-action="'+key+'"],#sakEntertainmentStationRuntime[open] [data-action="'+key+'"]');
  if(!game)return false;
  game.click();
  return true;
 }
 function openSiteNews(){
  const body=$('folderBody'),modal=$('folderModal'),title=$('folderTitle');
  if(!body||!modal||!title||typeof window.sakRenderSiteNews!=='function')return false;
  modal.classList.remove('sak-kitchen-open');
  title.textContent=isEn()?'Site news':'أخبار الموقع';
  window.sakRenderSiteNews(body);
  modal.style.display='block';
  body.scrollTop=0;
  return true;
 }
 function openConverter(){
  const toggle=$('sakImageVideoToggle');
  if(!toggle)return navigate('/audio-video.html');
  if(!callFirst(['openSakMusicPlayer']))return false;
  if(toggle.getAttribute('aria-expanded')!=='true')toggle.click();
  toggle.scrollIntoView({block:'nearest'});
  return true;
 }
 const entries={
  twoWords:{placement:'index',selectors:[],run:()=>openNewspaperTab('pair')},
  media:{placement:'top',selectors:[],run:()=>clickFirst(['#sakMediaLibraryButton'],{allowHidden:true})},
  pong2:{placement:'station',selectors:[],run:()=>navigate('/pong.html?edition=arena&lang='+(isEn()?'en':'ar'))},
  solitaire:{placement:'station',selectors:[],run:()=>launchStationGame('solitaire')},
  billiards:{placement:'station',selectors:[],run:()=>launchStationGame('billiards')},
  checkers:{placement:'station',selectors:[],run:()=>launchStationGame('checkers')},
  snake:{placement:'station',selectors:[],run:()=>launchStationGame('snake')},
  videoLibrary:{placement:'index',selectors:['#emeraldLibraryButton'],labels:['مكتبة الفيديو','video library'],run:()=>typeof window.sakOpenCastleVideoLibrary==='function'&&window.sakOpenCastleVideoLibrary()},
  about:{placement:'index',selectors:[],labels:[],run:()=>callFirst(['openFolder'],[5])},
  textLibrary:{placement:'index',selectors:[],labels:['المكتبة النصية','text library'],run:()=>callFirst(['openSakakerTextLibrary'])||navigate('/books.html')},
  ebooks:{placement:'index',selectors:[],labels:['الكتب الإلكترونية','e-books','ebooks'],run:()=>callFirst(['openSakakerEbooks'])||navigate('/books.html')},
  culture:{placement:'index',selectors:[],labels:['ثقافة عامة','general culture'],run:()=>callFirst(['openFolder'],[4])},
  fact:{placement:'index',selectors:[],labels:['معلومة اليوم','fact of the day'],run:()=>callFirst(['openTodayFact'])},
  wisdom:{placement:'index',selectors:[],labels:['حكم وأمثال','wisdom & proverbs','wisdom and proverbs'],run:()=>callFirst(['openWisdomLibrary'])},
  live:{placement:'top',selectors:['#liveFlasher'],labels:['البث والإذاعة','live tv & radio','live tv and radio'],run:()=>openLivePopup()},
  radio:{placement:'floating',selectors:['#sakSecondStreamCorner'],labels:[],run:()=>callFirst(['sakOpenIndexRadio'])},
  newspaper:{placement:'dock',selectors:['#sakCastleNewspaperLauncher'],labels:['صحيفة القلعة','castle newspaper'],run:()=>openNewspaperTab()},
  crossword:{placement:'index',selectors:[],labels:[],run:()=>openNewspaperTab('crossword')},
  differences:{placement:'index',selectors:[],labels:[],run:()=>openNewspaperTab('differences')},
  knowledge:{placement:'index',selectors:[],labels:[],run:()=>openNewspaperTab('knowledge')},
  riddles:{placement:'index',selectors:['#visitorPostsCard'],labels:[],run:()=>openNewspaperTab('riddles')},
  quiz:{placement:'index',selectors:[],labels:[],run:()=>openNewspaperTab('quiz')},
  musicStudio:{placement:'floating',selectors:['#emOpenBtn'],labels:[],run:()=>clickFirst(['#sakStudioShortcut','#emOpenBtn'],{allowHidden:true})},
  academy:{placement:'dock',selectors:['#sakAcademyLauncher'],labels:[],run:()=>clickFirst(['#sakAcademyLauncher'],{allowHidden:true})},
  manuscripts:{placement:'index',selectors:[],labels:[],run:()=>navigate('/download-app.html')},
  player:{placement:'index',selectors:[],labels:['المشغّل والمحوّل','المشغل والمحول','player & converter','player and converter'],run:()=>callFirst(['openSakMusicPlayer'])},
  chess:{placement:'top',selectors:['#sakEmeraldChessIcon'],labels:['الشطرنج','chess'],run:()=>{void openChessDirect();return true}},
  football:{placement:'station',selectors:[],labels:['كرة القدم','football'],run:()=>{try{sessionStorage.setItem('sakFootballPlayer',window.firebaseAuth?.currentUser?.uid||'guest')}catch{};return navigate('/football.html?lang='+(isEn()?'en':'ar'))}},
  pong:{placement:'index',selectors:['#pongGame-btn'],labels:['بونج','pong'],run:()=>navigate('/pong.html?edition=classic&lang='+(isEn()?'en':'ar'))},
  chat:{placement:'index',selectors:['#sakChatIcon'],labels:['الدردشة','chat'],run:()=>callFirst(['openSakChat','openChat','toggleChat'])||clickFirst(['#sakChatIcon'],{allowHidden:true})},
  maps:{placement:'index',selectors:['#sakMapLauncher','#sakakerMapIcon'],labels:['الخرائط','maps'],run:()=>callFirst(['openMap'])||clickFirst(['#sakMapLauncher','#sakakerMapIcon'],{allowHidden:true})},
  shopping:{placement:'dock',selectors:['#sakShoppingIcon'],labels:['التسوق','shopping'],run:()=>callFirst(['openSakakerShopping','openShopping'])||clickFirst(['#sakShoppingIcon'],{allowHidden:true})},
  creative:{placement:'index',selectors:['#sakCreativeIcon'],labels:['الاستديو الإبداعي','الاستوديو الإبداعي','creative studio'],run:()=>navigate('/draw.html')},
  business:{placement:'top',selectors:['#sakBusinessGoldAnchor'],labels:['الأعمال','business'],run:()=>navigate('https://business.sakaker.co/')},
  facebook:{placement:'index',selectors:['#facebookVideoIcon'],labels:['فيسبوك','facebook'],run:()=>navigate('https://www.facebook.com/AbwAlqmrZmrd/',{newTab:true})},
  ship:{placement:'index',selectors:['#shipIcon_new','#sakTitanicShipLauncher'],labels:['السفينة','ship'],run:openShipDirect},
  siteNews:{placement:'index',selectors:['#sakNewsLaunch'],labels:[],run:openSiteNews},
  visitorPosts:{placement:'index',selectors:['#sakVisitorPostsDockLauncher'],labels:['مشاركات الزوار','visitor posts'],run:()=>callFirst(['sakakerOpenVisitorPostsWindow'])},
  thoughtsStories:{placement:'dock',selectors:['#sakThoughtsStoriesLauncher'],labels:['خواطر وقصص','thoughts & stories','thoughts and stories'],run:()=>callFirst(['openFolder'],[1])},
  castleTour:{placement:'index',selectors:['#sakCastleTourBtn'],labels:[],run:()=>clickFirst(['#sakCastleTourBtn'],{allowHidden:true})||navigate('/castle-tour.html')},
  forum:{placement:'index',selectors:['#sakCastleForumIcon'],labels:[],run:()=>clickFirst(['#sakCastleForumIcon'],{allowHidden:true})||navigate('/castle-forum.html')},
  youtube:{placement:'dock',selectors:['#sakakerOfficialYoutubeCard'],labels:[],run:()=>callFirst(['openSakakerOfficialYoutubeStation'])||clickFirst(['#sakakerOfficialYoutubeCard'],{allowHidden:true})},
  age:{placement:'index',selectors:['#sakAgeCard'],labels:[],run:()=>clickFirst(['#sakAgeCard'],{allowHidden:true})},
  audioVideo:{placement:'index',selectors:['#sakAudioVideoIcon'],labels:[],run:openConverter},
  ai:{placement:'dock',selectors:['#sakakerAIToolsLauncher'],labels:[],run:()=>openAITools()},
  castleStories:{placement:'index',selectors:['#sakCastleStoriesBtn'],labels:[],run:()=>navigate('/abwalqmrzmrd-book.html')},
  castleIndex:{placement:'top',selectors:['#sakCastleIndexIcon'],labels:[],run:()=>clickFirst(['#sakCastleIndexIcon'],{allowHidden:true})},
  retiredStories:{placement:'retired',selectors:['#castleStoriesIndexCard','#sakThoughtsStoriesDockIcon'],labels:[],run:()=>callFirst(['openFolder'],[1])}
 };

 const selectorsByPlacement=placement=>Object.values(entries)
  .filter(entry=>entry.placement===placement)
  .flatMap(entry=>entry.selectors||[]);
 const dockSelectors=selectorsByPlacement('dock');
 const indexOnlySelectors=[...selectorsByPlacement('index'),...selectorsByPlacement('retired')];

 function run(key){
  const entry=entries[key];
  if(!entry||typeof entry.run!=='function')return false;
  closeCastleIndex();
  try{return entry.run()!==false}
  catch(error){console.error('[SAKAKER registry] launcher failed:',key,error);return false}
 }
 window.SakakerLauncherRegistry=Object.freeze({
  version:REGISTRY_VERSION,
  entries:Object.freeze(Object.fromEntries(Object.entries(entries).map(([key,value])=>[
   key,Object.freeze({placement:value.placement,selectors:[...(value.selectors||[])],labels:[...(value.labels||[])]})
  ]))),
  has:key=>Object.hasOwn(entries,key)&&typeof entries[key].run==='function',
  run,
  refresh:()=>scheduleRefresh()
 });

 function installVideoLibraryKeyboardBridge(){
  if(window.__sakVideoLibraryKeyboardBridgeV16)return;
  window.__sakVideoLibraryKeyboardBridgeV16=true;
  let armedUntil=0;
  const isLibraryTarget=node=>node instanceof Element&&!!node.closest('#emeraldLibraryButton');
  window.addEventListener('focusin',event=>{
   if(isLibraryTarget(event.target))armedUntil=performance.now()+5000;
  },true);
  window.addEventListener('pointerdown',event=>{
   if(!isLibraryTarget(event.target))armedUntil=0;
  },true);
  window.addEventListener('keydown',event=>{
   if(event.key==='Tab'){armedUntil=0;return}
   if(event.repeat||(event.key!=='Enter'&&event.key!==' '))return;
   const button=$('emeraldLibraryButton');
   if(!button||!button.isConnected)return;
   const dock=$(DOCK_ID);
   if(dock&&!dock.classList.contains('sakaker-main-menu-open'))return;
   const focused=isLibraryTarget(document.activeElement)||isLibraryTarget(event.target);
   const recentlyFocused=!focused&&performance.now()<=armedUntil;
   if(!focused&&!recentlyFocused)return;
   event.preventDefault();
   event.stopPropagation();
   event.stopImmediatePropagation();
   armedUntil=0;
   const overlay=$('sakVideoLibraryPageOverlay');
   if(overlay?.classList.contains('open'))return;
   button.focus({preventScroll:true});
   button.click();
  },true);
 }

 function ensureDockStyle(){
  const id='sakaker-main-dock-visibility-v16';
  if($(id))return;
  const style=document.createElement('style');
  style.id=id;
  style.textContent=`
   /* Legacy launchers can mount on body before collection or move back on close. */
   html body :is(${dockSelectors.join(',')}):not(#${DOCK_ID}.sakaker-main-menu-open *):not(:where(#loginOverlay,dialog,[role="dialog"],#sakVideoLibraryPageOverlay,#sakLearningModal,#sakEntertainmentStationRuntime) *){
    display:none!important;pointer-events:none!important;clip-path:inset(100%)!important;
   }
   #${DOCK_ID}:not(.sakaker-main-menu-open){display:none!important;visibility:hidden!important;pointer-events:none!important}
   html body #${DOCK_ID}{gap:2px!important;column-gap:2px!important}
   html body #${DOCK_ID}>*{margin-inline:0!important}
   /* Interactive dock: scoped to the open menu, with no continuous animation. */
   html body #${DOCK_ID}.sakaker-main-menu-open{
    gap:clamp(6px,1.2vw,12px)!important;
    box-sizing:border-box!important;max-height:calc(100dvh - 110px)!important;overflow-y:auto!important;overflow-x:hidden!important;z-index:2147482000!important;
    background:linear-gradient(145deg,rgba(9,48,48,.94),rgba(8,20,35,.96))!important;
    border:1px solid rgba(224,190,105,.55)!important;
    border-radius:20px!important;
    box-shadow:0 16px 48px rgba(0,0,0,.42),inset 0 1px 0 rgba(255,255,255,.12)!important;
    animation:sakDockReveal 220ms ease-out both;
    overscroll-behavior:contain;
   }
   /* The old corner-sized dock clipped the last rows of icons on phones.
      Keep the same centered layout, with enough columns and a scrollable panel. */
   html body #${DOCK_ID}#${DOCK_ID}.sakaker-main-menu-open{
    scroll-behavior:auto!important;
    scroll-padding:12px!important;
    overscroll-behavior:contain!important;
   }
   @media(max-width:600px){
    html body #${DOCK_ID}#${DOCK_ID}.sakaker-main-menu-open{
     width:min(360px,calc(100vw - 20px))!important;
     max-width:calc(100vw - 20px)!important;
     bottom:max(118px,var(--sak-dock-bottom,118px),env(safe-area-inset-bottom))!important;
     max-height:min(56dvh,calc(100dvh - 190px))!important;
     grid-template-columns:repeat(4,minmax(0,1fr))!important;
     grid-auto-rows:70px!important;
     gap:5px!important;padding:34px 8px 10px!important;
     justify-items:center!important;align-content:start!important;
    }
    html body #${DOCK_ID} :is(#sakThoughtsStoriesLauncher,#sakVisitorPostsDockLauncher){width:100%;max-width:66px;min-height:64px;box-sizing:border-box}
   }
   html body #${DOCK_ID}.sakaker-main-menu-open>:not(#sakakerDockCloseButton){
    transition:translate 160ms ease,scale 160ms ease,filter 160ms ease,box-shadow 160ms ease;
    touch-action:manipulation;
    animation:sakDockTileReveal 240ms ease-out both;
   }
   html body #${DOCK_ID}.sakaker-main-menu-open>:nth-child(3n+2){animation-delay:35ms}
   html body #${DOCK_ID}.sakaker-main-menu-open>:nth-child(3n+3){animation-delay:70ms}
   @keyframes sakDockReveal{from{opacity:0}to{opacity:1}}
   @keyframes sakDockTileReveal{from{opacity:0;scale:.96}to{opacity:1;scale:1}}
   @media(hover:hover) and (pointer:fine){
    html body #${DOCK_ID}.sakaker-main-menu-open>:not(#sakakerDockCloseButton):hover{
     translate:0 -3px!important;scale:1.035!important;
     filter:brightness(1.12);box-shadow:0 0 0 1px #e5c16c,0 5px 18px rgba(45,220,175,.28)!important;
     z-index:2;
    }
   }
   html body #${DOCK_ID}.sakaker-main-menu-open>:not(#sakakerDockCloseButton):active{scale:.96!important}
   html body #${DOCK_ID} :is(button,a,[tabindex]):focus-visible{outline:2px solid #ffe49a!important;outline-offset:3px}
   html body #${DOCK_ID} :is(#sakThoughtsStoriesLauncher,#sakVisitorPostsDockLauncher){
    display:flex!important;flex-direction:column;align-items:center;justify-content:center;gap:5px;
    min-height:64px;min-width:0;padding:6px;border:1px solid rgba(224,190,105,.38);
    border-radius:12px;background:rgba(255,255,255,.06);color:#fff;cursor:pointer;
    font:700 12px/1.35 Tajawal,Tahoma,Arial,sans-serif;text-align:center;overflow-wrap:anywhere;
   }
   html body #${DOCK_ID} #sakThoughtsStoriesLauncher{padding:2px!important;background:transparent!important;border:0!important}
   html body #${DOCK_ID} #sakThoughtsStoriesLauncher svg{display:block;width:54px;max-width:100%;height:auto;pointer-events:none}
   html body #${DOCK_ID} #sakVisitorPostsDockLauncher .sak-ostrich-art{font-size:25px;line-height:1.2}
   @media(max-width:600px){
    html body #${DOCK_ID}.sakaker-main-menu-open{gap:3px!important;border-radius:14px!important;max-width:calc(100vw - 16px)!important;max-height:calc(100dvh - 110px)!important;align-content:start!important}
   }
   html body:not(.locked) #sakAcademyLauncher{transition:none!important;animation:none!important;scale:none!important}
   @media(prefers-reduced-motion:reduce){
    html body #${DOCK_ID}.sakaker-main-menu-open,html body #${DOCK_ID}.sakaker-main-menu-open>*{
     animation:none!important;transition:none!important;translate:none!important;scale:none!important;
    }
   }


   /* The former newspaper position: a gold star behind the original yacht image.
      Only the frame changes; the image element and popup remain untouched. */
   html body:not(.locked) #sakakerTopCenterActions#sakakerTopCenterActions > #sakBusinessGoldAnchor{
    position:relative!important;inset:auto!important;transform:none!important;translate:none!important;
    width:clamp(54px,8vw,64px)!important;height:clamp(54px,8vw,64px)!important;
    flex:0 0 auto!important;margin:0!important;padding:0!important;display:grid!important;place-items:center;
    isolation:isolate;pointer-events:none!important;filter:drop-shadow(0 2px 4px #001826aa);
   }
   /* Full-screen media panels must receive every tap, even on landscape phones. */
   html body:is(.sakaker-live-popup-open,.sak-global-player-open,.sakaker-fb-popup-open,.sakaker-live-video-open,.sakaker-pong-open) #sakakerTopCenterActions#sakakerTopCenterActions > #sakBusinessGoldAnchor,
   html body:has(#livePopup[aria-hidden="false"]) #sakakerTopCenterActions#sakakerTopCenterActions > #sakBusinessGoldAnchor{
    display:none!important;visibility:hidden!important;pointer-events:none!important;
   }
   html body #sakakerTopCenterActions#sakakerTopCenterActions > #sakBusinessGoldAnchor::before,
   html body #sakakerTopCenterActions#sakakerTopCenterActions > #sakBusinessGoldAnchor::after{
    content:''!important;position:absolute!important;display:block!important;pointer-events:none!important;
    clip-path:polygon(50% 0%,63% 32%,98% 35%,72% 58%,80% 95%,50% 76%,20% 95%,28% 58%,2% 35%,37% 32%)!important;inset:0!important;z-index:0!important;
    background:linear-gradient(145deg,#fff7c8,#e8b83f 48%,#fff0a1 75%,#8e5a13)!important;
   }
   html body #sakakerTopCenterActions#sakakerTopCenterActions > #sakBusinessGoldAnchor::after{
    inset:3px!important;background:linear-gradient(145deg,#153c42,#061a29)!important;
   }
   html body #sakakerTopCenterActions#sakakerTopCenterActions #sakBusinessGoldAnchor #sakakerBusinessIcon{
    position:relative!important;inset:auto!important;z-index:1!important;display:grid!important;place-items:center;
    width:100%!important;height:100%!important;margin:0!important;padding:0!important;border:0!important;
    border-radius:0!important;clip-path:none!important;background:transparent!important;box-shadow:none!important;
    cursor:pointer!important;pointer-events:auto!important;touch-action:manipulation;
   }
   html body #sakakerTopCenterActions#sakakerTopCenterActions #sakBusinessGoldAnchor #sakakerBusinessIcon::after{display:none!important;content:none!important}
   html body #sakakerTopCenterActions#sakakerTopCenterActions #sakBusinessGoldAnchor #sakYachtPaymentImage{
    width:64%!important;height:64%!important;object-fit:cover!important;border-radius:50%!important;
    margin:0!important;padding:0!important;
   }
   html body #sakakerTopCenterActions#sakakerTopCenterActions #sakBusinessGoldAnchor #sakakerBusinessIcon:focus-visible{
    outline:2px solid #fff1a0!important;outline-offset:2px;
   }
   html body #${DOCK_ID}>:empty,html body #${DOCK_ID}>[hidden],html body #${DOCK_ID}>[aria-hidden="true"]{display:none!important}
   html body #${DOCK_ID} .icon-card,html body #${DOCK_ID} .sakaker-utility-slot{margin-inline:0!important}
   html body #sakChatIcon#sakChatIcon,
   html body #${DOCK_ID} #sakChatIcon#sakChatIcon,
   html body #${DOCK_ID} #sakThoughtsStoriesDockIcon#sakThoughtsStoriesDockIcon,
   html body [data-sak-index-only="1"],
   html body :is(#facebookVideoIcon,#shipIcon_new,#sakTitanicShipLauncher,#sakCreativeIcon,#castleStoriesIndexCard,#sakThoughtsStoriesDockIcon)[data-sak-index-only="1"]{
    display:none!important;visibility:hidden!important;opacity:0!important;pointer-events:none!important;
    width:0!important;height:0!important;min-width:0!important;min-height:0!important;
    margin:0!important;padding:0!important;border:0!important;overflow:hidden!important;flex:0 0 0!important
   }
  `;
  (document.head||document.documentElement).appendChild(style);
 }
 function host(){
  ensureDockStyle();
  let dock=$(DOCK_ID);
  if(!dock){
   dock=document.createElement('div');
   dock.id=DOCK_ID;
   dock.setAttribute('role','group');
   dock.setAttribute('aria-label','أيقونات الموقع | Website icons');
   dock.classList.add('sakaker-main-menu-collapsed');
   document.body.appendChild(dock);
  }else if(!dock.classList.contains('sakaker-main-menu-open')){
   dock.classList.add('sakaker-main-menu-collapsed');
  }
  return dock;
 }
 function insideExcludedLayer(node){
  return !!node.closest('#loginOverlay,dialog,[role="dialog"],#sakVideoLibraryPageOverlay,#sakLearningModal,#sakEntertainmentStationRuntime');
 }
 function normalizeDockNode(node){
  const target=node.closest('.sakaker-utility-slot')||node;
  // Only write changed declarations; repeated remove/set operations wake the
  // legacy layout observers and can disturb an already-focused launcher.
  for(const [property,value] of Object.entries({
   position:'relative',inset:'auto',transform:'none',translate:'none',margin:'0px'
  })){
   if(target.style.getPropertyValue(property)!==value||target.style.getPropertyPriority(property)!=='important'){
    target.style.setProperty(property,value,'important');
   }
  }
  return target;
 }
 const storyBookIcon=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="52" height="52" aria-hidden="true" focusable="false">
   <defs>
    <linearGradient id="sakTalePaper" x2="0" y2="1"><stop stop-color="#fffef2"/><stop offset="1" stop-color="#ffcf78"/></linearGradient>
   </defs>
   <circle cx="32" cy="31" r="29" fill="#073737" stroke="#eebf62" stroke-width="1.5"/>
   <path fill="#ffd673" d="M36 6a11 11 0 1 0 9 16A12 12 0 0 1 36 6Z"/>
   <path fill="#fff4bc" d="m16 14 1.5 4.5L22 20l-4.5 1.5L16 26l-1.5-4.5L10 20l4.5-1.5ZM47 10l1.4 4.6L53 16l-4.6 1.4L47 22l-1.4-4.6L41 16l4.6-1.4Z"/>
   <path fill="#049a80" stroke="#ffcc69" stroke-width="2" stroke-linejoin="round" d="M4 31q15-1 28 9 13-10 28-9v22q-14-3-28 5-14-8-28-5Z"/>
   <path fill="url(#sakTalePaper)" stroke="#603b1b" stroke-linejoin="round" d="M32 35Q22 26 8 27v21q13-1 24 7 11-8 24-7V27q-14-1-24 8v20Z"/>
   <path fill="none" stroke="#956136" stroke-linecap="round" stroke-width="1.6" d="M13 34q7 0 14 5m-14 1q7 0 14 5m10-6q7-5 14-5m-14 11q7-5 14-5"/>
   <path fill="#b62942" d="M42 47l6-2v13l-3-2-3 4Z"/>
  </svg>`;
 function ensureRestoredLaunchers(dock){
  if(document.body.classList.contains('locked'))return;
  const en=isEn();
  for(const [id,key,mark,ar,english] of [
   ['sakThoughtsStoriesLauncher','thoughtsStories',null,'خواطر وقصص','Thoughts & Stories'],
   ['sakVisitorPostsDockLauncher','visitorPosts','🕊️','مشاركات الزوار','Visitor Posts']
  ]){
   let button=$(id);
   if(!button){
    button=document.createElement('button');
    button.id=id;button.type='button';
    button.className='sak-ostrich-icon sakaker-dock-entry';
    button.dataset.sakakerDockKey=key;
    if(key==='thoughtsStories'){
     button.innerHTML=storyBookIcon;
    }else{
     const art=document.createElement('span');art.className='sak-ostrich-art';art.setAttribute('aria-hidden','true');art.textContent=mark;
     const label=document.createElement('span');label.className='sak-ostrich-name';
     button.append(art,label);
    }
    button.addEventListener('click',()=>run(key));
   }
   const label=en?english:ar;
   const name=button.querySelector('.sak-ostrich-name');
   if(name && name.textContent!==label)name.textContent=label;
   if(key!=='thoughtsStories')button.title=label;
   button.setAttribute('aria-label',label);
   if(button.parentElement!==dock)dock.appendChild(button);
  }
 }
 function collectDock(){
  if(!document.body)return;
  $('sakakerMainIconsToggle')?.remove();
  const dock=host();
  ensureRestoredLaunchers(dock);
  for(const selector of dockSelectors){
   document.querySelectorAll(selector).forEach(node=>{
    if(!node.isConnected||insideExcludedLayer(node))return;
    const target=normalizeDockNode(node);
    const active=document.activeElement;
    const preserveFocus=active instanceof HTMLElement&&(active===target||target.contains(active));
    if(target!==dock&&target.parentElement!==dock){
     dock.appendChild(target);
     if(preserveFocus)requestAnimationFrame(()=>{if(active.isConnected)active.focus({preventScroll:true})});
    }
   });
  }
  document.querySelectorAll('#sakakerUtilityDock').forEach(wrapper=>{
   if(wrapper===dock||insideExcludedLayer(wrapper))return;
   [...wrapper.children].forEach(child=>{
    if(dockSelectors.some(selector=>child.matches?.(selector)||child.querySelector?.(selector))){
     const target=normalizeDockNode(child);
     const active=document.activeElement;
     const preserveFocus=active instanceof HTMLElement&&(active===target||target.contains(active));
     if(target.parentElement!==dock){
      dock.appendChild(target);
      if(preserveFocus)requestAnimationFrame(()=>{if(active.isConnected)active.focus({preventScroll:true})});
     }
    }
   });
   if(!wrapper.children.length)wrapper.remove();
  });
  indexOnlySelectors.forEach(selector=>document.querySelectorAll(selector).forEach(node=>{
   (node.closest('.sakaker-utility-slot')||node).dataset.sakIndexOnly='1';
  }));
  // Remove abandoned empty slots only before the unified dock becomes
  // interactive; afterwards its actual tiles and controls retain identity.
  if(!dock.dataset.sakDockSlotsReady){
   dock.querySelectorAll('.sakaker-utility-slot:empty').forEach(slot=>slot.remove());
   dock.dataset.sakDockSlotsReady='1';
  }
  // Keep keyboard order identical to the first two visible tiles.
  const leading=[$('sakAcademyLauncher'),$('sakakerAIToolsLauncher')];
  let cursor=dock.firstElementChild;
  for(const node of leading){
   if(!node||node.parentElement!==dock)continue;
   if(cursor?.id==='sakakerDockCloseButton')cursor=cursor.nextElementSibling;
   if(cursor!==node)dock.insertBefore(node,cursor);
   cursor=node.nextElementSibling;
  }
  // Keep the hidden chat target for the Castle Index and reuse its dock position.
  const chat=$('sakChatIcon');
  const slot=chat?.closest('.sakaker-utility-slot')||chat;
  const stories=$('sakThoughtsStoriesLauncher');
  if(stories && slot?.parentElement===dock && stories.nextElementSibling!==slot){
   dock.insertBefore(stories,slot);
  }
  styleDockLabels(dock);
 }
 function styleDockLabels(dock){
  const labels=[
   ['#sakakerBusinessIcon',isEn()?'Sakaker Business':'سكاكر بزنس'],
   ['#sakNewsLaunch',isEn()?'Site News':'أخبار الموقع'],
   ['#emeraldLibraryButton',isEn()?'Video Library':'مكتبة الفيديو'],
   ['#sakShoppingIcon',isEn()?'Shopping & offers':'التسوق والعروض']
  ];
  for(const [selector,label] of labels){
   const node=dock.querySelector(selector);
   if(node){node.setAttribute('aria-label',label);node.title=label}
  }
 }
 // Keep the New Year countdown under the visitor counter without restarting it.
 function ensureNewYearCorner(){
  const card=$('sakNewYearCountdown');
  if(!card)return;
  let host=$('sakNewYearCorner');
  if(!host){
   host=document.createElement('div');host.id='sakNewYearCorner';
   document.body.append(host);
  }
  if(card.parentElement!==host)host.append(card);
 }

 function syncAcademyCountdownCorner(){
  const dock=$('sakakerBottomTimeDock'),logo=$('loginCopyright'),newYear=$('sakNewYearCorner'),counter=$('sakakerVisitorCounter');
  const nodes=[dock,logo,newYear,counter].filter(Boolean);
  if(nodes.length!==bottomCornerNodes.length||nodes.some((node,i)=>node!==bottomCornerNodes[i])){
   bottomCornerResize?.disconnect();bottomCornerNodes=nodes;
   if(nodes.length&&typeof ResizeObserver==='function'){
    bottomCornerResize=new ResizeObserver(syncAcademyCountdownCorner);nodes.forEach(node=>bottomCornerResize.observe(node));
   }
  }
  if(document.body.classList.contains('locked')){
   document.body.style.removeProperty('--sak-academy-countdown-bottom');return;
  }
  const set=(node,name,value)=>{if(node&&node.style.getPropertyValue(name)!==value)node.style.setProperty(name,value)};
  const logoRect=logo?.getBoundingClientRect();
  const clearance=logoRect?.height?Math.ceil(innerHeight-logoRect.top+5):28;
  set(dock,'--sak-logo-clearance',clearance+'px');
  const pair=newYear?.getBoundingClientRect();
  if(!pair?.height){
   // Before the countdown mounts, keep the launchers clear of the original clock dock.
   const original=dock?.getBoundingClientRect();
   if(original?.height)set(document.body,'--sak-academy-countdown-bottom',Math.ceil(innerHeight-original.top+6)+'px');
   return;
  }
  const raised=logoRect?.width&&pair.left<logoRect.right+5;
  set(newYear,'--sak-pair-bottom',raised?clearance+'px':'max(4px,env(safe-area-inset-bottom))');
  const rowBottom=Math.ceil(innerHeight-newYear.getBoundingClientRect().top+6);
  set(counter,'--sak-visitor-newyear-bottom',rowBottom+'px');
  set(document.body,'--sak-academy-countdown-bottom',Math.max(clearance,rowBottom)+'px');
 }
 function retireSiteRatingLauncher(){
  document.querySelectorAll('#sakSiteRatingLauncher').forEach(node=>node.remove());
  $('sak-site-rating-launcher-style')?.remove();
  syncAcademyCountdownCorner();
 }
 function ensureExternalPlacement(){
  const live=$('liveFlasher'),top=$('sakakerTopCenterActions');
  if(live&&!insideExcludedLayer(live)){
   if(top&&live.parentElement!==top)top.insertBefore(live,top.firstChild);
   else if(!top&&live.parentElement!==document.body)document.body.appendChild(live);
  }
  const business=$('sakBusinessGoldAnchor'),button=$('sakakerBusinessIcon');
  if(top&&business&&button&&!insideExcludedLayer(business)){
   if(button.parentElement!==business)business.appendChild(button);
   if(business.parentElement!==top)top.appendChild(business);
   const label=isEn()?'Sakaker Business':'سكاكر بزنس';
   if(button.getAttribute('aria-label')!==label)button.setAttribute('aria-label',label);
   if(button.title!==label)button.title=label;
  }
 }
 function normalizeDuplicateIds(){
  const seen=new Map();
  document.querySelectorAll('style[id],script[id]').forEach(node=>{
   const base=node.id;
   if(!base)return;
   const count=seen.get(base)||0;
   seen.set(base,count+1);
   if(count>0&&!node.dataset.sakDedupedId){
    node.dataset.sakDedupedId=base;
    node.id=base+'--duplicate-'+count;
   }
  });
 }

 const aiTools=[
  {ar:'شات جي بي تي',en:'ChatGPT',url:'https://chatgpt.com/',mark:'✳'},
  {ar:'جيميني',en:'Gemini',url:'https://gemini.google.com/',mark:'✦'},
  {ar:'كلود',en:'Claude',url:'https://claude.ai/',mark:'✴'},
  {ar:'كوبايلوت',en:'Copilot',url:'https://copilot.microsoft.com/',mark:'◈'},
  {ar:'ديب سيك',en:'DeepSeek',url:'https://chat.deepseek.com/',mark:'深'},
  {ar:'غروك',en:'Grok',url:'https://grok.com/',mark:'𝕏'},
  {ar:'بيربلكسيتي',en:'Perplexity',url:'https://www.perplexity.ai/',mark:'⌕'},
  {ar:'ميتا AI',en:'Meta AI',url:'https://www.meta.ai/',mark:'∞'},
  {ar:'نوتبوك إل إم',en:'NotebookLM',url:'https://notebooklm.google.com/',mark:'▤'}
 ];
 function ensureAITools(){
  let tile=$('sakakerAIToolsLauncher');
  if(!tile){
   tile=document.createElement('button');
   tile.id='sakakerAIToolsLauncher';
   tile.type='button';
   tile.className='sakaker-ai-tools-launcher';
   tile.setAttribute('aria-haspopup','dialog');
   tile.addEventListener('click',openAITools);
  }
  const en=isEn();
  if(!tile.querySelector('.sakaker-ai-tools-label')){
   tile.innerHTML='<span class="sakaker-ai-tools-symbol" aria-hidden="true">👤</span><span class="sakaker-ai-tools-label"></span>';
  }
  const tileLabel=tile.querySelector('.sakaker-ai-tools-label'),tileText=en?'AI World':'عالم الذكاء الاصطناعي';
  if(tileLabel.textContent!==tileText)tileLabel.textContent=tileText;
  tile.setAttribute('aria-label',en?'Open AI tools':'فتح أدوات الذكاء الاصطناعي');
  tile.title=en?'AI World':'عالم الذكاء الاصطناعي';
  tile.setAttribute('aria-expanded',String(!!$('sakakerAIToolsModal')?.classList.contains('is-open')));
  const dock=host();
  if(tile.parentElement!==dock)dock.appendChild(tile);
  if(!$('sakaker-ai-tools-style')){
   const style=document.createElement('style');
   style.id='sakaker-ai-tools-style';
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
  let modal=$('sakakerAIToolsModal');
  if(!modal){
   modal=document.createElement('div');
   modal.id='sakakerAIToolsModal';
   modal.setAttribute('aria-hidden','true');
   modal.innerHTML='<section class="sakaker-ai-tools-panel" role="dialog" aria-modal="true" aria-labelledby="sakakerAIToolsTitle"><div class="sakaker-ai-tools-head"><h2 id="sakakerAIToolsTitle"></h2><button class="sakaker-ai-tools-close" type="button">×</button></div><p class="sakaker-ai-tools-note"></p><div class="sakaker-ai-tools-grid"></div></section>';
   modal.addEventListener('click',event=>{
    if(event.target===modal||event.target.closest('.sakaker-ai-tools-close'))closeAITools();
   });
   modal.addEventListener('keydown',event=>{
    if(event.key!=='Tab')return;
    const focusable=[...modal.querySelectorAll('button,a[href]')];
    if(!focusable.length)return;
    const first=focusable[0],last=focusable.at(-1);
    if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
    else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
   });
   document.body.appendChild(modal);
  }
  const dir=en?'ltr':'rtl';
  if(modal.dir!==dir)modal.dir=dir;
  const heading=modal.querySelector('#sakakerAIToolsTitle'),note=modal.querySelector('.sakaker-ai-tools-note');
  const headingText=en?'AI World':'عالم الذكاء الاصطناعي',noteText=en
   ?'Choose an official AI service. Some services may require an account or subscription.'
   :'اختر الأداة من موقعها الرسمي. قد تتطلب بعض الخدمات حساباً أو اشتراكاً.';
  if(heading.textContent!==headingText)heading.textContent=headingText;
  if(note.textContent!==noteText)note.textContent=noteText;
  const closeButton=modal.querySelector('.sakaker-ai-tools-close'),closeLabel=en?'Close':'إغلاق';
  if(closeButton.getAttribute('aria-label')!==closeLabel)closeButton.setAttribute('aria-label',closeLabel);
  const grid=modal.querySelector('.sakaker-ai-tools-grid');
  const gridLang=en?'en':'ar';
  if(grid.dataset.sakLanguage===gridLang&&grid.childElementCount===aiTools.length)return;
  grid.dataset.sakLanguage=gridLang;
  grid.replaceChildren();
  aiTools.forEach(tool=>{
   const link=document.createElement('a');
   link.className='sakaker-ai-tool';
   link.href=tool.url;
   link.target='_blank';
   link.rel='noopener noreferrer';
   link.innerHTML='<span class="sakaker-ai-tool-mark">'+tool.mark+'</span><span>'+(en?tool.en:tool.ar)+'</span>';
   grid.appendChild(link);
  });
 }
 function openAITools(){
  ensureAITools();
  const modal=$('sakakerAIToolsModal'),tile=$('sakakerAIToolsLauncher');
  if(!modal)return false;
  aiReturnFocus=document.activeElement;
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden','false');
  tile?.setAttribute('aria-expanded','true');
  document.body.dataset.sakAiOldOverflow=document.body.style.overflow;
  document.body.style.overflow='hidden';
  requestAnimationFrame(()=>modal.querySelector('.sakaker-ai-tools-close')?.focus());
  return true;
 }
 function closeAITools(){
  const modal=$('sakakerAIToolsModal'),tile=$('sakakerAIToolsLauncher');
  if(!modal)return;
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden','true');
  tile?.setAttribute('aria-expanded','false');
  document.body.style.overflow=document.body.dataset.sakAiOldOverflow||'';
  delete document.body.dataset.sakAiOldOverflow;
  if(aiReturnFocus instanceof HTMLElement)aiReturnFocus.focus();
  aiReturnFocus=null;
 }

 function refresh(){
  refreshQueued=false;
  ensureAITools();
  collectDock();
  ensureNewYearCorner();
  retireSiteRatingLauncher();
  ensureExternalPlacement();
  ensureLiveControls();
  normalizeDuplicateIds();
 }
 function scheduleRefresh(){
  if(refreshQueued||document.hidden)return;
  refreshQueued=true;
  requestAnimationFrame(refresh);
 }
 function relevant(node){
  if(!node||node.nodeType!==1)return false;
  const selector=[
   `#${DOCK_ID}`,'#sakakerTopCenterActions','#livePopup','#closePopup','#loginLiveChannelsButton',
   ...dockSelectors,...indexOnlySelectors,
   '#sakBusinessGoldAnchor','#sakakerBusinessIcon','#liveFlasher','#sakSecondStreamCorner','#sakakerAIToolsLauncher','#sakAcademyLauncher','#sakSiteRatingLauncher','#sakakerBottomTimeDock','#sakBottomHolidayCountdowns','#sakNewYearCountdown','#sakNewYearCorner','#loginCopyright','#sakakerVisitorCounter','style[id]','script[id]'
  ].join(',');
  try{return node.matches(selector)||!!node.querySelector(selector)}catch(_){return false}
 }
 function start(){
  // The visible native media button handles keyboard activation; no legacy dock keyboard bridge.
  refresh();
  const observer=new MutationObserver(records=>{
   if(records.some(record=>
    record.target?.id===DOCK_ID||
    [...record.addedNodes,...record.removedNodes].some(relevant)
   ))scheduleRefresh();
  });
  observer.observe(document.body,{childList:true,subtree:true});
  new MutationObserver(()=>scheduleRefresh()).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  let wasLocked=document.body.classList.contains('locked');
  new MutationObserver(()=>{
   const locked=document.body.classList.contains('locked');
   if(locked!==wasLocked){wasLocked=locked;scheduleRefresh()}
  }).observe(document.body,{attributes:true,attributeFilter:['class']});
  document.addEventListener('click',event=>{
   if(event.target.closest?.('#siteLangToggle'))setTimeout(scheduleRefresh,60);
  },true);
  document.addEventListener('keydown',event=>{
   if(event.key==='Escape'&&$('sakakerAIToolsModal')?.classList.contains('is-open')){
    event.preventDefault();
    closeAITools();
   }
  },true);
  addEventListener('pageshow',scheduleRefresh);
  addEventListener('resize',syncAcademyCountdownCorner,{passive:true});
  [200,700,1600,3200].forEach(delay=>setTimeout(scheduleRefresh,delay));
 }
 ensureDockStyle();
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});
 else start();
})();

