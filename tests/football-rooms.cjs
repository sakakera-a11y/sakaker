const {DatabaseSync}=require('node:sqlite');
const assert=require('node:assert/strict');
function d1(){
 const db=new DatabaseSync(':memory:');
 return {raw:db,prepare(sql){let args=[];return{bind(...values){args=values;return this;},async run(){return{meta:{changes:Number(db.prepare(sql).run(...args).changes)}};},async first(){return db.prepare(sql).get(...args)||null;}};}};
}
async function api(){
 const {onRequestPost}=await import('../functions/api/football-room.js'),db=d1();
 const request=async(body,origin='http://127.0.0.1:9001')=>onRequestPost({request:new Request('http://127.0.0.1:9001/api/football-room',{method:'POST',headers:{'Content-Type':'application/json',Origin:origin},body:JSON.stringify(body)}),env:{VISITOR_DB:db}});
 return {request,db};
}
const desc=type=>btoa(JSON.stringify({type,sdp:'v=0\r\n'}));
async function main(){
 const {request,db}=await api();let r=await request({action:'create',offer:desc('offer')});assert.equal(r.status,201);const {id,hostKey}=await r.json();assert.match(id,/^[a-f0-9]{32}$/);assert.notEqual(id,hostKey);
 assert.equal((await request({action:'create',offer:desc('answer')})).status,400);
 assert.equal((await request({action:'offer',id},'https://other.example')).status,403);
 assert.equal((await request({action:'poll',id,hostKey:id})).status,404);
 assert.equal((await (await request({action:'poll',id,hostKey})).json()).answer,null);
 assert.equal((await (await request({action:'offer',id})).json()).offer,desc('offer'));
 assert.equal((await request({action:'answer',id,answer:desc('answer')})).status,200);
 assert.equal((await request({action:'answer',id,answer:desc('answer')})).status,409);
 assert.equal((await request({action:'offer',id})).status,404);
 assert.equal((await (await request({action:'poll',id,hostKey})).json()).answer,desc('answer'));
 await request({action:'close',id,hostKey:id});assert.equal((await request({action:'poll',id,hostKey})).status,200);
 await request({action:'close',id,hostKey});assert.equal((await request({action:'poll',id,hostKey})).status,404);
 r=await request({action:'create',offer:desc('offer')});const expired=await r.json();db.raw.prepare('UPDATE football_rooms SET expires=0').run();assert.equal((await request({action:'offer',id:expired.id})).status,404);
 await request({action:'create',offer:desc('offer')});assert.equal(db.raw.prepare('SELECT COUNT(*) AS n FROM football_rooms').get().n,1);
 assert.equal((await request({action:'create',offer:'x'.repeat(45000)})).status,400);
 console.log('Room API: isolated credentials, single guest, same origin, expiry, cleanup and request limits passed.');
}
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1});
module.exports={api};
