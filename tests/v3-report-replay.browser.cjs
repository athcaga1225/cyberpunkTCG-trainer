'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {replay}=require('../scripts/replay-battle-report.cjs');
const cards=require('../v3/retail-starters.json').cards.filter(c=>c.deck==='heist');
const custom={legends:cards.filter(c=>c.isLegend).map(c=>c.name),
  cards:Object.fromEntries(cards.filter(c=>!c.isLegend).map(c=>[c.name,c.qty]))};

(async()=>{
 const browser=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{});
 try{
  for(const [me,ai,width,motion] of [['theHeist','random',1440,'full'],['custom','embracingPower',390,'less'],['embracingPower','theHeist',1440,'less']]){
   const p=await browser.newPage({viewport:{width,height:900}});
   p.setDefaultTimeout(8000);
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.addInitScript(({me,ai,motion,custom})=>{
    localStorage.setItem('nct-bt-settings',JSON.stringify({sound:false,motion}));
    localStorage.setItem('nct-bt-decks',JSON.stringify({me,ai}));
    localStorage.setItem('nct-bt-custom',JSON.stringify(custom));
    localStorage.setItem('nct-battle-table-tour-v1','1');
   },{me,ai,motion,custom});
   await p.goto((process.env.V3_TEST_URL||'http://127.0.0.1:8051/v3/')+'battle-table/?seed=777');
   const click=name=>p.getByRole('button',{name,exact:true}).click();
   for(const label of ['擲 d20','我方先攻','整手重抽一次','開始對戰'])await click(label);
   const report=await p.evaluate(()=>{
    const d=window.__btDebug;
    d.run((s,P)=>P.ready(s));
    d.run((s,P)=>P.draw(s));
    d.run((s,P)=>P.roll(s,4,1+Math.floor(Math.random()*4)));
    d.run((s,P)=>P.pass(s));
    d.run((s,P)=>P.opponentTurn(s,1+Math.floor(Math.random()*4)));
    return JSON.parse(JSON.stringify(d.report()));
   });
   assert.equal(report.decks.playerDeckKey,me);
   assert.deepEqual(errors,[]);
   const result=replay(report);
   assert(result.ok,JSON.stringify(result));
   assert.deepEqual(result.rejected,[]);
   console.log('PASS',me,ai,width,result.steps);
   if(me==='theHeist'){
    const state=await p.evaluate(async deck=>{
     const retail=Object.fromEntries((await (await fetch('../retail-starters.json')).json()).cards.map(c=>[c.name,c]));
     const saved=Math.random;
     try{
      Math.random=NCTReportCore.generator(777).random;
      return JSON.parse(JSON.stringify(NCTV3StarterMatch.fresh('theHeist',{opponentDeck:deck,retail,randomizeLegends:true})));
     }finally{Math.random=saved;}
    },custom);
    const check=replay({kind:'nct-battle-report',version:1,seed:777,decks:{playerDeckKey:me,opponentDeckKey:'custom'},state,actions:[]});
    assert(check.ok,JSON.stringify(check));
    console.log('PASS custom AI browser setup replay');
   }
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
