// Original starter courses. Each row: target-language text | Arabic meaning | English meaning | optional reading.
import {levels as englishLevels} from './curriculum.js?v=20261217-multilingual';
const row=(s)=>s.trim().split('\n').filter(Boolean).map(line=>line.split('|'));
const lesson=(ar,en,rows,note)=>({title:[ar,en],items:row(rows),...(note?{note}: {})});
const foundations=['الكتابة والنطق والأعداد','Script, sounds & numbers'];
const vocab=['المفردات اليومية','Everyday vocabulary'];
const conversation=['الجمل والمحادثة','Sentences & conversation'];
const final=['المراجعة والاختبار الشامل','Comprehensive review & assessment'];
const makeCourse=(id,name,names,locale,groups)=>{
 const levels=groups.map((lessons,i)=>{
  // Questions use only words explicitly taught. Alternate prompts and shuffle in the existing test engine.
  const items=lessons.flatMap(l=>l.items).filter(item=>item[2]);
  const questions=items.slice(0,12).map((item,index)=>{
   const peers=lessons.find(l=>l.items.includes(item)).items;
   const others=peers.filter(x=>x[0]!==item[0]&&x[2]!==item[2]);
   const choices=[item[0],others[(index+1)%others.length][0],others[(index+2)%others.length][0]];
   const ar=id==='ar'?'اختر المقابل العربي لـ «'+item[2]+'».':'اختر المقابل لـ «'+item[1]+'».';
   return {ar,en:'Choose the '+name+' for “'+item[2]+'”.',choices,answer:0};
  });
  const titles=[foundations,vocab,conversation];
  const descriptions=[['تعلّم أساسيات الكتابة والأصوات والأعداد.','Learn basic writing, sounds and numbers.'],['تعلّم كلمات مفيدة في الحياة اليومية.','Learn useful words for everyday life.'],['تدرّب على جمل ومواقف بسيطة.','Practise useful phrases and simple situations.']];
  return {id:i+1,title:titles[i],description:descriptions[i],lessons,questions};
 });
 levels.push({id:4,title:final,description:['راجع المستويات الثلاثة واجتز الأسئلة الـ36.','Review all three levels and pass the 36-question assessment.'],lessons:levels.flatMap(l=>l.lessons),questions:levels.flatMap(l=>l.questions)});
 return {id,name,names,locale,levels};
};
const french=makeCourse('fr','French',['الفرنسية','Français'],'fr-FR',[
 [
 lesson('الأصوات والكتابة','Sounds & spelling',`é|إي مغلقة|e-acute (as in école)|é
ç|حرف c بصوت s|c-cedilla (sounds like s)|ç
à|حرف a بعلامة نبر|a-grave|à
œ|ربط o و e|oe ligature (as in cœur)|œ`,['الفرنسية تستخدم الأبجدية اللاتينية. العلامات قد تغيّر النطق أو المعنى.','French uses the Latin alphabet. Accents can affect pronunciation or meaning.']),
 lesson('الأعداد 1–4','Numbers 1–4',`un|واحد|one
deux|اثنان|two
trois|ثلاثة|three
quatre|أربعة|four`),
 lesson('الأعداد 5–8','Numbers 5–8',`cinq|خمسة|five
six|ستة|six
sept|سبعة|seven
huit|ثمانية|eight`)
 ],
 [
 lesson('المنزل والعائلة','Home & family',`la mère|الأم|mother
le père|الأب|father
la maison|المنزل|house
la porte|الباب|door`),
 lesson('الطعام والشراب','Food & drink',`l'eau|الماء|water
le pain|الخبز|bread
le lait|الحليب|milk
la pomme|التفاحة|apple`),
 lesson('الألوان والأشياء','Colours & objects',`rouge|أحمر|red
bleu|أزرق|blue
le livre|الكتاب|book
le téléphone|الهاتف|phone`)
 ],
 [
 lesson('التحيات','Greetings',`Bonjour !|مرحباً|Hello!
Bonsoir !|مساء الخير|Good evening!
Merci beaucoup.|شكراً جزيلاً|Thank you very much.
Au revoir !|إلى اللقاء|Goodbye!`),
 lesson('التعارف','Introductions',`Comment vous appelez-vous ?|ما اسمك؟|What is your name?
Je m'appelle Sara.|اسمي سارة|My name is Sara.
Comment allez-vous ?|كيف حالك؟|How are you?
Ça va bien.|أنا بخير|I am fine.`),
 lesson('في السوق والسفر','Shopping & travel',`Où est la gare ?|أين محطة القطار؟|Where is the train station?
Combien ça coûte ?|كم ثمن هذا؟|How much does it cost?
Je voudrais de l'eau.|أود ماءً|I would like some water.
Pouvez-vous m'aider ?|هل يمكنك مساعدتي؟|Can you help me?`)
 ]
]);
const arabic=makeCourse('ar','Arabic',['العربية الفصحى','العربية'],'ar-SA',[
 [
 lesson('الحروف الأولى','First letters',`ا|ألف|alif|alif
ب|باء|ba|bā’
ت|تاء|ta|tā’
ث|ثاء|tha|thā’`,['تُكتب العربية من اليمين إلى اليسار. تتصل معظم الحروف وتتغير أشكالها وفق الموضع.','Arabic is written right to left. Most letters join and change shape by position.']),
 lesson('حروف أخرى','More letters',`ج|جيم|jim|jīm
ح|حاء|ḥa|ḥā’
خ|خاء|kha|khā’
د|دال|dal|dāl`,['تدل الفتحة والكسرة والضمة على الحركات القصيرة.','Fatḥa, kasra and ḍamma mark short vowels.']),
 lesson('الأعداد 1–4','Numbers 1–4',`وَاحِد|واحد|one|wāḥid
اِثْنَان|اثنان|two|ithnān
ثَلَاثَة|ثلاثة|three|thalātha
أَرْبَعَة|أربعة|four|arbaʿa`)
 ],
 [
 lesson('العائلة والمنزل','Family & home',`أُمّ|أم|mother|umm
أَب|أب|father|ab
بَيْت|بيت|house|bayt
بَاب|باب|door|bāb`),
 lesson('الطعام والشراب','Food & drink',`مَاء|ماء|water|mā’
خُبْز|خبز|bread|khubz
حَلِيب|حليب|milk|ḥalīb
تُفَّاحَة|تفاحة|apple|tuffāḥa`),
 lesson('الأشياء والألوان','Objects & colours',`أَحْمَر|أحمر|red (masculine)|aḥmar
أَزْرَق|أزرق|blue (masculine)|azraq
كِتَاب|كتاب|book|kitāb
هَاتِف|هاتف|phone|hātif`)
 ],
 [
 lesson('التحيات','Greetings',`مَرْحَبًا|مرحباً|Hello!|marḥaban
صَبَاحُ الخَيْر|صباح الخير|Good morning!|ṣabāḥ al-khayr
شُكْرًا جَزِيلًا|شكراً جزيلاً|Thank you very much.|shukran jazīlan
إِلَى اللِّقَاء|إلى اللقاء|Goodbye!|ilā al-liqā’
`),
 lesson('التعارف','Introductions',`مَا اسْمُكَ؟|ما اسمك؟|What is your name? (to a man)|mā ismuka?
اِسْمِي سَارَة.|اسمي سارة|My name is Sara.|ismī Sāra
كَيْفَ حَالُكَ؟|كيف حالك؟|How are you? (to a man)|kayfa ḥāluka?
أَنَا بِخَيْر.|أنا بخير|I am fine.|anā bikhayr`),
 lesson('في السوق والسفر','Shopping & travel',`أَيْنَ المَحَطَّة؟|أين المحطة؟|Where is the station?|ayna al-maḥaṭṭa?
كَمِ السِّعْر؟|كم السعر؟|How much is the price?|kam as-siʿr?
أُرِيدُ مَاءً.|أريد ماءً|I want water.|urīdu mā’an
هَلْ يُمْكِنُكَ مُسَاعَدَتِي؟|هل يمكنك مساعدتي؟|Can you help me? (to a man)|hal yumkinuka musāʿadatī?`)
 ]
]);
const mandarin=makeCourse('zh','Mandarin Chinese',['الصينية المندرينية','普通话'],'zh-CN',[
 [
 lesson('النغمات الأربع','Four tones',`妈|أم؛ النغمة الأولى|mother (first tone)|mā
麻|قنب؛ النغمة الثانية|hemp (second tone)|má
马|حصان؛ النغمة الثالثة|horse (third tone)|mǎ
骂|يوبّخ؛ النغمة الرابعة|scold (fourth tone)|mà`,['البينيين نظام كتابة صوتي. النغمة تغيّر معنى الكلمة؛ هذه أمثلة بالحروف الصينية المبسطة.','Pinyin represents pronunciation. Tone changes meaning; these examples use simplified Chinese characters.']),
 lesson('الأعداد 1–4','Numbers 1–4',`一|واحد|one|yī
二|اثنان|two|èr
三|ثلاثة|three|sān
四|أربعة|four|sì`),
 lesson('الأعداد 5–8','Numbers 5–8',`五|خمسة|five|wǔ
六|ستة|six|liù
七|سبعة|seven|qī
八|ثمانية|eight|bā`)
 ],
 [
 lesson('العائلة والمنزل','Family & home',`妈妈|أمي|mum|māma
爸爸|أبي|dad|bàba
家|منزل|home|jiā
门|باب|door|mén`),
 lesson('الطعام والشراب','Food & drink',`水|ماء|water|shuǐ
面包|خبز|bread|miànbāo
牛奶|حليب|milk|niúnǎi
苹果|تفاحة|apple|píngguǒ`),
 lesson('الألوان والأشياء','Colours & objects',`红色|أحمر|red|hóngsè
蓝色|أزرق|blue|lánsè
书|كتاب|book|shū
手机|هاتف محمول|mobile phone|shǒujī`)
 ],
 [
 lesson('التحيات','Greetings',`你好！|مرحباً|Hello!|nǐ hǎo
早上好！|صباح الخير|Good morning!|zǎoshang hǎo
谢谢！|شكراً|Thank you!|xièxie
再见！|إلى اللقاء|Goodbye!|zàijiàn`),
 lesson('التعارف','Introductions',`你叫什么名字？|ما اسمك؟|What is your name?|nǐ jiào shénme míngzi?
我叫莎拉。|اسمي سارة|My name is Sara.|wǒ jiào Shālā
你好吗？|كيف حالك؟|How are you?|nǐ hǎo ma?
我很好。|أنا بخير|I am fine.|wǒ hěn hǎo`),
 lesson('في السوق والسفر','Shopping & travel',`车站在哪儿？|أين المحطة؟|Where is the station?|chēzhàn zài nǎr?
多少钱？|كم الثمن؟|How much does it cost?|duōshao qián?
我想喝水。|أريد شرب الماء|I would like to drink water.|wǒ xiǎng hē shuǐ
你能帮我吗？|هل يمكنك مساعدتي؟|Can you help me?|nǐ néng bāng wǒ ma?`)
 ]
]);
const hindi=makeCourse('hi','Hindi',['الهندية','हिन्दी'],'hi-IN',[
 [
 lesson('حروف العلة','Vowels',`अ|صوت أ قصير|short a|a
आ|آ طويلة|long a|ā
इ|صوت إ قصير|short i|i
ई|إ طويلة|long i|ī`,['تستخدم الهندية كتابة الديفاناغاري من اليسار إلى اليمين. للحروف الساكنة صوت علة ملازم عادةً.','Hindi uses Devanagari, written left to right. Consonants normally carry an inherent vowel.']),
 lesson('الحروف الساكنة الأولى','First consonants',`क|ك|ka|ka
ख|ك مهموسة بنفَس|aspirated kha|kha
ग|غين صلبة قريبة من g|ga|ga
घ|g مع نفَس|aspirated gha|gha`),
 lesson('الأعداد 1–4','Numbers 1–4',`एक|واحد|one|ek
दो|اثنان|two|do
तीन|ثلاثة|three|tīn
चार|أربعة|four|chār`)
 ],
 [
 lesson('العائلة والمنزل','Family & home',`माँ|أم|mother|mā̃
पिता|أب|father|pitā
घर|منزل|home|ghar
दरवाज़ा|باب|door|darvāzā`),
 lesson('الطعام والشراب','Food & drink',`पानी|ماء|water|pānī
रोटी|خبز مسطح|flatbread|roṭī
दूध|حليب|milk|dūdh
सेब|تفاحة|apple|seb`),
 lesson('الألوان والأشياء','Colours & objects',`लाल|أحمر|red|lāl
नीला|أزرق|blue (masculine)|nīlā
किताब|كتاب|book|kitāb
फ़ोन|هاتف|phone|fon`)
 ],
 [
 lesson('التحيات','Greetings',`नमस्ते!|مرحباً|Hello!|namaste
सुप्रभात!|صباح الخير|Good morning!|suprabhāt
धन्यवाद!|شكراً|Thank you!|dhanyavād
फिर मिलेंगे।|إلى اللقاء|See you again.|phir mileṅge`),
 lesson('التعارف','Introductions',`आपका नाम क्या है?|ما اسمك؟|What is your name?|āpkā nām kyā hai?
मेरा नाम सारा है।|اسمي سارة|My name is Sara.|merā nām Sārā hai
आप कैसे हैं?|كيف حالك؟|How are you? (to a man)|āp kaise haiṅ?
मैं ठीक हूँ।|أنا بخير|I am fine.|maiṅ ṭhīk hū̃`),
 lesson('في السوق والسفر','Shopping & travel',`स्टेशन कहाँ है?|أين المحطة؟|Where is the station?|sṭeśan kahā̃ hai?
यह कितने का है?|كم ثمن هذا؟|How much does this cost?|yah kitne kā hai?
मुझे पानी चाहिए।|أريد ماءً|I would like water.|mujhe pānī chāhiye
क्या आप मेरी मदद कर सकते हैं?|هل يمكنك مساعدتي؟|Can you help me? (to a man)|kyā āp merī madad kar sakte haiṅ?`)
 ]
]);
// Additional reading practice beyond the 12 core assessment items.
const extra=(course,lessons)=>{course.levels[0].lessons.push(...lessons);course.levels[3].lessons.push(...lessons);};
extra(french,[
 lesson('الأبجدية الفرنسية','French alphabet','A|أ|letter A\nB|بي|letter B\nC|سي|letter C\nD|دي|letter D\nE|أُ|letter E\nF|إف|letter F\nG|جي|letter G\nH|آش|letter H\nI|إي|letter I\nJ|جي|letter J\nK|كا|letter K\nL|إل|letter L\nM|إم|letter M'),
 lesson('الأبجدية الفرنسية — متابعة','French alphabet — continued','N|إن|letter N\nO|أو|letter O\nP|بي|letter P\nQ|كو|letter Q\nR|إر|letter R\nS|إس|letter S\nT|تي|letter T\nU|يو|letter U\nV|في|letter V\nW|دوبل في|letter W\nX|إكس|letter X\nY|إيغريك|letter Y\nZ|زيد|letter Z'),
 lesson('الأعداد الإضافية','More numbers','zéro|صفر|zero\nneuf|تسعة|nine\ndix|عشرة|ten')
]);
extra(arabic,[
 lesson('الحروف من ذ إلى ض','Letters dhal to dad','ذ|ذال|dhal|dhāl\nر|راء|ra|rā’\nز|زاي|zay|zāy\nس|سين|sin|sīn\nش|شين|shin|shīn\nص|صاد|sad|ṣād\nض|ضاد|dad|ḍād'),
 lesson('الحروف من ط إلى ق','Letters ta to qaf','ط|طاء|emphatic ta|ṭā’\nظ|ظاء|emphatic za|ẓā’\nع|عين|ayn|ʿayn\nغ|غين|ghayn|ghayn\nف|فاء|fa|fā’\nق|قاف|qaf|qāf'),
 lesson('الحروف من ك إلى ي','Letters kaf to ya','ك|كاف|kaf|kāf\nل|لام|lam|lām\nم|ميم|mim|mīm\nن|نون|nun|nūn\nه|هاء|ha|hā’\nو|واو|waw|wāw\nي|ياء|ya|yā’'),
 lesson('الأعداد الإضافية','More numbers','صِفْر|صفر|zero|ṣifr\nخَمْسَة|خمسة|five|khamsa\nسِتَّة|ستة|six|sitta\nسَبْعَة|سبعة|seven|sabʿa\nثَمَانِيَة|ثمانية|eight|thamāniya\nتِسْعَة|تسعة|nine|tisʿa\nعَشَرَة|عشرة|ten|ʿashara')
]);
extra(mandarin,[lesson('الأعداد الإضافية','More numbers','零|صفر|zero|líng\n九|تسعة|nine|jiǔ\n十|عشرة|ten|shí')]);
extra(hindi,[
 lesson('حروف علة أخرى','More vowels','उ|أُ قصيرة|short u|u\nऊ|أُ طويلة|long u|ū\nऋ|صوت ري|vocalic r|ṛ\nए|إيه|e|e\nऐ|آي|ai|ai\nओ|أو|o|o\nऔ|آو|au|au'),
 lesson('الأعداد الإضافية','More numbers','शून्य|صفر|zero|śūnya\nपाँच|خمسة|five|pā̃ch\nछह|ستة|six|chah\nसात|سبعة|seven|sāt\nआठ|ثمانية|eight|āṭh\nनौ|تسعة|nine|nau\nदस|عشرة|ten|das')
]);
export const courses=[
 {id:'en',name:'English',names:['الإنجليزية','English'],locale:'en-US',levels:englishLevels},
 french,arabic,mandarin,hindi
];
export const getCourse=id=>courses.find(c=>c.id===id)||courses[0];
