/* Verify the Academy dock placement and retired feedback entry; exercise the archived rating module only via a test-only trigger. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const launcher = await readFile(new URL('../assets/main-dock-requested-icons.js',import.meta.url),'utf8');
const indexScript = await readFile(new URL('../assets/castle-index.js',import.meta.url),'utf8');
const indexStyle = await readFile(new URL('../assets/castle-index.css',import.meta.url),'utf8');
const module = await readFile(new URL('../assets/site-rating.js',import.meta.url),'utf8');
test('Academy replaces feedback; archived rating module retains bilingual dialog and voting integrity', async () => {
  const browser = await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH ? {executablePath:process.env.CHROMIUM_PATH} : {}),args:['--no-sandbox']});
  try {
    const page = await browser.newPage({viewport:{width:375,height:667}});
    const choices = new Map();
    let likes=2, dislikes=1, postCount=0, failRead=false, failPostAfterSave=false;
    await page.route('https://sakaker.co/**',async route=>{
      const url=new URL(route.request().url());
      if(url.pathname==='/assets/main-dock-requested-icons.js')return route.fulfill({contentType:'application/javascript',body:launcher});
      if(url.pathname==='/assets/castle-index.js')return route.fulfill({contentType:'application/javascript',body:indexScript});
      if(url.pathname==='/assets/castle-index.css')return route.fulfill({contentType:'text/css',body:indexStyle});
      if(url.pathname==='/academy.html')return route.fulfill({contentType:'text/html',body:'<!doctype html><title>Academy</title>'});
      if(url.pathname==='/assets/site-rating.js')return route.fulfill({contentType:'application/javascript',body:module});
      if(url.pathname==='/api/site-rating'){
        const token=route.request().headers().authorization;
        assert.ok(['Bearer test-token','Bearer second-token'].includes(token));
        if(failRead){failRead=false;return route.fulfill({status:503,json:{error:'rating_unavailable'}})}
        if(route.request().method()==='POST'){
          postCount++;
          if(!choices.has(token)){
            const choice=route.request().postDataJSON().choice;
            choices.set(token,choice);if(choice==='like')likes++;else dislikes++;
          }
          if(failPostAfterSave){failPostAfterSave=false;return route.fulfill({status:503,json:{error:'rating_unavailable'}})}
        }
        return route.fulfill({json:{mine:choices.get(token)||null,counts:{likes,dislikes,total:likes+dislikes}}});
      }
      return route.fulfill({contentType:'text/html',body:`<!doctype html><html lang="ar" dir="rtl"><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body class="locked"><div id="sakakerAllIconsDock"></div><div id="sakakerTopTools"></div><footer class="sakaker-copyright" style="position:fixed;bottom:4px;left:0;height:20px">سكاكر</footer><section id="sakakerBottomTimeDock" style="position:fixed;width:265px;height:50px"><div id="sakBottomHolidayCountdowns" style="height:100%">Christmas · New Year</div></section><link rel="stylesheet" href="/assets/castle-index.css"><style>body.locked #sakakerBottomTimeDock,body.locked #testRatingOpener{display:none}#testRatingOpener{position:fixed;top:10px;right:10px}</style>
      <script>window.mockUserToken='test-token';window.firebaseAuth={onAuthStateChanged(cb){const token=window.mockUserToken;queueMicrotask(()=>cb({getIdToken:async()=>token}));return ()=>{}}};document.addEventListener('keydown',e=>{if(e.key==='Escape')document.getElementById('sakakerAllIconsDock').classList.remove('sakaker-main-menu-open')});</script>
      <script defer src="/assets/castle-index.js"></script><script defer src="/assets/main-dock-requested-icons.js"></script></body></html>`});
    });
    await page.goto('https://sakaker.co/');
    const academy=page.locator('#sakAcademyLauncher');
    await academy.waitFor({state:'attached'});
    assert.equal(await academy.isVisible(),false);
    assert.equal(await page.locator('#sakSiteRatingLauncher').count(),0);
    await page.evaluate(()=>document.body.classList.remove('locked'));
    const toggleDock=async open=>{
      await page.locator('#sakakerAllIconsDock').evaluate((dock,open)=>{
        dock.classList.toggle('sakaker-main-menu-collapsed',!open);
        dock.classList.toggle('sakaker-main-menu-open',open);
      },open);
      await academy.waitFor({state:open?'visible':'hidden'});
    };
    const verifyCorner=async()=>{
      await toggleDock(false);
      assert.equal(await academy.evaluate(e=>e.parentElement.id),'sakakerAllIconsDock');
      await toggleDock(true);
      const box=await academy.boundingBox(),dock=await page.locator('#sakakerAllIconsDock').boundingBox();
      assert.ok(box.width>=44&&box.height>=44&&box.x>=dock.x-1&&box.x+box.width<=dock.x+dock.width+1);
      await toggleDock(false);
      const c=await page.locator('#sakakerBottomTimeDock').boundingBox(), f=await page.locator('footer').boundingBox();
      assert.ok(c.x<=12 && c.y+c.height<=f.y);
    };
    await verifyCorner();
    await page.evaluate(()=>document.getElementById('sakakerBottomTimeDock').style.height='70px');
    await verifyCorner();
    await page.evaluate(()=>document.getElementById('sakakerBottomTimeDock').style.height='50px');
    await verifyCorner();
    assert.equal(await page.locator('#sakCastleIndexGrid [data-sak-launcher-key="feedback"]').count(),0);
    assert.equal(await page.locator('#sakCastleIndexGrid [data-sak-launcher-key="academy"]').count(),1);
    // The old dialog is not reachable in the production UI. A test-only opener
    // preserves existing archived vote/data-integrity regression coverage.
    await page.evaluate(async()=>{const {openSiteRating}=await import('/assets/site-rating.js');const b=document.createElement('button');b.id='testRatingOpener';b.textContent='Test archived rating';b.onclick=()=>{b.focus();openSiteRating(b)};document.body.append(b)});
    const button=page.locator('#testRatingOpener');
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
    // The actual site also uses Escape to close the dock. The rating dialog
    // must keep that unrelated dock state and restore its own opener's focus.
    await page.evaluate(()=>document.getElementById('sakakerAllIconsDock').classList.add('sakaker-main-menu-open'));
    await page.keyboard.press('Escape');
    await dialog.waitFor({state:'hidden'});
    await page.waitForFunction(()=>document.activeElement?.id==='testRatingOpener');
    assert.equal(await page.locator('#sakakerAllIconsDock').evaluate(e=>e.classList.contains('sakaker-main-menu-open')),true);
    await page.evaluate(()=>document.getElementById('sakakerAllIconsDock').classList.remove('sakaker-main-menu-open'));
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
    await verifyCorner();
    await button.click();await dialog.locator('[data-choice="dislike"][aria-pressed="true"]').waitFor();
    assert.equal(await dialog.getAttribute('dir'),'rtl');
    assert.equal(postCount,1);
    await dialog.locator('.sr-close').click();
    await page.waitForFunction(()=>document.activeElement?.id==='testRatingOpener');
    // Another account can like. If the server stores a vote but the response
    // fails, Retry reads the saved choice without making a second POST.
    await page.evaluate(()=>{window.mockUserToken='second-token';document.documentElement.lang='en'});
    failPostAfterSave=true;
    await button.click();
    await dialog.locator('[data-choice="like"]:enabled').waitFor();
    await dialog.locator('[data-choice="like"]').click();
    await dialog.locator('.sr-retry').waitFor({state:'visible'});
    await dialog.locator('.sr-retry').click();
    await dialog.locator('[data-choice="like"][aria-pressed="true"]').waitFor();
    assert.equal(await dialog.locator('[data-count="likes"]').textContent(),'3');
    assert.equal(await dialog.locator('[data-count="total"]').textContent(),'5');
    assert.equal(await dialog.locator('[data-choice="dislike"]').isDisabled(),true);
    assert.equal(postCount,2);
    for(let i=0;i<3;i++){
      await dialog.locator('.sr-close').click();
      await page.waitForFunction(()=>document.activeElement?.id==='testRatingOpener');
      await button.click();
      await dialog.locator('[data-choice="like"][aria-pressed="true"]').waitFor();
    }
    assert.equal(postCount,2);
    await dialog.locator('.sr-close').click();
    assert.equal(await page.locator('#sakSiteRatingLauncher').count(),0);
    await toggleDock(true);
    await Promise.all([page.waitForURL('**/academy.html'),academy.click()]);
  } finally { await browser.close(); }
});
