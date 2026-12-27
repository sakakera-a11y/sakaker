import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true});
const base='http://127.0.0.1:9001';
const fixture=`<!doctype html><html lang="ar" dir="rtl"><head>
<link rel="stylesheet" href="/assets/castle-index.css">
<style>body{margin:0;color:#fff;background:#1b2b32;font:14px Arial}#sakCastleIndexModal{display:none;position:fixed;inset:0;align-items:center;justify-content:center;background:#0009}#sakCastleIndexModal.is-open{display:flex}#sakCastleIndexModal .sak-index-box{background:#09292d;box-sizing:border-box}#sakCastleIndexGrid{display:flex;flex-direction:column}#sakCastleIndexModal .sak-index-link{display:flex;align-items:center;gap:5px;color:white}#sakCastleIndexClose{position:absolute;top:8px}body.locked #sakCastleIndexIcon,body.locked #sakCastleIndexModal{display:none!important}</style></head>
<body class="locked"><div id="sakakerTopTools"></div><div id="sakakerAllIconsDock"></div>
<button id="sakMediaLibraryButton">Media</button><button id="sakEmeraldChessIcon">Games</button>
<div id="sakEntertainmentStation"></div>
<div id="livePopup" aria-hidden="true"><button id="sakLiveVideoTab">TV</button><button id="sakGlobalResetBtn">Reset</button><input id="sakGlobalLiveSearch"><button id="sakGlobalLiveSearchBtn">Search</button><div id="sakGlobalLiveResults"></div></div>
<div id="sakVideoLibraryPageOverlay"></div><div id="sakMediaLibraryDialog"></div><dialog id="sakCastleMedia-movies"></dialog>
<script type="application/json" id="sak-text-refresh-data">{"culture":[["الطاقة المتجددة","Renewable energy","درس","Lesson"]],"facts":[]}</script>
<script type="application/json" id="sakaker-direct-seven-books-20261006-js">{id:'book1',ar:'ألف ليلة وليلة',en:'One Thousand and One Nights',authorAr:'المجلد الأول',authorEn:'Volume One'}</script>
<script>window.firebaseAuth={currentUser:{uid:'alpha'}};window.opened=[];
const $=id=>document.getElementById(id);
window.SakakerLauncherRegistry={run(key){opened.push(key);if(key==='live')$('livePopup').setAttribute('aria-hidden','false');return true}};
$('sakGlobalLiveSearchBtn').onclick=()=>{$('sakGlobalLiveResults').replaceChildren();const b=document.createElement('button');b.dataset.channelId='dw-test';b.textContent='DW Arabia';b.onclick=()=>opened.push('dw-test');$('sakGlobalLiveResults').append(b)};
$('sakEmeraldChessIcon').onclick=()=>{const b=document.createElement('button');b.dataset.action='solitaire';b.onclick=()=>opened.push('solitaire');$('sakEntertainmentStation').replaceChildren(b)};
window.sakOpenCastleVideoLibrary=()=>{const f=document.createElement('iframe');f.id='sakVideoLibraryPageFrame';f.src='/__video-frame';$('sakVideoLibraryPageOverlay').replaceChildren(f);return true};
$('sakMediaLibraryButton').onclick=()=>{const b=document.createElement('button');b.dataset.sakMediaSection='movies';b.onclick=()=>{const d=$('sakCastleMedia-movies');d.innerHTML='<input class="sakCastleMediaSearch" type="search">';d.showModal()};$('sakMediaLibraryDialog').replaceChildren(b)};
</script><script src="/assets/castle-index.js" defer></script></body></html>`;
const videoData={doc:{ar:'وثائقي',en:'Documentary',seeds:[{ar:'رحلة القمر',en:'Journey to the Moon',id:'moon1234567'}]}};
const media={savedSections:{movies:[{id:'file123',name:'Castle Adventure.mp4'}]}};
try{
for(const [width,height] of [[320,720],[390,844],[844,390],[1366,768],[1920,1080]]){
 const page=await browser.newPage({viewport:{width,height},serviceWorkers:'block'});
 let remote=0,video=0,mediaCalls=0,news=0;
 await page.route('**/__personal-search',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:fixture}));
 await page.route('**/api/v1/search.json',r=>{remote++;return r.fulfill({json:{fields:['id','name','search','country'],channels:[['dw-test','DW Arabia','دي دبليو عربي','DE'],['dw-test','DW Arabia','دي دبليو عربي','DE']]}})});
 await page.route('**/videos.html',r=>{video++;return r.fulfill({contentType:'text/html; charset=utf-8',body:'<script>const DATA='+JSON.stringify(videoData)+';const I18N={};</script>'});});
 await page.route('**/media-library.json',r=>{mediaCalls++;return r.fulfill({json:media});});
 await page.route('**/api/media-library',r=>r.fulfill({json:{source:'saved',sections:media.savedSections}}));
 await page.route('**/data/news.json',r=>{news++;return r.fulfill({json:{items:[{title:'Space news',link:'https://example.invalid/news'}]}});});
 await page.route('**/__video-frame',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:'<html lang="ar"><input id="librarySearch"><button id="langBtn" onclick="document.documentElement.lang=\'en\'">EN</button><div id="library"><section data-key="doc"><button class="sectionHead" onclick="this.parentNode.classList.add(\'open\')">Documentary</button></section></div></html>'}));
 await page.goto(base+'/__personal-search');
 const icon=page.locator('#sakCastleIndexIcon'),search=page.locator('#sakCastleIndexSearch'),grid=page.locator('#sakCastleIndexGrid');
 const result=id=>grid.locator('[data-sak-result-id="'+id+'"]');
 const favorite=id=>grid.locator('[data-sak-favorite-id="'+id+'"]');
 await icon.waitFor({state:'attached'});
 assert.equal(await icon.isVisible(),false,'hidden before authentication');
 const intact=await page.evaluate(async()=>{const grid=document.getElementById('sakCastleIndexGrid'),first=grid.firstElementChild;document.body.classList.add('test-background-state');await new Promise(r=>setTimeout(r,0));document.body.classList.remove('test-background-state');await new Promise(r=>setTimeout(r,0));return grid.firstElementChild===first;});
 assert(intact,'unrelated login class changes do not rebuild the catalogue');
 await page.evaluate(()=>document.body.classList.remove('locked'));
 await icon.click();
 assert.deepEqual([remote,video,mediaCalls,news],[0,0,0,0],'no catalogue request on startup or opening index');
 const dialog=page.locator('#sakCastleIndexModal .sak-index-box');
 const rect=await dialog.boundingBox();assert(rect.x>=-1&&rect.y>=-1&&rect.x+rect.width<=width+1&&rect.y+rect.height<=height+1,'dialog stays inside viewport');
 await page.locator('#sakIndexCategory').selectOption('tools');
 await search.fill('كره القدم');
 await result('tools:football').waitFor({state:'visible'});
 const stable=await page.evaluate(async()=>{const first=document.querySelector('[data-sak-result-id="tools:football"]');document.documentElement.setAttribute('lang','ar');document.documentElement.setAttribute('dir','rtl');await new Promise(r=>setTimeout(r,350));return first===document.querySelector('[data-sak-result-id="tools:football"]');});
 assert(stable,'unchanged language and tools-only search do not redraw the result');
 await favorite('tools:football').click();
 assert.equal(await favorite('tools:football').getAttribute('aria-pressed'),'true');
 assert.deepEqual([remote,video,mediaCalls,news],[0,0,0,0],'tools-only search never loads remote content');
 await page.locator('#sakIndexCategory').selectOption('channels');
 await search.fill('دي دبليو');
 await result('channels:dw-test').waitFor({state:'visible'});
 assert.equal(await result('channels:dw-test').count(),1,'dedup by stable channel ID');
 await favorite('channels:dw-test').click();
 await page.locator('#sakIndexCategory').selectOption('videos');
 await search.fill('رحلة القمر');
 await grid.locator('[data-sak-result-id^="videos:"]').waitFor({state:'visible'});
 const videoId=await grid.locator('[data-sak-result-id^="videos:"]').getAttribute('data-sak-result-id');
 await favorite(videoId).click();
 await page.locator('#sakIndexCategory').selectOption('media');
 await search.fill('Castle Adventure');
 await result('media:file123').waitFor({state:'visible'});
 await favorite('media:file123').click();
 await page.locator('#sakIndexCategory').selectOption('articles');
 await search.fill('الطاقه المتجدده');
 await grid.locator('[data-sak-result-id^="articles:"]').waitFor({state:'visible'});
 await page.locator('#sakIndexCategory').selectOption('news');
 await search.fill('space news');
 await grid.locator('[data-sak-result-id^="news:"]').waitFor({state:'visible'});
 assert.deepEqual([remote,video,mediaCalls,news],[1,1,1,1],'each source loads once on demand');
 await page.locator('#sakIndexCategory').selectOption('all');await search.fill('');
 await page.locator('#sakIndexFavorites').click();
 assert.equal(await grid.locator('[data-sak-result-id]').count(),4);
 await page.evaluate(()=>document.documentElement.lang='en');
 await page.waitForFunction(()=>document.querySelector('#sakIndexFavorites').textContent.includes('My favorites'));
 assert.match(await result('tools:football').innerText(),/Football/);
 await page.keyboard.press('Escape');
 await page.reload();await icon.waitFor({state:'attached'});
 await page.evaluate(()=>document.body.classList.remove('locked'));
 await icon.click();await page.locator('#sakIndexFavorites').click();
 assert.equal(await grid.locator('[data-sak-result-id]').count(),4,'favorites survive reload');
 await page.evaluate(()=>{document.body.classList.add('locked');window.firebaseAuth.currentUser={uid:'beta'};});
 await icon.waitFor({state:'hidden'});
 await page.evaluate(()=>document.body.classList.remove('locked'));
 await icon.click();await page.locator('#sakIndexFavorites').click();
 assert.equal(await grid.locator('[data-sak-result-id]').count(),0,'different accounts cannot see the previous account favorites');
 await page.evaluate(()=>{document.body.classList.add('locked');window.firebaseAuth.currentUser={uid:'alpha'};});
 await icon.waitFor({state:'hidden'});await page.evaluate(()=>document.body.classList.remove('locked'));
 await icon.click();await page.locator('#sakIndexFavorites').click();
 await favorite('tools:football').click();
 assert.equal(await grid.locator('[data-sak-result-id]').count(),3,'remove favorite');
 if(width===1366){
   await result('channels:dw-test').click();
   await page.waitForFunction(()=>opened.includes('dw-test'));
   await icon.click();await page.locator('#sakIndexFavorites').click();
   await result(videoId).click();
   const frame=page.frameLocator('#sakVideoLibraryPageFrame');
   await frame.locator('[data-key="doc"].open').waitFor({state:'visible'});
   assert.equal(await frame.locator('#librarySearch').inputValue(),'رحلة القمر');
   await page.evaluate(()=>document.getElementById('sakVideoLibraryPageFrame').remove());
   await icon.click();await page.locator('#sakIndexFavorites').click();await result('media:file123').click();
   assert.equal(await page.locator('#sakCastleMedia-movies input').inputValue(),'Castle Adventure.mp4');
   await page.evaluate(()=>document.getElementById('sakCastleMedia-movies').close());
   await icon.click();await search.fill('solitaire');await result('tools:solitaire').click();
   assert(await page.evaluate(()=>opened.includes('solitaire')));
 }
 console.log('Personal search and favorites:',width,height,'PASS');
 await page.close();
}
}finally{await browser.close();}
