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
