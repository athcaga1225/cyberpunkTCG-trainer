// Cross-card scenarios: two or more cards acting on each other.
// Each block sets up a small board, runs real engine commands and checks two things:
// the outcome the rules call for, and that no card was created or lost on the way.
'use strict';
const assert=require('node:assert/strict');
const extra=require('../v3/battle-table/extra-cards');
const P=require('../v3/turn-practice'),E=require('../v3/heist-effects'),C=require('../v3/mirror-combat');
const pool=[...extra.values()];
const byNo=no=>{const c=pool.find(c=>(c.retailImageUrl||'').split('/').pop().split('.')[0]===no);assert(c,'card '+no);return c;};
const card=(no,id,extraProps={})=>({...byNo(no),id,...extraProps});
const unitOn=(no,id,props={})=>card(no,id,{ready:true,lag:false,gear:[],...props});
const plain=(id,power,props={})=>({id,name:id,type:'Unit',cost:2,power,ready:true,lag:false,gear:[],...props});
const gearCard=(id,power=1)=>({id,name:'Gear '+id,type:'Gear',cost:1,power,gear:undefined});
const cash=n=>Array.from({length:n},(_,i)=>({kind:'eddie',id:'e'+i}));
let passed=0;

function fresh(){
  const s=require('../v3/starter-match').fresh();
  Object.assign(s,{turn:'player',phase:'main',step:'actions'});
  for(const side of ['player','ai']){const p=s[side];p.hand=[];p.deck=[];p.trash=[];p.units=[];p.gigs=[];p.eddies=[];}
  s.player.eddies=Array.from({length:10},(_,i)=>({id:'e'+i,ready:true}));
  s.player.deck=Array.from({length:8},(_,i)=>({id:'pd'+i,name:'Filler',type:'Program',cost:9}));
  s.ai.deck=Array.from({length:8},(_,i)=>({id:'ad'+i,name:'Filler',type:'Program',cost:9}));
  s.player.gigs=[{id:'pg',sides:6,value:3}];s.ai.gigs=[{id:'ag',sides:6,value:3}];
  return s;
}
// every card object a side owns, wherever it sits (gear counted on its host)
function inventory(s,side){
  const p=s[side],ids=[];
  for(const [k,v] of Object.entries(p)){
    if(!Array.isArray(v)||k==='gigs'||k==='fixer')continue;
    for(const c of v){if(!c||typeof c!=='object'||!c.id)continue;ids.push(c.id);for(const g of c.gear||[])ids.push(g.id);}
  }
  return ids.sort();
}
function conserved(before,after,label){
  for(const side of ['player','ai'])assert.deepEqual(inventory(after,side),inventory(before,side),label+': '+side+' cards changed');
}
function run(r,label){assert(r&&r.ok,label+': '+(r&&(r.reason||r.message)));return r.state;}
// resolve every pending choice by taking the first offered option
function settle(s,label,pick=(e,opts)=>opts[0]){
  for(let i=0;i<20&&E.pending(s);i++){
    const e=E.pending(s),opts=E.options(s,e);
    if(e.type==='order'){s=run(E.resolve(s,e.who,{effectId:s.pendingEffects.find(x=>x.who===e.who&&x.type!=='order').id}),label);continue;}
    const o=pick(e,opts);
    const choice=o?{unitId:o.id,id:o.id,cardId:o.id,gearId:o.id,side:o.side}:{skip:true};
    s=run(E.resolve(s,e.who,choice),label+' '+e.type);
  }
  assert(!E.pending(s),label+': still pending '+JSON.stringify(E.pending(s)?.type));
  return s;
}
const where=(s,side,id)=>{for(const [k,v] of Object.entries(s[side]))if(Array.isArray(v)){if(v.some(c=>c&&c.id===id))return k;if(v.some(c=>(c?.gear||[]).some(g=>g.id===id)))return k+'.gear';}return null;};
function scenario(name,fn){fn();passed++;console.log('PASS',name);}

