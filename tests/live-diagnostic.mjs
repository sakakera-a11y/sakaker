import { chromium } from 'playwright';

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const consoleErrors = [];
const pageErrors = [];
page.on('console', message => { if (message.type() === 'error') consoleErrors.push(message.text()); });
page.on('pageerror', error => pageErrors.push(error.message));

await page.addInitScript(() => {
  window.__sakPointerTrace = [];
  window.__sakTraceEnabled = false;
  const describe = node => {
    if (node === window) return 'window';
    if (node === document) return 'document';
    if (!(node instanceof Element)) return String(node);
    return `${node.tagName.toLowerCase()}#${node.id || ''}.${String(node.className || '').replace(/\s+/g, '.')}`;
  };
  const state = () => {
    const trigger = document.getElementById('liveFlasher');
    const popup = document.getElementById('livePopup');
    const style = popup ? getComputedStyle(popup) : null;
    return {
      expanded: trigger?.getAttribute('aria-expanded') || null,
      ariaHidden: popup?.getAttribute('aria-hidden') || null,
      display: style?.display || null,
      visibility: style?.visibility || null,
      bodyClass: document.body?.className || null
    };
  };
  const record = (where, event) => {
    if (!window.__sakTraceEnabled) return;
    window.__sakPointerTrace.push({
      time: Number(performance.now().toFixed(2)),
      where,
      type: event.type,
      phase: event.eventPhase,
      target: describe(event.target),
      currentTarget: describe(event.currentTarget),
      path: (typeof event.composedPath === 'function' ? event.composedPath() : []).slice(0, 12).map(describe),
      defaultPrevented: event.defaultPrevented,
      cancelBubble: event.cancelBubble,
      state: state()
    });
  };
  for (const type of ['pointerdown','pointerup','mousedown','mouseup','click']) {
    window.addEventListener(type, event => record('window-capture', event), true);
    document.addEventListener(type, event => record('document-capture', event), true);
    document.addEventListener(type, event => record('document-bubble', event), false);
    window.addEventListener(type, event => record('window-bubble', event), false);
  }
});

function snapshot() {
  const trigger = document.getElementById('liveFlasher');
  const popup = document.getElementById('livePopup');
  const close = document.getElementById('closePopup');
  const style = popup ? getComputedStyle(popup) : null;
  return {
    triggerParent: trigger?.parentElement?.id || null,
    triggerExpanded: trigger?.getAttribute('aria-expanded') || null,
    triggerRect: trigger ? (() => { const r = trigger.getBoundingClientRect(); return { x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom }; })() : null,
    triggerStyle: trigger ? (() => { const s=getComputedStyle(trigger); return { display:s.display,visibility:s.visibility,opacity:s.opacity,pointerEvents:s.pointerEvents,zIndex:s.zIndex,position:s.position }; })() : null,
    popupAriaHidden: popup?.getAttribute('aria-hidden') || null,
    popupDisplay: style?.display || null,
    popupVisibility: style?.visibility || null,
    closeVisible: close ? (() => { const r=close.getBoundingClientRect(),s=getComputedStyle(close); return !!(r.width&&r.height)&&s.display!=='none'&&s.visibility!=='hidden'; })() : false,
    bodyClass: document.body.className
  };
}

try {
  await page.goto('http://127.0.0.1:9001/index.html', { waitUntil: 'commit', timeout: 20000 });
  await page.waitForFunction(() => document.readyState !== 'loading', null, { timeout: 20000 });
  await page.waitForTimeout(1800);
  await page.evaluate(() => {
    document.body.classList.remove('locked');
    const login = document.getElementById('loginOverlay');
    if (login) {
      login.style.setProperty('display', 'none', 'important');
      login.setAttribute('aria-hidden', 'true');
    }
  });
  await page.waitForFunction(() => !!window.SakakerLauncherRegistry, null, { timeout: 10000 });
  await page.evaluate(() => window.SakakerLauncherRegistry.refresh());
  await page.waitForTimeout(800);

  const reopen = page.locator('#sakakerDockReopenButton');
  await reopen.waitFor({ state: 'visible' });
  await reopen.click({ force: true });
  await page.waitForFunction(() => document.getElementById('sakakerAllIconsDock')?.classList.contains('sakaker-main-menu-open'));

  const shopping = page.locator('#sakShoppingIcon');
  if (await shopping.count()) {
    await shopping.scrollIntoViewIfNeeded();
    await shopping.click({ force: true });
    await page.waitForTimeout(300);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(150);
  }

  const before = await page.evaluate(snapshot);
  const hitTest = await page.evaluate(() => {
    const button = document.querySelector('#sakSiteVideoPreview .sak-tv-list');
    if (!button) return null;
    const r = button.getBoundingClientRect();
    const x = Math.max(0, Math.min(innerWidth - 1, r.left + r.width / 2));
    const y = Math.max(0, Math.min(innerHeight - 1, r.top + r.height / 2));
    const describe = node => {
      const s = getComputedStyle(node), q = node.getBoundingClientRect();
      return {
        tag: node.tagName.toLowerCase(), id: node.id || null, className: String(node.className || ''),
        display:s.display, visibility:s.visibility, opacity:s.opacity, pointerEvents:s.pointerEvents,
        position:s.position, zIndex:s.zIndex,
        rect:{x:q.x,y:q.y,width:q.width,height:q.height}
      };
    };
    return { x, y, stack: document.elementsFromPoint(x,y).slice(0,15).map(describe) };
  });

  await page.evaluate(() => { window.__sakPointerTrace.length = 0; window.__sakTraceEnabled = true; });
  await page.mouse.click(hitTest.x, hitTest.y);
  await page.waitForTimeout(500);
  const afterPhysicalClick = await page.evaluate(snapshot);
  const physicalTrace = await page.evaluate(() => { window.__sakTraceEnabled = false; return window.__sakPointerTrace; });

  await page.evaluate(() => {
    window.closeLivePopup?.();
    window.__sakPointerTrace.length = 0;
    window.__sakTraceEnabled = true;
    document.querySelector('#sakSiteVideoPreview .sak-tv-list')?.click();
  });
  await page.waitForTimeout(500);
  const afterDomClick = await page.evaluate(snapshot);
  const domTrace = await page.evaluate(() => { window.__sakTraceEnabled = false; return window.__sakPointerTrace; });

  const directResult = await page.evaluate(() => {
    window.closeLivePopup?.();
    let result, error = null;
    try { result = window.SakakerLauncherRegistry.run('live'); }
    catch (e) { error = String(e?.stack || e); }
    return { result, error };
  });
  await page.waitForTimeout(300);
  const afterRegistry = await page.evaluate(snapshot);

  console.log(JSON.stringify({ before, hitTest, afterPhysicalClick, physicalTrace, afterDomClick, domTrace, directResult, afterRegistry, consoleErrors, pageErrors }, null, 2));
} finally {
  await browser.close();
}
