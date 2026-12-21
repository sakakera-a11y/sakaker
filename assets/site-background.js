(()=>{'use strict';
const SRC='/قلعة%20زمردية%20تحت%20ضوء%20القمر.png',STYLE='sakSiteBackgroundOnlyStyle';
function install(){
 if(document.getElementById(STYLE))return;
 const style=document.createElement('style');style.id=STYLE;
 style.textContent=`html{background:#02090b!important}
 /* Paint the artwork as the page background, not as a negative-z child
    trapped behind the body's stacking context. Keep login artwork untouched. */
 html body:not(.locked){
  background-color:#02090b!important;
  background-image:url("${SRC}")!important;
  background-position:center center!important;
  background-size:cover!important;
  background-repeat:no-repeat!important;
  background-attachment:fixed!important;
 }
 html body.locked{background-image:none!important}`;
 /* Append after the page's legacy style blocks so the artwork wins the cascade. */
 document.body.appendChild(style);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
window.addEventListener('pageshow',install);
})();