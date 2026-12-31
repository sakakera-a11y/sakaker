import { chromium } from "playwright";
import fs from "node:fs/promises";

const cases = [[320,720],[360,800],[390,844],[430,932],[844,390],[768,1024],[1024,768],[1366,768],[1920,1080],[2560,1440]];
const report = { generatedAt: new Date().toISOString(), cases: [], pageErrors: [], consoleErrors: [], notes: [] };
const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined
});

// The UI smoke test simulates the signed-in presentation on localhost.
// Serve deterministic signed-out Firebase SDK fixtures in the test browser only;
// production Firebase, provider login and backend operations are never changed.
const firebaseFixtures = {
  "firebase-app.js": 'const apps=[]; export function initializeApp(config){const app={options:config};apps.push(app);return app} export const getApps=()=>apps;',
  "firebase-analytics.js": 'export const getAnalytics=()=>null;',
  "firebase-auth.js": 'const auth={currentUser:null}; export const getAuth=()=>auth, browserLocalPersistence={}, setPersistence=async()=>{}, signOut=async()=>{}, getRedirectResult=async()=>null, signInWithRedirect=async()=>{throw Error("External redirect is outside UI smoke scope")}, signInWithPopup=async()=>{throw Error("External login is outside UI smoke scope")}; export function onAuthStateChanged(a,cb){queueMicrotask(()=>cb(null));return ()=>{}} class Provider{setCustomParameters(){} addScope(){}} export {Provider as GoogleAuthProvider,Provider as FacebookAuthProvider,Provider as OAuthProvider};',
  "firebase-firestore.js": 'export const getFirestore=()=>({}), doc=(db,...path)=>({path}), getDoc=async()=>({exists:()=>false,data:()=>({})}), setDoc=async()=>{}, updateDoc=async()=>{}, writeBatch=()=>({set(){return this},update(){return this},commit:async()=>{}}), increment=n=>n, runTransaction=async()=>{}, onSnapshot=()=>()=>{}, serverTimestamp=()=>0;',
  "firebase-database.js": 'export const getDatabase=()=>({}), ref=(db,path)=>({path}), push=()=>({key:"test"}), set=async()=>{}, update=async()=>{}, remove=async()=>{}, onValue=()=>()=>{}, onDisconnect=()=>({remove:async()=>{}}), serverTimestamp=()=>0;',
  "firebase-storage.js": 'export const getStorage=()=>({});'
};

function addFailure(row, message) {
  row.failure = row.failure ? `${row.failure}; ${message}` : message;
}

