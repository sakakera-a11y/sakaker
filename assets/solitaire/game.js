(function(){
'use strict';
const G=window.SakSolitaire, D=window.SakSolitaireDrive;
const $=id=>document.getElementById(id), suits=['♣','♦','♥','♠'], ranks=['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
const params=new URLSearchParams(location.search);
let lang=params.get('lang')==='en'?'en':'ar';
const t=(ar,en)=>lang==='en'?en:ar;
let player='guest';try{player=sessionStorage.getItem('sakSolitairePlayer')||'guest'}catch{}
const key='sakaker.solitaire.v1.'+player;
let state;
try{state=JSON.parse(localStorage.getItem(key));if(!G.validate(state))state=null}catch{}
state=state||G.deal();
let history=[],selected=null,highlight=null,playing=true,busy=false;
function saveLocal(){try{localStorage.setItem(key,JSON.stringify(state))}catch{}}
function replaceState(next){state=next;history=[];selected=null;highlight=null;saveLocal();render()}
function checkpoint(){history.push(G.copy(state));if(history.length>100)history.shift()}
function announce(ar,en){$('status').textContent=t(ar,en)}
function refKey(ref){return ref?ref.kind+':'+(ref.i??'')+':'+(ref.j??''):''}
function same(a,b){return refKey(a)===refKey(b)}
function setText(){
 document.documentElement.lang=lang;document.documentElement.dir=lang==='en'?'ltr':'rtl';
 $('title').firstChild.textContent=t('سوليتير ','Solitaire ');$('language').textContent=t('English','العربية');
 $('home').textContent=t('عودة إلى سكاكر','Back to Sakaker');$('new').textContent=t('لعبة جديدة','New game');$('undo').textContent=t('تراجع','Undo');$('hint').textContent=t('تلميح','Hint');$('drawLabel').textContent=t('السحب','Draw');
 $('movesLabel').textContent=t('الحركات','Moves');$('timeLabel').textContent=t('الوقت','Time');$('progressLabel').textContent=t('الأساس','Foundations');
 $('help').textContent=t('رتّب البطاقات تنازلياً بألوان متناوبة، وضع الآس وحتى الملك في الأساسات الأربع. اضغط على بطاقة ثم على وجهتها، أو اسحبها بالفأرة. اضغط على البطاقة المحددة مرة أخرى لإرسالها إلى الأساس.','Build columns in descending rank and alternating colors; build the four foundations from ace to king. Tap or click a card, then its destination, or drag with a mouse. Click a selected card again to send it to its foundation.');
 $('cloudSave').textContent=t('حفظ في Google Drive','Save to Google Drive');$('cloudLoad').textContent=t('استعادة من Google Drive','Restore from Google Drive');$('cloudDisconnect').textContent=t('فصل Drive','Disconnect Drive');
 $('cloudHelp').textContent=t('يُحفظ تقدمك تلقائياً على هذا الجهاز. للحفظ بين الأجهزة، اختر حساب Google نفسه. لا تطلب اللعبة الوصول إلى ملفاتك الأخرى.','Progress is saved automatically on this device. Use the same Google account to save and restore on other devices. The game does not request access to your other files.');
}
function btn(cls,text,label){
 const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=text||'';b.setAttribute('aria-label',label);return b;
}
function mark(b,ref){if(selected&&same(ref,selected))b.classList.add('selected');if(highlight&&(same(ref,highlight.from)||same(ref,highlight.to)))b.classList.add('hint')}
function attempt(from,to){
 if(!G.legal(state,from,to)){announce('لا يمكن نقل هذه البطاقة هنا.','That move is not allowed.');return false}
 checkpoint();G.move(state,from,to);selected=null;highlight=null;saveLocal();render();
 if(G.won(state))announce('أحسنت! لقد فزت باللعبة!','Congratulations! You won!');else announce('','');
 return true;
}
function pick(ref,to){
 if(selected&&to&&G.legal(state,selected,to)){attempt(selected,to);return}
 if(selected&&same(selected,ref)){const c=G.source(state,ref)[0],f={kind:'foundation',i:G.suit(c)};if(G.legal(state,ref,f)){attempt(ref,f);return}selected=null;render();return}
 if(ref&&G.source(state,ref).length){selected=ref;highlight=null;render();return}
 if(selected&&to)attempt(selected,to);
}
function target(b,to){
 b.addEventListener('dragover',e=>{if(selected&&G.legal(state,selected,to)){e.preventDefault();e.dataTransfer.dropEffect='move'}});
 b.addEventListener('drop',e=>{e.preventDefault();if(selected)attempt(selected,to)});
 if(highlight&&same(to,highlight.to))b.classList.add('hint');
}
function card(c,ref,to,up=true){
 const label=up?ranks[G.rank(c)-1]+suits[G.suit(c)]:t('بطاقة مخفية','Face-down card');
 const b=btn('card'+(!up?' back':G.red(c)?' red':''),'',label);
 if(!up){b.disabled=true;return b}
 const r=ranks[G.rank(c)-1],s=suits[G.suit(c)];
 for(const [className,txt] of [['corner',r+s],['center',s],['corner bottom',r+s]]){const span=document.createElement('span');span.className=className;span.textContent=txt;span.setAttribute('aria-hidden','true');b.append(span)}
 if(ref){
 b.dataset.card=String(c);b.dataset.ref=refKey(ref);mark(b,ref);b.draggable=true;
 b.addEventListener('dragstart',e=>{selected=ref;highlight=null;b.classList.add('selected');e.dataTransfer.setData('text/plain',String(c));e.dataTransfer.effectAllowed='move'});
 b.addEventListener('dragend',()=>{selected=null;render()});
 
 }
 b.addEventListener('click',()=>pick(ref,to));
 if(to)target(b,to);return b;
}
function slot(text,label,to){const b=btn('slot',text,label);if(to){b.dataset.target=refKey(to);target(b,to);b.onclick=()=>pick(null,to)}return b}
function cell(container){const d=document.createElement('div');d.className='cell';container.append(d);return d}
function stats(){
 $('moves').textContent=state.moves;$('progress').textContent=state.foundations.reduce((a,f)=>a+f.length,0)+'/52';
 $('time').textContent=String(Math.floor(state.seconds/60)).padStart(2,'0')+':'+String(state.seconds%60).padStart(2,'0');
}
function drawCard(){
 if(!state.stock.length&&!state.waste.length)return;
 checkpoint();G.draw(state);selected=null;highlight=null;saveLocal();render();announce('','')
}
function render(){
 const previous=document.activeElement?.dataset?.ref;
 setText();const top=$('top'),columns=$('columns');top.replaceChildren();columns.replaceChildren();
 const stock=slot(state.stock.length?'✧':'↻',state.stock.length?t('اسحب بطاقة','Draw card'):t('إعادة ترتيب الرزمة','Recycle stock'));stock.id='stock';if(state.stock.length)stock.classList.add('back');if(highlight?.draw)stock.classList.add('hint');stock.onclick=drawCard;stock.disabled=!state.stock.length&&!state.waste.length;cell(top).append(stock);
 const w=cell(top);if(state.waste.length)w.append(card(state.waste.at(-1),{kind:'waste'},null));else w.append(slot('–',t('البطاقات المسحوبة','Waste')));
 cell(top);
 state.foundations.forEach((f,i)=>{const ref={kind:'foundation',i};const d=cell(top);d.append(f.length?card(f.at(-1),ref,ref):slot(suits[i],t('أساس ','Foundation ')+suits[i],ref))});
 state.columns.forEach((col,i)=>{
 const d=cell(columns);d.classList.add('column');const to={kind:'column',i};
 if(!col.length)d.append(slot('K',t('عمود فارغ للملك','Empty column for king'),to));
 else col.forEach((x,j)=>d.append(card(x.c,{kind:'column',i,j},to,x.up)));
 });
 $('undo').disabled=!history.length;$('drawMode').value=String(state.draw);stats();
 if(previous){const active=[...document.querySelectorAll('[data-ref]')].find(el=>el.dataset.ref===previous);active?.focus({preventScroll:true})}
}
$('new').onclick=()=>{if(state.moves&&!G.won(state)&&!confirm(t('بدء لعبة جديدة؟','Start a new game?')))return;replaceState(G.deal(Number($('drawMode').value)));announce('','')};
$('drawMode').onchange=()=>{const draw=Number($('drawMode').value);if(state.moves&&!confirm(t('تغيير نمط السحب يبدأ لعبة جديدة. متابعة؟','Changing draw mode starts a new game. Continue?'))){$('drawMode').value=String(state.draw);return}replaceState(G.deal(draw));announce('','')};
$('undo').onclick=()=>{if(history.length){state=history.pop();selected=null;highlight=null;saveLocal();render();announce('تم التراجع.','Move undone.')}};
$('hint').onclick=()=>{selected=null;highlight=G.hint(state);render();announce(highlight?'تلميح: حرّك البطاقة المحددة أو اسحب من الرزمة.':'لا توجد حركة مقترحة.',highlight?'Hint: move the highlighted card or draw from stock.':'No move suggested.')};
$('language').onclick=()=>{lang=lang==='en'?'ar':'en';render();$('status').textContent='';$('cloudStatus').textContent='';updateCloud()};
function updateCloud(){
 $('cloudSave').disabled=busy;$('cloudLoad').disabled=busy;$('cloudDisconnect').disabled=busy;
 const account=D.account();$('cloudDisconnect').hidden=!account;$('cloudAccount').textContent=account;
}
async function cloud(action){
 if(busy)return;busy=true;updateCloud();$('cloudStatus').textContent=t('جارٍ الاتصال…','Connecting…');
 try{
 await D.connect();updateCloud();
 if(action==='save'){
 const success=await D.save(G.copy(state),()=>confirm(t('استبدال تقدم اللعبة المحفوظ في Drive؟','Replace the saved game in Drive?')));
 $('cloudStatus').textContent=success?t('تم الحفظ في Google Drive.','Saved to Google Drive.'):t('تم إلغاء الحفظ.','Save canceled.');
 }else{
 const restored=await D.load();
 if(!restored)$('cloudStatus').textContent=t('لا توجد لعبة محفوظة في هذا الحساب.','No saved game in this account.');
 else if(!G.validate(restored))throw new Error('Invalid saved game');
 else if(confirm(t('استعادة هذه اللعبة واستبدال تقدم الجهاز الحالي؟','Restore this game and replace current local progress?'))){replaceState(restored);$('cloudStatus').textContent=t('تمت استعادة اللعبة.','Game restored.')}
 else $('cloudStatus').textContent=t('تم إلغاء الاستعادة.','Restore canceled.');
 }
 }catch(error){$('cloudStatus').textContent=t('لم يكتمل اتصال Drive. تحقق من الإذن والاتصال ثم أعد المحاولة. الحفظ المحلي باقٍ.','Drive connection did not complete. Check permission and connectivity, then retry. Local progress is retained.');console.warn('Solitaire Drive:',error?.code||error?.message)}
 finally{busy=false;updateCloud()}
}
$('cloudSave').onclick=()=>cloud('save');$('cloudLoad').onclick=()=>cloud('load');
$('cloudDisconnect').onclick=async()=>{if(busy)return;busy=true;updateCloud();try{await D.disconnect();$('cloudStatus').textContent=t('تم فصل Drive.','Drive disconnected.')}catch{}finally{busy=false;updateCloud()}};
document.addEventListener('visibilitychange',()=>{playing=!document.hidden;saveLocal()});window.addEventListener('pagehide',saveLocal);
setInterval(()=>{if(playing&&state.moves&&!G.won(state)){state.seconds++;stats();if(state.seconds%5===0)saveLocal()}},1000);
render();saveLocal();updateCloud();
})();
