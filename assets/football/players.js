/* Original procedural, articulated sports-anime player models. No external player assets. */
(function(root){
'use strict';
const T=root.THREE;
const skin=[0xe8b48d,0xbe865f,0x845139,0xd39b72,0x70452f,0xf0c6a0];
const hairs=[0x241b19,0x38261e,0x6c432a,0x121923,0x9e7047,0x503028];
const eyes=[0x553a26,0x32646c,0x352c25,0x66543b,0x497976];
const uniforms=[{jersey:0x1455a6,trim:0xf5c51c,short:0x123b78,sock:0xf5c51c,gk:0xf5c51c},{jersey:0x1455a6,trim:0xf5c51c,short:0x123b78,sock:0xf5c51c,gk:0xf5c51c}];
const boots=[0x172631,0xddd8d0,0x29a7b1,0xdc633a,0x312744];
const sphere=new T.SphereGeometry(1,24,18);
const detailedSphere=new T.SphereGeometry(1,40,28);
// Shared cel-shading palette: a few defined tonal bands rather than glossy plastic.
const shadeRamp=new T.DataTexture(new Uint8Array([72,125,183,226,255]),5,1,T.RedFormat);
shadeRamp.minFilter=shadeRamp.magFilter=T.NearestFilter;shadeRamp.generateMipmaps=false;shadeRamp.needsUpdate=true;
const material=new T.MeshToonMaterial({vertexColors:true,gradientMap:shadeRamp});
const inkRamp=new T.DataTexture(new Uint8Array([105,105,183,183,246,246]),6,1,T.RedFormat);
inkRamp.minFilter=inkRamp.magFilter=T.NearestFilter;inkRamp.generateMipmaps=false;inkRamp.needsUpdate=true;
const illustratedMaterial=new T.MeshToonMaterial({vertexColors:true,gradientMap:inkRamp});
illustratedMaterial.onBeforeCompile=shader=>{
 shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
 float celEdge=1.0-smoothstep(0.025,0.195,abs(dot(normal,normalize(vViewPosition))));
 outgoingLight=mix(outgoingLight,vec3(0.045,0.019,0.036),celEdge*0.88);
 #include <opaque_fragment>`);
};
illustratedMaterial.customProgramCacheKey=()=> 'emerald-ink-cel-v1';
const officialMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:.68,metalness:.015});
const tmp=new T.Matrix4(),tmpPos=new T.Vector3(),tmpRot=new T.Quaternion(),tmpScale=new T.Vector3();
function sculpt(group,style=material){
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
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('normal',new T.BufferAttribute(norm,3));geo.setAttribute('color',new T.BufferAttribute(color,3));geo.setIndex(new T.BufferAttribute(idx,1));geo.computeVertexNormals();geo.computeBoundingSphere();const mesh=new T.Mesh(geo,style);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);return mesh;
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
// A painted face on a curved skin surface, not protruding eye and lip meshes.
const portraitSheets=['/assets/football/castle-portraits.webp?v=1','/assets/football/emerald-portraits.webp?v=1'],portraitCache=[];
function loadPortrait(team){
 if(typeof root.Image!=='function')return null;
 if(!portraitCache[team])portraitCache[team]=new Promise(resolve=>{const img=new root.Image();img.onload=()=>resolve(img);img.onerror=()=>resolve(null);img.src=portraitSheets[team];});
 return portraitCache[team];
}
// Use the generated artwork as a soft-edged facial texture while preserving articulated geometry.
function paintPortrait(canvas,tex,team,slot,onReady){
 const loaded=loadPortrait(team);if(!loaded)return;
 loaded.then(image=>{
  if(!image)return;const w=image.naturalWidth/4,h=image.naturalHeight/3;
  const overlay=document.createElement('canvas');overlay.width=overlay.height=256;const c=overlay.getContext('2d');
  if(!c)return;const col=slot%4,row=Math.floor(slot/4);
  // Align the original portrait's eyes and mouth to the articulated face UV.
  // Per-player landmarks are normalized to one atlas tile, preserving each identity.
  const landmarks=team?[[.411,.59],[.437,.614],[.431,.607],[.414,.59],[.423,.60],[.434,.618],[.406,.586],[.425,.603],[.434,.614],[.412,.59],[.424,.60]]:[[.295,.49],[.307,.506],[.303,.498],[.322,.525],[.334,.535],[.322,.527],[.326,.533],[.34,.54],[.347,.553],[.354,.558],[.357,.579]];
  const [eyeY,mouthY]=landmarks[slot],scale=(mouthY-eyeY)*256/85,yStart=eyeY-112*scale/256;
  c.drawImage(image,(col+.285)*w,(row+Math.max(0,yStart))*h,w*.43,scale*h,0,0,256,256);
  c.globalCompositeOperation='destination-in';const gradient=c.createRadialGradient(128,126,64,128,126,126);gradient.addColorStop(0,'rgba(255,255,255,1)');gradient.addColorStop(.67,'rgba(255,255,255,1)');gradient.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=gradient;c.fillRect(0,0,256,256);
  canvas.getContext('2d').drawImage(overlay,0,0);if(onReady)onReady();else tex.needsUpdate=true;
 }).catch(()=>{});
}
// Event-driven texture updates: only expression changes upload a new face texture.
function faceController(canvas,tex,skinTone,hair){
 const base=document.createElement('canvas');base.width=base.height=256;const bc=base.getContext('2d');bc.drawImage(canvas,0,0);
 const c=canvas.getContext('2d'),ink='#'+new T.Color(hair).lerp(new T.Color(0x4b2c28),.55).getHex().toString(16).padStart(6,'0');
 let state='neutral';
 function draw(next,force=false){
  if(!force&&state===next)return;state=next;c.clearRect(0,0,256,256);c.drawImage(base,0,0);
  const stroke=(color,width,fn)=>{c.beginPath();fn();c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.stroke();};
  function flattenEye(x,amount){
   c.save();c.beginPath();c.ellipse(x,112,31,13,0,0,Math.PI*2);c.clip();
   // Sample the same character's skin and compress the original eye.
   c.drawImage(base,x-31,128,62,9,x-31,99,62,26);
   c.drawImage(base,x-31,99,62,26,x-31,112-13*amount,62,26*amount);
   c.restore();
  }
  if(next==='blink'){for(const x of [75,181]){flattenEye(x,.08);stroke(ink,2.4,()=>{c.moveTo(x-25,112);c.quadraticCurveTo(x,117,x+25,112);});}}
  else if(next==='focus'||next==='effort'){
   for(const x of [75,181]){flattenEye(x,next==='effort'?.68:.86);stroke(ink,1.8,()=>{c.moveTo(x-22,104);c.quadraticCurveTo(x,98,x+22,104);});}
   if(next==='effort'){c.beginPath();c.ellipse(128,197,12,4.5,0,0,Math.PI*2);c.fillStyle='#653836';c.fill();}
  }else if(next==='joy'){
   // Preserve the source lips while curling the ends upward in small, continuous slices.
   for(let i=0;i<9;i++){const x=98+i*7,up=4*Math.pow(Math.abs(i-4)/4,1.6);c.drawImage(base,x,186,7,23,x,186-up,7,23);}
   stroke('#71433e',2.6,()=>{c.moveTo(102,194);c.quadraticCurveTo(128,204,154,194);});
   stroke('#f6ece2',2.1,()=>{c.moveTo(115,197);c.quadraticCurveTo(128,200,141,197);});
  }else if(next==='disappointed'){
   stroke(ink,2.2,()=>{c.moveTo(106,201);c.quadraticCurveTo(128,193,150,201);});
  }
  tex.needsUpdate=true;
 }
 return {base,draw,refresh:()=>draw(state,true),get state(){return state;}};
}
const coachPortraitPath='/file_0000000007f08210880b8da48b007e8a.png',femaleCoachPortraitPath='/assets/football/emerald-coach.webp?v=1';
function paintCoachPortrait(canvas,tex,female){
 if(typeof root.Image!=='function')return;
 const photo=new root.Image();
 photo.onload=()=>{try{
  const overlay=document.createElement('canvas');overlay.width=overlay.height=256;const ctx=overlay.getContext('2d');if(!ctx)return;
  // The user's original coach portrait: closely crop the face, excluding the checkerboard and outfit.
  if(female){const w=photo.naturalWidth,h=photo.naturalHeight;ctx.drawImage(photo,w*.31,h*.145,w*.38,h*.405,0,0,256,256);}else{const sx=photo.naturalWidth/1024,sy=photo.naturalHeight/1536;ctx.drawImage(photo,354*sx,52*sy,165*sx,193*sy,0,0,256,256);}
  ctx.globalCompositeOperation='destination-in';const mask=ctx.createRadialGradient(128,130,72,128,130,125);mask.addColorStop(0,'rgba(255,255,255,1)');mask.addColorStop(.75,'rgba(255,255,255,1)');mask.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=mask;ctx.fillRect(0,0,256,256);
  canvas.getContext('2d').drawImage(overlay,0,0);tex.needsUpdate=true;
 }catch(error){console.warn('Coach portrait texture unavailable; retaining animated fallback.',error);}};
 photo.onerror=()=>console.warn('Coach portrait unavailable; retaining animated fallback.');photo.src=female?femaleCoachPortraitPath:coachPortraitPath;
}
function illustratedFace(head,skinTone,hair,eye,female,slot,jaw,coach,official){
 const size=256,canvas=document.createElement('canvas');canvas.width=canvas.height=size;const c=canvas.getContext('2d');
 const hex=n=>'#'+n.toString(16).padStart(6,'0'),mix=(a,b,t)=>hex(new T.Color(a).lerp(new T.Color(b),t).getHex());
 const base=hex(skinTone),shadow=mix(skinTone,0x653b44,.36),light=mix(skinTone,0xfff4dd,.46),ink=mix(hair,0x32212c,.35);
 const gradient=c.createLinearGradient(0,0,256,245);if(gradient){gradient.addColorStop(0,light);gradient.addColorStop(.48,base);gradient.addColorStop(1,shadow);}
 c.fillStyle=gradient||base;c.fillRect(0,0,size,size);
 const stroke=(color,width,fn)=>{c.beginPath();fn();c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke();};
 const fill=(color,fn)=>{c.beginPath();fn();c.closePath();c.fillStyle=color;c.fill();};
 for(const s of [-1,1]){
  const x=128+s*53,y=112,outer=x+s*34,inner=x-s*31;
  fill(shadow,()=>{c.moveTo(x+s*49,78);c.quadraticCurveTo(x+s*62,148,x+s*40,211);c.quadraticCurveTo(x+s*24,166,outer,132);});
  fill('#fff5e9',()=>{c.moveTo(inner,y);c.quadraticCurveTo(x,y-27,outer,y-5);c.quadraticCurveTo(x,y+18,inner,y);});
  c.save();c.beginPath();c.ellipse(x+s*3,y-2,15,female?20:17,0,0,Math.PI*2);c.clip();
  c.fillStyle=hex(eye);c.fillRect(x-21,y-24,42,48);
  c.fillStyle=mix(eye,0xffdfad,.45);c.fillRect(x-18,y+4,36,18);
  c.beginPath();c.ellipse(x+s*3,y-3,7,13,0,0,Math.PI*2);c.fillStyle='#111827';c.fill();
  c.beginPath();c.arc(x-4,y-10,4,0,Math.PI*2);c.fillStyle='#fffdf5';c.fill();c.restore();
  stroke(ink,female?5:4,()=>{c.moveTo(inner,y);c.quadraticCurveTo(x,y-27,outer,y-5);});
  stroke(shadow,2,()=>{c.moveTo(inner,y);c.quadraticCurveTo(x,y+18,outer,y-5);});
  stroke(ink,female?4:6,()=>{c.moveTo(inner,82);c.quadraticCurveTo(x,67,outer,78+(slot%3)*2);});
  stroke(light,3,()=>{c.moveTo(x-17,151);c.quadraticCurveTo(x,147,x+17,151);});
 }
 fill(shadow,()=>{c.moveTo(132,119);c.quadraticCurveTo(142,151,147,163);c.lineTo(125,172);c.lineTo(134,159);});
 stroke(light,3,()=>{c.moveTo(125,125);c.lineTo(120,152);});
 stroke(mix(skinTone,0x713f48,.7),3,()=>{c.moveTo(101,197);c.quadraticCurveTo(128,190,155,197);});
 stroke(light,2,()=>{c.moveTo(114,204);c.quadraticCurveTo(128,208,142,204);});
 const pos=[],uv=[],idx=[],rows=[[-.080,.035,.057,.018],[-.046,jaw*.78,.086,.018],[.005,jaw,.106,.006],[.067,.117,.111,-.004],[.129,.114,.110,-.009],[.18,.088,.09,-.016]];
 const cols=24;for(let j=0;j<rows.length;j++){const [y,rx,rz,zc]=rows[j];for(let i=0;i<=cols;i++){const u=i/cols,ang=(u-.5)*Math.PI*.97;pos.push(Math.sin(ang)*(rx+.002),y,zc+Math.cos(ang)*(rz+.003));uv.push(u,(y+.08)/.26);if(j&&i){const a=(j-1)*(cols+1)+i-1,b=a+1,d=j*(cols+1)+i-1,e=d+1;idx.push(a,b,d,b,e,d);}}}
 const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.setIndex(idx);geom.computeVertexNormals();
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;const mat=new T.MeshBasicMaterial({map:tex,side:T.DoubleSide,toneMapped:false});const face=new T.Mesh(geom,mat);face.name='Illustrated anime face';head.add(face);if(coach){paintCoachPortrait(canvas,tex,female);face.userData.portraitPath=female?femaleCoachPortraitPath:coachPortraitPath;}else if(!official){const controller=faceController(canvas,tex,skinTone,hair);face.userData.expressionController=controller;paintPortrait(controller.base,tex,female?1:0,slot,controller.refresh);}return face;
}
function create(i,options={}){
 const coach=!!options.coach,official=!!options.official,team=Math.floor(i/11),slot=i%11,female=team===1,u=coach?{jersey:female?0x2c1520:0x101217,trim:female?0xe4b86b:0xf5ca22,short:0x12141a,sock:0x12141a,gk:0x101217}:official?{jersey:0x111318,trim:0xe5e7eb,short:0x090b0f,sock:0x111318,gk:0x111318}:uniforms[team],kit=slot===0?u.gk:u.jersey,trim=u.trim,skinTone=coach?(female?0xd4a185:0xd19a79):(team?[0xd8a180,0xf0c7ad,0xe4b58f,0xd39a77,0x946344,0xe1ae90,0xd29a76,0xf1c7aa,0xe4b28d,0xae7654,0xf1c4a6]:[0xe7b897,0xd3a17e,0xc2906b,0x70452f,0xe5b18c,0xd1a17b,0xe3b48c,0xe6b495,0xc29573,0xe1b28d,0x865638])[slot],hair=coach?(female?0x352520:0xb8b9b9):(team?[0x493128,0xa07b4a,0x242125,0x3b2824,0x30201d,0x2e2523,0x594034,0xab9b89,0x342923,0x513930,0xa15b37]:[0xb3894d,0x25282c,0x4f3929,0x231d1b,0x6b6668,0x65432e,0x242a38,0xa3592e,0x342823,0x282a2b,0x30211e])[slot],eye=eyes[(i*2+slot)%eyes.length];
 const p=new T.Group();p.name=(female?'Emerald Moon':'Castle')+' '+(slot+1);p.userData={team,slot,gender:female?'woman':'man'};
 const isPlayer=!coach&&!official,style=isPlayer?(female?illustratedMaterial:material):officialMaterial;
 const pelvis=child(p,0,isPlayer?.94:0,0),body=child(pelvis,0,isPlayer?-.94:0,0);
 if(isPlayer){p.userData.artStyle='cinematic-anime';if(female)p.userData.artVariant='illustrated-cel';}
 const width=female?.215:.239,waist=female?.173:.19,hip=female?.202:.194;
 const torso=sculpt(body,style);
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
 if(female){for(const s of [-1,1]){
  torso.curve(trim,[[s*.176,1.48,.082],[s*.165,1.35,.115],[s*.158,1.24,.085]],.009);
  torso.curve(new T.Color(kit).lerp(new T.Color(0x2e1736),.42).getHex(),[[s*.092,1.14,.116],[s*.14,1.12,.102],[s*.177,1.09,.076]],.006);
  torso.curve(new T.Color(kit).lerp(new T.Color(0xffe6dd),.55).getHex(),[[s*.06,1.34,.139],[s*.113,1.37,.129],[s*.152,1.4,.111]],.0045);
 }}
 else{for(const s of [-1,1])torso.curve(trim,[[s*.06,1.515,.09],[s*.15,1.514,.076],[s*.229,1.47,.041]],.013);}
 if(isPlayer){
  const darkKit=new T.Color(kit).multiplyScalar(.55).getHex(),lightKit=new T.Color(kit).lerp(new T.Color(0xffffff),.24).getHex();
  for(const side of [-1,1]){
   torso.curve(darkKit,[[side*(width-.01),1.43,.067],[side*(waist+.008),1.22,.091],[side*(hip-.022),1.02,.095]],.009);
   torso.curve(lightKit,[[side*.065,1.48,.121],[side*.12,1.405,.132],[side*.16,1.35,.117]],.006);
   torso.curve(darkKit,[[side*.04,1.10,.13],[side*.10,1.14,.121],[side*.15,1.19,.104]],.004);
  }
  torso.curve(lightKit,[[-.10,1.008,.121],[0,1.023,.124],[.10,1.008,.121]],.004);
 }
 if(coach){
  // Stand collar, zipper and whistle on a woven lanyard.
  torso.rings(kit,[[1.51,.115,.094],[1.58,.098,.087],[1.59,.082,.079]],24);
  torso.rings(trim,[[1.579,.099,.088],[1.586,.093,.085]],24);
  torso.curve(0x85888e,[[0,1.58,.09],[0,1.39,.149],[0,1.24,.136],[0,1.10,.119],[0,1,.124]],.004);
  for(const side of [-1,1]){
   torso.curve(0x393744,[[side*.086,1.54,.085],[side*.068,1.4,.145],[0,1.23,.151]],.008);
   torso.curve(trim,[[side*.10,1.51,.097],[side*.18,1.49,.076],[side*width,1.46,.05]],.007);
  }
  torso.egg(0xc1c5c8,0,1.205,.154,.019,.031,.014);
  torso.egg(0x11141b,0,1.21,.167,.012,.007,.004);
  // Embroidered castle battlements or crescent, merged with the jacket.
  const x=-.118,y=1.365;
  torso.egg(trim,x,y,.134,.044,.05,.009);
  torso.egg(kit,x,y,.14,.038,.044,.007);
  if(female){
   torso.egg(trim,x,y,.147,.024,.029,.004);
   torso.egg(kit,x+.009,y+.006,.15,.02,.024,.004);
  }else{
   for(const dx of [-.018,0,.018])torso.rings(trim,[[y-.017,.007,.004,.149,x+dx],[y+(dx?.019:.027),.007,.004,.149,x+dx]],8);
   torso.curve(trim,[[x-.024,y-.016,.15],[x,y-.016,.15],[x+.024,y-.016,.15]],.005);
  }
 }
 torso.finish();
 if(isPlayer){patch(body,slot,team,true);patch(body,slot,team,false);}
 // Face, defined jaw and forehead, nose, lips, ears, brows, irises, eye highlights.
 const head=child(body,0,1.68,0),face=sculpt(head,style),jaw=female?.087:.099;
 face.rings(skinTone,[[-.08,.035,.057,.018],[-.046,jaw*.78,.086,.018],[.005,jaw,.106,.006],[.067,.117,.111,-.004],[.129,.114,.110,-.009],[.18,.088,.09,-.016],[.208,.035,.045,-.019],[.215,.001,.001,-.02]],28);
 for(const s of [-1,1])face.egg(skinTone,s*.117,.055,-.014,.027,.046,.027,0,0,-s*.09);
 const expressionFace=illustratedFace(head,skinTone,hair,eye,female,slot,jaw,coach,official);
 // The coach has the close-cropped silver hairstyle of the user's portrait.
 const shine=new T.Color(hair).lerp(new T.Color(coach?0xffffff:0xd3a572),.16).getHex();
 if(coach){
  head.scale.setScalar(female?1.12:1.10);
  face.egg(hair,0,.165,-.035,.126,female?.084:.072,.119,0,0,0,true);
  face.egg(hair,0,.101,-.075,.123,.113,.072,0,0,0,true);
  for(const side of [-1,1]){
   face.egg(female?hair:0x93969c,side*.109,.098,-.015,.022,.065,.059,-.1,0,side*.12);
   if(female)face.curve(hair,[[side*.089,.155,.066],[side*.112,.086,.036],[side*.12,.024,.023],[side*.11,-.023,.05]],.008);
  }
  for(let j=-4;j<=4;j++){
   const x=j*.023,h=.224-.042*(j/4)**2,part=female?.041:-.024;
   const start=x*.76+part*.48;
   face.curve(j%2?hair:shine,[[start,.162,.087],[x,h,.042],[x*.92,h+.007,-.025],[x*.81,.16,-.105]],female?.016:.012);
   face.curve(shine,[[start,.166,.099],[x,h+.012,.043],[x*.92,h+.018,-.026]],.0025);
  }
 }else{
 face.egg(hair,0,.159,-.032,.127,.084,.121,0,0,0,true);
 face.egg(hair,0,.108,-.075,.126,.115,.073,0,0,0,true);
 if(female){
  for(let j=0;j<6;j++){const x=(j-2.5)*.033,part=slot%4===0?-.46:slot%4===1?.36:slot%4===2?-.15:.12;
   face.egg(hair,x,.164,.063,.032,.066+Math.abs(j-2.5)*.009,.043,-.4,0,part);
   face.curve(shine,[[x*.9,.215,.061],[x+.009*part,.188,.103],[x+.028*part,.14,.103]],.0034);
  }
  for(const s of [-1,1])face.egg(hair,s*.111,.071,.002,.022,.075,.064,-.13,0,s*.13);
 }else{
  for(let j=0;j<7;j++){const x=(j-3)*.031;face.egg(j%3?hair:shine,x,.171,.072,.030,.047+(slot%3)*.008,.056,-.35,0,-.35+(slot%4)*.18);}
  for(const s of [-1,1])face.egg(hair,s*.109,.104,-.017,.025,.061,.06);
 }
 // Tapered fringe with alternating highlighted locks.
 head.scale.setScalar(1.17);
 for(let j=-3;j<=3;j++){
  const x=j*.032, sweep=(slot%2?1:-1)*(.024+(slot%4)*.006);
  face.rings(j%3?hair:shine,[
   [.086+Math.abs(j)*.012+(slot%3)*.006,.001,.002,.142,x+sweep],
   [.164,.032,.025,.111,x],[.209,.021,.024,.062,x-sweep],
   [.25+(slot%3)*.014+Math.max(0,2-Math.abs(j))*.009,.001,.001,.016,x-sweep*1.8]
  ],8);
 }
 for(let j=-2;j<=2;j++){
  const x=j*.036,d=(slot%2?1:-1)*.02;
  face.curve(shine,[[x+d,.129+Math.abs(j)*.012,.142],[x,.177,.132],[x-d,.218,.087]],.0035);
 }
 // Distinct hair silhouettes: swept quiff, close crop, textured curls and side part.
 if(!female){if(slot%4===0){face.egg(hair,-.055,.191,.047,.078,.058,.052,-.12,0,-.24);face.curve(shine,[[-.105,.19,.074],[-.045,.231,.092],[.035,.218,.089]],.008);}else if(slot%4===1){for(let j=0;j<5;j++){const x=(j-2)*.039;face.egg(hair,x,.205,.058,.025,.032,.031,-.2,0,(j-2)*.1);}}else if(slot%4===2){face.egg(hair,.075,.177,.046,.062,.041,.052,.15,0,.22);face.curve(shine,[[.02,.218,.079],[.08,.229,.085],[.13,.199,.061]],.006);}else{face.egg(hair,0,.183,.035,.115,.045,.055,-.1);for(const s of [-1,1])face.egg(hair,s*.115,.075,-.01,.018,.052,.047);}}
 }
 face.finish();
 let tail=null;
 if(female){tail=child(head,0,.115,-.126);const a=sculpt(tail,style);a.egg(trim,0,-.004,-.004,.05,.04,.045);
  if(slot%3===2){a.egg(hair,0,.012,-.052,.076,.075,.07,0,0,0,true);}
  else if(slot%3===1){for(let j=0;j<7;j++)a.egg(j%2?hair:shine,(j%2?.012:-.012),-.032-j*.047,-.04-j*.005,.042-j*.0035,.039,.036,0,0,(j%2?.24:-.24));a.egg(trim,0,-.34,-.072,.026,.018,.02);}
  else{a.rings(hair,[[-.35,.008,.012,-.025],[-.29,.024,.032,-.035],[-.22,.044,.046,-.052],[-.12,.061,.054,-.048],[-.035,.046,.046,-.03],[0,.027,.028,-.01]],14);a.curve(shine,[[.02,-.05,-.074],[.028,-.16,-.086],[.014,-.27,-.064]],.007);}
  a.finish();
 }
 const arms=[],legs=[];
 for(const side of [-1,1]){
  const upper=child(body,side*(width+.013),1.455,0);const a=sculpt(upper,style);
  a.rings(kit,[[-.14,.068,.061],[-.09,.085,.076],[-.032,.092,.083],[.031,.082,.07],[.063,.037,.032]],16);
  a.rings(trim,[[-.15,.069,.062],[-.125,.072,.064]],16);
  a.rings(coach?kit:skinTone,[[-.31,.046,.045],[-.255,.054,.053],[-.15,.064,.060]],16);if(coach)a.curve(trim,[[side*.068,.02,.012],[side*.078,-.095,.01],[side*.055,-.265,.005]],.012);a.finish();
  const elbow=child(upper,0,-.31,0);const lower=sculpt(elbow,style);
  lower.rings(coach?kit:skinTone,[[-.235,.035,.027],[-.17,.041,.035],[-.075,.055,.049],[0,.047,.045]],16);if(coach)lower.curve(trim,[[side*.047,0,.012],[side*.052,-.09,.01],[side*.036,-.215,.005]],.011);
  if(coach&&side===-1){
   lower.rings(0x232633,[[-.224,.043,.036],[-.182,.045,.04]],16);
   lower.egg(trim,-.036,-.202,.022,.015,.028,.026);
   lower.egg(0x152231,-.04,-.202,.026,.014,.023,.022);
  }
  lower.egg(slot===0?0xe7e9e3:skinTone,0,-.275,.013,.046,.069,.037,-.12);
  lower.egg(slot===0?0xe7e9e3:skinTone,-side*.033,-.256,.037,.018,.038,.018,-.28);
  if(slot===0){const glove=team?0xe7f0dc:0xf0c34d;lower.egg(glove,0,-.305,.018,.052,.042,.043,0,0,0,true);lower.curve(glove,[[-.035,-.29,.049],[0,-.31,.061],[.035,-.29,.049]],.006);}
  lower.finish();arms.push([upper,elbow]);
  const thigh=child(body,side*hip*.55,.926,0),th=sculpt(thigh,style);
  th.rings(u.short,[[-.282,.073,.077],[-.235,.09,.091],[-.125,.104,.103],[.013,.106,.1]],18);
  th.rings(trim,[[-.283,.075,.078],[-.260,.078,.082]],18);
  th.rings(coach?u.short:skinTone,[[-.432,.061,.06],[-.375,.068,.066],[-.283,.073,.073]],18);if(coach)th.curve(trim,[[side*.105,0,.006],[side*.092,-.21,.006],[side*.067,-.418,.006]],.011);th.finish();
  const knee=child(thigh,0,-.43,0),calf=sculpt(knee,style);
  calf.rings(u.sock,[[-.407,.048,.045],[-.32,.05,.05],[-.20,.066,.067,-.013],[-.105,.077,.072,-.016],[-.03,.065,.062],[.025,.061,.059]],18);
  if(coach)calf.curve(trim,[[side*.064,0,-.01],[side*.077,-.105,-.015],[side*.048,-.4,-.005]],.010);else for(const y of [-.060,-.094])calf.rings(trim,[[y-.009,.074,.071,-.012],[y+.009,.071,.068,-.012]],18);
  calf.finish();
  const ankle=child(knee,0,-.407,0),shoeOrigin=child(ankle,0,.407,0),shoe=sculpt(shoeOrigin,style);
  const boot=coach?0x121923:boots[(slot+team*2)%boots.length];shoe.egg(boot,0,-.412,.075,.066,.064,.141,0,0,0,true);shoe.egg(0x101922,0,-.454,.078,.071,.021,.144);
  for(let j=0;j<3;j++)shoe.curve(trim,[[-.037,-.377,.03+j*.035],[0,-.366,.036+j*.035],[.037,-.377,.03+j*.035]],.006);
  // Boot laces, toe stitching and molded sole studs.
  for(let j=0;j<4;j++){const y=-.372-j*.014;shoe.curve(trim,[[-.024,y,.198],[0,y-.006,.211],[.024,y,.198]],.0035);}
  for(let j=0;j<4;j++)shoe.egg(0x202a32,-.039+j*.026,-.462,.105,.009,.006,.012);
  shoe.curve(trim,[[-.052,-.419,.158],[-.025,-.425,.202],[0,-.427,.211],[.025,-.425,.202],[.052,-.419,.158]],.003);
  shoe.finish();legs.push([thigh,knee,ankle]);
 }
 const h=(female?.92:1.0)+(slot%5)*.015;if(coach){p.scale.setScalar(female?.98:1.05);p.name=female?'Emerald Moon head coach':'Castle head coach';p.userData.role='coach';p.userData.portraitPath=female?femaleCoachPortraitPath:coachPortraitPath;}else if(official){p.scale.setScalar(.99);p.name='Match official';p.userData.role='official';}else if(slot===0)p.scale.set(h*1.02,h*1.08,h*1.02);else p.scale.setScalar(h*.99);
 return {p,body:pelvis,arms,legs,head,tail,expression:expressionFace.userData.expressionController||null,gender:p.userData.gender};
}
const groundBox=new T.Box3();
function groundContact(model,weight){
 if(!(weight>0.001))return 0;
 model.p.updateMatrixWorld(true);let low=Infinity;
 model.p.traverse(o=>{if(!o.isMesh)return;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();groundBox.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);low=Math.min(low,groundBox.min.y);});
 if(!Number.isFinite(low))return 0;
 const delta=(.04-low)*Math.min(1,weight);model.p.position.y+=delta;
 return delta;
}
// Absolute poses keep the presentation deterministic for online spectators.
function greetCoach(model,t){
 const wave=model.gender==='woman',lift=Math.sin(Math.PI*t)**2;
 const [arm,elbow]=model.arms[wave?0:1],side=wave?-1:1;
 arm.rotation.x=-(wave?.68:1.05)*lift;
 arm.rotation.z=side*(.12+(wave?1.58:.75)*lift);
 elbow.rotation.x=-.18-(wave?1.17:.93)*lift;
 elbow.rotation.z=wave?-(.74+.3*Math.sin(t*Math.PI*8))*lift:0;
 model.head.rotation.x=(wave?.065:.18)*Math.sin(t*Math.PI*2)*lift;
 model.head.rotation.y=(wave?-.13:.09)*Math.sin(t*Math.PI*2)*lift;
 if(model.tail)model.tail.rotation.x=.09*lift*Math.sin(t*Math.PI*3);
}

