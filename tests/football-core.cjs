const assert=require('node:assert/strict');const {Match,L}=require('../assets/football/core.js');
const m=new Match({mode:'local',minutes:3});assert.equal(m.players.length,22);assert.equal(m.players.filter(p=>p.team===0).length,11);assert.equal(m.players.filter(p=>p.team===1).length,11);
m.eventTime=0;let start=m.players[9].z;for(let i=0;i<40;i++)m.step(.025,[{z:1},{}]);assert.ok(m.players[9].z>start);
m.ball.owner=m.selected[0];assert.ok(m.kick(m.players[m.selected[0]],'pass',{z:1}));assert.equal(m.stats.passes[0],1);assert.equal(m.ball.owner,null);
m.ball.owner=null;m.ball.x=0;m.ball.z=L-.1;m.ball.vz=25;m.ball.vx=0;m.ball.y=.3;m.ball.vy=0;for(const p of m.players){p.x=20;p.z=0;p.cool=2;}m.step(.025);assert.deepEqual(m.score,[1,0]);assert.equal(m.event,'goal');
const restored=Match.restore(m.serialize());assert.deepEqual(restored.serialize(),m.serialize());assert.throws(()=>Match.restore({}));assert.throws(()=>Match.restore({...m.serialize(),players:[]}));
const end=new Match({minutes:3});end.eventTime=0;end.time=89.99;end.step(.025);assert.equal(end.half,2);assert.equal(end.event,'halftime');end.eventTime=0;end.time=179.99;end.step(.025);assert.ok(end.done);
const ai=new Match({minutes:3});for(let i=0;i<4000;i++)ai.step(.025,[{x:Math.sin(i/70),z:1,shoot:i%100===0},{}]);assert.ok(ai.players.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.z)));assert.ok(ai.time>80);
console.log('Football simulation: 22 players, controls, passing, goals, halftime, match finish, save/restore, AI: passed.');
// Set-piece classification and shot-power response.
function boundary(x,z,last){const g=new Match({minutes:3});g.eventTime=0;for(const p of g.players){p.x=15;p.z=0;p.cool=2;}Object.assign(g.ball,{owner:null,x,z,y:.22,vx:0,vz:0,vy:0,last});g.step(.025);return g;}
assert.equal(boundary(34.5,0,0).event,'throwIn');
assert.equal(boundary(12,L+.2,0).event,'goalKick');
assert.equal(boundary(12,L+.2,1).event,'corner');
function shot(power){const g=new Match({minutes:3}),p=g.players[g.ball.owner];g.kick(p,'shot',{power});return Math.hypot(g.ball.vx,g.ball.vz);}
assert.ok(shot(1)>shot(.25));
const duel=new Match({mode:'local'}),owner=duel.players[duel.ball.owner],defender=duel.players[20];defender.x=owner.x+.9;defender.z=owner.z;assert.ok(duel.tackle(defender));assert.equal(duel.ball.owner,20);assert.equal(duel.stats.tackles[1],1);
console.log('Set pieces, shot power, and tackles passed.');

const trap=new Match({mode:'local'});
trap.eventTime=0;
const recipient=trap.players[6];
Object.assign(recipient,{x:0,z:5});
trap.step(.016,[{pass:true,z:1},{}]);
assert.equal(trap.players[9].action,'pass');
assert.equal(trap.ball.owner,null);
for(let i=0;i<100&&trap.ball.owner===null;i++)trap.step(.016);
assert.equal(trap.ball.owner,6);
assert.equal(recipient.action,'receive');
assert.equal(Match.restore(trap.serialize()).players[6].action,'receive');
for(let i=0;i<35;i++)trap.step(.016);
assert.equal(recipient.action,'');
console.log('Pass, controlled first touch and mid-animation restore passed.');

