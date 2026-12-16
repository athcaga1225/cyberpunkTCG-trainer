'use strict';
const assert=require('node:assert/strict');
const P=require('../v3/turn-practice');
const {pool}=require('./v3-custom-ai-deck.cjs');
const stress=require('./v3-ai-stress.cjs');
function turn(cash,extra=[],hidden=false){
 const s=stress(5);
 Object.assign(s,{turn:'ai',phase:'opponent',step:'pendingBot'});
 const card=(id,i)=>({...pool.get(id),id:'hand-'+i});
 Object.assign(s.ai,{
  hand:['057','129',...extra].map(card),deck:[card('018','draw')],fixer:[6],
  legends:hidden?[{...pool.get('002'),faceUp:false,ready:false,id:'hidden'}]:[],
  eddies:Array.from({length:cash},(_,i)=>({id:'cash'+i,ready:true}))
 });
 const before=JSON.stringify(s);
 const r=P.opponentTurn(s,3);
 assert(r.ok,r.reason);
 assert.equal(JSON.stringify(s),before);
 return r.state.ai;
}
for(const [cash,extra,hidden] of [[6,[],false],[6,[],true],[5,['139'],false],[5,['129'],false]]){
 const ai=turn(cash,extra,hidden);
 const viktor=ai.units.find(u=>u.id==='hand-0');
 assert(viktor,'deploy the discount unit first');
 assert.equal(viktor.gear?.[0]?.name,pool.get('129').name,'equip Netdriver with remaining Eddie');
 assert.equal(ai.eddies.length,6);
 assert(ai.eddies.every(e=>!e.ready));
 if(hidden)assert(!ai.legends[0].faceUp);
}
// Four Eddies cannot fund both cards. Selling the Gear still enables Viktor.
assert(turn(4).units.some(u=>u.id==='hand-0'));
console.log('PASS custom AI Cyberware discount, sale and CALL budget');
