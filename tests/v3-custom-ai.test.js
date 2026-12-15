'use strict';
const assert=require('node:assert/strict');
const SM=require('../v3/starter-match');
const P=require('../v3/turn-practice');
const C=require('../v3/mirror-combat');
const {deck,pool}=require('./v3-custom-ai-deck.cjs');
const fresh=(d=deck)=>SM.fresh('theHeist',{opponentDeck:d});
const first=Object.keys(deck.cards)[0];
assert.throws(()=>fresh({...deck,legends:deck.legends.map(()=>deck.legends[0])}),/不同名/);
for(const n of [2,4,2.5])assert.throws(()=>fresh({...deck,cards:{...deck.cards,[first]:n}}),/數量|不完整/);
assert.throws(()=>fresh({...deck,cards:{...deck.cards,[pool.get('103').name]:1}}),/RAM/);
assert.throws(()=>fresh({...deck,cards:{...deck.cards,unknown:1}}),/未知/);
assert.equal(fresh().ai.deck.length,40);
const unit=(id,power)=>({type:'Unit',name:id,id,power,ready:true,gear:[]});
{
 const s=fresh();
 Object.assign(s,{turn:'ai',phase:'opponent',step:'pendingBot'});
 Object.assign(s.ai,{legends:[{...pool.get('038'),id:'l',ready:true,faceUp:true}],deck:[unit('draw',99)],fixer:[6]});
 const r=P.opponentTurn(s,3);
 assert(r.ok,r.message);
 assert.equal(r.state.ai.gigs[0].value,4);
 assert.equal(r.state.ai.legends[0].ready,false);
 assert.equal(s.ai.legends[0].ready,true);
}
function fight(){
 const s=fresh();
 Object.assign(s,{turn:'player',phase:'main',step:'actions'});
 s.player.units=[unit('other',1),unit('attacker',5)];
 Object.assign(s.ai,{legends:[],hand:[{...pool.get('103'),id:'quick'}],gigs:[{id:'die',sides:6,value:2}],
  eddies:Array.from({length:5},(_,i)=>({id:'cash'+i,ready:true}))});
 return s;
}
{
 const s=fight();
 const r=C.autoDefense(C.begin(s,'player','attacker',{kind:'gig'}).state);
 assert(r.ok);
 assert.equal(r.state.ai.hand.length,0);
 assert.equal(r.state.ai.gigs.length,1);
 assert.equal(r.state.ai.eddies.filter(e=>!e.ready).length,pool.get('103').cost);
}
{
 const s=fight();
 s.ai.units=[{...unit('winner',7),ready:false},{...unit('guard',2),blocker:true}];
 const r=C.autoDefense(C.begin(s,'player','attacker',{kind:'unit',defenderId:'winner'}).state);
 assert.equal(r.state.ai.units.length,2);
 assert.equal(r.state.player.units.length,1);
}
{
 const s=fight();
 s.player.units[1].cost=3;
 s.ai.hand=[{...unit('cheap',1),cost:1},{...unit('pay',3),cost:3}];
 s.ai.units=[{...unit('sniper',2),gear:[{...pool.get('093'),id:'gear'}]}];
 const r=C.autoDefense(C.begin(s,'player','attacker',{kind:'gig'}).state);
 assert.equal(r.state.pendingAttack,null);
 assert.deepEqual(r.state.ai.hand.map(c=>c.id),['cheap']);
 assert.deepEqual(r.state.player.units.map(c=>c.id),['other']);
}
console.log('PASS custom AI validation, Legend spend, targeted Quick, Overwatch and defense');