function keeperMatch(team,y=1.92){const a=new Match({mode:'local'});a.eventTime=0;for(const q of a.players){q.x=12;q.z=0;q.cool=2;}const k=a.players[team*11],sign=-a.direction(team);Object.assign(k,{x:0,z:sign*(L-4),vx:0,vz:0,cool:0});a.selected[team]=k.id;Object.assign(a.ball,{x:0,z:k.z+ a.direction(team)*.65,y,vx:0,vz:0,vy:0,owner:null,inHands:false,last:1-team});a.step(.025);return {a,k};}
for(const team of [0,1]){
 const {a,k}=keeperMatch(team);assert.equal(a.ball.owner,k.id);assert.equal(a.ball.inHands,true);assert.ok(a.ball.y>1);
 const rival=a.players[(1-team)*11+9];Object.assign(rival,{x:k.x,z:k.z,cool:0});assert.equal(a.tackle(rival),false);
 a.step(.025);assert.equal(a.ball.owner,k.id);assert.equal(a.ball.inHands,true);a.switch(team);assert.equal(a.selected[team],k.id);
 const snap=Match.restore(a.serialize());assert.equal(snap.ball.inHands,true);assert.equal(snap.ball.owner,k.id);
 assert.ok(a.kick(k,'pass',{z:a.direction(team)}));assert.equal(a.ball.inHands,false);assert.equal(a.ball.owner,null);assert.equal(k.action,'keeperThrow');assert.ok(a.ball.y>1);
}
const punt=keeperMatch(0);assert.ok(punt.a.kick(punt.k,'shot',{power:1}));assert.equal(punt.a.ball.owner,null);assert.equal(punt.a.ball.inHands,false);assert.equal(punt.k.action,'keeperKick');assert.ok(Math.hypot(punt.a.ball.vx,punt.a.ball.vz)>30);
const outside=keeperMatch(0);outside.k.z=0;outside.a.ball.z=0;outside.a.ball.x=0;outside.a.ball.inHands=false;outside.a.ball.owner=null;assert.equal(outside.a.catchBall(outside.k),false);
const legacy=outside.a.serialize();delete legacy.ball.inHands;assert.equal(Match.restore(legacy).ball.inHands,false);
console.log('Both keepers catch, hold, protect, throw, punt and restore; penalty area restriction passed.');

const Ceremony=require('../assets/football/intro.js');const lineup=new Match({mode:'local'});const startCeremony=Ceremony.frame(0),endCeremony=Ceremony.frame(Ceremony.END);assert.equal(startCeremony.stage,'opening');assert.equal(endCeremony.stage,'done');for(let id=0;id<22;id++){const f=Ceremony.frame(Ceremony.OPEN+(id+.5)*Ceremony.PER_PLAYER);assert.equal(f.stage,'names');assert.equal(f.id,id);const start=Ceremony.player(lineup.players[id],startCeremony),end=Ceremony.player(lineup.players[id],endCeremony);assert.equal(start.z,0);assert.equal(end.x,lineup.players[id].x);assert.equal(end.z,lineup.players[id].z);assert.equal(end.vx,0);assert.equal(end.vz,0);}assert.equal(Ceremony.coach(0,endCeremony).x,34.85);assert.equal(Ceremony.coach(1,endCeremony).x,-34.85);for(let i=0;i<3;i++)assert.equal(Ceremony.official(i,endCeremony).z,Ceremony.officialEnd(i).z);assert.equal(lineup.time,0);console.log('Intro timeline: 22 consecutive names, lineup, coaches and officials reaching match positions without advancing the match clock passed.');


// The browser's simulation must not depend on rendering cadence.
const {FixedStepper,FIXED_DT,W}=require('../assets/football/core.js');
function simulateAt(hz){const m=new Match({mode:'local'}),stepper=new FixedStepper();m.eventTime=0;
 for(let i=0;i<hz*3;i++)stepper.advance(m,1/hz,[{x:.2,z:1,sprint:true},{}]);return m.serialize();}
