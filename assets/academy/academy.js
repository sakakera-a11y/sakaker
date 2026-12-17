import {courses,getCourse} from './languages.js?v=20261217-multilingual';
import {unlocked as canUnlock,grade,cleanProgress as clean,recordResult as record,makeAttempt,isEnglishName,saudiDate,mergeProgress as merge} from './curriculum.js?v=20261217-multilingual';
import {paintCertificateSeal,drawCertificate,certificateDetails} from './certificate.js?v=20261217-multilingual';
import {academyDrive} from './drive-sync.js?v=20261217-multilingual';
const $=id=>document.getElementById(id);
const el=(tag,text='',className='')=>{const e=document.createElement(tag);if(text)e.textContent=text;if(className)e.className=className;return e;};
const button=(text,fn,cls='secondary')=>{const e=el('button',text,cls);e.type='button';e.addEventListener('click',fn);return e;};
const get=(store,key)=>{try{return store.getItem(key);}catch{return null;}};
let identity={};try{identity=JSON.parse(get(sessionStorage,'sakAcademyIdentity')||'{}')||{};}catch{}
const identityId=typeof identity.uid==='string'&&identity.uid&&identity.uid.length<=160?identity.uid:'guest';
const params=new URLSearchParams(location.search);
const course=getCourse(params.get('course'));
const {levels}=course;
const storageKey='sakaker-academy-v1:'+identityId+(course.id==='en'?'':':'+course.id);
const unlocked=(p,id)=>canUnlock(p,id,levels),cleanProgress=p=>clean(p,levels),recordResult=(p,id,r)=>record(p,id,r,levels),mergeProgress=(a,b)=>merge(a,b,levels);
let en=(params.get('lang')||get(localStorage,'sakAcademyUILangV2')||'en')==='en';
const tr=(ar,english)=>en?english:ar;
const localised=pair=>pair[en?1:0];
let progress;try{progress=cleanProgress(JSON.parse(get(localStorage,storageKey)||'{}'));}catch{progress=cleanProgress({});}
let selected=levels.find(l=>unlocked(progress,l.id)&&!progress.completed.includes(l.id))?.id||levels.length;
let lessonIndex=0, mode='lessons', quiz=null, result=null, storageOK=true;
let recipient='';
const validName=isEnglishName;
if(typeof identity.name==='string'&&validName(identity.name.trim()))recipient=identity.name.trim();
function save(){try{localStorage.setItem(storageKey,JSON.stringify(progress));}catch{storageOK=false;}}
let driveBusy=false,driveMessage='';
function renderDrive(){
 const panel=$('drive-panel');panel.replaceChildren();
 const info=el('div','','drive-info');info.append(el('strong',tr('حفظ واستعادة التقدم عبر Google Drive','Save & restore progress with Google Drive')),el('small',tr('اختياري. يحفظ بيانات الأكاديمية والشهادات فقط، دون الوصول إلى ملفاتك الأخرى.','Optional. Saves academy progress and certificate details only; no access to your other Drive files.')));
 const account=academyDrive.account();const actions=el('div','','drive-actions');
 if(account){
  const sync=button(tr('حفظ واستعادة','Save & restore'),async()=>{
   if(!confirm(tr('سيتم دمج تقدم الأكاديمية المحلي مع التقدم المحفوظ في حساب Google المتصل. المتابعة؟','Merge this device’s academy progress with the connected Google account?')))return;
   driveBusy=true;driveMessage='';renderDrive();
   try{progress=mergeProgress(progress,await academyDrive.synchronize(progress,course.id,levels));save();driveMessage='synced';if(mode==='result'||mode==='quiz'){mode='lessons';quiz=null;result=null;}selected=levels.find(l=>unlocked(progress,l.id)&&!progress.completed.includes(l.id))?.id||levels.length;lessonIndex=0;mode='lessons';render();}
   catch(e){driveMessage=e.message.includes('403')?'permission':e.message.includes('expired')?'expired':'error';}
   finally{driveBusy=false;renderDrive();}
  },'primary');sync.disabled=driveBusy||mode==='quiz';actions.append(sync);
  const disconnect=button(tr('قطع الاتصال','Disconnect'),async()=>{driveBusy=true;try{await academyDrive.disconnect();driveMessage='disconnected';}catch{driveMessage='disconnected';}finally{driveBusy=false;renderDrive();}});disconnect.disabled=driveBusy;actions.append(disconnect,el('small',tr('متصل: ','Connected: ')+account));
 }else{
  const connect=button(tr('ربط Google Drive','Connect Google Drive'),async()=>{driveBusy=true;driveMessage='';renderDrive();try{await academyDrive.connect();driveMessage='connected';}catch{driveMessage='connect-error';}finally{driveBusy=false;renderDrive();}},'primary');connect.disabled=driveBusy;actions.append(connect);
 }
 panel.append(info,actions);
 const messages={connected:tr('تم الاتصال. اضغط حفظ واستعادة لمزامنة تقدمك.','Connected. Select Save & restore to sync.'),synced:tr('تمت مزامنة التقدم والشهادات.','Progress and certificates synced.'),disconnected:tr('تم قطع الاتصال دون حذف تقدمك.','Disconnected without deleting progress.'),permission:tr('تعذر الوصول إلى Drive. تحقق من الموافقة وتفعيل Google Drive API.','Drive access denied. Check consent and Google Drive API activation.'),expired:tr('انتهت جلسة Google. أعد الربط.','Google session expired. Reconnect.'),'connect-error':tr('تعذر الاتصال. تحقق من نافذة تسجيل الدخول والموافقة على الوصول.','Connection failed. Check the sign-in popup and permissions.'),error:tr('تعذرت المزامنة. تقدمك المحلي محفوظ.','Sync failed. Your local progress is preserved.')};
 const status=el('p',driveBusy?tr('جارٍ الاتصال أو المزامنة…','Connecting or syncing…'):(messages[driveMessage]||''),'drive-message');status.setAttribute('role','status');panel.append(status);
}
function status(){ $('storage-status').textContent=storageOK?tr('يُحفظ تقدمك في هذا المتصفح.','Your progress is stored in this browser.'):tr('التخزين غير متاح؛ لن يُحفظ التقدم بعد إغلاق الصفحة.','Storage is unavailable; progress will not survive closing this page.');}
function setLanguage(){
 document.documentElement.lang=en?'en':'ar';document.documentElement.dir=en?'ltr':'rtl';
 document.title=tr('أكاديمية أبو القمر زمرد | سكاكر','Abu Alqamar Zumurrud Academy | Sakaker');
 $('academy-title').textContent=tr('أكاديمية أبو القمر زمرد','Abu Alqamar Zumurrud Academy');
 $('subtitle').textContent=tr('دورات اللغات للمبتدئين · '+course.names[0],course.name+' for beginners');
 $('lang').textContent=en?'العربية':'English';
 document.querySelector('.back').textContent=tr('سكاكر · العودة','Sakaker · Back');
 $('levels').setAttribute('aria-label',tr('المستويات','Levels'));
 $('courses').setAttribute('aria-label',tr('أقسام اللغات','Language courses'));
}
function renderCourses(){
 const nav=$('courses');nav.replaceChildren();
 for(const c of courses){
  const link=el('a','','course-tab'+(c.id===course.id?' active':''));
  link.href='/academy.html?course='+c.id+'&lang='+(en?'en':'ar');
  if(c.id===course.id)link.setAttribute('aria-current','page');
  const name=el('strong',tr(c.names[0],c.name));const native=el('small',c.id==='en'?'الإنجليزية':c.names[1]);native.lang=c.locale;native.dir='auto';
  link.append(name,native);nav.append(link);
 }
}
function renderGuide(){
 $('guide-title').textContent=tr('دليل الطالب — طريقة الدراسة والشهادات','Student guide — Study & certificates');
 const content=$('guide-content');content.replaceChildren();
 const steps=[
  [tr('ابدأ بالمستوى الأول','Start with level 1'),tr('ادرس الحروف والأرقام، ثم الكلمات، ثم الجمل والمحادثة. استخدم زر الاستماع لتدريب النطق، وحمّل كتيب PDF للمراجعة.','Study letters and numbers, then vocabulary, sentences and conversation. Use Listen to practise pronunciation and download the PDF workbook.')],
  [tr('اجتز اختبار كل مستوى','Pass each level test'),tr('أجب عن جميع الأسئلة بشكل صحيح (100%). يمكنك إعادة الاختبار بعد مراجعة الإجابات الخاطئة. يُفتح المستوى التالي بعد النجاح.','Answer every question correctly (100%). Review incorrect answers and retry as needed. Passing unlocks the next level.')],
  [tr('راجع جميع المستويات في المستوى الرابع','Take the final comprehensive assessment'),tr('بعد اجتياز المستويات الثلاثة، راجع الحروف والكلمات والجمل والمحادثة في المستوى الرابع. أجب عن 36 سؤالاً بنسبة 100% لإتمام الدراسة.','After passing the first three levels, review letters, vocabulary, sentences and conversation in level 4. Pass all 36 questions to complete the course.')],
  [tr('أصدر شهادتك باللغة الإنجليزية','Issue your English certificate'),tr('بعد النجاح اضغط عرض الشهادة، واكتب اسمك بالإنجليزية في خانة الاسم، ثم حمّل صورة PNG بالختم الذهبي. عند اجتياز المستوى الرابع تحصل على شهادة إتمام أساسيات اللغة الإنجليزية من سكاكر.','After passing, select View English certificate, enter your name in English, then download the sealed PNG. Passing level 4 awards the Sakaker English Language Fundamentals course completion certificate.')],
  [tr('احفظ تقدمك اختيارياً','Save your progress (optional)'),tr('يُحفظ تقدمك محلياً. اربط حساب Google Drive واضغط حفظ واستعادة للمزامنة بين الأجهزة. لا تحتاج إلى ربط Drive للدراسة أو تنزيل الشهادات.','Progress is stored locally. Connect Google Drive and select Save & restore to sync across devices. Drive is not required for study or certificates.')]
 ];
 if(course.id!=='en'){
  steps[0]=[tr('ابدأ بالمستوى الأول','Start with level 1'),tr('تعرّف على الكتابة والنطق، ثم المفردات والجمل القصيرة. استخدم زر الاستماع لتدريب النطق.','Study script and sounds, then vocabulary and simple expressions. Use Listen to practise pronunciation.')];
  steps[2]=[tr('راجع جميع المستويات في المستوى الرابع','Take the final comprehensive assessment'),tr('بعد اجتياز المستويات الثلاثة، راجع الدروس وأجب عن 36 سؤالاً بنسبة 100%.','After passing the first three levels, review the lessons and answer all 36 questions correctly.')];
  steps[3]=[tr('أصدر شهادتك باللغة الإنجليزية','Issue your English certificate'),tr('بعد النجاح اكتب اسمك باللغة الإنجليزية وحمّل شهادة PNG خاصة باللغة التي درستها.','After passing, enter your name in English and download the PNG certificate for your selected language.')];
 }
 const list=el('ol','','guide-steps');for(const [title,desc] of steps){const item=el('li');item.append(el('strong',title),el('p',desc));list.append(item);}content.append(list);
}
function announce(message){let n=$('academy-notice');if(n)n.textContent=message;}
$('lang').addEventListener('click',()=>{en=!en;try{localStorage.setItem('sakAcademyUILangV2',en?'en':'ar');params.set('lang',en?'en':'ar');history.replaceState(null,'',location.pathname+'?'+params);}catch{}render();});
function speak(text){try{
 if(!('speechSynthesis' in window)||!('SpeechSynthesisUtterance' in window)){announce(tr('النطق الصوتي غير متاح في هذا المتصفح.','Speech playback is unavailable in this browser.'));return;}
 speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(text);utterance.lang=course.locale;utterance.rate=.82;
 const voices=speechSynthesis.getVoices();const voice=voices.find(v=>v.lang.toLowerCase()===course.locale.toLowerCase())||voices.find(v=>v.lang.toLowerCase().split(/[-_]/)[0]===course.locale.split('-')[0]);if(voice)utterance.voice=voice;else if(voices.length){announce(tr('صوت هذه اللغة غير مثبت على جهازك.','A voice for this language is not installed on your device.'));return;}
 utterance.onerror=()=>announce(tr('تعذر تشغيل الصوت. تحقق من إعدادات جهازك.','Audio could not play. Check your device settings.'));speechSynthesis.speak(utterance);
 }catch{announce(tr('تعذر تشغيل الصوت.','Audio could not play.'));}}
