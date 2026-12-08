/* SAKAKER — bilingual AI World launcher for the unified icon dock. */
(function () {
  'use strict';
  if (window.__sakakerAIWorldBirdV1) return;
  window.__sakakerAIWorldBirdV1 = true;

  const tools = [
    { en: 'ChatGPT', ar: 'شات جي بي تي', url: 'https://chatgpt.com/', mark: '✳' },
    { en: 'Gemini', ar: 'جيميني', url: 'https://gemini.google.com/', mark: '✦' },
    { en: 'Claude', ar: 'كلود', url: 'https://claude.ai/', mark: '✴' },
    { en: 'Copilot', ar: 'كوبايلوت', url: 'https://copilot.microsoft.com/', mark: '◈' },
    { en: 'DeepSeek', ar: 'ديب سيك', url: 'https://chat.deepseek.com/', mark: '深' },
    { en: 'Grok', ar: 'غروك', url: 'https://grok.com/', mark: '𝕏' },
    { en: 'Perplexity', ar: 'بيربلكسيتي', url: 'https://www.perplexity.ai/', mark: '⌕' },
    { en: 'Meta AI', ar: 'ميتا AI', url: 'https://www.meta.ai/', mark: '∞' },
    { en: 'NotebookLM', ar: 'نوتبوك إل إم', url: 'https://notebooklm.google.com/', mark: '▤' }
  ];

  const isEnglish = () => (document.documentElement.lang || 'ar').toLowerCase().startsWith('en');
  const bird = '<svg viewBox="0 0 64 48" aria-hidden="true" focusable="false"><path d="M4 29c8-8 15-13 22-9 3 2 5 5 8 5 5 0 10-8 26-15-8 12-16 22-26 22-5 0-8-4-12-7-5-4-11-1-18 4z" fill="currentColor"/><path d="M30 25c4-1 8-4 12-8-2 6-6 11-11 13" fill="#fff2b0" opacity=".9"/></svg>';

  function ensureStyle() {
    if (document.getElementById('sakaker-ai-world-bird-style')) return;
    const style = document.createElement('style');
    style.id = 'sakaker-ai-world-bird-style';
    style.textContent = `
      #sakakerAllIconsDock #sakakerAIToolsLauncher{display:flex;flex:0 0 78px;min-width:78px;max-width:88px;min-height:72px;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:6px 4px;border:1px solid rgba(0,255,204,.55);border-radius:14px;background:linear-gradient(145deg,rgba(0,55,51,.96),rgba(5,24,38,.96));color:#fff;font:800 11px/1.35 Tajawal,Tahoma,Arial,sans-serif;text-align:center;cursor:pointer;box-shadow:0 0 12px rgba(0,255,204,.16);touch-action:manipulation}
      #sakakerAllIconsDock #sakakerAIToolsLauncher .sakaker-ai-tools-symbol{display:flex;width:42px;height:34px;align-items:center;justify-content:center;color:#ffe58a;filter:drop-shadow(0 0 5px rgba(255,215,0,.7))}
      #sakakerAllIconsDock #sakakerAIToolsLauncher .sakaker-ai-tools-symbol svg{display:block;width:40px;height:30px}
      #sakakerAIToolsModal{position:fixed;inset:0;z-index:2147483647;display:none;align-items:center;justify-content:center;padding:14px;box-sizing:border-box;background:rgba(0,0,0,.82);backdrop-filter:blur(8px)}
      #sakakerAIToolsModal.is-open{display:flex}
      #sakakerAIToolsModal .sakaker-ai-tools-panel{width:min(560px,96vw);max-height:88dvh;overflow:auto;box-sizing:border-box;padding:18px;border:1px solid rgba(0,255,204,.58);border-radius:20px;background:linear-gradient(145deg,#052e2b,#071b2b);color:#fff;box-shadow:0 0 28px rgba(0,255,204,.24);font-family:Tajawal,Tahoma,Arial,sans-serif}
      #sakakerAIToolsModal .sakaker-ai-tools-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:8px}
      #sakakerAIToolsModal h2{margin:0;color:#ffe58a;font-size:20px}
      #sakakerAIToolsModal .sakaker-ai-tools-close{width:34px;height:34px;border:1px solid #ffd700;border-radius:50%;background:#102c2b;color:#ffd700;font-size:20px;cursor:pointer}
      #sakakerAIToolsModal .sakaker-ai-tools-note{margin:0 0 14px;color:#c9e5df;font-size:13px;line-height:1.7}
      #sakakerAIToolsModal .sakaker-ai-tools-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}
      #sakakerAIToolsModal .sakaker-ai-tool{display:flex;min-height:74px;flex-direction:column;align-items:center;justify-content:center;gap:5px;padding:8px 4px;border:1px solid rgba(0,255,204,.28);border-radius:13px;background:rgba(255,255,255,.055);color:#fff;text-decoration:none;text-align:center;font-size:12px;font-weight:800}
      #sakakerAIToolsModal .sakaker-ai-tool-mark{font-size:23px;color:#ffe58a;line-height:1}
      #sakakerAIToolsModal .sakaker-ai-tool:focus-visible,#sakakerAIToolsModal button:focus-visible{outline:2px solid #fff;outline-offset:2px}
      @media(max-width:420px){#sakakerAIToolsModal .sakaker-ai-tools-grid{grid-template-columns:repeat(2,minmax(0,1fr))}#sakakerAIToolsModal .sakaker-ai-tools-panel{padding:14px}}
    `;
    (document.head || document.documentElement).appendChild(style);
  }

  function refresh() {
    const dock = document.getElementById('sakakerAllIconsDock');
    if (!dock || !document.body) return;
    ensureStyle();
    let launcher = document.getElementById('sakakerAIToolsLauncher');
    if (!launcher) {
      launcher = document.createElement('button');
      launcher.id = 'sakakerAIToolsLauncher';
      launcher.type = 'button';
      launcher.className = 'sakaker-ai-tools-launcher';
      launcher.setAttribute('aria-haspopup', 'dialog');
      launcher.addEventListener('click', openModal);
    }
    if (launcher.parentElement !== dock) dock.appendChild(launcher);
    const en = isEnglish();
    launcher.innerHTML = '<span class="sakaker-ai-tools-symbol">' + bird + '</span><span class="sakaker-ai-tools-label"></span>';
    launcher.querySelector('.sakaker-ai-tools-label').textContent = en ? 'AI World' : 'عالم الذكاء الاصطناعي';
    launcher.setAttribute('aria-label', en ? 'Open AI tools' : 'فتح أدوات الذكاء الاصطناعي');
    launcher.title = en ? 'AI World' : 'عالم الذكاء الاصطناعي';

    let modal = document.getElementById('sakakerAIToolsModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'sakakerAIToolsModal';
      modal.setAttribute('aria-hidden', 'true');
      modal.innerHTML = '<section class="sakaker-ai-tools-panel" role="dialog" aria-modal="true" aria-labelledby="sakakerAIToolsTitle"><div class="sakaker-ai-tools-head"><h2 id="sakakerAIToolsTitle"></h2><button class="sakaker-ai-tools-close" type="button">×</button></div><p class="sakaker-ai-tools-note"></p><div class="sakaker-ai-tools-grid"></div></section>';
      modal.addEventListener('click', function (event) {
        if (event.target === modal || event.target.closest('.sakaker-ai-tools-close')) closeModal();
      });
      document.body.appendChild(modal);
    }
    modal.dir = en ? 'ltr' : 'rtl';
    modal.querySelector('#sakakerAIToolsTitle').textContent = en ? 'AI World' : 'عالم الذكاء الاصطناعي';
    modal.querySelector('.sakaker-ai-tools-note').textContent = en
      ? 'Choose an official AI service. Some services may require an account or subscription.'
      : 'اختر الأداة من موقعها الرسمي. قد تتطلب بعض الخدمات حساباً أو اشتراكاً.';
    modal.querySelector('.sakaker-ai-tools-close').setAttribute('aria-label', en ? 'Close' : 'إغلاق');
    const grid = modal.querySelector('.sakaker-ai-tools-grid');
    grid.replaceChildren();
    tools.forEach(function (tool) {
      const link = document.createElement('a');
      link.className = 'sakaker-ai-tool';
      link.href = tool.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      const mark = document.createElement('span');
      mark.className = 'sakaker-ai-tool-mark';
      mark.textContent = tool.mark;
      const label = document.createElement('span');
      label.textContent = en ? tool.en : tool.ar;
      link.append(mark, label);
      grid.appendChild(link);
    });
  }

  function openModal() {
    refresh();
    const modal = document.getElementById('sakakerAIToolsModal');
    if (modal) { modal.classList.add('is-open'); modal.setAttribute('aria-hidden', 'false'); }
  }
  function closeModal() {
    const modal = document.getElementById('sakakerAIToolsModal');
    if (modal) { modal.classList.remove('is-open'); modal.setAttribute('aria-hidden', 'true'); }
  }

  function start() {
    refresh();
    const observer = new MutationObserver(function (records) {
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (node.nodeType !== 1) continue;
          if (node.id === 'sakakerAllIconsDock' ||
              (node.querySelector && node.querySelector('#sakakerAllIconsDock'))) {
            refresh();
            return;
          }
        }
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
    const langObserver = new MutationObserver(refresh);
    langObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    document.addEventListener('keydown', function (event) { if (event.key === 'Escape') closeModal(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else if (document.body) start();
  else document.addEventListener('DOMContentLoaded', start, { once: true });
})();