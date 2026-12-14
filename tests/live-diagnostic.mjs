import { chromium } from 'playwright';

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const consoleErrors = [];
const pageErrors = [];
page.on('console', message => { if (message.type() === 'error') consoleErrors.push(message.text()); });
page.on('pageerror', error => pageErrors.push(error.message));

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
    triggerOnclick: trigger?.onclick ? String(trigger.onclick).slice(0, 300) : null,
    inlineOnclick: trigger?.getAttribute('onclick') || null,
    toggleType: typeof window.toggleLivePopup,
    toggleSource: typeof window.toggleLivePopup === 'function' ? String(window.toggleLivePopup).slice(0, 500) : null,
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

  const before = await page.evaluate(snapshot);
  const live = page.locator('#liveFlasher');
  await live.click({ force: true });
  await page.waitForTimeout(300);
  const afterClick = await page.evaluate(snapshot);

  const directResult = await page.evaluate(() => {
    let result;
    let error = null;
    try { result = window.SakakerLauncherRegistry.run('live'); }
    catch (e) { error = String(e?.stack || e); }
    return { result, error };
  });
  await page.waitForTimeout(300);
  const afterRegistry = await page.evaluate(snapshot);

  const directGlobal = await page.evaluate(() => {
    let result;
    let error = null;
    try { result = window.toggleLivePopup(); }
    catch (e) { error = String(e?.stack || e); }
    return { result, error };
  });
  await page.waitForTimeout(300);
  const afterGlobal = await page.evaluate(snapshot);

  console.log(JSON.stringify({ before, afterClick, directResult, afterRegistry, directGlobal, afterGlobal, consoleErrors, pageErrors }, null, 2));
} finally {
  await browser.close();
}
