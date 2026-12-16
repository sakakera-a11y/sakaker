/* Visitor and follower feedback: lazy-loaded on opening the independent launcher. */
const ID = 'sakSiteRatingDialog';
const ENDPOINT = '/api/site-rating';
const labels = {
  title: ['آراء الزوار والمتابعين', 'Visitor & follower feedback'],
  question: ['ما رأيك بموقع سكاكر؟', 'What do you think of Sakaker?'],
  note: ['صوت واحد لكل حساب.', 'One vote per account.'],
  like: ['أعجبني', 'Like'],
  dislike: ['غير معجب', 'Dislike'],
  total: ['إجمالي الأصوات', 'Total votes'],
  close: ['إغلاق', 'Close'],
  retry: ['إعادة المحاولة', 'Retry'],
  loading: ['جارٍ تحميل التقييم…', 'Loading feedback…'],
  saving: ['جارٍ تسجيل صوتك…', 'Recording your vote…'],
  ready: ['اختر تقييمك للموقع.', 'Choose your rating.'],
  votedLike: ['شكراً لك! تم تسجيل إعجابك.', 'Thank you! Your like has been recorded.'],
  votedDislike: ['شكراً لك! تم تسجيل تقييمك.', 'Thank you! Your rating has been recorded.'],
  signIn: ['سجّل الدخول لتتمكن من التصويت.', 'Sign in to vote.'],
  unavailable: ['تعذر الاتصال بالتقييم. حاول مرة أخرى.', 'Feedback is unavailable. Please retry.'],
  uncertain: ['تعذر تأكيد التصويت. أعد المحاولة للتحقق من تسجيله.', 'Your vote could not be confirmed. Retry to check whether it was recorded.']
};
const english = () => document.documentElement.lang.toLowerCase().startsWith('en');
const t = key => labels[key][english() ? 1 : 0];
let dialog, trigger, user, unsubscribe, authFailed = false, revision = 0, controller, languageObserver, lockObserver;
let counts = null, mine = null, status = 'loading';

