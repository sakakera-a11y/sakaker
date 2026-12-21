(()=>{'use strict';
if(window.__sakAgeCalculatorLoaded)return;window.__sakAgeCalculatorLoaded=true;
const css=`
/* Calculator is launched from Castle Index only, not shown in homepage cards. */
body:not(.locked) .cards #sakAgeCard{display:none!important;visibility:hidden!important;pointer-events:none!important}
#sakAgeCard{cursor:pointer}
#sakAgeCard .icon-svg{font-size:31px;line-height:1.2}
#sakAgeOverlay{position:fixed;inset:0;z-index:2147483000;background:rgba(0,8,12,.82);backdrop-filter:blur(9px);display:none;align-items:center;justify-content:center;padding:14px;box-sizing:border-box}
#sakAgeOverlay.open{display:flex}
#sakAgeDialog{position:relative;width:min(100%,460px);max-height:90dvh;overflow:auto;box-sizing:border-box;padding:25px 20px 22px;border:1px solid rgba(91,236,208,.55);border-radius:22px;background:linear-gradient(145deg,#102b2a,#071719 72%);color:#f5fffc;box-shadow:0 0 35px rgba(0,220,180,.2),inset 0 0 24px rgba(255,255,255,.035);text-align:center;font-family:inherit}
#sakAgeDialog h2{margin:0 38px 8px;color:#9fffe4;font-size:23px}
#sakAgeDialog .sakAgeIntro{margin:0 0 19px;color:#d1e9e3;font-size:14px}
#sakAgeClose{position:absolute;top:10px;inset-inline-end:12px;width:35px;height:35px;border:1px solid #548b80;border-radius:50%;background:#143735;color:#fff;font-size:22px;cursor:pointer}
#sakAgeDialog label{display:block;text-align:start;margin:0 0 8px;color:#dffbf3;font-size:14px}
#sakAgeDate{width:100%;box-sizing:border-box;padding:13px;border:1px solid #5aa998;border-radius:12px;background:#f6fffc;color:#102522;font-size:17px}
#sakAgeResult{display:none;margin-top:17px;text-align:start}
#sakAgeResult.show{display:block}
#sakAgeYears{padding:14px 10px;text-align:center;border:1px solid rgba(128,255,220,.35);border-radius:15px;background:rgba(20,110,91,.2);color:#baffdf;font-size:22px;font-weight:800}
#sakAgeDetails{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:11px}
#sakAgeDetails>div{padding:11px 8px;border-radius:12px;background:rgba(255,255,255,.065);border:1px solid rgba(255,255,255,.1);font-size:13px;line-height:1.7}
#sakAgeDetails strong{display:block;color:#ffe39a;font-size:15px}
#sakAgeError{min-height:20px;margin-top:9px;color:#ffb7a9;font-size:13px}
@media(max-width:380px){#sakAgeDialog{padding:22px 14px 18px}#sakAgeDialog h2{font-size:20px}}
`;
const style=document.createElement('style');style.textContent=css;document.head.appendChild(style);
const t=(ar,en)=>document.documentElement.lang==='en'?en:ar;
const cards=document.querySelector('.cards');if(!cards)return;
const card=document.createElement('div');card.className='icon-card';card.id='sakAgeCard';card.dataset.sakIndexOnly='1';card.setAttribute('role','button');card.tabIndex=0;
card.innerHTML='<div class="icon-svg" aria-hidden="true">🎂</div><div class="icon-label">حاسبة العمر</div><div class="sub">العمر والبرج وعيد الميلاد</div>';
cards.appendChild(card);
const overlay=document.createElement('div');overlay.id='sakAgeOverlay';overlay.innerHTML=`
<section id="sakAgeDialog" role="dialog" aria-modal="true" aria-labelledby="sakAgeTitle">
<button id="sakAgeClose" type="button" aria-label="إغلاق">×</button>
<h2 id="sakAgeTitle">🎂 حاسبة العمر</h2>
<p class="sakAgeIntro" id="sakAgeIntro">أدخل تاريخ ميلادك لمعرفة عمرك وبرجك وموعد عيد ميلادك القادم</p>
<label id="sakAgeLabel" for="sakAgeDate">تاريخ الميلاد</label>
<input id="sakAgeDate" type="date" max="">
<div id="sakAgeError" role="status" aria-live="polite"></div>
<div id="sakAgeResult">
<div id="sakAgeYears"></div>
<div id="sakAgeDetails">
<div><span id="sakAgeBornLabel">يوم الميلاد</span><strong id="sakAgeBorn"></strong></div>
<div><span id="sakAgeZodiacLabel">البرج</span><strong id="sakAgeZodiac"></strong></div>
<div><span id="sakAgeElementLabel">العنصر</span><strong id="sakAgeElement"></strong></div>
<div><span id="sakAgeNextLabel">عيد الميلاد القادم</span><strong id="sakAgeNext"></strong></div>
<div><span id="sakAgeRemainLabel">المتبقي على عيد الميلاد</span><strong id="sakAgeRemain"></strong></div>
</div></div></section>`;
document.body.appendChild(overlay);
const $=id=>document.getElementById(id),input=$('sakAgeDate'),result=$('sakAgeResult');
const weekdaysAr=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'],weekdaysEn=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const signs=[['الدلو','Aquarius',1,20,'هوائي','Air'],['الحوت','Pisces',2,19,'مائي','Water'],['الحمل','Aries',3,21,'ناري','Fire'],['الثور','Taurus',4,20,'ترابي','Earth'],['الجوزاء','Gemini',5,21,'هوائي','Air'],['السرطان','Cancer',6,21,'مائي','Water'],['الأسد','Leo',7,23,'ناري','Fire'],['العذراء','Virgo',8,23,'ترابي','Earth'],['الميزان','Libra',9,23,'هوائي','Air'],['العقرب','Scorpio',10,23,'مائي','Water'],['القوس','Sagittarius',11,22,'ناري','Fire'],['الجدي','Capricorn',12,22,'ترابي','Earth']];
function zodiac(m,d){let s=signs[signs.length-1];for(const item of signs){if(m>item[2]||(m===item[2]&&d>=item[3]))s=item;}return s}
function dateAt(y,m,d){const x=new Date(y,m-1,d);if(x.getMonth()!==m-1)x.setDate(0);return x}
function ageParts(b,today){let y=today.getFullYear()-b.getFullYear(),m=today.getMonth()-b.getMonth(),d=today.getDate()-b.getDate();if(d<0){m--;const prev=dateAt(today.getFullYear(),today.getMonth(),0);d+=prev.getDate()}if(m<0){y--;m+=12}return {y,m,d}}
function formatDate(d){return new Intl.DateTimeFormat(document.documentElement.lang==='en'?'en-US':'ar-SA-u-ca-gregory',{day:'numeric',month:'long',year:'numeric'}).format(d)}
function calculate(){const val=input.value;if(!val){result.classList.remove('show');$('sakAgeError').textContent='';return}
const [y,m,d]=val.split('-').map(Number),birth=dateAt(y,m,d),today=new Date();today.setHours(0,0,0,0);
if(birth>today||birth.getFullYear()!==y||birth.getMonth()!==m-1||birth.getDate()!==d){result.classList.remove('show');$('sakAgeError').textContent=t('يرجى إدخال تاريخ ميلاد صحيح في الماضي.','Please enter a valid date in the past.');return}
$('sakAgeError').textContent='';const a=ageParts(birth,today);
$('sakAgeYears').textContent=t(`عمرك ${a.y} سنة و${a.m} شهر و${a.d} يوم`,`You are ${a.y} years, ${a.m} months and ${a.d} days old`);
$('sakAgeBorn').textContent=(document.documentElement.lang==='en'?weekdaysEn:weekdaysAr)[birth.getDay()];
const sign=zodiac(m,d);$('sakAgeZodiac').textContent=t(sign[0],sign[1]);$('sakAgeElement').textContent=t(sign[4],sign[5]);
let next=dateAt(today.getFullYear(),m,d);if(next<=today)next=dateAt(today.getFullYear()+1,m,d);
const days=Math.round((next-today)/86400000);
$('sakAgeNext').textContent=formatDate(next);$('sakAgeRemain').textContent=t(`${days} يوم`,`${days} days`);result.classList.add('show')}
function language(){const en=document.documentElement.lang==='en';card.querySelector('.icon-label').textContent=t('حاسبة العمر','Age Calculator');card.querySelector('.sub').textContent=t('العمر والبرج وعيد الميلاد','Age, zodiac & birthday');$('sakAgeTitle').textContent=t('🎂 حاسبة العمر','🎂 Age Calculator');$('sakAgeIntro').textContent=t('أدخل تاريخ ميلادك لمعرفة عمرك وبرجك وموعد عيد ميلادك القادم','Enter your birth date to see your age, zodiac sign and next birthday');$('sakAgeLabel').textContent=t('تاريخ الميلاد','Date of birth');$('sakAgeBornLabel').textContent=t('يوم الميلاد','Day born');$('sakAgeZodiacLabel').textContent=t('البرج','Zodiac sign');$('sakAgeElementLabel').textContent=t('العنصر','Element');$('sakAgeNextLabel').textContent=t('عيد الميلاد القادم','Next birthday');$('sakAgeRemainLabel').textContent=t('المتبقي على عيد الميلاد','Time until birthday');$('sakAgeClose').setAttribute('aria-label',t('إغلاق','Close'));if(input.value)calculate()}
function open(){input.max=new Date().toISOString().slice(0,10);overlay.classList.add('open');document.body.style.overflow='hidden';setTimeout(()=>input.focus(),40)}
function close(){overlay.classList.remove('open');document.body.style.overflow=''}
card.addEventListener('click',open);card.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}});
$('sakAgeClose').addEventListener('click',close);overlay.addEventListener('click',e=>{if(e.target===overlay)close()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&overlay.classList.contains('open'))close()});input.addEventListener('change',calculate);
new MutationObserver(language).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});language();
})();