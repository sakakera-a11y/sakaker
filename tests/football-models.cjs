const assert=require('node:assert/strict');
global.THREE=require('../assets/football/three.min.js');
global.document={createElement(){const ctx=new Proxy({}, {get(t,k){if(!(k in t))t[k]=()=>{};return t[k]},set(t,k,v){t[k]=v;return true}});return {width:0,height:0,getContext(){return ctx}}}};
require('../assets/football/players.js');
const models=Array.from({length:22},(_,i)=>SakFootballPlayers.create(i));
assert.equal(models.filter(m=>m.gender==='man').length,11);
assert.equal(models.filter(m=>m.gender==='woman').length,11);
assert.ok(models.slice(11).every(m=>m.tail&&m.arms.length===2&&m.legs.length===2));
let vertices=0,meshCount=0;for(const model of models){assert.equal(model.p.userData.team,model.gender==='man'?0:1);model.p.traverse(node=>{if(node.isMesh){meshCount++;const p=node.geometry.attributes.position;vertices+=p.count;assert.ok(p.array.every(Number.isFinite));}})}
assert.ok(models.every(m=>m.head.getObjectByName('Illustrated anime face')));const coach=SakFootballPlayers.create(3,{coach:true});assert.equal(coach.p.userData.role,'coach');assert.equal(coach.p.userData.portraitPath,'/file_0000000007f08210880b8da48b007e8a.png');assert.equal(coach.head.getObjectByName('Illustrated anime face').userData.portraitPath,coach.p.userData.portraitPath);assert.equal(coach.arms.length,2);assert.equal(coach.legs.length,2);const womanCoach=SakFootballPlayers.create(14,{coach:true});assert.equal(womanCoach.gender,'woman');assert.equal(womanCoach.p.userData.role,'coach');assert.equal(womanCoach.p.userData.portraitPath,'/assets/football/emerald-coach.webp?v=1');assert.equal(womanCoach.arms.length,2);assert.equal(womanCoach.legs.length,2);assert.equal(womanCoach.head.getObjectByName('Illustrated anime face').userData.portraitPath,womanCoach.p.userData.portraitPath);for(let k=0;k<22;k++){const keeper=models[Math.floor(k/11)*11].p.scale.y;assert.ok(models[k].p.scale.y/keeper>.85&&models[k].p.scale.y/keeper<1.15);}assert.ok(vertices>100000&&vertices<1500000);assert.ok(meshCount<380);console.log('22 articulated original models; men/women rigs and finite geometry passed:',vertices,'vertices,',meshCount,'meshes');


// Visual rig contracts: team-specific materials, 44 ankle joints, original portrait IDs.
const motion=require('../assets/football/motion.js');
for(const model of models){
 assert.equal(model.p.userData.artStyle,'cinematic-anime');
 assert.ok(model.legs.every(leg=>leg.length===3&&leg[2].parent===leg[1]));
 assert.equal(model.body.position.y,.94);
 let shadedMeshes=0;
 model.p.traverse(node=>{
  if(!node.isMesh||node.material?.isMeshBasicMaterial)return;
  const mat=node.material;
  assert.equal(mat.vertexColors,true);
  if(model.gender==='woman'){
   assert.ok(mat.isMeshStandardMaterial);
   assert.equal(mat.name,'Natural realistic player skin');
   assert.equal(mat.roughness,.82);
   assert.equal(mat.metalness,0);
  }else{
   assert.ok(mat.isMeshToonMaterial);
   assert.ok(mat.gradientMap.isDataTexture);
  }
  shadedMeshes++;
 });
 assert.ok(shadedMeshes>=9);
}
function frameAt(hz){const state=motion.createState(9),q={id:9,angle:0,vx:0,vz:7,action:'',actionTime:0};
 for(let i=0;i<hz*3;i++)motion.update(state,q,1/hz,1/hz);
 return state;
}
const frames=[30,60,144].map(frameAt);assert.ok(frames.every(f=>Math.abs(f.speed-7)<.001));
assert.ok(Math.abs(frames[0].phase-frames[2].phase)<.22);
const state=motion.createState(0),q={id:0,angle:Math.PI-.01,vx:0,vz:0,action:'',actionTime:0};
motion.update(state,q,1/60,1/60);q.angle=-Math.PI+.01;motion.update(state,q,1/60,1/60);assert.ok(Math.abs(state.angle-Math.PI)<.1);
const baseline={...state.pose};
for(const [name,clip] of Object.entries(motion.CLIPS)){
 let previous=null;
 for(let i=0;i<=120;i++){
  const pose=motion.actionPose(name,clip.duration*(1-i/120),baseline);
  assert.ok(Object.values(pose).every(v=>Number.isFinite(v)&&Math.abs(v)<3.2));
  if(previous)assert.ok(motion.channels.every(k=>Math.abs(previous[k]-pose[k])<.4));
  previous=pose;
 }
 assert.deepEqual(previous,baseline);
}
const shot=motion.actionPose('shoot',.39,baseline),mirror=motion.actionPose('shoot',.39,baseline,true);
assert.ok(shot.rHip<-1&&mirror.lHip<-1);
const header=motion.actionPose('header',.46,baseline);assert.ok(header.lift>.6&&header.pitch>.2);
q.action='receive';q.actionTime=.5;const before={...state.pose};motion.update(state,q,1/144,1/144);assert.ok(Math.abs(state.pose.rHip-before.rHip)<.3);
console.log('Anime visual rig, 44 articulated ankles, continuous action clips, mirrored kicks, and refresh-rate-independent stride passed.');

