import assert from 'node:assert/strict';
import fs from 'node:fs';

const html=fs.readFileSync('index.html','utf8');
assert.doesNotMatch(html,/sak-celestial-countdown-js|sakNewYearCountdown|sakChristmasCountdown|sakakerNewYearGreeting|file_000000002ab8920892221bcad583c03d/);
assert.match(html,/id="sakaker-watermark-clock-js"/);
assert.match(html,/id="sakPromo27"/);
assert.match(html,/sakakerBusinessIcon/);
console.log('PASS: seasonal timer and Business greeting removed, clock and links retained');
