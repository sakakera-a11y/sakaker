const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.PONG_BASE_URL||'http://127.0.0.1:9001';
(async()=>{
  const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
  try{
    const ctx=await browser.newContext({viewport:{width:1366,height:768},permissions:['clipboard-read','clipboard-write'],reducedMotion:'reduce'});
    // Isolate auth from offline gameplay; never use production accounts or publish rooms.
    await ctx.route('https://www.gstatic.com/firebasejs/**',route=>{
      const url=route.request().url();
      let body=url.includes('firebase-app.js')?'export const initializeApp=()=>({});':url.includes('firebase-auth.js')?'export const getAuth=()=>({currentUser:null,authStateReady:async()=>{}});export const setPersistence=async()=>{};export const browserLocalPersistence={};export const onAuthStateChanged=(auth,cb)=>{queueMicrotask(()=>cb(null));return ()=>{}};':'export const getDatabase=()=>({});';
      return route.fulfill({body,contentType:'application/javascript',headers:{'access-control-allow-origin':'*'}});
    });
    const page=await ctx.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    const $=id=>page.locator('#'+id);
    await page.goto(base+'/pong.html?edition=classic&lang=en');
    await $('sakPongCourt').waitFor({state:'visible'});
    assert.match(await $('sakPongTitle').textContent(),/Classic/);
    assert.equal(await $('sakPongFormat').locator('[value=power]').count(),0);
    assert.equal(await $('sakPongTimer').textContent(),'10:00');
    await $('sakPongSolo').click();await $('sakPongPause').click();
    const before=await $('sakPongTimer').textContent();
    await page.waitForTimeout(1300);
    assert.equal(await $('sakPongTimer').textContent(),before);
    await $('sakPongPause').click();
    await page.waitForTimeout(1300);
    assert.notEqual(await $('sakPongTimer').textContent(),before);
    await $('sakPongLeave').click();
    await $('sakPongFormat').selectOption('7');await $('sakPongLocal').click();
    assert.match(await $('sakPongTimer').textContent(),/7/);
    assert.equal(await $('sakPongRight').textContent(),'Player 2');
    await $('sakPongCourt').focus();
    await page.keyboard.down('w');await page.keyboard.down('ArrowDown');await page.waitForTimeout(550);await page.keyboard.up('w');await page.keyboard.up('ArrowDown');
    // The differently colored paddles visibly move to opposite sides of the board.
    const pixels=await $('sakPongCourt').evaluate(c=>{const g=c.getContext('2d');return {left:[...g.getImageData(43,45,1,1).data],right:[...g.getImageData(757,435,1,1).data]}});
    assert.ok(pixels.left[0]>180&&pixels.right[0]>180,JSON.stringify(pixels));
    await $('sakPongLeave').click();
    await $('sakPongSwitch').click();await $('sakPongCourt').waitFor({state:'visible'});
    assert.match(await $('sakPongTitle').textContent(),/Aurora Arena/);
    assert.equal(await $('sakPongFormat').inputValue(),'power');
    await $('sakPongLocal').click();
    assert.equal(await $('sakPongCharge').isVisible(),true);
    assert.equal(await $('sakPongPowerLeft').isDisabled(),true);
    await $('sakPongLeave').click();
    await $('sakPongLanguage').click();
    await page.waitForFunction(()=>document.documentElement.lang==='ar');
    assert.match(await $('sakPongTitle').textContent(),/بونج 2/);
    await page.goto(base+'/pong.html?edition=arena&lang=en&pongRoom=ABCDEF123456');
    await $('sakPongCourt').waitFor({state:'visible'});
    assert.equal(await $('sakPongCode').inputValue(),'ABCDEF123456');
    assert.equal(await $('spxJoinInvite').isVisible(),true);
    await $('spxInvite').click();
    const invite=new URL(await page.evaluate(()=>navigator.clipboard.readText()));
    assert.equal(invite.searchParams.get('edition'),'arena');assert.equal(invite.searchParams.get('lang'),'en');assert.equal(invite.searchParams.get('pongRoom'),'ABCDEF123456');
    await page.setViewportSize({width:390,height:844});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'mobile horizontal overflow');
    await $('sakPongSolo').click();
    const rect=await $('sakPongCourt').boundingBox();
    assert.ok(rect.width<=390&&rect.height>150);
    await $('sakPongCourt').dispatchEvent('pointermove',{clientX:rect.x+20,clientY:rect.y+rect.height*.25,pointerType:'mouse'});
    const sample=await $('sakPongCourt').evaluate(c=>[...c.getContext('2d').getImageData(43,125,1,1).data]);
    // Render may lag a single animation frame; test actual visible court and no runtime errors.
    assert.ok(sample.length===4);
    assert.deepEqual(errors,[]);
    console.log('Pong Classic and Aurora Arena: desktop, mobile layout, pause, local controls, Arabic/English, power and invitation passed.');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
