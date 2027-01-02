import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const geometryOnly=process.argv.includes('--geometry-only');
const browser=await chromium.launch({headless:true});
try{
 const cases=[[320,720],[390,844],[844,390],[1366,768],[1920,1080]];
 if(geometryOnly)cases.push([390,844,'touch'],[1366,768,'desktop'],[1920,1080,'remote']);
 for(const [width,height,device] of cases){
  const page=await browser.newPage({viewport:{width,height},serviceWorkers:'block',hasTouch:device==='touch',isMobile:device==='touch',
   ...(device==='remote'?{userAgent:'Mozilla/5.0 (Linux; Android TV) AppleWebKit/537.36 Chrome/122.0 Open Browser Safari/537.36'}:{})});
  page.setDefaultTimeout(10000);
  await page.route(/^https?:\/\/(?!127\.0\.0\.1:9001\/)/,route=>route.abort());
  let tvIndexRequests=0;
  const tvRows=Array.from({length:125},(_,i)=>['tuner-test-'+i,'Tuner test '+i,'SA','news','ara',1,90]);
  tvRows[0][5]=0;tvRows[0][6]=99;
  tvRows[1][5]=0;tvRows[1][6]=0;
  tvRows[2][6]=40;
  tvRows[3]=['tuner-test-3','DW Arabia','DE','news','ara',1,98];
  tvRows[4]=['tuner-test-4','DW English','DE','news','eng',0,80];
  tvRows[5][6]=100;tvRows[6][6]=95;
  tvRows[7]=['tuner-test-7','DW Español','DE','news','spa',1,100];
  tvRows[8][6]=0;
  await page.route('**/api/v1/search.json',route=>{tvIndexRequests++;return route.fulfill({json:{fields:['id','name','country','categories','languages','online','score','browser','streams'],channels:[...tvRows,tvRows[3]].map(row=>[...row,1,1])}})});
  await page.route('**/api/v1/index.json',route=>route.fulfill({json:{counts:{channels:125}}}));
  // Small synthetic, silent WebM exercises successful playback without any external stream.
  await page.route('**/tuner-fixture.webm',route=>route.fulfill({contentType:'video/webm',body:Buffer.from('GkXfo59ChoEBQveBAULygQRC84EIQoKEd2VibUKHgQJChYECGFOAZwEAAAAAAALDEU2bdLpNu4tTq4QVSalmU6yBoU27i1OrhBZUrmtTrIHWTbuMU6uEElTDZ1OsggEjTbuMU6uEHFO7a1OsggKt7AEAAAAAAABZAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVSalmsCrXsYMPQkBNgIxMYXZmNjEuNy4xMDNXQYxMYXZmNjEuNy4xMDNEiYhAn0AAAAAAABZUrmvIrgEAAAAAAAA/14EBc8WI9kTWL0ykc2acgQAitZyDdW5kiIEAhoVWX1ZQOIOBASPjg4QL68IA4JCwgUC6gSSagQJVsIRVuYEBElTDZ/tzc59jwIBnyJlFo4dFTkNPREVSRIeMTGF2ZjYxLjcuMTAzc3PWY8CLY8WI9kTWL0ykc2ZnyKFFo4dFTkNPREVSRIeUTGF2YzYxLjE5LjEwMSBsaWJ2cHhnyKFFo4hEVVJBVElPTkSHkzAwOjAwOjAyLjAwMDAwMDAwMAAfQ7Z1QQTngQCjqIEAAICwAgCdASpAACQAAEcIhYWIhYSIAgIABo5PzMeb8VgA/v+rUICjloEAyADRAQABEBAAGAAYWC/0AAiMAACjloEBkADRAQABEBAAGAAYWC/0AAiMAACjloECWADRAQABEBAAGAAYWC/0AAiMAACjloEDIADRAQABEBAAGAAYWC/0AAiMAACjloED6ADRAQABEBAAGAAYWC/0AAiMAACjloEEsADRAQABEBAAGAAYWC/0AAiMAACjlYEFeACxAQABEBAUYABhYL/QACIwAKOWgQZAANEBAAEQEAAYABhYL/QACIwAAKOWgQcIANEBAAEQEAAYABhYL/QACIwAABxTu2uRu4+zgQC3iveBAfGCAaPwgQM=','base64')}));
  await page.route('**/api/v1/channels/tuner-test-*.json',route=>route.fulfill({json:{streams:[{url:'http://127.0.0.1:9001/tuner-fixture.webm',health:{status:'online'}}]}}));
  let posters=0;
  if(device)page.on('request',r=>{if(r.url().endsWith('/home-video-poster-v1.webp'))posters++});
  await page.goto('http://127.0.0.1:9001/index.html',{waitUntil:'commit',timeout:20000});
  await page.waitForFunction(()=>document.readyState!=='loading',null,{timeout:20000});
  await page.waitForFunction(()=>['sakCastleIndexIcon','sakMediaLibraryButton','sakSiteVideoPreview','sakAcademyLauncher','sakCastleNewspaperLauncher','sakBusinessGoldAnchor','sakakerBusinessIcon'].every(id=>document.getElementById(id)),null,{timeout:20000});
  const ids=['sakCastleIndexIcon','sakMediaLibraryButton','sakSiteVideoPreview','sakAcademyLauncher','sakCastleNewspaperLauncher','sakBusinessGoldAnchor','sakakerBusinessIcon'];
  // Restore the complete signed-out presentation, as the real auth callback does.
  const signOut=()=>page.evaluate(()=>{const login=document.getElementById('loginOverlay');document.body.classList.add('locked');login.style.setProperty('display','flex','important');login.removeAttribute('aria-hidden');});
  const hidden=()=>page.evaluate(ids=>ids.every(id=>{const e=document.getElementById(id);return e&&!e.closest('#loginOverlay')&&(getComputedStyle(e).display==='none'||!e.getClientRects().length);}),ids);
  assert(await hidden(),'login elements must be absent');
  const signature=page.locator('#loginCopyright bdi');
  assert(await signature.isVisible() && await page.locator('#svcWeekly').isVisible(),'public footer on login');
  assert.equal(await page.locator('#sakakerVisitorCounter .svc-icon').count(),0);
  assert(await signature.evaluate(el=>{
   const year=el.querySelector('#sakSignatureYears'),site=el.querySelector('.sakaker-site');
   return year.getBoundingClientRect().left<site.getBoundingClientRect().left &&
    [year,site,...document.querySelectorAll('#sakakerVisitorCounter .svc-label,#svcWeekly,#svcWeekDates')]
     .every(node=>getComputedStyle(node).color==='rgb(88, 255, 193)');
  }),'LTR copyright and emerald footer');
  await page.evaluate(()=>{document.body.classList.remove('locked');const login=document.getElementById('loginOverlay');login.style.setProperty('display','none','important');login.setAttribute('aria-hidden','true');});
  await page.waitForFunction(()=>window.SakakerLauncherRegistry&&document.getElementById('sakakerAIToolsLauncher')&&document.getElementById('sakakerBusinessIcon'));
  await page.evaluate(()=>window.SakakerLauncherRegistry.refresh());
  await page.waitForFunction(()=>document.getElementById('sakSiteVideoPreview')?.style.getPropertyValue('--sak-site-video-y'));
  await page.waitForTimeout(800);
  if(device){
   const host=page.locator('#sakSiteVideoPreview'),cover=host.locator('.sak-castle-tv-intro');
   const start=host.locator('.sak-tv-start'),input=host.locator('.sak-tv-tuner input');
   await cover.waitFor({state:'visible'});
   if(device==='remote')await page.waitForFunction(()=>document.documentElement.hasAttribute('data-sak-tv')&&Array.from(document.scripts).some(s=>s.src.includes('tv-remote.js')&&s.installRemote));
   assert.equal(posters,1);
   assert.equal(tvIndexRequests,0);
   if(device==='remote'){
    await start.focus();
    await page.keyboard.press('2');
    await page.locator('#sakRemoteNumber').waitFor({state:'visible'});
    await page.keyboard.press('Enter');
   }else{
    await input.fill('٢');
    if(device==='touch')await start.tap();else await input.press('Enter');
   }
   await page.waitForFunction(()=>document.querySelector('#sakSiteVideoPreview #sakGlobalVideo')?.currentTime>0);
   assert(!await page.locator('#sakGlobalPlayerOverlay').isVisible());
   assert(!await cover.isVisible());
   assert.equal(await input.inputValue(),'2');
   assert.equal(tvIndexRequests,1);
   await signOut();
   await page.waitForFunction(()=>document.getElementById('sakSiteVideoPreview').hasAttribute('data-castle-intro'));
   await page.evaluate(()=>{document.body.classList.remove('locked');document.getElementById('loginOverlay').style.setProperty('display','none','important')});
   await cover.waitFor({state:'visible'});
   if(device==='remote')await start.press('Enter');else if(device==='touch')await start.tap();else await start.click();
   await page.waitForFunction(()=>document.querySelector('#sakSiteVideoPreview iframe.miniVideo').src.includes('n7eQejkXbnM'));
   assert(!await cover.isVisible());
   const list=host.locator('.sak-tv-list');
   assert(await page.locator('#liveFlasher').isHidden());
   if(device==='remote')await list.press('Enter');else if(device==='touch')await list.tap();else await list.click();
   await page.locator('#livePopup').waitFor({state:'visible'});
   const close=page.locator('#closePopup');
   if(device==='remote')await close.press('Enter');else if(device==='touch')await close.tap();else await close.click();
   await page.locator('#livePopup').waitFor({state:'hidden'});
   await page.waitForFunction(()=>document.activeElement?.matches('#sakSiteVideoPreview .sak-tv-list')).catch(async error=>{
    console.log('Menu focus diagnostic',device,await page.evaluate(()=>{
     const menu=document.querySelector('#sakSiteVideoPreview .sak-tv-list');
     return [document.activeElement?.id,document.activeElement?.className,document.body.className,
       menu?.getBoundingClientRect(),menu&&getComputedStyle(menu).visibility,document.querySelector('dialog[open]')?.id];
    }));
    throw error;
   });
   assert(await page.locator('#liveFlasher').isHidden());
   console.log('PASS preview menu and focus',device);
   console.log('PASS Castle TV',device,'single poster, inline moving video, Start');
   await page.close();continue;
  }
  const result=await page.evaluate(()=>{
   const g=id=>document.getElementById(id),r=id=>g(id).getBoundingClientRect();
   const visible=id=>{const e=g(id),b=r(id),s=getComputedStyle(e);return s.display!=='none'&&s.visibility==='visible'&&b.width>0&&b.height>0&&b.left>=-1&&b.right<=innerWidth+1&&b.top>=-1&&b.bottom<=innerHeight+1;};
   const studio=r('sakCastleIndexIcon');
   const m=r('sakMediaLibraryButton'),lang=r('siteLangToggle'),a=r('sakAcademyLauncher'),v=r('sakSiteVideoPreview'),ai=r('sakakerAIToolsLauncher'),b=r('sakakerBusinessIcon');
   const c=r('sakakerVisitorCounter'),l=r('loginCopyright');
   const row=r('sakakerTopCenterActions'),centered=box=>Math.abs(box.left+box.width/2-document.documentElement.clientWidth/2)<=1;
   const circle=g('sakSiteVideoPreview').querySelector('.video-circle'),frame=circle.querySelector('iframe'),style=getComputedStyle(circle),fs=getComputedStyle(frame);
   const tuner=g('sakSiteVideoPreview').querySelector('.sak-tv-tuner'),t=tuner?.getBoundingClientRect();
   const tunerFits=!!t&&t.top>=circle.getBoundingClientRect().bottom-1&&t.bottom<=v.bottom+1&&[...tuner.querySelectorAll('input,button')].every(el=>{const b=el.getBoundingClientRect();return b.width>0&&b.height>0&&b.left>=t.left-1&&b.right<=t.right+1});
   const blockers=['sakakerTopTools','logoutButton','sakakerDockReopenButton'].map(id=>g(id)?.getBoundingClientRect()).filter(r=>r?.width&&r?.height);
   const overlap=blockers.some(r=>v.left<r.right&&v.right>r.left&&v.top<r.bottom&&v.bottom>r.top);
   return {diagnostic:{clip:style.clipPath,radius:style.borderRadius,frameClip:fs.clipPath,frameRadius:fs.borderRadius,overlap,blockers:blockers.map(r=>[r.x,r.y,r.width,r.height]),circle:[circle.offsetWidth,circle.offsetHeight],frame:[frame.offsetWidth,frame.offsetHeight],inline:circle.getAttribute('style'),frameInline:frame.getAttribute('style')},tunerFits,rectangle:Math.abs(circle.offsetWidth/circle.offsetHeight-16/9)<.035&&style.clipPath==='none'&&style.borderRadius==='12px'&&fs.clipPath==='none'&&fs.borderRadius==='0px'&&Math.abs(frame.offsetWidth-circle.clientWidth)<=2&&Math.abs(frame.offsetHeight-circle.clientHeight)<=2&&!overlap,
    studio:visible('sakCastleIndexIcon')&&!visible('emOpenBtn')&&studio.width>0&&studio.height>0&&!!g('sakCastleIndexGrid')?.querySelector('[data-sak-launcher-key="musicStudio"]'),
    media:visible('sakMediaLibraryButton')&&g('sakMediaLibraryButton').parentElement?.id==='sakakerTopTools'&&m.left>=lang.right&&m.left-lang.right<=12&&Math.abs(m.top+m.height/2-lang.top-lang.height/2)<=2,
    academy:['sakAcademyLauncher','sakakerAIToolsLauncher'].every(id=>g(id)?.closest('#sakakerAllIconsDock')&&!g(id).getClientRects().length)&&!g('sakSiteRatingLauncher'),
    video:visible('sakSiteVideoPreview')&&centered(v)&&v.top>=12&&v.top<innerHeight/3&&visible('sakBusinessGoldAnchor')&&visible('sakakerBusinessIcon')&&centered(row)&&row.bottom>innerHeight/2&&row.bottom<=innerHeight&&row.top>v.bottom&&v.left>=12&&v.right<=document.documentElement.clientWidth-12&&v.bottom<=document.documentElement.clientHeight-12,
    seasonalRemoved:!document.querySelector('#sakChristmasCountdown,#sakNewYearCountdown,#sakNewYearCorner,#sakakerNewYearGreeting,.sak-festival'),
    visitor:visible('sakakerVisitorCounter')&&Math.abs(c.bottom-l.bottom)<2&&c.left>=l.right&&!!g('svcWeekly')&&!g('svcToday')&&!g('svcOnline'),
    logo:visible('loginCopyright')&&l.left<=3&&l.bottom>=innerHeight-12&&(l.right<=c.left||l.top-c.bottom>=4)&&l.right<=innerWidth/2,
    rects:{logo:[l.x,l.y,l.width,l.height],counter:[c.x,c.y,c.width,c.height],m:[m.x,m.y,m.width,m.height],v:[v.x,v.y,v.width,v.height],actions:[row.x,row.y,row.width,row.height]}};
  });
  console.log(width,height,JSON.stringify(result));assert(result.studio&&result.media&&result.academy&&result.video&&result.seasonalRemoved&&result.rectangle&&result.tunerFits&&result.visitor&&result.logo,'site placements and original rectangular preview');
  if(geometryOnly){
   const business=page.locator('#sakakerBusinessIcon');
   assert(await business.evaluate(el=>{const a=el.parentElement,r=el.getBoundingClientRect(),image=el.querySelector('#sakYachtPaymentImage'),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return a?.parentElement?.id==='sakakerTopCenterActions'&&document.querySelectorAll('#sakakerBusinessIcon').length===1&&r.width>=44&&r.height>=44&&r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&el.contains(hit)&&getComputedStyle(a,'::before').clipPath.startsWith('polygon(')&&image?.getAttribute('src')==='/file_00000000e530821086e1b6135c3db20e.png'&&image.getBoundingClientRect().width>20}), 'business star at former newspaper position with original image');
   // The existing Business control opens the dedicated site directly, not its retired popup.
   await page.evaluate(()=>{const original=window.open;window.__sakBusinessTestRestore=()=>{window.open=original;delete window.__sakBusinessTestRestore};window.open=(url,target,features)=>{window.__sakBusinessTestOpen={url,target,features};return null;};});
   await business.click({timeout:5000});
   assert.deepEqual(await page.evaluate(()=>{const result=window.__sakBusinessTestOpen;window.__sakBusinessTestRestore();delete window.__sakBusinessTestOpen;return result;}),{url:'https://business.sakaker.co/',target:'_blank',features:'noopener,noreferrer'},'business direct link preserved');
   const paper=page.locator('#sakCastleNewspaperLauncher'),dock=page.locator('#sakakerAllIconsDock'),reopen=page.locator('#sakakerDockReopenButton');
   assert(await paper.evaluate(el=>el.parentElement?.id==='sakakerAllIconsDock'&&document.querySelectorAll('#sakCastleNewspaperLauncher').length===1),'paper belongs only to dock');
   assert(!(await paper.isVisible()),'newspaper is hidden when dock is closed');
   assert.equal(await page.locator('#sakakerTopCenterActions #sakCastleNewspaperLauncher').count(),0,'no bottom newspaper duplicate');
   await reopen.click({timeout:5000});
   await page.locator('#sakakerAllIconsDock.sakaker-main-menu-open').waitFor({state:'visible'});
   await paper.waitFor({state:'visible'});
   await paper.scrollIntoViewIfNeeded();
   await page.waitForTimeout(400);
   assert(await paper.evaluate(el=>{const b=el.getBoundingClientRect(),r=el.parentElement.getBoundingClientRect();const hit=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);return b.width>=40&&b.height>=40&&b.left>=r.left-1&&b.right<=r.right+1&&b.top>=0&&b.bottom<=innerHeight+1&&el.contains(hit);}), 'dock newspaper fits and can receive clicks');
   await paper.click({timeout:5000});
   const dialog=page.locator('#sakCastleNewspaperDialog[open]');
   await dialog.waitFor({state:'visible'});
   assert.deepEqual(await dialog.locator('[data-tab]').evaluateAll(nodes=>nodes.map(n=>n.dataset.tab)),['crossword','differences','knowledge','riddles','pair','quiz'],'all newspaper activities remain');
   await dialog.locator('[data-tab="pair"]').click();
   assert.equal(await dialog.locator('[data-tab="pair"]').getAttribute('aria-pressed'),'true','two-word challenge works');
   await page.keyboard.press('Escape');
   await dialog.waitFor({state:'hidden'});
   if(await dock.evaluate(el=>el.classList.contains('sakaker-main-menu-open')))await page.locator('#sakakerDockCloseButton').click({timeout:5000});
   await paper.waitFor({state:'hidden'});
   assert(await business.isVisible(),'business stays outside the closed dock');
   if(width===1366){
    await page.locator('#sakCastleIndexIcon').click();
    await page.locator('#sakCastleIndexGrid [data-sak-launcher-key="newspaper"]').click();
    await dialog.waitFor({state:'visible'});
    await page.keyboard.press('Escape');await dialog.waitFor({state:'hidden'});
   }
   console.log('PASS newspaper in dock',width,height);
   console.log('Relocking',width,height);await signOut();assert(await hidden(),'login after sign-out');console.log('Closing',width,height);await page.close();continue;
  }
  await page.locator('#sakCastleIndexIcon').click({timeout:8000});
  const studioLink=page.locator('#sakCastleIndexGrid [data-sak-launcher-key="musicStudio"]');
  await studioLink.click();
  await page.locator('#emPanel').waitFor({state:'visible'});
  await page.locator('#emPanel .emClose').click();
  await page.waitForFunction(()=>!document.getElementById('emPanel'));
  await page.locator('#sakCastleIndexIcon').focus();
  await page.keyboard.press('Enter');
  await studioLink.waitFor({state:'visible'});
  await page.locator('#sakCastleIndexClose').click();
  await page.waitForFunction(()=>document.activeElement?.id==='sakCastleIndexIcon');
  await page.locator('#sakMediaLibraryButton').click({timeout:8000});
  assert(await page.locator('#sakMediaLibraryDialog[open]').isVisible(),'media opens');
  const menu=page.locator('#sakMediaLibraryDialog[open]');
  assert.deepEqual(await menu.locator('[data-sak-media-section]').evaluateAll(nodes=>nodes.map(n=>n.dataset.sakMediaSection)),['movies','umm-kulthum','video-library']);
  assert(!await page.locator('#emeraldLibraryButton').isVisible(),'legacy duplicate video icon hidden');
  await menu.locator('[data-sak-media-section="video-library"]').click();
  const videoSection=page.locator('#sakVideoLibraryPageOverlay[open]');
  assert(await videoSection.isVisible(),'video library opens inside media hub');
  const frame=videoSection.locator('#sakVideoLibraryPageFrame');
  assert((await frame.getAttribute('src')).startsWith('/videos.html?'),'original video catalogue retained');
  await videoSection.locator('header button').first().click();
  assert(await menu.isVisible(),'return to unified menu');
  await menu.locator('header button').first().click();
  assert.equal(await page.locator('#sakMediaLibraryDialog[open]').count(),0);
  const tuner=page.locator('#sakSiteVideoPreview .sak-tv-tuner'),number=tuner.locator('input');
  assert.equal(tvIndexRequests,0,'channel index must not load at startup');
  const splash=page.locator('#sakSiteVideoPreview .sak-castle-tv-intro');
  assert(await splash.isVisible());
  assert(await splash.evaluate(async el=>{
   const poster=document.querySelector('video[poster$="home-video-poster-v1.webp"]');
   if(!poster||!getComputedStyle(el).backgroundImage.includes(poster.poster))return false;
   const image=new Image();
   image.src=poster.poster;
   await image.decode();
   return image.naturalWidth>0;
  }),'reuse the decodable moonlit castle poster');
  assert.match(await splash.textContent(),/تلفزيون القلعة/);
  assert.equal((await splash.locator('.ct-title-en').textContent()).trim(),'CASTLE TV');
  assert.equal(await page.locator('#sakSiteVideoPreview iframe.miniVideo').getAttribute('src'),'about:blank');
  await tuner.locator('.sak-tv-start').click();
  await page.waitForFunction(()=>document.querySelector('#sakSiteVideoPreview iframe.miniVideo').src.includes('n7eQejkXbnM'));
  assert(!await splash.isVisible());
  assert.equal(tvIndexRequests,0);
  await number.fill('١');
  await number.press('Enter');
  await page.locator('#sakTvSavedFrame').waitFor({state:'visible'});
  assert((await page.locator('#sakGlobalPlayerTitle').innerText()).startsWith('#1'),'primary channel is 1');
  await page.locator('#sakTvPlayerStart').click();
  await page.locator('#sakGlobalPlayerOverlay').waitFor({state:'hidden'});
  assert.equal(await number.inputValue(),'1');
  assert.equal(tvIndexRequests,0,'opening channel 1 does not load directory');
  await number.fill('٢');
  await number.press('Enter');
  await page.waitForFunction(()=>document.getElementById('sakGlobalPlayerTitle')?.textContent.startsWith('#2'));
  assert((await page.locator('#sakGlobalPlayerTitle').innerText()).includes('DW Español'),'first DW starts at 2 and highest checked score wins');
  await page.waitForFunction(()=>document.getElementById('sakGlobalVideo')?.readyState>=2&&getComputedStyle(document.getElementById('sakGlobalPlayerMessage')).display==='none');
  await page.locator('#sakTvPlayerStart').click();
  assert.equal(tvIndexRequests,1,'only one lazy load for channel 2');
  await number.fill('١٢٣');
  await tuner.locator('.sak-tv-open').click();
  await page.waitForFunction(()=>document.getElementById('sakGlobalPlayerTitle')?.textContent.startsWith('#123'));
  assert((await page.locator('#sakGlobalPlayerTitle').innerText()).includes('Tuner test 2'),'last number is available');
  await page.waitForFunction(()=>document.getElementById('sakGlobalVideo')?.readyState>=2&&getComputedStyle(document.getElementById('sakGlobalPlayerMessage')).display==='none');
  assert.equal(tvIndexRequests,1,'one lazy directory fetch');
  // Closing the expanded player must keep the same selected channel in the homepage preview.
  const preview=page.locator('#sakSiteVideoPreview'), miniVideo=preview.locator('#sakGlobalVideo');
  const activeSource=await page.locator('#sakGlobalVideo').evaluate(v=>v.currentSrc);
  await page.locator('#sakGlobalPlayerClose').click();
  await miniVideo.waitFor({state:'visible'});
  assert.equal(await number.inputValue(),'123');
  assert.match(await preview.locator('.sak-tv-preview-label').innerText(),/#123.*Tuner test 2/);
  assert(await miniVideo.evaluate(v=>v.muted&&!v.controls&&v.currentSrc.includes('tuner-fixture.webm')));
  assert.equal(await miniVideo.evaluate(v=>v.currentSrc),activeSource);
  assert.equal(await page.locator('#sakGlobalVideo').count(),1,'reuse the same media element');
  await page.waitForFunction(()=>document.querySelector('#sakSiteVideoPreview iframe.miniVideo')?.getAttribute('src')==='about:blank');
  await preview.locator('.video-circle').click();
  await page.locator('#sakGlobalPlayerOverlay').waitFor({state:'visible'});
  assert.match(await page.locator('#sakGlobalPlayerTitle').innerText(),/#123.*Tuner test 2/);
  assert.equal(await page.locator('#sakGlobalVideo').evaluate(v=>v.currentSrc),activeSource);
  await page.locator('#sakGlobalPlayerClose').click();
  // Directly tune another channel from the rectangular preview without resetting the list.
  await number.fill('5');await number.press('Enter');
  await page.waitForFunction(()=>document.getElementById('sakGlobalPlayerTitle')?.textContent.startsWith('#5'));
  await page.waitForFunction(()=>document.getElementById('sakGlobalVideo')?.readyState>=2);
  await page.locator('#sakGlobalPlayerClose').click();
  await miniVideo.waitFor({state:'visible'});
  assert.match(await preview.locator('.sak-tv-preview-label').innerText(),/#5.*Tuner test 6/);
  assert.equal(await number.inputValue(),'5');
  await preview.locator('.video-circle').click();
  await page.locator('#sakGlobalPlayerOverlay').waitFor({state:'visible'});
  assert.match(await page.locator('#sakGlobalPlayerTitle').innerText(),/#5.*Tuner test 6/);

  const count=page.locator('#sakGlobalTvCount');
  assert.match(await count.textContent(),/123.*1–123/,'count includes primary channel and actual last number');

  await page.locator('#sakTvPlayerStart').click();
  assert.equal(await number.inputValue(),'1');
  assert.equal(await preview.locator('#sakGlobalVideo').count(),0);
  await page.waitForFunction(()=>document.querySelector('#sakSiteVideoPreview iframe.miniVideo')?.getAttribute('src')?.includes('n7eQejkXbnM'));
  await number.fill('124');await number.press('Enter');
  await page.waitForFunction(()=>document.querySelector('#sakSiteVideoPreview .sak-tv-tuner input')?.getAttribute('aria-invalid')==='true');
  assert(!await page.locator('#sakGlobalPlayerOverlay').isVisible());
  await tuner.locator('.sak-tv-start').click();
  assert.equal(await number.inputValue(),'1');
  await tuner.locator('.sak-tv-list').click();
  await count.waitFor({state:'visible'});
  assert(!(await page.locator('#sakBusinessGoldAnchor').isVisible()),'business must not cover channel list controls');
  assert.match(await count.innerText(),/123.*1–123/,'total remains visible in channel list after Start');
  const cards=page.locator('#sakGlobalLiveResults .sak-global-channel-card');
  const ordered=()=>cards.evaluateAll(nodes=>nodes.map(node=>[node.dataset.channelNumber,node.dataset.channelId]));
  const first=await ordered();
  assert.deepEqual(first.slice(0,7),[['1','sakaker-primary-tv'],['2','tuner-test-7'],['3','tuner-test-3'],['4','tuner-test-5'],['5','tuner-test-6'],['6','tuner-test-9'],['7','tuner-test-10']],'primary, all DW, online ordered by score');
  await page.locator('#sakGlobalMoreBtn').click();await page.locator('#sakGlobalMoreBtn').click();
  const full=await ordered();
  assert.equal(full.length,123,'unique available channels retained');
  assert.deepEqual(full.map(row=>Number(row[0])),Array.from({length:123},(_,i)=>i+1),'continuous numbering');
  assert.deepEqual(full.slice(-4).map(row=>row[1]),['tuner-test-123','tuner-test-124','tuner-test-8','tuner-test-2'],'unavailable channels skipped');
  await page.locator('#sakGlobalLiveFilters button[data-filter="dw"]').click();
  assert.deepEqual(await ordered(),first.slice(1,3),'DW filter preserves assigned channel numbers');
  await page.locator('#sakGlobalLiveFilters button[data-filter="all"]').click();
  await page.locator('#sakGlobalLiveSearch').fill('Tuner test 124');
  await page.locator('#sakGlobalLiveSearchBtn').click();
  assert.match(await count.innerText(),/123.*1–123/,'total does not change with search filters');
  assert.equal(tvIndexRequests,1,'opening list and displaying count do not refetch directory');
  await page.locator('#closePopup').click();
  await page.locator('#sakBusinessGoldAnchor').waitFor({state:'visible'});
  await page.locator('#livePopup').waitFor({state:'hidden'});
  await page.locator('#sakSiteVideoPreview .video-circle').click({timeout:8000});
  assert(await page.locator('#sakCrystalDialog[open]').isVisible(),'video opens');
  await page.locator('#sakCrystalDialog .crystal-close').click({timeout:8000});
  console.log('Relocking',width,height);await signOut();
  assert(await hidden(),'login after sign-out');
  console.log('Closing',width,height);
  await page.close();
 }
}finally{await browser.close();}
console.log('PASS: site-only media, visitor counter and video placement with login transitions'+(geometryOnly?' (geometry only)':''));
