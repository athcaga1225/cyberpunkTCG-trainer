'use strict';
const {pool}=require('./v3-custom-ai-deck.cjs');
const SM=require('../v3/starter-match');
function build(legends,ids){
 const names=ids.split(' ').map(id=>pool.get(id).name);
 return {legends:legends.split(' ').map(id=>pool.get(id).name),
  cards:Object.fromEntries(names.map((name,i)=>[name,i===13?1:3]))};
}
// Equipment removal, blockers, high-power attacks and defensive programs.
const defense=build('002 072 108','006 012 021 018 091 086 094 096 103 102 031 125 129 115');
// Cyberware discount, draw abilities and die adjustment.
const discount=build('002 038 108','006 012 021 018 031 057 052 048 050 115 125 129 067 122');
module.exports=seed=>SM.fresh('theHeist',{opponentDeck:Math.floor((seed-1)/4)%2?discount:defense});
