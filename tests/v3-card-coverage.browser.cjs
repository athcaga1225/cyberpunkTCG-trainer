// 150-card coverage: every card used in its real mode(s) through the battle table, effect dialogs answered through the UI,
// and invariants checked after every action (card totals per side, dice total, dice ranges, numeric power, unique ids).
const {chromium}=require('playwright');const fs=require('fs');
// usage: V3_TEST_URL=http://localhost:8051/v3/ node tests/v3-card-coverage.browser.cjs [from] [to] [out.json]
const path=require('path');const BASE=process.env.V3_TEST_URL||'http://localhost:8051/v3/',FROM=+(process.argv[2]||0),TO=+(process.argv[3]||999),OUT=process.argv[4]||'card-coverage.json';
(async()=>{const b=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{});const p=await b.newPage({viewport:{width:1440,height:900}});p.setDefaultTimeout(3000);
let pageErrs=[];p.on('pageerror',e=>pageErrs.push(e.message));
await p.addInitScript(()=>{localStorage.setItem('nct-battle-table-tour-v1','1');localStorage.setItem('nct-bt-settings',JSON.stringify({sound:false,motion:'less',speed:'slow'}));localStorage.setItem('nct-bt-autopay','1')});
await p.goto(BASE+'battle-table/?seed=777');await p.waitForTimeout(1500);
await p.addScriptTag({content:fs.readFileSync(path.join(__dirname,'v3-card-coverage.page.js'),'utf8')});
const dialogState=()=>p.evaluate(()=>{const d=document.getElementById('dialog');if(d.hidden)return null;return {k:document.getElementById('dialogKicker').textContent,t:document.getElementById('dialogTitle').textContent,body:document.getElementById('dialogBody').textContent.slice(0,160),
  grids:document.querySelectorAll('#dialogBody .bt-choices:not(.is-static)').length,btns:[...document.querySelectorAll('#dialogNav button')].map(b=>b.textContent+(b.disabled?'(off)':''))};});
async function resolveAll(log){
 for(let i=0;i<40;i++){
  const pend=await p.evaluate(()=>window.__cov.pending());const d=await dialogState();
  if(await p.evaluate(()=>window.__cov.S().finished))return 'finished';
  if(!d){if(pend&&pend.who==='player'){log.push('pending without dialog: '+pend.type+':'+(pend.mode||''));return 'stuck';}return 'ok';}
  if(/還沒有對應的畫面/.test(d.body)){log.push('NO UI for effect: '+d.t);}
  if(/GAME OVER|CONCEDE/.test(d.k))return 'finished';
  log.push('dialog: '+d.k+' / '+d.t+' | '+d.body.slice(-60)+' | '+JSON.stringify(d.btns));
  // answer every choice group (fresh nodes after each click), then the last enabled button
  for(let g=0;g<4;g++){const clicked=await p.evaluate(()=>{const grids=[...document.querySelectorAll('#dialogBody .bt-choices:not(.is-static)')];
     for(const grid of grids){if(grid.querySelector('.bt-choice[aria-pressed="true"]'))continue;const c=grid.querySelector('.bt-choice:not(:disabled)');if(c){c.click();return true;}}return false;});
   if(!clicked)break;await p.waitForTimeout(60);}
  const pressed=await p.evaluate(()=>{const bs=[...document.querySelectorAll('#dialogNav button')].filter(b=>!b.disabled);if(!bs.length)return false;bs[bs.length-1].click();return true;});
  if(!pressed){log.push('no enabled button: '+d.t+' '+JSON.stringify(d.btns));return 'stuck';}
  await p.waitForTimeout(150);
 }
 log.push('too many dialogs');return 'stuck';
}
const names=await p.evaluate(()=>window.__cov.names);const results=[];
for(const n of names.slice(FROM,TO)){
 const info=await p.evaluate(n=>window.__cov.spec(n),n);
 let modes=[];
 if(info.isLegend){modes=['call','spend'];if(info.goSolo)modes.push('solo');}
 else if(info.type==='Unit')modes=['play','attackGig','fightWin','fightLose','block','endTurn'];
 else if(info.type==='Gear')modes=['equip','attackGig','fightWin','fightLose','block','endTurn'];
 else{modes=['play'];if(info.quick)modes.push('quick');}
 const rec={name:n,type:info.isLegend?'Legend':info.type,modes:{},issues:[]};
 const runMode=async(mode,ctxOverride)=>{pageErrs=[];const log=[];
  const ctx=ctxOverride||await p.evaluate(([n,m])=>{const r=window.__cov.setup(n,m==='spend'||m==='solo'||m.startsWith('activate:')?'faceup':(m==='attackGig'||m==='fightWin'||m==='fightLose'||m==='endTurn')?'onfield':m);window.__cov.base0=window.__cov.count(r.s);window.__cov.set(r.s);window.__cov.ctx=r;return {id:r.id,gearId:r.gearId,beginFail:r.beginFail};},[n,mode]);
  if(ctx.beginFail){rec.modes[mode]='setup failed: '+ctx.beginFail;return;}
  await p.waitForTimeout(120);await resolveAll(log);
  const before=await p.evaluate(()=>window.__cov.summary());
  let res;
  if(mode==='block'){const target=info.type==='Gear'?'host':ctx.id||null;
    // put the card on the field first (blockers are units or units wearing the gear)
    res=await p.evaluate(([n,t])=>{const id=t;return window.__cov.act('block',{blockerId:window.__cov.canBlock(id)?id:null},n);},[n,target]);
  }else res=await p.evaluate(([m,c,n])=>window.__cov.act(m,c,n),[mode,ctx,n]);
  await p.waitForTimeout(150);
  const end=await resolveAll(log);
  // finish a pending defence so the attack resolves
  if(mode==='block'||mode==='quick'){for(let k=0;k<3;k++){const pa=await p.evaluate(()=>!!window.__cov.S().pendingAttack);if(!pa)break;await p.evaluate(()=>{const P=window.NCTV3TurnPractice;window.__btDebug.run(s=>P.defend(s,{kind:'end'}));});await p.waitForTimeout(150);await resolveAll(log);}}
  const bad=await p.evaluate(()=>window.__cov.inv(window.__cov.S(),window.__cov.base0));
  const abil=await p.evaluate(c=>window.__cov.abilities(c),ctx);
  const after=await p.evaluate(()=>window.__cov.summary());const changes=await p.evaluate(([a,b])=>window.__cov.diff(a,b),[before,after]);
  rec.modes[mode]={result:res,end,dialogs:log.filter(x=>x.startsWith('dialog')).map(x=>x.split(' | ')[0].replace('dialog: ','')),changes};
  for(const x of log)if(!x.startsWith('dialog'))rec.issues.push(mode+': '+x);if(log.some(x=>x==='too many dialogs'))rec.trace=(rec.trace||[]).concat(log.slice(0,8));
  for(const x of bad)rec.issues.push(mode+': invariant '+x);
  for(const x of pageErrs)rec.issues.push(mode+': page error '+x);
  return {ctx,abil};
 };
 for(const m of modes)await runMode(m);
 // activated abilities offered while the card is in play (face-up / on the field / equipped): use each in a fresh layout
 const offered=await p.evaluate(n=>window.__cov.probe(n),n);rec.abilities=[...new Set(offered)];
 for(const a of rec.abilities)await runMode('activate:'+a);
 results.push(rec);process.stdout.write('.');
}
fs.writeFileSync(OUT,JSON.stringify(results,null,1));console.log('\ndone',results.length);await b.close()})();
