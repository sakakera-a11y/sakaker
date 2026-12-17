export function paintCertificateSeal(ctx,cx,cy,r,en){
 ctx.save();ctx.translate(cx,cy);ctx.scale(r/120,r/120);
 const gold=ctx.createLinearGradient(-100,-100,100,100);
 gold.addColorStop(0,'#815315');gold.addColorStop(.24,'#e2bb58');gold.addColorStop(.52,'#fff0ac');gold.addColorStop(.76,'#c69636');gold.addColorStop(1,'#825016');
 const circle=(radius,fill,stroke,width=1)=>{ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}};
 // Scalloped foil edge, double engraved rings and a soft ivory centre.
 ctx.beginPath();
 for(let i=0;i<144;i++){const a=i/144*Math.PI*2,rad=116+4*Math.cos(a*24),x=Math.cos(a)*rad,y=Math.sin(a)*rad;if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);}
 ctx.closePath();ctx.fillStyle=gold;ctx.fill();ctx.strokeStyle='#845517';ctx.lineWidth=2;ctx.stroke();
 circle(105,null,'#fff1af',2.5);circle(100,'#fff5d5','#8b5d20',2.5);circle(88,null,'#bc8a36',1.5);
 ctx.fillStyle='#916421';for(let i=0;i<36;i++){const a=i/36*Math.PI*2;ctx.beginPath();ctx.arc(Math.cos(a)*94,Math.sin(a)*94,1.35,0,Math.PI*2);ctx.fill();}
 const star=(x,y,size)=>{ctx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?size*.43:size;const px=x+Math.cos(a)*rr,py=y+Math.sin(a)*rr;i?ctx.lineTo(px,py):ctx.moveTo(px,py);}ctx.closePath();ctx.fillStyle='#a67524';ctx.fill();};
 star(-30,-55,7);star(0,-59,11);star(30,-55,7);
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.direction=en?'ltr':'rtl';
 const text=(v,y,size,weight,max)=>{ctx.font=weight+' '+size+'px '+'DejaVu Sans, Tahoma, Arial, sans-serif';ctx.fillStyle='#694717';ctx.fillText(v,0,y,max);};
 text(en?'SAKAKER':'سكاكر',-21,en?26:39,'bold',163);
 ctx.beginPath();ctx.moveTo(-61,6);ctx.lineTo(61,6);ctx.strokeStyle='#c99639';ctx.lineWidth=1.5;ctx.stroke();
 text(en?'ACHIEVEMENT':'شهادة إنجاز',29,en?17:21,'bold',153);
 ctx.direction='ltr';text('SAKAKER.CO',57,15,'bold',142);
 ctx.restore();
}
export function certificateDetails(level,levelTitle,courseName='English',courseId='en'){
 const final=level===4;
 return final?{heading:'Certificate of Course Completion',subject:courseName+' Language Fundamentals',subtitle:'Completed all four levels at Sakaker',achievement:'Excellent · Course completed',filename:'sakaker-academy-'+(courseId==='en'?'english':courseId)+'-fundamentals-certificate.png'}:{heading:'Certificate of Level Completion',subject:'Level '+level+' · '+levelTitle,subtitle:courseName+' for beginners',achievement:'Excellent · Level passed',filename:'sakaker-academy-'+(courseId==='en'?'':courseId+'-')+'level-'+level+'-certificate.png'};
}
export function drawCertificate(canvas,{name,level,levelTitle,courseName='English',courseId='en',date=new Date()}){
 const en=true; // The academy issues English-only certificates.
 const details=certificateDetails(level,levelTitle,courseName,courseId);
 canvas.width=1600;canvas.height=1100;const ctx=canvas.getContext('2d');if(!ctx)throw Error('Canvas unavailable');
 ctx.fillStyle='#fff9e8';ctx.fillRect(0,0,1600,1100);ctx.strokeStyle='#b79440';ctx.lineWidth=12;ctx.strokeRect(35,35,1530,1030);ctx.lineWidth=3;ctx.strokeRect(55,55,1490,990);
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.direction=en?'ltr':'rtl';
 const line=(value,y,size,colour='#352b16',weight='normal')=>{ctx.font=weight+' '+size+'px DejaVu Sans, Tahoma, Arial, sans-serif';ctx.fillStyle=colour;ctx.fillText(value,800,y,1390);};
 line(en?'SAKAKER · Abu Alqamar Zumurrud Academy':'سكاكر · أكاديمية أبو القمر زمرد',130,43,'#352b16','bold');
 line(details.heading,235,65,'#92701e','bold');
 line(en?'Presented to':'تُمنح إلى',335,35);line(name,425,60,'#352b16','bold');
 line(details.subject,535,43,'#352b16','bold');
 line(details.subtitle,610,34);
 line('100%',715,90,'#17633e','bold');
 line(details.achievement,825,39,'#92701e','bold');
 line(en?'Congratulations from Sakaker!':'تهانينا من موقع سكاكر!',910,36);
 line(new Intl.DateTimeFormat(en?'en-GB':'ar-SA',{dateStyle:'long',calendar:'gregory',timeZone:'Asia/Riyadh'}).format(date),985,30);
 paintCertificateSeal(ctx,en?1378:222,900,118,en);
 return canvas;
}

