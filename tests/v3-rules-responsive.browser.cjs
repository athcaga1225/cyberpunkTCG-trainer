'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 try {
  const page=await browser.newPage({reducedMotion:'reduce'});
  await page.goto((process.env.V3_TEST_URL||'http://127.0.0.1:8065/v3/')+'#rules');
  await page.locator('#rules .rr-phase-main').waitFor();
  for(const width of [390,601,768,900,1000,1001,1100,1200,1201,1280,1440]){
   await page.setViewportSize({width,height:1000});
   const data=await page.locator('#rules .rules-turn-flow').evaluate(e=>({
    columns:getComputedStyle(e).gridTemplateColumns.split(' ').length,
    titles:[...e.querySelectorAll('li:not(.rr-phase)>strong')].map(t=>({text:t.textContent,width:t.getBoundingClientRect().width,height:t.getBoundingClientRect().height,line:(parseFloat(getComputedStyle(t).lineHeight)||parseFloat(getComputedStyle(t).fontSize)*1.2)})),
    overflow:document.documentElement.scrollWidth>innerWidth
   }));
   assert.equal(data.columns,width<=1200?1:4,'phase columns at '+width);assert.equal(data.overflow,false);
   for(const t of data.titles){assert(t.width>=80,'readable title width at '+width+': '+t.text);assert(t.height<=t.line*2+.5,'title avoids one-character lines at '+width+': '+t.text);}
   console.log('PASS readable rule steps:',width);
  }
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