function directCoach(model,m,time,dt,phase,velocity,yaw){
 const team=model.p.userData.team,goal=m.event==='goal';
 const possession=m.players[m.ball.owner]?.team;
 const danger=m.ball.z*m.direction(team)<-29&&possession!==team;
 const reaction=m.done?'rest':goal?(m.goalScorer===team?'cheer':'regret'):
  danger?'defend':possession===team?'advance':'watch';
 const step=Math.min(1,Math.abs(velocity)/1.4);
 const blend=1-Math.exp(-dt*9),ease=(v,target)=>v+(target-v)*blend;
 const cycle=time*(team?2.7:2.25)+team;
 const cue=.5+.5*Math.sin(cycle),cheer=reaction==='cheer',down=reaction==='regret';
 const defend=reaction==='defend',advance=reaction==='advance';
 const lean=down?.18:defend?.105:cheer?-.085:.055*step;
 model.p.position.y=Math.abs(Math.sin(phase))*.035*step;
 model.body.rotation.x=ease(model.body.rotation.x,lean+.008*Math.sin(time*2));
 model.body.rotation.z=.018*Math.sin(phase)*step;
 model.head.rotation.y=ease(model.head.rotation.y,Math.max(-.74,Math.min(.74,Math.atan2(Math.sin(yaw),Math.cos(yaw)))));
 model.head.rotation.x=ease(model.head.rotation.x,down?.3:cheer?-.18:.035*Math.sin(cycle)-lean*.5);
 if(model.tail)model.tail.rotation.x=ease(model.tail.rotation.x,.18*step+.11*Math.sin(phase*2)*step+.035*Math.sin(cycle));
 for(let j=0;j<2;j++){
  const side=j?1:-1,swing=Math.sin(phase+j*Math.PI)*step;
  const [leg,knee]=model.legs[j],[arm,elbow]=model.arms[j];
  leg.rotation.x=swing*.48;
  knee.rotation.x=Math.max(0,-swing)*.67;
  let reach=-swing*.38-.08,spread=.14,bend=.26;
  if(cheer){reach=2.42+.26*Math.sin(time*10);spread=.61;bend=.44;}
  else if(down){reach=.06;spread=.105;bend=.13;}
  else if(defend){reach=.82+.37*cue;spread=.58+.23*cue;bend=.29;}
  else if(advance&&j!==team){reach=1.08+.39*cue;spread=.32;bend=.48*(1-cue);}
  else if(!step&&j===team){bend=1.04+.14*cue;}
  arm.rotation.x=ease(arm.rotation.x,-reach);
  arm.rotation.z=ease(arm.rotation.z,side*spread);
  elbow.rotation.x=ease(elbow.rotation.x,-bend);
  elbow.rotation.z=0;
 }
 return reaction;
}
root.SakFootballPlayers={create,greetCoach,directCoach,groundContact,teams:[{name:'Castle',gender:'men'},{name:'Emerald Moon',gender:'women'}]};
})(globalThis);