assert.deepEqual(simulateAt(30),simulateAt(60));
assert.deepEqual(simulateAt(60),simulateAt(144));
const pulse=new Match({mode:'local'}),timer=new FixedStepper();pulse.eventTime=0;
assert.equal(timer.advance(pulse,FIXED_DT/2,[{lob:true,power:1},{}]),0);
assert.equal(timer.advance(pulse,FIXED_DT/2,[{},{}]),1);
assert.equal(pulse.stats.shots[0],1);assert.ok(pulse.ball.vy>7);
timer.advance(pulse,.2,[{},{}]);assert.equal(pulse.stats.shots[0],1);
const resetTimer=new FixedStepper(),resetMatch=new Match();resetMatch.eventTime=0;
resetTimer.advance(resetMatch,FIXED_DT/2,[{shoot:true},{}]);resetTimer.reset();resetTimer.advance(resetMatch,FIXED_DT,[{},{}]);assert.equal(resetMatch.stats.shots[0],0);
console.log('Fixed-step timing agrees exactly at 30, 60 and 144 Hz; buffered lob and reset pass.');

function freeBall(x,z,y,vx,vz,vy,last=0){const m=new Match({mode:'local'});m.eventTime=0;for(const p of m.players)Object.assign(p,{x:18,z:0,cool:10});Object.assign(m.ball,{x,z,y,vx,vz,vy,last,owner:null,inHands:false});return m;}
const diagonal=freeBall(W-.1,L-.8,.22,20,30,0);diagonal.step(.05);assert.equal(diagonal.event,'throwIn');
const inside=freeBall(3.4,L-.1,.4,12,30,0);inside.step(.05);assert.equal(inside.event,'goal');
const outsidePost=freeBall(3.85,L-.1,.4,-12,30,0);outsidePost.step(.05);assert.equal(outsidePost.event,'goalKick');
const overBar=freeBall(0,L-.1,2.6,0,30,-5);overBar.step(.05);assert.equal(overBar.event,'goalKick');
const rolling=freeBall(0,0,.22,1,0,0);for(let i=0;i<360;i++)rolling.step(FIXED_DT);assert.equal(rolling.ball.y,.22);assert.equal(rolling.ball.vy,0);assert.equal(rolling.ball.vx,0);
const airborne=freeBall(0,0,2.5,0,0,0);let airbornePlayer=airborne.players[9];airbornePlayer.x=0;airbornePlayer.z=0;assert.equal(airborne.kick(airbornePlayer,'shot'),false);
const overlap=new Match({mode:'local'});overlap.eventTime=0;const a=overlap.players[9],c=overlap.players[20];Object.assign(a,{x:0,z:0,vx:0,vz:0});Object.assign(c,{x:0,z:0,vx:0,vz:0});overlap.step(FIXED_DT);assert.ok(Math.hypot(a.x-c.x,a.z-c.z)>=.71);
console.log('Goal-line crossing, corner ordering, over-bar shot, resting ball and overlap recovery passed.');

