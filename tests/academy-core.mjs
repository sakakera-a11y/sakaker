import assert from 'node:assert/strict';
import {levels,grade,recordResult,cleanProgress,unlocked,makeAttempt} from '../assets/academy/curriculum.js';
assert.equal(levels.length,4);
assert.equal(levels.flatMap(l=>l.lessons).length,19);
assert.equal(levels[0].lessons.slice(0,3).flatMap(l=>l.items).length,26);
let p=cleanProgress({});
assert(!unlocked(p,2));assert(!unlocked(p,3));assert(!unlocked(p,4));assert(!unlocked({completed:[3]},4));
for(const l of levels){
 assert.equal(l.questions.length,l.id===4?36:12);
 assert(unlocked(p,l.id));
 assert(l.questions.every(q=>q.choices.length===3&&new Set(q.choices).size===3&&Number.isInteger(q.answer)&&q.answer>=0&&q.answer<q.choices.length));
 const shuffled=makeAttempt(l.questions,()=>.21);
 for(const q of shuffled){const original=l.questions.find(x=>x.en===q.en);assert.equal(q.choices[q.answer],original.choices[original.answer]);}
 const correct=shuffled.map(q=>q.answer),wrong=[...correct];wrong[0]=(wrong[0]+1)%3;
 const failed=grade(shuffled,wrong);assert.equal(failed.score,l.questions.length-1);assert.equal(failed.passed,false);
 assert.deepEqual(recordResult(p,l.id,failed),p);
 const passed=grade(shuffled,correct);assert.equal(passed.score,l.questions.length);assert.equal(passed.passed,true);
 p=recordResult(p,l.id,passed);assert(p.completed.includes(l.id));
}
assert.deepEqual(p.completed,[1,2,3,4]);assert(!cleanProgress({completed:[1,2,4]}).completed.includes(4));assert.deepEqual(cleanProgress({completed:[3,2],lessons:{1:[0,0,-1,999]}}),{completed:[],lessons:{1:[0]},awards:{}});
console.log('PASS: curriculum, 26 letters, 19 lessons, 72 questions including 36-question final, shuffled answers, strict 100%, sequential unlock and storage cleanup');

