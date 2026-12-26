(function(root){
'use strict';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)), dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const W=34,L=52.5,R=.22,FIXED_DT=1/60,DIVE_TIME=1.65,SLIDE_TIME=1.25;
const diving=p=>p.actionTime>0&&(p.action==='diveLeft'||p.action==='diveRight');
const sliding=p=>p.actionTime>0&&p.action==='slide';
const distance2=(a,b)=>(a.x-b.x)**2+(a.z-b.z)**2;
const ACTIONS=['pass','shoot','lob','switch','skill'];
const TACTICS={balanced:{width:1,attack:1,block:1,press:1,cover:1},attack:{width:1.14,attack:1.45,block:.55,press:1.23,cover:.78},defense:{width:.79,attack:.48,block:1.65,press:.72,cover:1.42}};
const tacticName=v=>Object.hasOwn(TACTICS,v)?v:'balanced';
const AI={easy:{speed:.86,press:12,lead:.2,shot:15,power:.57},normal:{speed:.98,press:20,lead:.35,shot:22,power:.77},hard:{speed:1.07,press:27,lead:.52,shot:27,power:.9}};
function gapToSegment(p,a,b){const dx=b.x-a.x,dz=b.z-a.z,len=dx*dx+dz*dz||1,t=clamp(((p.x-a.x)*dx+(p.z-a.z)*dz)/len,0,1);return Math.hypot(p.x-a.x-dx*t,p.z-a.z-dz*t);}

