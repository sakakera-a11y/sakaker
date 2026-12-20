/* Original procedural, articulated sports-anime player models. No external player assets. */
(function(root){
'use strict';
const T=root.THREE;
const skin=[0xe8b48d,0xbe865f,0x845139,0xd39b72,0x70452f,0xf0c6a0];
const hairs=[0x241b19,0x38261e,0x6c432a,0x121923,0x9e7047,0x503028];
const eyes=[0x553a26,0x32646c,0x352c25,0x66543b,0x497976];
const uniforms=[{jersey:0x144aa1,trim:0x72c5fa,short:0x122f61,sock:0x1c4a9b,gk:0xdaa329},{jersey:0xa72348,trim:0xefe1cd,short:0x37213a,sock:0xa72d49,gk:0x39a893}];
const boots=[0x172631,0xddd8d0,0x29a7b1,0xdc633a,0x312744];
const sphere=new T.SphereGeometry(1,24,18);
const detailedSphere=new T.SphereGeometry(1,40,28);
const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.68,metalness:.015});
const tmp=new T.Matrix4(),tmpPos=new T.Vector3(),tmpRot=new T.Quaternion(),tmpScale=new T.Vector3();
function sculpt(group){
 const parts=[];
 function add(geo,color,x=0,y=0,z=0,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0){
  tmpPos.set(x,y,z);tmpScale.set(sx,sy,sz);tmpRot.setFromEuler(new T.Euler(rx,ry,rz));tmp.compose(tmpPos,tmpRot,tmpScale);
  const g=geo.clone();g.applyMatrix4(tmp);
  parts.push({g,c:new T.Color(color)});return group;
 }
 function egg(c,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0,detail=false){return add(detail?detailedSphere:sphere,c,x,y,z,sx,sy,sz,rx,ry,rz)}
 function rings(c,rows,n=18){
  const p=[],idx=[];
  for(const [y,rx,rz,zc=0,xc=0] of rows)for(let i=0;i<n;i++){const a=i/n*Math.PI*2;p.push(xc+Math.sin(a)*rx,y,zc+Math.cos(a)*rz);}
  for(let j=0;j<rows.length-1;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n,d=(j+1)*n+i,e=(j+1)*n+(i+1)%n;idx.push(a,b,d,b,e,d);}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(idx);geo.computeVertexNormals();add(geo,c);geo.dispose();
 }
 function curve(c,points,r=.008){const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));const g=new T.TubeGeometry(path,8,r,5,false);add(g,c);g.dispose();}
 function finish(){
  let count=0,indexCount=0;for(const {g} of parts){count+=g.attributes.position.count;indexCount+=g.index?.count||g.attributes.position.count;}
  const pos=new Float32Array(count*3),norm=new Float32Array(count*3),color=new Float32Array(count*3),idx=count>65535?new Uint32Array(indexCount):new Uint16Array(indexCount);let i=0,k=0;
  for(const {g,c} of parts){const p=g.attributes.position.array,n=g.attributes.normal.array,offset=i/3;pos.set(p,i);norm.set(n,i);for(let j=0;j<p.length;j+=3){color[i+j]=c.r;color[i+j+1]=c.g;color[i+j+2]=c.b;}if(g.index){for(let j=0;j<g.index.count;j++)idx[k++]=offset+g.index.array[j];}else{for(let j=0;j<g.attributes.position.count;j++)idx[k++]=offset+j;}i+=p.length;g.dispose();}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('normal',new T.BufferAttribute(norm,3));geo.setAttribute('color',new T.BufferAttribute(color,3));geo.setIndex(new T.BufferAttribute(idx,1));geo.computeVertexNormals();geo.computeBoundingSphere();const mesh=new T.Mesh(geo,material);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);return mesh;
 }
 return {egg,rings,curve,finish,add};
}
function child(parent,x,y,z){const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;}
function patch(parent,i,team,front){
 const canvas=document.createElement('canvas');canvas.width=128;canvas.height=128;const c=canvas.getContext('2d');c.textAlign='center';c.textBaseline='middle';
 if(front){c.fillStyle='#f3e7bb';c.beginPath();c.moveTo(34,8);c.lineTo(94,8);c.lineTo(94,64);c.quadraticCurveTo(64,104,34,64);c.closePath();c.fill();c.fillStyle=team?'#8a1f43':'#163c83';if(team){c.beginPath();c.arc(64,41,21,0,Math.PI*2);c.fill();c.fillStyle='#f3e7bb';c.beginPath();c.arc(73,33,18,0,Math.PI*2);c.fill();}else{c.fillRect(44,32,40,27);[44,59,74].forEach(x=>c.fillRect(x,23,10,13));c.fillStyle='#f3e7bb';c.fillRect(59,46,10,14);}}
 else{c.fillStyle='#fff';c.font='bold 67px sans-serif';c.fillText(i+1,64,74);c.font='bold 13px sans-serif';c.fillText(team?'EMERALD':'CASTLE',64,22);}
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;const mesh=new T.Mesh(new T.PlaneGeometry(front?.116:.29,front?.116:.29),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));mesh.position.set(front?-.11:0,front?1.43:1.36,front?.154:-.148);if(!front)mesh.rotation.y=Math.PI;parent.add(mesh);
}
function create(i){
 const team=Math.floor(i/11),slot=i%11,female=team===1,u=uniforms[team],kit=slot===0?u.gk:u.jersey,trim=u.trim,skinTone=skin[(slot*3+team*2+Math.floor(slot/3))%skin.length],hair=hairs[(slot+team*2)%hairs.length],eye=eyes[(i*2+slot)%eyes.length];
 const p=new T.Group();p.name=(female?'Emerald Moon':'Castle')+' '+(slot+1);p.userData={team,slot,gender:female?'woman':'man'};const body=child(p,0,0,0);
 const width=female?.205:.239,waist=female?.151:.19,hip=female?.205:.194;
 const torso=sculpt(body);
 // A tailored jersey with a shaped chest, waist, hem, collar, and shoulder accents.
 torso.rings(kit,[[.97,hip,.109],[1.018,hip,.12],[1.11,waist,.116],[1.24,waist+.022,.132],[1.38,width,.145],[1.47,width+.012,.128],[1.515,width*.86,.105],[1.56,.09,.075],[1.565,.002,.002]],24);
 torso.rings(trim,[[.98,hip+.004,.113],[1.007,hip+.004,.122]],24);
 torso.rings(trim,[[1.526,.100,.083],[1.554,.096,.081],[1.566,.081,.075]],24);
 // Fine front stitching and tailored side seams add fabric definition.
 torso.curve(trim,[[-.145,1.43,.095],[-.157,1.27,.105],[-.139,1.08,.102],[-.135,1.00,.10]],.0035);
 torso.curve(trim,[[.145,1.43,.095],[.157,1.27,.105],[.139,1.08,.102],[.135,1.00,.10]],.0035);
 torso.curve(trim,[[-.11,1.48,.092],[0,1.465,.118],[.11,1.48,.092]],.004);
 if(slot===0){const keeperAccent=team?0xf5f0d7:0x172b4d;torso.curve(keeperAccent,[[-.19,1.40,.06],[-.17,1.23,.10],[-.15,1.04,.09]],.012);torso.curve(keeperAccent,[[.19,1.40,.06],[.17,1.23,.10],[.15,1.04,.09]],.012);torso.rings(keeperAccent,[[1.02,.19,.116],[1.055,.19,.118]],20);}
 torso.egg(skinTone,0,1.575,0,.075,.105,.072);
 torso.rings(u.short,[[.87,hip*.92,.10],[.945,hip+.012,.127],[1.005,hip+.008,.126]],22);
 if(female){for(const s of [-1,1])torso.curve(trim,[[s*.176,1.48,.082],[s*.165,1.35,.115],[s*.158,1.24,.085]],.009);}
 else{for(const s of [-1,1])torso.curve(trim,[[s*.06,1.515,.09],[s*.15,1.514,.076],[s*.229,1.47,.041]],.013);}
 torso.finish();patch(body,slot,team,true);patch(body,slot,team,false);
 // Face, defined jaw and forehead, nose, lips, ears, brows, irises, eye highlights.
 const head=child(body,0,1.68,0),face=sculpt(head),jaw=female?.087:.099;
 face.rings(skinTone,[[-.08,.035,.057,.018],[-.046,jaw*.78,.086,.018],[.005,jaw,.106,.006],[.067,.117,.111,-.004],[.129,.114,.110,-.009],[.18,.088,.09,-.016],[.208,.035,.045,-.019],[.215,.001,.001,-.02]],28);
 for(const s of [-1,1]){
  face.egg(skinTone,s*.117,.055,-.014,.027,.046,.027,0,0,-s*.09);
  const eyeY=.075,ex=s*.048;
  face.egg(0x33241e,ex,eyeY,.100,.043,.026,.014,0,s*.16,s*(female?.055:.02));
  face.egg(0xfff4e8,ex,eyeY,.107,.038,.020,.012,0,s*.16,s*.04);
  face.egg(eye,ex+s*.004,eyeY,.118,.018,.021,.008);
  face.egg(0x101923,ex+s*.004,eyeY,.125,.009,.015,.004);
  face.egg(0xffffff,ex-.003,eyeY+.005,.129,.004,.004,.003);
  face.curve(hair,[[ex-s*.034,.111,.105],[ex,.119,.116],[ex+s*.033,.108,.102]],female?.0055:.007);
 }
 face.egg(skinTone,0,.047,.113,.024,.041,.028,-.16,0,0,true);
 face.egg(skinTone,0,.023,.135,.027,.019,.023,0,0,0,true);
 face.egg(new T.Color(skinTone).lerp(new T.Color(0x754638),.32).getHex(),-.012,.031,.154,.004,.004,.003);
 face.egg(new T.Color(skinTone).lerp(new T.Color(0x754638),.32).getHex(),.012,.031,.154,.004,.004,.003);
 // Soft lower eyelids and cheek highlights.
 for(const s of [-1,1]){face.curve(new T.Color(skinTone).lerp(new T.Color(0x754638),.25).getHex(),[[s*.018,.052,.109],[s*.048,.045,.111],[s*.077,.052,.102]],.0035);face.egg(new T.Color(skinTone).lerp(new T.Color(0xffffff),.13).getHex(),s*.078,-.006,.071,.024,.014,.009);}
 const lip=new T.Color(skinTone).lerp(new T.Color(female?0xa64d53:0x895046),.38).getHex();
 face.curve(lip,[[-.029,-.019,.093],[0,-.014,.107],[.029,-.019,.093]],.006);
 face.curve(lip,[[-.019,-.023,.097],[0,-.028,.108],[.019,-.023,.097]],.004);
 if(!female&&slot%4===1){face.egg(new T.Color(hair).lerp(new T.Color(skinTone),.45).getHex(),0,-.052,.046,.072,.027,.048);face.curve(hair,[[-.027,-.01,.094],[0,-.005,.106],[.027,-.01,.094]],.0035);}
 // Layered original hairstyles; women feature ponytails, braids or tied buns.
 face.egg(hair,0,.159,-.032,.127,.084,.121,0,0,0,true);
 face.egg(hair,0,.108,-.075,.126,.115,.073,0,0,0,true);
 const shine=new T.Color(hair).lerp(new T.Color(0xd3a572),.16).getHex();
 if(female){
  for(let j=0;j<6;j++){const x=(j-2.5)*.033;face.egg(j%2?hair:shine,x,.158,.064,.028,.081,.043,-.4,0,-.24);}
  for(const s of [-1,1])face.egg(hair,s*.111,.071,.002,.022,.075,.064,-.13,0,s*.13);
 }else{
  for(let j=0;j<7;j++){const x=(j-3)*.031;face.egg(j%3?hair:shine,x,.171,.072,.030,.047+(slot%3)*.008,.056,-.35,0,-.35+(slot%4)*.18);}
  for(const s of [-1,1])face.egg(hair,s*.109,.104,-.017,.025,.061,.06);
 }
 // Tapered fringe with alternating highlighted locks.
 head.scale.setScalar(1.14);
 for(let j=-3;j<=3;j++){
  const x=j*.032, sweep=(slot%2?1:-1)*.027;
  face.rings(j%3?hair:shine,[
   [.103+Math.abs(j)*.009,.001,.002,.139,x+sweep],
   [.164,.032,.025,.111,x],[.209,.021,.024,.062,x-sweep],
   [.25+(slot%3)*.009,.001,.001,.016,x-sweep*1.8]
  ],8);
 }
 // Distinct hair silhouettes: swept quiff, close crop, textured curls and side part.
 if(!female){if(slot%4===0){face.egg(hair,-.055,.191,.047,.078,.058,.052,-.12,0,-.24);face.curve(shine,[[-.105,.19,.074],[-.045,.231,.092],[.035,.218,.089]],.008);}else if(slot%4===1){for(let j=0;j<5;j++){const x=(j-2)*.039;face.egg(hair,x,.205,.058,.025,.032,.031,-.2,0,(j-2)*.1);}}else if(slot%4===2){face.egg(hair,.075,.177,.046,.062,.041,.052,.15,0,.22);face.curve(shine,[[.02,.218,.079],[.08,.229,.085],[.13,.199,.061]],.006);}else{face.egg(hair,0,.183,.035,.115,.045,.055,-.1);for(const s of [-1,1])face.egg(hair,s*.115,.075,-.01,.018,.052,.047);}}
 face.finish();
 let tail=null;
 if(female){tail=child(head,0,.115,-.126);const a=sculpt(tail);a.egg(trim,0,-.004,-.004,.05,.04,.045);
  if(slot%3===2){a.egg(hair,0,.012,-.052,.076,.075,.07,0,0,0,true);}
  else if(slot%3===1){for(let j=0;j<7;j++)a.egg(j%2?hair:shine,(j%2?.012:-.012),-.032-j*.047,-.04-j*.005,.042-j*.0035,.039,.036,0,0,(j%2?.24:-.24));a.egg(trim,0,-.34,-.072,.026,.018,.02);}
  else{a.rings(hair,[[-.35,.008,.012,-.025],[-.29,.024,.032,-.035],[-.22,.044,.046,-.052],[-.12,.061,.054,-.048],[-.035,.046,.046,-.03],[0,.027,.028,-.01]],14);a.curve(shine,[[.02,-.05,-.074],[.028,-.16,-.086],[.014,-.27,-.064]],.007);}
  a.finish();
 }
 const arms=[],legs=[];
 for(const side of [-1,1]){
  const upper=child(body,side*(width+.013),1.455,0);const a=sculpt(upper);
  a.rings(kit,[[-.14,.068,.061],[-.09,.085,.076],[-.032,.092,.083],[.031,.082,.07],[.063,.037,.032]],16);
  a.rings(trim,[[-.15,.069,.062],[-.125,.072,.064]],16);
  a.rings(skinTone,[[-.31,.046,.045],[-.255,.054,.053],[-.15,.064,.060]],16);a.finish();
  const elbow=child(upper,0,-.31,0);const lower=sculpt(elbow);
  lower.rings(skinTone,[[-.235,.035,.027],[-.17,.041,.035],[-.075,.055,.049],[0,.047,.045]],16);
  lower.egg(slot===0?0xe7e9e3:skinTone,0,-.275,.013,.046,.069,.037,-.12);
  lower.egg(slot===0?0xe7e9e3:skinTone,-side*.033,-.256,.037,.018,.038,.018,-.28);
  if(slot===0){const glove=team?0xe7f0dc:0xf0c34d;lower.egg(glove,0,-.305,.018,.052,.042,.043,0,0,0,true);lower.curve(glove,[[-.035,-.29,.049],[0,-.31,.061],[.035,-.29,.049]],.006);}
  lower.finish();arms.push([upper,elbow]);
  const thigh=child(body,side*hip*.55,.926,0),th=sculpt(thigh);
  th.rings(u.short,[[-.282,.073,.077],[-.235,.09,.091],[-.125,.104,.103],[.013,.106,.1]],18);
  th.rings(trim,[[-.283,.075,.078],[-.260,.078,.082]],18);
  th.rings(skinTone,[[-.432,.061,.06],[-.375,.068,.066],[-.283,.073,.073]],18);th.finish();
  const knee=child(thigh,0,-.43,0),calf=sculpt(knee);
  calf.rings(u.sock,[[-.407,.048,.045],[-.32,.05,.05],[-.20,.066,.067,-.013],[-.105,.077,.072,-.016],[-.03,.065,.062],[.025,.061,.059]],18);
  for(const y of [-.060,-.094])calf.rings(trim,[[y-.009,.074,.071,-.012],[y+.009,.071,.068,-.012]],18);
  const boot=boots[(slot+team*2)%boots.length];calf.egg(boot,0,-.412,.075,.066,.064,.141,0,0,0,true);calf.egg(0x101922,0,-.454,.078,.071,.021,.144);
  for(let j=0;j<3;j++)calf.curve(trim,[[-.037,-.377,.03+j*.035],[0,-.366,.036+j*.035],[.037,-.377,.03+j*.035]],.006);
  // Boot laces, toe stitching and molded sole studs.
  for(let j=0;j<4;j++){const y=-.372-j*.014;calf.curve(trim,[[-.024,y,.198],[0,y-.006,.211],[.024,y,.198]],.0035);}
  for(let j=0;j<4;j++)calf.egg(0x202a32,-.039+j*.026,-.462,.105,.009,.006,.012);
  calf.curve(trim,[[-.052,-.419,.158],[-.025,-.425,.202],[0,-.427,.211],[.025,-.425,.202],[.052,-.419,.158]],.003);
  calf.finish();legs.push([thigh,knee]);
 }
 const h=(female?.92:1.0)+(slot%5)*.015;if(slot===0)p.scale.set(h*1.02,h*1.08,h*1.02);else p.scale.setScalar(h*.99*.5);
 return {p,body,arms,legs,head,tail,gender:p.userData.gender};
}
root.SakFootballPlayers={create,teams:[{name:'Castle',gender:'men'},{name:'Emerald Moon',gender:'women'}]};
})(globalThis);
