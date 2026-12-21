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
