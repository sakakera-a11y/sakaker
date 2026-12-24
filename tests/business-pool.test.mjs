import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {onRequest} from '../functions/api/business-pool.js';
test('Two seats, independent keys, authoritative shots, retries, rematch and cleanup',async()=>{
 const db=new DatabaseSync(':memory:');
 const env={VISITOR_DB:{prepare(sql){
  const stmt=db.prepare(sql);let args={};
  return {bind(...v){args=Object.fromEntries(v.map((x,i)=>[i+1,x]));return this},
   first(){return stmt.get(args)},run(){return {meta:stmt.run(args)}}};
 }}};
 const origin='https://business.sakaker.co',url='https://sakaker.co/api/business-pool';
 let id;
 const a='a'.repeat(32),b='b'.repeat(32),c='c'.repeat(32);
 async function call(key,action,extra={},status=200){
  const request=new Request(url,{method:'POST',headers:{origin},body:JSON.stringify({action,id,key,...extra})});
  const r=await onRequest({request,env});const data=await r.json();
  assert.equal(r.status,status,action+' '+data.error);assert.equal(r.headers.get('Access-Control-Allow-Origin'),origin);
  assert.ok(!JSON.stringify(data).includes(key));return data;
 }
 assert.equal((await onRequest({request:new Request(url,{method:'OPTIONS',headers:{origin}}),env})).status,204);
 assert.equal((await onRequest({request:new Request(url,{method:'POST',headers:{origin:'https://example.org'}}),env})).status,403);
 id=(await call(a,'create',{},201)).id;
 await call(a,'shoot',{revision:0,angle:0,power:1},409);
 assert.equal((await call(b,'join')).side,1);
 assert.equal((await call(b,'join')).revision,1);
 await call(c,'join',{},403);await call(c,'poll',{},403);await call(c,'leave',{},403);
 await call(b,'shoot',{revision:1,angle:0,power:.5},409);
 await call(a,'shoot',{revision:1,angle:0,power:3},400);
 let move=await call(a,'shoot',{revision:1,angle:Math.PI,power:.1});
 assert.equal(move.state.board.turn,1);assert.equal(move.state.board.rolling,false);
 await call(a,'shoot',{revision:1,angle:0,power:.5},409);
 assert.deepEqual((await call(b,'poll')).state,move.state);
 move=await call(b,'shoot',{revision:2,angle:0,power:.85});
 assert.equal(move.state.move,2);assert.deepEqual((await call(a,'poll')).state,move.state);
 assert.equal((await call(a,'poll',{revision:3})).unchanged,true);
 assert.equal((await call(a,'again',{revision:3})).state.votes,1);
 const next=await call(b,'again',{revision:4});
 assert.equal(next.state.round,2);assert.equal(next.state.board.turn,1);
 await call(a,'leave');await call(b,'poll',{},404);
 id=(await call(a,'create',{},201)).id;
 db.exec('UPDATE business_pool SET expires=0');await call(b,'join',{},404);db.close();
});
