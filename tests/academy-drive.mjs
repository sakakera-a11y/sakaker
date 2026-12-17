import assert from 'node:assert/strict';
import {createDriveSync} from '../assets/academy/drive-sync.js';
import {cleanProgress,mergeProgress} from '../assets/academy/curriculum.js';
const local={completed:[1],lessons:{1:[0,1]},awards:{1:{date:'2026-12-17',name:'Local Student'}}};
const remote={completed:[1,2],lessons:{1:[2],2:[0]},awards:{1:{date:'2026-12-16',name:'Remote Student'},2:{date:'2026-12-17'}}};
const union=mergeProgress(local,remote);assert.deepEqual(union.completed,[1,2]);assert.deepEqual(union.lessons[1],[0,1,2]);assert.deepEqual(union.awards[1],{date:'2026-12-16',name:'Local Student'});
assert.deepEqual(cleanProgress({completed:[2,3],awards:{1:{name:'someone@example.com'}}}).completed,[]);
let requested=[],files=[],backup,failStatus=0,clock=1000;
const fake=async(url,opts)=>{requested.push({url,opts});assert.equal(opts.headers.Authorization,'Bearer test-token');
 if(failStatus)return {status:failStatus,ok:false};
 if(url.includes('spaces=appDataFolder')){assert(url.includes('sakaker-english-academy-v1.json'));return {ok:true,status:200,json:async()=>({files})};}
 if(url.includes('alt=media'))return {ok:true,status:200,json:async()=>backup};
 if(opts.method==='POST'){assert(opts.body.includes('"parents":["appDataFolder"]'));files=[{id:'test-file'}];return {ok:true,status:200,json:async()=>({id:'test-file'})};}
 if(opts.method==='PATCH'){backup=JSON.parse(opts.body);return {ok:true,status:200,json:async()=>({id:'test-file'})};}
 throw Error('Unexpected endpoint');
};
const drive=createDriveSync({fetcher:fake,authorize:async scope=>{assert.equal(scope,'https://www.googleapis.com/auth/drive.appdata');return {token:'test-token',name:'Test account'};},clock:()=>clock});
await assert.rejects(()=>drive.synchronize(local),/expired/);
assert.equal(await drive.connect(),'Test account');
let result=await drive.synchronize(local);assert.deepEqual(result.completed,[1]);assert(requested.some(c=>c.opts.method==='POST'));
backup={schema:1,progress:remote};result=await drive.synchronize(local);assert.deepEqual(result.completed,[1,2]);assert.deepEqual(backup.progress.awards[1],{date:'2026-12-16',name:'Local Student'});
assert(!JSON.stringify(backup).includes('test-token'));assert(!JSON.stringify(backup).includes('Test account'));
backup={schema:99,progress:remote};let before=requested.length;await assert.rejects(()=>drive.synchronize(local),/Unsupported/);assert(!requested.slice(before).some(c=>c.opts.method==='PATCH'));
failStatus=403;await assert.rejects(()=>drive.synchronize(local),/403/);assert.equal(drive.account(),'Test account');
failStatus=401;await assert.rejects(()=>drive.synchronize(local),/expired/);assert.equal(drive.account(),'');
failStatus=0;await drive.connect();await drive.disconnect();assert.equal(drive.account(),'');await assert.rejects(()=>drive.synchronize(local),/expired/);
const alumni=mergeProgress({completed:[1,2,3],awards:{3:{date:'2026-12-17'}}},{completed:[1,2,3,4],awards:{4:{date:'2026-12-17',name:'Graduate Student'}}});assert.deepEqual(alumni.completed,[1,2,3,4]);assert.equal(alumni.awards[4].name,'Graduate Student');
console.log('PASS: minimal appData scope, private create/read/update, merged completions and certificate metadata, authorization and failure handling');


// New courses must never overwrite the pre-existing English backup.
const {getCourse}=await import('../assets/academy/languages.js');
const fr=getCourse('fr');const requests=[];
const separate=createDriveSync({authorize:async()=>({token:'test-token'}),fetcher:async(url,opts)=>{
 requests.push({url,opts});
 if(url.includes('spaces=appDataFolder'))return {ok:true,status:200,json:async()=>({files:[]})};
 if(opts.method==='POST')return {ok:true,status:200,json:async()=>({id:'new-fr'})};
 throw Error('Unexpected endpoint');
}});
await separate.connect();await separate.synchronize(local,fr.id,fr.levels);
assert(requests[0].url.includes('sakaker-fr-academy-v1.json'));
assert(requests[1].opts.body.includes('sakaker-fr-academy-v1.json'));
assert(!requests.some(r=>r.url.includes('sakaker-english-academy-v1.json')||r.opts.body?.includes('sakaker-english-academy-v1.json')));
console.log('PASS: separate French backup without touching English backup');
