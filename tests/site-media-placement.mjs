import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const geometryOnly=process.argv.includes('--geometry-only');
const browser=await chromium.launch({headless:true});
try{
 for(const [width,height] of [[320,720],[390,844],[844,390],[1366,768],[1920,1080]]){
  const page=await browser.newPage({viewport:{width,height},serviceWorkers:'block'});
  page.setDefaultTimeout(10000);
  await page.route(/^https?:\/\/(?!127\.0\.0\.1:9001\/)/,route=>route.abort());
  await page.goto('http://127.0.0.1:9001/index.html',{waitUntil:'commit',timeout:20000});
  await page.waitForFunction(()=>document.readyState!=='loading',null,{timeout:20000});
  const ids=['sakStudioShortcut','sakMediaLibraryButton','sakSiteVideoPreview','sakBottomHolidayCountdowns','sakAcademyLauncher','sakNewYearCorner'];
  // First simulate a successful sign-in so the application can create its site-only controls.
  const signOut=()=>page.evaluate(()=>{const login=document.getElementById('loginOverlay');document.body.classList.add('locked');login.style.setProperty('display','flex','important');login.removeAttribute('aria-hidden');});
  const signIn=()=>page.evaluate(()=>{document.body.classList.remove('locked');const login=document.getElementById('loginOverlay');login.style.setProperty('display','none','important');login.setAttribute('aria-hidden','true');});
  const hidden=()=>page.evaluate(ids=>ids.every(id=>{const e=document.getElementById(id);return e&&!e.closest('#loginOverlay')&&getComputedStyle(e).display==='none';}),ids);
  await signIn();
  await page.waitForFunction(()=>{
    const bg=document.getElementById('sakLoginNatureBackground'),r=bg?.getBoundingClientRect(),s=bg&&getComputedStyle(bg);
    return bg?.parentElement===document.body&&s.display!=='none'&&s.visibility==='visible'&&r.width>=innerWidth-1&&r.height>=innerHeight-1;
  },null,{timeout:5000});
  await page.waitForFunction(ids=>ids.every(id=>document.getElementById(id)),ids,{timeout:20000});
  await signOut();
  await page.waitForFunction(()=>{
    const bg=document.getElementById('sakLoginNatureBackground');
    return bg?.parentElement===document.getElementById('loginOverlay')&&getComputedStyle(bg).display!=='none';
  },null,{timeout:5000});
  assert(await hidden(),'site-only elements must be absent while signed out');
  await signIn();
  await page.waitForFunction(()=>window.SakakerLauncherRegistry&&document.getElementById('sakakerAIToolsLauncher')&&document.getElementById('sakakerBusinessIcon'));
  await page.evaluate(()=>window.SakakerLauncherRegistry.refresh());
  await page.waitForFunction(()=>document.getElementById('sakSiteVideoPreview')?.style.getPropertyValue('--sak-site-video-y'));
  await page.waitForTimeout(800);
  const result=await page.evaluate(()=>{
   const g=id=>document.getElementById(id),r=id=>g(id).getBoundingClientRect();
   const visible=id=>{const e=g(id),b=r(id),s=getComputedStyle(e);return s.display!=='none'&&s.visibility==='visible'&&b.width>0&&b.height>0&&b.left>=-1&&b.right<=innerWidth+1&&b.top>=-1&&b.bottom<=innerHeight+1;};
   const studio=r('sakStudioShortcut');
   const m=r('sakMediaLibraryButton'),lang=r('siteLangToggle'),a=r('sakAcademyLauncher'),v=r('sakSiteVideoPreview'),ai=r('sakakerAIToolsLauncher'),b=r('sakakerBusinessIcon'),h=r('sakChristmasCountdown'),year=r('sakNewYearCountdown');
   const c=r('sakakerVisitorCounter'),n=r('sakNewYearCorner'),l=r('loginCopyright');
   const row=r('sakakerTopCenterActions'),centered=box=>Math.abs(box.left+box.width/2-document.documentElement.clientWidth/2)<=1;
   const circle=g('sakSiteVideoPreview').querySelector('.video-circle'),frame=circle.querySelector('iframe'),style=getComputedStyle(circle),fs=getComputedStyle(frame);
   const blockers=['sakakerTopTools','logoutButton','sakakerDockReopenButton'].map(id=>g(id)?.getBoundingClientRect()).filter(r=>r?.width&&r?.height);
   const overlap=blockers.some(r=>v.left<r.right&&v.right>r.left&&v.top<r.bottom&&v.bottom>r.top);
   return {diagnostic:{clip:style.clipPath,radius:style.borderRadius,frameClip:fs.clipPath,frameRadius:fs.borderRadius,overlap,blockers:blockers.map(r=>[r.x,r.y,r.width,r.height]),circle:[circle.offsetWidth,circle.offsetHeight],frame:[frame.offsetWidth,frame.offsetHeight],inline:circle.getAttribute('style'),frameInline:frame.getAttribute('style')},rectangle:Math.abs(v.width/v.height-16/9)<.035&&style.clipPath==='none'&&style.borderRadius==='12px'&&fs.clipPath==='none'&&fs.borderRadius==='0px'&&Math.abs(frame.offsetWidth-circle.clientWidth)<=2&&Math.abs(frame.offsetHeight-circle.clientHeight)<=2&&!overlap,
    studio:visible('sakStudioShortcut')&&!!g('sakStudioShortcut').querySelector('svg path[fill="#ff80bf"]')&&!visible('emOpenBtn')&&studio.top>=m.bottom&&studio.top-m.bottom<25&&Math.abs(studio.left+studio.width/2-m.left-m.width/2)<2,
    media:visible('sakMediaLibraryButton')&&g('sakMediaLibraryButton').parentElement?.id==='sakakerTopTools'&&m.left>=lang.right&&m.left-lang.right<=12&&Math.abs(m.top+m.height/2-lang.top-lang.height/2)<=2,
    academy:visible('sakAcademyLauncher')&&g('sakAcademyLauncher').parentElement===document.body&&a.left<=12&&a.bottom<=h.top-4&&a.bottom<=l.top-4&&!g('sakSiteRatingLauncher'),
    video:visible('sakSiteVideoPreview')&&centered(v)&&v.top>=12&&v.top<innerHeight/3&&visible("sakakerTopCenterActions")&&centered(row)&&row.bottom>innerHeight/2&&row.bottom<=innerHeight&&row.top>v.bottom&&v.left>=12&&v.right<=document.documentElement.clientWidth-12&&v.bottom<=document.documentElement.clientHeight-12,
    countdowns:visible('sakChristmasCountdown')&&visible('sakNewYearCountdown')&&Math.abs(h.top-year.top)<=1&&year.left-h.right>=4&&year.left-h.right<=9&&h.left>=n.left-1&&year.right<=n.right+1,
    newYear:visible('sakNewYearCorner')&&visible('sakakerVisitorCounter')&&Math.abs(n.right-c.right)<=1&&n.top-c.bottom>=5&&n.top-c.bottom<=8&&!!g('sakNewYearCountdown')?.closest('#sakNewYearCorner'),
    logo:visible('loginCopyright')&&l.left<=3&&l.bottom>=innerHeight-12&&(l.right<=h.left||l.top-h.bottom>=4)&&l.right<=innerWidth/2,
    rects:{logo:[l.x,l.y,l.width,l.height],counter:[c.x,c.y,c.width,c.height],year:[n.x,n.y,n.width,n.height],m:[m.x,m.y,m.width,m.height],v:[v.x,v.y,v.width,v.height],h:[h.x,h.y,h.width,h.height],actions:[row.x,row.y,row.width,row.height]}};
  });
  console.log(width,height,JSON.stringify(result));assert(result.studio&&result.media&&result.academy&&result.video&&result.countdowns&&result.rectangle&&result.newYear&&result.logo,'site placements and original rectangular preview');
  if(geometryOnly){console.log('Relocking',width,height);await signOut();assert(await hidden(),'login after sign-out');console.log('Closing',width,height);await page.close();continue;}
  await page.locator('#sakStudioShortcut').click({timeout:8000});
  await page.locator('#emPanel .emClose').click();
  await page.waitForFunction(()=>!document.getElementById('emPanel')&&document.activeElement?.id==='sakStudioShortcut');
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
  await page.locator('#sakSiteVideoPreview .video-circle').click({timeout:8000});
  assert(await page.locator('#sakCrystalDialog[open]').isVisible(),'video opens');
  await page.locator('#sakCrystalDialog .crystal-close').click({timeout:8000});
  console.log('Relocking',width,height);await signOut();
  assert(await hidden(),'login after sign-out');
  console.log('Closing',width,height);
  await page.close();
 }
}finally{await browser.close();}
console.log('PASS: site-only media, countdown and video placement with login transitions'+(geometryOnly?' (geometry only)':''));
