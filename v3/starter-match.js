/* V3 starter matchup composition. Each preset owns its own card identities and
 * Legends; both use the existing bounded mirror-turn protocol. */
(function(root,factory){const node=typeof module!=='undefined'&&module.exports,api=factory(node?require('./heist-practice'):root.NCTV3Heist,node?require('./embracing-practice'):root.NCTV3Embracing);if(node)module.exports=api;if(root)root.NCTV3StarterMatch=api;})(typeof globalThis!=='undefined'?globalThis:this,(H,EP)=>{'use strict';
const presets={theHeist:H,embracingPower:EP},names={theHeist:'The Heist',embracingPower:'Embracing Power'};
// Same {legends, cards} format as the table builder. Resolve by name only:
// no powers, abilities or IDs from the submitted list enter the engine.
function customOpponent(s,deck,retail){
 const node=typeof module!=='undefined'&&module.exports;
 const extra=node?require('./battle-table/extra-cards'):globalThis.NCTExtraCards;
 const core=node?require('./battle-table/report-core'):globalThis.NCTReportCore;
 const P=node?require('./turn-practice'):globalThis.NCTV3TurnPractice;
 if(node)retail=Object.fromEntries(require('./retail-starters.json').cards.map(c=>[c.name,c]));
 const legends=[P.legendSpecs.viktor,P.legendSpecs.v,P.legendSpecs.jackie,...EP.legends,...[...extra.values()].filter(c=>c.isLegend)];
 const spec=name=>H.byName.get(name)||EP.byName.get(name)||(!extra.get(name)?.isLegend&&extra.get(name));
 if(!Array.isArray(deck.legends)||deck.legends.length!==3||deck.legends.some(n=>typeof n!=='string')||
    new Set(deck.legends.map(n=>n.split(':')[0])).size!==3||!deck.cards)throw Error('AI 需要三張不同角色的傳奇卡及主牌組');
 const cap=new Map();
 function stats(c){
  const data=extra.get(c.name)||retail?.[c.name],ram=data?.ram??data?.retailRam;
  if(!Number.isInteger(ram))throw Error('缺少 RAM 資料：'+c.name);
  return {color:data.color,ram};
 }
 for(const name of deck.legends){
  const l=legends.find(c=>c.name===name);if(!l)throw Error('未知傳奇：'+name);
  const {color,ram}=stats(l);cap.set(color,(cap.get(color)||0)+ram);
 }
 for(const [name,count] of Object.entries(deck.cards)){
  const c=spec(name);if(!c)throw Error('未知主牌：'+name);
  const {color,ram}=stats(c);
  if(count&&(!cap.has(color)||ram>cap.get(color)))throw Error('顏色或 RAM 超出上限：'+name);
 }
 core.applyCustom(s,deck,spec,legends,retail||{},'ai');
 s.ai.practiceBot.customDeck={legends:deck.legends.slice(),cards:{...deck.cards}};
 s.ai.practiceBot.strategy='active';
 return s;
}
function fresh(deckKey='theHeist',opts={}){
 if(opts.opponentDeck&&(opts.scenario&&opts.scenario!=='random'||opts.opponentDeckKey&&opts.opponentDeckKey!=='custom'))throw Error('自訂對手需使用隨機開局且不可同時指定起始牌組');
 const opponentDeckKey=opts.opponentDeck?'theHeist':opts.opponentDeckKey||deckKey,scenario=opts.scenario||'random';
 if(!Object.hasOwn(presets,deckKey)||!Object.hasOwn(presets,opponentDeckKey))throw Error('Unknown starter deck');
 if(opts.aiMode&&opts.aiMode!=='mirror')throw Error('Starter matchups require automatic opponent mode');
 if(deckKey!==opponentDeckKey&&scenario!=='random')throw Error('Cross-deck matches require random opening');
 const s=presets[deckKey].fresh(scenario,{...opts,aiMode:'mirror',preGame:true});
 if(deckKey!==opponentDeckKey)s.ai=presets[opponentDeckKey].fresh('random',{...opts,aiMode:'mirror',preGame:true}).ai;
 s.deckKey=deckKey;s.opponentDeckKey=opponentDeckKey;
 return opts.opponentDeck?customOpponent(s,opts.opponentDeck,opts.retail):s;
}
return {fresh,names};});
