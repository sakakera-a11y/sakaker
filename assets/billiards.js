// Pocket billiards — all positions and velocities use table coordinates and seconds.
(function(root){
'use strict';
const W=900,H=450,R=13,dt=1/180;
const holes=[[0,0],[450,0],[900,0],[0,450],[450,450],[900,450]];
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const group=n=>n===8?8:n<8?0:1;
class Table{
 constructor(){
  this.balls=[];this.turn=0;this.groups=[null,null];this.winner=null;this.rolling=false;this.notice='break';
  const add=(n,x,y)=>this.balls.push({n,x,y,vx:0,vy:0,inPlay:true});
  add(0,210,225);
  const order=[1,10,3,4,8,12,11,6,14,2,9,5,13,15,7];
  for(let row=0;row<5;row++)for(let j=0;j<=row;j++)add(order.shift(),645+row*22.75,225+(j-row/2)*26.25);
 }
 left(g){return this.balls.filter(b=>b.inPlay&&b.n&&group(b.n)===g).length}
 target(){
  const g=this.groups[this.turn];
  return g!==null&&!this.left(g)?8:g;
 }
 shoot(angle,power){
  if(this.rolling||this.winner!==null||!Number.isFinite(angle)||!Number.isFinite(power))return false;
  this.rolling=true;this.first=null;this.potted=[];this.aim=this.target();this.notice='rolling';
  const speed=260+Math.min(1,Math.max(0,power))*1340;
  this.balls[0].vx=Math.cos(angle)*speed;this.balls[0].vy=Math.sin(angle)*speed;
  return true;
 }
 step(){
  if(!this.rolling)return;
  const balls=this.balls;
  for(const b of balls){
   if(!b.inPlay)continue;
   b.x+=b.vx*dt;b.y+=b.vy*dt;
   if(holes.some(([x,y])=>Math.hypot(b.x-x,b.y-y)<24)){
    b.inPlay=false;this.potted.push(b.n);b.vx=b.vy=0;continue;
   }
   if(b.x<R||b.x>W-R){b.x=Math.max(R,Math.min(W-R,b.x));b.vx=(b.x===R?1:-1)*Math.abs(b.vx)*.83}
   if(b.y<R||b.y>H-R){b.y=Math.max(R,Math.min(H-R,b.y));b.vy=(b.y===R?1:-1)*Math.abs(b.vy)*.83}
   const speed=Math.hypot(b.vx,b.vy);
   if(speed){const f=Math.max(0,1-dt*(175/speed+.28));b.vx*=f;b.vy*=f}
  }
  // Equal mass collision, with a small loss of energy in the normal direction.
  for(let i=0;i<balls.length;i++){
   const a=balls[i];if(!a.inPlay)continue;
   for(let j=i+1;j<balls.length;j++){
    const b=balls[j];if(!b.inPlay)continue;
    const dx=b.x-a.x,dy=b.y-a.y,ds=dx*dx+dy*dy;
    if(ds>=4*R*R)continue;
    const d=Math.sqrt(ds),x=d?dx/d:1,y=d?dy/d:0,push=(2*R-d)/2;
    a.x-=push*x;a.y-=push*y;b.x+=push*x;b.y+=push*y;
    const v=((a.vx-b.vx)*x+(a.vy-b.vy)*y)*.975;
    if(v<=0)continue;
    if(!i&&this.first===null)this.first=b.n;
    a.vx-=x*v;a.vy-=y*v;b.vx+=x*v;b.vy+=y*v;
   }
  }
  if(!balls.some(b=>b.vx||b.vy))this.finish();
 }
 finish(){
  this.rolling=false;
  const foul=this.potted.includes(0)||this.first===null||
   (this.aim===null?this.first===8:group(this.first)!==this.aim);
  if(this.potted.includes(8)){
   this.winner=!foul&&this.aim===8?this.turn:1-this.turn;
   this.notice=this.winner===this.turn?'win':'early';return;
  }
  if(!foul&&this.aim===null&&this.potted.length){
   const g=group(this.potted[0]);this.groups[this.turn]=g;this.groups[1-this.turn]=1-g;
  }
  if(!this.balls[0].inPlay){
   const cue=this.balls[0];
   for(let i=0;i<100;i++){
    cue.x=210+(i%6)*29;cue.y=225+Math.ceil(Math.floor(i/6)/2)*(Math.floor(i/6)%2?29:-29);
    if(cue.y>=R&&cue.y<=H-R&&!this.balls.slice(1).some(b=>b.inPlay&&distance(cue,b)<2*R+1))break;
   }
   cue.inPlay=true;
  }
  const keep=!foul&&this.potted.some(n=>group(n)===this.groups[this.turn]);
  if(!keep)this.turn=1-this.turn;
  this.notice=foul?'foul':keep?'again':'turn';
 }
 // Aim for the point two radii behind a legal ball on its line to a pocket.
 plan(){
  const cue=this.balls[0],target=this.target();
  let best=Infinity,angle=0,power=.6;
  const clear=(a,b,skip)=>{
   const dx=b.x-a.x,dy=b.y-a.y;
   return !this.balls.some(c=>{
    if(!c.n||!c.inPlay||skip===c)return false;
    const t=Math.max(0,Math.min(1,((c.x-a.x)*dx+(c.y-a.y)*dy)/(dx*dx+dy*dy||1)));
    return Math.hypot(a.x+dx*t-c.x,a.y+dy*t-c.y)<2*R-.1;
   });
  };
  for(const b of this.balls){
   if(!b.n||!b.inPlay||(target===null?b.n===8:group(b.n)!==target))continue;
   const fallback=distance(cue,b)+(clear(cue,b,b)?3000:6000);
   if(fallback<best){best=fallback;angle=Math.atan2(b.y-cue.y,b.x-cue.x);power=.58}
   for(const [x,y] of holes){
    const hole={x,y},len=distance(hole,b),ux=(x-b.x)/len,uy=(y-b.y)/len;
    const p={x:b.x-2*R*ux,y:b.y-2*R*uy},run=distance(cue,p);
    const dot=((p.x-cue.x)*ux+(p.y-cue.y)*uy)/(run||1);
    if(dot<.48||p.x<R||p.y<R||p.x>W-R||p.y>H-R||!clear(cue,p,b)||!clear(b,hole,b))continue;
    const score=run+len+600*(1-dot);
    if(score<best){best=score;angle=Math.atan2(p.y-cue.y,p.x-cue.x);power=Math.min(.94,.22+score/2200)}
   }
  }
  return {angle,power};
 }
}
if(typeof module==='object'&&module.exports)module.exports={Table,dt};
else root.SakPool={Table,dt};
})(globalThis);
