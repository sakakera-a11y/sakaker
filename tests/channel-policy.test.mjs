import assert from 'node:assert/strict';
import test from 'node:test';
import {eligible,restricted,onlineSource,publisherRestricted,unavailable} from '../assets/channel-policy.js';

const feed=(channel,url,status='online')=>({channel,url,health:{status},browser_playable:true});
test('provider checks do not match names, lookalike domains or entire shared CDNs',()=>{
 for(const url of [
   'https://a-cdn.klowdtv.com/stream','https://JMP2.uk/%70lu-123.m3u8',
   'https://example-plex.amagi.tv/list','https://a.frequency.stream/dist/plex/1',
   'https://cdn.cloudfront.net/list?ads.xumo_channelId=123',
   'https://shd-gcp-live.edgenextcdn.net/feed','https://live-hls-web-aja.getaj.net/1',
   'https://a.xumo.com./stream','https://a.b.antenaplay.ro/live',
   'javascript:alert(0)','https://a:b@example.com/live'
 ])assert.equal(restricted(url),true,url);
 for(const url of ['https://notplex.tv/a','https://plex.tv.example.org/a','https://other.amagi.tv/plexus','https://jmp2.uk/other','https://example.org/?q=pluto.tv'])
   assert.equal(restricted(url),false,url);
 assert.equal(publisherRestricted('https://www.mbc.net/mbc1'),true);
 assert.equal(publisherRestricted('https://mbcbrasil.tv.br/'),false);
 assert.equal(publisherRestricted('https://watch.plex.tv/'),false);
});
test('one source must pass technical and publisher checks together; healthy alternatives can return',()=>{
 const a=feed('A','https://example.org/one'),b=feed('B','https://example.org/two');
 const source=[{...a,referrer:'required'},feed('A',a.url,'blocked'),feed('B','https://jmp2.uk/plu-1'),b];
 assert.deepEqual(unavailable(source),['A']);
 assert.deepEqual(unavailable([...source,a]),[]);
 assert(!onlineSource({...b,browser_playable:false}));
 assert(!eligible({...a,url:'http://example.org/1'}));
 assert(!eligible({...a,url:'http://127.0.0.1:9001/local'}));
 assert(eligible({...a,url:'http://127.0.0.1:9001/local'},true));
});
test('explicit feed limits, branded CDN paths and a more recent health check',()=>{
 const s=feed('C','https://example.org/play.m3u8');
 assert(!eligible({...s,allow_embedding:false}));
 assert(!eligible({...s,redistribution_allowed:false}));
 assert(restricted('https://channel-klowdtv.amagi.tv/playlist.m3u8'));
 assert(restricted('https://linear-12.frequency.stream/mt/vizio/12/hls/master/playlist.m3u8'));
 assert(!restricted('https://stream.vasarhelyitelevizio.hu/live.m3u8'));
 const failed={C:Date.parse('2027-01-02T08:00:00Z')};
 assert.deepEqual(unavailable([s],failed),['C']);
 s.health.checked_at='2027-01-01T08:00:00Z';
 assert.deepEqual(unavailable([s],failed),['C']);
 s.health.checked_at='2027-01-02T09:00:00Z';
 assert.deepEqual(unavailable([s],failed),[]);
});
