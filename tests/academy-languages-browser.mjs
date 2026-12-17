import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {courses} from '../assets/academy/languages.js';
import {certificateDetails} from '../assets/academy/certificate.js';
const browser=await chromium.launch({headless:true,executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||undefined});
try{
 for(const viewport of [{width:375,height:812},{width:1366,height:768}]){
  const context=await browser.newContext({viewport,acceptDownloads:true});
  const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:9001/academy.html');
  await page.locator('.course-tab').first().waitFor();
  assert.equal(await page.locator('html').getAttribute('lang'),'en');
  assert.equal(await page.locator('.course-tab').count(),5);
  async function checkLayout(){assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));}
  for(const c of courses.slice(1)){
   await page.locator('.course-tab[href*="course='+c.id+'&"]').click();
   await page.locator('.course-tab.active').waitFor();
   assert.equal(await page.locator('.level').count(),4);
   assert.equal(await page.locator('.level.completed').count(),0);
   assert(await page.locator('.level').nth(1).isDisabled());
   assert.equal(await page.locator('.word strong').first().getAttribute('lang'),c.locale);
   assert.equal(await page.locator('.word .translation').first().innerText(),c.levels[0].lessons[0].items[0][2]);
   await checkLayout();
   // Full first level and certificate in each course, then check isolated persistence.
   const l=c.levels[0];await page.getByRole('button',{name:'Take level test (100% to pass)'}).click();
   for(let i=0;i<l.questions.length;i++){
    const prompt=await page.locator('#workspace h3').innerText();const q=l.questions.find(q=>q.en===prompt);assert(q,prompt);
    await page.getByRole('button',{name:q.choices[q.answer],exact:true}).click();
    await page.getByRole('button',{name:i===l.questions.length-1?'Show result':'Next',exact:true}).click();
   }
   assert.equal(await page.locator('.result h3').innerText(),'100%');
   await page.getByRole('button',{name:'View English certificate'}).click();
   assert((await page.locator('.certificate').innerText()).includes(c.name+' for beginners'));
   await page.locator('#recipient').fill('Sakaker Student');
   const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download PNG certificate'}).click()]);
   assert.equal(download.suggestedFilename(),certificateDetails(1,l.title[1],c.name,c.id).filename);
   await page.reload();assert.equal(await page.locator('.level.completed').count(),1);
   assert(!await page.locator('.level').nth(1).isDisabled());
   await page.getByRole('button',{name:'العربية'}).click();
   assert.equal(await page.locator('html').getAttribute('dir'),'rtl');await checkLayout();
   await page.getByRole('button',{name:'English',exact:true}).click();
  }
  await page.locator('.course-tab[href*="course=en&"]').click();await page.locator('.course-tab.active').waitFor();
  assert.equal(await page.locator('.level.completed').count(),0);
  await page.locator('.course-tab[href*="course=fr&"]').click();await page.locator('.course-tab.active').waitFor();
  assert.equal(await page.locator('.level.completed').count(),1);
  assert.deepEqual(errors,[]);
  await context.close();console.log('PASS multilingual browser '+viewport.width+'x'+viewport.height);
 }
} finally {await browser.close();}
