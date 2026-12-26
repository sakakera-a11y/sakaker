const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('live.html','utf8');
const code=html.slice(html.indexOf('const STATIC_TV='),html.indexOf('function options('));
const merge=html.slice(html.indexOf('function mergeArabicChannels('),html.indexOf('async function loadTv()'));
const countryCode=html.match(/function countryCode\(v\)\{[^}]*\}/)[0];
const ctx={};vm.createContext(ctx);vm.runInContext(code+'\n'+merge+'\n'+countryCode+'\nthis.merge=mergeArabicChannels;',ctx);
const channels=[
 {id:'Sport.sa',name:'رياضة عامة',country:'SA',categories:['sports'],website:'https://example.org'},
 {id:'News.eg',name:'أخبار جديدة',country:'EG',categories:['news']},
 {id:'Mixed.gb',name:'Mixed',country:'GB',categories:['entertainment']},
 {id:'Legacy.ae',name:'قناة قديمة',country:'AE',categories:['documentary'],languages:['ara']},
 {id:'Bad.sa',name:'NSFW',country:'SA',categories:['sports'],is_nsfw:true},
 {id:'Closed.sa',name:'Closed',country:'SA',categories:['sports'],closed:'2020-01-01'}];
const feeds=[{channel:'Sport.sa',id:'HD',languages:['ara'],is_main:true},
 {channel:'Sport.sa',id:'SD',languages:['ara']},{channel:'News.eg',id:'Main',languages:['ara'],is_main:true},
 {channel:'Mixed.gb',id:'AR',languages:['ara']},{channel:'Mixed.gb',id:'EN',languages:['eng'],is_main:true},
 {channel:'Bad.sa',id:'MAIN',languages:['ara']},{channel:'Closed.sa',id:'MAIN',languages:['ara']}];
const streams=[
 {channel:'Sport.sa',feed:'SD',url:'https://example.org/sd.m3u8',quality:'480p'},
 {channel:'Sport.sa',feed:'HD',url:'https://example.org/hd.m3u8',quality:'1080p'},
 {channel:'News.eg',feed:null,url:'https://example.org/news.m3u8'},
 {channel:'Mixed.gb',feed:'EN',url:'https://example.org/en.m3u8'},
 {channel:'Mixed.gb',feed:'AR',url:'http://example.org/ar.m3u8'},
 {channel:'Mixed.gb',feed:'AR',url:'https://example.org/ar2.m3u8',referrer:'https://other.example'},
 {channel:'Legacy.ae',url:'https://example.org/legacy.m3u8'},
 {channel:'Bad.sa',feed:'MAIN',url:'https://example.org/bad.m3u8'},
 {channel:'Closed.sa',feed:'MAIN',url:'https://example.org/closed.m3u8'}];
const result=ctx.merge(channels,feeds,streams);
assert.equal(result.length,12);
assert.equal(result.find(x=>x.id==='Sport.sa').stream,'https://example.org/hd.m3u8');
assert.equal(result.find(x=>x.id==='Sport.sa').category,'sports');
assert.equal(result.find(x=>x.id==='News.eg').category,'news');
assert.equal(result.find(x=>x.id==='Legacy.ae').category,'documentary');
for(const id of ['Bad.sa','Closed.sa','Mixed.gb'])assert.ok(!result.find(x=>x.id===id));
assert.equal(ctx.merge([],[],[]).length,9);
console.log('Current IPTV feed-language join, legacy compatibility, category/quality selection and safe fallback passed.');