const tactical=new Match({mode:'ai',difficulty:'hard'});tactical.eventTime=0;
const striker=tactical.players[9],wing=tactical.players[8],mid=tactical.players[6];Object.assign(striker,{x:0,z:13});Object.assign(tactical.ball,{x:0,z:13,owner:9,vx:0,vz:0});
const attack=tactical.tacticalPlan(0,true);assert.equal(attack.attacking,true);assert.ok(tactical.tacticalTarget(wing,attack).z>striker.z);assert.ok(tactical.tacticalTarget(mid,attack).z> -15);
const defense=tactical.tacticalPlan(1,false);assert.equal(defense.defending,true);assert.notEqual(defense.first,defense.second);assert.ok(defense.first!==null);
const planner=new Match({mode:'ai'}),passer=planner.players[9];for(const p of planner.players){p.x=30;p.z=-30;}Object.assign(passer,{x:0,z:0});Object.assign(planner.players[6],{x:0,z:9});Object.assign(planner.players[7],{x:8,z:10});Object.assign(planner.players[12],{x:0,z:4});assert.equal(planner.passTarget(passer,{z:1}).id,6);assert.equal(planner.passTarget(passer,{z:1,smart:true}).id,7);
const savePlan=new Match({mode:'ai'});Object.assign(savePlan.ball,{owner:null,x:0,z:25,vx:3,vz:28});const keeper=savePlan.players[11];const predicted=savePlan.tacticalTarget(keeper,savePlan.tacticalPlan(1,false));assert.ok(predicted.x>1&&predicted.x<=3.35);
const fatigue=new Match({mode:'local'});fatigue.eventTime=0;const runner=fatigue.players[9];runner.stamina=.10;fatigue.step(FIXED_DT,[{z:1,sprint:true},{}]);assert.equal(runner.sprintLocked,true);assert.ok(runner.stamina>.10);runner.stamina=.33;fatigue.step(FIXED_DT,[{z:1,sprint:true},{}]);assert.equal(runner.sprintLocked,false);assert.ok(runner.stamina<.33);
const header=freeBall(0,20,1.9,0,0,-1);Object.assign(header.players[9],{x:0,z:20,cool:0});assert.ok(header.kick(header.players[9],'shot',{power:1}));assert.equal(header.players[9].action,'header');assert.ok(header.ball.vz>20);assert.equal(header.stats.shots[0],1);assert.equal(Match.restore(header.serialize()).players[9].action,'header');
const scorer=freeBall(0,L-.1,.4,0,25,0);scorer.ball.lastPlayer=8;scorer.step(FIXED_DT);assert.equal(scorer.event,'goal');assert.equal(scorer.players[8].action,'celebrate');
const older=scorer.serialize();delete older.ball.lastPlayer;older.players.forEach(p=>delete p.sprintLocked);const upgraded=Match.restore(older);assert.equal(upgraded.ball.lastPlayer,null);assert.ok(upgraded.players.every(p=>p.sprintLocked===false));
for(const difficulty of ['easy','normal','hard']){const full=new Match({minutes:3,difficulty});for(let i=0;i<18000&&!full.done;i++){full.step(FIXED_DT,[{z:1,x:Math.sin(i/180),sprint:i%300<90,pass:i%107===0,shoot:i%251===0},{}]);}assert.ok(full.done);assert.ok(full.players.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.z)&&p.stamina>=0&&p.stamina<=1));assert.ok(Number.isFinite(full.ball.y));}
console.log('Tactical support/pressing, passing lanes, keeper prediction, sprint recovery, headers, scorer attribution, legacy saves and full matches at all difficulties passed.');

// Feint: controlled burst with a real directional cut, stamina cost and cooldown.
const dribble=new Match({mode:'local'});dribble.eventTime=0;const dribbler=dribble.players[9];
const origin=dribbler.x,energy=dribbler.stamina;
dribble.step(FIXED_DT,[{x:1,skill:true},{}]);
assert.equal(dribbler.action,'feintRight');assert.ok(dribbler.skillCooldown>1.7&&dribbler.stamina<energy-.1);
assert.ok(!dribble.skill(dribbler,{x:-1}));
for(let i=0;i<12;i++)dribble.step(FIXED_DT,[{},{}]);
assert.ok(dribbler.x>origin+.2);assert.equal(dribble.ball.owner,dribbler.id);
assert.ok(Math.hypot(dribble.ball.x-dribbler.x,dribble.ball.z-dribbler.z)<1.1);
const savedSkill=Match.restore(dribble.serialize());assert.equal(savedSkill.players[9].action,'feintRight');assert.equal(savedSkill.players[9].skillCooldown,dribbler.skillCooldown);
const tired=new Match({mode:'local'});tired.players[9].stamina=.1;assert.ok(!tired.skill(tired.players[9],{x:1}));assert.ok(!tired.skill(tired.players[20],{x:1}));
const skillPulse=new Match({mode:'local'}),skillTimer=new FixedStepper();skillPulse.eventTime=0;
skillTimer.advance(skillPulse,FIXED_DT/2,[{skill:true,x:1},{}]);skillTimer.advance(skillPulse,FIXED_DT/2,[{x:1},{}]);assert.equal(skillPulse.players[9].action,'feintRight');
const oldSkill=dribble.serialize();for(const p of oldSkill.players){delete p.skillCooldown;delete p.skillAngle;delete p.skillSide;}assert.equal(Match.restore(oldSkill).players[9].skillCooldown,0);
console.log('Directional dribble, possession, stamina, cooldown, buffered input and old save compatibility passed.');

