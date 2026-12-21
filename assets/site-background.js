(()=>{'use strict';
const SRC='/قلعة%20زمردية%20تحت%20ضوء%20القمر.png',ID='sakSiteBackgroundImage',STYLE='sakSiteBackgroundOnlyStyle';
function locked(){return !!document.body?.classList.contains('locked')}
function installStyle(){
 if(document.getElementById(STYLE))return;
 const s=document.createElement('style');s.id=STYLE;
 s.textContent=`html{background:#02090b!important}
 body:not(.locked){background:transparent!important;background-image:none!important;position:relative!important;z-index:0!important;isolation:isolate!important}
 #${ID}{position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;height:100dvh!important;object-fit:cover!important;object-position:center center!important;z-index:-1!important;pointer-events:none!important;display:block!important;background:#02090b!important}
 body.locked #${ID}{display:none!important}`;
 document.head.appendChild(s);
}
function mount(){
 if(!document.body)return;
 installStyle();
 if(locked())return;
 let img=document.getElementById(ID);
 if(!img){
  img=document.createElement('img');img.id=ID;img.src=SRC;img.alt='';img.decoding='async';img.loading='eager';img.fetchPriority='high';img.setAttribute('aria-hidden','true');
  img.addEventListener('error',()=>{img.dataset.sakBackgroundError='load-failed'});
  document.body.prepend(img);
 }
}
function sync(){const img=document.getElementById(ID);if(locked()){if(img)img.style.display='none';return}mount();const current=document.getElementById(ID);if(current)current.style.display='block'}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
window.addEventListener('pageshow',sync);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
if(document.body)new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class']});
})();