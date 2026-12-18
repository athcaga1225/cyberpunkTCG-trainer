'use strict';
const assert=require('node:assert/strict');
const C=require('../v3/mirror-combat');
const {pool,deck}=require('./v3-custom-ai-deck.cjs');
const SM=require('../v3/starter-match');
const card=id=>({...pool.get(id),id,gear:[],ready:false});
function setup(attacker,...defenders){
 const s=SM.fresh('theHeist',{opponentDeck:deck});
 Object.assign(s,{turn:'ai',phase:'main',step:'actions'});
 s.ai.units=[{...card(attacker),ready:true}];
 s.player.units=defenders.map(card);
 return s;
}
function resolve(s,id){
 const before=JSON.stringify(s),plan=C.plan(s,'ai');
 assert.equal(plan?.target.defenderId,id);
 assert.equal(JSON.stringify(s),before);
 const attack=C.begin(s,'ai',plan.attackerId,plan.target);
 assert(attack.ok,attack.reason);
 const result=C.end(attack.state,'player');
 assert(result.ok,result.reason);
 assert(!result.state.player.units.some(u=>u.id===id));
 return result.state;
}
// Johnny wins against CORPO even at lower power. Only his first win readies him.
{
 const first=resolve(setup('011','114','022'),'022');
 assert(first.ai.units[0].ready);
 assert.equal(resolve(first,'114').ai.units[0].ready,false);
}
{
 const s=setup('022','011','114');
 assert.equal(C.plan(s,'ai').target.defenderId,'114');
 s.player.units.pop();
 assert.equal(C.plan(s,'ai'),null);
 s.ai.units[0].mustAttack='now';
 assert.equal(C.plan(s,'ai').target.defenderId,'011');
}
{
 const s=setup('011','022');
 s.ai.units[0].tempPowerModifier=-8;
 assert.equal(C.power(s.ai.units[0]),0);
 resolve(s,'022');
}
{
 const s=setup('088','022');
 assert.equal(C.plan(s,'ai'),null);
 s.ai.units.push(card('089'));
 resolve(s,'022');
}
{
 const s=setup("088","011");
 s.ai.legends=[{...require("../v3/heist-effects").legendSpecs.saburo,faceUp:true}];
 assert.equal(C.plan(s,"ai"),null,"forced loss overrides Saburo");
 s.player.units=[card("088")];
 s.ai.legends[0].faceUp=false;
 assert.equal(C.plan(s,"ai"),null);
 s.ai.legends[0].faceUp=true;
 resolve(s,"088");
}
{
 const s=setup("011");
 s.ai.units[0].stealPenalty=1;
 s.player.gigs=[{id:"die",value:1,sides:4}];
 assert.equal(C.plan(s,"ai"),null);
}
console.log('PASS custom AI forced wins, first-win ready, mandatory attack and attack aura');
