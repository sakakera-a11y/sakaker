import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
const { chromium }=createRequire(import.meta.url)('playwright');
const catalogue = {version:1,sections:{songs:{folderUrl:'https://drive.google.com/drive/folders/TestSongsFolder123',items:[{id:'TestSongFile12345',ar:'ملف صوتي للاختبار',en:'Audio test file',canDownload:true,resourceKey:'0-TestResource'},{id:'TestSongFile12345',ar:'Duplicate',canDownload:true},{id:'bad/id',ar:'Invalid'}]},films:{folderUrl:'https://evil.example/',items:[{id:'TestFilmFile12345',ar:'فيلم للاختبار',en:'Film test file',canDownload:false}]}}};
const base=new URL('../',import.meta.url);
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://localhost').pathname;
 if(path==='/'){res.setHeader('content-type','text/html; charset=utf-8');res.end('<!doctype html><html lang="ar" dir="rtl"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="/assets/castle-media-library.css"><button id="indexShortcut" onclick="window.sakakerOpenCastleMediaLibrary()">Index shortcut</button><script defer src="/assets/castle-media-library.js"></script></html>');return}
 if(path.endsWith('.catalog.json')){res.setHeader('content-type','application/json');res.end(JSON.stringify(catalogue));return}
 if(!['/assets/castle-media-library.js','/assets/castle-media-library.css'].includes(path)){res.statusCode=404;res.end();return}
 res.setHeader('content-type',path.endsWith('.js')?'text/javascript':'text/css');res.end(await readFile(new URL('.'+path,base)));
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
try{
 for(const viewport of [{width:390,height:844},{width:1366,height:768}]){
  const page=await browser.newPage({viewport});const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto('http://127.0.0.1:'+server.address().port);await page.locator('#sakCastleMediaLibraryLauncher').click();
  await page.locator('#sakMediaItems article').first().waitFor();
  assert.equal(await page.locator('#sakMediaItems article').count(),1);
  assert.equal(await page.locator('#sakMediaTab-songs').getAttribute('aria-selected'),'true');
  assert.equal(await page.locator('#sakCastleMediaLibrary').getAttribute('dir'),'rtl');
  assert.equal(await page.locator('.sak-media-action.download').getAttribute('href'),'https://drive.google.com/uc?export=download&id=TestSongFile12345&resourcekey=0-TestResource');
  assert.equal(await page.locator('#sakMediaBrand').getAttribute('href'),'https://sakaker.co/');
  await page.locator('#sakMediaSearch').fill('لا توجد');assert.equal(await page.locator('#sakMediaItems article').count(),0);
  await page.locator('#sakMediaSearch').fill('صوتي');assert.equal(await page.locator('#sakMediaItems article').count(),1);
  await page.locator('#sakMediaTab-films').click();assert.equal(await page.locator('#sakMediaItems article').count(),1);assert.equal(await page.locator('.sak-media-action.download').count(),0);assert.equal(await page.locator('#sakMediaFolder').isVisible(),false);
  await page.evaluate(()=>{document.documentElement.lang='en';document.documentElement.dir='ltr'});
  await page.waitForFunction(()=>document.getElementById('sakMediaTitle').textContent==='Songs & Film Library');
  assert.equal(await page.locator('#sakMediaTab-films').innerText(),'🎞\nVarious Films');assert.equal(await page.locator('#sakMediaItems h3').textContent(),'Film test file');
  await page.locator('#sakMediaTab-films').press('ArrowLeft');assert.equal(await page.locator('#sakMediaTab-songs').getAttribute('aria-selected'),'true');
  const box=await page.locator('#sakCastleMediaLibrary').boundingBox();assert(box.x>=0&&box.y>=0&&box.x+box.width<=viewport.width&&box.y+box.height<=viewport.height);
  await page.keyboard.press('Escape');await page.waitForFunction(()=>!document.getElementById('sakCastleMediaLibrary').open);
  await page.locator('#indexShortcut').click();await page.locator('#sakCastleMediaLibrary[open]').waitFor();
  await page.evaluate(()=>document.body.classList.add('locked'));await page.waitForFunction(()=>!document.getElementById('sakCastleMediaLibrary').open);
  assert.equal(await page.locator('#sakCastleMediaLibraryLauncher').isVisible(),false);assert.deepEqual(errors,[]);
  console.log(`PASS ${viewport.width}x${viewport.height}: tabs, translations, search, safe links, permitted downloads, viewport, Escape and lock`);await page.close();
 }
}finally{await browser.close();server.close()}
