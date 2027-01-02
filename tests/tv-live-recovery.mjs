import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const player=html.split('<script id="sakaker-global-live-directory-js">')[1].split('</script>')[0];
new vm.Script(player);
const src=player.slice(player.indexOf('let attempt=0, retries=0;',player.indexOf('// Serial retries')),player.indexOf('\n    }catch',player.indexOf('// Serial retries')));
function fixture(tv=true,choices=['station']){
 const video=Object.assign(new EventTarget(),{currentTime:0,paused:false,readyState:3,frames:10,getVideoPlaybackQuality(){return {totalVideoFrames:this.frames}}});
 const timers=new Map(),urls=[];
 let seq=0;
 const schedule=(fn,ms)=>{timers.set(++seq,{fn,ms});return seq};
 const env={tv,video,choices,hiddenCount:0,hideUnavailable(){env.hiddenCount++},document:{hidden:false,documentElement:{hasAttribute:()=>tv}},navigator:{onLine:true},previewSuspended:false,active:()=>true,currentHls:null,
 openBtn:{},message:{style:{setProperty(){}}},info:{},details:{},ch:{},countryName:()=>'',isEn:()=>true,
 setTimeout:schedule,setInterval:schedule,clearInterval:id=>timers.delete(id),clearTimeout:id=>timers.delete(id),
 playStream:async url=>{urls.push(url);video.dispatchEvent(new Event('playing'))}};
 vm.runInNewContext(src,env);
 const tick=(ms,n=1)=>{for(let i=0;i<n;i++)for(const [id,t] of [...timers])if(t.ms===ms){if(ms!==4000||t.fn.name!=='checkPicture')timers.delete(id);t.fn()}};
 return {env,video,urls,timers,tick};
}
{
 const {tick,video,urls,env,timers}=fixture();
 for(let i=0;i<10;i++){video.currentTime+=4;video.frames+=90;tick(4000)}
 video.paused=true;tick(4000,8);video.paused=false;
 env.document.hidden=true;tick(4000,8);env.document.hidden=false;
 env.previewSuspended=true;tick(4000,8);env.previewSuspended=false;
 assert.equal(urls.length,1);
 tick(4000,4);tick(2000);assert.equal(urls.length,2);
 for(let i=0;i<4;i++){video.currentTime+=4;tick(4000)}
 tick(4000);assert.equal(urls.length,3);
 env.cancelAttempt();assert.equal(timers.size,0);
}
{
 const {tick,video,urls,env}=fixture(true,['one','two']);
 env.navigator.onLine=false;video.dispatchEvent(new Event('error'));tick(4000,8);
 assert.deepEqual(urls,['one']);
 env.navigator.onLine=true;tick(4000);assert.deepEqual(urls,['one','two']);
 video.dispatchEvent(new Event('error'));env.cancelAttempt();tick(2000);
 assert.equal(urls.length,2);
}
{
 const {video,urls,tick,timers,env}=fixture();
 for(const delay of [2000,4000,8000,16000]){video.dispatchEvent(new Event('error'));tick(delay)}
 assert.equal(env.hiddenCount,1);assert.equal(urls.length,4);assert.equal(timers.size,0);
}
{
 const {video,timers}=fixture(false);
 video.dispatchEvent(new Event('loadeddata'));assert.equal(timers.size,1);
}
console.log('PASS: progress, pause, hidden, suspended preview, AV stall, frozen frames, offline, failover, cancellation, retry cap and desktop');
