'use strict';
const assert = require('node:assert/strict');
const M = require('../v3/starter-match');
const H = require('../v3/heist-practice');
const EP = require('../v3/embracing-practice');
const P = require('../v3/turn-practice');
const E = require('../v3/heist-effects');
const good = r => { assert(r.ok, r.reason); return r.state; };
const card = (D, name, id) => ({...D.byName.get(name), id});
const cash = n => Array.from({length:n}, (_,i) => ({kind:'eddie', id:'cash-'+i}));
function fresh(deck='theHeist') {
 const s=M.fresh(deck);s.turn='player';s.phase='main';s.step='actions';s.round=5;s.opening.resolved=true;
 s.player.hand=[];s.ai.hand=[];s.player.units=[];s.ai.units=[];
 s.player.eddies=Array.from({length:7}, (_,i)=>({id:'cash-'+i,ready:true}));
 s.player.gigs=[{id:'a',sides:4,value:1},{id:'b',sides:6,value:1},{id:'c',sides:8,value:3}];
 s.ai.gigs=[{id:'r',sides:4,value:1}];
 return s;
}
function faceplatePayment(s,cost) {
 const l=s.player.legends[0];l.faceUp=true;l.ready=true;l.gear=[card(H,'Zetatech Faceplate','face')];
 return [{kind:'legend',id:l.id},...cash(cost-1)];
}
function choose(s,source) {
 assert.equal(E.pending(s).type,'order');
 const e=E.options(s,E.pending(s)).find(e=>e.source===source);assert(e);
 return good(P.resolveEffect(s,{effectId:e.id}));
}

// The original controlled-card and isolated timing probes must all stay fixed.
const audit=require('../scripts/audit-v3-starter-abilities.cjs').runAudit();
assert.equal(audit.probes.length,11);assert(audit.probes.every(p=>p.conforms));

// Different legal orders really produce different draw outcomes.
for(const faceFirst of [true,false]) {
 let s=fresh();s.player.hand=[card(H,'Dexter DeShawn: One Last Chance','dex')];
 const payment=faceplatePayment(s,3),before=s.player.deck.length;
 s=good(P.play(s,'dex',payment));assert.equal(s.player.gigs[0].value,1);
 const frozen=JSON.stringify(s);assert.equal(P.resolveEffect(s,{effectId:'missing'}).ok,false);assert.equal(JSON.stringify(s),frozen);
 s=choose(s,faceFirst?'Zetatech Faceplate':'Dexter DeShawn: One Last Chance');
 s=good(P.resolveEffect(s,{side:'player',gigId:faceFirst?'a':'b',delta:1}));
 s=good(P.resolveEffect(s,{side:'player',gigId:faceFirst?'b':'a',delta:1}));
 assert.equal(before-s.player.deck.length,faceFirst?1:0);
 assert.equal(E.pending(s),null);assert.equal(s.player.eddies.filter(e=>!e.ready).length,2);
}
for(const faceFirst of [true,false]) {
 let s=fresh();s.player.hand=[card(H,'Heywood Ripperdoc','hey')];
 s.player.gigs.forEach(g=>g.value=1);
 s.ai.units=[{...card(H,'Psycho Squad','host'),ready:true,gear:[card(H,"Dying Night: V's Pistol",'gear')]}];
 const payment=faceplatePayment(s,6),before=s.player.deck.length;
 s=good(P.play(s,'hey',payment));assert.equal(s.ai.units[0].gear.length,1);
 s=choose(s,faceFirst?'Zetatech Faceplate':'Heywood Ripperdoc');
 const adjust={side:'player',gigId:'a',delta:1},defeat={side:'ai',gearId:'gear'};
 s=good(P.resolveEffect(s,faceFirst?adjust:defeat));s=good(P.resolveEffect(s,faceFirst?defeat:adjust));
 assert.equal(before-s.player.deck.length,faceFirst?1:0);
 assert.equal(s.ai.trash.filter(c=>c.id==='gear').length,1);
 assert.equal(s.ai.units[0].gear.length,0);
}

// Offduty enters Ready; its own Play ability spends it, even without a rival.
for(const rival of [true,false]) {
 let s=fresh();s.player.hand=[card(H,'Offduty Malfini','off')];
 if(rival)s.ai.units=[{...card(H,'Psycho Squad','victim'),ready:true,gear:[]}];
 const payment=faceplatePayment(s,4);s=good(P.play(s,'off',payment));
 assert(s.player.units[0].ready);s=choose(s,'Offduty Malfini');
 if(rival){assert(s.ai.units[0].ready);s=good(P.resolveEffect(s,{unitId:'victim'}));assert.equal(s.ai.units[0].ready,false);}
 assert.equal(s.player.units[0].ready,false);assert.equal(E.pending(s).source,'Zetatech Faceplate');
}

