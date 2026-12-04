/* SAKAKER — Castle Stories launcher.
   Opens the original complete bilingual Abwalqmrzmrd book. */
(()=>{'use strict';
const ID='sakCastleStoriesBtn';
const LOGO='https://raw.githubusercontent.com/sakakera-a11y/sakaker/refs/heads/main/file_000000007f288208bce7556015d427f9.png';
const BOOK='/abwalqmrzmrd-book.html';
const isEn=()=>String(document.documentElement.lang||'ar').toLowerCase().startsWith('en');
function showBookLoading(){
  if(document.getElementById('sakCastleBookLoading'))return;
  const styleId='sakCastleBookLoadingStyle';
  if(!document.getElementById(styleId)){
    const style=document.createElement('style');style.id=styleId;
    style.textContent='#sakCastleBookLoading{position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;padding:20px;background:rgba(2,12,19,.88);backdrop-filter:blur(9px);color:#fff4c2;font:800 17px/1.7 Tahoma,Arial,sans-serif;text-align:center}#sakCastleBookLoading .sak-book-spinner{width:42px;height:42px;margin:0 auto 12px;border:4px solid rgba(255,232,160,.25);border-top-color:#ffe27a;border-radius:50%;animation:sakBookSpin .8s linear infinite}@keyframes sakBookSpin{to{transform:rotate(360deg)}}@media(prefers-reduced-motion:reduce){#sakCastleBookLoading .sak-book-spinner{animation:none;border-top-color:#ffe27a}}';
    document.head.appendChild(style);
  }
  const overlay=document.createElement('div');overlay.id='sakCastleBookLoading';overlay.setAttribute('role','status');overlay.setAttribute('aria-live','polite');
  const en=isEn();overlay.innerHTML='<div><div class="sak-book-spinner" aria-hidden="true"></div>'+(en?'Opening the castle book…':'جارٍ فتح كتاب القلعة…')+'</div>';
  document.body.appendChild(overlay);
}
function installStyle(){
  if(document.getElementById('sakCastleStoriesStyle'))return;
  const style=document.createElement('style');
  style.id='sakCastleStoriesStyle';
  style.textContent=`
    html body #sakCastleQuickLinks{position:relative!important;display:flex!important;flex-direction:row!important;flex-wrap:nowrap!important;align-items:center!important;justify-content:center!important;gap:12px!important;width:max-content!important;max-width:calc(100vw - 20px)!important;min-height:82px!important;margin:8px auto 4px!important;padding:0 4px!important;direction:rtl!important;z-index:45!important}
    html body #sakCastleQuickLinks #sakCastleStoriesBtn{position:relative!important;display:flex!important;flex:0 0 72px!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:2px!important;width:72px!important;min-width:72px!important;max-width:72px!important;height:78px!important;min-height:78px!important;margin:0!important;padding:3px!important;z-index:45!important;cursor:pointer!important;touch-action:manipulation!important;background:transparent!important;border:0!important;box-shadow:none!important;color:#fff4bf!important;font:800 9px/1.2 Tahoma,Arial,sans-serif!important;text-align:center!important}
    html body #sakCastleQuickLinks #sakCastleStoriesBtn .sak-ostrich-art{width:46px!important;height:46px!important;min-height:46px!important;max-height:46px!important}
    html body #sakCastleStoriesBtn .sak-ostrich-name{display:block!important;visibility:visible!important;opacity:1!important;color:#fff4bf!important;-webkit-text-fill-color:#fff4bf!important;text-shadow:0 1px 3px #000,0 0 8px #a66b09,0 0 10px #ffc83d!important;white-space:nowrap!important}
    @media(max-width:600px){html body #sakCastleQuickLinks{gap:8px!important;min-height:72px!important;margin:6px auto 3px!important}html body #sakCastleQuickLinks #sakCastleStoriesBtn{flex-basis:64px!important;width:64px!important;min-width:64px!important;max-width:64px!important;height:70px!important;min-height:70px!important;font-size:8px!important}html body #sakCastleQuickLinks #sakCastleStoriesBtn .sak-ostrich-art{width:40px!important;height:40px!important;min-height:40px!important;max-height:40px!important}}
    html body #${ID} .sak-ostrich-art{
      display:flex!important;align-items:center!important;justify-content:center!important;
      width:var(--sak-ostrich-art)!important;height:var(--sak-ostrich-art)!important;
      min-height:var(--sak-ostrich-art)!important;max-height:var(--sak-ostrich-art)!important;
      top:2px!important;border-radius:50%!important;overflow:hidden!important;
      background:radial-gradient(circle at 32% 24%,#fff8d6 0,#ffe66b 30%,#d88a16 72%,#633b0b 100%)!important;
      border:1px solid rgba(255,244,184,.98)!important;
      box-shadow:inset 0 0 8px #fff8,0 0 10px #ffc83d,0 0 20px #f0a91f!important;
      padding:4px!important;filter:drop-shadow(0 0 4px #ffdf70)!important;
    }
    html body #${ID} .sak-ostrich-art img{
      display:block!important;width:100%!important;height:100%!important;object-fit:contain!important;
      border-radius:50%!important;filter:drop-shadow(0 1px 2px #452b00)!important;
    }
    html body #${ID} .sak-ostrich-name{
      color:#fff4bf!important;-webkit-text-fill-color:#fff4bf!important;
      text-shadow:0 1px 3px #000,0 0 7px #a66b09,0 0 10px #ffc83d!important;
    }
    html body #sakakerAllIconsDock [data-sakaker-util="castleStories"]{display:block!important;visibility:visible!important;opacity:1!important}
    html body #${ID}:focus-visible{outline:2px solid #ffe88a!important;outline-offset:3px!important}
    @media(prefers-reduced-motion:reduce){html body #${ID} .sak-ostrich-art{animation:none!important}}
  `;
  document.head.appendChild(style);
}
function ensure(){
  if(!document.body||document.body.classList.contains('locked'))return;
  installStyle();
  let button=document.getElementById(ID);
  if(!button){
    button=document.createElement('button');
    button.id=ID;button.type='button';
    button.className='sak-ostrich-icon sakaker-dock-entry';
    button.dataset.sakakerDockKey='castleStories';
    const art=document.createElement('span');art.className='sak-ostrich-art';
    const img=document.createElement('img');img.src=LOGO;img.alt='';img.loading='lazy';img.decoding='async';
    art.appendChild(img);button.appendChild(art);
    const label=document.createElement('span');label.className='sak-ostrich-name';button.appendChild(label);
    button.addEventListener('click',()=>{
      if(document.body.classList.contains('locked')||button.dataset.sakBookNavigating==='1')return;
      button.dataset.sakBookNavigating='1';
      showBookLoading();
      location.assign(BOOK);
    });
  }
  const en=isEn();
  const name=en?'Castle Stories':'حكايات القلعة';
  const visibleLabel=button.querySelector(':scope > .sak-ostrich-name');
  if(visibleLabel)visibleLabel.textContent=name;
  const description=en
    ?'The complete bilingual Abwalqmrzmrd stories collection, including the author's introduction and story in Arabic and English.'
    :'مجموعة حكايات أبوالقمر زمرد باللغتين، وتضم مقدمة المؤلف والحكاية بالعربية والإنجليزية.';
  button.title=name+' — '+description;
  button.setAttribute('aria-label',button.title);
  button.setAttribute('aria-describedby','sakCastleStoriesDescription');
  let desc=document.getElementById('sakCastleStoriesDescription');
  if(!desc){desc=document.createElement('span');desc.id='sakCastleStoriesDescription';desc.hidden=true;document.body.appendChild(desc)}
  desc.textContent=description;
  /* Keep Castle Manuscripts beside the Castle Tour icon in their shared row. */
  const festiveHeader=document.getElementById('sakFestiveHeader');
  let row=document.getElementById('sakCastleQuickLinks');
  if(!row){
    row=document.createElement('div');row.id='sakCastleQuickLinks';
    row.setAttribute('role','group');
    row.setAttribute('aria-label',en?'Castle links':'روابط القلعة');
    if(festiveHeader&&festiveHeader.parentElement)festiveHeader.parentElement.insertBefore(row,festiveHeader);
    else document.body.appendChild(row);
  }
  if(button.parentElement!==row)row.appendChild(button);
}
function init(){
  ensure();
  new MutationObserver(ensure).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  new MutationObserver(ensure).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
  window.addEventListener('pageshow',ensure);
  [500,1400,3000,6000].forEach(ms=>setTimeout(ensure,ms));
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();