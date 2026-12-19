/* Small original synthesized stadium soundscape; no recorded commercial audio. */
(function(root){
'use strict';
let ctx=null,master=null,ambient=null,enabled=true;
function init(){if(!enabled)return;try{if(!ctx){const Audio=root.AudioContext||root.webkitAudioContext;if(!Audio)return;ctx=new Audio();master=ctx.createGain();master.gain.value=.14;master.connect(ctx.destination);const buffer=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate),data=buffer.getChannelData(0);let old=0;for(let i=0;i<data.length;i++){old=(old+.021*(Math.random()*2-1))/.99;old=Math.max(-.35,Math.min(.35,old));data[i]=old*.9+(Math.random()*2-1)*.06;}ambient=ctx.createBufferSource();ambient.buffer=buffer;ambient.loop=true;const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=650;ambient.connect(filter);filter.connect(master);ambient.start();}ctx.resume().catch(()=>{});master.gain.setTargetAtTime(enabled?.14:0,ctx.currentTime,.08);}catch{}}
function setEnabled(value){enabled=!!value;if(ctx&&master)master.gain.setTargetAtTime(enabled?.14:0,ctx.currentTime,.08);}
function cue(kind){if(!ctx||!enabled||ctx.state!=='running')return;try{const t=ctx.currentTime;if(kind==='goal'){master.gain.setValueAtTime(.25,t);master.gain.setTargetAtTime(.14,t+.8,.5);}else if(['kickoff','halftime','fulltime','throwIn','corner','goalKick'].includes(kind)){const a=ctx.createOscillator(),g=ctx.createGain();a.type='sine';a.frequency.setValueAtTime(2200,t);a.frequency.exponentialRampToValueAtTime(3200,t+.13);g.gain.setValueAtTime(.0,t);g.gain.linearRampToValueAtTime(.19,t+.025);g.gain.exponentialRampToValueAtTime(.001,t+.24);a.connect(g);g.connect(master);a.start(t);a.stop(t+.25);}}catch{}}
function running(on){if(!ctx||!master)return;master.gain.setTargetAtTime(on&&enabled?.14:0,ctx.currentTime,.12);}
root.FootballSound={init,setEnabled,cue,running};
})(globalThis);
