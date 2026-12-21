(function(root){
'use strict';
const MAX_CODE=40000,ROOM=/^[a-f0-9]{32}$/;
class Link{
 constructor(onMessage,onStatus,onAudio=()=>{},options={}){this.onMessage=onMessage;this.onStatus=onStatus;this.onAudio=onAudio;this.options=options;this.pc=null;this.channel=null;this.role='';this.mic=null;this.micGeneration=0;this.disconnectTimer=null;}
 init(role){
  this.close();this.role=role;
  const pc=this.pc=new RTCPeerConnection(this.options.rtcConfig||{iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}]});
  pc.onconnectionstatechange=()=>{
   if(this.pc!==pc)return;clearTimeout(this.disconnectTimer);
   if(pc.connectionState==='disconnected'){this.onStatus('reconnecting');this.disconnectTimer=setTimeout(()=>{if(this.pc===pc&&pc.connectionState==='disconnected')this.onStatus('failed');},12000);}
   else if(pc.connectionState==='failed'||pc.connectionState==='closed')this.onStatus(pc.connectionState);
   else if(pc.connectionState==='connected'&&this.channel?.readyState==='open')this.onStatus('connected');
  };
  pc.ondatachannel=e=>{if(this.pc===pc&&e.channel.label==='football')this.attach(e.channel);};
  pc.ontrack=e=>{if(this.pc===pc&&e.track.kind==='audio')this.onAudio(new MediaStream([e.track]));};
 }
 attach(ch){this.channel=ch;ch.onopen=()=>{if(this.channel===ch)this.onStatus('connected');};ch.onclose=()=>{if(this.channel===ch)this.onStatus('closed');};ch.onerror=()=>{if(this.channel===ch)this.onStatus('failed');};ch.onmessage=e=>{if(this.channel!==ch||typeof e.data!=='string'||e.data.length>MAX_CODE)return;try{this.onMessage(JSON.parse(e.data));}catch{}};}
 send(data){const ch=this.channel;if(ch?.readyState==='open'&&ch.bufferedAmount<100000){try{ch.send(JSON.stringify(data));}catch{}}}
 async gather(pc=this.pc){
  if(pc.iceGatheringState!=='complete')await new Promise(resolve=>{const done=()=>{clearTimeout(timer);pc.removeEventListener('icegatheringstatechange',check);resolve();};const check=()=>{if(pc.iceGatheringState==='complete')done();};const timer=setTimeout(done,12000);pc.addEventListener('icegatheringstatechange',check);check();});
  if(this.pc!==pc||!pc.localDescription)throw Error('Connection cancelled');
  const value=btoa(JSON.stringify(pc.localDescription));if(value.length>MAX_CODE)throw Error('Connection code too large');return value;
 }
 parse(value,type){if(typeof value!=='string'||value.length>MAX_CODE)throw Error('Invalid code');let d;try{d=JSON.parse(atob(value.trim()));}catch{throw Error('Invalid code');}if(d.type!==type||typeof d.sdp!=='string'||!d.sdp.startsWith('v=0'))throw Error('Invalid code');return d;}
 async offer(){this.init('host');const pc=this.pc;this.attach(pc.createDataChannel('football'));pc.addTransceiver('audio',{direction:'sendrecv'});await pc.setLocalDescription(await pc.createOffer());return this.gather(pc);}
 async answer(code){const d=this.parse(code,'offer');this.init('guest');const pc=this.pc;await pc.setRemoteDescription(d);const audio=pc.getTransceivers().find(t=>t.receiver.track.kind==='audio');if(audio)audio.direction='sendrecv';await pc.setLocalDescription(await pc.createAnswer());return this.gather(pc);}
 async finish(code){if(this.role!=='host'||!this.pc)throw Error('Create invitation first');await this.pc.setRemoteDescription(this.parse(code,'answer'));}
 async setMicrophone(enabled){
  const generation=++this.micGeneration,pc=this.pc;
  if(!enabled){const old=this.mic;this.mic=null;old?.getTracks().forEach(t=>t.stop());const transceiver=pc?.getTransceivers().find(t=>t.receiver.track.kind==='audio');if(transceiver)await transceiver.sender.replaceTrack(null);return false;}
  if(!pc||this.channel?.readyState!=='open')throw Error('Connect first');
  const sender=pc.getTransceivers().find(t=>t.receiver.track.kind==='audio')?.sender;
  if(!sender||!navigator.mediaDevices?.getUserMedia)throw Error('Microphone unavailable');
  const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false});
  if(this.pc!==pc||generation!==this.micGeneration){stream.getTracks().forEach(t=>t.stop());return false;}
  const track=stream.getAudioTracks()[0];
  try{await sender.replaceTrack(track);}catch(e){stream.getTracks().forEach(t=>t.stop());throw e;}
  if(this.pc!==pc||generation!==this.micGeneration){stream.getTracks().forEach(t=>t.stop());return false;}
  this.mic?.getTracks().forEach(t=>t.stop());this.mic=stream;return true;
 }
 close(){clearTimeout(this.disconnectTimer);++this.micGeneration;this.mic?.getTracks().forEach(t=>t.stop());this.mic=null;if(this.channel){this.channel.onclose=null;this.channel.onerror=null;this.channel.close();}if(this.pc){this.pc.onconnectionstatechange=null;this.pc.ontrack=null;this.pc.close();}this.channel=null;this.pc=null;this.role='';this.onAudio(null);}
}
async function roomRequest(action,fields={},signal){
 const controller=new AbortController(),abort=()=>controller.abort();if(signal?.aborted)abort();else signal?.addEventListener('abort',abort,{once:true});
 const timeout=setTimeout(abort,12000);
 try{const r=await fetch('/api/football-room',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...fields}),cache:'no-store',signal:controller.signal});
 if(!r.ok)throw Error('Room service '+r.status);return await r.json();}finally{clearTimeout(timeout);signal?.removeEventListener('abort',abort);}
}
function invitationUrl(id,href=location.href){if(!ROOM.test(id))throw Error('Invalid room');const u=new URL(href);u.hash='room='+id;return u.toString();}
function roomId(value){const raw=String(value||'').trim();if(ROOM.test(raw))return raw;try{const u=new URL(raw,location.href);const id=new URLSearchParams(u.hash.slice(1)).get('room');if(ROOM.test(id))return id;}catch{}return null;}
root.SakFootballLink=Link;root.SakFootballRooms={request:roomRequest,invitationUrl,roomId};
if(typeof module!=='undefined')module.exports={Link,roomId,invitationUrl};
})(globalThis);
