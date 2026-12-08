'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
try{
for(const base of [process.env.V3_TEST_URL||'http://127.0.0.1:8065/v3/']){
 for(const width of [390,768,1440]){
  const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'}),page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(12000);
  const go=async id=>{const b=page.locator('header [data-page="'+id+'"]');if(!await b.isVisible()){await page.locator('.nav-toggle').click();assert.equal(await page.locator('.nav-toggle').getAttribute('aria-expanded'),'true');}await b.click();assert.equal(await page.evaluate(()=>document.documentElement.classList.contains('nav-locked')),false);await page.locator('#'+id).waitFor();};
  const fits=async label=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),label+' fits at '+width);
  await page.goto(base+'#home');await go('learn');await page.locator('#chapterNav button').last().click();
  assert.equal(await page.locator('#chapterNav [aria-current="step"] .chapter-index').innerText(),'12');
  await page.waitForTimeout(250);const chapter=await page.locator('#chapterNav [aria-current="step"]').boundingBox();assert(chapter.x<width&&chapter.x+chapter.width>0,'active chapter reachable');
  await page.locator('#chapterNav button').first().click();await page.locator('#referenceSetup').evaluate(e=>e.open=true);await page.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight));
  if(width>=1201){const box=await page.locator('.learning-sidebar').boundingBox(),foot=await page.locator('.site-footer').boundingBox();assert(box.y>=90&&box.y+box.height<foot.y,'sticky sidebar clears header and footer');}
  await fits('learning');
  await go('decks');await page.locator('#betaResults .beta-tile').first().waitFor();
  await page.locator('[data-edition="retail"]').click();
  await page.locator('.v3-picker.is-series .v3-picker-btn').click();await page.locator('#betaSeriesList [data-value="retail-heist"]').click();
  assert.equal(await page.locator('#betaSeries').inputValue(),'retail-heist');await page.waitForTimeout(300);assert.equal(await page.locator('#betaResults .beta-tile').count(),20);
  await page.locator('.v3-chips-type [data-value="Unit"]').click();assert.equal(await page.locator('#betaType').inputValue(),'Unit');
  await page.locator('#betaSearch').fill('no-such-card-zzzz');await page.keyboard.press('Enter');await page.waitForTimeout(300);assert.equal(await page.locator('#betaResults .beta-tile').count(),0);
  await page.locator('#v3FiltersReset').click();await page.locator('#betaResults .beta-tile').first().waitFor();assert.equal(await page.locator('#betaSearch').inputValue(),'');assert.equal(await page.locator('#betaSeries').inputValue(),'all');
  await page.locator('#betaSearch').fill('Minotaur');await page.keyboard.press('Enter');await page.locator('#betaResults .beta-tile').first().waitFor();
  await page.locator('#betaResults .beta-tile').first().click();await page.locator('#betaCardDetail').waitFor();
  const d=await page.locator('#betaCardDetail').boundingBox();assert(d.x>=-1&&d.x+d.width<=width+1,'dialog fits');await page.keyboard.press('Escape');assert.equal(await page.locator('#betaCardDetail').isVisible(),false);assert(await page.evaluate(()=>document.activeElement.classList.contains('beta-tile')),'dialog restores card focus');
  await fits('cards');
  await go('rules');await page.locator('#ruleSearch').fill('no-such-rule-zzzz');assert.equal(await page.locator('.term-entry:visible').count(),0);await page.locator('#ruleSearchClear').click();
  await page.locator('#ruleSearch').fill('Ready');assert(await page.locator('.term-entry:visible').count()>0);await page.locator('#ruleSearchClear').click();
  await page.locator('[data-rule-section="rulesGlossary"]').click();await page.locator('.term-entry summary').first().click();assert.equal(await page.locator('.term-entry').first().evaluate(e=>e.open),true);await fits('rules');
  if(width<1440){await page.evaluate(()=>scrollTo(0,0));await page.locator('.nav-toggle').click();await page.keyboard.press('Escape');assert.equal(await page.locator('.nav-toggle').getAttribute('aria-expanded'),'false');assert.equal(await page.evaluate(()=>document.documentElement.classList.contains('nav-locked')),false);}
  assert.deepEqual(errors,[]);console.log('PASS site operations',base,width);await context.close();
 }
}
// Also exercise the first-visit loader without the webdriver bypass.
const normal=await browser.newContext({viewport:{width:390,height:900},reducedMotion:'reduce'});
await normal.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
const visitor=await normal.newPage();await visitor.goto((process.env.V3_TEST_URL||'http://127.0.0.1:8065/v3/')+'#decks');
await visitor.waitForFunction(()=>!document.documentElement.classList.contains('nct-gate-decks'),{},{timeout:11000});
await visitor.locator('#betaSearch').fill('no-such-card-zzzz');await visitor.keyboard.press('Enter');await visitor.locator('#betaResults .v3-no-results').waitFor();
assert(await visitor.locator('#v3FiltersReset').isVisible());await visitor.locator('#v3FiltersReset').click();await visitor.locator('#betaResults .beta-tile').first().waitFor();
console.log('PASS normal visitor loader and empty-search recovery');await normal.close();
const page=await browser.newPage();await page.goto(new URL('../?qa=dec08#rules',process.env.V3_TEST_URL||'http://127.0.0.1:8065/v3/').href);await page.waitForURL(/\/v3\/\?qa=dec08#rules/);console.log('PASS root redirect retains query and route');
}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
