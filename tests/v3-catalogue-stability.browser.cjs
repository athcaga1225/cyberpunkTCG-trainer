'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});try{
 for(const width of [390,1440])for(const reducedMotion of ['no-preference','reduce']){
  const page=await browser.newPage({viewport:{width,height:900},reducedMotion}),errors=[];page.setDefaultTimeout(12000);
  page.on('pageerror',e=>errors.push(e.message));const releases={};
  // Delay independent data sources until the user has filtered and paged the Beta list.
  for(const name of ['retail-printings','retail-starters'])await page.route('**/v3/'+name+'.json?*',async route=>{
   const response=await route.fetch();await new Promise(resolve=>releases[name]=resolve);await route.fulfill({response});
  });
  await page.goto((process.env.V3_TEST_URL||'http://127.0.0.1:8065/v3/')+'#decks',{waitUntil:'domcontentloaded'});
  await page.locator('#betaResults .beta-tile').first().waitFor();
  await page.locator('.v3-picker.is-series .v3-picker-btn').click();await page.locator('#betaSeriesList [data-value="beta"]').click();
  await page.waitForTimeout(350);
  await page.evaluate(()=>{
   const grid=document.querySelector('#betaResults');window.savedCards=[...grid.children];window.savedImages=savedCards.map(e=>e.querySelector('img'));window.gridFades=[];
   grid.addEventListener('animationstart',e=>{if(e.target===grid)gridFades.push(e.animationName);});
   window.minGridOpacity=1;window.sampleGrid=true;
   const sample=()=>{minGridOpacity=Math.min(minGridOpacity,Number(getComputedStyle(grid).opacity));if(sampleGrid)requestAnimationFrame(sample);};sample();
  });
  // Searching unchanged criteria and delayed nonmatching data must preserve the entire page.
  await page.locator('.v3-search-go').click();await page.waitForTimeout(100);
  assert(await page.evaluate(()=>savedCards.every((e,i)=>document.querySelector('#betaResults').children[i]===e)),'unchanged search preserves nodes');
  while(!releases['retail-printings'])await page.waitForTimeout(20);
  const retail=page.waitForResponse(r=>r.url().includes('/retail-printings.json'));releases['retail-printings']();await retail;await page.waitForTimeout(200);
  assert(await page.evaluate(()=>savedCards.every((e,i)=>document.querySelector('#betaResults').children[i]===e)),'background Retail data preserves Beta nodes');
  assert(await page.evaluate(()=>savedImages.every((e,i)=>savedCards[i].querySelector('img')===e)),'decoded images survive background refresh');
  await page.locator('#betaNext').click();await page.waitForTimeout(350);assert.equal(await page.locator('#betaPageSelect').inputValue(),'1');
  await page.locator('#betaResults .beta-tile').first().click();await page.locator('#betaCardDetail').waitFor();
  while(!releases['retail-starters'])await page.waitForTimeout(20);
  const starters=page.waitForResponse(r=>r.url().includes('/retail-starters.json'));releases['retail-starters']();await starters;await page.waitForTimeout(200);
  assert.equal(await page.locator('#betaPageSelect').inputValue(),'1','background data does not reset reading position');
  assert(await page.locator('#betaCardDetail').isVisible(),'background data does not close the open card');await page.keyboard.press('Escape');
  await page.locator('.v3-chips-type [data-value="Unit"]').click();await page.waitForTimeout(350);
  assert.equal(await page.locator('#betaPageSelect').inputValue(),'0','intentional filter starts at first page');
  await page.locator('#betaResults').hover();await page.mouse.wheel(0,300);await page.waitForTimeout(350);
  const readings=await page.evaluate(()=>{sampleGrid=false;return {min:minGridOpacity,animations:gridFades};});
  assert.equal(readings.min,1,'list never fades to transparent');assert.deepEqual(readings.animations,[],'no whole-list opacity animation');
  assert(await page.locator('#betaResults .beta-tile').count()>0);assert.deepEqual(errors,[]);
  console.log('PASS stable catalogue, delayed data, paging, dialog and scrolling:',width,reducedMotion);await page.close();
 }
 // Explicitly opt into the preserved loading animation; normal pages keep it off.
 // Removing nct-gate-done used to restart a second collection entrance animation.
 for(const width of [390,1440]){
  const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'no-preference'});
  await context.addInitScript(()=>{
   Object.defineProperty(navigator,'webdriver',{get:()=>false});
   Object.defineProperty(window,'NCT_FEATURES',{get:()=>({loadingScreen:true}),set:()=>{},configurable:true});window.collectionEntrances=[];
   document.addEventListener('animationstart',e=>{if(e.target.id==='betaCardCollection')collectionEntrances.push(e.animationName);},true);
  });
  const page=await context.newPage();await page.goto((process.env.V3_TEST_URL||'http://127.0.0.1:8065/v3/')+'#decks',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>!document.documentElement.classList.contains('nct-gate-decks'),{},{timeout:11000});
  await page.waitForTimeout(1300);assert.deepEqual(await page.evaluate(()=>collectionEntrances),['nctGateIn'],'one entrance, no fallback replay');
  assert.equal(await page.locator('#betaCardCollection').evaluate(e=>getComputedStyle(e).opacity),'1');
  await page.locator('.v3-chips-type [data-value="Unit"]').click();await page.waitForTimeout(300);
  assert.deepEqual(await page.evaluate(()=>collectionEntrances),['nctGateIn']);
  console.log('PASS normal visitor: single catalogue entrance and stable filtering:',width);await context.close();
 }
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