try {
  for (const [width, height] of cases) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
    await page.route("https://www.gstatic.com/firebasejs/12.16.0/*", async route => {
      const filename = new URL(route.request().url()).pathname.split("/").at(-1);
      const body = firebaseFixtures[filename];
      if (body === undefined) return route.continue();
      await route.fulfill({ status: 200, contentType: "application/javascript", headers: {"access-control-allow-origin":"*"}, body });
    });
    page.on("pageerror", error => report.pageErrors.push({ viewport: `${width}x${height}`, message: error.message, stack: error.stack?.slice(0, 1800) }));
    page.on("console", message => {
      if (message.type() === "error") report.consoleErrors.push({ viewport: `${width}x${height}`, message: message.text().slice(0, 500) });
    });
    const row = { viewport: `${width}x${height}` };
    const lockedRequests=[];const recordLocked=request=>lockedRequests.push(request.url());page.on('request',recordLocked);
    // Record any radio launcher insertion, even if old scripts hide it immediately.
    await page.addInitScript(() => {
      const selector = "#sakSecondStreamCorner,#sakSecondStreamCircle,#sakSecondStreamCircleSecure";
      window.__sakRadioLauncherSeen = false;
      window.__sakLoginLayoutShifts=[];
      if(PerformanceObserver.supportedEntryTypes.includes('layout-shift')){
        new PerformanceObserver(list=>{
          if(!document.body?.classList.contains('locked'))return;
          for(const entry of list.getEntries())if(!entry.hadRecentInput&&entry.sources?.some(source=>source.node instanceof Element&&source.node.closest('#loginBox,#sakLoginTopControls,#sakakerWatermarkClock,#sakLoginPianoFooter')))window.__sakLoginLayoutShifts.push(entry.value);
        }).observe({type:'layout-shift',buffered:true});
      }
      const check = node => {
        if (node instanceof Element && (node.matches(selector) || node.querySelector(selector))) window.__sakRadioLauncherSeen = true;
      };
      new MutationObserver(records => records.forEach(record => record.addedNodes.forEach(check)))
        .observe(document, { childList: true, subtree: true });
    });
    try {
      const response = await page.goto("http://127.0.0.1:9001/index.html", { waitUntil: "commit", timeout: 20000 });
      await page.waitForFunction(() => document.readyState !== "loading", null, { timeout: 20000 });
      row.httpStatus = response?.status() ?? null;
      // Wait until the initial auth check has set the login state before
      // simulating the signed-in presentation for this browser-only test.
      await page.waitForFunction(() => document.getElementById("loginOverlay")?.style.getPropertyPriority("display") === "important", null, { timeout: 15000 });
      // The decorative lock/title is removed in both locales without moving the login controls.
      const titleState = () => page.evaluate(() => {
        const title=document.getElementById("loginTitle");
        const controls=["bird-sound-btn","loginLanguageButton","googleButton","microsoftButton","facebookLoginButton"];
        const lang=document.getElementById('loginLanguageButton').getBoundingClientRect();
        const sound=document.getElementById('bird-sound-btn').getBoundingClientRect();
        const clock=document.getElementById('sakakerWatermarkClock').getBoundingClientRect();
        const corner=Math.abs(innerWidth-lang.right-8)<=2&&Math.abs(lang.top-8)<=2&&
          Math.abs(lang.top-sound.top)<=2&&lang.left-sound.right>=4&&lang.left-sound.right<=10&&
          (clock.right<=sound.left||clock.top>=sound.bottom)&&[lang,sound].every((r,i)=>
            document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)?.id===(i?'bird-sound-btn':'loginLanguageButton'));
        return {corner,hidden:!!title&&getComputedStyle(title).display==="none"&&!title.textContent.trim()&&title.getBoundingClientRect().height===0,
          controls:controls.every(id=>{const el=document.getElementById(id);if(!el)return false;const r=el.getBoundingClientRect(),s=getComputedStyle(el);return r.width>0&&r.height>0&&s.display!=="none"&&s.visibility!=="hidden"}),
          hint:document.getElementById("sakLoginPianoFooter")?.textContent.trim(),
          lang:document.documentElement.lang};
      });
      // Auth and legacy layout scripts can initialize before the locale listener is installed.
      await page.waitForFunction(() => {
        const button=document.getElementById("loginLanguageButton"),box=document.getElementById("loginBox");
        const en=document.documentElement.lang==="en";
        return typeof button?.onclick==="function"&&button.textContent.trim()===(en?"العربية":"English")&&box?.getAttribute("aria-label")===(en?"Login":"تسجيل الدخول");
      },null,{timeout:15000});
      const initialTitleState=await titleState();
      row.siteOnlyHiddenAtLogin=await page.evaluate(()=>{
        const ids=['sakMediaLibraryButton','sakBottomHolidayCountdowns','sakSiteVideoPreview','sakAcademyLauncher','sakNewYearCorner'];
        const station=document.getElementById('sakEmeraldChessIcon');
        if(station && getComputedStyle(station).display!=='none')return false;
        return ids.every(id=>{const e=document.getElementById(id);return !!e&&getComputedStyle(e).display==='none'&&!e.closest('#loginOverlay');});
      });
      const loginLang=page.locator("#loginLanguageButton");
      await loginLang.click({timeout:8000});
      await page.waitForFunction(old=>document.documentElement.lang!==old,initialTitleState.lang,{timeout:15000});
      const translatedTitleState=await titleState();
      await loginLang.click({timeout:8000});
      await page.waitForFunction(old=>document.documentElement.lang===old,initialTitleState.lang,{timeout:15000});
      row.loginCorner=initialTitleState.corner&&translatedTitleState.corner;
      row.loginTitleRemoved=initialTitleState.hidden&&initialTitleState.controls&&translatedTitleState.hidden&&translatedTitleState.controls;
      row.emeraldLoginPanel=await page.evaluate(()=>{
        const box=document.getElementById("loginBox");
        const ids=["googleButton","microsoftButton","facebookLoginButton"];
        const panel=getComputedStyle(box),before=getComputedStyle(box,"::before"),after=getComputedStyle(box,"::after");
        const buttons=ids.map(id=>{
          const el=document.getElementById(id),style=getComputedStyle(el),r=el.getBoundingClientRect();
          return style.color==="rgb(255, 220, 115)"&&style.textShadow.includes("rgba(255, 211, 108")&&style.backgroundImage.includes("linear-gradient")&&style.borderTopStyle==="solid"&&style.pointerEvents!=="none"&&r.height>=43&&r.left>=0&&r.right<=innerWidth+1;
        });
        const goldText=["#sakLoginNatureBackground .sak-nature-signature","#loginLanguageButton"].every(selector=>{const style=getComputedStyle(document.querySelector(selector));return style.color==="rgb(255, 220, 115)"&&style.textShadow.includes("rgba(255, 211, 108");});
        return goldText&&panel.backgroundImage.includes("radial-gradient")&&panel.backdropFilter==="none"&&before.pointerEvents==="none"&&after.pointerEvents==="none"&&buttons.every(Boolean);
      });
      const hintMatches = state => state.hint === (state.lang==="en"?"Enjoy playing the piano in the background using your keyboard.":"استمتع الآن بالعزف على البيانو في الخلفية باستخدام لوحة المفاتيح.");
      row.pianoFooter = await page.evaluate(() => {
        const el=document.getElementById("sakLoginPianoFooter");
        if(!el)return {ok:false};
        const style=getComputedStyle(el),r=el.getBoundingClientRect();
        const signature=document.querySelector("#sakLoginNatureBackground .sak-nature-signature");
        const ok=style.display!=="none"&&style.visibility==="visible"&&r.width>0&&r.height>0&&style.position==="fixed"&&r.top<=24&&r.left<=28&&r.left>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight&&style.color==="rgb(255, 220, 115)"&&style.animationName==="none"&&signature&&getComputedStyle(signature).display==="none";
        return {ok,rect:[r.left,r.top,r.width,r.height],color:style.color};
      });
      row.pianoFooter.translated=hintMatches(initialTitleState)&&hintMatches(translatedTitleState);
      // Login uses the repository's Firefly MP4 as a muted, responsive background.
      row.loginNatureBackground = await page.evaluate(async () => {
        const bg=document.getElementById("sakLoginNatureBackground");
        const video=bg?.querySelector("#sakLoginFireflyVideo");
        const source=video?.querySelector('source[type="video/mp4"]');
        const signature=bg?.querySelector(".sak-nature-signature");
        if(!bg||!video||!source||!signature)return {ok:false};
        const style=getComputedStyle(video),hostStyle=getComputedStyle(bg),r=bg.getBoundingClientRect(),sr=signature.getBoundingClientRect();
        const ok=source.dataset.src==="/3c36bf17-f44a-4221-ad37-695c82e178ba.mp4?v=20261224-home-video-v2"&&source.type==="video/mp4"&&
          video.muted&&video.loop&&video.playsInline&&style.objectFit==="cover"&&style.position==="absolute"&&
          hostStyle.display!=="none"&&hostStyle.pointerEvents==="none"&&r.width>=innerWidth-1&&r.height>=innerHeight-1&&
          signature.textContent==="sakaker.co"&&
          !bg.querySelector("canvas");
        return {ok,muted:video.muted,loop:video.loop,playsInline:video.playsInline,source:source.getAttribute("src"),viewport:[r.width,r.height]};
      });
      row.loginNatureBackground.playback=await page.waitForFunction(()=>{const v=document.getElementById('sakLoginFireflyVideo');return v?.readyState>=2&&!v.paused&&v.currentTime>0;},null,{timeout:12000}).then(()=>true).catch(()=>false);
      row.loginNatureBackground.media=await page.evaluate(()=>{const v=document.getElementById('sakLoginFireflyVideo');return {currentSrc:v.currentSrc,readyState:v.readyState,networkState:v.networkState,error:v.error?.message,canPlayMP4:v.canPlayType('video/mp4; codecs="avc1.64001f"'),canPlayWebM:v.canPlayType('video/webm; codecs="vp9"')};});
      row.loginNatureBackground.noHomeLoad=!lockedRequests.some(url=>['/Firefly%20.mp4','/assets/login-castle/home-background-v1.webm'].includes(new URL(url).pathname));
      if([390,1366].includes(width)){
        await page.emulateMedia({reducedMotion:'reduce'});
        row.loginNatureBackground.reducedMotion=await page.waitForFunction(()=>{const v=document.getElementById('sakLoginFireflyVideo');return v?.paused&&getComputedStyle(v).display==='none';},null,{timeout:3000}).then(()=>true).catch(()=>false);
        await page.emulateMedia({reducedMotion:'no-preference'});
      }
      page.off('request',recordLocked);
      row.loginStartup=await page.evaluate(()=>{
        const critical=document.getElementById('sak-login-first-paint-critical');
        const box=document.getElementById('loginBox').getBoundingClientRect(),clock=document.getElementById('sakakerWatermarkClock').getBoundingClientRect();
        return !!critical&&critical.parentElement===document.head&&!document.getElementById('sakakerSiteBirdsVideo')&&!document.getElementById('sakPayPalSDK')&&!document.getElementById('sak-shopping-restored-loader')&&box.top>=clock.bottom&&box.left>=0&&box.right<=innerWidth+1;
      });
      const paperButton=page.locator('#sakCastleNewspaperLauncher');
      if(await paperButton.isVisible())addFailure(row,'newspaper visible on login');
      row.loginLayoutShift=await page.evaluate(()=>window.__sakLoginLayoutShifts.reduce((sum,value)=>sum+value,0));
      row.loginStartup=row.loginStartup&&row.loginLayoutShift<=0.15&&!lockedRequests.some(url=>url.includes('gemini_video_birds_login.mp4')||url.includes('gemini_generated_video_5b142333.mp4')||url.includes('paypal.com/sdk/js')||url.includes('/assets/shopping/launcher.js'));
      await page.evaluate(() => {
        document.body.classList.remove("locked");
        const login = document.getElementById("loginOverlay");
        if (login) {
          login.style.setProperty("display", "none", "important");
          login.setAttribute("aria-hidden", "true");
        }
      });
      await page.waitForFunction(() => getComputedStyle(document.body).backgroundImage.includes('emerald-gateway-wide-v1.webp'), null, { timeout: 10000 });
      row.siteBackground = await page.evaluate(() => {
        const style=getComputedStyle(document.body);
        return style.backgroundImage.includes('emerald-gateway-wide-v1.webp') &&
          style.backgroundSize==='cover' &&
          !document.querySelector('#sakSiteGeminiBackground,#sakakerMainVideoBackground,#sakakerSiteBirdsVideo');
      });
      row.homePlayback=await page.waitForFunction(()=>{const v=document.getElementById('sakakerHomepageVideoBackground'),login=document.getElementById('sakLoginFireflyVideo');if(!v)return false;const r=v.getBoundingClientRect(),s=getComputedStyle(v);return (v.currentSrc.includes('Firefly%20.mp4')||v.currentSrc.includes('home-background-v1.webm'))&&v.readyState>=2&&!v.paused&&v.currentTime>0&&v.muted&&v.loop&&s.objectFit==='cover'&&r.width>=innerWidth-1&&r.height>=innerHeight-1&&login?.paused;},null,{timeout:12000}).then(()=>true).catch(()=>false);
      row.homeMedia=await page.evaluate(()=>{const v=document.getElementById('sakakerHomepageVideoBackground');return v&&{currentSrc:v.currentSrc,readyState:v.readyState,networkState:v.networkState,error:v.error?.message};});
      console.log('BACKGROUND CHECK '+JSON.stringify({viewport:row.viewport,login:row.loginNatureBackground,homepagePoster:row.siteBackground,homepagePlayback:row.homePlayback,homeMedia:row.homeMedia}));
      if(!row.siteBackground||!row.homePlayback||!row.loginNatureBackground.playback||!row.loginNatureBackground.noHomeLoad)addFailure(row,'background playback, loading isolation or fallback failed');
      await page.waitForFunction(() => !!window.SakakerLauncherRegistry, null, { timeout: 10000 });
      await page.evaluate(() => window.SakakerLauncherRegistry.refresh());
      await page.waitForTimeout(800);
      row.siteOnlyPlacement=await page.evaluate(()=>{
        const get=id=>document.getElementById(id);
        const rect=id=>get(id)?.getBoundingClientRect();
        const visible=id=>{const e=get(id),r=rect(id);return !!e&&r.width>0&&r.height>0&&getComputedStyle(e).visibility==='visible'&&getComputedStyle(e).display!=='none'&&r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1;};
        const m=rect('sakMediaLibraryButton'),lang=rect('siteLangToggle'),a=rect('sakAcademyLauncher'),v=rect('sakSiteVideoPreview'),d=rect('sakakerDockReopenButton'),year=rect('sakNewYearCountdown');
        if(!m||!lang||!a||!v||!d||!year)return {ok:false};
        const circle=get('sakSiteVideoPreview').querySelector('.video-circle'),style=circle&&getComputedStyle(circle);
        const media=visible('sakMediaLibraryButton')&&get('sakMediaLibraryButton').parentElement?.id==='sakakerTopTools'&&m.left>=lang.right&&m.left-lang.right<=12&&Math.abs(m.top+m.height/2-lang.top-lang.height/2)<=2;
        const video=visible('sakSiteVideoPreview')&&Math.abs(v.left+v.width/2-document.documentElement.clientWidth/2)<=1&&v.top>=12&&v.top<innerHeight/3&&(!d.height||v.left>=d.right||v.right<=d.left||v.top>=d.bottom||v.bottom<=d.top)&&v.left>=12&&v.right<=document.documentElement.clientWidth-12&&v.bottom<=document.documentElement.clientHeight-12&&Math.abs(circle.offsetWidth/circle.offsetHeight-16/9)<.035&&style?.clipPath==='none'&&style?.borderRadius==='12px';
        const c=rect('sakakerVisitorCounter'),n=rect('sakNewYearCorner'),l=rect('loginCopyright');
        const countdowns=!get('sakChristmasCountdown')&&!!n&&visible('sakNewYearCountdown')&&get('sakNewYearCorner').querySelectorAll('.sak-festival').length===1&&Math.abs(year.left-n.left)<=1&&Math.abs(year.right-n.right)<=1;
        const newYear=!!c&&!!n&&visible('sakNewYearCorner')&&visible('sakakerVisitorCounter')&&Math.abs(n.right-c.right)<=1&&n.top-c.bottom>=5&&n.top-c.bottom<=8&&!!get('sakNewYearCountdown')?.closest('#sakNewYearCorner');
        const logo=!!l&&visible('loginCopyright')&&l.left<=3&&l.bottom>=innerHeight-12&&(l.right<=year.left||l.top-year.bottom>=4)&&l.right<=innerWidth/2;
        return {ok:media&&video&&countdowns&&newYear&&logo,checks:{media,video,countdowns,newYear,logo},footer:[l?.x,l?.y,l?.width,l?.height],counter:[c?.x,c?.y,c?.width,c?.height],newYear:[n?.x,n?.y,n?.width,n?.height],media:[m.x,m.y,m.width,m.height],video:[v.x,v.y,v.width,v.height],countdowns:[year.x,year.y,year.width,year.height],dock:[d.x,d.y,d.width,d.height]};
      });
      await page.locator('#sakMediaLibraryButton').click({timeout:8000});
      row.siteMediaDialogOpens=await page.locator('#sakMediaLibraryDialog[open]').isVisible();
      await page.locator('#sakMediaLibraryDialog[open] button').first().click();
      row.siteMediaDialogCloses=!await page.locator('#sakMediaLibraryDialog[open]').count();
      // Exercise both library sections against the shipped index when Drive is unavailable.
      // A fixture replaces the third-party frame; this checks our UI, not Drive playback.
      if([390,844,1366,1920].includes(width)){
        await page.route("**/api/media-library",route=>route.fulfill({status:503,contentType:"application/json",body:'{"error":"test_offline"}'}));
        await page.route("https://drive.google.com/file/d/*/preview",route=>route.fulfill({status:200,contentType:"text/html",body:"<!doctype html><title>Media preview fixture</title>"}));
        row.mediaPlayer={};
        for(const [index,id] of ["movies","umm-kulthum"].entries()){
          await page.locator('#sakMediaLibraryButton').click();
          await page.locator('#sakMediaLibraryDialog[open] .sakCastleSectionButton').nth(index).click();
          const d=page.locator('#sakCastleMedia-'+id+'[open]');
          const file=d.locator('[data-sak-file-id]').first();
          await file.waitFor({state:"visible"});
          const fileId=await file.getAttribute("data-sak-file-id");
          await file.click();
          const iframe=d.locator(".sakCastleMediaStage iframe");
          await iframe.waitFor({state:"visible"});
          await page.waitForFunction(id=>document.querySelector('#sakCastleMedia-'+id+' .sakMediaFrameStatus')?.hidden,id,{timeout:8000});
          const player=await d.evaluate((el,fileId)=>{
            const frame=el.querySelector(".sakCastleMediaStage iframe"),f=frame.getBoundingClientRect(),r=el.getBoundingClientRect();
            const link=el.querySelector(".sakCastlePlayerControls a"),controls=el.querySelector(".sakCastlePlayerControls").getBoundingClientRect();
            return frame.src==="https://drive.google.com/file/d/"+fileId+"/preview"&&link.href==="https://drive.google.com/file/d/"+fileId+"/view"&&frame.allowFullscreen&&
              f.width>100&&f.height>80&&r.left>=-1&&r.top>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&f.top>=controls.bottom-1;
          },fileId);
          await d.locator(".sakCastlePlayerControls button").first().click();
          const returned=await file.isVisible()&&await iframe.count()===0;
          await d.locator("header button").first().click();
          await page.locator('#sakMediaLibraryDialog[open] header button').click();
          row.mediaPlayer[id]=player&&returned;
        }
        if(!Object.values(row.mediaPlayer).every(Boolean))addFailure(row,"media player geometry, preview fallback or back navigation failed");
      }


      row.layout = await page.evaluate(() => ({
        viewportWidth: innerWidth,
        documentWidth: document.documentElement.scrollWidth,
        documentHeight: document.documentElement.scrollHeight,
        menuButton: !!document.getElementById("sakakerDockReopenButton"),
        dock: !!document.getElementById("sakakerAllIconsDock"),

        standaloneFootballAbsent: !document.getElementById("sakFootballLauncher") && document.getElementById("sakEmeraldChessIcon")?.parentElement===document.body,

        paymentButtonHidden: (() => {
          const e = document.getElementById("sakPaymentLaunch");
          if (!e) return true;
          const s = getComputedStyle(e), r = e.getBoundingClientRect();
          return s.display === "none" || s.visibility === "hidden" || Number(s.opacity) === 0 || !r.width || !r.height;
        })()
      }));

      row.registry = await page.evaluate(() => {
        const registry = window.SakakerLauncherRegistry;
        return {
          exists: !!registry,
          version: registry?.version || null,
          live: registry?.entries?.live?.placement || null,
          videoLibrary: registry?.entries?.videoLibrary?.placement || null,
          creative: registry?.entries?.creative?.placement || null,
          facebook: registry?.entries?.facebook?.placement || null,
          football: registry?.entries?.football?.placement || null,
          ship: registry?.entries?.ship?.placement || null
        };
      });

      const reopen = page.locator("#sakakerDockReopenButton");
      await reopen.waitFor({ state: "visible", timeout: 10000 });
      row.dockReopenButtonVisible = await reopen.isVisible().catch(() => false);
      await reopen.click({ timeout: 8000, force: true });
      await page.waitForFunction(() => document.getElementById("sakakerAllIconsDock")?.classList.contains("sakaker-main-menu-open"));
      row.menuOpened = true;
      const checkTools=async open=>{
        const ids=['sakAcademyLauncher','sakakerAIToolsLauncher'];
        await page.waitForFunction(({ids,open})=>ids.every(id=>{
          const el=document.getElementById(id);
          return el?.closest('#sakakerAllIconsDock')&&!!el.getClientRects().length===open;
        }),{ids,open},{timeout:5000});
        if(open)await page.waitForTimeout(450);
        return page.evaluate(({ids,open})=>{
          const buttons=ids.map(id=>document.getElementById(id));
          return buttons.every((el,i)=>{
            if(document.querySelectorAll('#'+el.id).length!==1)return false;
            if(!open)return !el.getClientRects().length;
            const r=el.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
            return r.width>=40&&r.height>=40&&el.contains(hit)&&(!i||!!(buttons[i-1].compareDocumentPosition(el)&Node.DOCUMENT_POSITION_FOLLOWING));
          });
        },{ids,open});
      };
      row.trioOpen=await checkTools(true);
      row.businessPosition=await page.locator('#sakakerBusinessIcon').evaluate(el=>el.parentElement?.parentElement?.id==='sakakerTopCenterActions'&&getComputedStyle(el.parentElement,'::before').clipPath.startsWith('polygon(')&&!!el.getClientRects().length&&!!el.querySelector('#sakYachtPaymentImage'));
      if(!row.businessPosition)addFailure(row,'business should use its original image in a star frame outside the dock');
      if(width===390||width===1366){
        await page.locator('#sakakerAIToolsLauncher').click({timeout:5000});
        await page.locator('#sakakerAIToolsModal.is-open').waitFor({state:'visible',timeout:5000});
        await page.locator('#sakakerAIToolsModal .sakaker-ai-tools-close').click({timeout:5000});
        await page.locator('#sakakerAIToolsModal').waitFor({state:'hidden',timeout:5000});
      }
      row.clearTimers=await page.evaluate(()=>!document.getElementById('sakChristmasCountdown')&&['sakNewYearCountdown'].every(id=>{
        const card=document.getElementById(id);
        return card&&[card,...card.querySelectorAll('.sak-festival-unit')].every(el=>{
          const s=getComputedStyle(el);
          return s.backgroundImage==='none'&&s.backgroundColor==='rgba(0, 0, 0, 0)';
        });
      }));

      const dockClose = page.locator("#sakakerDockCloseButton");
      row.dockCloseButtonVisible = await dockClose.isVisible().catch(() => false);
      if (row.dockCloseButtonVisible) {
        await dockClose.click({ timeout: 5000 });
        await page.waitForFunction(() => document.getElementById("sakakerAllIconsDock")?.classList.contains("sakaker-main-menu-collapsed"));
        row.dockClosedByButton = true;
        row.trioClosed=await checkTools(false);
        row.dockReopenButtonVisible = await reopen.isVisible().catch(() => false);
        await reopen.click({ timeout: 5000, force: true });
        await page.waitForFunction(() => document.getElementById("sakakerAllIconsDock")?.classList.contains("sakaker-main-menu-open"));
        row.dockReopenedByButton = true;
        row.trioReopened=await checkTools(true);
      }

      await page.keyboard.press("Escape");
      await page.waitForTimeout(100);
      row.trioEscape=await checkTools(false);
      row.menuClosedByEscape = await page.locator("#sakakerAllIconsDock.sakaker-main-menu-open").count() === 0;
      await paperButton.waitFor({state:'hidden',timeout:5000});
      const paperHiddenWithDock=await paperButton.evaluate(button=>button.parentElement?.id==='sakakerAllIconsDock'&&!button.getClientRects().length);
      await reopen.click({timeout:5000,force:true});
      await page.waitForFunction(()=>document.getElementById('sakakerAllIconsDock')?.classList.contains('sakaker-main-menu-open'));
      await paperButton.waitFor({state:'visible',timeout:5000});
      await paperButton.scrollIntoViewIfNeeded();
      await page.waitForTimeout(400);
      row.paperPosition=paperHiddenWithDock&&await paperButton.evaluate(button=>{
        const dock=document.getElementById('sakakerAllIconsDock'),b=button.getBoundingClientRect(),r=dock.getBoundingClientRect();
        const hit=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);
        return button.parentElement===dock&&document.querySelectorAll('#sakCastleNewspaperLauncher').length===1&&
          !document.querySelector('#sakakerTopCenterActions #sakCastleNewspaperLauncher')&&
          !!button.querySelector('svg')&&!!button.getAttribute('aria-label')&&b.width>=40&&b.height>=40&&
          b.left>=r.left-1&&b.right<=r.right+1&&b.top>=0&&b.bottom<=innerHeight+1&&button.contains(hit);
      });
      if(!row.paperPosition) addFailure(row,'newspaper must be a visible, unique dock tile only when dock is open');
      await paperButton.click({timeout:5000});
      const paperDialog=page.locator('#sakCastleNewspaperDialog');
      await paperDialog.waitFor({state:'visible',timeout:5000});
      await page.keyboard.press('Escape');
      await paperDialog.waitFor({state:'hidden',timeout:5000});
      if (!(await page.locator("#sakakerAllIconsDock.sakaker-main-menu-open").count())) {
        await reopen.click({ timeout: 5000, force: true });
        await page.waitForFunction(() => document.getElementById("sakakerAllIconsDock")?.classList.contains("sakaker-main-menu-open"));
      }
      row.dockOpenForTargetTests = true;

      row.dockTargets = await page.evaluate(async () => {
        const dock = document.getElementById("sakakerAllIconsDock");
        if (!dock) return { count: 0, blocked: [] };
        const nodes = [...dock.querySelectorAll("button,a,[role='button'],.icon-card,.sak-shore-gull,.launcher")];
        const visible = nodes.filter(e => {
          const r = e.getBoundingClientRect(), s = getComputedStyle(e);
          return r.width > 8 && r.height > 8 && s.display !== "none" && s.visibility !== "hidden" && Number(s.opacity) > 0;
        });
        const blocked = [];
        for (const e of visible) {
          if (e.id === "sakShoppingIcon") continue;
          e.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
          // Wait for layout to settle before hit-testing after a scroll.
          await new Promise(requestAnimationFrame);
          const r = e.getBoundingClientRect();
          if (!(r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight)) {
            blocked.push({ id: e.id, outOfViewport: true }); continue;
          }
          const x = Math.max(0, Math.min(innerWidth - 1, r.left + r.width / 2));
          const y = Math.max(0, Math.min(innerHeight - 1, r.top + r.height / 2));
          const top = document.elementFromPoint(x, y);
          if (top !== e && !e.contains(top)) blocked.push({ id: e.id, coveredBy: top?.id || top?.className || top?.tagName, rect: {x:r.x,y:r.y,width:r.width,height:r.height}, dockScroll: dock.scrollTop, dockHeight: dock.clientHeight, dockScrollHeight: dock.scrollHeight });
        }
        return { count: visible.length, blocked: blocked.slice(0, 30) };
      });


      row.compactDock = await page.evaluate(() => {
        const d=document.getElementById("sakakerAllIconsDock"), s=getComputedStyle(d);
        const r=d.getBoundingClientRect();
        const columns=s.gridTemplateColumns.split(/\s+/).filter(x=>parseFloat(x)>0);
        return {columns:columns.length,gap:parseFloat(s.columnGap),rowGap:parseFloat(s.rowGap),
          inViewport:r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1};
      });
      row.retiredVisibleInDock = await page.evaluate(() => {
        const dock = document.getElementById("sakakerAllIconsDock");
        if (!dock) return [];
        return ["facebookVideoIcon","shipIcon_new","sakTitanicShipLauncher","sakCreativeIcon","castleStoriesIndexCard","sakThoughtsStoriesDockIcon"].filter(id => {
          const e = document.getElementById(id);
          if (!e || !dock.contains(e)) return false;
          const r = e.getBoundingClientRect(), s = getComputedStyle(e);
          return r.width > 0 && r.height > 0 && s.display !== "none" && s.visibility !== "hidden" && Number(s.opacity) > 0;
        });
      });

      const shoppingButton = page.locator("#sakShoppingIcon");
      await shoppingButton.waitFor({state:'attached',timeout:10000}).catch(()=>{});
      row.shoppingLauncherFound = await shoppingButton.count() > 0;
      if (row.shoppingLauncherFound) {
        await shoppingButton.scrollIntoViewIfNeeded();
        await shoppingButton.click({ timeout: 8000 });
        await page.waitForTimeout(300);
        row.shoppingDialogOpened = await page.locator("#sakShoppingDialog").evaluate(el => el instanceof HTMLDialogElement && el.open).catch(() => false);
        if (row.shoppingDialogOpened) await page.keyboard.press("Escape");
      } else row.shoppingDialogOpened = false;

      row.liveChannelsButtonIndependent = await page.evaluate(() => {
        const dock = document.getElementById("sakakerAllIconsDock");
        const button = document.getElementById("liveFlasher");
        return !!button && (!dock || !dock.contains(button)) && button.parentElement?.id === "sakakerTopCenterActions";
      });
      const liveButton = page.locator("#liveFlasher");
      if (await liveButton.count()) {
        await liveButton.click({ timeout: 5000, force: true });
        await page.waitForTimeout(250);
        row.liveChannelsOpened = await page.evaluate(() => {
          const trigger = document.getElementById("liveFlasher"), popup = document.getElementById("livePopup");
          return trigger?.getAttribute("aria-expanded") === "true" && !!popup && getComputedStyle(popup).display !== "none" && getComputedStyle(popup).visibility !== "hidden";
        });
        const liveClose = page.locator("#closePopup");
        row.liveCloseButtonVisible = await liveClose.isVisible().catch(() => false);
        if (row.liveCloseButtonVisible) await liveClose.click({ timeout: 5000 });
        await page.waitForTimeout(100);
        row.liveChannelsClosed = await page.evaluate(() => {
          const trigger = document.getElementById("liveFlasher"), popup = document.getElementById("livePopup");
          return trigger?.getAttribute("aria-expanded") === "false" && (!popup || getComputedStyle(popup).display === "none");
        });
      } else {
        row.liveChannelsOpened = false;
        row.liveChannelsClosed = false;
        row.liveCloseButtonVisible = false;
      }

      // One visible media launcher, with the legacy dock icon hidden.
      row.videoLibraryUnified = await page.evaluate(()=>{
        const old=document.getElementById("emeraldLibraryButton"),button=document.getElementById("sakMediaLibraryButton");
        return !!button&&button.getClientRects().length>0&&(!old||!old.getClientRects().length)&&button.parentElement?.id==="sakakerTopTools";
      });
      const libraryButton=page.locator("#sakMediaLibraryButton");
      if(await libraryButton.isVisible()){
        await libraryButton.focus();
        await page.keyboard.press("Enter");
        const menu=page.locator("#sakMediaLibraryDialog[open]");
        await menu.waitFor({state:"visible"});
        row.mediaSectionKeys=await menu.locator("[data-sak-media-section]").evaluateAll(nodes=>nodes.map(node=>node.dataset.sakMediaSection));
        const tab=menu.locator('[data-sak-media-section="video-library"]');
        await tab.focus();await page.keyboard.press("Enter");
        row.libraryOpenedByKeyboard=await page.waitForFunction(()=>{
          const trigger=document.getElementById("sakMediaLibraryButton"),overlay=document.getElementById("sakVideoLibraryPageOverlay"),frame=document.getElementById("sakVideoLibraryPageFrame");
          if(!overlay?.open||!frame)return false;
          const r=overlay.getBoundingClientRect(),f=frame.getBoundingClientRect();
          return trigger?.getAttribute("aria-expanded")==="true"&&frame.src.includes("/videos.html?")&&f.width>100&&f.height>80&&r.left>=-1&&r.top>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1;
        },null,{timeout:5000}).then(()=>true).catch(()=>false);
        if(row.libraryOpenedByKeyboard){
          await page.locator("#sakVideoLibraryPageOverlay[open] header button").first().click();
          await menu.waitFor({state:"visible"});
          row.videoLibraryBackToSections=await menu.locator('[data-sak-media-section="movies"]').isVisible()&&await menu.locator('[data-sak-media-section="umm-kulthum"]').isVisible();
          await menu.locator('[data-sak-media-section="video-library"]').click();
          await page.locator("#sakVideoLibraryPageClose").click();
          row.libraryClosedAndFocusRestored=await page.waitForFunction(()=>{
            const trigger=document.getElementById("sakMediaLibraryButton"),overlay=document.getElementById("sakVideoLibraryPageOverlay");
            return trigger?.getAttribute("aria-expanded")==="false"&&!overlay?.open&&!document.getElementById("sakVideoLibraryPageFrame")&&document.activeElement===trigger;
          },null,{timeout:3000}).then(()=>true).catch(()=>false);
        }
      }
      // The index is a permanent toolbar shortcut, not a dock tile.
      const indexButton=page.locator("#sakCastleIndexIcon");
      const indexModal=page.locator("#sakCastleIndexModal");
      const languageButton=page.locator("#siteLangToggle");
      if(await page.locator("#sakakerAllIconsDock.sakaker-main-menu-open").count()){
        await page.locator("#sakakerDockCloseButton").click();
        await page.waitForFunction(()=>!document.getElementById("sakakerAllIconsDock")?.classList.contains("sakaker-main-menu-open"));
      }
      // The real entertainment launcher must open a tightly packed three-column grid.
      const entertainment=page.locator("#sakEmeraldChessIcon");
      if(await entertainment.isVisible()){
        await entertainment.scrollIntoViewIfNeeded();
        await entertainment.click({timeout:5000});
        const station=page.locator("#sakEntertainmentStation");
        await station.waitFor({state:"visible",timeout:5000});
        row.entertainmentLayout=await station.evaluate(el=>{
          const grid=el.querySelector("#sakEntertainmentGrid"), style=getComputedStyle(grid);
          const cards=[...grid.querySelectorAll(".sak-ent-item")];
          const rows=new Set(cards.map(c=>Math.round(c.getBoundingClientRect().top)));
          const games=cards.map(c=>c.dataset.action);
          const ball=grid.querySelector('[data-action="football"]'),r=ball?.getBoundingClientRect();
          const hit=r&&document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
          const football=!!ball&&ball.contains(hit)&&ball.getAttribute('aria-label')===(document.documentElement.lang==='en'?'Football':'كرة القدم');
          return {football,games,count:cards.length,columns:style.gridTemplateColumns.split(/\s+/).length,rows:rows.size,gap:parseFloat(style.columnGap),solitaireAdjacent:cards.findIndex(c=>c.dataset.action==='solitaire')===cards.findIndex(c=>c.dataset.action==='pong2')+1,
            allInside:cards.every(c=>{const r=c.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1&&r.width>=44&&r.height>=44})};
        });
        if([390,844,1366].includes(width)){
          const poolButton=station.locator('[data-action="billiards"]');
          await poolButton.click({timeout:5000});
          const pool=page.frameLocator('#sakPoolDialog iframe');
          await pool.locator('#board').waitFor({state:'visible',timeout:10000});
          await pool.locator('#mode').selectOption('local');
          const dimensions=await pool.locator('#board').evaluate(async el=>{
            await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
            const b=el.getBoundingClientRect(),s=document.getElementById('shoot').getBoundingClientRect();
            const fits=b.width>140&&b.height>100&&[b,s].every(r=>r.left>=-1&&r.top>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1);
            return {fits,board:b.toJSON(),shoot:s.toJSON(),width:innerWidth,height:innerHeight};
          });
          row.poolGeometry=dimensions;
          if(!dimensions.fits||dimensions.height<height*.9||dimensions.width<width*.9)addFailure(row,'Billiards table overflow '+JSON.stringify(dimensions));
          const first=await pool.locator('#status').textContent();
          await pool.locator('#shoot').click({timeout:5000});
          if(first===await pool.locator('#status').textContent())addFailure(row,'Billiards break did not start');
          await pool.locator('#shoot:enabled').waitFor({timeout:12000});
          await pool.locator('#reset').click();
          await pool.locator('#help').click();
          await pool.locator('#ok').click();
          await pool.locator('#exit').click();
          await poolButton.waitFor({state:'visible',timeout:5000});
          row.billiardsReturned=await page.locator('#sakPoolDialog').count()===0;
          if(!row.billiardsReturned)addFailure(row,'Billiards did not return to station');
        }
        await station.locator("#sakEntertainmentClose").click();
        await station.waitFor({state:"hidden"});
      }

      await indexButton.waitFor({state:"visible",timeout:5000});
      row.castleIndexPlacement=await indexButton.evaluate(el=>{
        const lang=document.getElementById("siteLangToggle"),a=lang.getBoundingClientRect(),b=el.getBoundingClientRect();
        const top=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);
        return {outsideDock:!el.closest("#sakakerAllIconsDock"),sameToolbar:el.parentElement===lang.parentElement,below:b.top>=a.bottom-1,aligned:Math.abs(a.x+a.width/2-b.x-b.width/2)<=3,insideViewport:b.left>=0&&b.right<=innerWidth&&b.top>=0&&b.bottom<=innerHeight,hit:top===el||el.contains(top),langBox:{x:a.x,y:a.y,w:a.width,h:a.height},indexBox:{x:b.x,y:b.y,w:b.width,h:b.height},coveredBy:top?.id||top?.className||top?.tagName};
      });
      await indexButton.click();
      await indexModal.waitFor({state:"visible",timeout:5000});

      row.indexCompact=await indexModal.evaluate(el=>{
        const groups=[...el.querySelectorAll(".sak-index-tiles")];
        return groups.length===5&&groups.every(g=>{
          const s=getComputedStyle(g),r=g.getBoundingClientRect();
          return parseFloat(s.columnGap)<=6&&r.left>=-1&&r.right<=innerWidth+1&&
            [...g.querySelectorAll(".sak-index-link")].every(b=>{const t=b.getBoundingClientRect();return t.width>=44&&t.height>=44&&t.left>=r.left-1&&t.right<=r.right+1});
        });
      });

      // Assert named destinations, including separate Pong editions. Additional
      // entries must meet the same validity checks without a stale fixed count.
      const inspectCatalogue = () => {
        const required = [
          "videoLibrary","textLibrary","ebooks","thoughtsStories","culture","fact","wisdom","castleStories","academy","about",
          "newspaper","crossword","differences","knowledge","riddles","quiz","twoWords",
          "live","media","radio","player","age","musicStudio","creative","chess","pong","football","pong2","solitaire",
          "billiards","checkers","snake","siteNews","audioVideo","forum","chat","visitorPosts","facebook","youtube",
          "castleTour","maps","ship","business","shopping","ai","manuscripts"
        ];
        const buttons = [...document.querySelectorAll("#sakCastleIndexGrid .sak-index-link")];
        const keys = buttons.map(b=>b.dataset.sakLauncherKey);
        const registry = window.SakakerLauncherRegistry;
        const invalid = buttons.filter((b,i)=>!registry.has(keys[i]) || !registry.entries[keys[i]] ||
          b.dataset.sakResultId!=="tools:"+keys[i] || b.disabled || !b.textContent.trim() || !b.getClientRects().length);
        const missing = required.filter(key=>!keys.includes(key));
        return {total:keys.length, bound:keys.length-invalid.length, keys, missing,
          invalid:invalid.map(b=>b.dataset.sakResultId),unique:new Set(keys).size===keys.length,
          groups:document.querySelectorAll("#sakCastleIndexGrid .sak-index-group").length};
      };
      row.castleIndexBindings = await page.evaluate(inspectCatalogue);
      const startLang=await page.evaluate(()=>document.documentElement.lang);
      const currentEnglish=startLang.startsWith("en");
      row.castleIndexIntro=await indexModal.locator("#sakCastleIndexIntro").textContent();
      const indexSearch=page.locator("#sakCastleIndexSearch");
      await indexSearch.fill(currentEnglish?"Riddles":"الألغاز");
      row.castleIndexSearch=await page.locator("#sakCastleIndexGrid .sak-index-link:visible").count()===1&&await page.locator('#sakCastleIndexGrid [data-sak-launcher-key="riddles"]').isVisible();
      await page.keyboard.press("Escape");
      await indexModal.waitFor({state:"hidden"});
      row.indexEscapeFocus=await indexButton.evaluate(el=>document.activeElement===el);
      await languageButton.click();
      await page.waitForFunction(old=>document.documentElement.lang!==old,startLang,{timeout:5000});
      row.footballTranslated=await page.waitForFunction(wasEnglish=>document.querySelector('#sakEntertainmentGrid [data-action="football"]')?.getAttribute('aria-label')===(wasEnglish?"كرة القدم":"Football"),currentEnglish,{timeout:5000}).then(()=>true).catch(()=>false);
      await indexButton.click();
      await indexModal.waitFor({state:"visible"});
      row.castleIndexTranslated=await indexModal.evaluate((el,wasEnglish)=>{
        const text=el.querySelector("#sakCastleIndexIntro").textContent;
        const label=el.querySelector('[data-sak-launcher-key="riddles"]').textContent;
        return wasEnglish?el.dir==="rtl"&&text.includes("تسهيلًا")&&label.includes("الألغاز"):el.dir==="ltr"&&text.includes("explore the castle")&&label.includes("Riddles");
      },currentEnglish);
      const translated = await page.evaluate(inspectCatalogue);
      row.castleIndexTranslated &&= !translated.invalid.length && !translated.missing.length &&
        translated.unique && translated.groups===5 && translated.total===row.castleIndexBindings.total &&
        translated.keys.every(key=>row.castleIndexBindings.keys.includes(key));
      await page.locator("#sakCastleIndexClose").click();
      await indexModal.waitFor({state:"hidden"});
      await languageButton.click();
      await page.waitForFunction(old=>document.documentElement.lang===old,startLang,{timeout:5000});
      // Exercise several real destinations without using the dock. Include the
      // individual newspaper activities and make sure the index closes first.
      if(width===390||width===1366){
        row.castleIndexDestinations={};
        for(const [key,tab] of [["riddles","riddles"],["quiz","quiz"],["crossword","crossword"],["differences","differences"],["knowledge","knowledge"],["twoWords","pair"]]){
          await indexButton.click();
          await indexModal.locator('[data-sak-launcher-key="'+key+'"]').click();
          const paper=page.locator("#sakCastleNewspaperDialog");
          await paper.waitFor({state:"visible",timeout:5000}).catch(async error=>{
            const debug=await page.evaluate(()=>({locked:document.body.classList.contains("locked"),direct:typeof window.sakakerOpenCastleNewspaper,launcher:!!document.getElementById("sakCastleNewspaperLauncher"),dialog:!!document.getElementById("sakCastleNewspaperDialog"),open:document.getElementById("sakCastleNewspaperDialog")?.open,indexOpen:document.getElementById("sakCastleIndexModal")?.classList.contains("is-open"),status:document.getElementById("sakCastleIndexStatus")?.hidden?"hidden":document.getElementById("sakCastleIndexStatus")?.textContent,focus:document.activeElement?.outerHTML?.slice(0,250)})); 
            const directTest=await page.evaluate(()=>{try{return {returned:window.sakakerOpenCastleNewspaper('riddles'),open:document.getElementById("sakCastleNewspaperDialog")?.open}}catch(error){return {error:String(error),stack:error.stack}}});
            debug.directTest=directTest;
            throw new Error(error.message+" newspaper diagnostics "+JSON.stringify(debug));
          });
          row.castleIndexDestinations[key]=await paper.locator('[data-tab="'+tab+'"]').getAttribute("aria-pressed")==="true"&&!(await indexModal.isVisible());
          if(key==="riddles"){
            const before=await paper.getAttribute("dir");
            await paper.locator("#cnLangToggle").click();
            row.castleIndexDestinations.newspaperLanguage=await paper.getAttribute("dir")!==before&&await paper.locator('[data-tab="riddles"]').getAttribute("aria-pressed")==="true";
            await paper.locator("#cnLangToggle").click();
          }
          await paper.locator(".cn-head .cn-close").last().click();
          await paper.waitFor({state:"hidden"});
        }
        for(const [key,selector,close] of [
          ["media","#sakMediaLibraryDialog[open]","header button"],
          ["ship","#sakShipDialog[open]","#closeShip_new"],
          ["siteNews","#folderModal",".close"]
        ]){
          await indexButton.click();
          await indexModal.locator('[data-sak-launcher-key="'+key+'"]').click();
          const target=page.locator(selector);
          await target.waitFor({state:"visible",timeout:5000});
          row.castleIndexDestinations[key]=!(await indexModal.isVisible());
          await target.locator(close).first().click();
          await target.waitFor({state:"hidden"});
        }
        await indexButton.click();
        await indexModal.locator('[data-sak-launcher-key="videoLibrary"]').click();
        row.castleIndexDestinations.videoLibrary=await page.waitForFunction(()=>document.getElementById("sakVideoLibraryPageOverlay")?.open,null,{timeout:5000}).then(()=>true).catch(()=>false);
        if(row.castleIndexDestinations.videoLibrary)await page.locator("#sakVideoLibraryPageClose").click({force:true});

      }
      row.duplicateDomIds = await page.evaluate(() => {
        const ids = [...document.querySelectorAll("[id]")].map(e => e.id).filter(Boolean);
        return [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];
      });

      row.feedbackRetired=await page.evaluate(()=>!document.querySelector('#sakSiteRatingLauncher,#sakCastleIndexGrid [data-sak-launcher-key="feedback"]')&&!window.SakakerLauncherRegistry.entries.feedback&&!!document.querySelector('#sakCastleIndexGrid [data-sak-launcher-key="academy"]'));
      if(!row.feedbackRetired)addFailure(row,"visitor feedback launcher returned or Academy index entry missing");
      row.legacyDownloadAbsent = await page.evaluate(() => !document.querySelector("#sakCastleManuscriptsLauncher,#sakCastleManuscriptsSlot") && !document.querySelector(".sakaker-top-download") && document.querySelector("#sakakerAllIconsDock #sakakerAIToolsLauncher")!==null && window.SakakerLauncherRegistry.entries.manuscripts.placement==="index");
      if (!row.legacyDownloadAbsent) addFailure(row,"retired download launcher returned or AI launcher moved outside dock");
      row.officialDownloadAbsent = await page.evaluate(() => {
        window.openSakakerOfficialYoutubeStation();
        const dialog=document.getElementById("sakakerOfficialYoutubeModal");
        const ok=dialog?.open && !dialog.querySelector(".sak-yt-download-app") && [".sak-yt-subscribe",".sak-yt-visit",".sak-yt-share"].every(selector=>dialog.querySelector(selector));
        dialog?.querySelector(".sak-yt-close")?.click();
        return !!ok;
      });
      if(!row.officialDownloadAbsent)addFailure(row,"official channel download returned or channel actions missing");
      row.radioLauncherAbsent = await page.evaluate(() => !window.__sakRadioLauncherSeen && !document.querySelector("#sakSecondStreamCorner,#sakSecondStreamCircle,#sakSecondStreamCircleSecure"));
      if (!row.radioLauncherAbsent) addFailure(row, "retired radio launcher was inserted");
      if (width <= 430) await page.screenshot({ path: `artifacts/sakaker-${width}x${height}.png`, fullPage: true });
      if (!row.pianoFooter?.ok||!row.pianoFooter.translated) addFailure(row,"piano footer language, gold colour or corner placement failed");
      if (!row.loginCorner) addFailure(row,"Login language and sound must stay together at top right in both locales");
      if (!row.loginTitleRemoved) addFailure(row,"login lock/title remains visible or controls are missing");
      if(!row.loginStartup) addFailure(row,"hidden video or checkout SDK loaded before login, or login startup geometry/CLS failed");
      if(!row.emeraldLoginPanel) addFailure(row,"Emerald login panel colors, sizing or control accessibility failed");
      if(!row.siteOnlyHiddenAtLogin||!row.siteOnlyPlacement?.ok||!row.siteMediaDialogOpens||!row.siteMediaDialogCloses)addFailure(row,"site-only media/countdown/video placement or dialog interaction failed");
      if (!row.loginNatureBackground?.ok||([390,1366].includes(width)&&!row.loginNatureBackground.reducedMotion)) addFailure(row,"responsive animated castle background, reduced motion or sizing failed");
      if (row.layout.documentWidth > width + 1) addFailure(row, "horizontal overflow");
      if (!row.registry.exists || row.registry.live !== "top" || row.registry.videoLibrary !== "index" || row.registry.creative !== "index" || row.registry.facebook !== "index" || row.registry.ship !== "index" || row.registry.football !== "station") addFailure(row, "launcher registry is missing or misclassified");
      if (!row.layout.menuButton || !row.menuOpened || !row.menuClosedByEscape || !row.dockCloseButtonVisible || !row.dockClosedByButton || !row.dockReopenButtonVisible || !row.dockReopenedByButton || !row.dockOpenForTargetTests) addFailure(row, "main dock close/reopen interaction failed");
      if (!row.layout.paymentButtonHidden) addFailure(row, "payment launcher is visible");
      if (!row.liveChannelsButtonIndependent || !row.liveChannelsOpened || !row.liveChannelsClosed || !row.liveCloseButtonVisible) addFailure(row, "live channels launcher open/close interaction failed");
      if (!row.videoLibraryUnified||!row.videoLibraryBackToSections||JSON.stringify(row.mediaSectionKeys)!==JSON.stringify(["movies","umm-kulthum","video-library"])) addFailure(row, "unified castle media sections or redundant dock icon failed");
      if (!row.libraryOpenedByKeyboard || !row.libraryClosedAndFocusRestored) addFailure(row, "video library keyboard/open/close interaction failed");
      if (!row.trioOpen||!row.trioClosed||!row.trioReopened||!row.trioEscape) addFailure(row,"Dock tools visibility, order or hit testing failed");
      if (!row.clearTimers) addFailure(row,"Countdown backgrounds must be transparent");
      if(!row.layout.standaloneFootballAbsent)addFailure(row,"Standalone football icon returned");
      if (!row.dockTargets.count) addFailure(row, "no visible dock targets found");
      if (!row.compactDock?.inViewport || row.compactDock.columns<3 || row.compactDock.gap>6 || row.compactDock.rowGap>6) addFailure(row,"compact dock layout failed");
      if (!row.indexCompact) addFailure(row,"compact index layout failed");
      if (!row.entertainmentLayout || (!row.entertainmentLayout.football || row.entertainmentLayout.games.join()!=="football,creative,pong,pong2,solitaire,billiards,chess,checkers,snake" || row.entertainmentLayout.count!==9 || !row.entertainmentLayout.solitaireAdjacent || row.entertainmentLayout.columns!==3 || row.entertainmentLayout.rows!==3 || row.entertainmentLayout.gap>6 || !row.entertainmentLayout.allInside)) addFailure(row,"compact entertainment layout failed");
      if (row.dockTargets.blocked.length) addFailure(row, "one or more dock targets are covered");
      if (row.retiredVisibleInDock.length) addFailure(row, "retired index-only launchers are visible in the dock");
      if (!row.shoppingDialogOpened) addFailure(row, "shopping launcher did not open its dialog");
      if (!row.castleIndexPlacement||!["outsideDock","sameToolbar","below","aligned","insideViewport","hit"].every(k=>row.castleIndexPlacement[k])) addFailure(row,"Castle Index is not reachable directly below language switch");
      if (!row.castleIndexBindings||row.castleIndexBindings.missing.length||row.castleIndexBindings.bound!==row.castleIndexBindings.total||!row.castleIndexBindings.unique||row.castleIndexBindings.groups!==5) addFailure(row,"Castle Index catalogue is incomplete or has unregistered actions");
      if (!row.castleIndexSearch||!row.castleIndexTranslated||!row.indexEscapeFocus) addFailure(row,"Castle Index search, translation or focus failed");
      if(row.castleIndexDestinations&&Object.values(row.castleIndexDestinations).some(v=>!v))addFailure(row,"Castle Index destination failed");
      if (row.duplicateDomIds.length) addFailure(row, "duplicate DOM ids remain");
      if(!row.footballTranslated)addFailure(row,"Football launcher translation failed");
      if(width===390||width===1366){
        await page.locator("#sakEmeraldChessIcon").click({timeout:8000});
        await page.locator('#sakEntertainmentGrid [data-action="football"]').click({timeout:8000});
        row.footballOpens=await page.waitForURL(/\/football(?:\.html)?\?lang=/,{timeout:10000}).then(()=>true).catch(()=>false);
        if(!row.footballOpens)addFailure(row,"Football launcher destination did not open");
      }
    } catch (error) {
      row.failure = error.message;
    }
    report.cases.push(row);
    await page.close();
  }
} finally {
  await browser.close();
  await fs.mkdir("artifacts", { recursive: true });
  await fs.writeFile("artifacts/ui-smoke-report.json", JSON.stringify(report, null, 2));
}
console.log(JSON.stringify(report, null, 2));
if (report.cases.some(row => row.failure) || report.pageErrors.length) process.exitCode = 1;
