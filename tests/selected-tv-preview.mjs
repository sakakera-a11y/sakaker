import {chromium} from 'playwright';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const sample=Buffer.from(fs.readFileSync(new URL('./site-media-placement.mjs',import.meta.url),'utf8').match(/Buffer\.from\('([A-Za-z0-9+/=]+)','base64'\)/)[1],'base64');
const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const extract=(tag,id)=>html.match(new RegExp('<'+tag+' id="'+id+'">[\\s\\S]*?<\\/'+tag+'>'))[0];
const previewMarkup=html.slice(html.indexOf('<div id="sakSiteVideoPreview"'),html.indexOf('<div id="videoBoxFixed">'));
const fixture='<!doctype html><html lang="en"><head><meta charset="utf-8">'+extract('style','sakaker-global-live-directory-final')+extract('style','sak-site-only-media-countdowns-video')+extract('style','sak-tv-numeric-tuner-style')+'<style>body{margin:0;background:#eee}#livePopup{display:none}body.locked #sakSiteVideoPreview{display:none!important}</style></head><body class="locked"><button id="liveFlasher">Live</button>'+previewMarkup+'<div id="livePopup"><div id="liveVideosContainer"></div></div>'+extract('script','sakaker-global-live-directory-js')+extract('script','sakaker-site-channel-circle-positioner')+'</body></html>';
{
  // Apply terms to the supplying service, not to every channel with a similar name.
  function restrictedFeed(host){
    return /(^|\.)(?:klowdtv\.com|antenaplay\.ro|xumo\.(?:com|tv)|tubi\.(?:tv|io)|tubitv\.com|plex\.tv|digionline\.ro|filmboxplus\.(?:stream|com)|filmandarts\.tv|fifa\.com|shahid\.(?:net|mbc\.net)|aljazeera\.(?:net|com)|euronews\.com|foxnews\.com|aloula\.sba\.sa|fast\.nbcuni\.com)$/i.test(host) ||
      /^(?:shd-(?:amg-fast|gcp-live)\.edgenextcdn\.net|cdn-euronews\.akamaized\.net|live-hls-[\w-]+\.(?:getaj\.net|thehlive\.com))$/i.test(host) ||
      /(?:^|[.-])(?:xumo|plex)(?:[.-][a-z0-9.-]*)?\.(?:amagi\.tv|wurl\.tv|otteravision\.com)$/i.test(host);
  }

 const base='https://dearbulut.github.io/iptv/api/v1/';
 const [rows,search]=await Promise.all(['channels.json','search.json'].map(async name=>(await fetch(base+name,{signal:AbortSignal.timeout(45000)})).json()));
 const ids=new Set(search.channels.map(r=>r[search.fields.indexOf('id')]));
 const blocked=[],mixed=[],redirects={},byHost={};let total=0,noSources=0,matched=0;
 for(const ch of rows){
  if(!ids.has(ch.id))continue;
  matched++;
  if(!ch.streams?.length){noSources++;continue}
  let restricted=0,pluto=0;
  for(const s of ch.streams){
   total++;
   try{
    const {hostname:host,pathname:path}=new URL(s.url);
    if(host==='jmp2.uk'){const prefix=path.match(/^\/(\w{1,12})-/)?.[1]||'other';redirects[prefix]=(redirects[prefix]||0)+1}
    if(host==='jmp2.uk'&&path.startsWith('/plu-')||/(^|\.)pluto\.tv$/.test(host)||path.includes('/plutotv/'))pluto++;
    else if(restrictedFeed(host)){restricted++;byHost[host]=(byHost[host]||0)+1}
   }catch{}
  }
  if(restricted)(restricted+pluto===ch.streams.length?blocked:mixed).push(ch.id);
 }
 console.log('RXSTAT '+JSON.stringify({total,noSources,matched,search:ids.size,fields:search.fields,redirects,blocked:blocked.length,mixed:mixed.length,restrictedCount:Object.values(byHost).reduce((a,b)=>a+b,0)}));
 console.log('RXBLOCK '+JSON.stringify(blocked));
 console.log('RXMIX '+JSON.stringify(mixed));
}
const browser=await chromium.launch({headless:true});
try{
 // Exercise the real numbering and lookup map with a deterministic catalogue.
 const featured=["FicomChannel.id","FieriTv.al","FIFAPlus.uk","FIFAPlusWomen.uk","FightNetwork.ca","FightBox.nl","FilmArts.ar","FilmCafe.hu","FilmNow.ro","FILMBOXPlusComedy.pl","FILMBOXPlusFestival.pl","FILMBOXPlusHits.pl","FILMBOXPlusLoveCrime.pl","FILMBOXPlusOne.pl","Filmex.mx","FilmexClasico.mx","FilmRiseAnime.us","FilmRiseClassicTV.us","FilmRiseForensicFiles.us","FilmRiseWestern.us","FilmUADrama.ua"];
 const middle=Array.from({length:1674},(_,i)=>'original-'+(i+3));
 for(const group of [featured,featured.slice(1).reverse()]){
  const page=await browser.newPage({serviceWorkers:'block'});
  const source=['DW.de',...middle,...group,'Filstalwelle.de'];
  const expected=['DW.de',...featured.filter(id=>group.includes(id)),...middle,'Filstalwelle.de'];
  const fixtureWithOrder=fixture.replace('    if(selectedChannel)selectedNumber=', '    window.testOrder=numberedRows.map(ch=>[ch.id,channelNumbers.get(ch.id)]); if(selectedChannel)selectedNumber=');
  await page.route('**/*',r=>{
   const url=r.request().url();
   if(url.endsWith('/order.html'))return r.fulfill({contentType:'text/html;charset=utf-8',body:fixtureWithOrder});
   if(url.endsWith('/search.json'))return r.fulfill({json:{fields:['id','name','online','score'],channels:source.map(id=>[id,id==='DW.de'?'DW':id,1,90])}});
   return r.abort();
  });
  await page.goto('http://127.0.0.1:9001/order.html');
  await page.evaluate(()=>{document.body.classList.remove('locked');document.getElementById('liveFlasher').click()});
  await page.waitForFunction(()=>window.testOrder?.length>1,null,{timeout:8000});
  const order=await page.evaluate(()=>window.testOrder.slice(1));
  assert.equal(order.length,expected.length);
  order.forEach(([id,n],i)=>{assert.equal(id,expected[i]);assert.equal(n,i+2)});
  console.log('PASS pinned order',group.length,order[0],order[1],order[group.length],order.at(-1));
  await page.close();
 }
 for(const [width,height] of [[320,720],[390,844],[844,390],[1366,768],[1920,1080]]){
 const page=await browser.newPage({viewport:{width,height},serviceWorkers:'block'});page.setDefaultTimeout(7000);
 page.on('pageerror',err=>console.log('page error',err.message));
 // A minimal HLS double exercises the production HLS lifecycle without requesting a live broadcast.
 await page.addInitScript(()=>{
  // Ensure browsers advertising native HLS still exercise the test double.
  const canPlay=HTMLMediaElement.prototype.canPlayType;
  HTMLMediaElement.prototype.canPlayType=function(type){
   return type==='application/vnd.apple.mpegurl'?'':canPlay.call(this,type);
  };
  window.fixtureHls={created:0,destroyed:0,stopped:0,started:0};
  window.Hls=class {
   static isSupported(){return true}
   static Events={MANIFEST_PARSED:'parsed',ERROR:'error'};
   constructor(config){window.fixtureHls.config=config;window.fixtureHls.instance=this;window.fixtureHls.created++;this.callbacks={}}
   loadSource(url){this.url=url}
   attachMedia(video){video.src=this.url.replace('.m3u8','.webm');setTimeout(()=>this.callbacks.parsed?.(),0)}
   on(name,fn){this.callbacks[name]=fn}
   recoverMediaError(){window.fixtureHls.recovered=true}
   stopLoad(){window.fixtureHls.stopped++}
   startLoad(){window.fixtureHls.started++}
   destroy(){window.fixtureHls.destroyed++}
  };
 });

 let dir=0,details=0;
 await page.route(/^https?:\/\/(?!127\.0\.0\.1:9001\/)/,r=>r.abort());
 await page.route('**/api/v1/search.json',r=>{dir++;return r.fulfill({json:{fields:['id','name','country','categories','languages','online','score'],channels:[['alpha','First channel','SA','news','ara',1,100],['beta','Second channel','US','sports','eng',1,90],['fail','Unavailable channel','US','news','eng',0,0],['24.sk',':24','SK','news','slk',0,1]]}})});
 await page.route('**/api/v1/index.json',r=>r.fulfill({json:{counts:{channels:3}}}));
 await page.route('**/api/v1/channels/*.json',r=>{details++;let id=r.request().url().match(/channels\/(.*)\.json/)[1];return r.fulfill({json:{streams:id==='24.sk'?[{url:'http://example.org/stvr.m3u8',browser_playable:false}]:id==='fail'?[]:[
   ...(id==='alpha'?[
    {url:'http://invalid.example/blocked.m3u8',browser_playable:false,rank:100,health:{status:'online'}},
    {url:'http://127.0.0.1:9001/broken.webm',rank:90,health:{status:'online'}}
   ]:[]),
   {url:'http://127.0.0.1:9001/'+id+(id==='beta'?'.m3u8':'.webm'),health:{status:'online'}}]}})});
 await page.route('**/*.webm',r=>r.fulfill({contentType:'video/webm',body:sample}));
 let attempts=0;
 await page.route('**/broken.webm',r=>{attempts++;return r.fulfill({status:404,body:''})});
 await page.route('**/selected-tv-preview-fixture.html',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:fixture}));
 await page.goto('http://127.0.0.1:9001/selected-tv-preview-fixture.html');
 await page.evaluate(()=>document.body.classList.remove('locked'));
 const host=page.locator('#sakSiteVideoPreview'),number=host.locator('input'),video=page.locator('#sakGlobalVideo'),label=host.locator('.sak-tv-preview-label'),overlay=page.locator('#sakGlobalPlayerOverlay');
 const play=async n=>{await number.fill(String(n));await number.press('Enter');await overlay.waitFor({state:'visible'});await page.waitForFunction(()=>document.querySelector('#sakGlobalVideo').readyState>=2);};
 const welcome=host.locator('.sak-castle-tv-intro');
 await welcome.waitFor({state:'visible'});
 assert.equal(await host.locator('iframe').getAttribute('src'),'about:blank');
 assert.equal(await label.isVisible(),false);
 assert.match(await host.locator('.video-circle').getAttribute('aria-label'),/Castle TV/);
 assert.equal(dir,0);assert.match(await label.textContent(),/#1/);
 await number.fill('٢');
 if(width===390)await host.locator('.sak-tv-start').click();else await number.press('Enter');
 await page.waitForFunction(()=>document.querySelector('#sakSiteVideoPreview #sakGlobalVideo')?.readyState>=2);
 assert(!await welcome.isVisible());assert(!await overlay.isVisible());
 await host.locator('.video-circle').click();await overlay.waitFor({state:'visible'});
 assert.equal(attempts,1);assert.equal(dir,1);assert.equal(details,1);
 await page.locator('#sakGlobalPlayerClose').click();await host.locator('#sakGlobalVideo').waitFor({state:'visible'});
 assert.equal(await number.inputValue(),'2');assert.match(await label.textContent(),/#2.*First channel/);
 assert(await video.evaluate(v=>v.muted&&!v.controls&&v.currentSrc.includes('alpha.webm')));
 await page.waitForFunction(()=>document.querySelector('#sakSiteVideoPreview iframe').getAttribute('src')==='about:blank');
 await host.locator('.video-circle').click();await overlay.waitFor({state:'visible'});assert.equal(details,1);assert(await video.evaluate(v=>v.controls&&v.currentSrc.includes('alpha.webm')));
 await page.locator('#sakGlobalPlayerClose').click();
 await play(3);
 assert.deepEqual(await page.evaluate(()=>{
  fixtureHls.instance.callbacks.error(null,{fatal:true,type:'mediaError'});
  return [fixtureHls.config.startLevel,fixtureHls.config.capLevelOnFPSDrop,fixtureHls.recovered];
 }),[-1,true,true]);
 await page.locator('#sakGlobalPlayerClose').click();
 assert.match(await label.textContent(),/#3.*Second channel/);assert.equal(await number.inputValue(),'3');assert(await video.evaluate(v=>v.muted&&v.currentSrc.includes('beta.webm')));
 // The selected channel survives language changes and temporary list visibility.
 await page.evaluate(()=>{document.documentElement.lang='ar';document.getElementById('livePopup').style.display='block'});
 await page.waitForFunction(()=>document.querySelector('#sakGlobalVideo').paused);
 await page.evaluate(()=>document.getElementById('livePopup').style.display='none');
 assert.match(await label.textContent(),/#3.*Second channel/);
 assert.equal(await number.inputValue(),'3');
 assert.deepEqual(await page.evaluate(()=>[fixtureHls.created,fixtureHls.destroyed]),[1,0]);
 await page.waitForFunction(()=>fixtureHls.stopped>0&&fixtureHls.started>0);
 await number.fill('5');await number.press('Enter');
 await page.locator('#sakGlobalWebsite').waitFor({state:'visible'});
 assert.equal(await page.locator('#sakGlobalWebsite').getAttribute('href'),'https://www.stvr.sk/televizia/live-24');
 await page.locator('#sakGlobalPlayerClose').click();
 // An unavailable channel must show its own name and message, not the previous video.
 await number.fill('4');await number.press('Enter');await overlay.waitFor({state:'visible'});await page.waitForFunction(()=>/No playable stream URL|لا يوجد رابط/.test(document.getElementById('sakGlobalPlayerMessage').textContent)).catch(async error=>{console.log('Unavailable diagnostic',await page.evaluate(()=>({title:document.getElementById('sakGlobalPlayerTitle').textContent,message:document.getElementById('sakGlobalPlayerMessage').textContent,lang:document.documentElement.lang,value:document.querySelector('#sakSiteVideoPreview input').value})));throw error});
 await page.locator('#sakGlobalPlayerClose').click();assert.match(await label.textContent(),/#4.*Unavailable channel/);await page.waitForFunction(()=>{const v=document.getElementById('sakGlobalVideo');return !v.hasAttribute('src')&&v.paused&&getComputedStyle(v).visibility==='hidden'});
 assert.equal(await page.evaluate(()=>fixtureHls.destroyed),1);
 await host.locator('.sak-tv-start').click();assert.equal(await number.inputValue(),'1');assert.equal(await host.locator('#sakGlobalVideo').count(),0);
 await page.waitForFunction(()=>document.querySelector('#sakSiteVideoPreview iframe').getAttribute('src').includes('n7eQejkXbnM'));
 // Inspect metadata without tuning, search Arabic channel digits, and filter by category.
 await page.evaluate(()=>{document.getElementById('livePopup').style.display='block'});
 const search=page.locator('#sakGlobalLiveSearch'),category=page.locator('#sakTvCategory');
 await search.fill('٣');await search.press('Enter');
 await page.locator('[data-channel-number="3"]').waitFor({state:'visible'});
 assert.equal(await page.locator('.sak-global-channel-card').count(),1);
 const beforeInspect=details;
 await page.locator('.sak-tv-preview-card').click();
 assert.match(await page.locator('#sakTvInspectName').textContent(),/#3.*Second channel/);
 assert.equal(details,beforeInspect);
 assert.equal(await overlay.isVisible(),false);
 await search.fill('');await search.press('Enter');await category.selectOption('sports');
 assert.equal(await page.locator('.sak-global-channel-card').count(),1);
 assert.equal(await page.locator('.sak-global-channel-card').getAttribute('data-channel-number'),'3');
 await category.selectOption('');
 await page.locator('#sakTvInspectPlay').click();
 await overlay.waitFor({state:'visible'});
 await page.waitForFunction(()=>document.querySelector('#sakGlobalVideo').readyState>=2);
 assert.equal(await number.inputValue(),'3');
 await page.locator('#sakTvPrevious').click();
 await page.waitForFunction(()=>document.querySelector('#sakGlobalVideo').currentSrc.includes('alpha.webm')&&document.querySelector('#sakGlobalVideo').readyState>=2);
 assert.equal(await number.inputValue(),'2');
 await page.keyboard.press('PageUp');
 await page.waitForFunction(()=>document.querySelector('#sakGlobalVideo').currentSrc.includes('beta.webm')&&document.querySelector('#sakGlobalVideo').readyState>=2);
 assert.equal(await number.inputValue(),'3');
 await page.locator('#sakTvPlayerFavorite').click();
 assert.equal(await page.locator('#sakTvPlayerFavorite').getAttribute('aria-pressed'),'true');
 await page.locator('#sakTvControls').click();
 assert.equal(await page.locator('#sakTvRemote').isVisible(),false);
 await page.locator('#sakTvControls').press('Enter');
 assert.equal(await page.locator('#sakTvRemote').isVisible(),true);
 await page.evaluate(()=>{document.getElementById('sakGlobalPlayerBox').requestFullscreen=()=>Promise.reject(new Error('unsupported'))});
 await page.locator('#sakTvFullscreen').click();
 await page.waitForFunction(()=>document.querySelector('#sakGlobalPlayerBox').classList.contains('sak-tv-expanded'));
 await page.keyboard.press('Escape');
 assert.equal(await page.locator('#sakGlobalPlayerBox').evaluate(box=>box.classList.contains('sak-tv-expanded')),false);
 await page.locator('#sakGlobalPlayerClose').click();
 await page.locator('#sakTvResume').click();
 await overlay.waitFor({state:'visible'});
 assert.equal(await number.inputValue(),'3');
 assert.equal(await page.evaluate(()=>localStorage.getItem('sakaker-tv-last-channel-v1')),'beta');
 await page.locator('#sakGlobalPlayerClose').click();
 await page.evaluate(()=>{document.getElementById('livePopup').style.display='none'});
 await play(2);await page.locator('#sakGlobalPlayerClose').click();
 await page.evaluate(()=>document.body.classList.add('locked'));await page.waitForFunction(()=>document.querySelector('#sakGlobalVideo').getAttribute('src')===null&&document.querySelector('#sakSiteVideoPreview iframe').getAttribute('src')==='about:blank');
 assert.equal(await number.inputValue(),'1');assert(await host.evaluate(h=>h.hasAttribute('data-castle-intro')));await page.close();
 console.log('PASS',width,height,'single source, close, reopen, change channel, unavailable, Start, logout');
 }
}finally{await browser.close()}
