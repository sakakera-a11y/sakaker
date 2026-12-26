/* Sakaker Pong — deterministic, swept ball physics shared by both editions. */
(function(root,factory){
  const engine=factory();
  if(typeof module==='object'&&module.exports)module.exports=engine;
  else root.SakPongCore=engine;
})(typeof globalThis!=='undefined'?globalThis:this,()=>{
  'use strict';
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const bounds={top:19,bottom:481,left:58,right:742,paddleHeight:80,radius:8,width:800,height:500};
  const profiles={easy:{speed:205,error:95,lookAhead:.55},normal:{speed:325,error:44,lookAhead:.8},hard:{speed:450,error:16,lookAhead:1}};
  function reflectY(y){
    const span=bounds.bottom-bounds.top;
    const n=((y-bounds.top)%(span*2)+span*2)%(span*2);
    return bounds.top+(n>span?span*2-n:n);
  }
  function predict(ball,face=bounds.right,lookAhead=1){
    if(ball.vx<=0)return 250;
    return reflectY(ball.y+ball.vy*Math.max(0,(face-ball.x)/ball.vx)*lookAhead);
  }
  function serve(direction,level=1,rng=Math.random){
    const speed=Math.min(760,455+(level-1)*36);
    const angle=(rng()<.5?-1:1)*(.29+rng()*.32);
    return {x:400,y:250,vx:Math.cos(angle)*speed*direction,vy:Math.sin(angle)*speed};
  }
  function advance(ball,paddles,dt,opts={}){
    let remaining=clamp(dt,0,.1),hit=-1,point=-1,walls=0;
    const limit=opts.limit||960,boost=opts.boost||[],vel=opts.vel||[0,0];
    // Process impacts in time order; no tunnelling through a face or a wall.
    for(let i=0;i<12&&remaining>1e-8;i++){
      let when=remaining,event='none',side=-1;
      const consider=(t,e,s=-1)=>{if(t>=-1e-8&&t<=when){when=Math.max(0,t);event=e;side=s}};
      if(ball.vy<0)consider((bounds.top-ball.y)/ball.vy,'wall');
      else if(ball.vy>0)consider((bounds.bottom-ball.y)/ball.vy,'wall');
      if(ball.vx<0){
        if(ball.x>=bounds.left-1e-6){const t=(bounds.left-ball.x)/ball.vx;const y=ball.y+ball.vy*t;
          if(y>=paddles[0]-8&&y<=paddles[0]+88)consider(t,'paddle',0)}
        consider((-8-ball.x)/ball.vx,'score',1);
      }else if(ball.vx>0){
        if(ball.x<=bounds.right+1e-6){const t=(bounds.right-ball.x)/ball.vx;const y=ball.y+ball.vy*t;
          if(y>=paddles[1]-8&&y<=paddles[1]+88)consider(t,'paddle',1)}
        consider((808-ball.x)/ball.vx,'score',0);
      }
      ball.x+=ball.vx*when;ball.y+=ball.vy*when;remaining-=when;
      if(event==='none')break;
      if(event==='score'){point=side;break}
      if(event==='wall'){ball.y=clamp(ball.y,bounds.top,bounds.bottom);ball.vy=-ball.vy;walls++;continue}
      const relative=clamp((ball.y-paddles[side]-40)/40,-1.12,1.12);
      const angle=clamp(relative*.93+clamp(vel[side]/620,-1,1)*.23,-1.15,1.15);
      const speed=Math.min(limit*(boost[side]?1.12:1),Math.max(455,Math.hypot(ball.vx,ball.vy)*(boost[side]?1.27:1.045)));
      ball.vx=Math.cos(angle)*speed*(side===0?1:-1);ball.vy=Math.sin(angle)*speed;
      ball.x=side===0?bounds.left+.001:bounds.right-.001;hit=side;
    }
    return {hit,point,walls};
  }
  function matchOver(scores,target){return target>0&&Math.max(...scores)>=target}
  return {bounds,profiles,clamp,reflectY,predict,serve,advance,matchOver};
});
