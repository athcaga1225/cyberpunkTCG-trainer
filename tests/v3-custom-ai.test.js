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

function equipmentFight(id,weapon,armor,defense,cash=5){
 const s=fight();
 const gear=(id,power)=>({id,name:id,type:'Gear',power});
 s.player.units[0].gear=[gear('decoy',2)];
 s.player.units[1].gear=[gear('weapon',weapon)];
 s.ai.hand=[{...pool.get(id),id:'reaction'}];
 s.ai.eddies.length=cash;
 s.ai.units=[{...unit('other ally',1),gear:[gear('decoy ally',1)]},
  {...unit('defender',defense),ready:false,gear:armor?[gear('armor',armor)]:[]}];
 const before=C.begin(s,'player','attacker',{kind:'unit',defenderId:'defender'}).state;
 const r=C.autoDefense(before);
 assert(r.ok,r.message);
 assert.equal(before.ai.hand.length,1);
 assert.equal(r.state.pendingAttack,null);
 return r.state;
}
{
 const s=equipmentFight('031',2,0,6);
 assert.deepEqual(s.player.units.map(u=>u.id),['other']);
 assert.equal(s.player.units[0].gear[0].id,'decoy');
 assert.equal(s.ai.units.length,2);
 assert.equal(s.ai.eddies.filter(c=>!c.ready).length,1);
}
{
 const s=equipmentFight('067',1,1,3);
 assert.deepEqual(s.player.units.map(u=>u.id),['other']);
 assert.equal(s.ai.units.find(u=>u.id==='defender').cyberDoom,true);
 assert.equal(s.ai.eddies.filter(c=>!c.ready).length,3);
}
for(const args of [['031',3,0,6],['031',2,0,4],['067',1,0,4],['067',1,1,3,2],['067',1,1,6],['067',2,1,1]]){
 const s=equipmentFight(...args);
 assert.equal(s.ai.hand.length,1);
 assert(s.ai.eddies.every(c=>c.ready));
}
console.log('PASS targeted Detonate and Cyberpsychosis, legal targets and resource conservation');
