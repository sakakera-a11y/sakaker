import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {onRequestPost} from '../functions/api/football-room.js';
import '../assets/football/online.js';
import core from '../assets/football/core.js';

test('Private room, fallback transport, guest controls and room cleanup',async()=>{
 const db=new DatabaseSync(':memory:');
 const env={VISITOR_DB:{prepare(sql){
   const statement=db.prepare(sql);
   let args={};
   return {bind(...values){args=Object.fromEntries(values.map((v,i)=>[i+1,v]));return this},
    run(){return {meta:statement.run(args)}},first(){return statement.get(args)}};
 }}};
 const origin='https://sakaker.co';
 async function request(action,fields,signal){
  const req=new Request(origin+'/api/football-room',{method:'POST',headers:{Origin:origin},body:JSON.stringify({action,...fields}),signal});
  const res=await onRequestPost({request:req,env});
  if(!res.ok)throw Error('HTTP '+res.status);
  return res.json();
 }
 const code=type=>btoa(JSON.stringify({type,sdp:'v=0\r\n'}));
 const {id,hostKey}=await request('create',{offer:code('offer')});
 const rooms=globalThis.SakFootballRooms;
 assert.equal(rooms.roomId(rooms.invitationUrl(id,origin+'/football')),id);
 const {guestKey}=await request('answer',{id,answer:code('answer'),relay:true});
 assert.ok(guestKey&&guestKey!==hostKey);
 assert.equal((await request('poll',{id,hostKey})).answer,code('answer'));
 await assert.rejects(request('answer',{id,answer:code('answer'),relay:true}),/409/);
 await assert.rejects(request('offer',{id}),/404/);
 const probe={id,side:'host',packet:{type:'ready',seq:1}};
 await assert.rejects(request('exchange',{...probe,access:id}),/409/);
 await assert.rejects(request('exchange',{...probe,access:guestKey}),/409/);
 await assert.rejects(request('exchange',{...probe,access:hostKey,packet:{type:'input',seq:1,input:{}}}),/400/);
 const state=new core.Match().serialize();
 let seenState,seenInput;
 const statuses=[];
 const host=new SakFootballRelay({id,access:hostKey},'host',p=>{seenInput=p.input},s=>statuses.push(s),request);
 const guest=new SakFootballRelay({id,access:guestKey},'guest',p=>{seenState=core.Match.restore(p.state)},s=>statuses.push(s),request);
 const step=async side=>{await side.pump();clearTimeout(side.timer)};
 await step(host);
 await step(guest);
 await new Promise(r=>setTimeout(r,125));
 await step(host);
 assert.deepEqual(statuses,['connected','connected']);
 host.send({type:'state',state});
 guest.send({type:'input',input:{shoot:true}});
 guest.send({type:'input',input:{x:.5,shoot:false}});
 await new Promise(r=>setTimeout(r,125));
 await step(guest);await step(host);
 assert.equal(seenInput.x,.5);assert.equal(seenInput.shoot,true);
 await new Promise(r=>setTimeout(r,125));await step(guest);
 assert.equal(seenState.players.length,22);
 guest.close();host.close();
 await new Promise(r=>setTimeout(r,20));
 assert.equal(db.prepare('SELECT count(*) AS n FROM football_relay').get().n,0);
 await request('close',{id,hostKey});
 await assert.rejects(request('poll',{id,hostKey}),/404/);
 db.close();
});
