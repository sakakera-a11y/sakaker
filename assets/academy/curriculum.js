// Original beginner syllabus. Each entry: English, Arabic, optional example.
const letters = [
 ['A a','تفاحة','Apple'],['B b','كتاب','Book'],['C c','قطة','Cat'],['D d','كلب','Dog'],['E e','بيضة','Egg'],['F f','سمكة','Fish'],['G g','عنب','Grapes'],['H h','قبعة','Hat'],['I i','حبر','Ink'],['J j','عصير','Juice'],['K k','مفتاح','Key'],['L l','أسد','Lion'],['M m','قمر','Moon'],['N n','عش','Nest'],['O o','برتقالة','Orange'],['P p','قلم','Pen'],['Q q','ملكة','Queen'],['R r','مطر','Rain'],['S s','شمس','Sun'],['T t','شجرة','Tree'],['U u','مظلة','Umbrella'],['V v','شاحنة صغيرة','Van'],['W w','ماء','Water'],['X x','أشعة سينية','X-ray'],['Y y','أصفر','Yellow'],['Z z','حمار وحشي','Zebra']
];
const q=(ar,en,choices,answer)=>({ar,en,choices,answer});
export const levels=[
 {id:1,title:['الحروف والأساسيات','Letters & foundations'],description:['الأبجدية الإنجليزية، الحروف الكبيرة والصغيرة، حروف العلة والأرقام.','The English alphabet, uppercase and lowercase, vowels and numbers.'],lessons:[
  {title:['الأحرف A–I','Letters A–I'],note:['استمع إلى اسم الحرف ثم إلى الكلمة التي تبدأ به.','Listen to the letter name, then to its example word.'],items:letters.slice(0,9)},
  {title:['الأحرف J–R','Letters J–R'],items:letters.slice(9,18)},
  {title:['الأحرف S–Z','Letters S–Z'],items:letters.slice(18)},
  {title:['حروف العلة والحروف الكبيرة والصغيرة','Vowels and letter case'],note:['حروف العلة الأساسية: A, E, I, O, U. تُكتب الأسماء وبداية الجملة بحرف كبير. وقد يعمل Y كحرف علة في بعض الكلمات.','The main vowel letters are A, E, I, O, U. Use capitals for names and sentence beginnings. Y can also act as a vowel in some words.'],items:[['A — a','حرف كبير وصغير'],['E — e','حرف كبير وصغير'],['I — i','حرف كبير وصغير'],['O — o','حرف كبير وصغير'],['U — u','حرف كبير وصغير']]},
  {title:['الأرقام من 0 إلى 10','Numbers 0–10'],items:[['Zero','صفر'],['One','واحد'],['Two','اثنان'],['Three','ثلاثة'],['Four','أربعة'],['Five','خمسة'],['Six','ستة'],['Seven','سبعة'],['Eight','ثمانية'],['Nine','تسعة'],['Ten','عشرة']]}
 ],questions:[
  q('اختر الحرف الذي يلي A.','Which letter comes after A?',['B','C','D'],0),
  q('ما الحرف الصغير المقابل لـ G؟','What is the lowercase form of G?',['j','g','q'],1),
  q('بأي حرف تبدأ كلمة Cat؟','What letter begins Cat?',['K','S','C'],2),
  q('أي حرف من حروف العلة الأساسية؟','Which is a main vowel letter?',['B','E','T'],1),
  q('ما الحرف الذي يلي M؟','Which letter comes after M?',['N','L','P'],0),
  q('ما الحرف الكبير المقابل لـ r؟','What is the uppercase form of r?',['B','P','R'],2),
  q('بأي حرف تبدأ كلمة Umbrella؟','What letter begins Umbrella?',['O','U','A'],1),
  q('ما آخر حرف في الأبجدية؟','Which is the last alphabet letter?',['Z','Y','X'],0),
  q('اختر الرقم المكتوب Three.','Which number is Three?',['5','2','3'],2),
  q('ما كلمة العدد 8 بالإنجليزية؟','What is the English word for 8?',['Eight','Nine','Ten'],0),
  q('أي مجموعة فيها حروف العلة الأساسية فقط؟','Which group contains only the main vowel letters?',['B, C, D','A, E, I, O, U','M, N, P'],1),
  q('بأي حرف تبدأ كلمة Sun؟','What letter begins Sun?',['Z','C','S'],2)
 ]},
 {id:2,title:['الكلمات والمفردات','Words & vocabulary'],description:['كلمات يومية في المنزل والأسرة والألوان والطعام والوقت والأفعال.','Everyday words for home, family, colours, food, time and actions.'],lessons:[
  {title:['العائلة والمنزل','Family & home'],items:[['Mother','أم'],['Father','أب'],['Brother','أخ'],['Sister','أخت'],['House','منزل'],['Door','باب'],['Window','نافذة'],['Chair','كرسي'],['Table','طاولة'],['Room','غرفة']]},
  {title:['الألوان والأشياء','Colours & objects'],items:[['Red','أحمر'],['Blue','أزرق'],['Green','أخضر'],['Yellow','أصفر'],['White','أبيض'],['Black','أسود'],['Book','كتاب'],['Pencil','قلم رصاص'],['Bag','حقيبة'],['Phone','هاتف']]},
  {title:['الطعام والشراب','Food & drinks'],items:[['Water','ماء'],['Milk','حليب'],['Bread','خبز'],['Rice','أرز'],['Apple','تفاحة'],['Banana','موزة'],['Tea','شاي'],['Coffee','قهوة'],['Chicken','دجاج'],['Fish','سمك']]},
  {title:['الأفعال اليومية','Everyday verbs'],note:['الفعل يعبّر عن عمل. مثال: I read = أنا أقرأ.','A verb describes an action. Example: I read.'],items:[['Read','يقرأ'],['Write','يكتب'],['Eat','يأكل'],['Drink','يشرب'],['Walk','يمشي'],['Sleep','ينام'],['Open','يفتح'],['Close','يغلق'],['Listen','يستمع'],['Speak','يتحدث']]},
  {title:['الوقت والمكان والصفات','Time, places & adjectives'],items:[['Today','اليوم'],['Tomorrow','غداً'],['Morning','صباح'],['Evening','مساء'],['School','مدرسة'],['Market','سوق'],['Big','كبير'],['Small','صغير'],['Happy','سعيد'],['Tired','متعب']]}
 ],questions:[
  q('ما معنى Mother؟','What is Mother in Arabic?',['أم','أخت','أب'],0),
  q('اختر كلمة «نافذة».','Choose the English word for نافذة.',['Door','Window','Table'],1),
  q('ما معنى Green؟','What is Green in Arabic?',['أحمر','أبيض','أخضر'],2),
  q('ما الكلمة الإنجليزية لـ «حقيبة»؟','Which word means حقيبة?',['Bag','Book','Phone'],0),
  q('اختر كلمة «حليب».','Choose the English word for حليب.',['Water','Milk','Tea'],1),
  q('ما معنى Rice؟','What is Rice in Arabic?',['خبز','سمك','أرز'],2),
  q('اختر الفعل «يقرأ».','Which verb means يقرأ?',['Read','Walk','Sleep'],0),
  q('ما معنى Drink؟','What is Drink in Arabic?',['يكتب','يشرب','يفتح'],1),
  q('اختر كلمة «غداً».','Choose the English word for غداً.',['Today','Morning','Tomorrow'],2),
  q('ما معنى School؟','What is School in Arabic?',['مدرسة','سوق','غرفة'],0),
  q('ما الكلمة الإنجليزية لـ «صغير»؟','Which word means صغير?',['Big','Small','Happy'],1),
  q('اختر الفعل «يتحدث».','Choose the verb for يتحدث.',['Close','Listen','Speak'],2)
 ]},
 {id:3,title:['الجمل والمحادثة','Sentences & conversation'],description:['التحية، التعريف بالنفس، السؤال والجواب، الطلبات والمواقف اليومية.','Greetings, introductions, questions, polite requests and everyday conversations.'],lessons:[
  {title:['التحية والتعريف بالنفس','Greetings & introductions'],items:[['Hello!','مرحباً!'],['Good morning.','صباح الخير.'],['How are you?','كيف حالك؟'],['I am fine, thank you.','أنا بخير، شكراً لك.'],['What is your name?','ما اسمك؟'],['My name is Ali.','اسمي علي.'],['Nice to meet you.','سعيد بلقائك.'],['Goodbye!','إلى اللقاء!']]},
  {title:['تكوين الجملة البسيطة','Building simple sentences'],note:['الترتيب المعتاد: الفاعل ثم الفعل ثم المفعول به. I am / You are / He is.','Usual order: subject, verb, object. I am / You are / He is.'],items:[['I am a student.','أنا طالب.'],['You are my friend.','أنت صديقي.'],['He is happy.','هو سعيد.'],['She is a teacher.','هي معلمة.'],['I read a book.','أقرأ كتاباً.'],['We drink water.','نشرب الماء.'],['They play football.','يلعبون كرة القدم.'],['I do not understand.','أنا لا أفهم.']]},
  {title:['السؤال والجواب','Questions & answers'],items:[['Where are you from?','من أين أنت؟'],['I am from Saudi Arabia.','أنا من السعودية.'],['What time is it?','كم الساعة؟'],['It is three o’clock.','إنها الثالثة.'],['Where is the market?','أين السوق؟'],['It is near the school.','إنه بالقرب من المدرسة.'],['Can you help me?','هل تستطيع مساعدتي؟'],['Yes, of course.','نعم، بالطبع.']]},
  {title:['محادثة في المتجر','Conversation in a shop'],items:[['Hello. Can I help you?','مرحباً. هل يمكنني مساعدتك؟'],['Yes, I would like some water, please.','نعم، أريد بعض الماء، من فضلك.'],['Here you are.','تفضل.'],['How much is it?','كم السعر؟'],['It is five riyals.','سعره خمسة ريالات.'],['Thank you.','شكراً لك.'],['You are welcome.','عفواً.']]},
  {title:['محادثة عند السفر والتعارف','Travel & meeting people'],items:[['Excuse me, where is the bus station?','عذراً، أين محطة الحافلات؟'],['It is on the left.','إنها على اليسار.'],['Do you speak English?','هل تتحدث الإنجليزية؟'],['I speak a little English.','أتحدث الإنجليزية قليلاً.'],['Please speak slowly.','تحدث ببطء من فضلك.'],['Could you repeat that, please?','هل يمكنك إعادة ذلك، من فضلك؟'],['Have a nice day!','أتمنى لك يوماً سعيداً!']]}
 ],questions:[
  q('كيف تقول «صباح الخير»؟','How do you say صباح الخير?',['Good morning.','Goodbye.','Good night.'],0),
  q('اختر الرد المناسب على How are you?','Choose a suitable reply to How are you?',['My name is Ali.','I am fine, thank you.','It is five riyals.'],1),
  q('كيف تسأل عن الاسم؟','How do you ask someone’s name?',['Where are you from?','What time is it?','What is your name?'],2),
  q('أكمل: I ___ a student.','Complete: I ___ a student.',['am','is','are'],0),
  q('أكمل: She ___ a teacher.','Complete: She ___ a teacher.',['are','is','am'],1),
  q('كيف تقول «أقرأ كتاباً»؟','Choose the sentence for أقرأ كتاباً.',['I drink water.','I open the door.','I read a book.'],2),
  q('كيف تسأل عن الوقت؟','How do you ask the time?',['What time is it?','How are you?','How much is it?'],0),
  q('اختر سؤالاً عن السعر.','Choose a question about price.',['Where is the market?','How much is it?','Where are you from?'],1),
  q('كيف تطلب الماء بأدب؟','How do you politely ask for water?',['Goodbye, please.','It is five riyals.','I would like some water, please.'],2),
  q('ما الرد المناسب على Thank you?','Which is a suitable reply to Thank you?',['You are welcome.','I am from Saudi Arabia.','What is your name?'],0),
  q('كيف تطلب من شخص أن يتحدث ببطء؟','How do you ask someone to speak slowly?',['Can you help me?','Please speak slowly.','Have a nice day!'],1),
  q('كيف تقول «لا أفهم»؟','How do you say لا أفهم?',['I am fine.','I speak English.','I do not understand.'],2)
 ]},
 {id:4,title:['المراجعة والاختبار النهائي','Comprehensive final review'],description:['مراجعة شاملة للحروف والمفردات والجمل والمحادثة، ثم الاختبار النهائي لإتمام أساسيات اللغة الإنجليزية.','Review letters, vocabulary, sentences and conversations, then pass the comprehensive English fundamentals final assessment.'],lessons:[
  {title:['مراجعة الحروف والأرقام','Review letters & numbers'],note:['راجع ترتيب الأحرف من A إلى Z، وحروف العلة A, E, I, O, U، والأرقام من 0 إلى 10.','Review A–Z, the main vowel letters A, E, I, O, U, and numbers 0–10.'],items:[['A a','تفاحة','Apple'],['E e','بيضة','Egg'],['I i','حبر','Ink'],['O o','برتقالة','Orange'],['U u','مظلة','Umbrella'],['G g','عنب','Grapes'],['R r','مطر','Rain'],['Z z','حمار وحشي','Zebra'],['Four','أربعة'],['Six','ستة'],['Seven','سبعة'],['Nine','تسعة']]},
  {title:['مراجعة الكلمات اليومية','Review everyday vocabulary'],items:[['Father','أب'],['Sister','أخت'],['Room','غرفة'],['Door','باب'],['Blue','أزرق'],['Black','أسود'],['Pencil','قلم رصاص'],['Bread','خبز'],['Banana','موزة'],['Coffee','قهوة'],['Market','سوق'],['Evening','مساء']]},
  {title:['مراجعة الأفعال والصفات والجمل','Review verbs, adjectives & sentences'],note:['تذكّر: I am / You are / He is / She is. ثم استخدم الفعل المناسب بعد الفاعل.','Remember: I am / You are / He is / She is. Then use the appropriate verb after the subject.'],items:[['Write','يكتب'],['Eat','يأكل'],['Open','يفتح'],['Close','يغلق'],['Happy','سعيد'],['Tired','متعب'],['I am a student.','أنا طالب.'],['You are my friend.','أنت صديقي.'],['He is happy.','هو سعيد.'],['We drink water.','نشرب الماء.'],['I do not understand.','أنا لا أفهم.']]},
  {title:['مراجعة المحادثة العملية','Review practical conversation'],items:[['Good morning.','صباح الخير.'],['Nice to meet you.','سعيد بلقائك.'],['Where are you from?','من أين أنت؟'],['I am from Saudi Arabia.','أنا من السعودية.'],['Can you help me?','هل تستطيع مساعدتي؟'],['How much is it?','كم السعر؟'],['I would like some water, please.','أريد بعض الماء، من فضلك.'],['It is on the left.','إنه على اليسار.'],['Could you repeat that, please?','هل يمكنك إعادة ذلك، من فضلك؟'],['Have a nice day!','أتمنى لك يوماً سعيداً!']]}
 ],questions:[
  q('أي حرف يسبق D؟','Which letter comes before D?',['E','C','B'],1),
  q('اختر الحرف الصغير المقابل لـ H.','Choose the lowercase form of H.',['h','n','b'],0),
  q('بأي حرف تبدأ كلمة Fish؟','Which letter begins Fish?',['V','P','F'],2),
  q('أي حرف من حروف العلة الأساسية؟','Which is a main vowel letter?',['O','G','L'],0),
  q('أي حرف يلي P؟','Which letter comes after P?',['R','Q','O'],1),
  q('اختر الحرف الكبير المقابل لـ y.','Choose the uppercase form of y.',['V','Z','Y'],2),
  q('بأي حرف تبدأ كلمة Moon؟','Which letter begins Moon?',['M','N','W'],0),
  q('أي ترتيب صحيح للأحرف؟','Which letter sequence is correct?',['J, L, K','K, J, L','J, K, L'],2),
  q('اختر الرقم Seven.','Choose the number Seven.',['6','7','8'],1),
  q('ما الكلمة الإنجليزية للعدد 4؟','What is the English word for 4?',['Four','Five','Three'],0),
  q('أي كلمة تبدأ بحرف علة؟','Which word starts with a vowel letter?',['Book','Dog','Egg'],2),
  q('أي كلمة تمثل العدد 9؟','Which word represents the number 9?',['Ten','Nine','Eight'],1),
  q('ما معنى Father؟','What is Father in Arabic?',['أب','أم','أخ'],0),
  q('اختر كلمة «أخت».','Choose the English word for أخت.',['Mother','Sister','Brother'],1),
  q('ما معنى Door؟','What is Door in Arabic?',['غرفة','نافذة','باب'],2),
  q('اختر كلمة «أزرق».','Choose the English word for أزرق.',['Blue','Red','Black'],0),
  q('ما معنى Pencil؟','What is Pencil in Arabic?',['حقيبة','قلم رصاص','هاتف'],1),
  q('اختر كلمة «خبز».','Choose the English word for خبز.',['Rice','Milk','Bread'],2),
  q('ما معنى Banana؟','What is Banana in Arabic?',['موزة','تفاحة','سمك'],0),
  q('اختر كلمة «قهوة».','Choose the English word for قهوة.',['Tea','Coffee','Water'],1),
  q('ما معنى Write؟','What is Write in Arabic?',['يقرأ','ينام','يكتب'],2),
  q('اختر الفعل «يفتح».','Choose the verb meaning يفتح.',['Open','Close','Walk'],0),
  q('ما معنى Evening؟','What is Evening in Arabic?',['صباح','مساء','غداً'],1),
  q('اختر كلمة «متعب».','Choose the English word for متعب.',['Happy','Big','Tired'],2),
  q('كيف تقول «سعيد بلقائك»؟','Which phrase means سعيد بلقائك?',['Nice to meet you.','Goodbye.','How much is it?'],0),
  q('ما الرد المناسب على Where are you from?','Which reply answers Where are you from?',['I am fine.','I am from Saudi Arabia.','It is three o’clock.'],1),
  q('كيف تطلب المساعدة؟','How do you ask for help?',['Where are you from?','Have a nice day!','Can you help me?'],2),
  q('أكمل: You ___ my friend.','Complete: You ___ my friend.',['are','is','am'],0),
  q('أكمل: He ___ happy.','Complete: He ___ happy.',['am','is','are'],1),
  q('اختر الجملة الصحيحة.','Choose the grammatically correct sentence.',['We water drink.','We drinks water.','We drink water.'],2),
  q('ما الرد المناسب على What time is it?','Which reply answers What time is it?',['It is three o’clock.','It is near the school.','It is five riyals.'],0),
  q('كيف تسأل عن مكان السوق؟','How do you ask where the market is?',['What is your name?','Where is the market?','How are you?'],1),
  q('كيف تقول «إنه على اليسار»؟','Which phrase means إنه على اليسار?',['It is on the right.','It is near the school.','It is on the left.'],2),
  q('كيف تقول «أتحدث الإنجليزية قليلاً»؟','Which sentence means أتحدث الإنجليزية قليلاً?',['I speak a little English.','I do not understand.','I am a teacher.'],0),
  q('كيف تطلب إعادة الكلام بأدب؟','How do you politely ask someone to repeat?',['Can I help you?','Could you repeat that, please?','How much is it?'],1),
  q('كيف تودّع شخصاً متمنياً له يوماً سعيداً؟','Which phrase wishes someone a pleasant day?',['Here you are.','Good morning.','Have a nice day!'],2)
 ]}

];
export function unlocked(progress,id,courseLevels=levels){return Number.isInteger(id)&&id>=1&&id<=courseLevels.length&&Array.from({length:id-1},(_,i)=>i+1).every(previous=>progress.completed.includes(previous));}
export function grade(questions,answers){const score=questions.reduce((n,q,i)=>n+(answers[i]===q.answer?1:0),0);return {score,total:questions.length,passed:questions.length>0&&score===questions.length};}
export function isEnglishName(name){return typeof name==='string'&&name.length>=2&&name.length<=70&&/^\p{Script=Latin}[\p{Script=Latin}\p{M} .’'-]*$/u.test(name)&&!name.includes('@');}
export function validAwardDate(date){return typeof date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(date)&&!Number.isNaN(Date.parse(date+'T12:00:00Z'))&&new Date(date+'T12:00:00Z').toISOString().slice(0,10)===date&&date>='2026-01-01'&&date<='2100-12-31';}
export function saudiDate(){const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Riyadh',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).map(x=>[x.type,x.value]));return p.year+'-'+p.month+'-'+p.day;}
export function cleanProgress(raw,courseLevels=levels){
 const result={completed:[],lessons:{},awards:{}};if(!raw||typeof raw!=='object')return result;
 for(const {id} of courseLevels){
  if(Array.isArray(raw.completed)&&raw.completed.includes(id)&&unlocked(result,id,courseLevels)){result.completed.push(id);const award=raw.awards?.[id];if(award&&validAwardDate(award.date))result.awards[id]={date:award.date,...(isEnglishName(award.name)?{name:award.name}:{})};}
  const indexes=raw.lessons?.[id];if(Array.isArray(indexes))result.lessons[id]=[...new Set(indexes.filter(i=>Number.isInteger(i)&&i>=0&&i<courseLevels[id-1].lessons.length))];
 }
 return result;
}
export function recordResult(progress,id,result,courseLevels=levels){if(!unlocked(progress,id,courseLevels)||!result.passed||result.total!==courseLevels[id-1]?.questions.length||result.score!==result.total)return progress;const award=progress.awards?.[id]||{date:saudiDate()};return cleanProgress({...progress,completed:[...progress.completed,id],awards:{...progress.awards,[id]:award}},courseLevels);}
export function mergeProgress(local,remote,courseLevels=levels){
 const a=cleanProgress(local,courseLevels),b=cleanProgress(remote,courseLevels),merged={completed:[...new Set([...a.completed,...b.completed])],lessons:{},awards:{}};
 for(const {id} of courseLevels){
  merged.lessons[id]=[...new Set([...(a.lessons[id]||[]),...(b.lessons[id]||[])])];
  const x=a.awards[id],y=b.awards[id];if(x||y){const date=x&&y?(x.date<y.date?x.date:y.date):(x||y).date;const name=x?.name||y?.name;merged.awards[id]={date,...(name?{name}:{})};}
 }
 return cleanProgress(merged,courseLevels);
}
export function makeAttempt(questions,random=Math.random){
 const shuffle=items=>{const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
 return shuffle(questions).map(q=>{const order=shuffle(q.choices.map((_,index)=>index));return {...q,choices:order.map(i=>q.choices[i]),answer:order.indexOf(q.answer)};});
}

