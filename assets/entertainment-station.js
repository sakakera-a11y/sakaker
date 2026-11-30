(()=>{'use strict';
if(window.__sakakerEntertainmentStationLoaded)return;
window.__sakakerEntertainmentStationLoaded=true;

const $=id=>document.getElementById(id);
let started=false;
let stationButton=null;
let chatTarget=null;
let chessLoading=false;
let settleTimer=0;

function en(){return document.documentElement.lang==='en'}
function unlocked(){return !!document.body&&!document.body.classList.contains('locked')}

function installStyle(){
  if($('sakEntertainmentRuntimeStyle'))return;
  const style=document.createElement('style');
  style.id='sakEntertainmentRuntimeStyle';
  style.textContent=`
    body:not(.locked) [data-sak-entertainment-grouped="1"],
    body:not(.locked) .sakaker-utility-slot[data-sak-entertainment-hidden="1"],
    body:not(.locked) #sakakerAllIconsDock .sakaker-utility-slot[data-sakaker-util="siteBackground"],
    body:not(.locked) #sakSiteBackgroundBtn,
    body:not(.locked) #sakSeaSoundButton,
    body:not(.locked) #bird-sound-btn,
    body:not(.locked) #sakakerBirdSoundBtn{
      display:none!important;visibility:hidden!important;opacity:0!important;pointer-events:none!important;
    }
    body:not(.locked) #sakakerAllIconsDock .sakaker-utility-slot:empty{
      display:none!important;flex:0 0 0!important;width:0!important;min-width:0!important;max-width:0!important;
      height:0!important;min-height:0!important;max-height:0!important;margin:0!important;padding:0!important;overflow:hidden!important;
    }
    body:not(.locked) #sakakerAllIconsDock .sakaker-utility-slot[data-sak-entertainment-hidden="1"],
    body:not(.locked) #sakakerAllIconsDock .sakaker-utility-slot[data-sakaker-util="siteBackground"]{
      flex:0 0 0!important;width:0!important;min-width:0!important;max-width:0!important;
      height:0!important;min-height:0!important;max-height:0!important;margin:0!important;padding:0!important;overflow:hidden!important;
    }
    #sakEntertainmentStationRuntime[hidden]{display:none!important}
    #sakEntertainmentStationRuntime{
      position:fixed!important;inset:0!important;z-index:2147483647!important;
      display:flex;align-items:center;justify-content:center;
      padding: max(10px,env(safe-area-inset-top)) max(10px,env(safe-area-inset-right))
               max(10px,env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left));
      overflow:auto;overscroll-behavior:contain;touch-action:pan-y;
      box-sizing:border-box;background:rgba(0,9,15,.84);
      backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);
      font-family:Tajawal,Tahoma,Arial,sans-serif;color:#effff8;
    }
    #sakEntertainmentStationRuntime *{box-sizing:border-box}
    #sakEntertainmentStationRuntime .sak-ent-panel{
      width:min(880px,100%);max-width:100%;
      max-height:calc(100vh - 20px);max-height:calc(100dvh - 20px);
      overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain;
      -webkit-overflow-scrolling:touch;scrollbar-gutter:stable;
      padding:clamp(12px,2.2vw,22px);border:1px solid rgba(164,255,222,.78);
      border-radius:clamp(16px,2.5vw,24px);
      background:linear-gradient(145deg,rgba(4,40,45,.98),rgba(4,15,29,.99) 62%,rgba(66,43,11,.96));
      box-shadow:0 0 18px rgba(84,255,216,.58),0 0 42px rgba(255,211,84,.20);
      margin:auto;
    }
    #sakEntertainmentStationRuntime .sak-ent-head{
      position:sticky;top:0;z-index:2;display:flex;align-items:center;
      justify-content:space-between;gap:12px;margin:0 0 16px;padding:2px 0 10px;
      background:linear-gradient(180deg,rgba(4,32,37,.98),rgba(4,32,37,.90));
    }
    #sakEntertainmentStationRuntime h2{
      margin:0;color:#eafff6;font-size:clamp(18px,3vw,27px);
      line-height:1.35;text-shadow:0 0 10px rgba(101,255,220,.72);
    }
    #sakEntertainmentCloseRuntime{
      flex:0 0 44px;width:44px;height:44px;min-width:44px;min-height:44px;
      border-radius:50%;border:1px solid #ffe28a;background:rgba(35,15,11,.92);
      color:#fff;font-size:25px;cursor:pointer;touch-action:manipulation;
    }
    #sakEntertainmentGridRuntime{
      display:grid;grid-template-columns:repeat(4,minmax(0,1fr));
      gap:clamp(8px,1.5vw,14px);align-items:stretch;
    }
    #sakEntertainmentGridRuntime .sak-ent-item{
      min-width:0;min-height:112px;border:1px solid rgba(152,255,225,.60);
      border-radius:18px;background:linear-gradient(145deg,rgba(0,82,77,.82),rgba(7,29,45,.96));
      color:#fff;cursor:pointer;padding:clamp(10px,1.5vw,16px);
      display:flex;align-items:center;justify-content:center;gap:10px;flex-direction:column;
      text-align:center;white-space:normal;overflow-wrap:anywhere;
      font:800 clamp(13px,1.35vw,16px)/1.35 Tajawal,Tahoma,Arial,sans-serif;
      box-shadow:inset 0 1px 0 rgba(255,255,255,.16),0 0 13px rgba(63,255,217,.22);
      touch-action:manipulation; -webkit-tap-highlight-color:transparent;
    }
    #sakEntertainmentGridRuntime .sak-ent-symbol{font-size:clamp(27px,3vw,36px);line-height:1}
    #sakEntertainmentGridRuntime .sak-ent-item:hover,
    #sakEntertainmentGridRuntime .sak-ent-item:focus-visible{
      filter:brightness(1.12);outline:2px solid #ffe99e;outline-offset:2px;
    }
    @media(max-width:900px){
      #sakEntertainmentGridRuntime{grid-template-columns:repeat(3,minmax(0,1fr))}
    }
    @media(max-width:620px){
      #sakEntertainmentStationRuntime{align-items:flex-start;padding:7px}
      #sakEntertainmentStationRuntime .sak-ent-panel{
        width:100%;max-height:calc(100vh - 14px);max-height:calc(100dvh - 14px);
        padding:12px;border-radius:18px;
      }
      #sakEntertainmentGridRuntime{grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
      #sakEntertainmentGridRuntime .sak-ent-item{min-height:88px;border-radius:14px}
    }
    @media(max-width:360px){
      #sakEntertainmentGridRuntime{grid-template-columns:1fr}
      #sakEntertainmentGridRuntime .sak-ent-item{min-height:64px;flex-direction:row;justify-content:flex-start;text-align:start}
    }
    @media(max-height:520px) and (orientation:landscape){
      #sakEntertainmentStationRuntime{align-items:flex-start;padding:5px}
      #sakEntertainmentStationRuntime .sak-ent-panel{
        max-height:calc(100vh - 10px);max-height:calc(100dvh - 10px);
        padding:9px 12px;border-radius:14px;
      }
      #sakEntertainmentStationRuntime .sak-ent-head{margin-bottom:7px;padding-bottom:5px}
      #sakEntertainmentGridRuntime{grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
      #sakEntertainmentGridRuntime .sak-ent-item{min-height:62px;flex-direction:row;justify-content:flex-start;text-align:start;padding:8px}
      #sakEntertainmentGridRuntime .sak-ent-symbol{font-size:25px}
    }
    /* Music player: fit the actual phone viewport in both orientations. */
    html body #sakMusicPlayer{
      position:fixed!important;inset:0!important;
      width:100vw!important;width:100dvw!important;
      max-width:100vw!important;max-width:100dvw!important;
      max-height:100vh!important;max-height:100dvh!important;
      box-sizing:border-box!important;overflow-x:hidden!important;overflow-y:auto!important;
      overscroll-behavior:contain!important;-webkit-overflow-scrolling:touch!important;
      padding:max(8px,env(safe-area-inset-top)) max(8px,env(safe-area-inset-right))
              max(8px,env(safe-area-inset-bottom)) max(8px,env(safe-area-inset-left))!important;
    }
    html body #sakMusicPlayer .sak-music-box{
      width:min(100%,1100px)!important;min-width:0!important;max-width:100%!important;
      max-height:calc(100dvh - 16px)!important;overflow-x:hidden!important;overflow-y:auto!important;
      margin-inline:auto!important;box-sizing:border-box!important;
    }
    html body #sakMusicPlayer .sak-music-box *{max-width:100%;box-sizing:border-box}
    /* Glass instrument controls with a clear pink pressed glow. */
    html body #sakMusicPlayer :is(button,[role="button"],.key,.piano-key,.music-key,.note-key,[data-note]){
      position:relative!important;isolation:isolate;
      border:1px solid rgba(255,190,231,.58)!important;
      border-radius:12px!important;
      background:linear-gradient(145deg,rgba(255,255,255,.22),rgba(255,255,255,.07) 48%,rgba(38,20,48,.30))!important;
      color:#fff7fd!important;
      box-shadow:inset 0 1px 0 rgba(255,255,255,.34),inset 0 -1px 0 rgba(255,145,215,.12),
                 0 4px 14px rgba(8,8,25,.24),0 0 9px rgba(255,137,210,.12)!important;
      backdrop-filter:blur(12px) saturate(145%)!important;
      -webkit-backdrop-filter:blur(12px) saturate(145%)!important;
      transition:background .12s ease,box-shadow .12s ease,border-color .12s ease,transform .12s ease!important;
      -webkit-tap-highlight-color:transparent;
      touch-action:manipulation;
    }
    html body #sakMusicPlayer :is(button,[role="button"],.key,.piano-key,.music-key,.note-key,[data-note]):is(:active,[aria-pressed="true"],.active,.selected){
      border-color:rgba(255,153,218,.98)!important;
      background:linear-gradient(145deg,rgba(255,191,232,.68),rgba(255,77,177,.42) 55%,rgba(126,37,111,.52))!important;
      color:#fff!important;
      box-shadow:inset 0 0 13px rgba(255,255,255,.26),0 0 10px rgba(255,104,195,.92),
                 0 0 24px rgba(255,55,169,.72)!important;
      transform:translateY(1px) scale(.985)!important;
    }
    html body #sakMusicPlayer :is(button,[role="button"],.key,.piano-key,.music-key,.note-key,[data-note]):focus-visible{
      outline:2px solid #ff9bd8!important;outline-offset:2px!important;
      box-shadow:0 0 0 3px rgba(255,105,190,.22),0 0 18px rgba(255,105,190,.55)!important;
    }
    @media(hover:hover){
      html body #sakMusicPlayer :is(button,[role="button"],.key,.piano-key,.music-key,.note-key,[data-note]):hover{
        border-color:rgba(255,190,231,.9)!important;
        box-shadow:inset 0 1px 0 rgba(255,255,255,.42),0 0 15px rgba(255,125,204,.34)!important;
      }
    }
    html body #sakMusicPlayer iframe,html body #sakMusicPlayer video,html body #sakMusicPlayer canvas{
      max-width:100%!important;
    }
    @media(orientation:landscape) and (max-height:600px){
      html body #sakMusicPlayer{
        align-items:flex-start!important;justify-content:center!important;
        padding:4px max(8px,env(safe-area-inset-right)) 4px max(8px,env(safe-area-inset-left))!important;
      }
      html body #sakMusicPlayer .sak-music-box{
        width:min(96vw,1100px)!important;max-height:calc(100dvh - 8px)!important;
        margin-block:0!important;padding:clamp(6px,1.5vh,12px)!important;
      }
      html body #sakMusicPlayer .sak-music-box :is(button,input,select){
        min-height:34px;
      }
    }
    html body #sakakerAllIconsDock #sakEmeraldChessIcon,
    html body #sakEmeraldChessIcon{
      position:relative!important;inset:auto!important;flex:0 0 clamp(54px,7vw,76px)!important;
      width:clamp(54px,7vw,76px)!important;min-width:0!important;max-width:90px!important;
      min-height:60px!important;height:auto!important;margin:0!important;padding:3px!important;
      display:flex!important;align-items:center!important;justify-content:center!important;
      flex-direction:column!important;gap:2px!important;overflow:visible!important;
      background:transparent!important;box-shadow:none!important;transform:none!important;
      cursor:pointer!important;pointer-events:auto!important;touch-action:manipulation!important;
    }
    #sakEmeraldChessIcon svg,#sakEmeraldChessIcon img{
      display:block;width:clamp(44px,5vw,66px);height:auto;max-height:54px;
      object-fit:contain;overflow:visible;filter:drop-shadow(0 0 7px #a6ffdd);
    }
    #sakEmeraldChessIcon small{
      display:block;max-width:100%;text-align:center;white-space:normal!important;
      overflow-wrap:anywhere;font:700 clamp(8px,.85vw,11px)/1.2 Tajawal,Tahoma,Arial,sans-serif;
      color:#d0ffec;text-shadow:0 0 7px #00dfab;
    }
    #sakEmeraldChessIcon:focus-visible{outline:2px solid #ffe399!important;outline-offset:3px;border-radius:10px!important}
    @media(prefers-reduced-motion:reduce){
      #sakEmeraldChessIcon svg,#sakEmeraldChessIcon img{animation:none!important}
    }
  `;
  document.head.appendChild(style);
}

function findChatLauncher(){
  const ids=['sakChatIcon','chatIcon','chatBtn','chatButton','openChatBtn','chatToggle','sakakerChatIcon','onlineChatIcon','onlineViewerIcon'];
  for(const id of ids){const el=$(id);if(el&&!el.closest('#sakEntertainmentStationRuntime,#loginOverlay'))return el;}
  const root=$('sakakerAllIconsDock')||document;
  return [...root.querySelectorAll('button,a,[role="button"],.launcher,.icon-card,[title],[aria-label]')].find(el=>{
    if(el===stationButton||el.closest('#sakEntertainmentStationRuntime,#loginOverlay'))return false;
    const meta=((el.id||'')+' '+(typeof el.className==='string'?el.className:'')+' '+(el.getAttribute('aria-label')||'')+' '+(el.getAttribute('title')||'')+' '+(el.textContent||'')).replace(/\s+/g,' ').trim();
    return /(^|\s|[-_])(chat|الشات|الدردشة|دردشة)(\s|$|[-_])/i.test(meta);
  })||null;
}

function groupOne(el){
  if(!el||el===stationButton||el.closest('#sakEntertainmentStationRuntime'))return;
  el.dataset.sakEntertainmentGrouped='1';
  const slot=el.closest('.sakaker-utility-slot');
  if(slot)slot.dataset.sakEntertainmentHidden='1';
}

function groupLaunchers(){
  if(!unlocked())return;
  ['emOpenBtn','sakCreativeIcon','pongGame-btn'].forEach(id=>groupOne($(id)));
  chatTarget=findChatLauncher()||chatTarget;
  groupOne(chatTarget);
}

function compactDock(){
  if(!unlocked())return;
  const dock=$('sakakerAllIconsDock');
  if(!dock)return;

  const backgroundSlot=dock.querySelector('.sakaker-utility-slot[data-sakaker-util="siteBackground"]');
  if(backgroundSlot)backgroundSlot.dataset.sakEntertainmentHidden='1';

  dock.querySelectorAll('.sakaker-utility-slot').forEach(slot=>{
    if(slot.querySelector('[data-sak-entertainment-grouped="1"]'))slot.dataset.sakEntertainmentHidden='1';
    if(!slot.firstElementChild)slot.remove();
  });

  const station=$('sakEmeraldChessIcon');
  const businessSlot=dock.querySelector('.sakaker-utility-slot[data-sakaker-util="business"]');
  if(station)station.style.setProperty('order','0','important');
  if(businessSlot)businessSlot.style.setProperty('order','1','important');
}

function ensurePanel(){
  let modal=$('sakEntertainmentStationRuntime');
  if(modal)return modal;
  modal=document.createElement('div');
  modal.id='sakEntertainmentStationRuntime';
  modal.hidden=true;
  modal.setAttribute('role','dialog');
  modal.setAttribute('aria-modal','true');
  modal.innerHTML='<div class="sak-ent-panel"><div class="sak-ent-head"><h2 id="sakEntertainmentTitleRuntime"></h2><button id="sakEntertainmentCloseRuntime" type="button">×</button></div><div id="sakEntertainmentGridRuntime"><button class="sak-ent-item" type="button" data-action="music"><span class="sak-ent-symbol">🎹</span><span></span></button><button class="sak-ent-item" type="button" data-action="creative"><span class="sak-ent-symbol">🎨</span><span></span></button><button class="sak-ent-item" type="button" data-action="pong"><span class="sak-ent-symbol">🏓</span><span></span></button><button class="sak-ent-item" type="button" data-action="chat"><span class="sak-ent-symbol">💬</span><span></span></button><button class="sak-ent-item" type="button" data-action="chess"><span class="sak-ent-symbol">♞</span><span></span></button><button class="sak-ent-item" type="button" data-action="checkers"><span class="sak-ent-symbol">⚫</span><span></span></button><button class="sak-ent-item" type="button" data-action="snake"><span class="sak-ent-symbol">🐍</span><span></span></button></div></div>';
  document.body.appendChild(modal);
  $('sakEntertainmentCloseRuntime')?.addEventListener('click',closePanel);
  modal.addEventListener('click',e=>{if(e.target===modal)closePanel()});
  $('sakEntertainmentGridRuntime')?.addEventListener('click',e=>{const item=e.target.closest('.sak-ent-item');if(item)launch(item.dataset.action)});
  updateLanguage();
  return modal;
}

function updateLanguage(){
  const label=en()?'Entertainment Station':'المحطة الترفيهية';
  if(stationButton){
    stationButton.setAttribute('aria-label',label);stationButton.title=label;
    let small=stationButton.querySelector('small');
    if(!small){small=document.createElement('small');stationButton.appendChild(small)}
    small.textContent=label;
  }
  const modal=$('sakEntertainmentStationRuntime');if(!modal)return;
  modal.dir=en()?'ltr':'rtl';
  const title=$('sakEntertainmentTitleRuntime');if(title)title.textContent=label;
  const close=$('sakEntertainmentCloseRuntime');if(close){close.title=en()?'Close':'إغلاق';close.setAttribute('aria-label',close.title)}
  const names={music:en()?'Music Studio':'استديو الموسيقى',creative:en()?'Creative Studio':'الاستديو الإبداعي',pong:en()?'Pong Game':'لعبة البونج',chat:en()?'Chat':'الشات',chess:en()?'Chess Game':'لعبة الشطرنج',checkers:en()?'Checkers':'لعبة الداما',snake:en()?'Snake':'لعبة الثعبان'};
  modal.querySelectorAll('.sak-ent-item').forEach(item=>{const name=names[item.dataset.action]||'';const text=item.querySelector('span:last-child');if(text)text.textContent=name;item.title=name;item.setAttribute('aria-label',name)});
}

function fallbackGullMarkup(){
  return '<span aria-hidden="true" style="font-size:36px;line-height:1">🕊️</span><small></small>';
}

function ensureStationButton(){
  if(!unlocked())return null;
  const dock=$('sakakerAllIconsDock');if(!dock)return null;
  let current=$('sakEmeraldChessIcon');
  if(current&&current.dataset.sakRole!=='entertainment-station'){
    const replacement=current.cloneNode(true);
    current.replaceWith(replacement);
    current=replacement;
  }
  if(!current){
    current=document.createElement('button');current.id='sakEmeraldChessIcon';current.type='button';current.innerHTML=fallbackGullMarkup();dock.appendChild(current);
  }
  if(current.dataset.sakRole!=='entertainment-station'||!current.dataset.sakStationBound){
    current.dataset.sakRole='entertainment-station';
    current.dataset.sakStationBound='1';
    current.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();openPanel()});
  }
  stationButton=current;
  updateLanguage();
  return current;
}

