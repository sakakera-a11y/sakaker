(()=>{'use strict';
const SAK_NEWSPAPER_BUILD='20261217-certificate-seal-v4';
if(window.__sakCastleNewspaperBuild===SAK_NEWSPAPER_BUILD)return;
window.__sakCastleNewspaperLoaded=true;window.__sakCastleNewspaperBuild=SAK_NEWSPAPER_BUILD;
const $=id=>document.getElementById(id);
let language=(()=>{try{const saved=localStorage.getItem('sakCastleNewspaperLang');if(saved==='en'||saved==='ar')return saved;}catch(_){}const page=String(document.documentElement.lang||'').toLowerCase();return page.startsWith('en')?'en':'ar';})();
const enText={
'صحيفة القلعة':'Castle Newspaper','الكلمات':'Words','الفروقات':'Differences','هل تعلم؟':'Did you know?','الألغاز':'Riddles','اختبر معلوماتك':'Test Your Knowledge','ابدأ الألغاز':'Start riddles','ابدأ الاختبار':'Start quiz','أخبار القلعة':'Castle News','الأخبار':'News','الكلمات المتقاطعة':'Weekly Crossword','الاختلافات الأسبوعية':'Weekly Differences','هل تعلم؟':'Did you know?','إغلاق':'Close','عاجل':'Ajel','BBC News · World':'BBC News · World','تعذر الاتصال بمصادر الأخبار الآن. حاول التحديث بعد قليل.':'Could not connect to news sources. Please try again shortly.','جارٍ فتح الصحيفة…':'Opening the newspaper…','مصدر الخبر':'News source',
'أخبار الموقع':'Site News','الكل':'All','السعودية':'Saudi Arabia','العالم':'World','الاقتصاد':'Business','الرياضة':'Sports','التقنية':'Technology','الثقافة والفنون':'Arts & Culture','العلوم':'Science','الترفيه':'Entertainment',
'جارٍ التحديث…':'Updating…','تحديث الأخبار':'Refresh News','آخر تحديث: ':'Last updated: ','مصادر الصحيفة':'Newspaper sources',
'جارٍ جلب الأخبار من المصادر…':'Loading headlines from sources…','لا توجد أخبار متاحة حالياً؛ حاول التحديث لاحقاً.':'No headlines are available right now. Please try again later.',
'🧩 الكلمات المتقاطعة الأسبوعية':'🧩 Weekly Crossword','حل الكلمتين؛ تشتركان في الحرف الأول داخل المربع المشترك.':'Solve both words. They share the first letter in the intersecting square.',
'الإجابة الأفقية':'Across answer','الإجابة العمودية':'Down answer','أفقي: ':'Across: ','عمودي: ':'Down: ',
'تحقق من الحل':'Check answers','أحسنت! إجابتك صحيحة.':'Excellent! Both answers are correct.','ليست الإجابة صحيحة بعد؛ حاول مرة أخرى.':'Not quite. Try again.',
'لغز يوم':'Puzzle for ','حل الكلمتين؛ تشتركان في الحرف الأول داخل المربع المشترك.':'Solve both words; they share their first letter in the crossing square.','أفقي: ':'Across: ','عمودي: ':'Down: ','لغز يوم':'Puzzle for ','تحدي يوم':'Challenge for ','مشهد القلعة':'Daily adventure scene','تم العثور على 0 من 5':'Found 0 of 5','🔎 اكتشف الاختلافات الخمسة':'🔎 Find the five differences','قارن الصورتين، ثم اضغط على موضع الاختلاف في الصورة اليمنى.':'Compare the pictures, then tap a difference in the right-hand picture.','تم العثور على 0 من 15':'Found 0 of 5','🔎 اكتشف 15 اختلافًا':'🔎 Find the five differences','مغامرة فضائية جديدة كل يوم! قارن الصورتين واضغط على مواضع الاختلاف في الصورة اليمنى.':'A new space adventure every day! Compare the pictures and tap the differences in the right-hand image.','الصورة الأولى':'Picture 1','الصورة الثانية — اضغط هنا':'Picture 2 — tap here','رائع! اكتشفت الاختلافات الخمسة عشر كلها.':'Excellent! You found all 15 differences.',' من 15':' of 15',
'تم العثور على 0 من 5':'Found 0 of 5','ممتاز! اكتشفت الاختلافات الخمسة كلها.':'Great! You found all five differences.','أحسنت! ':'Well done! ',' من 5':' of 5','تحدي يوم':'Challenge for ',
'✨ حظك اليوم':'✨ Daily Horoscope','اختر برجك لقراءة عبارة يومية خفيفة للتسلية.':'Choose your zodiac sign for a light daily entertainment message.',
'للتسلية فقط؛ الأبراج والتوقعات ليست علماً ولا وسيلة لمعرفة المستقبل.':'For entertainment only. Astrology is not science and cannot predict the future.',
'الحمل':'Aries','الثور':'Taurus','الجوزاء':'Gemini','السرطان':'Cancer','الأسد':'Leo','العذراء':'Virgo','الميزان':'Libra','العقرب':'Scorpio','القوس':'Sagittarius','الجدي':'Capricorn','الدلو':'Aquarius','الحوت':'Pisces',
'يوم مناسب لترتيب الأولويات وإنجاز خطوة مؤجلة.':'A good day to set priorities and complete a postponed task.','امنح نفسك وقتاً للتفكير قبل اتخاذ قرار جديد.':'Take time to think before making a new decision.','قد يحمل اليوم فرصة لحوار لطيف أو فكرة مفيدة.':'Today may bring a pleasant conversation or a useful idea.','حافظ على هدوئك ووزع وقتك بين العمل والراحة.':'Stay calm and balance work with rest.','ركز على هدف واحد وستشعر بتقدم أوضح.':'Focus on one goal and you may notice clearer progress.','التفاصيل الصغيرة تستحق الانتباه اليوم.':'Small details deserve your attention today.','وازن بين رغباتك والتزاماتك ولا تتعجل.':'Balance your wishes with your commitments; do not rush.','اجعل الصراحة واللطف أساس تعاملاتك.':'Let honesty and kindness guide your interactions.','جرب طريقة جديدة في التعلم أو العمل.':'Try a new approach to learning or work.','التخطيط الهادئ أفضل من الاستعجال.':'Calm planning is better than rushing.','استمع لوجهة نظر مختلفة فقد تلهمك.':'Listen to a different point of view; it may inspire you.','خصص وقتاً للراحة وتجديد النشاط.':'Make time to rest and recharge.'
};
const originalText=new WeakMap();
const originalAttributes=new WeakMap();
function translateTextNode(n){if(!originalText.has(n))originalText.set(n,n.nodeValue);const original=originalText.get(n);let value=original;if(language==='en'){for(const [ar,en] of Object.entries(enText)){if(value===ar){value=en;break;}if(value.startsWith(ar)&&ar.endsWith(' ')){value=en+value.slice(ar.length);break;}}}if(n.nodeValue!==value)n.nodeValue=value;}
function applyLanguage(root=document){const d=$('sakCastleNewspaperDialog');if(d){const dir=language==='ar'?'rtl':'ltr';if(d.dir!==dir)d.dir=dir;if(d.lang!==language)d.lang=language;}const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);while(walker.nextNode())translateTextNode(walker.currentNode);if(d){d.querySelectorAll('[placeholder],[aria-label],[title]').forEach(el=>{for(const attr of ['placeholder','aria-label','title'])if(el.hasAttribute(attr)){let originals=originalAttributes.get(el);if(!originals){originals=new Map();originalAttributes.set(el,originals);}if(!originals.has(attr))originals.set(attr,el.getAttribute(attr));const v=originals.get(attr);const translated=language==='en'?(enText[v]||v):v;if(el.getAttribute(attr)!==translated)el.setAttribute(attr,translated);}});}}
function setLanguage(next){
 language=next==='en'?'en':'ar';
 try{localStorage.setItem('sakCastleNewspaperLang',language);}catch(_){}
 const d=$('sakCastleNewspaperDialog');
 if(d){
  d.lang=language;
  d.dir=language==='ar'?'rtl':'ltr';
  applyLanguage(d);
 }
 const b=$('cnLangToggle');
 if(b){b.textContent=language==='ar'?'English':'العربية';b.setAttribute('aria-label',language==='ar'?'Switch to English':'التبديل إلى العربية');}
 if(d){
  const active=d.querySelector('[data-tab][aria-pressed="true"]');
  if(active)showTab(active.dataset.tab);
 }
}

const day=()=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Riyadh',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).map(x=>[x.type,x.value]));return p.year+'-'+p.month+'-'+p.day;};
const feeds=[
{name:'عاجل',url:'https://ajel.sa/rss.xml',category:'saudi'},
{name:'BBC News · World',url:'https://feeds.bbci.co.uk/news/world/rss.xml',category:'world'},
{name:'BBC عربي · الشرق الأوسط',url:'https://feeds.bbci.co.uk/arabic/middleeast/rss.xml',category:'saudi'},
{name:'أخبار السعودية',url:'https://news.google.com/rss/search?q=السعودية&hl=ar&gl=SA&ceid=SA:ar',category:'saudi'},
{name:'أخبار العالم',url:'https://news.google.com/rss/search?q=العالم&hl=ar&gl=SA&ceid=SA:ar',category:'world'},
{name:'التقنية',url:'https://news.google.com/rss/search?q=التقنية&hl=ar&gl=SA&ceid=SA:ar',category:'tech'},
{name:'الرياضة',url:'https://news.google.com/rss/search?q=الرياضة&hl=ar&gl=SA&ceid=SA:ar',category:'sports'},
{name:'الاقتصاد',url:'https://news.google.com/rss/search?q=الاقتصاد&hl=ar&gl=SA&ceid=SA:ar',category:'economy'}
];
const categories={all:'الكل',saudi:'السعودية',world:'العالم',economy:'الاقتصاد',sports:'الرياضة',tech:'التقنية',culture:'الثقافة والفنون',science:'العلوم',entertainment:'الترفيه',site:'أخبار الموقع'};
const siteUpdates=[
 {title:'تحديثات اليوم',enTitle:"Today's Updates",desc:'شهد الموقع اليوم مجموعة من التحديثات والتحسينات. نود التنويه إلى أن لعبة الثعبان لا تعمل حالياً، ونعمل على تحسينها وإعادتها للعمل قريباً.',enDesc:'The website received a number of updates and improvements today. Please note that the Snake game is currently unavailable while we work on improving it and restoring it soon.',date:'2026-12-03',source:'إدارة موقع سكاكر',category:'site',link:''},
 {title:'إضافة لعبتين جديدتين إلى المحطة الترفيهية',enTitle:'Two new games added to the Entertainment Station',desc:'تجري إضافة لعبتي الداما والثعبان إلى المحطة الترفيهية، إلى جانب البونج والشطرنج، مع مستويات لعب متدرجة.',enDesc:'Checkers and Snake are being added alongside Pong and Chess, with progressive difficulty levels.',date:'2026-11-25',source:'إدارة موقع سكاكر',category:'site',link:''},
 {title:'تطوير لعبة الثعبان ومعالجة مشكلة التحميل',enTitle:'Snake game loading improvements',desc:'نعمل على معالجة مشكلة تحميل لعبة الثعبان والتحقق من تشغيلها بصورة صحيحة على الهاتف والحاسوب.',enDesc:'We are addressing the Snake game loading issue and checking compatibility on phones and computers.',date:'2026-11-25',source:'تحديثات تقنية',category:'site',link:''},
 {title:'تحديث صحيفة القلعة والأخبار اليومية',enTitle:'Castle Newspaper and daily news updated',desc:'تم تحديث صحيفة القلعة بتاريخ اليوم، وتجديد موجز الأخبار وإضافة الأخبار اليومية من مصادر متعددة.',enDesc:'The Castle Newspaper has been dated for today, with refreshed headlines from multiple news sources.',date:'2026-11-25',source:'صحيفة القلعة',category:'site',link:''},
 {title:'استمرار تطوير الموقع مع الحفاظ على الأقسام الحالية',enTitle:'Ongoing site improvements while preserving existing sections',desc:'تتواصل أعمال التطوير مع المحافظة على البونج والشطرنج وبقية نوافذ وأقسام الموقع دون تغيير تصميمها الأساسي.',enDesc:'Development continues while preserving Pong, Chess, and the other existing site sections and their core design.',date:'2026-11-25',source:'إدارة موقع سكاكر',category:'site',link:''},
 {title:'تطبيق سكاكر الرسمي — تحسينات مستمرة',enTitle:'Sakaker Official App — Continuous Improvements',desc:'يتلقى تطبيق سكاكر الرسمي تحسينات وإصلاحات بين فترة وأخرى. يرجى تحديث التطبيق باستمرار بالضغط على زر تحميل التطبيق في الموقع للاستفادة من أحدث الميزات والإصلاحات.',enDesc:'The official Sakaker app receives periodic improvements and fixes. Keep it updated by pressing the Download App button on the website to get the latest features and fixes.',date:'30 نوفمبر 2026',enDate:'30 November 2026',source:'إدارة موقع سكاكر',category:'site',link:'',actionLink:'/download-app.html',actionLabel:'تحميل التطبيق',enActionLabel:'Download App',version:'1.0.6'}
];
let items=[],category='all',loading=false,lastLoad=0,newsError='',sourceStatus=[];
function mount(){
 const oldTopButton=$('sakNewsLaunch');if(oldTopButton)oldTopButton.remove();
 // Keep the existing launcher. Replacing it on every observed DOM change
 // creates another mutation and can trap the page in an observer loop.
 const previousLauncher=$('sakCastleNewspaperLauncher');
 if(previousLauncher&&previousLauncher.isConnected)return;
 const dock=$('sakakerAllIconsDock')||$('sakakerUtilityDock');if(!dock)return;
 const b=document.createElement('button');b.id='sakCastleNewspaperLauncher';b.type='button';b.className='sak-ostrich-icon sakaker-dock-entry';b.dataset.sakakerDockKey='newspaper';const pageEn=String(document.documentElement.lang||'ar').toLowerCase().startsWith('en');const launchLabel=pageEn?'Castle Newspaper':'صحيفة القلعة';b.title=launchLabel;b.setAttribute('aria-label',launchLabel);b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-controls','sakCastleNewspaperDialog');
 const art=document.createElement('span');art.className='sak-ostrich-art';const src=document.querySelector('#sakakerAllIconsDock .sak-ostrich-art svg');
 if(src)art.append(src.cloneNode(true));else art.innerHTML='<svg viewBox="0 0 160 100" aria-hidden="true"><path d="M12 55 Q58 5 82 45 Q110 5 148 38 Q110 32 88 61 Q56 25 12 55Z" fill="#f4d7ff" stroke="#fff" stroke-width="3"/></svg>';
 const label=document.createElement('span');label.className='sak-ostrich-name';label.textContent=launchLabel;b.append(art,label);
 b.style.cssText='display:flex!important;flex:0 0 76px!important;width:76px!important;min-width:76px!important;max-width:76px!important;min-height:76px!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:3px!important;cursor:pointer!important;touch-action:manipulation!important;position:relative!important;z-index:3!important;pointer-events:auto!important;touch-action:manipulation!important;border:0!important;background:transparent!important;padding:0!important;box-shadow:none!important;outline:0!important;';
 art.style.cssText='display:block!important;width:46px!important;height:42px!important;filter:hue-rotate(225deg) saturate(1.7) brightness(1.25) drop-shadow(0 0 5px #d9a7ff) drop-shadow(0 0 11px #8c45d8)!important;';
 label.style.cssText='display:block!important;color:#111!important;-webkit-text-fill-color:#111!important;text-shadow:none!important;font:800 9px/1.2 Tahoma,Arial,sans-serif!important;text-align:center!important;white-space:nowrap!important;';
 let lastActivation=0;
 const activate=e=>{if(e){e.preventDefault();e.stopPropagation();}lastActivation=Date.now();open();};
 b.addEventListener('pointerup',e=>{if(e.isPrimary!==false&&e.button===0)activate(e);},{passive:false});
 b.addEventListener('click',e=>{if(e.detail===0||Date.now()-lastActivation>650)activate(e);else{e.preventDefault();e.stopPropagation();}},true);
 const hub=dock.querySelector(':scope > .sak-gull-hub');if(hub)dock.insertBefore(b,hub);else dock.appendChild(b);
}
function styles(){
 let s=$('sak-castle-newspaper-style');if(!s){s=document.createElement('style');s.id='sak-castle-newspaper-style';document.head.appendChild(s)}
 s.textContent=[
 'html body .cards .sak-order-quiz,html body .cards .sak-order-riddles,html body #sakLearningDock,html body .sak-learning-launch{display:none!important;visibility:hidden!important;pointer-events:none!important}',
 '#sakCastleNewspaperDialog{width:min(960px,96vw);max-width:96vw;max-height:92dvh;padding:0;border:1px solid #bd91e7;border-radius:18px;background:linear-gradient(145deg,#071b24,#17112b 60%,#082c31);color:#fff;box-shadow:0 0 28px #9b59d477;overflow:hidden;font-family:Tajawal,Cairo,Tahoma,Arial,sans-serif}',
 '#sakCastleNewspaperDialog::backdrop{background:#02070bd9;backdrop-filter:blur(5px)}',
 '#sakCastleNewspaperDialog .cn-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:13px 16px;background:linear-gradient(110deg,#1c3a46,#39204d);border-bottom:1px solid #c7a0e755}',
 '#sakCastleNewspaperDialog h2{font-size:20px;margin:0;color:#f2dcff}',
 '#sakCastleNewspaperDialog .cn-close{border:1px solid #e8d3ff66;border-radius:10px;background:#311d46;color:#fff;padding:5px 12px;font-size:22px}',
 '#sakCastleNewspaperDialog .cn-body{padding:12px;overflow:auto;max-height:calc(92dvh - 58px)}',
 '#sakCastleNewspaperDialog .cn-tabs{display:flex;gap:7px;overflow-x:auto;padding:3px 1px 10px;scrollbar-width:thin}',
 '#sakCastleNewspaperDialog .cn-tabs button,#sakCastleNewspaperDialog .cn-refresh{flex:0 0 auto;border:1px solid #bda0d788;border-radius:999px;padding:7px 12px;color:#f5eaff;background:#211a37;cursor:pointer}',
 '#sakCastleNewspaperDialog .cn-tabs button[aria-pressed=true]{background:linear-gradient(120deg,#7045a4,#286b75);border-color:#e8caff;box-shadow:0 0 12px #a76ce477}',
 '#sakCastleNewspaperDialog .cn-story{padding:11px;margin:8px 0;border:1px solid #9a82b744;border-radius:12px;background:#ffffff09}',
 '#sakCastleNewspaperDialog .cn-story a{color:#f5dcff;text-decoration:none;font-weight:800;line-height:1.6}',
 '#sakCastleNewspaperDialog .cn-meta{font-size:11px;color:#b9d4d4;margin-top:5px}',
 '#sakCastleNewspaperDialog .cn-desc{font-size:13px;line-height:1.6;color:#e1e8e8;margin-top:6px}',
 '#sakCastleNewspaperDialog .cn-empty{padding:18px;text-align:center;color:#e2d2f5}',
 '#sakCastleNewspaperDialog .cn-game{padding:14px;border:1px solid #9a82b766;border-radius:14px;background:#ffffff09;margin:10px 0}',
 '#sakCastleNewspaperDialog .cn-game h3{margin:0 0 8px;color:#f1d8ff}',
 '#sakCastleNewspaperDialog .cn-game p{line-height:1.7}',
 '#sakCastleNewspaperDialog input{max-width:100%;padding:10px;border-radius:9px;border:1px solid #b89bd6;background:#0b2029;color:#fff;font:inherit}',
 '#sakCastleNewspaperDialog .cn-action{border:1px solid #e6c7ff;border-radius:10px;padding:9px 14px;color:#fff;background:linear-gradient(120deg,#62428c,#17616a);cursor:pointer;margin:5px 3px}',
 '#sakCastleNewspaperDialog .cn-pictures{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}',
 '#sakCastleNewspaperDialog .cn-picture{width:100%;height:auto;display:block;border:1px solid #bfa1d8;border-radius:10px;background:#d4e8e7;touch-action:manipulation}',
  '#sakCastleNewspaperDialog .cn-picture-label{font-size:12px;font-weight:900;text-align:center;padding:5px;color:#eafaff}',
  '#sakCastleNewspaperDialog .cn-difference-progress{height:9px;border-radius:99px;background:#ffffff22;overflow:hidden;margin:10px 0}',
  '#sakCastleNewspaperDialog .cn-difference-progress span{display:block;width:0;height:100%;background:linear-gradient(90deg,#49d9ed,#ffe16b);transition:width .2s}',
  '@media(max-width:560px){#sakCastleNewspaperDialog .cn-pictures{grid-template-columns:1fr;gap:12px}#sakCastleNewspaperDialog .cn-picture{max-height:none}#sakCastleNewspaperDialog .cn-picture-label{font-size:13px}}',
 '#sakCastleNewspaperDialog .cn-signs{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}',
 '#sakCastleNewspaperDialog .cn-signs button{border:1px solid #aa8bc7;border-radius:9px;padding:7px 9px;background:#211a37;color:#fff}',
 '#sakCastleNewspaperDialog .cn-signs button[aria-pressed=true]{background:#65448a}',
 '#sakCastleNewspaperDialog{border:1px solid #b9a1e8;border-radius:22px;background:radial-gradient(ellipse at 12% 0%,#254a58 0%,transparent 38%),radial-gradient(ellipse at 100% 100%,#39234f 0%,transparent 42%),linear-gradient(145deg,#071a26 0%,#11182b 54%,#092b32 100%);box-shadow:0 24px 90px #02060bd9,0 0 0 1px #ffffff12,0 0 38px #a77be544;color:#f8f5ff}',
 '#sakCastleNewspaperDialog .cn-head{position:relative;padding:17px 19px;background:linear-gradient(110deg,#163b4aee,#38224fee 58%,#18515aee);border-bottom:1px solid #d8c1ff55}',
 '#sakCastleNewspaperDialog .cn-head:after{content:"";position:absolute;inset:auto 18px 0;height:1px;background:linear-gradient(90deg,transparent,#d8b5ff,transparent)}',
 '#sakCastleNewspaperDialog h2{font-size:clamp(19px,3vw,25px);font-weight:900;letter-spacing:.2px;text-shadow:0 2px 16px #d9b8ff55}',
 '#sakCastleNewspaperDialog .cn-close{min-width:42px;min-height:38px;border:1px solid #e8d3ff66;border-radius:12px;background:linear-gradient(145deg,#3d2a58,#172e3c);color:#fff;box-shadow:inset 0 1px #ffffff18;transition:transform .2s,filter .2s}',
 '#sakCastleNewspaperDialog .cn-close:hover,#sakCastleNewspaperDialog .cn-action:hover{filter:brightness(1.18);transform:translateY(-1px)}',
 '#sakCastleNewspaperDialog .cn-body{padding:clamp(10px,2.2vw,20px);scrollbar-color:#8864ad #101e2b}',
 '#sakCastleNewspaperDialog .cn-tabs{gap:8px;padding:5px 2px 14px;scrollbar-width:thin}',
 '#sakCastleNewspaperDialog .cn-tabs button,#sakCastleNewspaperDialog .cn-refresh{border:1px solid #9f8bc866;border-radius:999px;padding:9px 15px;background:linear-gradient(145deg,#182b3b,#29203d);color:#f7efff;font-weight:800;box-shadow:inset 0 1px #ffffff12;transition:all .2s}',
 '#sakCastleNewspaperDialog .cn-tabs button:hover,#sakCastleNewspaperDialog .cn-refresh:hover:not(:disabled){border-color:#d9c0ff;background:linear-gradient(120deg,#3b4270,#17616a);transform:translateY(-1px)}',
 '#sakCastleNewspaperDialog .cn-tabs button[aria-pressed=true]{background:linear-gradient(115deg,#7650a8,#177b83);border-color:#e8d5ff;box-shadow:0 5px 18px #6d4d9b55,inset 0 1px #ffffff33}',
 '#sakCastleNewspaperDialog .cn-refresh:disabled{opacity:.58;cursor:wait}',
 '#sakCastleNewspaperDialog .cn-story{position:relative;padding:15px 16px;margin:10px 0;border:1px solid #bda4d52e;border-radius:15px;background:linear-gradient(120deg,#ffffff0d,#ffffff05);box-shadow:0 7px 22px #00000018;transition:transform .2s,border-color .2s,background .2s}',
 '#sakCastleNewspaperDialog .cn-story:hover{transform:translateY(-2px);border-color:#bba0e988;background:linear-gradient(120deg,#ffffff16,#ffffff08)}',
 '#sakCastleNewspaperDialog .cn-story a{display:block;color:#f4dcff;font-size:15px;font-weight:900;line-height:1.75;text-decoration:none}',
 '#sakCastleNewspaperDialog .cn-story a:hover{color:#a8f0e9;text-decoration:underline;text-underline-offset:4px}',
 '#sakCastleNewspaperDialog .cn-meta{font-size:11px;color:#b9d4dc;line-height:1.7}',
 '#sakCastleNewspaperDialog .cn-desc{font-size:13px;line-height:1.9;color:#e1e8ef;margin-top:7px}',
 '#sakCastleNewspaperDialog .cn-status{margin:10px 0;padding:10px 13px;border:1px solid #d9b56a66;border-radius:12px;background:#7b5a1c22;color:#ffe6b0;font-size:13px;line-height:1.7}',
 '#sakCastleNewspaperDialog .cn-empty{padding:24px 16px;text-align:center;border:1px dashed #a88bc966;border-radius:14px;background:#ffffff08;color:#e2d2f5;line-height:1.8}',
 '#sakCastleNewspaperDialog .cn-game{padding:clamp(14px,2.5vw,22px);border:1px solid #bda4d555;border-radius:18px;background:linear-gradient(145deg,#ffffff12,#ffffff05);box-shadow:0 12px 30px #00000020;margin:8px 0}',
 '#sakCastleNewspaperDialog .cn-game h3{margin:0 0 10px;color:#f3ddff;font-size:19px;font-weight:900}',
 '#sakCastleNewspaperDialog .cn-game p{line-height:1.9;color:#e8e3f1}',
 '#sakCastleNewspaperDialog input{width:min(100%,320px);padding:11px 13px;border-radius:11px;border:1px solid #a98bcf;background:#091c29;color:#fff;font:inherit;outline:none;transition:border-color .2s,box-shadow .2s}',
 '#sakCastleNewspaperDialog input:focus{border-color:#75d9d0;box-shadow:0 0 0 3px #4abdb333}',
 '#sakCastleNewspaperDialog .cn-action{border:1px solid #dfc4ff;border-radius:12px;padding:10px 17px;color:#fff;background:linear-gradient(115deg,#7650a8,#167b80);font-weight:900;cursor:pointer;margin:7px 3px;box-shadow:0 6px 18px #00000025;transition:all .2s}',
 '#sakCastleNewspaperDialog .cn-pictures{gap:12px;margin:12px 0}',
 '#sakCastleNewspaperDialog .cn-picture{border:1px solid #c7a7e8;border-radius:14px;box-shadow:0 8px 24px #00000035}',
 '#sakCastleNewspaperDialog .cn-signs button{border:1px solid #aa8bc7;border-radius:11px;padding:8px 12px;background:linear-gradient(145deg,#182b3b,#29203d);color:#fff;font-weight:700}',
 '#sakCastleNewspaperDialog .cn-signs button[aria-pressed=true]{background:linear-gradient(120deg,#7650a8,#177b83);border-color:#e8caff;box-shadow:0 4px 14px #6d4d9b55}',
 '#sakCastleNewspaperDialog{background:radial-gradient(ellipse at 8% 4%,#ffd9ed55 0%,transparent 31%),radial-gradient(ellipse at 93% 8%,#b8eaff55 0%,transparent 32%),radial-gradient(ellipse at 85% 92%,#d9c5ff55 0%,transparent 34%),radial-gradient(ellipse at 12% 88%,#b8ffe455 0%,transparent 32%),linear-gradient(135deg,#132d45 0%,#273653 28%,#3b3155 52%,#25485a 76%,#173e4b 100%);border:1px solid #f4d9ff;box-shadow:0 24px 90px #02060bd9,0 0 0 1px #ffffff22,0 0 24px #ff9fdc66,0 0 42px #8be9ff55,0 0 58px #b8ffcf44;color:#fff}',
'#sakCastleNewspaperDialog .cn-head{background:linear-gradient(105deg,#ffb7dc33,#ffe9ad33 25%,#b9f6df33 50%,#b8e5ff33 75%,#d8c1ff44),linear-gradient(110deg,#183e50ee,#45335fee 55%,#205765ee);border-bottom:1px solid #f7e5ff88;backdrop-filter:blur(14px)}',
'#sakCastleNewspaperDialog .cn-head:after{height:2px;background:linear-gradient(90deg,#ffb5d9,#ffe6a6,#baf4c9,#aee8ff,#d5baff)}',
'#sakCastleNewspaperDialog h2{color:#fff4ff;text-shadow:0 0 8px #ffb6df99,0 0 18px #9deaff88,0 2px 3px #111}',
'#sakCastleNewspaperDialog .cn-body{background:linear-gradient(145deg,#ffffff08,#ffffff02)}',
'#sakCastleNewspaperDialog .cn-tabs button,#sakCastleNewspaperDialog .cn-refresh{border:1px solid #d8d0f088;background:linear-gradient(145deg,#ffffff20,#ffffff08);box-shadow:inset 0 1px #ffffff35,0 4px 14px #080d1c33;backdrop-filter:blur(8px)}',
'#sakCastleNewspaperDialog .cn-tabs button[aria-pressed=true]{background:linear-gradient(110deg,#ed9dc9,#e9c88e,#91d8bd,#8bcbe8,#baa0e8);color:#18263b;border-color:#fff;box-shadow:0 0 16px #e8b6f099,0 5px 18px #0003}',
'#sakCastleNewspaperDialog .cn-story{border:1px solid #e4d7ff55;background:linear-gradient(115deg,#ffffff1b,#f5eaff0b 45%,#b7f4ec12);box-shadow:0 8px 24px #07101d33,inset 0 1px #ffffff20;backdrop-filter:blur(9px)}',
'#sakCastleNewspaperDialog .cn-story a{color:#fff0fa;text-shadow:0 1px 8px #f3a9d633}',
'#sakCastleNewspaperDialog .cn-story a:hover{color:#b9fff0}',
'#sakCastleNewspaperDialog .cn-meta{color:#d9eaff}',
'#sakCastleNewspaperDialog .cn-desc{color:#f1edf8}',
'#sakCastleNewspaperDialog .cn-status{border-color:#ffe3a477;background:linear-gradient(110deg,#ffdf9d22,#f6b7db1c);color:#fff0cb;box-shadow:0 5px 18px #0002}',
'#sakCastleNewspaperDialog .cn-empty{border-color:#e5c9ff88;background:linear-gradient(120deg,#ffffff16,#c6eaff0b,#ffd8ec12);color:#fff1ff}',
'#sakCastleNewspaperDialog .cn-game{border:1px solid #e4d4ff88;background:linear-gradient(135deg,#ffffff1b,#bce9ff10 45%,#ffd6ec12);box-shadow:0 12px 30px #0003,inset 0 1px #ffffff22;backdrop-filter:blur(10px)}',
'#sakCastleNewspaperDialog .cn-game h3{color:#fff0ff;text-shadow:0 0 12px #e3b5ff88}',
'#sakCastleNewspaperDialog .cn-game p{color:#f4efff}',
'#sakCastleNewspaperDialog .cn-action{border-color:#f3dfff;background:linear-gradient(105deg,#e99bc6,#e8c58c,#8fd4ba,#8ccbe8,#b49ae3);color:#17283a;text-shadow:none;box-shadow:0 6px 20px #0003,0 0 13px #e3b3ff55}',
'#sakCastleNewspaperDialog .cn-close{background:linear-gradient(110deg,#eaa4cd,#e5c58d,#8fd4ba,#91cbea,#b49be5);color:#17283a;border-color:#fff}',
'#sakCastleNewspaperDialog .cn-signs button{background:linear-gradient(145deg,#ffffff22,#ffffff0c);border-color:#e5d5ff99}',
'#sakCastleNewspaperDialog .cn-signs button[aria-pressed=true]{background:linear-gradient(110deg,#ed9dc9,#e9c88e,#91d8bd,#8bcbe8,#baa0e8);color:#18263b;border-color:#fff}',
'#sakCastleNewspaperDialog .cn-close:focus-visible,#sakCastleNewspaperDialog button:focus-visible,#sakCastleNewspaperDialog a:focus-visible{outline:2px solid #fff;outline-offset:3px}',
 '#sakCastleNewspaperDialog{background:radial-gradient(ellipse at 12% 5%,#b9faff66,transparent 34%),radial-gradient(ellipse at 92% 12%,#d7c5ff55,transparent 35%),radial-gradient(ellipse at 55% 100%,#ffe69a22,transparent 42%),linear-gradient(145deg,#0b253b 0%,#153c56 48%,#202d51 100%);border:1px solid #c9faff;box-shadow:0 0 22px #7ceeff66,0 0 52px #7c8dff44,0 24px 90px #02060bd9,inset 0 0 35px #e8ffff18}',
 '#sakCastleNewspaperDialog .cn-head{background:linear-gradient(110deg,#b9faff22,#d8c1ff22 55%,#ffe69a18),linear-gradient(110deg,#12394d,#263b61);border-bottom:1px solid #b9faff88}',
 '#sakCastleNewspaperDialog .cn-body{background:radial-gradient(ellipse at 50% 0%,#b9faff12,transparent 55%),linear-gradient(145deg,#ffffff08,#ffffff02)}',
 '#sakCastleNewspaperDialog .cn-tabs button,#sakCastleNewspaperDialog .cn-refresh{border-color:#a9eaff99;background:linear-gradient(145deg,#d9fbff20,#a6dfff12);color:#efffff;box-shadow:inset 0 0 14px #a5f3ff18,0 0 10px #6edfff18}',
 '#sakCastleNewspaperDialog .cn-tabs button[aria-pressed=true]{background:linear-gradient(110deg,#d8ffff,#8bdcf0 48%,#c3b4ff);color:#123a55;border-color:#fff;box-shadow:0 0 18px #7ceeff88}',
 '#sakCastleNewspaperDialog .cn-game,#sakCastleNewspaperDialog .cn-story{border:1px solid #a9f4ff88;border-radius:18px;background:linear-gradient(145deg,#d9fbff20,#a6dfff12);box-shadow:inset 0 0 22px #a5f3ff18,0 0 15px #6edfff22}',
 '#sakCastleNewspaperDialog .cn-game h3{color:#eaffff;text-shadow:0 0 10px #69eaff}',
 '#sakCastleNewspaperDialog .cn-game p,#sakCastleNewspaperDialog .cn-story a{color:#f2ffff}',
 '#sakCastleNewspaperDialog .cn-action,#sakCastleNewspaperDialog .cn-signs button{border:1px solid #e4ffff;background:linear-gradient(135deg,#dfffff,#6dd5ee 52%,#9cbcff);color:#103a57;font-weight:900;box-shadow:0 0 14px #6ceaff55}',
 '#sakCastleNewspaperDialog .cn-signs button[aria-pressed=true]{background:linear-gradient(135deg,#fff1bd,#e8c76b);color:#704b00;border-color:#fff1ad}',
 '#sakCastleNewspaperDialog .cn-picture{border-color:#c8faff;box-shadow:0 0 14px #79eaff55}',
 '#sakCastleNewspaperDialog .cn-meta{color:#c9f3ff}',
 '#sakCastleNewspaperDialog #cnPanel{display:block!important;position:relative!important;isolation:isolate!important;visibility:visible!important;opacity:1!important;min-height:90px!important;max-height:none!important;overflow:visible!important;color:#fff!important;font-family:Tajawal,Cairo,Tahoma,Arial,sans-serif!important}',
'#sakCastleNewspaperDialog #cnPanel .cn-tabs{display:flex!important;position:relative!important;z-index:1!important;visibility:visible!important;opacity:1!important;overflow-x:auto!important;overflow-y:hidden!important;max-width:100%!important}',
'#sakCastleNewspaperDialog #cnPanel .cn-meta,#sakCastleNewspaperDialog #cnPanel .cn-status,#sakCastleNewspaperDialog #cnPanel .cn-empty{display:block!important;position:relative!important;visibility:visible!important;opacity:1!important;color:#fff!important;line-height:1.9!important;white-space:normal!important;overflow-wrap:anywhere!important}',
'#sakCastleNewspaperDialog #cnPanel .cn-story{display:block!important;position:relative!important;visibility:visible!important;opacity:1!important;min-height:64px!important;height:auto!important;max-height:none!important;overflow:visible!important;color:#fff!important;transform:none!important}',
'#sakCastleNewspaperDialog #cnPanel .cn-story a{display:block!important;visibility:visible!important;opacity:1!important;color:#fff!important;font-size:16px!important;line-height:1.9!important;white-space:normal!important;overflow-wrap:anywhere!important;text-shadow:0 1px 4px #061421!important}',
'#sakCastleNewspaperDialog #cnPanel .cn-story .cn-meta,#sakCastleNewspaperDialog #cnPanel .cn-story .cn-desc{display:block!important;visibility:visible!important;opacity:1!important;color:#f2f7ff!important;white-space:normal!important;overflow-wrap:anywhere!important}',
'#sakCastleNewspaperDialog #cnPanel .cn-empty{padding:20px!important;border:1px dashed #c8faffaa!important;border-radius:14px!important;background:#102c4388!important;color:#fff!important;font-size:16px!important;text-align:center!important}',
/* Requested soft red + green newspaper palette; all reading text is black. */
'#sakCastleNewspaperDialog{background:linear-gradient(135deg,#ffe0e0 0%,#e2f5df 52%,#ffdede 100%)!important;border:1px solid #d77f7f!important;color:#111!important;box-shadow:0 24px 70px #0006,0 0 26px #e99b9b66!important}',
'#sakCastleNewspaperDialog .cn-head{background:linear-gradient(105deg,#ffc6c6,#c5edc8 55%,#ffd4d4)!important;border-bottom:1px solid #b76b6b!important}',
'#sakCastleNewspaperDialog .cn-head h2,#sakCastleNewspaperDialog .cn-body,#sakCastleNewspaperDialog #cnPanel{color:#111!important;text-shadow:none!important}',
'#sakCastleNewspaperDialog .cn-close{background:linear-gradient(120deg,#ffcaca,#c9efcc)!important;border:1px solid #a95f5f!important;color:#111!important}',
'#sakCastleNewspaperDialog .cn-tabs button,#sakCastleNewspaperDialog .cn-refresh,#sakCastleNewspaperDialog .cn-signs button{background:linear-gradient(120deg,#ffd0d0,#d2f0d2)!important;border:1px solid #b97979!important;color:#111!important;box-shadow:inset 0 1px #ffffffaa,0 3px 10px #0002!important}',
'#sakCastleNewspaperDialog .cn-tabs button[aria-pressed=true],#sakCastleNewspaperDialog .cn-signs button[aria-pressed=true]{background:linear-gradient(120deg,#f4aaaa,#a9dcae)!important;border-color:#8d5555!important;color:#111!important}',
'#sakCastleNewspaperDialog .cn-story,#sakCastleNewspaperDialog .cn-game,#sakCastleNewspaperDialog .cn-empty{background:linear-gradient(125deg,#ffe7e7,#e3f6e2)!important;border:1px solid #c98e8e!important;color:#111!important;box-shadow:0 5px 16px #0002!important}',
'#sakCastleNewspaperDialog .cn-story a,#sakCastleNewspaperDialog .cn-game h3,#sakCastleNewspaperDialog .cn-game p,#sakCastleNewspaperDialog .cn-desc,#sakCastleNewspaperDialog .cn-meta,#sakCastleNewspaperDialog .cn-empty,#sakCastleNewspaperDialog .cn-status,#sakCastleNewspaperDialog .cn-dateline{color:#111!important;text-shadow:none!important}',
'#sakCastleNewspaperDialog .cn-action{background:linear-gradient(120deg,#f4b4b4,#bce8c0)!important;border:1px solid #a56b6b!important;color:#111!important;text-shadow:none!important}',
'#sakCastleNewspaperDialog input{background:#fff!important;color:#111!important;border:1px solid #b97979!important}',
'#sakCastleNewspaperDialog input::placeholder{color:#444!important}',
'#sakCastleNewspaperDialog .cn-news-ticker{background:linear-gradient(90deg,#ffe3e3,#e0f4df)!important;border-color:#bd8585!important}',
'#sakCastleNewspaperDialog .cn-news-ticker strong,#sakCastleNewspaperDialog .cn-news-ticker a,#sakCastleNewspaperDialog .cn-news-ticker span{color:#111!important;text-shadow:none!important}',
'#sakCastleNewspaperDialog #cnPanel .cn-story{display:block!important;visibility:visible!important;opacity:1!important;min-height:64px!important;height:auto!important;max-height:none!important;overflow:visible!important;color:#111!important}',
'#sakCastleNewspaperDialog #cnPanel .cn-story a{display:block!important;color:#111!important;font-weight:900!important;text-shadow:none!important;overflow-wrap:anywhere!important}',
'#sakCastleNewspaperDialog #cnPanel .cn-story .cn-meta,#sakCastleNewspaperDialog #cnPanel .cn-story .cn-desc{display:block!important;color:#222!important;visibility:visible!important;opacity:1!important}',
'#sakCastleNewspaperDialog .cn-picture-label{color:#111!important}',
'#sakCastleNewspaperDialog{background:linear-gradient(135deg,#ffe1e1 0%,#e4f5df 52%,#ffdede 100%)!important;border:2px solid #d77f7f!important;color:#111!important}',
'#sakCastleNewspaperDialog .cn-head{background:linear-gradient(105deg,#ffc6c6,#c5edc8 55%,#ffd4d4)!important}',
'#sakCastleNewspaperDialog .cn-body,#sakCastleNewspaperDialog #cnPanel{background:transparent!important;color:#111!important}',
'#sakCastleNewspaperDialog .cn-tabs button,#sakCastleNewspaperDialog .cn-refresh{background:linear-gradient(120deg,#ffd0d0,#d2f0d2)!important;color:#111!important;border-color:#b97979!important}',
'#sakCastleNewspaperDialog .cn-tabs button[aria-pressed=true]{background:linear-gradient(120deg,#f4aaaa,#a9dcae)!important;color:#111!important}',
'#sakCastleNewspaperDialog .cn-empty,#sakCastleNewspaperDialog .cn-story,#sakCastleNewspaperDialog .cn-game{background:linear-gradient(125deg,#ffe7e7,#e3f6e2)!important;color:#111!important}',
'#sakCastleNewspaperDialog .cn-meta,#sakCastleNewspaperDialog .cn-dateline,#sakCastleNewspaperDialog .cn-status{color:#111!important}',
'#sakCastleNewspaperDialog,#sakCastleNewspaperDialog .cn-head,#sakCastleNewspaperDialog .cn-body,#sakCastleNewspaperDialog #cnPanel{background:linear-gradient(135deg,#ffe1e1 0%,#e5f5df 52%,#ffdede 100%)!important;color:#111!important}',
'#sakCastleNewspaperDialog .cn-head{background:linear-gradient(105deg,#ffc6c6,#c5edc8 55%,#ffd4d4)!important;border-bottom:2px solid #bd8585!important}',
'#sakCastleNewspaperDialog h2,#sakCastleNewspaperDialog h3,#sakCastleNewspaperDialog p,#sakCastleNewspaperDialog label,#sakCastleNewspaperDialog .cn-meta,#sakCastleNewspaperDialog .cn-desc,#sakCastleNewspaperDialog .cn-story a,#sakCastleNewspaperDialog .cn-empty,#sakCastleNewspaperDialog .cn-dateline,#sakCastleNewspaperDialog .cn-status{color:#111!important;-webkit-text-fill-color:#111!important;text-shadow:none!important}',
'#sakCastleNewspaperDialog .cn-story,#sakCastleNewspaperDialog .cn-empty,#sakCastleNewspaperDialog .cn-game,#sakCastleNewspaperDialog .cn-status{background:linear-gradient(120deg,#ffe8e8,#e2f4df)!important;border:1px solid #bd8585!important;color:#111!important}',
'#sakCastleNewspaperDialog .cn-tabs button,#sakCastleNewspaperDialog .cn-refresh,#sakCastleNewspaperDialog .cn-close,#sakCastleNewspaperDialog .cn-action{background:linear-gradient(120deg,#ffd0d0,#d2f0d2)!important;border:1px solid #bd8585!important;color:#111!important;-webkit-text-fill-color:#111!important}',
'#sakCastleNewspaperDialog .cn-tabs button[aria-pressed=true]{background:linear-gradient(120deg,#f4aaaa,#a9dcae)!important;color:#111!important}',
'#sakCastleNewspaperDialog input{background:#fff!important;color:#111!important;border-color:#bd8585!important}',
].join('');
}
function dialog(){
 let d=$('sakCastleNewspaperDialog');if(d)return d;
 d=document.createElement('dialog');d.id='sakCastleNewspaperDialog';d.dir='rtl';
 d.innerHTML='<div class="cn-head"><h2>📰 صحيفة القلعة</h2><div style="display:flex;gap:8px;align-items:center"><button id="cnLangToggle" class="cn-close" type="button">English</button><button class="cn-close" type="button" aria-label="إغلاق">×</button></div></div><div class="cn-body"><div class="cn-tabs" id="cnMainTabs"><button data-tab="crossword" aria-pressed="true">الكلمات</button><button data-tab="differences" aria-pressed="false">الفروقات</button><button data-tab="knowledge" aria-pressed="false">هل تعلم؟</button><button data-tab="riddles" aria-pressed="false">الألغاز</button><button data-tab="quiz" aria-pressed="false">اختبر معلوماتك</button></div><section id="cnPanel"></section></div>';
 document.body.appendChild(d);d.querySelector('.cn-close[aria-label="إغلاق"]').addEventListener('click',()=>d.close());d.querySelector('#cnLangToggle').addEventListener('click',()=>setLanguage(language==='ar'?'en':'ar'));d.addEventListener('click',e=>{if(e.target===d)d.close();});
 d.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>showTab(b.dataset.tab)));applyLanguage(d);setLanguage(language);return d;
}
function applyNewspaperPalette(d){
 if(!d)return;
 const root='linear-gradient(135deg,#ffe0e0 0%,#e2f5df 52%,#ffdede 100%)';
 d.style.setProperty('background',root,'important');
 d.style.setProperty('background-image',root,'important');
 d.style.setProperty('color','#111','important');
 d.style.setProperty('border','2px solid #d77f7f','important');
 d.style.setProperty('box-shadow','0 24px 70px #0006,0 0 26px #e99b9b66','important');
 const head=d.querySelector('.cn-head'),body=d.querySelector('.cn-body'),panel=d.querySelector('#cnPanel');
 if(head){head.style.setProperty('background','linear-gradient(105deg,#ffc6c6,#c5edc8 55%,#ffd4d4)','important');head.style.setProperty('color','#111','important');}
 if(body){body.style.setProperty('background',root,'important');body.style.setProperty('color','#111','important');}
 if(panel){panel.style.setProperty('background','transparent','important');panel.style.setProperty('color','#111','important');}
 d.querySelectorAll('h2,h3,.cn-close,.cn-tabs button,.cn-refresh,.cn-story,.cn-empty,.cn-game,.cn-action,.cn-meta,.cn-desc,.cn-story a,.cn-dateline,.cn-news-ticker,.cn-news-ticker strong').forEach(el=>{
  el.style.setProperty('color','#111','important');
  el.style.setProperty('-webkit-text-fill-color','#111','important');
  el.style.setProperty('text-shadow','none','important');
  if(el.matches('.cn-close,.cn-tabs button,.cn-refresh,.cn-story,.cn-empty,.cn-game,.cn-action')){
   el.style.setProperty('background','linear-gradient(120deg,#ffe1e1,#dff3df)','important');
   el.style.setProperty('border-color','#bd8585','important');
  }
 });
}
function open(){styles();const d=dialog();applyNewspaperPalette(d);if(!d.open){try{d.showModal();}catch(_){d.setAttribute('open','');}}showTab('crossword');applyNewspaperPalette(d);}
/* Direct entry from the Castle Index; independent of the dock's visibility
   or legacy launcher mount timing. Use the same tab controls as the user. */
