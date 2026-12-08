'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});try{
 const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(10000);let scene='player';
 // Post-preparation fixtures isolate the timing bug; all fight/choice commands use real controls.
 await page.route('**/v3/turn-practice.js?*',async route=>{
  const source=fs.readFileSync(path.join(__dirname,'../v3/turn-practice.js'),'utf8');
  await route.fulfill({contentType:'application/javascript',body:source+`;(()=>{
   const P=window.NCTV3TurnPractice;
   for(const k of Object.keys(P)){if(typeof P[k]!=='function')continue;const f=P[k];P[k]=(...args)=>{
    const r=f(...args);if(r?.ok&&r.state){let s=r.state;
     if(k==='roll'){
      const H=window.NCTV3Heist,EP=window.NCTV3Embracing,c=(D,n,id)=>({...D.byName.get(n),id});
      s.round=6;s.player.gigs=[4,6,8,10,12].map((sides,i)=>({id:'p'+i,sides,value:sides}));s.player.fixer=[20];
      s.ai.gigs=[4,6,8,10].map((sides,i)=>({id:'a'+i,sides,value:1}));s.ai.fixer=[12,20];
      for(const who of ['player','ai']){s[who].hand=[];s[who].deck=[];s[who].eddies=[];s[who].calledThisTurn=true;s[who].legends.forEach(l=>{l.ready=false;l.faceUp=false;l.gear=[];});}
      s.player.units=[{...c(H,'Dexter DeShawn: One Last Chance','dex'),ready:${scene==='player'},lag:false,gear:[]}];
      s.ai.units=[{...c(EP,'Minotaur','min'),ready:${scene==='ai'},lag:false,gear:[c(EP,'Satori: Sword of Saburo','satori')]}];
      if(${JSON.stringify(scene)}==='ai'){s.turn='ai';s=window.NCTV3Combat.begin(s,'ai','min',{kind:'unit',defenderId:'dex'}).state;r.state=s;}
     }
     window.__fightTiming=s;
    }return r;
   };}
  })();`});
 });
 const url=process.env.V3_TEST_URL||'http://127.0.0.1:8065/v3/',click=n=>page.getByRole('button',{name:n,exact:true}).click();
 for(const turn of ['player','ai']){
  scene=turn;await page.goto('about:blank');await page.goto(url+'#battle');
  await page.getByRole('combobox',{name:'選擇開局方式',exact:true}).selectOption('basic');
  await page.evaluate(()=>{let r=[.95,.1];Math.random=()=>r.length?r.shift():.5;});
  for(const n of ['雙方擲 d20 決定選擇權','我方選擇先攻','關閉桌面引導','重置資源','抽 1 張','擲骰'])await click(n);
  if(turn==='player'){
   await page.locator('.player-field .v3-played-card').click();await page.locator('.opponent-field .v3-played-card').click();
   await click('確認委託骰調整');
  }else await click('結束反應並結算');
  const s=await page.evaluate(()=>window.__fightTiming);
  assert(s.finished);assert.equal(s.winner,turn==='player'?'ai':'player');
  assert.equal(s.player.units.length,0,'Dexter already defeated before draw-loss outcome');
  assert(s.player.trash.some(c=>c.id==='dex'));assert.equal(s.pendingAttack,null);assert.equal(s.pendingEffects.length,0);
  assert(await page.locator('.v3-result-reason').isVisible());assert.equal(await page.getByRole('button',{name:'結束回合',exact:true}).count(),0);
  console.log('PASS fight-order browser outcome and defeated board state:',turn);
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
