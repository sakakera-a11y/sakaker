(function(){
'use strict';
if(document.getElementById('sakShoppingLauncherStyle'))return;
const style=document.createElement('style');style.id='sakShoppingLauncherStyle';style.textContent=`
html body #sakakerAllIconsDock #sakShoppingIcon{position:relative!important;inset:auto!important;flex:0 0 54px!important;width:54px!important;height:54px!important;min-width:54px!important;min-height:54px!important;max-width:54px!important;max-height:54px!important;margin:0!important;padding:0!important;border:0!important;background:transparent!important;box-shadow:none!important;color:#e2fff3!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;cursor:pointer!important;pointer-events:auto!important;touch-action:manipulation!important;overflow:visible!important;transform:none!important}
#sakShoppingIcon svg{width:58px;height:58px;filter:drop-shadow(0 0 7px #7effd2)}
#sakShoppingIcon small{font:700 10px/1.2 Tahoma,Arial,sans-serif!important;color:#d0ffec;text-align:center;white-space:normal!important;text-shadow:0 0 7px #00dfab}
#sakShoppingIcon:focus-visible{outline:2px solid #ffe399!important;border-radius:10px!important}
@media(max-width:700px){html body #sakakerAllIconsDock #sakShoppingIcon{flex-basis:44px!important;width:44px!important;height:44px!important;min-width:44px!important;min-height:44px!important;max-width:44px!important;max-height:44px!important}#sakShoppingIcon svg{width:36px;height:36px}#sakShoppingIcon small{font-size:7px!important}}@media(max-width:390px){html body #sakakerAllIconsDock #sakShoppingIcon{flex-basis:40px!important;width:40px!important;height:40px!important;min-width:40px!important;min-height:40px!important;max-width:40px!important;max-height:40px!important}#sakShoppingIcon svg{width:32px;height:32px}#sakShoppingIcon small{font-size:6px!important}}
`;document.head.append(style);
let button;
function label(){if(!button)return;const text=document.documentElement.lang==='en'?'Shopping & offers':'التسوق والعروض';button.setAttribute('aria-label',text);button.title=text;button.querySelector('small').textContent=text}
function mount(){const dock=document.getElementById('sakakerAllIconsDock');if(!dock)return false;if(document.getElementById('sakShoppingIcon'))return true;button=document.createElement('button');button.id='sakShoppingIcon';button.type='button';button.setAttribute('aria-haspopup','dialog');button.innerHTML='<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="sakShopMetal" x2="0" y2="1"><stop stop-color="#fff6cc"/><stop offset=".45" stop-color="#d8fff2"/><stop offset="1" stop-color="#559d8b"/></linearGradient></defs><path d="M15 22h34l5 33H10z" fill="url(#sakShopMetal)" stroke="#dfffed" stroke-width="2"/><path d="M23 25V17a9 9 0 0 1 18 0v8" fill="none" stroke="#fff0b7" stroke-width="4"/><path d="m32 30 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#08725c"/></svg><small></small>';const chess=document.getElementById('sakEmeraldChessIcon');if(chess)chess.after(button);else dock.append(button);label();button.addEventListener('click',async()=>{button.disabled=true;try{const app=await import('/assets/shopping/shop.js?v=20260930-shopping-6');app.openShop()}catch(e){alert(document.documentElement.lang==='en'?'Could not load shopping. Please retry.':'تعذر تحميل التسوق. حاول مرة أخرى.')}finally{button.disabled=false}});return true}
if(!mount()){const observer=new MutationObserver(()=>{if(mount())observer.disconnect()});observer.observe(document.body,{childList:true,subtree:true})}
new MutationObserver(label).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();

/* Facebook + Ship safe combined launcher — 2026-10-05 */
(()=>{
'use strict';
const NEW_POST='https://www.facebook.com/100028434609770/posts/1947785229512612/';
let modal=null,combined=null;
function updateFacebook(){const popup=document.getElementById('facebookVideoPopup');const frame=popup?.querySelector('iframe.fbResponsiveEmbed,iframe[src*="facebook.com/plugins/"]');if(!frame)return;frame.setAttribute('data-facebook-href',NEW_POST);frame.setAttribute('data-facebook-plugin','post');frame.src='https://www.facebook.com/plugins/post.php?href='+encodeURIComponent(NEW_POST)+'&show_text=true&width=500';}
function setLabels(){const en=document.documentElement.lang==='en';if(combined){const text=en?'Facebook & Ship':'فيس بوك والسفينة';combined.setAttribute('aria-label',text);combined.title=text;const small=combined.querySelector('small');if(small)small.textContent=text;}if(modal){modal.querySelector('#sakSocialChoiceTitle').textContent=en?'Choose section':'اختر القسم';modal.querySelector('#sakSocialChoiceFacebook').textContent=en?'Facebook':'فيس بوك';modal.querySelector('#sakSocialChoiceShip').textContent=en?'Ship':'السفينة';modal.querySelector('#sakSocialChoiceClose').setAttribute('aria-label',en?'Close':'إغلاق');}}
function closeChoice(){if(!modal)return;modal.hidden=true;modal.setAttribute('aria-hidden','true');document.body.style.removeProperty('overflow');combined?.focus();}
function openOriginal(id){closeChoice();const el=document.getElementById(id);if(!el)return;setTimeout(()=>el.click(),0);}
function setup(){const dock=document.getElementById('sakakerAllIconsDock');const facebook=document.getElementById('facebookVideoIcon');const ship=document.getElementById('shipIcon_new');if(!dock||!facebook||!ship)return false;if(document.getElementById('sakSocialShipIcon'))return true;updateFacebook();const style=document.createElement('style');style.id='sakSocialShipSafeStyle';style.textContent=`
#facebookVideoIcon,#shipIcon_new{display:none!important}
#sakSocialShipIcon{position:relative!important;inset:auto!important;flex:0 0 74px!important;width:74px!important;height:80px!important;margin:0!important;padding:0!important;border:0!important;background:transparent!important;box-shadow:none!important;color:#eafff8!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;cursor:pointer!important;overflow:visible!important}
#sakSocialShipIcon .sak-social-badge{width:58px;height:58px;border-radius:50%;display:grid;place-items:center;position:relative;background:radial-gradient(circle at 35% 30%,#ffffff 0 8%,#74d8ff 20%,#1769aa 52%,#08253f 78%,#00131f 100%);border:2px solid #eaffff;box-shadow:0 0 8px #fff,0 0 18px #39bfff,0 0 28px #ffffff55}
#sakSocialShipIcon .sak-social-f{position:absolute;left:9px;top:5px;font:900 24px/1 Arial;color:#fff;text-shadow:0 0 5px #0b3e88}
#sakSocialShipIcon .sak-social-ship{font-size:29px;transform:translate(7px,7px);filter:drop-shadow(0 0 4px #fff)}
#sakSocialShipIcon small{display:block;margin-top:4px;max-width:82px;text-align:center;font:700 9px/1.15 Tahoma,Arial,sans-serif;color:#e9fff8;text-shadow:0 0 6px #00d7ff}
#sakSocialChoice{position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(0,7,13,.78);backdrop-filter:blur(7px);-webkit-backdrop-filter:blur(7px);box-sizing:border-box}
#sakSocialChoice[hidden]{display:none!important}
#sakSocialChoiceBox{position:relative;width:min(430px,92vw);padding:22px 18px 18px;border:1px solid #8effdd;border-radius:20px;background:linear-gradient(145deg,#06262d,#07131d);box-shadow:0 0 30px #00d6b944;text-align:center;color:#fff}
#sakSocialChoiceTitle{margin:0 0 16px;font:800 20px/1.3 Tajawal,Tahoma,Arial,sans-serif;color:#dffff6}
#sakSocialChoiceActions{display:grid;grid-template-columns:1fr 1fr;gap:12px}
#sakSocialChoiceActions button{min-height:54px;border:1px solid #a7ffe7;border-radius:14px;background:#0b514c;color:#fff;font:800 15px/1.2 Tajawal,Tahoma,Arial,sans-serif;cursor:pointer}
#sakSocialChoiceActions button:hover{background:#137268}
#sakSocialChoiceClose{position:absolute;top:8px;right:9px;width:36px;height:36px;border-radius:50%;border:1px solid #ffffff88;background:#0008;color:#fff;font-size:20px;cursor:pointer}
@media(max-width:700px){#sakSocialShipIcon{flex-basis:54px!important;width:54px!important;height:62px!important}#sakSocialShipIcon .sak-social-badge{width:45px;height:45px}#sakSocialShipIcon .sak-social-f{font-size:19px;left:7px;top:4px}#sakSocialShipIcon .sak-social-ship{font-size:23px;transform:translate(6px,6px)}#sakSocialShipIcon small{font-size:7px;max-width:62px}}
`;document.head.append(style);combined=document.createElement('button');combined.id='sakSocialShipIcon';combined.type='button';combined.setAttribute('aria-haspopup','dialog');combined.innerHTML='<span class="sak-social-badge" aria-hidden="true"><span class="sak-social-f">f</span><span class="sak-social-ship">⛵</span></span><small></small>';facebook.before(combined);modal=document.createElement('div');modal.id='sakSocialChoice';modal.hidden=true;modal.setAttribute('aria-hidden','true');modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');modal.innerHTML='<div id="sakSocialChoiceBox"><button id="sakSocialChoiceClose" type="button">✕</button><h2 id="sakSocialChoiceTitle"></h2><div id="sakSocialChoiceActions"><button id="sakSocialChoiceFacebook" type="button"></button><button id="sakSocialChoiceShip" type="button"></button></div></div>';document.body.append(modal);combined.addEventListener('click',()=>{updateFacebook();modal.hidden=false;modal.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';setLabels();modal.querySelector('#sakSocialChoiceFacebook').focus();});modal.querySelector('#sakSocialChoiceFacebook').addEventListener('click',()=>openOriginal('facebookVideoIcon'));modal.querySelector('#sakSocialChoiceShip').addEventListener('click',()=>openOriginal('shipIcon_new'));modal.querySelector('#sakSocialChoiceClose').addEventListener('click',closeChoice);modal.addEventListener('click',e=>{if(e.target===modal)closeChoice()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.hidden)closeChoice()});setLabels();return true;}
if(!setup()){const observer=new MutationObserver(()=>{if(setup())observer.disconnect()});observer.observe(document.body,{childList:true,subtree:true});}
new MutationObserver(setLabels).observe(document.documentElement,{attributes:true,attributeFilter:['lang','dir']});
})();

