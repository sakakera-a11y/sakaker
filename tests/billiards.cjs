const assert=require('node:assert/strict');
const {Table}=require('../assets/billiards.js');
const g=new Table();
assert.equal(g.balls.length,16);
assert.ok(g.shoot(0,.85));
assert.equal(g.shoot(0,1),false);
function settle(table){
 let i=0;
 while(table.rolling&&i++<2100)table.step();
 assert.ok(!table.rolling);
 assert.ok(table.balls.every(b=>Number.isFinite(b.x+b.y)&&!b.vx&&!b.vy));
}
settle(g);
assert.equal(g.first,1);
assert.ok(g.balls.slice(1).some(b=>b.x<600||b.x>800));
const shot=(table,first,potted)=>{
 assert.ok(table.shoot(0,.4));
 table.first=first;table.potted=potted;
 for(const b of table.balls){b.vx=b.vy=0;if(potted.includes(b.n))b.inPlay=false}
 table.finish();
};
const match=new Table();
shot(match,9,[9]);assert.deepEqual(match.groups,[1,0]);assert.equal(match.turn,0);
shot(match,1,[10]);assert.equal(match.turn,1);assert.equal(match.notice,'foul');
shot(match,2,[0]);assert.equal(match.turn,0);assert.ok(match.balls[0].inPlay);
shot(match,11,[11,12,13,14,15]);assert.equal(match.target(),8);
shot(match,8,[8]);assert.equal(match.winner,0);assert.equal(match.shoot(0,.2),false);
const early=new Table();shot(early,8,[8]);assert.equal(early.winner,1);
const scratch=new Table();shot(scratch,1,[1,2,3,4,5,6,7]);shot(scratch,8,[0,8]);assert.equal(scratch.winner,1);
const pot=new Table();pot.balls[0].x=450;pot.shoot(-Math.PI/2,.45);settle(pot);
assert.ok(pot.potted.includes(0)&&pot.balls[0].inPlay&&pot.turn===1);
for(let k=0;k<30&&g.winner===null;k++){
 const p=g.plan();assert.ok(g.shoot(p.angle,p.power));settle(g);
}
console.log('Break, collisions, shot lock, pockets, respot, groups, turns, 8-ball outcomes and CPU passed.');
