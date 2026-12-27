(()=>{'use strict';
const SAK_NEWSPAPER_BUILD='20261224-pair';
if(window.__sakCastleNewspaperBuild===SAK_NEWSPAPER_BUILD)return;
window.__sakCastleNewspaperLoaded=true;window.__sakCastleNewspaperBuild=SAK_NEWSPAPER_BUILD;
const $=id=>document.getElementById(id);
let language=(()=>{try{const saved=localStorage.getItem('sakCastleNewspaperLang');if(saved==='en'||saved==='ar')return saved;}catch(_){}const page=String(document.documentElement.lang||'').toLowerCase();return page.startsWith('en')?'en':'ar';})();
const enText={
'صحيفة القلعة':'Castle Newspaper','الكلمات':'Words','الفروقات':'Differences','هل تعلم؟':'Did you know?','تحدي الكلمتين':'Two-Word Challenge','الألغاز':'Riddles','اختبر معلوماتك':'Test Your Knowledge','ابدأ الألغاز':'Start riddles','ابدأ الاختبار':'Start quiz','أخبار القلعة':'Castle News','الأخبار':'News','الكلمات المتقاطعة':'Weekly Crossword','الاختلافات الأسبوعية':'Weekly Differences','هل تعلم؟':'Did you know?','إغلاق':'Close','عاجل':'Ajel','BBC News · World':'BBC News · World','تعذر الاتصال بمصادر الأخبار الآن. حاول التحديث بعد قليل.':'Could not connect to news sources. Please try again shortly.','جارٍ فتح الصحيفة…':'Opening the newspaper…','مصدر الخبر':'News source',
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
let items=[],category='all',loading=false,lastLoad=0,found=new Set(),newsError='',sourceStatus=[];
function mount(){
 $('sakNewsLaunch')?.remove();
 const dock=$('sakakerAllIconsDock');
 if(!dock)return;
 let b=$('sakCastleNewspaperLauncher');
 if(!b){
  b=document.createElement('button');
  b.id='sakCastleNewspaperLauncher';
  b.type='button';
  b.setAttribute('aria-haspopup','dialog');
  b.setAttribute('aria-controls','sakCastleNewspaperDialog');
  b.setAttribute('aria-label',document.documentElement.lang?.startsWith('en')?'Castle Newspaper':'صحيفة القلعة');
  b.title=b.getAttribute('aria-label');
  b.innerHTML=`<svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true" focusable="false">
   <defs>
    <linearGradient id="cnEnamel" x2=".3" y2="1"><stop stop-color="#16847b"/><stop offset="1" stop-color="#042439"/></linearGradient>
    <linearGradient id="cnGold" x2="1" y2=".65"><stop stop-color="#fffbd5"/><stop offset=".45" stop-color="#ffc452"/><stop offset="1" stop-color="#ffedaa"/></linearGradient>
   </defs>
   <circle cx="32" cy="32" r="30" fill="url(#cnEnamel)" stroke="url(#cnGold)" stroke-width="2"/>
   <g transform="rotate(-7 30 33)" stroke-linejoin="round">
    <path d="M10 25h12v24h-7q-5 0-5-5Z" fill="#c3d5ce" stroke="#082d36" stroke-width="2"/>
    <path d="M16 14h32v30q0 6-6 6H13q3-1 3-6Z" fill="#fff7de" stroke="#082d36" stroke-width="2"/>
    <path d="M20 20h4v3h3v-5h5v5h3v-3h4v13h-7v-4a2.5 2.5 0 0 0-5 0v4h-7Z" fill="#0b625e"/>
    <path d="M21 37h16m-16 4h11m-11 4h8" fill="none" stroke="#31505c" stroke-width="2.3" stroke-linecap="round"/>
    <path d="M35 41Q34 22 57 13q0 9-4 15l-6 2 4 1q-4 7-16 10Z" fill="url(#cnGold)" stroke="#653809" stroke-width="1.6"/>
    <path d="M31 46 52 20" stroke="#81531c" stroke-width="1.8" stroke-linecap="round"/>
   </g>
  </svg>`;
  b.addEventListener('click',()=>window.sakakerOpenCastleNewspaper());
 }
 if(b.dataset.sakIndexOnly==='1')delete b.dataset.sakIndexOnly;
 if(b.parentElement!==dock)dock.appendChild(b);
}
function styles(){
 let s=$('sak-castle-newspaper-style');if(!s){s=document.createElement('style');s.id='sak-castle-newspaper-style';document.head.appendChild(s)}
 s.textContent=[
 'html body.locked #sakCastleNewspaperLauncher{display:none!important}',
 'html body:not(.locked) #sakakerAllIconsDock#sakakerAllIconsDock.sakaker-main-menu-open > #sakCastleNewspaperLauncher{visibility:visible!important;opacity:1!important;pointer-events:auto!important;overflow:visible!important;display:grid!important;place-items:center;position:relative!important;inset:auto!important;flex:0 0 auto!important;width:min(64px,100%)!important;max-width:100%!important;aspect-ratio:1;height:64px!important;min-width:0!important;min-height:44px!important;box-sizing:border-box!important;background:transparent!important;border:0!important;padding:0!important;margin:0!important;border-radius:50%;cursor:pointer;touch-action:manipulation;filter:drop-shadow(0 2px 3px #00182688)}',
 '#sakCastleNewspaperLauncher svg{display:block;pointer-events:none}',
 '#sakCastleNewspaperLauncher:focus-visible{outline:3px solid #ffe382!important;outline-offset:2px}',
 '#sakCastleNewspaperLauncher:is(:hover,:focus-visible) svg{filter:brightness(1.15)}',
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
`#sakCastleNewspaperDialog #cnMainTabs{flex-wrap:wrap;justify-content:center}
#sakCastleNewspaperDialog #cnMainTabs button{white-space:normal;max-width:100%}
#sakCastleNewspaperDialog .cn-pair{max-width:520px;margin:auto;text-align:center;color:#142c39}
#sakCastleNewspaperDialog .cn-pair button{color:#143443;background:#fffefa;border:1px solid #628982;border-radius:14px;padding:9px;margin:3px;font:inherit;cursor:pointer}
#sakCastleNewspaperDialog .cn-pair>button{display:block;width:100%;margin:6px auto}
#sakCastleNewspaperDialog .cn-pair button[aria-pressed=true],#sakCastleNewspaperDialog .cn-pair div button:first-child{background:#125957;color:white}
#sakCastleNewspaperDialog .cn-pair-grid{display:grid;gap:5px;margin:18px auto 0}
#sakCastleNewspaperDialog .cn-pair-grid input{box-sizing:border-box;min-width:0;width:100%;height:auto;aspect-ratio:1;padding:0;text-align:center;border:2px solid #568987!important;border-radius:10px;font:bold 24px sans-serif;text-transform:uppercase}
#sakCastleNewspaperDialog .cn-pair-grid input:first-child{background:#ffda65!important;border-color:#995900!important}
#sakCastleNewspaperDialog .cn-pair-grid input:focus{outline:3px solid #155ab4;outline-offset:1px}
#sakCastleNewspaperDialog .cn-pair [role=status]{min-height:1.5em;margin:6px}`,
].join('');
}
function dialog(){
 let d=$('sakCastleNewspaperDialog');if(d)return d;
 d=document.createElement('dialog');d.id='sakCastleNewspaperDialog';d.dir='rtl';
 d.innerHTML='<div class="cn-head"><h2>📰 صحيفة القلعة</h2><div style="display:flex;gap:8px;align-items:center"><button id="cnLangToggle" class="cn-close" type="button">English</button><button class="cn-close" type="button" aria-label="إغلاق">×</button></div></div><div class="cn-body"><div class="cn-tabs" id="cnMainTabs"><button data-tab="crossword" aria-pressed="true">الكلمات</button><button data-tab="differences" aria-pressed="false">الفروقات</button><button data-tab="knowledge" aria-pressed="false">هل تعلم؟</button><button data-tab="riddles" aria-pressed="false">الألغاز</button><button data-tab="pair" aria-pressed="false">تحدي الكلمتين</button><button data-tab="quiz" aria-pressed="false">اختبر معلوماتك</button></div><section id="cnPanel"></section></div>';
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
 if(!['crossword','differences','knowledge','riddles','pair','quiz'].includes(tab))return false;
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
const newspaperRiddles=[["ما الشيء الذي له أسنان ولا يعض؟","What has teeth but cannot bite?","المشط","A comb"],["ما الشيء الذي كلما أخذت منه كبر؟","What grows as you take away from it?","الحفرة","A hole"],["ما الشيء الذي له عين ولا يرى؟","What has an eye but cannot see?","الإبرة","A needle"],["ما الشيء الذي يكتب ولا يقرأ؟","What writes but cannot read?","القلم","A pen"],["عدد إذا ضربته بنفسه ثم أضفت إليه نفسه كان الناتج 42، ما العدد الموجب؟","Which positive number squared plus itself equals 42?","6","6"],["ما العدد التالي: 1، 1، 2، 3، 5، 8؟","Next number: 1, 1, 2, 3, 5, 8?","13","13"],["كم مرة يتطابق عقربا الساعة خلال 12 ساعة؟","How many times do clock hands overlap in 12 hours?","11","11"],["كم مربعاً في شبكة مربعات 4×4 بجميع الأحجام؟","How many squares of all sizes are in a 4×4 grid?","30","30"],["كم طريقة لترتيب خمسة أشخاص مختلفين في صف؟","How many ways can five distinct people stand in a row?","120","120"],["كم قطراً في مضلع ذي 20 ضلعاً؟","How many diagonals does a 20-sided polygon have?","170","170"],["ما الشيء الذي له رقبة بلا رأس؟","What has a neck but no head?","الزجاجة","A bottle"],["ما الشيء الذي يجففك ويبتل؟","What gets wet as it dries you?","المنشفة","A towel"],["ما الشيء الذي له مفاتيح ولا يفتح الأبواب؟","What has keys but opens no doors?","البيانو","A piano"],["ما الشيء الذي يسافر حول العالم ويبقى في زاوية الظرف؟","What travels the world while staying in a corner of an envelope?","الطابع البريدي","A postage stamp"],["إذا تجاوزت صاحب المركز الثاني فما مركزك؟","If you overtake second place, what place are you in?","الثاني","Second"],["ثلاث قطط تصطاد ثلاث فئران في ثلاث دقائق، كم دقيقة تحتاج ست قطط لست فئران بالمعدل نفسه؟","Three cats catch three mice in three minutes. How many minutes for six cats to catch six mice at the same rate?","3","3"],["كم مربعاً في شبكة 5×5 بجميع الأحجام؟","How many squares of all sizes are in a 5×5 grid?","55","55"],["كم طريقة لترتيب ستة أشخاص مختلفين في صف؟","How many ways can six distinct people stand in a row?","720","720"],["كم قطراً في مضلع ذي 15 ضلعاً؟","How many diagonals does a 15-sided polygon have?","90","90"],["كم مجموع الأعداد الصحيحة من 1 إلى 100؟","Sum of integers from 1 to 100?","5050","5050"]];
const newspaperQuiz=[["ما لون السماء الصافية عادة؟","Usual color of a clear daytime sky?","أزرق","Blue"],["كم يوماً في الأسبوع؟","Days in a week?","7","7"],["أكبر كوكب؟","Largest planet?","المشتري","Jupiter"],["أكبر محيط؟","Largest ocean?","الهادئ","Pacific"],["رمز الحديد؟","Chemical symbol of iron?","Fe","Fe"],["سنة تأسيس الأمم المتحدة؟","UN founding year?","1945","1945"],["العدد الذري للذهب؟","Atomic number of gold?","79","79"],["كم ضلعاً للمضلع الذي مجموع زواياه الداخلية 1800 درجة؟","How many sides has a polygon whose interior angles total 1800 degrees?","12","12"],["ما العدد الذري للتنغستن؟","Atomic number of tungsten?","74","74"],["كم عدد الأعداد الأولية الأصغر من 100؟","How many primes are less than 100?","25","25"],["كم ساعة في اليوم؟","Hours in a day?","24","24"],["كم ضلعاً للمثلث؟","Sides of a triangle?","3","3"],["أقرب كوكب للشمس؟","Closest planet to the Sun?","عطارد","Mercury"],["عدد قلوب الأخطبوط؟","Number of octopus hearts?","3","3"],["رمز الفضة؟","Chemical symbol of silver?","Ag","Ag"],["سنة هبوط أبولو 11؟","Apollo 11 landing year?","1969","1969"],["العدد الذري للنيون؟","Atomic number of neon?","10","10"],["كم بتاً في عنوان IPv6؟","Bits in an IPv6 address?","128","128"],["كم عدد أوجه عشروني السطوح المنتظم؟","Faces of a regular icosahedron?","20","20"],["ما أصغر عدد موجب يقبل القسمة على جميع الأعداد من 1 إلى 10؟","Smallest positive integer divisible by every integer from 1 to 10?","2520","2520"]];
const winterIssues={
  "2026-12-24": {
    "quiz": [
      [
        "كم ضلعاً للمربع؟",
        "How many sides does a square have?",
        "4",
        "4"
      ],
      [
        "ما عاصمة السعودية؟",
        "Capital of Saudi Arabia?",
        "الرياض",
        "Riyadh"
      ],
      [
        "ما أكبر محيط مساحة؟",
        "Largest ocean by area?",
        "المحيط الهادئ",
        "Pacific Ocean",
        "هادئ",
        "Pacific"
      ],
      [
        "ما الأداة التي تقيس درجة الحرارة؟",
        "What instrument measures temperature?",
        "مقياس الحرارة",
        "thermometer",
        "ترمومتر",
        "ميزان حرارة",
        "ميزان الحرارة",
        "مقياس درجة الحرارة"
      ],
      [
        "ما البحر الذي تقع جدة على ساحله؟",
        "Which sea borders Jeddah?",
        "البحر الأحمر",
        "Red Sea",
        "أحمر"
      ],
      [
        "ما اسم تحول الماء السائل إلى بخار من سطحه؟",
        "What is liquid water turning to vapour at its surface called?",
        "تبخر",
        "evaporation"
      ],
      [
        "ما وحدة قياس السرعة البحرية الشائعة؟",
        "Common nautical unit of speed?",
        "عقدة",
        "knot",
        "عقد",
        "knots"
      ],
      [
        "ما المضيق بين المغرب وإسبانيا؟",
        "Which strait separates Morocco and Spain?",
        "جبل طارق",
        "Strait of Gibraltar",
        "مضيق جبل طارق",
        "Gibraltar"
      ],
      [
        "ما العنصر ذو الرمز Ag؟",
        "Which element has symbol Ag?",
        "فضة",
        "silver"
      ],
      [
        "كم متراً في الميل البحري الدولي؟",
        "Metres in one international nautical mile?",
        "1852",
        "1852"
      ]
    ],
    "riddles": [
      [
        "أسير على الماء وأحمل الركاب ولي شراع",
        "I carry passengers on water under a sail",
        "قارب",
        "boat",
        "سفينة",
        "sailboat",
        "مركب"
      ],
      [
        "أقف على الساحل وأرشد السفن بضوئي",
        "I stand on shore guiding ships with my light",
        "منارة",
        "lighthouse"
      ],
      [
        "أهبط إلى القاع كي تبقى السفينة مكانها",
        "I sink to keep a ship in place",
        "مرساة",
        "anchor"
      ],
      [
        "إبرتي تدلك على الشمال ولا تخيط",
        "My needle points north but never sews",
        "بوصلة",
        "compass"
      ],
      [
        "لي شاطئ من كل جانب وأنا يابسة",
        "I am land with a shore on every side",
        "جزيرة",
        "island"
      ],
      [
        "أظهر حيث تلتقي السماء بالبحر وأبتعد كلما اقتربت",
        "I mark where sky meets sea yet you can never reach me",
        "أفق",
        "horizon"
      ],
      [
        "على قارب شخصان، كل منهما أبو الآخر أو ابنه. كم أباً بينهما إذا لم يكن للابن أطفال؟",
        "Two people sail together, a father and his childless son. How many are fathers?",
        "1",
        "1"
      ],
      [
        "ثلاث سفن تحيّي كل منها الأخرى بصفارة واحدة لكل سفينة أخرى. كم صفارة؟",
        "Three ships each sound one horn blast for each other ship. Total blasts?",
        "6",
        "6"
      ],
      [
        "يزور قارب الميناء كل 6 أيام وآخر كل 8. غادرا اليوم، بعد كم يوم يعودان معاً أول مرة؟",
        "Boats return every 6 and 8 days. Both left today. Days until their first joint return?",
        "24",
        "24"
      ],
      [
        "حبل في الماء نصفه وثلثه على الرصيف والمتران الباقيان بيدي. كم متراً طوله؟",
        "Half a rope is submerged, a third lies on the dock and I hold the last 2 m. Total metres?",
        "12",
        "12"
      ]
    ],
    "facts": [
      [
        "تغطي المحيطات نحو 71٪ من سطح الأرض.",
        "Oceans cover about 71% of Earth.",
        "https://science.nasa.gov/earth/facts/"
      ],
      [
        "يبلغ متوسط عمق المحيط نحو 3.7 كيلومترات.",
        "Ocean depth averages about 3.7 km.",
        "https://science.nasa.gov/earth/facts/"
      ],
      [
        "تضم المحيطات نحو 97٪ من مياه الأرض.",
        "Oceans hold roughly 97% of Earth's water.",
        "https://science.nasa.gov/earth/facts/"
      ],
      [
        "الوشاح أسمك طبقات الأرض.",
        "The mantle is Earth's thickest layer.",
        "https://science.nasa.gov/earth/facts/"
      ],
      [
        "لب الأرض الداخلي صلب رغم حرارته الشديدة.",
        "Earth's inner core stays solid despite intense heat.",
        "https://science.nasa.gov/earth/facts/"
      ],
      [
        "يحيط باللب الداخلي لب خارجي سائل.",
        "A liquid outer core surrounds the solid centre.",
        "https://science.nasa.gov/earth/facts/"
      ],
      [
        "يبلغ نصف قطر اللب الداخلي نحو 1221 كيلومتراً.",
        "The inner core has a radius of about 1,221 km.",
        "https://science.nasa.gov/earth/facts/"
      ],
      [
        "النيتروجين يشكل نحو 78٪ من الهواء الجاف قرب سطح الأرض.",
        "Near the ground, dry air is about 78% nitrogen.",
        "https://science.nasa.gov/earth/facts/"
      ],
      [
        "يشكل الأكسجين قرابة خمس الهواء الجاف.",
        "Oxygen makes up about one fifth of dry air.",
        "https://science.nasa.gov/earth/facts/"
      ],
      [
        "تستجيب إبرة البوصلة للمجال المغناطيسي للأرض.",
        "Earth's magnetic field guides a compass needle.",
        "https://science.nasa.gov/earth/facts/"
      ],
      [
        "انعكست قطبية المجال المغناطيسي للأرض مرات عديدة.",
        "Earth's magnetic poles have reversed many times.",
        "https://science.nasa.gov/earth/facts/"
      ],
      [
        "الأرض أكبر الكواكب الصخرية الأربعة في مجموعتنا.",
        "Earth is the largest of our four rocky planets.",
        "https://science.nasa.gov/earth/facts/"
      ]
    ],
    "image": "/assets/winter-0.webp",
    "zones": [
      [
        224,
        204,
        31
      ],
      [
        559,
        122,
        23
      ],
      [
        183,
        394,
        24
      ],
      [
        461,
        368,
        25
      ],
      [
        114,
        501,
        29
      ]
    ]
  },
  "2026-12-31": {
    "quiz": [
      [
        "كم شهراً في السنة الميلادية؟",
        "Months in a Gregorian year?",
        "12",
        "12"
      ],
      [
        "ما الشهر التالي لديسمبر؟",
        "Which month follows December?",
        "يناير",
        "January",
        "كانون الثاني"
      ],
      [
        "كم دقيقة في ربع ساعة؟",
        "Minutes in a quarter hour?",
        "15",
        "15"
      ],
      [
        "أي كوكب يعرف بالكوكب الأحمر؟",
        "Which planet is called the Red Planet?",
        "مريخ",
        "Mars"
      ],
      [
        "ما عاصمة اليابان؟",
        "Capital of Japan?",
        "طوكيو",
        "Tokyo"
      ],
      [
        "كم يوماً في السنة الميلادية الكبيسة؟",
        "Days in a Gregorian leap year?",
        "366",
        "366"
      ],
      [
        "ما العدد العشري الذي يمثله الرقم الروماني XL؟",
        "What decimal number does Roman XL represent?",
        "40",
        "40"
      ],
      [
        "ما وحدة التردد في النظام الدولي؟",
        "SI unit of frequency?",
        "هرتز",
        "hertz",
        "Hz",
        "هيرتز"
      ],
      [
        "ما اسم خط الطول الصفري الشائع؟",
        "Which English district gives its name to the traditional prime meridian?",
        "غرينتش",
        "Greenwich",
        "جرينتش",
        "غرينيتش",
        "خط غرينتش"
      ],
      [
        "كم سنة كبيسة في دورة ميلادية كاملة من 400 سنة؟",
        "Leap years in a full 400-year Gregorian cycle?",
        "97",
        "97"
      ]
    ],
    "riddles": [
      [
        "أوقظك في موعد تختاره برنين متكرر",
        "I ring repeatedly at a time you set to wake you",
        "منبه",
        "alarm clock",
        "alarm"
      ],
      [
        "أتناقص كلما أضأت ودموعي من شمع",
        "I shrink as I glow and shed wax tears",
        "شمعة",
        "candle"
      ],
      [
        "أنقل الرمل بين حجرتين زجاجيتين لقياس الوقت",
        "Sand moves between my glass chambers to measure time",
        "ساعة رملية",
        "hourglass"
      ],
      [
        "أدور حول وجه الساعة مرة كل دقيقة، أي عقرب أنا؟",
        "Which clock hand completes one lap each minute?",
        "عقرب الثواني",
        "second hand",
        "ثواني",
        "seconds hand"
      ],
      [
        "أمس كان الأحد، فما يوم غد؟",
        "Yesterday was Sunday. What day is tomorrow?",
        "الثلاثاء",
        "Tuesday"
      ],
      [
        "كم مرة يمر عقرب الدقائق بالرقم 3 من ١٢:٠٠ حتى ٤:٠٠؟",
        "How often does the minute hand pass 3 from noon to 4 pm?",
        "4",
        "4"
      ],
      [
        "تدق ساعة 4 دقات في 6 ثوانٍ بفواصل متساوية. كم ثانية تستغرق 7 دقات؟",
        "Four chimes span 6 seconds at equal intervals. How many seconds span seven?",
        "12",
        "12"
      ],
      [
        "ساعة تتقدم 5 دقائق كل ساعتين. بعد كم ساعة حقيقية تسبق بنصف ساعة؟",
        "A clock gains 5 minutes every two hours. Real hours to gain half an hour?",
        "12",
        "12"
      ],
      [
        "قراءة ساعة بعقارب في المرآة ٢:٤٠. اكتب الوقت الحقيقي بصيغة س:دد",
        "A mirror shows 2:40 on an analogue clock. Real time in h:mm?",
        "9:20",
        "9:20",
        "09:20"
      ],
      [
        "كم درجة في الزاوية الصغرى بين العقربين عند ٣:٣٠؟",
        "Smaller angle in degrees between clock hands at 3:30?",
        "75",
        "75"
      ]
    ],
    "facts": [
      [
        "يبلغ نصف قطر القمر نحو 1740 كيلومتراً.",
        "The Moon has a radius of about 1,740 km.",
        "https://science.nasa.gov/moon/facts/"
      ],
      [
        "يبعد القمر عنا في المتوسط نحو 384400 كيلومتر.",
        "The Moon averages 384,400 km from Earth.",
        "https://science.nasa.gov/moon/facts/"
      ],
      [
        "تتسع المسافة المتوسطة إلى القمر لنحو 30 كرة بحجم الأرض.",
        "About 30 Earths could fit across the average lunar distance.",
        "https://science.nasa.gov/moon/facts/"
      ],
      [
        "يستغرق دوران القمر حول الأرض بالنسبة إلى النجوم نحو 27 يوماً.",
        "One lunar orbit relative to the stars takes about 27 days.",
        "https://science.nasa.gov/moon/facts/"
      ],
      [
        "تستغرق دورة أطوار القمر نحو 29 يوماً ونصف.",
        "Lunar phases repeat about every 29.5 days.",
        "https://science.nasa.gov/moon/facts/"
      ],
      [
        "يدور القمر حول نفسه مرة كل دورة حول الأرض، فنرى الوجه نفسه تقريباً.",
        "The Moon spins once per orbit, keeping nearly the same face towards us.",
        "https://science.nasa.gov/moon/facts/"
      ],
      [
        "جلب رواد أبولو نحو 382 كيلوغراماً من الصخور والتربة القمرية.",
        "Apollo crews returned about 382 kg of lunar samples.",
        "https://science.nasa.gov/moon/facts/"
      ],
      [
        "المناطق الفاتحة على القمر هي المرتفعات.",
        "The bright lunar regions are highlands.",
        "https://science.nasa.gov/moon/facts/"
      ],
      [
        "بحار القمر الداكنة سهول من حمم قديمة متصلبة.",
        "Dark lunar seas are plains of hardened lava.",
        "https://science.nasa.gov/moon/facts/"
      ],
      [
        "قشرة القمر أسمك عموماً على جانبه البعيد.",
        "Lunar crust is generally thicker on the far side.",
        "https://science.nasa.gov/moon/facts/"
      ],
      [
        "توجد مياه متجمدة في مناطق قطبية دائمة الظل على القمر.",
        "Permanently shadowed polar regions hold lunar ice.",
        "https://science.nasa.gov/moon/facts/"
      ],
      [
        "تبلغ جاذبية سطح القمر نحو سدس جاذبية سطح الأرض.",
        "Lunar surface gravity is roughly one sixth of Earth's.",
        "https://science.nasa.gov/moon/facts/"
      ]
    ],
    "image": "/assets/winter-1.webp",
    "zones": [
      [
        214,
        130,
        32
      ],
      [
        451,
        109,
        25
      ],
      [
        88,
        385,
        25
      ],
      [
        311,
        348,
        26
      ],
      [
        514,
        421,
        31
      ]
    ]
  },
  "2027-01-07": {
    "quiz": [
      [
        "كم ساقاً للنملة؟",
        "How many legs does an ant have?",
        "6",
        "6"
      ],
      [
        "ما الثمرة التي تنتجها نخلة التمر عند اكتمال نضجها؟",
        "What fruit grows on a date palm?",
        "تمر",
        "date",
        "dates",
        "تمرة"
      ],
      [
        "ما الغاز الذي تطلقه النباتات الخضراء في البناء الضوئي؟",
        "Which gas do green plants release during photosynthesis?",
        "أكسجين",
        "oxygen",
        "أوكسجين",
        "O2"
      ],
      [
        "ما أكبر حيوان يعيش اليوم؟",
        "Largest living animal?",
        "حوت أزرق",
        "blue whale",
        "الحوت الأزرق"
      ],
      [
        "كم جناحاً للفراشة البالغة عادة؟",
        "How many wings does a typical adult butterfly have?",
        "4",
        "4"
      ],
      [
        "ما الصبغة الخضراء التي تمتص الضوء في الأوراق؟",
        "Which green pigment absorbs light in leaves?",
        "كلوروفيل",
        "chlorophyll",
        "يخضور"
      ],
      [
        "ما اسم انتقال حبوب اللقاح من المتك إلى الميسم؟",
        "Transfer of pollen from anther to stigma?",
        "تلقيح",
        "pollination",
        "تأبير"
      ],
      [
        "ما الفتحات الدقيقة التي تتبادل الأوراق عبرها الغازات؟",
        "Tiny pores for gas exchange in leaves?",
        "ثغور",
        "stomata",
        "ثغور ورقية"
      ],
      [
        "ما النسيج الناقل للماء من جذور النبات الوعائي؟",
        "Vascular tissue carrying water up from roots?",
        "خشب",
        "xylem",
        "نسيج الخشب",
        "النسيج الخشبي"
      ],
      [
        "ما اسم فقد النبات الماء على هيئة بخار عبر الثغور؟",
        "What is the loss of water vapour through stomata called?",
        "نتح",
        "transpiration"
      ]
    ],
    "riddles": [
      [
        "ألبس الشجرة ثوباً أخضر وأسقط في الخريف، ما أنا بالمفرد؟",
        "I dress a tree in green and fall in autumn. Singular noun?",
        "ورقة",
        "leaf"
      ],
      [
        "لي أجنحة ملونة وكنت يرقة",
        "My wings are colourful and I was a caterpillar",
        "فراشة",
        "butterfly"
      ],
      [
        "أحمل بيتي الحلزوني وأترك أثراً لامعاً",
        "I carry a spiral home and leave a shiny trail",
        "حلزون",
        "snail"
      ],
      [
        "أصنع العسل وأتنقل بين الأزهار",
        "I make honey and fly between flowers",
        "نحلة",
        "bee",
        "نحل",
        "honeybee"
      ],
      [
        "جزء النبات الذي يثبته ويمتص الماء من التربة، بالمفرد",
        "Which plant part anchors it and absorbs water from soil? Singular",
        "جذر",
        "root"
      ],
      [
        "في أصيص ٧ زهرات، ذبلت كلها إلا اثنتين. كم ذبلت؟",
        "All but two of seven flowers wilt. How many wilted?",
        "5",
        "5"
      ],
      [
        "غرست 6 أشجار في صف بفاصل 3 أمتار. كم متراً بين الأولى والأخيرة؟",
        "Six trees in a row are 3 m apart. Metres from first to last?",
        "15",
        "15"
      ],
      [
        "حوض يتضاعف غطاؤه النباتي يومياً ويمتلئ يوم 30. في أي يوم غُطّي ربعه؟",
        "Pond cover doubles daily and fills it on day 30. Which day was it a quarter full?",
        "28",
        "28"
      ],
      [
        "في الحديقة 10 فراشات وعناكب معاً لها 68 ساقاً سليمة. كم عنكبوتاً؟",
        "Ten butterflies and spiders have 68 legs altogether. How many spiders?",
        "4",
        "4"
      ],
      [
        "وزعت أزهاراً في مجموعات من 5 فبقيت 2، ومن 7 فبقيت 3. ما أصغر عدد ممكن؟",
        "Flowers grouped in fives leave 2, in sevens leave 3. Smallest possible total?",
        "17",
        "17"
      ]
    ],
    "facts": [
      [
        "نشأت الشمس قبل نحو 4.6 مليارات سنة.",
        "The Sun formed about 4.6 billion years ago.",
        "https://science.nasa.gov/sun/facts/"
      ],
      [
        "بدأت الشمس في سحابة دوارة من الغاز والغبار.",
        "Our star began in a spinning cloud of gas and dust.",
        "https://science.nasa.gov/sun/facts/"
      ],
      [
        "نصف قطر الشمس يقارب 700 ألف كيلومتر.",
        "The Sun's radius is close to 700,000 km.",
        "https://science.nasa.gov/sun/facts/"
      ],
      [
        "تدور الشمس مع كواكبها حول مركز مجرة درب التبانة.",
        "The Sun carries its planets around the Milky Way's centre.",
        "https://science.nasa.gov/sun/facts/"
      ],
      [
        "تستغرق دورة الشمس حول المجرة نحو 230 مليون سنة.",
        "One galactic orbit takes the Sun about 230 million years.",
        "https://science.nasa.gov/sun/facts/"
      ],
      [
        "تدور منطقة خط استواء الشمس أسرع من قطبيها.",
        "The Sun spins faster at its equator than at its poles.",
        "https://science.nasa.gov/sun/facts/"
      ],
      [
        "تنتج الشمس طاقتها باندماج نوى الهيدروجين لتكوين الهيليوم.",
        "Hydrogen nuclei fuse into helium to power the Sun.",
        "https://science.nasa.gov/sun/facts/"
      ],
      [
        "تبلغ حرارة قلب الشمس نحو 15 مليون درجة مئوية.",
        "The solar core reaches around 15 million °C.",
        "https://science.nasa.gov/sun/facts/"
      ],
      [
        "يُسمى الجزء المرئي من الشمس الغلاف الضوئي.",
        "The visible solar layer is the photosphere.",
        "https://science.nasa.gov/sun/facts/"
      ],
      [
        "تبدو البقع الشمسية داكنة لأنها أبرد من محيطها.",
        "Sunspots look dark because their surroundings are hotter.",
        "https://science.nasa.gov/sun/facts/"
      ],
      [
        "تتغير شدة النشاط الشمسي في دورة تقارب 11 سنة.",
        "Solar activity follows a roughly 11-year cycle.",
        "https://science.nasa.gov/sun/facts/"
      ],
      [
        "ستتمدد الشمس في مرحلة لاحقة من عمرها لتصبح عملاقاً أحمر.",
        "The Sun will expand into a red giant late in life.",
        "https://science.nasa.gov/sun/facts/"
      ]
    ],
    "image": "/assets/winter-2.webp",
    "zones": [
      [
        47,
        214,
        31
      ],
      [
        533,
        39,
        25
      ],
      [
        399,
        257,
        27
      ],
      [
        199,
        409,
        28
      ],
      [
        77,
        515,
        30
      ]
    ]
  },
  "2027-01-14": {
    "quiz": [
      [
        "ما الاتجاه المقابل للغرب؟",
        "Opposite of west?",
        "شرق",
        "east"
      ],
      [
        "كم ضلعاً للمسدس؟",
        "Sides of a hexagon?",
        "6",
        "6"
      ],
      [
        "ما عاصمة سلطنة عمان؟",
        "Capital of Oman?",
        "مسقط",
        "Muscat"
      ],
      [
        "في أي قارة تقع الصحراء الكبرى؟",
        "Which continent contains the Sahara?",
        "أفريقيا",
        "Africa",
        "إفريقيا"
      ],
      [
        "ما الكوكب الأقرب للشمس؟",
        "Closest planet to the Sun?",
        "عطارد",
        "Mercury"
      ],
      [
        "ما عاصمة المغرب؟",
        "Capital of Morocco?",
        "رباط",
        "Rabat"
      ],
      [
        "ما المعدن السائل عند 20 درجة مئوية وضغط جوي عادي؟",
        "Which metal is liquid at 20 °C and normal atmospheric pressure?",
        "زئبق",
        "mercury"
      ],
      [
        "ما اسم المثلث الذي تتساوى أطوال أضلاعه الثلاثة؟",
        "What kind of triangle has three equal sides?",
        "متساوي الأضلاع",
        "equilateral",
        "مثلث متساوي الأضلاع",
        "equilateral triangle"
      ],
      [
        "ما اسم المدار الواقع شمال خط الاستواء؟",
        "Which tropic is north of the equator?",
        "مدار السرطان",
        "Tropic of Cancer",
        "سرطان",
        "Cancer"
      ],
      [
        "ما مجموع الزوايا الداخلية لمضلع بسيط له 12 ضلعاً بالدرجات؟",
        "Sum of interior angles of a simple 12-sided polygon in degrees?",
        "1800",
        "1800"
      ]
    ],
    "riddles": [
      [
        "أسافر في الصحراء وعلى ظهري سنام",
        "I cross deserts with a hump on my back",
        "جمل",
        "camel",
        "بعير"
      ],
      [
        "أخضر وسط الرمال وحولي ماء ونخيل",
        "I am a green spot with water and palms in the desert",
        "واحة",
        "oasis"
      ],
      [
        "أبدو ماءً على الطريق الحار وأختفي عند الاقتراب",
        "I look like water on a hot road and vanish as you approach",
        "سراب",
        "mirage"
      ],
      [
        "أنسج من الرمل تلالاً متنقلة بهبوبي",
        "I blow sand into moving hills",
        "رياح",
        "wind",
        "ريح"
      ],
      [
        "أنام فوق الرمال وسقفي قماش تشده الأوتاد",
        "My canvas roof is held by pegs on the sand",
        "خيمة",
        "tent"
      ],
      [
        "خمسة جمال في صف، كم جملاً أمام الثاني من الخلف؟",
        "Five camels in line. How many are ahead of the second from last?",
        "3",
        "3"
      ],
      [
        "مشى رحالة 3 كم شرقاً ثم 4 شمالاً. كم كيلومتراً يبعد بخط مستقيم عن البداية؟",
        "A traveller walks 3 km east then 4 north. Straight-line distance in km from start?",
        "5",
        "5"
      ],
      [
        "أربع خيام مربعة متلاصقة تشكل مربعاً أكبر. كم زاوية خارجية للشكل كله؟",
        "Four square tents form one larger square. How many outer corners in all?",
        "4",
        "4"
      ],
      [
        "تقاسم ثلاثة مسافرين 35 تمرة بنسبة 1 إلى 2 إلى 4. كم تمرة لأكبر حصة؟",
        "Three travellers split 35 dates in a 1 to 2 to 4 ratio. Largest share?",
        "20",
        "20"
      ],
      [
        "تعبر قافلة طولها 120 م جسراً طوله 180 م بسرعة مترين في الثانية. كم ثانية حتى يغادر آخرها من لحظة دخول أولها؟",
        "A 120 m caravan crosses a 180 m bridge at 2 m/s. Seconds from first entering until last exits?",
        "150",
        "150"
      ]
    ],
    "facts": [
      [
        "يبلغ عرض المريخ نحو نصف عرض الأرض.",
        "Mars is about half as wide as Earth.",
        "https://science.nasa.gov/mars/facts/"
      ],
      [
        "يستغرق اليوم الشمسي المريخي نحو 24 ساعة و39 دقيقة.",
        "A Martian solar day lasts about 24 hours and 39 minutes.",
        "https://science.nasa.gov/mars/facts/"
      ],
      [
        "تستغرق سنة المريخ نحو 687 يوماً أرضياً.",
        "A year on Mars spans about 687 Earth days.",
        "https://science.nasa.gov/mars/facts/"
      ],
      [
        "للمريخ فصول تختلف أطوالها بسبب شكل مداره.",
        "Mars has uneven seasons because of its elliptical orbit.",
        "https://science.nasa.gov/mars/facts/"
      ],
      [
        "يمنح الحديد المؤكسد في الغبار المريخ لونه المحمر.",
        "Oxidised iron in dust gives Mars its rusty colour.",
        "https://science.nasa.gov/mars/facts/"
      ],
      [
        "يشكل ثاني أكسيد الكربون معظم غلاف المريخ الجوي.",
        "Carbon dioxide dominates the Martian atmosphere.",
        "https://science.nasa.gov/mars/facts/"
      ],
      [
        "توجد على المريخ آثار دلتا أنهار قديمة.",
        "Ancient river deltas survive on Mars.",
        "https://science.nasa.gov/mars/facts/"
      ],
      [
        "يضم المريخ بركان أوليمبوس مونس الهائل.",
        "Mars hosts the giant volcano Olympus Mons.",
        "https://science.nasa.gov/mars/facts/"
      ],
      [
        "يمتد نظام أودية مارينر على المريخ لأكثر من 4000 كيلومتر.",
        "Valles Marineris stretches over 4,000 km across Mars.",
        "https://science.nasa.gov/mars/facts/"
      ],
      [
        "لا يملك المريخ اليوم مجالاً مغناطيسياً شاملاً للكوكب.",
        "Mars lacks a global magnetic field today.",
        "https://science.nasa.gov/mars/facts/"
      ],
      [
        "ما زالت أجزاء من قشرة المريخ الجنوبية ممغنطة.",
        "Parts of the southern Martian crust remain magnetised.",
        "https://science.nasa.gov/mars/facts/"
      ],
      [
        "يقترب فوبوس تدريجياً من المريخ في مداره.",
        "Phobos is gradually spiralling towards Mars.",
        "https://science.nasa.gov/mars/facts/"
      ]
    ],
    "image": "/assets/winter-3.webp",
    "zones": [
      [
        293,
        79,
        26
      ],
      [
        422,
        119,
        28
      ],
      [
        118,
        363,
        30
      ],
      [
        487,
        479,
        22
      ],
      [
        311,
        560,
        28
      ]
    ]
  }
};
const activityState={};
function renderWeeklyActivity(p,type){
 const en=language==='en', bank=type==='quiz'?newspaperQuiz:newspaperRiddles;
 const date=new Date(day()+'T00:00:00Z');date.setUTCDate(date.getUTCDate()-(date.getUTCDay()+3)%7);
 const week=Math.max(0,Math.floor((date.getTime()-Date.UTC(2026,11,10))/604800000));
 const key=type+':'+date.toISOString().slice(0,10);
 const state=activityState[key]||(activityState[key]={index:0,score:0,checked:false,correct:false});
 const issue=winterIssues[date.toISOString().slice(0,10)];
 const count=10, item=issue?.[type][state.index] ?? bank[(week*count+state.index)%bank.length];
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
 for(const [tag,value] of [['h2',en?'Sakaker · Certificate of Achievement':'سكاكر · شهادة تهنئة'],['p',en?'Presented to':'تُمنح إلى'],['h3',safeName],['p',title.textContent],['p',(en?'Correct answers: ':'الإجابات الصحيحة: ')+state.score+' / '+count],['p',(en?'Score: ':'النسبة: ')+percent+'%'],['p',(en?'Grade: ':'التقدير: ')+grade],['p',en?'Congratulations from Sakaker!':'تهانينا من موقع سكاكر!'],['p',new Intl.DateTimeFormat(en?'en-GB':'ar-SA',{dateStyle:'long',calendar:'gregory',timeZone:'Asia/Riyadh'}).format(new Date())]]){
  const el=document.createElement(tag);el.textContent=value;cert.appendChild(el);
 }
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
   const line=(value,y,size,color='#352b16',weight='normal')=>{ctx.font=weight+' '+size+'px Tahoma, Arial, sans-serif';ctx.fillStyle=color;ctx.fillText(value,800,y,1400);};
   line(en?'SAKAKER':'موقع سكاكر',140,48,'#352b16','bold');
   line(en?'Certificate of Achievement':'شهادة تهنئة',245,72,'#92701e','bold');
   line(en?'Presented to':'تُمنح إلى',355,36);
   line(safeName,445,64,'#352b16','bold');
   line(title.textContent,545,44);
   line(percent+'%',660,92,'#17633e','bold');
   line((en?'Correct answers: ':'الإجابات الصحيحة: ')+state.score+' / '+count,755,38);
   line((en?'Grade: ':'التقدير: ')+grade,825,44,'#92701e','bold');
   line(en?'Congratulations from Sakaker!':'تهانينا من موقع سكاكر!',915,36);
   line(new Intl.DateTimeFormat(en?'en-GB':'ar-SA',{dateStyle:'long',calendar:'gregory',timeZone:'Asia/Riyadh'}).format(new Date()),985,30);
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw Error('Image unavailable');
   const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download='sakaker-'+type+'-certificate-'+date.toISOString().slice(0,10)+'-'+(en?'en':'ar')+'.png';document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
  }catch(error){const status=document.createElement('p');status.setAttribute('role','alert');status.textContent=en?'Unable to download. Please try again.':'تعذر تحميل الشهادة، يرجى المحاولة مجدداً.';box.append(status);}
  finally{download.disabled=false;}
 });box.append(download);
 box.append(button(en?'Try again':'إعادة المحاولة',()=>{delete activityState[key];renderWeeklyActivity(p,type);}));p.replaceChildren(box);return;}
 const q=document.createElement('p');q.textContent=(state.index+1)+' / '+count+' · '+item[en?1:0];box.append(q);
 const level=document.createElement('p');level.textContent=(en?['Easy','Medium','Hard','Very hard','Expert']:['سهل','متوسط','صعب','صعب جداً','شبه مستحيل'])[Math.floor(state.index/2)];box.append(level);
 const input=document.createElement('input');input.type='text';input.dir='auto';input.lang=en?'en':'ar';input.value=state.draft||'';input.addEventListener('input',()=>{state.draft=input.value;});input.setAttribute('aria-label',en?'Your answer':'إجابتك');input.placeholder=en?'Your answer':'اكتب إجابتك';input.disabled=state.checked;box.append(input);
 const normalize=x=>String(x).normalize('NFKC').trim().replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776)).toLowerCase().replace(/[أإآ]/g,'ا').replace(/[ً-ْ]/g,'').replace(/^(ال|a |an |the )/,'').trim();
 const check=()=>{if(state.checked||!input.value.trim())return;state.checked=true;state.correct=item.slice(2).some(answer=>normalize(input.value)===normalize(answer));if(state.correct)state.score++;renderWeeklyActivity(p,type);};
 const submit=button(en?'Check':'تحقق',check);submit.disabled=state.checked;box.append(submit);
 input.addEventListener('keydown',e=>{if(e.key==='Enter')check();});
 const reveal=button(en?'Show answer':'إظهار الحل',()=>{state.checked=true;state.correct=false;renderWeeklyActivity(p,type);});reveal.disabled=state.checked;box.append(reveal);
 if(state.checked){const out=document.createElement('p');out.setAttribute('role','status');out.textContent=(state.correct?(en?'Correct! ':'صحيح! '):(en?'Answer: ':'الإجابة: '))+item[en?3:2];box.append(out,button(en?'Next':'التالي',()=>{state.index++;state.draft='';state.checked=false;state.correct=false;renderWeeklyActivity(p,type);}));}
 p.replaceChildren(box);
}
function renderNewspaperRiddles(p){renderWeeklyActivity(p,'riddles');}
const englishPairs=[
 ['sky','Where clouds float','ship','A large vessel at sea'],
 ['book','A story with pages','bee','An insect that makes honey'],
 ['moon','Earth’s natural satellite','map','A drawing that shows places'],
 ['rain','Water falling from clouds','rose','A flower with thorns'],
 ['tree','A plant with a trunk','train','It runs on rails'],
 ['fish','An animal with gills','fork','A utensil with prongs'],
 ['star','A point of light in the night sky','snow','Frozen flakes falling from clouds'],
 ['door','An entrance with hinges','duck','A bird that quacks'],
 ['apple','A fruit used in cider','ant','A small insect that lives in a colony'],
 ['cat','A pet that purrs','clock','It tells time'],
 ['lamp','A light on a desk','leaf','A green part of a plant'],
 ['pen','It writes in ink','pear','A fruit with a narrow top and round base'],
 ['wind','Moving air','wolf','A wild canine that howls'],
 ['kite','It flies on a string','key','It opens a lock'],
 ['hat','You wear it on your head','horse','An animal you can ride in a saddle'],
 ['nest','A bird’s home','nose','You smell with it'],
 ['ice','Frozen water','ink','Liquid in a pen'],
 ['egg','It has a yolk','eye','You see with it'],
 ['boat','A small watercraft','bird','An animal with feathers'],
 ['sun','The star nearest Earth','sock','You wear it inside a shoe'],
 ['road','A path for cars','ring','Jewelry for a finger'],
 ['drum','You strike it to make a beat','dog','A pet that barks'],
 ['goat','A farm animal that bleats','grape','A fruit that grows in bunches'],
 ['hand','It has a palm and fingers','honey','Sweet food made by bees'],
 ['tent','A shelter for camping','tiger','A striped big cat'],
 ['bear','A large mammal that may hibernate','bread','A loaf from a bakery'],
 ['cloud','A mass of droplets in the sky','chair','A seat with a back'],
 ['fox','A wild canine with a bushy tail','frog','An amphibian that croaks'],
 ['lion','A big cat with a mane','lake','A body of water surrounded by land'],
 ['plane','A winged vehicle','piano','An instrument with black and white keys']
];
const pairLetters=s=>Array.from(s.normalize('NFC').toLowerCase().replace(/[^a-zء-غف-يٱ]/gu,''));
const pairKey=s=>pairLetters(s).join('').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي');
async function renderPair(panel){
 const en=language==='en', date=day(), section=document.createElement('section');
 section.className='cn-pair';
 section.textContent=en?'Loading…':'جارٍ التحميل…';
 panel.append(section);
 const offset=Math.floor((Date.parse(date)-Date.parse('2026-12-24'))/86400000);
 const cycle=n=>((offset%n)+n)%n;
 let data;
 if(en)data=englishPairs[cycle(englishPairs.length)];
 else try{
  const response=await fetch('/assets/castle-newspaper-30-days.json?v=20261213-content30-v1',{cache:'no-cache'});
  if(!response.ok)throw Error();
  const {days}=await response.json();
  const entry=days.find(d=>d.date===date)||days[(cycle(days.length)+11)%days.length];
  const {across:a,down:b}=entry.words;
  data=[a.answer,a.clue,b.answer,b.clue];
 }catch{
  section.textContent='تعذر تحميل التحدي. ';
  const retry=document.createElement('button');retry.textContent='إعادة المحاولة';
  retry.onclick=()=>showTab('pair');section.append(retry);return;
 }
 if(!section.isConnected)return;
 const [a,ac,b,bc]=data, words=[pairLetters(a),pairLetters(b)];
 const labels=en?['Across','Down']:['أفقي','عمودي'];
 section.replaceChildren();
 function add(tag,text,parent=section){
  const node=document.createElement(tag);node.textContent=text;parent.append(node);return node;
 }
 add('h3',en?'Two-Word Challenge':'تحدي الكلمتين');
 add('p',en?'Both words start in the gold square. Choose a clue to switch direction.':'تبدأ الكلمتان من المربع الذهبي. اختر التلميح لتغيير الاتجاه.');
 const clues=[ac,bc].map((text,i)=>add('button', (i?'↓ ':en?'→ ':'← ')+labels[i]+' · '+text));
 const grid=add('div','');grid.className='cn-pair-grid';grid.dir=en?'ltr':'rtl';
 grid.style.gridTemplateColumns='repeat('+words[0].length+',minmax(0,1fr))';
 grid.style.maxWidth=(words[0].length*54)+'px';
 let direction=0;
 const rows=[[],[]];
 const status=add('p','');status.setAttribute('role','status');
 const actions=add('div','');
 const check=add('button',en?'Check answers':'تحقق من الكلمتين',actions);
 const reset=add('button',en?'Clear':'مسح الإجابات',actions);
 function select(i){
  direction=i;
  clues.forEach((c,k)=>c.setAttribute('aria-pressed',String(k===i)));
 }
 words.forEach((letters,i)=>{
  letters.forEach((_,j)=>{
   if(i===1&&!j){rows[i].push(rows[0][0]);return;}
   const box=add('input','',grid);rows[i].push(box);
   box.autocomplete='off';box.spellcheck=false;box.maxLength=1;
   box.style.gridArea=(i?j+1:1)+' / '+(i?1:j+1);
   box.setAttribute('aria-label',j?labels[i]+' '+(j+1):(en?'Shared first letter':'الحرف الأول المشترك'));
   box.onfocus=()=>{if(j)select(i);box.select()};
   box.onclick=()=>box.select();
   box.oninput=e=>{
    if(e.isComposing)return;
    const letter=pairLetters(box.value)[0];
    box.value=letter||'';status.textContent='';
    if(letter)(rows[direction][j+1]||(direction===0?rows[1][1]:null))?.focus();
   };
   box.onkeydown=e=>{
    const delta={ArrowUp:[1,-1],ArrowDown:[1,1],ArrowRight:[0,en?1:-1],ArrowLeft:[0,en?-1:1]}[e.key];
    if(delta&&(!j||delta[0]===i)){
     e.preventDefault();select(delta[0]);rows[direction][j+delta[1]]?.focus();
    }else if(e.key==='Backspace'&&!box.value&&j){
     e.preventDefault();rows[i][j-1].focus();
    }else if(e.key==='Enter')check.click();
   };
  });
  clues[i].onclick=()=>{select(i);(rows[i].find(x=>!x.value)||rows[i][0]).focus()};
 });
 select(0);
 check.onclick=()=>{
  const missing=rows.flat().find(x=>!x.value);
  if(missing){status.textContent=en?'Fill every square.':'أكمل جميع الخانات.';missing.focus();return;}
  const ok=rows.every((row,i)=>pairKey(row.map(x=>x.value).join(''))===pairKey(words[i].join('')));
  status.textContent=ok?(en?'Well done! Both words are correct.':'أحسنت! الكلمتان صحيحتان.'):(en?'Check both clues and try again.':'راجع التلميحين وحاول مرة أخرى.');
  if(ok){check.disabled=true;rows.flat().forEach(x=>x.readOnly=true);}
 };
 reset.onclick=()=>{
  rows.flat().forEach(x=>{x.value='';x.readOnly=false});
  check.disabled=false;status.textContent='';select(0);rows[0][0].focus();
 };
}
function showTab(tab){tabButton(tab);const p=$('cnPanel');p.replaceChildren();p.removeAttribute('data-crossword-host');if(tab==='pair')renderPair(p);else if(tab==='news'){category='all';renderNews();}else if(tab==='crossword'){p.setAttribute('data-crossword-host','');}else if(tab==='differences')differences(p);else if(tab==='knowledge')knowledge(p);else if(tab==='riddles'){renderNewspaperRiddles(p);}else if(tab==='quiz'){renderWeeklyActivity(p,'quiz');}applyLanguage(p);window.dispatchEvent(new CustomEvent('sak:castle-tab-change',{detail:{tab}}));}
function scene(alt){
 const variant=Number(day().replace(/-/g,''))%3,sky=['#a9dbe5','#d8c9ed','#f4d6b8'][variant],grass=['#74aa71','#829ac0','#85ae8c'][variant],wall=['#d9c49b','#d7c5dc','#e5d1a5'][variant];
 const sun=alt?'':'<circle cx="260" cy="35" r="16" fill="#ffe48b"/>',cloud=alt?'':'<path d="M35 47 Q28 31 45 28 Q54 10 70 27 Q88 24 91 43Z" fill="#fff"/>',flag=alt?'':'<path d="M160 20 L160 4 L180 10 L160 15Z" fill="#e24b65"/>',door=alt?'#4b8a8d':'#6d3d29';
 const palm=alt?'<circle cx="282" cy="92" r="4" fill="#e5a34c"/><circle cx="292" cy="92" r="4" fill="#e5a34c"/>':'<circle cx="282" cy="92" r="4" fill="#e5a34c"/><circle cx="292" cy="92" r="4" fill="#e5a34c"/><circle cx="287" cy="84" r="4" fill="#e5a34c"/>';
 return '<svg class="cn-picture" viewBox="0 0 320 190" role="img" aria-label="مشهد القلعة"><rect width="320" height="190" fill="'+sky+'"/><rect y="130" width="320" height="60" fill="'+grass+'"/>'+sun+cloud+'<path d="M100 130 L100 72 L130 72 L130 48 L190 48 L190 72 L220 72 L220 130Z" fill="'+wall+'" stroke="#765e47" stroke-width="3"/><path d="M125 48 L160 25 L195 48Z" fill="#a95b50"/>'+flag+'<rect x="118" y="88" width="18" height="18" fill="#557c91"/><rect x="184" y="88" width="18" height="18" fill="#557c91"/><path d="M146 130 V104 Q160 88 174 104 V130Z" fill="'+door+'"/><path d="M277 133 L284 73" stroke="#704b2e" stroke-width="8"/><path d="M284 78 Q250 50 264 68 Q280 48 286 70 Q303 46 303 70 Q321 63 300 84Z" fill="#28784f"/>'+palm+'<path d="M0 160 Q65 145 115 163 T230 159 T320 161" fill="none" stroke="#e6d9a2" stroke-width="3"/></svg>';
}
// Image-pack integration trigger: install all 30 paired stages from the committed archive.
// Installer retry: synchronize with main before pushing extracted image assets.
function differences(panel){
 found=new Set();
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
   2:{width:768,height:1024,zones:[[215,150],[700,55],[380,580],[75,820],[690,920]]},
   3:{width:768,height:1024,zones:[[90,60],[680,100],[360,560],[620,450],[100,870]]},
   4:{width:765,height:1024,zones:[[240,40],[680,70],[680,180],[425,490],[100,850]]},
   5:{width:765,height:1024,zones:[[205,35],[670,90],[360,570],[650,530],[140,850]]},
   6:{width:765,height:1024,zones:[[65,115],[650,240],[330,570],[100,850],[75,400]]}
  };
  // Enable all 30 image pairs now. Days 7–30 use provisional click zones;
  // their exact answer coordinates can be refined in a later content pass.
  const issue=winterIssues[dateKey];
  const puzzle=issue?{width:623,height:623,zones:issue.zones}:puzzleSets[assetDay]||{width:768,height:1024,zones:[[400,130],[570,130],[200,500],[500,700],[650,850]]};
  const dayFolder=String(assetDay).padStart(2,'0');
  const imagePair=issue?[issue.image,issue.image]:['/assets/five-differences/day_'+dayFolder+'/original.jpg','/assets/five-differences/day_'+dayFolder+'/differences.jpg'];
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
  // Use a single download. The five clipped colour changes share the tap coordinates.
  function scene(isRight){
   const changes=issue && isRight ?
    '<defs><clipPath id="winterSpots">'+zonesMarkup()+'</clipPath></defs>'+
    '<g clip-path="url(#winterSpots)"><image href="'+issue.image+'" width="623" height="623" style="filter:hue-rotate(145deg) saturate(1.6)"/></g>' : '';
   function zonesMarkup(){return puzzle.zones.map(([x,y,r])=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'"/>').join('');}
   return '<svg class="cn-picture" viewBox="0 0 '+puzzle.width+' '+puzzle.height+'" role="img" aria-label="'+(language==='ar'?'مشهد الفروقات الخمس':'Five differences scene')+'">'+
    '<image href="'+imagePair[isRight?1:0]+'" x="0" y="0" width="'+puzzle.width+'" height="'+puzzle.height+'" preserveAspectRatio="none"/>'+
    changes+'</svg>';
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
 if(!issue)detectDifferenceZones();
 const storageKey='sakaker-anime-differences-'+dateKey;
 function paintFound(idx){
  if(svg.querySelector('[data-difference="'+idx+'"]'))return;
  const mark=document.createElementNS('http://www.w3.org/2000/svg','circle');
  mark.setAttribute('cx',zones[idx][0]);mark.setAttribute('cy',zones[idx][1]);mark.setAttribute('r',issue?zones[idx][2]+4:'28');
  mark.setAttribute('fill','#ffdf5e44');mark.setAttribute('stroke','#ffdf5e');mark.setAttribute('stroke-width','6');
  mark.setAttribute('pointer-events','none');mark.setAttribute('data-difference',String(idx));svg.appendChild(mark);
 }
 function refreshProgress(){
  out.textContent=found.size===5?(language==='ar'?'رائع! اكتشفت الفروقات الخمس كلها.':'Excellent! You found all five differences.'):(language==='ar'?'تم العثور على '+found.size+' من 5':'Found '+found.size+' of 5');
  progress.firstElementChild.style.width=(found.size/5*100)+'%';
  if(found.size===5)out.classList.add('cn-difference-complete');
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
  if(!rect.width||!rect.height)return;
  const x=Math.max(0,Math.min(puzzle.width,(e.clientX-rect.left)/rect.width*puzzle.width));
  const y=Math.max(0,Math.min(puzzle.height,(e.clientY-rect.top)/rect.height*puzzle.height));
  let idx=-1,dist=Infinity;
  zones.forEach((point,i)=>{const d=Math.hypot(x-point[0],y-point[1]);if(d<dist){dist=d;idx=i;}});
  const hitRadius=issue?zones[idx][2]+16:Math.max(88,Math.min(124,Math.round(puzzle.width*.16)));
  if(idx>=0&&dist<=hitRadius&&!found.has(idx)){
   found.add(idx);paintFound(idx);
   try{localStorage.setItem(storageKey,JSON.stringify(Array.from(found)));}catch(_){}
   refreshProgress();
  }
 });
 const meta=document.createElement('div');meta.className='cn-meta';meta.textContent=issue?dateKey:language==='ar'?'الأسبوع '+campaignDay+' من 30 • الصور 30 من 30 • '+dateKey:'Week '+campaignDay+' of 30 • 30 of 30 image pairs • '+dateKey;w.appendChild(meta);
 panel.appendChild(w);
}
const signs=['الحمل','الثور','الجوزاء','السرطان','الأسد','العذراء','الميزان','العقرب','القوس','الجدي','الدلو','الحوت'];
const knowledgeFacts=[["ضوء الشمس يصل إلى الأرض في نحو ثماني دقائق.","Sunlight reaches Earth in about eight minutes.","https://science.nasa.gov/sun/"],["للمريخ قمران هما فوبوس وديموس.","Mars has two moons, Phobos and Deimos.","https://science.nasa.gov/mars/moons/"],["المحيط يغطي أكثر من 70% من سطح الأرض.","The ocean covers more than 70% of Earth's surface.","https://oceanservice.noaa.gov/facts/oceanwater.html"],["الأخطبوط له ثلاثة قلوب.","An octopus has three hearts.","https://ocean.si.edu/ocean-life/invertebrates/octopuses"],["الذهب عنصر رمزه الكيميائي Au.","Gold is a chemical element with the symbol Au.","https://www.rsc.org/periodic-table/element/79/gold"],["الصوت لا ينتقل في الفراغ.","Sound cannot travel through a vacuum.","https://www.britannica.com/science/sound-physics"],["أكبر كواكب المجموعة الشمسية هو المشتري.","Jupiter is the largest planet in our solar system.","https://science.nasa.gov/jupiter/"],["تتكون جزيئات الماء من ذرتي هيدروجين وذرة أكسجين.","Water molecules contain two hydrogen atoms and one oxygen atom.","https://www.usgs.gov/special-topics/water-science-school"],["ابتكر تيم بيرنرز لي شبكة الويب العالمية عام 1989.","Tim Berners-Lee invented the World Wide Web in 1989.","https://home.cern/science/computing/birth-web"],["القارة القطبية الجنوبية هي أبرد قارات الأرض.","Antarctica is Earth's coldest continent.","https://www.bas.ac.uk/about/antarctica/"],["تستخدم النباتات الضوء في عملية البناء الضوئي.","Plants use light in photosynthesis.","https://www.britannica.com/science/photosynthesis"],["تدور الأرض حول محورها مرة كل نحو 24 ساعة.","Earth rotates on its axis roughly once every 24 hours.","https://science.nasa.gov/earth/"],["الزهرة أكثر كواكب المجموعة الشمسية حرارة.","Venus is the hottest planet in our solar system.","https://science.nasa.gov/venus/"],["زحل ليس الكوكب الوحيد الذي يمتلك حلقات.","Saturn is not the only planet with rings.","https://science.nasa.gov/saturn/"],["الهيليوم ثاني أخف عنصر كيميائي.","Helium is the second-lightest chemical element.","https://www.rsc.org/periodic-table/element/2/helium"],["تحدث المد والجزر أساساً بفعل جاذبية القمر والشمس.","Tides are caused primarily by the gravity of the Moon and Sun.","https://oceanservice.noaa.gov/education/tutorial_tides/"],["الخفافيش هي الثدييات الوحيدة القادرة على الطيران المستمر بقوة عضلاتها.","Bats are the only mammals capable of sustained powered flight.","https://www.britannica.com/animal/bat-mammal"],["يتكون معظم الغلاف الجوي للأرض من النيتروجين.","Most of Earth's atmosphere is nitrogen.","https://science.nasa.gov/earth/"],["عطارد أقرب الكواكب إلى الشمس.","Mercury is the closest planet to the Sun.","https://science.nasa.gov/mercury/"],["تأسست منظمة اليونسكو عام 1945.","UNESCO was founded in 1945.","https://www.unesco.org/en"],["الكربون هو العنصر الأساسي في المركبات العضوية.","Carbon is the central element in organic compounds.","https://www.rsc.org/periodic-table/element/6/carbon"],["القمر لا يصدر ضوءه المرئي بنفسه بل يعكس ضوء الشمس.","The Moon shines by reflecting sunlight.","https://science.nasa.gov/moon/"],["يحتوي جسم الإنسان البالغ عادة على 206 عظام.","The adult human skeleton typically has 206 bones.","https://www.britannica.com/science/human-skeleton"],["تبلغ سرعة الضوء في الفراغ 299792458 متراً في الثانية.","The speed of light in vacuum is 299,792,458 metres per second.","https://www.bipm.org/en/measurement-units/si-defining-constants"],["نبتون أبعد الكواكب الثمانية عن الشمس.","Neptune is the farthest of the eight planets from the Sun.","https://science.nasa.gov/neptune/"],["أورانوس يدور حول محور شديد الميل.","Uranus rotates on a highly tilted axis.","https://science.nasa.gov/uranus/"],["الشمس نجم وليست كوكباً.","The Sun is a star, not a planet.","https://science.nasa.gov/sun/"],["تقع المجموعة الشمسية في مجرة درب التبانة.","Our solar system lies in the Milky Way galaxy.","https://science.nasa.gov/solar-system/"],["السنة الضوئية وحدة مسافة وليست وحدة زمن.","A light-year measures distance, not time.","https://science.nasa.gov/universe/"],["رمز الحديد الكيميائي Fe.","The chemical symbol for iron is Fe.","https://www.rsc.org/periodic-table/element/26/iron"],["رمز الفضة الكيميائي Ag.","The chemical symbol for silver is Ag.","https://www.rsc.org/periodic-table/element/47/silver"],["الأكسجين عدده الذري ثمانية.","Oxygen has atomic number eight.","https://www.rsc.org/periodic-table/element/8/oxygen"],["الماس والغرافيت صورتان مختلفتان من الكربون.","Diamond and graphite are different forms of carbon.","https://www.rsc.org/periodic-table/element/6/carbon"],["تبلغ درجة تجمد الماء النقي صفر مئوية عند الضغط الجوي المعتاد.","Pure water freezes at zero degrees Celsius at standard atmospheric pressure.","https://www.usgs.gov/special-topics/water-science-school"],["تتحرك الصفائح التكتونية ببطء فوق باطن الأرض.","Tectonic plates move slowly over Earth's interior.","https://www.usgs.gov/programs/earthquake-hazards"],["تقيس أجهزة قياس الزلازل حركة الأرض.","Seismometers measure ground motion.","https://www.usgs.gov/programs/earthquake-hazards"],["أكبر محيطات الأرض هو المحيط الهادئ.","The Pacific is Earth's largest ocean.","https://oceanservice.noaa.gov/facts/biggestocean.html"],["الشعاب المرجانية تبنيها حيوانات صغيرة تسمى البوليبات.","Coral reefs are built by tiny animals called polyps.","https://oceanservice.noaa.gov/education/tutorial_corals/"],["الحيتان ثدييات تتنفس الهواء.","Whales are air-breathing mammals.","https://www.fisheries.noaa.gov/"],["تستخدم الدلافين تحديد الموقع بالصدى.","Dolphins use echolocation.","https://www.fisheries.noaa.gov/"],["الطيور تمتلك ريشاً يميزها عن سائر الحيوانات الحية.","Feathers distinguish birds from other living animals.","https://www.britannica.com/animal/bird-animal"],["تتحول اليرقة إلى فراشة عبر طور العذراء.","A caterpillar becomes a butterfly through a pupal stage.","https://www.britannica.com/animal/butterfly-insect"],["تأسست الأمم المتحدة عام 1945.","The United Nations was founded in 1945.","https://www.un.org/en/about-us/history-of-the-un"],["اعتمد الإعلان العالمي لحقوق الإنسان عام 1948.","The Universal Declaration of Human Rights was adopted in 1948.","https://www.un.org/en/about-us/universal-declaration-of-human-rights"],["تأسس CERN عام 1954.","CERN was founded in 1954.","https://home.cern/about"],["أُطلق أول قمر صناعي سبوتنيك 1 عام 1957.","Sputnik 1, the first artificial satellite, launched in 1957.","https://www.nasa.gov/history/"],["هبطت أبولو 11 على القمر عام 1969.","Apollo 11 landed on the Moon in 1969.","https://www.nasa.gov/mission/apollo-11/"],["أُطلق تلسكوب جيمس ويب الفضائي عام 2021.","The James Webb Space Telescope launched in 2021.","https://science.nasa.gov/mission/webb/"]];
const weeklyKnowledge={"week": "2026-12-24", "facts": [["نبتون أبعد الكواكب الثمانية عن الشمس.", "Neptune is the farthest of the eight planets from the Sun.", "https://science.nasa.gov/neptune/"], ["أورانوس يدور حول محور شديد الميل.", "Uranus rotates on a highly tilted axis.", "https://science.nasa.gov/uranus/"], ["الشمس نجم وليست كوكباً.", "The Sun is a star, not a planet.", "https://science.nasa.gov/sun/"], ["تقع المجموعة الشمسية في مجرة درب التبانة.", "Our solar system lies in the Milky Way galaxy.", "https://science.nasa.gov/solar-system/"], ["السنة الضوئية وحدة مسافة وليست وحدة زمن.", "A light-year measures distance, not time.", "https://science.nasa.gov/universe/"], ["رمز الحديد الكيميائي Fe.", "The chemical symbol for iron is Fe.", "https://www.rsc.org/periodic-table/element/26/iron"], ["رمز الفضة الكيميائي Ag.", "The chemical symbol for silver is Ag.", "https://www.rsc.org/periodic-table/element/47/silver"], ["الأكسجين عدده الذري ثمانية.", "Oxygen has atomic number eight.", "https://www.rsc.org/periodic-table/element/8/oxygen"], ["الماس والغرافيت صورتان مختلفتان من الكربون.", "Diamond and graphite are different forms of carbon.", "https://www.rsc.org/periodic-table/element/6/carbon"], ["تبلغ درجة تجمد الماء النقي صفر مئوية عند الضغط الجوي المعتاد.", "Pure water freezes at zero degrees Celsius at standard atmospheric pressure.", "https://www.usgs.gov/special-topics/water-science-school"], ["تتحرك الصفائح التكتونية ببطء فوق باطن الأرض.", "Tectonic plates move slowly over Earth's interior.", "https://www.usgs.gov/programs/earthquake-hazards"], ["تقيس أجهزة قياس الزلازل حركة الأرض.", "Seismometers measure ground motion.", "https://www.usgs.gov/programs/earthquake-hazards"]]};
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
  const fact=winterIssues[date.toISOString().slice(0,10)]?.facts[i] ?? (weeklyKnowledge?.week===date.toISOString().slice(0,10)?weeklyKnowledge.facts[i]:knowledgeFacts[(start+i)%knowledgeFacts.length]);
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
   if(launcher.getAttribute('aria-label')!==label)launcher.setAttribute('aria-label',label);
   if(launcher.title!==label)launcher.title=label;
  }
 };
 new MutationObserver(m=>{
  let shouldMount=false;
  for(const x of m){
   for(const n of x.addedNodes){
    if(n.nodeType!==Node.ELEMENT_NODE)continue;
    if(n.id==='sakakerAllIconsDock'||n.id==='sakCastleNewspaperLauncher'||n.querySelector?.('#sakakerAllIconsDock'))shouldMount=true;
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