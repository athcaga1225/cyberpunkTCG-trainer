const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});try{
const dir=process.env.V3_SCREENSHOT_DIR||'/tmp/nct-reference-layout-qa';fs.mkdirSync(dir,{recursive:true});
const p=await b.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'}),errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.goto((process.env.V3_TEST_URL||'http://127.0.0.1:8065/v3/')+'#learn');await p.locator('#chapterNav button').first().click();
async function open(id){await p.locator('#'+id+'>summary').click();await p.waitForTimeout(150);}
await open('referenceSetup');await open('referenceCards');
for(const w of [390,601,768,900,1100,1440]){
 await p.setViewportSize({width:w,height:1000});
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'no learning overflow '+w);
 assert.equal(await p.locator('.pregame-setup-flow>div').count(),4);assert.equal(await p.locator('#preGameChecklist .rf-metric').count(),3);assert.match(await p.locator('#preGameChecklist .rf-metric').nth(2).innerText(),/≤\s*3\s*張/);assert.equal(await p.locator('#preGameChecklist .rf-deck .vf-die').count(),0);assert.equal(await p.locator('.pregame-setup-flow>div').nth(1).locator('.vf-die').count(),6);
 const measurement=await p.locator('.pregame-setup-flow').evaluate(e=>({columns:getComputedStyle(e).gridTemplateColumns,steps:[...e.children].map(c=>({width:c.getBoundingClientRect().width,overflow:c.scrollWidth>c.clientWidth+1}))}));
 console.log('learn',w,JSON.stringify(measurement));assert(measurement.steps.every(c=>!c.overflow),'steps fit '+w);
}
await p.setViewportSize({width:1440,height:1000});
assert.equal(await p.locator('#referenceCards .rf-footnote').innerText(),'每張就緒資源可支付 1 €$；確認支付後才會橫置。');
const figures=await p.locator('#referenceCards .learning-overview>.panel:not(.ref-anatomy-panel)>.rf-fig').evaluateAll(es=>es.map(e=>e.getBoundingClientRect().top));assert(Math.abs(figures[0]-figures[1])<1,'type and payment figures align');
await p.locator('#preGameChecklist .pregame-step').first().screenshot({path:dir+'/prepare-desktop.png'});
await p.locator('.pregame-step-last').screenshot({path:dir+'/opening-desktop.png'});
await p.locator('#referenceCards .learning-overview>.panel').nth(0).screenshot({path:dir+'/types-desktop.png'});await p.locator('#referenceCards .learning-overview>.panel').nth(1).screenshot({path:dir+'/payment-desktop.png'});
await p.locator('header [data-page="rules"]').click();
for(const w of [390,601,768,900,1440]){await p.setViewportSize({width:w,height:1000});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'no rules overflow '+w);}
await p.setViewportSize({width:1440,height:1000});await p.locator('.rules-setup').screenshot({path:dir+'/rules-setup-desktop.png'});await p.locator('.rr-triggers').screenshot({path:dir+'/timing-desktop.png'});
assert.deepEqual(errors,[]);console.log('PASS separate references, responsive overflow, four steps and no JS errors');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
