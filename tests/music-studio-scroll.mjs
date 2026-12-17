import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const html=fs.readFileSync(process.argv[2]||'index.html','utf8');
const start=html.indexOf(' function keepMusicStudioPortal(panel){');
const end=html.indexOf(' function releaseMusicStudio(panel){',start);
assert(start>=0&&end>start);
const styles=()=>({setProperty(){}});
const box={style:styles(),scrollTop:0};
const modal={style:styles()};
const body={classList:{add(){}},appendChild(){}};
const host={parentElement:body,classList:{add(){}},style:styles()};
const panel={isConnected:true,style:styles(),querySelector:s=>s==='.emBox'?box:modal};
let tick;let interval;
const context={document:{body},$:(id)=>id==='emeraldMusicHost'?host:null,setInterval:(fn,ms)=>{tick=fn;interval=ms;return 1},clearInterval(){}};
vm.createContext(context);
vm.runInContext(html.slice(start,end)+'\nthis.activate=activateMusicStudio;',context);
assert.equal(context.activate(panel),true);
assert.equal(interval,120);
for(const position of [100,400,250,20,700]){
  box.scrollTop=position;
  for(let i=0;i<10;i++){tick();assert.equal(box.scrollTop,position,'Portal timer must preserve scroll position');}
}
const css=html.match(/<style id="sak-music-studio-native-scroll-transparent-20261217">([\s\S]*?)<\/style>/)?.[1];
assert(css&&/background:transparent!important/.test(css)&&/overflow-y:auto!important/.test(css)&&/touch-action:pan-y!important/.test(css));
console.log('PASS music studio retains vertical position across repeated portal ticks and uses transparent scroll styling');
