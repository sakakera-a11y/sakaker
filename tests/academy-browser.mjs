import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { levels } from '../assets/academy/curriculum.js';
const browser=await chromium.launch({headless:true});
try{
 for(const viewport of [{width:375,height:812},{width:1366,height:768}]){
  const context=await browser.newContext({viewport,acceptDownloads:true});const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:9001/academy.html?lang=en');
  await page.locator('.level').first().waitFor();
  assert.equal(await page.locator('.level').count(),3);assert(await page.getByRole('button',{name:'Connect Google Drive'}).isVisible());const pdf=await page.request.get('http://127.0.0.1:9001/assets/academy/materials/Academy-Level-1-Workbook.pdf');assert(pdf.ok());assert((await pdf.body()).subarray(0,5).toString()==='%PDF-');assert(await page.getByRole('link',{name:'Download level workbook (PDF)'}).isVisible());
  assert(await page.locator('.level').nth(1).isDisabled());
  assert(await page.locator('.level').nth(2).isDisabled());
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
   await attempt(l);
   assert((await page.locator('.result h3').innerText())==='100%');
   await page.getByRole('button',{name:'View English certificate'}).click();
   assert.equal(await page.locator('.certificate').getAttribute('lang'),'en');
   assert((await page.locator('.certificate').innerText()).includes('Level '+l.id+' · '+l.title[1]));
   await page.locator('#recipient').fill('بريد عربي');
   assert(await page.getByRole('button',{name:'Download PNG certificate'}).isDisabled());
   await page.locator('#recipient').fill('Sakaker Student');
   const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download PNG certificate'}).click()]);
   assert.equal(download.suggestedFilename(),'sakaker-academy-level-'+l.id+'-certificate.png');
   const path=await download.path();const fs=await import('node:fs/promises');const data=await fs.readFile(path);assert(data.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])));assert(data.length>15000);
   if(l.id<3)await page.locator('.level').nth(l.id).click();
  }
  await page.reload();assert.equal(await page.locator('.level.completed').count(),3);
  await page.getByRole('button',{name:'العربية'}).click();
  assert.equal(await page.locator('html').getAttribute('dir'),'rtl');
  await page.locator('.level').first().click();await page.getByRole('button',{name:'شهادة المستوى بالإنجليزية'}).click();
  assert.equal(await page.locator('.certificate').getAttribute('lang'),'en');
  assert((await page.locator('.certificate').innerText()).includes('Certificate of Level Completion'));
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert.deepEqual(errors,[]);await context.close();console.log('PASS academy browser '+viewport.width+'x'+viewport.height);
 }
} finally {await browser.close();}