function summary(){
 $('summary').replaceChildren(el('span',tr('المستويات المجتازة: ','Levels passed: ')+progress.completed.length+' / '+levels.length));
 const bar=el('div','','track');bar.setAttribute('role','progressbar');bar.setAttribute('aria-valuemin','0');bar.setAttribute('aria-valuemax',String(levels.length));bar.setAttribute('aria-valuenow',String(progress.completed.length));
 const fill=el('i');fill.style.width=(progress.completed.length/levels.length*100)+'%';bar.append(fill);$('summary').append(bar);
 $('levels').replaceChildren();
 levels.forEach(l=>{
  const done=progress.completed.includes(l.id),open=unlocked(progress,l.id);
  const tile=button('',()=>{selected=l.id;mode='lessons';quiz=null;result=null;lessonIndex=0;render();},'level'+(selected===l.id?' active':'')+(done?' completed':''));
  tile.disabled=!open;tile.setAttribute('aria-pressed',String(selected===l.id));
  const num=el('span',String(l.id),'number');tile.append(num,el('strong',localised(l.title)),el('small',localised(l.description)),el('span',done?tr('✓ تم الاجتياز · الشهادة متاحة','✓ Passed · Certificate available'):open?tr('متاح الآن','Available'):tr('مقفل حتى اجتياز المستوى السابق','Locked until previous level is passed'),'state'));
  $('levels').append(tile);
 });
}
function panel(){const p=$('workspace');p.replaceChildren();return p;}
function notice(p){const n=el('p','','inline-note');n.id='academy-notice';n.setAttribute('role','status');p.append(n);}
function practice(level){
 const p=panel();p.append(el('h2',localised(level.title)),el('p',localised(level.description)));if(course.id==='en'){const workbook=el('a',tr('تحميل كتيب المستوى PDF','Download level workbook (PDF)'),'workbook');workbook.href='/assets/academy/materials/Academy-Level-'+level.id+'-Workbook.pdf';workbook.target='_blank';workbook.rel='noopener';p.append(workbook);}
 const completed=progress.lessons[level.id]||[];
 const list=el('div','','lesson-list');
 level.lessons.forEach((lesson,i)=>{let b=button(localised(lesson.title),()=>{lessonIndex=i;render();},'lesson'+(lessonIndex===i?' selected':''));b.setAttribute('aria-pressed',String(lessonIndex===i));if(completed.includes(i))b.append(el('small',tr('✓ تمت المراجعة','✓ Reviewed')));list.append(b);});p.append(list);
 const lesson=level.lessons[lessonIndex];const content=el('div','','lesson-content');content.append(el('h3',localised(lesson.title)));if(lesson.note)content.append(el('p',localised(lesson.note)));
 const words=el('div','','words');
 for(const item of lesson.items){
  const card=el('article','','word'),word=el('strong',item[0]);word.lang=course.locale;word.dir='auto';card.append(word,el('span',course.id==='en'?item[1]:tr(item[1],item[2]),'translation'));
  if(course.id!=='en'){
   if(item[3]){const reading=el('span',item[3],'example');reading.lang='en';reading.dir='ltr';card.append(reading);}
   card.append(button(tr('🔊 استمع','🔊 Listen'),()=>speak(item[0]),'listen'));
  }else if(item[2]){const example=el('span',item[2],'example');example.lang='en';card.append(example);
   card.append(button(tr('🔊 نطق الحرف','🔊 Letter'),()=>speak(item[0].split(' ')[0]),'listen'),button(tr('🔊 نطق المثال','🔊 Example'),()=>speak(item[2]),'listen'));}
  else card.append(button(tr('🔊 استمع','🔊 Listen'),()=>speak(item[0]),'listen'));
  words.append(card);
 }
 content.append(words);p.append(content);notice(p);
 const actions=el('div','','actions');
 actions.append(button(tr('إنهاء مراجعة الدرس','Mark lesson reviewed'),()=>{progress.lessons[level.id]=[...new Set([...completed,lessonIndex])];save();if(lessonIndex<level.lessons.length-1)lessonIndex++;render();},'primary'));
 actions.append(button(tr('اختبار المستوى (100% للنجاح)','Take level test (100% to pass)'),()=>{quiz={index:0,answers:[],choice:null,questions:makeAttempt(level.questions)};mode='quiz';render();}));
 if(progress.completed.includes(level.id))actions.append(button(tr('شهادة المستوى بالإنجليزية','Level certificate in English'),()=>{mode='certificate';render();}));
 p.append(actions);
}
function showQuiz(level){
 const p=panel(),questions=quiz.questions,q=questions[quiz.index];
 p.append(el('h2',level.id===4?tr('الاختبار النهائي الشامل','Comprehensive final assessment'):tr('اختبار المستوى ','Level test ')+level.id),el('p',tr('السؤال ','Question ')+(quiz.index+1)+' / '+questions.length+' · '+tr('النجاح يتطلب الإجابة الصحيحة عن جميع الأسئلة.','All answers must be correct to pass.'),'progress-text'),el('h3',en?q.en:q.ar));
 q.choices.forEach((value,i)=>{let b=button(value,()=>{quiz.choice=i;render();},'quiz-option'+(quiz.choice===i?' selected':''));b.setAttribute('aria-pressed',String(quiz.choice===i));p.append(b);});
 const actions=el('div','','actions'),next=button(quiz.index===questions.length-1?tr('إظهار النتيجة','Show result'):tr('التالي','Next'),()=>{if(quiz.choice===null)return;quiz.answers.push(quiz.choice);if(quiz.index+1===questions.length){result=grade(questions,quiz.answers);progress=recordResult(progress,level.id,result);save();mode='result';}else{quiz.index++;quiz.choice=null;}render();},'primary');next.disabled=quiz.choice===null;actions.append(next,button(tr('العودة للدروس','Back to lessons'),()=>{mode='lessons';quiz=null;render();}));p.append(actions);
}
function showResult(level){
 const p=panel(),r=result;p.append(el('h2',tr('نتيجة المستوى ','Level result ')+level.id));const box=el('div','','result'+(r.passed?'':' fail'));box.append(el('h3',Math.round(r.score/r.total*100)+'%'),el('p',r.passed?(level.id===4?tr('مبروك! أتممت دراسة أساسيات '+course.names[0]+' في سكاكر.','Congratulations! You completed '+course.name+' Language Fundamentals at Sakaker.'):tr('مبروك! اجتزت المستوى بنجاح.','Congratulations! You passed this level.')):tr('تحتاج إلى 100% للحصول على الشهادة. راجع الإجابات ثم أعد المحاولة.','You need 100% to receive a certificate. Review the answers and try again.')),el('p',r.score+' / '+r.total));p.append(box);
 if(!r.passed){const review=el('div');quiz.questions.forEach((q,i)=>{if(quiz.answers[i]!==q.answer)review.append(el('p',(en?q.en:q.ar)+' — '+tr('الصحيح: ','Correct: ')+q.choices[q.answer]));});p.append(review);}
 const actions=el('div','','actions');if(r.passed){actions.append(button(tr('عرض الشهادة الإنجليزية','View English certificate'),()=>{mode='certificate';render();},'primary'));if(level.id<levels.length)actions.append(button(tr('المستوى التالي','Next level'),()=>{selected=level.id+1;lessonIndex=0;mode='lessons';render();}));}
 actions.append(button(tr('إعادة الاختبار','Retry test'),()=>{mode='quiz';quiz={index:0,answers:[],choice:null,questions:makeAttempt(level.questions)};render();}),button(tr('العودة للدروس','Back to lessons'),()=>{mode='lessons';render();}));p.append(actions);
}
function showCertificate(level){
 if(!progress.completed.includes(level.id)){mode='lessons';practice(level);return;}
 const details=certificateDetails(level.id,level.title[1],course.name,course.id);const p=panel();p.append(el('h2',level.id===4?tr('شهادة إتمام الدراسة','Course completion certificate'):tr('شهادة اجتياز المستوى','Level completion certificate')),el('p',tr('تصدر الشهادة باللغة الإنجليزية فقط. اكتب اسمك بالإنجليزية كما تريد ظهوره، دون بريد إلكتروني.','Certificates are issued only in English. Enter your name in English as it should appear; not an email address.')));
 const award=progress.awards?.[level.id]||{date:saudiDate()};if(award.name)recipient=award.name;const awardDate=new Date(award.date+'T12:00:00Z');
 const label=el('label',tr('الاسم باللغة الإنجليزية','Name in English'));label.htmlFor='recipient';const input=el('input','','name-field');input.id='recipient';input.lang='en';input.dir='ltr';input.maxLength=70;input.autocomplete='name';input.value=recipient;input.placeholder='Your name in English';p.append(label,el('div'));p.append(input);
 const card=el('section','','certificate');card.lang='en';card.dir='ltr';const name=el('strong',recipient||'Your name','recipient');
 card.append(el('p','SAKAKER · Abu Alqamar Zumurrud Academy'),el('h3',details.heading),el('p','Presented to'),name,el('p',details.subject),el('p',details.subtitle),el('div','100%','percent'),el('p',details.achievement),el('p','Congratulations from Sakaker!'),el('p',new Intl.DateTimeFormat('en-GB',{dateStyle:'long',timeZone:'Asia/Riyadh'}).format(awardDate)));
 const seal=el('canvas');seal.width=480;seal.height=480;seal.setAttribute('role','img');seal.setAttribute('aria-label','Sakaker achievement seal');const sealCtx=seal.getContext('2d');if(sealCtx)paintCertificateSeal(sealCtx,240,240,236,true);card.append(seal);p.append(card);
 notice(p);const actions=el('div','','actions');const download=button(tr('تحميل شهادة PNG','Download PNG certificate'),async()=>{
 const n=input.value.trim();if(!validName(n)){announce(tr('أدخل اسماً باللغة الإنجليزية دون بريد إلكتروني.','Enter a valid English name, not an email address.'));return;}download.disabled=true;
 try{if(document.fonts?.ready)await document.fonts.ready;const canvas=el('canvas');drawCertificate(canvas,{name:n,level:level.id,levelTitle:level.title[1],courseName:course.name,courseId:course.id,date:awardDate});const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw Error('PNG unavailable');
 const url=URL.createObjectURL(blob),link=el('a');link.href=url;link.download=details.filename;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);progress.awards[level.id]={date:award.date,name:n};save();
 }catch{announce(tr('تعذر التحميل. حاول مرة أخرى.','Download failed. Please try again.'));}finally{download.disabled=!validName(input.value.trim());}
 },'primary');
 download.disabled=!validName(recipient);input.addEventListener('input',()=>{recipient=input.value.trim();name.textContent=recipient||'Your name';download.disabled=!validName(recipient);});
 actions.append(download,button(tr('العودة للدروس','Back to lessons'),()=>{mode='lessons';render();}));p.append(actions);
}
function render(){setLanguage();renderCourses();renderGuide();summary();renderDrive();const level=levels[selected-1];if(mode==='quiz')showQuiz(level);else if(mode==='result')showResult(level);else if(mode==='certificate')showCertificate(level);else practice(level);status();}
render();

