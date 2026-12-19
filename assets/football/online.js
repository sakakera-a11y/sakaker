(function(root){
'use strict';
class Link{
 constructor(onMessage,onStatus){this.onMessage=onMessage;this.onStatus=onStatus;this.pc=null;this.channel=null;this.role='';}
 init(role){this.close();this.role=role;this.pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]});this.pc.onconnectionstatechange=()=>this.onStatus(this.pc?.connectionState||'closed');this.pc.ondatachannel=e=>this.attach(e.channel);}
 attach(ch){this.channel=ch;ch.onopen=()=>this.onStatus('connected');ch.onclose=()=>this.onStatus('closed');ch.onerror=()=>this.onStatus('failed');ch.onmessage=e=>{if(typeof e.data!=='string'||e.data.length>40000)return;try{this.onMessage(JSON.parse(e.data));}catch{}};}
 send(data){if(this.channel?.readyState==='open'&&this.channel.bufferedAmount<100000)this.channel.send(JSON.stringify(data));}
 async gather(){const pc=this.pc;if(pc.iceGatheringState!=='complete')await new Promise(resolve=>{const done=()=>{clearTimeout(timer);pc.removeEventListener('icegatheringstatechange',check);resolve();};const check=()=>{if(pc.iceGatheringState==='complete')done();};const timer=setTimeout(done,8000);pc.addEventListener('icegatheringstatechange',check);});return btoa(JSON.stringify(pc.localDescription));}
 parse(code,type){if(typeof code!=='string'||code.length>40000)throw Error('Invalid code');const desc=JSON.parse(atob(code.trim()));if(desc.type!==type||typeof desc.sdp!=='string')throw Error('Invalid code');return desc;}
 async offer(){this.init('host');this.attach(this.pc.createDataChannel('football'));await this.pc.setLocalDescription(await this.pc.createOffer());return this.gather();}
 async answer(code){this.init('guest');await this.pc.setRemoteDescription(this.parse(code,'offer'));await this.pc.setLocalDescription(await this.pc.createAnswer());return this.gather();}
 async finish(code){if(this.role!=='host')throw Error('Create invitation first');await this.pc.setRemoteDescription(this.parse(code,'answer'));}
 close(){if(this.channel){this.channel.onclose=null;this.channel.close();}if(this.pc){this.pc.onconnectionstatechange=null;this.pc.close();}this.channel=null;this.pc=null;this.role='';}
}
root.SakFootballLink=Link;
})(globalThis);
