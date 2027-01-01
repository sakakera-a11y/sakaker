import { chromium } from 'playwright';

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1024, height: 768 }, deviceScaleFactor: 1 });
const consoleErrors = [];
const pageErrors = [];
page.on('console', message => { if (message.type() === 'error') consoleErrors.push(message.text()); });
page.on('pageerror', error => pageErrors.push(error.message));

await page.addInitScript(() => {
  const registrations = [];
  const trace = [];
  const nativeAdd = EventTarget.prototype.addEventListener;
  const describe = node => {
    if (node === window) return 'window';
    if (node === document) return 'document';
    if (!(node instanceof Element)) return String(node);
    return `${node.tagName.toLowerCase()}#${node.id || ''}.${String(node.className || '').replace(/\s+/g, '.')}`;
  };
  const relevant = event => {
    const button = document.getElementById('emeraldLibraryButton');
    const path = typeof event?.composedPath === 'function' ? event.composedPath() : [];
    return !!button && (document.activeElement === button || path.includes(button) || event?.target === button);
  };
  const state = () => {
    const button = document.getElementById('emeraldLibraryButton');
    const overlay = document.getElementById('sakVideoLibraryPageOverlay');
    const style = overlay ? getComputedStyle(overlay) : null;
    return {
      active: describe(document.activeElement),
      buttonConnected: !!button?.isConnected,
      buttonExpanded: button?.getAttribute('aria-expanded') || null,
      overlayClass: overlay?.className || null,
      overlayAriaHidden: overlay?.getAttribute('aria-hidden') || null,
      overlayDisplay: style?.display || null,
      overlayVisibility: style?.visibility || null
    };
  };
  const record = (kind, event, extra = {}) => {
    if (!relevant(event)) return;
    trace.push({
      time: Number(performance.now().toFixed(2)),
      kind,
      type: event.type,
      key: event.key || null,
      phase: event.eventPhase,
      target: describe(event.target),
      currentTarget: describe(event.currentTarget),
      defaultPrevented: event.defaultPrevented,
      cancelBubble: event.cancelBubble,
      state: state(),
      ...extra
    });
  };

  EventTarget.prototype.addEventListener = function(type, listener, options) {
    const capture = typeof options === 'boolean' ? options : !!options?.capture;
    if (['keydown','keyup','keypress','click'].includes(type) &&
        (this === window || this === document || (this instanceof Element && this.id === 'emeraldLibraryButton'))) {
      registrations.push({
        time: Number(performance.now().toFixed(2)),
        type,
        capture,
        target: describe(this),
        listener: typeof listener === 'function' ? String(listener).slice(0, 700) : String(listener?.handleEvent || listener).slice(0, 700),
        stack: String(new Error().stack || '').split('\n').slice(1, 8).join('\n')
      });
    }
    return nativeAdd.call(this, type, listener, options);
  };

  const nativePrevent = Event.prototype.preventDefault;
  Event.prototype.preventDefault = function() {
    if (relevant(this)) record('preventDefault', this, { stack: String(new Error().stack || '').split('\n').slice(1, 9).join('\n') });
    return nativePrevent.call(this);
  };
  const nativeStop = Event.prototype.stopPropagation;
  Event.prototype.stopPropagation = function() {
    if (relevant(this)) record('stopPropagation', this, { stack: String(new Error().stack || '').split('\n').slice(1, 9).join('\n') });
    return nativeStop.call(this);
  };
  const nativeStopImmediate = Event.prototype.stopImmediatePropagation;
  Event.prototype.stopImmediatePropagation = function() {
    if (relevant(this)) record('stopImmediatePropagation', this, { stack: String(new Error().stack || '').split('\n').slice(1, 9).join('\n') });
    return nativeStopImmediate.call(this);
  };

  for (const type of ['keydown','keyup','keypress','click']) {
    nativeAdd.call(window, type, event => record('window-capture', event), true);
    nativeAdd.call(document, type, event => record('document-capture', event), true);
    nativeAdd.call(document, type, event => record('document-bubble', event), false);
    nativeAdd.call(window, type, event => record('window-bubble', event), false);
  }
  window.__sakLibraryTrace = trace;
  window.__sakLibraryRegistrations = registrations;
});

