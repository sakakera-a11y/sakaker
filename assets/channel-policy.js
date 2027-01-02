// Rules reviewed 2027-01-02. Match services by domain, never by display name.
// Rights apply to the publisher's channels or to a particular distributor's feed.
const publisher = /(?:^|\.)(?:mbc\.net|aljazeera\.(?:com|net)|aljazeeramubasher\.net|fifa\.com|foxnews\.com|foxbusiness\.com|foxweather\.com|livenowfox\.com|abcnews\.go\.com|euronews\.com)$/i;
const service = /(?:^|\.)(?:pluto\.tv|plutotv\.(?:net|com|tv)|klowdtv\.com|antenaplay\.ro|xumo\.(?:com|tv)|plex\.tv|shahid\.net|aloula\.sba\.sa|fast\.nbcuni\.com|vivalivetv\.com)$/i;
const branded = /^(?:shd-(?:amg-fast|gcp-live)\.edgenextcdn\.net|cdn-euronews\.akamaized\.net|live-hls-[\w-]+\.(?:getaj\.net|thehlive\.com))$/i;
const distributorCDN = /(?:^|\.)(?:amagi\.tv|wurl\.(?:tv|com)|otteravision\.com|frequency\.stream|transmit\.live|cloudfront\.net|ottera\.tv)$/i;
function parse(value){
  try{
    const url=new URL(value);
    if(!/^https?:$/.test(url.protocol)||url.username||url.password)return null;
    return {host:url.hostname.replace(/\.+$/,''),url};
  }catch{return null}
}
export function publisherRestricted(website){
  const site=parse(website);
  return !!site && publisher.test(site.host);
}
export function restricted(value){
  const parsed=parse(value);
  if(!parsed)return true;
  const {host,url}=parsed;
  if(publisher.test(host)||service.test(host)||branded.test(host))return true;
  try{
    const path=decodeURIComponent(url.pathname);
    if(/(?:^|\.)jmp2\.uk$/i.test(host)&&/^\/+plu-/i.test(path))return true;
    if(host==='plextv.ott-channels.stingray.com' ||
       (host.endsWith('.akamaized.net') && /\/channel\(xumo\)\//i.test(path)))return true;
    if(/\/plutotv\//i.test(path))return true;
    return distributorCDN.test(host) && (
      /(?:^|[./_-])(?:xumo|plex|plutotv|klowdtv|vizio)(?:[./_-]|$)/i.test(host+path) ||
      url.searchParams.has('ads.xumo_channelId') ||
      /^(?:web\.)?xumo\.com$/i.test(url.searchParams.get('ads._fw_app_bundle')||'')
    );
  }catch{return true}
}
// Honor explicit prohibitions when the upstream record supplies them.
export function prohibitsEmbedding(item){
  return item?.allow_embedding===false || item?.embed_allowed===false ||
    item?.allow_redistribution===false || item?.redistribution_allowed===false;
}
export function eligible(s,local=false){
  if(!s || prohibitsEmbedding(s) || s.referrer || s.user_agent || s.browser_blocker || s.browser_playable===false)return false;
  if(!/^https:\/\//i.test(s.url) && !(local && /^http:\/\/(localhost|127\.0\.0\.1):/.test(s.url)))return false;
  return !restricted(s.url);
}
export function onlineSource(s){
  return s?.health?.status==='online' && eligible(s);
}
export function unavailable(streams,failed={}){
  const seen=new Set(),ready=new Set();
  for(const s of streams){
    if(!s?.channel)continue;
    seen.add(s.channel);
    if(ready.has(s.channel)||!onlineSource(s))continue;
    // A new online check releases a twice-missing feed without a deployment.
    if(Object.hasOwn(failed,s.channel) &&
       !(Date.parse(s.health.checked_at)>failed[s.channel]))continue;
    ready.add(s.channel);
  }
  return [...seen].filter(id=>!ready.has(id)).sort();
}
