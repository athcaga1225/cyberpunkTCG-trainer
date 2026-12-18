'use strict';
const assert=require('node:assert/strict');
const {pool}=require('./v3-custom-ai-deck.cjs');
const M=require('../v3/starter-match'),P=require('../v3/turn-practice');
const E=require('../v3/heist-effects'),C=require('../v3/mirror-combat');
const card=(n,id=n)=>({...pool.get(n),id,ready:true,gear:[]});
function ok(r){assert(r.ok,r.reason);return r.state;}
function board(shields){
 const s=M.fresh();
 Object.assign(s,{phase:'main',step:'actions',turn:'player'});
 Object.assign(s.player,{
  legends:[],hand:[card('067','a'),card('067','b')],
  eddies:Array.from({length:6},(_,i)=>({id:String(i),ready:true})),
  units:[{...card('052'),gear:Array.from({length:shields},(_,i)=>card('024','g'+i))}]
 });
 Object.assign(s.ai,{hand:[],legends:[],units:[{...card('052','rival'),ready:false}],gigs:[{id:'d',sides:6,value:2}]});
 return s;
}
function cast(s){
 const p=s.player,sources=p.eddies.filter(e=>e.ready).slice(0,3).map(e=>({id:e.id,kind:'eddie'}));
 const n=ok(P.program(s,p.hand[0].id,sources));
 assert.equal(E.pending(n).type,'cyber');
 assert(!P.resolveEffect(n,{side:'ai',unitId:'rival'}).ok);
 return ok(P.resolveEffect(n,{side:'player',unitId:'052'}));
}
function attack(s,kind){
 const target=kind==='gig'?{kind}:{kind,defenderId:'rival'};
 return ok(P.reactAttack(s,'052',target));
}
// Each copy creates its own delayed defeat. One transmitter replaces one defeat.
for(const kind of ['unit','gig'])for(const shields of [1,2]){
 const boosted=cast(cast(board(shields)));
 assert.equal(C.power(boosted.player.units[0]),8+7*shields);
 const fought=attack(boosted,kind);
 const end=ok(P.pass(fought));
 assert.equal(end.player.units.length,shields===1?0:1,kind+' shields='+shields);
 assert.equal(end.player.trash.filter(c=>c.name===pool.get('024').name).length,shields);
 assert.equal(end.player.trash.filter(c=>c.name===pool.get('067').name).length,2);
 assert.equal(E.pending(end),null);
 if(shields===2)assert.equal(C.power(end.player.units[0]),8);
}
// A later copy cannot look back at a past fight.
const late=ok(P.pass(cast(attack(cast(board(2)),'unit'))));
assert.equal(late.player.units[0].gear.length,1);
assert.equal(ok(P.pass(cast(cast(board(2))))).player.units[0].gear.length,2);
// A fully prevented theft never satisfies the delayed condition.
{
 const s=cast(cast(board(1)));
 s.ai.units=[card('042')];
 s.ai.hand=[card('069')];
 const defended=attack(s,'gig');
 assert.equal(defended.ai.gigs.length,1);
 assert.equal(defended.ai.hand.length,0);
 assert.equal(ok(P.pass(defended)).player.units[0].gear.length,1);
}
// After the mandatory Gear replacement Jackie may replace the second defeat.
{
 const s=attack(cast(cast(board(1))),'unit');
 s.player.legends=[{...card('073'),faceUp:true}];
 s.player.eddies.push({id:'extra',ready:true});
 const pending=ok(P.pass(s));
 assert.equal(E.pending(pending).mode,'save');
 assert.equal(pending.player.units[0].gear.length,0);
 const saved=ok(P.resolveEffect(pending,{id:'0'}));
 assert.equal(saved.player.units.length,1);
 assert.equal(saved.player.removed[0].id,'073');
 assert(!saved.player.units[0].cyberDoomCount);
 assert.equal(ok(P.resolveEffect(pending,{skip:true})).player.units.length,0);
}
console.log('PASS Cyberpsychosis timing and independent Deadman replacements');