function openPanel(){if(!unlocked())return;ensurePanel().hidden=false;document.body.style.overflow='hidden';setTimeout(()=>$('sakEntertainmentCloseRuntime')?.focus(),0)}
function closePanel(){const modal=$('sakEntertainmentStationRuntime');if(modal)modal.hidden=true;if(document.body)document.body.style.overflow='';stationButton?.focus()}

function clickTarget(target,arMsg,enMsg){
  if(target&&document.contains(target)){target.click();return true}
  alert(en()?enMsg:arMsg);return false;
}
async function openChess(){
  if(chessLoading)return;chessLoading=true;
  try{const module=await import('/assets/chess/chess-app.js?v=20260930-5');await module.openChess()}
  catch(_){alert(en()?'Chess could not load. Please check your connection and retry.':'تعذر تحميل الشطرنج. تحقق من الاتصال ثم أعد المحاولة.')}
  finally{chessLoading=false}
}
let castleGamesLoading=false,castleGamesPromise=null;
function loadCastleGames(){
  if(window.SakakerCastleGames)return Promise.resolve();
  if(castleGamesPromise)return castleGamesPromise;
  castleGamesPromise=new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='/assets/castle-games.js?v=20261125-3';
    script.async=true;
    script.onload=()=>window.SakakerCastleGames?resolve():reject(new Error('Game API was not registered'));
    script.onerror=()=>reject(new Error('Game script request failed'));
    document.head.appendChild(script);
  }).catch(error=>{castleGamesPromise=null;throw error});
  return castleGamesPromise;
}
async function openCastleGame(which){
  if(castleGamesLoading)return;castleGamesLoading=true;
  try{await loadCastleGames();const api=window.SakakerCastleGames;if(!api||typeof api[which]!=='function')throw Error('Game module unavailable');api[which]();}
  catch(error){console.error('[Sakaker Castle Games]',error);alert(en()?'The game could not load. Please refresh and try again.':'تعذر تحميل اللعبة. حدّث الصفحة ثم أعد المحاولة.')}
  finally{castleGamesLoading=false}
}
function launch(action){
  closePanel();
  if(action==='chess'){openChess();return}
  if(action==='checkers'){openCastleGame('openCheckers');return}
  if(action==='snake'){openCastleGame('openSnake');return}
  if(action==='music'){clickTarget($('emOpenBtn'),'استديو الموسيقى لم يكتمل تحميله بعد. أعد المحاولة بعد لحظة.','Music Studio is still loading. Try again in a moment.');return}
  if(action==='creative'){clickTarget($('sakCreativeIcon'),'الاستديو الإبداعي لم يكتمل تحميله بعد. أعد المحاولة بعد لحظة.','Creative Studio is still loading. Try again in a moment.');return}
  if(action==='pong'){clickTarget($('pongGame-btn'),'لعبة البونج لم تكتمل بعد. أعد المحاولة بعد لحظة.','Pong is still loading. Try again in a moment.');return}
  if(action==='chat'){chatTarget=findChatLauncher()||chatTarget;clickTarget(chatTarget,'الشات لم يكتمل تحميله بعد. أعد المحاولة بعد لحظة.','Chat is still loading. Try again in a moment.')}
}