// Each Program stays outside ordinary zones through choices, then reaches Trash once.
for(const [name,cost,choice] of [
 ['Industrial Assembly',1,{delta:0}],['Over the Edge',3,{side:'ai',unitId:'target'}],
 ['Corporate Surveillance',2,{unitId:'target'}],['Shattered Memories',4,{draw:false}]
]) {
 let s=fresh('embracingPower');s.player.hand=[card(EP,name,'program')];
 s.player.gigs=[{id:'d20',sides:20,value:12}];
 s.ai.units=[{...card(EP,'Field Operator','target'),ready:true,gear:[]}];
 s=good(P.program(s,'program',cash(cost)));
 assert.equal(s.resolvingPrograms.length,1);assert.equal(s.resolvingPrograms[0].card.id,'program');
 assert(!s.player.hand.some(c=>c.id==='program'));assert(!(s.player.trash||[]).some(c=>c.id==='program'));
 const frozen=JSON.stringify(s);assert.equal(P.pass(s).ok,false);assert.equal(JSON.stringify(s),frozen);
 s=good(P.resolveEffect(s,choice));
 assert.equal(s.resolvingPrograms.length,0);assert.equal(s.player.trash.filter(c=>c.id==='program').length,1);
 assert.equal(E.pending(s),null);
}
// No target still completes; a mid-resolution deck-out preserves the card exactly once.
for(const empty of [true,false]) {
 let s=fresh('embracingPower');s.player.hand=[card(EP,'Industrial Assembly','program')];
 s.player.gigs=[{id:'d8',sides:8,value:8}];if(empty)s.player.deck=[];
 s=good(P.program(s,'program',cash(1)));s=good(P.resolveEffect(s,{delta:0}));
 assert.equal(s.finished,empty);assert.equal(s.player.trash.filter(c=>c.id==='program').length,1);
 assert.equal(s.resolvingPrograms.length,0);assert.equal(E.pending(s),null);
}
let s=fresh('embracingPower');s.player.hand=[card(EP,'Over the Edge','program')];
s=good(P.program(s,'program',cash(3)));assert.equal(E.pending(s),null);assert.equal(s.player.trash.filter(c=>c.id==='program').length,1);

// Program completion precedes a new spend trigger controlled by the rival.
s=fresh('embracingPower');s.player.hand=[card(EP,'Corporate Surveillance','watch')];
s.ai.units=[{...card(H,'Psycho Squad','host'),ready:true,gear:[card(H,'Tetratronic Rippler','rip')]}];
s.ai.units[0].cost=4;s.ai.deck=[card(H,'Floor It','top')];
s=good(P.program(s,'watch',cash(2)));s=good(P.resolveEffect(s,{unitId:'host'}));
assert.equal(s.player.trash.filter(c=>c.id==='watch').length,1);assert.equal(s.resolvingPrograms.length,0);

// Conditions are checked in both directions at resolution, including Null Cred.
// A payment-triggered Faceplate can also change Minotaur's condition before Play resolves.
for(const faceFirst of [true,false]) {
 s=fresh('embracingPower');s.player.hand=[card(EP,'Minotaur','min')];
 s.player.gigs=[{id:'a',sides:6,value:4}];s.ai.gigs=[{id:'r',sides:6,value:4}];
 s.ai.units=[{...card(EP,'Field Operator','target'),ready:true,gear:[]}];
 const payment=faceplatePayment(s,7);s=good(P.play(s,'min',payment));
 s=choose(s,faceFirst?'Zetatech Faceplate':'Minotaur');
 s=good(P.resolveEffect(s,{side:'player',gigId:'a',delta:1}));
 if(faceFirst){assert.equal(E.pending(s).source,'Minotaur');s=good(P.resolveEffect(s,{side:'ai',unitId:'target'}));}
 assert.equal(s.ai.units.length,faceFirst?0:1);assert.equal(E.pending(s),null);
}
for(const [start,end,draw] of [[4,3,0],[3,4,1],[4,null,0]]) {
 s=fresh('embracingPower');s.player.gigs=[{id:'a',sides:6,value:start}];const n=s.player.deck.length;
 E.onPlay(s,'player',card(EP,'Field Operator','field'));
 s.player.gigs=end===null?[]:[{id:'a',sides:6,value:end}];E.pump(s);assert.equal(n-s.player.deck.length,draw);
}
console.log('PASS starter timing: 11 original probes, both Play orders, immutable invalid choices, Offduty spend timing, Program zones/completion/deck-out and resolution-time conditions.');
