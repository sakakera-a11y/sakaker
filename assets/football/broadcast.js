(()=>{
'use strict';
const $=id=>document.getElementById(id);
const dialog=$('broadcastDialog'), open=$('broadcastOpen'), toggle=$('broadcastView');
let presentation=false;
function paint(){
 const en=document.documentElement.lang==='en';
 document.body.classList.toggle('broadcast-view',presentation);
 $('broadcastBrand').hidden=!presentation;
 $('broadcastPrivacy').hidden=!presentation;
 toggle.setAttribute('aria-pressed',String(presentation));
 $('broadcastViewState').textContent=presentation?(en?'ON':'تشغيل'):(en?'OFF':'إيقاف');
 open.classList.toggle('broadcast-active',presentation);
}
open.addEventListener('click',()=>{
 if(dialog.open)return;
 if(typeof dialog.showModal==='function')dialog.showModal();
 else dialog.setAttribute('open','');
});
$('broadcastClose').addEventListener('click',()=>{
 if(typeof dialog.close==='function')dialog.close();
 else dialog.removeAttribute('open');
 open.focus();
});
toggle.addEventListener('click',()=>{presentation=!presentation;paint();});
new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
paint();
})();
