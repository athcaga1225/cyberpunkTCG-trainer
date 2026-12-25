'use strict';
const assert=require('node:assert/strict');
const SM=require('../v3/starter-match');
const P=require('../v3/turn-practice');
const C=require('../v3/mirror-combat');
const {deck,pool}=require('./v3-custom-ai-deck.cjs');
const fresh=(d=deck)=>SM.fresh('theHeist',{opponentDeck:d});
const first=Object.keys(deck.cards)[0];
assert.throws(()=>fresh({...deck,legends:deck.legends.map(()=>deck.legends[0])}),/不同角色/);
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

function mainTurn({hand=[],units=[],rivals=[],cash=0,legends=[],own=0,theirs=0}){
 const s=fresh();
 const dice=(side,n)=>Array.from({length:n},(_,i)=>({id:side+i,sides:6,value:2}));
 Object.assign(s,{turn:'ai',phase:'opponent',step:'pendingBot'});
 Object.assign(s.ai,{units,hand,legends,deck:[{...unit('draw',1),cost:99}],fixer:[6],gigs:dice('ai',own),
  eddies:Array.from({length:cash},(_,i)=>({id:'cash'+i,ready:true}))});
 Object.assign(s.player,{units:rivals,gigs:dice('player',theirs)});
 const r=P.opponentTurn(s,3);
 assert(r.ok,r.reason);
 return r.state;
}
{
 const last={...unit('last',3),cost:1,sellTag:true};
 const copies=['a','b'].map(id=>({...pool.get('103'),id}));
 const s=mainTurn({hand:[last,...copies]});
 assert.equal(s.ai.units[0].id,'last');
 assert.equal(s.ai.hand.filter(c=>c.quick).length,1);
}
{
 const hand=[{...pool.get('103'),id:'control'},{...unit('costly',4),cost:3},{...unit('cheap',2),cost:1}];
 const units=[unit('ally',1)];
 const s=mainTurn({hand,units,cash:3,rivals:[unit('threat',3)]});
 assert.equal(s.ai.eddies.filter(c=>c.ready).length,2);
 assert(s.ai.units.some(u=>u.id==='cheap'));
 assert(mainTurn({hand,units,cash:3}).ai.units.some(u=>u.id==='costly'));
}
{
 const s=mainTurn({cash:6,hand:[{...pool.get('085'),id:'panam'}],
  legends:[{...pool.get('072'),id:'hidden',faceUp:false,ready:false}]});
 assert(s.ai.units.some(u=>u.id==='panam'));
 assert(s.ai.legends[0].faceUp);
}
{
 const guard={...unit('guard',5),blocker:true};
 const rivals=[unit('threat',3)];
 const held=mainTurn({units:[guard],rivals,theirs:6});
 assert(!held.pendingAttack&&held.ai.units[0].ready);
 const attack=mainTurn({units:[guard,unit('other',2)],rivals,theirs:6});
 assert.equal(attack.pendingAttack.attackerId,'other');
 const finish=mainTurn({units:[unit('strong',10)],own:4,theirs:2,rivals:[{...unit('spent',3),ready:false}]});
 assert.equal(finish.pendingAttack.target.kind,'gig');
}
console.log('PASS custom AI sale, response budget, free CALL, last blocker and multi-die attack');
{
 const s=mainTurn({cash:2,hand:[{...pool.get('103'),id:'control'},{...unit('first',3),cost:2}],
  rivals:[unit('threat',4)],legends:[{...pool.get('072'),id:'hidden',faceUp:false,ready:false}]});
 assert(s.ai.units.some(u=>u.id==='first'));
 assert(!s.ai.legends[0].faceUp);
}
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
