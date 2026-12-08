'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 try {
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(10000);
  let scene='hey';
  // Controlled ability fixture after preparation; every subsequent command uses real controls.
  await page.route('**/v3/turn-practice.js?*',async route=>{
   const source=fs.readFileSync(path.join(__dirname,'../v3/turn-practice.js'),'utf8');
   await route.fulfill({contentType:'application/javascript',body:source+`;(()=>{
    const P=window.NCTV3TurnPractice;
    for(const k of Object.keys(P)){if(typeof P[k]!=='function')continue;const f=P[k];P[k]=(...args)=>{
     const r=f(...args);if(r?.ok&&r.state){const s=r.state;
      if(k==='roll'){
       const H=window.NCTV3Heist,EP=window.NCTV3Embracing,c=(D,n,id)=>({...D.byName.get(n),id});
       s.round=5;s.player.gigs=[{id:'a',sides:4,value:1},{id:'b',sides:6,value:1},{id:'c',sides:8,value:3}];
       s.ai.gigs=[{id:'r',sides:4,value:1}];s.ai.hand=[];s.player.units=[];
       s.ai.units=[{...c(H,'Psycho Squad','victim'),ready:true,lag:false,gear:[c(H,"Dying Night: V's Pistol",'gear')]}];
       s.player.eddies=Array.from({length:7},(_,i)=>({id:'cash-'+i,ready:true}));
       const l=s.player.legends[0];l.faceUp=true;l.ready=true;l.gear=[c(H,'Zetatech Faceplate','face')];
       const scene=${JSON.stringify(scene)};
       s.player.hand=[scene==='industrial'?c(EP,'Industrial Assembly','chosen'):c(H,scene==='hey'?'Heywood Ripperdoc':scene==='dex'?'Dexter DeShawn: One Last Chance':'Offduty Malfini','chosen')];
       if(scene==='hey')s.player.gigs.forEach(g=>g.value=1);
       window.__timingBefore=s.player.deck.length;
      }
      window.__timingState=s;
     }return r;
    };}
   })();`});
  });
  const url=(process.env.V3_TEST_URL||'http://127.0.0.1:8065/v3/');
  const board=page.locator('#battleTour'),controls=page.locator('#v3CardActions');
  const click=n=>page.getByRole('button',{name:n,exact:true}).click();
  const state=()=>page.evaluate(()=>window.__timingState);
  async function open(){
   await page.goto('about:blank');await page.goto(url+'#battle');
   await page.getByRole('combobox',{name:'選擇開局方式',exact:true}).selectOption('basic');
   await page.evaluate(()=>{let r=[.95,.1];Math.random=()=>r.length?r.shift():.5});
   for(const n of ['雙方擲 d20 決定選擇權','我方選擇先攻','關閉桌面引導','重置資源','抽 1 張','擲骰'])await click(n);
   await board.locator('.hand-card[data-card-id="chosen"]').focus();await page.keyboard.press('Enter');
  }
  async function pay(cost){
   await board.locator('.player-legends [data-payment-kind="legend"]').first().click();
   for(let i=0;i<cost-1;i++)await board.locator('.player-eddies [data-payment-id="cash-'+i+'"]').click();
  }
  async function adjust(gig){
   await controls.getByRole('combobox',{name:'能力指定委託骰',exact:true}).selectOption('player:'+gig);
   await controls.getByRole('combobox',{name:'能力調整點數',exact:true}).selectOption('1');
   await click('確認委託骰調整');
  }
  for(const [test,cost] of [['hey',6],['dex',3],['off',4],['industrial',1]]){
   scene=test;await open();await pay(cost);await click(test==='industrial'?'使用 Industrial Assembly':'打出單位');
   if(test==='industrial'){
    let s=await state();assert.equal(s.resolvingPrograms.length,1);assert(!(s.player.trash||[]).some(c=>c.id==='chosen'));
    assert.equal(s.pendingEffects[0].source,'Industrial Assembly');
    await click('確認委託骰調整');s=await state();assert.equal(s.player.trash.filter(c=>c.id==='chosen').length,1);
    assert.equal(s.pendingEffects[0].source,'Zetatech Faceplate');await click('確認委託骰調整');
   }else{
    let s=await state();assert.equal(s.pendingEffects[0].type,'order');assert(s.ai.units[0].ready);
    await click('先結算：Zetatech Faceplate');await adjust('a');
    if(test==='hey')await click("擊敗：對手 · Dying Night: V's Pistol");
    else if(test==='dex')await adjust('b');
    else {assert((await state()).player.units[0].ready);await click('橫置：對手 · Psycho Squad');assert.equal((await state()).player.units[0].ready,false);}
    s=await state();assert.equal(s.pendingEffects.length,0);
    if(test!=='off')assert.equal(await page.evaluate(()=>window.__timingBefore-window.__timingState.player.deck.length),1);
   }
   assert.equal((await state()).pendingEffects.length,0);
   console.log('PASS browser pending choices and completion:',test);
  }
  assert.deepEqual(errors,[]);
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
