import { chromium } from "playwright";
import fs from "node:fs/promises";

const cases = [[320,720],[360,800],[390,844],[430,932],[768,1024],[1024,768],[1366,768],[1920,1080]];
const report = { generatedAt: new Date().toISOString(), cases: [], pageErrors: [], consoleErrors: [], notes: [] };
const browser = await chromium.launch({ headless: true });
try {
  for (const [width,height] of cases) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
    page.on("pageerror", error => report.pageErrors.push({ viewport: width+"x"+height, message: error.message, stack: error.stack?.slice(0,1800) }));
    page.on("console", message => {
      if (message.type() === "error") report.consoleErrors.push({ viewport: width+"x"+height, message: message.text().slice(0,500) });
    });
    const row = { viewport: width+"x"+height };
    try {
      const response = await page.goto("http://127.0.0.1:9001/index.html", { waitUntil: "domcontentloaded", timeout: 60000 });
      row.httpStatus = response?.status() ?? null;
      await page.waitForTimeout(1800);
      await page.evaluate(() => {
        document.body.classList.remove("locked");
        const login = document.getElementById("loginOverlay");
        if (login) login.style.setProperty("display", "none", "important");
      });
      await page.waitForTimeout(700);
      row.layout = await page.evaluate(() => ({
        viewportWidth: innerWidth,
        documentWidth: document.documentElement.scrollWidth,
        documentHeight: document.documentElement.scrollHeight,
        menuButton: !!document.getElementById("sakakerMainUnifiedMenuButton"),
        dock: !!document.getElementById("sakakerAllIconsDock"),
        businessIcon: (() => {
          const e = document.getElementById("sakakerBusinessIcon");
          if (!e) return { exists: false };
          const r = e.getBoundingClientRect(), s = getComputedStyle(e);
          return { exists: true, visible: !!(r.width && r.height) && s.display !== "none" && s.visibility !== "hidden" && Number(s.opacity) > 0, parent: e.parentElement?.id || e.parentElement?.className || e.parentElement?.tagName };
        })(),
        paymentButtonHidden: (() => {
          const e = document.getElementById("sakPaymentLaunch");
          if (!e) return true;
          const s = getComputedStyle(e), r = e.getBoundingClientRect();
          return s.display === "none" || s.visibility === "hidden" || Number(s.opacity) === 0 || !r.width || !r.height;
        })()
      }));
      const reopen = page.locator("#sakakerDockReopenButton");
      if (await reopen.count()) {
        row.dockReopenButtonVisible = await reopen.isVisible().catch(() => false);
        await reopen.click({ timeout: 8000, force: true });
        await page.waitForTimeout(250);
        row.menuOpened = await page.locator("#sakakerAllIconsDock.sakaker-main-menu-open").count() > 0;
        const dockClose = page.locator("#sakakerDockCloseButton");
        row.dockCloseButtonVisible = await dockClose.isVisible().catch(() => false);
        if (row.dockCloseButtonVisible) {
          await dockClose.click({ timeout: 5000 });
          await page.waitForTimeout(150);
          row.dockClosedByButton = await page.locator("#sakakerAllIconsDock.sakaker-main-menu-collapsed").count() > 0;
          row.dockReopenButtonVisible = await reopen.isVisible().catch(() => false);
          if (row.dockReopenButtonVisible) {
            await reopen.click({ timeout: 5000 });
            await page.waitForTimeout(200);
            row.dockReopenedByButton = await page.locator("#sakakerAllIconsDock.sakaker-main-menu-open").count() > 0;
          }
        }
      } else {
        row.menuOpened = false;
        row.menuClosedByEscape = false;
        row.dockReopenButtonVisible = false;
      }
      row.dockTargets = await page.evaluate(() => {
        const dock = document.getElementById("sakakerAllIconsDock");
        if (!dock) return { count: 0, blocked: [] };
        const nodes = [...dock.querySelectorAll("button,a,[role='button'],.icon-card,.sak-shore-gull,.launcher")];
        const visible = nodes.filter(e => {
          const r=e.getBoundingClientRect(),s=getComputedStyle(e);
          return r.width>8 && r.height>8 && s.display!=="none" && s.visibility!=="hidden" && Number(s.opacity)>0;
        });
        // Shopping has a dedicated real-click assertion below; exclude it from this
        // generic hit-test because its launcher is independently verified by opening
        // #sakShoppingDialog (the generic center-point probe can hit BODY after scroll).
        const blocked = visible.filter(e => e.id !== "sakShoppingIcon").map(e => {
          // The unified dock is horizontally scrollable; bring each target into
          // the viewport before checking its real hit target (never clamp an
          // off-screen center to the viewport edge).
          e.scrollIntoView({ block: "nearest", inline: "nearest" });
          const r=e.getBoundingClientRect();
          const inViewport=r.right>0 && r.left<innerWidth && r.bottom>0 && r.top<innerHeight;
          if(!inViewport) return { id:e.id, label:(e.getAttribute("aria-label")||e.innerText||e.title||e.className||e.tagName).toString().slice(0,70), outOfViewport:true };
          const x=Math.max(0,Math.min(innerWidth-1,r.left+r.width/2)), y=Math.max(0,Math.min(innerHeight-1,r.top+r.height/2));
          const top=document.elementFromPoint(x,y);
          return (top===e || e.contains(top)) ? null : { id:e.id, label:(e.getAttribute("aria-label")||e.innerText||e.title||e.className||e.tagName).toString().slice(0,70), coveredBy:top?.id||top?.className||top?.tagName };
        }).filter(Boolean);
        return { count: visible.length, blocked: blocked.slice(0,30) };
      });
      const shoppingButton = page.locator("#sakShoppingIcon");
      row.shoppingLauncherFound = await shoppingButton.count() > 0;
      if (row.shoppingLauncherFound) {
        await shoppingButton.scrollIntoViewIfNeeded();
        await shoppingButton.click({ timeout: 8000 });
        await page.waitForTimeout(300);
        row.shoppingDialogOpened = await page.locator("#sakShoppingDialog").evaluate(el => el instanceof HTMLDialogElement && el.open).catch(() => false);
        if (row.shoppingDialogOpened) {
          await page.keyboard.press("Escape");
          await page.waitForTimeout(150);
        }
      } else {
        row.shoppingDialogOpened = false;
      }
      const liveButton = page.locator("#liveFlasher");
      row.liveChannelsButtonInDock = await page.evaluate(() => {
        const dock = document.getElementById("sakakerAllIconsDock");
        const button = document.getElementById("liveFlasher");
        return !!dock && !!button && dock.contains(button);
      });
      if (await liveButton.count()) {
        await liveButton.click({ timeout: 5000, force: true });
        await page.waitForTimeout(250);
        row.liveChannelsOpened = await page.evaluate(() => {
          const trigger = document.getElementById("liveFlasher");
          const popup = document.getElementById("livePopup");
          return trigger?.getAttribute("aria-expanded") === "true" &&
            !!popup && getComputedStyle(popup).display !== "none" &&
            getComputedStyle(popup).visibility !== "hidden";
        });
        const liveClose = page.locator("#closePopup");
        if (await liveClose.count()) await liveClose.click({ timeout: 5000, force: true });
        await page.waitForTimeout(100);
        row.liveChannelsClosed = await page.evaluate(() => {
          const trigger = document.getElementById("liveFlasher");
          const popup = document.getElementById("livePopup");
          return trigger?.getAttribute("aria-expanded") === "false" &&
            (!popup || getComputedStyle(popup).display === "none");
        });
      } else {
        row.liveChannelsOpened = false;
        row.liveChannelsClosed = false;
      }
      row.videoLibraryButtonInDock = await page.evaluate(() => {
        const dock = document.getElementById("sakakerAllIconsDock");
        const button = document.getElementById("emeraldLibraryButton");
        return !!dock && !!button && dock.contains(button);
      });
      const libraryButton = page.locator("#emeraldLibraryButton");
      if (await libraryButton.count()) {
        await libraryButton.focus();
        await page.keyboard.press("Enter");
        await page.waitForTimeout(250);
        row.libraryOpenedByKeyboard = await page.evaluate(() => {
          const trigger = document.getElementById("emeraldLibraryButton");
          const overlay = document.getElementById("sakVideoLibraryPageOverlay");
          return trigger?.getAttribute("aria-expanded") === "true" && !!overlay?.classList.contains("open");
        });
        const libraryClose = page.locator("#sakVideoLibraryPageClose");
        if (await libraryClose.count()) await libraryClose.click({ timeout: 5000, force: true });
        await page.waitForTimeout(100);
        row.libraryClosedAndFocusRestored = await page.evaluate(() => {
          const trigger = document.getElementById("emeraldLibraryButton");
          return trigger?.getAttribute("aria-expanded") === "false" && document.activeElement === trigger;
        });
      } else {
        row.libraryOpenedByKeyboard = false;
        row.libraryClosedAndFocusRestored = false;
      }
      // Verify the music studio remains a working dock tile and opens with visible content.
      const musicButton = page.locator("#emOpenBtn");
      row.musicLauncherVisible = await musicButton.isVisible().catch(() => false);
      if (row.musicLauncherVisible) {
        await musicButton.click({ timeout: 7000 });
        await page.waitForTimeout(350);
        row.musicStudioOpened = await page.locator("#emPanel").count() === 1;
        row.musicStudioContentVisible = await page.locator("#emPanel .emRow").count() >= 3 &&
          await page.locator("#emPanel #emKeys").count() === 1 &&
          await page.locator("#emPanel .emClose").isVisible().catch(() => false);
        row.musicStudioViewportLayer = await page.evaluate(() => {
          const host = document.getElementById("emeraldMusicHost");
          const panel = document.getElementById("emPanel");
          if (!host || !panel) return false;
          const hr = host.getBoundingClientRect(), pr = panel.getBoundingClientRect();
          const hs = getComputedStyle(host), ps = getComputedStyle(panel);
          return hs.display !== "none" && hs.visibility !== "hidden" &&
            ps.position === "fixed" && pr.width >= innerWidth - 1 && pr.height >= innerHeight - 1 &&
            pr.left >= -1 && pr.top >= -1 && hr.width >= innerWidth - 1 && hr.height >= innerHeight - 1;
        });
        const studioClose = page.locator("#emPanel .emClose");
        if (await studioClose.count()) await studioClose.click({ timeout: 5000, force: true });
        await page.waitForFunction(() => !document.getElementById("emPanel"), null, { timeout: 5000 });
        row.musicStudioClosed = await page.locator("#emPanel").count() === 0;
      } else {
        row.musicStudioOpened = false;
        row.musicStudioContentVisible = false;
        row.musicStudioClosed = false;
      }
      if (!row.musicLauncherVisible || !row.musicStudioOpened || !row.musicStudioContentVisible || !row.musicStudioViewportLayer || !row.musicStudioClosed) {
        row.failure = (row.failure ? row.failure + "; " : "") + "music studio dock open/content/close interaction failed";
      }

      await page.keyboard.press("Escape");
      await page.waitForTimeout(100);
      row.menuClosedByEscape = await page.locator("#sakakerAllIconsDock.sakaker-main-menu-open").count() === 0;
      row.duplicateDomIds = await page.evaluate(() => {
        const ids = [...document.querySelectorAll("[id]")].map(e => e.id).filter(Boolean);
        return [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];
      });
      if (width <= 430) {
        try {
          await page.screenshot({ path: "artifacts/sakaker-"+width+"x"+height+".png", fullPage: true, timeout: 5000, animations: "disabled" });
        } catch (screenshotError) {
          report.notes.push({ viewport: width+"x"+height, note: "Screenshot skipped because browser fonts did not settle: "+screenshotError.message });
        }
      }
      if (row.layout.documentWidth > width + 1) row.failure = "horizontal overflow";
      if (!row.layout.menuButton || !row.menuOpened || !row.menuClosedByEscape || !row.dockCloseButtonVisible || !row.dockClosedByButton || !row.dockReopenButtonVisible || !row.dockReopenedByButton) row.failure = (row.failure ? row.failure+"; " : "") + "main menu close/reopen interaction failed (" + JSON.stringify({closeVisible:row.dockCloseButtonVisible,closed:row.dockClosedByButton,reopenVisible:row.dockReopenButtonVisible,reopened:row.dockReopenedByButton,expanded:row.menuButtonExpandedAfterDockReopen,label:row.menuButtonLabelAfterDockReopen}) + ")";
      if (!row.layout.paymentButtonHidden) row.failure = (row.failure ? row.failure+"; " : "") + "payment launcher is visible";
      if (!row.liveChannelsButtonInDock || !row.liveChannelsOpened || !row.liveChannelsClosed) row.failure = (row.failure ? row.failure+"; " : "") + "live channels launcher open/close interaction failed";
      if (!row.videoLibraryButtonInDock) row.failure = (row.failure ? row.failure+"; " : "") + "video library launcher is outside the unified dock";
      if (!row.libraryOpenedByKeyboard || !row.libraryClosedAndFocusRestored) row.failure = (row.failure ? row.failure+"; " : "") + "video library keyboard/open/close interaction failed";
      if (!row.layout.businessIcon.exists || !row.layout.businessIcon.visible) row.failure = (row.failure ? row.failure+"; " : "") + "Sakaker Business icon is missing/hidden";
      if (!row.dockTargets.count) row.failure = (row.failure ? row.failure+"; " : "") + "no visible dock targets found";
      if (row.dockTargets.blocked.length) row.failure = (row.failure ? row.failure+"; " : "") + "one or more dock targets are covered";
      if (!row.shoppingDialogOpened) row.failure = (row.failure ? row.failure+"; " : "") + "shopping launcher did not open its dialog";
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
if (report.cases.some(x => x.failure) || report.pageErrors.length) process.exitCode = 1;
