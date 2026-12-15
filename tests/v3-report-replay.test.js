'use strict';
const assert=require('node:assert/strict');
const {replay}=require('../scripts/replay-battle-report.cjs');
const {generator,fingerprint}=require('../v3/battle-table/report-core');
const SM=require('../v3/starter-match');
const P=require('../v3/turn-practice');
const original=Math.random;
function fixture(legacy=false){
 const rng=generator(777);
 Math.random=rng.random;
 try{
  let state=SM.fresh('theHeist',{opponentDeckKey:'embracingPower',randomizeLegends:true});
  const actions=[];
  function act(call,...args){
   const {turn,round,phase}=state,entry={call,args,turn,round,phase};
   const before=rng.state;
   const result=P[call](state,...args);
   if(result.ok)state=result.state;
   if(!legacy)Object.assign(entry,{rng:before,ok:result.ok,digest:fingerprint(state)});
   actions.push(entry);
  }
  const die=()=>Math.floor(Math.random()*20)+1;
  act('rollForOrder',die(),die());
  if(legacy)for(let i=0;i<27;i++)Math.random();
  act('chooseOrder','player');
  act('openingHand','keep');
  act('beginOpening');
  act('draw'); // rejected before ready, leaves the state intact
  act('ready');
  act('draw');
  return JSON.parse(JSON.stringify({kind:'nct-battle-report',version:1,seed:777,
   checkpoints:legacy?undefined:1,decks:{playerDeckKey:'theHeist',opponentDeckKey:'embracingPower'},actions,state}));
 }finally{Math.random=original;}
}
const report=fixture(),result=replay(report,3);
assert(result.ok);assert.equal(result.state.player.hand.length,6);
assert.equal(result.rejected[0].step,5);
assert.deepEqual(replay(report,7).state,report.state);
assert.equal(replay(report,0).state.phase,'pregame');
const old=replay(fixture(true));
assert(old.ok);assert.equal(old.skippedRandom,27);
for(const [index,key,value] of [[2,'args',['mulligan']],[3,'phase','main'],[0,'rng',1],[4,'ok',true]]){
 const changed=structuredClone(report);
 changed.actions[index][key]=value;
 const failed=replay(changed);
 assert(!failed.ok);assert.equal(failed.step,index+1);
}
const bad=structuredClone(report);
bad.state.player.hand[0].id='different';
assert.equal(replay(bad).detail.path,'state.player.hand.0.id');
assert(!replay({...report,truncated:true}).ok);
assert.throws(()=>replay({...report,version:99}));
assert.throws(()=>replay({...report,actions:[{call:'constructor',args:[]}]}));
assert.throws(()=>replay(report,999));
assert.equal(Math.random,original);
console.log('PASS offline report replay, legacy animation offsets, rejected actions, divergence and invalid input');