function install() {
  if (dialog) return;
  const style = document.createElement('style');
  style.id = 'sak-site-rating-dialog-style';
  style.textContent = `
    html body #${ID}:not([open]){display:none!important}
    html body #${ID}[open]{display:block!important;position:fixed!important;inset:0!important;margin:auto!important;box-sizing:border-box!important;width:min(420px,calc(100vw - 28px))!important;max-height:calc(100dvh - 28px)!important;overflow:auto!important;padding:20px!important;border:1px solid #c8ad65!important;border-radius:22px!important;background:linear-gradient(145deg,#073733,#102a3c)!important;color:#f7fff9!important;box-shadow:0 20px 65px #000a!important;font:600 14px/1.6 Tajawal,Tahoma,Arial,sans-serif!important;text-align:start!important}
    #${ID}::backdrop{background:rgba(0,10,20,.72);backdrop-filter:blur(4px)}
    #${ID} .sr-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px}
    #${ID} h2{color:#ffe6a0!important;font-size:19px!important;margin:0!important;font-weight:800!important}
    #${ID} .sr-close{width:38px!important;height:38px!important;min-width:38px!important;border-radius:50%!important;border:1px solid #c8ad65!important;background:#183a3d!important;color:#ffe6a0!important;font-size:24px!important;line-height:1!important;cursor:pointer}
    #${ID} .sr-question{text-align:center;color:#fff!important;font-size:18px!important;font-weight:800!important;margin:13px 0 2px!important}
    #${ID} .sr-note{text-align:center;color:#c4d9d2!important;margin:0 0 18px!important;font-size:12px!important}
    #${ID} .sr-votes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
    #${ID} .sr-vote{display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:4px!important;min-height:102px!important;min-width:0!important;padding:12px 5px!important;border-radius:15px!important;border:1px solid #64caba!important;background:#10584f!important;color:#fff!important;font:800 14px/1.35 Tajawal,Tahoma,Arial,sans-serif!important;cursor:pointer;touch-action:manipulation}
    #${ID} .sr-vote[data-choice="dislike"]{border-color:#b77f76!important;background:#5b373b!important}
    #${ID} .sr-vote:disabled{cursor:default!important;opacity:.76!important}
    #${ID} .sr-vote[aria-pressed="true"]{opacity:1!important;outline:2px solid #ffe6a0!important;outline-offset:2px}
    #${ID} .sr-mark{font-size:26px!important;line-height:1.2}
    #${ID} .sr-count{font-size:23px!important;font-variant-numeric:tabular-nums;color:#ffe6a0!important}
    #${ID} .sr-summary{margin:16px 0 2px!important;text-align:center;color:#e3ede8!important;font-weight:700!important}
    #${ID} .sr-bar{height:9px;border-radius:8px;overflow:hidden;background:#90514c;margin:8px 0 14px}
    #${ID} .sr-bar span{display:block;height:100%;background:#61d9a9}
    #${ID} .sr-status{text-align:center;margin:12px 0 0!important;color:#d6eee8!important;min-height:22px}
    #${ID} .sr-retry{display:block;margin:10px auto 0;padding:8px 15px!important;border-radius:12px!important;border:1px solid #c8ad65!important;background:#244b4b!important;color:#fff!important;cursor:pointer;font:inherit;touch-action:manipulation}
    #${ID} [hidden]{display:none!important}
    #${ID} button:focus-visible{outline:2px solid #fff0aa!important;outline-offset:3px}
    @media(max-width:420px){html body #${ID}[open]{padding:15px!important}#${ID} h2{font-size:17px!important}}
  `;
  document.head.appendChild(style);
  dialog = document.createElement('dialog');
  dialog.id = ID;
  dialog.setAttribute('aria-labelledby', 'sakSiteRatingTitle');
  dialog.innerHTML = `
    <div class="sr-head"><h2 id="sakSiteRatingTitle" data-text="title"></h2><button type="button" class="sr-close" autofocus>×</button></div>
    <p class="sr-question" data-text="question"></p>
    <p class="sr-note" data-text="note"></p>
    <div class="sr-votes">
      <button class="sr-vote" type="button" data-choice="like" aria-pressed="false" disabled>
        <span class="sr-mark" aria-hidden="true">👍</span><span data-text="like"></span><strong data-count="likes" class="sr-count">—</strong>
      </button>
      <button class="sr-vote" type="button" data-choice="dislike" aria-pressed="false" disabled>
        <span class="sr-mark" aria-hidden="true">👎</span><span data-text="dislike"></span><strong data-count="dislikes" class="sr-count">—</strong>
      </button>
    </div>
    <p class="sr-summary"><span data-text="total"></span>: <strong data-count="total">—</strong></p>
    <div class="sr-bar" aria-hidden="true" hidden><span></span></div>
    <p class="sr-status" role="status" aria-live="polite"></p>
    <button class="sr-retry" type="button" data-text="retry" hidden></button>
  `;
  dialog.querySelector('.sr-close').addEventListener('click', dismiss);
  dialog.addEventListener('cancel', event => {event.preventDefault();dismiss();});
  dialog.querySelector('.sr-retry').addEventListener('click', () => authFailed ? bindAuth() : load());
  dialog.querySelectorAll('[data-choice]').forEach(button => button.addEventListener('click', () => vote(button.dataset.choice)));
  // Native close events are queued. Dismiss synchronously, and also handle
  // any externally closed dialog without touching a subsequently opened one.
  dialog.addEventListener('close', () => {if(!dialog.open) close();});
  document.body.appendChild(dialog);
}
function render() {
  if (!dialog) return;
  dialog.dir = english() ? 'ltr' : 'rtl';
  dialog.querySelectorAll('[data-text]').forEach(n => { if(n.textContent !== t(n.dataset.text)) n.textContent = t(n.dataset.text); });
  dialog.querySelector('.sr-close').setAttribute('aria-label', t('close'));
  for (const key of ['likes','dislikes','total']) {
    dialog.querySelector('[data-count="' + key + '"]').textContent = counts ? new Intl.NumberFormat(english() ? 'en-US' : 'ar-SA-u-nu-arab').format(counts[key]) : '—';
  }
  dialog.querySelectorAll('[data-choice]').forEach(button => {
    button.disabled = status !== 'ready';
    button.setAttribute('aria-pressed', String(mine === button.dataset.choice));
  });
  const bar = dialog.querySelector('.sr-bar');
  bar.hidden = !counts?.total;
  bar.firstElementChild.style.width = counts?.total ? (counts.likes / counts.total * 100) + '%' : '0%';
  dialog.querySelector('.sr-status').textContent = t(status);
  dialog.querySelector('.sr-retry').hidden = !['unavailable','uncertain'].includes(status);
}
function cancelPending() {
  revision++;
  controller?.abort();
  controller = null;
}
function set(next) { status = next; render(); }
async function request(method, choice) {
  const activeUser = user, requestRevision = revision;
  controller = new AbortController();
  const signal = controller.signal;
  const token = await activeUser.getIdToken();
  if (signal.aborted || revision !== requestRevision) throw new Error('cancelled');
  const result = await fetch(ENDPOINT, {
    method, signal, cache:'no-store',
    headers:{Authorization:'Bearer ' + token, ...(method === 'POST' ? {'Content-Type':'application/json'} : {})},
    ...(method === 'POST' ? {body:JSON.stringify({choice})} : {})
  });
  if (!result.ok) throw new Error('rating_unavailable');
  const data = await result.json();
  const c = data.counts;
  if (!c || !['likes','dislikes','total'].every(k => Number.isSafeInteger(c[k]) && c[k] >= 0) ||
    c.total !== c.likes + c.dislikes || ![null,'like','dislike'].includes(data.mine) ||
    (method === 'POST' && !data.mine)) throw new Error('invalid_response');
  return data;
}
function accept(data) {
  counts = data.counts; mine = data.mine;
  set(mine === 'like' ? 'votedLike' : mine === 'dislike' ? 'votedDislike' : 'ready');
}
async function load() {
  cancelPending();
  if (!user) { set('signIn'); return; }
  const active = revision;
  set('loading');
  try {
    const data = await request('GET');
    if (active === revision && dialog.open) accept(data);
  } catch (_) {
    if (active === revision && dialog.open) set('unavailable');
  }
}
async function vote(choice) {
  if (!user || status !== 'ready' || mine || !['like','dislike'].includes(choice)) return;
  cancelPending();
  const active = revision;
  set('saving');
  try {
    const data = await request('POST', choice);
    if (active === revision && dialog.open) accept(data);
  } catch (_) {
    if (active === revision && dialog.open) set('uncertain');
  }
}
function bindAuth() {
  unsubscribe?.(); unsubscribe = null; authFailed = false;
  const auth = window.firebaseAuth;
  if (!auth || typeof auth.onAuthStateChanged !== 'function') {
    authFailed = true; set('unavailable'); return;
  }
  set('loading');
  unsubscribe = auth.onAuthStateChanged(next => {
    if (!dialog.open) return;
    cancelPending(); user = next || null; counts = null; mine = null;
    if (user) load(); else set('signIn');
  }, () => { if(dialog.open){ cancelPending(); authFailed = true; set('unavailable'); } });
}
// A vote disables the active button; focus may then fall back to BODY.
// Capture Escape at WINDOW while the modal is open, rather than relying on
// the event originating inside the dialog.
function modalKeydown(event) {
  if(event.key !== 'Escape' || !dialog?.open) return;
  event.preventDefault();event.stopImmediatePropagation();dismiss();
}
function dismiss() {
  if(dialog?.open) dialog.close();
  close();
}
function close() {
  cancelPending(); unsubscribe?.(); unsubscribe = null;
  languageObserver?.disconnect(); lockObserver?.disconnect();
  window.removeEventListener('keydown', modalKeydown, true);
  user = null; counts = null; mine = null;
  const previous = trigger; trigger = null;
  if (!document.body.classList.contains('locked') && previous?.isConnected) previous.focus({preventScroll:true});
}
export function openSiteRating(source) {
  if (document.body.classList.contains('locked')) return;
  install();
  if (dialog.open) return;
  trigger = source || document.activeElement;
  user = null; counts = null; mine = null; status = 'loading';
  render();
  dialog.showModal();
  window.addEventListener('keydown', modalKeydown, true);
  languageObserver = new MutationObserver(render);
  languageObserver.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  lockObserver = new MutationObserver(() => { if(document.body.classList.contains('locked') && dialog.open) dismiss(); });
  lockObserver.observe(document.body,{attributes:true,attributeFilter:['class']});
  bindAuth();
}
