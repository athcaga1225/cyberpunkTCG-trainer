'use strict';
const assert = require('node:assert/strict');
const H = require('../v3/heist-practice');
const P = require('../v3/turn-practice');
const A = require('../v3/battle-actions');
const C = require('../v3/mirror-combat');
const E = require('../v3/heist-effects');
const G = require('../v3/practice-guide');
const cards = [...require('../v3/battle-table/extra-cards').values()];
function good(result) {
  assert.equal(result.ok, true, result.reason);
  return result.state;
}
function main() {
  const opening = H.fresh('basic', {aiMode:'mirror', preGame:true});
  const s = good(P.chooseOrder(good(P.rollForOrder(opening,20,1)), 'player'));
  s.phase = 'main';
  s.step = 'actions';
  return s;
}

// CR 1.11, 8.17: a nonempty start interrupts the streak even after round 7.
{
  const s = main();
  s.round = 9;
  s.player.fixer = [];
  s.ai.fixer = [];
  for (const [who, dice, expected] of [
    ['player', [], 1], ['ai', [20], 0], ['player', [], 1], ['ai', [], 2]
  ]) {
    s.turn = who;
    s.ai.fixer = dice;
    E.beginTurn(s, who);
    assert(!s.overtime);
    s.ai.fixer = [];
    E.completeTurn(s);
    E.completeTurn(s);
    assert.equal(s.emptyStartStreak, expected);
    assert.equal(Boolean(s.overtime), expected === 2);
  }
}

// CR 9.20: resolve the actual attack, including a modified power and a limited supply.
for (const [power, available, count] of [[29,5,3],[30,5,4],[39,5,4],[40,5,5],[40,2,2]]) {
  const s = main();
  s.player.units = [{...H.byName.get('Psycho Squad'), id:'u', ready:true, lag:false,
    power:9, tempPowerModifier:power-9, gear:[]}];
  s.ai.units = [];
  s.ai.gigs = [4,6,8,10,12].slice(0,available).map(sides=>({id:'g'+sides,sides,value:sides}));
  const attack = good(C.begin(s,'player','u',{kind:'gig'}));
  const ids = s.ai.gigs.slice(-count).map(g=>g.id);
  assert.equal(C.end(attack,'ai',ids.slice(1)).ok,false);
  const result = good(C.end(attack,'ai',ids));
  assert.deepEqual(result.player.gigs, s.ai.gigs.slice(-count));
  assert.equal(result.ai.gigs.length,available-count);
}

// CR 5.7.2: the source picker and engine must agree, including after a reveal.
for (const [faceUp,sellTag,ready,valid] of [
  [false,false,true,true], [true,false,true,false], [true,true,true,true], [false,true,false,false]
]) {
  const s = main();
  const l = s.player.legends[0];
  Object.assign(l,{faceUp,sellTag,ready});
  const source = {kind:'legend',id:l.id};
  assert.equal(G.sources(s).some(x=>x.kind==='legend' && x.id===l.id),valid);
  const paid = A.pay(s,'player',1,[source]);
  assert.equal(paid.ok,valid);
  if (valid) {
    assert.equal(paid.state.player.legends[0].ready,false);
    assert.deepEqual(paid.state.player.eddies,s.player.eddies);
  }
  assert.equal(l.ready,ready);
}

// CR 11.3, 11.27: permission to attack does not unlock a Spend ability.
{
  const s = main();
  const card = cards.find(c=>c.abilityKey==='kerryDraw');
  assert(card);
  const u = {...card,id:'kerry',ready:true,lag:true,tempAdrenaline:true,gear:[]};
  s.player.units = [u];
  s.ai.gigs = [{id:'target',sides:4,value:1}];
  s.player.gigs = [{id:'eight',sides:8,value:8}];
  const offered = ()=>E.abilityList(s,'player').some(a=>a.id===u.id && a.mode==='kerryDraw');
  const activate = ()=>P.activate(s,u.id,'kerryDraw',[]);
  assert(C.targets(s,'player',u.id).gigs);
  assert(!offered());
  assert.equal(activate().ok,false);
  assert(u.ready);
  u.lag = false;
  assert(offered());
  const next = good(activate());
  assert.equal(next.player.units[0].ready,false);
  assert.equal(next.player.hand.length,s.player.hand.length+2);
}
console.log('PASS P0 rules: overtime, high power, Legend payment, Lag');
