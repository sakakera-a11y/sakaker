import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
import '../assets/solitaire/core.js';
const G=globalThis.SakSolitaire;
for (const path of ['index.html','assets/entertainment-station.js']) { const source=readFileSync(new URL('../'+path,import.meta.url),'utf8'); assert(/data-action="pong2"[^]*?<\/button><button[^>]*data-action="solitaire"/.test(source)); assert(source.includes("location.assign('/solitaire.html?lang='")); }
for(let i=0;i<100;i++){const a=G.deal(i%2?3:1);assert(G.validate(a));assert.equal(a.stock.length,24);assert.deepEqual(a.columns.map(x=>x.length),[1,2,3,4,5,6,7]);while(a.stock.length)G.draw(a);assert.equal(a.waste.length,24);G.draw(a);assert.equal(a.stock.length,24);assert(G.validate(a));}
const fixture=G.deal();
fixture.columns=[[{c:0,up:true}],[{c:14,up:true}],[],[],[],[],[]];fixture.foundations=[[],[],[],[]];fixture.waste=[];fixture.stock=Array.from({length:52},(_,i)=>i).filter(c=>![0,14].includes(c));assert(G.validate(fixture));
const a={kind:'column',i:0,j:0},b={kind:'column',i:1},f={kind:'foundation',i:0};
assert(G.legal(fixture,a,b));assert(G.legal(fixture,a,f));const copy=G.copy(fixture);assert(G.move(copy,a,b));assert(G.validate(copy));assert(!G.legal(copy,{kind:'column',i:1,j:0},f));
const url=process.env.SAKAKER_TEST_URL||'http://127.0.0.1:9001';
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
try {
 for(const [width,height] of [[320,720],[390,844],[844,390],[768,1024],[1366,768],[1920,1080]]){
  const context=await browser.newContext({viewport:{width,height}});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(s=>{if(!sessionStorage.getItem('solitaire-fixture-initialized')){localStorage.setItem('sakaker.solitaire.v1.guest',JSON.stringify(s));sessionStorage.setItem('solitaire-fixture-initialized','1')}},fixture);
  await page.goto(url+'/solitaire.html?lang=ar');await page.locator('#stock').waitFor();
  await page.locator('[data-card="0"]').click();await page.locator('[data-target="foundation:0:"]').click();
  assert.equal(await page.locator('#progress').innerText(),'1/52');await page.locator('#undo').click();assert.equal(await page.locator('#progress').innerText(),'0/52');
  await page.locator('#stock').click();assert.equal(await page.locator('#moves').innerText(),'1');await page.reload();assert.equal(await page.locator('#moves').innerText(),'1');
  await page.locator('#language').click();assert.equal(await page.locator('html').getAttribute('lang'),'en');assert.equal(await page.locator('#new').innerText(),'New game');
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.equal(errors.length,0,errors.join('\n'));
  // Simulate a successful authorized Drive adapter without accessing a real account.
  await page.evaluate(()=>{let data=null;const d=window.SakSolitaireDrive;d.connect=async()=> 'test@example.invalid';d.account=()=> 'test@example.invalid';d.save=async s=>{data=s;return true};d.load=async()=>data;d.disconnect=async()=>{}});
  page.on('dialog',d=>d.accept());await page.locator('#cloudSave').click();await page.getByText('Saved to Google Drive.',{exact:true}).waitFor();await page.locator('#new').click();await page.locator('#cloudLoad').click();await page.getByText('Game restored.',{exact:true}).waitFor();assert.equal(await page.locator('#moves').innerText(),'1');
  console.log('PASS',width,height);await context.close();
 }
}finally{await browser.close()}