// Five-second maximum applies equally to local players and AI keepers.
for(const team of [0,1])for(const mode of ['local','ai']){
 const {a,k}=keeperMatch(team);a.settings.mode=mode;
 for(let i=0;i<299;i++){a.step(1/60);assert.equal(a.ball.inHands,true);}
 const restored=Match.restore(a.serialize());assert.ok(restored.ball.holdTime>4.98);
 restored.step(1/60);assert.equal(restored.ball.inHands,false);assert.equal(restored.ball.holdTime,0);assert.equal(restored.players[k.id].action,'keeperKick');assert.ok(restored.direction(team)*restored.ball.vz>20);
}
for(const team of [0,1])for(const side of [-1,1]){
 const a=new Match({mode:'local'});a.eventTime=0;const k=a.players[team*11],dir=a.direction(team);
 for(const p of a.players)Object.assign(p,{x:15,z:0,cool:8});
 Object.assign(k,{x:0,z:-dir*(L-3),cool:0,vx:0,vz:0});a.selected[team]=k.id;
 Object.assign(a.ball,{owner:null,inHands:false,x:side*2.65,z:k.z+dir*7,y:1.7,vx:0,vz:-dir*20,vy:1.4});
 a.step(1/60);assert.equal(k.action,side*dir>0?'diveRight':'diveLeft');
 for(let i=0;i<35&&!a.ball.inHands;i++)a.step(1/60);
 assert.equal(a.ball.owner,k.id);assert.equal(a.ball.inHands,true);assert.ok(k.x*side>0);
 assert.equal(Match.restore(a.serialize()).players[k.id].action,k.action);
}
for(const team of [0,1]){
 const f=Ceremony.frame(Ceremony.COACH_START+(team+.5)*Ceremony.PER_COACH);
 assert.equal(f.stage,'coach');assert.equal(f.id,team);assert.equal(Ceremony.coach(team,f).z,0);
}
assert.equal(Ceremony.frame(Ceremony.ENTRY_START+.1).stage,'entry');
console.log('Five-second keeper release in local and AI modes, both lateral save directions, persisted countdown and individual coach introductions passed.');

// Both teams can slide to deflect an opponent's ball; locked direction and recovery prevent repeated hits.
for(const team of [0,1]){
 const a=new Match({mode:'local'});a.eventTime=0;
 for(const p of a.players)Object.assign(p,{x:19,z:20,cool:8,vx:0,vz:0});
 const defender=a.players[team*11+4],rival=a.players[(1-team)*11+9];
 Object.assign(defender,{x:0,z:0,cool:0,angle:0});
 Object.assign(rival,{x:0,z:2.2,angle:0});a.selected[team]=defender.id;a.selected[1-team]=rival.id;
 Object.assign(a.ball,{owner:rival.id,x:0,z:2.2,y:.22,vx:0,vz:0,vy:0,inHands:false,last:1-team});
 const input=[{},{}];input[team]={pass:true,z:1};a.step(FIXED_DT,input);
 assert.equal(defender.action,'slide');assert.ok(!a.slide(defender,{x:1}));
 const saved=Match.restore(a.serialize());assert.equal(saved.players[defender.id].action,'slide');
 for(let i=0;i<45&&!defender.slideHit;i++)a.step(FIXED_DT);
 assert.ok(defender.slideHit);assert.equal(a.stats.tackles[team],1);assert.equal(a.ball.lastPlayer,defender.id);
 assert.ok(defender.z>0);assert.ok(!a.kick(defender,'shot',{}));
 for(let i=0;i<100;i++)a.step(FIXED_DT);
 assert.notEqual(defender.action,'slide');assert.equal(a.stats.tackles[team],1);
}
for(const scenario of ['wide','high','behind','hands']){
 const a=new Match({mode:'local'});const d=a.players[4],r=a.players[20];Object.assign(d,{x:0,z:0,cool:0,angle:0});
 Object.assign(a.ball,{owner:r.id,x:scenario==='wide'?2:0,z:scenario==='behind'?-1:1,y:scenario==='high'?2:.22,inHands:false});
 assert.ok(a.slide(d,{z:1}));d.actionTime=1;
 if(scenario==='hands'){a.ball.owner=11;a.ball.inHands=true;}
 assert.equal(a.slideContact(d),false);assert.equal(a.stats.tackles[0],0);
}
const blocked=keeperMatch(1);assert.equal(blocked.a.slide(blocked.a.players[4],{z:1}),false);
// A dive with a caught ball completes recovery without releasing it prematurely.
const recover=keeperMatch(0);recover.k.action='diveRight';recover.k.actionTime=1.2;
assert.equal(recover.a.kick(recover.k,'shot',{}),false);
for(let i=0;i<80;i++)recover.a.step(FIXED_DT);
assert.notEqual(recover.k.action,'diveRight');assert.ok(recover.a.ball.inHands);
console.log('Both teams slide, deflect only low reachable balls, persist/recover, avoid duplicate touches and protect keeper possession.');

