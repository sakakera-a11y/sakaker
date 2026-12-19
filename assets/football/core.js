(function(root){
'use strict';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)), dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const W=34,L=52.5, formation=[[0,-48],[-23,-31],[-8,-33],[8,-33],[23,-31],[-19,-12],[0,-15],[19,-12],[-22,10],[0,16],[22,10]];
class Match{
 constructor(options={}){this.settings={mode:options.mode==='local'?'local':'ai',minutes:[3,5,10].includes(+options.minutes)?+options.minutes:5,difficulty:['easy','normal','hard'].includes(options.difficulty)?options.difficulty:'normal'};this.score=[0,0];this.time=0;this.half=1;this.done=false;this.event='kickoff';this.eventTime=1.4;this.selected=[9,20];this.stats={shots:[0,0],passes:[0,0]};this.players=[];this.reset(0);}
 direction(t){return (t===0?1:-1)*(this.half===1?1:-1)}
 reset(t){this.players=Array.from({length:22},(_,i)=>{const team=Math.floor(i/11),n=i%11,s=this.direction(team),p=formation[n];return {id:i,team,n,x:p[0]*s,z:p[1]*s,vx:0,vz:0,angle:s>0?0:Math.PI,stamina:1,cool:0};});const p=this.players[t*11+9];p.x=0;p.z=-this.direction(t)*1.2;this.ball={x:0,z:0,vx:0,vz:0,y:.22,vy:0,owner:p.id,last:t};this.selected=[9,20];this.selected[t]=p.id;}
 choose(t){const b=this.ball; if(b.owner!==null&&this.players[b.owner].team===t)return b.owner;return this.players.filter(p=>p.team===t).sort((a,bp)=>(dist(a,b)+(a.n===0?10:0))-(dist(bp,b)+(bp.n===0?10:0)))[0].id;}
 switch(t){const q=this.players.filter(p=>p.team===t).sort((a,b)=>dist(a,this.ball)-dist(b,this.ball));const idx=q.findIndex(p=>p.id===this.selected[t]);this.selected[t]=q[(idx+1)%Math.min(3,q.length)]?.id??q[0].id;}
 kick(p,kind,aim){const b=this.ball;if(b.owner!==p.id&&!(b.owner===null&&dist(p,b)<2.1))return false;const dir=this.direction(p.team);let dx=0,dz=dir,v=25;
 if(kind==='pass'){const mates=this.players.filter(q=>q.team===p.team&&q.id!==p.id&&q.n!==0);const ax=aim?.x||0,az=aim?.z||dir;mates.sort((a,c)=>{const rank=q=>dist(p,q)-((q.x-p.x)*ax+(q.z-p.z)*az)*.6;return rank(a)-rank(c)});const q=mates[0];dx=q.x-p.x;dz=q.z-p.z;v=clamp(dist(p,q)*1.2,13,27);this.stats.passes[p.team]++;}
 else{dx=clamp((aim?.x||0)*3.4,-3.4,3.4)-p.x;dz=dir*(L+.8)-p.z;v=34;this.stats.shots[p.team]++;}
 const len=Math.hypot(dx,dz)||1;b.owner=null;b.x=p.x+dx/len*1.2;b.z=p.z+dz/len*1.2;b.vx=dx/len*v;b.vz=dz/len*v;b.vy=kind==='shot'?3.2:.8;b.last=p.team;p.cool=.65;return true;}
 step(dt, inputs=[{},{}]){if(this.done)return; dt=clamp(dt,0,.05);if(this.eventTime>0){this.eventTime-=dt;return}this.event='';this.time+=dt;const duration=this.settings.minutes*60;if(this.half===1&&this.time>=duration/2){this.half=2;this.event='halftime';this.eventTime=2;this.reset(1);return}if(this.time>=duration){this.done=true;this.event='fulltime';return}
 const b=this.ball; const human=[true,this.settings.mode==='local'];for(let t=0;t<2;t++){if(human[t]){let inp=inputs[t]||{};if(inp.switch)this.switch(t);else if(b.owner!==null&&this.players[b.owner].team===t)this.selected[t]=b.owner;else if(!this.players[this.selected[t]]||dist(this.players[this.selected[t]],b)>23)this.selected[t]=this.choose(t);}}
 const chasers=[this.choose(0),this.choose(1)];
 for(const p of this.players){p.cool=Math.max(0,p.cool-dt); const t=p.team,s=this.direction(t),ctrl=human[t]&&this.selected[t]===p.id; let dx=0,dz=0,sprint=false;
 if(ctrl){const i=inputs[t]||{};dx=Number(i.x)||0;dz=Number(i.z)||0;sprint=!!i.sprint;if(i.pass)this.kick(p,'pass',i);if(i.shoot)this.kick(p,'shot',i);}
 else{let tx,tz;const home=formation[p.n];if(p.n===0){tx=clamp(b.x*.22,-3.2,3.2);tz=-s*(L-3);if(Math.abs(b.z-tz)<9&&Math.abs(b.x)<10){tx=b.x;tz=b.z;}}
 else if(b.owner===p.id){tx=clamp(b.x*.7,-21,21);tz=s*(L-5);if(p.cool<=0){const pressure=this.players.some(q=>q.team!==t&&dist(q,p)<3);if(Math.abs(L-s*p.z)<23&&Math.abs(p.x)<25)this.kick(p,'shot');else if(pressure)this.kick(p,'pass',{x:0,z:s});}}
 else if(chasers[t]===p.id){tx=b.x+b.vx*.13;tz=b.z+b.vz*.13;sprint=true;}
 else{tx=home[0]*s+clamp(b.x*.3,-9,9);tz=home[1]*s+clamp(b.z*.32,-16,16);}
 dx=tx-p.x;dz=tz-p.z;if(Math.hypot(dx,dz)<.55){dx=0;dz=0;}}
 const m=Math.hypot(dx,dz),speed=(sprint&&p.stamina>.12?8.7:6.3)*(ctrl?1: t===1&&!human[1]?({easy:.82,normal:.97,hard:1.09}[this.settings.difficulty]):.96)*(b.owner===p.id?.88:1);if(m>0){dx/=Math.max(1,m);dz/=Math.max(1,m);p.angle=Math.atan2(dx,dz);}
 p.stamina=clamp(p.stamina+dt*(sprint&&m>.1?-.09:.055),0,1);p.vx=dx*speed;p.vz=dz*speed;p.x=clamp(p.x+p.vx*dt,-W+0.45,W-.45);p.z=clamp(p.z+p.vz*dt,-L+.4,L-.4);}
 // Separate nearby players before recovering the ball.
 for(let i=0;i<22;i++)for(let j=i+1;j<22;j++){const a=this.players[i],c=this.players[j],dx=a.x-c.x,dz=a.z-c.z,d=Math.hypot(dx,dz);if(d>.001&&d<.72){const push=(.72-d)*.5/d;a.x=clamp(a.x+dx*push,-W,W);c.x=clamp(c.x-dx*push,-W,W);a.z=clamp(a.z+dz*push,-L,L);c.z=clamp(c.z-dz*push,-L,L);}}
 if(b.owner!==null){const p=this.players[b.owner],d=Math.sin(p.angle),z=Math.cos(p.angle);b.x=p.x+d*.72;b.z=p.z+z*.72;b.y=.22;b.vx=p.vx;b.vz=p.vz;const rival=this.players.find(q=>q.team!==p.team&&q.cool<=0&&dist(q,b)<.92);if(rival){p.cool=.55;b.owner=rival.id;b.last=rival.team;}}
 else{b.x+=b.vx*dt;b.z+=b.vz*dt;b.y+=b.vy*dt;b.vy-=9.8*dt;if(b.y<.22){b.y=.22;b.vy=Math.max(0,-b.vy*.27);}const drag=Math.exp(-dt*.62);b.vx*=drag;b.vz*=drag;
 if(b.y<2){const candidates=this.players.filter(p=>p.cool<=0&&dist(p,b)<(p.n===0?1.65:1.05)).sort((a,c)=>dist(a,b)-dist(c,b));if(candidates.length){const p=candidates[0];b.owner=p.id;b.last=p.team;b.vy=0;}}}
 if(Math.abs(b.z)>L&&Math.abs(b.x)<3.66&&b.y<2.44){const t=this.direction(0)*b.z>0?0:1;this.score[t]++;this.event='goal';this.eventTime=2.5;this.reset(1-t);return}
 if(Math.abs(b.x)>W||Math.abs(b.z)>L){const t=1-b.last,q=this.players.filter(p=>p.team===t&&p.n!==0).sort((a,c)=>dist(a,b)-dist(c,b))[0];b.x=clamp(b.x,-W+.8,W-.8);b.z=clamp(b.z,-L+.8,L-.8);q.x=b.x;q.z=b.z;b.owner=q.id;b.vx=b.vz=b.vy=0;b.last=t;b.y=.22;this.event='restart';this.eventTime=.7;}}
 serialize(){return JSON.parse(JSON.stringify({settings:this.settings,score:this.score,time:this.time,half:this.half,done:this.done,event:this.event,eventTime:this.eventTime,selected:this.selected,stats:this.stats,players:this.players,ball:this.ball}));}
 static restore(s){if(!s||!Array.isArray(s.players)||s.players.length!==22||!Array.isArray(s.score)||s.score.length!==2||!s.score.every(v=>Number.isInteger(v)&&v>=0&&v<1000)||!Number.isFinite(s.time)||s.time<0||s.time>600||![1,2].includes(s.half)||!s.ball||!Array.isArray(s.selected)||s.selected.length!==2||!s.selected.every((id,i)=>Number.isInteger(id)&&Math.floor(id/11)===i))throw Error('Invalid match');
 const fields=['x','z','vx','vz','angle','stamina','cool'];for(let i=0;i<22;i++){let p=s.players[i];if(p.id!==i||p.team!==Math.floor(i/11)||p.n!==i%11||!fields.every(k=>Number.isFinite(p[k])&&Math.abs(p[k])<150))throw Error('Invalid player');}
 if(!['x','z','vx','vz','y','vy'].every(k=>Number.isFinite(s.ball[k])&&Math.abs(s.ball[k])<150)||!(s.ball.owner===null||Number.isInteger(s.ball.owner)&&s.ball.owner>=0&&s.ball.owner<22)||![0,1].includes(s.ball.last))throw Error('Invalid ball');const m=new Match(s.settings);if(s.time>m.settings.minutes*60+.1)throw Error('Invalid time');for(const k of ['score','time','half','players','ball','selected'])m[k]=JSON.parse(JSON.stringify(s[k]));m.done=!!s.done;m.event=['goal','kickoff','halftime','restart','fulltime'].includes(s.event)?s.event:'';m.eventTime=clamp(Number(s.eventTime)||0,0,3);for(const k of ['shots','passes'])if(Array.isArray(s.stats?.[k])&&s.stats[k].length===2&&s.stats[k].every(v=>Number.isInteger(v)&&v>=0&&v<10000))m.stats[k]=s.stats[k];return m;}
}
const api={Match,W,L,dist};if(typeof module!=='undefined')module.exports=api;else root.SakFootballCore=api;
})(globalThis);
