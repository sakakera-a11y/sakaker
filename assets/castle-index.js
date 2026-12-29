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
      ['quiz','🏆','اختبر معلوماتك','Test your knowledge'],
      ['twoWords','🔤','تحدي الكلمتين','Two-word challenge']
    ]},
    { ar:'الإعلام والترفيه', en:'Media & entertainment', items:[
      ['live','📺','البث والإذاعة والقنوات','Live TV, radio & channels'],
      ['media','🎞️','أغاني وأفلام القلعة','Castle songs & movies'],
      ['radio','📻','إذاعة أم كلثوم','Umm Kulthum radio'],
      ['player','🎧','المشغّل والمحوّل','Player & converter'],
      ['age','🎂','حاسبة العمر','Age calculator'],
      ['musicStudio','🎹','استوديو الموسيقى','Music studio'],
      ['creative','🎨','الاستوديو الإبداعي','Creative studio'],
      ['chess','♟️','الشطرنج','Chess'],
      ['pong','🏓','بونج','Pong'],
      ['football','⚽','كرة القدم','Football'],
      ['pong2','🏓','بونج 2','Pong 2'],
      ['solitaire','🃏','سوليتير','Solitaire'],
      ['billiards','🎱','البلياردو','Billiards'],
      ['checkers','🔴','الداما','Checkers'],
      ['snake','🐍','الثعبان','Snake'],
      ['siteNews','📰','أخبار الموقع','Site news'],
      ['audioVideo','🎞️','الصوت والفيديو','Audio & video']
    ]},
    { ar:'المجتمع والتواصل', en:'Community & social', items:[
      ['forum','💬','منتدى القلعة','Castle forum'],
      ['chat','🗨️','الدردشة','Chat'],
      ['visitorPosts','🕊️','مشاركات الزوار','Visitor posts'],
      ['facebook','📘','فيسبوك','Facebook'],
      ['youtube','▶','قناة سكاكر الرسمية','Official Sakaker channel']
    ]},
    { ar:'الخدمات واستكشاف القلعة', en:'Services & explore the castle', items:[
      ['castleTour','🧭','جولة القلعة','Castle tour'],
      ['maps','🗺️','الخرائط','Maps'],
      ['ship','🚢','السفينة','Ship'],
      ['business','💼','سكاكر بزنس والأعمال','Sakaker Business'],
      ['shopping','🛍️','التسوق','Shopping'],
      ['ai','✦','عالم الذكاء الاصطناعي','AI world'],
      ['manuscripts','📜','مخطوطات القلعة وتنزيل التطبيق','Castle manuscripts & app download']
    ]}
  ];
  const intro = {
    ar:'تسهيلًا للاطلاع على محتوى القلعة وما تضمه من تنوّع، أضفنا هذا الفهرس ليجمع أدوات الموقع وأقسامه الأساسية ويسهّل الوصول إليها.',
    en:'To make it easier to explore the castle and its diverse content, we have added this index to bring together the site’s main tools and sections for quick access.'
  };
  let button, academyButton, modal, search, grid, message, previousOverflow = null, lastLang = null;
  let mode='all', category='all', sourceTimer=0, limit=24;
  const sourceState=new Map(), itemMap=new Map();
  let profile='', favorites=new Map();
  const lang = () => en() ? 'en' : 'ar';
  const setText = (node, text) => { if (node.textContent !== text) node.textContent = text; };
  function setAttr(node, key, value) { if (node.getAttribute(key) !== value) node.setAttribute(key,value); }
  function close(restoreFocus = true) {
    if (!modal?.classList.contains('is-open')) return;
    clearTimeout(sourceTimer);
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
    const items = [...modal.querySelectorAll('button:not([hidden]),input:not([hidden]),select:not([hidden])')].filter(el=>el.getClientRects().length);
    if (!items.length) return;
    const first = items[0], last = items[items.length-1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }
  function open() {
    if (document.body.classList.contains('locked') || modal.classList.contains('is-open')) return;
    readFavorites(); mode='all'; category='all'; limit=24; search.value=''; render(true);
    previousOverflow=document.documentElement.style.overflow;
    document.documentElement.style.overflow='hidden';
    modal.classList.add('is-open'); modal.setAttribute('aria-hidden','false');
    button.setAttribute('aria-expanded','true');
    window.addEventListener('keydown',onKey,true);
    window.addEventListener('click',onIndexClick,true);
    if(document.documentElement.hasAttribute('data-sak-tv')){
      search.parentElement.scrollTop=0;
      search.focus();
    }else $('sakCastleIndexClose').focus({preventScroll:true});
  }
  function onIndexClick(event) {
    const tile=event.target instanceof Element?event.target.closest('[data-sak-favorite-id],.sak-index-link[data-sak-result-id]'):null;
    if(!tile||!modal.classList.contains('is-open')||!modal.contains(tile))return;
    event.preventDefault();event.stopImmediatePropagation();
    if(tile.dataset.sakFavoriteId){toggleFavorite(tile.dataset.sakFavoriteId);return;}
    const item=itemMap.get(tile.dataset.sakResultId);
    if(item)launchResult(item);
  }
  const newspaperTabs={newspaper:'crossword',crossword:'crossword',differences:'differences',knowledge:'knowledge',riddles:'riddles',quiz:'quiz',twoWords:'pair'};
  function select(key) {
    const registry=window.SakakerLauncherRegistry;
    // Restore the previous scroll state before opening another tool.
    close(false); button.focus({preventScroll:true});
    let opened=false;
    try{
      if(key==='media'){
        const media=$('sakMediaLibraryButton');if(media){media.click();opened=true;}
      }else if(['pong2','solitaire','billiards','checkers','snake'].includes(key)){
        const station=$('sakEmeraldChessIcon');
        if(station){station.click();const game=$('sakEntertainmentStation')?.querySelector('[data-action="'+key+'"]');if(game){game.click();opened=true;}}
      }else if(Object.hasOwn(newspaperTabs,key)&&typeof window.sakakerOpenCastleNewspaper==='function'){
        opened=window.sakakerOpenCastleNewspaper(newspaperTabs[key])===true;
      }else{
        opened=registry?.run(key)===true;
      }
    }catch(error){console.error('[SAKAKER index] Could not launch '+key,error);}
    if(opened)return;
    open(); message.textContent=en()?'This tool could not be opened. Please try again.':'تعذر فتح هذه الأداة. يرجى المحاولة مرة أخرى.';
    message.hidden=false;
  }
  const tr=(ar,english)=>en()?english:ar;
  const norm=value=>String(value??'').normalize('NFKD').toLowerCase()
    .replace(/\p{M}/gu,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ـ/g,'')
    .replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)-(c.charCodeAt(0)>=0x6f0?0x6f0:0x660)))
    .replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const names={
    tools:['الأدوات والألعاب','Tools & games'], channels:['القنوات التلفزيونية','TV channels'],
    videos:['مكتبة الفيديو','Video library'], media:['الأفلام والأغاني','Movies & songs'],
    articles:['المعرفة والنصوص','Knowledge & texts'], news:['أخبار الموقع','Site news']
  };
  const categoryName=key=>tr(...(names[key]||['الكل','All']));
  const aliases={
    live:'tv channel channels تلفزيون قنوات بث مباشر iptv',media:'movies film songs افلام اغاني أم كلثوم سينما',
    football:'soccer football قدم كره ماتش مباراة',pong:'ping pong تنس طاولة',pong2:'ping pong تنس طاولة',
    solitaire:'cards cards game صبر ورق كوتشينة',billiards:'pool snooker بلياردو سنوكر',chess:'chess شطرنج',
    academy:'learn language english français french chinese hindi تعليم لغة انجليزية فرنسية صينية هندي',
    newspaper:'news journal صحيفة جريدة',videoLibrary:'video videos فيديو مكتبة افلام وثائقي يوتيوب',
    textLibrary:'book books مكتبة كتب قراءة',musicStudio:'piano keyboard بيانو موسيقى عزف',ai:'ai artificial intelligence ذكاء اصطناعي',
    twoWords:'كلمتين تحدي الكلمتين كلمات لعبة words puzzle'
  };
  const item=(kind,id,ar,english,extra={})=>{
    const value={kind,id:kind+':'+id,ar:String(ar||english||'').slice(0,300),en:String(english||ar||'').slice(0,300),...extra};
    value.titleAr=norm(value.ar);value.titleEn=norm(value.en);
    value.hay=norm([value.ar,value.en,value.key,value.tags,...(names[kind]||[])].join(' '));
    return value;
  };
  const toolItems=sections.flatMap(section=>section.items.map(([key,icon,ar,english])=>
    item('tools',key,ar,english,{key,icon,tags:[section.ar,section.en,aliases[key]||''].join(' ')})));
  const toolMap=new Map(toolItems.map(x=>[x.id,x]));
  const primary=item('channels','sakaker-primary-tv','قناة العربية الإخبارية','Al Arabiya News',{key:'sakaker-primary-tv',tags:'العربية الاخبارية al arabiya'});
  const safeKey=value=>typeof value==='string'&&value.length<=250&&/^[\w.:-]+$/.test(value);
  function storedItem(x){
    if(!x||typeof x!=='object'||typeof x.id!=='string'||x.id.length>350||!Object.hasOwn(names,x.kind))return null;
    if(x.kind==='tools')return toolMap.get(x.id)||null;
    if(!safeKey(x.key)||typeof x.ar!=='string'||typeof x.en!=='string')return null;
    if(x.kind==='channels')return item('channels',x.key,x.ar,x.en,{key:x.key});
    if(x.kind==='videos'&&safeKey(x.section))return item('videos',x.key,x.ar,x.en,{key:x.key,section:x.section});
    if(x.kind==='media'&&['movies','umm-kulthum'].includes(x.section))return item('media',x.key,x.ar,x.en,{key:x.key,section:x.section});
    if(x.kind==='articles'&&['culture','fact','thoughtsStories','ebooks'].includes(x.section))return item('articles',x.key,x.ar,x.en,{key:x.key,section:x.section});
    // News bookmarks are resolved against the current site feed before opening.
    if(x.kind==='news')return item('news',x.key,x.ar,x.en,{key:x.key});
    return null;
  }
  function profileKey(){const uid=window.firebaseAuth?.currentUser?.uid;return 'sakaker-personal-favorites-v1:'+(uid?'account:'+encodeURIComponent(uid):'guest');}
  function readFavorites(){
    profile=profileKey();
    favorites=new Map();
    try{
      const saved=JSON.parse(localStorage.getItem(profile)||'[]');
      if(Array.isArray(saved))for(const raw of saved.slice(0,250)){const x=storedItem(raw);if(x)favorites.set(x.id,x);}
    }catch(_){}
  }
  function toggleFavorite(id){
    const x=itemMap.get(id);if(!x)return;
    readFavorites();
    const saved=favorites.has(id);
    if(saved)favorites.delete(id);
    else if(favorites.size>=250){message.hidden=false;message.textContent=tr('وصلت إلى الحد الأقصى للمفضلة (250).','Favorites are limited to 250 items.');return;}
    else favorites.set(id,x);
    try{
      localStorage.setItem(profile,JSON.stringify([...favorites.values()].map(({kind,id,ar,en,key,section})=>({kind,id,ar,en,key,section}))));
    }catch(_){readFavorites();message.hidden=false;message.textContent=tr('تعذر حفظ المفضلة في هذا المتصفح.','Favorites could not be saved in this browser.');return;}
    filter();
    [...modal.querySelectorAll('[data-sak-favorite-id]')].find(b=>b.dataset.sakFavoriteId===id)?.focus({preventScroll:true});
  }
  async function getData(url,json=true){
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
    try{const response=await fetch(url,{cache:'no-cache',signal:controller.signal});
      if(!response.ok)throw Error('catalog unavailable');
      return json?await response.json():await response.text();
    }finally{clearTimeout(timer);}
  }
  function textItems(){
    const rows=JSON.parse($('sak-text-refresh-data')?.textContent||'{}');
    const out=[['culture','culture'],['facts','fact']].flatMap(([group,section])=>
      (Array.isArray(rows[group])?rows[group]:[]).map(x=>{
        const key=section+':'+hash(x[0]+'|'+x[1]);
        return item('articles',key,x[0],x[1],{key,section,tags:[x[2],x[3]].join(' ').slice(0,900)});
      }));
    // The existing story script declares a JSON array. Read metadata only.
    for(const script of document.scripts){
      const data=script.textContent||'',start=data.indexOf('const stories=[');
      if(start<0)continue;
      const finish=data.indexOf('];\nwindow.showKhwater',start);
      if(finish<0)continue;
      try{for(const story of JSON.parse(data.slice(start+'const stories='.length,finish+1))){
        if(!story.ar?.title||!story.en?.title)continue;
        const key='story:'+hash(story.ar.title+'|'+story.en.title);
        out.push(item('articles',key,story.ar.title,story.en.title,{key,section:'thoughtsStories',tags:'خواطر وقصص '+(story.ar.lead||'')+' '+(story.en.lead||'')}));
      }}catch(_){}
      break;
    }
    // The small legacy book shelf uses fixed quoted data, not JSON. Extract only
    // its title/author fields; never execute legacy script text.
    const shelf=$('sakaker-direct-seven-books-20261006-js')?.textContent||'';
    for(const m of shelf.matchAll(/\{id:'([\w-]+)',ar:'([^']+)',en:'([^']+)',authorAr:'([^']+)',authorEn:'([^']+)'\}/g)){
      const key='book:'+m[1];out.push(item('articles',key,m[2],m[3],{key,section:'ebooks',tags:m[4]+' '+m[5]}));
    }
    return out;
  }
  // Only public catalogue metadata is fetched, not streams, media players or thumbnails.
  const loaders={
    channels:async()=>{
      const data=await getData('https://dearbulut.github.io/iptv/api/v1/search.json');
      if(!Array.isArray(data.fields)||!Array.isArray(data.channels))throw Error('invalid channels');
      const f=Object.fromEntries(data.fields.map((name,i)=>[name,i]));
      const seen=new Set([primary.key]),out=[primary];
      for(const row of data.channels){if(!Array.isArray(row))continue;const key=String(row[f.id]||''),name=String(row[f.name]||'');
        if(!safeKey(key)||!name||seen.has(key))continue;seen.add(key);
        out.push(item('channels',key,name,name,{key,tags:[row[f.search],row[f.country],row[f.categories],row[f.languages]].join(' ')}));
      }
      return out;
    },
    videos:async()=>{
      const raw=await getData('/videos.html',false);
      // The library publishes a JSON literal followed by its localisation table.
      // Parse only the literal; never evaluate or insert an HTML response.
      const start=raw.indexOf('const DATA='),end=raw.indexOf(';const I18N=',start);
      if(start<0||end<0)throw Error('video catalog unavailable');
      const data=JSON.parse(raw.slice(start+11,end)),out=[],seen=new Set();
      for(const [section,group] of Object.entries(data)){
        if(!safeKey(section)||!Array.isArray(group.seeds))continue;
        for(const x of group.seeds){
          const identity=x.id?'id:'+x.id+':'+(x.start||0):x.list?'list:'+x.list+':'+(x.index||0):'entry:'+hash(x.href||x.ar||x.en||'');
          const key=section+':'+identity;if(!safeKey(key)||seen.has(key)||!(x.ar||x.en))continue;seen.add(key);
          out.push(item('videos',key,x.ar,x.en,{key,section,tags:group.ar+' '+group.en}));
        }
      }return out;
    },
    media:async()=>{
      const out=[],seen=new Set();let cached={};
      try{cached=JSON.parse(localStorage.getItem('sakCastleMediaCacheV2')||'{}')||{};}catch(_){}
      const [config,live]=await Promise.all([getData('/media-library.json').catch(()=>null),getData('/api/media-library').catch(()=>null)]);
      if(!config&&!live&&!Object.keys(cached).length)throw Error('media catalog unavailable');
      for(const section of ['movies','umm-kulthum']){
        const fresh=live?.source!=='saved'&&Array.isArray(live?.sections?.[section])&&live.sections[section].length?live.sections[section]:null;
        const files=fresh||[...(config?.savedSections?.[section]||[]),...(Array.isArray(cached[section])?cached[section]:[]),...(live?.sections?.[section]||[])];
        for(const x of files){if(!x||!safeKey(x.id)||typeof x.name!=='string'||seen.has(x.id))continue;seen.add(x.id);
          out.push(item('media',x.id,x.name,x.name,{key:x.id,section,tags:section==='movies'?'الأفلام Movies':'أغاني أم كلثوم Umm Kulthum songs'}));}
      }return out;
    },
    articles:async()=>textItems(),
    news:async()=>{
      const data=await getData('/data/news.json'),seen=new Set(),result=[];
      for(const x of Array.isArray(data.items)?data.items:[]){
        if(typeof x.title!=='string'||typeof x.link!=='string')continue;
        try{if(new URL(x.link).protocol!=='https:')continue;}catch(_){continue;}
        const key=hash(x.link);if(seen.has(key))continue;seen.add(key);
        result.push(item('news',key,x.title,x.title,{key,url:x.link}));
      }return result;
    }
  };
  function hash(value){let a=2166136261,b=5381;for(const c of String(value)){a=Math.imul(a^c.codePointAt(0),16777619);b=Math.imul(b,33)^c.codePointAt(0);}return (a>>>0).toString(36)+'-'+(b>>>0).toString(36);}
  function neededSources(){return category==='all'?Object.keys(loaders):Object.hasOwn(loaders,category)?[category]:[];}
  function loadSource(kind,retry=false){
    const previous=sourceState.get(kind);
    if(previous?.status==='ready')return Promise.resolve(previous.items);
    if(previous?.status==='loading')return previous.promise;
    if(previous?.status==='error'&&!retry)return Promise.resolve([]);
    const state={status:'loading',items:[]};
    sourceState.set(kind,state);
    state.promise=Promise.resolve().then(loaders[kind]).then(items=>{state.items=items;state.status='ready';return items;},()=>{state.status='error';return [];})
      .finally(()=>{if(modal.classList.contains('is-open')&&mode==='all'&&norm(search.value).length>=2&&neededSources().includes(kind))filter();});
    return state.promise;
  }
  function scheduleSources(immediate=false){
    clearTimeout(sourceTimer);
    if(mode!=='all'||norm(search.value).length<2||!neededSources().length)return;
    const run=()=>{if(!modal.classList.contains('is-open')||mode!=='all'||norm(search.value).length<2)return;
      const pending=neededSources().filter(k=>!sourceState.has(k)||(immediate&&sourceState.get(k).status==='error'));
      if(pending.length){pending.forEach(k=>loadSource(k,immediate));filter();}};

    if(immediate)run();else sourceTimer=setTimeout(run,280);
  }
  function score(x,q){
    if(!q)return 1;
    const terms=q.split(' '),a=x.titleAr,b=x.titleEn;
    if(!terms.every(t=>x.hay.includes(t)))return 0;
    return a===q||b===q?100:a.startsWith(q)||b.startsWith(q)?70:a.includes(q)||b.includes(q)?50:terms.every(t=>a.includes(t)||b.includes(t))?30:10;
  }
  function makeTile(x){
    itemMap.set(x.id,x);
    const wrap=document.createElement('div');wrap.className='sak-index-fav-tile';
    const tile=document.createElement('button');tile.type='button';tile.className='sak-index-link';tile.dataset.sakResultId=x.id;
    if(x.kind==='tools')tile.dataset.sakLauncherKey=x.key;
    tile.dataset.search=x.hay;
    const mark=document.createElement('span');mark.setAttribute('aria-hidden','true');mark.textContent=x.icon||({channels:'📺',videos:'🎬',media:'🎞️',articles:'📖',news:'📰'}[x.kind]);
    const label=document.createElement('b');label.textContent=en()?x.en:x.ar;tile.append(mark,label);
    const star=document.createElement('button');star.type='button';star.className='sak-index-star';star.dataset.sakFavoriteId=x.id;
    const saved=favorites.has(x.id);star.textContent=saved?'★':'☆';star.setAttribute('aria-pressed',String(saved));
    star.title=tr(saved?'إزالة من المفضلة':'إضافة إلى المفضلة',saved?'Remove favorite':'Add favorite');
    star.setAttribute('aria-label',star.title+': '+label.textContent);
    wrap.append(tile,star);return wrap;
  }
  function addGroup(title,items){
    if(!items.length)return;
    const group=document.createElement('section');group.className='sak-index-group';
    const heading=document.createElement('h3');heading.textContent=title;
    const tiles=document.createElement('div');tiles.className='sak-index-tiles';
    for(const x of items)tiles.append(makeTile(x));
    group.append(heading,tiles);grid.append(group);
  }
  function filter(){
    if(!grid)return;
    if(modal.classList.contains('is-open')&&profile!==profileKey())readFavorites();
    const q=norm(search.value),picked=category==='all'?null:category;
    const focusId=document.activeElement?.dataset?.sakResultId||document.activeElement?.dataset?.sakFavoriteId;
    const focusStar=!!document.activeElement?.dataset?.sakFavoriteId;
    itemMap.clear();grid.textContent='';
    const groups=[];
    if(mode==='favorites'){
      const rows=[...favorites.values()].filter(x=>(!picked||x.kind===picked)&&score(x,q)>0);
      for(const kind of Object.keys(names))groups.push([categoryName(kind),rows.filter(x=>x.kind===kind)]);
    }else{
      if(!picked||picked==='tools'){
        if(!q){for(const section of sections)groups.push([section[lang()],section.items.map(([key])=>toolMap.get('tools:'+key))]);}
        else groups.push([categoryName('tools'),toolItems.filter(x=>score(x,q)).sort((a,b)=>score(b,q)-score(a,q))]);
      }
      if(q.length>=2){
        for(const kind of neededSources()){
          const rows=sourceState.get(kind)?.items||(kind==='channels'?[primary]:[]);
          groups.push([categoryName(kind),rows.map(x=>[x,score(x,q)]).filter(([,rank])=>rank>0).sort((a,b)=>b[1]-a[1]).map(([x])=>x)]);
        }
      }
    }
    let total=0,shown=0;
    for(const [title,rows] of groups){total+=rows.length;const slice=q?rows.slice(0,limit):rows;shown+=slice.length;addGroup(title,slice);}
    const more=$('sakIndexMore');more.hidden=shown>=total;more.textContent=tr('عرض نتائج إضافية','Show more results');
    $('sakIndexAll').textContent=tr('البحث الشامل','Search all');
    $('sakIndexFavorites').textContent=tr('★ مفضلتي','★ My favorites')+' ('+favorites.size+')';
    $('sakIndexAll').setAttribute('aria-pressed',String(mode==='all'));
    $('sakIndexFavorites').setAttribute('aria-pressed',String(mode==='favorites'));
    $('sakIndexCategory').value=category;
    const pending=mode==='all'&&q.length>=2&&neededSources().some(k=>!sourceState.has(k)||sourceState.get(k).status==='loading');
    const errors=mode==='all'&&q.length>=2?neededSources().filter(k=>sourceState.get(k)?.status==='error'):[];
    const status=[];
    if(total)status.push(tr('النتائج: ','Results: ')+total);
    else if(mode==='favorites')status.push(q?tr('لا توجد مفضلات مطابقة.','No matching favorites.'):tr('اضغط النجمة بجانب أي عنصر لحفظه هنا.','Use the star beside any item to save it here.'));
    else if(q.length<2&&picked&&picked!=='tools')status.push(tr('اكتب حرفين على الأقل للبحث في المحتوى.','Enter at least two characters to search content.'));
    else if(!pending)status.push(tr('لا توجد نتائج مطابقة.','No matching results.'));
    if(pending)status.push(tr('جارٍ البحث في المحتوى…','Searching content…'));
    if(errors.length)status.push(tr('تعذر تحميل: ','Unavailable: ')+errors.map(categoryName).join('، ')+tr(' — اضغط بحث للمحاولة.',' — press Search to retry.'));
    message.textContent=status.join(' · ');message.hidden=!status.length;
    $('sakIndexStorageNote').hidden=mode!=='favorites';
    if(focusId){const found=[...grid.querySelectorAll(focusStar?'[data-sak-favorite-id]':'[data-sak-result-id]')].find(el=>(focusStar?el.dataset.sakFavoriteId:el.dataset.sakResultId)===focusId);found?.focus({preventScroll:true});}
  }
  function installSearchControls(){
    const style=document.createElement('style');style.id='sak-index-personal-search-style';style.textContent=`
      #sakCastleIndexModal .sak-index-search-controls{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px;align-items:center}
      #sakCastleIndexModal .sak-index-search-controls button,#sakCastleIndexModal #sakIndexMore,#sakCastleIndexModal #sakIndexCategory{min-height:42px;box-sizing:border-box;border:1px solid #8dddc26b;border-radius:10px;padding:7px 10px;background:#10363b;color:#fff;font:700 13px/1.3 Tahoma,Arial,sans-serif;cursor:pointer}
      #sakCastleIndexModal .sak-index-search-controls button[aria-pressed="true"]{border-color:#f5d68f;color:#ffe8a1;background:#1c5046}
      #sakCastleIndexModal #sakIndexCategory{max-width:100%;flex:1;min-width:105px}
      #sakCastleIndexModal .sak-index-fav-tile{position:relative;display:flex;min-width:0;align-items:stretch}
      #sakCastleIndexModal .sak-index-fav-tile .sak-index-link{padding-inline-end:42px!important;flex:1;min-width:0}
      #sakCastleIndexModal .sak-index-star{position:absolute;inset-inline-end:3px;top:50%;transform:translateY(-50%);width:38px;height:44px;border:0;border-radius:9px;background:#071e24;color:#f5d68f;font:700 25px/1 Arial,sans-serif;cursor:pointer;z-index:1;touch-action:manipulation}
      #sakCastleIndexModal .sak-index-star[aria-pressed="true"]{background:#38554a;color:#ffdf78}
      #sakCastleIndexModal #sakIndexStorageNote{color:#c8ded6;font:500 12px/1.5 Tahoma,Arial,sans-serif;margin:3px 0 12px}
      #sakCastleIndexModal #sakIndexMore{display:block;margin:12px auto 0}
      #sakCastleIndexModal :is(button,select,input):focus-visible{outline:2px solid #ffe49a;outline-offset:2px}
      #sakCastleIndexModal [hidden]{display:none!important}
      @media(max-width:420px){#sakCastleIndexModal .sak-index-fav-tile .sak-index-link span{font-size:16px!important}#sakCastleIndexModal .sak-index-fav-tile .sak-index-link{gap:4px!important;padding-inline-end:35px!important}#sakCastleIndexModal .sak-index-star{width:32px;font-size:22px}}
    `;document.head.append(style);
    const row=document.createElement('div');row.className='sak-index-search-controls';
    for(const [id,m] of [['sakIndexAll','all'],['sakIndexFavorites','favorites']]){
      const b=document.createElement('button');b.id=id;b.type='button';
      b.addEventListener('click',()=>{clearTimeout(sourceTimer);readFavorites();mode=m;limit=24;filter();scheduleSources();});row.append(b);
    }
    const cat=document.createElement('select');cat.id='sakIndexCategory';row.append(cat);
    cat.addEventListener('change',()=>{category=cat.value;limit=24;filter();scheduleSources();});
    const go=document.createElement('button');go.id='sakIndexSearchGo';go.type='button';go.addEventListener('click',()=>scheduleSources(true));row.append(go);
    search.before(row);
    const note=document.createElement('p');note.id='sakIndexStorageNote';note.hidden=true;search.after(note);
    const more=document.createElement('button');more.id='sakIndexMore';more.type='button';more.hidden=true;
    more.addEventListener('click',()=>{limit+=24;filter();});grid.after(more);
  }
  function showLaunchError(){
    open();message.hidden=false;message.textContent=tr('تعذر فتح العنصر. يمكنك المحاولة مجددًا.','Could not open this item. Please try again.');
  }
  function applyInput(input,value){if(!input)return false;input.value=value;input.dispatchEvent(new Event('input',{bubbles:true}));return true;}
  function waitFor(root,find,alive=()=>true){
    const existing=find();if(existing)return Promise.resolve(existing);
    return new Promise(resolve=>{
      let timer;const observer=new MutationObserver(()=>{if(!alive())done(null);else{const found=find();if(found)done(found);}});
      function done(value){observer.disconnect();clearTimeout(timer);resolve(value);}
      observer.observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['open','aria-hidden','class']});
      timer=setTimeout(()=>done(null),10000);
    });
  }
  async function launchResult(x){
    if(document.body.classList.contains('locked'))return;
    if(x.kind==='tools'){select(x.key);return;}
    const account=profile,active=()=>!document.body.classList.contains('locked')&&account===profileKey();
    close(false);button.focus({preventScroll:true});
    try{
      if(x.kind==='channels'){
        if(x.key===primary.key){const form=document.querySelector('#sakSiteVideoPreview .sak-tv-tuner');if(!form)throw Error();form.querySelector('input').value='1';form.requestSubmit();return;}
        if(window.SakakerLauncherRegistry?.run('live')!==true)throw Error();
        $('sakLiveVideoTab')?.click();$('sakGlobalResetBtn')?.click();
        const input=$('sakGlobalLiveSearch'),popup=$('livePopup');if(!input||!popup)throw Error();
        input.value=x.en||x.ar;$('sakGlobalLiveSearchBtn')?.click();
        const find=()=>[...document.querySelectorAll('#sakGlobalLiveResults [data-channel-id]')].find(el=>el.dataset.channelId===x.key);
        const card=await waitFor(popup,find,()=>active()&&popup.getAttribute('aria-hidden')!=='true');
        if(card&&active()&&popup.getAttribute('aria-hidden')!=='true')card.click();
        // If the channel has changed or is unavailable, leave its filtered directory open rather than opening a different channel.
        return;
      }
      if(x.kind==='videos'){
        if(window.sakOpenCastleVideoLibrary?.()!==true)throw Error();
        const frame=$('sakVideoLibraryPageFrame');if(!frame)throw Error();
        const reveal=()=>{try{
          if(!active()||!frame.isConnected)return;
          const doc=frame.contentDocument,select=doc?.getElementById('librarySearch');
          if(!select)return;
          if(doc.documentElement.lang!==lang())doc.getElementById('langBtn')?.click();
          applyInput(select,lang()==='en'?x.en:x.ar);
          const section=[...doc.querySelectorAll('#library [data-key]')].find(el=>el.dataset.key===x.section);
          if(section&&!section.classList.contains('open'))section.querySelector('.sectionHead')?.click();
        }catch(_){}};
        frame.addEventListener('load',reveal,{once:true});reveal();return;
      }
      if(x.kind==='media'){
        $('sakMediaLibraryButton')?.click();
        const section=[...document.querySelectorAll('#sakMediaLibraryDialog [data-sak-media-section]')].find(el=>el.dataset.sakMediaSection===x.section);
        if(!section)throw Error();section.click();
        const dialog=$('sakCastleMedia-'+x.section),input=dialog?.querySelector('.sakCastleMediaSearch');
        if(!applyInput(input,x.ar))throw Error();
        return;
      }
      if(x.kind==='articles'){
        if(window.SakakerLauncherRegistry?.run(x.section)!==true)throw Error();
        const target=norm(en()?x.en:x.ar);
        const selector=x.section==='thoughtsStories'?'#sakThoughtsStories .sak-story-card h2':x.section==='ebooks'?'#sakDirectBooksGrid .sak-direct-book b':'.sak-bilingual-entry h3';
        const element=[...document.querySelectorAll(selector)].find(el=>norm(el.textContent).endsWith(target)&&el.getClientRects().length);
        if(element&&active()){element.scrollIntoView({block:'center'});if(x.section==='ebooks')element.closest('button')?.focus({preventScroll:true});}
        return;
      }
      if(x.kind==='news'){
        const rows=x.url?[x]:await loadSource('news',true),match=rows.find(row=>row.key===x.key);
        if(!active()||!match?.url||new URL(match.url).protocol!=='https:')throw Error();
        // Open the public news article through a safe browser navigation, not injected markup.
        location.assign(match.url);return;
      }
    }catch(_){if(active())showLaunchError();}
  }
  function render(force=false){
    const language=lang(),english=language==='en';
    if(!modal||!button||(!force&&lastLang===language))return;
    setText(button.querySelector('small'),english?'Index':'الفهرس');
    setAttr(button,'title',english?'Castle index — search & favorites':'فهرس القلعة — البحث والمفضلة');
    setAttr(button,'aria-label',english?'Castle index — search & favorites':'فهرس القلعة — البحث والمفضلة');
    modal.lang=language;modal.dir=english?'ltr':'rtl';
    setText($('sakCastleIndexTitle'),tr('فهرس القلعة','Castle index'));
    setText($('sakCastleIndexIntro'),intro[language]);
    setAttr($('sakCastleIndexClose'),'aria-label',tr('إغلاق الفهرس','Close index'));
    setAttr(search,'placeholder',tr('ابحث في الأدوات والقنوات والمكتبات…','Search tools, channels and libraries…'));
    setAttr(search,'aria-label',tr('البحث الشامل في الموقع','Search the whole site'));
    const cat=$('sakIndexCategory');if(!cat)return;
    setAttr(cat,'aria-label',tr('نوع المحتوى','Content type'));
    setText($('sakIndexSearchGo'),tr('بحث','Search'));
    setText($('sakIndexStorageNote'),tr('المفضلة محفوظة في هذا المتصفح للحساب الحالي، ولا تتزامن بين الأجهزة.','Favorites are saved in this browser for the current account; they do not sync across devices.'));
    if(lastLang!==language){
      lastLang=language;cat.textContent='';
      for(const k of ['all',...Object.keys(names)]){const option=document.createElement('option');option.value=k;option.textContent=categoryName(k);cat.append(option);}
    }
    filter();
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
      installSearchControls();
      search.addEventListener('input',()=>{limit=24;filter();scheduleSources();});
      search.addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();event.stopPropagation();scheduleSources(true);}});
      // The browser-local collection is always selected by the currently authenticated account.
      window.addEventListener('storage',event=>{if(modal.classList.contains('is-open')&&event.key===profile){readFavorites();filter();}});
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
    const dock=$('sakakerAllIconsDock');
    if(dock && academyButton.parentElement!==dock)dock.append(academyButton);
    else if(!academyButton.isConnected)document.body.append(academyButton);
    if (button.parentElement!==toolbar) toolbar.append(button);
    const media=$('sakMediaLibraryButton');if(media&&media.parentElement!==toolbar)toolbar.append(media);
    return true;
  }
  if(!mount()) {
    const observer=new MutationObserver(()=>{if(mount())observer.disconnect();});
    observer.observe(document.body,{childList:true,subtree:true});
  }
  new MutationObserver(()=>{render();updateAcademyLauncher();}).observe(document.documentElement,{attributes:true,attributeFilter:['lang','dir']});
  let wasLocked=document.body.classList.contains('locked');
  new MutationObserver(()=>{
    const locked=document.body.classList.contains('locked');
    if(locked&&!wasLocked){close(false);favorites.clear();profile='';mode='all';category='all';search.value='';filter();}
    wasLocked=locked;
  }).observe(document.body,{attributes:true,attributeFilter:['class']});
})();



