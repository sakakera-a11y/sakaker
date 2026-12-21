const {chromium}=require('playwright'),assert=require('node:assert/strict'),{api}=require('./football-rooms.cjs');
(async()=>{
 const {request}=await api(),browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--autoplay-policy=no-user-gesture-required','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 try{
  const context=await browser.newContext({viewport:{width:800,height:600},permissions:['microphone']});
  // Real browser WebRTC peers. Only HTTP signalling is routed to the actual handler backed by SQLite.
  await context.route('**/api/football-room',async route=>{const response=await request(route.request().postDataJSON());await route.fulfill({status:response.status,body:await response.text(),contentType:'application/json'});});
  // CI has no public STUN access; host candidates connect on the same machine. Production uses STUN.
  await context.addInitScript(()=>{const Native=window.RTCPeerConnection;const getContext=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){if(/^webgl/i.test(type)||type==='experimental-webgl')return null;return getContext.call(this,type,...args);};window.__testPeers=[];window.RTCPeerConnection=class extends Native{constructor(){super({iceServers:[]});window.__testPeers.push(this);}};});
  const host=await context.newPage(),guest=await context.newPage(),errors=[];
  for(const p of [host,guest])p.on('pageerror',e=>errors.push(e.message));
  await host.goto('http://127.0.0.1:9001/football.html?lang=en',{waitUntil:'domcontentloaded',timeout:90000});await host.waitForFunction(()=>window.SakFootball?.getOnlineState());assert.equal(await host.evaluate(()=>SakFootball.getRenderMode()),'2D');
  await host.selectOption('#quality','low');await host.selectOption('#mode','online');await host.click('#host');
  await host.waitForFunction(()=>/#[ ]*room=[a-f0-9]{32}/.test(document.getElementById('invitation').value),null,{timeout:25000});
  const invite=await host.locator('#invitation').inputValue();assert.match(invite,/#room=[a-f0-9]{32}$/);
  await guest.goto(invite,{waitUntil:'domcontentloaded',timeout:90000});await guest.waitForFunction(()=>window.SakFootball?.getOnlineState());assert.equal(await guest.evaluate(()=>SakFootball.getRenderMode()),'2D');assert.equal(await guest.locator('#mode').inputValue(),'online');await guest.selectOption('#quality','low');await guest.click('#joinRoom');
  await Promise.all([host,guest].map(p=>p.waitForFunction(()=>SakFootball.getOnlineState().connected,null,{timeout:45000})));
  assert.equal(await host.evaluate(()=>SakFootball.getOnlineState().role),'host');assert.equal(await guest.evaluate(()=>SakFootball.getOnlineState().role),'guest');
  for(const p of [host,guest]){assert.equal(await p.evaluate(()=>SakFootball.getOnlineState().microphone),false);assert.equal(await p.locator('#micToggle').getAttribute('aria-pressed'),'false');}
  await host.click('#broadcastOpen');await host.click('#broadcastView');await host.click('#broadcastClose');assert.ok(await host.locator('#broadcastBrand').isVisible());assert.equal(await host.evaluate(()=>SakFootball.getOnlineState().connected),true);
  await host.click('#micToggle');await host.waitForFunction(()=>SakFootball.getOnlineState().microphone,null,{timeout:15000});
  await guest.waitForFunction(async()=>{const pc=window.__testPeers.at(-1);if(!pc)return false;return [...(await pc.getStats()).values()].some(s=>s.type==='inbound-rtp'&&s.kind==='audio'&&s.bytesReceived>100);},null,{timeout:30000});
  await guest.click('#micToggle');await guest.waitForFunction(()=>SakFootball.getOnlineState().microphone,null,{timeout:15000});await host.waitForFunction(async()=>{const pc=window.__testPeers.at(-1);if(!pc)return false;return [...(await pc.getStats()).values()].some(s=>s.type==='inbound-rtp'&&s.kind==='audio'&&s.bytesReceived>100);},null,{timeout:30000});
  await host.click('#micToggle');await host.waitForFunction(()=>!SakFootball.getOnlineState().microphone);
  if(await host.locator('#introSkip').isVisible())await host.click('#introSkip');await guest.waitForFunction(()=>SakFootball.getState().time>0,null,{timeout:35000});
  await host.click('#pause');await guest.waitForFunction(()=>!SakFootball.getOnlineState().connected,null,{timeout:20000});
  assert.equal(await guest.evaluate(()=>SakFootball.getOnlineState().microphone),false);
  assert.deepEqual(errors,[]);console.log('Two real Chromium peers: invite link, match state, optional bidirectional microphone, mute and disconnect passed.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
