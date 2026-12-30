(()=>{'use strict';
// DW live fallback endpoints refreshed 2026-12-27; launcher manifest stays aligned with SW cache.
const API='https://dearbulut.github.io/iptv/api/v1/';
const originalFetch=window.fetch.bind(window);
const channelMeta=new Map();
const detailCache=new Map();
const CACHE_TTL=120000;
const FALLBACKS={
  ar:{url:'https://dwamdstream103.akamaized.net/hls/live/2015526/dwstream103/master.m3u8',label:'DW Arabic'},
  en:{url:'https://dwamdstream102.akamaized.net/hls/live/2015525/dwstream102/master.m3u8',label:'DW English'},
  es:{url:'https://dwamdstream104.akamaized.net/hls/live/2015530/dwstream104/master.m3u8',label:'DW Español'}
};
function jsonResponse(data){return new Response(JSON.stringify(data),{status:200,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}})}
function fallbackFor(id){
 const m=channelMeta.get(id);if(!m)return null;
 const value=(m.id+' '+m.name+' '+m.search+' '+m.languages.join(' ')).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const compact=value.replace(/[^a-z]/g,'');
 if(!compact.includes('deutschewelle')&&!/^dw/.test(compact))return null;
 if(/german|deutsch|deu/.test(value)&&!/arab|ara|english|eng|spanish|espanol|spa/.test(value))return null;
 let key='ar';
 if(/spanish|espanol|spa/.test(value))key='es';
 else if(/english|eng/.test(value)&&!/arab|ara/.test(value))key='en';
 else if(/arab|arabic|ara/.test(value))key='ar';
 else if(m.languages.includes('spa'))key='es';
 else if(m.languages.includes('eng')&&!m.languages.includes('ara'))key='en';
 return FALLBACKS[key];
}
function withFallback(data,fallback){
 return Object.assign({},data,{website:data.website||'https://www.dw.com/',streams:[{
  url:fallback.url,label:fallback.label+' · official HLS',quality:'1080p',rank:0,
  health:{status:'unknown',score:0,uptime:0}
 }]});
}
window.fetch=async function(input,init){
 const raw=typeof input==='string'?input:input&&input.url||'';
 let url;try{url=new URL(raw,location.href)}catch(_){return originalFetch(input,init)}
 if(url.href===API+'search.json'){
  const response=await originalFetch(input,init);
  if(!response.ok)return response;
  try{
   const data=await response.clone().json(),fields=data.fields||[];
   const at=key=>fields.indexOf(key);
   for(const row of data.channels||[]){
    const id=String(row[at('id')]||'');if(!id)continue;
    channelMeta.set(id,{id,name:String(row[at('name')]||''),search:String(row[at('search')]||''),country:String(row[at('country')]||'').toUpperCase(),languages:String(row[at('languages')]||'').split(/[;,| ]+/).filter(Boolean)});
   }
  }catch(_){}
  return response;
 }
 const match=url.pathname.match(/\/api\/v1\/channels\/([^/]+)\.json$/);
 if(!match||((init&&init.method)&&String(init.method).toUpperCase()!=='GET'))return originalFetch(input,init);
 let id;try{id=decodeURIComponent(match[1])}catch(_){id=match[1]}
 const cached=detailCache.get(id);
 if(cached&&Date.now()-cached.time<CACHE_TTL)return jsonResponse(cached.data);
 const fallback=fallbackFor(id);
 try{
  const response=await originalFetch(input,init);
  if(!response.ok){if(fallback){const data=withFallback({},fallback);detailCache.set(id,{time:Date.now(),data});return jsonResponse(data)}return response}
  const data=await response.clone().json();
  const streams=Array.isArray(data.streams)?data.streams:[];
  const hasHealthy=streams.some(s=>String(s?.health?.status||'').toLowerCase()==='online');
  const finalData=fallback?withFallback(data,fallback):data;
  detailCache.set(id,{time:Date.now(),data:finalData});
  return jsonResponse(finalData);
 }catch(error){
  if(fallback){const data=withFallback({},fallback);detailCache.set(id,{time:Date.now(),data});return jsonResponse(data)}
  throw error;
 }
};
function syncPlayerLauncher(){
 const overlay=document.getElementById('sakGlobalPlayerOverlay');
 const open=!!overlay&&getComputedStyle(overlay).display!=='none'&&overlay.getAttribute('aria-hidden')!=='true';
 document.body.classList.toggle('sak-global-player-open',open);
}
let observed;
const playerObserver=new MutationObserver(syncPlayerLauncher);
function watchPlayer(){
 const overlay=document.getElementById('sakGlobalPlayerOverlay');
 // Clock ticks and unrelated DOM updates do not require a computed style read.
 if(overlay===observed)return;
 playerObserver.disconnect();
 observed=overlay;
 if(overlay)playerObserver.observe(overlay,{attributes:true,attributeFilter:['style','class','hidden','aria-hidden']});
 syncPlayerLauncher();
}
new MutationObserver(watchPlayer).observe(document.documentElement,{childList:true,subtree:true});
watchPlayer();
const style=document.createElement('style');style.id='sak-live-player-launcher-state';style.textContent='html body.sak-global-player-open #liveFlasher{visibility:hidden!important;opacity:0!important;pointer-events:none!important}';(document.head||document.documentElement).appendChild(style);
})();