// Pro tactics, statistics and authoritative-state-safe local replay.
{
 const {ReplayBuffer}=require('../assets/football/core.js');
 const a=new Match({mode:'local',minutes:3,tactics:['attack','defense']});
 const plan=a.tacticalPlan(0,true);assert.equal(plan.tactic,'attack');
 assert.equal(a.tacticalPlan(1,true).tactic,'defense');
 const safe=new Match({tactics:['__proto__','unknown']});assert.deepEqual(safe.settings.tactics,['balanced','balanced']);
 safe.time=250;safe.score=[2,0];assert.equal(safe.tactic(1,false),'attack');
 safe.score=[0,2];assert.equal(safe.tactic(1,false),'defense');
 const p=a.players[9],q=a.players[8];a.ball.owner=p.id;
 assert.ok(a.kick(p,'pass',{x:1,z:1}));assert.deepEqual(a.ball.delivery,{kind:'pass',team:0,from:9});
 a.receiveDelivery(q);assert.equal(a.stats.completed[0],1);a.receiveDelivery(q);assert.equal(a.stats.completed[0],1);
 const keeper=a.players[11];Object.assign(a.ball,{x:0,z:48,y:.6,delivery:{kind:'shot',team:0,from:9}});Object.assign(keeper,{x:0,z:48});
 assert.ok(a.catchBall(keeper));assert.equal(a.stats.saves[1],1);
 assert.deepEqual(Match.restore(a.serialize()).serialize(),a.serialize());
 const older=a.serialize();delete older.settings.tactics;delete older.ball.delivery;delete older.stats.completed;delete older.stats.saves;
 assert.deepEqual(Match.restore(older).settings.tactics,['balanced','balanced']);
 assert.deepEqual(Match.restore(older).stats.completed,[0,0]);
 assert.equal(a.shotOnTarget({x:0,z:50,y:.22,vx:0,vz:30,vy:0}),true);
 assert.equal(a.shotOnTarget({x:6,z:50,y:.22,vx:0,vz:30,vy:0}),false);
 const ring=new ReplayBuffer();
 for(let i=0;i<=80;i++){a.time=i*.1;a.ball.x=i*.1;ring.capture(a);}
 assert.ok(ring.frames.length<=40);const clip=ring.clip();assert.ok(clip&&clip.length>2);
 const before=JSON.stringify(a.serialize()),sample=ReplayBuffer.sample(clip,.15);assert.ok(sample.ball.x>clip[0].ball.x);assert.equal(JSON.stringify(a.serialize()),before);
 ring.clear();assert.equal(ring.clip(),null);
 console.log('Tactical profiles, adaptive AI, completed passes, keeper saves, shot tracking, legacy saves and bounded interpolated replay passed.');
}
