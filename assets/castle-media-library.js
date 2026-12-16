/* Castle media library: lazy, bilingual Google Drive catalogue. */
(() => {
  'use strict';
  if (window.sakakerOpenCastleMediaLibrary) return;
  const $ = id => document.getElementById(id);
  const locale = () => document.documentElement.lang.toLowerCase().startsWith('en') ? 'en' : 'ar';
  const copy = {
    ar: {title:'مكتبة الأغاني والأفلام',short:'أغاني وأفلام',brand:'سكاكر – أبو القمر زمرد',sub:'استمع إلى أغاني أم كلثوم أو اختر فيلمًا من المكتبة. افتح الملف أو حمّله من Google Drive.',songs:'أغاني أم كلثوم',films:'أفلام منوّعة',search:'ابحث بالعنوان…',close:'إغلاق المكتبة',open:'فتح الملف',download:'تحميل',folder:'فتح المجلد في Google Drive',empty:'لم تُضَف ملفات إلى هذا القسم بعد.',noMatches:'لا توجد نتائج مطابقة.',loading:'جارٍ تحميل المكتبة…',error:'تعذّر تحميل الفهرس. حاول مرة أخرى.',retry:'إعادة المحاولة',notice:'يخضع فتح الملفات وتحميلها لأذونات Google Drive؛ قد تطلب الملفات الكبيرة تأكيد التحميل.',count:n=>new Intl.NumberFormat('ar').format(n)+' ملف'},
    en: {title:'Songs & Film Library',short:'Songs & films',brand:'Sakaker – Abu Alqamar Zomorrod',sub:'Listen to Umm Kulthum or discover a film. Open or download files from Google Drive.',songs:'Umm Kulthum Songs',films:'Various Films',search:'Search by title…',close:'Close library',open:'Open file',download:'Download',folder:'Open folder in Google Drive',empty:'No files have been added to this section yet.',noMatches:'No matching results.',loading:'Loading the library…',error:'The catalogue could not load. Please try again.',retry:'Try again',notice:'File access and downloads depend on Google Drive permissions; large files may require download confirmation.',count:n=>`${n} ${n===1?'file':'files'}`}
  };
  const ids = ['songs','films'];
  const safeId = /^[A-Za-z0-9_-]{10,200}$/;
  let dialog, launcher, section='songs', catalogue=null, state='idle', returnFocus=null, overflow=null;
  const set = (id,text) => { const el=$(id); if(el && el.textContent!==text) el.textContent=text; };
  function folderLink(value){
    if(typeof value!=='string')return null;
    try{const url=new URL(value);return url.origin==='https://drive.google.com'&&/^\/drive\/folders\/[A-Za-z0-9_-]+\/?$/.test(url.pathname)?url.href:null}catch(_){return null}
  }
  function fileLink(file,download=false){
    const url=new URL(download?'https://drive.google.com/uc':'https://drive.google.com/file/d/'+file.id+'/view');
    if(download){url.searchParams.set('export','download');url.searchParams.set('id',file.id)}
    if(typeof file.resourceKey==='string'&&/^[A-Za-z0-9_-]+$/.test(file.resourceKey))url.searchParams.set('resourcekey',file.resourceKey);
    return url.href;
  }
  function normalizeTitle(value){return String(value||'').normalize('NFKD').replace(/[\u064b-\u065f\u0670]/g,'').replace(/[أإآ]/g,'ا').toLocaleLowerCase().trim()}
  function safeSection(data){
    const seen=new Set();
    const items=Array.isArray(data?.items)?data.items.filter(item=>{
      if(!item||!safeId.test(item.id)||seen.has(item.id)||!([item.ar,item.en].some(t=>typeof t==='string'&&t.trim())))return false;
      seen.add(item.id);return true;
    }):[];
    return {folderUrl:folderLink(data?.folderUrl),items};
  }
  async function load(){
    if(state==='loading'||state==='ready')return;
    state='loading';render();
    try{
      const response=await fetch('/assets/castle-media-library.catalog.json?v=1',{credentials:'same-origin'});
      if(!response.ok)throw Error('catalogue request failed');
      const data=await response.json();
      if(data.version!==1||!data.sections)throw Error('unsupported catalogue');
      catalogue=Object.fromEntries(ids.map(id=>[id,safeSection(data.sections[id])])); state='ready';
    }catch(error){state='error';console.warn('[SAKAKER media library]',error)}
    render();
  }
  function makeLink(label,href,kind){
    const a=document.createElement('a');a.className='sak-media-action '+kind;a.href=href;a.target='_blank';a.rel='noopener noreferrer';a.textContent=label;return a;
  }
  function render(){
    const lang=locale(),t=copy[lang];
    if(launcher){launcher.querySelector('small').textContent=t.short;launcher.title=t.title;launcher.setAttribute('aria-label',t.title)}
    if(!dialog)return;
    dialog.lang=lang;dialog.dir=lang==='ar'?'rtl':'ltr';
    set('sakMediaTitle',t.title);set('sakMediaBrand',t.brand);set('sakMediaIntro',t.sub);set('sakMediaNotice',t.notice);
    $('sakMediaClose').setAttribute('aria-label',t.close);
    $('sakMediaSearch').placeholder=t.search;$('sakMediaSearch').setAttribute('aria-label',t.search);
    for(const id of ids){const btn=$('sakMediaTab-'+id);btn.querySelector('b').textContent=t[id];btn.setAttribute('aria-selected',String(section===id));btn.tabIndex=section===id?0:-1;}
    $('sakMediaPanel').setAttribute('aria-labelledby','sakMediaTab-'+section);
    const data=catalogue?.[section],folder=$('sakMediaFolder');folder.hidden=!data?.folderUrl;folder.textContent=t.folder;if(data?.folderUrl)folder.href=data.folderUrl;else folder.removeAttribute('href');
    const list=$('sakMediaItems'),message=$('sakMediaStatus'),retry=$('sakMediaRetry');list.replaceChildren();retry.hidden=state!=='error';retry.textContent=t.retry;
    $('sakMediaSearch').disabled=state!=='ready';
    if(state!=='ready'){message.textContent=state==='error'?t.error:t.loading;return}
    const query=normalizeTitle($('sakMediaSearch').value);
    const items=data.items.filter(item=>!query||normalizeTitle((item.ar||'')+' '+(item.en||'')).includes(query));
    message.textContent=items.length?t.count(items.length):query?t.noMatches:t.empty;
    for(const item of items){
      const article=document.createElement('article');article.className='sak-media-item';
      const art=document.createElement('span');art.className='sak-media-art';art.setAttribute('aria-hidden','true');art.textContent=section==='songs'?'♫':'🎞';
      const heading=document.createElement('h3');heading.textContent=item[lang]||item.ar||item.en;heading.dir='auto';
      const actions=document.createElement('div');actions.className='sak-media-actions';
      actions.append(makeLink(t.open,fileLink(item),'view'));
      // Download is available only for entries whose owner has enabled it.
      if(item.canDownload===true)actions.append(makeLink(t.download,fileLink(item,true),'download'));
      article.append(art,heading,actions);list.append(article);
    }
  }
  function switchSection(id){if(!ids.includes(id))return;section=id;$('sakMediaSearch').value='';render();}
  function create(){
    if(dialog)return;
    dialog=document.createElement('dialog');dialog.id='sakCastleMediaLibrary';dialog.setAttribute('aria-labelledby','sakMediaTitle');dialog.setAttribute('aria-describedby','sakMediaIntro');
    dialog.innerHTML='<div class="sak-media-shell"><header class="sak-media-header"><div><a id="sakMediaBrand" href="https://sakaker.co/" target="_blank" rel="noopener noreferrer"></a><h2 id="sakMediaTitle"></h2><p id="sakMediaIntro"></p></div><button id="sakMediaClose" type="button">×</button></header><div class="sak-media-tabs" role="tablist"><button type="button" id="sakMediaTab-songs" role="tab" aria-controls="sakMediaPanel"><span aria-hidden="true">♫</span><b></b></button><button type="button" id="sakMediaTab-films" role="tab" aria-controls="sakMediaPanel"><span aria-hidden="true">🎞</span><b></b></button></div><section id="sakMediaPanel" role="tabpanel"><div class="sak-media-tools"><input id="sakMediaSearch" type="search" autocomplete="off"><a id="sakMediaFolder" target="_blank" rel="noopener noreferrer" hidden></a></div><p id="sakMediaStatus" role="status" aria-live="polite"></p><button id="sakMediaRetry" type="button" hidden></button><div id="sakMediaItems"></div></section><footer><p id="sakMediaNotice"></p><a href="https://sakaker.co/" target="_blank" rel="noopener noreferrer">sakaker.co</a></footer></div>';
    document.body.append(dialog);
    $('sakMediaClose').addEventListener('click',()=>dialog.close());
    dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});
    dialog.addEventListener('close',()=>{if(overflow!==null){document.documentElement.style.overflow=overflow;overflow=null}launcher?.setAttribute('aria-expanded','false');if(returnFocus?.isConnected&&!document.body.classList.contains('locked'))returnFocus.focus({preventScroll:true});returnFocus=null;});
    $('sakMediaSearch').addEventListener('input',render);$('sakMediaRetry').addEventListener('click',load);
    for(const id of ids){
      const btn=$('sakMediaTab-'+id);btn.addEventListener('click',()=>switchSection(id));
      btn.addEventListener('keydown',event=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;event.preventDefault();const target=event.key==='Home'?'songs':event.key==='End'?'films':id==='songs'?'films':'songs';switchSection(target);$('sakMediaTab-'+target).focus()});
    }
    render();
  }
  function open(){
    if(document.body.classList.contains('locked'))return false;
    create();if(dialog.open)return true;
    returnFocus=document.activeElement;overflow=document.documentElement.style.overflow;document.documentElement.style.overflow='hidden';
    dialog.showModal();launcher?.setAttribute('aria-expanded','true');$('sakMediaClose').focus({preventScroll:true});
    if(state==='idle'||state==='error')void load();else render();return true;
  }
  window.sakakerOpenCastleMediaLibrary=open;
  function mount(){
    if(!document.body)return;
    if(!launcher){launcher=document.createElement('button');launcher.type='button';launcher.id='sakCastleMediaLibraryLauncher';launcher.innerHTML='<span aria-hidden="true">♫ ▷</span><small></small>';launcher.setAttribute('aria-haspopup','dialog');launcher.setAttribute('aria-controls','sakCastleMediaLibrary');launcher.setAttribute('aria-expanded','false');launcher.addEventListener('click',open);document.body.append(launcher);render();}
    window.SakakerLauncherRegistry?.refresh();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
  new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  new MutationObserver(()=>{if(document.body.classList.contains('locked')&&dialog?.open)dialog.close()}).observe(document.body,{attributes:true,attributeFilter:['class']});
})();
