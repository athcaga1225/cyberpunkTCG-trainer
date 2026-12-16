'use strict';
const assert = require('node:assert/strict');
const H = process.env.V3_TEST_DECK==='embracingPower'?require('../v3/embracing-practice'):require('../v3/heist-practice');
const P = require('../v3/turn-practice');
const E = require('../v3/heist-effects');
const C = require('../v3/mirror-combat');

const stressResults=new Map();
const stress=process.env.V3_OPPONENT_DECK==='stress';
const customAI=stress||process.env.V3_OPPONENT_DECK==='custom';
const retail = process.env.V3_TEST_DECK === 'retail';
function retailMatch(seed) {
 const s = require('../v3/starter-match').fresh('theHeist', customAI?{opponentDeck:require('./v3-custom-ai-deck.cjs')[seed>200?'quickDeck':'deck']}:{opponentDeckKey: seed%4<2?'theHeist':'embracingPower'});
 const cards = new Map([...require('../v3/battle-table/extra-cards').values()].map(c=>[c.retailImageUrl.slice(-8,-5),c]));
 return retailPlayer(s,cards);
}
function retailPlayer(s,cards){
 const ids = '052 048 050 114 115 120 121 125 122 127 129 131 139 134'.split(' ');
 s.player.deck = Array.from({length:40},(_,i)=>({...cards.get(ids[i%ids.length]),id:'retail-'+i}));
 s.player.legends = ['038','108','110'].map(id=>({...cards.get(id),id,ready:true,faceUp:false,gear:[]}));
 return s;
}
function random(seed) {
 let n = seed;
 return () => { n = (Math.imul(n, 1664525) + 1013904223) >>> 0; return n / 4294967296; };
}
function checkInventory(s) {
 const dice = [], gigIds = [];
 for (const who of ['player', 'ai']) {
  const p = s[who];
  const cards = [...p.hand, ...p.deck, ...(p.trash || []), ...(p.removed || []), ...p.units, ...p.legends, ...(s.resolvingPrograms||[]).filter(e=>e.who===who).map(e=>e.card)];
  for (const host of [...p.units, ...p.legends]) cards.push(...(host.gear || []));
  const normal = cards.filter(c => c.type !== 'Legend').map(c => c.id)
   .concat(p.eddies.map(c => c.id.replace(/^eddie-/, '')));
  assert.equal(normal.length, 40, who + ': no main-deck card lost or created');
  assert.equal(new Set(normal).size, 40, who + ': no card in multiple zones');
  assert.equal(cards.filter(c => c.type === 'Legend').length, 3, who + ': all Legends accounted for');
  for (const g of p.gigs) { assert(g.value >= 1 && g.value <= g.sides); dice.push(g.sides); gigIds.push(g.id); }
  dice.push(...p.fixer);
 }
 assert.equal(new Set(gigIds).size,gigIds.length,'no duplicated Gig identities after swapping or stealing');
 assert.equal(dice.length, 12);
 for (const d of [4, 6, 8, 10, 12, 20]) assert.equal(dice.filter(x => x === d).length, 2);
}
function choice(s, e) {
 const cards = E.options(s, e);
 switch (e.type) {
  case 'order': return {effectId: cards[0].id};
  case 'search': return {cardIds: cards.filter(c => c.type === 'Gear' && c.cost <= 2).slice(0, 2).map(c => c.id)};
  case 'rippler': return {trash: false};
  case 'peekOne': return {legendId: cards[0].id};
  case 'peekResult': return {kind: 'ack'};
  case 'freeCall': return {};
  case 'discard': return {cardId: cards[0].id};
  case 'readyEddies': return {eddieIds: cards.slice(0, e.count).map(c => c.id)};
  case 'ability': return {id:cards[0].id};
  case 'trashPick': return {cardId:cards[0].id};
  case 'callChoice': return {draw:true};
  case 'judyTake': return {take:true};
  case 'legendTarget': return {unitId:cards[0].id};
  case 'adjust': {
   const g=cards[0];
   return e.exact ? {side:g.side,gigId:g.id,delta:g.value===g.sides?-1:1} : {delta:0};
  }
  case 'radioport': return {skip: true};
  case 'swapGigs': return {skip: true};
  case 'defeatUnit': return {side: cards[0].side, unitId: cards[0].id};
  case 'defeatGear': return {skip: true};
  case 'offduty': return {unitId: cards[0].id};
  case 'spendUnit': return {unitId: cards[0].id};
  case 'shatteredDraw': return {draw: false};
  default: throw Error('Uncovered effect: ' + e.type);
 }
}
const matches=customAI&&retail?400:retail?200:100;
const savedRandom = Math.random, results = {}, coverage = new Set();
try {
 for (let seed = 1; seed <= matches; seed++) {
  // Keep the first 100 retail seeds unchanged. Then prioritize the field
  // and hold a Blocker for the opponent's attack.
  const defendField=retail && (seed-1)%200>=100;
  Math.random = random(seed);
  let s = stress
   ? retailPlayer(require('./v3-ai-stress.cjs')(seed),require('./v3-custom-ai-deck.cjs').pool)
   : retail ? retailMatch(seed) : process.env.V3_OPPONENT_DECK?require('../v3/starter-match').fresh(process.env.V3_TEST_DECK||'theHeist',{opponentDeckKey:process.env.V3_OPPONENT_DECK}):H.fresh('random', {aiMode: 'mirror', preGame: true});
  const variant=stress?s.ai.practiceBot.customDeck.legends.join(' / '):null;
  function use(action, ...args) {
   const previous = JSON.stringify(s), r = P[action](s, ...args);
   assert.equal(JSON.stringify(s), previous, action + ': input snapshot remains immutable');
   assert(r.ok, 'seed ' + seed + ' ' + action + ': ' + r.reason);
   s = r.state; checkInventory(s); coverage.add(action);
   if (s.ai.legends.some(l => l.faceUp)) coverage.add('ai-call');
   if (s.ai.units.some(u => u.goSolo)) coverage.add('ai-go-solo');
   if ([...s.ai.units, ...s.ai.legends].some(u => u.gear?.length)) coverage.add('ai-gear');
   if (s.overtime) coverage.add('overtime');
  }
  use('rollForOrder', 20, 1);
  use('chooseOrder', seed % 2 ? 'player' : 'ai');
  use('openingHand', seed % 3 ? 'keep' : 'mulligan');
  use('beginOpening');
  const sources = cost => [
   ...s.player.eddies.filter(c => c.ready).map(c => ({kind: 'eddie', id: c.id})),
   ...s.player.legends.filter(c => c.ready && (!c.faceUp || c.sellTag)).map(c => ({kind: 'legend', id: c.id}))
  ].slice(0, cost);
  let actions = 0;
  while (!s.finished && actions++ < 500) {
   const e = E.pending(s);
   if (e) { coverage.add('effect-' + e.type); use('resolveEffect', choice(s, e)); continue; }
   if (s.phase === 'react') {
    const blocker=defendField && s.pendingAttack.target.kind==='gig' && C.blockers(s)[0];
    if(blocker){
     use('defend',{kind:'block',blockerId:blocker.id});
     coverage.add('block');
    }else use('defend', {kind: 'end'});
    continue;
   }
   if (s.turn === 'ai') {
    const d = s.ai.fixer.find(d => d !== 20) ?? s.ai.fixer[0];
    use('opponentTurn', d ? Math.floor(Math.random() * d) + 1 : null); continue;
   }
   if (s.phase === 'start') {
    if (s.step === 'ready') use('ready');
    else if (s.step === 'draw') use('draw');
    else { const d = s.player.fixer[0]; use('roll', d, Math.floor(Math.random() * d) + 1); }
    continue;
   }
   assert.equal(s.phase, 'main');
   if (!s.player.soldThisTurn) {
    const sale = (retail && s.player.hand.find(c=>c.sellTag && c.type==="Program")) || s.player.hand.find(c => c.sellTag);
    if (sale) { use('sell', sale.id); continue; }
   }
   const unit = s.player.hand.filter(c => c.type === 'Unit' && c.cost <= sources(Infinity).length)
    .sort((a, b) => b.power - a.power)[0];
   if (retail && !(defendField && unit)) {
    const hidden=s.player.legends.find(l=>!l.faceUp);
    if(hidden && !s.player.calledThisTurn && sources(1).length){use('callLegend',hidden.id,sources(1));continue;}
    const ready=s.player.legends.find(l=>P.canSpendLegend(s,l.id));
    if(ready){use('spendLegend',ready.id);continue;}
    const gear=s.player.hand.find(c=>c.type==='Gear' && c.cost<=sources(Infinity).length);
    if(gear && s.player.units.length){use('gear',gear.id,sources(gear.cost),s.player.units[0].id);continue;}
   }
   if (unit) {
    const opts = {delta: 0};
    if (unit.onPlaySpendRival) opts.rivalUnitId = s.ai.units.find(c => c.ready)?.id;
    use('play', unit.id, sources(unit.cost), opts); continue;
   }
   let attack;
   // A higher-power optional attacker can mask a mandatory one in C.plan.
   for(const u of s.player.units.filter(u=>u.mustAttack==='now')){
    const legal=C.targets(s,'player',u.id);
    if(legal.units.length)attack={id:u.id,target:{kind:'unit',defenderId:legal.units[0]}};
    else if(legal.gigs)attack={id:u.id,target:{kind:'gig'}};
    if(attack)break;
   }
   if(attack){use('reactAttack',attack.id,attack.target);continue;}
   for (const u of s.player.units) {
    if(defendField && u.blocker && s.player.gigs.length)continue;
    const legal = C.targets(s, 'player', u.id);
    const defender = s.ai.units.find(d => legal.units.includes(d.id) && C.power(u) > C.power(d));
    if (defender) { attack = {id: u.id, target: {kind: 'unit', defenderId: defender.id}}; break; }
    if (legal.gigs && C.power(u) > 0) attack = {id: u.id, target: {kind: 'gig'}};
   }
   if (attack) { use('reactAttack', attack.id, attack.target); continue; }
   use('pass');
  }
  assert(s.finished, 'seed ' + seed + ': match must finish without a loop or deadlock');
  assert.equal(s.phase, 'finished'); assert.equal(s.pendingAttack, null);
  assert.equal(s.pendingEffects.length, 0); assert(!s.afterEffects);
  const frozen = JSON.stringify(s);
  for (const r of [P.ready(s), P.draw(s), P.roll(s, 4, 1), P.pass(s), P.concede(s), P.opponentTurn(s, 1)]) assert(!r.ok);
  assert.equal(JSON.stringify(s), frozen, 'finished match cannot be changed by further actions');
  if(stress)stressResults.set(variant,(stressResults.get(variant)||0)+1);
  const key = s.winner + ':' + s.outcome.reason; results[key] = (results[key] || 0) + 1;
 }
} finally { Math.random = savedRandom; }
if(stress){
 assert.equal(stressResults.size,2);
 for(const [deck,n] of stressResults){assert.equal(n,matches/2);console.log('PASS',n,deck);}
}
if(retail){
 for(const key of ['callLegend','spendLegend','gear','block','overtime'])assert(coverage.has(key),key);
 for(const side of ['player','ai'])assert(results[side+':seven-at-start']>0,side);
}
if(!retail&&!process.env.V3_OPPONENT_DECK&&process.env.V3_TEST_DECK!=='embracingPower')for (const key of ['player:seven-at-start', 'ai:seven-at-start', 'ai:overtime-seven']) assert(results[key] > 0, key);
for (const key of ['sell', 'play', 'reactAttack', 'defend', 'resolveEffect', 'ai-call', ...(customAI?[]:['ai-go-solo']), 'ai-gear']) assert(coverage.has(key), key);
console.log('PASS '+matches+' seeded complete random-opening matches, both first players, keep/Mulligan, exact inventory/dice conservation after every action, immutable commands, automatic AI/effect resumption, normal and Overtime outcomes, and terminal action guards:', JSON.stringify(results));
