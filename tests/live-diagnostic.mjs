import { chromium } from 'playwright';

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const consoleErrors = [];
const pageErrors = [];
page.on('console', message => { if (message.type() === 'error') consoleErrors.push(message.text()); });
page.on('pageerror', error => pageErrors.push(error.message));

await page.addInitScript(() => {
  const liveSelector = '#liveFlasher,#loginLiveChannelsButton,#closePopup';
  const trace = [];
  const registrations = [];
  const describeTarget = target => {
    if (target === window) return 'window';
    if (target === document) return 'document';
    if (target instanceof Element) return `${target.tagName.toLowerCase()}#${target.id || ''}.${String(target.className || '').replace(/\s+/g, '.')}`;
    return Object.prototype.toString.call(target);
  };
  const liveTargetFromEvent = event => {
    const path = typeof event.composedPath === 'function' ? event.composedPath() : [];
    return path.find(node => node instanceof Element && node.matches?.(liveSelector)) ||
      (event.target instanceof Element ? event.target.closest(liveSelector) : null);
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
  const record = (kind, event, extra = {}) => {
    const liveTarget = event ? liveTargetFromEvent(event) : null;
    if (event && !liveTarget) return;
    trace.push({
      time: Number(performance.now().toFixed(2)),
      kind,
      type: event?.type || null,
      phase: event?.eventPhase || null,
      target: event ? describeTarget(event.target) : null,
      currentTarget: event ? describeTarget(event.currentTarget) : null,
      liveTarget: liveTarget?.id || null,
      defaultPrevented: event?.defaultPrevented || false,
      cancelBubble: event?.cancelBubble || false,
      state: state(),
      ...extra
    });
  };

  const nativeAdd = EventTarget.prototype.addEventListener;
  EventTarget.prototype.addEventListener = function(type, listener, options) {
    const capture = typeof options === 'boolean' ? options : !!options?.capture;
    if ((type === 'click' || type === 'pointerup' || type === 'keydown') &&
        (this === window || this === document || (this instanceof Element && ['liveFlasher','loginLiveChannelsButton','closePopup'].includes(this.id)))) {
      registrations.push({
        time: Number(performance.now().toFixed(2)),
        type,
        capture,
        target: describeTarget(this),
        listener: typeof listener === 'function' ? String(listener).slice(0, 500) : String(listener?.handleEvent || listener).slice(0, 500),
        stack: String(new Error().stack || '').split('\n').slice(1, 8).join('\n')
      });
    }
    return nativeAdd.call(this, type, listener, options);
  };

  const nativeStop = Event.prototype.stopPropagation;
  Event.prototype.stopPropagation = function() {
    if (liveTargetFromEvent(this)) record('stopPropagation', this, { stack: String(new Error().stack || '').split('\n').slice(1, 9).join('\n') });
    return nativeStop.call(this);
  };
  const nativeStopImmediate = Event.prototype.stopImmediatePropagation;
  Event.prototype.stopImmediatePropagation = function() {
    if (liveTargetFromEvent(this)) record('stopImmediatePropagation', this, { stack: String(new Error().stack || '').split('\n').slice(1, 9).join('\n') });
    return nativeStopImmediate.call(this);
  };
  const nativePrevent = Event.prototype.preventDefault;
  Event.prototype.preventDefault = function() {
    if (liveTargetFromEvent(this)) record('preventDefault', this, { stack: String(new Error().stack || '').split('\n').slice(1, 9).join('\n') });
    return nativePrevent.call(this);
  };

  nativeAdd.call(window, 'pointerdown', event => record('window-capture', event), true);
  nativeAdd.call(window, 'pointerup', event => record('window-capture', event), true);
  nativeAdd.call(window, 'click', event => record('window-capture', event), true);
  nativeAdd.call(window, 'keydown', event => record('window-capture', event), true);
  nativeAdd.call(window, 'click', event => record('window-bubble', event), false);
  nativeAdd.call(document, 'click', event => record('document-capture', event), true);
  nativeAdd.call(document, 'click', event => record('document-bubble', event), false);

  window.__sakLiveTrace = trace;
  window.__sakLiveRegistrations = registrations;
});

function snapshot() {
  const trigger = document.getElementById('liveFlasher');
  const popup = document.getElementById('livePopup');
  const close = document.getElementById('closePopup');
  const style = popup ? getComputedStyle(popup) : null;
  return {
    url: location.href,
    registryVersion: window.SakakerLauncherRegistry?.version || null,
    triggerExists: !!trigger,
    triggerConnected: !!trigger?.isConnected,
    triggerParent: trigger?.parentElement?.id || null,
    triggerExpanded: trigger?.getAttribute('aria-expanded') || null,
    triggerOnclick: trigger?.onclick ? String(trigger.onclick).slice(0, 500) : null,
    inlineOnclick: trigger?.getAttribute('onclick') || null,
    cleanBinding: trigger?.dataset.sakCleanLiveControl || null,
    toggleType: typeof window.toggleLivePopup,
    closeType: typeof window.closeLivePopup,
    delegationFlag: window.__sakLiveDelegationV16 || false,
    popupExists: !!popup,
    popupHiddenProperty: popup?.hidden ?? null,
    popupAriaHidden: popup?.getAttribute('aria-hidden') || null,
    popupInlineStyle: popup?.getAttribute('style') || null,
    popupDisplay: style?.display || null,
    popupVisibility: style?.visibility || null,
    popupOpacity: style?.opacity || null,
    popupPointerEvents: style?.pointerEvents || null,
    popupRect: popup ? { width: popup.getBoundingClientRect().width, height: popup.getBoundingClientRect().height } : null,
    closeExists: !!close,
    closeDisplay: close ? getComputedStyle(close).display : null,
    closeVisibility: close ? getComputedStyle(close).visibility : null,
    bodyClass: document.body.className,
    bodyOverflow: document.body.style.overflow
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

  await page.evaluate(() => { window.__sakLiveTrace.length = 0; });
  const before = await page.evaluate(snapshot);
  const live = page.locator('#liveFlasher');
  await live.click({ force: true });
  await page.waitForTimeout(500);
  const afterClick = await page.evaluate(snapshot);
  const trace = await page.evaluate(() => window.__sakLiveTrace);
  const registrations = await page.evaluate(() => window.__sakLiveRegistrations);

  const directResult = await page.evaluate(() => {
    let result;
    let error = null;
    try { result = window.SakakerLauncherRegistry.run('live'); }
    catch (e) { error = String(e?.stack || e); }
    return { result, error };
  });
  await page.waitForTimeout(300);
  const afterRegistry = await page.evaluate(snapshot);

  console.log(JSON.stringify({ before, afterClick, trace, registrations, directResult, afterRegistry, consoleErrors, pageErrors }, null, 2));
} finally {
  await browser.close();
}
