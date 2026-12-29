(()=>{
  'use strict';
  // TV only. Resolve geometry on arrow presses, never on an animation loop.
  document.currentScript.installRemote=({el,digits,showControls,closeFullscreenTV,tuneNumber,stepChannel,isEn,closeTV,count,status})=>{
    const style=document.createElement('style');
    style.textContent=`html[data-sak-tv] body:not(.locked) :focus{outline:3px solid #ffdf69!important;outline-offset:-3px!important}
html[data-sak-tv] #sakRemoteNumber{position:fixed;top:8%;right:5%;z-index:2147483647;pointer-events:none;background:#04262e;color:#ffedac;border:2px solid #ffdf69;border-radius:12px;padding:10px 18px;font:700 24px Tahoma,sans-serif}
html[data-sak-tv] body #sakEntertainmentStation,html[data-sak-tv] body #sakakerAIToolsModal{left:0!important;top:0!important;right:0!important;bottom:0!important}
html[data-sak-tv] body #sakEntertainmentStation .sak-ent-panel,html[data-sak-tv] body #sakakerAIToolsModal .sakaker-ai-tools-panel{max-height:90vh!important}

`;
    document.head.appendChild(style);
    const home='#sakakerTopTools button,#bird-sound-btn,#logoutButton,#sakSocialShipIcon,#sakShoppingIcon,#sakStudioShortcut,#sakEmeraldChessIcon,#sakakerBusinessIcon,#liveFlasher,#sakakerDockReopenButton,#sakSiteVideoPreview .video-circle,#sakSiteVideoPreview .sak-tv-tuner-home input,#sakSiteVideoPreview .sak-tv-tuner-home button,#sakakerTopCenterActions button,#sakakerTopTools [role="button"]';
    const controls='button,a[href],input,select,textarea,[role="button"],[tabindex="0"],.icon-card,.launcher';
    const directions=['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'];
    const shown=node=>node && node.getClientRects().length && getComputedStyle(node).visibility==='visible' && getComputedStyle(node).opacity!=='0';
    let player,popup;
    let pending='',timer,notice,origin=null;
    function layer(){
      player=el('sakGlobalPlayerOverlay');popup=el('livePopup');
      const top=document.querySelectorAll('dialog[open]');
      if(top.length&&shown(top[top.length-1]))return top[top.length-1];
      if(shown(player))return player;
      if(shown(popup))return popup;
      const windows=document.querySelectorAll('[role="dialog"],#facebookVideoPopup,#shipPopup_new,#sakakerBusinessPopup,#sakTextLibraryModal,#sakMapOverlay,#sakakerAIToolsModal.is-open,#sakEntertainmentStation');
      for(let i=windows.length-1;i>=0;i--)if(shown(windows[i]))return windows[i].closest('#sakakerAIToolsModal,#sakCastleIndexModal,#sakEntertainmentStation')||windows[i];
      const dock=el('sakakerAllIconsDock');
      return dock?.classList.contains('sakaker-main-menu-open')?dock:null;
    }
    function focus(node){
      if(!node)return;
      if(node.tabIndex<0)node.tabIndex=0;
      node.focus({preventScroll:true});
      node.scrollIntoView({block:'nearest',inline:'nearest'});
      if(node.matches('.sak-tv-tuner input'))node.select();
    }
    function restore(node){
      focus(node);
      requestAnimationFrame(()=>{
        if(document.activeElement===document.body&&shown(node))focus(node);
      });
    }
    function clear(){
      pending='';clearTimeout(timer);
      if(notice)notice.remove();
    }
    function announce(root,message){
      if(!notice){notice=document.createElement('output');notice.id='sakRemoteNumber';notice.setAttribute('role','status');}
      (document.fullscreenElement||root||document.body).appendChild(notice);
      notice.textContent=message;clearTimeout(timer);
      timer=setTimeout(clear,6000);
    }
    function move(root,from,key){
      if(root===player)showControls();
      const nodes=Array.from((root||document).querySelectorAll(root?controls:home)).filter(n=>
        !n.disabled&&!n.closest('[hidden],[inert]')&&shown(n)&&getComputedStyle(n).pointerEvents!=='none');
      if(!nodes.length)return false;
      if(!nodes.includes(from)){
        focus(!root&&nodes.includes(el('liveFlasher'))?el('liveFlasher'):nodes[0]);return true;
      }
      const horizontal=key==='ArrowLeft'||key==='ArrowRight';
      const sign=key==='ArrowLeft'||key==='ArrowUp'?-1:1;
      const rect=from.getBoundingClientRect();
      let best,score=Infinity;
      for(const n of nodes){
        if(n===from)continue;
        const b=n.getBoundingClientRect();
        const x=(b.left+b.right-rect.left-rect.right)/2,y=(b.top+b.bottom-rect.top-rect.bottom)/2;
        const forward=sign*(horizontal?x:y),cross=Math.abs(horizontal?y:x);
        if(forward<2)continue;
        const cost=forward+cross*2.5;
        if(cost<score){score=cost;best=n;}
      }
      // A second route through odd-sized or overlapping rows.
      if(!best)best=nodes[(nodes.indexOf(from)+sign+nodes.length)%nodes.length];
      focus(best);return true;
    }
    function back(root){
      if(root===player){
        const box=el('sakGlobalPlayerBox');
        if(document.fullscreenElement===box||box.classList.contains('sak-tv-expanded'))closeFullscreenTV();
        else{
          closeTV(true);
          restore(shown(popup)?popup.querySelector('.sak-tv-tuner input'):el('sakPreviewVisibilityFrame0'));
        }
      }else if(root===popup){
        closeTV(false);restore(el('liveFlasher'));
      }else if(root?.id==='sakakerAllIconsDock'){
        el('sakakerDockCloseButton').click();restore(el('sakakerDockReopenButton'));
      }else if(root?.id==='sakEntertainmentStation'){
        el('sakEntertainmentClose').click();
      }else if(root?.id==='sakCastleIndexModal'){
        el('sakCastleIndexClose').click();focus(el('sakCastleIndexIcon'));
      }else if(root?.id==='sakakerAIToolsModal'){
        root.querySelector('.sakaker-ai-tools-close')?.click();
      }else return false;
      return true;
    }
    function handleKey(event){
      if(event.defaultPrevented||event.altKey||event.metaKey||event.ctrlKey||event.isComposing||document.body.classList.contains('locked'))return;
      const target=document.activeElement,code=event.keyCode;
      let key=event.key;
      if(!key||key==='Unidentified'||key==='TV')key=directions[code-37]||({13:'Enter',23:'Enter',427:'ChannelUp',428:'ChannelDown'})[code]||
        (code>=48&&code<=57?String(code-48):code>=96&&code<=105?String(code-96):'');
      const digit=digits(key),arrow=directions.includes(key),ok=['Enter','OK','Select','Accept'].includes(key);
      const goBack=['GoBack','BrowserBack','Back','Escape'].includes(key)||[10009,461].includes(code);
      const step=['ChannelUp','PageUp'].includes(key)?1:['ChannelDown','PageDown'].includes(key)?-1:0;
      if(!arrow&&!ok&&!goBack&&!step&&!/^\d$/.test(digit)&&key!=='Backspace')return;
      const typing=target.matches('input,textarea,select,[contenteditable="true"]');
      const tuner=target.matches('.sak-tv-tuner input');
      if(typing&&!tuner&&!goBack){
        if(!arrow||target.matches('textarea'))return;
        if(target.matches('select')?(key==='ArrowUp'||key==='ArrowDown'):(key==='ArrowLeft'||key==='ArrowRight'))return;
      }
      const root=layer(),tv=!root||root===player||root===popup;
      if(root&&root!==player&&root!==popup&&root.querySelector('canvas')&&root.matches('#pongGame-container,#sakEntertainmentStationRuntime,[data-game]'))return;
      const take=()=>{event.preventDefault();event.stopImmediatePropagation();};
      if(pending&&root!==origin)clear();
      if(goBack||key==='Backspace'){
        if(pending){take();clear();return;}
        if(key==='Backspace'&&typing)return;
        if(root&&back(root)){take();return;}
        if(root&&key!=='Escape'){
          if(root.matches('dialog[open]')){
            take();
            if(root.dispatchEvent(new Event('cancel',{cancelable:true})))root.close();
            return;
          }
          take();(root.contains(target)?target:root).dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}));
        }
        return;
      }
      if(tv&&/^\d$/.test(digit)&&!typing){
        take();if(event.repeat)return;
        origin=root;pending=(pending+digit).slice(0,9);
        announce(root,(isEn()?'Channel ':'القناة ')+pending+' · OK');return;
      }
      if(ok&&pending){
        take();const n=Number(pending);clear();
        if(!n||(n>count())){announce(root,isEn()?'Invalid channel':'رقم قناة غير صالح');return;}
        tuneNumber(n).then(()=>{if(status()==='invalid'||status()==='error')announce(root,isEn()?'Channel unavailable':'القناة غير متاحة');});
        return;
      }
      clear();
      if(tv&&step){take();if(!event.repeat)stepChannel(step);return;}
      if(arrow){
        if(move(root,target,key))take();
        return;
      }
      if(ok&&tuner){take();if(!event.repeat)tuneNumber(target.value);return;}
      if(ok&&!typing&&target.matches(root?controls:home)&&(!root||root.contains(target))){
        take();if(event.repeat)return;
        target.click();
        if(target.id==='sakakerDockReopenButton')focus(el('sakakerDockCloseButton'));
        if(target.id==='sakakerDockCloseButton')restore(el('sakakerDockReopenButton'));
      }
    }
    window.addEventListener('pointerdown',clear,true);
    window.addEventListener('blur',clear);
    document.addEventListener('visibilitychange',clear);
    return handleKey;
  }
})();
