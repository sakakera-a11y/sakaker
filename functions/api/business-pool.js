// Private, turn-based Business tables. Only the server decides where balls stop.
import {Table} from '../../shared/pool-engine.mjs';
const origin='https://business.sakaker.co';
const valid=v=>typeof v==='string'&&/^[a-f0-9]{32}$/.test(v);
const headers={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'POST, OPTIONS',
 'Access-Control-Allow-Headers':'Content-Type','Access-Control-Max-Age':'3600','Cache-Control':'no-store',
 'Content-Type':'application/json','X-Content-Type-Options':'nosniff','Vary':'Origin'};
const reply=(data,status=200)=>new Response(JSON.stringify(data),{headers,status});
const fail=(error,status=400)=>reply({error},status);
const initial=()=>({board:new Table(),round:1,move:0,votes:0,last:null});
const waiting=15*60000, active=60*60000;
async function read(request){
 const reader=request.body.getReader(),decoder=new TextDecoder();
 let size=0,text='';
 for(;;){
  const {value,done}=await reader.read();if(done)break;
  size+=value.byteLength;if(size>1024)throw Error('size');
  text+=decoder.decode(value,{stream:true});
 }
 return JSON.parse(text+decoder.decode());
}
export async function onRequest({request,env}){
 if(request.headers.get('Origin')!==origin)return fail('origin',403);
 if(request.method==='OPTIONS')return new Response(null,{headers,status:204});
 if(request.method!=='POST')return fail('method',405);
 let input;
 try{input=await read(request)}catch{return fail('invalid')}
 if(!valid(input?.key))return fail('key',403);
 const {action,id,key,revision}=input,db=env.VISITOR_DB,now=Date.now();
 if(!db)return fail('offline',503);
 try{
  if(action==='create'){
   await db.prepare(`CREATE TABLE IF NOT EXISTS business_pool (
    id TEXT PRIMARY KEY, host TEXT NOT NULL, guest TEXT, rev INTEGER NOT NULL,
    state TEXT NOT NULL, expires INTEGER NOT NULL)`).run();
   await db.prepare('DELETE FROM business_pool WHERE expires<=?1').bind(now).run();
   const code=crypto.randomUUID().replaceAll('-',''),state=initial();
   const result=await db.prepare(`INSERT INTO business_pool(id,host,rev,state,expires)
    SELECT ?1,?2,0,?3,?4 WHERE (SELECT COUNT(*) FROM business_pool)<300`)
    .bind(code,key,JSON.stringify(state),now+waiting).run();
   if(!result.meta.changes)return fail('busy',429);
   return reply({id:code,side:0,revision:0,joined:false,state},201);
  }
  if(!valid(id))return fail('invalid');
  const row=await db.prepare('SELECT host,guest,rev,state,expires FROM business_pool WHERE id=?1 AND expires>?2').bind(id,now).first();
  if(!row)return fail('expired',404);
  if(action==='join'&&!row.guest&&row.host!==key){
   const taken=await db.prepare('UPDATE business_pool SET guest=?1,rev=rev+1,expires=?2 WHERE id=?3 AND guest IS NULL AND rev=?4')
    .bind(key,now+active,id,row.rev).run();
   if(!taken.meta.changes)return fail('full',409);
   row.guest=key;row.rev++;
  }
  const side=key===row.host?0:key===row.guest?1:-1;
  if(side<0)return fail('full',403);
  if(action==='leave'){
   await db.prepare('DELETE FROM business_pool WHERE id=?1 AND (host=?2 OR guest=?2)').bind(id,key).run();
   return reply({closed:true});
  }
  if(action==='poll'&&revision===row.rev)return reply({unchanged:true});
  let state=JSON.parse(row.state);
  if(action==='shoot'||action==='again'){
   if(revision!==row.rev||!row.guest)return fail('stale',409);
   if(action==='shoot'){
    const {angle,power}=input;
    if(!Number.isFinite(angle)||Math.abs(angle)>7||!Number.isFinite(power)||power<.05||power>1)return fail('shot');
    const board=Object.assign(new Table(),state.board);
    if(board.turn!==side||board.winner!==null)return fail('turn',409);
    if(!board.shoot(angle,power))return fail('shot');
    for(let i=0;i<2400&&board.rolling;i++)board.step();
    if(board.rolling)return fail('physics',422);
    state.votes=0;state.board=board;state.move++;state.last={angle,power};
   }else{
    state.votes|=1<<side;
    if(state.votes===3){state={...initial(),round:state.round+1};state.board.turn=(state.round-1)%2}
   }
   const saved=await db.prepare('UPDATE business_pool SET state=?1,rev=rev+1,expires=?2 WHERE id=?3 AND rev=?4')
    .bind(JSON.stringify(state),now+active,id,revision).run();
   if(!saved.meta.changes)return fail('stale',409);
   row.rev++;
  }else if(!['poll','join'].includes(action))return fail('action');
  return reply({id,side,joined:!!row.guest,revision:row.rev,state});
 }catch{return fail('offline',503)}
}
