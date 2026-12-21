(function(root){
'use strict';
const T=root.THREE;
function create3D(host,quality){
 const renderer=new T.WebGLRenderer({antialias:quality!=='low',powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,quality==='high'?2:1.35));renderer.shadowMap.enabled=quality!=='low';renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;host.appendChild(renderer.domElement);
 const scene=new T.Scene();scene.background=new T.Color(0x243c57);scene.fog=new T.Fog(0x243c57,125,245);
 const camera=new T.PerspectiveCamera(48,1,.2,350);camera.position.set(-78,65,0);const target=new T.Vector3(),look=new T.Vector3(),focus=new T.Vector3();let cameraMode='broadcast',inspectId=null,lastInspect=null,firstFrame=true,clock=0,introWas=false;
 const hemi=new T.HemisphereLight(0xe3efff,0x496244,1.6);scene.add(hemi);const sun=new T.DirectionalLight(0xfff5e6,2.4);sun.position.set(-40,75,45);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-65,right:65,top:65,bottom:-65,near:1,far:170});sun.shadow.bias=-.0004;sun.shadow.normalBias=.045;sun.shadow.radius=2.5;scene.add(sun);const rim=new T.DirectionalLight(0xa7caff,1.1);rim.position.set(55,36,-45);scene.add(rim);
 const mat=(color,roughness=.88)=>new T.MeshStandardMaterial({color,roughness});const grass=[mat(0x226940),mat(0x2d7c47)],white=mat(0xf1f7ef),concrete=mat(0x28374a),seat=mat(0x445c71),dark=mat(0x101923),metal=mat(0xe4eaf2,.35);
 const turf=document.createElement('canvas');turf.width=turf.height=128;const tc=turf.getContext('2d');tc.fillStyle='#a9bb9d';tc.fillRect(0,0,128,128);let seed=725;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};for(let i=0;i<3800;i++){const shade=Math.floor(110+random()*130);tc.fillStyle='rgba('+shade+','+Math.min(255,shade+15)+','+Math.max(0,shade-9)+',0.26)';tc.fillRect(random()*128,random()*128,.7+random()*1.4,1+random()*3);}const turfTex=new T.CanvasTexture(turf);turfTex.colorSpace=T.SRGBColorSpace;turfTex.wrapS=turfTex.wrapT=T.RepeatWrapping;turfTex.repeat.set(24,4);turfTex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());grass.forEach(g=>{g.map=turfTex;g.color.multiplyScalar(1.32);});
 const box=(w,h,d,m,x,y,z,parent=scene,shadow=false)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=shadow;o.receiveShadow=true;parent.add(o);return o;};
 const ground=box(92,.3,130,mat(0x174a32),0,-.2,0);const pitch=box(68,.03,105,grass[0],0,-.025,0); for(let i=0;i<12;i++)box(68,.015,105/12,grass[i%2],0,0,-52.5+(i+.5)*105/12);
 const line=(x,z,w,d)=>box(w,.022,d,white,x,.018,z);line(0,-52.5,68,.13);line(0,52.5,68,.13);line(-34,0,.13,105);line(34,0,.13,105);line(0,0,68,.13);
 function arc(cx,cz,r,start,end){const pts=[];for(let i=0;i<=40;i++){let a=start+(end-start)*i/40;pts.push(new T.Vector3(cx+Math.cos(a)*r,.035,cz+Math.sin(a)*r));}const curve=new T.BufferGeometry().setFromPoints(pts);scene.add(new T.Line(curve,new T.LineBasicMaterial({color:0xf0f7ee})));}for(const x of [-34,34])for(const z of [-52.5,52.5]){const a=x<0?(z<0?0:-Math.PI/2):(z<0?Math.PI/2:Math.PI);arc(x,z,1,a,a+Math.PI/2);box(.045,1.48,.045,metal,x,.74,z);const flag=box(.37,.24,.025,mat(0xffc75b),x+(x<0?.185:-.185),1.33,z);flag.rotation.y=.3;}
 const ring=new T.Mesh(new T.RingGeometry(9.08,9.2,80),white);ring.rotation.x=-Math.PI/2;ring.position.y=.035;scene.add(ring);box(.3,.025,.3,white,0,.02,0);
 for(const s of [-1,1]){for(const [w,d] of [[40.32,16.5],[18.32,5.5]]){line(0,s*(52.5-d),w,.13);line(-w/2,s*(52.5-d/2),.13,d);line(w/2,s*(52.5-d/2),.13,d);}box(.22,.025,.22,white,0,.021,s*41.5);const ar=Math.asin(5.5/9.15);arc(0,s*41.5,9.15,s>0?Math.PI+ar:ar,s>0?2*Math.PI-ar:Math.PI-ar);
 const goal=new T.Group();goal.position.z=s*52.5;scene.add(goal);box(.13,2.44,.13,metal,-3.66,1.22,0,goal,true);box(.13,2.44,.13,metal,3.66,1.22,0,goal,true);box(7.44,.13,.13,metal,0,2.44,0,goal,true);
 const pts=[];for(let x=-3.66;x<=3.67;x+=.38){pts.push(x,0,s*2.05,x,2.44,s*2.05,x,2.44,0,x,2.44,s*2.05);}for(let y=0;y<=2.45;y+=.3){pts.push(-3.66,y,s*2.05,3.66,y,s*2.05);for(let x of [-3.66,3.66])pts.push(x,y,0,x,y,s*2.05);}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));goal.add(new T.LineSegments(geo,new T.LineBasicMaterial({color:0xdce5e7,transparent:true,opacity:.55})));
 }
 const crowdColors=[0x9ba8bb,0x24486f,0x922d3d,0xddd3ae,0x202f45,0x748d99];const crowd=new T.InstancedMesh(new T.SphereGeometry(.16,6,5),mat(0xffffff),11000),shirts=new T.InstancedMesh(new T.BoxGeometry(.39,.40,.31),mat(0xffffff),11000),dummy=new T.Object3D();let n=0;function spectator(x,y,z,i){const jitter=(random()-.5)*.12;dummy.position.set(x,y+.14+jitter,z);dummy.scale.set(1,1,1);dummy.updateMatrix();crowd.setMatrixAt(n,dummy.matrix);crowd.setColorAt(n,new T.Color([0xc48e6b,0xe0ac87,0x906046,0x69452e][n%4]));dummy.position.y=y-.14+jitter;dummy.updateMatrix();shirts.setMatrixAt(n,dummy.matrix);shirts.setColorAt(n,new T.Color(crowdColors[(i*17+n*7)%crowdColors.length]));n++;}
 for(let side of [-1,1]){for(let r=0;r<11;r++){let y=.6+r*.62,x=side*(39+r*1.2);box(1.25,.6,125,concrete,x,y-.3,0);box(1.15,.12,125,seat,x,y,0);for(let z=-61;z<62;z+=.8)spectator(x,y+.43,z,r);let zz=side*(58+r*1.2);box(76,.6,1.25,concrete,0,y-.3,zz);box(76,.12,1.15,seat,0,y,zz);for(let xx=-37;xx<38;xx+=.8)spectator(xx,y+.43,zz,r);}box(1.8,1.5,126,dark,side*38,.6,0);box(76,1.5,1.3,dark,0,.6,side*57);}
 crowd.count=shirts.count=n;scene.add(crowd,shirts);
 const roof=mat(0x31455e,.4),beam=mat(0x909eab,.45),glass=mat(0x26364b,.28);
 for(const side of [-1,1]){box(12,.45,128,roof,side*48,9.8,0);box(80,.45,10,roof,0,9.8,side*66);box(1.4,4.7,128,glass,side*54,6.8,0);box(80,4.7,1.4,glass,0,6.8,side*72);for(let z=-60;z<=60;z+=15){box(.45,10,.45,beam,side*54,5,z);box(12,.3,.3,beam,side*48,9.5,z);}for(let x=-36;x<=36;x+=12){box(.4,10,.4,beam,x,5,side*72);box(.3,.3,10,beam,x,9.5,side*67);}}
 const screen=document.createElement('canvas');screen.width=512;screen.height=180;const sc=screen.getContext('2d'),screenTex=new T.CanvasTexture(screen);screenTex.colorSpace=T.SRGBColorSpace;const screenMat=new T.MeshBasicMaterial({map:screenTex});let screenKey='';
 for(const side of [-1,1]){box(17,6.4,.65,dark,0,8.8,side*64);const display=new T.Mesh(new T.PlaneGeometry(16,5.6),screenMat);display.position.set(0,8.8,side*63.62);if(side===1)display.rotation.y=Math.PI;scene.add(display);}
 function scoreboard(m){const key=m.score.join(':')+':'+Math.floor(m.time);if(screenKey===key)return;screenKey=key;sc.fillStyle='#0d1626';sc.fillRect(0,0,512,180);sc.fillStyle='#2362ad';sc.fillRect(0,0,170,180);sc.fillStyle='#922b4d';sc.fillRect(342,0,170,180);sc.textAlign='center';sc.fillStyle='#eef5ff';sc.font='bold 20px sans-serif';sc.fillText('CASTLE',85,42);sc.fillText('EMERALD',427,42);sc.font='bold 62px monospace';sc.fillText(m.score[0]+' : '+m.score[1],256,111);sc.font='bold 18px monospace';sc.fillText(String(Math.floor(m.time/60)).padStart(2,'0')+':'+String(Math.floor(m.time%60)).padStart(2,'0'),256,150);screenTex.needsUpdate=true;}

 for(let x of [-48,48])for(let z of [-65,65]){box(.5,23,.5,concrete,x,11,z);box(8,2.1,.7,metal,x,23,z);for(let j=0;j<6;j++)box(.85,1.2,.15,new T.MeshBasicMaterial({color:0xfff7df}),x-3+j*1.2,23,z-.45);}
 const boardCanvas=document.createElement('canvas');boardCanvas.width=512;boardCanvas.height=64;const ctx=boardCanvas.getContext('2d');ctx.fillStyle='#102d36';ctx.fillRect(0,0,512,64);ctx.fillStyle='#def4cf';ctx.font='bold 29px sans-serif';ctx.textAlign='center';ctx.fillText('FOOTBALL  •  CASTLE  ×  EMERALD MOON',256,42);const bm=new T.MeshBasicMaterial({map:new T.CanvasTexture(boardCanvas)});for(let s of [-1,1])for(let z of [-42,-14,14,42]){let o=new T.Mesh(new T.PlaneGeometry(26,1),bm);o.rotation.y=-s*Math.PI/2;o.position.set(s*37,1,z);scene.add(o);}
 const models=Array.from({length:22},(_,i)=>{const model=root.SakFootballPlayers.create(i);scene.add(model.p);return model;});
 // Two separately articulated coaches, on opposite touchlines.
 const coaches=[0,1].map(team=>{const side=team===0?1:-1,model=root.SakFootballPlayers.create(team*11+3,{coach:true}),angle=-side*Math.PI/2,x=side*34.85;model.p.position.set(x,0,0);model.p.rotation.y=angle;scene.add(model.p);return {team,side,x,z:0,phase:0,angle,model};});
 const smooth=(from,to,dt,rate)=>from+(to-from)*(1-Math.exp(-Math.max(0,dt)*rate));
 const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
 const angleStep=(a,b,dt)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*(1-Math.exp(-dt*7));
 function animateCoach(state,m,dt){
  const coach=state.model,ball=m.ball,targetZ=clamp(ball.z*.28,-12,12),delta=targetZ-state.z;
  const active=!m.done&&Math.abs(delta)>.35,velocity=active?clamp(delta*1.35,-2.1,2.1):0;
  state.z=clamp(state.z+velocity*dt,-12,12);state.phase+=Math.abs(velocity)*dt*5.3;
  const step=Math.min(1,Math.abs(velocity)/1.4),goal=m.event==='goal',celebrate=goal&&m.goalScorer===state.team,disappointed=goal&&m.goalScorer!==state.team;
  const gesture=celebrate?1:disappointed?0:Math.max(0,Math.sin(clock*1.15+.4+state.team*1.8))**5*.92;
  const direction=active?Math.atan2(-state.side*.55,velocity):Math.atan2(ball.x-state.x,ball.z-state.z);
  state.angle=angleStep(state.angle,direction,dt);coach.p.position.set(state.x,Math.abs(Math.sin(state.phase))*.035*step,state.z);coach.p.rotation.y=state.angle;
  coach.body.rotation.x=.06*step-.06*gesture+(disappointed?.08:0);coach.body.rotation.z=.02*Math.sin(state.phase)*step;
  coach.legs.forEach(([leg,knee],j)=>{const swing=Math.sin(state.phase+j*Math.PI);leg.rotation.x=swing*.48*step;knee.rotation.x=Math.max(0,-swing)*.67*step;});
  coach.arms.forEach(([arm,elbow],j)=>{const swing=Math.sin(state.phase+j*Math.PI);if(celebrate){arm.rotation.x=-1.65;arm.rotation.z=j?1.55:-1.55;elbow.rotation.x=-.3;}else{arm.rotation.x=-swing*.36*step-(j?1.45*gesture:.12+.15*gesture);arm.rotation.z=j?.14+.24*gesture:-.14-.18*gesture;elbow.rotation.x=j?-.24*(1-gesture):-.22-.52*gesture;}});
  const gaze=Math.atan2(ball.x-state.x,ball.z-state.z);coach.head.rotation.y=clamp(Math.atan2(Math.sin(gaze-state.angle),Math.cos(gaze-state.angle)),-.72,.72);coach.head.rotation.x=disappointed?.2:-.04+.04*Math.sin(clock*1.8);
 }
 // Match officials are visual actors only: they never affect collisions or possession.
 const ceremony=root.SakFootballIntro;
 const officials=Array.from({length:3},(_,id)=>{const model=root.SakFootballPlayers.create(4+id,{official:true}),home=ceremony.officialEnd(id);model.p.position.set(home.x,0,home.z);model.p.rotation.y=home.angle;scene.add(model.p);
  if(id){const hand=model.arms[1][1],pole=new T.Mesh(new T.CylinderGeometry(.008,.008,.42,8),mat(0xdadddf)),flag=new T.Mesh(new T.PlaneGeometry(.24,.18),new T.MeshBasicMaterial({color:0xffac24,side:T.DoubleSide}));pole.position.set(0,-.31,.04);flag.position.set(.12,-.16,.04);hand.add(pole,flag);}
  return{id,model,...home,phase:0};});
 function poseRig(model,q,t){const speed=Math.min(1,Math.hypot(q.vx||0,q.vz||0)/5),s=t*8;
  model.p.position.set(q.x,Math.abs(Math.sin(s))*speed*.035,q.z);model.p.rotation.y=q.angle;model.body.rotation.x=speed*.07;model.body.rotation.z=Math.cos(s)*speed*.025;model.head.rotation.set(0,0,0);
  model.legs.forEach(([a,k],j)=>{const sw=Math.sin(s+j*Math.PI);a.rotation.x=sw*.66*speed;k.rotation.x=Math.max(0,-sw)*.85*speed;});model.arms.forEach(([a,k],j)=>{a.rotation.x=-Math.sin(s+j*Math.PI)*.48*speed;a.rotation.z=j?.12:-.12;k.rotation.x=-.18-.23*speed;});
 }
 function animateOfficial(o,m,dt,intro){
  if(intro){const q=ceremony.official(o.id,intro);poseRig(o.model,q,intro.elapsed);Object.assign(o,{x:q.x,z:q.z,angle:q.angle});return;}
  const b=m.ball,home=ceremony.officialEnd(o.id),tx=o.id?home.x:clamp(b.x+5,-29,29),tz=o.id===1?clamp(b.z+8,15,48):o.id===2?clamp(b.z-8,-48,-15):clamp(b.z-5,-46,46),dx=tx-o.x,dz=tz-o.z,len=Math.hypot(dx,dz),v=Math.min(5.2,len*1.5),vx=len>.1?dx/len*v:0,vz=len>.1?dz/len*v:0;
  o.x+=vx*dt;o.z+=vz*dt;o.angle=angleStep(o.angle,Math.atan2(b.x-o.x,b.z-o.z),dt);poseRig(o.model,{x:o.x,z:o.z,angle:o.angle,vx,vz},clock);
 }
 const ball=new T.Group();const whiteBall=new T.Mesh(new T.SphereGeometry(.12,28,18),mat(0xf4f2eb,.36));whiteBall.castShadow=true;ball.add(whiteBall);const ico=new T.IcosahedronGeometry(1,0),unique=[];for(let j=0;j<ico.attributes.position.count;j++){const v=new T.Vector3().fromBufferAttribute(ico.attributes.position,j).normalize();if(!unique.some(u=>u.distanceTo(v)<.02))unique.push(v);}const panels=[];for(const v of unique){const axis=Math.abs(v.y)>.9?new T.Vector3(1,0,0):new T.Vector3(0,1,0),u=new T.Vector3().crossVectors(axis,v).normalize(),w=new T.Vector3().crossVectors(v,u).normalize();const edge=[];for(let j=0;j<5;j++){const a=j/5*Math.PI*2;edge.push(v.clone().multiplyScalar(.96).addScaledVector(u,Math.cos(a)*.32).addScaledVector(w,Math.sin(a)*.32).normalize().multiplyScalar(.123));}for(let j=0;j<5;j++){const center=v.clone().multiplyScalar(.113),a=edge[j],b=edge[(j+1)%5];panels.push(...center.toArray(),...a.toArray(),...b.toArray());}}ico.dispose();const pg=new T.BufferGeometry();pg.setAttribute('position',new T.Float32BufferAttribute(panels,3));pg.computeVertexNormals();ball.add(new T.Mesh(pg,new T.MeshStandardMaterial({color:0x151f2a,roughness:.46,side:T.DoubleSide})));ball.scale.setScalar(1.33);scene.add(ball);
 const ballShadow=new T.Mesh(new T.CircleGeometry(1,24),new T.MeshBasicMaterial({color:0x10251a,transparent:true,opacity:.4,depthWrite:false}));ballShadow.rotation.x=-Math.PI/2;ballShadow.position.y=.044;scene.add(ballShadow);
 const markers=[0x65f5e2,0xffc75b].map(color=>{let o=new T.Mesh(new T.RingGeometry(.61,.78,32),new T.MeshBasicMaterial({color,side:T.DoubleSide}));o.rotation.x=-Math.PI/2;o.position.y=.035;scene.add(o);return o;});function resize(){const w=host.clientWidth,h=host.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/Math.max(1,h);camera.updateProjectionMatrix();}new ResizeObserver(resize).observe(host);resize();
 const motion=root.SakFootballMotion,actorMotion=Array.from({length:22},(_,i)=>motion.createState(i));let gaitTime=0,gaitIntro=false;
 return {type:'3D',setQuality(level){const high=level==='high',low=level==='low';renderer.setPixelRatio(Math.min(devicePixelRatio,high?2:low?1:1.35));renderer.shadowMap.enabled=!low;renderer.shadowMap.needsUpdate=true;resize();},setCamera(mode){cameraMode=['broadcast','close','wide','reverse','goal','orbit','coach','femaleCoach','top'].includes(mode)?mode:'broadcast';},getOfficials(){return officials.map(o=>({id:o.id,role:o.model.p.userData.role,x:o.x,z:o.z}));},getCoachState(team=0){const c=coaches[team===1?1:0];return {team:c.team,x:c.x,z:c.z,angle:c.angle,gender:c.model.gender,portraitPath:c.model.p.userData.portraitPath,animated:true};},inspect(id){inspectId=Number.isInteger(id)&&id>=0&&id<22?id:null;lastInspect=null;},getRoster(){return models.map(({p})=>({...p.userData,height:p.scale.y*1.92}));},render(m,dt,intro=null){
  dt=Math.min(.075,Math.max(0,dt||0));clock+=dt;const b=m.ball;scoreboard(m);if(!intro&&introWas){coaches.forEach(c=>{c.z=0;c.angle=-c.side*Math.PI/2;});officials.forEach(o=>Object.assign(o,ceremony.officialEnd(o.id)));}coaches.forEach(c=>{if(intro){const q=ceremony.coach(c.team,intro);poseRig(c.model,q,intro.elapsed+c.team*.3);if(intro.stage==='coach'&&intro.id===c.team){const greet=Math.sin(Math.PI*intro.progress)**2;const arm=c.model.arms[1];arm[0].rotation.x=-1.15*greet;arm[0].rotation.z=.15+.64*greet;arm[1].rotation.x=-.18-.9*greet;c.model.head.rotation.x=.12*Math.sin(Math.PI*intro.progress*2)*greet;}if(intro.stage==='entry'){c.z=0;c.angle=-c.side*Math.PI/2;}}else animateCoach(c,m,dt);});officials.forEach(o=>animateOfficial(o,m,dt,intro));let heldAnchor=null;
  const animationTime=intro?intro.elapsed:m.time;const gaitDt=gaitIntro===!!intro?Math.max(0,Math.min(.2,animationTime-gaitTime)):0;gaitTime=animationTime;gaitIntro=!!intro;
  const goal=!intro&&inspectId===null?motion.goalScene(m):null;
  for(let i=0;i<22;i++){
   let q=intro?ceremony.player(m.players[i],intro):m.players[i];const o=models[i],holding=!intro&&b.inHands&&b.owner===i;
   if(goal){const mate=goal.mates.find(p=>p.id===i);q={...q,vx:0,vz:0,actionTime:m.eventTime,action:i===goal.scorer?'celebrate':mate?'cheer':q.team!==goal.team?'disappointed':''};if(mate)q={...q,x:mate.x,z:mate.z,angle:mate.angle};}
   o.expression?.draw(motion.expression(q,clock,{inspect:inspectId!==null}));
   const actor=motion.update(actorMotion[i],q,dt,gaitDt,{clock,inspect:inspectId!==null,holding,eventTime:m.eventTime,snap:animationTime===0});
   const k=actor.pose;
   // Keep the support foot grounded while the other leg swings; jumping clips override the plant.
   const reach=(hip,knee)=>.43*Math.cos(k.pitch+hip)+.407*Math.cos(k.pitch+hip+knee);
   const plant=k.lift>.045?0:clamp(.837-Math.max(reach(k.lHip,k.lKnee),reach(k.rHip,k.rKnee)),0,.13);
   o.p.position.set(q.x,(k.lift-plant)*o.p.scale.y,q.z);o.p.rotation.y=actor.angle;
   o.body.rotation.set(k.pitch,0,k.roll);
   o.legs.forEach(([hip,knee,ankle],j)=>{hip.rotation.set(j?k.rHip:k.lHip,0,j?.008:-.008);knee.rotation.x=j?k.rKnee:k.lKnee;if(ankle)ankle.rotation.x=j?k.rFoot:k.lFoot;});
   o.arms.forEach(([arm,elbow],j)=>{arm.rotation.set(j?k.rArm:k.lArm,0,j?k.rSpread:k.lSpread);elbow.rotation.x=j?k.rElbow:k.lElbow;});
   const gaze=Math.atan2(b.x-q.x,b.z-q.z),relative=Math.atan2(Math.sin(gaze-actor.angle),Math.cos(gaze-actor.angle));
   o.head.rotation.x=k.head;o.head.rotation.y=smooth(o.head.rotation.y,intro||inspectId!==null?0:clamp(relative,-.52,.52),dt,9);o.head.rotation.z=-k.roll*.35;
   if(o.tail){o.tail.rotation.x=actor.tailX;o.tail.rotation.z=actor.tailZ;}
   if(k.ground>.001)root.SakFootballPlayers.groundContact(o,k.ground);
   if(holding){o.p.updateMatrixWorld(true);const a=o.arms[0][1].localToWorld(new T.Vector3(0,-.275,.015)),c=o.arms[1][1].localToWorld(new T.Vector3(0,-.275,.015));heldAnchor=a.add(c).multiplyScalar(.5);heldAnchor.y=Math.max(.17,heldAnchor.y+.035);}
  }
  ball.visible=!intro||intro.stage==='entry'&&intro.progress>.6;ballShadow.visible=ball.visible&&inspectId===null&&!heldAnchor;ballShadow.position.x=b.x;ballShadow.position.z=b.z;ballShadow.scale.setScalar(.19+Math.min(1,b.y*.1));ballShadow.material.opacity=.47/(1+b.y*.32);if(heldAnchor){ball.position.copy(heldAnchor);}else{ball.position.set(b.x,Math.max(.16,b.y-.06),b.z);ball.rotation.x+=b.vz*gaitDt/.22;ball.rotation.z-=b.vx*gaitDt/.22;}
  markers.forEach((o,i)=>{let q=m.players[m.selected[i]];o.visible=!intro&&!goal&&inspectId===null&&(i===0||m.settings.mode==='local');o.position.x=q.x;o.position.z=q.z;});
  const portrait=camera.aspect<.85,flight=b.owner===null?Math.min(1,Math.hypot(b.vx,b.vz)/22):0;
  let desiredFov=48,rate=5.5;
  if(intro){
   const wide=()=>{target.set(0,portrait?20:13,portrait?48:36);focus.set(0,1,0);desiredFov=portrait?65:60;};
   if(intro.stage==='opening'){wide();const p=Math.max(0,(intro.progress-.53)/.47),e=p*p*(3-2*p),q=ceremony.linePlayer(0);target.lerp(new T.Vector3(q.x+.25,1.9,portrait?4.5:3.5),e);focus.lerp(new T.Vector3(q.x,1.45,0),e);desiredFov=60-20*e;rate=8;}
   else if(intro.stage==='coach'){const q=ceremony.lineCoach(intro.id);target.set(q.x+.28-.56*intro.progress,1.75,portrait?3.5:2.9);focus.set(q.x,1.4,0);desiredFov=40;rate=9;}
   else if(intro.stage==='names'){const q=ceremony.linePlayer(intro.id);target.set(q.x+.4-.8*intro.progress,1.92,portrait?4.3:3.45);focus.set(q.x,1.42,0);desiredFov=43;rate=12;}
   else{target.set(-15-14*intro.progress,8+12*(1-intro.progress),0);focus.set(0,1,0);desiredFov=55;rate=5;}
   if(!introWas){camera.position.copy(target);look.copy(focus);camera.fov=desiredFov;camera.updateProjectionMatrix();}introWas=true;
  }else if(inspectId!==null){introWas=false;
   const q=m.players[inspectId],a=q.angle+.24+Math.sin(clock*.8)*.48,dist=2.9;
   target.set(q.x+Math.sin(a)*dist,dist*.62,q.z+Math.cos(a)*dist);focus.set(q.x,1.25,q.z);desiredFov=portrait?48:38;rate=8;
   if(lastInspect!==inspectId){camera.position.copy(target);look.copy(focus);}lastInspect=inspectId;
  }else{
   introWas=false;lastInspect=null;
   const q=m.event==='goal'&&!['coach','femaleCoach'].includes(cameraMode)?m.players.find(p=>p.action==='celebrate'):null;
   if(q){const t=goal?.progress||0,arc=q.angle-.48+t*1.26,wide=clamp((t-.48)/.48,0,1),ease=wide*wide*(3-2*wide),distance=3.15+ease*3.4;
    const teammate=goal?.mates[0],fx=q.x+(teammate?(teammate.x-q.x)*ease*.27:0),fz=q.z+(teammate?(teammate.z-q.z)*ease*.27:0);
    target.set(clamp(fx+Math.sin(arc)*distance,-35,35),1.7+ease*1.5,clamp(fz+Math.cos(arc)*distance,-54,54));focus.set(fx,1.2+ease*.15,fz);desiredFov=39+ease*8;rate=7;}

   else if(cameraMode==='coach'||cameraMode==='femaleCoach'){const c=coaches[cameraMode==='femaleCoach'?1:0];target.set(c.x-c.side*3.75,2.05,c.z-2.1+Math.sin(clock*.45)*1.05);focus.set(c.x,c.team===1?1.25:1.34,c.z);desiredFov=40;rate=5;}
   else{
    const x=clamp(b.x+b.vx*.075,-32,32),z=clamp(b.z+b.vz*.075,-51,51);
    const py=portrait?1.22:1, side=x>24?-1:1;
    focus.set(x,Math.max(.65,b.y*.75),z);
    if(cameraMode==='close'){target.set(x-5.8*py,2.35+flight*1.8,z-1.7+Math.sin(clock*.45)*1.6);desiredFov=48;}
    else if(cameraMode==='wide'){focus.set(x*.4,0,z*.5);target.set(x*.25-48*py,38,z*.28+9);desiredFov=52;}
    else if(cameraMode==='reverse'){target.set(x+13*py,7+flight*3,z-3);desiredFov=49;}
    else if(cameraMode==='goal'){const s=z>=0?1:-1;target.set(x*.3+5*side,8+flight*2,s*55);focus.set(x*.75,.7,z);desiredFov=54;}
    else if(cameraMode==='orbit'){const a=clock*.24+Math.atan2(b.vx,b.vz)*.15;target.set(x+Math.sin(a)*16*py,7.2+flight*3,z+Math.cos(a)*16*py);desiredFov=49;}
    else if(cameraMode==='top'){target.set(x*.55+1,48*py,z*.64+5);focus.set(x*.6,0,z*.6);desiredFov=53;}
    else{target.set(x-(12+flight*5)*py,6.8+flight*4,z-2.8+Math.sin(clock*.35)*1.5);desiredFov=49;}
    // Keep dynamic tracking cameras within the unobstructed stadium interior.
    target.x=clamp(target.x,-36,36);target.z=clamp(target.z,-55,55);
   }
  }
  const follow=firstFrame?1:1-Math.exp(-dt*rate);camera.position.lerp(target,follow);look.lerp(focus,follow);firstFrame=false;
  const nextFov=smooth(camera.fov,desiredFov,dt,5);if(Math.abs(nextFov-camera.fov)>.02){camera.fov=nextFov;camera.updateProjectionMatrix();}
  camera.lookAt(look);renderer.render(scene,camera);
 }};

}
function create2D(host){const c=document.createElement('canvas');host.appendChild(c);const ctx=c.getContext('2d');return{type:'2D',render(m,dt,intro=null){let w=host.clientWidth,h=host.clientHeight,dpr=Math.min(devicePixelRatio,2);if(c.width!==Math.round(w*dpr)||c.height!==Math.round(h*dpr)){c.width=w*dpr;c.height=h*dpr;}ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#101d29';ctx.fillRect(0,0,w,h);const scale=Math.min((w-24)/105,(h-24)/68);ctx.save();ctx.translate(w/2,h/2);ctx.scale(scale,scale);for(let i=0;i<12;i++){ctx.fillStyle=i%2?'#256d42':'#2d8050';ctx.fillRect(-52.5+i*8.75,-34,8.75,68);}ctx.strokeStyle='#e7f0dd';ctx.lineWidth=.13;ctx.strokeRect(-52.5,-34,105,68);ctx.beginPath();ctx.arc(0,0,9.15,0,Math.PI*2);ctx.moveTo(0,-34);ctx.lineTo(0,34);ctx.stroke();for(let s of [-1,1]){ctx.strokeRect(s===1?36:-52.5,-20.16,16.5,40.32);ctx.strokeRect(s===1?52.5:-54.5,-3.66,2,7.32);}for(let raw of m.players){const p=intro?root.SakFootballIntro.player(raw,intro):raw;ctx.fillStyle=p.team?'#d44958':'#36a4ef';ctx.beginPath();if(p.action==='slide'||p.action.startsWith('dive'))ctx.ellipse(p.z,-p.x,1.25,.54,-p.angle+(p.action.startsWith('dive')?Math.PI/2:0),0,Math.PI*2);else ctx.arc(p.z,-p.x,.85,0,Math.PI*2);ctx.fill();if(!intro&&m.selected[p.team]===p.id&&(p.team===0||m.settings.mode==='local')){ctx.strokeStyle='#fff';ctx.stroke();}}for(let i=0;i<3;i++){const p=intro?root.SakFootballIntro.official(i,intro):root.SakFootballIntro.officialEnd(i);ctx.fillStyle='#d5ea3e';ctx.fillRect(p.z-.5,-p.x-.5,1,1);}for(let i=0;i<2;i++){const p=intro?root.SakFootballIntro.coach(i,intro):root.SakFootballIntro.lineCoach(i);const x=intro?p.x:(i? -34.85:34.85);ctx.fillStyle=i?'#a72348':'#f5ca22';ctx.fillRect(p.z-.5,-x-.5,1,1);}if(!intro||intro.stage==='entry'&&intro.progress>.6){ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(m.ball.z,-m.ball.x,.45,0,Math.PI*2);ctx.fill();}ctx.restore();}};}
root.SakFootballRender={create(host,quality){try{if(!T)throw Error('WebGL unavailable');return create3D(host,quality);}catch(e){console.warn('Football: using 2D fallback',e);host.replaceChildren();return create2D(host);}}};
})(globalThis);