// Keep discrete inputs until a simulation tick consumes them, regardless of display refresh rate.
class FixedStepper{
 constructor(){this.reset();}
 reset(){this.acc=0;this.pending=[{},{}];}
 advance(match,dt,inputs=[{},{}]){
  if(!Number.isFinite(dt)||dt<0)return 0;
  this.acc+=Math.min(.2,dt);
  for(let t=0;t<2;t++){const i=inputs[t]||{},p=this.pending[t];for(const a of ACTIONS)if(i[a]){p[a]=true;if(a==='shoot'||a==='lob')p.power=i.power;}}
  let steps=0;
  if(this.acc+1e-9<FIXED_DT)return steps;
  const held=[0,1].map(t=>({...inputs[t],pass:false,shoot:false,lob:false,switch:false,skill:false}));
  const first=held.map((i,t)=>({...i,...this.pending[t]}));
  this.pending=[{},{}];
  while(this.acc+1e-9>=FIXED_DT){
   match.step(FIXED_DT,steps?held:first);this.acc=Math.max(0,this.acc-FIXED_DT);steps++;
  }
  return steps;
 }
}
// First crossing of a pitch boundary, including diagonals near the corner.
function crossing(x,z,y,b){
 let hit=null;
 for(const [axis,limit] of [['x',W],['z',L]]){
  if(Math.abs(b[axis])<=limit)continue;
  const from=axis==='x'?x:z,edge=Math.sign(b[axis])*limit;
  const t=Math.abs(from)>limit?0:clamp((edge-from)/(b[axis]-from),0,1);
  if(!hit||t<hit.t)hit={axis,t,x:x+(b.x-x)*t,z:z+(b.z-z)*t,y:y+(b.y-y)*t};
 }
 return hit;
}
const formation=[[0,-48],[-23,-31],[-8,-33],[8,-33],[23,-31],[-19,-12],[0,-15],[19,-12],[-22,10],[0,16],[22,10]];
class Match{
 constructor(options={}){this.settings={mode:options.mode==='local'?'local':'ai',minutes:[3,5,10].includes(+options.minutes)?+options.minutes:5,difficulty:['easy','normal','hard'].includes(options.difficulty)?options.difficulty:'normal',tactics:[tacticName(options.tactics?.[0]),tacticName(options.tactics?.[1])]};this.score=[0,0];this.time=0;this.half=1;this.done=false;this.event='kickoff';this.eventTime=1.4;this.selected=[9,20];this.stats={shots:[0,0],passes:[0,0],tackles:[0,0],possession:[0,0],onTarget:[0,0],completed:[0,0],saves:[0,0]};this.restartTeam=null;this.goalScorer=null;this.players=[];this.reset(0);}
 direction(t){return (t===0?1:-1)*(this.half===1?1:-1)}
 reset(t){this.players=Array.from({length:22},(_,i)=>{const team=Math.floor(i/11),n=i%11,s=this.direction(team),p=formation[n];return {id:i,team,n,x:p[0]*s,z:p[1]*s,vx:0,vz:0,angle:s>0?0:Math.PI,stamina:1,sprintLocked:false,cool:0,skillCooldown:0,skillSide:1,skillAngle:0,slideHit:false,action:'',actionTime:0};});const p=this.players[t*11+9];p.x=0;p.z=-this.direction(t)*1.2;this.ball={x:0,z:0,vx:0,vz:0,y:.22,vy:0,owner:p.id,inHands:false,holdTime:0,last:t,lastPlayer:p.id,delivery:null};this.selected=[9,20];this.selected[t]=p.id;}
 choose(t){const b=this.ball; if(b.owner!==null&&this.players[b.owner].team===t)return b.owner;let best=t*11,rank=Infinity;for(let i=t*11;i<t*11+11;i++){const p=this.players[i],d=dist(p,b)+(p.n===0?10:0);if(d<rank){rank=d;best=i;}}return best;}
 // A single tactical picture per tick keeps coordinated decisions independent of player update order.
 tactic(t,human){
  if(human)return tacticName(this.settings.tactics[t]);
  const late=this.time>this.settings.minutes*60*.62,delta=this.score[t]-this.score[1-t];
  return late&&delta<0?'attack':late&&delta>0?'defense':tacticName(this.settings.tactics[t]);
 }
 tacticalPlan(t,human){
  const b=this.ball,owner=b.owner===null?null:this.players[b.owner],s=this.direction(t),cfg=human?AI.normal:AI[this.settings.difficulty];
  const attacking=owner?.team===t,defending=owner&&owner.team!==t,tactic=this.tactic(t,human),shape=TACTICS[tactic];
  const lead=owner?.id!==undefined ? .16 : cfg.lead;
  const target={x:clamp(b.x+b.vx*lead,-W+.6,W-.6),z:clamp(b.z+b.vz*lead,-L+.6,L-.6)};
  let first=null,second=null,r1=Infinity,r2=Infinity;
  for(let i=t*11+1;i<t*11+11;i++){const p=this.players[i];if(attacking&&p.id===owner.id)continue;const rank=dist(p,target)+(p.n<5&&s*target.z>12?8:0);
   if(rank<r1){second=first;r2=r1;first=p.id;r1=rank;}else if(rank<r2){second=p.id;r2=rank;}}
  return {attacking,defending,owner,target,first:!attacking&&(!defending||r1<cfg.press*shape.press)?first:null,second:defending&&r2<cfg.press*shape.press?second:null,cfg,tactic,shape};
 }
 tacticalTarget(p,plan){
  const b=this.ball,t=p.team,s=this.direction(t),home=formation[p.n],{attacking,defending,owner,target,first,second,shape}=plan;
  if(p.n===0){
   const goalZ=-s*(L-2.5),towardGoal=b.owner===null&&s*b.vz<-3,eta=(goalZ-b.z)/(b.vz||1);
   const projected=towardGoal&&eta>0&&eta<1.45?b.x+b.vx*eta:b.x*.22;
   if(Math.abs(b.z-goalZ)<7&&Math.abs(b.x)<10&&!attacking&&!towardGoal)return {x:b.x,z:b.z};
   return {x:clamp(projected,-3.35,3.35),z:goalZ};
  }
  if(first===p.id)return {...target,sprint:true};
  if(second===p.id){return {x:clamp(target.x+(home[0]>=0?1:-1)*3.3,-W+1,W-1),z:clamp(target.z-s*5*shape.cover,-L+1,L-1),sprint:true};}
  const advance=attacking?(p.n>=5?9:4)*shape.attack:defending?-5*shape.block:0;
  let x=home[0]*s*shape.width+clamp(b.x*(attacking?.18:.32),-10,10);
  let z=home[1]*s+clamp(b.z*.31,-16,16)+s*advance;
  if(attacking&&p.n>=8&&owner){z=s*Math.max(s*z,s*owner.z+5*shape.attack);if(p.n!==9)x=home[0]*s*shape.width+clamp(owner.x*.12,-4,4);}
  return {x:clamp(x,-W+1,W-1),z:clamp(z,-L+1,L-1)};
 }
 passTarget(p,aim){
  const dir=this.direction(p.team),ax=clamp(Number(aim?.x)||0,-1,1),az=clamp(Number(aim?.z)||0,-1,1);
  const dz=Math.hypot(ax,az)>.05?az:dir;
  let best=null,bestRank=Infinity;
  for(const q of this.players){if(q.team!==p.team||q.id===p.id||q.n===0)continue;
   const range=dist(p,q),mag=Math.hypot(ax,dz)||1,dot=((q.x-p.x)*ax+(q.z-p.z)*dz)/(Math.max(.01,range)*mag);
   let rank=range-((q.x-p.x)*ax+(q.z-p.z)*dz)*.6+Math.max(0,.1-dot)*18;
   if(aim?.smart){let lane=20,space=20;for(const r of this.players){if(r.team===p.team)continue;lane=Math.min(lane,gapToSegment(r,p,q));space=Math.min(space,dist(r,q));}
    rank+=Math.max(0,3-lane)*6+Math.max(0,4-space)*3-(q.z-p.z)*dir*.35;
   }
   if(rank<bestRank){bestRank=rank;best=q;}
  }
  return best;
 }
 receiveDelivery(p,save=false){
  const d=this.ball.delivery;if(d){if(d.kind==='pass'&&d.team===p.team&&d.from!==p.id)this.stats.completed[p.team]++;
   if(save&&d.kind==='shot'&&d.team!==p.team)this.stats.saves[p.team]++;
  }this.ball.delivery=null;
 }
 keeperArea(p,b=this.ball){const inside=q=>Math.abs(q.x)<=20.16&&-this.direction(p.team)*q.z>=L-16.5&&Math.abs(q.z)<=L;return p.n===0&&inside(p)&&inside(b);}
 catchBall(p){const b=this.ball;if(!this.keeperArea(p,b))return false;this.receiveDelivery(p,true);b.owner=p.id;b.inHands=true;b.holdTime=0;b.last=p.team;b.lastPlayer=p.id;b.vx=b.vz=b.vy=0;p.angle=this.direction(p.team)>0?0:Math.PI;p.cool=.8;if(!p.action.startsWith('dive')){p.action='save';p.actionTime=.55;}this.selected[p.team]=p.id;b.x=p.x+Math.sin(p.angle)*.48;b.z=p.z+Math.cos(p.angle)*.48;b.y=1.27;return true;}
 switch(t){if(this.ball.inHands&&this.ball.owner!==null&&this.players[this.ball.owner].team===t)return;const q=this.players.filter(p=>p.team===t).sort((a,b)=>dist(a,this.ball)-dist(b,this.ball));const idx=q.findIndex(p=>p.id===this.selected[t]);this.selected[t]=q[(idx+1)%Math.min(3,q.length)]?.id??q[0].id;}
 kick(p,kind,aim){if(diving(p)||sliding(p))return false;const b=this.ball;if(kind==='shot'&&b.owner===null&&b.y>=1.2&&b.y<=2.25&&p.n!==0&&p.cool<=0&&dist(p,b)<1.35)return this.header(p,aim);if(b.owner!==p.id&&!(b.owner===null&&b.y<1.15&&dist(p,b)<2.1))return false;const dir=this.direction(p.team),held=!!(b.inHands&&b.owner===p.id&&p.n===0);let dx=0,dz=dir,v=25;
 if(kind==='pass'){const q=this.passTarget(p,aim);const lead=clamp(dist(p,q)/22,.12,.65);dx=clamp(q.x+q.vx*lead,-W+.5,W-.5)-p.x;dz=clamp(q.z+q.vz*lead,-L+.5,L-.5)-p.z;v=clamp(Math.hypot(dx,dz)*1.2,13,27);this.stats.passes[p.team]++;}
 else{dx=clamp((aim?.x||0)*3.4,-3.4,3.4)-p.x;dz=dir*(L+.8)-p.z;const power=clamp(Number(aim?.power)||.65,.25,1);v=kind==='lob'?19+9*power:23+18*power;(held?this.stats.passes:this.stats.shots)[p.team]++;}
 const len=Math.hypot(dx,dz)||1;p.angle=Math.atan2(dx,dz);const launch=held?.8:kind==='pass'?.63:1.2;b.owner=null;b.inHands=false;b.holdTime=0;if(held)b.y=kind==='pass'?1.27:.95;b.x=p.x+dx/len*launch;b.z=p.z+dz/len*launch;b.vx=dx/len*v;b.vz=dz/len*v;const power=clamp(Number(aim?.power)||.65,.25,1);b.vy=kind==='lob'?6.1+power*2.2:kind==='shot'?2.1+power*3.2:held?1.7:.65;b.last=p.team;b.lastPlayer=p.id;b.delivery={kind:kind==='pass'||held?'pass':'shot',team:p.team,from:p.id};
 if(kind!=='pass'&&!held&&this.shotOnTarget(b))this.stats.onTarget[p.team]++;
 p.cool=.65;p.action=held?(kind==='pass'?'keeperThrow':'keeperKick'):kind==='pass'?'pass':'shoot';p.actionTime=.5;return true;}
 shotOnTarget(ball){
  let {x,z,y,vx,vz,vy}=ball;
  for(let i=0;i<300;i++){const ox=x,oz=z,oy=y,air=y>R+.001||vy>0;
   x+=vx*FIXED_DT;z+=vz*FIXED_DT;
   if(air){y+=vy*FIXED_DT-4.9*FIXED_DT**2;vy-=9.8*FIXED_DT;if(y<R){y=R;vy=Math.max(0,-vy*.27);if(vy<.65)vy=0;}}else{y=R;vy=0;}
   const drag=Math.exp(-FIXED_DT*(air?.15:.83));vx*=drag;vz*=drag;
   const hit=crossing(ox,oz,oy,{x,z,y});if(hit)return hit.axis==='z'&&Math.abs(hit.x)<3.66&&hit.y<2.44;
   if(Math.hypot(vx,vz)<.08)return false;
  }return false;
 }
 header(p,aim={}){
  const b=this.ball;if(diving(p)||sliding(p)||b.owner!==null||p.n===0||p.cool>0||b.y<1.2||b.y>2.25||dist(p,b)>=1.35)return false;
  const dir=this.direction(p.team),dx=clamp(Number(aim.x)||0,-1,1)*3.2-b.x,dz=dir*(L+.7)-b.z,len=Math.hypot(dx,dz)||1;
  const power=clamp(Number(aim.power)||.65,.25,1),speed=16+8*power;
  b.vx=dx/len*speed;b.vz=dz/len*speed;b.vy=1.3+power;b.last=p.team;b.lastPlayer=p.id;
  p.angle=Math.atan2(dx,dz);p.cool=.85;p.action='header';p.actionTime=.62;this.stats.shots[p.team]++;b.delivery={kind:'shot',team:p.team,from:p.id};if(this.shotOnTarget(b))this.stats.onTarget[p.team]++;return true;
 }
 skill(p,aim={}){
  const b=this.ball;if(b.owner!==p.id||b.inHands||p.n===0||p.skillCooldown>0||p.actionTime>0||p.stamina<.16)return false;
  const x=clamp(Number(aim.x)||0,-1,1),z=clamp(Number(aim.z)||0,-1,1),dir=Math.hypot(x,z)>.15?Math.atan2(x,z):p.angle;
  const turn=Math.atan2(Math.sin(dir-p.angle),Math.cos(dir-p.angle));let side=Math.abs(turn)>.35?Math.sign(turn):p.id%2?1:-1;
  if(Math.abs(p.x)>W-2)side=p.x*Math.cos(p.angle)>0?-1:1;
  const angle=p.angle+clamp(turn,-1.17,1.17)+side*(Math.abs(turn)<.35?.48:0);
  p.skillSide=side;p.skillAngle=Math.atan2(Math.sin(angle),Math.cos(angle));p.skillCooldown=1.8;
  p.stamina=clamp(p.stamina-.14,0,1);p.action=side>0?'feintRight':'feintLeft';p.actionTime=.48;return true;
 }
 // Direction-locked sliding challenge: only a low ball inside the moving boot's reach is deflected.
 slide(p,aim={}){
  const b=this.ball;if(p.n===0||p.cool>0||p.actionTime>0||p.stamina<.12||b.inHands||b.owner!==null&&this.players[b.owner].team===p.team)return false;
  const x=clamp(Number(aim.x)||0,-1,1),z=clamp(Number(aim.z)||0,-1,1);
  p.angle=Math.hypot(x,z)>.15?Math.atan2(x,z):dist(p,b)>.05?Math.atan2(b.x-p.x,b.z-p.z):p.angle;
  p.action='slide';p.actionTime=SLIDE_TIME;p.slideHit=false;p.cool=1.55;p.stamina=clamp(p.stamina-.12,0,1);
  return true;
 }
 slideContact(p){
  const b=this.ball,elapsed=SLIDE_TIME-p.actionTime;
  if(!sliding(p)||p.slideHit||elapsed<.14||elapsed>.64||b.inHands||b.y>.65||b.owner!==null&&this.players[b.owner].team===p.team)return false;
  const dx=b.x-p.x,dz=b.z-p.z,sin=Math.sin(p.angle),cos=Math.cos(p.angle),forward=dx*sin+dz*cos,lateral=Math.abs(dx*cos-dz*sin);
  if(forward<-.12||forward>1.65||lateral>.77)return false;
  if(b.owner!==null)this.players[b.owner].cool=Math.max(this.players[b.owner].cool,.43);
  p.slideHit=true;b.owner=null;b.inHands=false;b.holdTime=0;b.last=p.team;b.lastPlayer=p.id;b.vx=sin*6.6;b.vz=cos*6.6;b.vy=.6;b.y=Math.max(R,b.y);
  b.delivery=null;this.stats.tackles[p.team]++;return true;
 }
 tackle(p){const b=this.ball;if(b.owner===null||b.inHands||this.players[b.owner].team===p.team||p.cool>0)return false;const rival=this.players[b.owner],range=Math.hypot(p.vx,p.vz)>6?2.0:1.6;if(dist(p,rival)>range)return false;p.action='tackle';p.actionTime=.55;p.cool=.65;rival.cool=.65;b.owner=p.id;b.inHands=false;b.holdTime=0;b.last=p.team;b.lastPlayer=p.id;b.vy=0;if(p.n===0)this.catchBall(p);b.delivery=null;this.stats.tackles[p.team]++;return true;}
 restart(kind,team,x,z){const b=this.ball,q=this.players.filter(p=>p.team===team&&(kind==='goalKick'?p.n===0:p.n!==0)).sort((a,c)=>dist(a,{x,z})-dist(c,{x,z}))[0];q.x=clamp(x,-W+.55,W-.55);q.z=clamp(z,-L+.55,L-.55);q.vx=q.vz=0;q.cool=.45;q.angle=Math.atan2(-q.x,this.direction(team)*20);b.x=q.x;b.z=q.z;b.owner=q.id;b.inHands=false;b.holdTime=0;b.vx=b.vz=b.vy=0;b.last=team;b.lastPlayer=q.id;b.delivery=null;b.y=.22;this.selected[team]=q.id;this.event=kind;this.eventTime=1.1;}
 step(dt, inputs=[{},{}]){if(this.done)return; if(!Number.isFinite(dt)||dt<=0)return;dt=clamp(dt,0,.05);if(this.eventTime>0){this.eventTime-=dt;if(this.eventTime<=0&&this.restartTeam!==null){const t=this.restartTeam;this.restartTeam=null;this.goalScorer=null;this.reset(t);this.event='kickoff';this.eventTime=.8;}return}this.event='';this.time+=dt;const duration=this.settings.minutes*60;if(this.half===1&&this.time>=duration/2){this.half=2;this.event='halftime';this.eventTime=2;this.reset(1);return}if(this.time>=duration){this.done=true;this.event='fulltime';return}
 const b=this.ball,oldX=b.x,oldZ=b.z,oldY=b.y;
 if(b.inHands&&b.owner!==null){b.holdTime=Math.min(5,(b.holdTime||0)+dt);if(b.holdTime>=5-1e-8)this.kick(this.players[b.owner],'shot',{power:.86,x:0});}
 if(b.owner!==null)this.stats.possession[this.players[b.owner].team]+=dt; const human=[true,this.settings.mode==='local'];for(let t=0;t<2;t++){if(human[t]){let inp=inputs[t]||{};if(inp.switch&&!(b.inHands&&b.owner!==null&&this.players[b.owner].team===t))this.switch(t);else if(b.owner!==null&&this.players[b.owner].team===t)this.selected[t]=b.owner;else if(!this.players[this.selected[t]]||dist(this.players[this.selected[t]],b)>23)this.selected[t]=this.choose(t);}}
 const plans=[this.tacticalPlan(0,human[0]),this.tacticalPlan(1,human[1])];
 for(const p of this.players){p.cool=Math.max(0,p.cool-dt);p.skillCooldown=Math.max(0,(p.skillCooldown||0)-dt);p.actionTime=Math.max(0,(p.actionTime||0)-dt);if(!p.actionTime)p.action=''; const t=p.team,s=this.direction(t),ctrl=human[t]&&this.selected[t]===p.id; let dx=0,dz=0,sprint=false;
 if(p.n===0&&p.cool<=0&&p.actionTime<=0&&b.owner===null&&s*b.vz<-5&&this.keeperArea(p,b)){
  const eta=(p.z-b.z)/b.vz,offset=b.x+b.vx*eta-p.x,height=b.y+b.vy*eta-4.9*eta*eta;
  if(eta>=0&&eta<.48&&Math.abs(offset)>.85&&Math.abs(offset)<3.4&&height<2.65&&height>-.6){
   p.action=offset*s>0?'diveRight':'diveLeft';p.actionTime=DIVE_TIME;p.angle=s>0?0:Math.PI;
  }
 }
 if(ctrl&&!diving(p)&&!sliding(p)){const i=inputs[t]||{};dx=clamp(Number(i.x)||0,-1,1);dz=clamp(Number(i.z)||0,-1,1);sprint=!!i.sprint;if(i.skill&&!i.pass&&!i.shoot&&!i.lob)this.skill(p,i);if(i.pass&&!this.kick(p,'pass',i)){if(p.n===0)this.tackle(p);else this.slide(p,i);}if(i.shoot)this.kick(p,'shot',i);if(i.lob)this.kick(p,'lob',i);}
 else{const plan=plans[t];let target=this.tacticalTarget(p,plan);
 if(!human[t]&&p.n!==0&&plan.defending&&plan.first===p.id&&dist(p,b)<2.6&&dist(p,b)>1.05&&this.settings.difficulty!=='easy'&&!b.inHands)this.slide(p);

 if(p.n===0&&b.owner===p.id&&!b.inHands&&p.cool<=0)this.kick(p,'pass',{x:0,z:s,smart:true});
 else if(p.n!==0&&b.owner===p.id){
  let pressure=null,range=Infinity;for(const r of this.players){if(r.team===t)continue;const d=distance2(r,p);if(d<range){range=d;pressure=r;}}
  const near=Math.sqrt(range),opponent=this.players[(1-t)*11],cfg=plan.cfg;
  target={x:clamp(p.x*.7+(near<4&&pressure?(p.x>=pressure.x?4:-4):0),-24,24),z:s*(L-5),sprint:near<6};
  if(p.cool<=0&&!['feintLeft','feintRight'].includes(p.action)){
   if(L-s*p.z<cfg.shot&&Math.abs(p.x)<19)this.kick(p,'shot',{x:opponent.x>=0?-.79:.79,power:cfg.power});
   else if(near>2.2&&near<4.1&&this.settings.difficulty!=='easy'&&!human[t]&&p.stamina>.45&&p.skillCooldown<=0&&Math.abs(p.x)<W-3)this.skill(p,{x:p.x>=pressure.x?1:-1,z:s});
   else if(near<4.5)this.kick(p,'pass',{x:0,z:s,smart:true});
  }
 }
 if(!human[t]&&p.n>=8&&b.owner===null&&L-s*p.z<21&&b.vy<=0)this.header(p,{x:this.players[(1-t)*11].x>=0?-.7:.7,power:plan.cfg.power});
 dx=target.x-p.x;dz=target.z-p.z;sprint=!!target.sprint;if(Math.hypot(dx,dz)<.55){dx=0;dz=0;}}
 const dive=diving(p),slide=sliding(p);
 if(dive){const elapsed=DIVE_TIME-p.actionTime;dx=elapsed<.50?(p.action==='diveRight'?1:-1)*s*Math.max(0,1-Math.max(0,elapsed-.28)/.22):0;dz=0;sprint=false;p.angle=s>0?0:Math.PI;}
 if(slide){const elapsed=SLIDE_TIME-p.actionTime,glide=Math.max(0,1-elapsed/.69);dx=Math.sin(p.angle)*glide;dz=Math.cos(p.angle)*glide;sprint=false;}

 const feint=b.owner===p.id&&(p.action==='feintLeft'||p.action==='feintRight');
 if(feint){dx=Math.sin(p.skillAngle);dz=Math.cos(p.skillAngle);sprint=false;}
 const m=Math.hypot(dx,dz);if(p.stamina<=.12)p.sprintLocked=true;else if(p.stamina>=.32)p.sprintLocked=false;const sprinting=sprint&&!p.sprintLocked&&m>.1;const speed=(dive?8.4:slide?9.4:feint?7.7:sprinting?8.7:6.3)*(ctrl?1: t===1&&!human[1]?plans[t].cfg.speed:.96)*(b.owner===p.id?.88:1);if(m>0){dx/=Math.max(1,m);dz/=Math.max(1,m);const target=Math.atan2(dx,dz),delta=Math.atan2(Math.sin(target-p.angle),Math.cos(target-p.angle));if(!dive&&!slide&&!(['pass','shoot','receive','header','keeperThrow','keeperKick'].includes(p.action)&&p.actionTime>.25))p.angle+=clamp(delta,-dt*12,dt*12);p.angle=Math.atan2(Math.sin(p.angle),Math.cos(p.angle));}
 p.stamina=clamp(p.stamina+dt*(sprinting?-.09:(m>.1?.045:.075)),0,1);const accel=1-Math.exp(-dt*(dive||slide?13:feint?15:m>.1?(b.owner===p.id?10:8):15));p.vx+=(dx*speed-p.vx)*accel;p.vz+=(dz*speed-p.vz)*accel;p.x=clamp(p.x+p.vx*dt,-W+0.45,W-.45);p.z=clamp(p.z+p.vz*dt,-L+.4,L-.4);if(Math.abs(p.x)>=W-.45&&p.x*p.vx>0)p.vx=0;if(Math.abs(p.z)>=L-.4&&p.z*p.vz>0)p.vz=0;if(b.inHands&&b.owner===p.id){const sign=-this.direction(p.team);p.x=clamp(p.x,-19.48,19.48);p.z=sign*clamp(sign*p.z,L-16.5+.68,L-.68);}}
 // Separate nearby players before recovering the ball.
 for(let i=0;i<22;i++)for(let j=i+1;j<22;j++){const a=this.players[i],c=this.players[j],dx=a.x-c.x,dz=a.z-c.z,d2=dx*dx+dz*dz;if(d2<.72*.72){const d=Math.sqrt(d2),nx=d>.001?dx/d:1,nz=d>.001?dz/d:0,push=(.72-d)*.5;a.x=clamp(a.x+nx*push,-W,W);c.x=clamp(c.x-nx*push,-W,W);a.z=clamp(a.z+nz*push,-L,L);c.z=clamp(c.z-nz*push,-L,L);}}
 for(const p of this.players)if(sliding(p))this.slideContact(p);
 if(b.owner!==null){const p=this.players[b.owner],d=Math.sin(p.angle),z=Math.cos(p.angle);if(b.inHands){b.x=clamp(p.x+d*.48,-20.12,20.12);b.z=clamp(p.z+z*.48,-L+.15,L-.15);b.y=1.27;b.vx=p.vx;b.vz=p.vz;b.vy=0;}else{const touch=.68+Math.sin(this.time*11)*.15*Math.min(1,Math.hypot(p.vx,p.vz)/7);const trapping=p.action==='receive',feint=p.action==='feintLeft'||p.action==='feintRight',bend=feint?Math.sin(Math.PI*(1-p.actionTime/.48))*p.skillSide*.38:0,reach=feint?.43:trapping?.44+.24*Math.abs(1-2*p.actionTime/.5):touch;
 const blend=feint?1-Math.exp(-25*dt):trapping?1-Math.exp(-22*dt):1;
 b.x+=((p.x+d*reach+z*bend)-b.x)*blend;b.z+=((p.z+z*reach-d*bend)-b.z)*blend;b.y+=(.22-b.y)*blend;b.vx=p.vx;b.vz=p.vz;const rival=this.players.find(q=>q.team!==p.team&&q.cool<=0&&dist(q,b)<(feint?.68:.92));if(rival){b.delivery=null;p.cool=.55;b.owner=rival.id;b.inHands=false;b.holdTime=0;b.last=rival.team;b.lastPlayer=rival.id;rival.action='tackle';rival.actionTime=.55;if(rival.n===0)this.catchBall(rival);this.stats.tackles[rival.team]++;}}}
 else{const airborne=b.y>R+.001||b.vy>0;
 b.x+=b.vx*dt;b.z+=b.vz*dt;
 if(airborne){b.y+=b.vy*dt-4.9*dt*dt;b.vy-=9.8*dt;if(b.y<R){b.y=R;b.vy=Math.max(0,-b.vy*.27);if(b.vy<.65)b.vy=0;}}
 else{b.y=R;b.vy=0;}
 const drag=Math.exp(-dt*(airborne?.15:.83));b.vx*=drag;b.vz*=drag;if(!airborne&&Math.hypot(b.vx,b.vz)<.08)b.vx=b.vz=0;
 if(b.y>1.15&&b.y<3.15){const aerial=this.players.filter(p=>p.n!==0&&p.actionTime<=0&&p.cool<=0&&dist(p,b)<1.75).sort((a,c)=>dist(a,b)-dist(c,b))[0];if(aerial){aerial.angle=Math.atan2(b.x-aerial.x,b.z-aerial.z);aerial.action='jump';aerial.actionTime=.62;}}
 if(b.y<2.4&&Math.abs(b.z)<=L&&Math.abs(b.x)<=W){let p=null,best=Infinity,keeper=false;for(const q of this.players){if(q.cool>0||sliding(q)||diving(q)&&DIVE_TIME-q.actionTime>.65)continue;const d=distance2(q,b),canCatch=d<(diving(q)?2.15:1.7)**2&&this.keeperArea(q,b);if(!canCatch&&(b.y>=1.65||d>=1.05**2))continue;if((canCatch&&!keeper)||(canCatch===keeper&&d<best)){p=q;best=d;keeper=canCatch;}}if(p){if(!this.catchBall(p)){this.receiveDelivery(p);b.owner=p.id;b.inHands=false;b.holdTime=0;b.last=p.team;b.lastPlayer=p.id;b.vy=0;
  p.angle=Math.atan2(b.x-p.x,b.z-p.z);
  p.action='receive';p.actionTime=.5;
  p.vx*=.35;p.vz*=.35;
  b.vx=b.vz=0;
 }}}}
 const hit=b.inHands?null:crossing(oldX,oldZ,oldY,b);if(hit?.axis==='z'&&Math.abs(hit.x)<3.66&&hit.y<2.44){const t=this.direction(0)*b.z>0?0:1;this.score[t]++;this.event='goal';this.eventTime=2.5;this.restartTeam=1-t;this.goalScorer=t;b.delivery=null;const last=this.players[b.lastPlayer],q=last?.team===t?last:this.players.filter(p=>p.team===t&&p.n!==0).sort((a,c)=>dist(a,b)-dist(c,b))[0];q.action='celebrate';q.actionTime=2.5;b.owner=null;b.inHands=false;b.holdTime=0;b.vx=b.vz=b.vy=0;return}
 if(hit?.axis==='x'){this.restart('throwIn',1-b.last,Math.sign(b.x)*(W-.5),clamp(hit.z,-L+.7,L-.7));}
 else if(hit?.axis==='z'){const side=Math.sign(b.z),attacking=this.direction(0)===side?0:1;if(b.last===attacking)this.restart('goalKick',1-attacking,clamp(b.x,-4,4),side*(L-5));else this.restart('corner',attacking,Math.sign(b.x||1)*(W-.5),side*(L-.5));}}
 serialize(){return JSON.parse(JSON.stringify({settings:this.settings,score:this.score,time:this.time,half:this.half,done:this.done,event:this.event,eventTime:this.eventTime,restartTeam:this.restartTeam,goalScorer:this.goalScorer,selected:this.selected,stats:this.stats,players:this.players,ball:this.ball}));}
 static restore(s){if(!s||!Array.isArray(s.players)||s.players.length!==22||!Array.isArray(s.score)||s.score.length!==2||!s.score.every(v=>Number.isInteger(v)&&v>=0&&v<1000)||!Number.isFinite(s.time)||s.time<0||s.time>600||![1,2].includes(s.half)||!s.ball||!Array.isArray(s.selected)||s.selected.length!==2||!s.selected.every((id,i)=>Number.isInteger(id)&&Math.floor(id/11)===i))throw Error('Invalid match');
 const fields=['x','z','vx','vz','angle','stamina','cool'];for(let i=0;i<22;i++){let p=s.players[i];if(p.id!==i||p.team!==Math.floor(i/11)||p.n!==i%11||!fields.every(k=>Number.isFinite(p[k])&&Math.abs(p[k])<150))throw Error('Invalid player');}
 if(!['x','z','vx','vz','y','vy'].every(k=>Number.isFinite(s.ball[k])&&Math.abs(s.ball[k])<150)||!(s.ball.owner===null||Number.isInteger(s.ball.owner)&&s.ball.owner>=0&&s.ball.owner<22)||![0,1].includes(s.ball.last)||(s.ball.inHands!==undefined&&typeof s.ball.inHands!=='boolean')||(s.ball.inHands&&(s.ball.owner===null||s.ball.owner%11!==0)))throw Error('Invalid ball');const m=new Match(s.settings);if(s.time>m.settings.minutes*60+.1)throw Error('Invalid time');for(const k of ['score','time','half','players','ball','selected'])m[k]=JSON.parse(JSON.stringify(s[k]));m.ball.inHands=!!m.ball.inHands;m.ball.holdTime=m.ball.inHands&&Number.isFinite(m.ball.holdTime)?clamp(m.ball.holdTime,0,5):0;const delivery=m.ball.delivery;m.ball.delivery=delivery&&['pass','shot'].includes(delivery.kind)&&[0,1].includes(delivery.team)&&Number.isInteger(delivery.from)&&delivery.from>=0&&delivery.from<22&&Math.floor(delivery.from/11)===delivery.team?{kind:delivery.kind,team:delivery.team,from:delivery.from}:null;if(!Number.isInteger(m.ball.lastPlayer)||m.ball.lastPlayer<0||m.ball.lastPlayer>=22||Math.floor(m.ball.lastPlayer/11)!==m.ball.last)m.ball.lastPlayer=m.ball.owner!==null&&m.players[m.ball.owner].team===m.ball.last?m.ball.owner:null;m.players.forEach(p=>{p.sprintLocked=!!p.sprintLocked;p.skillCooldown=clamp(Number(p.skillCooldown)||0,0,1.8);p.slideHit=!!p.slideHit;p.skillSide=p.skillSide===-1?-1:1;p.skillAngle=Number.isFinite(p.skillAngle)?clamp(p.skillAngle,-Math.PI,Math.PI):0;p.action=['shoot','pass','receive','tackle','save','celebrate','jump','header','keeperThrow','keeperKick','feintRight','feintLeft','diveRight','diveLeft','slide'].includes(p.action)?p.action:'';p.actionTime=clamp(Number(p.actionTime)||0,0,3)});m.restartTeam=[0,1].includes(s.restartTeam)?s.restartTeam:null;m.goalScorer=[0,1].includes(s.goalScorer)?s.goalScorer:null;m.done=!!s.done;m.event=['goal','kickoff','halftime','restart','throwIn','corner','goalKick','fulltime'].includes(s.event)?s.event:'';m.eventTime=clamp(Number(s.eventTime)||0,0,3);for(const k of ['shots','passes','tackles','onTarget','completed','saves'])if(Array.isArray(s.stats?.[k])&&s.stats[k].length===2&&s.stats[k].every(v=>Number.isInteger(v)&&v>=0&&v<10000))m.stats[k]=s.stats[k];if(Array.isArray(s.stats?.possession)&&s.stats.possession.length===2&&s.stats.possession.every(v=>Number.isFinite(v)&&v>=0&&v<=600))m.stats.possession=[...s.stats.possession];return m;}
}
// Local match highlights are kept in a bounded buffer; never alter the authoritative match.
class ReplayBuffer{
 constructor(){this.clear();}
 clear(){this.frames=[];this.last=-Infinity;}
 capture(match,force=false){
  if(!force&&match.time-this.last<.095)return;
  if(match.time<this.last)this.clear();
  const frame=match.serialize();frame.event='';frame.eventTime=0;
  for(const p of frame.players)if(p.action==='celebrate'){p.action='';p.actionTime=0;}
  this.frames.push(frame);this.last=frame.time;
  while(this.frames.length>40||this.frames[0].time<frame.time-3.55)this.frames.shift();
 }
 clip(){const f=this.frames;if(f.length<2||f.at(-1).time-f[0].time<.65)return null;return f.slice();}
 static sample(frames,elapsed){
  const time=Math.min(frames.at(-1).time,frames[0].time+Math.max(0,elapsed));
  let hi=frames.findIndex(f=>f.time>=time);if(hi<0)hi=frames.length-1;
  if(!hi)return frames[0];
  const a=frames[hi-1],b=frames[hi],w=clamp((time-a.time)/Math.max(.001,b.time-a.time),0,1),lerp=(x,y)=>x+(y-x)*w;
  const body=(x,y,keys)=>{const p={...(w<.5?x:y)};for(const k of keys)p[k]=lerp(x[k],y[k]);return p;};
  const players=a.players.map((p,i)=>{const q=b.players[i],r=body(p,q,['x','z','vx','vz','actionTime']);r.angle=p.angle+Math.atan2(Math.sin(q.angle-p.angle),Math.cos(q.angle-p.angle))*w;return r;});
  return {...(w<.5?a:b),time,players,ball:body(a.ball,b.ball,['x','z','y','vx','vz','vy'])};
 }
}
const api={Match,ReplayBuffer,FixedStepper,FIXED_DT,W,L,dist};if(typeof module!=='undefined')module.exports=api;else root.SakFootballCore=api;
})(globalThis);

