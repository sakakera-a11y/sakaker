import assert from 'node:assert/strict';
import {courses,getCourse} from '../assets/academy/languages.js';
import {cleanProgress,unlocked,recordResult,grade,mergeProgress} from '../assets/academy/curriculum.js';
import {certificateDetails} from '../assets/academy/certificate.js';
assert.deepEqual(courses.map(c=>c.id),['en','fr','ar','zh','hi']);
assert.equal(getCourse('invalid').id,'en');
const filenames=new Set();
for(const c of courses){
 assert.equal(c.levels.length,4);
 let p=cleanProgress({},c.levels);
 for(const l of c.levels){
  assert.equal(l.questions.length,l.id===4?36:12);
  assert.equal(new Set(l.questions.map(q=>q.en)).size,l.questions.length);
  for(const q of l.questions)assert.equal(new Set(q.choices).size,3);
  assert(unlocked(p,l.id,c.levels));
  const answers=l.questions.map(q=>q.answer);
  const wrong=[...answers];wrong[0]=(wrong[0]+1)%3;
  assert.deepEqual(recordResult(p,l.id,grade(l.questions,wrong),c.levels),p);
  p=recordResult(p,l.id,grade(l.questions,answers),c.levels);
  assert(p.completed.includes(l.id));
  const cert=certificateDetails(l.id,l.title[1],c.name,c.id);
  assert(!filenames.has(cert.filename));filenames.add(cert.filename);
  assert((l.id===4?cert.subject:cert.subtitle).includes(c.name));
 }
 assert.deepEqual(p.completed,[1,2,3,4]);
 assert.deepEqual(mergeProgress({},p,c.levels).completed,p.completed);
}
console.log('PASS five separate courses, 360 questions, 20 certificates, strict sequential progression');
