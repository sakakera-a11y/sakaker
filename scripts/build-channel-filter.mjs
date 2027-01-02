// Run against the same release of IPTV Nexus search.json and channels.json.
import {readFileSync,writeFileSync} from 'node:fs';
import {onlineSource,publisherRestricted,restricted} from '../assets/channel-policy.js';
const read=name=>JSON.parse(readFileSync(process.argv[2]+'/'+name+'.json','utf8'));
const {channels,fields,generated_at}=read('search');
const candidates=new Set(channels.filter(row=>['online','browser','streams'].every(k=>Number(row[fields.indexOf(k)])>0)).map(row=>row[fields.indexOf('id')]));
const publishers=[],excluded=[],unhealthy=[],mixed=[],allowed=[],urls=new Set(),sources=new Set();
for(const c of read('channels')){
  if(!candidates.has(c.id))continue;
  candidates.delete(c.id);
  const denied=publisherRestricted(c.website);
  const rest=c.streams.filter(s=>{
    sources.add(s.url);
    if(!denied&&!restricted(s.url))return true;
    urls.add(s.url);return false;
  });
  if(denied)publishers.push(c.id);
  else if(rest.some(onlineSource)){
    allowed.push(c.id);
    if(rest.length<c.streams.length)mixed.push(c.id);
  }else if(!rest.length || c.streams.some(s=>s.browser_playable&&s.health?.status==='online'))excluded.push(c.id);
  else unhealthy.push(c.id);
}
if(candidates.size||!allowed.length||!generated_at)throw Error('Incomplete catalogue');
const snapshot={generated_at,publishers:publishers.sort(),hidden:[...excluded,...unhealthy].sort()};
writeFileSync(new URL('../assets/channel-snapshot.json',import.meta.url),JSON.stringify(snapshot)+'\n');
console.log({generated_at,links:sources.size,excludedURLs:urls.size,wholePublisher:publishers.length,excluded:excluded.length,unhealthy:unhealthy.length,mixed:mixed.length,withPrimary:allowed.length+1});
