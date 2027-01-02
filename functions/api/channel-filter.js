import {unavailable} from '../../assets/channel-policy.js';
import snapshot from '../../assets/channel-snapshot.json';

// Keep the large source catalogue off viewers' devices. Never fetch viewer-supplied URLs.
const upstream='https://dearbulut.github.io/iptv/api/v1/streams.json';
export async function onRequestGet({request,waitUntil}){
  const key=new Request(new URL('/api/channel-filter?v=20270102-3',request.url));
  const cache=caches.default;
  const hit=await cache.match(key);
  if(hit)return hit;
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),12000);
  try{
    const response=await fetch(upstream,{signal:controller.signal});
    if(!response.ok)throw Error('Catalogue unavailable');
    const streams=await response.json();
    if(!Array.isArray(streams)||streams.length<5000 ||
        !streams.some(s=>s.health?.status==='online'&&s.browser_playable))throw Error('Incomplete data');
    const hidden=unavailable(streams,snapshot.failed);
    const result=Response.json({hidden,publishers:snapshot.publishers,updated:Date.now()},
      {headers:{'Cache-Control':'public, max-age=900'}});
    waitUntil(cache.put(key,result.clone()));
    return result;
  }catch{
    return Response.json(snapshot,{headers:{'Cache-Control':'no-store'}});
  }finally{clearTimeout(timer)}
}
