(function(root){
'use strict';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)), dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const W=34,L=52.5,R=.22,FIXED_DT=1/60;
const distance2=(a,b)=>(a.x-b.x)**2+(a.z-b.z)**2;
const ACTIONS=['pass','shoot','lob','switch'];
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
  const held=[0,1].map(t=>({...inputs[t],pass:false,shoot:false,lob:false,switch:false}));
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
 constructor(options={}){this.settings={mode:options.mode==='local'?'local':'ai',minutes:[3,5,10].includes(+options.minutes)?+options.minutes:5,difficulty:['easy','normal','hard'].includes(options.difficulty)?options.difficulty:'normal'};this.score=[0,0];this.time=0;this.half=1;this.done=false;this.event='kickoff';this.eventTime=1.4;this.selected=[9,20];this.stats={shots:[0,0],passes:[0,0],tackles:[0,0],possession:[0,0],onTarget:[0,0]};this.restartTeam=null;this.goalScorer=null;this.players=[];this.reset(0);}
 direction(t){return (t===0?1:-1)*(this.half===1?1:-1)}
 reset(t){this.players=Array.from({length:22},(_,i)=>{const team=Math.floor(i/11),n=i%11,s=this.direction(team),p=formation[n];return {id:i,team,n,x:p[0]*s,z:p[1]*s,vx:0,vz:0,angle:s>0?0:Math.PI,stamina:1,cool:0,action:'',actionTime:0};});const p=this.players[t*11+9];p.x=0;p.z=-this.direction(t)*1.2;this.ball={x:0,z:0,vx:0,vz:0,y:.22,vy:0,owner:p.id,inHands:false,last:t};this.selected=[9,20];this.selected[t]=p.id;}
 choose(t){const b=this.ball; if(b.owner!==null&&this.players[b.owner].team===t)return b.owner;let best=t*11,rank=Infinity;for(let i=t*11;i<t*11+11;i++){const p=this.players[i],d=dist(p,b)+(p.n===0?10:0);if(d<rank){rank=d;best=i;}}return best;}
 keeperArea(p,b=this.ball){const inside=q=>Math.abs(q.x)<=20.16&&-this.direction(p.team)*q.z>=L-16.5&&Math.abs(q.z)<=L;return p.n===0&&inside(p)&&inside(b);}
 catchBall(p){const b=this.ball;if(!this.keeperArea(p,b))return false;b.owner=p.id;b.inHands=true;b.last=p.team;b.vx=b.vz=b.vy=0;p.angle=this.direction(p.team)>0?0:Math.PI;p.cool=.8;p.action='save';p.actionTime=.55;this.selected[p.team]=p.id;b.x=p.x+Math.sin(p.angle)*.48;b.z=p.z+Math.cos(p.angle)*.48;b.y=1.27;return true;}
 switch(t){if(this.ball.inHands&&this.ball.owner!==null&&this.players[this.ball.owner].team===t)return;const q=this.players.filter(p=>p.team===t).sort((a,b)=>dist(a,this.ball)-dist(b,this.ball));const idx=q.findIndex(p=>p.id===this.selected[t]);this.selected[t]=q[(idx+1)%Math.min(3,q.length)]?.id??q[0].id;}
 kick(p,kind,aim){const b=this.ball;if(b.owner!==p.id&&!(b.owner===null&&b.y<1.15&&dist(p,b)<2.1))return false;const dir=this.direction(p.team),held=!!(b.inHands&&b.owner===p.id&&p.n===0);let dx=0,dz=dir,v=25;
 if(kind==='pass'){const mates=this.players.filter(q=>q.team===p.team&&q.id!==p.id&&q.n!==0);const ax=Number(aim?.x)||0,az=Number(aim?.z)||0,azimuth=Math.hypot(ax,az)>.05?az:dir;mates.sort((a,c)=>{const rank=q=>dist(p,q)-((q.x-p.x)*ax+(q.z-p.z)*azimuth)*.6;return rank(a)-rank(c)});const q=mates[0];const lead=clamp(dist(p,q)/22,.12,.65);dx=clamp(q.x+q.vx*lead,-W+.5,W-.5)-p.x;dz=clamp(q.z+q.vz*lead,-L+.5,L-.5)-p.z;v=clamp(Math.hypot(dx,dz)*1.2,13,27);this.stats.passes[p.team]++;}
 else{dx=clamp((aim?.x||0)*3.4,-3.4,3.4)-p.x;dz=dir*(L+.8)-p.z;const power=clamp(Number(aim?.power)||.65,.25,1);v=kind==='lob'?19+9*power:23+18*power;this.stats.shots[p.team]++;if(Math.abs(dx/(Math.abs(dz)||1))<.7)this.stats.onTarget[p.team]++;}
 const len=Math.hypot(dx,dz)||1;p.angle=Math.atan2(dx,dz);const launch=held?.8:kind==='pass'?.63:1.2;b.owner=null;b.inHands=false;if(held)b.y=kind==='pass'?1.27:.95;b.x=p.x+dx/len*launch;b.z=p.z+dz/len*launch;b.vx=dx/len*v;b.vz=dz/len*v;const power=clamp(Number(aim?.power)||.65,.25,1);b.vy=kind==='lob'?6.1+power*2.2:kind==='shot'?2.1+power*3.2:held?1.7:.65;b.last=p.team;p.cool=.65;p.action=held?(kind==='pass'?'keeperThrow':'keeperKick'):kind==='pass'?'pass':'shoot';p.actionTime=.5;return true;}
 tackle(p){const b=this.ball;if(b.owner===null||b.inHands||this.players[b.owner].team===p.team||p.cool>0)return false;const rival=this.players[b.owner],range=Math.hypot(p.vx,p.vz)>6?2.0:1.6;if(dist(p,rival)>range)return false;p.action='tackle';p.actionTime=.55;p.cool=.65;rival.cool=.65;b.owner=p.id;b.inHands=false;b.last=p.team;b.vy=0;if(p.n===0)this.catchBall(p);this.stats.tackles[p.team]++;return true;}
 restart(kind,team,x,z){const b=this.ball,q=this.players.filter(p=>p.team===team&&(kind==='goalKick'?p.n===0:p.n!==0)).sort((a,c)=>dist(a,{x,z})-dist(c,{x,z}))[0];q.x=clamp(x,-W+.55,W-.55);q.z=clamp(z,-L+.55,L-.55);q.vx=q.vz=0;q.cool=.45;q.angle=Math.atan2(-q.x,this.direction(team)*20);b.x=q.x;b.z=q.z;b.owner=q.id;b.inHands=false;b.vx=b.vz=b.vy=0;b.last=team;b.y=.22;this.selected[team]=q.id;this.event=kind;this.eventTime=1.1;}
 step(dt, inputs=[{},{}]){if(this.done)return; if(!Number.isFinite(dt)||dt<=0)return;dt=clamp(dt,0,.05);if(this.eventTime>0){this.eventTime-=dt;if(this.eventTime<=0&&this.restartTeam!==null){const t=this.restartTeam;this.restartTeam=null;this.goalScorer=null;this.reset(t);this.event='kickoff';this.eventTime=.8;}return}this.event='';this.time+=dt;const duration=this.settings.minutes*60;if(this.half===1&&this.time>=duration/2){this.half=2;this.event='halftime';this.eventTime=2;this.reset(1);return}if(this.time>=duration){this.done=true;this.event='fulltime';return}
 const b=this.ball,oldX=b.x,oldZ=b.z,oldY=b.y;if(b.owner!==null)this.stats.possession[this.players[b.owner].team]+=dt; const human=[true,this.settings.mode==='local'];for(let t=0;t<2;t++){if(human[t]){let inp=inputs[t]||{};if(inp.switch&&!(b.inHands&&b.owner!==null&&this.players[b.owner].team===t))this.switch(t);else if(b.owner!==null&&this.players[b.owner].team===t)this.selected[t]=b.owner;else if(!this.players[this.selected[t]]||dist(this.players[this.selected[t]],b)>23)this.selected[t]=this.choose(t);}}
 const chasers=[this.choose(0),this.choose(1)];
 for(const p of this.players){p.cool=Math.max(0,p.cool-dt);p.actionTime=Math.max(0,(p.actionTime||0)-dt);if(!p.actionTime)p.action=''; const t=p.team,s=this.direction(t),ctrl=human[t]&&this.selected[t]===p.id; let dx=0,dz=0,sprint=false;
 if(ctrl){const i=inputs[t]||{};dx=clamp(Number(i.x)||0,-1,1);dz=clamp(Number(i.z)||0,-1,1);sprint=!!i.sprint;if(i.pass&&!this.kick(p,'pass',i))this.tackle(p);if(i.shoot)this.kick(p,'shot',i);if(i.lob)this.kick(p,'lob',i);}
 else{let tx,tz;const home=formation[p.n];if(p.n===0){if(b.owner===p.id&&p.cool<=0)this.kick(p,'pass',{x:0,z:s});tx=clamp(b.x*.22,-3.2,3.2);tz=-s*(L-3);if(Math.abs(b.z-tz)<9&&Math.abs(b.x)<10){tx=b.x;tz=b.z;}}
 else if(b.owner===p.id){tx=clamp(b.x*.7,-21,21);tz=s*(L-5);if(p.cool<=0){const pressure=this.players.some(q=>q.team!==t&&dist(q,p)<3);if(Math.abs(L-s*p.z)<23&&Math.abs(p.x)<25)this.kick(p,'shot');else if(pressure)this.kick(p,'pass',{x:0,z:s});}}
 else if(chasers[t]===p.id){tx=b.x+b.vx*.13;tz=b.z+b.vz*.13;sprint=true;}
 else{tx=home[0]*s+clamp(b.x*.3,-9,9);tz=home[1]*s+clamp(b.z*.32,-16,16);}
 dx=tx-p.x;dz=tz-p.z;if(Math.hypot(dx,dz)<.55){dx=0;dz=0;}}
 const m=Math.hypot(dx,dz),speed=(sprint&&p.stamina>.12?8.7:6.3)*(ctrl?1: t===1&&!human[1]?({easy:.82,normal:.97,hard:1.09}[this.settings.difficulty]):.96)*(b.owner===p.id?.88:1);if(m>0){dx/=Math.max(1,m);dz/=Math.max(1,m);const target=Math.atan2(dx,dz),delta=Math.atan2(Math.sin(target-p.angle),Math.cos(target-p.angle));if(!(['pass','shoot','receive','keeperThrow','keeperKick'].includes(p.action)&&p.actionTime>.25))p.angle+=clamp(delta,-dt*12,dt*12);p.angle=Math.atan2(Math.sin(p.angle),Math.cos(p.angle));}
 p.stamina=clamp(p.stamina+dt*(sprint&&m>.1?-.09:.055),0,1);const accel=1-Math.exp(-dt*(m>.1?(b.owner===p.id?10:8):15));p.vx+=(dx*speed-p.vx)*accel;p.vz+=(dz*speed-p.vz)*accel;p.x=clamp(p.x+p.vx*dt,-W+0.45,W-.45);p.z=clamp(p.z+p.vz*dt,-L+.4,L-.4);if(Math.abs(p.x)>=W-.45&&p.x*p.vx>0)p.vx=0;if(Math.abs(p.z)>=L-.4&&p.z*p.vz>0)p.vz=0;if(b.inHands&&b.owner===p.id){const sign=-this.direction(p.team);p.x=clamp(p.x,-19.48,19.48);p.z=sign*clamp(sign*p.z,L-16.5+.68,L-.68);}}
 // Separate nearby players before recovering the ball.
 for(let i=0;i<22;i++)for(let j=i+1;j<22;j++){const a=this.players[i],c=this.players[j],dx=a.x-c.x,dz=a.z-c.z,d2=dx*dx+dz*dz;if(d2<.72*.72){const d=Math.sqrt(d2),nx=d>.001?dx/d:1,nz=d>.001?dz/d:0,push=(.72-d)*.5;a.x=clamp(a.x+nx*push,-W,W);c.x=clamp(c.x-nx*push,-W,W);a.z=clamp(a.z+nz*push,-L,L);c.z=clamp(c.z-nz*push,-L,L);}}
 if(b.owner!==null){const p=this.players[b.owner],d=Math.sin(p.angle),z=Math.cos(p.angle);if(b.inHands){b.x=clamp(p.x+d*.48,-20.12,20.12);b.z=clamp(p.z+z*.48,-L+.15,L-.15);b.y=1.27;b.vx=p.vx;b.vz=p.vz;b.vy=0;}else{const touch=.68+Math.sin(this.time*11)*.15*Math.min(1,Math.hypot(p.vx,p.vz)/7);const trapping=p.action==='receive', reach=trapping?.44+.24*Math.abs(1-2*p.actionTime/.5):touch;
 const blend=trapping?1-Math.exp(-22*dt):1;
 b.x+=(p.x+d*reach-b.x)*blend;b.z+=(p.z+z*reach-b.z)*blend;b.y+=(.22-b.y)*blend;b.vx=p.vx;b.vz=p.vz;const rival=this.players.find(q=>q.team!==p.team&&q.cool<=0&&dist(q,b)<.92);if(rival){p.cool=.55;b.owner=rival.id;b.inHands=false;b.last=rival.team;if(rival.n===0)this.catchBall(rival);this.stats.tackles[rival.team]++;}}}
 else{const airborne=b.y>R+.001||b.vy>0;
 b.x+=b.vx*dt;b.z+=b.vz*dt;
 if(airborne){b.y+=b.vy*dt-4.9*dt*dt;b.vy-=9.8*dt;if(b.y<R){b.y=R;b.vy=Math.max(0,-b.vy*.27);if(b.vy<.65)b.vy=0;}}
 else{b.y=R;b.vy=0;}
 const drag=Math.exp(-dt*(airborne?.15:.83));b.vx*=drag;b.vz*=drag;if(!airborne&&Math.hypot(b.vx,b.vz)<.08)b.vx=b.vz=0;
 if(b.y>1.15&&b.y<3.15){const aerial=this.players.filter(p=>p.n!==0&&p.actionTime<=0&&p.cool<=0&&dist(p,b)<1.75).sort((a,c)=>dist(a,b)-dist(c,b))[0];if(aerial){aerial.angle=Math.atan2(b.x-aerial.x,b.z-aerial.z);aerial.action='jump';aerial.actionTime=.62;}}
 if(b.y<2.4&&Math.abs(b.z)<=L&&Math.abs(b.x)<=W){let p=null,best=Infinity,keeper=false;for(const q of this.players){if(q.cool>0)continue;const d=distance2(q,b),canCatch=d<1.7**2&&this.keeperArea(q,b);if(!canCatch&&(b.y>=1.65||d>=1.05**2))continue;if((canCatch&&!keeper)||(canCatch===keeper&&d<best)){p=q;best=d;keeper=canCatch;}}if(p){if(!this.catchBall(p)){b.owner=p.id;b.inHands=false;b.last=p.team;b.vy=0;
  p.angle=Math.atan2(b.x-p.x,b.z-p.z);
  p.action='receive';p.actionTime=.5;
  p.vx*=.35;p.vz*=.35;
  b.vx=b.vz=0;
 }}}}
 const hit=b.inHands?null:crossing(oldX,oldZ,oldY,b);if(hit?.axis==='z'&&Math.abs(hit.x)<3.66&&hit.y<2.44){const t=this.direction(0)*b.z>0?0:1;this.score[t]++;this.event='goal';this.eventTime=2.5;this.restartTeam=1-t;this.goalScorer=t;const q=this.players.filter(p=>p.team===t&&p.n!==0).sort((a,c)=>dist(a,b)-dist(c,b))[0];q.action='celebrate';q.actionTime=2.5;b.owner=null;b.inHands=false;b.vx=b.vz=b.vy=0;return}
 if(hit?.axis==='x'){this.restart('throwIn',1-b.last,Math.sign(b.x)*(W-.5),clamp(hit.z,-L+.7,L-.7));}
 else if(hit?.axis==='z'){const side=Math.sign(b.z),attacking=this.direction(0)===side?0:1;if(b.last===attacking)this.restart('goalKick',1-attacking,clamp(b.x,-4,4),side*(L-5));else this.restart('corner',attacking,Math.sign(b.x||1)*(W-.5),side*(L-.5));}}
 serialize(){return JSON.parse(JSON.stringify({settings:this.settings,score:this.score,time:this.time,half:this.half,done:this.done,event:this.event,eventTime:this.eventTime,restartTeam:this.restartTeam,goalScorer:this.goalScorer,selected:this.selected,stats:this.stats,players:this.players,ball:this.ball}));}
 static restore(s){if(!s||!Array.isArray(s.players)||s.players.length!==22||!Array.isArray(s.score)||s.score.length!==2||!s.score.every(v=>Number.isInteger(v)&&v>=0&&v<1000)||!Number.isFinite(s.time)||s.time<0||s.time>600||![1,2].includes(s.half)||!s.ball||!Array.isArray(s.selected)||s.selected.length!==2||!s.selected.every((id,i)=>Number.isInteger(id)&&Math.floor(id/11)===i))throw Error('Invalid match');
 const fields=['x','z','vx','vz','angle','stamina','cool'];for(let i=0;i<22;i++){let p=s.players[i];if(p.id!==i||p.team!==Math.floor(i/11)||p.n!==i%11||!fields.every(k=>Number.isFinite(p[k])&&Math.abs(p[k])<150))throw Error('Invalid player');}
 if(!['x','z','vx','vz','y','vy'].every(k=>Number.isFinite(s.ball[k])&&Math.abs(s.ball[k])<150)||!(s.ball.owner===null||Number.isInteger(s.ball.owner)&&s.ball.owner>=0&&s.ball.owner<22)||![0,1].includes(s.ball.last)||(s.ball.inHands!==undefined&&typeof s.ball.inHands!=='boolean')||(s.ball.inHands&&(s.ball.owner===null||s.ball.owner%11!==0)))throw Error('Invalid ball');const m=new Match(s.settings);if(s.time>m.settings.minutes*60+.1)throw Error('Invalid time');for(const k of ['score','time','half','players','ball','selected'])m[k]=JSON.parse(JSON.stringify(s[k]));m.ball.inHands=!!m.ball.inHands;m.players.forEach(p=>{p.action=['shoot','pass','receive','tackle','save','celebrate','jump','keeperThrow','keeperKick'].includes(p.action)?p.action:'';p.actionTime=clamp(Number(p.actionTime)||0,0,3)});m.restartTeam=[0,1].includes(s.restartTeam)?s.restartTeam:null;m.goalScorer=[0,1].includes(s.goalScorer)?s.goalScorer:null;m.done=!!s.done;m.event=['goal','kickoff','halftime','restart','throwIn','corner','goalKick','fulltime'].includes(s.event)?s.event:'';m.eventTime=clamp(Number(s.eventTime)||0,0,3);for(const k of ['shots','passes','tackles','onTarget'])if(Array.isArray(s.stats?.[k])&&s.stats[k].length===2&&s.stats[k].every(v=>Number.isInteger(v)&&v>=0&&v<10000))m.stats[k]=s.stats[k];if(Array.isArray(s.stats?.possession)&&s.stats.possession.length===2&&s.stats.possession.every(v=>Number.isFinite(v)&&v>=0&&v<=600))m.stats.possession=[...s.stats.possession];return m;}
}
const api={Match,FixedStepper,FIXED_DT,W,L,dist};if(typeof module!=='undefined')module.exports=api;else root.SakFootballCore=api;
})(globalThis);

