/* SAKAKER World Riddles — 50 progressive questions */
(()=>{'use strict';
if(window.__sakWorldRiddles50)return;window.__sakWorldRiddles50=true;
const Q=[
['سهل','ما عاصمة اليابان؟','مدينة تبدأ بحرف ط.','طوكيو','طوكيو|tokyo'],
['سهل','ما الكوكب المعروف بالكوكب الأحمر؟','اسمه مرتبط بلون الصدأ.','المريخ','المريخ|mars'],
['سهل','ما أكبر محيط على الأرض؟','يفصل آسيا عن الأمريكتين.','المحيط الهادئ','المحيط الهادئ|الهادئ|المحيط الهادي|pacific'],
['سهل','كم عدد قارات العالم في التقسيم الشائع؟','أكثر من ست وأقل من ثمان.','سبع قارات','سبع|سبعة|7|سبع قارات'],
['سهل','ما الحيوان الملقب بسفينة الصحراء؟','يتحمل العطش والسير في الرمال.','الجمل','الجمل|camel'],
['سهل','ما الغاز الذي تمتصه النباتات للبناء الضوئي؟','رمزه CO2.','ثاني أكسيد الكربون','ثاني أكسيد الكربون|co2'],
['سهل','في أي دولة تقع أهرامات الجيزة؟','يمر بها نهر النيل.','مصر','مصر|egypt'],
['سهل','ما أقرب نجم إلى الأرض؟','نراه نهاراً.','الشمس','الشمس|sun'],
['سهل','ما اللغة الرسمية في البرازيل؟','ليست الإسبانية.','البرتغالية','البرتغالية|portuguese'],
['سهل','كم ضلعاً للمثلث؟','أقل من أربعة.','ثلاثة','ثلاثة|ثلاث|3'],
['سهل','ما أكبر حيوان معروف؟','ثديي بحري ضخم.','الحوت الأزرق','الحوت الأزرق|الحوت الازرق|blue whale'],
['سهل','ما العملة الرسمية في السعودية؟','تُقسم إلى هللات.','الريال السعودي','الريال السعودي|ريال سعودي|الريال'],
['سهل','ما العضو الذي يضخ الدم في الجسم؟','يقع في الصدر.','القلب','القلب|heart'],
['سهل','ما البحر الذي يفصل الجزيرة العربية عن أفريقيا؟','اسمه مرتبط بلون.','البحر الأحمر','البحر الأحمر|البحر الاحمر|red sea'],
['سهل','ما الجهاز الذي يقيس درجة الحرارة؟','يستخدم في الطقس والطب.','مقياس الحرارة','مقياس الحرارة|الترمومتر|ميزان الحرارة|thermometer'],
['متوسط','ما عاصمة أستراليا؟','ليست سيدني ولا ملبورن.','كانبرا','كانبرا|كانبيرا|canberra'],
['متوسط','ما المضيق الواصل بين المتوسط والأطلسي؟','بين المغرب وإسبانيا.','مضيق جبل طارق','مضيق جبل طارق|جبل طارق|gibraltar'],
['متوسط','ما العنصر الذي رمزه Fe؟','معدن يدخل في صناعة الفولاذ.','الحديد','الحديد|iron'],
['متوسط','في أي عام انتهت الحرب العالمية الثانية؟','في منتصف أربعينيات القرن العشرين.','1945','1945|١٩٤٥'],
['متوسط','ما أطول نهر في أوروبا؟','يجري في روسيا.','نهر الفولغا','نهر الفولغا|الفولغا|volga'],
['متوسط','في أي دولة تقع ماتشو بيتشو؟','في أمريكا الجنوبية.','بيرو','بيرو|peru'],
['متوسط','ما العملية التي يتحول فيها الماء إلى بخار؟','تحدث عند التسخين.','التبخر','التبخر|تبخر|evaporation'],
['متوسط','من رسم لوحة الموناليزا؟','فنان إيطالي من عصر النهضة.','ليوناردو دا فينشي','ليوناردو دا فينشي|ليوناردو|دافنشي|da vinci'],
['متوسط','ما عاصمة كندا؟','ليست تورونتو ولا مونتريال.','أوتاوا','أوتاوا|ottawa'],
['متوسط','ما أكبر صحراء حارة في العالم؟','تقع في شمال أفريقيا.','الصحراء الكبرى','الصحراء الكبرى|الصحراء الكبرى|sahara'],
['متوسط','ما الطبقة التي تحمي الأرض من معظم الأشعة فوق البنفسجية؟','توجد في الستراتوسفير.','طبقة الأوزون','طبقة الأوزون|الأوزون|الاوزون|ozone'],
['متوسط','كم عدد عظام الإنسان البالغ عادة؟','العدد يقارب مئتين.','206','206|٢٠٦|مئتان وست'],
['متوسط','في أي دولة يقع برج بيزا المائل؟','عاصمتها روما.','إيطاليا','إيطاليا|ايطاليا|italy'],
['متوسط','ما أكبر أقمار زحل؟','له غلاف جوي كثيف.','تيتان','تيتان|titan'],
['متوسط','من وضع قوانين الحركة الثلاثة؟','عالم إنجليزي ارتبط اسمه بالجاذبية.','إسحاق نيوتن','إسحاق نيوتن|اسحاق نيوتن|نيوتن|newton'],
['صعب','ما عاصمة منغوليا؟','تبدأ بأولان.','أولان باتور','أولان باتور|اولان باتور|ulaanbaatar|ulan bator'],
['صعب','ما أعمق نقطة معروفة في المحيطات؟','تقع في خندق ماريانا.','تشالنجر ديب','تشالنجر ديب|تشالنجر|challenger deep'],
['صعب','ما العنصر الذي عدده الذري 79؟','رمزه Au.','الذهب','الذهب|au|gold'],
['صعب','ما المعاهدة التي أنهت الحرب العالمية الأولى مع ألمانيا؟','وُقعت عام 1919 في قصر فرنسي.','معاهدة فرساي','معاهدة فرساي|فرساي|versailles'],
['صعب','ما الدولة التي تضم إقليم ترانسلفانيا؟','عاصمتها بوخارست.','رومانيا','رومانيا|romania'],
['صعب','ما أقرب مجرة حلزونية كبيرة إلى درب التبانة؟','تُعرف أيضاً بالمرأة المسلسلة.','أندروميدا','أندروميدا|اندروميدا|المرأة المسلسلة|andromeda'],
['صعب','ما وحدة قياس شدة التيار الكهربائي؟','سميت باسم عالم فرنسي.','الأمبير','الأمبير|امبير|ampere|amp'],
['صعب','أي حضارة طورت الكتابة المسمارية في بلاد الرافدين؟','ارتبطت بأوروك وأور.','الحضارة السومرية','السومرية|الحضارة السومرية|السومريون|sumerian'],
['صعب','ما البحر الذي لا تحده سواحل برية ويقع في الأطلسي؟','يشتهر بأعشاب طافية.','بحر سارجاسو','بحر سارجاسو|سارجاسو|sargasso'],
['صعب','من العالم المرتبط بتأسيس علم الجبر؟','اسمه أصل كلمة algorithm.','الخوارزمي','الخوارزمي|محمد بن موسى الخوارزمي|al khwarizmi'],
['صعب','ما أكبر قمر في المجموعة الشمسية؟','يدور حول المشتري.','غانيميد','غانيميد|جانيميد|ganymede'],
['صعب','ما الدولة التي كانت تُعرف قديماً ببلاد فارس؟','عاصمتها طهران.','إيران','إيران|ايران|iran'],
['صعب','ما الظاهرة التي ينحني فيها الضوء عند انتقاله بين وسطين؟','تجعل القلم يبدو منكسراً في الماء.','انكسار الضوء','انكسار الضوء|الانكسار|refraction'],
['صعب','من مؤلف كتاب المقدمة؟','مؤرخ وفيلسوف من القرن الرابع عشر.','ابن خلدون','ابن خلدون|ibn khaldun'],
['صعب','ما اسم الحالة التي تجتمع فيها حالات الماء الثلاث؟','صلب وسائل وغاز معاً.','النقطة الثلاثية','النقطة الثلاثية|النقطة الثلاثية للماء|triple point'],
['صعب','ما أكبر هضبة مرتفعة في العالم؟','تقع في آسيا وتسمى سقف العالم.','هضبة التبت','هضبة التبت|التبت|tibetan plateau|tibet'],
['صعب','ما المعادلة التي تربط الطاقة بالكتلة في النسبية؟','تتضمن مربع سرعة الضوء.','E=mc²','e=mc2|e=mc^2|معادلة اينشتاين|معادلة أينشتاين'],
['صعب','ما المضيق الذي يفصل آسيا عن أمريكا الشمالية؟','بين روسيا وألاسكا.','مضيق بيرينغ','مضيق بيرينغ|بيرينغ|بيرنج|bering'],
['صعب','ما أول عنصر في الجدول الدوري؟','رمزه H.','الهيدروجين','الهيدروجين|hydrogen'],
['صعب','من صاغ مبدأ عدم اليقين في ميكانيكا الكم؟','فيزيائي ألماني.','فيرنر هايزنبرغ','فيرنر هايزنبرغ|هايزنبرغ|هايزنبرج|heisenberg']
];
const norm=s=>String(s||'').toLowerCase().replace(/[ًٌٍَُِّْـ]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
let i=0,score=0,done=new Set(),modal,inp,fb,ans,launcher;
const en=()=>String(document.documentElement.lang||'ar').toLowerCase().startsWith('en');
const T=()=>en()?{title:'World Riddles',close:'Close',q:'Question',of:'of',check:'Check',show:'Show answer',next:'Next →',prev:'← Previous',hint:'Hint',placeholder:'Type your answer',score:'Score',right:'Correct! Well done.',wrong:'Not quite. Try again.',answer:'Correct answer:'}:{title:'ألغاز من حول العالم',close:'إغلاق',q:'السؤال',of:'من',check:'تحقق',show:'إظهار الإجابة',next:'التالي ←',prev:'→ السابق',hint:'تلميح',placeholder:'اكتب إجابتك هنا',score:'النتيجة',right:'إجابة صحيحة! أحسنت.',wrong:'ليست الإجابة الصحيحة. حاول مرة أخرى.',answer:'الإجابة الصحيحة:'};
function ensure(){
 const d=document.getElementById('sakakerAllIconsDock');if(!d)return;
// Create a standalone 50-question launcher; do not reuse the legacy card.
 const legacy=document.getElementById('visitorPostsCard');
 launcher=document.getElementById('sakakerWorldRiddlesLauncher');
 if(!launcher){
   launcher=document.createElement('button');
   launcher.id='sakakerWorldRiddlesLauncher';
   d.appendChild(launcher);
 }
 // Remove the obsolete card wrapper entirely, without touching the new launcher.
 if(legacy && legacy!==launcher){
   const legacyTile=legacy.closest('.icon-card,.sakaker-utility-slot')||legacy;
   if(legacyTile!==launcher && !legacyTile.contains(launcher)) legacyTile.remove();
 }
 launcher.id='sakakerWorldRiddlesLauncher';
 launcher.classList.remove('sakaker-utility-slot');
 launcher.classList.add('sakaker-world-riddles-launcher');
 launcher.innerHTML='<span class="swr-icon">🧩</span><span class="swr-label"></span>';
 launcher.removeAttribute('onclick');
 launcher.setAttribute('role','button');
 launcher.setAttribute('aria-haspopup','dialog');
 launcher.setAttribute('tabindex','0');
 launcher.innerHTML='<span class="swr-icon">🧩</span><span class="swr-label"></span>';
 launcher.onclick=open;
 launcher.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open();}};
 launcher.querySelector('.swr-label').textContent=en()?'50 Riddles':'ألغاز 50 سؤالاً';launcher.title=T().title;
 if(!document.getElementById('swrStyle')){let st=document.createElement('style');st.id='swrStyle';st.textContent='html body #sakakerAllIconsDock #sakakerWorldRiddlesLauncher{position:relative!important;inset:auto!important;flex:0 0 58px!important;width:58px!important;height:58px!important;min-width:58px!important;min-height:58px!important;max-width:58px!important;max-height:58px!important;margin:0!important;padding:2px!important;border:0!important;background:transparent!important;color:#baf6df!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:0!important;box-shadow:none!important;font:700 9px/1.2 Tajawal,Tahoma,Arial,sans-serif!important;cursor:pointer!important}#sakakerWorldRiddlesLauncher .swr-icon{font-size:31px;line-height:1.05;filter:drop-shadow(0 0 7px #00e0a0)}#sakakerWorldRiddlesLauncher .swr-label{white-space:nowrap;text-shadow:0 0 7px #00d9a0}#swrModal{position:fixed;inset:0;z-index:2147483647;display:none;align-items:center;justify-content:center;padding:10px;background:rgba(0,7,12,.86);backdrop-filter:blur(7px);font-family:Tajawal,Cairo,Tahoma,Arial,sans-serif}#swrModal.open{display:flex}#swrModal .panel{width:min(660px,96vw);height:min(84dvh,900px);min-height:500px;overflow:auto;box-sizing:border-box;padding:20px;border:1.5px solid rgba(35,220,181,.78);border-radius:26px;background:linear-gradient(150deg,#042a2f,#0c192a);color:#f2fffc;box-shadow:0 0 24px #00c99a25}#swrModal .head,#swrModal .meta,#swrModal .controls,#swrModal .bottom{display:flex;align-items:center;justify-content:space-between;gap:9px;flex-wrap:wrap}#swrModal h2{margin:0;font-size:clamp(20px,4vw,27px)}#swrModal button{font-family:inherit;cursor:pointer;touch-action:manipulation;border:1px solid #23dcb5;border-radius:14px;background:#00786630;color:#effffb;padding:12px 14px;font-size:15px;box-shadow:0 0 12px #00ffb52e}#swrModal .close{width:44px;height:44px;padding:0;font-size:24px}#swrModal .meta{margin:15px 0;color:#81e8ce}#swrModal .progress{height:7px;background:#ffffff20;border-radius:20px;overflow:hidden}#swrModal .progress span{display:block;height:100%;background:linear-gradient(90deg,#19c9a4,#e9c66b)}#swrModal .question{min-height:140px;display:flex;align-items:center;justify-content:center;text-align:center;font-size:clamp(19px,4vw,27px);font-weight:800;line-height:1.9;margin:15px 0}#swrModal .entry{display:flex;gap:8px}#swrModal input{min-width:0;flex:1;padding:13px;border:1px solid #5acdbf80;border-radius:14px;background:#ffffff0e;color:white;font-size:17px;text-align:right}#swrModal .feedback{min-height:28px;margin:12px 0;color:#9bead5}#swrModal .answer{display:none;margin:10px 0;padding:12px;border:1px solid #23dcb555;border-radius:12px;color:#9cebd5;background:#00aa8414}#swrModal .answer.show{display:block}#swrModal .controls{margin-top:14px}#swrModal .controls button{flex:1;min-width:105px}#swrModal .bottom{margin-top:35px;color:#b7c9c8}#swrModal .score{color:#f0d77e}@media(max-width:520px){#swrModal{padding:7px}#swrModal .panel{width:100%;height:88dvh;min-height:0;padding:15px 12px;border-radius:21px}#swrModal .question{min-height:145px;margin:10px 0}#swrModal .controls button{min-width:calc(50% - 8px)}}';document.head.appendChild(st);}#sakakerWorldRiddlesLauncher .swr-icon{font-size:31px;line-height:1.05;filter:drop-shadow(0 0 7px #00e0a0)}#sakakerWorldRiddlesLauncher .swr-label{white-space:nowrap;text-shadow:0 0 7px #00d9a0}#swrModal{position:fixed;inset:0;z-index:2147483647;display:none;align-items:center;justify-content:center;padding:10px;background:rgba(0,7,12,.86);backdrop-filter:blur(7px);font-family:Tajawal,Cairo,Tahoma,Arial,sans-serif}#swrModal.open{display:flex}#swrModal .panel{width:min(660px,96vw);height:min(84dvh,900px);min-height:500px;overflow:auto;box-sizing:border-box;padding:20px;border:1.5px solid rgba(35,220,181,.78);border-radius:26px;background:linear-gradient(150deg,#042a2f,#0c192a);color:#f2fffc;box-shadow:0 0 24px #00c99a25}#swrModal .head,#swrModal .meta,#swrModal .controls,#swrModal .bottom{display:flex;align-items:center;justify-content:space-between;gap:9px;flex-wrap:wrap}#swrModal h2{margin:0;font-size:clamp(20px,4vw,27px)}#swrModal button{font-family:inherit;cursor:pointer;touch-action:manipulation;border:1px solid #23dcb5;border-radius:14px;background:#00786630;color:#effffb;padding:12px 14px;font-size:15px;box-shadow:0 0 12px #00ffb52e}#swrModal .close{width:44px;height:44px;padding:0;font-size:24px}#swrModal .meta{margin:15px 0;color:#81e8ce}#swrModal .progress{height:7px;background:#ffffff20;border-radius:20px;overflow:hidden}#swrModal .progress span{display:block;height:100%;background:linear-gradient(90deg,#19c9a4,#e9c66b)}#swrModal .question{min-height:140px;display:flex;align-items:center;justify-content:center;text-align:center;font-size:clamp(19px,4vw,27px);font-weight:800;line-height:1.9;margin:15px 0}#swrModal .entry{display:flex;gap:8px}#swrModal input{min-width:0;flex:1;padding:13px;border:1px solid #5acdbf80;border-radius:14px;background:#ffffff0e;color:white;font-size:17px;text-align:right}#swrModal .feedback{min-height:28px;margin:12px 0;color:#9bead5}#swrModal .answer{display:none;margin:10px 0;padding:12px;border:1px solid #23dcb555;border-radius:12px;color:#9cebd5;background:#00aa8414}#swrModal .answer.show{display:block}#swrModal .controls{margin-top:14px}#swrModal .controls button{flex:1;min-width:105px}#swrModal .bottom{margin-top:35px;color:#b7c9c8}#swrModal .score{color:#f0d77e}@media(max-width:520px){#swrModal{padding:7px}#swrModal .panel{width:100%;height:88dvh;min-height:0;padding:15px 12px;border-radius:21px}#swrModal .question{min-height:145px;margin:10px 0}#swrModal .controls button{min-width:calc(50% - 8px)}}';document.head.appendChild(st);}
 if(!modal){modal=document.createElement('div');modal.id='swrModal';modal.innerHTML='<section class="panel" role="dialog" aria-modal="true"><div class="head"><h2></h2><button class="close" type="button">×</button></div><div class="meta"><span class="count"></span><span class="level"></span></div><div class="progress"><span></span></div><div class="question"></div><div class="entry"><input type="text" autocomplete="off"><button class="check"></button></div><div class="feedback" aria-live="polite"></div><div class="answer"></div><div class="controls"><button class="hint"></button><button class="show"></button><button class="prev"></button><button class="next"></button></div><div class="bottom"><span class="score"></span><span>SAKAKER</span></div></section>';document.body.appendChild(modal);inp=modal.querySelector('input');fb=modal.querySelector('.feedback');ans=modal.querySelector('.answer');modal.querySelector('.close').onclick=close;modal.addEventListener('click',e=>{if(e.target===modal)close()});modal.querySelector('.check').onclick=check;modal.querySelector('.show').onclick=show;modal.querySelector('.hint').onclick=hint;modal.querySelector('.prev').onclick=()=>go(i-1);modal.querySelector('.next').onclick=()=>go(i===49?0:i+1);inp.onkeydown=e=>{if(e.key==='Enter')check()};}
 render();
}
function render(){if(!modal)return;let t=T(),q=Q[i];modal.dir=en()?'ltr':'rtl';modal.querySelector('h2').textContent=t.title;modal.querySelector('.count').textContent=t.q+' '+(i+1)+' '+t.of+' 50';modal.querySelector('.level').textContent=(en()?['Easy','Medium','Hard'][['سهل','متوسط','صعب'].indexOf(q[0])]:q[0]);modal.querySelector('.progress span').style.width=((i+1)/50*100)+'%';modal.querySelector('.question').textContent=q[1];inp.placeholder=t.placeholder;inp.value='';fb.textContent='';ans.classList.remove('show');ans.textContent='';modal.querySelector('.check').textContent=t.check;modal.querySelector('.show').textContent=t.show;modal.querySelector('.hint').textContent=t.hint;modal.querySelector('.prev').textContent=t.prev;modal.querySelector('.next').textContent=i===49?(en()?'Restart':'إعادة من البداية'):t.next;modal.querySelector('.prev').disabled=i===0;modal.querySelector('.prev').style.opacity=i===0?'.4':'1';modal.querySelector('.score').textContent=t.score+': '+score+' / 50';}
function open(){ensure();modal.classList.add('open');render()}function close(){modal?.classList.remove('open')}
function check(){let v=norm(inp.value);if(!v){fb.textContent=en()?'Enter an answer first.':'اكتب إجابتك أولاً.';return;}let q=Q[i],ok=[q[3],...q[4].split('|')].map(norm);let yes=ok.some(a=>a===v||(a.length>=4&&v.length>=4&&(a.includes(v)||v.includes(a))));if(yes){if(!done.has(i)){done.add(i);score++;}fb.textContent=T().right+' ✓';ans.textContent=T().answer+' '+q[3];ans.classList.add('show');modal.querySelector('.score').textContent=T().score+': '+score+' / 50';}else fb.textContent=T().wrong;}
function hint(){fb.textContent=(en()?'Hint: ':'تلميح: ')+Q[i][2]}function show(){ans.textContent=T().answer+' '+Q[i][3];ans.classList.add('show')}
function go(n){if(n===50||i===49&&n===0){i=0;score=0;done.clear()}else i=Math.max(0,Math.min(49,n));render()}
function start(){
 ensure();
 const root=document.documentElement;
 new MutationObserver(()=>{
   const legacy=document.getElementById('visitorPostsCard');
   const current=document.getElementById('sakakerWorldRiddlesLauncher');
   if(legacy && current && legacy!==current) legacy.remove();
   if(legacy && !current || !launcher?.isConnected) ensure();
 }).observe(root,{childList:true,subtree:true});
}
document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});new MutationObserver(()=>{if(launcher?.isConnected)launcher.querySelector('.swr-label').textContent=en()?'Tap here':'اضغط هنا';if(modal?.classList.contains('open'))render()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();