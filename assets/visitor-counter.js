(() => {
  "use strict";
  // An older cached entry may have already claimed the daily counter flag.
  if (window.__sakakerWeeklyCounterV2) return;
  window.__sakakerWeeklyCounterV2 = true;
  window.__sakakerD1VisitorCounterStarted = true;
  const ROOT_ID = "sakakerVisitorCounter", STYLE_ID = "sakakerVisitorCounterD1Style";
  const ENDPOINT = "/api/visitor-counter";
  function uuid() {
    if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, c => {
      const r = Math.random() * 16 | 0;
      return (c === "x" ? r : (r & 3 | 8)).toString(16);
    });
  }
  const VISIT_KEY = "sakaker_visit_30m_v1", IDLE_MS = 30 * 60 * 1000;
  let visit, pendingId, savedAt = 0;
  function saveActivity() {
    if (!visit) return;
    try {
      localStorage.setItem(VISIT_KEY, JSON.stringify(visit));
      savedAt = visit.at;
    } catch (_) {}
  }
  function activity() {
    if (document.hidden) return;
    const now = Date.now();
    if (visit && now >= savedAt && now - savedAt < 5000) {
      visit.at = now;
      return;
    }
    try {
      const shared = JSON.parse(localStorage.getItem(VISIT_KEY));
      if (shared && /^[a-f0-9-]{36}$/i.test(shared.id) && Number.isFinite(shared.at)
          && (!visit || shared.at > visit.at)) visit = shared;
    } catch (_) {}
    const fresh = !visit || now - visit.at >= IDLE_MS || now < visit.at;
    if (fresh) visit = {id:uuid(), at:now};
    visit.at = now;
    saveActivity();
    if (fresh || (!snapshot && !pendingId)) {
      pendingId = visit.id;
      refresh();
    }
  }
  function english() { return (document.documentElement.lang || "").toLowerCase().startsWith("en"); }
  function hideLegacyEyeCounter() {
    if (document.getElementById("sakakerLegacyEyeCounterStyle")) return;
    const style = document.createElement("style");
    style.id = "sakakerLegacyEyeCounterStyle";
    style.textContent = "html body #sakakerRightStats{display:none!important;visibility:hidden!important;opacity:0!important;pointer-events:none!important}";
    (document.head || document.documentElement).appendChild(style);
  }
  function ensureUi() {
    if (!document.getElementById(STYLE_ID)) {
      const style = document.createElement("style"); style.id = STYLE_ID;
      style.textContent = `
        body #${ROOT_ID}{position:fixed!important;left:50%!important;right:auto!important;bottom:max(8px,env(safe-area-inset-bottom))!important;transform:translateX(-50%)!important;z-index:99990!important;display:flex!important;flex-wrap:wrap!important;justify-content:center!important;gap:7px!important;width:min(920px,calc(100vw - 16px))!important;box-sizing:border-box!important;padding:7px!important;border:1px solid rgba(93,245,218,.6)!important;border-radius:16px!important;background:rgba(3,24,30,.9)!important;box-shadow:0 0 16px rgba(0,235,205,.24)!important;color:#f2ffff!important;backdrop-filter:blur(12px)!important;font:600 12px/1.35 Tahoma,Arial,sans-serif!important}
        body #${ROOT_ID} .svc-item{display:flex!important;align-items:center!important;justify-content:center!important;gap:5px!important;flex:1 1 130px!important;min-width:0!important;padding:4px!important}
        body #${ROOT_ID} .svc-label{text-align:center!important;white-space:normal!important}
        body #${ROOT_ID} strong{font-size:1.12em!important;color:#71ffe4!important;font-variant-numeric:tabular-nums!important}
        @media(max-width:520px){body #${ROOT_ID}{gap:2px!important;padding:4px!important}body #${ROOT_ID} .svc-item{flex:1 1 29%!important;flex-direction:column!important;gap:2px!important;font-size:10px!important}body #${ROOT_ID} strong{font-size:12px!important}}
      `;
      document.head.appendChild(style);
    }
  }
  let snapshot, timer, busy = false, resetAt = 0;
  function display() {
    const root = document.getElementById(ROOT_ID);
    const label = root.querySelector(".svc-label");
    const en = english();
    label.textContent = en ? label.dataset.en : label.dataset.ar;
    root.setAttribute("aria-label", label.textContent);
    if (!snapshot) return;
    const locale = en ? "en-GB" : "ar-EG";
    const number = n => n.toLocaleString(locale);
    const date = day => day.split("-").reverse().join("/");
    const range = period => date(period.start) + " – " + date(period.end);
    document.getElementById("svcWeekly").textContent = number(snapshot.weekly);
    document.getElementById("svcWeekDates").textContent = range(snapshot) + " GMT";
    root.title = en ? "Previous week. Updates Thursday at 00:00 GMT" : "الأسبوع الماضي، يتجدد الخميس الساعة 00:00 بتوقيت غرينتش";
    root.querySelector(".svc-item").title = root.title;
  }
  async function refresh() {
    if (busy || document.hidden) return;
    clearTimeout(timer);
    busy = true;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    let delay = 60000;
    try {
      const visitId = pendingId;
      const options = {cache:"no-store", signal:controller.signal};
      if (visitId) Object.assign(options, {
        method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({visitId})
      });
      const response = await fetch(ENDPOINT, options);
      if (!response.ok) throw new Error("Visitor API returned " + response.status);
      const data = await response.json();
      if (!Number.isInteger(data.weekly) || !data.start || !data.end ||
          !(data.resetInMs > 0 && data.resetInMs <= 604800000)) throw new Error("Invalid visitor counts");
      if (visitId === pendingId) pendingId = null;
      snapshot = data;
      display();
      // The published week is immutable. Schedule against the server's GMT boundary.
      resetAt = Date.now() + data.resetInMs + 50;
      delay = pendingId ? 50 : data.resetInMs + 50;
    } catch (error) {
      console.warn("Sakaker visitor counter unavailable", error);
    } finally {
      clearTimeout(timeout);
      busy = false;
      if (!document.hidden) timer = setTimeout(refresh, delay);
    }
  }
  function start() {
    const root = document.getElementById(ROOT_ID);
    if (!root) return;
    // Upgrade older cached pages and remove daily widgets inserted by a stale module.
    if (!root.querySelector("#svcWeekly") || !root.querySelector("#svcWeekDates")
        || root.querySelector("#svcToday, #svcOnline, #svcTotal")) {
      root.innerHTML = `<div class="svc-item">
    <span class="svc-icon" aria-hidden="true">👥</span>
    <span class="svc-label" data-ar="زيارات الأسبوع الماضي" data-en="Last week's visits">زيارات الأسبوع الماضي</span>
    <strong id="svcWeekly">—</strong>
  </div>
  <span id="svcWeekDates" dir="ltr"></span>`;
    }
    hideLegacyEyeCounter();
    ensureUi();
    display();
    activity();
    for (const event of ["pointerdown","keydown","wheel","touchstart"]) {
      document.addEventListener(event, activity, {passive:true, capture:true});
    }
    window.updateVisitorCounterLanguage = display;
    new MutationObserver(display).observe(document.documentElement, {attributes:true, attributeFilter:["lang"]});
    const resume = () => {
      clearTimeout(timer);
      if (document.hidden || busy) return;
      activity();
      if (busy) return;
      if (pendingId || Date.now() >= resetAt) refresh();
      else timer = setTimeout(refresh, resetAt - Date.now());
    };
    document.addEventListener("visibilitychange", resume);
    window.addEventListener("pageshow", resume);
    window.addEventListener("pagehide", () => {
      if (visit && visit.at > savedAt && Date.now() - visit.at < 5000) saveActivity();
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