scenario('equipped unit defeated by a Program: unit and its gear both go to the trash',()=>{
  let s=fresh();
  s.ai.units=[plain('rival',3,{ready:false,gear:[gearCard('g1',2)]})];
  s.player.hand=[card('105','wild')];
  const before=JSON.parse(JSON.stringify(s));
  s=settle(run(P.program(s,'wild',cash(byNo('105').cost),{}),'Wild in the Streets'),'Wild in the Streets');
  assert.equal(s.ai.units.length,0);
  assert.equal(where(s,'ai','rival'),'trash');assert.equal(where(s,'ai','g1'),'trash');
  conserved(before,s,'defeat equipped');
});

// Official gameplay guide: "When a Unit moves off the field (like to the trash or back to your hand),
// its attached Gear goes to the same area." https://cyberpunktcg.com/gameplay-guide
scenario('equipped unit bottom-decked: its gear goes to the deck bottom with it',()=>{
  let s=fresh();
  s.ai.units=[plain('low',1,{gear:[gearCard('g2',0)]}),plain('high',6)];
  s.player.hand=[card('133','les')];
  const before=JSON.parse(JSON.stringify(s));
  s=settle(run(P.program(s,'les',cash(byNo('133').cost),{}),'Les Élémens'),'Les Élémens');
  assert.equal(where(s,'ai','low'),'deck');assert(s.ai.deck.slice(0,2).some(c=>c.id==='low'),'unit sits at the bottom');
  assert.equal(where(s,'ai','g2'),'deck','gear follows its Unit');
  assert.equal(s.ai.deck.find(c=>c.id==='low').gear?.length||0,0,'no gear still attached inside the deck');
  assert.deepEqual(s.ai.units.map(u=>u.id),['high']);
  conserved(before,s,'bottom-deck equipped');
});

scenario('Unlikely Bond: both bottom-decked Units take their gear to the deck with them',()=>{
  let s=fresh();
  s.player.units=[plain('mine',2,{gear:[gearCard('g3',1)]})];
  s.ai.units=[plain('theirs',4,{ready:false,gear:[gearCard('g4',1)]})];
  s.player.hand=[card('140','bond')];
  const before=JSON.parse(JSON.stringify(s));
  s=settle(run(P.program(s,'bond',cash(byNo('140').cost),{}),'Unlikely Bond'),'Unlikely Bond');
  assert.equal(where(s,'player','mine'),'deck');assert.equal(where(s,'player','g3'),'deck');
  assert.equal(where(s,'ai','theirs'),'deck');assert.equal(where(s,'ai','g4'),'deck');
  assert.equal(s.player.units.length+s.ai.units.length,0);
  conserved(before,s,'bottom pair');
});

scenario('Metal Over Meat wipes every other Unit and all their gear, both sides',()=>{
  let s=fresh();
  s.player.units=[plain('ally',2,{gear:[gearCard('g5',1)]})];
  s.ai.units=[plain('r1',5,{gear:[gearCard('g6',2),gearCard('g7',1)]}),plain('r2',1)];
  s.player.hand=[card('041','smasher')];
  const before=JSON.parse(JSON.stringify(s));
  s=settle(run(P.play(s,'smasher',cash(byNo('041').cost),{}),'Metal Over Meat'),'Metal Over Meat');
  assert.deepEqual(s.player.units.map(u=>u.id),['smasher']);assert.equal(s.ai.units.length,0);
  for(const [side,id] of [['player','ally'],['player','g5'],['ai','r1'],['ai','g6'],['ai','g7'],['ai','r2']])assert.equal(where(s,side,id),'trash',id);
  conserved(before,s,'wipe');
});

scenario('Screw recovers a Unit that comes back clean and can be replayed',()=>{
  let s=fresh();
  s.player.trash=[plain('old',3,{ready:false,lag:true,attackPowerModifier:4,gear:[]})];
  s.player.units=[unitOn('018','screw',{ready:false})];
  s.player.hand=[card('105','wild')];
  const before=JSON.parse(JSON.stringify(s));
  s=settle(run(P.program(s,'wild',cash(byNo('105').cost),{}),'defeat Screw'),'Screw',(e,opts)=>opts.find(o=>o.id==='old')||opts[0]);
  assert.equal(where(s,'player','screw'),'trash');assert.equal(where(s,'player','old'),'hand');
  conserved(before,s,'recover');
  const back=s.player.hand.find(c=>c.id==='old');
  s=run(P.play(s,'old',cash(back.cost).map((x,i)=>({...x,id:s.player.eddies.filter(e=>e.ready)[i].id})),{}),'replay recovered');
  const u=s.player.units.find(u=>u.id==='old');
  assert(u,'recovered unit is on the field');
  assert.equal(u.gear.length,0);
  assert(!u.attackPowerModifier,'no attack bonus left over from its last life');
});