/* Final icon-row guard: keep legacy Facebook/ship hidden and keep Shopping + combined visible. */
(()=>{
'use strict';
let queued=false;
function style(el,key,value){if(el&&(el.style.getPropertyValue(key)!==value||el.style.getPropertyPriority(key)!=='important'))el.style.setProperty(key,value,'important');}
function attr(el,key,value){if(el.getAttribute(key)!==value)el.setAttribute(key,value);}
function slotFor(host,key){let slot=host.querySelector('[data-sakaker-util="'+key+'"]');if(!slot){slot=document.createElement('div');slot.className='sakaker-utility-slot';slot.dataset.sakakerUtil=key;host.appendChild(slot);}return slot;}
function apply(){queued=false;const host=document.getElementById('sakakerAllIconsDock')||document.getElementById('sakakerUtilityDock');const facebook=document.getElementById('facebookVideoIcon');const ship=document.getElementById('shipIcon_new');const combined=document.getElementById('sakSocialShipIcon');const shop=document.getElementById('sakShoppingIcon');
 [facebook,ship].forEach(el=>{if(!el)return;style(el,'display','none');style(el,'visibility','hidden');style(el,'opacity','0');style(el,'pointer-events','none');attr(el,'aria-hidden','true');attr(el,'tabindex','-1');});
 if(host){const oldFb=host.querySelector('[data-sakaker-util="facebook"]');const oldShip=host.querySelector('[data-sakaker-util="ship"]');style(oldFb,'display','none');style(oldShip,'display','none');
 if(combined){const slot=slotFor(host,'facebookShip');if(combined.parentElement!==slot)slot.appendChild(combined);if(slot.style.getPropertyValue('display'))slot.style.removeProperty('display');}
 if(shop){const slot=slotFor(host,'shopping');if(shop.parentElement!==slot)slot.appendChild(shop);if(slot.style.getPropertyValue('display'))slot.style.removeProperty('display');style(shop,'display','flex');style(shop,'visibility','visible');style(shop,'opacity','1');style(shop,'pointer-events','auto');}}
}
function schedule(){if(queued||document.body.classList.contains('locked'))return;queued=true;requestAnimationFrame(()=>{if(document.body.classList.contains('locked')){queued=false;return}apply()});}
new MutationObserver(schedule).observe(document.body,{attributes:true,attributeFilter:['class']});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',schedule,{once:true});else schedule();window.addEventListener('load',schedule,{once:true});new MutationObserver(schedule).observe(document.documentElement,{childList:true,subtree:true});[250,800,1800,3500].forEach(ms=>setTimeout(schedule,ms));
})();
