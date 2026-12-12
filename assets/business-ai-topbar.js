/* SAKAKER — isolated top quick actions: Business + AI + Channels + App download.
   Reuses the original Business and live-channel nodes; does not touch ship or dock launchers. */
(()=>{'use strict';
 if(window.__sakBusinessAITopbarV1)return;window.__sakBusinessAITopbarV1=true;
 const appUrl='https://raw.githubusercontent.com/sakakera-a11y/sakaker/main/sakaker%20(1).apk?v=3.9.8';
 const tools=[['ChatGPT','شات جي بي تي','https://chatgpt.com/'],['Gemini','جيميني','https://gemini.google.com/'],['Claude','كلود','https://claude.ai/'],['Copilot','كوبايلوت','https://copilot.microsoft.com/'],['DeepSeek','ديب سيك','https://chat.deepseek.com/'],['Grok','غروك','https://grok.com/'],['Perplexity','بيربلكسيتي','https://www.perplexity.ai/'],['Meta AI','ميتا AI','https://www.meta.ai/'],['NotebookLM','نوتبوك إل إم','https://notebooklm.google.com/']];
 function mount(){
  if(!document.body)return false;
  let bar=document.getElementById('sakakerTopCenterActions');
  if(!bar){bar=document.createElement('div');bar.id='sakakerTopCenterActions';bar.setAttribute('role','group');bar.setAttribute('aria-label','إجراءات سكاكر العلوية | Sakaker top actions');document.body.appendChild(bar);}
  let style=document.getElementById('sakaker-isolated-topbar-style');
  if(!style){style=document.createElement('style');style.id='sakaker-isolated-topbar-style';style.textContent=`
   #sakakerTopCenterActions{position:fixed!important;top:max(52px,calc(env(safe-area-inset-top) + 48px))!important;left:50%!important;right:auto!important;bottom:auto!important;transform:translateX(-50%)!important;display:flex!important;flex-direction:row!important;align-items:center!important;justify-content:center!important;gap:12px!important;width:max-content!important;max-width:calc(100vw - 20px)!important;z-index:2147483647!important;pointer-events:none!important}
   #sakakerTopCenterActions>*{pointer-events:auto!important;position:relative!important;inset:auto!important;transform:none!important;margin:0!important;flex:0 0 46px!important;width:46px!important;height:46px!important;min-width:46px!important;min-height:46px!important;max-width:46px!important;max-height:46px!important;box-sizing:border-box!important}
   #sakakerTopCenterActions #sakakerBusinessAd{display:flex!important;align-items:center!important;justify-content:center!important;z-index:2147483647!important}
   #sakakerTopCenterActions #sakakerBusinessIcon{width:46px!important;height:46px!important;min-width:46px!important;min-height:46px!important;border-width:1px!important}
   #sakakerTopCenterActions #sakakerBusinessIcon .sbIconCore{font-size:22px!important}
   #sakakerTopCenterActions #sakakerAIToolsLauncher{display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:0!important;padding:2px!important;border:1px solid rgba(0,255,204,.75)!important;border-radius:50%!important;background:rgba(0,45,48,.92)!important;color:#fff!important;box-shadow:0 0 10px rgba(0,255,220,.4)!important;cursor:pointer!important;font:800 8px/1.1 Tahoma,Arial,sans-serif!important}
   #sakakerTopCenterActions #sakakerAIToolsLauncher .ai-symbol{font-size:21px!important;line-height:1!important;color:#ffe58a!important}
   #sakakerTopCenterActions #liveFlasher{display:flex!important;align-items:center!important;justify-content:center!important;border-radius:50%!important;overflow:hidden!important}
   #sakakerTopCenterActions .sakaker-top-download{display:inline-flex!important;align-items:center!important;justify-content:center!important;border:0!important;border-radius:50%!important;background:transparent!important;color:#eaffff!important;text-decoration:none!important;font-size:29px!important;font-weight:900!important;filter:drop-shadow(0 0 5px rgba(0,255,220,.65))!important}
   #sakakerAIToolsModal{position:fixed;inset:0;z-index:2147483647;display:none;align-items:center;justify-content:center;padding:14px;background:rgba(0,0,0,.84);backdrop-filter:blur(8px);font-family:Tajawal,Tahoma,Arial,sans-serif}
   #sakakerAIToolsModal.open{display:flex}
   #sakakerAIToolsModal .ai-panel{width:min(540px,96vw);max-height:88dvh;overflow:auto;padding:18px;border:1px solid rgba(0,255,204,.6);border-radius:20px;background:linear-gradient(145deg,#052e2b,#071b2b);color:#fff;box-sizing:border-box}
   #sakakerAIToolsModal .ai-head{display:flex;align-items:center;justify-content:space-between;gap:12px}
   #sakakerAIToolsModal h2{margin:0;color:#ffe58a;font-size:20px}
   #sakakerAIToolsModal button{border:1px solid #ffd700;border-radius:50%;background:#102c2b;color:#ffd700;width:34px;height:34px;font-size:20px;cursor:pointer}
   #sakakerAIToolsModal .ai-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;margin-top:14px}
   #sakakerAIToolsModal a{display:flex;min-height:64px;align-items:center;justify-content:center;border:1px solid rgba(0,255,204,.3);border-radius:12px;background:rgba(255,255,255,.06);color:#fff;text-decoration:none;font-weight:800;font-size:13px}
   @media(max-width:600px){#sakakerTopCenterActions{top:max(48px,calc(env(safe-area-inset-top) + 44px))!important;gap:8px!important}#sakakerTopCenterActions>*{flex-basis:40px!important;width:40px!important;height:40px!important;min-width:40px!important;min-height:40px!important;max-width:40px!important;max-height:40px!important}#sakakerTopCenterActions #sakakerBusinessIcon{width:40px!important;height:40px!important;min-width:40px!important;min-height:40px!important}#sakakerAIToolsModal .ai-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
  `;(document.head||document.documentElement).appendChild(style);}
  let business=document.getElementById('sakakerBusinessAd');
  let ai=document.getElementById('sakakerAIToolsLauncher');
  if(!ai){ai=document.createElement('button');ai.id='sakakerAIToolsLauncher';ai.type='button';ai.innerHTML='<span class="ai-symbol" aria-hidden="true">✧</span><span class="ai-label"></span>';ai.addEventListener('click',openAI);}
  const en=(document.documentElement.lang||'ar').toLowerCase().startsWith('en');
  ai.querySelector('.ai-label').textContent=en?'AI World':'عالم الذكاء الاصطناعي';
  ai.setAttribute('aria-label',en?'Open AI tools':'فتح أدوات الذكاء الاصطناعي');
  const channels=document.getElementById('liveFlasher');
  let download=bar.querySelector('.sakaker-top-download');
  if(!download){download=document.createElement('a');download.className='sakaker-top-download';download.href=appUrl;download.download='sakaker-3.9.8.apk';download.rel='noopener';download.textContent='⇩';download.setAttribute('aria-label',en?'Download Sakaker app':'تحميل تطبيق سكاكر');download.title=en?'Download app':'تحميل التطبيق';}
  [business,ai,channels,download].filter(Boolean).forEach(node=>{if(node.parentElement!==bar)bar.appendChild(node);});
  if(business){business.style.setProperty('position','relative','important');business.style.setProperty('left','auto','important');business.style.setProperty('right','auto','important');business.style.setProperty('top','auto','important');business.style.setProperty('bottom','auto','important');}
  let modal=document.getElementById('sakakerAIToolsModal');
  if(!modal){modal=document.createElement('div');modal.id='sakakerAIToolsModal';modal.innerHTML='<section class="ai-panel" role="dialog" aria-modal="true"><div class="ai-head"><h2></h2><button type="button" aria-label="إغلاق">×</button></div><div class="ai-grid"></div></section>';modal.addEventListener('click',e=>{if(e.target===modal||e.target.closest('button'))modal.classList.remove('open');});document.body.appendChild(modal);}
  modal.dir=en?'ltr':'rtl';modal.querySelector('h2').textContent=en?'AI World':'عالم الذكاء الاصطناعي';modal.querySelector('button').setAttribute('aria-label',en?'Close':'إغلاق');
  const grid=modal.querySelector('.ai-grid');if(!grid.childElementCount)tools.forEach(t=>{const a=document.createElement('a');a.href=t[2];a.target='_blank';a.rel='noopener noreferrer';a.textContent=en?t[0]:t[1];grid.appendChild(a);});
  return true;
 }
 function openAI(){const m=document.getElementById('sakakerAIToolsModal');if(m)m.classList.add('open');}
 function start(){mount();let n=0;const timer=setInterval(()=>{n++;if(mount()||n>=20)clearInterval(timer);},400);const obs=new MutationObserver(()=>{if(!document.getElementById('sakakerTopCenterActions'))mount();});obs.observe(document.body,{childList:true,subtree:true});document.addEventListener('keydown',e=>{if(e.key==='Escape')document.getElementById('sakakerAIToolsModal')?.classList.remove('open');});}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();