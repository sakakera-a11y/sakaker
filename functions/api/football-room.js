// Temporary, capability-protected WebRTC signalling.
const TTL=10*60*1000, MAX=42000, token=()=>crypto.randomUUID().replaceAll('-','');
const key=value=>typeof value==='string'&&/^[a-f0-9]{32}$/.test(value);
const code=(value,type)=>{
 if(typeof value!=='string'||value.length>40000||!/^[A-Za-z0-9+/=]+$/.test(value))return false;
 try{const d=JSON.parse(atob(value));return d.type===type&&typeof d.sdp==='string'&&d.sdp.startsWith('v=0')&&d.sdp.length<30000;}catch{return false;}
};
const reply=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'}});
async function boundedJson(request){
 const reader=request.body?.getReader();if(!reader)throw Error('body');
 const decoder=new TextDecoder();let size=0,text='';
 for(;;){const {value,done}=await reader.read();if(done)break;size+=value.byteLength;if(size>MAX){await reader.cancel();throw Error('size');}text+=decoder.decode(value,{stream:true});}
 return JSON.parse(text+decoder.decode());
}
async function schema(db){await db.prepare(`CREATE TABLE IF NOT EXISTS football_rooms (
 id TEXT PRIMARY KEY, host_key TEXT NOT NULL, offer TEXT NOT NULL, answer TEXT, expires INTEGER NOT NULL
 )`).run();}
function sameOrigin(request){const origin=request.headers.get('Origin'),u=new URL(request.url);return !origin||origin===u.origin;}
// A single expiring row holds the latest game packet per side, never voice.
// Room links alone cannot read or update this row.
async function relaySchema(db){
 await db.prepare(`CREATE TABLE IF NOT EXISTS football_relay (
 id TEXT PRIMARY KEY, host_key TEXT NOT NULL, guest_key TEXT NOT NULL,
 host_packet TEXT, guest_packet TEXT, host_at INTEGER DEFAULT 0, guest_at INTEGER DEFAULT 0,
 expires INTEGER NOT NULL)`).run();
}
async function exchange(db,body,now){
 const host=body.side==='host';
 if(!key(body.id)||!key(body.access)||(!host&&body.side!=='guest'))return reply({error:'invalid_peer'},403);
 const data=body.packet;
 if(!Number.isSafeInteger(data?.seq)||data.seq<1)return reply({error:'invalid_sequence'},400);
 if(data.type!=='ready'&&(host?data.type!=='state'||!Array.isArray(data.state?.players)||data.state.players.length!==22:data.type!=='input'||!data.input))return reply({error:'invalid_packet'},400);
 const packet=JSON.stringify(data);
 if(packet.length>(host?24000:1024))return reply({error:'oversize'},413);
 const own=host?'host':'guest',peer=host?'guest':'host';
 const row=await db.prepare(`UPDATE football_relay SET ${own}_packet=?1,${own}_at=?2
 WHERE id=?3 AND ${own}_key=?4 AND expires>?2 AND ${own}_at<=?5
 RETURNING ${peer}_packet AS packet`).bind(packet,now,body.id,body.access,now-100).first();
 if(!row)return reply({error:'unavailable'},409);
 return reply({packet:row.packet?JSON.parse(row.packet):null});
}
export async function onRequestPost({request,env}){
 if(!sameOrigin(request))return reply({error:'origin_not_allowed'},403);
 if(!env.VISITOR_DB)return reply({error:'rooms_not_configured'},503);
 let body;try{body=await boundedJson(request);}catch{return reply({error:'invalid_request'},400);}
 if(!body||typeof body!=='object')return reply({error:'invalid_request'},400);
 const db=env.VISITOR_DB,now=Date.now();
 try{
  if(body.action==='exchange')return await exchange(db,body,now);
  if(body.action==='leaveRelay'&&key(body.id)&&key(body.access)){
   await db.prepare('DELETE FROM football_relay WHERE id=?1 AND (host_key=?2 OR guest_key=?2)').bind(body.id,body.access).run();
   return reply({ok:true});
  }
  await schema(db);
  if(body.action==='create'){
   if(!code(body.offer,'offer'))return reply({error:'invalid_offer'},400);
   await relaySchema(db);
   await db.prepare('DELETE FROM football_relay WHERE expires<=?1').bind(now).run();
   await db.prepare('DELETE FROM football_rooms WHERE expires <= ?1').bind(now).run();
   const id=token(),hostKey=token();
   const created=await db.prepare('INSERT INTO football_rooms(id,host_key,offer,expires) SELECT ?1,?2,?3,?4 WHERE (SELECT COUNT(*) FROM football_rooms)<500').bind(id,hostKey,body.offer,now+TTL).run();
   if(!created.meta?.changes)return reply({error:'rooms_busy'},429);
   return reply({id,hostKey,expires:now+TTL},201);
  }
  if(!key(body.id))return reply({error:'invalid_room'},400);
  if(body.action==='offer'){
   const room=await db.prepare('SELECT offer FROM football_rooms WHERE id=?1 AND expires>?2 AND answer IS NULL').bind(body.id,now).first();
   return room?reply(room):reply({error:'room_expired_or_full'},404);
  }
  if(body.action==='answer'){
   if(!code(body.answer,'answer'))return reply({error:'invalid_answer'},400);
   const result=await db.prepare('UPDATE football_rooms SET answer=?1 WHERE id=?2 AND expires>?3 AND answer IS NULL').bind(body.answer,body.id,now).run();
   if(!result.meta?.changes)return reply({error:'room_expired_or_full'},409);
   if(!body.relay)return reply({ok:true});
   const guestKey=token();
   await relaySchema(db);
   await db.prepare('INSERT INTO football_relay(id,host_key,guest_key,expires) SELECT id,host_key,?1,?2 FROM football_rooms WHERE id=?3').bind(guestKey,now+16*60*1000,body.id).run();
   return reply({ok:true,guestKey});
  }
  if(!key(body.hostKey))return reply({error:'host_key_required'},403);
  if(body.action==='poll'){
   const room=await db.prepare('SELECT answer FROM football_rooms WHERE id=?1 AND host_key=?2 AND expires>?3').bind(body.id,body.hostKey,now).first();
   return room?reply(room):reply({error:'room_expired'},404);
  }
  if(body.action==='close'){
   await db.prepare('DELETE FROM football_relay WHERE id=?1 AND host_key=?2').bind(body.id,body.hostKey).run();
   await db.prepare('DELETE FROM football_rooms WHERE id=?1 AND host_key=?2').bind(body.id,body.hostKey).run();
   return reply({ok:true});
  }
  return reply({error:'invalid_action'},400);
 }catch{return reply({error:'rooms_unavailable'},503);}
}
