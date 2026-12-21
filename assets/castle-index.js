/* Castle index: one accessible bilingual catalogue, separate from the dock. */
(() => {
  'use strict';
  if (window.__sakCastleIndexV2) return;
  window.__sakCastleIndexV2 = true;
  const $ = id => document.getElementById(id);
  const en = () => (document.documentElement.lang || '').toLowerCase().startsWith('en');
  const sections = [
    { ar:'المكتبات والمعرفة', en:'Libraries & knowledge', items:[
      ['videoLibrary','🎬','مكتبة الفيديو','Video library'],
      ['textLibrary','📚','المكتبة النصية','Text library'],
      ['ebooks','📖','الكتب الإلكترونية','E-books'],
      ['thoughtsStories','🪶','خواطر وقصص','Thoughts & stories'],
      ['culture','🌍','ثقافة عامة','General culture'],
      ['fact','💡','معلومة اليوم','Fact of the day'],
      ['wisdom','📜','حكم وأمثال','Wisdom & proverbs'],
      ['castleStories','🏰','حكايات القلعة','Castle stories'],
      ['academy','🎓','أكاديمية أبو القمر زمرد','Abu Alqamar Zumurrud Academy'],
      ['about','ℹ️','تعريف بالموقع','About the site']
    ]},
    { ar:'صحيفة القلعة والتحديات', en:'Castle newspaper & challenges', items:[
      ['newspaper','📰','صحيفة القلعة','Castle newspaper'],
      ['crossword','🔠','الكلمات المتقاطعة','Crosswords'],
      ['differences','🧩','الفروقات','Spot the differences'],
      ['knowledge','💡','هل تعلم؟','Did you know?'],
      ['riddles','❓','الألغاز','Riddles'],
      ['quiz','🏆','اختبر معلوماتك','Test your knowledge']
    ]},
    { ar:'الإعلام والترفيه', en:'Media & entertainment', items:[
      ['live','📺','البث والإذاعة','Live TV & radio'],
      ['radio','📻','إذاعة أم كلثوم','Umm Kulthum radio'],
      ['player','🎧','المشغّل والمحوّل','Player & converter'],
      ['age','🎂','حاسبة العمر','Age calculator'],
      ['musicStudio','🎹','استوديو الموسيقى','Music studio'],
      ['creative','🎨','الاستوديو الإبداعي','Creative studio'],
      ['chess','♟️','الشطرنج','Chess'],
      ['pong','🏓','بونج','Pong'],
      ['youtube','▶️','قناة سكاكر على يوتيوب','Sakaker YouTube channel'],
      ['siteNews','📰','أخبار الموقع','Site news'],
      ['audioVideo','🎞️','الصوت والفيديو','Audio & video']
    ]},
    { ar:'المجتمع والتواصل', en:'Community & social', items:[
      ['forum','💬','منتدى القلعة','Castle forum'],
      ['chat','🗨️','الدردشة','Chat'],
      ['visitorPosts','🕊️','مشاركات الزوار','Visitor posts'],
      ['facebook','📘','فيسبوك','Facebook']
    ]},
    { ar:'الخدمات واستكشاف القلعة', en:'Services & explore the castle', items:[
      ['castleTour','🧭','جولة القلعة','Castle tour'],
      ['maps','🗺️','الخرائط','Maps'],
      ['ship','🚢','السفينة','Ship'],
      ['shopping','🛍️','التسوق والعروض','Shopping & offers'],
      ['business','💼','الأعمال','Business'],
      ['age','🎂','حاسبة العمر','Age calculator'],
      ['ai','✦','عالم الذكاء الاصطناعي','AI world'],
      ['manuscripts','📜','مخطوطات القلعة وتنزيل التطبيق','Castle manuscripts & app download']
    ]}
  ];
  const intro = {
    ar:'تسهيلًا للاطلاع على محتوى القلعة وما تضمه من تنوّع، أضفنا هذا الفهرس ليجمع أدوات الموقع وأقسامه الأساسية ويسهّل الوصول إليها.',
    en:'To make it easier to explore the castle and its diverse content, we have added this index to bring together the site’s main tools and sections for quick access.'
  };
  let button, academyButton, modal, search, grid, message, previousOverflow = null, lastLang = null;
  const lang = () => en() ? 'en' : 'ar';
  const setText = (node, text) => { if (node.textContent !== text) node.textContent = text; };
  function setAttr(node, key, value) { if (node.getAttribute(key) !== value) node.setAttribute(key,value); }
  function close(restoreFocus = true) {
    if (!modal?.classList.contains('is-open')) return;
    modal.classList.remove('is-open'); modal.setAttribute('aria-hidden','true');
    button.setAttribute('aria-expanded','false');
    window.removeEventListener('keydown',onKey,true);
    window.removeEventListener('click',onIndexClick,true);
    if (previousOverflow !== null) document.documentElement.style.overflow = previousOverflow;
    previousOverflow = null;
    if (restoreFocus && !document.body.classList.contains('locked')) button.focus({preventScroll:true});
  }
  window.sakakerCloseCastleIndex = close;
  function onKey(event) {
    if (event.key === 'Escape') {
      event.preventDefault(); event.stopImmediatePropagation(); close(); return;
    }
    if (event.key !== 'Tab') return;
    const items = [...modal.querySelectorAll('button:not([hidden]),input:not([hidden])')].filter(el=>el.getClientRects().length);
    if (!items.length) return;
    const first = items[0], last = items.at(-1);
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }
  function open() {
    if (document.body.classList.contains('locked') || modal.classList.contains('is-open')) return;
    render(); search.value=''; filter();
    previousOverflow=document.documentElement.style.overflow;
    document.documentElement.style.overflow='hidden';
    modal.classList.add('is-open'); modal.setAttribute('aria-hidden','false');
    button.setAttribute('aria-expanded','true');
    window.addEventListener('keydown',onKey,true);
    window.addEventListener('click',onIndexClick,true);
    $('sakCastleIndexClose').focus({preventScroll:true});
  }
  function onIndexClick(event) {
    const tile=event.target instanceof Element?event.target.closest('.sak-index-link[data-sak-launcher-key]'):null;
    if(!tile||!modal.classList.contains('is-open')||!modal.contains(tile))return;
    event.preventDefault();event.stopImmediatePropagation();
    select(tile.dataset.sakLauncherKey);
  }
  const newspaperTabs={newspaper:'crossword',crossword:'crossword',differences:'differences',knowledge:'knowledge',riddles:'riddles',quiz:'quiz'};
  function select(key) {
    const registry=window.SakakerLauncherRegistry;
    // Restore the previous scroll state before opening another tool.
    close(false); button.focus({preventScroll:true});
    let opened=false;
    try{
      if(Object.hasOwn(newspaperTabs,key)&&typeof window.sakakerOpenCastleNewspaper==='function'){
        opened=window.sakakerOpenCastleNewspaper(newspaperTabs[key])===true;
      }else{
        opened=registry?.run(key)===true;
      }
    }catch(error){console.error('[SAKAKER index] Could not launch '+key,error);}
    if(opened)return;
    open(); message.textContent=en()?'This tool could not be opened. Please try again.':'تعذر فتح هذه الأداة. يرجى المحاولة مرة أخرى.';
    message.hidden=false;
  }
  function filter() {
    if (!grid) return;
    const query=search.value.trim().toLocaleLowerCase();
    let count=0;
    for(const section of grid.children) {
      let hits=0;
      for(const tile of section.querySelectorAll('.sak-index-link')) {
        const show=!query || tile.dataset.search.includes(query);
        tile.hidden=!show; if(show) hits++;
      }
      section.hidden=hits===0; count+=hits;
    }
    message.hidden=count!==0;
    message.textContent=en()?'No matching tools. Try another search.':'لا توجد نتائج مطابقة. جرّب كلمة أخرى.';
  }
  function render() {
    const language=lang(), english=language==='en';
    if(!modal || !button) return;
    setText(button.querySelector('small'),english?'Index':'الفهرس');
    setAttr(button,'title',english?'Castle index':'فهرس القلعة');
    setAttr(button,'aria-label',english?'Castle index':'فهرس القلعة');
    modal.lang=language; modal.dir=english?'ltr':'rtl';
    setText($('sakCastleIndexTitle'),english?'Castle index':'فهرس القلعة');
    setText($('sakCastleIndexIntro'),intro[language]);
    setAttr($('sakCastleIndexClose'),'aria-label',english?'Close index':'إغلاق الفهرس');
    setAttr(search,'placeholder',english?'Search the index…':'ابحث في الفهرس…');
    setAttr(search,'aria-label',english?'Search the index':'البحث في الفهرس');
    if (lastLang===language) return;
    lastLang=language;
    const selected=document.activeElement?.dataset?.sakLauncherKey;
    grid.replaceChildren();
    sections.forEach(section=>{
      const group=document.createElement('section'); group.className='sak-index-group';
      const heading=document.createElement('h3'); heading.textContent=section[language];
      const tiles=document.createElement('div'); tiles.className='sak-index-tiles';
      section.items.forEach(([key,icon,ar,englishName])=>{
        const tile=document.createElement('button');
        tile.type='button'; tile.className='sak-index-link'; tile.dataset.sakLauncherKey=key;
        tile.dataset.search=(ar+' '+englishName+' '+key).toLocaleLowerCase();
        const mark=document.createElement('span'); mark.setAttribute('aria-hidden','true'); mark.textContent=icon;
        const label=document.createElement('b'); label.textContent=english?englishName:ar;
        tile.append(mark,label); tiles.append(tile);
      });
      group.append(heading,tiles); grid.append(group);
    });
    filter();
    if(selected && modal.classList.contains('is-open')) grid.querySelector('[data-sak-launcher-key="'+selected+'"]')?.focus({preventScroll:true});
  }
  function updateAcademyLauncher(){
    if(!academyButton)return;
    const title=en()?'Abu Alqamar Zumurrud Academy':'أكاديمية أبو القمر زمرد';
    academyButton.title=title;academyButton.setAttribute('aria-label',title);
    setText(academyButton.querySelector('small'),en()?'Abu Alqamar Academy':'أكاديمية أبو القمر زمرد');
  }
  function mount() {
    const toolbar=$('sakakerTopTools');
    if(!toolbar) return false;
    if(!button) {
      button=document.createElement('button'); button.type='button'; button.id='sakCastleIndexIcon';
      button.innerHTML='<span class="sak-index-orb" aria-hidden="true">🧭</span><small></small>';
      button.setAttribute('aria-haspopup','dialog'); button.setAttribute('aria-controls','sakCastleIndexModal');
      button.setAttribute('aria-expanded','false'); button.addEventListener('click',open);
      modal=document.createElement('div'); modal.id='sakCastleIndexModal'; modal.setAttribute('aria-hidden','true');
      modal.innerHTML='<div class="sak-index-box" role="dialog" aria-modal="true" aria-labelledby="sakCastleIndexTitle" aria-describedby="sakCastleIndexIntro"><button id="sakCastleIndexClose" type="button">×</button><h2 id="sakCastleIndexTitle"></h2><p id="sakCastleIndexIntro"></p><input id="sakCastleIndexSearch" type="search" autocomplete="off"><div id="sakCastleIndexGrid"></div><p id="sakCastleIndexStatus" role="status" hidden></p></div>';
      document.body.append(modal);
      search=$('sakCastleIndexSearch'); grid=$('sakCastleIndexGrid'); message=$('sakCastleIndexStatus');
      search.addEventListener('input',filter);
      $('sakCastleIndexClose').addEventListener('click',()=>close());
      modal.addEventListener('click',event=>{if(event.target===modal)close();});
      render();
    }
    if (!academyButton) {
      academyButton=document.createElement('button'); academyButton.type='button'; academyButton.id='sakAcademyLauncher';
      academyButton.innerHTML='<span class="sak-academy-emblem" aria-hidden="true">Aa<i></i></span><small></small>';
      academyButton.addEventListener('click',()=>{
        if(document.body.classList.contains('locked'))return;
        try{
          const user=window.firebaseAuth?.currentUser;
          const name=String(user?.displayName||'').trim();
          sessionStorage.setItem('sakAcademyIdentity',JSON.stringify({uid:String(user?.uid||''),name:name&&!name.includes('@')?name:''}));
        }catch(_){}
        location.assign('/academy.html');
      });
    }
    updateAcademyLauncher();
    if(academyButton.parentElement!==document.body)document.body.append(academyButton);
    if (button.parentElement!==toolbar) toolbar.append(button);
    const media=$('sakMediaLibraryButton');if(media&&media.parentElement!==toolbar)toolbar.append(media);
    return true;
  }
  if(!mount()) {
    const observer=new MutationObserver(()=>{if(mount())observer.disconnect();});
    observer.observe(document.body,{childList:true,subtree:true});
  }
  new MutationObserver(()=>{render();updateAcademyLauncher();}).observe(document.documentElement,{attributes:true,attributeFilter:['lang','dir']});
  new MutationObserver(()=>{if(document.body.classList.contains('locked'))close(false);}).observe(document.body,{attributes:true,attributeFilter:['class']});
})();


