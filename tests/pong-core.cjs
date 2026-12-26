const {test}=require('node:test');
const assert=require('node:assert/strict');
const Core=require('../assets/pong-core.js');
test('high-speed collision is swept instead of tunnelling',()=>{
  const a={x:650,y:250,vx:2000,vy:0};
  const res=Core.advance(a,[210,210],.1,{limit:1000});
  assert.equal(res.hit,1);assert.equal(res.point,-1);assert.ok(a.vx<0&&a.x<Core.bounds.right);
});
test('edge shot and moving paddle produce controlled spin',()=>{
  const a={x:65,y:285,vx:-500,vy:0};
  assert.equal(Core.advance(a,[210,210],.03,{vel:[500,0]}).hit,0);
  assert.ok(a.vx>0&&a.vy>200);
});
test('miss awards exactly one point; walls reflect in the same step',()=>{
  const a={x:734,y:30,vx:900,vy:-400};
  const r=Core.advance(a,[210,210],.1);
  assert.equal(r.point,0);assert.ok(r.walls>=1);assert.ok(a.y>=19);
});
test('power boosts only a charged side and respects its speed limit',()=>{
  const ordinary={x:65,y:250,vx:-600,vy:0},power={...ordinary};
  Core.advance(ordinary,[210,210],.02,{boost:[false,true],limit:800});
  Core.advance(power,[210,210],.02,{boost:[true,false],limit:800});
  assert.ok(power.vx>ordinary.vx);assert.ok(Math.hypot(power.vx,power.vy)<=896);
});
test('prediction handles repeated wall bounces in both directions',()=>{
  for(let i=-100;i<100;i++)assert.ok(Core.reflectY(i*500)>=19&&Core.reflectY(i*500)<=481);
  assert.equal(Core.predict({x:400,y:200,vx:-500,vy:300}),250);
  assert.equal(Core.reflectY(490),472);
});
test('deterministic serves, target scores, and extended 120Hz rallies',()=>{
  for(const dir of [-1,1]){const ball=Core.serve(dir,2,()=>.4);assert.equal(Math.sign(ball.vx),dir);}
  assert.equal(Core.matchOver([6,5],7),false);assert.equal(Core.matchOver([6,7],7),true);assert.equal(Core.matchOver([7,7],0),false);
  let ball=Core.serve(1,1,()=>.5),hits=0,points=0;
  for(let i=0;i<24000;i++){
    const y=Core.clamp(ball.y-40,15,405);
    const r=Core.advance(ball,[y,y],1/120,{limit:1200});
    if(r.hit>=0)hits++;
    if(r.point>=0){points++;ball=Core.serve(r.point===0?-1:1)}
    assert.ok(Number.isFinite(ball.x)&&Number.isFinite(ball.y));
    assert.ok(ball.y>=18.999&&ball.y<=481.001);
  }
  assert.ok(hits>100);assert.equal(points,0);
});
