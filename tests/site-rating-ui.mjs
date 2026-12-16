/* Browser smoke test with the real launcher and rating module, mocked auth and API. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const launcher = await readFile(new URL('../assets/main-dock-requested-icons.js',import.meta.url),'utf8');
const module = await readFile(new URL('../assets/site-rating.js',import.meta.url),'utf8');
test('independent bottom-left feedback, bilingual responsive dialog, server voting and retry', async () => {
  const browser = await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH ? {executablePath:process.env.CHROMIUM_PATH} : {}),args:['--no-sandbox']});
  try {
    const page = await browser.newPage({viewport:{width:375,height:667}});
    let mine=null, likes=2, dislikes=1, postCount=0, failRead=false;
    await page.route('https://sakaker.co/**',async route=>{
      const url=new URL(route.request().url());
      if(url.pathname==='/assets/main-dock-requested-icons.js')return route.fulfill({contentType:'application/javascript',body:launcher});
      if(url.pathname==='/assets/site-rating.js')return route.fulfill({contentType:'application/javascript',body:module});
      if(url.pathname==='/api/site-rating'){
        assert.equal(route.request().headers().authorization,'Bearer test-token');
        if(failRead){failRead=false;return route.fulfill({status:503,json:{error:'rating_unavailable'}})}
        if(route.request().method()==='POST'){
          postCount++;
          if(!mine){mine=route.request().postDataJSON().choice;if(mine==='like')likes++;else dislikes++}
        }
        return route.fulfill({json:{mine,counts:{likes,dislikes,total:likes+dislikes}}});
      }
      return route.fulfill({contentType:'text/html',body:`<!doctype html><html lang="ar" dir="rtl"><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body class="locked"><div id="sakakerAllIconsDock"></div><footer class="sakaker-copyright" style="position:fixed;bottom:4px;left:0;height:38px">سكاكر</footer>
      <script>const user={getIdToken:async()=>'test-token'};window.firebaseAuth={onAuthStateChanged(cb){queueMicrotask(()=>cb(user));return ()=>{}}}</script>
      <script defer src="/assets/main-dock-requested-icons.js"></script></body></html>`});
    });
    await page.goto('https://sakaker.co/');
    const button=page.locator('#sakSiteRatingLauncher');
    await button.waitFor({state:'attached'});
    assert.equal(await button.isVisible(),false);
    await page.evaluate(()=>document.body.classList.remove('locked'));
    await button.waitFor({state:'visible'});
    assert.equal(await button.evaluate(e=>!!e.closest('#sakakerAllIconsDock')),false);
    const box=await button.boundingBox(), footer=await page.locator('footer').boundingBox();
    assert.ok(box.x<=12 && box.y>450 && box.y+box.height<footer.y);
    await button.click();
    const dialog=page.locator('#sakSiteRatingDialog');
    await dialog.waitFor({state:'visible'});
    await dialog.locator('[data-choice="like"]:enabled').waitFor();
    assert.equal(await dialog.locator('[data-count="likes"]').textContent(),'٢');
    await page.evaluate(()=>document.documentElement.lang='en');
    await dialog.getByRole('heading',{name:'Visitor & follower feedback'}).waitFor();
    assert.equal(await dialog.getAttribute('dir'),'ltr');
    const db=await dialog.boundingBox(); assert.ok(db.x>=0&&db.x+db.width<=375&&db.y>=0&&db.y+db.height<=667);
    await dialog.locator('[data-choice="dislike"]').click();
    await dialog.locator('[data-choice="dislike"][aria-pressed="true"]').waitFor();
    assert.equal(await dialog.locator('[data-count="dislikes"]').textContent(),'2');
    assert.equal(await dialog.locator('[data-choice="like"]').isDisabled(),true);
    assert.equal(postCount,1);
    await page.keyboard.press('Escape');
    await dialog.waitFor({state:'hidden'});
    assert.equal(await button.evaluate(e=>document.activeElement===e),true);
    failRead=true;
    await button.click();
    await dialog.locator('.sr-retry').waitFor({state:'visible'});
    await dialog.locator('.sr-retry').click();
    await dialog.locator('[data-choice="dislike"][aria-pressed="true"]').waitFor();
    assert.equal(postCount,1);
    await page.evaluate(()=>document.body.classList.add('locked'));
    await dialog.waitFor({state:'hidden'});
    assert.equal(await button.isVisible(),false);
    await page.setViewportSize({width:1440,height:900});
    await page.evaluate(()=>{document.body.classList.remove('locked');document.documentElement.lang='ar'});
    await button.waitFor({state:'visible'});
    const desktop=await button.boundingBox();assert.ok(desktop.x<=12&&desktop.y>750);
    await button.click();await dialog.locator('[data-choice="dislike"][aria-pressed="true"]').waitFor();
    assert.equal(await dialog.getAttribute('dir'),'rtl');
    assert.equal(postCount,1);
  } finally { await browser.close(); }
});