function settle(){
  if(!unlocked())return;
  installStyle();
  ensureStationButton();
  ensurePanel();
  groupLaunchers();
  compactDock();
  updateLanguage();
}

function scheduleSettle(){
  if(!unlocked())return;
  clearTimeout(settleTimer);
  settleTimer=setTimeout(settle,50);
}

function start(){
  if(started||!unlocked())return;
  started=true;
  settle();
  [200,600,1200,2500,5000,9000].forEach(ms=>setTimeout(()=>{if(unlocked())settle()},ms));
  const bodyObserver=new MutationObserver(records=>{if(unlocked()&&records.some(r=>r.addedNodes.length))scheduleSettle()});
  bodyObserver.observe(document.body,{childList:true,subtree:true});
  new MutationObserver(()=>{if(unlocked()){updateLanguage();scheduleSettle()}}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('sakEntertainmentStationRuntime')?.hidden)closePanel()});
}

function waitForLogin(){
  if(!document.body){document.addEventListener('DOMContentLoaded',waitForLogin,{once:true});return;}
  if(unlocked()){start();return;}
  const authGate=new MutationObserver(()=>{
    if(unlocked()){
      authGate.disconnect();
      start();
    }
  });
  authGate.observe(document.body,{attributes:true,attributeFilter:['class']});
}

waitForLogin();
})();