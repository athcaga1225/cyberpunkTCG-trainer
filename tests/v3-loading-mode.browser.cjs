'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});try{
 const base=process.env.V3_TEST_URL||'http://127.0.0.1:8065/v3/';
 for(const width of [390,1440]){
  const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'no-preference'});
  await context.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
  const page=await context.newPage();let release;
  await page.route('**/beta-cards.json?*',async route=>{await new Promise(r=>release=r);await route.continue();});
  await page.goto(base+'#decks',{waitUntil:'domcontentloaded'});
  await page.locator('#betaCardCollection').waitFor();
  assert.equal(await page.locator('.stage-loading:visible').count(),0,'no loading artwork before data arrives');
  assert(await page.locator('#betaLoadStatus').isVisible(),'real pending data status remains visible');
  assert(await page.evaluate(()=>!document.documentElement.classList.contains('nct-gate-decks')));
  while(!release)await page.waitForTimeout(10);release();
  await page.locator('#betaResults .beta-tile').first().waitFor();
  assert.equal(await page.locator('.stage-loading:visible').count(),0);
  await page.evaluate(()=>location.hash='learn');await page.locator('#labStage>h2').waitFor();
  assert.equal(await page.locator('.stage-loading:visible').count(),0);
  assert.equal(await page.locator('.stage-loading.is-determinate').count(),0,'animation JS is not running invisibly');
  assert.equal(await page.evaluate(()=>document.body.dataset.loadingScreen),'off');
  console.log('PASS default loading disabled, delayed data status and direct lesson:',width);await context.close();
 }
 // An actual fetch failure still offers the existing retry control.
 {
  const page=await browser.newPage();await page.route('**/beta-cards.json?*',r=>r.fulfill({status:503,body:'unavailable'}));
  await page.goto(base+'#decks',{waitUntil:'domcontentloaded'});await page.getByRole('button',{name:'重新載入',exact:true}).waitFor();
  assert(await page.locator('#betaLoadStatus').isVisible());assert.equal(await page.locator('.stage-loading:visible').count(),0);
  console.log('PASS fetch failure and retry remain visible');await page.close();
 }
 // The original progress animation still works when explicitly enabled.
 {
  const context=await browser.newContext({reducedMotion:'no-preference'});
  await context.addInitScript(()=>{
   Object.defineProperty(navigator,'webdriver',{get:()=>false});
   Object.defineProperty(window,'NCT_FEATURES',{get:()=>({loadingScreen:true}),set:()=>{},configurable:true});
  });
  const page=await context.newPage();await page.goto(base+'#learn',{waitUntil:'domcontentloaded'});
  assert.equal(await page.evaluate(()=>document.body.dataset.loadingScreen),'on');
  await page.locator('#learn .nct-page-gate.is-determinate').waitFor();
  await page.waitForFunction(()=>!document.documentElement.classList.contains('nct-gate-learn'),{},{timeout:11000});
  assert.equal(await page.locator('#learn .nct-page-gate .sl-pct').innerText(),'100');
  assert(await page.locator('#labStage>h2').isVisible());console.log('PASS retained JS animation can be re-enabled and reaches 100');await context.close();
 }
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
