(()=>{'use strict';
 const dock=document.getElementById('sakakerAllIconsDock');
 if(!dock||document.getElementById('sakDockToggleLeft'))return;
 const isEn=()=>document.documentElement.lang==='en'||document.documentElement.dir==='ltr';
 const controls=[];
 function make(side){
  const button=document.createElement('button');
  button.type='button';
  button.id='sakDockToggle'+(side==='left'?'Left':'Right');
  button.className='sak-dock-side-toggle';
  button.setAttribute('aria-controls','sakakerAllIconsDock');
  button.setAttribute('aria-expanded','true');
  button.setAttribute('aria-label',isEn()?'Close icon dock':'إغلاق رصيف الأيقونات');
  button.innerHTML='<span aria-hidden="true">'+(side==='left'?'‹':'›')+'</span>';
  button.addEventListener('click',toggle);
  document.body.appendChild(button);
  controls.push(button);
 }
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
 function toggle(){
  document.body.classList.toggle('sak-dock-closed');
  update();
 }
 make('left');make('right');update();
 document.addEventListener('languagechange',update);
 const observer=new MutationObserver(update);
 observer.observe(document.documentElement,{attributes:true,attributeFilter:['lang','dir']});
})();