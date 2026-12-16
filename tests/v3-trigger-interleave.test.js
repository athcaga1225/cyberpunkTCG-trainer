'use strict';
const assert=require('node:assert/strict');
const M=require('../v3/starter-match');
const E=require('../v3/heist-effects');
const C=require('../v3/mirror-combat');
const {pool}=require('./v3-custom-ai-deck.cjs');
function fight(replace=false){
 const s=M.fresh('embracingPower');
 Object.assign(s,{phase:'main',step:'actions',turn:'player',overtime:true});
 const take=(p,name)=>{
  const i=p.deck.findIndex(c=>c.name===name);
  assert(i>=0,name);
  return p.deck.splice(i,1)[0];
 };
 const p=s.player,q=s.ai;
 const sword=()=>take(p,'Satori: Sword of Saburo');
 const attacker={...take(p,'Minotaur'),ready:true,gear:[sword(),sword()]};
 const defender={...take(q,'Field Operator'),ready:false,gear:[]};
 if(replace)defender.gear.push({...pool.get('024'),id:'transmitter'});
 p.units=[attacker];q.units=[defender];p.appetite=1;
 for(const [owner,prefix] of [[p,'p'],[q,'q']]){
  owner.fixer=[];owner.hand=[];
  owner.gigs=[4,6,8,10,12,20].map(sides=>({sides,value:1,id:prefix+sides}));
 }
 p.trash=p.deck.splice(0,p.deck.length-1);
 const begin=C.begin(s,'player',attacker.id,{kind:'unit',defenderId:defender.id});
 assert(begin.ok,begin.reason);
 const end=C.end(begin.state,'ai');
 assert(end.ok,end.reason);
 return end.state;
}
function choose(s,type){
 const e=E.pending(s);
 assert.equal(e.type,'order');
 const opt=E.options(s,e).find(c=>c.type===type);
 assert(opt,type);
 const r=E.resolve(s,'player',{effectId:opt.id});
 assert(r.ok,r.reason);
 return r.state;
}
// CR 10.13: both copies trigger separately. Drawing the last card is safe;
// stealing the seventh die before the second draw ends overtime immediately.
for(const replace of [false,true]){
 const s=fight(replace);
 assert.equal(s.ai.units.length,Number(replace));
 if(replace)assert(s.ai.trash.some(c=>c.id==='transmitter'));
 assert.equal(E.options(s,E.pending(s)).filter(c=>c.type==='draw').length,2);
 const one=choose(s,'draw');
 assert.equal(one.player.hand.length,1);
 assert.equal(one.finished,false);
 const loss=choose(one,'draw');
 assert.equal(loss.winner,'ai');
 assert.equal(loss.outcome.reason,'empty-deck');
 const steal=choose(one,'extraSteal');
 const win=E.resolve(steal,'player',{gigId:'q4'});
 assert(win.ok,win.reason);
 assert.equal(win.state.winner,'player');
 assert.equal(win.state.outcome.reason,'overtime-seven');
 assert.equal(win.state.pendingEffects.length,0);
 assert.equal(one.finished,false);
}
console.log('PASS independent Satori triggers, replacement and overtime ordering');
