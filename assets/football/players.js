/* Original procedural, articulated sports-anime player models. No external player assets. */
(function(root){
'use strict';
const T=root.THREE;
const skin=[0xe8b48d,0xbe865f,0x845139,0xd39b72,0x70452f,0xf0c6a0];
const hairs=[0x141c3a,0x312031,0x8a492e,0x092c3e,0xd2a25e,0x572741,0x283654,0x77515e,0x251b2b,0x9ca8c6,0x4a2c22];
const eyes=[0x8b4825,0x1c759b,0x6b4d99,0x796531,0x267d63,0x955270];
const uniforms=[{jersey:0x144aa1,trim:0x72c5fa,short:0x122f61,sock:0x1c4a9b,gk:0xdaa329},{jersey:0xa72348,trim:0xefe1cd,short:0x37213a,sock:0xa72d49,gk:0x39a893}];
const boots=[0x172631,0xddd8d0,0x29a7b1,0xdc633a,0x312744];
const sphere=new T.SphereGeometry(1,12,9);
const detailedSphere=new T.SphereGeometry(1,24,16);
// Four carefully separated tone bands, with ink-dark silhouette and cool rim highlights.
const ramp=new T.DataTexture(new Uint8Array([72,130,196,255]),4,1,T.RedFormat);ramp.minFilter=ramp.magFilter=T.NearestFilter;ramp.generateMipmaps=false;ramp.needsUpdate=true;
const material=new T.MeshToonMaterial({vertexColors:true,gradientMap:ramp,emissive:0x201728,emissiveIntensity:.08});
material.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
 float animeEdge=1.0-clamp(dot(normalize(normal),normalize(vViewPosition)),0.0,1.0);
 float animeRim=smoothstep(0.65,0.92,animeEdge);
 outgoingLight+=diffuseColor.rgb*animeRim*0.15+vec3(0.04,0.065,0.09)*animeRim;
 outgoingLight=mix(outgoingLight,vec3(0.022,0.027,0.045),smoothstep(0.965,0.998,animeEdge)*0.52);
 #include <opaque_fragment>`);};
material.customProgramCacheKey=()=> 'football-showcase-anime-v1';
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
 // Tapered, flattened sculpted strands: a distinct, pointed sports-anime silhouette.
 function lock(c,points,radii){const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));const v=[],idx=[],segments=12,around=9;
  for(let j=0;j<=segments;j++){const t=j/segments,center=path.getPointAt(t),tangent=path.getTangentAt(t).normalize(),reference=Math.abs(tangent.z)>.9?new T.Vector3(1,0,0):new T.Vector3(0,0,1),u=new T.Vector3().crossVectors(tangent,reference).normalize(),w=new T.Vector3().crossVectors(tangent,u).normalize(),rPos=t*(radii.length-1),r0=Math.floor(rPos),rad=T.MathUtils.lerp(radii[r0],radii[Math.min(radii.length-1,r0+1)],rPos-r0);
   for(let k=0;k<around;k++){const a=k/around*Math.PI*2,p=center.clone().addScaledVector(u,Math.cos(a)*rad).addScaledVector(w,Math.sin(a)*rad*.52);v.push(...p.toArray());}}
  for(let j=0;j<segments;j++)for(let k=0;k<around;k++){const a=j*around+k,b=j*around+(k+1)%around,c=(j+1)*around+k,d=(j+1)*around+(k+1)%around;idx.push(a,c,b,b,c,d);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();add(g,c);g.dispose();
 }
 function finish(){
  let count=0,indexCount=0;for(const {g} of parts){count+=g.attributes.position.count;indexCount+=g.index?.count||g.attributes.position.count;}
  const pos=new Float32Array(count*3),norm=new Float32Array(count*3),color=new Float32Array(count*3),idx=count>65535?new Uint32Array(indexCount):new Uint16Array(indexCount);let i=0,k=0;
  for(const {g,c} of parts){const p=g.attributes.position.array,n=g.attributes.normal.array,offset=i/3;pos.set(p,i);norm.set(n,i);for(let j=0;j<p.length;j+=3){color[i+j]=c.r;color[i+j+1]=c.g;color[i+j+2]=c.b;}if(g.index){for(let j=0;j<g.index.count;j++)idx[k++]=offset+g.index.array[j];}else{for(let j=0;j<g.attributes.position.count;j++)idx[k++]=offset+j;}i+=p.length;g.dispose();}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('normal',new T.BufferAttribute(norm,3));geo.setAttribute('color',new T.BufferAttribute(color,3));geo.setIndex(new T.BufferAttribute(idx,1));geo.computeBoundingSphere();const mesh=new T.Mesh(geo,material);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);return mesh;
 }
 return {egg,rings,curve,lock,finish,add};
}
function child(parent,x,y,z){const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;}
function patch(parent,i,team,front){
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=256;const c=canvas.getContext('2d');c.scale(2,2);c.textAlign='center';c.textBaseline='middle';
 if(front){c.fillStyle='#f3e7bb';c.beginPath();c.moveTo(34,8);c.lineTo(94,8);c.lineTo(94,64);c.quadraticCurveTo(64,104,34,64);c.closePath();c.fill();c.fillStyle=team?'#8a1f43':'#163c83';if(team){c.beginPath();c.arc(64,41,21,0,Math.PI*2);c.fill();c.fillStyle='#f3e7bb';c.beginPath();c.arc(73,33,18,0,Math.PI*2);c.fill();}else{c.fillRect(44,32,40,27);[44,59,74].forEach(x=>c.fillRect(x,23,10,13));c.fillStyle='#f3e7bb';c.fillRect(59,46,10,14);}}
 else{c.fillStyle='#fff';c.font='bold 67px sans-serif';c.fillText(i+1,64,74);c.font='bold 13px sans-serif';c.fillText(team?'EMERALD':'CASTLE',64,22);}
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;const mesh=new T.Mesh(new T.PlaneGeometry(front?.116:.29,front?.116:.29),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));mesh.position.set(front?-.11:0,front?1.43:1.36,front?.154:-.148);if(!front)mesh.rotation.y=Math.PI;parent.add(mesh);
}
function create(i){
 const team=Math.floor(i/11),slot=i%11,female=team===1,u=uniforms[team],kit=slot===0?u.gk:u.jersey,trim=u.trim,skinTone=skin[(slot*3+team*2+Math.floor(slot/3))%skin.length],hair=(female?[0x2d1e2b,0xb75b83,0x593122,0xa7a1d7]:[0x10233f,0xc49b52,0xd3d6df,0x362032])[slot%4],eye=eyes[(i*2+slot)%eyes.length];
 const p=new T.Group();p.name=(female?'Emerald Moon':'Castle')+' '+(slot+1);p.userData={team,slot,gender:female?'woman':'man',style:'showcase-anime',hairStyle:slot%4};const body=child(p,0,0,0);
 const width=female?.217:.253,waist=female?.155:.19,hip=female?.21:.198;
 const torso=sculpt(body);
 // A tailored jersey with a shaped chest, waist, hem, collar, and shoulder accents.
 torso.rings(kit,[[.97,hip,.109],[1.018,hip,.12],[1.11,waist,.116],[1.24,waist+.022,.132],[1.38,width,.145],[1.47,width+.012,.128],[1.515,width*.86,.105],[1.56,.09,.075],[1.565,.002,.002]],24);
 torso.rings(trim,[[.98,hip+.004,.113],[1.007,hip+.004,.122]],24);
 torso.rings(trim,[[1.526,.100,.083],[1.554,.096,.081],[1.566,.081,.075]],24);
 torso.egg(skinTone,0,1.575,0,.075,.105,.072);
 torso.rings(u.short,[[.87,hip*.92,.10],[.945,hip+.012,.127],[1.005,hip+.008,.126]],22);
 if(female){for(const s of [-1,1])torso.curve(trim,[[s*.176,1.48,.082],[s*.165,1.35,.115],[s*.158,1.24,.085]],.009);}
 else{for(const s of [-1,1])torso.curve(trim,[[s*.06,1.515,.09],[s*.15,1.514,.076],[s*.229,1.47,.041]],.013);}
 // Metallic contrast seams and original angular side-panel markings.
 for(const side of [-1,1]){
 torso.curve(u.short,[[side*(width-.015),1.42,.108],[side*.132,1.29,.122],[side*.12,1.15,.10]],.018);
 torso.curve(trim,[[side*(width-.035),1.43,.118],[side*.112,1.30,.135],[side*.095,1.24,.13]],.008);
 torso.curve(0xe6d7ad,[[side*.055,1.52,.082],[side*.13,1.49,.1],[side*.19,1.46,.079]],.0055);
 }torso.finish();patch(body,slot,team,true);patch(body,slot,team,false);
 // Face, defined jaw and forehead, nose, lips, ears, brows, irises, eye highlights.
 const head=child(body,0,1.68,0),face=sculpt(head),jaw=female?.087:.099;
 face.rings(skinTone,[[-.091,.022,.048,.023],[-.049,jaw*.77,.092,.015],[.005,jaw,.106,.005],[.067,.121,.111,-.004],[.129,.118,.110,-.009],[.18,.094,.09,-.016],[.212,.041,.045,-.019],[.221,.001,.001,-.02]],32);
 for(const s of [-1,1]){
  face.egg(skinTone,s*.117,.055,-.014,.027,.046,.027,0,0,-s*.09);
  const eyeY=.077,ex=s*.052,slant=s*(female?.095:.14),ink=0x191b31;
  face.egg(ink,ex,eyeY,.107,.049,.027,.012,0,s*.14,slant);
  face.egg(0xfff7f4,ex,eyeY-.002,.116,.043,.021,.008,0,s*.13,slant);
  face.egg(eye,ex+s*.005,eyeY-.001,.124,.020,.021,.006);
  face.egg(0x11182b,ex+s*.004,eyeY,.130,.0107,.015,.004);
  face.egg(0xffffff,ex-.005,eyeY+.010,.135,.0063,.0063,.003);
  face.egg(0xcde9fb,ex+.008,eyeY-.009,.134,.0032,.0032,.002);
  face.curve(ink,[[ex-s*.042,eyeY+.009,.117],[ex,eyeY+.024,.126],[ex+s*.045,eyeY+.02,.108]],female?.0055:.006);
  face.curve(hair,[[ex-s*.039,.116,.110],[ex,.129,.119],[ex+s*.037,.124,.105]],female?.006:.008);
  if(female)face.curve(ink,[[ex+s*.033,.094,.119],[ex+s*.048,.105,.109]],.004);

 }
 face.egg(skinTone,0,.046,.113,.018,.035,.022,-.16,0,0,true);
 face.egg(skinTone,0,.023,.130,.019,.011,.016,0,0,0,true);
 const lip=new T.Color(skinTone).lerp(new T.Color(female?0xa64d53:0x895046),.38).getHex();
 face.curve(lip,[[-.029,-.019,.093],[0,-.014,.107],[.029,-.019,.093]],.006);
 face.curve(lip,[[-.019,-.023,.097],[0,-.028,.108],[.019,-.023,.097]],.004);
 if(!female&&slot%4===1){face.egg(new T.Color(hair).lerp(new T.Color(skinTone),.45).getHex(),0,-.052,.046,.072,.027,.048);face.curve(hair,[[-.027,-.01,.094],[0,-.005,.106],[.027,-.01,.094]],.0035);}
 // Layered original hairstyles; women feature ponytails, braids or tied buns.
 face.egg(hair,0,.159,-.032,.127,.084,.121,0,0,0,true);
 face.egg(hair,0,.108,-.075,.126,.115,.073,0,0,0,true);
 const shine=new T.Color(hair).lerp(new T.Color(0xb9caec),.26).getHex();
 const style=slot%4;
 if(female){
  for(let j=0;j<5;j++){const x=(j-2)*.043,sweep=(style===1?-.045:.042);face.lock(j%2?hair:shine,[[x*.75,.219,-.005],[x,.190,.101],[x+sweep,.122,.125],[x+sweep*1.3,.075+(j%3)*.014,.118]],[.038,.042,.026,.0015]);}
  for(const side of [-1,1])face.lock(hair,[[side*.085,.191,-.028],[side*.133,.116,.03],[side*.132,.031,.04],[side*.105,-.035,.01]],[.047,.033,.021,.001]);
  if(style===3)face.curve(trim,[[-.118,.153,.06],[0,.192,.105],[.118,.153,.06]],.009);
 }else{
  // Angular windswept silhouettes, not generic round caps.
  for(let j=0;j<6;j++){const x=(j-2.5)*.039,d=style%2?-.05:.05,height=.19+.035*Math.sin(j*.9+style);
   face.lock(j%3?hair:shine,[[x*.65,.155,-.055],[x,.204,.018],[x+d*.65,height+.045,.065],[x+d,height+.076-(j%2)*.025,.034]],[.039,.044,.024,.001]);
   face.lock(hair,[[x*.85,.202,.023],[x,.166,.104],[x+d,.095+(j%2)*.025,.125]],[.040,.034,.001]);
  }
  for(const side of [-1,1])face.lock(hair,[[side*.094,.169,-.038],[side*.134,.108,-.009],[side*.111,.035,-.005]],[.043,.029,.001]);
  if(style===2)face.curve(trim,[[-.12,.142,.05],[0,.169,.116],[.12,.142,.05]],.008);
 }

 face.finish();head.scale.setScalar(female?1.12:1.10);
 let tail=null;
 if(female||slot%4===3){tail=child(head,0,.115,-.126);const a=sculpt(tail);a.egg(trim,0,-.004,-.004,.05,.04,.045);
  if(female&&slot%3===2){a.egg(hair,0,.012,-.052,.076,.075,.07,0,0,0,true);}
  else if(female&&slot%3===1){for(let j=0;j<7;j++)a.egg(j%2?hair:shine,(j%2?.012:-.012),-.032-j*.047,-.04-j*.005,.042-j*.0035,.039,.036,0,0,(j%2?.24:-.24));a.egg(trim,0,-.34,-.072,.026,.018,.02);}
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
  lower.egg(slot===0?0xe7e9e3:skinTone,-side*.033,-.256,.037,.018,.038,.018,-.28);lower.finish();arms.push([upper,elbow]);
  const thigh=child(body,side*hip*.55,.926,0),th=sculpt(thigh);
  th.rings(u.short,[[-.282,.073,.077],[-.235,.09,.091],[-.125,.104,.103],[.013,.106,.1]],18);
  th.rings(trim,[[-.283,.075,.078],[-.260,.078,.082]],18);
  th.rings(skinTone,[[-.432,.061,.06],[-.375,.068,.066],[-.283,.073,.073]],18);th.finish();
  const knee=child(thigh,0,-.43,0),calf=sculpt(knee);
  calf.rings(u.sock,[[-.407,.048,.045],[-.32,.05,.05],[-.20,.066,.067,-.013],[-.105,.077,.072,-.016],[-.03,.065,.062],[.025,.061,.059]],18);
  for(const y of [-.060,-.094])calf.rings(trim,[[y-.009,.074,.071,-.012],[y+.009,.071,.068,-.012]],18);
  const boot=boots[(slot+team*2)%boots.length];calf.egg(boot,0,-.412,.075,.066,.064,.141,0,0,0,true);calf.egg(0x101922,0,-.454,.078,.071,.021,.144);
  for(let j=0;j<3;j++)calf.curve(trim,[[-.037,-.377,.03+j*.035],[0,-.366,.036+j*.035],[.037,-.377,.03+j*.035]],.006);
  calf.finish();legs.push([thigh,knee]);
 }
 const h=(female?.96:1.02)+(slot%5)*.015;p.scale.setScalar(h*1.15);
 return {p,body,arms,legs,head,tail,gender:p.userData.gender};
}
root.SakFootballPlayers={create,teams:[{name:'Castle',gender:'men'},{name:'Emerald Moon',gender:'women'}]};
})(globalThis);
