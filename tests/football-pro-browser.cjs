const {chromium}=require('playwright'),assert=require('node:assert/strict'),{Match}=require('../assets/football/core.js');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.FOOTBALL_CHROMIUM?{executablePath:process.env.FOOTBALL_CHROMIUM}:{}),args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const match=new Match({mode:'local',minutes:3});match.time=10;match.event='';match.eventTime=0;
  match.players.forEach((p,i)=>Object.assign(p,{x:20+(i%3),z:-28+Math.floor(i/3),cool:30,vx:0,vz:0}));
  Object.assign(match.ball,{owner:null,x:0,z:27,y:.22,vx:0,vz:30,vy:0,last:0,lastPlayer:9,delivery:{kind:'shot',team:0,from:9}});
  await page.addInitScript(save=>{
   localStorage.setItem('sak-football-v1:guest',JSON.stringify(save));
   const get=HTMLCanvasElement.prototype.getContext;
   HTMLCanvasElement.prototype.getContext=function(type,...args){if(/^webgl/i.test(type)||type==='experimental-webgl')return null;return get.call(this,type,...args)};
  },{version:1,record:{played:0,wins:0},commentary:false,quality:'low',stadiumAudio:false,match:match.serialize()});
  await page.goto('http://127.0.0.1:9001/football.html?lang=en');await page.waitForFunction(()=>window.SakFootball?.getRenderMode());
  assert.equal(await page.locator('#matchReport').isVisible(),true);
  assert.equal(await page.locator('#reportRows .report-row').count(),6);
  await page.selectOption('#castleTactic','attack');await page.selectOption('#emeraldTactic','defense');
  await page.click('#resume');assert.deepEqual(await page.evaluate(()=>SakFootball.getState().settings.tactics),['attack','defense']);
  await page.waitForFunction(()=>SakFootball.isReplaying(),null,{timeout:15000});
  assert.equal(await page.locator('#replayOverlay').isVisible(),true);
  const state=await page.evaluate(()=>SakFootball.getState());
  assert.deepEqual(state.score,[1,0]);await page.waitForTimeout(200);
  assert.equal(await page.evaluate(()=>SakFootball.getState().time),state.time);
  await page.click('#replaySkip');assert.equal(await page.locator('#replayOverlay').isVisible(),false);
  await page.click('#pause');assert.equal(await page.locator('#matchReport').isVisible(),true);
  assert.equal(await page.locator('#reportScore').textContent(),'1 : 0');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  assert.deepEqual(errors,[]);console.log('Mobile browser: tactics, actual goal, replay skip, frozen authoritative clock, statistics and layout passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
