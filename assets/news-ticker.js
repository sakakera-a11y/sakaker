(()=>{
 'use strict';
 if(window.__sakakerNewsTickerBooted)return;
 window.__sakakerNewsTickerBooted=true;
 let loading=false;
 const slot=()=>document.getElementById('sakakerNewsSlot');
 function ensureSlot(){
  let host=slot();
  if(!host){
   host=document.createElement('div');host.id='sakakerNewsSlot';
   const row=document.querySelector('#sakakerSequentialTop .sakaker-news-clock');
   const header=document.getElementById('sakFestiveHeader');
   const countdowns=document.getElementById('sakHolidayCountdowns');
   if(row)row.insertBefore(host,row.firstChild);
   else if(header){if(countdowns&&countdowns.parentElement===header)countdowns.insertAdjacentElement('afterend',host);else header.appendChild(host);}
   else if(countdowns&&countdowns.parentElement)countdowns.insertAdjacentElement('afterend',host);
   else document.body.insertBefore(host,document.body.firstChild);
  }
  host.classList.add('news-ticker');
  host.setAttribute('role','region');
  host.setAttribute('aria-live','off');
  host.setAttribute('aria-label',String(document.documentElement.lang||'ar').toLowerCase().startsWith('en')?'Latest news':'آخر الأخبار');
  if(!document.getElementById('sakakerNewsTickerStyle')){
   const style=document.createElement('style');style.id='sakakerNewsTickerStyle';
   style.textContent=`
    #sakakerNewsSlot.news-ticker{box-sizing:border-box!important;display:flex!important;align-items:center!important;width:100%!important;max-width:100%!important;height:42px!important;min-height:42px!important;max-height:42px!important;margin:7px 0!important;padding:0 10px!important;overflow:hidden!important;border:1px solid rgba(75,226,199,.55)!important;border-radius:13px!important;background:rgba(5,30,38,.28)!important;box-shadow:0 0 10px rgba(0,255,204,.10)!important;position:relative!important;z-index:4!important;direction:rtl!important}
    #sakakerNewsSlot .sak-news-caption{flex:0 0 auto!important;color:#ffe08a!important;font:800 12px/1.4 Tahoma,Arial,sans-serif!important;margin-inline-end:10px!important}
    #sakakerNewsSlot .sak-news-window{flex:1 1 auto!important;min-width:0!important;overflow:hidden!important;white-space:nowrap!important}
    #sakakerNewsSlot .sak-news-track{display:inline-flex!important;align-items:center!important;gap:30px!important;width:max-content!important;white-space:nowrap!important;animation:sakNewsTickerMove 78s linear infinite!important}
    #sakakerNewsSlot .sak-news-item{display:inline-flex!important;align-items:center!important;gap:7px!important;color:#fff!important;text-decoration:none!important;font:700 12px/1.5 Tahoma,Arial,sans-serif!important}
    #sakakerNewsSlot .sak-news-item:before{content:"◆";color:#69e5c5!important;font-size:8px!important}
    @keyframes sakNewsTickerMove{from{transform:translateX(0)}to{transform:translateX(-50%)}}
    #sakakerNewsSlot:hover .sak-news-track{animation-play-state:paused!important}
    @media(prefers-reduced-motion:reduce){#sakakerNewsSlot .sak-news-track{animation:none!important}}
    @media(max-width:600px){#sakakerNewsSlot.news-ticker{height:40px!important;min-height:40px!important;max-height:40px!important;margin:5px 0!important;padding:0 7px!important}#sakakerNewsSlot .sak-news-caption{font-size:10px!important;margin-inline-end:6px!important}#sakakerNewsSlot .sak-news-item{font-size:11px!important}}
   `;
   document.head.appendChild(style);
  }
  return host;
 }
 const safeLink=value=>{try{const u=new URL(String(value||''),location.href);return u.protocol==='https:'?u.href:''}catch(_){return ''}};
 async function readJson(url){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),10000);
  try{
   const response=await fetch(url,{cache:'no-store',headers:{Accept:'application/json'},signal:controller.signal});
   if(!response.ok)throw new Error('HTTP '+response.status);
   const data=await response.json();
   if(!data||!Array.isArray(data.items))throw new Error('Invalid news snapshot');
   return data;
  }finally{clearTimeout(timer)}
 }
 async function fetchSnapshot(){
  const local=new URL('/data/news.json?fresh='+Date.now(),location.origin).href;
  try{return await readJson(local)}
  catch(localError){
   const remote='https://raw.githubusercontent.com/sakakera-a11y/sakaker/main/data/news.json?fresh='+Date.now();
   try{return await readJson(remote)}
   catch(remoteError){throw new Error('Local and GitHub news snapshots unavailable: '+String(remoteError.message||remoteError))}
  }
 }
 function render(host,items){
  const en=String(document.documentElement.lang||'ar').toLowerCase().startsWith('en');
  const caption=document.createElement('strong');caption.className='sak-news-caption';caption.textContent=en?'LATEST NEWS':'آخر الأخبار';
  const viewport=document.createElement('div');viewport.className='sak-news-window';
  const track=document.createElement('div');track.className='sak-news-track';
  for(let copy=0;copy<2;copy++)for(const item of items){
   const url=safeLink(item.link);
   const node=document.createElement(url?'a':'span');node.className='sak-news-item';
   if(url){node.href=url;node.target='_blank';node.rel='noopener noreferrer';}
   node.textContent=String(item.title||'').trim();
   if(item.source||item.date)node.title=[item.source,item.date].filter(Boolean).join(' · ');
   track.appendChild(node);
  }
  viewport.appendChild(track);host.replaceChildren(caption,viewport);
  host.dataset.newsTickerLoaded='1';host.classList.remove('visitor-slot-empty');
 }
 function showFallback(host){
  if(host.querySelector('.sak-news-window'))return;
  const en=String(document.documentElement.lang||'ar').toLowerCase().startsWith('en');
  const caption=document.createElement('strong');caption.className='sak-news-caption';caption.textContent=en?'LATEST NEWS':'آخر الأخبار';
  const message=document.createElement('span');message.className='sak-news-item';message.textContent=en?'News will retry automatically.':'تعذر جلب الأخبار مؤقتاً، ستتم إعادة المحاولة تلقائياً.';
  host.replaceChildren(caption,message);host.dataset.newsTickerLoaded='0';
 }
 async function load(force){
  if(loading)return;
  const host=ensureSlot();
  if(!force&&host.dataset.newsTickerLoaded==='1')return;
  loading=true;
  try{
   const data=await fetchSnapshot();
   const items=data.items.filter(x=>x&&typeof x.title==='string'&&x.title.trim())
    .map(x=>({...x,_time:Date.parse(x.date||'')||0}))
    .filter(x=>safeLink(x.link))
    .sort((a,b)=>b._time-a._time).slice(0,16);
   if(!items.length)throw new Error('No valid published headlines');
   render(host,items);
  }catch(error){
   console.warn('[Sakaker] News ticker refresh failed; it will retry automatically.',error);
   showFallback(host);
  }finally{loading=false;}
 }
 function boot(){
  ensureSlot();load(true);
  if(!window.__sakakerNewsTickerObserver){
   window.__sakakerNewsTickerObserver=new MutationObserver(()=>{if(!slot()){ensureSlot();load(true)}});
   window.__sakakerNewsTickerObserver.observe(document.documentElement,{childList:true,subtree:true});
  }
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
 setInterval(()=>{if(document.visibilityState!=='hidden')load(true)},5*60*1000);
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')load(true)});
 new MutationObserver(()=>{
  const caption=slot()?.querySelector('.sak-news-caption');
  if(caption)caption.textContent=String(document.documentElement.lang||'ar').toLowerCase().startsWith('en')?'LATEST NEWS':'آخر الأخبار';
 }).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();