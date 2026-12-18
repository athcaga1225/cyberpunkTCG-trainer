'use strict';
const assert=require('node:assert/strict');
const {pool,deck}=require('./v3-custom-ai-deck.cjs');
const M=require('../v3/starter-match'),P=require('../v3/turn-practice');
const E=require('../v3/heist-effects'),C=require('../v3/mirror-combat');
const core=require('../v3/battle-table/report-core');
const card=(key,id=key)=>({...pool.get(key),id,ready:true,faceUp:false,gear:[]});
const fresh=()=>M.fresh('theHeist',{opponentDeck:deck});
const ok=r=>{assert(r.ok,r.reason);return r.state;};
const rng=()=>core.generator(3131).random;
// All legal custom sizes, both order choices, one mulligan, exact card identities.
for(let size=40;size<=50;size++){
 const cards={...deck.cards};
 for(const [i,id] of ['111','049','133','043'].entries()){
  const count=Math.min(3,size-40-i*3);
  if(count>0)cards[pool.get(id).name]=count;
 }
 const custom={legends:deck.legends,cards};
 const s=M.fresh('theHeist',{opponentDeck:custom});
 core.applyCustom(s,custom,name=>[...pool.values()].find(c=>c.name===name),[...pool.values()].filter(c=>c.isLegend),{});
 const ids=p=>[...p.hand,...p.deck].map(c=>c.id).sort();
 for(const first of ['ai','player']){
  const before=ok(P.chooseOrder(ok(P.rollForOrder(s,20,1)),first,rng()));
  const after=ok(P.openingHand(before,'mulligan',rng()));
  assert(!P.openingHand(after,'mulligan',rng()).ok);
  for(const w of ['player','ai']){
   assert.equal(after[w].hand.length,6);
   assert.deepEqual(ids(after[w]),ids(s[w]));
  }
  assert.equal(ok(P.beginOpening(after)).turn,first);
  if(first==='player'){
   const changed=structuredClone(before);
   changed.player.hand.reverse();
   [changed.player.hand[0],changed.player.deck[0]]=[changed.player.deck[0],changed.player.hand[0]];
   assert.deepEqual(ok(P.openingHand(changed,'keep',rng())).ai,ok(P.openingHand(before,'keep',rng())).ai);
  }
 }
}
// Invalid counts still fail, including an oversized starter deck.
for(const [deckKey,remaining] of [['custom',33],['custom',45],['theHeist',35]]){
 const s=ok(P.chooseOrder(ok(P.rollForOrder(fresh(),20,1)),'player',rng()));
 s.deckKey=deckKey;s.player.deck.length=remaining;
 assert(!P.openingHand(s,'mulligan',rng()).ok);
}
// Same visible position, different hidden identities. Compare decisions, not full snapshots.
function position(variant){
 const s=fresh();
 Object.assign(s,{turn:'ai',phase:'opponent',step:'pendingBot'});
 Object.assign(s.player,{
  hand:[card(variant?'103':'052','hidden-hand')],
  deck:[card(variant?'031':'129','hidden-deck')],
  legends:[card(variant?'002':'110','hidden-legend')],
  gigs:[{id:'p',sides:6,value:3}],units:[{...card('114'),ready:false}]
 });
 Object.assign(s.ai,{units:[card('052')],legends:[],hand:[card('115')],fixer:[6],
  eddies:[{id:'one',ready:true},{id:'two',ready:true}],
  deck:[card(variant?'103':'052','future'),card('048','draw')]});
 return s;
}
function decide(variant){
 const s=position(variant),before=JSON.stringify(s),r=P.opponentTurn(s,2);
 const n=ok(r);
 assert.equal(JSON.stringify(s),before);
 assert.equal(n.pendingAttack?.target.defenderId,'114');
 return [r.message,n.pendingAttack,n.ai.units,n.ai.eddies,n.ai.hand];
}
assert.deepEqual(decide(true),decide(false));
// The pure target planner must not even read a private zone or face-down identity.
{
 const s=position(false);
 s.phase='main';s.step='actions';
 for(const w of ['player','ai']){
  for(const key of ['hand','deck'])Object.defineProperty(s[w],key,{get(){throw Error(w+' '+key);}});
  s[w].legends=[new Proxy({faceUp:false},{get(obj,key){
   assert.equal(key,'faceUp','inspected hidden Legend '+String(key));
   return obj[key];
  }})];
 }
 assert.equal(C.plan(s,'ai').target.defenderId,'114');
}
function defense(variant){
 const s=position(variant);
 Object.assign(s,{phase:'main',turn:'player',step:'actions'});
 s.player.units[0].ready=true;
 s.ai.hand=[card('103')];s.ai.gigs=[{id:'mine',sides:4,value:1}];
 const r=C.autoDefense(ok(C.begin(s,'player','114',{kind:'gig'})));
 const n=ok(r);
 assert.deepEqual(n.ai.hand.map(c=>c.id),['draw']);
 return [r.events,n.ai.gigs,n.ai.eddies];
}
assert.deepEqual(defense(true),defense(false));
// Misty must guess before seeing the top card. Same decision, different result.
for(const key of ['052','129','103']){
 const s=position(false);
 s.ai.units=[card('119')];s.ai.deck=[card(key)];
 E.endTurn(s,'ai');E.pump(s);
 assert.equal(s.ai.hand.some(c=>c.id===key),key==='052');
 assert.equal((s.ai.trash||[]).some(c=>c.id===key),key!=='052');
}
// Defensive CALL chooses by position. Only a revealed Legend can change the response.
for(const order of [['110','038'],['038','110']]){
 const s=position(false);
 Object.assign(s,{phase:'main',turn:'player',step:'actions'});
 s.ai.legends=order.map((id,i)=>card(id,'slot'+i));
 s.ai.deck=[];s.ai.hand=[];
 s.player.units[0].ready=true;
 s.ai.units[0].ready=false;
 const n=ok(C.autoDefense(ok(C.begin(s,'player','114',{kind:'unit',defenderId:'052'}))));
 assert.deepEqual(n.ai.legends.map(l=>l.faceUp),[true,false]);
 assert(!n.finished,'use a legal alternative instead of drawing from empty deck');
}
{
 const s=position(false);
 s.ai.deck=[];s.ai.units=[];s.ai.legends=[card('038')];
 E.reveal(s,'ai','038',[]);E.pump(s);
 assert.equal(s.outcome.reason,'empty-deck','no alternative target');
}
console.log('PASS custom openings 40–50, hidden information, blind CALL and empty-deck decisions');