scenario('seven Gigs at the start of your turn wins; reaching seven mid-turn does not end the game',()=>{
  let s=fresh();
  // steal the seventh Gig in the middle of the turn
  s.player.gigs=Array.from({length:6},(_,i)=>({id:'g'+i,sides:6,value:2}));
  s.player.units=[plain('thief',5)];
  const a=run(C.begin(s,'player','thief',{kind:'gig'}),'attack Gigs');
  s=settle(run(C.end(settle(a,'attack triggers'),'ai',['ag']),'steal'),'after steal');
  assert.equal(s.player.gigs.length,7);
  assert(!s.finished,'holding seven during your own turn is not a win yet');
  E.beginTurn(s,'player',[]);
  assert(s.finished,'start of turn with seven Gigs ends the game');
  assert.equal(E.resultSummary(s).winner||s.outcome?.winner,'player');
});

scenario('a fight between two equipped Units sends the loser\'s gear to its owner\'s trash',()=>{
  let s=fresh();
  s.player.units=[plain('att',3,{gear:[gearCard('ga',3)]})];
  s.ai.units=[plain('def',4,{ready:false,gear:[gearCard('gd',1)]})];
  const before=JSON.parse(JSON.stringify(s));
  const a=run(C.begin(s,'player','att',{kind:'unit',defenderId:'def'}),'declare');
  s=settle(run(C.end(settle(a,'attack triggers'),'ai'),'resolve fight'),'after fight');
  assert.equal(where(s,'ai','def'),'trash');assert.equal(where(s,'ai','gd'),'trash');
  assert.equal(where(s,'player','att'),'units');assert.equal(where(s,'player','ga'),'units.gear');
  assert(!s.pendingAttack);
  conserved(before,s,'equipped fight');
});

scenario('Detonate on the attacker\'s gear during a fight flips the result',()=>{
  let s=fresh();s.turn='ai';
  s.ai.units=[plain('att',3,{gear:[gearCard('boost',2)]})];   // 5 with gear, 3 without
  s.player.units=[plain('def',4,{ready:false})];
  s.player.hand=[card('031','det')];
  const before=JSON.parse(JSON.stringify(s));
  const a=run(C.begin(s,'ai','att',{kind:'unit',defenderId:'def'}),'declare');
  let r=settle(run(C.react(settle(a,'triggers'),'player',{kind:'quick',cardId:'det',sources:cash(byNo('031').cost)}),'Detonate'),'Detonate',(e,opts)=>opts.find(o=>o.id==='boost')||opts[0]);
  r=settle(run(C.end(r,'player'),'fight'),'after fight');
  assert.equal(where(r,'ai','boost'),'trash');
  assert.equal(where(r,'ai','att'),'trash','attacker now loses 3 vs 4');
  assert.equal(where(r,'player','def'),'units');
  conserved(before,r,'detonate');
});

scenario('a Unit returned to hand at end of turn takes its gear to the hand',()=>{
  let s=fresh();
  s.player.units=[unitOn('120','kus',{gear:[gearCard('g8',1)]})];
  const before=JSON.parse(JSON.stringify(s));
  E.endTurn(s,'player');E.pump(s,[]);s=settle(s,'end of turn');
  assert.equal(where(s,'player','kus'),'hand');
  assert.equal(s.player.hand.find(c=>c.id==='kus').gear?.length||0,0,'no gear attached in hand');
  assert.equal(where(s,'player','g8'),'hand','gear follows its Unit');
  conserved(before,s,'return to hand');
});

console.log('PASS '+passed+' cross-card scenarios');