function snapshot() {
  const button = document.getElementById('emeraldLibraryButton');
  const overlay = document.getElementById('sakVideoLibraryPageOverlay');
  const close = document.getElementById('sakVideoLibraryPageClose');
  const buttonStyle = button ? getComputedStyle(button) : null;
  const overlayStyle = overlay ? getComputedStyle(overlay) : null;
  return {
    activeElement: document.activeElement?.id || document.activeElement?.tagName || null,
    button: button ? {
      tag: button.tagName,
      connected: button.isConnected,
      parent: button.parentElement?.id || button.parentElement?.className || button.parentElement?.tagName,
      role: button.getAttribute('role'),
      tabIndex: button.tabIndex,
      ariaExpanded: button.getAttribute('aria-expanded'),
      onclick: button.onclick ? String(button.onclick).slice(0, 500) : null,
      inlineOnclick: button.getAttribute('onclick'),
      rect: (() => { const r=button.getBoundingClientRect(); return {x:r.x,y:r.y,width:r.width,height:r.height}; })(),
      style: { display:buttonStyle.display, visibility:buttonStyle.visibility, opacity:buttonStyle.opacity, pointerEvents:buttonStyle.pointerEvents }
    } : null,
    overlay: overlay ? {
      className: overlay.className,
      ariaHidden: overlay.getAttribute('aria-hidden'),
      style: { display:overlayStyle.display, visibility:overlayStyle.visibility, opacity:overlayStyle.opacity }
    } : null,
    closeExists: !!close,
    registryVersion: window.SakakerLauncherRegistry?.version || null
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
  await reopen.waitFor({ state: 'visible', timeout: 10000 });
  await reopen.click({ force: true });
  await page.waitForFunction(() => document.getElementById('sakakerAllIconsDock')?.classList.contains('sakaker-main-menu-open'));

  const shopping = page.locator('#sakShoppingIcon');
  if (await shopping.count()) {
    await shopping.scrollIntoViewIfNeeded();
    await shopping.click({ force: true });
    await page.waitForTimeout(300);
    await page.keyboard.press('Escape');
  }

  const live = page.locator('#sakSiteVideoPreview .sak-tv-list');
  if (await live.count()) {
    await live.click({ force: true });
    await page.waitForTimeout(250);
    const liveClose = page.locator('#closePopup');
    if (await liveClose.isVisible().catch(() => false)) await liveClose.click({ force: true });
    await page.waitForTimeout(150);
  }

  if (!(await page.locator('#sakakerAllIconsDock.sakaker-main-menu-open').count())) {
    await reopen.click({ force: true });
    await page.waitForFunction(() => document.getElementById('sakakerAllIconsDock')?.classList.contains('sakaker-main-menu-open'));
  }

  const library = page.locator('#emeraldLibraryButton');
  await library.waitFor({ state: 'attached', timeout: 10000 });
  const beforeFocus = await page.evaluate(snapshot);
  await library.focus();
  const afterFocus = await page.evaluate(snapshot);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(500);
  const afterEnter500 = await page.evaluate(snapshot);
  await page.waitForTimeout(4000);
  const afterEnter4500 = await page.evaluate(snapshot);
  const traceAfterEnter = await page.evaluate(() => window.__sakLibraryTrace);

  await page.evaluate(() => {
    const overlay = document.getElementById('sakVideoLibraryPageOverlay');
    if (overlay?.classList.contains('open')) document.getElementById('sakVideoLibraryPageClose')?.click();
    window.__sakLibraryTrace.length = 0;
  });
  await page.waitForTimeout(150);
  await page.evaluate(() => document.getElementById('emeraldLibraryButton')?.click());
  await page.waitForTimeout(500);
  const afterDirectClick = await page.evaluate(snapshot);
  const traceAfterDirectClick = await page.evaluate(() => window.__sakLibraryTrace);

  await page.evaluate(() => document.getElementById('sakVideoLibraryPageClose')?.click());
  await page.waitForTimeout(150);
  const registryResult = await page.evaluate(() => {
    let result, error = null;
    try { result = window.SakakerLauncherRegistry.run('videoLibrary'); }
    catch (e) { error = String(e?.stack || e); }
    return { result, error };
  });
  await page.waitForTimeout(500);
  const afterRegistry = await page.evaluate(snapshot);
  const registrations = await page.evaluate(() => window.__sakLibraryRegistrations);

  console.log(JSON.stringify({
    beforeFocus, afterFocus, afterEnter500, afterEnter4500, traceAfterEnter,
    afterDirectClick, traceAfterDirectClick, registryResult, afterRegistry,
    registrations, consoleErrors, pageErrors
  }, null, 2));
} finally {
  await browser.close();
}
