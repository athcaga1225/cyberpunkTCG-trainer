/* The Heist verified effects, based on official card text and rules 4.4, 4.12,
 * 9.5-9.6, 10, 11.11, 11.25. Deck TOP is the array's last element.
 * Verified spend transitions enqueue effects; searches never count as draws.
 */
(function(root,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;if(root)root.NCTV3Effects=api;})(typeof globalThis!=='undefined'?globalThis:this,()=>{
 'use strict';
 const copy=s=>JSON.parse(JSON.stringify(s)),other=w=>w==='player'?'ai':'player';
 const fail=reason=>({ok:false,reason}),ok=(state,events)=>({ok:true,state,events});
 const legendSpecs={
  hanako:{name:'Hanako Arasaka: Daughter of the Emperor',legendEffect:'hanako'},
  dexterGrid:{name:'Dexter DeShawn: Off the Grid',legendEffect:'dexter-grid'},
  royce:{name:'Royce: Psycho on the Edge',legendEffect:'royce'},
  muamar:{name:'Muamar Reyes: El Capitán',legendEffect:'muamar'},
  rogue:{name:'Rogue Amendiares: Preem Solo',legendEffect:'rogue'},
  padre:{name:'Padre: Man of the Cross',legendEffect:'padre'},
  judy:{name:'Judy Álvarez: Braindance Maestro',legendEffect:'judy'},
  wakako:{name:'Wakako Okada: Peace and Harmony',legendEffect:'wakako'},
  smasher:{name:'Adam Smasher: Ender of Legends',legendEffect:'smasher'},
  streetkid:{name:'V: Streetkid',legendEffect:'streetkid'},
  sasha:{name:"Sasha Yakovleva: Won't Let You Down",legendEffect:'sasha'},
  viktor:{name:'Viktor Vektor: Sit Down and Relax',type:'Legend',color:'Yellow',cost:null,power:null,sellTag:true,legendEffect:'viktor'},
  v:{name:'V: Corporate Exile',type:'Legend',color:'Blue',cost:5,power:8,sellTag:true,legendEffect:'v',tags:['CORPO','MERC'],goSolo:true},
  jackie:{name:'Jackie Welles: Pour One Out For Me',type:'Legend',color:'Blue',cost:null,power:null,sellTag:true,legendEffect:'jackie',tags:['MERC']}
 };
 Object.assign(legendSpecs,{
 goro:{name:'Goro Takemura: Hands Unclean',type:'Legend',color:'Green',cost:5,power:7,sellTag:true,legendEffect:'goro-legend',goSolo:true,blocker:true,tags:['ARASAKA','CORPO']},
 yorinobu:{name:'Yorinobu Arasaka: Embracing Destruction',type:'Legend',color:'Red',cost:null,power:null,sellTag:true,legendEffect:'yorinobu',tags:['ARASAKA','CORPO']},
 saburo:{name:'Saburo Arasaka: Stubborn Patriarch',type:'Legend',color:'Green',cost:null,power:null,sellTag:true,legendEffect:'saburo',tags:['ARASAKA','CORPO']}
 });
 const active=s=>s.ai?.practiceBot?.kind==='mirror-the-heist';
 const pending=s=>s.pendingEffects?.[0]||null;
 const cred=(s,w)=>s[w].gigs.length?s[w].gigs.reduce((n,g)=>n+g.value,0):-Infinity;
 const knownLegend=l=>Object.values(legendSpecs).some(spec=>spec.name===l.name&&spec.legendEffect===l.legendEffect);
 const resultReasons={
  'seven-at-start':'回合開始時持有至少 7 顆委託骰',
  'overtime-seven':'Overtime 中持有至少 7 顆委託骰',
  'empty-deck':'必須抽牌時牌庫已空',
  'concede':'玩家認輸'
 };
 function resultSummary(s){
  const winner=s.winner??(s.loser?other(s.loser):null);
  return {title:s.outcome?.kind==='draw'?'平手':winner==='player'?'我方獲勝':winner==='ai'?'對手獲勝':'本局已結束',reason:resultReasons[s.outcome?.reason]||'練習已結束'};
 }
 function finish(s,winner,reason,events=[]){
  if(s.finished)return s;
  // Preserve card accounting if a draw loss interrupts a resolving Program.
  for(const entry of s.resolvingPrograms||[])(s[entry.who].trash??=[]).push(entry.card);
  s.resolvingPrograms=[];
  s.finished=true;s.winner=winner;s.loser=winner?other(winner):null;
  s.outcome={kind:winner?'win':'draw',winner:s.winner,loser:s.loser,reason};
  s.phase='finished';s.step='result';s.pendingEffects=[];s.pendingAttack=null;for(const who of ['player','ai'])for(const u of s[who].units)delete u.attackPowerModifier;
  delete s.effectsOwner;delete s.afterEffects;delete s.opponentNotes;delete s.opponentMainStep;
  const info=resultSummary(s);events.push(info.title+'：'+info.reason);return s;
 }
 function checkVictory(s,startSide=null,events=[]){
  if(s.finished)return true;
  if(s.phase==='pregame')return false;
  const overtime=active(s)&&s.overtime;
  const winners=(overtime?['player','ai']:startSide?[startSide]:[]).filter(w=>s[w].gigs.length>=7);
  if(winners.length)finish(s,winners.length===2?null:winners[0],overtime?'overtime-seven':'seven-at-start',events);
  return s.finished;
 }
 function pairCount(p){
  const unmatched=new Set();let pairs=0;
  for(const {value} of p.gigs){
   if(unmatched.delete(value))pairs++;
   else unmatched.add(value);
  }
  return pairs;
 }
 function beginTurn(s,who,events=[]){
  if(s.finished)return;
  for(const side of ['player','ai'])for(const u of s[side].units)if(u.attackLockedBy===who)delete u.attackLockedBy;
  for(const u of [...s[who].units,...s[who].legends])if(u.ownGearBonus)u.gearBonusActive=true;
  for(const u of s[other(who)].units)if(u.readyLockedBy===who)delete u.readyLockedBy;
  delete s[who].chromeProtection;
  s.turnStart={who,bothFixersEmpty:['player','ai'].every(w=>s[w].fixer.length===0),completed:false};
  checkVictory(s,who,events);
  for(const l of s[who].legends)if(l.faceUp&&l.legendEffect==='hanako')draw(s,who,pairCount(s[who]),events);
 }
 function completeTurn(s,events=[]){
  const began=s.turnStart;
  if(!active(s)||s.finished||!began||began.completed||began.who!==s.turn)return;
  began.completed=true;
  s.emptyStartStreak=began.bothFixersEmpty?(s.emptyStartStreak||0)+1:0;
  if(!s.overtime&&s.emptyStartStreak>=2){s.overtime=true;events.push('連續兩個回合開始時雙方合事佬區皆為空；Overtime 開始，持有 7 顆骰立即獲勝');}
  checkVictory(s,null,events);
 }
 function queueEquipmentProgram(s,who,card){
  queue(s,who,card.programEffect==='detonate'?'defeatGear':'cyber',{source:card.name,resolving:true,detonate:card.programEffect==='detonate'});
 }
 function rivalGigChange(s,owner){
  for(const u of s[owner].units)if(u.recoverOnGig)queue(s,owner,'recoverAny',{source:u.name});
 }
 function queue(s,who,type,detail={}){if(s.finished)return;s.effectSeq=(s.effectSeq||0)+1;(s.pendingEffects??=[]).push({id:'effect-'+s.effectSeq,who,type,...detail});}
 function draw(s,who,n,events){
  for(let i=0;i<n&&!s.finished;i++){
   if(!s[who].deck.length){finish(s,other(who),'empty-deck',events);break;}
   s[who].hand.push(s[who].deck.pop());events.push((who==='player'?'我方':'對手')+'抽 1 張');
  }
 }
 function reveal(s,who,id,events){
  const l=s[who].legends.find(l=>l.id===id&&!l.faceUp);
  if(!l||s[who].calledThisTurn||!knownLegend(l))return false;
  l.faceUp=true;l.knownToOwner=true;s[who].calledThisTurn=true;events.push('呼叫傳奇：'+l.name+'（保留原就緒／橫置狀態）');
  if(l.callMode)queue(s,who,'callChoice',{source:l.name,mode:l.callMode});
  if(l.ownGearBonus&&s.turn===who)l.gearBonusActive=true;
  if(l.legendEffect==='saburo'&&s.pendingAttack?.attackingSide===who){const attacker=s[who].units.find(u=>u.id===s.pendingAttack.attackerId);if((attacker?.tags||[]).includes('ARASAKA'))attacker.attackPowerModifier=(attacker.attackPowerModifier||0)+1;}
  if(l.legendEffect==='streetkid')queue(s,who,'trashPick',{source:l.name,pickType:'Program',trashTag:'BRAINDANCE'});
  if(l.legendEffect==='viktor')queue(s,who,'search',{source:l.name});
  return true;
 }
 function onPlay(s,who,card){
  if(!active(s))return;
  if(card.entryEffect==='lock-ready'&&cred(s,who)%2===0)queue(s,who,'legendTarget',{source:card.name,mode:'lockReady'});
  if(card.entryEffect==='pair-spend'&&pairCount(s[who]))queue(s,who,'spendGroup',{source:card.name,max:pairCount(s[who])});
  if(card.entryEffect==='wipe-others')queue(s,who,'wipeOthers',{unitId:card.id,source:card.name});
  if(card.ownGearBonus&&s.turn===who){
   const u=s[who].units.find(u=>u.id===card.id);if(u)u.gearBonusActive=true;
  }
  if(card.entryEffect==="draw-two")queue(s,who,"draw",{source:card.name,count:2});
  if(card.entryEffect==='defeat-any')queue(s,who,'defeatUnit',{source:card.name,targetSides:[other(who)],anyPower:true});
  if(card.entryEffect==='defeat-cheap')queue(s,who,'defeatUnit',{source:card.name,targetSides:[other(who)],costMax:2});
  if(card.entryEffect==='trade-gear')queue(s,who,'tradeGear',{source:card.name});
  if(card.entryEffect==='gig-search')queue(s,who,'selectTop',{source:card.name,depth:4,min:0,max:4,matchGig:true});
  if(card.entryEffect==='discard-two-bottom')queue(s,who,'discardPrograms',{source:card.name,count:2});
  if(card.entryEffect==='discard-bottom')queue(s,who,'discardPrograms',{source:card.name,count:1});
  if(card.entryEffect==='defeat-small')queue(s,who,'defeatUnit',{source:card.name,targetSides:[other(who)],scaleByCred:true});
  if(card.entryEffect==='free-call')queue(s,who,'freeCall',{source:card.name});
  if(card.entryEffect==='give-adrenaline')queue(s,who,'grantSpeed',{source:card.name,unitId:card.id});
  if(card.entryEffect==='trash-program')queue(s,who,'trashPick',{source:card.name,pickType:'Program'});
  if(card.entryEffect==='boost-friendly')queue(s,who,'boostFriendly',{source:card.name});
  if(card.entryEffect==='chrome')queue(s,who,'chrome',{source:card.name});
  if(card.entryEffect==='even-draw')queue(s,who,'evenDraw',{source:card.name});
  if(card.entryEffect==='minotaur')queue(s,who,'defeatUnit',{source:card.name,powerMax:5,targetSides:[other(who)],higherCred:true});
  if(card.entryEffect==='swap')queue(s,who,'swapGigs',{source:card.name});
  if(card.color!=='Blue'||!['Unit','Gear','Legend'].includes(card.type))return;
  const first=!s[who].bluePlayedThisTurn;s[who].bluePlayedThisTurn=true;
  if(first&&s[who].legends.some(l=>l.faceUp&&l.legendEffect==='jackie'))queue(s,who,'adjust',{source:'Jackie Welles',min:-2,max:0,friendlyOnly:true,drawOnMin:true});
 }
 function programPlayed(s,who,card){
  const p=s[who];p.playedProgram=true;
  if((card.tags||[]).some(t=>t.toUpperCase()==='BRAINDANCE')||card.name==="Afterparty at Lizzie's"){
   for(const l of p.legends)if(l.faceUp&&l.legendEffect==='judy')queue(s,who,'legendTarget',{source:l.name,mode:'judy'});
  }
 }
 function onSteal(s,who,attacker,stolen){
  if(!stolen.length)return;
  if(attacker.cyberBoost)attacker.cyberDoom=true;
  const p=s[who],rival=other(who);
  if(!attacker.stoleGigThisTurn)for(const g of attacker.gear||[]){
   if(g.extraSteal)queue(s,who,'extraSteal',{source:g.name,unitId:attacker.id});
  }
  attacker.stoleGigThisTurn=true;
  const rogue=attacker.type==='Legend'&&[...p.legends,...p.units].find(l=>l.faceUp&&l.legendEffect==='rogue');
  for(const die of stolen){
   if(rogue)queue(s,die.value%2?rival:who,die.value%2?'discard':'draw',{source:rogue.name,count:1});
   if(die.sides===6)for(const u of p.units)if(u.friendlyD6Boost)queue(s,who,'adjust',{source:u.name,min:0,max:6});
   if(attacker.boostStolen)queue(s,who,'adjust',{source:attacker.name,min:0,max:5,friendlyOnly:true,onlyDie:die.id});
   if(attacker.readyOnStealMatch)queue(s,who,'readyMatch',{source:attacker.name,unitId:attacker.id,value:die.value});
   if(attacker.equippedStealDiscard&&attacker.gear?.length)queue(s,rival,'discard',{source:attacker.name});
  }
 }
 function spend(s,who,u){
  if(!u.ready)return false;
  u.ready=false;
  if(active(s)&&u.faceUp&&u.type==='Legend'){
   if(u.spendGig){
    const exact=u.spendGig===1;
    queue(s,who,'adjust',{source:u.name,min:exact?-1:Math.min(0,u.spendGig),max:Math.max(0,u.spendGig),exact});
   }
   if(u.spendSwap)queue(s,who,'swapGigs',{source:u.name,mandatory:true});
   if(u.spendCopy)queue(s,who,'copyGig',{source:u.name,cross:true});
   if(u.legendEffect==='judy')queue(s,who,'judyTrash',{source:u.name});
  }
  if(active(s)&&u.spendEffect==='first-loot'&&!u.lootedThisTurn){
   u.lootedThisTurn=true;queue(s,who,'loot',{source:u.name});
  }
  if(active(s)&&u.spendEffect==='draw-two-at-eight'&&s[who].gigs.some(g=>g.value>=8))
   queue(s,who,'draw',{source:u.name,count:2});
  if(active(s))for(const g of u.gear||[]){
   if(g.spendEffect==="draw-one")queue(s,who,"draw",{source:g.name,count:1});
   if(g.spendEffect==='faceplate')queue(s,who,'adjust',{source:g.name,min:-1,max:1,drawOnDistinct:3});
   if(g.spendEffect==='rippler')queue(s,who,'rippler',{source:g.name});
   if(g.spendEffect==='radioport')queue(s,who,'radioport',{source:g.name});
  }
  return true;
 }
 function attack(s,who,u){
  if(!active(s))return;
  if((u.tags||[]).includes('ARASAKA')){const first=!s[who].arasakaAttackedThisTurn;s[who].arasakaAttackedThisTurn=true;if(first&&s[who].legends.some(l=>l.faceUp&&l.legendEffect==='yorinobu'))queue(s,who,'yorinobu',{source:'Yorinobu Arasaka'});}
  if(u.attackEffect==='discard-legends')queue(s,who,'discard',{source:u.name,drawLegends:true});
  if(u.attackEffect==='ready-merc'&&pairCount(s[who]))queue(s,who,'readyUnits',{source:u.name,merc:true,max:2});
  if(u.attackEffect==='reveal-power')queue(s,who,'revealPower',{source:u.name,unitId:u.id});
  if(u.attackEffect==='discard-bottom')queue(s,who,'discardPrograms',{source:u.name,count:1});
  if(u.attackEffect==='even-power')queue(s,who,'evenPower',{source:u.name,unitId:u.id});
  if(u.attackEffect==='gear-search')queue(s,who,'gearSearch',{source:u.name});
  if(u.attackEffect==='goro')queue(s,who,'goroAttack',{source:u.name,unitId:u.id});
  if(u.attackEffect==='swordwise')queue(s,who,'swordwise',{source:u.name,unitId:u.id});
  if(u.attackEffect==='evelyn')queue(s,who,'evelyn',{source:u.name});
  if(u.attackEffect==='dexter')queue(s,who,'adjust',{source:u.name,min:-1,max:1});
  for(const g of u.gear||[]){
   if(g.attackEffect==='kiroshi')queue(s,who,'peekOne',{source:g.name});
   if(g.attackEffect==='dying-night')queue(s,who,'adjust',{source:g.name,min:-2,max:0});
  }
 }
 function defeated(s,who,u){
  if(!active(s))return;
  if(u.defeatEffect==='matching-discard'||u.defeatEffect==='rival-discard')
   queue(s,other(who),'discard',{source:u.name,compareGigs:u.defeatEffect==='matching-discard'?who:null});
  if(u.defeatEffect==='recover-unit')queue(s,who,'recoverUnit',{source:u.name,unitId:u.id});
  if(u.defeatEffect==='odd-draw')queue(s,who,'oddDraw',{source:u.name});
  if(u.defeatEffect==='tbug')queue(s,who,'tbug',{source:u.name});
  if(u.defeatEffect==='dexter')queue(s,who,'dexterDefeat',{source:u.name});
 }
 function endTurn(s,who){
  for(const side of ['player','ai'])for(const u of s[side].units)if(u.cyberDoom)
   queue(s,side,'defeatWinner',{source:'Cyberpsychosis',side,unitId:u.id});
  for(const host of [...s[who].units,...s[who].legends.filter(l=>l.faceUp)])for(const g of host.gear||[])if(g.endReadyHost)queue(s,who,'readyHost',{source:g.name,unitId:host.id});
  for(const u of s[who].units){
   if(u.endGuess)queue(s,who,'guessType',{source:u.name});
   if(u.endReadyThree)queue(s,who,'readyUnits',{source:u.name,max:3});
   if(u.endHighDraw)queue(s,who,'highDraw',{source:u.name});
   if(u.endReadyLegend&&!u.ready)queue(s,who,'readyLegend',{source:u.name});
   if(u.endReturn)queue(s,who,'returnUnit',{source:u.name,unitId:u.id});
   if(u.endReadyIfBehind&&cred(s,who)<cred(s,other(who)))queue(s,who,"readyHost",{source:u.name,unitId:u.id});
   if(u.endReadyEddie&&u.stoleGigThisTurn)queue(s,who,'readyEddies',{source:u.name,count:1});
   if((u.name==='V'||u.name.startsWith('V: ')))for(const g of u.gear||[])if(g.attackEffect==='dying-night')queue(s,who,'readyEddies',{source:g.name,count:2});
  }
 }
 function resetTurn(s){for(const who of ['player','ai']){s[who].calledThisTurn=false;s[who].bluePlayedThisTurn=false;s[who].arasakaAttackedThisTurn=false;delete s[who].playedProgram;
   delete s[who].playedCyberware;delete s[who].appetite;delete s[who].safety;
   for(const u of [...s[who].units,...s[who].legends]){delete u.soloDiscount;delete u.cyberBoost;delete u.cyberDoom;delete u.gearBonusActive;delete u.fightProtection;}
   for(const u of s[who].units){u.stoleGigThisTurn=false;delete u.fightBoost;delete u.stealPenalty;delete u.wonThisTurn;delete u.lootedThisTurn;delete u.tempAdrenaline;}}}
 function cardPower(u){return Math.max(0,(u.cyberBoost||0)*(u.gear||[]).length+(u.gearBonusActive?u.ownGearBonus*(u.gear||[]).length:0)+(u.power||0)+(u.tempPowerModifier||0)+(u.attackPowerModifier||0)+(u.gear||[]).reduce((n,g)=>n+(g.power||0),0));}
 // A card changing zones loses battlefield state, including temporary abilities.
 function offField(unit){
  const {gear,ready,lag,tempPowerModifier,attackPowerModifier,stoleGigThisTurn,wonThisTurn,cyberBoost,cyberDoom,soloDiscount,readyLockedBy,fightBoost,stealPenalty,lootedThisTurn,tempAdrenaline,attackLockedBy,gearBonusActive,fightProtection,...card}=unit;
  return card;
 }
 function defeatUnit(s,who,id,events=[]){const p=s[who],u=p.units.find(u=>u.id===id);if(!u)return false;
  const index=(u.gear||[]).findIndex(g=>g.preventDefeat);
  if(index>=0){
   const [gear]=u.gear.splice(index,1);(p.trash??=[]).push(gear);
   events.push(gear.name+' 代替 '+u.name+' 被擊敗');return false;
  }
  p.units=p.units.filter(c=>c.id!==id);p.trash??=[];if(u.type==='Legend'){(p.removed??=[]).push({...u,gear:[]});p.trash.push(...(u.gear||[]));}else p.trash.push({...offField(u),gear:[]},...(u.gear||[]));defeated(s,who,u);events.push('擊敗 '+u.name);return true;}
 function wonFight(s,who,u,margin){
  if(u.readyFirstWin&&!u.wonThisTurn){u.wonThisTurn=true;if(!u.readyLockedBy)u.ready=true;}
  if(margin>=3&&s[who].appetite){
   for(let i=0;i<s[who].appetite;i++)queue(s,who,'extraSteal',{source:'Appetite for Destruction',unitId:u.id,anyValue:true});
   delete s[who].appetite;
  }
  const gears=(u.gear||[]).filter(g=>g.fightWinDraw);if(gears.length)queue(s,who,'draw',{source:gears[0].name,count:gears.length});}
 function options(s,e){
  const p=s[e.who];
  if(e.type==='order')return s.pendingEffects.filter(c=>c.who===e.who&&c.type!=='order');
  if(e.type==='search')return p.deck.slice(-5).reverse();
  if(e.type==='rippler')return p.deck.slice(-1);
  if(['peekOne','tbug','freeCall','radioport'].includes(e.type))return p.legends.filter(l=>!l.faceUp&&(!e.allowedLegendIds||e.allowedLegendIds.includes(l.id)));
  if(e.type==='extraSteal'){
   const u=p.units.find(c=>c.id===e.unitId),r=s[other(e.who)];
   return u?r.gigs.filter(g=>(e.anyValue||!p.gigs.some(d=>d.value===g.value))&&(!r.chromeProtection||g.value<=cardPower(u))):[];
  }
  if(e.type==='legendTarget'||e.type==='callChoice')return ['spend','weaken','lockReady','memory','control'].includes(e.mode)?s[other(e.who)].units:p.units;
  if(e.type==='spendGroup')return s[other(e.who)].units.filter(u=>u.ready);
  if(e.type==='readyUnits')return e.merc?p.legends.filter(l=>l.faceUp&&!l.ready&&l.tags?.includes('MERC')):p.units.filter(u=>!u.ready&&!u.readyLockedBy);
  if(e.type==='defeatGroup')return s[other(e.who)].units.filter(u=>cardPower(u)<=4);
  if(e.type==='lockAttack'||e.type==='reducePower')return s[other(e.who)].units;
  if(e.type==='selectTop')return p.deck.slice(-e.depth).reverse().map(c=>({...c,disabled:e.matchGig&&!p.gigs.some(g=>g.value===c.cost)}));
  if(e.type==='discardPrograms')return p.hand.filter(c=>c.type==='Program');
  if(e.type==='tradeGear')return [...p.units,...p.legends.filter(l=>l.faceUp)].flatMap(u=>u.gear||[]);
  if(e.type==='copyGig')return options(s,{type:'adjust',who:e.who});
  if(e.type==='bottomUnit'){
   const side=e.mode==='friendlyReady'?e.who:other(e.who);
   return s[side].units.filter(u=>e.mode==='friendlyReady'?u.ready:e.mode==='spent'?!u.ready:e.mode==='bare'?!u.gear?.length:e.mode==='zero'?cardPower(u)===0:true).map(u=>({...u,side}));
  }
  if(e.type==='recoverUnit')return (p.trash||[]).filter(c=>c.type==='Unit'&&c.id!==e.unitId);
  if(e.type==='gearSearch')return p.deck.slice(-3).reverse().filter(c=>c.type==='Gear');
  if(e.type==='grantSpeed')return p.units.filter(u=>u.id!==e.unitId&&u.cost<=5);
  if(e.type==='readyMatch')return p.units.filter(u=>!u.readyLockedBy&&u.id!==e.unitId&&cardPower(u)===e.value);
  if(e.type==='readyLegend')return p.legends.filter(l=>l.faceUp);
  if(e.type==='trashPick')return (p.trash||[]).filter(c=>c.type===e.pickType&&(e.trashTag?(c.tags||[]).some(t=>t.toUpperCase()===e.trashTag):e.ids?.includes(c.id)));
  if(e.type==='boostFriendly')return p.units;
  if(e.type==='bottomLowest'){
   const units=s[other(e.who)].units,lowest=Math.min(...units.map(cardPower));
   return units.filter(u=>cardPower(u)===lowest);
  }
  if(e.type==='defeatUnit')return (e.targetSides||['player','ai']).flatMap(side=>s[side].units.filter(u=>e.spentOnly?!u.ready:e.costMax!=null?u.cost<=e.costMax:e.anyPower||cardPower(u)<=e.powerMax).map(u=>({...u,side})));
  if(e.type==='spendUnit')return s[other(e.who)].units.filter(u=>Number.isFinite(u.cost)&&u.cost<=e.costMax);
  if(e.type==='offduty')return s[other(e.who)].units.filter(u=>u.ready);
  if(e.type==='recoverAny')return p.trash||[];
  if(e.type==='fool')return s[e.owner].deck.slice(-2).reverse();
  if(e.type==='cyber'||e.type==='nocturneLock')return ['player','ai'].flatMap(side=>s[side].units.filter(u=>e.type!=='cyber'||u.gear?.length).map(u=>({...u,side})));
  if(e.type==='soloDiscount')return p.legends.filter(l=>l.faceUp&&l.goSolo);
  if(e.type==='defeatGear')return (e.detonate?[other(e.who)]:['player','ai']).flatMap(side=>[...s[side].units,...s[side].legends.filter(l=>l.faceUp)].flatMap(host=>(host.gear||[]).filter(g=>!e.detonate||g.power<=2).map(g=>({...g,side}))));
  if(e.type==='swapGigs')return ['player','ai'].flatMap(side=>s[side].gigs.map(g=>({...g,side})));
  if(e.type==='discard')return p.hand;
  if(e.type==='readyEddies')return p.eddies.filter(c=>!c.ready);
  if(e.type==='adjust')return ['player','ai'].filter(w=>!e.friendlyOnly||w===e.who).flatMap(w=>s[w].gigs.filter(g=>!e.onlyDie||g.id===e.onlyDie).map(g=>({...g,side:w})));
  return [];
 }
 function shuffled(cards,random=Math.random){const next=cards.slice();for(let i=next.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[next[i],next[j]]=[next[j],next[i]];}return next;}
 // Complete the second instruction before resolving other queued abilities.
 function follow(s,e,type,detail){
  s.pendingEffects.splice(1,0,{id:e.id+'-next',who:e.who,source:e.source,type,resolving:true,...detail});
 }
 function bottom(owner,unit,events){
  owner.units.splice(owner.units.indexOf(unit),1);
  (owner.trash??=[]).push(...(unit.gear||[]));
  const printed=offField(unit);
  if(unit.type==='Legend')(owner.removed??=[]).push(printed);
  else owner.deck.unshift(printed);
  events.push(unit.name+(unit.type==='Legend'?' 移出遊戲':' 放回牌庫底'));
 }
 function apply(s,e,choice,events){
  const p=s[e.who],cards=options(s,e);
  if(e.type==='fool'){
   if(typeof choice.trash!=='boolean')return '請選擇如何處理展示的卡牌';
   const owner=s[e.owner],shown=owner.deck.splice(-2).reverse();
   events.push(e.source+' 展示：'+shown.map(c=>c.name).join('、'));
   if(choice.trash){(owner.trash??=[]).push(...shown);if(shown.length)draw(s,e.owner,2,events);}
   else owner.hand.push(...shown);
  }else if(e.type==='recoverAny'){
   if(choice.skip)return null;
   const card=cards.find(c=>c.id===choice.cardId);if(!card)return '請選擇一張棄牌';
   p.hand.push(p.trash.splice(p.trash.indexOf(card),1)[0]);
  }else if(e.type==='nocturne'){
   if(choice.mode==='draw')draw(s,e.who,2,events);
   else if(['nocturneLock','soloDiscount'].includes(choice.mode)&&options(s,{...e,type:choice.mode}).length)follow(s,e,choice.mode,{});
   else return '請選擇可用的夜曲效果';
  }else if(e.type==='soloDiscount'){
   const l=cards.find(c=>c.id===choice.legendId);if(!l)return '請選擇可使用獨武俠的傳奇';
   l.soloDiscount=(l.soloDiscount||0)+2;
  }else if(e.type==='cyber'||e.type==='nocturneLock'){
   const item=cards.find(c=>c.id===choice.unitId&&c.side===choice.side);if(!item)return '請選擇合法單位';
   const u=s[item.side].units.find(c=>c.id===item.id);
   if(e.type==='cyber')u.cyberBoost=(u.cyberBoost||0)+3;
   else u.attackLockedBy=e.who;
  }else if(e.type==='callChoice'){
   if(choice.draw===true)draw(s,e.who,1,events);
   else if(choice.draw===false&&cards.length)follow(s,e,'legendTarget',{mode:e.mode});
   else return '請選擇傳奇效果';
  }else if(e.type==='legendTarget'){
   const u=cards.find(c=>c.id===choice.unitId);if(!u)return '請選擇合法的單位';
   if(e.mode==='lockReady'||e.mode==='memory'){
    if(e.mode==='memory')spend(s,other(e.who),u);
    u.readyLockedBy=e.who;
   }else if(e.mode==='synapse')u.fightBoost=(u.fightBoost||0)+1;
   else if(e.mode==='control'){
    u.stealPenalty=(u.stealPenalty||0)+1;
    if(u.tags?.some(t=>['AI','DRONE','VEHICLE'].includes(t)))draw(s,e.who,1,events);
   }else if(e.mode==='spend')spend(s,other(e.who),u);
   else if(e.mode==='protect')u.fightProtection=true;
   else u.tempPowerModifier=(u.tempPowerModifier||0)+(e.mode==='weaken'?-2:e.mode==='judy'?1:2);
   events.push(e.source+' → '+u.name);
  }else if(e.type==='extraSteal'){
   const die=cards.find(g=>g.id===choice.gigId);if(!die)return '請選擇點數與友方不同的委託骰';
   const rival=s[other(e.who)];rival.gigs.splice(rival.gigs.indexOf(die),1);p.gigs.push(die);
   events.push(e.source+' 搶得 d'+die.sides);onSteal(s,e.who,p.units.find(u=>u.id===e.unitId),[die]);
  }else if(e.type==='judyTake'){
   const i=p.trash.findIndex(c=>c.id===e.cardId);
   if(choice.take&&i>=0)p.hand.push(p.trash.splice(i,1)[0]);
  }else if(e.type==='guessType'){
   if(!['Unit','Gear','Program'].includes(choice.type))return '請選擇卡牌類型';
   const top=p.deck.pop();
   if(top){
    events.push(e.source+' 揭示 '+top.name);
    if(top.type===choice.type){p.hand.push(top);follow(s,e,'readyEddies',{count:1});}
    else (p.trash??=[]).push(top);
   }
  }else if(e.type==='spendGroup'){
   const ids=choice.unitIds;
   if(!Array.isArray(ids)||ids.length!==Math.min(cards.length,e.max)||new Set(ids).size!==ids.length||ids.some(id=>!cards.some(u=>u.id===id)))return '請選擇指定數量的就緒單位';
   for(const id of ids)spend(s,other(e.who),cards.find(c=>c.id===id));
  }else if(e.type==='readyUnits'||e.type==='defeatGroup'){
   const ids=choice.unitIds;
   if(!Array.isArray(ids)||ids.length>e.max||(!ids.length&&e.type==='defeatGroup')||new Set(ids).size!==ids.length||ids.some(id=>!cards.some(c=>c.id===id)))return '請選擇合法的單位與數量';
   for(const id of ids){
    if(e.type==='defeatGroup')defeatUnit(s,other(e.who),id,events);
    else cards.find(c=>c.id===id).ready=true;
   }
  }else if(e.type==='chooseDebuff'){
   if(!['reducePower','bottomUnit'].includes(choice.mode))return '請選擇效果';
   follow(s,e,choice.mode,{mode:'zero',all:e.all});
  }else if(e.type==='reducePower'||e.type==='lockAttack'){
   const unit=cards.find(c=>c.id===choice.unitId);if(!unit)return '請選擇對手單位';
   if(e.type==='reducePower')unit.tempPowerModifier=(unit.tempPowerModifier||0)-4;
   else unit.attackLockedBy=e.who;
   events.push(unit.name+(e.type==='reducePower'?' 本回合戰力 -4':' 暫時不能攻擊'));
  }else if(e.type==='selectTop'||e.type==='discardPrograms'){
   if(e.type==='discardPrograms'&&choice.skip)return null;
   const ids=choice.cardIds;
   if(!Array.isArray(ids)||ids.length<(e.count??e.min)||ids.length>(e.count??e.max)||new Set(ids).size!==ids.length||ids.some(id=>!cards.some(c=>c.id===id&&!c.disabled)))return '請選擇符合條件的卡牌與張數';
   if(e.type==='selectTop'){
    const top=p.deck.splice(-e.depth);
    const selected=top.filter(c=>ids.includes(c.id)).reverse(),rest=top.filter(c=>!ids.includes(c.id));
    p.deck.unshift(...shuffled(rest,choice.random));p.hand.push(...selected);
    events.push(e.source+' 加入手牌 '+selected.length+' 張'+(e.matchGig?' '+selected.map(c=>c.name).join('、'):''));
   }else{
    const selected=cards.filter(c=>ids.includes(c.id));
    p.hand=p.hand.filter(c=>!ids.includes(c.id));(p.trash??=[]).push(...selected);
    events.push(e.source+' 棄置 '+selected.length+' 張程式');
    follow(s,e,'bottomUnit',{mode:e.count===2?'bare':'any'});
   }
  }else if(e.type==='tradeGear'){
   if(choice.skip)return null;
   const gear=cards.find(g=>g.id===choice.gearId);if(!gear)return '請選擇友方裝備';
   const host=[...p.units,...p.legends].find(u=>u.gear?.includes(gear));
   host.gear.splice(host.gear.indexOf(gear),1);(p.trash??=[]).push(gear);
   events.push('擊敗裝備 '+gear.name);
   follow(s,e,'defeatUnit',{costMax:3,targetSides:[other(e.who)]});
  }else if(e.type==='copyGig'){
   if(e.cross&&choice.skip)return '請選擇雙方各一顆委託骰';
   if(!choice.skip){
    const find=key=>cards.find(g=>g.side+':'+g.id===key);
    const from=find(choice.from),to=find(choice.to);
    if(!from||!to||from===to||(e.cross&&from.side===to.side)||from.value>to.sides)return '請選擇兩顆可複製點數的委託骰';
    s[to.side].gigs.find(g=>g.id===to.id).value=from.value;
    events.push(e.source+' 將 d'+to.sides+' 設為 '+from.value);
   }
   if(!e.cross&&new Set(p.gigs.map(g=>g.value)).size<p.gigs.length)draw(s,e.who,1,events);
  }else if(e.type==='gearSearch'){
   const gear=cards.find(c=>c.id===choice.cardId);
   if(cards.length&&!gear)return '請選擇一張裝備';
   const top=p.deck.splice(-3);
   if(gear){p.hand.push(gear);events.push(e.source+' 揭示並加入 '+gear.name);}
   p.deck.unshift(...shuffled(top.filter(c=>c!==gear),choice.random));
  }else if(['grantSpeed','readyMatch','readyLegend'].includes(e.type)){
   const target=cards.find(c=>c.id===choice.unitId);if(!target)return '請選擇合法目標';
   if(e.type==='grantSpeed')target.tempAdrenaline=true;
   else target.ready=true;
   events.push(target.name+(e.type==='grantSpeed'?' 本回合獲得腎上腺素':' 重置'));
  }else if(e.type==='trashPick'||e.type==='recoverUnit'){
   const card=cards.find(c=>c.id===choice.cardId);if(!card)return '請從這次棄置的牌中選擇';
   p.trash.splice(p.trash.indexOf(card),1);p.hand.push(card);events.push(card.name+' 加入手牌');
  }else if(e.type==='boostFriendly'){
   const unit=cards.find(u=>u.id===choice.unitId);if(!unit)return '請選擇友方單位';
   unit.tempPowerModifier=(unit.tempPowerModifier||0)+2;events.push(unit.name+' 本回合戰力 +2');
  }else if(e.type==='bottomLowest'||e.type==='bottomUnit'){
   const owner=s[e.mode==='friendlyReady'?e.who:other(e.who)];
   const unit=owner.units.find(u=>u.id===choice.unitId);
   if(!unit||!cards.some(c=>c.id===unit.id))return '請選擇合法的單位';
   if(e.mode==='friendlyReady')follow(s,e,'bottomUnit',{mode:'spent'});
   bottom(owner,unit,events);
  }else if(e.type==='radioport'){
   if(choice.skip)return null;const l=cards.find(l=>l.id===choice.legendId);if(!l)return '請選擇友方蓋牌傳奇或不查看';l.knownToOwner=true;
   const eligible=(l.tags||[]).includes('ARASAKA')||l.goSolo;
   if(e.who==='player')s.pendingEffects.splice(1,0,{id:e.id+'-view',who:e.who,type:'peekResult',source:e.source,resolving:true,thenFreeCall:Boolean(eligible&&!p.calledThisTurn),allowedLegendIds:[l.id],cards:[{id:l.id,name:l.name,position:p.legends.indexOf(l)+1}]});
   else if(eligible&&!p.calledThisTurn)reveal(s,e.who,l.id,events);
   events.push('Radioport 私下查看一張友方傳奇');
  }else if(e.type==='defeatUnit'){
   const u=cards.find(u=>u.id===choice.unitId&&u.side===choice.side);if(!u)return '請選擇合法的單位';defeatUnit(s,u.side,u.id,events);
  }else if(e.type==='defeatGear'){
   if(choice.skip&&!e.detonate)return null;
   const g=cards.find(g=>g.id===choice.gearId&&g.side===choice.side);if(!g)return '請選擇場上的裝備或不擊敗';
   const owner=s[g.side],host=[...owner.units,...owner.legends].find(h=>(h.gear||[]).some(c=>c.id===g.id));
   const [defeated]=host.gear.splice(host.gear.findIndex(c=>c.id===g.id),1);(owner.trash??=[]).push(defeated);
   events.push('擊敗裝備 '+g.name);if(!e.detonate&&p.gigs.some(d=>d.value===g.cost))draw(s,e.who,1,events);
  }else if(e.type==='offduty'){
   const u=cards.find(u=>u.id===choice.unitId);if(cards.length&&!u)return '請選擇一張就緒的對手單位';
   if(u&&(u.gear||[]).some(g=>g.deferredEffect||g.unimplementedEffect))return '對手單位有尚未支援的橫置觸發';
   const self=p.units.find(c=>c.id===e.unitId);if(self)spend(s,e.who,self);
   if(u){spend(s,other(e.who),u);events.push('橫置 '+u.name);}
  }else if(e.type==='spendUnit'){
   const u=cards.find(u=>u.id===choice.unitId);if(!u)return '請選擇費用符合條件的對手單位';spend(s,other(e.who),s[other(e.who)].units.find(c=>c.id===u.id));events.push('橫置 '+u.name);
  }else if(e.type==='swapGigs'){
   if(choice.skip&&!e.mandatory)return null;const own=p.gigs.find(g=>g.id===choice.friendlyGigId),q=s[other(e.who)],rival=q.gigs.find(g=>g.id===choice.rivalGigId);if(!own||!rival)return '請選擇雙方各一顆委託骰';p.gigs=p.gigs.filter(g=>g!==own);q.gigs=q.gigs.filter(g=>g!==rival);p.gigs.push(rival);q.gigs.push(own);rivalGigChange(s,other(e.who));events.push('交換雙方委託骰，保留原點數');
  }else if(e.type==='shatteredDraw'){
   if(typeof choice.draw!=='boolean')return '請選擇是否抽 5 張';if(choice.draw)draw(s,e.who,5,events);else events.push('選擇不抽 5 張');
  }else if(e.type==='search'){
   const ids=choice.cardIds||[];
   if(!Array.isArray(ids)||ids.length>2||new Set(ids).size!==ids.length||ids.some(id=>!cards.some(c=>c.id===id&&c.type==='Gear'&&c.cost<=2)))return '只能選擇最多兩張費用 2 以下的裝備';
   const selected=cards.filter(c=>ids.includes(c.id)),rest=cards.filter(c=>!ids.includes(c.id));
   p.deck.splice(Math.max(0,p.deck.length-5));p.hand.push(...selected);p.deck=shuffled(rest,choice.random).concat(p.deck);
   events.push('Viktor 揭示並加入 '+selected.length+' 張裝備'+(selected.length?'：'+selected.map(c=>c.name).join('、'):'')+'；其餘隨機放回牌庫底');
  }else if(e.type==='rippler'){
   if(typeof choice.trash!=='boolean')return '請選擇保留牌庫頂或棄置';
   if(choice.trash){(p.trash??=[]).push(p.deck.pop());events.push('Tetratronic Rippler：棄置牌庫頂 '+cards[0].name);}
   else events.push('Tetratronic Rippler：保留牌庫頂（不公開卡名）');
  }else if(e.type==='peekOne'){
   const l=cards.find(l=>l.id===choice.legendId);if(!l)return '請選擇一張友方蓋牌傳奇';
   l.knownToOwner=true;
   if(e.who==='player')s.pendingEffects.splice(1,0,{id:e.id+'-view',who:e.who,type:'peekResult',source:e.source,resolving:true,cards:[{id:l.id,name:l.name,position:p.legends.indexOf(l)+1}]});
   events.push('查看一張友方蓋牌傳奇（不向對手公開）');
  }else if(e.type==='peekResult'){
   if(choice.kind!=='ack')return '請確認已看完傳奇資訊';
  }else if(e.type==='freeCall'){
   if(choice.legendId){if(!cards.some(l=>l.id===choice.legendId)||!reveal(s,e.who,choice.legendId,events))return '本回合已呼叫過，或傳奇目標不合法';}
   else events.push('選擇不免費呼叫傳奇');
  }else if(e.type==='discard'){
   const index=p.hand.findIndex(c=>c.id===choice.cardId);if(index<0)return '請從目前手牌選擇一張棄牌';
   const [card]=p.hand.splice(index,1);(p.trash??=[]).push(card);events.push((e.source||'Evelyn')+' 棄置 '+card.name);
   if(e.drawLegends)draw(s,e.who,p.legends.filter(l=>l.faceUp).length,events);
   if(e.compareGigs&&s[e.compareGigs].gigs.some(g=>g.value===card.cost))follow(s,e,'discard',{});
  }else if(e.type==='readyEddies'){
   const ids=choice.eddieIds||[],count=Math.min(e.count,cards.length);
   if(!Array.isArray(ids)||ids.length!==count||new Set(ids).size!==count||ids.some(id=>!cards.some(c=>c.id===id)))return '請選擇 '+count+' 張已使用的 Eddie';
   for(const id of ids)p.eddies.find(c=>c.id===id).ready=true;events.push(e.source+' 重置 '+count+' 張 Eddie');
  }else if(e.type==='adjust'){
   const delta=choice.delta??0;
   if((e.exact&&delta===0)||!Number.isInteger(delta)||delta<e.min||delta>e.max)return '委託骰調整值不合法';
   if(delta!==0){
    const g=cards.find(g=>g.id===choice.gigId&&g.side===choice.side);if(!g||g.value+delta<1||g.value+delta>g.sides)return '請選擇合法的委託骰與點數';
    const actual=s[g.side].gigs.find(c=>c.id===g.id),before=actual.value;actual.value+=delta;if(g.side!==e.who)rivalGigChange(s,g.side);
    events.push(e.source+' 調整 '+(g.side===e.who?'友方':'對手')+' d'+g.sides+'：'+before+' → '+actual.value);
    if(e.drawOnMin&&before>1&&actual.value===1)draw(s,e.who,1,events);
   }else events.push(e.source+'：不調整委託骰');
   if(e.drawIfFriendlyMin&&p.gigs.some(g=>g.value===1))draw(s,e.who,1,events);
   if(e.drawOnDistinct&&new Set(p.gigs.map(g=>g.value)).size>=e.drawOnDistinct)draw(s,e.who,1,events);
   if(e.drawOnAtLeast&&p.gigs.some(g=>g.value>=e.drawOnAtLeast))draw(s,e.who,1,events);
  }else return '此效果選項尚未支援';
  return null;
 }
 function pump(s,events=[]){
  checkVictory(s,null,events);
  while(!s.finished&&pending(s)){
   if(pending(s).type==='order')break;
   if(!pending(s).resolving){
    const owners=s.pendingEffects.map(e=>e.who);
    const owner=owners.includes(s.effectsOwner)?s.effectsOwner:owners.includes(s.turn)?s.turn:owners[0];s.effectsOwner=owner;
    const own=s.pendingEffects.filter(e=>e.who===owner);
    if(owner==='player'&&own.length>1){s.pendingEffects.unshift({id:'order-'+own[0].id,who:owner,type:'order',source:'多個待結算能力：選擇順序'});break;}
    const index=s.pendingEffects.findIndex(e=>e.who===owner),[chosen]=s.pendingEffects.splice(index,1);chosen.resolving=true;s.pendingEffects.unshift(chosen);
   }
   const e=pending(s),p=s[e.who];
   if(e.type==='trashPick'&&!e.ids){
    const milled=p.deck.splice(-3).reverse();
    (p.trash??=[]).push(...milled);e.ids=milled.map(c=>c.id);
    events.push(e.source+' 棄置牌庫頂 '+milled.length+' 張');
   }
   if(e.scaleByCred)e.powerMax=cred(s,e.who)>cred(s,other(e.who))?3:2;
   const cards=options(s,e);
   if(e.type==='judyTrash'){
    s.pendingEffects.shift();const card=p.deck.pop();
    if(card){(p.trash??=[]).push(card);events.push(e.source+' 棄置 '+card.name);
     if(card.type==='Program')s.pendingEffects.unshift({...e,type:'judyTake',cardId:card.id,name:card.name});
    }
    continue;
   }
   if(e.type==='copyGig'&&e.cross&&(!p.gigs.length||!s[other(e.who)].gigs.length)){s.pendingEffects.shift();continue;}
   if(e.type==='highDraw'){s.pendingEffects.shift();if(p.gigs.filter(g=>g.value>=8).length>=2)draw(s,e.who,1,events);continue;}
   if(e.type==='revealPower'){
    s.pendingEffects.shift();const top=p.deck.pop(),unit=p.units.find(u=>u.id===e.unitId);
    if(top){p.hand.push(top);events.push(e.source+' 揭示 '+top.name);if(unit)unit.tempPowerModifier=(unit.tempPowerModifier||0)+(top.cost||0);}
    continue;
   }
   if(e.all&&e.type==='reducePower'){
    for(const unit of cards)unit.tempPowerModifier=(unit.tempPowerModifier||0)-5;
    s.pendingEffects.shift();events.push('對手所有單位本回合戰力 -5');continue;
   }
   if(e.all&&e.type==='bottomUnit'){
    const owner=s[other(e.who)];
    for(const unit of owner.units.filter(u=>cardPower(u)===0))bottom(owner,unit,events);
    s.pendingEffects.shift();continue;
   }
   if(e.type==='selectTop'&&!cards.length){
    if(!e.min)apply(s,e,{cardIds:[]},events);
    s.pendingEffects.shift();continue;
   }
   if(e.type==='discardPrograms'&&cards.length<e.count){s.pendingEffects.shift();continue;}
   if(e.type==='gearSearch'&&!cards.length){apply(s,e,{},events);s.pendingEffects.shift();continue;}
   if(e.type==='loot'){
    s.pendingEffects.shift();draw(s,e.who,1,events);
    if(!s.finished)s.pendingEffects.unshift({...e,type:'discard'});
    continue;
   }
   if(e.type==='oddDraw'){s.pendingEffects.shift();draw(s,e.who,p.gigs.filter(g=>g.value%2===1).length,events);continue;}
   if(e.type==='evenPower'){
    s.pendingEffects.shift();const unit=p.units.find(u=>u.id===e.unitId);
    if(unit)unit.tempPowerModifier=(unit.tempPowerModifier||0)+2*p.gigs.filter(g=>g.value%2===0).length;
    continue;
   }
   if(e.type==='returnUnit'){
    s.pendingEffects.shift();const unit=p.units.find(u=>u.id===e.unitId);
    if(unit){p.units.splice(p.units.indexOf(unit),1);(p.trash??=[]).push(...(unit.gear||[]));p.hand.push(offField(unit));events.push(unit.name+' 返回手牌');}
    continue;
   }
   if(e.type==='wipeOthers'){
    s.pendingEffects.shift();
    for(const side of [e.who,other(e.who)])for(const u of [...s[side].units])
     if(side!==e.who||u.id!==e.unitId)defeatUnit(s,side,u.id,events);
    continue;
   }
   if(e.type==='defeatWinner'){s.pendingEffects.shift();defeatUnit(s,e.side,e.unitId,events);continue;}
   if(e.type==='programComplete'){
    s.pendingEffects.shift();const i=(s.resolvingPrograms||[]).findIndex(c=>c.who===e.who&&c.card.id===e.programId);
    if(i>=0){const [entry]=s.resolvingPrograms.splice(i,1);(p.trash??=[]).push(entry.card);events.push(entry.card.name+' 移至棄牌區');}continue;
   }
   if(e.type==='chrome'){s.pendingEffects.shift();p.chromeProtection=true;continue;}
   if(e.type==='evenDraw'){s.pendingEffects.shift();if(Number.isFinite(cred(s,e.who))&&cred(s,e.who)%2===0)draw(s,e.who,1,events);continue;}
   if(e.higherCred&&!(cred(s,e.who)>cred(s,other(e.who)))){s.pendingEffects.shift();continue;}
   if(e.type==='offduty'&&!cards.length){apply(s,e,{},events);s.pendingEffects.shift();continue;}
   if(e.type==='readyHost'){s.pendingEffects.shift();const host=[...p.units,...p.legends].find(u=>u.id===e.unitId);if(host&&!host.readyLockedBy){host.ready=true;events.push(e.source+' 重置 '+host.name);}continue;}
   if(e.type==='goroAttack'){s.pendingEffects.shift();const u=p.units.find(u=>u.id===e.unitId);if(u&&p.legends.every(l=>l.faceUp)){u.tempPowerModifier=(u.tempPowerModifier||0)+5;events.push(e.source+' 本回合戰力 +5');}continue;}
   if(e.type==='swordwise'){s.pendingEffects.shift();const u=p.units.find(u=>u.id===e.unitId);if(u&&cardPower(u)>=5)draw(s,e.who,1,events);continue;}
   if(e.type==='yorinobu'){s.pendingEffects.shift();draw(s,e.who,1,events);if(!s.finished&&cred(s,e.who)<20)s.pendingEffects.unshift({...e,type:'discard',source:'Yorinobu Arasaka'});continue;}
   if(e.type==='dexterDefeat'){s.pendingEffects.shift();if(Number.isFinite(cred(s,e.who))&&Number.isFinite(cred(s,other(e.who)))&&Math.abs(cred(s,e.who)-cred(s,other(e.who)))>=10)draw(s,e.who,2,events);else events.push('Dexter：數值街頭聲望差距未達 10，未抽牌');continue;}
   if(e.type==='draw'){s.pendingEffects.shift();draw(s,e.who,e.count,events);continue;}
   if(e.type==='evelyn'){s.pendingEffects.shift();draw(s,e.who,1,events);if(!s.finished&&cred(s,e.who)>cred(s,other(e.who)))s.pendingEffects.unshift({...e,type:'discard'});continue;}
   if(e.type==='tbug'){
    for(const l of cards)l.knownToOwner=true;
    s.pendingEffects[0]=e.who==='player'&&cards.length?{...e,type:'peekResult',thenFreeCall:true,cards:cards.map(l=>({id:l.id,name:l.name,position:p.legends.indexOf(l)+1}))}:{...e,type:'freeCall'};
    events.push('T-Bug 查看全部友方蓋牌傳奇（不公開卡名）');continue;
   }
   if((['fool','recoverAny','cyber','nocturneLock','soloDiscount','spendGroup','extraSteal','legendTarget','readyUnits','defeatGroup','lockAttack','reducePower','tradeGear','bottomUnit','grantSpeed','readyMatch','readyLegend','recoverUnit','boostFriendly','bottomLowest','trashPick','search','rippler','peekOne','radioport','defeatUnit','spendUnit','defeatGear','discard','readyEddies','adjust'].includes(e.type)&&!cards.length)||(e.type==='freeCall'&&(p.calledThisTurn||!cards.length))){s.pendingEffects.shift();continue;}
   if(e.type==='swapGigs'&&(!p.gigs.length||!s[other(e.who)].gigs.length)){s.pendingEffects.shift();continue;}
   if(e.who==='player')break;
   let choice=e.type==='rippler'?{trash:false}:e.type==='search'?{cardIds:cards.filter(c=>c.type==='Gear'&&c.cost<=2).slice(0,2).map(c=>c.id)}:e.type==='peekOne'||e.type==='freeCall'?{legendId:cards[0]?.id}:e.type==='discard'?{cardId:cards[0]?.id}:e.type==='readyEddies'?{eddieIds:cards.slice(0,e.count).map(c=>c.id)}:{delta:0};
   if(e.type==='nocturne')choice={mode:'draw'};
   if(e.type==='fool')choice={trash:true};
   if(e.type==='recoverAny')choice={cardId:cards[0].id};
   if(e.type==='cyber'||e.type==='nocturneLock'){const u=cards.find(c=>c.side===other(e.who))||cards[0];choice={unitId:u.id,side:u.side};}
   if(e.type==='soloDiscount')choice={legendId:cards[0].id};
   if(e.type==='guessType')choice={type:'Unit'};
   if(e.type==='spendGroup'||e.type==='readyUnits'||e.type==='defeatGroup')choice={unitIds:cards.slice(0,e.max).map(c=>c.id)};
   if(e.type==='chooseDebuff')choice={mode:'reducePower'};
   if(e.type==='reducePower'||e.type==='lockAttack')choice={unitId:cards[0].id};
   if(e.type==='selectTop')choice={cardIds:cards.filter(c=>!c.disabled).slice(0,e.max).map(c=>c.id)};
   if(['discardPrograms','tradeGear','copyGig'].includes(e.type))choice={skip:true};
   if(e.type==='bottomUnit')choice={unitId:cards[0].id};
   if(['gearSearch','recoverUnit','trashPick'].includes(e.type))choice={cardId:cards[0].id};
   if(['readyLegend','grantSpeed','readyMatch','boostFriendly','bottomLowest'].includes(e.type))choice={unitId:cards[0].id};
   if(e.type==='radioport')choice={legendId:cards[0]?.id};
   if(e.type==='defeatUnit'){const u=cards.sort((a,b)=>Number(a.side===e.who)-Number(b.side===e.who)||cardPower(b)-cardPower(a))[0];choice={unitId:u.id,side:u.side};}
   if(e.type==='spendUnit')choice={unitId:cards.find(c=>c.ready)?.id||cards[0].id};
   if(e.type==='offduty')choice={unitId:cards[0].id};
   if(e.type==='defeatGear'){const g=cards.filter(c=>c.side!==e.who).sort((a,b)=>(b.power||0)-(a.power||0))[0];choice=g?{gearId:g.id,side:g.side}:{skip:true};}
   if(e.type==='swapGigs'){const own=p.gigs.slice().sort((a,b)=>a.value-b.value)[0],rival=s[other(e.who)].gigs.slice().sort((a,b)=>b.value-a.value)[0];choice=e.mandatory||rival.value>own.value?{friendlyGigId:own.id,rivalGigId:rival.id}:{skip:true};}
   if(e.type==='shatteredDraw')choice={draw:p.deck.length>=5};
   if(e.type==='adjust'&&e.drawOnAtLeast){const g=p.gigs.find(g=>g.value<g.sides);choice=g?{side:e.who,gigId:g.id,delta:Math.min(e.max,g.sides-g.value)}:{delta:0};}
   if(e.type==='adjust'&&e.source?.startsWith('Dexter DeShawn:')){const g=p.gigs.find(g=>g.value<g.sides);if(g)choice={side:e.who,gigId:g.id,delta:1};}
   if(e.type==='callChoice')choice={draw:true};
   if(e.type==='legendTarget')choice={unitId:cards[0].id};
   if(e.type==='extraSteal')choice={gigId:cards[0].id};
   if(e.type==='judyTake')choice={take:true};
   if(e.type==='adjust'&&e.exact){
    const g=cards[0];choice={side:g.side,gigId:g.id,delta:g.value<g.sides?1:-1};
   }
   if(e.type==='copyGig'&&e.cross){
    const [a,b]=[p.gigs[0],s[other(e.who)].gigs[0]],x=e.who+':'+a.id,y=other(e.who)+':'+b.id;
    choice=a.value<=b.sides?{from:x,to:y}:{from:y,to:x};
   }
   const error=apply(s,e,choice,events);if(error)throw Error(error);s.pendingEffects.shift();
  }
  if(!pending(s))delete s.effectsOwner;
  return s;
 }
 function resolve(s,who,choice){
  const e=pending(s);if(s.finished||!e||e.who!==who)return fail('目前沒有需要你選擇的效果');
  const next=copy(s),events=[];
  if(e.type==='order'){
   const index=next.pendingEffects.findIndex(c=>c.id===choice?.effectId&&c.who===e.who&&c.type!=='order');if(index<1)return fail('請選擇目前待結算的能力');
   const [selected]=next.pendingEffects.splice(index,1);next.pendingEffects.shift();selected.resolving=true;next.pendingEffects.unshift(selected);pump(next,events);return ok(next,events);
  }
  if(e.type==='peekResult'&&e.thenFreeCall){
   if(choice?.kind!=='ack')return fail('請確認已看完傳奇資訊');
   next.pendingEffects[0]={...pending(next),id:e.id+'-call',type:'freeCall',thenFreeCall:false};pump(next,events);return ok(next,events);
  }
  const error=apply(next,pending(next),choice||{},events);if(error)return fail(error);
  if(!next.finished)next.pendingEffects.shift();pump(next,events);return ok(next,events);
 }
 return {rivalGigChange,queueEquipmentProgram,programPlayed,onSteal,cardPower,defeatUnit,wonFight,finish,checkVictory,beginTurn,completeTurn,resultSummary,legendSpecs,knownLegend,active,pending,queue,draw,reveal,onPlay,spend,attack,defeated,endTurn,resetTurn,options,shuffled,pump,resolve,cred};
});
