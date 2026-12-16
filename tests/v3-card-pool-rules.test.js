'use strict';
// Check printed data and trigger bindings. Resolution is exercised separately.
const assert=require('node:assert/strict');
const H=require('../v3/heist-practice');
const EP=require('../v3/embracing-practice');
const P=require('../v3/turn-practice');
const legends=[P.legendSpecs.viktor,P.legendSpecs.v,P.legendSpecs.jackie,...EP.legends];
const starters=require('../v3/retail-starters.json').cards;
const extra=require('../v3/battle-table/extra-cards');
const references=new Map(require('../v3/retail-official-verification.json').entries.map(c=>[c.name,c]));
// https://cyberpunktcg.com/cards/westbrook-netrunner
// Retail printing 5801d086-7e87-4645-95e2-68239230098d is absent from the older snapshot.
references.set('Westbrook Netrunner',{retailId:'127',cost:4,power:5,ram:2,
 officialRulesEnglish:"{Play} Until your next turn, rival Legends can't steal friendly Gigs with value less than their power."});
const checked=new Set();
function check(c,text){
 assert(!checked.has(c.name),c.name);
 checked.add(c.name);
 assert(text&& !c.unimplementedEffect&&!c.deferredEffect,c.name);
 if(text.startsWith('{Blocker}'))assert(c.blocker,c.name);
 if(text.startsWith('{Adrenaline}'))assert(c.adrenaline,c.name);
 if(c.type==='Legend'&&text.includes('{Go Solo}'))assert(c.goSolo,c.name);
 if(text.includes('{Attack}'))assert(c.attackEffect||c.abilityKey==='sombreron',c.name);
 if(text.includes('{Defeated}'))assert(c.defeatEffect||c.abilityKey==='relic',c.name);
 if(text.includes('{Quick}'))assert(c.quick||['river','guard','dum','overwatch','queen'].includes(c.abilityKey),c.name);
}
assert.equal(starters.length,40);
for(const ref of starters){
 const c=H.byName.get(ref.name)||EP.byName.get(ref.name)||legends.find(l=>l.name===ref.name);
 assert(c,ref.name);
 assert.deepEqual([c.type,c.color,c.cost,c.power],[ref.type,ref.color,ref.retailCost,ref.retailPower],ref.name);
 assert.equal(ref.officialRulesEnglish,ref.retailPrintedRulesEnglish,ref.name);
 check(c,ref.officialRulesEnglish);
}
for(const c of extra.values()){
 const ref=references.get(c.name);
 assert(ref,c.name);
 assert.equal(c.retailImageUrl.slice(-8,-5),ref.retailId.slice(0,3),c.name);
 for(const k of ['cost','power','ram','officialRulesEnglish'])assert.equal(c[k],ref[k],c.name+' '+k);
 check(c,ref.officialRulesEnglish);
}
assert.equal(checked.size,150);
console.log('PASS 150 distinct cards: Retail references, stats and keyword bindings');
