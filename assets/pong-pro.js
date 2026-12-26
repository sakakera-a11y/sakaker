(()=>{
 const $=id=>document.getElementById(id),arena=document.createElement('dialog');arena.id='sakPongArena';arena.setAttribute('aria-labelledby','sakPongTitle');
 arena.innerHTML=`<header class="sp-row"><h2 id="sakPongTitle"></h2><a id="sakPongSwitch" class="sp-edition-switch"></a><button id="sakPongLanguage" type="button"></button><button id="sakPongAudio" type="button"></button><button id="sakPongExit" type="button" data-sp="home"></button></header>
<div class="sp-settings"><label><span data-sp="format"></span> <select id="sakPongFormat"><option value="timed" data-sp="timed"></option><option value="7" data-sp="seven"></option><option value="11" data-sp="eleven"></option><option value="power" data-sp="powerMatch"></option></select></label><label id="sakPongDurationWrap"><span data-sp="duration"></span> <select id="sakPongDuration"><option value="10">10</option><option value="20">20</option></select></label><label id="sakPongDifficultyWrap"><span data-sp="difficulty"></span> <select id="sakPongDifficulty"><option value="easy" data-sp="easy"></option><option value="normal" selected data-sp="normal"></option><option value="hard" data-sp="hard"></option></select></label><button id="sakPongSolo" data-sp="solo"></button><button id="sakPongLocal" data-sp="local"></button><button id="sakPongPause" type="button" data-sp="pause"></button><button id="sakPongLeave" data-sp="leave"></button></div>
<div class="sp-layout"><div><div class="sp-scoreboard"><div class="sp-team" id="sakPongLeft"></div><div><div id="sakPongScore">0 : 0</div><div id="sakPongTimer">10:00</div></div><div class="sp-team" id="sakPongRight"></div></div><div id="sakPongStats"><span id="sakPongDifficultyLevel"></span><span id="sakPongSpeed"></span><span id="sakPongRally"></span><span id="sakPongBestRally"></span></div><div class="sp-charge" id="sakPongCharge" hidden><span class="sp-charge-hint" data-sp="chargeHelp"></span><progress id="sakPongChargeLeft" max="3" value="0"></progress><button id="sakPongPowerLeft" data-sp="powerLeft"></button><button id="sakPongPowerRight" data-sp="powerRight"></button><progress id="sakPongChargeRight" max="3" value="0"></progress></div><canvas id="sakPongCourt" width="800" height="500" tabindex="0"></canvas><div id="sakPongStatus" role="status"></div><p class="sp-help" data-sp="help"></p></div><details class="sp-online" open><summary data-sp="online"></summary><div id="sakPongAccountSlot"></div><p class="sp-help" data-sp="onlineRules"></p><div class="sp-row"><button id="sakPongCreate" data-sp="create"></button><input id="sakPongCode" maxlength="12" autocomplete="off" spellcheck="false" dir="ltr"><button id="sakPongJoin" data-sp="join"></button><button id="sakPongCopy" data-sp="copy"></button></div><section id="sakPongPublicLobby"><div class="sp-public-head"><b data-sp="publicRooms"></b><span id="sakPongPublicCount">0</span></div><form id="sakPongPublicForm"><input id="sakPongPublicCode" maxlength="12" autocomplete="off" spellcheck="false" dir="ltr"><button type="submit" data-sp="publishRoom"></button></form><div id="sakPongPublicList" aria-live="polite"></div><p data-sp="publicHint"></p></section><aside><b data-sp="chat"></b><div id="sakPongMessages" role="log" aria-live="polite"></div><form id="sakPongSendForm"><input id="sakPongMessage" maxlength="240" autocomplete="off"><button type="submit" data-sp="send"></button></form></aside></details></div>`;
 document.body.append(arena);
 const text={ar:{title:'🏓 بونج',duration:'المدة بالدقائق',difficulty:'الصعوبة',easy:'سهل',normal:'متوسط',hard:'صعب',level:'مستوى الصعوبة',speed:'سرعة الكرة',rally:'الرالي',best:'أفضل رالي',pause:'إيقاف مؤقت',resume:'متابعة',paused:'متوقف مؤقتًا',solo:'ضد الكمبيوتر',create:'إنشاء غرفة',join:'انضمام',copy:'نسخ الرمز',leave:'إنهاء / مغادرة',chat:'محادثة المباراة الخاصة',publicRooms:'الغرف العامة المتاحة',publishRoom:'نشر رقم الغرفة',publicHint:'هذه الخانة لأرقام الغرف فقط بدون محادثة عامة. أنشئ غرفتك ثم انسخ رقمها والصقه هنا ليظهر للجميع، وتبقى محادثة كل غرفة خاصة باللاعبين داخلها.',publicCode:'الصق رقم الغرفة هنا',publicEmpty:'لا توجد غرف منشورة حاليًا',copyPublic:'نسخ',roomPublished:'تم نشر رقم الغرفة للعامة',ownRoomOnly:'يمكنك نشر غرفة أنشأتها أنت وهي بانتظار لاعب فقط.',lobbyError:'تعذر تحديث الغرف العامة.',send:'إرسال',help:'حرّك المضرب بالسحب أو الفأرة أو ↑ ↓ / W S. صاحب الغرفة يسار، والضيف يمين. تنتهي المباراة حسب التوقيت حتى عند إخفاء الصفحة.',idle:'اختر التدريب أو أنشئ غرفة، ويمكنك نشر رقمها في الغرف العامة.',waiting:'بانتظار لاعب — رمز الغرفة: ',playing:'المباراة جارية',ended:'انتهت المباراة',offline:'انقطع اتصال أحد اللاعبين. أُوقفت المباراة.',error:'تعذر الاتصال. تحقق من تسجيل الدخول والإنترنت وقواعد غرف البونج في Firebase.',login:'سجّل الدخول أولًا ثم أعد المحاولة.',invalid:'الرمز غير صالح أو الغرفة ممتلئة أو منتهية.',busy:'جارٍ الاتصال…',copied:'تم نسخ الرمز',copyFail:'انسخ رمز الغرفة من الحقل يدويًا.',sound:'🔊 تشغيل صوت الخلفية',mute:'🔇 إيقاف الصوت',code:'رمز الغرفة',message:'اكتب رسالة…',draw:'تعادل',left:'فاز اللاعب الأيسر',right:'فاز اللاعب الأيمن'},en:{title:'🏓 Pong',duration:'Minutes',difficulty:'Difficulty',easy:'Easy',normal:'Normal',hard:'Hard',level:'Difficulty level',speed:'Ball speed',rally:'Rally',best:'Best rally',pause:'Pause',resume:'Resume',paused:'Paused',solo:'Vs computer',create:'Create room',join:'Join',copy:'Copy code',leave:'End / leave',chat:'Private match chat',publicRooms:'Public rooms available',publishRoom:'Publish room number',publicHint:'Room numbers only — no public chat. Create your room, copy its number and paste it here so everyone can see it; each room chat stays private to its two players.',publicCode:'Paste room number here',publicEmpty:'No rooms are published right now',copyPublic:'Copy',roomPublished:'Room number published publicly',ownRoomOnly:'You can publish only a room you created that is waiting for a player.',lobbyError:'Could not update public rooms.',send:'Send',help:'Drag, move the mouse, or use ↑ ↓ / W S. Host plays left; guest plays right. The match clock continues in background tabs.',idle:'Practice or create a room; you can publish its number in the public rooms board.',waiting:'Waiting for a player — room: ',playing:'Match in progress',ended:'Match ended',offline:'A player disconnected. The match has stopped.',error:'Connection failed. Check sign-in, internet and Firebase Pong room rules.',login:'Sign in first, then try again.',invalid:'Invalid code, or the room is full or closed.',busy:'Connecting…',copied:'Code copied',copyFail:'Copy the code manually from the field.',sound:'🔊 Play background audio',mute:'🔇 Stop audio',code:'Room code',message:'Type a message…',draw:'Draw',left:'Left player wins',right:'Right player wins'}};
 const edition=document.documentElement.dataset.pongEdition,pro=edition==='arena',Core=window.SakPongCore;
 Object.assign(text.ar,{title:pro?'بونج 2 — ساحة الشفق':'بونج — كلاسيك',home:'الرئيسية',format:'النمط',timed:'مباراة زمنية',seven:'أول من يصل إلى 7',eleven:'أول من يصل إلى 11',powerMatch:'تحدي الطاقة (7 نقاط)',local:'لاعبان محليًا',online:'اللعب عبر الإنترنت',onlineRules:'المباريات عبر الإنترنت زمنية (10 أو 20 دقيقة). اختر المدة أعلاه.',powerLeft:'ضربة طاقة • Space',powerRight:'ضربة طاقة • K',chargeHelp:'كل 3 لمسات تشحن ضربة الطاقة التالية',player1:'اللاعب 1',player2:'اللاعب 2',computer:'الكمبيوتر',target:'الهدف',help:'فردي: اسحب المضرب أو استخدم W/S أو ↑/↓. محلي: W/S لليسار، ↑/↓ لليمين، أو اسحب في نصف الملعب الخاص بك. P للإيقاف. يمكن استخدام عصا التحكم أيضًا.',idle:'اختر مباراة فردية أو لاعبين محليًا أو غرفة أونلاين.',sound:'تشغيل المؤثرات',mute:'إيقاف المؤثرات',guest:'الضيف',host:'المضيف',hold:'استعد!',record:'أفضل رالي محلي'});
 Object.assign(text.en,{title:pro?'Pong 2 — Aurora Arena':'Pong — Classic',home:'Home',format:'Format',timed:'Timed match',seven:'First to 7',eleven:'First to 11',powerMatch:'Power rally (7 points)',local:'Local two-player',online:'Online play',onlineRules:'Online matches are timed (10 or 20 minutes). Choose the duration above.',powerLeft:'Power shot • Space',powerRight:'Power shot • K',chargeHelp:'Three returns charge your next power shot',player1:'Player 1',player2:'Player 2',computer:'Computer',target:'Target',help:'Solo: drag or use W/S or ↑/↓. Local: W/S on the left, ↑/↓ on the right, or drag your half of the court. P pauses. A gamepad stick also works.',idle:'Choose a solo match, local two-player or an online room.',sound:'Sound effects on',mute:'Sound effects off',guest:'Guest',host:'Host',hold:'Get ready!',record:'Local best rally'});
 const lang=()=>document.documentElement.lang==='en'?'en':'ar',t=k=>text[lang()][k];
 const canvas=$('sakPongCourt'),ctx=canvas.getContext('2d');let statusKey='idle',statusExtra='',mode='',role='',room='',api,db,uid,unsubs=[],disconnectHook,lobbyDisconnectHook,lobbyUnsub=null,lobbyRooms={},chatCache={},heartbeat,offset=0,roomData=null,busy=false,generation=0,ended=false,endAt=0,lastFrame=0,lastSend=0,raf=0,lastChat=0,stateWritePending=false;
 const keys=new Set(),STATE_INTERVAL=45,clamp=Core.clamp,aiProfiles=Core.profiles;
 let y1=210,y2=210,ball=Core.serve(1),scores=[0,0],audio=false,aiOffset=0,drawnScore='',drawnTimer='',drawnLevel='',drawnStats='',paused=false,pausedAt=0,rally=0,bestRally=0,netTarget=null,acc=0,target=0,power=false,charge=[0,0],armed=[false,false],ready=0,previousY=[210,210],trail=[],flash=0,record=0,soundContext,endReason='ended';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 try{record=Number(localStorage.getItem('sak-pong-best-'+edition))||0}catch(e){}
 const offline=()=>mode==='solo'||mode==='local';
 const courtLayer=document.createElement('canvas');courtLayer.width=800;courtLayer.height=500;const courtCtx=courtLayer.getContext('2d');
 const palette=pro?{top:'#202858',bottom:'#0a1230',line:'#849dcc',accent:'#94f8fa',left:'#75effb',right:'#ffabdd'}:{top:'#225b42',bottom:'#0b3025',line:'#c8dfc1',accent:'#ffdc8a',left:'#ead59c',right:'#e2f4e2'};
 function paintCourt(){
  const g=courtCtx.createLinearGradient(0,0,800,500);g.addColorStop(0,palette.top);g.addColorStop(1,palette.bottom);courtCtx.fillStyle=g;courtCtx.fillRect(0,0,800,500);
  for(let i=0;i<10;i++){courtCtx.fillStyle=i%2?'#ffffff05':'#00000009';courtCtx.fillRect(i*80,0,80,500)}
  courtCtx.strokeStyle=palette.line+'95';courtCtx.lineWidth=2;courtCtx.strokeRect(12,12,776,476);courtCtx.setLineDash([5,11]);courtCtx.beginPath();courtCtx.moveTo(400,14);courtCtx.lineTo(400,486);courtCtx.stroke();courtCtx.setLineDash([]);
  courtCtx.beginPath();courtCtx.arc(400,250,66,0,Math.PI*2);courtCtx.stroke();courtCtx.beginPath();courtCtx.arc(400,250,3,0,Math.PI*2);courtCtx.fillStyle=palette.line;courtCtx.fill();
  if(pro){courtCtx.strokeStyle='#a1c4ff18';for(let i=1;i<8;i++){courtCtx.beginPath();courtCtx.moveTo(i*100,13);courtCtx.lineTo(i*100,487);courtCtx.stroke()}}
 }
 paintCourt();
 function tone(kind){if(!audio||!soundContext)return;try{const osc=soundContext.createOscillator(),gain=soundContext.createGain(),at=soundContext.currentTime;osc.type='sine';osc.frequency.setValueAtTime(kind==='point'?360:kind==='power'?780:kind==='wall'?180:540,at);osc.frequency.exponentialRampToValueAtTime(kind==='point'?190:120,at+.085);gain.gain.setValueAtTime(.07,at);gain.gain.exponentialRampToValueAtTime(.001,at+.09);osc.connect(gain).connect(soundContext.destination);osc.start(at);osc.stop(at+.1)}catch(e){}}
 function difficultyLevel(){return Math.min(8,1+Math.floor((scores[0]+scores[1])/3))}
 function currentSpeedLimit(){return (pro&&offline()?1050:950)+(difficultyLevel()-1)*45}
 function refreshAiOffset(){const profile=aiProfiles[$('sakPongDifficulty').value]||aiProfiles.normal;aiOffset=(Math.random()-.5)*2*Math.max(8,profile.error-(difficultyLevel()-1)*4)}
 function moveComputer(dt){const profile=aiProfiles[$('sakPongDifficulty').value]||aiProfiles.normal;const speed=Math.min(540,profile.speed+(difficultyLevel()-1)*16);const aim=ball.vx>0?Core.predict(ball,742,profile.lookAhead)-40+aiOffset:210;y2=clamp(y2+clamp(aim-y2,-speed*dt,speed*dt),15,405)}
 function remember(){if(!offline()||bestRally<=record)return;record=bestRally;try{localStorage.setItem('sak-pong-best-'+edition,String(record))}catch(e){}}
 function arm(side){if(power&&offline()&&!ended&&!paused&&charge[side]>=3){armed[side]=true;drawnStats='';controls();tone('power')}}
 function status(key,extra=''){statusKey=key;statusExtra=extra;$('sakPongStatus').textContent=t(key)+extra;}
 function labels(){arena.dir=lang()==='ar'?'rtl':'ltr';document.documentElement.dir=arena.dir;document.title='SAKAKER — '+t('title');$('sakPongLanguage').textContent=lang()==='ar'?'English':'العربية';$('sakPongSwitch').textContent=pro?(lang()==='ar'?'بونج كلاسيك':'Pong Classic'):(lang()==='ar'?'بونج 2':'Pong 2');$('sakPongSwitch').href='/pong.html?edition='+(pro?'classic':'arena')+'&lang='+lang();drawnStats=drawnLevel=drawnTimer='';$('sakPongTitle').textContent=t('title');arena.querySelectorAll('[data-sp]').forEach(el=>el.textContent=t(el.dataset.sp));$('sakPongCode').placeholder=t('code');$('sakPongCode').setAttribute('aria-label',t('code'));$('sakPongPublicCode').placeholder=t('publicCode');$('sakPongPublicCode').setAttribute('aria-label',t('publicCode'));$('sakPongMessage').placeholder=t('message');$('sakPongMessage').setAttribute('aria-label',t('message'));$('sakPongExit').setAttribute('aria-label',t('home'));canvas.setAttribute('aria-label',t('help'));$('sakPongAudio').textContent=t(audio?'mute':'sound');renderLobby();status(statusKey,statusExtra);}
 function controls(){
  for(const id of ['sakPongCreate','sakPongJoin','sakPongSolo','sakPongLocal','sakPongDuration','sakPongDifficulty','sakPongFormat','sakPongLanguage'])$(id).disabled=busy||!!mode;
  $('sakPongDifficultyWrap').hidden=mode==='online';$('sakPongLeave').disabled=busy||!mode;$('sakPongCopy').disabled=!room;$('sakPongPause').hidden=!offline();$('sakPongPause').disabled=busy||!offline()||ended||!endAt;$('sakPongPause').textContent=t(paused?'resume':'pause');$('sakPongMessage').disabled=mode!=='online'||ended||!endAt;
  $('sakPongCharge').hidden=!power||!offline();$('sakPongPowerRight').hidden=mode==='solo';$('sakPongChargeRight').hidden=mode==='solo';
  $('sakPongPowerLeft').disabled=charge[0]<3||armed[0]||ended||paused;$('sakPongPowerRight').disabled=charge[1]<3||armed[1]||ended||paused;
  $('sakPongChargeLeft').value=charge[0];$('sakPongChargeRight').value=charge[1];
  $('sakPongLeft').textContent=t(mode==='online'?'host':'player1');$('sakPongRight').textContent=t(mode==='online'?'guest':mode==='solo'?'computer':'player2');
  arena.dataset.inMatch=String(offline());$('sakPongSwitch').hidden=!!mode;updateShare();
 }
 function reset(){y1=y2=210;ball=Core.serve(1);scores=[0,0];ended=false;endReason='ended';paused=false;pausedAt=0;rally=0;bestRally=0;netTarget=null;lastFrame=0;lastSend=0;acc=0;target=0;power=false;charge=[0,0];armed=[false,false];ready=0;previousY=[210,210];trail=[];flash=0;drawnScore=drawnTimer=drawnLevel=drawnStats='';refreshAiOffset();}
 function serve(direction){ball=Core.serve(direction,difficultyLevel());rally=0;trail=[];refreshAiOffset();if(offline())ready=.75}
 function simulate(dt,velocity){
  if(ready>0){ready=Math.max(0,ready-dt);return}
  const result=Core.advance(ball,[y1,y2],dt,{limit:currentSpeedLimit(),vel:velocity,boost:power?armed:[]});
  if(result.hit>=0){const side=result.hit;const wasArmed=armed[side];rally++;bestRally=Math.max(bestRally,rally);remember();if(power){if(wasArmed){armed[side]=false;charge[side]=0}else {charge[side]=Math.min(3,charge[side]+1);if(mode==='solo'&&side===1&&charge[side]===3)armed[side]=true}controls()}tone(wasArmed?'power':'hit');flash=.12}
  else if(result.walls)tone('wall');
  if(result.point>=0){scores[result.point]++;tone('point');flash=.22;if(offline()&&Core.matchOver(scores,target)){finish();return}serve(result.point===0?-1:1)}
 }
 function draw(){
  ctx.shadowBlur=0;ctx.drawImage(courtLayer,0,0);
  if(pro&&!reduced&&mode&&!paused&&!ended&&ready<=0){trail.push({x:ball.x,y:ball.y});if(trail.length>8)trail.shift();trail.forEach((p,i)=>{ctx.globalAlpha=(i+1)/trail.length*.24;ctx.fillStyle=palette.accent;ctx.beginPath();ctx.arc(p.x,p.y,3+i*.52,0,Math.PI*2);ctx.fill()});ctx.globalAlpha=1}
  for(const [x,y,color,side] of [[36,y1,palette.left,0],[750,y2,palette.right,1]]){ctx.shadowBlur=pro&&!reduced?13:0;ctx.shadowColor=color;ctx.fillStyle=color;ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,14,80,5);else ctx.rect(x,y,14,80);ctx.fill();if(armed[side]){ctx.lineWidth=3;ctx.strokeStyle='#fff';ctx.stroke()}}
  ctx.shadowBlur=pro&&!reduced?14:3;ctx.shadowColor=palette.accent;ctx.fillStyle=palette.accent;ctx.beginPath();ctx.arc(ball.x,ball.y,8,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
  if(flash>0&&!reduced){ctx.strokeStyle=palette.accent;ctx.globalAlpha=Math.min(.7,flash*3);ctx.lineWidth=4;ctx.strokeRect(12,12,776,476);ctx.globalAlpha=1}
  if((ready>0&&offline()&&!ended)||paused||ended){ctx.fillStyle='#09121fc0';ctx.fillRect(245,215,310,70);ctx.fillStyle='#ffffff';ctx.font='bold 22px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(t(ended?(endReason==='ended'?(scores[0]===scores[1]?'draw':scores[0]>scores[1]?'left':'right'):'offline'):paused?'paused':'hold'),400,250);}
  const scoreText=scores[0]+' : '+scores[1];if(scoreText!==drawnScore){$('sakPongScore').textContent=scoreText;drawnScore=scoreText}
  const guest=mode==='online'&&role==='guest';const levelText=t('level')+' '+difficultyLevel();if(levelText!==drawnLevel){$('sakPongDifficultyLevel').textContent=levelText;drawnLevel=levelText}
  const speedNow=Math.round(Math.hypot(ball.vx,ball.vy)),statsText=[speedNow,rally,bestRally,record,guest,lang()].join('|');if(statsText!==drawnStats){$('sakPongSpeed').hidden=guest;$('sakPongRally').hidden=guest;$('sakPongBestRally').hidden=guest;$('sakPongSpeed').textContent=t('speed')+': '+speedNow;$('sakPongRally').textContent=t('rally')+': '+rally;$('sakPongBestRally').textContent=t('best')+': '+bestRally+' · '+t('record')+': '+record;drawnStats=statsText}
  const seconds=Math.max(0,Math.ceil((endAt-((paused?pausedAt:Date.now())+offset))/1000));const choice=$('sakPongFormat').value,selected=choice==='power'?7:Number(choice)||0;const timerText=mode?(target?t('target')+' '+target:(endAt?`${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`:'—')):(selected?t('target')+' '+selected:$('sakPongDuration').value+':00');if(timerText!==drawnTimer){$('sakPongTimer').textContent=timerText;drawnTimer=timerText}
 }
 function finish(reason='ended'){if(ended)return;ended=true;endReason=reason;paused=false;pausedAt=0;remember();status(reason,reason==='ended'?' — '+t(scores[0]===scores[1]?'draw':scores[0]>scores[1]?'left':'right'):'');controls();}
 function togglePause(){if(!offline()||ended||!endAt)return;if(!paused){paused=true;pausedAt=Date.now();keys.clear();status('paused')}else{endAt+=Date.now()-pausedAt;paused=false;pausedAt=0;status('playing');lastFrame=performance.now()}controls();}
 function frame(now){if(!arena.open)return;const dt=lastFrame?Math.min(.066,Math.max(0,(now-lastFrame)/1000)):0;lastFrame=now;flash=Math.max(0,flash-dt);
  if(mode&&!ended&&endAt&&!paused){
   const speed=520*dt,delta=(down,up)=>(Number(down)-Number(up))*speed;
   const l=delta(keys.has('s')||(mode!=='local'&&keys.has('ArrowDown')),keys.has('w')||(mode!=='local'&&keys.has('ArrowUp')));
   if(role==='guest')y2=clamp(y2+l,15,405);else y1=clamp(y1+l,15,405);
   if(mode==='local')y2=clamp(y2+delta(keys.has('ArrowDown'),keys.has('ArrowUp')),15,405);
   let pads=[];try{pads=Array.from(navigator.getGamepads?.()||[]).filter(Boolean)}catch(e){}const axis=pad=>{if(!pad)return 0;const v=(pad.buttons[13]?.pressed?1:0)-(pad.buttons[12]?.pressed?1:0)||pad.axes[1]||0;return Math.abs(v)>.18?clamp(v,-1,1):0};
   if(role==='guest')y2=clamp(y2+axis(pads[0])*speed,15,405);else y1=clamp(y1+axis(pads[0])*speed,15,405);
   if(mode==='local')y2=clamp(y2+axis(pads[1])*speed,15,405);
   if(mode==='solo')moveComputer(dt);
   const velocity=[dt?clamp((y1-previousY[0])/dt,-620,620):0,dt?clamp((y2-previousY[1])/dt,-620,620):0];previousY=[y1,y2];
   if(!target&&Date.now()+offset>=endAt)finish();
   else if(offline()||role==='host'){acc=Math.min(.08,acc+dt);while(acc>=1/120&&!ended){simulate(1/120,velocity);acc-=1/120}}
   else if(mode==='online'&&role==='guest'&&netTarget){const k=Math.min(1,dt*18);ball.x+=(netTarget.x-ball.x)*k;ball.y+=(netTarget.y-ball.y)*k;y1+=(netTarget.left-y1)*k;}
   if(mode==='online'&&now-lastSend>STATE_INTERVAL){lastSend=now;sendState();}
  }draw();raf=requestAnimationFrame(frame);
 }
 const pointerSides=new Map();
 function move(e){if(!mode||ended||paused||!endAt)return;const rect=canvas.getBoundingClientRect();const y=clamp((e.clientY-rect.top)/rect.height*500-40,15,405);let side=role==='guest'?1:0;if(mode==='local')side=pointerSides.get(e.pointerId)??Number(e.clientX>=rect.left+rect.width/2);if(side===1)y2=y;else y1=y;}
 canvas.addEventListener('pointerdown',e=>{const rect=canvas.getBoundingClientRect();pointerSides.set(e.pointerId,Number(e.clientX>=rect.left+rect.width/2));canvas.setPointerCapture(e.pointerId);canvas.focus({preventScroll:true});move(e)});canvas.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||pointerSides.has(e.pointerId))move(e)});for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,e=>pointerSides.delete(e.pointerId));
 arena.addEventListener('keydown',e=>{if(/^(INPUT|SELECT|TEXTAREA|BUTTON|A)$/.test(e.target.tagName))return;const key=e.key.length===1?e.key.toLowerCase():e.key;if(key==='p'&&offline()){e.preventDefault();if(!e.repeat)togglePause();return}if(power&&(key===' '||key==='k')){e.preventDefault();if(!e.repeat)arm(key==='k'?1:0);return}if(['ArrowUp','ArrowDown','w','s'].includes(key)){e.preventDefault();keys.add(key)}});window.addEventListener('keyup',e=>keys.delete(e.key.length===1?e.key.toLowerCase():e.key));window.addEventListener('blur',()=>keys.clear());
 document.addEventListener('visibilitychange',()=>{keys.clear();if(document.hidden&&offline()&&!paused&&!ended)togglePause()});
 $('sakPongPowerLeft').onclick=()=>{arm(0);canvas.focus()};$('sakPongPowerRight').onclick=()=>{arm(1);canvas.focus()};
 const accountBar=document.createElement('div');accountBar.className='sp-row';accountBar.innerHTML='<span id="sakPongAccount" role="status"></span><button type="button" id="sakPongLogin"></button>';accountBar.classList.add('sp-account');$('sakPongAccountSlot').append(accountBar);
 let authSDK=null,authLoading=null,authListener=null,gameSession=false,authFailure=false;
 function accountLabel(){const en=lang()==='en',user=window.firebaseAuth?.currentUser;$('sakPongLogin').hidden=!!user;$('sakPongLogin').disabled=!authSDK;$('sakPongLogin').textContent=en?'Sign in with Google':'تسجيل الدخول عبر Google';$('sakPongAccount').textContent=user?(en?'Game account: ':'حساب اللعبة: ')+String(user.displayName||user.email||user.uid).slice(0,70):authFailure?(en?'Sign-in could not load. Reopen the game to retry.':'تعذر تجهيز تسجيل الدخول. أعد فتح اللعبة للمحاولة.'):authSDK?(en?'Sign in here to play online.':'سجّل الدخول هنا للعب أونلاين.'):(en?'Restoring your account…':'جارٍ استعادة حسابك…');}
 async function ensureGameAccount(){
  if(authLoading)return authLoading;
  authLoading=(async()=>{authFailure=false;accountLabel();
   const until=Date.now()+10000;while(!window.firebaseAuth&&Date.now()<until)await new Promise(r=>setTimeout(r,100));
   if(!window.firebaseAuth)throw Error('error');
   authSDK=await import('https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js');
   await window.firebaseAuth.authStateReady();
   if(!authListener)authListener=authSDK.onAuthStateChanged(window.firebaseAuth,user=>{gameSession=arena.open&&!!user;if(!user){stopLobby();if(mode==='online'){release(true);status('login')}}else if(arena.open){startLobby().catch(()=>{})}accountLabel();});
   gameSession=arena.open&&!!window.firebaseAuth.currentUser;accountLabel();
  })().catch(e=>{authFailure=true;accountLabel();throw e}).finally(()=>{authLoading=null});
  return authLoading;
 }
 $('sakPongLogin').onclick=async()=>{
  if(!authSDK)return;
  $('sakPongLogin').disabled=true;
  try{await authSDK.signInWithPopup(window.firebaseAuth,new authSDK.GoogleAuthProvider());gameSession=arena.open;accountLabel();await startLobby();if(!mode)status('idle');}
  catch(e){if(!mode)status(e.code==='auth/popup-closed-by-user'?'login':'error');}
  finally{accountLabel();}
 };
 new MutationObserver(accountLabel).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 async function connect(){await ensureGameAccount();if(!window.firebaseAuth?.currentUser){$('sakPongLogin').focus();throw Error('login')}if(!arena.open||!gameSession)throw Error('error');if(!api)api=await import('https://www.gstatic.com/firebasejs/12.16.0/firebase-database.js');db=window.firebaseRTDB;uid=window.firebaseAuth.currentUser.uid;if(!db)throw Error('error');}
 const path=p=>api.ref(db,'pongRoomsV1/'+room+(p?'/'+p:''));
 const lobbyRoot=()=>api.ref(db,'pongLobbyV1');
 const lobbyPath=code=>api.ref(db,'pongLobbyV1/'+code);
 function renderLobby(){const box=$('sakPongPublicList');if(!box)return;box.replaceChildren();const rooms=Object.entries(lobbyRooms||{}).filter(([code,data])=>/^[A-F0-9]{12}$/.test(code)&&data&&data.status==='waiting').sort((a,b)=>(Number(b[1].created)||0)-(Number(a[1].created)||0)).slice(0,40);$('sakPongPublicCount').textContent=String(rooms.length);if(!rooms.length){const empty=document.createElement('div');empty.id='sakPongPublicEmpty';empty.textContent=t('publicEmpty');box.append(empty);return}for(const [code] of rooms){const item=document.createElement('div');item.className='sp-public-room';const value=document.createElement('code');value.textContent=code;const copy=document.createElement('button');copy.type='button';copy.textContent=t('copyPublic');copy.onclick=async()=>{try{await navigator.clipboard.writeText(code);$('sakPongCode').value=code;status('copied')}catch(e){$('sakPongCode').value=code;$('sakPongCode').focus();$('sakPongCode').select();status('copyFail')}};item.append(value,copy);box.append(item)}}
 function stopLobby(){if(lobbyUnsub){try{lobbyUnsub()}catch(e){}lobbyUnsub=null}lobbyRooms={};renderLobby();}
 function renderPrivateChat(){const box=$('sakPongMessages');if(!box)return;box.replaceChildren();const allowed=new Set([roomData?.host,roomData?.guest].filter(Boolean));Object.values(chatCache||{}).forEach(m=>{if(!allowed.has(m.uid))return;const p=document.createElement('p');p.textContent=String(m.name||'Player').slice(0,40)+': '+String(m.text||'').slice(0,240);box.append(p)});box.scrollTop=box.scrollHeight;}
 async function startLobby(){await connect();if(lobbyUnsub)return;lobbyUnsub=api.onValue(api.query(lobbyRoot(),api.limitToLast(50)),snap=>{lobbyRooms=snap.val()||{};renderLobby()},()=>{lobbyRooms={};renderLobby();if(!offline())status('lobbyError')});}
 async function removeLobbyCode(code){if(!api||!db||!/^[A-F0-9]{12}$/.test(code))return;try{await api.remove(lobbyPath(code))}catch(e){}}
 async function sendState(){if(!room||!api||stateWritePending)return;stateWritePending=true;const state=role==='host'?{x:clamp(ball.x,0,800),y:ball.y,left:y1,right:y2,a:scores[0],b:scores[1]}:{y:y2};try{await api.set(path(role==='host'?'state':'paddle'),state)}catch(e){finish('offline')}finally{stateWritePending=false}}
 async function release(closeRemote=true){generation++;clearInterval(heartbeat);unsubs.forEach(fn=>fn());unsubs=[];const leavingRoom=room,leavingRole=role;if(disconnectHook){try{await disconnectHook.cancel()}catch(e){}disconnectHook=null}if(lobbyDisconnectHook){try{await lobbyDisconnectHook.cancel()}catch(e){}lobbyDisconnectHook=null}if(closeRemote&&leavingRoom&&api){if(leavingRole==='host')await removeLobbyCode(leavingRoom);try{await api.set(api.ref(db,'pongRoomsV1/'+leavingRoom+'/meta/status'),'closed')}catch(e){}}room='';mode='';role='';endAt=0;roomData=null;chatCache={};stateWritePending=false;$('sakPongMessages').replaceChildren();keys.clear();controls();}
 async function watch(token){
  unsubs.push(api.onValue(api.ref(db,'.info/serverTimeOffset'),s=>{offset=Number(s.val())||0}));
  disconnectHook=api.onDisconnect(path('meta/status'));await disconnectHook.set('closed');
  if(token!==generation)return;
  unsubs.push(api.onValue(path('meta'),snap=>{if(token!==generation)return;const data=snap.val();if(!data){finish('offline');return}roomData=data;if(data.status==='closed'){finish('offline');return}if(data.guest&&data.start){endAt=data.start+data.minutes*60000;$('sakPongDuration').value=String(data.minutes);if(role==='host')removeLobbyCode(room);status('playing')}else status('waiting',room);renderPrivateChat();controls();},()=>finish('offline')));
  unsubs.push(api.onValue(path(role==='host'?'paddle':'state'),snap=>{const s=snap.val();if(!s||token!==generation)return;if(role==='host'){if(Number.isFinite(s.y))y2=clamp(s.y,15,405)}else if([s.x,s.y,s.left,s.a,s.b].every(Number.isFinite)){netTarget={x:clamp(s.x,-10,810),y:clamp(s.y,0,500),left:clamp(s.left,15,405)};scores=[Math.max(0,s.a),Math.max(0,s.b)];}},()=>finish('offline')));
  unsubs.push(api.onValue(api.query(path('chat'),api.limitToLast(50)),snap=>{chatCache=snap.val()||{};renderPrivateChat()},()=>status('error')));
  unsubs.push(api.onValue(api.ref(db,'.info/connected'),s=>{if(s.val()===false&&endAt)finish('offline')}));
 }
 async function online(join){if(busy||mode)return;busy=true;controls();status('busy');let token=++generation,remoteSession=false;
  try{await connect();if(token!==generation)return;reset();
   if(join){
    const candidate=$('sakPongCode').value.replace(/[^A-Fa-f0-9]/g,'').slice(0,12).toUpperCase();
    $('sakPongCode').value=candidate;
    if(!/^[A-F0-9]{12}$/.test(candidate))throw Error('invalid');
    const metaRef=api.ref(db,'pongRoomsV1/'+candidate+'/meta');
    const result=await api.runTransaction(metaRef,m=>{if(!m||m.status!=='waiting'||m.guest||m.host===uid)return;return {...m,guest:uid,status:'playing',start:api.serverTimestamp()};});
    if(!result.committed||result.snapshot.val()?.guest!==uid)throw Error('invalid');
    room=candidate;role='guest';remoteSession=true;
   }else{
    const candidate=Array.from(crypto.getRandomValues(new Uint8Array(6)),n=>n.toString(16).padStart(2,'0')).join('').toUpperCase();
    const metaRef=api.ref(db,'pongRoomsV1/'+candidate+'/meta');
    await api.set(metaRef,{host:uid,status:'waiting',minutes:Number($('sakPongDuration').value),created:api.serverTimestamp()});
    room=candidate;role='host';remoteSession=true;$('sakPongCode').value=room;$('sakPongPublicCode').value='';
   }
   if(token!==generation){await release(true);return;}
   mode='online';$('sakPongFormat').value='timed';$('sakPongMessages').replaceChildren();await watch(token);canvas.focus();
  }catch(e){await release(remoteSession);status(['login','invalid'].includes(e.message)?e.message:'error')}finally{busy=false;controls()}
 }
 function startOffline(kind){if(mode||busy)return;reset();mode=kind;role='host';offset=0;const selected=$('sakPongFormat').value;power=pro&&selected==='power';target=power?7:Number(selected)||0;endAt=Date.now()+Number($('sakPongDuration').value)*60000;ready=.75;status('playing');controls();arena.querySelector('.sp-online').open=false;canvas.focus({preventScroll:true});}
 $('sakPongSolo').onclick=()=>startOffline('solo');$('sakPongLocal').onclick=()=>startOffline('local');
 $('sakPongCreate').onclick=()=>online(false);$('sakPongJoin').onclick=()=>online(true);$('sakPongPause').onclick=togglePause;$('sakPongLeave').onclick=async()=>{await release(true);reset();status('idle');controls();arena.querySelector('.sp-online').open=true};
 const normalizeRoomCode=input=>{input.value=input.value.replace(/[^A-Fa-f0-9]/g,'').slice(0,12).toUpperCase();};
 $('sakPongCode').addEventListener('input',()=>normalizeRoomCode($('sakPongCode')));
 $('sakPongPublicCode').addEventListener('input',()=>normalizeRoomCode($('sakPongPublicCode')));
 $('sakPongCode').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();if(!busy&&!mode)online(true)}});
 $('sakPongPublicForm').onsubmit=async e=>{e.preventDefault();const code=$('sakPongPublicCode').value.trim().toUpperCase();if(!/^[A-F0-9]{12}$/.test(code)){status('invalid');return}try{await connect();const metaSnap=await api.get(api.ref(db,'pongRoomsV1/'+code+'/meta'));const meta=metaSnap.val();if(!meta||meta.host!==uid||meta.status!=='waiting'||meta.guest){status('ownRoomOnly');return}await api.set(lobbyPath(code),{code,status:'waiting',created:api.serverTimestamp()});if(room===code&&role==='host'){if(lobbyDisconnectHook){try{await lobbyDisconnectHook.cancel()}catch(err){}}lobbyDisconnectHook=api.onDisconnect(lobbyPath(code));await lobbyDisconnectHook.remove()}$('sakPongPublicCode').value='';status('roomPublished')}catch(err){status('lobbyError')}};
 $('sakPongCopy').onclick=async()=>{if(!room)return;try{await navigator.clipboard.writeText(room);$('sakPongCode').value=room;status('copied')}catch(e){$('sakPongCode').value=room;$('sakPongCode').focus();$('sakPongCode').select();status('copyFail')}};
 const updateShare=()=>{};
 const invitation=(new URL(location.href).searchParams.get('pongRoom')||'').replace(/[^A-Fa-f0-9]/g,'').slice(0,12).toUpperCase();
 if(/^[A-F0-9]{12}$/.test(invitation)){$('sakPongCode').value=invitation;}
 $('sakPongSendForm').onsubmit=async e=>{e.preventDefault();const message=$('sakPongMessage').value.trim();const me=window.firebaseAuth?.currentUser?.uid,allowed=me&&(me===roomData?.host||me===roomData?.guest);if(mode!=='online'||ended||!endAt||!allowed||!message||Date.now()-lastChat<1000)return;lastChat=Date.now();try{await api.push(path('chat'),{uid:me,name:String(window.firebaseAuth.currentUser.displayName||'Player').slice(0,40),text:message.slice(0,240),time:api.serverTimestamp()});$('sakPongMessage').value=''}catch(e){status('error')}};
 $('sakPongAudio').onclick=()=>{audio=!audio;if(audio){try{soundContext=soundContext||new (window.AudioContext||window.webkitAudioContext)();soundContext.resume().then(()=>tone('hit')).catch(()=>{})}catch(e){audio=false}}labels()};
 $('sakPongLanguage').onclick=()=>{const next=lang()==='ar'?'en':'ar';const url=new URL(location.href);url.searchParams.set('lang',next);history.replaceState(null,'',url);document.documentElement.lang=next;};
 $('sakPongExit').onclick=async()=>{if(mode)await release(true);location.assign('/index.html')};
 $('sakPongFormat').value=pro?'power':'timed';if(!pro)$('sakPongFormat').querySelector('[value=power]').remove();
 $('sakPongFormat').addEventListener('change',()=>{drawnTimer='';draw()});
 new MutationObserver(()=>{labels();controls();draw()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 labels();controls();draw();$('sakPongDifficulty').addEventListener('change',refreshAiOffset);$('sakPongDuration').addEventListener('change',()=>{drawnTimer='';draw()});
 arena.show();reset();labels();controls();draw();ensureGameAccount().then(()=>{if(window.firebaseAuth?.currentUser)return startLobby()}).catch(()=>{});raf=requestAnimationFrame(frame);
 if(invitation)arena.querySelector('.sp-online').open=true;
})();