// Temporary, capability-protected WebRTC signalling. No match or microphone audio is stored here.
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
export async function onRequestPost({request,env}){
 if(!sameOrigin(request))return reply({error:'origin_not_allowed'},403);
 if(!env.VISITOR_DB)return reply({error:'rooms_not_configured'},503);
 let body;try{body=await boundedJson(request);}catch{return reply({error:'invalid_request'},400);}
 if(!body||typeof body!=='object')return reply({error:'invalid_request'},400);
 const db=env.VISITOR_DB,now=Date.now();
 try{
  await schema(db);
  if(body.action==='create'){
   if(!code(body.offer,'offer'))return reply({error:'invalid_offer'},400);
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
   return result.meta?.changes?reply({ok:true}):reply({error:'room_expired_or_full'},409);
  }
  if(!key(body.hostKey))return reply({error:'host_key_required'},403);
  if(body.action==='poll'){
   const room=await db.prepare('SELECT answer FROM football_rooms WHERE id=?1 AND host_key=?2 AND expires>?3').bind(body.id,body.hostKey,now).first();
   return room?reply(room):reply({error:'room_expired'},404);
  }
  if(body.action==='close'){
   await db.prepare('DELETE FROM football_rooms WHERE id=?1 AND host_key=?2').bind(body.id,body.hostKey).run();
   return reply({ok:true});
  }
  return reply({error:'invalid_action'},400);
 }catch{return reply({error:'rooms_unavailable'},503);}
}
