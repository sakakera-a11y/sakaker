/* Original pre-match ceremony timeline, shared by renderer, controls and tests. */
(function(root){
'use strict';
const OPEN=4.2,PER_PLAYER=1.65,NAMES=22,PER_COACH=3.8,COACH_START=OPEN+PER_PLAYER*NAMES,ENTRY_START=COACH_START+2*PER_COACH,ENTRY=9.5,END=ENTRY_START+ENTRY;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=v=>v*v*(3-2*v),mix=(a,b,t)=>a+(b-a)*t;
function frame(seconds){const elapsed=clamp(Number(seconds)||0,0,END);if(elapsed<OPEN)return{elapsed,stage:'opening',progress:elapsed/OPEN,id:null};if(elapsed<OPEN+PER_PLAYER*NAMES){const q=(elapsed-OPEN)/PER_PLAYER;return{elapsed,stage:'names',id:Math.floor(q),progress:q%1};}if(elapsed<ENTRY_START){const q=(elapsed-COACH_START)/PER_COACH;return{elapsed,stage:'coach',id:Math.floor(q),progress:q%1};}return{elapsed,stage:elapsed>=END?'done':'entry',id:null,progress:clamp((elapsed-ENTRY_START)/ENTRY,0,1)};}
function linePlayer(id){const slot=id%11;return{x:id<11?24.7-slot*2.1:-3.7-slot*2.1,z:0,angle:0};}
function lineCoach(team){return{x:team===0?28:-28,z:0,angle:0};}
function lineOfficial(id){return{x:(id-1)*1.85,z:0,angle:0};}
function officialEnd(id){return id===0?{x:5,z:-5,angle:0}:id===1?{x:35.5,z:24,angle:-Math.PI/2}:{x:-35.5,z:-24,angle:Math.PI/2};}
function pose(start,end,f,delay=0){if(f.stage!=='entry'&&f.stage!=='done')return{...start,vx:0,vz:0};const t=clamp((f.progress-delay)/(1-delay),0,1);if(t===1)return{x:end.x,z:end.z,angle:end.angle,vx:0,vz:0};const a=ease(t),dx=end.x-start.x,dz=end.z-start.z,v=6*t*(1-t)/(ENTRY*(1-delay));const angle=t<.95&&Math.hypot(dx,dz)>.1?Math.atan2(dx,dz):end.angle;return{x:mix(start.x,end.x,a),z:mix(start.z,end.z,a),angle,vx:dx*v,vz:dz*v};}
function player(p,f){return{...p,...pose(linePlayer(p.id),p,f,(p.id%11)*.010),action:'',actionTime:0};}
function coach(team,f){const side=team===0?1:-1;return pose(lineCoach(team),{x:side*34.85,z:0,angle:-side*Math.PI/2},f,.10);}
function official(id,f){return pose(lineOfficial(id),officialEnd(id),f,.02);}
const api={OPEN,PER_PLAYER,NAMES,PER_COACH,COACH_START,ENTRY_START,ENTRY,END,frame,linePlayer,lineCoach,lineOfficial,officialEnd,player,coach,official};if(typeof module!=='undefined')module.exports=api;else root.SakFootballIntro=api;
})(globalThis);

