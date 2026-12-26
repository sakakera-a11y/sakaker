(()=>{'use strict';
if(window.__sakakerEntertainmentStationLoaded)return;
window.__sakakerEntertainmentStationLoaded=true;

const $=id=>document.getElementById(id);
let started=false;
let stationButton=null;

let chessLoading=false;
let settleTimer=0;

function en(){return document.documentElement.lang==='en'}
function unlocked(){return !!document.body&&!document.body.classList.contains('locked')}

function installStyle(){
  if($('sakEntertainmentRuntimeStyle'))return;
  const style=document.createElement('style');
  style.id='sakEntertainmentRuntimeStyle';
  style.textContent=`
    /* Entertainment Station is an overlay only: never hide or collapse existing launchers. */
    body:not(.locked) [data-sak-entertainment-grouped="1"],
    body:not(.locked) .sakaker-utility-slot[data-sak-entertainment-hidden="1"]{
      display:initial!important;visibility:visible!important;opacity:1!important;pointer-events:auto!important;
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
    /* Remove the standalone music launcher; media tools now live in the station. */
    html body #emeraldMusicHost #emOpenBtn{display:none!important;visibility:hidden!important;pointer-events:none!important}
    /* Converter overlay opened from the Entertainment Station. */
    #sakAudioVideoModal{position:fixed;inset:0;z-index:2147483647;background:rgba(0,7,12,.88);backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;padding:8px;box-sizing:border-box}
    #sakAudioVideoModal[hidden]{display:none!important}
    #sakAudioVideoModal .sak-av-frame-wrap{position:relative;width:min(1180px,100%);height:min(96dvh,100%);border:1px solid rgba(130,255,235,.7);border-radius:18px;overflow:hidden;background:#061a25;box-shadow:0 0 28px rgba(90,255,220,.35)}
    #sakAudioVideoModal iframe{display:block;width:100%;height:100%;border:0;background:#061a25}
    #sakAudioVideoClose{position:absolute;top:8px;right:8px;z-index:3;width:42px;height:42px;border:1px solid #ffe28a;border-radius:50%;background:rgba(20,10,10,.9);color:#fff;font-size:25px;cursor:pointer}
    @media(max-width:620px){#sakAudioVideoModal{padding:4px}#sakAudioVideoModal .sak-av-frame-wrap{height:98dvh;border-radius:12px}}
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
    /* Glass instrument controls: target both legacy and current music hosts,
       including the actual emerald piano key classes (emKey/emWhite/emBlack). */
    html body :is(#sakMusicPlayer,#emeraldMusicHost) :is(
      button,[role="button"],.key,.piano-key,.music-key,.note-key,[data-note],
      .emKey,.emWhite,.emBlack
    ){
      position:relative!important;isolation:isolate!important;
      border:1px solid rgba(177,255,226,.72)!important;
      border-radius:12px!important;
      background:linear-gradient(145deg,rgba(255,255,255,.34),rgba(125,255,220,.14) 46%,rgba(8,49,57,.34))!important;
      color:#f4fff9!important;
      box-shadow:inset 0 1px 0 rgba(255,255,255,.48),inset 0 -1px 0 rgba(114,255,211,.2),
                 0 4px 14px rgba(0,12,22,.25),0 0 11px rgba(77,255,211,.2)!important;
      backdrop-filter:blur(14px) saturate(165%)!important;
      -webkit-backdrop-filter:blur(14px) saturate(165%)!important;
      transition:background .12s ease,box-shadow .12s ease,border-color .12s ease,transform .12s ease!important;
      -webkit-tap-highlight-color:transparent;touch-action:manipulation;
    }
    html body #emeraldMusicHost .emWhite{
      background:linear-gradient(145deg,rgba(255,255,255,.48),rgba(211,255,241,.22) 55%,rgba(81,177,157,.18))!important;
      color:#f8fff9!important;border-color:rgba(224,255,246,.86)!important;
    }
    html body #emeraldMusicHost .emBlack{
      background:linear-gradient(145deg,rgba(10,48,48,.72),rgba(3,23,35,.55) 58%,rgba(11,76,66,.52))!important;
      color:#edfff8!important;border-color:rgba(129,255,218,.72)!important;
    }
    html body :is(#sakMusicPlayer,#emeraldMusicHost) :is(
      button,[role="button"],.key,.piano-key,.music-key,.note-key,[data-note],
      .emKey,.emWhite,.emBlack
    ):is(:active,[aria-pressed="true"],.active,.selected){
      border-color:rgba(255,220,139,.98)!important;
      background:linear-gradient(145deg,rgba(255,241,190,.64),rgba(25,190,145,.42) 55%,rgba(11,91,75,.54))!important;
      color:#fff!important;
      box-shadow:inset 0 0 13px rgba(255,255,255,.3),0 0 10px rgba(111,255,213,.9),
                 0 0 24px rgba(255,207,105,.56)!important;
      transform:translateY(1px) scale(.985)!important;
    }
    html body :is(#sakMusicPlayer,#emeraldMusicHost) :is(
      button,[role="button"],.key,.piano-key,.music-key,.note-key,[data-note],
      .emKey,.emWhite,.emBlack
    ):focus-visible{
      outline:2px solid #ffe08c!important;outline-offset:2px!important;
      box-shadow:0 0 0 3px rgba(255,220,139,.22),0 0 18px rgba(93,255,207,.55)!important;
    }
    @media(hover:hover){
      html body :is(#sakMusicPlayer,#emeraldMusicHost) :is(
        button,[role="button"],.key,.piano-key,.music-key,.note-key,[data-note],
        .emKey,.emWhite,.emBlack
      ):hover{
        border-color:rgba(255,225,157,.94)!important;
        box-shadow:inset 0 1px 0 rgba(255,255,255,.52),0 0 15px rgba(104,255,214,.38)!important;
      }
    }
    /* Final piano-only glass override: match numbered keys even if the piano DOM wrapper changes. */
    html body :is(#sakMusicPlayer,#emeraldMusicHost) :is(
      .emWhite,.emBlack,.emKey,.key,.piano-key,.music-key,.note-key,[data-note],
      [class*="white"],[class*="White"],[class*="black"],[class*="Black"]
    ){
      appearance:none!important;-webkit-appearance:none!important;
      border:1px solid rgba(196,255,244,.96)!important;border-radius:13px!important;
      background:linear-gradient(155deg,rgba(220,255,249,.56),rgba(76,220,199,.34) 46%,rgba(5,40,58,.62))!important;
      color:#f4fffc!important;
      box-shadow:inset 0 1px 0 rgba(255,255,255,.82),inset 0 -8px 18px rgba(0,25,42,.22),
        0 0 12px rgba(83,255,226,.7),0 5px 16px rgba(0,8,25,.38)!important;
      backdrop-filter:blur(18px) saturate(190%)!important;
      -webkit-backdrop-filter:blur(18px) saturate(190%)!important;
      text-shadow:0 1px 4px rgba(0,15,28,.9)!important;
    }
    html body :is(#sakMusicPlayer,#emeraldMusicHost) :is(.emBlack,[class*="black"],[class*="Black"]){
      background:linear-gradient(145deg,rgba(42,104,103,.92),rgba(2,19,34,.94) 60%,rgba(9,69,73,.9))!important;
      border-color:rgba(120,255,225,.9)!important;color:#eafff8!important;
      box-shadow:inset 0 1px 0 rgba(218,255,246,.34),0 0 13px rgba(65,255,218,.55),0 6px 17px rgba(0,0,0,.5)!important;
    }
    html body :is(#sakMusicPlayer,#emeraldMusicHost) :is(.emWhite,[class*="white"],[class*="White"]){
      background:linear-gradient(155deg,rgba(242,255,252,.72),rgba(132,241,222,.46) 48%,rgba(19,105,122,.58))!important;
      border-color:rgba(235,255,250,.99)!important;color:#fafffe!important;
    }
    html body :is(#sakMusicPlayer,#emeraldMusicHost) :is(
      .emWhite,.emBlack,.emKey,.key,.piano-key,.music-key,.note-key,[data-note],
      [class*="white"],[class*="White"],[class*="black"],[class*="Black"]
    ):is(:active,.active,.selected,[aria-pressed="true"]){
      border-color:#ffe7a1!important;
      background:linear-gradient(145deg,rgba(255,239,184,.8),rgba(29,208,171,.66),rgba(8,79,88,.76))!important;
      box-shadow:inset 0 0 16px rgba(255,255,255,.42),0 0 15px rgba(107,255,224,.98),0 0 27px rgba(255,211,119,.75)!important;
      transform:translateY(1px) scale(.985)!important;
    }
    /* Strong visible glass finish for the numbered piano keys shown in the music studio. */
    html body #emeraldMusicHost .emKeysWrap :is(
      .emWhite,.emBlack,.emKey,.key,.piano-key,.music-key,[data-note],
      [class*="white"],[class*="White"],[class*="black"],[class*="Black"]
    ){
      position:relative!important;isolation:isolate!important;
      border:1px solid rgba(177,255,239,.9)!important;
      border-radius:13px!important;
      color:#effffb!important;
      background:linear-gradient(155deg,rgba(194,255,244,.34),rgba(20,150,145,.30) 48%,rgba(5,38,58,.52))!important;
      box-shadow:inset 0 1px 0 rgba(255,255,255,.72),inset 0 -8px 18px rgba(0,24,42,.18),
                 0 0 9px rgba(83,255,226,.56),0 5px 16px rgba(0,8,25,.34)!important;
      backdrop-filter:blur(18px) saturate(185%)!important;
      -webkit-backdrop-filter:blur(18px) saturate(185%)!important;
      text-shadow:0 1px 4px rgba(0,15,28,.9)!important;
    }
    html body #emeraldMusicHost .emKeysWrap :is(.emWhite,[class*="white"],[class*="White"]){
      background:linear-gradient(155deg,rgba(229,255,250,.58),rgba(102,231,212,.38) 48%,rgba(15,93,112,.52))!important;
      border-color:rgba(225,255,249,.98)!important;
      color:#f5fffd!important;
      box-shadow:inset 0 1px 0 rgba(255,255,255,.88),inset 0 -9px 18px rgba(0,40,60,.22),
                 0 0 12px rgba(95,255,225,.68),0 5px 17px rgba(0,8,25,.36)!important;
    }
    html body #emeraldMusicHost .emKeysWrap :is(.emBlack,[class*="black"],[class*="Black"]){
      background:linear-gradient(145deg,rgba(35,91,94,.88),rgba(2,19,34,.91) 60%,rgba(9,69,73,.86))!important;
      border-color:rgba(120,255,225,.82)!important;
      color:#eafff8!important;
      box-shadow:inset 0 1px 0 rgba(218,255,246,.3),0 0 11px rgba(65,255,218,.42),
                 0 6px 17px rgba(0,0,0,.48)!important;
    }
    html body #emeraldMusicHost .emKeysWrap :is(
      .emWhite,.emBlack,.emKey,.key,.piano-key,.music-key,[data-note],
      [class*="white"],[class*="White"],[class*="black"],[class*="Black"]
    ):is(:active,.active,.selected,[aria-pressed="true"]){
      border-color:#ffe7a1!important;
      background:linear-gradient(145deg,rgba(255,239,184,.78),rgba(29,208,171,.62),rgba(8,79,88,.72))!important;
      box-shadow:inset 0 0 16px rgba(255,255,255,.38),0 0 14px rgba(107,255,224,.95),
                 0 0 26px rgba(255,211,119,.7)!important;
      transform:translateY(1px) scale(.985)!important;
    }
    /* The music window and piano now reflow for short landscape phone screens. */
    html body #emeraldMusicHost{
      box-sizing:border-box!important;max-width:100vw!important;max-width:100dvw!important;
      max-height:100vh!important;max-height:100dvh!important;
      overflow:auto!important;overscroll-behavior:contain!important;
      -webkit-overflow-scrolling:touch!important;
    }
    html body #emeraldMusicHost .emBox{
      width:min(96vw,1100px)!important;max-width:100%!important;min-width:0!important;
      max-height:calc(100dvh - 16px)!important;overflow-x:hidden!important;overflow-y:auto!important;
      box-sizing:border-box!important;margin-inline:auto!important;
    }
    html body #emeraldMusicHost .emTopbar{display:flex!important;flex-wrap:wrap!important;align-items:center!important;gap:8px!important}
    html body #emeraldMusicHost .emKeysWrap{max-width:100%!important;overflow-x:auto!important;overflow-y:hidden!important;overscroll-behavior-x:contain!important}
    @media(orientation:landscape) and (max-height:600px){
      html body #emeraldMusicHost{
        padding:4px max(8px,env(safe-area-inset-right)) 4px max(8px,env(safe-area-inset-left))!important;
      }
      html body #emeraldMusicHost .emBox{
        width:min(98vw,1200px)!important;max-height:calc(100dvh - 8px)!important;
        padding:clamp(6px,1.5vh,12px)!important;
      }
      html body #emeraldMusicHost .emTopbar{flex-direction:row!important;justify-content:space-between!important}
      html body #emeraldMusicHost .emKeysWrap{max-height:42dvh!important}
      html body #emeraldMusicHost :is(button,input,select){min-height:34px}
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
    /* Crystal-glass visual theme for Emerald Music Studio */
    html body #emeraldMusicHost .emModal{
      background:
        radial-gradient(ellipse at 12% 14%,rgba(132,245,255,.30),transparent 34%),
        radial-gradient(ellipse at 88% 18%,rgba(205,170,255,.28),transparent 32%),
        radial-gradient(ellipse at 52% 92%,rgba(126,220,255,.24),transparent 40%),
        linear-gradient(135deg,#071a35 0%,#123d58 34%,#26365f 68%,#172c4c 100%)!important;
      backdrop-filter:blur(22px) saturate(145%)!important;
      -webkit-backdrop-filter:blur(22px) saturate(145%)!important;
      isolation:isolate;
    }
    html body #emeraldMusicHost .emModal::before{
      background:conic-gradient(from 0deg,transparent,rgba(255,255,255,.15),transparent,rgba(132,245,255,.18),transparent,rgba(218,190,255,.15),transparent)!important;
      opacity:.9;
    }
    html body #emeraldMusicHost .emBox{
      background:
        linear-gradient(135deg,rgba(222,249,255,.20),rgba(148,204,255,.10) 42%,rgba(220,190,255,.15)),
        linear-gradient(145deg,rgba(13,49,79,.78),rgba(25,35,75,.76))!important;
      border:1px solid rgba(225,250,255,.68)!important;
      box-shadow:0 18px 60px rgba(0,8,35,.42),0 0 30px rgba(133,225,255,.30),inset 0 1px 0 rgba(255,255,255,.42),inset 0 -1px 24px rgba(173,214,255,.12)!important;
      backdrop-filter:blur(24px) saturate(150%)!important;
      -webkit-backdrop-filter:blur(24px) saturate(150%)!important;
    }
    html body #emeraldMusicHost .emPayBox,
    html body #emeraldMusicHost .emBusinessBox,
    html body #emeraldMusicHost .emCamBox,
    html body #emeraldMusicHost .emKeysWrap,
    html body #emeraldMusicHost .emNotesBox{
      background:linear-gradient(145deg,rgba(229,250,255,.19),rgba(156,208,255,.09) 48%,rgba(210,190,255,.15))!important;
      border:1px solid rgba(222,248,255,.58)!important;
      box-shadow:0 8px 24px rgba(2,15,45,.24),inset 0 1px 0 rgba(255,255,255,.36),inset 0 0 22px rgba(175,225,255,.10)!important;
      backdrop-filter:blur(16px) saturate(145%)!important;
      -webkit-backdrop-filter:blur(16px) saturate(145%)!important;
    }
    html body #emeraldMusicHost .emBtn,
    html body #emeraldMusicHost .emClose,
    html body #emeraldMusicHost .emBadge{
      background:linear-gradient(145deg,rgba(232,250,255,.25),rgba(143,202,255,.12))!important;
      border:1px solid rgba(225,249,255,.58)!important;
      box-shadow:inset 0 1px 0 rgba(255,255,255,.38),0 5px 16px rgba(0,15,45,.20)!important;
      backdrop-filter:blur(12px)!important;
      -webkit-backdrop-filter:blur(12px)!important;
    }
    html body #emeraldMusicHost .emBtn.emActive{
      background:linear-gradient(135deg,rgba(153,244,255,.86),rgba(192,176,255,.72))!important;
      color:#102b48!important;
      border-color:rgba(255,255,255,.9)!important;
      box-shadow:0 0 18px rgba(153,231,255,.58),inset 0 1px 0 #fff!important;
    }
    html body #emeraldMusicHost .emKeysWrap{
      background:linear-gradient(145deg,rgba(193,238,255,.18),rgba(149,182,255,.12),rgba(220,193,255,.16))!important;
    }
    html body #emeraldMusicHost .emNotesModal{
      background:rgba(5,18,42,.68)!important;
      backdrop-filter:blur(16px)!important;
      -webkit-backdrop-filter:blur(16px)!important;
    }

  `;
  document.head.appendChild(style);
}

function groupOne(el){
  /* Keep launchers in their original locations and visible; the station is non-destructive. */
  if(!el)return;
  el.removeAttribute('data-sak-entertainment-grouped');
  const slot=el.closest('.sakaker-utility-slot');
  if(slot)slot.removeAttribute('data-sak-entertainment-hidden');
}

function groupLaunchers(){
  if(!unlocked())return;
  ['emOpenBtn','sakCreativeIcon','pongGame-btn'].forEach(id=>groupOne($(id)));
}

function compactDock(){
  if(!unlocked())return;
  /* The entertainment station is intentionally excluded from the dock.
     Its only home is the top action row beside the AI launcher. */
}

function ensurePanel(){
  let modal=$('sakEntertainmentStationRuntime');
  if(modal)return modal;
  modal=document.createElement('div');
  modal.id='sakEntertainmentStationRuntime';
  modal.hidden=true;
  modal.setAttribute('role','dialog');
  modal.setAttribute('aria-modal','true');
  modal.innerHTML='<div class="sak-ent-panel"><div class="sak-ent-head"><h2 id="sakEntertainmentTitleRuntime"></h2><button id="sakEntertainmentCloseRuntime" type="button">×</button></div><div id="sakEntertainmentGridRuntime"><button class="sak-ent-item" type="button" data-action="football"><span class="sak-ent-symbol">⚽</span><span></span></button><button class="sak-ent-item" type="button" data-action="converter"><span class="sak-ent-symbol">🎬</span><span></span></button><button class="sak-ent-item" type="button" data-action="creative"><span class="sak-ent-symbol">🎨</span><span></span></button><button class="sak-ent-item" type="button" data-action="pong"><span class="sak-ent-symbol">🏓</span><span></span></button><button class="sak-ent-item" type="button" data-action="pong2"><span class="sak-ent-symbol">🏓</span><span></span></button><button class="sak-ent-item" type="button" data-action="solitaire"><span class="sak-ent-symbol">♠</span><span></span></button><button class="sak-ent-item" type="button" data-action="billiards"><span class="sak-ent-symbol">🎱</span><span></span></button><button class="sak-ent-item" type="button" data-action="chess"><span class="sak-ent-symbol">♞</span><span></span></button><button class="sak-ent-item" type="button" data-action="checkers"><span class="sak-ent-symbol">⚫</span><span></span></button><button class="sak-ent-item" type="button" data-action="snake"><span class="sak-ent-symbol">🐍</span><span></span></button></div></div>';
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
  const names={football:en()?'Football':'كرة القدم',music:en()?'Full Music Studio':'الاستديو الموسيقي الكامل',converter:en()?'Image & Audio Converter':'تحويل الصور والصوت',creative:en()?'Creative Studio':'الاستديو الإبداعي',pong:en()?'Pong Game':'لعبة البونج',pong2:en()?'Pong 2':'بونج 2',solitaire:en()?'Solitaire':'سوليتير',billiards:en()?'Billiards':'بلياردو',chess:en()?'Chess Game':'لعبة الشطرنج',checkers:en()?'Checkers':'لعبة الداما',snake:en()?'Snake':'لعبة الثعبان'};
  modal.querySelectorAll('.sak-ent-item').forEach(item=>{const name=names[item.dataset.action]||'';const text=item.querySelector('span:last-child');if(text)text.textContent=name;item.title=name;item.setAttribute('aria-label',name)});
  const musicPanel=$('emPanel');
  if(musicPanel?.dataset.sakEntertainmentMusicStudio==='1'){
    const musicLabel=names.music;
    musicPanel.setAttribute('aria-label',musicLabel);
    const studioName=$('sakMusicStudioName');
    if(studioName)studioName.textContent='♫ '+musicLabel;
  }
}

function fallbackGullMarkup(){
  return '<span aria-hidden="true" style="font-size:36px;line-height:1">🕊️</span><small></small>';
}

function ensureStationButton(){
  if(!unlocked())return null;
  let current=$('sakEmeraldChessIcon');
  if(current&&current.dataset.sakRole!=='entertainment-station'){
    const replacement=current.cloneNode(true);
    current.replaceWith(replacement);
    current=replacement;
  }
  if(!current){
    current=document.createElement('button');current.id='sakEmeraldChessIcon';current.type='button';current.innerHTML=fallbackGullMarkup();
  }
  if(current.parentElement!==document.body)document.body.appendChild(current);
  current.style.setProperty('position','fixed','important');
  current.style.setProperty('left','calc(max(8px, env(safe-area-inset-left)) + 43px)','important');
  current.style.setProperty('right','auto','important');
  current.style.setProperty('bottom','calc(var(--sak-academy-countdown-bottom, 90px) + 64px)','important');
  current.style.setProperty('top','auto','important');
  current.style.setProperty('z-index','800701','important');
  current.style.setProperty('width','80px','important');
  current.style.setProperty('height','58px','important');
  current.style.setProperty('min-width','80px','important');
  current.style.setProperty('min-height','58px','important');
  current.style.setProperty('display','flex','important');
  current.style.setProperty('align-items','center','important');
  current.style.setProperty('justify-content','center','important');
  current.style.setProperty('flex-direction','column','important');
  current.style.setProperty('background','linear-gradient(145deg,#0d684f,#07382e)','important');
  current.style.setProperty('border','1px solid #e2bc68','important');
  current.style.setProperty('border-radius','14px','important');
  current.style.setProperty('box-shadow','0 2px 8px #0008','important');
  current.style.setProperty('margin','0','important');
  current.style.setProperty('padding','4px','important');
  current.style.setProperty('pointer-events','auto','important');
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
function openAudioVideo(){
  let modal=$('sakAudioVideoModal');
  if(!modal){
    modal=document.createElement('div');modal.id='sakAudioVideoModal';modal.hidden=true;modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');
    modal.innerHTML='<div class="sak-av-frame-wrap"><button id="sakAudioVideoClose" type="button" aria-label="إغلاق">×</button><iframe title="تحويل الصور والصوت" src="/audio-video.html?embed=1" allow="autoplay"></iframe></div>';
    document.body.appendChild(modal);
    $('sakAudioVideoClose')?.addEventListener('click',closeAudioVideo);
    modal.addEventListener('click',e=>{if(e.target===modal)closeAudioVideo()});
  }
  modal.hidden=false;document.body.style.overflow='hidden';
}
function closeAudioVideo(){const modal=$('sakAudioVideoModal');if(modal)modal.hidden=true;if(document.body)document.body.style.overflow='';stationButton?.focus()}
function closePanel(){const modal=$('sakEntertainmentStationRuntime');if(modal)modal.hidden=true;if(document.body)document.body.style.overflow='';stationButton?.focus()}

function clickTarget(target,arMsg,enMsg){
  if(target&&document.contains(target)){target.click();return true}
  alert(en()?enMsg:arMsg);return false;
}

function keepMusicStudioPortal(panel){
  if(!panel)return false;
  const host=$('emeraldMusicHost');
  if(!host)return false;
  if(host.parentElement!==document.body)document.body.appendChild(host);
  host.classList.add('sak-music-portal');
  const hostStyles={display:'block',visibility:'visible',opacity:'1',position:'fixed',inset:'0',top:'0',right:'0',bottom:'0',left:'0',width:'100vw',height:'100dvh',minWidth:'100vw',minHeight:'100dvh',maxWidth:'none',maxHeight:'none',margin:'0',transform:'none',overflow:'visible',pointerEvents:'none',zIndex:'2147483647'};
  Object.entries(hostStyles).forEach(([property,value])=>host.style.setProperty(property.replace(/[A-Z]/g,letter=>'-'+letter.toLowerCase()),value,'important'));
  panel.hidden=false;
  panel.style.setProperty('display','flex','important');
  panel.style.setProperty('visibility','visible','important');
  panel.style.setProperty('opacity','1','important');
  panel.style.setProperty('pointer-events','auto','important');
  const modal=panel.querySelector('.emModal');
  if(modal){modal.style.setProperty('display','flex','important');modal.style.setProperty('visibility','visible','important');modal.style.setProperty('opacity','1','important');modal.style.setProperty('pointer-events','auto','important')}
  const box=panel.querySelector('.emBox');
  if(box){box.style.setProperty('display','flex','important');box.style.setProperty('visibility','visible','important');box.style.setProperty('opacity','1','important');box.style.setProperty('pointer-events','auto','important');box.scrollTop=0}
  return true;
}

function activateMusicStudio(panel){
  if(!panel)return false;
  document.body.classList.add('sakaker-music-open','sak-music-studio-open');
  keepMusicStudioPortal(panel);
  if(!panel._sakEntertainmentPortalTimer){
    panel._sakEntertainmentPortalTimer=setInterval(()=>{
      if(!panel.isConnected){clearInterval(panel._sakEntertainmentPortalTimer);panel._sakEntertainmentPortalTimer=0;return}
      keepMusicStudioPortal(panel);
    },120);
  }
  return true;
}

function releaseMusicStudio(panel){
  if(panel?._sakEntertainmentPortalTimer){clearInterval(panel._sakEntertainmentPortalTimer);panel._sakEntertainmentPortalTimer=0}
  document.body.classList.remove('sakaker-music-open','sak-music-studio-open');
  const host=$('emeraldMusicHost');
  if(!document.getElementById('emPanel')&&host){
    host.classList.remove('sak-music-portal');
    ['display','visibility','opacity','position','inset','top','right','bottom','left','width','height','min-width','min-height','max-width','max-height','margin','transform','overflow','pointer-events','z-index'].forEach(property=>host.style.removeProperty(property));
  }
}

function decorateMusicStudio(panel){
  if(!panel)return false;
  activateMusicStudio(panel);
  const title=en()?'Full Music Studio':'الاستديو الموسيقي الكامل';
  panel.dataset.sakEntertainmentMusicStudio='1';
  panel.setAttribute('role','dialog');
  panel.setAttribute('aria-modal','true');
  panel.setAttribute('aria-label',title);
  const updateTitle=()=>{const name=$('sakMusicStudioName');if(name)name.textContent='♫ '+title};
  updateTitle();requestAnimationFrame(updateTitle);
  const close=panel.querySelector('.emClose');
  if(close&&!close.dataset.sakEntertainmentFocusBound){
    close.dataset.sakEntertainmentFocusBound='1';
    close.addEventListener('click',()=>setTimeout(()=>{
      releaseMusicStudio(panel);
      stationButton?.focus();
    },40),{once:true});
  }
  return true;
}

async function openMusicStudio(){
  const existing=$('emPanel');
  if(existing){decorateMusicStudio(existing);existing.querySelector('.emClose')?.focus();return true}
  let trigger=$('emOpenBtn');
  if(!trigger){await new Promise(resolve=>setTimeout(resolve,120));trigger=$('emOpenBtn')}
  if(!trigger||!document.contains(trigger)){
    alert(en()?'The full music studio is still loading. Try again in a moment.':'الاستديو الموسيقي الكامل لم يكتمل تحميله بعد. أعد المحاولة بعد لحظة.');return false;
  }
  trigger.click();
  let panel=null;
  for(let attempt=0;attempt<16&&!panel;attempt++){await new Promise(resolve=>setTimeout(resolve,25));panel=$('emPanel')}
  if(!panel){alert(en()?'The full music studio could not open. Refresh the page and try again.':'تعذر فتح الاستديو الموسيقي الكامل. حدّث الصفحة ثم أعد المحاولة.');return false}
  decorateMusicStudio(panel);panel.querySelector('.emClose')?.focus();return true;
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
function openBilliards(){
  if(document.body.classList.contains('locked')||$('sakPoolDialog'))return;
  const modal=document.createElement('dialog'),frame=document.createElement('iframe');
  modal.id='sakPoolDialog';
  frame.title=en()?'Billiards':'بلياردو';
  modal.setAttribute('aria-label',frame.title);
  modal.style.cssText='position:fixed!important;inset:0!important;margin:0!important;padding:0!important;border:0;width:100vw!important;height:100vh!important;height:100dvh!important;max-width:none!important;max-height:none!important;background:#051819;overflow:hidden';
  frame.style.cssText='display:block!important;position:absolute!important;inset:0!important;border:0!important;margin:0!important;padding:0!important;width:100vw!important;height:100vh!important;height:100dvh!important;max-width:none!important;max-height:none!important;aspect-ratio:auto!important';
  frame.src='/billiards.html?lang='+(en()?'en':'ar');
  modal.append(frame);document.body.append(modal);
  const receive=e=>{
    if(e.origin===location.origin&&e.source===frame.contentWindow&&e.data==='sak-pool-close')modal.close();
  };
  const auth=new MutationObserver(()=>{if(document.body.classList.contains('locked'))modal.close()});
  auth.observe(document.body,{attributes:true,attributeFilter:['class']});
  window.addEventListener('message',receive);
  modal.addEventListener('close',()=>{
    auth.disconnect();window.removeEventListener('message',receive);modal.remove();
    if(!document.body.classList.contains('locked')){
      openPanel();
      requestAnimationFrame(()=>document.querySelector('.sak-ent-item[data-action="billiards"]')?.focus());
    }
  },{once:true});
  modal.showModal();frame.focus();
 }
 function launch(action){
  closePanel();
  if(action==='chess'){openChess();return}
  if(action==='checkers'){openCastleGame('openCheckers');return}
  if(action==='snake'){openCastleGame('openSnake');return}
  if(action==='football'){
     if(document.body.classList.contains('locked'))return;
     if(window.SakakerLauncherRegistry?.run('football'))return;
     try{sessionStorage.setItem('sakFootballPlayer',window.firebaseAuth?.currentUser?.uid||'guest')}catch{}
     location.assign('/football.html?lang='+(en()?'en':'ar'));return;
   }
  if(action==='converter'){openAudioVideo();return}
  if(action==='creative'){clickTarget($('sakCreativeIcon'),'الاستديو الإبداعي لم يكتمل تحميله بعد. أعد المحاولة بعد لحظة.','Creative Studio is still loading. Try again in a moment.');return}
  if(action==='pong2'){location.assign('/pong.html?edition=arena&lang='+(en()?'en':'ar'));return}
   if(action==='solitaire'){try{sessionStorage.setItem('sakSolitairePlayer',window.firebaseAuth?.currentUser?.uid||'guest')}catch{}location.assign('/solitaire.html?lang='+(en()?'en':'ar'));return}
  if(action==='pong'){location.assign('/pong.html?edition=classic&lang='+(en()?'en':'ar'));return}
   if(action==='billiards'){openBilliards();return}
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
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('sakAudioVideoModal')&&!$('sakAudioVideoModal').hidden){closeAudioVideo();return}if(e.key==='Escape'&&!$('sakEntertainmentStationRuntime')?.hidden)closePanel()});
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

window.addEventListener('click',event=>{if(unlocked()&&event.target.closest?.('#pongGame-btn')){event.preventDefault();event.stopImmediatePropagation();const legacy=new URLSearchParams(location.search).get('pongRoom')||'';location.assign('/pong.html?edition=classic&lang='+(en()?'en':'ar')+(/^[A-Fa-f0-9]{12}$/.test(legacy)?'&pongRoom='+legacy.toUpperCase():''));}},true);
waitForLogin();
})();