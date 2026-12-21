/* Original sports-anime motion curves. Visual only; authoritative match simulation is unchanged. */
(function(root){
'use strict';
const PI=Math.PI,TAU=PI*2,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const mix=(a,b,t)=>a+(b-a)*t, smooth=t=>t*t*(3-2*t);
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
// Pose channels: pelvis pitch/roll, jump, left/right thigh, knee, ankle, shoulder, elbow, arm spread, head pitch.
const channels=['pitch','roll','lift','ground','lHip','rHip','lKnee','rKnee','lFoot','rFoot','lArm','rArm','lElbow','rElbow','lSpread','rSpread','head'];
const clip=(duration,frames)=>({duration,frames});
// Anticipation, contact and follow-through are authored as separate poses.
const FEINT=clip(.48,[
 [0,{pitch:.16,roll:-.24,lHip:-.23,rHip:.36,lKnee:.24,rKnee:.63,lSpread:-.48,rSpread:.38}],
 [.25,{pitch:.18,roll:.26,lHip:.42,rHip:-.76,lKnee:.73,rKnee:.18,rFoot:.19,lSpread:-.4,rSpread:.64}],
 [.58,{pitch:.17,roll:.13,lHip:-.37,rHip:.27,lKnee:.32,rKnee:.6,lArm:-.62,rArm:.42}],
 [1,{}]]);
// Push-off, airborne reach, side impact, cradle on turf, knee-assisted recovery.
const DIVE=clip(1.65,[
 [0,{lKnee:.5,rKnee:.42,pitch:.14,roll:-.12,lArm:-.48,rArm:-.63}],
 [.13,{lift:.37,roll:-.67,lHip:.08,rHip:-.32,lKnee:.25,rKnee:.5,lArm:-1.4,rArm:-1.36,lSpread:-.65,rSpread:1.18}],
 [.25,{lift:.55,roll:-1.24,lHip:.19,rHip:-.22,lKnee:.18,rKnee:.45,lArm:-1.4,rArm:-1.55,lSpread:-.8,rSpread:1.34,lElbow:-.35,rElbow:-.35}],
 [.39,{ground:1,roll:-1.52,pitch:.05,lHip:-.2,rHip:-.45,lKnee:.48,rKnee:.8,lArm:-1.02,rArm:-1.1,lSpread:-.34,rSpread:.34,lElbow:-1.05,rElbow:-1.05}],
 [.62,{ground:1,roll:-1.46,pitch:.12,lHip:-.35,rHip:-.58,lKnee:.62,rKnee:1.03,lArm:-1.02,rArm:-1.1,lSpread:-.34,rSpread:.34,lElbow:-1.05,rElbow:-1.05}],
 [.82,{ground:.82,roll:-.52,pitch:.48,lHip:-.68,rHip:-.65,lKnee:1.15,rKnee:1.22,lArm:-.75,rArm:-.75,lElbow:-.74,rElbow:-.74}],
 [1,{}]]);
const SLIDE=clip(1.25,[
 [0,{pitch:.12,lKnee:.45,rKnee:.42,lHip:-.23,rHip:.13,lSpread:-.35,rSpread:.36}],
 [.16,{ground:.68,pitch:-.65,roll:.23,lHip:-.61,rHip:-1.12,lKnee:1.03,rKnee:.18,lSpread:-.78,rSpread:.56,lArm:.12,rArm:-.51}],
 [.34,{ground:1,pitch:-1.12,roll:.49,lHip:-.46,rHip:-.39,lKnee:1.14,rKnee:.13,rFoot:.22,lSpread:-.76,rSpread:.60,lArm:.18,rArm:-.48}],
 [.57,{ground:1,pitch:-.93,roll:.38,lHip:-.65,rHip:-.54,lKnee:1.25,rKnee:.33,lArm:.17,rArm:-.35,lSpread:-.63,rSpread:.44}],
 [.80,{ground:.75,pitch:.32,roll:.18,lHip:-.91,rHip:-.75,lKnee:1.28,rKnee:1.10,lArm:-.91,rArm:-.62}],
 [1,{}]]);
const CLIPS={
 diveRight:DIVE,diveLeft:DIVE,slide:SLIDE,
 feintRight:FEINT,feintLeft:FEINT,
 cheer:clip(2.5,[[0,{}],[.35,{lArm:-1.1,rArm:-1.75,lSpread:-.4,rSpread:.5,lElbow:-.62,rElbow:-.4,lift:.12}],[.75,{lArm:-1.3,rArm:-1.8,lSpread:-.6,rSpread:.7,lElbow:-.5,rElbow:-.35}],[1,{}]]),
 disappointed:clip(2.5,[[0,{}],[.4,{pitch:.18,head:.25,lArm:-.3,rArm:-.35,lElbow:-.55,rElbow:-.62}],[.75,{pitch:.18,head:.29,lArm:-.35,rArm:-.35}],[1,{}]]),
 pass:clip(.5,[
  [0,{rHip:.48,rKnee:.55,lHip:-.15,pitch:.06,rArm:-.55,lArm:.35,roll:-.09}],
  [.24,{rHip:-1.05,rKnee:.16,lHip:.05,lKnee:.12,rFoot:.18,lSpread:-.55,rSpread:.40,pitch:-.07}],
  [.55,{rHip:-.6,rKnee:.22,rFoot:.1,pitch:.1,roll:.1,lArm:-.35,rArm:.42}],
  [1,{}]]),
 shoot:clip(.5,[
  [0,{rHip:.79,rKnee:1.08,lHip:-.24,lKnee:.18,lArm:.65,rArm:-.82,pitch:.19,roll:-.13}],
  [.22,{rHip:-1.48,rKnee:.21,lHip:.08,lKnee:.16,rFoot:.3,lSpread:-.69,rSpread:.48,pitch:-.1}],
  [.55,{rHip:-.97,rKnee:.43,lHip:.18,lKnee:.22,rFoot:-.18,pitch:.25,roll:.18,rArm:.7,lArm:-.7}],
  [1,{}]]),
 receive:clip(.5,[
  [0,{rHip:-.63,rKnee:.32,lKnee:.22,rFoot:-.24,lSpread:-.4,rSpread:.35,pitch:-.09,head:.24}],
  [.3,{rHip:-.28,rKnee:.52,rFoot:-.15,pitch:.11,head:.28}],
  [.7,{rHip:.05,rKnee:.19,lKnee:.12,pitch:.07,head:.10}],
  [1,{}]]),
 tackle:clip(.55,[
  [0,{pitch:.22,lKnee:.31,rKnee:.48,rHip:-.24,rArm:-.36,lArm:.35}],
  [.28,{pitch:.37,roll:.16,rHip:-.93,rKnee:.12,lHip:.39,lKnee:.77,rFoot:-.12,lSpread:-.4,rSpread:.45}],
  [.67,{pitch:.2,lKnee:.4,rHip:-.22,rKnee:.37}],
  [1,{}]]),
 jump:clip(.62,[
  [0,{lKnee:.65,rKnee:.65,lHip:-.23,rHip:-.23,pitch:.2,lArm:.3,rArm:.3}],
  [.32,{lift:.68,lHip:-.48,rHip:-.34,lKnee:.78,rKnee:.63,lArm:-.95,rArm:-.95,lSpread:-.28,rSpread:.28}],
  [.65,{lift:.62,lHip:-.1,rHip:-.1,lKnee:.45,rKnee:.45,pitch:-.1,lArm:-.55,rArm:-.55}],
  [1,{}]]),
 header:clip(.62,[
  [0,{lift:.28,pitch:-.2,head:-.18,lKnee:.65,rKnee:.65,lArm:-.66,rArm:-.66}],
  [.26,{lift:.78,pitch:.36,head:.25,lHip:-.45,rHip:-.32,lKnee:.65,rKnee:.54,lSpread:-.6,rSpread:.6}],
  [.61,{lift:.45,pitch:.16,head:.16,lKnee:.42,rKnee:.42,lArm:-.4,rArm:-.4}],
  [1,{}]]),
 save:clip(.55,[
  [0,{lKnee:.3,rKnee:.3,lArm:-.7,rArm:-.7,pitch:.12}],
  [.3,{lift:.18,lArm:-1.8,rArm:-1.8,lElbow:-.32,rElbow:-.32,lSpread:-.42,rSpread:.42}],
  [.68,{lArm:-1,rArm:-1,lElbow:-.65,rElbow:-.65,pitch:.05}],
  [1,{}]]),
 keeperThrow:clip(.5,[
  [0,{rArm:.75,rElbow:-1.2,pitch:-.1,lArm:-.6,roll:-.2}],
  [.26,{rArm:-2.3,rElbow:-.25,rSpread:.28,lHip:-.28,pitch:.12}],
  [.65,{rArm:-1.02,rElbow:-.28,pitch:.2,roll:.12}], [1,{}]]),
 keeperKick:clip(.5,[
  [0,{rHip:.62,rKnee:.8,lArm:-.52,rArm:-.62,pitch:.13}],
  [.25,{rHip:-1.55,rKnee:.12,rFoot:.23,lSpread:-.65,rSpread:.65,pitch:-.12}],
  [.6,{rHip:-.73,rKnee:.4,lKnee:.26,pitch:.16}], [1,{}]]),
 celebrate:clip(2.5,[
  [0,{lArm:-.4,rArm:-.4,lKnee:.2,rKnee:.2}],
  [.18,{lift:.38,lArm:-1.95,rArm:-1.95,lSpread:-1.1,rSpread:1.1,lElbow:-.35,rElbow:-.35}],
  [.37,{lArm:-1.75,rArm:-1.75,lSpread:-1.4,rSpread:1.4,lElbow:-.35,rElbow:-.35}],
  [.65,{lift:.24,lArm:-2.4,rArm:-2.4,lSpread:-.75,rSpread:.75,lElbow:-.4,rElbow:-.4}],
  [.83,{lArm:-1.6,rArm:-1.6,lSpread:-1.3,rSpread:1.3}], [1,{}]])
};
function actionPose(name,remaining,base,mirror=false){
 const c=CLIPS[name];if(!c)return {...base};
 const t=clamp(1-remaining/c.duration,0,1);if(t>=1)return {...base};let idx=0;while(idx<c.frames.length-2&&t>c.frames[idx+1][0])idx++;
 const [ta,a]=c.frames[idx],[tb,b]=c.frames[idx+1],u=smooth(clamp((t-ta)/(tb-ta),0,1)),out={};
 for(const key of channels){const mapped=mirror&&/^[lr][A-Z]/.test(key)?(key[0]==='l'?'r':'l')+key.slice(1):key;
  const flip=mirror&&(key==='roll'||key.endsWith('Spread'))?-1:1;
  const va=a[mapped]===undefined?base[key]:a[mapped]*flip,vb=b[mapped]===undefined?base[key]:b[mapped]*flip;
  out[key]=mix(va,vb,u);
 }
 return out;
}
function createState(index=0){return {phase:index*1.713,speed:0,pose:null,angle:null,tailX:0,tailZ:0};}
function update(state,q,dt,advance,options={}){
 dt=clamp(Number(dt)||0,0,.1);advance=clamp(Number(advance)||0,0,.2);
 const speed=options.inspect?0:Math.hypot(q.vx||0,q.vz||0),fade=1-Math.exp(-dt*17);
 state.speed=mix(state.speed,speed,fade);const pace=clamp(state.speed/7.5,0,1),run=smooth(clamp(state.speed/4,0,1));
 // Distance-driven cyclic motion, so walking/running never speeds up just because the display does.
 state.phase=(state.phase+advance*state.speed*1.62)%TAU;
 const phase=state.phase,a=Math.sin(phase),b=Math.sin(phase+PI),idle=(1-run)*Math.sin((options.clock||0)*2.2+(q.id||0)*.7);
 const stride=run*(.44+.27*pace);
 const step=(v,ph)=>({hip:v*stride,knee:Math.max(0,-v)*(.72+.55*pace)*run,foot:(Math.sin(ph+.88)*.18+.06)*run});
 const left=step(a,phase),right=step(b,phase+PI);
 let target={pitch:run*(.055+.14*pace)+idle*.008,roll:Math.cos(phase)*.045*run,lift:Math.abs(Math.sin(phase*2))*.035*run,ground:0,
  lHip:left.hip,rHip:right.hip,lKnee:left.knee+.045*run,rKnee:right.knee+.045*run,lFoot:left.foot,rFoot:right.foot,
  lArm:-a*(.34+.34*pace)*run,rArm:-b*(.34+.34*pace)*run,lElbow:-.24-(.36+.31*pace)*run*Math.max(0,-a),rElbow:-.24-(.36+.31*pace)*run*Math.max(0,-b),
  lSpread:-.13-.03*pace,rSpread:.13+.03*pace,head:-.07*run+idle*.012};
 if(!options.inspect&&q.actionTime>0&&CLIPS[q.action])target=actionPose(q.action,['celebrate','cheer','disappointed'].includes(q.action)?options.eventTime??q.actionTime:q.actionTime,target,q.action.startsWith('dive')?q.action==='diveLeft':q.action.startsWith('feint')?q.action==='feintLeft':(q.id||0)%4===1);
 if(options.holding&&!q.action.startsWith('dive'))target={...target,pitch:.035,roll:0,lArm:-1.05,rArm:-1.05,lSpread:-.38,rSpread:.38,lElbow:-.66,rElbow:-.66};
 if(!state.pose)state.pose={...target};
 else for(const key of channels)state.pose[key]=mix(state.pose[key],target[key],1-Math.exp(-dt*(q.actionTime>0?27:15)));
 if(state.angle===null||options.snap)state.angle=q.angle||0;
 else state.angle+=wrap((q.angle||0)-state.angle)*(1-Math.exp(-dt*20));
 state.tailX=mix(state.tailX,-.10+Math.sin(phase-.7)*.28*run+state.pose.pitch*.28,fade*.65);
 state.tailZ=mix(state.tailZ,Math.cos(phase-.7)*.18*run-state.pose.roll,fade*.65);
 return state;
}
function expression(q,clock,options={}){
 const id=q.id||0,blink=((clock+id*.731)%(4.1+(id%5)*.29))<.13;
 if(blink)return 'blink';
 if(['celebrate','cheer'].includes(q.action))return 'joy';
 if(q.action==='disappointed')return 'disappointed';
 if(['shoot','header','tackle','save','diveRight','diveLeft','slide','feintRight','feintLeft'].includes(q.action)||Math.hypot(q.vx||0,q.vz||0)>6.4)return 'effort';
 if(options.inspect)return 'neutral';
 return q.action==='receive'||Math.hypot(q.vx||0,q.vz||0)>2.8?'focus':'neutral';
}
// A cinematic reaction scene only alters the render pose; match state, score and collision positions remain intact.
function goalScene(match){
 if(match.event!=='goal')return null;
 const scorer=match.players.find(p=>p.action==='celebrate');if(!scorer)return null;
 const progress=clamp(1-match.eventTime/2.5,0,1);
 const near=match.players.filter(p=>p.team===scorer.team&&p.id!==scorer.id&&p.n!==0).map(p=>({p,d:Math.hypot(p.x-scorer.x,p.z-scorer.z)})).filter(q=>q.d<15).sort((a,b)=>a.d-b.d).slice(0,2);
 const mates=near.map(({p,d})=>({id:p.id,x:clamp(p.x+(scorer.x-p.x)/Math.max(1,d)*Math.min(2.6,Math.max(0,d-1.4))*smooth(progress),-33,33),z:clamp(p.z+(scorer.z-p.z)/Math.max(1,d)*Math.min(2.6,Math.max(0,d-1.4))*smooth(progress),-52,52),angle:Math.atan2(scorer.x-p.x,scorer.z-p.z)}));
 return {scorer:scorer.id,team:scorer.team,progress,mates};
}
const api={createState,update,actionPose,expression,goalScene,CLIPS,channels};if(typeof module!=='undefined')module.exports=api;else root.SakFootballMotion=api;
})(globalThis);
