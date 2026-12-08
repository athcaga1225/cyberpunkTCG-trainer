'use strict';
// Official Comprehensive Rules 11.4.2.2.1, 11.4.2.3, 11.4.3 and 10.13.
// Controlled legal starter manifests; these are not claims of natural opening sequences.
const assert=require('node:assert/strict');
const M=require('../v3/starter-match');
const C=require('../v3/mirror-combat'),E=require('../v3/heist-effects'),P=require('../v3/turn-practice');
const other=w=>w==='player'?'ai':'player';
const good=r=>{assert(r.ok,r.reason);return r.state;};
function fixture(turn='player',winnerIsTurn=false,{copies=1,tie=false,protectedLoser=false,deckCounts={player:0,ai:0}}={}) {
 const winner=winnerIsTurn?turn:other(turn),loser=other(winner);
 const s=M.fresh(winner==='player'?'embracingPower':'theHeist',{opponentDeckKey:winner==='ai'?'embracingPower':'theHeist'});
 s.turn=turn;s.phase='main';s.step='actions';s.round=6;s.opening.resolved=true;
 for(const who of ['player','ai']){
  const p=s[who];p.hand=[];p.units=[];p.eddies=[];p.legends.forEach(l=>{l.faceUp=false;l.gear=[];});
  const take=name=>{const i=p.deck.findIndex(c=>c.name===name);assert(i>=0,'card belongs to this starter: '+name);return p.deck.splice(i,1)[0];};
  const u=take(who===winner?(tie?'Field Operator':'Minotaur'):'Dexter DeShawn: One Last Chance');
  Object.assign(u,{ready:who===turn,lag:false,gear:[]});
  if(who===winner)for(let i=0;i<copies;i++)u.gear.push(take('Satori: Sword of Saburo'));
  p.units.push(u);p.trash=p.deck.splice(0,p.deck.length-(deckCounts[who]||0));
 }
 if(protectedLoser)s[loser].pendingRebootOptics=1;
 s.player.gigs=[4,6,8,10,12].map((sides,i)=>({id:'p'+i,sides,value:sides}));s.player.fixer=[20];
 s.ai.gigs=[4,6,8,10].map((sides,i)=>({id:'a'+i,sides,value:1}));s.ai.fixer=[12,20];
 return {s,winner,loser,attackerId:s[turn].units[0].id,defenderId:s[other(turn)].units[0].id};
}
function inventory(s){
 for(const who of ['player','ai']){
  const p=s[who],cards=[...p.hand,...p.deck,...p.trash,...p.units,...p.units.flatMap(u=>u.gear||[])];
  assert.equal(cards.length,40);assert.equal(new Set(cards.map(c=>c.id)).size,40);
 }
}
function start(f){
 let s=good(C.begin(f.s,f.s.turn,f.attackerId,{kind:'unit',defenderId:f.defenderId}));
 if(E.pending(s))s=good(E.resolve(s,s.turn,{delta:0}));
 assert.equal(E.pending(s),null);return s;
}
// If both decks are empty, turn-player Dexter's Defeated draw loses before rival Satori.
// The old engine instead resolved Satori first, left Dexter alive and awarded the wrong winner.
for(const turn of ['player','ai']){
 const f=fixture(turn,false),s=start(f),frozen=JSON.stringify(s),r=C.end(s,other(turn));
 assert(r.ok);assert.equal(JSON.stringify(s),frozen);inventory(r.state);
 assert.equal(r.state.winner,other(turn),'turn-player pending effects resolve first');
 assert.equal(r.state[turn].units.length,0,'loser was defeated before either draw');
 assert(r.state[turn].trash.some(c=>c.id===f.attackerId));assert.equal(r.state[other(turn)].units.length,1);
 const defeat=r.events.findIndex(t=>t.startsWith('擊敗 ')),loss=r.events.findIndex(t=>/獲勝/.test(t));
 assert(defeat>=0&&loss>defeat);assert.equal(r.state.pendingAttack,null);assert.equal(r.state.pendingEffects.length,0);
}
// Turn-player Satori wins, but the losing Dexter still leaves the field before Satori's draw loss.
for(const turn of ['player','ai']){
 const f=fixture(turn,true),s=good(C.end(start(f),other(turn)));inventory(s);
 assert.equal(s.winner,other(turn));assert.equal(s[other(turn)].units.length,0);
 assert(s[other(turn)].trash.some(c=>c.id===f.defenderId));
}
// One/two actual Satori copies and multi-draw deck-out preserve physical fight results.
for(const turn of ['player','ai'])for(const winnerIsTurn of [false,true])for(const copies of [1,2]){
 const f=fixture(turn,winnerIsTurn,{copies,deckCounts:{player:3,ai:3}}),before={player:f.s.player.deck.length,ai:f.s.ai.deck.length};
 const r=C.end(start(f),other(turn)),s=good(r);inventory(s);
 assert.equal(s.finished,false);assert.equal(s[f.loser].units.length,0);
 assert.equal(before[f.winner]-s[f.winner].deck.length,copies);assert.equal(before[f.loser]-s[f.loser].deck.length,2);
 const defeat=r.events.findIndex(t=>t.startsWith('擊敗 ')),draw=r.events.findIndex(t=>/抽 1 張/.test(t));assert(defeat<draw);
 assert.equal(s.pendingAttack,null);assert.equal(E.pending(s),null);
}
// Two Satori draws with one card remaining lose on the second draw, after defeat.
for(const turn of ['player','ai'])for(const winnerIsTurn of [false,true]){
 const winner=winnerIsTurn?turn:other(turn),deckCounts={player:3,ai:3};deckCounts[winner]=1;
 const f=fixture(turn,winnerIsTurn,{copies:2,deckCounts}),r=C.end(start(f),other(turn)),s=good(r);inventory(s);
 assert.equal(s.winner,f.loser);assert.equal(s[f.winner].deck.length,0);assert.equal(s[f.winner].hand.length,1);
 assert.equal(s[f.loser].units.length,0);assert.equal(s.pendingAttack,null);assert.equal(E.pending(s),null);
}
// Ties have no winner: no Satori draw, both units and equipment leave together.
for(const turn of ['player','ai']){
 const f=fixture(turn,false,{tie:true,deckCounts:{player:3,ai:3}}),gearId=f.s[f.winner].units[0].gear[0].id,s=good(C.end(start(f),other(turn)));inventory(s);
 assert.equal(s.player.units.length+s.ai.units.length,0);assert.equal(s[f.winner].deck.length,3);
 assert.equal(s[f.loser].deck.length,1);assert.equal(s[f.winner].trash.filter(c=>c.id===gearId).length,1);
}
// Reboot prevents defeat, so Dexter never triggers; Satori still sees the fight winner.
for(const turn of ['player','ai']){
 const f=fixture(turn,false,{protectedLoser:true}),s=good(C.end(start(f),other(turn)));inventory(s);
 assert.equal(s.winner,turn);assert.equal(s[turn].units.length,1);assert.equal(s[turn].pendingRebootOptics,0);
}
// A player-controlled defensive T-Bug pauses after physical defeat, not before it.
{
 const f=fixture('ai',true,{deckCounts:{player:3,ai:3}}),p=f.s.player;
 const dex=p.units[0];p.trash.push(dex);const i=p.trash.findIndex(c=>c.name==='T-Bug: Amateur Philosopher');
 const [bug]=p.trash.splice(i,1);Object.assign(bug,{ready:false,lag:false,gear:[]});p.units=[bug];f.defenderId=bug.id;
 let s=good(C.end(start(f),'player'));inventory(s);assert.equal(s.player.units.length,0);assert.equal(E.pending(s).type,'peekResult');
 assert.equal(P.pass(s).ok,false);s=good(E.resolve(s,'player',{kind:'ack'}));s=good(E.resolve(s,'player',{}));
 assert.equal(E.pending(s),null);inventory(s);
}
console.log('PASS fight timing: both attack directions, APNAP draw-loss winner, physical defeats before triggers, multiple Satori, ties, Reboot and defensive T-Bug; real 40-card manifests conserved.');
