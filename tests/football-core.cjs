const assert=require('node:assert/strict');const {Match,L}=require('../assets/football/core.js');
const m=new Match({mode:'local',minutes:3});assert.equal(m.players.length,22);assert.equal(m.players.filter(p=>p.team===0).length,11);assert.equal(m.players.filter(p=>p.team===1).length,11);
m.eventTime=0;let start=m.players[9].z;for(let i=0;i<40;i++)m.step(.025,[{z:1},{}]);assert.ok(m.players[9].z>start);
m.ball.owner=m.selected[0];assert.ok(m.kick(m.players[m.selected[0]],'pass',{z:1}));assert.equal(m.stats.passes[0],1);assert.equal(m.ball.owner,null);
m.ball.owner=null;m.ball.x=0;m.ball.z=L-.1;m.ball.vz=25;m.ball.vx=0;m.ball.y=.3;m.ball.vy=0;for(const p of m.players){p.x=20;p.z=0;p.cool=2;}m.step(.025);assert.deepEqual(m.score,[1,0]);assert.equal(m.event,'goal');
const restored=Match.restore(m.serialize());assert.deepEqual(restored.serialize(),m.serialize());assert.throws(()=>Match.restore({}));assert.throws(()=>Match.restore({...m.serialize(),players:[]}));
const end=new Match({minutes:3});end.eventTime=0;end.time=89.99;end.step(.025);assert.equal(end.half,2);assert.equal(end.event,'halftime');end.eventTime=0;end.time=179.99;end.step(.025);assert.ok(end.done);
const ai=new Match({minutes:3});for(let i=0;i<4000;i++)ai.step(.025,[{x:Math.sin(i/70),z:1,shoot:i%100===0},{}]);assert.ok(ai.players.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.z)));assert.ok(ai.time>80);
console.log('Football simulation: 22 players, controls, passing, goals, halftime, match finish, save/restore, AI: passed.');
