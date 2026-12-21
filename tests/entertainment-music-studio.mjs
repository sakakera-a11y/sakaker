import { chromium } from "playwright";

const viewports = [[390,844],[1366,768]];
const report = [];
const browser = await chromium.launch({ headless: true });

try {
  for (const [width,height] of viewports) {
    const page = await browser.newPage({ viewport: { width, height } });
    await page.addInitScript(() => {
      window.__sakMusicNativePlayCalls = 0;
      HTMLMediaElement.prototype.play = function () {
        window.__sakMusicNativePlayCalls++;
        return Promise.resolve();
      };
      HTMLMediaElement.prototype.pause = function () {};
    });
    await page.route("**/*", route => {
      const url = route.request().url();
      if (url.startsWith("http://127.0.0.1:9001/")) route.continue();
      else route.abort();
    });
    const response = await page.goto("http://127.0.0.1:9001/index.html", { waitUntil: "commit", timeout: 30000 });
    await page.waitForFunction(() => document.readyState !== "loading", null, { timeout: 30000 });
    await page.evaluate(() => {
      document.body.classList.remove("locked");
      const login = document.getElementById("loginOverlay");
      if (login) {
        login.style.setProperty("display", "none", "important");
        login.setAttribute("aria-hidden", "true");
      }
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    });
    await page.waitForFunction(() => !!document.getElementById("sakEmeraldChessIcon") && !!document.getElementById("emOpenBtn"), null, { timeout: 20000 });
    await page.waitForTimeout(900);
    await page.evaluate(() => document.body.classList.remove("locked"));

    const before = await page.evaluate(() => ({ calls: window.__sakMusicNativePlayCalls, voices: (window.__sakNoteEngineStats?.samplePlays||0)+(window.__sakNoteEngineStats?.instantPlays||0), panel: !!document.getElementById("emPanel") }));
    await page.keyboard.press("1");
    await page.waitForTimeout(120);
    const background = await page.evaluate(() => ({ calls: window.__sakMusicNativePlayCalls, voices: (window.__sakNoteEngineStats?.samplePlays||0)+(window.__sakNoteEngineStats?.instantPlays||0), panel: !!document.getElementById("emPanel") }));
    if ((background.calls <= before.calls && background.voices <= before.voices) || background.panel) throw new Error(`Background piano regression at ${width}x${height}`);

    const reopen = page.locator("#sakakerDockReopenButton");
    if (await reopen.isVisible().catch(() => false)) {
      await reopen.click({ force: true });
      await page.waitForTimeout(150);
    }
    // Use a real click so an overlapping dock or preview cannot mask broken hit-testing.
    await page.locator("#sakEmeraldChessIcon").click({ timeout: 10000 });
    await page.waitForSelector("#sakEntertainmentStation[open]", { state: "visible", timeout: 10000 });
    const removed=page.locator('#sakEntertainmentGrid [data-action="music"],#sakEntertainmentGrid [data-action="live"]');
    if(await removed.count())throw new Error("Removed studio or live-channel action still exists in the station");
    await page.locator("#sakEntertainmentClose").click();
    await page.locator("#sakEntertainmentStation").waitFor({state:"hidden"});
    // Independent controls remain available after removal from the station.
    await page.locator("#sakStudioShortcut").click({timeout:10000});
    try {
      await page.waitForSelector('#emPanel[data-sak-entertainment-music-studio="1"]', { state: "visible", timeout: 10000 });
    } catch (error) {
      const diagnostic = await page.evaluate(() => {
        const panel=document.getElementById("emPanel"),host=document.getElementById("emeraldMusicHost"),dock=document.getElementById("sakakerAllIconsDock");
        const describe=node=>node?{id:node.id,parent:node.parentElement?.id||node.parentElement?.tagName,classes:node.className,display:getComputedStyle(node).display,visibility:getComputedStyle(node).visibility,opacity:getComputedStyle(node).opacity,rect:node.getBoundingClientRect().toJSON?.()||null}:null;
        return {panel:describe(panel),host:describe(host),dock:describe(dock),bodyClasses:document.body.className};
      });
      throw new Error(`Music studio hidden at ${width}x${height}: ${JSON.stringify(diagnostic)}; ${error.message}`);
    }
    await page.waitForTimeout(150);

    const studio = await page.evaluate(() => {
      const panel = document.getElementById("emPanel");
      const heading = document.getElementById("sakMusicStudioName").getBoundingClientRect();
      const backdrop = panel.querySelector(".emCastleBackdrop");
      const rect = backdrop.getBoundingClientRect();
      const station = document.getElementById("sakEntertainmentStation");
      const simple = document.getElementById("sakMusicPlayer");
      const box = panel?.querySelector(".emBox")?.getBoundingClientRect();
      const ids = ["emCamRec","emBeet","emSabah","emScale","emHbd","emFairuz","emStop","emNotesBtn","emV","emE","emOctDown","emOctUp","emKeys"];
      return {
        stationClosed: !station?.open && !!station?.hidden,
        simplePlayerOpen: !!simple?.classList.contains("is-open"),
        centered: Math.abs(heading.left+heading.width/2-innerWidth/2)<12 && heading.top<innerHeight*.2,
        castle: getComputedStyle(backdrop).backgroundImage.includes("/assets/login-castle/castle.webp") && rect.width>=innerWidth-1 && rect.height>=innerHeight-1,
        title: document.getElementById("sakMusicStudioName")?.textContent || "",
        aria: panel?.getAttribute("aria-label") || "",
        controls: Object.fromEntries(ids.map(id => [id, !!document.getElementById(id)])),
        instrumentButtons: panel?.querySelectorAll("[data-em-i]").length || 0,
        mixButtons: panel?.querySelectorAll("[data-em-m]").length || 0,
        pianoKeys: panel?.querySelectorAll(".emKey").length || 0,
        boxInsideViewport: !!box && box.left >= -2 && box.right <= innerWidth + 2 && box.top >= -2 && box.bottom <= innerHeight + 2,
        documentFits: document.documentElement.scrollWidth <= innerWidth + 2
      };
    });
    if (!studio.stationClosed || studio.simplePlayerOpen) throw new Error(`Wrong music window opened at ${width}x${height}`);
    if (!Object.values(studio.controls).every(Boolean) || studio.instrumentButtons < 2 || studio.mixButtons < 3 || studio.pianoKeys !== 36) {
      throw new Error(`Incomplete music studio at ${width}x${height}: ${JSON.stringify(studio)}`);
    }
    if (!studio.centered || !studio.castle || studio.title !== "الاستديو الموسيقي Music Studio" || studio.aria !== "الاستديو الموسيقي الكامل") throw new Error(`Studio title mismatch at ${width}x${height}`);
    if (!studio.boxInsideViewport || !studio.documentFits) throw new Error(`Studio overflow at ${width}x${height}`);

    // Native vertical scrolling should survive the 120ms portal maintenance timer.
    const getScroll = () => page.evaluate(() => {
      const panel=document.getElementById("emPanel"), box=panel.querySelector(".emBox");
      const describe=node=>({background:getComputedStyle(node).backgroundColor,image:getComputedStyle(node).backgroundImage});
      return {top:box.scrollTop,max:box.scrollHeight-box.clientHeight,backgrounds:[panel,panel.querySelector(".emModal"),box].map(describe)};
    });
    const start=await getScroll();
    if (!start.backgrounds.every(s=>s.background==="rgba(0, 0, 0, 0)"&&s.image==="none")) throw new Error("Studio window is not transparent");
    if (width===390 && start.max<100) throw new Error("Mobile studio must have scrollable content");
    if (start.max>100) {
      const point=await page.evaluate(()=>{const r=document.querySelector("#emPanel .emBox").getBoundingClientRect(); return {x:r.left+Math.min(45,r.width/3),y:r.top+r.height*.55}});
      await page.mouse.move(point.x,point.y);
      await page.mouse.wheel(0,Math.min(start.max,300));
      await page.waitForTimeout(750);
      const down=await getScroll();
      if(down.top<=start.top+15) throw new Error("Wheel down did not hold: "+JSON.stringify(down));
      await page.mouse.wheel(0,-Math.min(start.max,150));
      await page.waitForTimeout(750);
      const up=await getScroll();
      if(up.top>=down.top-15) throw new Error("Wheel up did not move: "+JSON.stringify(up));
    }
    await page.evaluate(() => document.documentElement.setAttribute("lang","en"));
    await page.waitForFunction(() => document.getElementById("sakMusicStudioName")?.textContent === "الاستديو الموسيقي Music Studio");
    await page.locator("#emPanel .emClose").click();
    await page.waitForFunction(() => !document.getElementById("emPanel"));
    await page.waitForTimeout(80);
    const focus = await page.evaluate(() => document.activeElement?.id || "");
    if (focus !== "sakStudioShortcut") throw new Error(`Focus was not restored at ${width}x${height}: ${focus}`);

    // Exercise each original game action using the independent launcher. Do not
    // bypass hit-testing with JS clicks; ensure the real game UI can be reached.
    const stationButton=page.locator("#sakEmeraldChessIcon");
    const launch=async action=>{
      await stationButton.click({timeout:6000});
      await page.locator("#sakEntertainmentStation[open]").waitFor({state:"visible",timeout:6000});
      await page.locator('#sakEntertainmentGrid [data-action="'+action+'"]').click({timeout:6000});
    };
    const games={};
    for(const [action,game,close] of [
      ["chess","#sakEmeraldChess[open]","#sakEmeraldChess #close"],
      ["checkers","#sakCastleGameModal #cg-board","#cg-close"],
      ["snake","#sakCastleGameModal #cg-board","#cg-close"],
      ["pong","#sakPongArena[open]","#sakPongExit"]
    ]){
      await launch(action);
      const target=page.locator(game);
      await target.waitFor({state:"visible",timeout:6000});
      const rect=await target.boundingBox();
      if(!rect||rect.width<40||rect.height<40)throw new Error("Game has no usable viewport: "+action);
      games[action]=true;
      await page.locator(close).click({timeout:6000});
      await target.waitFor({state:"hidden",timeout:6000});
    }
    await launch("pong2");
    await page.waitForURL("**/pong.html",{timeout:8000});
    await page.locator("#pongGame-btn").click({timeout:6000});
    await page.locator("#sakPongArena[open]").waitFor({state:"visible",timeout:6000});
    games.pong2=true;
    await page.goto("http://127.0.0.1:9001/index.html",{waitUntil:"domcontentloaded",timeout:30000});
    await page.evaluate(()=>{
      document.body.classList.remove("locked");
      const login=document.getElementById("loginOverlay");
      if(login){login.style.setProperty("display","none","important");login.setAttribute("aria-hidden","true")}
    });
    await stationButton.waitFor({state:"visible",timeout:10000});
    await launch("solitaire");
    await page.waitForURL("**/solitaire.html?*",{timeout:8000});
    await page.locator("#columns").waitFor({state:"visible",timeout:8000});
    games.solitaire=true;
    report.push({ viewport: `${width}x${height}`, httpStatus: response?.status() || null, background, studio, focus, games });
    await page.close();
  }
} finally {
  await browser.close();
}

console.log(JSON.stringify({ passed: true, report }, null, 2));
