import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { levels } from '../assets/academy/curriculum.js';
import { certificateDetails } from '../assets/academy/certificate.js';
const browser=await chromium.launch({headless:true});
try{
 for(const viewport of [{width:375,height:812},{width:1366,height:768}]){
  const context=await browser.newContext({viewport,acceptDownloads:true});const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:9001/academy.html?lang=en');
  await page.locator('.level').first().waitFor();
  assert.equal(await page.locator('.level').count(),4);assert(await page.locator('#student-guide').evaluate(el=>el.open));assert((await page.locator('#guide-content').innerText()).includes('36 questions'));await page.locator('#guide-title').click();assert(!(await page.locator('#student-guide').evaluate(el=>el.open)));assert(await page.getByRole('button',{name:'Connect Google Drive'}).isVisible());const pdf=await page.request.get('http://127.0.0.1:9001/assets/academy/materials/Academy-Level-1-Workbook.pdf');assert(pdf.ok());assert((await pdf.body()).subarray(0,5).toString()==='%PDF-');assert(await page.getByRole('link',{name:'Download level workbook (PDF)'}).isVisible());
  assert(await page.locator('.level').nth(1).isDisabled());
  assert(await page.locator('.level').nth(2).isDisabled());assert(await page.locator('.level').nth(3).isDisabled());
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await page.getByRole('button',{name:'Mark lesson reviewed'}).click();
  assert(await page.locator('.lesson').first().innerText().then(t=>t.includes('Reviewed')));
  const attempt=async(level,wrong=false)=>{
   await page.getByRole('button',{name:'Take level test (100% to pass)'}).click();
   for(let i=0;i<level.questions.length;i++){
    const prompt=await page.locator('#workspace h3').innerText();const q=level.questions.find(q=>q.en===prompt);assert(q,prompt);
    assert(await page.getByRole('button',{name:i===level.questions.length-1?'Show result':'Next',exact:true}).isDisabled());
    await page.getByRole('button',{name:wrong&&i===0?q.choices[(q.answer+1)%3]:q.choices[q.answer],exact:true}).click();
    await page.getByRole('button',{name:i===level.questions.length-1?'Show result':'Next',exact:true}).click();
   }
  };
  await attempt(levels[0],true);
  assert(await page.locator('.result.fail').isVisible());assert(await page.locator('.level').nth(1).isDisabled());
  assert.equal(await page.getByRole('button',{name:'View English certificate'}).count(),0);
  await page.getByRole('button',{name:'Back to lessons'}).click();
  for(const l of levels){
   if(l.id===4){assert(await page.getByRole('link',{name:'Download level workbook (PDF)'}).isVisible());const review=await page.request.get('http://127.0.0.1:9001/assets/academy/materials/Academy-Level-4-Workbook.pdf');assert(review.ok());assert((await review.body()).subarray(0,5).toString()==='%PDF-');await attempt(l,true);assert(await page.locator('.result.fail').isVisible());assert.equal(await page.getByRole('button',{name:'View English certificate'}).count(),0);await page.getByRole('button',{name:'Back to lessons'}).click();}
   await attempt(l);
   assert((await page.locator('.result h3').innerText())==='100%');
   await page.getByRole('button',{name:'View English certificate'}).click();
   assert.equal(await page.locator('.certificate').getAttribute('lang'),'en');
   const details=certificateDetails(l.id,l.title[1]);assert((await page.locator('.certificate').innerText()).includes(details.heading));assert((await page.locator('.certificate').innerText()).includes(details.subject));if(l.id===4)assert((await page.locator('.certificate').innerText()).includes('Completed all four levels at Sakaker'));
   await page.locator('#recipient').fill('بريد عربي');
   assert(await page.getByRole('button',{name:'Download PNG certificate'}).isDisabled());
   await page.locator('#recipient').fill('Sakaker Student');
   const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download PNG certificate'}).click()]);
   assert.equal(download.suggestedFilename(),details.filename);
   const path=await download.path();const fs=await import('node:fs/promises');const data=await fs.readFile(path);assert(data.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])));assert(data.length>15000);
   if(l.id<4)await page.locator('.level').nth(l.id).click();
  }
  await page.reload();assert.equal(await page.locator('.level.completed').count(),4);
  await page.getByRole('button',{name:'العربية'}).click();
  assert.equal(await page.locator('html').getAttribute('dir'),'rtl');assert((await page.locator('#guide-title').innerText()).includes('دليل الطالب'));
  await page.locator('.level').first().click();await page.getByRole('button',{name:'شهادة المستوى بالإنجليزية'}).click();
  assert.equal(await page.locator('.certificate').getAttribute('lang'),'en');
  assert((await page.locator('.certificate').innerText()).includes('Certificate of Level Completion'));
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert.deepEqual(errors,[]);await context.close();console.log('PASS academy browser '+viewport.width+'x'+viewport.height);
 }
} finally {await browser.close();}

