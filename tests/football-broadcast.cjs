const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.FOOTBALL_CHROMIUM?{executablePath:process.env.FOOTBALL_CHROMIUM}:{}),args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
  for(const config of [{viewport:{width:1280,height:800}},{viewport:{width:390,height:844},isMobile:true,hasTouch:true}]){
   const page=await browser.newPage(config),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{const context=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){if(/webgl/i.test(type))return null;return context.call(this,type,...args);};});
   await page.goto('http://127.0.0.1:9001/football.html?lang=en');
   await page.waitForFunction(()=>window.SakFootball?.getRenderMode());
   await page.selectOption('#mode','online');
   await page.locator('#invitation').fill('private-invitation');
   await page.click('#broadcastOpen');
   assert.ok(await page.locator('#broadcastDialog').isVisible());
   assert.equal(await page.locator('#broadcastView').getAttribute('aria-pressed'),'false');
   for(const href of ['https://obsproject.com/','https://studio.youtube.com/','https://dashboard.twitch.tv/','https://streamyard.com/']){
    const anchor=page.locator('#broadcastDialog a[href="'+href+'"]');
    assert.equal(await anchor.count(),1);assert.equal(await anchor.getAttribute('target'),'_blank');assert.match(await anchor.getAttribute('rel'),/noopener/);
   }
   await page.click('#broadcastView');
   assert.equal(await page.locator('#broadcastView').getAttribute('aria-pressed'),'true');
   await page.click('#broadcastClose');
   assert.ok(await page.locator('#broadcastBrand').isVisible());
   assert.ok(await page.locator('#invitation').isHidden());assert.ok(await page.locator('#drivePanel').isHidden());
   await page.click('#lang');assert.equal(await page.locator('#broadcastOpen').textContent(),'البث المباشر');
   await page.click('#broadcastOpen');assert.equal(await page.locator('#broadcastViewState').textContent(),'تشغيل');
   await page.click('#broadcastView');await page.click('#broadcastClose');
   assert.ok(await page.locator('#invitation').isVisible());assert.equal(await page.locator('#invitation').inputValue(),'private-invitation');
   await page.selectOption('#mode','ai');await page.click('#start');await page.click('#introSkip');
   await page.waitForFunction(()=>SakFootball.getState().time>0);
   await page.click('#broadcastOpen');await page.click('#broadcastView');
   await page.keyboard.press('Escape');
   assert.ok(await page.locator('#broadcastDialog').isHidden());
   assert.ok(await page.locator('#menu').isHidden());
   assert.ok(await page.locator('#score').isVisible());assert.ok(await page.locator('#broadcastBrand').isVisible());
   const time=await page.evaluate(()=>SakFootball.getState().time);
   await page.waitForFunction(t=>SakFootball.getState().time>t,time);
   if(config.isMobile)assert.ok(await page.locator('.stick').isVisible());
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),config.viewport.width);
   assert.deepEqual(errors,[]);await page.close();
  }
  console.log('Broadcast presentation: desktop/mobile, bilingual, platform links, privacy, active match and touch controls passed.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
