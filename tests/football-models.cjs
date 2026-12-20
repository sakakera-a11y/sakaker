const assert=require('node:assert/strict');
global.THREE=require('../assets/football/three.min.js');
global.document={createElement(){const ctx=new Proxy({}, {get(t,k){if(!(k in t))t[k]=()=>{};return t[k]},set(t,k,v){t[k]=v;return true}});return {width:0,height:0,getContext(){return ctx}}}};
require('../assets/football/players.js');
const models=Array.from({length:22},(_,i)=>SakFootballPlayers.create(i));
assert.equal(models.filter(m=>m.gender==='man').length,11);
assert.equal(models.filter(m=>m.gender==='woman').length,11);
assert.ok(models.slice(11).every(m=>m.tail&&m.arms.length===2&&m.legs.length===2));
let vertices=0,meshCount=0;for(const model of models){assert.equal(model.p.userData.team,model.gender==='man'?0:1);model.p.traverse(node=>{if(node.isMesh){meshCount++;const p=node.geometry.attributes.position;vertices+=p.count;assert.ok(p.array.every(Number.isFinite));}})}
assert.ok(models.every(m=>m.head.getObjectByName('Illustrated anime face')));const coach=SakFootballPlayers.create(3,{coach:true});assert.equal(coach.p.userData.role,'coach');assert.equal(coach.p.userData.portraitPath,'/file_0000000007f08210880b8da48b007e8a.png');assert.equal(coach.head.getObjectByName('Illustrated anime face').userData.portraitPath,coach.p.userData.portraitPath);assert.equal(coach.arms.length,2);assert.equal(coach.legs.length,2);for(let k=0;k<22;k++){const keeper=models[Math.floor(k/11)*11].p.scale.y;assert.ok(models[k].p.scale.y/keeper>.85&&models[k].p.scale.y/keeper<1.15);}assert.ok(vertices>100000&&vertices<1500000);assert.ok(meshCount<380);console.log('22 articulated original models; men/women rigs and finite geometry passed:',vertices,'vertices,',meshCount,'meshes');