assert.equal(Object.keys(motion.CLIPS).length,17);
for(const model of models){assert.ok(model.expression);model.expression.draw('blink');assert.equal(model.expression.state,'blink');model.expression.draw('joy');assert.equal(model.expression.state,'joy');model.expression.draw('neutral');}
const active={id:0,vx:7,vz:0,action:'shoot',actionTime:.4};assert.equal(motion.expression(active,.9),'effort');assert.equal(motion.expression({...active,action:'celebrate'},.9),'joy');assert.equal(motion.expression(active,0),'blink');
const {Match}=require('../assets/football/core.js');const celebration=new Match();
celebration.event='goal';celebration.eventTime=1.25;celebration.players[9].action='celebrate';celebration.players[9].actionTime=2.5;
Object.assign(celebration.players[8],{x:-2,z:-1});Object.assign(celebration.players[10],{x:3,z:-2});
const beforeScene=celebration.serialize(),scene=motion.goalScene(celebration);assert.equal(scene.scorer,9);assert.equal(scene.progress,.5);assert.equal(scene.mates.length,2);assert.ok(scene.mates.every(p=>p.id!==9));assert.deepEqual(celebration.serialize(),beforeScene);
const rightFeint=motion.actionPose('feintRight',.36,baseline),leftFeint=motion.actionPose('feintLeft',.36,baseline,true);assert.equal(rightFeint.rHip,leftFeint.lHip);
console.log('Portrait expression switching, blink staggering, mirrored feints and render-only team celebration passed.');
const rightDive=motion.actionPose('diveRight',1.65*.75,baseline),leftDive=motion.actionPose('diveLeft',1.65*.75,baseline,true);
assert.ok(rightDive.lift>.45&&rightDive.roll<-.9&&leftDive.roll>.9);
const sharedSkin=new Set();
for(const model of models.filter(m=>m.gender==='woman')){
 assert.equal(model.p.userData.artVariant,'illustrated-cel');
 let skinMeshes=0;
 model.p.traverse(node=>{
  if(node.isMesh&&node.material.isMeshStandardMaterial){
   sharedSkin.add(node.material);
   skinMeshes++;
  }
 });
 assert.ok(skinMeshes>5);
}
assert.equal(sharedSkin.size,1);
console.log('Mirrored diving animation and shared skin material for all 11 women passed.');
const neutral=Object.fromEntries(motion.channels.map(ch=>[ch,0]));
for(const [model,action,mirror,fraction] of [[models[0],'diveRight',false,.5],[models[11],'diveLeft',true,.5],[models[4],'slide',false,.5],[models[15],'slide',true,.5]]){
 const clip=motion.CLIPS[action],k=motion.actionPose(action,clip.duration*(1-fraction),neutral,mirror);
 assert.equal(k.ground,1);
 model.p.position.set(0,k.lift,0);model.p.rotation.y=0;model.body.rotation.set(k.pitch,0,k.roll);
 model.legs.forEach(([hip,knee,ankle],j)=>{hip.rotation.set(j?k.rHip:k.lHip,0,0);knee.rotation.x=j?k.rKnee:k.lKnee;ankle.rotation.x=j?k.rFoot:k.lFoot;});
 model.arms.forEach(([arm,elbow],j)=>{arm.rotation.set(j?k.rArm:k.lArm,0,j?k.rSpread:k.lSpread);elbow.rotation.x=j?k.rElbow:k.lElbow;});
 SakFootballPlayers.groundContact(model,k.ground);model.p.updateMatrixWorld(true);
 const bounds=new THREE.Box3().setFromObject(model.p);
 assert.ok(Math.abs(bounds.min.y-.04)<.001);
 assert.ok(bounds.max.y-bounds.min.y<1.55);
 assert.ok(motion.actionPose(action,0,neutral,mirror).ground===0);
}
console.log('Actual articulated keeper landings and player slides make turf contact on both teams; recovery returns to standing.');

for(const [team,model] of [coach,womanCoach].entries()){
 const m=new Match();
 SakFootballPlayers.greetCoach(model,.5);
 assert.ok(Math.abs(model.arms[1-team][0].rotation.z)>.7);
 const pose=()=>SakFootballPlayers.directCoach(model,m,1,.05,1,0,Math.PI);
 for(const half of [1,2]){
  m.half=half;
  m.ball.owner=team*11+4;
  assert.equal(pose(),'advance');
  m.ball.owner=null;
  m.ball.z=-40*m.direction(team);
  assert.equal(pose(),'defend');
  m.ball.z=0;
  assert.equal(pose(),'watch');
 }
 m.event='goal';m.goalScorer=team;
 const before=JSON.stringify(m.serialize());
 for(let i=0;i<20;i++)assert.equal(pose(),'cheer');
 assert.equal(JSON.stringify(m.serialize()),before);
 assert.ok(model.arms.every(([a])=>a.rotation.x < -2));
 m.goalScorer=1-team;
 for(let i=0;i<20;i++)assert.equal(pose(),'regret');
 assert.ok(model.head.rotation.x>.25);
 m.done=true;assert.equal(pose(),'rest');
 model.p.updateMatrixWorld(true);
 model.p.traverse(n=>assert.ok(n.matrixWorld.elements.every(Number.isFinite)));
}
console.log('Both coach greetings, possession, defensive halves and goal reactions passed.');