window.sakakerOpenCastleNewspaper=function(tab='crossword'){
 if(document.body.classList.contains('locked'))return false;
 if(!['crossword','differences','knowledge','riddles','quiz'].includes(tab))return false;
 open();
 if(tab!=='crossword'){
  const target=$('sakCastleNewspaperDialog')?.querySelector('[data-tab="'+tab+'"]');
  if(!target)return false;
  target.click();
 }
 return true;
};
function safeUrl(v){try{const u=new URL(v,location.href);return u.protocol==='https:'?u.href:'';}catch(_){return '';}}
async function fetchWithTimeout(url,options={},timeoutMs=7000){const c=new AbortController(),t=setTimeout(()=>c.abort(),timeoutMs);try{return await fetch(url,{...options,signal:c.signal});}finally{clearTimeout(t);}}
async function fetchText(url){const r=await fetchWithTimeout(url,{cache:'no-store'},4000);if(!r.ok)throw Error();return await r.text();}
async function fetchXml(feed){
 const proxies=['https://api.allorigins.win/raw?url=','https://api.codetabs.com/v1/proxy?quest=','https://corsproxy.io/?url='];
 for(const p of proxies){try{const txt=await fetchText(p+encodeURIComponent(feed.url));if(/<(rss|feed|rdf:RDF|\?xml)/i.test(txt.slice(0,1800)))return txt;}catch(_){}}
 return '';
}
async function fetchFeedItems(feed){
 // GitHub Pages is static hosting: /api/news (Pages Functions) is not executable here.
 // Use a CORS-enabled RSS-to-JSON bridge first, then retain the existing public proxy fallbacks.
 try{
  const endpoint='https://api.rss2json.com/v1/api.json?rss_url='+encodeURIComponent(feed.url);
  const response=await fetchWithTimeout(endpoint,{cache:'no-store',headers:{'Accept':'application/json'}},6000);
  if(response.ok){
   const data=await response.json();
   if(data.status==='ok'&&Array.isArray(data.items)){
    return data.items.map(item=>{
     const holder=document.createElement('div');
     holder.innerHTML=String(item.description||item.content||'');
     return {
      title:String(item.title||'').trim(),
      link:safeUrl(String(item.link||'')),
      desc:(holder.textContent||'').replace(/\s+/g,' ').trim().slice(0,240),
      date:String(item.pubDate||'').trim(),
      source:feed.name,category:feed.category
     };
    }).filter(item=>item.title&&item.link);
   }
  }
 }catch(_){}
 const xml=await fetchXml(feed);
 return xml?parse(xml,feed):[];
}
function parse(xmlText,feed){
 const xml=new DOMParser().parseFromString(xmlText,'text/xml');
 if(xml.querySelector('parsererror'))return [];
 const nodes=[...xml.getElementsByTagName('*')].filter(n=>['item','entry'].includes(String(n.localName||n.nodeName).split(':').pop().toLowerCase()));
 const child=(node,names)=>{
  for(const name of names){
   const found=[...node.getElementsByTagName('*')].find(el=>String(el.localName||el.nodeName).split(':').pop().toLowerCase()===name);
   if(found)return found;
  }
  return null;
 };
 const plainText=value=>{
  const holder=document.createElement('div');
  holder.innerHTML=String(value||'');
  return (holder.textContent||'').replace(/\\s+/g,' ').trim();
 };
 return nodes.map(n=>{
  const title=plainText(child(n,['title'])?.textContent||'');
  const linkNode=child(n,['link']);
  const linkValue=linkNode?.getAttribute('href')||linkNode?.textContent||child(n,['guid','id'])?.textContent||'';
  const url=safeUrl(linkValue.trim());
  const desc=plainText(child(n,['description','summary','content'])?.textContent||'').slice(0,240);
  const date=(child(n,['pubDate','published','updated','date'])?.textContent||'').trim();
  return title&&url?{title,link:url,desc,date,source:feed.name,category:feed.category}:null;
 }).filter(Boolean).slice(0,50);
}
function cache(){try{const c=JSON.parse(localStorage.getItem('sakCastleNewspaperCacheV1')||'null');return c&&Array.isArray(c.items)?c:null;}catch(_){return null;}}
function renderNewsTicker(host){
 const bar=document.createElement('div');bar.className='cn-news-ticker';bar.setAttribute('role','region');bar.setAttribute('aria-label',language==='en'?'Latest headlines':'آخر الأخبار');
 bar.style.cssText='display:flex!important;align-items:center!important;gap:10px!important;min-width:0!important;width:100%!important;box-sizing:border-box!important;margin:4px 0 13px!important;padding:8px 10px!important;border:1px solid rgba(135,224,235,.38)!important;border-radius:12px!important;background:rgba(5,24,38,.22)!important;overflow:hidden!important;position:relative!important;isolation:isolate!important;';
 const label=document.createElement('strong');label.textContent=language==='en'?'NEWS':'الأخبار';label.style.cssText='flex:0 0 auto!important;color:#ffe19a!important;font:900 12px Tahoma,Arial,sans-serif!important;';
 const viewport=document.createElement('div');viewport.style.cssText='flex:1 1 auto!important;min-width:0!important;overflow:hidden!important;white-space:nowrap!important;';
 const track=document.createElement('div');track.style.cssText='display:inline-flex!important;align-items:center!important;gap:28px!important;width:max-content!important;white-space:nowrap!important;animation:cnPaperTickerMove 65s linear infinite!important;';
 if(!document.getElementById('cnPaperTickerStyle')){const style=document.createElement('style');style.id='cnPaperTickerStyle';style.textContent='@keyframes cnPaperTickerMove{from{transform:translateX(0)}to{transform:translateX(-50%)}}@media(prefers-reduced-motion:reduce){#sakCastleNewspaperDialog .cn-news-ticker-track{animation:none!important}}';document.head.appendChild(style);}
 const headlines=items.filter(x=>x&&x.title).slice(0,18);
 if(!headlines.length){const wait=document.createElement('span');wait.textContent=loading?(language==='en'?'Loading latest headlines…':'جارٍ جلب آخر الأخبار…'):(newsError?(language==='en'?'News temporarily unavailable — use Refresh News to retry':'تعذر جلب الأخبار مؤقتاً — استخدم تحديث الأخبار للمحاولة مجدداً'):(language==='en'?'No headlines available right now':'لا توجد أخبار متاحة حالياً'));wait.style.cssText='color:#fff!important;font:700 12px Tahoma,Arial,sans-serif!important';track.appendChild(wait);}
 else for(let copy=0;copy<2;copy++)for(const item of headlines){const a=document.createElement('a');a.href=item.link;a.target='_blank';a.rel='noopener noreferrer';a.textContent=item.title;a.style.cssText='display:inline-flex!important;align-items:center!important;gap:7px!important;color:#f8fbff!important;text-decoration:none!important;font:700 12px/1.7 Tahoma,Arial,sans-serif!important;text-shadow:0 1px 4px #000!important';const dot=document.createElement('span');dot.textContent='◆';dot.style.color='#79e5cf';a.prepend(dot);track.appendChild(a);}
 track.className='cn-news-ticker-track';viewport.appendChild(track);bar.append(label,viewport);host.appendChild(bar);
}
function renderNews(){
 const p=$('cnPanel');if(!p)return;p.replaceChildren();renderNewsTicker(p);applyNewspaperPalette($('sakCastleNewspaperDialog'));
 const dateline=document.createElement('div');dateline.className='cn-meta cn-dateline';
 const todayLabel=new Intl.DateTimeFormat(language==='ar'?'ar-SA':'en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric',calendar:'gregory'}).format(new Date());
 dateline.textContent=(language==='en'?'Today’s edition: ':'عدد اليوم: ')+todayLabel;
 dateline.style.cssText='margin:0 2px 9px!important;padding:7px 10px!important;border-inline-start:3px solid #8fe6dc!important;border-radius:7px!important;background:linear-gradient(90deg,rgba(143,230,220,.12),rgba(255,255,255,.025))!important;color:#e9faff!important;font:800 12px/1.7 Tahoma,Arial,sans-serif!important;';
 p.appendChild(dateline);
  const tabs=document.createElement('div');tabs.className='cn-tabs';
 Object.entries(categories).forEach(([k,v])=>{const b=document.createElement('button');b.textContent=v;b.setAttribute('aria-pressed',String(category===k));b.addEventListener('click',()=>{category=k;renderNews();});tabs.appendChild(b);});
 const refresh=document.createElement('button');refresh.className='cn-refresh';refresh.textContent=loading?'جارٍ التحديث…':'تحديث الأخبار';refresh.disabled=loading;refresh.addEventListener('click',()=>loadNews(true));tabs.appendChild(refresh);p.appendChild(tabs);
 const meta=document.createElement('div');meta.className='cn-meta cn-updated';meta.textContent=lastLoad?(language==='en'?'Last updated: ':'آخر تحديث: ')+new Date(lastLoad).toLocaleString(language==='ar'?'ar-SA':'en-GB'):(language==='en'?'Live news sources':'مصادر الأخبار المباشرة');p.appendChild(meta);
 if(sourceStatus.length){const summary=document.createElement('div');summary.className='cn-meta';const ok=sourceStatus.filter(x=>x.ok).length;summary.textContent=language==='en'?'Sources: '+ok+'/'+sourceStatus.length+' responding':'المصادر المتصلة: '+ok+' من '+sourceStatus.length;summary.title=sourceStatus.map(x=>x.name+': '+(x.ok?'OK':x.error||'Unavailable')).join(' · ');p.appendChild(summary);}
 if(newsError){const status=document.createElement('div');status.className='cn-status';status.setAttribute('role','status');status.textContent=language==='en'?(items.length?'Live update failed. Showing saved headlines.':'News sources are temporarily unavailable. Please try again.'):(items.length?'تعذر التحديث المباشر؛ نعرض الأخبار المحفوظة حالياً.':'مصادر الأخبار غير متاحة مؤقتاً. يرجى المحاولة مرة أخرى.');p.appendChild(status);}
 const list=category==='site'?siteUpdates.map(x=>({...x,title:language==='en'?x.enTitle:x.title,desc:language==='en'?x.enDesc:x.desc,source:language==='en'?'Sakaker Site Team':x.source})):items.filter(x=>category==='all'||x.category===category);
 if(!list.length&&!loading){const e=document.createElement('div');e.className='cn-empty';e.textContent=newsError?(language==='en'?'No saved headlines could be loaded. Please try again later.':'تعذر تحميل الأخبار المحفوظة. يرجى المحاولة لاحقاً.'):(language==='en'?'No headlines are available right now.':'لا توجد أخبار متاحة حالياً؛ حاول التحديث لاحقاً.');p.appendChild(e);}
 list.forEach(x=>{const card=document.createElement('article');card.className='cn-story';const heading=document.createElement(x.link?'a':'strong');if(x.link){heading.href=x.link;heading.target='_blank';heading.rel='noopener noreferrer';}heading.textContent=x.title;card.appendChild(heading);const m=document.createElement('div');m.className='cn-meta';m.textContent=x.source+((language==='en'&&x.enDate)?' · '+x.enDate:(x.date?' · '+x.date:''));card.appendChild(m);if(x.desc){const d=document.createElement('div');d.className='cn-desc';d.textContent=x.desc;card.appendChild(d);}if(x.actionLink){const action=document.createElement('a');action.href=x.actionLink;action.className='cn-action';action.textContent=language==='en'?(x.enActionLabel||'Download App'):(x.actionLabel||'تحميل التطبيق');action.style.cssText='display:inline-flex;align-items:center;justify-content:center;text-decoration:none;margin-top:9px';card.appendChild(action);}if(x.version){const version=document.createElement('div');version.className='cn-app-version';version.textContent=language==='en'?'Version '+x.version:'الإصدار '+x.version;version.style.cssText='margin-top:5px;font-size:12px;opacity:.82;text-align:center';card.appendChild(version);}p.appendChild(card);});
 applyLanguage(p);
 applyNewspaperPalette($('sakCastleNewspaperDialog'));
}
async function loadNews(force=false){
 if(loading||(!force&&Date.now()-lastLoad<3*60*1000))return;
 loading=true;newsError='';
 const c=cache();
 if(!items.length&&c?.items?.length){items=c.items;lastLoad=Number(c.savedAt)||0;}
 renderNews();
 try{
  let fresh=[];
  // Prefer the GitHub Pages-compatible, scheduled static snapshot. This avoids
  // depending on browser CORS proxies or a Pages Function being available.
  try{
   const snapshot=await fetchWithTimeout('/data/news.json?fresh='+Date.now(),{cache:'no-store',headers:{'Accept':'application/json'}},6000);
   if(snapshot.ok){
    const payload=await snapshot.json();
    if(Array.isArray(payload.items)){
     fresh=payload.items.map(item=>({
      title:String(item.title||'').trim(),link:safeUrl(String(item.link||'')),
      desc:String(item.desc||'').slice(0,240),date:String(item.date||''),
      source:String(item.source||'مصادر الأخبار'),category:String(item.category||'world')
     })).filter(item=>item.title&&item.link);
     sourceStatus=Array.isArray(payload.sourceStatus)?payload.sourceStatus:[];
    }
   }
  }catch(_){}
  // If the deployed site's /data path is missing or serves stale HTML, read the same
  // scheduled snapshot directly from this repository's public raw file.
  if(!fresh.length)try{
   const remote=await fetchWithTimeout('https://raw.githubusercontent.com/sakakera-a11y/sakaker/main/data/news.json?fresh='+Date.now(),{cache:'no-store',headers:{'Accept':'application/json'}},7000);
   if(remote.ok){
    const payload=await remote.json();
    if(Array.isArray(payload.items)){
     fresh=payload.items.map(item=>({
      title:String(item.title||'').trim(),link:safeUrl(String(item.link||'')),
      desc:String(item.desc||'').slice(0,240),date:String(item.date||''),
      source:String(item.source||'مصادر الأخبار'),category:String(item.category||'world')
     })).filter(item=>item.title&&item.link);
     sourceStatus=Array.isArray(payload.sourceStatus)?payload.sourceStatus:[];
    }
   }
  }catch(_){}
  if(!fresh.length)try{
   const mirror=await fetchWithTimeout('https://cdn.jsdelivr.net/gh/sakakera-a11y/sakaker@main/data/news.json?fresh='+Date.now(),{cache:'no-store',headers:{'Accept':'application/json'}},7000);
   if(mirror.ok){
    const payload=await mirror.json();
    if(Array.isArray(payload.items)){
     fresh=payload.items.map(item=>({
      title:String(item.title||'').trim(),link:safeUrl(String(item.link||'')),
      desc:String(item.desc||'').replace(/<[^>]*>/g,' ').slice(0,240),date:String(item.date||''),
      source:String(item.source||'مصادر الأخبار'),category:String(item.category||'world')
     })).filter(item=>item.title&&item.link);
     sourceStatus=Array.isArray(payload.sourceStatus)?payload.sourceStatus:[];
    }
   }
  }catch(_){}
  if(!fresh.length)try{
   const response=await fetchWithTimeout('/api/news?fresh='+Date.now(),{cache:'no-store',headers:{'Accept':'application/json'}},7000);
   if(!response.ok)throw new Error('HTTP '+response.status);
   const payload=await response.json();
   sourceStatus=Array.isArray(payload.sourceStatus)?payload.sourceStatus:[];
   if(Array.isArray(payload?.feeds))fresh=payload.feeds.flatMap(feed=>parse(feed.xml,feed));
  }catch(_){}
  // Static GitHub Pages cannot execute Cloudflare Pages Functions. Fetch RSS feeds
  // through a CORS-enabled JSON bridge, with the legacy XML proxies as backup.
  if(!fresh.length){
   const fallback=await Promise.all(feeds.map(feed=>fetchFeedItems(feed)));
   fresh=fallback.flat();
  }
  if(!fresh.length)throw new Error('No readable headlines from API or fallback feeds');
  const unique=new Map();
  fresh.forEach(item=>{if(!unique.has(item.link))unique.set(item.link,item);});
  items=[...unique.values()].sort((a,b)=>(Date.parse(b.date)||0)-(Date.parse(a.date)||0)).slice(0,100);
  lastLoad=Date.now();
  newsError='';
  try{localStorage.setItem('sakCastleNewspaperCacheV1',JSON.stringify({savedAt:lastLoad,items}));}catch(_){}

 }catch(error){
  newsError='unavailable';
  sourceStatus=[];
 }finally{
  loading=false;
  renderNews();
 }
}
function tabButton(tab){dialog().querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===tab)));}
const newspaperRiddles=[["ما الشيء الذي له أسنان ولا يعض؟","What has teeth but cannot bite?","المشط","A comb"],["ما الشيء الذي كلما أخذت منه كبر؟","What grows as you take away from it?","الحفرة","A hole"],["ما الشيء الذي له عين ولا يرى؟","What has an eye but cannot see?","الإبرة","A needle"],["ما الشيء الذي يكتب ولا يقرأ؟","What writes but cannot read?","القلم","A pen"],["عدد إذا ضربته بنفسه ثم أضفت إليه نفسه كان الناتج 42، ما العدد الموجب؟","Which positive number squared plus itself equals 42?","6","6"],["ما العدد التالي: 1، 1، 2، 3، 5، 8؟","Next number: 1, 1, 2, 3, 5, 8?","13","13"],["كم مرة يتطابق عقربا الساعة خلال 12 ساعة؟","How many times do clock hands overlap in 12 hours?","11","11"],["كم مربعاً في شبكة مربعات 4×4 بجميع الأحجام؟","How many squares of all sizes are in a 4×4 grid?","30","30"],["كم طريقة لترتيب خمسة أشخاص مختلفين في صف؟","How many ways can five distinct people stand in a row?","120","120"],["كم قطراً في مضلع ذي 20 ضلعاً؟","How many diagonals does a 20-sided polygon have?","170","170"],["ما الشيء الذي له رقبة بلا رأس؟","What has a neck but no head?","الزجاجة","A bottle"],["ما الشيء الذي يجففك ويبتل؟","What gets wet as it dries you?","المنشفة","A towel"],["ما الشيء الذي له مفاتيح ولا يفتح الأبواب؟","What has keys but opens no doors?","البيانو","A piano"],["ما الشيء الذي يسافر حول العالم ويبقى في زاوية الظرف؟","What travels the world while staying in a corner of an envelope?","الطابع البريدي","A postage stamp"],["إذا تجاوزت صاحب المركز الثاني فما مركزك؟","If you overtake second place, what place are you in?","الثاني","Second"],["ثلاث قطط تصطاد ثلاث فئران في ثلاث دقائق، كم دقيقة تحتاج ست قطط لست فئران بالمعدل نفسه؟","Three cats catch three mice in three minutes. How many minutes for six cats to catch six mice at the same rate?","3","3"],["كم مربعاً في شبكة 5×5 بجميع الأحجام؟","How many squares of all sizes are in a 5×5 grid?","55","55"],["كم طريقة لترتيب ستة أشخاص مختلفين في صف؟","How many ways can six distinct people stand in a row?","720","720"],["كم قطراً في مضلع ذي 15 ضلعاً؟","How many diagonals does a 15-sided polygon have?","90","90"],["كم مجموع الأعداد الصحيحة من 1 إلى 100؟","Sum of integers from 1 to 100?","5050","5050"],["ما الذي له وجه وعقربان ولا يلدغ؟","Has a face and hands but cannot sting?","الساعة","A clock"],["ما الذي يتبعك في الضوء ويختفي في الظلام؟","What follows you in the light and disappears in darkness?","الظل","Shadow"],["شيء تسمعه ولا تراه ويرد عليك كلامك؟","What can you hear but not see, and repeats your words?","الصدى","Echo"],["ما الذي له أوراق وليس شجرة وله غلاف وليس هدية؟","What has pages and a cover but is not a tree or a gift?","الكتاب","A book"],["في سلة 12 تفاحة، أخذت منها 4، كم تفاحة أصبحت معك؟","There are 12 apples in a basket. You take 4. How many do you have?","4","4"],["ما العدد التالي: 2، 6، 12، 20، 30؟","Next number: 2, 6, 12, 20, 30?","42","42"],["كم عدداً صحيحاً من 1 إلى 56 يقبل القسمة على 7؟","How many integers from 1 to 56 are divisible by 7?","8","8"],["كم مباراة تُلعب إذا واجه كل فريق من 6 فرق كل فريق آخر مرة واحدة؟","How many games if each of 6 teams plays every other team once?","15","15"],["كم طريقة لاختيار شخصين من مجموعة من 11 أشخاص إذا لم يهم الترتيب؟","How many unordered pairs can be chosen from 11 people?","55","55"],["كم مساراً أقصر يوجد على شبكة من 3 خطوات يميناً و5 خطوات إلى أعلى؟","How many shortest grid paths use 3 right and 5 up steps?","56","56"],["ما الذي يحملك فوق الماء دون أن يسبح؟","What carries you across water without swimming?","القارب","A boat"],["ما الذي ينقص كلما استعملته لمحو كتابة القلم الرصاص؟","What becomes smaller whenever you use it to erase pencil marks?","الممحاة","An eraser"],["ما الذي له مدن بلا سكان وأنهار بلا ماء؟","What has cities without inhabitants and rivers without water?","الخريطة","A map"],["ما الفتحة داخل العين التي تتسع في الظلام وتضيق في الضوء؟","Which opening in the eye grows in darkness and shrinks in bright light?","البؤبؤ","Pupil"],["أب له ثلاث بنات، ولكل بنت أخ واحد مشترك، كم ابناً وبنتاً لديه؟","A father has three daughters, each with the same one brother. How many children does he have?","4","4"],["ما العدد التالي: 3، 9، 27، 81؟","Next number: 3, 9, 27, 81?","243","243"],["كم عدداً صحيحاً من 1 إلى 63 يقبل القسمة على 7؟","How many integers from 1 to 63 are divisible by 7?","9","9"],["كم مباراة تُلعب إذا واجه كل فريق من 7 فرق كل فريق آخر مرة واحدة؟","How many games if each of 7 teams plays every other team once?","21","21"],["كم طريقة لاختيار شخصين من مجموعة من 13 أشخاص إذا لم يهم الترتيب؟","How many unordered pairs can be chosen from 13 people?","78","78"],["كم مساراً أقصر يوجد على شبكة من 4 خطوات يميناً و6 خطوات إلى أعلى؟","How many shortest grid paths use 4 right and 6 up steps?","210","210"],["ما الذي يذوب إذا وضعته في كوب ماء ساخن ويجعل مذاقه حلواً؟","What dissolves in hot water and makes it sweet?","السكر","Sugar"],["ما الذي يقرع دون يد لينبهك إلى الوقت؟","What rings without a hand to wake you at a set time?","المنبه","Alarm clock"],["ما الذي له أربع أرجل وظهر ولا يمشي؟","What has four legs and a back but cannot walk?","الكرسي","A chair"],["ما الذي يصعد من الماء الساخن ثم يتكاثف على سطح بارد؟","What rises from hot water and condenses on a cold surface?","البخار","Steam"],["كم نصفاً يوجد في ثلاثة أعداد صحيحة؟","How many halves are there in three whole units?","6","6"],["ما العدد التالي: 1، 4، 9، 16، 25؟","Next number: 1, 4, 9, 16, 25?","36","36"],["كم عدداً صحيحاً من 1 إلى 70 يقبل القسمة على 7؟","How many integers from 1 to 70 are divisible by 7?","10","10"],["كم مباراة تُلعب إذا واجه كل فريق من 8 فرق كل فريق آخر مرة واحدة؟","How many games if each of 8 teams plays every other team once?","28","28"],["كم طريقة لاختيار شخصين من مجموعة من 15 أشخاص إذا لم يهم الترتيب؟","How many unordered pairs can be chosen from 15 people?","105","105"],["كم مساراً أقصر يوجد على شبكة من 5 خطوات يميناً و7 خطوات إلى أعلى؟","How many shortest grid paths use 5 right and 7 up steps?","792","792"],["ما الذي تحفظ فيه نقودك وتحمله في جيبك؟","What holds money and can be carried in your pocket?","المحفظة","A wallet"],["شيء له لسان ولا يتكلم وتدق به الساعات القديمة؟","What has a tongue and rings in old clocks but cannot speak?","الجرس","A bell"],["ما الذي يرى وجهك ويعيد صورته دون ذاكرة؟","What shows your face without storing its image?","المرآة","A mirror"],["ما الذي يحفظ الطعام بارداً من دون أن يكون ثلجاً؟","What appliance keeps food cold without being ice?","الثلاجة","A refrigerator"],["عدد زوجي بين 30 و40 مجموع رقميه 9، ما هو؟","Which even number between 30 and 40 has digits summing to 9?","36","36"],["ما العدد التالي: 1، 2، 4، 8، 16؟","Next number: 1, 2, 4, 8, 16?","32","32"],["كم عدداً صحيحاً من 1 إلى 77 يقبل القسمة على 7؟","How many integers from 1 to 77 are divisible by 7?","11","11"],["كم مباراة تُلعب إذا واجه كل فريق من 9 فرق كل فريق آخر مرة واحدة؟","How many games if each of 9 teams plays every other team once?","36","36"],["كم طريقة لاختيار شخصين من مجموعة من 17 أشخاص إذا لم يهم الترتيب؟","How many unordered pairs can be chosen from 17 people?","136","136"],["كم مساراً أقصر يوجد على شبكة من 6 خطوات يميناً و8 خطوات إلى أعلى؟","How many shortest grid paths use 6 right and 8 up steps?","3003","3003"],["ما الذي له جناحان ومقود ويطير بالركاب؟","What has wings and carries passengers through the sky?","الطائرة","An airplane"],["ما الذي ينزل من السماء قطرات ويملأ الأنهار؟","What falls in drops from the sky and fills rivers?","المطر","Rain"],["ما الذي يُفتح فوق الرأس عند المطر؟","What opens above your head when it rains?","المظلة","An umbrella"],["ما الذي يشير إلى الشمال بإبرة ممغنطة؟","What uses a magnetized needle to point north?","البوصلة","Compass"],["إذا كان اليوم الإثنين، فما اليوم بعد عشرة أيام؟","If today is Monday, which day is ten days later?","الخميس","Thursday"],["ما العدد التالي: 1، 8، 27، 64؟","Next number: 1, 8, 27, 64?","125","125"],["كم عدداً صحيحاً من 1 إلى 84 يقبل القسمة على 7؟","How many integers from 1 to 84 are divisible by 7?","12","12"],["كم مباراة تُلعب إذا واجه كل فريق من 10 فرق كل فريق آخر مرة واحدة؟","How many games if each of 10 teams plays every other team once?","45","45"],["كم طريقة لاختيار شخصين من مجموعة من 19 أشخاص إذا لم يهم الترتيب؟","How many unordered pairs can be chosen from 19 people?","171","171"],["كم مساراً أقصر يوجد على شبكة من 7 خطوات يميناً و9 خطوات إلى أعلى؟","How many shortest grid paths use 7 right and 9 up steps?","11440","11440"],["ما الذي له أسنان معدنية ويغلق حقيبة الملابس؟","What has metal teeth and closes a suitcase?","السحاب","A zipper"],["ما الذي ينير الغرفة ويحترق فتقل قامته تدريجياً؟","What lights a room and grows shorter as it burns?","الشمعة","A candle"],["ما الذي يرسم خطاً مستقيماً ويقيس طوله دون حبر؟","What helps draw straight lines and measure their length without ink?","المسطرة","A ruler"],["ما الذي يحمل رسائل إلكترونية ويستخدم عنواناً ورمز @؟","What electronic message service uses addresses with an @ sign?","البريد الإلكتروني","Email"],["إذا قُسمت 45 قطعة بين 5 أشخاص بالتساوي فكم لكل شخص؟","45 pieces are split equally among 5 people. How many each?","9","9"],["ما العدد التالي: 100، 81، 64، 49، 36؟","Next number: 100, 81, 64, 49, 36?","25","25"],["كم عدداً صحيحاً من 1 إلى 91 يقبل القسمة على 7؟","How many integers from 1 to 91 are divisible by 7?","13","13"],["كم مباراة تُلعب إذا واجه كل فريق من 11 فرق كل فريق آخر مرة واحدة؟","How many games if each of 11 teams plays every other team once?","55","55"],["كم طريقة لاختيار شخصين من مجموعة من 21 أشخاص إذا لم يهم الترتيب؟","How many unordered pairs can be chosen from 21 people?","210","210"],["كم مساراً أقصر يوجد على شبكة من 8 خطوات يميناً و10 خطوات إلى أعلى؟","How many shortest grid paths use 8 right and 10 up steps?","43758","43758"],["ما الذي ينمو في الأرض وله جذور وجذع وفروع؟","What grows in the ground with roots, trunk, and branches?","الشجرة","A tree"],["ما الذي له فم ويد ويسكب الماء دون أن يشرب؟","What has a spout and a handle and pours water but does not drink?","الإبريق","A jug"],["ما الذي له شاشة ومفاتيح ويمكن أن يعالج البيانات؟","What has a screen and keys and can process data?","الحاسوب","A computer"],["ما الجهاز الذي يقيس درجة الحرارة؟","What device measures temperature?","ميزان الحرارة","Thermometer"],["عدد فردي من رقمين يقع بين 40 و50 ومجموع رقميه 11؟","Which two-digit odd number between 40 and 50 has digits summing to 11?","47","47"],["ما العدد التالي: 2، 5، 11، 23، 47؟","Next number: 2, 5, 11, 23, 47?","95","95"],["كم عدداً صحيحاً من 1 إلى 98 يقبل القسمة على 7؟","How many integers from 1 to 98 are divisible by 7?","14","14"],["كم مباراة تُلعب إذا واجه كل فريق من 12 فرق كل فريق آخر مرة واحدة؟","How many games if each of 12 teams plays every other team once?","66","66"],["كم طريقة لاختيار شخصين من مجموعة من 23 أشخاص إذا لم يهم الترتيب؟","How many unordered pairs can be chosen from 23 people?","253","253"],["كم مساراً أقصر يوجد على شبكة من 9 خطوات يميناً و11 خطوات إلى أعلى؟","How many shortest grid paths use 9 right and 11 up steps?","167960","167960"],["ما الذي يظهر ليلاً ويعكس ضوء الشمس ويدور حول الأرض؟","What appears at night, reflects sunlight and orbits Earth?","القمر","The Moon"],["ما الذي له عجلتان وتدفعه بالدواسات؟","What has two wheels and is powered by pedals?","الدراجة","A bicycle"],["ما الذي يربط ضفتين ويعبر الناس عليه؟","What connects two riverbanks and lets people cross?","الجسر","A bridge"],["ما الذي تقطعه بالمقص لتصنع شكلاً مسطحاً وتكتب عليه؟","What can be cut with scissors to make a flat shape and written on?","الورق","Paper"],["إذا ضاعفت عدداً ثم طرحت 7 فحصلت على 25، فما العدد؟","Double a number, subtract 7, and get 25. What is the number?","16","16"],["ما العدد التالي: 5، 10، 17، 26، 37؟","Next number: 5, 10, 17, 26, 37?","50","50"],["كم عدداً صحيحاً من 1 إلى 105 يقبل القسمة على 7؟","How many integers from 1 to 105 are divisible by 7?","15","15"],["كم مباراة تُلعب إذا واجه كل فريق من 13 فرق كل فريق آخر مرة واحدة؟","How many games if each of 13 teams plays every other team once?","78","78"],["كم طريقة لاختيار شخصين من مجموعة من 25 أشخاص إذا لم يهم الترتيب؟","How many unordered pairs can be chosen from 25 people?","300","300"],["كم مساراً أقصر يوجد على شبكة من 10 خطوات يميناً و12 خطوات إلى أعلى؟","How many shortest grid paths use 10 right and 12 up steps?","646646","646646"]];
const newspaperQuiz=[["ما لون السماء الصافية عادة؟","Usual color of a clear daytime sky?","أزرق","Blue"],["كم يوماً في الأسبوع؟","Days in a week?","7","7"],["أكبر كوكب؟","Largest planet?","المشتري","Jupiter"],["أكبر محيط؟","Largest ocean?","الهادئ","Pacific"],["رمز الحديد؟","Chemical symbol of iron?","Fe","Fe"],["سنة تأسيس الأمم المتحدة؟","UN founding year?","1945","1945"],["العدد الذري للذهب؟","Atomic number of gold?","79","79"],["كم ضلعاً للمضلع الذي مجموع زواياه الداخلية 1800 درجة؟","How many sides has a polygon whose interior angles total 1800 degrees?","12","12"],["ما العدد الذري للتنغستن؟","Atomic number of tungsten?","74","74"],["كم عدد الأعداد الأولية الأصغر من 100؟","How many primes are less than 100?","25","25"],["كم ساعة في اليوم؟","Hours in a day?","24","24"],["كم ضلعاً للمثلث؟","Sides of a triangle?","3","3"],["أقرب كوكب للشمس؟","Closest planet to the Sun?","عطارد","Mercury"],["عدد قلوب الأخطبوط؟","Number of octopus hearts?","3","3"],["رمز الفضة؟","Chemical symbol of silver?","Ag","Ag"],["سنة هبوط أبولو 11؟","Apollo 11 landing year?","1969","1969"],["العدد الذري للنيون؟","Atomic number of neon?","10","10"],["كم بتاً في عنوان IPv6؟","Bits in an IPv6 address?","128","128"],["كم عدد أوجه عشروني السطوح المنتظم؟","Faces of a regular icosahedron?","20","20"],["ما أصغر عدد موجب يقبل القسمة على جميع الأعداد من 1 إلى 10؟","Smallest positive integer divisible by every integer from 1 to 10?","2520","2520"],["كم شهراً في السنة؟","Months in a year?","12","12"],["كم ضلعاً للمربع؟","Sides of a square?","4","4"],["ما عاصمة اليابان؟","Capital of Japan?","طوكيو","Tokyo"],["أي غاز نتنفسه وتحتاجه خلايا الجسم؟","Which gas do we breathe that our cells need?","الأكسجين","Oxygen"],["ما رمز عنصر الكربون؟","Chemical symbol of carbon?","C","C"],["كم درجة في الزاوية المستقيمة؟","Degrees in a straight angle?","180","180"],["ما ناتج 13 × 17؟","What is 13 × 17?","221","221"],["مضلع ذو 12 أضلاع، كم درجة مجموع زواياه الداخلية؟","What is the sum of interior angles in degrees of a 12-sided polygon?","1800","1800"],["كم يساوي 2 أس 9؟","What is 2 to the power of 9?","512","512"],["ما أصغر مضاعف مشترك للعددين 13 و17؟","What is the least common multiple of 13 and 17?","221","221"],["كم دقيقة في الساعة؟","Minutes in an hour?","60","60"],["كم حاسة تقليدية للإنسان؟","How many traditional human senses?","5","5"],["ما عاصمة مصر؟","Capital of Egypt?","القاهرة","Cairo"],["ما الكوكب المعروف بالكوكب الأحمر؟","Which planet is known as the Red Planet?","المريخ","Mars"],["ما رمز عنصر الهيدروجين؟","Chemical symbol of hydrogen?","H","H"],["ما العدد الذري للكربون؟","Atomic number of carbon?","6","6"],["ما ناتج 15 × 19؟","What is 15 × 19?","285","285"],["مضلع ذو 13 أضلاع، كم درجة مجموع زواياه الداخلية؟","What is the sum of interior angles in degrees of a 13-sided polygon?","1980","1980"],["كم يساوي 2 أس 10؟","What is 2 to the power of 10?","1024","1024"],["ما أصغر مضاعف مشترك للعددين 15 و19؟","What is the least common multiple of 15 and 19?","285","285"],["كم ثانية في الدقيقة؟","Seconds in a minute?","60","60"],["كم ضلعاً للمسدس؟","Sides of a hexagon?","6","6"],["ما عاصمة فرنسا؟","Capital of France?","باريس","Paris"],["ما العضو الذي يضخ الدم؟","Which organ pumps blood?","القلب","Heart"],["ما رمز عنصر الصوديوم؟","Chemical symbol of sodium?","Na","Na"],["كم كيلومتراً في 5000 متر؟","Kilometres in 5000 metres?","5","5"],["ما ناتج 17 × 21؟","What is 17 × 21?","357","357"],["مضلع ذو 14 أضلاع، كم درجة مجموع زواياه الداخلية؟","What is the sum of interior angles in degrees of a 14-sided polygon?","2160","2160"],["كم يساوي 2 أس 11؟","What is 2 to the power of 11?","2048","2048"],["ما أصغر مضاعف مشترك للعددين 17 و21؟","What is the least common multiple of 17 and 21?","357","357"],["كم فصلاً في السنة؟","Seasons in a year?","4","4"],["كم ضلعاً للمستطيل؟","Sides of a rectangle?","4","4"],["ما عاصمة المملكة العربية السعودية؟","Capital of Saudi Arabia?","الرياض","Riyadh"],["أي كوكب يشتهر بحلقاته البارزة؟","Which planet is famous for its prominent rings?","زحل","Saturn"],["ما رمز عنصر الكالسيوم؟","Chemical symbol of calcium?","Ca","Ca"],["ما العدد الذري للهيدروجين؟","Atomic number of hydrogen?","1","1"],["ما ناتج 19 × 23؟","What is 19 × 23?","437","437"],["مضلع ذو 15 أضلاع، كم درجة مجموع زواياه الداخلية؟","What is the sum of interior angles in degrees of a 15-sided polygon?","2340","2340"],["كم يساوي 2 أس 12؟","What is 2 to the power of 12?","4096","4096"],["ما أصغر مضاعف مشترك للعددين 19 و23؟","What is the least common multiple of 19 and 23?","437","437"],["كم يوماً في سنة عادية غير كبيسة؟","Days in a non-leap year?","365","365"],["كم زاوية قائمة في المربع؟","Right angles in a square?","4","4"],["ما عاصمة إيطاليا؟","Capital of Italy?","روما","Rome"],["ما أكبر قارة مساحة؟","Largest continent by area?","آسيا","Asia"],["ما رمز عنصر النيتروجين؟","Chemical symbol of nitrogen?","N","N"],["كم بتاً في بايت واحد؟","Bits in one byte?","8","8"],["ما ناتج 21 × 25؟","What is 21 × 25?","525","525"],["مضلع ذو 16 أضلاع، كم درجة مجموع زواياه الداخلية؟","What is the sum of interior angles in degrees of a 16-sided polygon?","2520","2520"],["كم يساوي 2 أس 13؟","What is 2 to the power of 13?","8192","8192"],["ما أصغر مضاعف مشترك للعددين 21 و25؟","What is the least common multiple of 21 and 25?","525","525"],["كم متراً في الكيلومتر؟","Metres in a kilometre?","1000","1000"],["كم سنتيمتراً في المتر؟","Centimetres in a metre?","100","100"],["ما عاصمة ألمانيا؟","Capital of Germany?","برلين","Berlin"],["ما المحيط بين إفريقيا وأستراليا؟","Ocean between Africa and Australia?","الهندي","Indian Ocean"],["ما رمز عنصر الأكسجين؟","Chemical symbol of oxygen?","O","O"],["ما العدد الذري للأكسجين؟","Atomic number of oxygen?","8","8"],["ما ناتج 23 × 27؟","What is 23 × 27?","621","621"],["مضلع ذو 17 أضلاع، كم درجة مجموع زواياه الداخلية؟","What is the sum of interior angles in degrees of a 17-sided polygon?","2700","2700"],["كم يساوي 2 أس 14؟","What is 2 to the power of 14?","16384","16384"],["ما أصغر مضاعف مشترك للعددين 23 و27؟","What is the least common multiple of 23 and 27?","621","621"],["ما ناتج ضرب 7 في 8؟","What is 7 times 8?","56","56"],["كم يوماً في فبراير في السنة الكبيسة؟","Days in leap-year February?","29","29"],["ما عاصمة كندا؟","Capital of Canada?","أوتاوا","Ottawa"],["ما أكبر دولة مساحة؟","Largest country by area?","روسيا","Russia"],["ما رمز عنصر النحاس؟","Chemical symbol of copper?","Cu","Cu"],["ما العدد الذري للهيليوم؟","Atomic number of helium?","2","2"],["ما ناتج 25 × 29؟","What is 25 × 29?","725","725"],["مضلع ذو 18 أضلاع، كم درجة مجموع زواياه الداخلية؟","What is the sum of interior angles in degrees of a 18-sided polygon?","2880","2880"],["كم يساوي 2 أس 15؟","What is 2 to the power of 15?","32768","32768"],["ما أصغر مضاعف مشترك للعددين 25 و29؟","What is the least common multiple of 25 and 29?","725","725"],["كم غراماً في الكيلوغرام؟","Grams in a kilogram?","1000","1000"],["كم درجة في الزاوية القائمة؟","Degrees in a right angle?","90","90"],["ما عاصمة أستراليا؟","Capital of Australia?","كانبرا","Canberra"],["أي طبقة جوية تقع فيها معظم ظواهر الطقس؟","Which atmospheric layer contains most weather phenomena?","التروبوسفير","Troposphere"],["ما رمز عنصر البوتاسيوم؟","Chemical symbol of potassium?","K","K"],["ما العدد الذري للنيتروجين؟","Atomic number of nitrogen?","7","7"],["ما ناتج 27 × 31؟","What is 27 × 31?","837","837"],["مضلع ذو 19 أضلاع، كم درجة مجموع زواياه الداخلية؟","What is the sum of interior angles in degrees of a 19-sided polygon?","3060","3060"],["كم يساوي 2 أس 16؟","What is 2 to the power of 16?","65536","65536"],["ما أصغر مضاعف مشترك للعددين 27 و31؟","What is the least common multiple of 27 and 31?","837","837"]];
const activityState={};
// One shared seal renderer keeps the on-screen and downloaded certificates consistent.
function paintCertificateSeal(ctx,cx,cy,r,en){
 ctx.save();ctx.translate(cx,cy);ctx.scale(r/120,r/120);
 const gold=ctx.createLinearGradient(-100,-100,100,100);
 gold.addColorStop(0,'#815315');gold.addColorStop(.24,'#e2bb58');gold.addColorStop(.52,'#fff0ac');gold.addColorStop(.76,'#c69636');gold.addColorStop(1,'#825016');
 const circle=(radius,fill,stroke,width=1)=>{ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}};
 // Scalloped foil edge, double engraved rings and a soft ivory centre.
 ctx.beginPath();
 for(let i=0;i<144;i++){const a=i/144*Math.PI*2,rad=116+4*Math.cos(a*24),x=Math.cos(a)*rad,y=Math.sin(a)*rad;if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);}
 ctx.closePath();ctx.fillStyle=gold;ctx.fill();ctx.strokeStyle='#845517';ctx.lineWidth=2;ctx.stroke();
 circle(105,null,'#fff1af',2.5);circle(100,'#fff5d5','#8b5d20',2.5);circle(88,null,'#bc8a36',1.5);
 ctx.fillStyle='#916421';for(let i=0;i<36;i++){const a=i/36*Math.PI*2;ctx.beginPath();ctx.arc(Math.cos(a)*94,Math.sin(a)*94,1.35,0,Math.PI*2);ctx.fill();}
 const star=(x,y,size)=>{ctx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?size*.43:size;const px=x+Math.cos(a)*rr,py=y+Math.sin(a)*rr;i?ctx.lineTo(px,py):ctx.moveTo(px,py);}ctx.closePath();ctx.fillStyle='#a67524';ctx.fill();};
 star(-30,-55,7);star(0,-59,11);star(30,-55,7);
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.direction=en?'ltr':'rtl';
 const text=(v,y,size,weight,max)=>{ctx.font=weight+' '+size+'px '+'DejaVu Sans, Tahoma, Arial, sans-serif';ctx.fillStyle='#694717';ctx.fillText(v,0,y,max);};
 text(en?'SAKAKER':'سكاكر',-21,en?26:39,'bold',163);
 ctx.beginPath();ctx.moveTo(-61,6);ctx.lineTo(61,6);ctx.strokeStyle='#c99639';ctx.lineWidth=1.5;ctx.stroke();
 text(en?'ACHIEVEMENT':'شهادة إنجاز',29,en?17:21,'bold',153);
 ctx.direction='ltr';text('SAKAKER.CO',57,15,'bold',142);
 ctx.restore();
}
function makeCertificateSeal(en){
 const seal=document.createElement('canvas');seal.width=480;seal.height=480;
 seal.setAttribute('role','img');seal.setAttribute('aria-label',en?'Sakaker achievement seal':'ختم إنجاز سكاكر');
 seal.style.cssText='display:block;width:136px;max-width:100%;height:auto;margin:16px auto 0;aspect-ratio:1;pointer-events:none;';
 const ctx=seal.getContext('2d');if(ctx){const paint=()=>paintCertificateSeal(ctx,240,240,236,en);paint();if(document.fonts?.ready)document.fonts.ready.then(paint).catch(()=>{});}
 return seal;
}
function renderWeeklyActivity(p,type){
 const en=language==='en', bank=type==='quiz'?newspaperQuiz:newspaperRiddles;
 const date=new Date(day()+'T00:00:00Z');date.setUTCDate(date.getUTCDate()-(date.getUTCDay()+3)%7);
 const week=Math.max(0,Math.floor((date.getTime()-Date.UTC(2026,11,10))/604800000));
 const key=type+':'+date.toISOString().slice(0,10);
 const state=activityState[key]||(activityState[key]={index:0,score:0,checked:false,correct:false});
 const count=10, item=bank[(week*count+state.index)%bank.length];
 const box=document.createElement('section');box.className='cn-game';box.lang=en?'en':'ar';box.dir=en?'ltr':'rtl';
 const title=document.createElement('h3');title.textContent=type==='quiz'?(en?'Test Your Knowledge':'اختبر معلوماتك'):(en?'Riddles':'الألغاز');
 const meta=document.createElement('p');meta.textContent=(en?'New challenge every Thursday · Score: ':'تحدٍ جديد كل خميس · النقاط: ')+state.score+' / '+count;
 box.append(title,meta);
 const button=(label,fn)=>{const b=document.createElement('button');b.type='button';b.className='cn-action';b.textContent=label;b.onclick=fn;return b;};
 if(state.index>=count){const done=document.createElement('p');done.textContent=en?'Weekly challenge completed.':'أكملت تحدي الأسبوع.';box.append(done);
 const percent=state.score*10;
 const grade=(en?['Needs practice','Pass','Good','Very good','Excellent','Outstanding']:['يحتاج إلى تدريب','مقبول','جيد','جيد جداً','ممتاز','امتياز'])[percent===100?5:percent>=90?4:percent>=80?3:percent>=70?2:percent>=60?1:0];
 const cert=document.createElement('section');cert.lang=en?'en':'ar';cert.dir=en?'ltr':'rtl';cert.style.cssText='text-align:center;border:3px double #d4af37;border-radius:16px;padding:24px;margin:16px 0;background:#fff9e8;color:#352b16;';
 const user=window.firebaseAuth?.currentUser;
 const name=String(user?.displayName||'').trim();
 const safeName=name&&!name.includes('@')?name:(en?'Player':'اللاعب');
 for(const [tag,value] of [['h2',en?'Sakaker · Certificate of Achievement':'سكاكر · شهادة تهنئة'],['p',en?'Presented to':'تُمنح إلى'],['h3',safeName],['p',title.textContent],['p',(en?'Correct answers: ':'الإجابات الصحيحة: ')+state.score+(en?' / ':' من ')+count],['p',(en?'Score: ':'النسبة: ')+percent+'%'],['p',(en?'Grade: ':'التقدير: ')+grade],['p',en?'Congratulations from Sakaker!':'تهانينا من موقع سكاكر!'],['p',new Intl.DateTimeFormat(en?'en-GB':'ar-SA',{dateStyle:'long',calendar:'gregory',timeZone:'Asia/Riyadh'}).format(new Date())]]){
  const el=document.createElement(tag);el.textContent=value;cert.appendChild(el);
 }
 cert.appendChild(makeCertificateSeal(en));
 box.append(cert);
 const download=button(en?'Download certificate':'تحميل الشهادة',async()=>{
  download.disabled=true;
  try{
   const canvas=document.createElement('canvas');canvas.width=1600;canvas.height=1100;
   const ctx=canvas.getContext('2d');if(!ctx)throw Error('Canvas unavailable');
   if(document.fonts?.ready)await document.fonts.ready;
   ctx.fillStyle='#fff9e8';ctx.fillRect(0,0,1600,1100);
   ctx.strokeStyle='#b79440';ctx.lineWidth=12;ctx.strokeRect(35,35,1530,1030);ctx.lineWidth=3;ctx.strokeRect(55,55,1490,990);
   ctx.textAlign='center';ctx.textBaseline='middle';ctx.direction=en?'ltr':'rtl';
   const line=(value,y,size,color='#352b16',weight='normal')=>{ctx.font=weight+' '+size+'px '+'DejaVu Sans, Tahoma, Arial, sans-serif';ctx.fillStyle=color;ctx.fillText(value,800,y,1400);};
   line(en?'SAKAKER':'موقع سكاكر',140,48,'#352b16','bold');
   line(en?'Certificate of Achievement':'شهادة تهنئة',245,72,'#92701e','bold');
   line(en?'Presented to':'تُمنح إلى',355,36);
   line(safeName,445,64,'#352b16','bold');
   line(title.textContent,545,44);
   line(percent+'%',660,92,'#17633e','bold');
   line((en?'Correct answers: ':'الإجابات الصحيحة: ')+state.score+(en?' / ':' من ')+count,755,38);
   line((en?'Grade: ':'التقدير: ')+grade,825,44,'#92701e','bold');
   line(en?'Congratulations from Sakaker!':'تهانينا من موقع سكاكر!',915,36);
   line(new Intl.DateTimeFormat(en?'en-GB':'ar-SA',{dateStyle:'long',calendar:'gregory',timeZone:'Asia/Riyadh'}).format(new Date()),985,30);
   // The footer-side seal sits away from the score and the certificate text.
   paintCertificateSeal(ctx,en?1378:222,900,118,en);
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw Error('Image unavailable');
   const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download='sakaker-'+type+'-certificate-'+date.toISOString().slice(0,10)+'-'+(en?'en':'ar')+'.png';document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
  }catch(error){const status=document.createElement('p');status.setAttribute('role','alert');status.textContent=en?'Unable to download. Please try again.':'تعذر تحميل الشهادة، يرجى المحاولة مجدداً.';box.append(status);}
  finally{download.disabled=false;}
 });box.append(download);
 box.append(button(en?'Try again':'إعادة المحاولة',()=>{delete activityState[key];renderWeeklyActivity(p,type);}));p.replaceChildren(box);return;}
 const q=document.createElement('p');q.textContent=(state.index+1)+' / '+count+' · '+item[en?1:0];box.append(q);
 const level=document.createElement('p');level.textContent=(en?['Easy','Medium','Hard','Very hard','Expert']:['سهل','متوسط','صعب','صعب جداً','شبه مستحيل'])[Math.floor(state.index/2)];box.append(level);
 const input=document.createElement('input');input.type='text';input.dir='auto';input.lang=en?'en':'ar';input.value=state.draft||'';input.addEventListener('input',()=>{state.draft=input.value;});input.setAttribute('aria-label',en?'Your answer':'إجابتك');input.placeholder=en?'Your answer':'اكتب إجابتك';input.disabled=state.checked;box.append(input);
 const normalize=x=>String(x).normalize('NFKC').trim().replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776)).toLowerCase().replace(/[أإآ]/g,'ا').replace(/[ً-ْـ]/g,'').replace(/[ىي]/g,'ي').replace(/[ةه]$/,'ه').replace(/[.!؟?،,]+$/,'').replace(/\s+/g,' ').replace(/^(ال|a |an |the )/,'').trim();
 const aliases={'القارب':['مركب','boat'],'البؤبؤ':['حدقة العين','حدقة','pupil'],'المنبه':['alarm','ساعة منبه'],'البخار':['بخار الماء','water vapor','water vapour'],'الثلاجة':['براد','fridge'],'الطائرة':['plane','aeroplane'],'المظلة':['شمسية','umbrella'],'السحاب':['سحاب الملابس','zip','سوستة'],'البريد الإلكتروني':['البريد الالكتروني','إيميل','e-mail'],'الحاسوب':['الكمبيوتر','حاسب','computer'],'الإبريق':['إبريق','pitcher'],'الدراجة':['دراجة هوائية','bike'],'الهندي':['المحيط الهندي','Indian'],'الهادئ':['المحيط الهادئ','Pacific Ocean'],'أوتاوا':['اوتاوا'],'آسيا':['اسيا'],'الأكسجين':['أوكسجين','اكسجين'],'الرياض':['مدينة الرياض']};
 const check=()=>{if(state.checked||!input.value.trim())return;state.checked=true;state.correct=[item[2],item[3],...(aliases[item[2]]||[])].some(answer=>normalize(input.value)===normalize(answer));if(state.correct)state.score++;renderWeeklyActivity(p,type);};
 const submit=button(en?'Check':'تحقق',check);submit.disabled=state.checked;box.append(submit);
 input.addEventListener('keydown',e=>{if(e.key==='Enter')check();});
 const reveal=button(en?'Show answer':'إظهار الحل',()=>{state.checked=true;state.correct=false;renderWeeklyActivity(p,type);});reveal.disabled=state.checked;box.append(reveal);
 if(state.checked){const out=document.createElement('p');out.setAttribute('role','status');out.textContent=(state.correct?(en?'Correct! ':'صحيح! '):(en?'Answer: ':'الإجابة: '))+item[en?3:2];box.append(out,button(en?'Next':'التالي',()=>{state.index++;state.draft='';state.checked=false;state.correct=false;renderWeeklyActivity(p,type);}));}
 p.replaceChildren(box);
}
function renderNewspaperRiddles(p){renderWeeklyActivity(p,'riddles');}
function showTab(tab){tabButton(tab);const p=$('cnPanel');p.replaceChildren();if(tab==='news'){category='all';renderNews();}else if(tab==='crossword'){p.setAttribute('data-crossword-host','');}else if(tab==='differences')differences(p);else if(tab==='knowledge')knowledge(p);else if(tab==='riddles'){renderNewspaperRiddles(p);}else if(tab==='quiz'){renderWeeklyActivity(p,'quiz');}applyLanguage(p);window.dispatchEvent(new CustomEvent('sak:castle-tab-change',{detail:{tab}}));}
function scene(alt){
 const variant=Number(day().replace(/-/g,''))%3,sky=['#a9dbe5','#d8c9ed','#f4d6b8'][variant],grass=['#74aa71','#829ac0','#85ae8c'][variant],wall=['#d9c49b','#d7c5dc','#e5d1a5'][variant];
 const sun=alt?'':'<circle cx="260" cy="35" r="16" fill="#ffe48b"/>',cloud=alt?'':'<path d="M35 47 Q28 31 45 28 Q54 10 70 27 Q88 24 91 43Z" fill="#fff"/>',flag=alt?'':'<path d="M160 20 L160 4 L180 10 L160 15Z" fill="#e24b65"/>',door=alt?'#4b8a8d':'#6d3d29';
 const palm=alt?'<circle cx="282" cy="92" r="4" fill="#e5a34c"/><circle cx="292" cy="92" r="4" fill="#e5a34c"/>':'<circle cx="282" cy="92" r="4" fill="#e5a34c"/><circle cx="292" cy="92" r="4" fill="#e5a34c"/><circle cx="287" cy="84" r="4" fill="#e5a34c"/>';
 return '<svg class="cn-picture" viewBox="0 0 320 190" role="img" aria-label="مشهد القلعة"><rect width="320" height="190" fill="'+sky+'"/><rect y="130" width="320" height="60" fill="'+grass+'"/>'+sun+cloud+'<path d="M100 130 L100 72 L130 72 L130 48 L190 48 L190 72 L220 72 L220 130Z" fill="'+wall+'" stroke="#765e47" stroke-width="3"/><path d="M125 48 L160 25 L195 48Z" fill="#a95b50"/>'+flag+'<rect x="118" y="88" width="18" height="18" fill="#557c91"/><rect x="184" y="88" width="18" height="18" fill="#557c91"/><path d="M146 130 V104 Q160 88 174 104 V130Z" fill="'+door+'"/><path d="M277 133 L284 73" stroke="#704b2e" stroke-width="8"/><path d="M284 78 Q250 50 264 68 Q280 48 286 70 Q303 46 303 70 Q321 63 300 84Z" fill="#28784f"/>'+palm+'<path d="M0 160 Q65 145 115 163 T230 159 T320 161" fill="none" stroke="#e6d9a2" stroke-width="3"/></svg>';
}
// Image-pack integration trigger: install all 30 paired stages from the committed archive.
// Installer retry: synchronize with main before pushing extracted image assets.
function differences(panel){
 const found=new Set();
 const release=new Date(day()+"T00:00:00Z");release.setUTCDate(release.getUTCDate()-(release.getUTCDay()+3)%7);const dateKey=release.toISOString().slice(0,10),parts=dateKey.split("-").map(Number);
 const todayUtc=Date.UTC(parts[0],parts[1]-1,parts[2]);
 const campaignStart=Date.UTC(2026,11,10);
 const elapsedDays=Math.max(0,Math.floor((todayUtc-campaignStart)/604800000));
 const campaignDay=Math.max(1,Math.min(30,elapsedDays+1));
 const difficultyDay=elapsedDays+1;
 // Review-needed pairs are deliberately scheduled at the end of the 30-day sequence.
 // Asset folder names stay intact; this changes only their display order.
 const displayOrder=Array.from({length:30},(_,i)=>i+1);
 const assetDay=displayOrder[campaignDay-1]||campaignDay;
 const hue=((campaignDay-1)*23)%360;
  const puzzleSets={
   1:{width:640,height:480,zones:[[33,418],[607,330],[499,37],[568,89],[419,54]]},
   2:{width:768,height:1024,reviewed:true,zones:[[220,145],[700,80],[360,630],[100,825],[714,724]],radii:[82,65,0,76,76],dress:[[310,348],[365,345],[386,385],[435,440],[345,510],[430,560],[507,730],[557,912],[467,961],[175,970],[152,904],[180,786],[215,685],[255,560],[302,500],[302,461],[278,425]]},
   3:{width:768,height:1024,zones:[[90,60],[680,100],[360,560],[620,450],[100,870]]},
   4:{width:765,height:1024,zones:[[240,40],[680,70],[680,180],[425,490],[100,850]]},
   5:{width:765,height:1024,zones:[[205,35],[670,90],[360,570],[650,530],[140,850]]},
   6:{width:765,height:1024,zones:[[65,115],[650,240],[330,570],[100,850],[75,400]]}
  };
  // Enable all 30 image pairs now. Days 7–30 use provisional click zones;
  // their exact answer coordinates can be refined in a later content pass.
  const puzzle=puzzleSets[assetDay]||{width:768,height:1024,zones:[[400,130],[570,130],[200,500],[500,700],[650,850]]};
  const dayFolder=String(assetDay).padStart(2,'0');
  const imagePair=['/assets/five-differences/day_'+dayFolder+'/original.jpg','/assets/five-differences/day_'+dayFolder+'/differences.jpg'];
  const w=document.createElement('div');w.className='cn-game cn-difference-game';
  const title=document.createElement('h3');title.textContent=language==='ar'?'🔎 اكتشف الفروقات الخمس':'🔎 Find the five differences';w.appendChild(title);
  const intro=document.createElement('p');intro.textContent=language==='ar'?'قارن المشهدين واكتشف خمس فروقات؛ يتجدد التحدي أسبوعياً كل خميس.':'Compare both scenes and find five differences; a new challenge is released every Thursday.';w.appendChild(intro);
  const levelIndex=(difficultyDay-1)%3;
  const levels=language==='ar'?[{name:'صعب',desc:'تحدٍ يحتاج إلى تركيز وملاحظة تفاصيل دقيقة.',color:'#ff8b8b'},{name:'متوسط',desc:'فروقات متفاوتة الوضوح وتحتاج إلى مقارنة جيدة.',color:'#ffd36e'},{name:'سهل',desc:'فروقات واضحة ومناسبة للعب الهادئ.',color:'#8ce5b1'}]:[{name:'Hard',desc:'A challenge requiring focus and attention to fine details.',color:'#ff8b8b'},{name:'Medium',desc:'Differences vary in visibility and need careful comparison.',color:'#ffd36e'},{name:'Easy',desc:'Clearer differences for a relaxed round.',color:'#8ce5b1'}];
  const level=levels[levelIndex],levelBox=document.createElement('div');levelBox.className='cn-difficulty-level';levelBox.style.cssText='margin:10px 0 14px;padding:11px 14px;border:1px solid '+level.color+'88;border-radius:12px;background:'+level.color+'18;line-height:1.8;';
  const levelTitle=document.createElement('strong');levelTitle.textContent=(language==='ar'?'مستوى الصعوبة اليوم: ':'Today’s difficulty: ')+level.name;levelTitle.style.color=level.color;levelBox.appendChild(levelTitle);
  const levelDesc=document.createElement('div');levelDesc.textContent=level.desc;levelBox.appendChild(levelDesc);w.appendChild(levelBox);
  const pics=document.createElement('div');pics.className='cn-pictures';
  const left=document.createElement('div'),right=document.createElement('div');left.className=right.className='cn-picture-wrap';
  const labels=language==='ar'?['الصورة الأولى','الصورة الثانية — اضغط هنا']:['Picture 1','Picture 2 — tap here'];
  left.innerHTML='<div class="cn-picture-label">'+labels[0]+'</div>';
  right.innerHTML='<div class="cn-picture-label">'+labels[1]+'</div>';
  function scene(isRight){
   return '<svg class="cn-picture" viewBox="0 0 '+puzzle.width+' '+puzzle.height+'" role="img" aria-label="'+(language==='ar'?'مشهد الفروقات الخمس':'Five differences scene')+'">'+
    '<image href="'+imagePair[isRight?1:0]+'" x="0" y="0" width="'+puzzle.width+'" height="'+puzzle.height+'" preserveAspectRatio="none"/>'+
    '</svg>';
  }
  left.insertAdjacentHTML('beforeend',scene(false));right.insertAdjacentHTML('beforeend',scene(true));pics.append(left,right);w.appendChild(pics);
  const svg=right.querySelector('svg'),out=document.createElement('p');out.className='cn-picture-hint';out.setAttribute('aria-live','polite');out.textContent=language==='ar'?'تم العثور على 0 من 5':'Found 0 of 5';w.appendChild(out);
 const progress=document.createElement('div');progress.className='cn-difference-progress';progress.innerHTML='<span></span>';w.appendChild(progress);
 let zones=puzzle.zones.slice();
 // Derive clickable regions from the actual image pair, not stale placeholder coordinates.
 async function detectDifferenceZones(){
  const loadImage=src=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=src;});
  try{
   const [a,b]=await Promise.all([loadImage(imagePair[0]),loadImage(imagePair[1])]);
   const cw=192,ch=Math.max(1,Math.round(cw*puzzle.height/puzzle.width));
   const canvas=document.createElement('canvas');canvas.width=cw;canvas.height=ch;
   const ctx=canvas.getContext('2d',{willReadFrequently:true});
   ctx.drawImage(a,0,0,cw,ch);const first=ctx.getImageData(0,0,cw,ch).data;
   ctx.clearRect(0,0,cw,ch);ctx.drawImage(b,0,0,cw,ch);const second=ctx.getImageData(0,0,cw,ch).data;
   const mask=new Uint8Array(cw*ch);
   for(let p=0;p<mask.length;p++){const k=p*4,d=Math.abs(first[k]-second[k])+Math.abs(first[k+1]-second[k+1])+Math.abs(first[k+2]-second[k+2]);if(d>70)mask[p]=1;}
   const seen=new Uint8Array(mask.length),components=[];
   for(let p=0;p<mask.length;p++){
    if(!mask[p]||seen[p])continue;
    const stack=[p];seen[p]=1;let sx=0,sy=0,count=0;
    while(stack.length){
     const q=stack.pop(),x=q%cw,y=(q/cw)|0;sx+=x;sy+=y;count++;
     for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
      if(!dx&&!dy)continue;const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=cw||ny>=ch)continue;
      const nq=ny*cw+nx;if(mask[nq]&&!seen[nq]){seen[nq]=1;stack.push(nq);}
     }
    }
    if(count>=3)components.push({x:sx/count,y:sy/count,count});
   }
   components.sort((x,y)=>y.count-x.count);
   const chosen=[];
   for(const c of components){if(chosen.every(v=>Math.hypot(v.x-c.x,v.y-c.y)>10)){chosen.push(c);if(chosen.length===5)break;}}
   if(chosen.length===5){
    zones=chosen.map(c=>[Math.round(c.x/cw*puzzle.width),Math.round(c.y/ch*puzzle.height)]);
    svg.querySelectorAll('[data-difference]').forEach(node=>node.remove());
    found.forEach(idx=>paintFound(idx));
   }
  }catch(error){console.warn('[Castle Newspaper] Difference detection failed; using saved coordinates.',error);}
 }
 if(!puzzle.reviewed)detectDifferenceZones();
 const storageKey='sakaker-anime-differences-'+dateKey+(puzzle.reviewed?'-verified-v2':'');
 function paintFound(idx){
  if(svg.querySelector('[data-difference="'+idx+'"]'))return;
  const mark=document.createElementNS('http://www.w3.org/2000/svg','circle');
  mark.setAttribute('cx',zones[idx][0]);mark.setAttribute('cy',zones[idx][1]);mark.setAttribute('r','28');
  mark.setAttribute('fill','#ffdf5e44');mark.setAttribute('stroke','#ffdf5e');mark.setAttribute('stroke-width','6');
  mark.setAttribute('pointer-events','none');mark.setAttribute('data-difference',String(idx));svg.appendChild(mark);
 }
 function refreshProgress(){
  out.textContent=found.size===5?(language==='ar'?'رائع! اكتشفت الفروقات الخمس كلها.':'Excellent! You found all five differences.'):(language==='ar'?'تم العثور على '+found.size+' من 5':'Found '+found.size+' of 5');
  progress.firstElementChild.style.width=(found.size/5*100)+'%';
  out.classList.toggle('cn-difference-complete',found.size===5);
 }
 try{const saved=JSON.parse(localStorage.getItem(storageKey)||'[]');saved.forEach(idx=>{if(Number.isInteger(idx)&&idx>=0&&idx<5){found.add(idx);paintFound(idx);}});}catch(e){}
 refreshProgress();
 const actions=document.createElement('div');actions.className='cn-difference-actions';
 const reset=document.createElement('button');reset.type='button';reset.className='cn-action';reset.textContent=language==='ar'?'↻ إعادة المحاولة':'↻ Restart';
 actions.append(reset);w.appendChild(actions);
 reset.addEventListener('click',()=>{
  found.clear();svg.querySelectorAll('[data-difference],.cn-hint-ring').forEach(n=>n.remove());
  try{localStorage.removeItem(storageKey);}catch(e){}
  refreshProgress();
 });
 // Route taps through the containing image frame. This avoids SVG/image hit-testing
 // differences between mobile browsers and desktop browsers.
 svg.style.touchAction='manipulation';
 svg.style.pointerEvents='none';
 right.style.cursor='crosshair';
 right.style.touchAction='manipulation';
 right.addEventListener('click',e=>{
  if(e.target.closest('button,a'))return;
  const rect=svg.getBoundingClientRect();
  if(!rect.width||!rect.height||e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)return;
  const x=Math.max(0,Math.min(puzzle.width,(e.clientX-rect.left)/rect.width*puzzle.width));
  const y=Math.max(0,Math.min(puzzle.height,(e.clientY-rect.top)/rect.height*puzzle.height));
  let idx=-1,dist=Infinity;
  zones.forEach((point,i)=>{const d=Math.hypot(x-point[0],y-point[1]);if(d<dist){dist=d;idx=i;}});
  const hitRadius=Math.max(88,Math.min(124,Math.round(puzzle.width*.16)));
  if(puzzle.reviewed){
   // Test each distinct object independently; the dress changes colour over a large area.
   idx=zones.findIndex((point,i)=>i!==2&&Math.hypot(x-point[0],y-point[1])<=puzzle.radii[i]);
   if(idx<0&&puzzle.dress){
    let inside=false;
    for(let i=0,j=puzzle.dress.length-1;i<puzzle.dress.length;j=i++){
     const [xi,yi]=puzzle.dress[i],[xj,yj]=puzzle.dress[j];
     if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)inside=!inside;
    }
    if(inside)idx=2;
   }
  }else if(dist>hitRadius)idx=-1;
  if(idx>=0&&!found.has(idx)){
   found.add(idx);paintFound(idx);
   try{localStorage.setItem(storageKey,JSON.stringify(Array.from(found)));}catch(_){}
   refreshProgress();
  }
 });
 const meta=document.createElement('div');meta.className='cn-meta';meta.textContent=language==='ar'?'الأسبوع '+campaignDay+' من 30 • الصور 30 من 30 • '+dateKey:'Week '+campaignDay+' of 30 • 30 of 30 image pairs • '+dateKey;w.appendChild(meta);
 panel.appendChild(w);
}
const signs=['الحمل','الثور','الجوزاء','السرطان','الأسد','العذراء','الميزان','العقرب','القوس','الجدي','الدلو','الحوت'];
const knowledgeFacts=[["ضوء الشمس يصل إلى الأرض في نحو ثماني دقائق.","Sunlight reaches Earth in about eight minutes.","https://science.nasa.gov/sun/"],["للمريخ قمران هما فوبوس وديموس.","Mars has two moons, Phobos and Deimos.","https://science.nasa.gov/mars/moons/"],["المحيط يغطي أكثر من 70% من سطح الأرض.","The ocean covers more than 70% of Earth's surface.","https://oceanservice.noaa.gov/facts/oceanwater.html"],["الأخطبوط له ثلاثة قلوب.","An octopus has three hearts.","https://ocean.si.edu/ocean-life/invertebrates/octopuses"],["الذهب عنصر رمزه الكيميائي Au.","Gold is a chemical element with the symbol Au.","https://www.rsc.org/periodic-table/element/79/gold"],["الصوت لا ينتقل في الفراغ.","Sound cannot travel through a vacuum.","https://www.britannica.com/science/sound-physics"],["أكبر كواكب المجموعة الشمسية هو المشتري.","Jupiter is the largest planet in our solar system.","https://science.nasa.gov/jupiter/"],["تتكون جزيئات الماء من ذرتي هيدروجين وذرة أكسجين.","Water molecules contain two hydrogen atoms and one oxygen atom.","https://www.usgs.gov/special-topics/water-science-school"],["ابتكر تيم بيرنرز لي شبكة الويب العالمية عام 1989.","Tim Berners-Lee invented the World Wide Web in 1989.","https://home.cern/science/computing/birth-web"],["القارة القطبية الجنوبية هي أبرد قارات الأرض.","Antarctica is Earth's coldest continent.","https://www.bas.ac.uk/about/antarctica/"],["تستخدم النباتات الضوء في عملية البناء الضوئي.","Plants use light in photosynthesis.","https://www.britannica.com/science/photosynthesis"],["تدور الأرض حول محورها مرة كل نحو 24 ساعة.","Earth rotates on its axis roughly once every 24 hours.","https://science.nasa.gov/earth/"],["الزهرة أكثر كواكب المجموعة الشمسية حرارة.","Venus is the hottest planet in our solar system.","https://science.nasa.gov/venus/"],["زحل ليس الكوكب الوحيد الذي يمتلك حلقات.","Saturn is not the only planet with rings.","https://science.nasa.gov/saturn/"],["الهيليوم ثاني أخف عنصر كيميائي.","Helium is the second-lightest chemical element.","https://www.rsc.org/periodic-table/element/2/helium"],["تحدث المد والجزر أساساً بفعل جاذبية القمر والشمس.","Tides are caused primarily by the gravity of the Moon and Sun.","https://oceanservice.noaa.gov/education/tutorial_tides/"],["الخفافيش هي الثدييات الوحيدة القادرة على الطيران المستمر بقوة عضلاتها.","Bats are the only mammals capable of sustained powered flight.","https://www.britannica.com/animal/bat-mammal"],["يتكون معظم الغلاف الجوي للأرض من النيتروجين.","Most of Earth's atmosphere is nitrogen.","https://science.nasa.gov/earth/"],["عطارد أقرب الكواكب إلى الشمس.","Mercury is the closest planet to the Sun.","https://science.nasa.gov/mercury/"],["تأسست منظمة اليونسكو عام 1945.","UNESCO was founded in 1945.","https://www.unesco.org/en"],["الكربون هو العنصر الأساسي في المركبات العضوية.","Carbon is the central element in organic compounds.","https://www.rsc.org/periodic-table/element/6/carbon"],["القمر لا يصدر ضوءه المرئي بنفسه بل يعكس ضوء الشمس.","The Moon shines by reflecting sunlight.","https://science.nasa.gov/moon/"],["يحتوي جسم الإنسان البالغ عادة على 206 عظام.","The adult human skeleton typically has 206 bones.","https://www.britannica.com/science/human-skeleton"],["تبلغ سرعة الضوء في الفراغ 299792458 متراً في الثانية.","The speed of light in vacuum is 299,792,458 metres per second.","https://www.bipm.org/en/measurement-units/si-defining-constants"],["نبتون أبعد الكواكب الثمانية عن الشمس.","Neptune is the farthest of the eight planets from the Sun.","https://science.nasa.gov/neptune/"],["أورانوس يدور حول محور شديد الميل.","Uranus rotates on a highly tilted axis.","https://science.nasa.gov/uranus/"],["الشمس نجم وليست كوكباً.","The Sun is a star, not a planet.","https://science.nasa.gov/sun/"],["تقع المجموعة الشمسية في مجرة درب التبانة.","Our solar system lies in the Milky Way galaxy.","https://science.nasa.gov/solar-system/"],["السنة الضوئية وحدة مسافة وليست وحدة زمن.","A light-year measures distance, not time.","https://science.nasa.gov/universe/"],["رمز الحديد الكيميائي Fe.","The chemical symbol for iron is Fe.","https://www.rsc.org/periodic-table/element/26/iron"],["رمز الفضة الكيميائي Ag.","The chemical symbol for silver is Ag.","https://www.rsc.org/periodic-table/element/47/silver"],["الأكسجين عدده الذري ثمانية.","Oxygen has atomic number eight.","https://www.rsc.org/periodic-table/element/8/oxygen"],["الماس والغرافيت صورتان مختلفتان من الكربون.","Diamond and graphite are different forms of carbon.","https://www.rsc.org/periodic-table/element/6/carbon"],["تبلغ درجة تجمد الماء النقي صفر مئوية عند الضغط الجوي المعتاد.","Pure water freezes at zero degrees Celsius at standard atmospheric pressure.","https://www.usgs.gov/special-topics/water-science-school"],["تتحرك الصفائح التكتونية ببطء فوق باطن الأرض.","Tectonic plates move slowly over Earth's interior.","https://www.usgs.gov/programs/earthquake-hazards"],["تقيس أجهزة قياس الزلازل حركة الأرض.","Seismometers measure ground motion.","https://www.usgs.gov/programs/earthquake-hazards"],["أكبر محيطات الأرض هو المحيط الهادئ.","The Pacific is Earth's largest ocean.","https://oceanservice.noaa.gov/facts/biggestocean.html"],["الشعاب المرجانية تبنيها حيوانات صغيرة تسمى البوليبات.","Coral reefs are built by tiny animals called polyps.","https://oceanservice.noaa.gov/education/tutorial_corals/"],["الحيتان ثدييات تتنفس الهواء.","Whales are air-breathing mammals.","https://www.fisheries.noaa.gov/"],["تستخدم الدلافين تحديد الموقع بالصدى.","Dolphins use echolocation.","https://www.fisheries.noaa.gov/"],["الطيور تمتلك ريشاً يميزها عن سائر الحيوانات الحية.","Feathers distinguish birds from other living animals.","https://www.britannica.com/animal/bird-animal"],["تتحول اليرقة إلى فراشة عبر طور العذراء.","A caterpillar becomes a butterfly through a pupal stage.","https://www.britannica.com/animal/butterfly-insect"],["تأسست الأمم المتحدة عام 1945.","The United Nations was founded in 1945.","https://www.un.org/en/about-us/history-of-the-un"],["اعتمد الإعلان العالمي لحقوق الإنسان عام 1948.","The Universal Declaration of Human Rights was adopted in 1948.","https://www.un.org/en/about-us/universal-declaration-of-human-rights"],["تأسس CERN عام 1954.","CERN was founded in 1954.","https://home.cern/about"],["أُطلق أول قمر صناعي سبوتنيك 1 عام 1957.","Sputnik 1, the first artificial satellite, launched in 1957.","https://www.nasa.gov/history/"],["هبطت أبولو 11 على القمر عام 1969.","Apollo 11 landed on the Moon in 1969.","https://www.nasa.gov/mission/apollo-11/"],["أُطلق تلسكوب جيمس ويب الفضائي عام 2021.","The James Webb Space Telescope launched in 2021.","https://science.nasa.gov/mission/webb/"]];
const weeklyKnowledge={"week": "2026-12-17", "facts": [["الزهرة أكثر كواكب المجموعة الشمسية حرارة.", "Venus is the hottest planet in our solar system.", "https://science.nasa.gov/venus/"], ["زحل ليس الكوكب الوحيد الذي يمتلك حلقات.", "Saturn is not the only planet with rings.", "https://science.nasa.gov/saturn/"], ["الهيليوم ثاني أخف عنصر كيميائي.", "Helium is the second-lightest chemical element.", "https://www.rsc.org/periodic-table/element/2/helium"], ["تحدث المد والجزر أساساً بفعل جاذبية القمر والشمس.", "Tides are caused primarily by the gravity of the Moon and Sun.", "https://oceanservice.noaa.gov/education/tutorial_tides/"], ["الخفافيش هي الثدييات الوحيدة القادرة على الطيران المستمر بقوة عضلاتها.", "Bats are the only mammals capable of sustained powered flight.", "https://www.britannica.com/animal/bat-mammal"], ["يتكون معظم الغلاف الجوي للأرض من النيتروجين.", "Most of Earth's atmosphere is nitrogen.", "https://science.nasa.gov/earth/"], ["عطارد أقرب الكواكب إلى الشمس.", "Mercury is the closest planet to the Sun.", "https://science.nasa.gov/mercury/"], ["تأسست منظمة اليونسكو عام 1945.", "UNESCO was founded in 1945.", "https://www.unesco.org/en"], ["الكربون هو العنصر الأساسي في المركبات العضوية.", "Carbon is the central element in organic compounds.", "https://www.rsc.org/periodic-table/element/6/carbon"], ["القمر لا يصدر ضوءه المرئي بنفسه بل يعكس ضوء الشمس.", "The Moon shines by reflecting sunlight.", "https://science.nasa.gov/moon/"], ["يحتوي جسم الإنسان البالغ عادة على 206 عظام.", "The adult human skeleton typically has 206 bones.", "https://www.britannica.com/science/human-skeleton"], ["تبلغ سرعة الضوء في الفراغ 299792458 متراً في الثانية.", "The speed of light in vacuum is 299,792,458 metres per second.", "https://www.bipm.org/en/measurement-units/si-defining-constants"]]};
function knowledge(panel){
 const ar=language==='ar';
 const w=document.createElement('div');w.className='cn-game';
 const h=document.createElement('h3');h.textContent=ar?'💡 هل تعلم؟':'💡 Did you know?';w.appendChild(h);
 const intro=document.createElement('p');intro.textContent=ar?'12 معلومة مفيدة — تتجدد كل خميس.':'12 useful facts — updated every Thursday.';w.appendChild(intro);
 const date=new Date(day()+'T00:00:00Z');date.setUTCDate(date.getUTCDate()-(date.getUTCDay()+3)%7);
 const week=Math.max(0,Math.floor((date.getTime()-Date.UTC(2026,11,10))/604800000));
 const start=(week*12)%knowledgeFacts.length;
 const list=document.createElement('ol');list.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:12px;padding-inline-start:24px;';
 for(let i=0;i<12;i++){
  const fact=weeklyKnowledge?.week===date.toISOString().slice(0,10)?weeklyKnowledge.facts[i]:knowledgeFacts[(start+i)%knowledgeFacts.length];
  const li=document.createElement('li');li.style.cssText='padding:12px;border:1px solid #a9f4ff66;border-radius:12px;line-height:1.7;';
  const p=document.createElement('p');p.textContent=fact[ar?0:1];
  const link=document.createElement('a');link.href=fact[2];link.target='_blank';link.rel='noopener noreferrer';link.textContent=ar?'المصدر':'Source';link.style.color='inherit';
  li.append(p,link);list.appendChild(li);
 }
 w.appendChild(list);panel.appendChild(w);
}
function start(){
 // Keep riddles inside the newspaper; bypass legacy delegated popup handlers.
 window.addEventListener('click',e=>{
  const tab=e.target?.closest?.('#sakCastleNewspaperDialog [data-tab="riddles"],#sakCastleNewspaperDialog [data-tab="quiz"]');
  if(!tab)return;
  e.preventDefault();e.stopImmediatePropagation();
  showTab(tab.dataset.tab);
 },true);
 styles();mount();
 const syncLauncherLanguage=()=>{
  const pageEn=String(document.documentElement.lang||'ar').toLowerCase().startsWith('en');
  const launcher=$('sakCastleNewspaperLauncher');
  if(launcher){
   const label=pageEn?'Castle Newspaper':'صحيفة القلعة';
   const name=launcher.querySelector('.sak-ostrich-name');
   if(name)name.textContent=label;
   launcher.title=label;launcher.setAttribute('aria-label',label);
  }
 };
 new MutationObserver(m=>{
  let shouldMount=!$('sakCastleNewspaperLauncher');
  for(const x of m){
   for(const n of x.addedNodes){
    if(n.nodeType!==Node.ELEMENT_NODE)continue;
    if(n.id==='sakakerUtilityDock'||n.id==='sakakerAllIconsDock'||n.querySelector?.('#sakakerUtilityDock,#sakakerAllIconsDock'))shouldMount=true;
    const d=$('sakCastleNewspaperDialog');
    if(d&&(d.contains(n)||n.contains?.(d)))applyLanguage(n);
   }
   for(const n of x.removedNodes){
    if(n.nodeType===Node.ELEMENT_NODE&&(n.id==='sakCastleNewspaperLauncher'||n.querySelector?.('#sakCastleNewspaperLauncher')))shouldMount=true;
   }
  }
  if(shouldMount)mount();
 }).observe(document.body,{childList:true,subtree:true});
 new MutationObserver(syncLauncherLanguage).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 syncLauncherLanguage();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
