(()=>{'use strict';
const STATIONS=[
 {ar:'إذاعة القرآن الكريم',en:'Holy Quran Radio',url:'https://radioplus.sba.sa/ar/live/4'},
 {ar:'إذاعة الرياض',en:'Riyadh Radio',url:'https://radioplus.sba.sa/ar/live/2'},
 {ar:'إذاعة جدة',en:'Jeddah Radio',url:'https://radioplus.sba.sa/ar/live/3'},
 {ar:'نداء الإسلام',en:'Call of Islam',url:'https://radioplus.sba.sa/ar/live/1'}
];
const CAIRO='https://stream.radiojar.com/8s5u5tpdtwzuv';
let livePreviousOverflow=null;
let legacyLiveClickHandler=null;
let legacyLiveKeyHandler=null;
let legacyLiveInstallTimer=0;
let registryLiveClickHandler=null;
let registryLiveKeyHandler=null;

function isEn(){return document.documentElement.lang==='en'}
function text(ar,en){return isEn()?en:ar}

function enhance(){
 const header=document.getElementById('sakRadioHeader');
 if(!header||document.getElementById('sakRadioFeatured'))return;
 const section=document.createElement('section');section.id='sakRadioFeatured';
 const title=document.createElement('div');title.className='sak-radio-featured-title';title.textContent=text('محطات مختارة','Featured stations');section.appendChild(title);
 const cairo=document.createElement('button');cairo.type='button';cairo.textContent=text('▶ إذاعة القرآن الكريم من القاهرة','▶ Cairo Quran Radio');cairo.addEventListener('click',async()=>{
   const audio=document.getElementById('sakRadioAudio');if(!audio)return;
   audio.src=CAIRO;audio.load();
   const name=document.getElementById('sakRadioNowName'),sub=document.getElementById('sakRadioNowSub');
   if(name)name.textContent=text('إذاعة القرآن الكريم من القاهرة','Cairo Quran Radio');
   if(sub)sub.textContent=text('بث مباشر · مصر','Live stream · Egypt');
   const external=document.getElementById('sakRadioOpenExternal');if(external){external.href='https://radioqurancairo.com/';external.style.display='inline-flex';external.textContent=text('الموقع','Station site')}
   try{await audio.play()}catch(_){}
 });section.appendChild(cairo);
 STATIONS.forEach(s=>{const a=document.createElement('a');a.href=s.url;a.target='_blank';a.rel='noopener noreferrer';a.textContent='↗ '+text(s.ar,s.en);section.appendChild(a)});
 const note=document.createElement('div');note.className='sak-radio-featured-note';note.textContent=text('محطات الهيئة السعودية للبث تُفتح من مصدرها الرسمي. ويمكنك البحث أدناه في دليل المحطات العالمي المتجدد.','Saudi Broadcasting Authority stations open at their official source. Search the refreshed worldwide directory below.');section.appendChild(note);
 const filters=document.getElementById('sakRadioFilterRow')||header.lastElementChild;
 (filters||header).insertAdjacentElement('afterend',section);
}

function pinRefreshStyles(){
 const link=[...document.querySelectorAll('link[rel="stylesheet"]')].find(node=>node.href.includes('live-media-refresh.css'));
 if(!link)return;
 const apply=()=>{
  let rules='';
  try{rules=[...link.sheet.cssRules].map(rule=>rule.cssText).join('\n')}catch(_){}
  if(!rules)return;
  let style=document.getElementById('sakLiveMediaPinnedStyle');
  if(!style){style=document.createElement('style');style.id='sakLiveMediaPinnedStyle'}
  if(style.textContent!==rules)style.textContent=rules;
  const host=document.body||document.head;
  if(style.parentElement!==host||host.lastElementChild!==style)host.appendChild(style);
 };
 if(link.sheet)apply();else link.addEventListener('load',apply,{once:true});
}

function enhanceGlobalChannelShortcuts(){
 const filters=document.getElementById('sakGlobalLiveFilters');
 if(!filters)return;
 filters.querySelectorAll('.sak-global-channel-shortcut').forEach(node=>node.remove());
 filters.dataset.sakNewsShortcuts='removed';
}

function installDockPlacementGuard(){
 const dock=document.getElementById('sakakerAllIconsDock');
 if(!dock||dock.dataset.sakPlacementGuard==='1')return;
 dock.dataset.sakPlacementGuard='1';
 const blocked=new Set(['liveFlasher','sakSecondStreamCorner','sakakerAIToolsLauncher','facebookVideoIcon','shipIcon_new','sakTitanicShipLauncher','sakCreativeIcon','castleStoriesIndexCard','sakThoughtsStoriesDockIcon']);
 const forbidden=node=>!!node&&node.nodeType===1&&(blocked.has(node.id)||[...blocked].some(id=>node.querySelector?.('#'+id)));
 const appendChild=dock.appendChild.bind(dock),insertBefore=dock.insertBefore.bind(dock),append=dock.append.bind(dock),prepend=dock.prepend.bind(dock);
 Object.defineProperties(dock,{
  appendChild:{configurable:true,value(node){return forbidden(node)?node:appendChild(node)}},
  insertBefore:{configurable:true,value(node,reference){return forbidden(node)?node:insertBefore(node,reference)}},
  append:{configurable:true,value(...nodes){return append(...nodes.filter(node=>!forbidden(node)))}},
  prepend:{configurable:true,value(...nodes){return prepend(...nodes.filter(node=>!forbidden(node)))} }
 });
}

function registryOwnsLive(){
 return !!(
  window.__sakMainDockRequestedIconsV16||
  window.__sakLiveDelegationV16||
  window.SakakerLauncherRegistry?.entries?.live
 );
}

function purgeGlobalEncyclopediaLeak(){
 const pattern=/الموسوع(?:ة|ه)\s+(?:العربية\s+)?العالمي(?:ة|ه)|the\s+arab\s+world\s+encyclopedia/i;
 const allowed='#sakDirectBooksShell,#sakBooksAppLayer,#sakCastleNewspaperDialog,#folderModal,#sakTextLibraryModal';
 try{
  const cache=localStorage.getItem('sakMainNewsCache')||'';
  if(pattern.test(cache))localStorage.removeItem('sakMainNewsCache');
 }catch(_){}
 document.querySelectorAll('.sak-global-channel-shortcut').forEach(node=>node.remove());
 document.querySelectorAll('#sakakerWorldNews a,#sakakerNewsSlot .sak-news-item,[class*="flash" i] a,[id*="flash" i] a,[class*="ticker" i] a,[id*="ticker" i] a,[class*="marquee" i] a,[id*="marquee" i] a,marquee a').forEach(node=>{
  if(node.closest(allowed))return;
  if(pattern.test(String(node.textContent||'').replace(/\s+/g,' ').trim()))node.remove();
 });
 const directCandidates=document.querySelectorAll('#sakakerWorldNews span,#sakMainNewsLink,#sakakerNewsSlot span,[class*="flash" i],[id*="flash" i],[class*="ticker" i],[id*="ticker" i],[class*="marquee" i],[id*="marquee" i],marquee');
 directCandidates.forEach(node=>{
  if(node.closest(allowed))return;
  const direct=[...node.childNodes].filter(child=>child.nodeType===Node.TEXT_NODE).map(child=>child.nodeValue||'').join(' ').replace(/\s+/g,' ').trim();
  if(direct&&pattern.test(direct))node.remove();
 });
 const world=document.getElementById('sakakerWorldNews');
 if(world&&pattern.test(String(world.innerText||'').replace(/\s+/g,' ').trim()))world.remove();
 const slot=document.getElementById('sakakerNewsSlot');
 if(slot&&pattern.test(String(slot.innerText||'').replace(/\s+/g,' ').trim()))slot.remove();
}

function setLiveOpen(open,event){
 if(event){
  event.preventDefault();
  event.stopPropagation();
  event.stopImmediatePropagation();
 }
 const popup=document.getElementById('livePopup');
 if(!popup){if(open)location.assign('/live.html');return false}
 const body=document.body;
 const launcher=document.getElementById('liveFlasher');
 const loginTrigger=document.getElementById('loginLiveChannelsButton');
 if(open){
  const globalPlayer=document.getElementById('sakGlobalPlayerOverlay');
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
  requestAnimationFrame(()=>document.getElementById('closePopup')?.focus());
 }else{
  popup.style.setProperty('display','none','important');
  popup.style.setProperty('visibility','hidden','important');
  popup.style.setProperty('opacity','0','important');
  popup.style.setProperty('pointer-events','none','important');
  popup.setAttribute('aria-hidden','true');
  body.classList.remove('sakaker-live-popup-open');
  if(livePreviousOverflow!==null){body.style.overflow=livePreviousOverflow;livePreviousOverflow=null}
  launcher?.setAttribute('aria-expanded','false');
  loginTrigger?.setAttribute('aria-expanded','false');
  purgeGlobalEncyclopediaLeak();
  requestAnimationFrame(purgeGlobalEncyclopediaLeak);
  if(event)launcher?.focus();
 }
 return true;
}

function toggleLivePopup(event){
 const popup=document.getElementById('livePopup');
 const open=!!popup&&popup.getAttribute('aria-hidden')==='false'&&document.body.classList.contains('sakaker-live-popup-open');
 return setLiveOpen(!open,event);
}
function closeLegacyLivePopup(event){return setLiveOpen(false,event)}

function removeLegacyLiveDelegation(){
 if(legacyLiveInstallTimer){
  clearTimeout(legacyLiveInstallTimer);
  legacyLiveInstallTimer=0;
 }
 if(legacyLiveClickHandler){
  document.removeEventListener('click',legacyLiveClickHandler,true);
  legacyLiveClickHandler=null;
 }
 if(legacyLiveKeyHandler){
  document.removeEventListener('keydown',legacyLiveKeyHandler,true);
  legacyLiveKeyHandler=null;
 }
 window.__sakLegacyLiveDelegationInstalled=false;
}

function installLegacyLiveDelegation(){
 if(registryOwnsLive()){
  removeLegacyLiveDelegation();
  return;
 }
 if(legacyLiveClickHandler)return;
 window.toggleLivePopup=toggleLivePopup;
 window.closeLivePopup=closeLegacyLivePopup;
 legacyLiveClickHandler=event=>{
  const target=event.target instanceof Element?event.target.closest('#liveFlasher,#loginLiveChannelsButton,#closePopup'):null;
  if(!target)return;
  if(target.id==='closePopup')setLiveOpen(false,event);else toggleLivePopup(event);
 };
 legacyLiveKeyHandler=event=>{
  if(event.key==='Escape'&&document.body.classList.contains('sakaker-live-popup-open'))setLiveOpen(false,event);
 };
 document.addEventListener('click',legacyLiveClickHandler,true);
 document.addEventListener('keydown',legacyLiveKeyHandler,true);
 window.__sakLegacyLiveDelegationInstalled=true;
}

function registryLiveTarget(event){
 const path=typeof event.composedPath==='function'?event.composedPath():[];
 const fromPath=path.find(node=>node instanceof Element&&node.matches?.('#liveFlasher,#loginLiveChannelsButton,#closePopup'));
 if(fromPath)return fromPath;
 return event.target instanceof Element?event.target.closest('#liveFlasher,#loginLiveChannelsButton,#closePopup'):null;
}

function installRegistryLiveBridge(){
 if(registryLiveClickHandler)return;
 registryLiveClickHandler=event=>{
  const target=registryLiveTarget(event);
  if(!target)return;
  event.preventDefault();
  event.stopPropagation();
  event.stopImmediatePropagation();
  if(target.id==='closePopup'){
   if(typeof window.closeLivePopup==='function')window.closeLivePopup();
   else setLiveOpen(false);
   return;
  }
  const registry=window.SakakerLauncherRegistry;
  if(!registry?.run||registry.run('live')===false)setLiveOpen(true);
 };
 registryLiveKeyHandler=event=>{
  if(event.key!=='Escape'||!document.body.classList.contains('sakaker-live-popup-open'))return;
  event.preventDefault();
  event.stopPropagation();
  event.stopImmediatePropagation();
  if(typeof window.closeLivePopup==='function')window.closeLivePopup();
  else setLiveOpen(false);
 };
 addEventListener('click',registryLiveClickHandler,true);
 addEventListener('keydown',registryLiveKeyHandler,true);
 window.__sakLiveRegistryWindowBridgeV1=true;
 window.SakakerLauncherRegistry?.refresh?.();
}

function reconcileLiveOwnership(){
 if(registryOwnsLive()){
  removeLegacyLiveDelegation();
  installRegistryLiveBridge();
  return;
 }
 if(legacyLiveClickHandler||legacyLiveInstallTimer)return;
 legacyLiveInstallTimer=setTimeout(()=>{
  legacyLiveInstallTimer=0;
  if(registryOwnsLive()){
   removeLegacyLiveDelegation();
   installRegistryLiveBridge();
  }else installLegacyLiveDelegation();
 },350);
}

function repairLauncherEdges(){
 installDockPlacementGuard();
 reconcileLiveOwnership();
 document.querySelectorAll('#castleStoriesIndexCard,#sakThoughtsStoriesDockIcon').forEach(node=>node.remove());
 ['facebookVideoIcon','shipIcon_new','sakTitanicShipLauncher','sakCreativeIcon'].forEach(id=>{
  const node=document.getElementById(id);if(!node)return;
  node.dataset.sakIndexOnly='1';
  ['display','visibility','opacity','pointer-events','width','height','min-width','min-height','margin','padding','border','overflow','flex'].forEach(property=>{
   const value=property==='display'?'none':property==='visibility'?'hidden':property==='opacity'?'0':property==='pointer-events'?'none':property==='overflow'?'hidden':property==='flex'?'0 0 0':'0';
   node.style.setProperty(property,value,'important');
  });
 });
 const close=document.getElementById('sakakerDockCloseButton');
 if(close){
  const styles={position:'relative',top:'auto',right:'auto',bottom:'auto',left:'auto',inset:'auto',transform:'none',gridColumn:'1 / -1',justifySelf:'end',alignSelf:'start',order:'-1000',margin:'0 0 8px auto',zIndex:'2147483647'};
  for(const [property,value] of Object.entries(styles))close.style.setProperty(property.replace(/[A-Z]/g,m=>'-'+m.toLowerCase()),value,'important');
 }
}

function boot(){
 const title=document.getElementById('sakGlobalLiveTitle');
 const label=text('راديو وتلفزيون القلعة','Castle Radio & TV');
 if(title&&title.textContent!==label)title.textContent=label;
 pinRefreshStyles();
 enhance();
 enhanceGlobalChannelShortcuts();
 purgeGlobalEncyclopediaLeak();
 repairLauncherEdges();
 const root=document.getElementById('liveVideosContainer');
 if(root&&!root.dataset.sakSeaStyleObserver){
   root.dataset.sakSeaStyleObserver='1';
   new MutationObserver(()=>{
    if(document.documentElement.lang!==window.__sakLiveLastLang){
     window.__sakLiveLastLang=document.documentElement.lang;
     const title=document.getElementById('sakGlobalLiveTitle');
     if(title)title.textContent=text('راديو وتلفزيون القلعة','Castle Radio & TV');
     const node=document.getElementById('sakRadioFeatured');
     if(node)node.remove();
     enhance();
    }
   }).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 }
}

// Site-only media must not consume the login page's main thread.
let scheduled=false;
function scheduleBoot(){
 if(document.body?.classList.contains('locked')||scheduled)return;
 scheduled=true;
 requestAnimationFrame(()=>{scheduled=false;if(!document.body.classList.contains('locked'))boot()});
}
new MutationObserver(scheduleBoot).observe(document.documentElement,{childList:true,subtree:true});
new MutationObserver(scheduleBoot).observe(document.body,{attributes:true,attributeFilter:['class']});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',scheduleBoot,{once:true});else scheduleBoot();
addEventListener('pageshow',scheduleBoot);
})();
