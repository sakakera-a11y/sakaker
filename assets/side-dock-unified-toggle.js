(()=>{'use strict';
 const isEn=()=>document.documentElement.lang==='en'||document.documentElement.dir==='ltr';
 function init(){
  if(!document.getElementById('sakakerAllIconsDock')||document.getElementById('sakDockToggleLeft'))return false;
  const controls=[];
  function update(){
   const open=!document.body.classList.contains('sak-dock-closed');
   controls.forEach((button,index)=>{
    button.setAttribute('aria-expanded',String(open));
    button.setAttribute('aria-label',open?(isEn()?'Close icon dock':'إغلاق رصيف الأيقونات'):(isEn()?'Open icon dock':'فتح رصيف الأيقونات'));
    button.title=button.getAttribute('aria-label');
    button.querySelector('span').textContent=open?(index===0?'‹':'›'):(index===0?'›':'‹');
    button.classList.toggle('is-closed',!open);
   });
  }
  function toggle(){document.body.classList.toggle('sak-dock-closed');update();}
  ['left','right'].forEach(side=>{
   const button=document.createElement('button');
   button.type='button';
   button.id='sakDockToggle'+(side==='left'?'Left':'Right');
   button.className='sak-dock-side-toggle';
   button.setAttribute('aria-controls','sakakerAllIconsDock');
   button.innerHTML='<span aria-hidden="true">'+(side==='left'?'‹':'›')+'</span>';
   button.addEventListener('click',toggle);
   document.body.appendChild(button);
   controls.push(button);
  });
  update();
  document.addEventListener('languagechange',update);
  new MutationObserver(update).observe(document.documentElement,{attributes:true,attributeFilter:['lang','dir']});
  return true;
 }
 function watch(){
  if(init())return;
  const observer=new MutationObserver(()=>{if(init())observer.disconnect();});
  observer.observe(document.body,{childList:true,subtree:true});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',watch,{once:true});else watch();
})();