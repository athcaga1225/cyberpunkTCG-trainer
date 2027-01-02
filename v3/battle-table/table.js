// Battle table — a new face for the original v3 battle engine.
// All rules, card effects, the automatic opponent and win/loss come from the engine
// (v3/turn-practice.js and the modules it uses). This file only draws the engine's
// state and turns clicks / drags into the same engine calls v3/turn-practice-ui.js makes.
// Art + printed stats: v3/retail-starters.json (small copies in ./art). Chinese text:
// localization.js and v3/card-reference.js.
(()=>{
'use strict';
const $=id=>document.getElementById(id);
/* ---------- reproducible games: game logic (engine + this table) draws from a seeded Math.random;
   purely visual randomness (sparks, sound noise, spinning dice faces) uses the native generator so it cannot shift the game ---------- */
const fxRandom=Math.random.bind(Math);
const reportCore=window.NCTReportCore;
let SEED=1,gameRandom;
function seedRandom(seed){SEED=(seed>>>0)||1;gameRandom=reportCore.generator(SEED);Math.random=gameRandom.random;}
const URL_SEED=Number(new URLSearchParams(location.search).get('seed'));
function freshSeed(){if(Number.isInteger(URL_SEED)&&URL_SEED>0)return URL_SEED;try{return crypto.getRandomValues(new Uint32Array(1))[0]||1;}catch(e){return (Date.now()>>>0)||1;}}
seedRandom(freshSeed());
const P=window.NCTV3TurnPractice,E=window.NCTV3Effects,C=window.NCTV3Combat,G=window.NCTV3Guide,SM=window.NCTV3StarterMatch;
const ACTIONS=[];
let truncated=false;
Object.keys(P).forEach(call=>{
  const fn=P[call];
  if(typeof fn!=='function'||call==='canSpendLegend')return;
  P[call]=function(state,...args){
    if(!state?.player)return fn.apply(this,arguments);
    if(ACTIONS.length>=3000){truncated=true;return fn.apply(this,arguments);}
    const entry={round:state.round,turn:state.turn,phase:state.phase,call,args:JSON.parse(JSON.stringify(args)),rng:gameRandom.state};
    ACTIONS.push(entry);
    try{
      const result=fn.apply(this,arguments);
      entry.ok=result.ok;
      entry.digest=reportCore.fingerprint(result.ok?result.state:state);
      return result;
    }catch(error){entry.error=error.message;throw error;}
  };
});
const REF=window.NCTV3CardReference||{},L=window.NCTLocale;
if(!P||!E||!C||!G||!SM){$('hint').textContent='對戰引擎沒有載入，請重新整理頁面。';return;}
const EXTRA=window.NCTExtraCards;
const zh=n=>EXTRA.get(n)?.nameZh||(L&&L.cardName(n))||n;
const TYPE={Unit:'單位',Gear:'裝備',Program:'程式',Legend:'傳奇'};
const SHAPE={4:'20,4 37,35 3,35',6:'6,6 34,6 34,34 6,34',8:'20,2 38,20 20,38 2,20',10:'20,2 37,16 20,38 3,16',12:'20,2 38,15 31,37 9,37 2,15',20:'20,2 37,11 37,29 20,38 3,29 3,11'};
const FACET={10:'M3,16 L20,31 L37,16 M20,31 L20,38'};
const dieSvg=n=>'<svg viewBox="0 0 40 40" aria-hidden="true"><polygon points="'+(SHAPE[n]||SHAPE[6])+'"/>'+(FACET[n]?'<path class="bt-facet" d="'+FACET[n]+'"/>':'')+'</svg>';
const rnd=n=>1+Math.floor(Math.random()*n);
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;};
function die(sides,value,cls){const d=el('span','bt-die'+(cls?' '+cls:''));d.dataset.sides=sides;if(value!=null)d.dataset.value=value;paint(d);return d;}
function paint(e){const n=+e.dataset.sides;e.innerHTML=dieSvg(n)+'<b>'+(e.dataset.value||('d'+n))+'</b>';}

/* ---------- state ---------- */
const RETAIL={};
const SET=(()=>{const d={sound:true,volume:60,motion:'full',speed:'normal'};try{return Object.assign(d,JSON.parse(localStorage.getItem('nct-bt-settings')||'{}'));}catch(e){return d;}})();
const saveSet=()=>{try{localStorage.setItem('nct-bt-settings',JSON.stringify(SET));}catch(e){}};
let s=null,logLines=[],flash='',flashTimer=0,oppTimer=0,dealing=false,charging=false,atkPreview=null;
const UI={paying:null,sel:null,attacker:null,legend:null,choice:{},afterparty:null,handShown:false,duel:null};
const reset=()=>{UI.paying=null;UI.sel=null;UI.attacker=null;UI.legend=null;UI.afterparty=null;};
const DECKS={theHeist:{name:'The Heist',art:'art/starter-heist-001.webp'},embracingPower:{name:'Embracing Power',art:'art/starter-power-001.webp'}};
const DECK=(()=>{const d={me:'theHeist',ai:'theHeist'};try{return Object.assign(d,JSON.parse(localStorage.getItem('nct-bt-decks')||'{}'));}catch(e){return d;}})();
const pickAi=()=>DECK.ai==='random'?(Math.random()<.5?'theHeist':'embracingPower'):DECK.ai;
const HP=window.NCTV3Heist,EPD=window.NCTV3Embracing,PT=window.NCTV3TurnPractice;
const CUSTOM_KEY='nct-bt-custom';
const loadCustom=()=>{try{return JSON.parse(localStorage.getItem(CUSTOM_KEY)||'null');}catch(e){return null;}};
const mainSpec=n=>HP.byName.get(n)||EPD.byName.get(n)||(EXTRA.get(n)?.isLegend?null:EXTRA.get(n));
const LEGEND_POOL=()=>[...['viktor','v','jackie'].map(k=>(PT.legendSpecs||{})[k]).filter(Boolean),...EPD.legends,...[...EXTRA.values()].filter(c=>c.isLegend)];
const legendName=name=>name.split(':')[0];
const applyCustom=(st,c)=>reportCore.applyCustom(st,c,mainSpec,LEGEND_POOL(),RETAIL);
const newGame=()=>{
  // the rival can play your saved custom deck too (engine validates it by card name, colour and RAM)
  if(DECK.ai==='custom'){const deck=loadCustom();
    if(deck&&deckCheck(deck).ok){try{const meCustom=DECK.me==='custom';
      const st=SM.fresh(meCustom||!DECKS[DECK.me]?'theHeist':DECK.me,{scenario:'random',opponentDeck:{legends:deck.legends,cards:deck.cards},retail:RETAIL,preGame:true,aiMode:'mirror',randomizeLegends:true});
      return meCustom?applyCustom(st,deck):st;}catch(e){say('對手的自訂牌組無法使用：'+e.message);}}
    else say('還沒有可用的自訂牌組，對手改用 The Heist');}
  const custom=DECK.me==='custom'&&loadCustom();const opp=DECK.ai==='custom'?'theHeist':DECKS[pickAi()]?pickAi():'theHeist';
  if(custom&&deckCheck(custom).ok)return applyCustom(SM.fresh('theHeist',{scenario:'random',opponentDeckKey:opp,preGame:true,aiMode:'mirror',randomizeLegends:true}),custom);
  return SM.fresh(DECKS[DECK.me]?DECK.me:'theHeist',{scenario:'random',opponentDeckKey:opp,preGame:true,aiMode:'mirror',randomizeLegends:true});};
const deckName=k=>k==='custom'?'自訂牌組':(DECKS[k]||{}).name||k;
function startNew(){seedRandom(freshSeed());ACTIONS.length=0;truncated=false;UI.choice={};s=newGame();logLines=[];addLog('新的一局：'+deckName(s.deckKey)+' 對 '+deckName(s.opponentDeckKey)+(DECK.ai==='random'?'（隨機）':''),'sys');reset();UI.handShown=false;UI.tie=null;}
function deckPicker(){
  const wrap=el('div','bt-decks');
  const row=(label,key,opts)=>{const r=el('div','bt-deck-row');r.append(el('span','bt-deck-lbl',label));const g=el('div','bt-deck-opts');
    opts.forEach(k=>{const b=el('button','bt-deck-opt');b.type='button';b.setAttribute('aria-pressed',String(DECK[key]===k));
      const saved=loadCustom(),usable=!!saved&&deckCheck(saved).ok,lead=k==='custom'&&saved&&LEGEND_POOL().find(l=>l.name===saved.legends[0]);
      if(DECKS[k]){const im=new Image();im.src=DECKS[k].art;im.alt='';b.append(im);}else if(lead)b.append(cardImg(facts(lead)));else b.append(el('i','bt-deck-rand',k==='custom'?'+':'?'));
      b.append(el('span',null,DECKS[k]?DECKS[k].name:k==='custom'?(key==='ai'?(usable?'你的自訂牌組':'自訂（尚未建立）'):saved?'自訂牌組（編輯）':'建立自訂牌組'):'隨機'));
      if(key==='ai'&&k==='custom'&&!usable)b.disabled=true;
      b.addEventListener('click',()=>{if(k==='custom'&&key==='me')return openBuilder();if(DECK[key]===k)return;DECK[key]=k;try{localStorage.setItem('nct-bt-decks',JSON.stringify(DECK));}catch(e){}startNew();render();openDialog();});g.append(b);});
    r.append(g);return r;};
  wrap.append(row('你的牌組','me',['theHeist','embracingPower','custom']),row('對手牌組','ai',['theHeist','embracingPower','custom','random']));

  return wrap;
}

let logWho='me';
const NAME_RE=()=>{if(NAME_RE.re)return NAME_RE.re;const names=Object.keys(RETAIL).concat(Object.keys(REF)).filter((n,i,a)=>n&&a.indexOf(n)===i).sort((a,b)=>b.length-a.length);
  NAME_RE.re=names.length?new RegExp(names.map(n=>n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'g'):null;return NAME_RE.re;};
const zhText=t=>{const re=NAME_RE();return re?t.replace(re,n=>zh(n)):t;};
function addLog(msg,who){if(!msg)return;const w=who||logWho,r=s?s.round:1;
  String(msg).split('；').map(x=>x.trim()).filter(Boolean).forEach(x=>logLines.push({who:w,text:zhText(x),round:r}));
  if(logLines.length>300)logLines=logLines.slice(-300);}
function say(text){flash=text||'';clearTimeout(flashTimer);if(flash)flashTimer=setTimeout(()=>{flash='';renderHint();},4500);renderHint();}
function run(fn,{keepSel=false,atk=null}={}){
  if(!s)return false;
  const handBefore=new Set(s.player.hand.map(c=>c.id)),pre=s.phase==='pregame',snapBefore=snap();
  const gigsBefore={player:new Set(s.player.gigs.map(g=>g.id)),ai:new Set(s.ai.gigs.map(g=>g.id))},fixerRects=diceRects();
  let r;try{r=fn();}catch(err){r={ok:false,message:'發生錯誤：'+err.message};}
  if(!r||!r.ok){say(r?.message||'目前不能這樣做');return false;}
  s=r.state;addLog(r.message,pre?'sys':undefined);if(!keepSel)reset();flash='';
  render();
  const fi=fightInfo(snapBefore,String(r.message||''),atk);
  rollIn(gigsBefore,fixerRects,snapBefore.gigR,fi?LUNGE:0);afterFx(snapBefore,fi);
  const fresh=s.player.hand.map((c,i)=>handBefore.has(c.id)?-1:i).filter(i=>i>=0);
  if(fresh.length&&s.phase!=='pregame')deal(fresh).then(scheduleOpponent);else scheduleOpponent();
  return true;
}

/* ---------- card facts ---------- */
function facts(card){
  const name=typeof card==='string'?card:card.name;const c=typeof card==='string'?{}:card;
  const r=RETAIL[name]||{},ref=REF[name]||r;
  return {name,zh:zh(name),type:c.type||r.type||ref.type,cost:c.cost??r.retailCost??ref.cost??null,power:c.power??r.retailPower??ref.power??null,ram:r.retailRam??null,
    sellTag:c.sellTag??r.sellTag??false,img:r.retailImageUrl?'art/'+r.retailImageUrl.split('/').pop().replace(/\.jpg$/i,'.webp'):'',full:r.retailImageUrl?'../'+r.retailImageUrl.replace(/^v3\//,''):'',
    text:ref.abilityZh||'',textEn:r.officialRulesEnglish||ref.abilityEnglish||'',betaText:!!r.printedRulesDifferFromBeta};
}
function cardImg(f,full){const img=new Image();img.alt='';img.decoding='async';img.draggable=false;img.src=full?(f.full||f.img):f.img;img.onerror=()=>img.remove();return img;}

/* ---------- payment: ready Eddies first, then face-down Legends (same pool as the original) ---------- */
const sources=()=>G.sources(s);
const playCost=card=>window.NCTV3Actions.playCost(s,'player',card);
function autoPay(n,exclude){
  const pool=sources().filter(x=>x.id!==exclude).sort((a,b)=>(a.kind==='eddie'?0:1)-(b.kind==='eddie'?0:1));
  return pool.length>=n?pool.slice(0,n).map(({kind,id})=>({kind,id})):null;
}
let autoPayOn=(()=>{try{return localStorage.getItem('nct-bt-autopay')!=='0';}catch(e){return true;}})();
/* pay n €$: automatically, or let the player pick Eddies / face-down legends on the table */
function pay(n,exclude,then,short){
  const pool=sources().filter(x=>x.id!==exclude);
  if(pool.length<n)return say(short||('可用 €$ 不足（需要 '+n+'，目前 '+pool.length+'）'));
  if(autoPayOn||n===0||pool.length===n)return then(n?autoPay(n,exclude):[]);
  UI.paying={n,exclude,then,picked:[]};render();
}
function pickSource(kind,id){
  const P_=UI.paying;if(!P_)return false;
  if(!sources().some(x=>x.kind===kind&&x.id===id&&x.id!==P_.exclude)){say(kind==='legend'?'這張傳奇不能用來付費':'這個 Eddie 已經橫置');return true;}
  const i=P_.picked.findIndex(x=>x.id===id);if(i>=0)P_.picked.splice(i,1);else P_.picked.push({kind,id});
  if(P_.picked.length>=P_.n){const {then,picked}=P_;UI.paying=null;then(picked.slice());return true;}
  render();return true;
}

/* ---------- what the player may do right now ---------- */
const myMain=()=>s&&!s.finished&&s.turn==='player'&&s.phase==='main'&&!E.pending(s)&&!s.pendingAttack;
const defending=()=>s&&s.phase==='react'&&s.pendingAttack?.defendingSide==='player'&&!E.pending(s);
const gearHosts=()=>[...s.player.units,...s.player.legends.filter(l=>l.faceUp)];
const KNOWN_PROGRAMS=['Floor It','Reboot Optics',"Afterparty at Lizzie's"];
function playable(c){
  if(!myMain()||c.cost==null||c.unimplementedEffect||c.playRestriction)return false;
  if(playCost(c)>sources().length)return false;
  if(c.type==='Unit')return true;
  if(c.type==='Gear')return !c.requiresTarget&&gearHosts().length>0;
  if(c.type==='Program')return KNOWN_PROGRAMS.includes(c.name)||!!c.programEffect;
  return false;
}
const canAct=()=>!!s&&!s.finished&&s.phase!=='pregame'&&!dealing&&(s.turn==='player'||defending());
const sellable=c=>myMain()&&!s.player.soldThisTurn&&!!c.sellTag;
const quickIds=()=>defending()?new Set(C.quicks(s).map(c=>c.id)):new Set();
function whyNot(c){
  if(!s||s.finished)return '本局已結束';
  if(E.pending(s))return '先處理待結算能力';
  if(defending())return quickIds().has(c.id)?'':'防守時只能使用支援的 Quick 手牌';
  if(s.turn!=='player')return '現在是對手回合';
  if(s.phase!=='main')return '只能在主要階段出牌';
  if(playCost(c)>sources().length)return '可用 €$ 不足（需要 '+playCost(c)+'，目前 '+sources().length+'）';
  if(c.type==='Gear'&&!gearHosts().length)return '裝備要裝在友方單位或已翻開的傳奇上';
  if(c.unimplementedEffect||c.playRestriction)return '這張牌的效果引擎還不支援';
  return '';
}

/* ---------- actions ---------- */
/* show the attack arrow for a moment before the engine resolves it */
function charge(target){
  const id=UI.attacker,go=()=>run(()=>P.reactAttack(s,id,target),{atk:{attackingSide:'player',defendingSide:'ai',attackerId:id,target}});
  if(calm())return go();
  charging=true;atkPreview={attackingSide:'player',attackerId:id,target};drawAttack();sfx('attack');
  const w=document.querySelector('#myUnits .bt-unit[data-id="'+id+'"]');if(w)w.classList.add('is-lunge');
  setTimeout(()=>{charging=false;atkPreview=null;if(w)w.classList.remove('is-lunge');go();},800);
}
function actOnTarget(kind,id){
  if(charging)return;
  if(UI.paying)return say('付費中：點 Eddies 或蓋著的傳奇，或按取消');
  const c=s.player.hand.find(x=>x.id===UI.sel);
  if(UI.attacker){
    if(kind==='rivalGig')return charge({kind:'gig'});
    if(kind==='rivalUnit')return charge({kind:'unit',defenderId:id});
    return;
  }
  if(defending()){
    if(kind==='myUnit'&&C.blockers(s).some(b=>b.id===id))return run(()=>P.defend(s,{kind:'block',blockerId:id}));
    if(c&&quickIds().has(c.id)){const rid=kind==='rivalUnit'?id:s.pendingAttack.attackerId;return pay(c.cost,null,src=>run(()=>P.defend(s,{kind:'quick',cardId:c.id,sources:src,rivalUnitId:rid})));}
    return;
  }
  if(!c)return;
  if(kind==='eddies'){if(!sellable(c))return say(s.player.soldThisTurn?'本回合已經變賣過了':'這張牌沒有變賣標記');return run(()=>P.sell(s,c.id));}
  const go=f=>pay(playCost(c),null,f);
  if(kind==='field'&&c.type==='Unit')return go(src=>run(()=>P.play(s,c.id,src)));
  if((kind==='myUnit'||kind==='myLegend')&&c.type==='Gear')return go(src=>run(()=>P.gear(s,c.id,src,id)));
  if(c.type==='Program'){
    if(c.name==='Floor It'){
      if(kind==='rivalUnit')return go(src=>run(()=>P.program(s,c.id,src,{rivalUnitId:id})));
      if(s.ai.units.length)return say('Floor It：點一張對手單位當目標');
      if(kind==='field')return go(src=>run(()=>P.program(s,c.id,src,{})));
      return;
    }
    if(kind!=='field')return;
    if(c.name==="Afterparty at Lizzie's"){UI.afterparty={cardId:c.id};openDialog();return;}
    return go(src=>run(()=>P.program(s,c.id,src,{})));
  }
  if(c.type==='Gear')return say('裝備要裝在自己的單位上：點那個單位');
}
function clickLegend(l){
  if(UI.paying&&pickSource('legend',l.id))return;
  if(!canAct())return say('對手回合中，等對手行動完再操作');
  if(UI.sel){const c=s.player.hand.find(x=>x.id===UI.sel);if(c?.type==='Gear'&&l.faceUp)return actOnTarget('myLegend',l.id);}
  if(!(myMain()||defending()))return say('只能在自己的主要階段或防守時使用傳奇');
  UI.sel=null;UI.attacker=null;UI.legend=UI.legend===l.id?null:l.id;render();
}
function clickMyUnit(u){
  if(UI.paying)return say('付費中：點 Eddies 或蓋著的傳奇，或按取消');
  if(UI.sel||defending())return actOnTarget('myUnit',u.id);
  if(!myMain())return;
  const t=C.targets(s,'player',u.id);
  if(!t.gigs&&!t.units.length){
    if(u.attackLockedBy)return say('這個單位在對手下回合開始前不能攻擊。');
    if(u.lag&&s.ai.units.some(d=>d.suppressEarlyAttack))return say('對手的鎮壓小隊使單位無法在登場回合攻擊。');
    if(u.requiresProgram&&!s.player.playedProgram)return say('本回合須先打出程式卡才能攻擊。');
    return say(u.attackReadyBlockersAhead&&u.ready&&!u.lag?'攻擊就緒的攔截單位時，你的街頭聲望必須高於對手。':C.lagBlocks(s,'player',u)?'這個單位剛登場（Lag），這回合不能攻擊':!u.ready?'這個單位已橫置，不能攻擊':'現在沒有合法的攻擊目標（對手單位必須是橫置的）');
  }
  UI.legend=null;UI.attacker=UI.attacker===u.id?null:u.id;render();
}
function primary(){
  if(charging)return;
  if(UI.paying)return say('先選完付費來源，或按取消');
  if(!s)return;
  if(s.finished){startNew();render();openDialog();return;}
  if(s.phase==='pregame'){openDialog();return;}
  if(defending())return run(()=>P.defend(s,{kind:'end'}));
  if(s.turn!=='player')return;
  if(s.phase==='start'&&s.step==='ready')return run(()=>P.ready(s));
  if(s.phase==='start'&&s.step==='draw')return run(()=>P.draw(s));
  if(s.phase==='main')return run(()=>P.pass(s));
}
function scheduleOpponent(){
  clearTimeout(oppTimer);
  if(!s||dealing||s.finished||E.pending(s)||s.turn!=='ai'||s.phase!=='opponent'||s.step!=='pendingBot')return;
  oppTimer=setTimeout(()=>{const d=s.ai.fixer.find(x=>x!==20)??s.ai.fixer[0];logWho='ai';run(()=>P.opponentTurn(s,d?rnd(d):null));logWho='me';},Math.max({fast:450,normal:900,slow:1800}[SET.speed]||900,fxBusyUntil-performance.now()));
}

/* ---------- who is about to win ----------
 * 7 gigs win at the start of their owner's own turn (at once in overtime), so the side that moves next comes first. */
function winWatch(){
  if(!s||s.finished||s.phase==='pregame')return null;
  const has=k=>s[k].gigs.length>=7,mine=s.turn==='player';
  if(s.overtime)return {who:'',text:'加時賽：先有 7 顆委託骰就贏',short:'先到 7 顆就贏'};
  if(mine&&has('ai'))return {who:'ai',text:'對手滿 7 顆，這回合要搶回來',short:'這回合要搶回來'};
  if(!mine&&has('player'))return {who:'player',text:'守住這回合，你就贏了',short:'守住這回合就贏'};
  if(mine&&has('player'))return {who:'player',text:'撐過對手下一回合，你就贏了',short:'撐過對手就贏'};
  if(!mine&&has('ai'))return {who:'ai',text:'對手滿 7 顆，你下回合要搶回來',short:'下回合要搶回來'};
  return null;
}
function renderWin(){
  const w=winWatch(),n=$('winWatch');
  if(w)n.textContent=w.short;n.classList.toggle('is-on',!!w);n.classList.toggle('is-rival',w?.who==='ai');
  [['player','myGig','我的委託','守住就贏'],['ai','rivalGig','對手委託','搶回骰子']].forEach(([k,id,name,alert])=>{
    const box=$(id),l=box.querySelector('.bt-gig-lbl'),on=w?.who===k;l.textContent=on?alert:name;l.classList.toggle('is-alert',on);
    box.querySelectorAll('.bt-bar i').forEach((c,i)=>c.classList.toggle('is-on',i<s[k].gigs.length));});
}

/* desktop fields: units are as tall as the field until the row is full, then the whole row shrinks together.
 * A ready unit is about 5/7 as wide as it is tall, a spent one is square. */
function fitUnits(){
  for(const id of ['myUnits','rivalUnits']){
    const box=$(id),n=box.children.length;box.style.removeProperty('--fit');
    if(!n||innerWidth<=760)continue;
    const h=Math.min(box.clientHeight,264),pad=8,gap=parseFloat(getComputedStyle(box).columnGap)||0;
    let w=0;for(const u of box.children)w+=u.classList.contains('is-spent')?h:(h-pad)*5/7+pad;
    const room=box.clientWidth-gap*(n-1);
    if(w>room)box.style.setProperty('--fit',(Math.max(84,room/w*h-2)/box.clientHeight).toFixed(3));
  }
}

/* ---------- guidance line ---------- */
function guide(){
  if(!s)return '載入中…';
  if(UI.paying)return '付費：點就緒的 Eddies 或蓋著的傳奇，還要 '+(UI.paying.n-UI.paying.picked.length)+' 個。';
  if(s.finished){const r=E.resultSummary(s);return r.title+'：'+r.reason;}
  if(s.phase==='pregame')return '先完成開局：雙方擲 d20 決定先後攻，再決定要不要重抽起手。';
  if(E.pending(s))return E.pending(s).who==='player'?'先在中間的視窗完成待結算能力，才能繼續。':'對手正在處理能力…';
  if(defending()){const p=s.pendingAttack,a=s.ai.units.find(u=>u.id===p.attackerId);const tgt=p.target.kind==='gig'?'你的委託區':(zh(s.player.units.find(u=>u.id===p.target.defenderId)?.name||'你的單位'));
    return '對手攻擊：'+zh(a?.name||'')+'（'+C.power(a)+' PWR）→ '+tgt+'。可以攔截、用亮起的 Quick，或按「不反應」。';}
  const win=winWatch();
  if(s.turn==='ai')return win?'對手行動中。'+win.text+'。':'對手行動中…';
  if(s.phase==='start'){if(s.step==='ready')return '先重置資源：橫置的傳奇、Eddies 和單位轉回就緒。';if(s.step==='draw')return '從牌庫抽 1 張牌。';if(s.step==='roll')return '點合事佬區（左邊那排骰子）的一顆骰子擲出；d20 要留到最後。';}
  if(UI.attacker)return '選攻擊目標：點亮起的對手委託區，或點亮起的對手單位（必須是橫置的）。';
  if(UI.legend){const l=s.player.legends.find(x=>x.id===UI.legend);return l?.faceUp?'已翻開的傳奇：'+zh(l.name):'呼叫這張傳奇要付 1 €$，每回合一次。';}
  if(UI.sel){const c=s.player.hand.find(x=>x.id===UI.sel);if(c){const why=whyNot(c);
    if(sellable(c)&&!playable(c))return '點資源區變賣「'+zh(c.name)+'」'+(why?'（'+why+'，不能出牌）':'');
    if(!playable(c))return why||'這張牌現在不能出';
    const verb=c.type==='Gear'?'點自己的單位裝備':c.name==='Floor It'&&s.ai.units.length?'點一張對手單位當目標':'點場地打出';
    return verb+'「'+zh(c.name)+'」（'+playCost(c)+' €$）'+(sellable(c)?'，或點資源區變賣':'');}}
  if(win&&win.who)return win.text+'。';
  return '點兩下手牌出牌（或點卡再點目標）；點自己的單位再點目標攻擊；點蓋著的傳奇呼叫。';
}
function renderHint(){const h=$('hint');h.textContent=flash||guide();h.classList.toggle('is-error',!!flash);h.classList.toggle('is-select',!flash&&!!(UI.sel||UI.attacker||UI.legend));}

/* ---------- rendering ---------- */
function legendNode(l,mine){
  const known=l.faceUp||(mine&&l.knownToOwner);
  let node;
  if(l.faceUp){const f=facts(l);node=el('figure','bt-card');node.append(el('figcaption',null,f.zh),cardImg(f));}
  else node=el('div','bt-back is-legend');
  node.classList.toggle('is-spent',!l.ready);node.dataset.lid=l.id;
  if(known)previewOn(node,l);
  if(mine){node.tabIndex=0;node.setAttribute('role','button');node.setAttribute('aria-label',(l.faceUp?zh(l.name):'蓋著的傳奇')+(l.ready?'，就緒':'，已橫置'));
    node.classList.toggle('is-selected',UI.legend===l.id);
    const c=UI.sel&&s.player.hand.find(x=>x.id===UI.sel);
    node.classList.toggle('is-target',!!(c&&c.type==='Gear'&&l.faceUp&&playable(c)));
    node.addEventListener('click',()=>clickLegend(l));node.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();clickLegend(l);}});
    node.dataset.drop='myLegend';node.dataset.id=l.id;}
  return node;
}
function unitNode(u,mine){
  const f=facts(u),w=el('div','bt-unit');w.dataset.id=u.id;w.classList.toggle('is-spent',!u.ready);
  const c=el('figure','bt-card');c.tabIndex=0;c.append(el('figcaption',null,f.zh),cardImg(f));
  c.append(el('i','bt-power',String(C.power(u))));
  const showLag=C.lagBlocks(s,mine?'player':'ai',u);
  if(showLag)c.append(el('i','bt-lag','LAG'));
  previewOn(c,u);w.append(c);
  const tag=!u.ready?'橫置':!showLag&&(u.cannotAttack||u.attackLockedBy)?'不能攻擊':'';
  if(tag){const n=el('i','bt-state'+(u.ready?' is-no':''),tag);n.setAttribute('aria-hidden','true');w.append(n);}
  (u.gear||[]).forEach((g,gi)=>{const t=el('button','bt-gear',facts(g).zh);t.type='button';t.style.setProperty('--gi',-gi);previewOn(t,g);w.append(t);});
  if(mine){w.dataset.drop='myUnit';c.setAttribute('role','button');c.setAttribute('aria-label',f.zh+'，戰力 '+C.power(u)+(u.ready?'，就緒':'，已橫置')+(showLag?'，Lag':tag&&u.ready?'，不能攻擊':''));
    w.addEventListener('click',()=>clickMyUnit(u));/* a gear label can cover most of the card: clicking it picks its unit; hover still previews the gear */c.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();clickMyUnit(u);}});}
  else{w.dataset.drop='rivalUnit';w.addEventListener('click',()=>actOnTarget('rivalUnit',u.id));}
  return w;
}
function renderHand(){
  if(s.phase==='pregame'&&!UI.handShown){$('hand').replaceChildren();$('handCount').textContent=0;return;}
  const p=s.player,n=p.hand.length,q=quickIds();
  $('hand').replaceChildren(...p.hand.map((card,i)=>{
    const f=facts(card),b=el('button','bt-hcard'),off=i-(n-1)/2,canPlay=playable(card)||q.has(card.id);
    // a card you can neither play nor sell right now can't be picked up; hovering still shows it
    const locked=canAct()&&!canPlay&&!sellable(card);
    b.type='button';b.classList.toggle('is-playable',canPlay);b.classList.toggle('is-sellable',!canPlay&&sellable(card));b.classList.toggle('is-locked',locked);
    if(locked)b.setAttribute('aria-disabled','true');
    b.draggable=false;b.dataset.id=card.id;
    b.style.setProperty('--r',(off*4.5)+'deg');b.style.setProperty('--dy',(off*off*2)+'px');
    b.setAttribute('aria-pressed',String(UI.sel===card.id));
    b.setAttribute('aria-label',f.zh+'，'+(TYPE[f.type]||'')+(f.cost!=null?'，費用 '+playCost(card):'')+(canPlay?'，可以出':''));
    const cost=el('i','bt-cost',playCost(card)??'');cost.hidden=f.cost==null;
    b.append(el('span',null,f.zh),cost,cardImg(f));
    b.addEventListener('click',()=>{if(!canAct())return say(s.finished?'本局已結束':'對手回合中，等對手行動完再操作');if(locked)return say(whyNot(card)||'這張牌現在不能出');UI.paying=null;UI.attacker=null;UI.legend=null;UI.sel=UI.sel===card.id?null:card.id;refreshSelection();});
    b.addEventListener('dblclick',e=>{e.preventDefault();if(!canAct()||locked)return;UI.attacker=null;UI.legend=null;UI.sel=card.id;quickPlay(card);});
    previewOn(b,card);return b;
  }));
  {const lk=UI.sel&&$('hand').querySelector('.bt-hcard.is-locked[data-id="'+UI.sel+'"]');if(lk){UI.sel=null;lk.setAttribute('aria-pressed','false');}}
  $('hand').classList.toggle('is-acting',myMain()||defending());
  $('hand').classList.toggle('is-waiting',!canAct()&&s.phase!=='pregame');
  $('handCount').textContent=n;
}
function refreshSelection(){
  document.querySelectorAll('#hand .bt-hcard').forEach(b=>b.setAttribute('aria-pressed',String(UI.sel===b.dataset.id)));
  renderTargets();renderActions();renderHint();
}
// double-click a hand card: play it to its natural target when there is only one
function quickPlay(c){
  if(UI.paying)return;
  if(defending()&&quickIds().has(c.id))return actOnTarget(s.ai.units.length?'rivalUnit':'field',s.pendingAttack.attackerId);
  if(!playable(c)){
    if(sellable(c))return actOnTarget('eddies');
    refreshSelection();return say(whyNot(c)||'這張牌現在不能出');
  }
  if(c.type==='Unit')return actOnTarget('field');
  if(c.type==='Program'){if(c.name==='Floor It'&&s.ai.units.length){refreshSelection();return say('Floor It：點一張對手單位當目標');}return actOnTarget('field');}
  if(c.type==='Gear'){const hosts=gearHosts();if(hosts.length===1)return actOnTarget(s.player.units.length?'myUnit':'myLegend',hosts[0].id);refreshSelection();return say('點一個要裝備的單位');}
}
function renderTargets(){requestAnimationFrame(drawAttack);
  {const P_=UI.paying,pool=P_?new Set(sources().filter(x=>x.id!==P_.exclude).map(x=>x.id)):new Set(),got=new Set(P_?P_.picked.map(x=>x.id):[]);
   document.querySelectorAll('#eddieCards .bt-eddie,#myLegends [data-lid]').forEach(n=>{const id=n.dataset.id||n.dataset.lid;n.classList.toggle('is-pay',pool.has(id)&&!got.has(id));n.classList.toggle('is-paid',got.has(id));});
   document.body.classList.toggle('is-paying',!!P_);}
  const c=UI.sel&&s.player.hand.find(x=>x.id===UI.sel);
  const field=!!c&&playable(c)&&(c.type==='Unit'||(c.type==='Program'&&!(c.name==='Floor It'&&s.ai.units.length)));
  const gear=!!c&&playable(c)&&c.type==='Gear';
  const floor=!!c&&((playable(c)&&c.name==='Floor It')||(defending()&&quickIds().has(c.id)&&c.name==='Floor It'));
  $('myField').classList.toggle('is-target',field);
  $('myEddies').classList.toggle('is-target',!!c&&sellable(c));
  const atk=UI.attacker?C.targets(s,'player',UI.attacker):{units:[],gigs:false};
  $('rivalGig').classList.toggle('is-target',atk.gigs);
  const blockers=defending()?new Set(C.blockers(s).map(b=>b.id)):new Set();
  document.querySelectorAll('#myUnits .bt-unit').forEach(u=>{u.classList.toggle('is-target',gear||blockers.has(u.dataset.id));u.classList.toggle('is-selected',UI.attacker===u.dataset.id);});
  document.querySelectorAll('#rivalUnits .bt-unit').forEach(u=>u.classList.toggle('is-target',atk.units.includes(u.dataset.id)||floor));
  const pa=s.pendingAttack;
  document.querySelectorAll('#rivalUnits .bt-unit').forEach(u=>u.classList.toggle('is-attacker',!!pa&&pa.attackingSide==='ai'&&pa.attackerId===u.dataset.id));
  document.querySelectorAll('#myUnits .bt-unit').forEach(u=>u.classList.toggle('is-threat',!!pa&&pa.attackingSide==='ai'&&pa.target?.kind==='unit'&&pa.target.defenderId===u.dataset.id));
  $('myGig').classList.toggle('is-threat',!!pa&&pa.attackingSide==='ai'&&pa.target?.kind==='gig');
  document.querySelectorAll('#myUnits .bt-unit').forEach(u=>u.classList.toggle('is-attacker',!!pa&&pa.attackingSide==='player'&&pa.attackerId===u.dataset.id));
}
const SPEND_TEXT=l=>l.spendSwap?"交換雙方各一顆委託骰":l.spendCopy?'把一顆委託骰改成另一方骰子的點數':l.legendEffect==='judy'?'棄置牌庫頂，若是程式可加入手牌':l.spendGig===1?'調整一顆委託骰 ±1':l.spendGig>0?'提高一顆委託骰最多 '+l.spendGig:'降低一顆委託骰最多 '+(-l.spendGig);
function renderActions(){
  const box=$('actions');box.replaceChildren();
  const btn=(label,fn,primaryStyle)=>{const b=el('button',primaryStyle?'bt-primary bt-sm':'bt-chip bt-sm',label);b.type='button';b.addEventListener('click',fn);box.append(b);return b;};
  if(UI.paying){box.append(el('span','bt-pay-count','付費 '+UI.paying.picked.length+' / '+UI.paying.n+' €$'));btn('取消',()=>{UI.paying=null;render();});return;}
  const abilities=E.abilityList(s,'player').filter(a=>!UI.legend||a.id===UI.legend);
  if(abilities.length&&!UI.sel&&!UI.attacker)btn('發動能力',()=>{
    const list=el('div','bt-choices');
    for(const a of abilities){
      const b=el('button','bt-choice');b.type='button';
      b.append(cardImg(facts(a.source)),el('span',null,zh(a.source)+' · '+a.label+'（'+a.cost+' €$）'));
      b.onclick=()=>{closeDialog();UI.legend=null;pay(a.cost,a.id,src=>run(()=>P.activate(s,a.id,a.mode,src)));};
      list.append(b);
    }
    dlg('SPEND','選擇要發動的能力',[list],[['取消',closeDialog]]);
  },true);
  if(UI.legend){
    const l=s.player.legends.find(x=>x.id===UI.legend);
    if(l&&!l.faceUp&&myMain()&&!s.player.calledThisTurn&&s.player.units.some(u=>u.freeCallAura))
      btn('免費呼叫傳奇',()=>{UI.legend=null;run(()=>P.callLegend(s,l.id,[]));},true);
    if(l&&!l.faceUp){const b=btn('呼叫傳奇（1 €$）',()=>pay(1,l.id,src=>run(()=>P.callLegend(s,l.id,src)),'可用 €$ 不足：呼叫要 1 €$'),true);b.disabled=!!s.player.calledThisTurn;if(s.player.calledThisTurn)b.title='每回合只能呼叫一次';}
    /* a ready face-up Legend with a {Spend} ability: spend it to use that ability (engine checks the timing) */
    if(l&&l.faceUp&&(l.spendSwap||l.spendGig||l.spendCopy||l.legendEffect==='judy')){const b=btn('橫置能力：'+SPEND_TEXT(l),()=>{UI.legend=null;run(()=>P.spendLegend(s,l.id));},true);
      if(!P.canSpendLegend||!P.canSpendLegend(s,l.id)){b.disabled=true;b.title=l.ready?'只能在自己的主要階段、沒有待結算效果時使用':'這張傳奇已橫置，下回合重置後才能再用';}}
    if(l&&l.goSolo&&myMain()){const price=window.NCTV3Actions.soloCost(s,'player',l);btn('獨武俠 Go Solo（'+price+' €$）',()=>pay(price,l.id,src=>run(()=>P.goSolo(s,l.id,src))),true);}
    btn('取消',()=>{UI.legend=null;render();});
  }else if(UI.sel||UI.attacker){btn('取消選取',()=>{reset();render();});}
}
function render(){
  if(!s)return;
  pv.hidden=true;document.body.classList.remove('is-hand-preview'); // the hovered card may be replaced by this render and never get mouseleave
  const p=s.player,a=s.ai;
  // steps + round
  const cur=s.turn==='player'?(s.phase==='start'?s.step:s.phase==='main'?'main':''):'';
  const order=['ready','draw','roll','main'],ci=order.indexOf(cur);
  document.querySelectorAll('#steps [data-step]').forEach(li=>{const i=order.indexOf(li.dataset.step);li.className=i===ci?'is-current':ci>=0&&i<ci?'is-done':'';li.toggleAttribute('aria-current',i===ci);});
  $('round').textContent='ROUND '+(s.round||1);
  const pre=s.phase==='pregame';$('turnTag').textContent=s.finished?'本局結束':pre?'開局':s.turn==='player'?'你的回合':'對手回合';$('turnTag').classList.toggle('is-rival',!pre&&s.turn!=='player'&&!s.finished);
  // primary
  const pb=$('primary');let label='結束回合',dis=false;
  if(s.finished)label='再來一場';else if(s.phase==='pregame')label='開局';else if(E.pending(s)){label='先完成選擇';dis=true;}
  else if(defending())label='不反應';else if(s.turn!=='player'){label='對手行動中';dis=true;}
  else if(s.phase==='start')({ready:()=>label='重置資源',draw:()=>label='抽 1 張',roll:()=>{label='選一顆骰子';dis=true;}})[s.step]?.();
  pb.textContent=label;pb.disabled=dis;
  // counts
  $('myDeck').textContent=p.deck.length;$('myTrash').textContent=(p.trash||[]).length;
  $('rivalDeck').textContent=a.deck.length;$('rivalTrash').textContent=(a.trash||[]).length;
  $('rivalHandCount').textContent=a.hand.length;$('rivalDeckName').textContent=deckName(s.opponentDeckKey);$('myDeckName').textContent=deckName(s.deckKey);
  $('rivalMiniHand').replaceChildren(...a.hand.slice(0,8).map(()=>el('i')));
  // dice
  const rollable=s.turn==='player'&&s.phase==='start'&&s.step==='roll'&&!E.pending(s);
  $('myDice').classList.toggle('is-choosing',rollable);
  $('myDice').replaceChildren(...[20,12,10,8,6,4].map(side=>{const b=el('button','bt-die');b.type='button';b.dataset.sides=side;paint(b);
    const has=p.fixer.includes(side);b.disabled=!has||(rollable&&side===20&&p.fixer.length>1);b.classList.toggle('is-used',!has);
    b.setAttribute('aria-label','d'+side+(has?'':'（已擲出）')+(side===20&&p.fixer.length>1?'，必須最後擲':''));
    b.addEventListener('click',()=>{if(!rollable)return;if(side===20&&p.fixer.length>1)return say('d20 必須最後擲出');run(()=>P.roll(s,side,rnd(side)));});return b;}));
  $('rivalDice').replaceChildren(...[4,6,8,10,12,20].map(side=>die(side,null,a.fixer.includes(side)?'':'is-used')));
  $('myGigDice').replaceChildren(...p.gigs.map(g=>die(g.sides,g.value,'is-mine')));
  $('rivalGigDice').replaceChildren(...a.gigs.map(g=>die(g.sides,g.value,'is-rival')));
  renderWin();
  $('myScore').firstChild.textContent=p.gigs.length;$('rivalScore').firstChild.textContent=a.gigs.length;
  $('myCred').textContent=p.gigs.reduce((t,g)=>t+g.value,0);$('rivalCred').textContent=a.gigs.reduce((t,g)=>t+g.value,0);
  // eddies
  const eddies=(list)=>list.map(e=>{const d=el('div','bt-eddie'+(e.ready?'':' is-spent'));d.dataset.id=e.id;return d;});
  $('eddieCards').replaceChildren(...eddies(p.eddies));$('eddieCards').classList.toggle('is-crowded',p.eddies.length>5);$('rivalEddies').classList.toggle('is-crowded',a.eddies.length>5);$('eddieCards').style.setProperty('--n',p.eddies.length);$('rivalEddies').style.setProperty('--n',a.eddies.length);$('eddieCount').textContent=p.eddies.filter(e=>e.ready).length+' / '+p.eddies.length;
  $('rivalEddies').replaceChildren(...eddies(a.eddies));$('rivalEddieCount').textContent=a.eddies.filter(e=>e.ready).length+' / '+a.eddies.length;
  $('myEddies').classList.toggle('can-sell',myMain()&&!p.soldThisTurn);
  // legends
  const keepLabel=box=>box.querySelector('.bt-lbl');
  $('myLegends').replaceChildren(keepLabel($('myLegends')),...p.legends.map(l=>legendNode(l,true)));
  $('rivalLegends').replaceChildren(keepLabel($('rivalLegends')),...a.legends.map(l=>legendNode(l,false)));
  // units
  $('myUnits').replaceChildren(...p.units.map(u=>unitNode(u,true)));$('fieldEmpty').hidden=p.units.length>0;
  $('rivalUnits').replaceChildren(...a.units.map(u=>unitNode(u,false)));
  fitUnits();
  // log
  {const items=[];let lastRound=null;const WHO={me:'你',ai:'對手',sys:'系統'};
   const bare=e=>e.who==='ai'?e.text.replace(/^對手[：:\s]*/,''):e.who==='me'?e.text.replace(/^(你|我方)[：:\s]*/,''):e.text;
   logLines.forEach((e,i)=>{const t=bare(e),nx=logLines[i+1];
     if(nx&&nx.who===e.who&&t.length<nx.text.length&&bare(nx).startsWith(t))return;
     if(e.round!==lastRound&&e.who!=='sys'){lastRound=e.round;items.push(el('li','bt-log-round','ROUND '+e.round));}
     const prev=items[items.length-1],li=el('li','bt-log-'+e.who);
     if(prev&&prev.dataset.who===e.who){li.classList.add('is-cont');prev.classList.add('is-grouped');}
     li.dataset.who=e.who;li.append(el('b','bt-log-who',WHO[e.who]||''),el('span',null,t));items.push(li);});
   $('logList').replaceChildren(...items);}
  renderHand();renderTargets();renderActions();renderHint();
  preloadFull();
  if(E.pending(s)?.who==='player'||s.finished&&!endHold)openDialog();else if(!$('dialog').hidden&&s.phase!=='pregame'&&!UI.afterparty&&!confirmConcede)closeDialog();
}

/* ---------- drag & drop / click targets on zones ---------- */
function dropKind(t){const z=t.closest('[data-drop]');return z?{kind:z.dataset.drop,id:z.dataset.id||null,el:z}:null;}
const mat=$('mat');
$('myField').addEventListener('click',ev=>{if(ev.target.closest('.bt-unit'))return;actOnTarget('field');});
$('myEddies').addEventListener('click',ev=>{if(UI.paying){const e=ev.target.closest('.bt-eddie');if(e&&e.dataset.id)pickSource('eddie',e.dataset.id);else say('點一個就緒的 Eddie');return;}actOnTarget('eddies');});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&UI.paying&&$('dialog').hidden){UI.paying=null;render();}});
$('rivalGig').addEventListener('click',()=>actOnTarget('rivalGig'));
$('primary').addEventListener('click',primary);
function syncAutopay(){$('autopay').setAttribute('aria-pressed',String(autoPayOn));$('autopay').textContent=autoPayOn?'自動付費':'手動付費';}
$('autopay').addEventListener('click',()=>{autoPayOn=!autoPayOn;try{localStorage.setItem('nct-bt-autopay',autoPayOn?'1':'0');}catch(e){}if(autoPayOn&&UI.paying){const {n,exclude,then}=UI.paying;UI.paying=null;then(autoPay(n,exclude));}syncAutopay();renderHint();});
syncAutopay();
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(!$('log').hidden){setLog(false);return;}if(UI.sel||UI.attacker||UI.legend){reset();render();}});

/* ---------- dialogs: opening, card-effect choices, Afterparty, concede, result ---------- */
let confirmConcede=false;
function closeDialog(){$('dialog').hidden=true;document.body.classList.remove('is-soft-dialog','is-hand-lit');}
function dlg(kicker,title,bodyNodes,buttons,{soft=false,lit=false}={}){
  $('dialog').classList.toggle('is-soft',soft);document.body.classList.toggle('is-soft-dialog',soft);document.body.classList.toggle('is-hand-lit',lit);
  $('dialogKicker').textContent=kicker;$('dialogTitle').textContent=title;
  $('dialogBody').replaceChildren(...bodyNodes.filter(Boolean));
  $('dialogNav').replaceChildren(...buttons.map(([label,fn,opts={}])=>{const b=el('button',opts.primary?'bt-primary':'bt-chip',label);b.type='button';b.disabled=!!opts.disabled;b.addEventListener('click',fn);return b;}));
  const wasHidden=$('dialog').hidden;$('dialog').hidden=false;if(wasHidden)$('dialogTitle').focus();
}
const para=t=>el('p',null,t);window.__btDlg=dlg;
function choiceGrid(items,{multi=false,max=1,key='sel'}={}){
  const grid=el('div','bt-choices');const picked=UI.choice[key]||(UI.choice[key]=[]);
  /* drop picks that are not offered any more (effect ids restart each game, so an old selection could otherwise linger) */
  for(let i=picked.length-1;i>=0;i--)if(!items.some(it=>it.id===picked[i]&&!it.disabled))picked.splice(i,1);
  items.forEach(it=>{const b=el('button','bt-choice');b.type='button';b.setAttribute('aria-pressed',String(picked.includes(it.id)));b.disabled=!!it.disabled;
    if(it.card){const f=facts(it.card);if(f.img)b.append(cardImg(f));previewOn(b,it.card);}
    b.append(el('span',null,it.label));
    b.addEventListener('click',()=>{const i=picked.indexOf(it.id);if(i>=0)picked.splice(i,1);else{if(!multi)picked.length=0;if(picked.length<max)picked.push(it.id);}openDialog();});
    grid.append(b);});
  return grid;
}
const picks=key=>UI.choice[key]||[];
function openDialog(){
  if(!s)return;
  if(confirmConcede){dlg('CONCEDE','確定要認輸嗎？',[para('認輸會立刻結束這一局，算對手獲勝。')],[['取消',()=>{confirmConcede=false;closeDialog();}],['認輸',()=>{confirmConcede=false;closeDialog();run(()=>P.concede(s));},{primary:true}]]);return;}
  if(s.finished){const r=E.resultSummary(s);dlg('GAME OVER',r.title,[para(r.reason),para('ROUND '+s.round+' · 我方委託 '+s.player.gigs.length+' / 對手委託 '+s.ai.gigs.length)],[['看一下桌面',closeDialog],['再來一場',()=>{s=newGame();logLines=[];addLog('新的一局','sys');reset();UI.handShown=false;render();openDialog();},{primary:true}]]);return;}
  if(s.phase==='pregame')return openingDialog();
  const e=E.pending(s);
  if(e&&e.who==='player')return effectDialog(e);
  if(UI.afterparty)return afterpartyDialog();
  closeDialog();
}
function openingDialog(){
  const o=s.opening||{};
  if(UI.duel){const u=UI.duel;const me=duelDie('我方',null,false),them=duelDie('對手',null,true);const box=el('div','bt-d20-duel');box.append(me.f,el('span','bt-vs','VS'),them.f);
    dlg('OPENING','擲 d20…',[box],[['擲骰中',()=>{},{primary:true,disabled:true}]]);
    if(calm()){UI.tie=(s.opening||{}).winner?null:{a:u.a,b:u.b};UI.duel=null;openDialog();return;}
    sfx('dice');setTimeout(()=>sfx('dice'),500);setTimeout(()=>sfx('dice'),1000);[me,them].forEach((x,i)=>{x.d.classList.add('is-tumbling');const v=i?u.b:u.a;let t=setInterval(()=>{x.b.textContent=String(1+Math.floor(fxRandom()*20));},60);setTimeout(()=>{clearInterval(t);x.b.textContent=String(v);const r=x.d.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,i===1,true);},900);});
    setTimeout(()=>{UI.tie=(s.opening||{}).winner?null:{a:u.a,b:u.b};UI.duel=null;openDialog();},1700);return;}
  if(!o.winner){const tie=UI.tie;const parts=[...(tie?[]:[deckPicker()]),para('雙方各擲一顆 d20，點數高的一方選擇先攻或後攻；同點重擲。')];
    if(tie){const box=el('div','bt-d20-duel');box.append(duelDie('我方',tie.a,false).f,el('span','bt-vs','VS'),duelDie('對手',tie.b,true).f);parts.unshift(box);parts.push(para('同點，再擲一次。'));}
    dlg('OPENING','擲 d20 決定先後攻',parts,[['擲 d20',()=>{const a=rnd(20),b=rnd(20);logWho='sys';const okR=run(()=>P.rollForOrder(s,a,b));logWho='me';if(!okR)return;UI.duel={a,b};openDialog();},{primary:true}]]);return;}
  if(!o.orderChosen){
    const duel=el('div','bt-d20-duel');duel.append(duelDie('我方',o.playerRoll,false,o.winner==='player').f,el('span','bt-vs','VS'),duelDie('對手',o.rivalRoll,true,o.winner==='ai').f);
    const rolls=el('div');rolls.append(duel,para(o.winner==='player'?'你取得選擇權。':'對手取得選擇權，對手會選擇先攻。'));
    if(o.winner==='player')dlg('OPENING','你要先攻還是後攻？',[rolls],[['我方後攻',()=>{run(()=>P.chooseOrder(s,'ai'));openDialog();}],['我方先攻',()=>{run(()=>P.chooseOrder(s,'player'));openDialog();},{primary:true}]]);
    else dlg('OPENING','對手先攻',[rolls],[['繼續',()=>{run(()=>P.chooseOrder(s,'ai'));openDialog();},{primary:true}]]);
    return;
  }
  if(!o.handDecisions?.player){
    if(!UI.handShown){closeDialog();UI.handShown=true;render();dealing=true;deal(s.player.hand.map((_,k)=>k)).then(()=>{dealing=false;openDialog();});return;}
    if(dealing)return;
    dlg('MULLIGAN','起手 6 張：保留還是重抽？',[para((o.first==='player'?'你先攻。':'對手先攻。')+'下方就是你的起手。滑鼠移到卡上可以看效果。可以保留，或整手洗回牌庫重抽一次（可能抽回原牌）。')],
      [['整手重抽一次',mulligan],['保留這 6 張',()=>{run(()=>P.openingHand(s,'keep'));openDialog();},{primary:true}]],{soft:true});
    return;
  }
  dlg('READY',o.mulliganUsed?.player?'已重抽，準備開始':'已保留起手，準備開始',[para((o.first==='player'?'你先攻。先攻方開局時有 2 張傳奇是橫置的，第一回合能用的 €$ 比較少。':'對手先攻，開始後對手會先行動；對手開局有 2 張傳奇橫置。')+(o.handDecisions.ai==='mulligan'?'對手重抽了一次。':'對手保留起手。'))],
    [['開始對戰',startMatch,{primary:true}]],{lit:true});
}
function mulligan(){
  closeDialog();dealing=true;
  undeal().then(()=>{
    UI.handShown=false;
    if(!run(()=>P.openingHand(s,'mulligan'))){dealing=false;UI.handShown=true;render();return;}
    UI.handShown=true;render();
    return deal(s.player.hand.map((_,k)=>k));
  }).then(()=>{dealing=false;openDialog();});
}
function startMatch(){
  closeDialog();
  const dealt=UI.handShown;dealing=!dealt;
  if(!run(()=>P.beginOpening(s))){dealing=false;return;}
  (dealt?Promise.resolve():deal(s.player.hand.map((_,i)=>i))).then(()=>{dealing=false;if(!seenTour())openIntro();scheduleOpponent();});
}
const legendActions={lockReady:'對手單位在你下回合前不能重置',memory:'橫置對手單位，在你下回合前不能重置',synapse:'選擇交戰時獲得戰力加成的友方單位',control:'選擇本回合少搶一顆委託骰的對手單位',boost:'友方單位戰力 +2',protect:'保護友方單位免於交戰中被擊敗',weaken:'對手單位戰力 −2',spend:'橫置對手單位',judy:'友方單位戰力 +1'};
const EFFECT_TITLE={callChoice:'選擇呼叫效果',legendTarget:'選擇單位',extraSteal:'再搶一顆點數不同的委託骰',judyTake:'是否將程式加入手牌？',readyUnits:'重置最多 3 個友方單位',defeatGroup:'擊敗戰力 4 以下的對手單位',guessType:'猜牌庫頂的卡牌類型',chooseDebuff:'選擇一項效果',lockAttack:'選擇不能攻擊的對手單位',reducePower:'選擇戰力要降低的對手單位',selectTop:'從牌庫頂選牌',tradeGear:'擊敗一件友方裝備',discardPrograms:'選擇要棄置的程式',bottomUnit:'選擇要放回牌庫底的單位',copyGig:'複製委託骰點數',gearSearch:'從牌庫頂 3 張中選一張裝備',recoverUnit:'從棄牌區取回另一張單位卡',readyLegend:'重置一張正面朝上的傳奇卡',readyMatch:'重置戰力等於骰子點數的其他單位',grantSpeed:'另一個費用 5 以下的友方單位獲得腎上腺素',trashPick:'選一張牌加入手牌',boostFriendly:'友方單位本回合戰力 +2',bottomLowest:'選擇戰力最低的對手單位',order:'選擇結算順序',radioport:'Radioport：查看一張傳奇',peekOne:'查看一張蓋著的傳奇',peekResult:'傳奇內容',freeCall:'免費呼叫傳奇',defeatUnit:'選擇要擊敗的單位',defeatGear:'選擇要擊敗的裝備',offduty:'選擇要橫置的對手單位',spendUnit:'選擇要橫置的對手單位',swapGigs:'交換委託骰',shatteredDraw:'要抽 5 張嗎？',search:'Viktor：搜尋裝備',rippler:'Tetratronic Rippler：牌庫頂',discard:'選一張手牌棄置',readyEddies:'選擇要重置的 Eddie',adjust:'調整委託骰'};
function effectDialog(e){
  if(UI.choice.effectId!==e.id)UI.choice={effectId:e.id};
  const opts=E.options(s,e),title=EFFECT_TITLE[e.type]||('待結算：'+(e.source||e.type)),kick='EFFECT'+(e.source?' · '+zh(e.source):'');
  const send=choice=>run(()=>P.resolveEffect(s,choice));
  /* the card whose ability this is, shown at the top of every effect dialog */
  const srcF=e.source&&RETAIL[e.source]?facts(e.source):null;
  const srcNode=srcF?(()=>{const n=el('div','bt-eff-src');if(srcF.img)n.append(cardImg(srcF));const t=el('div');t.append(el('b',null,srcF.zh),el('span',null,srcF.text||srcF.textEn||''));n.append(t);previewOn(n,e.source);return n;})():null;
  const dlg=(k,t,nodes,btns,o)=>window.__btDlg(k,t,[srcNode,...nodes],btns,o);
  const legendItems=()=>opts.map(l=>({id:l.id,label:l.knownToOwner||l.faceUp?zh(l.name):'第 '+(s.player.legends.indexOf(l)+1)+' 張傳奇',card:l.knownToOwner?l:null}));
  const unitItems=()=>opts.map(u=>({id:(u.side||'')+':'+u.id,label:(u.side==='ai'||(!u.side&&s.ai.units.includes(u))?'對手 ':'我方 ')+zh(u.name)+'（'+C.power(u)+' PWR）',card:u}));
  const gigItems=list=>list.map(g=>({id:(g.side||'')+':'+g.id,label:(g.side==='ai'?'對手':'我方')+' d'+g.sides+'：'+g.value}));
  const split=v=>{const i=v.indexOf(':');return [v.slice(0,i),v.slice(i+1)];};
  switch(e.type){
    case 'ability':{
      const labels={programTarget:'選擇程式目標',johnny:'選擇可攻擊對手單位的友方單位',dum:'依裝備數增加戰力',guard:'賦予攔截',queen:'降低對手單位戰力',mox:'指定下回合必須攻擊的單位',diplomacy:'選擇友方單位',diplomat:'為對手選擇一個效果',dumCall:'要擊敗一件裝備嗎？',reroll:'目前 '+s.player.gigs.find(g=>g.id===e.gigId)?.value+' 點，要重擲嗎？',river:'免費打出一件裝備',riverTrash:'選擇一張牌棄置',pinch:'從棄牌區打出義體',cavalry:'移動哪一件裝備？',equip:'選擇裝備對象',steel:'免費打出單位',lizzy:'免費打出程式',relic:'從棄牌區打出單位',together:e.second?'選擇第二個單位':'從棄牌區打出最多兩個單位',heist:'選擇裝備的去向',soul:'支付費用打出程式',judyTop:'展示牌庫頂',overwatch:'棄置一張手牌',guardLoot:'棄一張牌再抽一張？',snipe:'擊敗已橫置的對手單位',sombreron:'支付費用增加戰力？',save:'要用阿傑代替被擊敗嗎？',prevent:'要棄牌保留委託骰嗎？'};
      const buttons=E.optionalModes.includes(e.mode)?[[e.mode==='dumCall'?'抽 1 張':e.mode==='reroll'?'保留點數':'略過',()=>send({skip:true})]]:[];
      const chosen=opts.find(o=>o.id===picks('sel')[0]);
      const items=opts.map(o=>({id:o.id,card:o.card,label:[o.card&&zh(o.card.name),o.label].filter(Boolean).join(' · ')}));
      buttons.push(['確認',()=>send({id:chosen.id}),{primary:true,disabled:!chosen}]);
      return dlg(kick,labels[e.mode]||title,[choiceGrid(items)],buttons);
    }
    case 'order':return dlg(kick,title,[para('同時觸發了多個能力，選一個先結算。'),choiceGrid(opts.map(c=>({id:c.id,label:zh(c.source||c.type)})))],[['結算這個',()=>send({effectId:picks('sel')[0]}),{primary:true,disabled:!picks('sel').length}]]);
    case 'radioport':return dlg(kick,title,[para('可以私下查看一張自己的蓋牌傳奇；符合條件時可以免費呼叫。'),choiceGrid(legendItems())],[['不查看',()=>send({skip:true})],['查看',()=>send({legendId:picks('sel')[0]}),{primary:true,disabled:!picks('sel').length}]]);
    case 'peekOne':return dlg(kick,title,[para('選一張自己的蓋牌傳奇私下查看（對手看不到）。'),choiceGrid(legendItems())],[['查看',()=>send({legendId:picks('sel')[0]}),{primary:true,disabled:!picks('sel').length}]]);
    case 'peekResult':return dlg(kick,title,[...(e.cards||[]).map(c=>para('第 '+c.position+' 張傳奇是：'+zh(c.name)))],[['知道了',()=>send({kind:'ack'}),{primary:true}]]);
    case 'freeCall':return dlg(kick,title,[para('可以免費翻開一張蓋牌傳奇（算這回合的呼叫）。'),choiceGrid(legendItems())],[['不呼叫',()=>send({})],['呼叫',()=>send({legendId:picks('sel')[0]}),{primary:true,disabled:!picks('sel').length}]]);
    case 'callChoice':return dlg(kick,title,[para('選一項效果。')],
      [['抽 1 張',()=>send({draw:true})],[legendActions[e.mode],()=>send({draw:false}),{primary:true,disabled:!opts.length}]]);
    case 'legendTarget':return dlg(kick,title,[para(legendActions[e.mode]),choiceGrid(unitItems())],
      [['確認',()=>send({unitId:split(picks('sel')[0])[1]}),{primary:true,disabled:!picks('sel').length}]]);
    case 'extraSteal':return dlg(kick,e.anyValue?'搶一顆委託骰':title,[choiceGrid(gigItems(opts.map(g=>({...g,side:'ai'}))))],
      [['搶骰',()=>send({gigId:split(picks('sel')[0])[1]}),{primary:true,disabled:!picks('sel').length}]]);
    case 'judyTake':return dlg(kick,title,[para(zh(e.name))],[['留在棄牌區',()=>send({take:false})],['加入手牌',()=>send({take:true}),{primary:true}]]);
    case 'guessType':return dlg(kick,title,[para('猜中後加入手牌並重置 1 個 Eddie，猜錯則棄置該牌。')],
      ['Unit','Gear','Program'].map(type=>[TYPE[type],()=>send({type})]));
    case 'chooseDebuff':return dlg(kick,title,[para('效果會套用至'+(e.all?'所有對手單位。':'一個對手單位。'))],
      [[e.all?'戰力 −5':'戰力 −4',()=>send({mode:'reducePower'})],['戰力 0 放回牌庫底',()=>send({mode:'bottomUnit'})]]);
    case 'reducePower':case 'lockAttack':return dlg(kick,title,[choiceGrid(unitItems())],
      [[e.type==='reducePower'?'戰力 −4':'禁止攻擊',()=>send({unitId:split(picks('sel')[0])[1]}),{primary:true,disabled:!picks('sel').length}]]);
    case 'spendGroup':{
      const count=Math.min(opts.length,e.max);
      return dlg(kick,'橫置 '+count+' 個對手單位',[choiceGrid(unitItems(),{multi:count>1,max:count})],
        [['橫置',()=>send({unitIds:picks('sel').map(id=>split(id)[1])}),{primary:true,disabled:picks('sel').length!==count}]]);
    }
    case 'readyUnits':case 'defeatGroup':{
      const ready=e.type==='readyUnits',max=Math.min(opts.length,e.max);
      const buttons=ready?[['略過',()=>send({unitIds:[]})]]:[];
      buttons.push([ready?'重置':'擊敗',()=>send({unitIds:picks('sel').map(id=>split(id)[1])}),{primary:true,disabled:!picks('sel').length}]);
      return dlg(kick,e.merc?'重置傭兵傳奇':title,[para(e.merc?'最多選 2 張已翻開的傭兵傳奇。':'最多選 '+max+' 個單位。'),choiceGrid(unitItems(),{multi:max>1,max})],buttons);
    }
    case 'selectTop':case 'discardPrograms':{
      const discard=e.type==='discardPrograms',max=Math.min(e.count??e.max,opts.length);
      const note=discard?'棄置 '+e.count+' 張程式，再將一個'+(e.count===2?'沒有裝備的':'')+'對手單位放回牌庫底。':
        e.matchGig?'可選任意張費用符合友方委託骰點數的牌，其餘放回牌庫底。':'選 1 至 '+max+' 張加入手牌，其餘放回牌庫底。';
      const buttons=discard?[['不棄牌',()=>send({skip:true})]]:[];
      buttons.push([discard?'棄置':picks('sel').length?'加入手牌':'全部放回牌庫底',()=>send({cardIds:picks('sel')}),{primary:true,disabled:picks('sel').length<(e.count??e.min)}]);
      return dlg(kick,title,[para(note),choiceGrid(opts.map(c=>({id:c.id,label:zh(c.name),card:c,disabled:c.disabled})),{multi:true,max})],buttons);
    }
    case 'tradeGear':return dlg(kick,title,[para('擊敗裝備後，擊敗一個費用 3 以下的對手單位。'),choiceGrid(opts.map(g=>({id:g.id,label:zh(g.name),card:g})))],
      [...(e.detonate?[]:[['不擊敗',()=>send({skip:true})]]),['擊敗',()=>send({gearId:picks('sel')[0]}),{primary:true,disabled:!picks('sel').length}]]);
    case 'bottomUnit':{
      const notes={zero:'選一個戰力為 0 的對手單位。',friendlyReady:'先選一個就緒的友方單位。',spent:'選一個已橫置的對手單位。',bare:'選一個沒有裝備的對手單位。',any:'選一個對手單位。'};
      return dlg(kick,title,[para(notes[e.mode]),choiceGrid(unitItems())],[['放回牌庫底',()=>send({unitId:split(picks('sel')[0])[1]}),{primary:true,disabled:!picks('sel').length}]]);
    }
    case 'copyGig':{
      const key=g=>g.side+':'+g.id,from=opts.find(g=>key(g)===picks('from')[0]);
      const valid=(a,b)=>a!==b&&(!e.cross||a.side!==b.side)&&b.sides>=a.value;
      const targets=from?opts.filter(g=>valid(from,g)):[];
      if(!targets.some(g=>key(g)===picks('to')[0]))UI.choice.to=[];
      const body=[para('先選來源，再選要改變點數的骰子。'),choiceGrid(gigItems(opts.filter(g=>opts.some(t=>valid(g,t)))),{key:'from'})];
      if(from)body.push(el('h3',null,'將下列骰子改為 '+from.value+' 點'),choiceGrid(gigItems(targets),{key:'to'}));
      return dlg(kick,title,body,[...(e.cross?[]:[['不調整',()=>send({skip:true})]]),['複製',()=>send({from:picks('from')[0],to:picks('to')[0]}),{primary:true,disabled:!picks('to').length}]]);
    }
    case 'trashPick':{
      /* show every card that was trashed; only the ones the ability allows can be picked */
      const milled=(e.ids||[]).map(id=>(s.player.trash||[]).find(c=>c.id===id)).filter(Boolean),okIds=new Set(opts.map(c=>c.id));
      const kind=TYPE[e.pickType]||e.pickType;
      if(e.trashTag){const shown=el('div','bt-choices is-static');milled.forEach(c=>{const x=el('div','bt-choice');const f=facts(c);if(f.img)x.append(cardImg(f));x.append(el('span',null,zh(c.name)));shown.append(x);});
        return dlg(kick,title,[para('棄置了牌庫頂 '+milled.length+' 張：'),shown,para('從棄牌區選 1 張 '+e.trashTag+' '+kind+' 加入手牌：'),opts.length?choiceGrid(opts.map(c=>({id:c.id,label:zh(c.name),card:c}))):para('棄牌區沒有符合的'+kind+'。')],
          [['加入手牌',()=>send({cardId:picks('sel')[0]}),{primary:true,disabled:!picks('sel').length}]]);}
      return dlg(kick,title,[para('棄置了牌庫頂 '+milled.length+' 張，可以從中選 1 張'+kind+'加入手牌：'),choiceGrid(milled.map(c=>({id:c.id,label:zh(c.name)+(okIds.has(c.id)?'':'（不是'+kind+'）'),card:c,disabled:!okIds.has(c.id)})))],
        [['加入手牌',()=>send({cardId:picks('sel')[0]}),{primary:true,disabled:!picks('sel').length}]]);
    }
    case 'gearSearch':case 'recoverUnit':return dlg(kick,title,[choiceGrid(opts.map(c=>({id:c.id,label:zh(c.name),card:c})))],[['加入手牌',()=>send({cardId:picks('sel')[0]}),{primary:true,disabled:!picks('sel').length}]]);
    case 'readyLegend':case 'readyMatch':case 'grantSpeed':
      return dlg(kick,title,[choiceGrid(opts.map(c=>({id:c.id,label:zh(c.name),card:c})))],[[e.type==='grantSpeed'?'獲得腎上腺素':'重置',()=>send({unitId:picks('sel')[0]}),{primary:true,disabled:!picks('sel').length}]]);
    case 'bottomLowest':case 'boostFriendly':return dlg(kick,title,[choiceGrid(unitItems())],[[e.type==='bottomLowest'?'放回牌庫底':'戰力 +2',()=>send({unitId:split(picks('sel')[0])[1]}),{primary:true,disabled:!picks('sel').length}]]);
    case 'defeatUnit':return dlg(kick,title,[para(e.ownOnly?'選擇一個自己的單位擊敗。':e.anyPower?'擊敗一個對手單位。':e.costMax!=null?'擊敗一個費用 '+e.costMax+' 以下的對手單位。':e.spentOnly?'選一個已橫置的單位擊敗。':'選一個戰力 '+e.powerMax+' 以下的單位擊敗。'),choiceGrid(unitItems())],[['擊敗',()=>{const [side,unitId]=split(picks('sel')[0]);send({unitId,side});},{primary:true,disabled:!picks('sel').length}]]);
    case 'fool':return dlg(kick,'決定對手展示牌的去向',opts.map(c=>para(zh(c.name))),
      [['讓對手加入手牌',()=>send({trash:false})],['棄置並讓對手抽 2 張',()=>send({trash:true})]]);
    case 'recoverAny':return dlg(kick,'從棄牌區取回一張牌',[choiceGrid(opts.map(c=>({id:c.id,label:zh(c.name),card:c})))],
      [['略過',()=>send({skip:true})],['加入手牌',()=>send({cardId:picks('sel')[0]}),{primary:true,disabled:!picks('sel').length}]]);
    case 'nocturne':return dlg(kick,'選擇夜曲效果',[],[
      ['抽 2 張',()=>send({mode:'draw'})],
      ['禁止單位攻擊',()=>send({mode:'nocturneLock'}),{disabled:!E.options(s,{...e,type:'nocturneLock'}).length}],
      ['獨武俠費用 −2 €$',()=>send({mode:'soloDiscount'}),{disabled:!E.options(s,{...e,type:'soloDiscount'}).length}]]);
    case 'soloDiscount':return dlg(kick,'選擇本回合獲得折扣的傳奇',[choiceGrid(opts.map(l=>({id:l.id,label:zh(l.name),card:l})))],
      [['確認',()=>send({legendId:picks('sel')[0]}),{primary:true,disabled:!picks('sel').length}]]);
    case 'nocturneLock':case 'cyber':return dlg(kick,e.type==='cyber'?'選擇已裝備的單位':'選擇下個己方回合前無法攻擊的單位',[choiceGrid(unitItems())],
      [['確認',()=>{const [side,unitId]=split(picks('sel')[0]);send({side,unitId});},{primary:true,disabled:!picks('sel').length}]]);
    case 'defeatGear':return dlg(kick,title,[para(e.detonate?'擊敗一件戰力 2 以下的對手裝備。':'可以選一件場上的裝備擊敗。'),choiceGrid(opts.map(g=>({id:g.side+':'+g.id,label:(g.side==='ai'?'對手 ':'我方 ')+zh(g.name),card:g})))],[['不擊敗',()=>send({skip:true})],['擊敗',()=>{const [side,gearId]=split(picks('sel')[0]);send({gearId,side});},{primary:true,disabled:!picks('sel').length}]]);
    case 'offduty':case 'spendUnit':return dlg(kick,title,[opts.length?choiceGrid(opts.map(u=>({id:u.id,label:zh(u.name)+'（'+C.power(u)+' PWR）',card:u}))):para('沒有符合條件的對手單位。')],[[opts.length?'橫置':'繼續',()=>send(opts.length?{unitId:picks('sel')[0]}:{}),{primary:true,disabled:opts.length>0&&!picks('sel').length}]]);
    case 'swapGigs':{const mine=opts.filter(g=>g.side===e.who),theirs=opts.filter(g=>g.side!==e.who);
      return dlg(kick,title,[para('選自己一顆、對手一顆委託骰互換（保留原點數）。'),el('h3',null,'我方'),choiceGrid(gigItems(mine),{key:'mine'}),el('h3',null,'對手'),choiceGrid(gigItems(theirs),{key:'theirs'})],
        [...(e.mandatory?[]:[['不交換',()=>send({skip:true})]]),['交換',()=>send({friendlyGigId:split(picks('mine')[0])[1],rivalGigId:split(picks('theirs')[0])[1]}),{primary:true,disabled:!(picks('mine').length&&picks('theirs').length)}]]);}
    case 'shatteredDraw':return dlg(kick,title,[para('可以選擇抽 5 張牌。')],[['不抽',()=>send({draw:false})],['抽 5 張',()=>send({draw:true}),{primary:true}]]);
    case 'search':return dlg(kick,title,[para('牌庫頂 5 張：最多選 2 張費用 2 以下的裝備加入手牌，其餘隨機放回牌庫底。'),choiceGrid(opts.map(c=>({id:c.id,label:zh(c.name)+'（'+(TYPE[c.type]||c.type)+'，'+c.cost+' €$）',card:c,disabled:!(c.type==='Gear'&&c.cost<=2)})),{multi:true,max:2})],[['確定（'+picks('sel').length+' 張）',()=>send({cardIds:picks('sel')}),{primary:true}]]);
    case 'rippler':return dlg(kick,title,[para('你的牌庫頂是：'+(opts[0]?zh(opts[0].name):'（沒有牌）')+'。要棄置它還是留在牌庫頂？')],[['留著',()=>send({trash:false})],['棄置',()=>send({trash:true}),{primary:true}]]);
    case 'discard':return dlg(kick,title,[choiceGrid(opts.map(c=>({id:c.id,label:zh(c.name),card:c})))],[['棄置',()=>send({cardId:picks('sel')[0]}),{primary:true,disabled:!picks('sel').length}]]);
    case 'readyEddies':{const need=Math.min(e.count,opts.length);return dlg(kick,title,[para('選 '+need+' 張已使用的 Eddie 重置。'),choiceGrid(opts.map((c,i)=>({id:c.id,label:'Eddie '+(s.player.eddies.indexOf(c)+1)})),{multi:true,max:need})],[['重置',()=>send({eddieIds:picks('sel')}),{primary:true,disabled:picks('sel').length!==need}]]);}
    case 'adjust':{
      const die=opts.find(g=>g.side+':'+g.id===picks('sel')[0]);
      const deltas=[];
      if(die){
        const min=Math.max(e.min,1-die.value),max=Math.min(e.max,die.sides-die.value);
        for(let d=min;d<=max;d++)if(d!==0)deltas.push(d);
      }
      if(!deltas.includes(Number(picks('delta')[0])))UI.choice.delta=[];
      const body=[para(e.exact?'選一顆委託骰調整 1 點。':'選一顆委託骰調整點數，或不調整。'),choiceGrid(gigItems(opts))];
      if(deltas.length){
        body.push(el('h3',null,'調整'),choiceGrid(deltas.map(d=>({id:String(d),label:d>0?'+'+d:String(d)})),{key:'delta'}));
      }else if(die)body.push(para('這顆骰子已達調整上限或下限，請換一顆或選「不調整」。'));
      return dlg(kick,title,body,[...(e.exact?[]:[['不調整',()=>send({delta:0})]]),
        ['調整',()=>send({gigId:die.id,side:die.side,delta:Number(picks('delta')[0])}),{primary:true,disabled:!die||!picks('delta').length}]]);
    }
    default:return dlg(kick,title,[para('這個能力需要選擇，但新桌面還沒有對應的畫面。')],[['略過',()=>send({}),{primary:true}]]);
  }
}
function afterpartyDialog(){
  const c=s.player.hand.find(x=>x.id===UI.afterparty?.cardId);if(!c){UI.afterparty=null;return closeDialog();}
  const gigs=[...s.player.gigs.map(g=>({...g,side:'player'})),...s.ai.gigs.map(g=>({...g,side:'ai'}))];
  dlg('PROGRAM','莉姿酒吧的續攤派對',[para('可以把任一顆委託骰的點數調整 ±1，或不調整。'),choiceGrid(gigs.map(g=>({id:g.side+':'+g.id,label:(g.side==='ai'?'對手':'我方')+' d'+g.sides+'：'+g.value}))),el('h3',null,'調整'),choiceGrid([{id:'-1',label:'-1'},{id:'1',label:'+1'}],{key:'delta'})],
    [['取消',()=>{UI.afterparty=null;UI.choice={};closeDialog();}],['不調整，直接打出',()=>{UI.afterparty=null;UI.choice={};closeDialog();pay(playCost(c),null,src=>run(()=>P.program(s,c.id,src,{side:'player',gigId:null,delta:0})));}],
     ['打出並調整',()=>{const v=picks('sel')[0],i=v.indexOf(':'),side=v.slice(0,i),gigId=v.slice(i+1),delta=Number(picks('delta')[0]);UI.afterparty=null;UI.choice={};closeDialog();pay(playCost(c),null,src=>run(()=>P.program(s,c.id,src,{side,gigId,delta})));},{primary:true,disabled:!(picks('sel').length&&picks('delta').length)}]]);
}
$('concedeBtn').addEventListener('click',()=>{if(!s||s.finished||s.phase==='pregame')return;confirmConcede=true;openDialog();});

/* ---------- card preview ---------- */
const pv=$('preview');let pvTimer=0;
function showPreview(card){
  clearTimeout(pvTimer);pv.classList.remove('is-out');const f=facts(card);
  const head=el('header');head.append(el('h2',null,f.zh),el('p','bt-pv-en',f.name));
  const stats=el('div','bt-pv-stats');
  [['類型',TYPE[f.type]||f.type],['費用',f.cost],['戰力',typeof card==='object'&&card.type==='Unit'&&s?C.power(card):f.type==='Gear'&&f.power!=null?'+'+f.power:f.power],['RAM',f.ram]].forEach(([k,v])=>{if(v==null||v==='')return;const box=el('div','bt-pv-stat');box.append(el('span',null,k),el('b',null,String(v)));stats.append(box);});
  const parts=[];
  const pic=el('div','bt-pv-pic');
  if(f.img){const img=cardImg(f);img.className='bt-pv-img';pic.append(img);
    // the small copy is already cached, so the picture shows at once; swap to the full art when it is ready
    const full=f.full||'';if(full&&full!==f.img){if(FULL_OK.has(full))img.src=full;else{const hi=new Image();hi.src=full;(hi.decode?hi.decode():new Promise((ok,no)=>{hi.onload=ok;hi.onerror=no;})).then(()=>{FULL_OK.add(full);if(img.isConnected)img.src=full;},()=>{});}}}
  const info=el('div','bt-pv-info');
  info.append(head,stats);if(f.sellTag&&f.type!=='Legend')info.append(el('span','bt-pv-sell','可變賣'));info.append(el('p','bt-pv-text',f.text||f.textEn||'（沒有能力文字）'));
  if(typeof card==='object'&&s&&s.phase!=='pregame'&&s.player.hand.some(c=>c.id===card.id)){const ok=playable(card)||quickIds().has(card.id);const st=el('p','bt-pv-state',ok?'現在可以出':(whyNot(card)||'現在不能出'));st.classList.toggle('is-ok',ok);info.append(st);}
  if(f.betaText)info.append(el('p','bt-pv-note','零售版印刷文字與 Beta 版不同，中文為 Beta 版翻譯。'));
  pv.replaceChildren(...(f.img?[pic]:[]),info);pv.classList.toggle('has-pic',!!f.img);pv.hidden=false;
}
const FULL_OK=new Set();
function preloadFull(){
  if(!s)return;const names=new Set([...s.player.hand,...s.player.units,...s.ai.units,...s.player.legends.filter(l=>l.faceUp||l.knownToOwner),...s.ai.legends.filter(l=>l.faceUp)].map(c=>c.name));
  const todo=[...names].filter(n=>!EXTRA.has(n)).map(n=>facts(n).full).filter(u=>u&&!FULL_OK.has(u));
  const next=()=>{const u=todo.shift();if(!u)return;const im=new Image();im.onload=()=>{FULL_OK.add(u);idle(next);};im.onerror=()=>idle(next);im.src=u;};
  idle(next);
}
const idle=fn=>('requestIdleCallback' in window?requestIdleCallback(fn,{timeout:1500}):setTimeout(fn,200));
/* leaving a card: wait a beat (sliding to the next card keeps everything up), then fade the dim and the preview out together */
function hidePreview(){clearTimeout(pvTimer);pvTimer=setTimeout(()=>{document.body.classList.remove('is-hand-preview');
  if(calm()||pv.hidden){pv.hidden=true;return;}pv.classList.add('is-out');pvTimer=setTimeout(()=>{pv.hidden=true;pv.classList.remove('is-out');},220);},160);}
function previewOn(node,card){
  const inHand=()=>!!node.closest('#hand,#builder');
  // your cards (all in the lower half) preview top-right; a rival card previews on the side away from it,
  // so hovering the rival's Legends (right) opens on the left and their field (left) opens on the right
  const right=()=>{if(!node.closest('[id^="rival"]'))return true;const r=node.getBoundingClientRect();return r.left+r.width/2<innerWidth/2;};
  const on=()=>{showPreview(card);document.body.classList.toggle('is-hand-preview',inHand());
    pv.style.top=pv.style.left=pv.style.right='';pv.classList.toggle('is-right',right());
    // the rival's Legends: open right beside their Legends area, on its left
    const zone=innerWidth>760&&node.closest('#rivalLegends')?node.closest('.bt-zone')||$('rivalLegends'):null;
    if(zone){const z=zone.getBoundingClientRect(),w=pv.offsetWidth,h=pv.offsetHeight;pv.classList.remove('is-right');
      pv.style.left=Math.max(12,z.left-w-12)+'px';pv.style.top=Math.max(12,Math.min(z.top,innerHeight-h-12))+'px';}};
  node.addEventListener('mouseenter',on);node.addEventListener('mouseleave',hidePreview);
  node.addEventListener('focus',()=>{if(node.matches(':focus-visible'))on();});node.addEventListener('blur',hidePreview);
}

/* ---------- dice in motion (visual only: the value was committed to the engine first) ---------- */
const calm=()=>SET.motion==='less'||matchMedia('(prefers-reduced-motion: reduce)').matches||typeof Element.prototype.animate!=='function';
function diceRects(){const out={player:{},ai:{}};document.querySelectorAll('#myDice .bt-die').forEach(d=>{out.player[d.dataset.sides]=d.getBoundingClientRect();});document.querySelectorAll('#rivalDice .bt-die').forEach(d=>{out.ai[d.dataset.sides]=d.getBoundingClientRect();});return out;}
function rollIn(before,rects,moved,lag=0){
  if(calm())return;
  [['player','#myGigDice'],['ai','#rivalGigDice']].forEach(([side,sel])=>{
    const gigs=s[side].gigs,nodes=[...document.querySelectorAll(sel+' .bt-die')];
    gigs.forEach((g,i)=>{
      if(before[side].has(g.id))return;const stolen=moved&&moved[g.id],from=stolen||rects[side][g.sides],node=nodes[i];if(!from||!node)return;
      const to=node.getBoundingClientRect();node.style.visibility='hidden';
      const layer=el('div','bt-roll-layer'),d=el('div','bt-roll'+(side==='ai'?' is-rival':''));
      d.innerHTML='<i class="bt-trail"></i>'+dieSvg(g.sides);const face=el('b',null,'');d.append(face);
      const fx=from.left+from.width/2,fy=from.top+from.height/2,tx=to.left+to.width/2,ty=to.top+to.height/2,mx=(fx+tx)/2,my=Math.min(fy,ty)-150;
      d.style.left=tx+'px';d.style.top=ty+'px';layer.append(d);document.body.append(layer);
      if(!stolen)sfx('dice');let spin=stolen?0:setInterval(()=>{face.textContent=String(1+Math.floor(fxRandom()*g.sides));},70);if(stolen)face.textContent=String(g.value);
      const a=d.animate([
        {transform:'translate('+(fx-tx)+'px,'+(fy-ty)+'px) rotate(0deg) scale(.6)'},
        {transform:'translate('+(mx-tx)+'px,'+(my-ty)+'px) rotate(540deg) scale(1.6)',offset:.45},
        {transform:'translate(0,0) rotate(1040deg) scale(1.15)',offset:.7},
        {transform:'translate(0,-28px) rotate(1062deg) scale(1.06)',offset:.79},
        {transform:'translate(0,0) rotate(1074deg) scale(1.04)',offset:.86},
        {transform:'translate(0,-9px) rotate(1078deg) scale(1)',offset:.93},
        {transform:'translate(0,0) rotate(1080deg) scale(1)'}
      ],{duration:1250,delay:lag,easing:'cubic-bezier(.3,.6,.3,1)',fill:'both'});
      const gigBox=node.closest('.bt-gig');
      setTimeout(()=>{clearInterval(spin);spin=0;face.textContent=String(g.value);d.classList.add('is-landed');sfx(stolen?'steal':'land');burst(tx,ty,side==='ai',g.sides===20);
        if(gigBox){gigBox.classList.remove('is-landing');void gigBox.offsetWidth;gigBox.classList.add('is-landing');setTimeout(()=>gigBox.classList.remove('is-landing'),700);}},1075+lag);
      // settle into the gig slot: shrink to the table die's size and glow down, then cross-fade to the die on the table
      a.finished.catch(()=>{}).then(()=>{if(spin)clearInterval(spin);const k=to.width/(d.offsetWidth||64);
        // carry the number to where the table die prints it, at its size, while the die shrinks
        const nb=node.querySelector('b');if(nb){const dr=d.getBoundingClientRect(),br=face.getBoundingClientRect(),tr=nb.getBoundingClientRect(),cx=dr.left+dr.width/2,cy=dr.top+dr.height/2;
          const tx=(tr.left+tr.width/2-(cx+(br.left+br.width/2-cx)*k))/k,ty=(tr.top+tr.height/2-(cy+(br.top+br.height/2-cy)*k))/k,fs=parseFloat(getComputedStyle(nb).fontSize)/(parseFloat(getComputedStyle(face).fontSize)*k)||1;
          face.animate([{transform:'none'},{transform:'translate('+tx+'px,'+ty+'px) scale('+fs+')'}],{duration:300,delay:120,easing:'cubic-bezier(.3,.7,.3,1)',fill:'forwards'});}
        d.animate([{transform:'rotate(1080deg) scale(1)',filter:getComputedStyle(d).filter},{transform:'rotate(1080deg) scale('+k+')',filter:'drop-shadow(0 3px 3px rgba(0,0,0,.75))'}],{duration:300,delay:120,easing:'cubic-bezier(.3,.7,.3,1)',fill:'forwards'}).finished
          .then(()=>{node.style.visibility='';node.classList.add('is-fresh');setTimeout(()=>node.classList.remove('is-fresh'),1300);return d.animate([{opacity:1},{opacity:0}],{duration:160,easing:'ease-out',fill:'forwards'}).finished;})
          .catch(()=>{}).then(()=>{layer.remove();node.style.visibility='';});});
    });
  });
}
/* ---------- settings (kept per browser) and synthesized sound effects ---------- */
let actx=null,master=null;
function audio(){
  if(!SET.sound||!SET.volume)return null;
  if(!actx){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;actx=new A();master=actx.createGain();master.connect(actx.destination);}
  if(actx.state==='suspended')actx.resume();
  master.gain.value=SET.volume/100*.5;return actx;
}
function tone(a,{f=440,f2=null,t=0,d=.12,type='sine',v=.4,q=null}){
  const o=a.createOscillator(),g=a.createGain(),at=a.currentTime+t;o.type=type;o.frequency.setValueAtTime(f,at);if(f2)o.frequency.exponentialRampToValueAtTime(f2,at+d);
  g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(v,at+.008);g.gain.exponentialRampToValueAtTime(.0001,at+d);
  let n=o;if(q){const fl=a.createBiquadFilter();fl.type='lowpass';fl.frequency.value=q;o.connect(fl);n=fl;}n.connect(g);g.connect(master);o.start(at);o.stop(at+d+.02);
}
function noise(a,{t=0,d=.15,v=.3,from=2000,to=400,type='bandpass'}){
  const len=Math.ceil(a.sampleRate*d),buf=a.createBuffer(1,len,a.sampleRate),ch=buf.getChannelData(0);for(let i=0;i<len;i++)ch[i]=fxRandom()*2-1;
  const src=a.createBufferSource(),fl=a.createBiquadFilter(),g=a.createGain(),at=a.currentTime+t;src.buffer=buf;fl.type=type;fl.Q.value=1.2;
  fl.frequency.setValueAtTime(from,at);fl.frequency.exponentialRampToValueAtTime(to,at+d);
  g.gain.setValueAtTime(v,at);g.gain.exponentialRampToValueAtTime(.0001,at+d);src.connect(fl);fl.connect(g);g.connect(master);src.start(at);src.stop(at+d+.02);
}
const SFX={
  deal:a=>noise(a,{d:.09,v:.22,from:3500,to:1200}),
  card:a=>{noise(a,{d:.14,v:.3,from:2600,to:600});tone(a,{f:180,f2:90,t:.1,d:.12,type:'triangle',v:.35});},
  sell:a=>{tone(a,{f:1320,d:.08,type:'square',v:.12,q:3000});tone(a,{f:1760,t:.07,d:.16,type:'square',v:.12,q:3000});},
  dice:a=>{for(let i=0;i<7;i++)tone(a,{f:900+fxRandom()*900,t:i*.07+fxRandom()*.02,d:.03,type:'square',v:.12,q:2500});},
  land:a=>{tone(a,{f:140,f2:60,d:.18,type:'sine',v:.6});noise(a,{d:.08,v:.2,from:1800,to:500});},
  gig:a=>{tone(a,{f:660,d:.12,type:'triangle',v:.3});tone(a,{f:990,t:.1,d:.22,type:'triangle',v:.3});},
  clash:a=>{noise(a,{d:.18,v:.4,from:4000,to:300});tone(a,{f:90,f2:40,d:.28,type:'square',v:.35,q:500});},
  steal:a=>{tone(a,{f:520,f2:260,d:.3,type:'sawtooth',v:.18,q:1400});},
  attack:a=>{noise(a,{d:.32,v:.35,from:300,to:2800});tone(a,{f:110,f2:55,t:.22,d:.2,type:'square',v:.25,q:600});},
  defeat:a=>{tone(a,{f:300,f2:70,d:.45,type:'sawtooth',v:.22,q:900});noise(a,{t:.02,d:.3,v:.25,from:1200,to:150,type:'lowpass'});},
  turn:a=>{tone(a,{f:523,d:.12,type:'triangle',v:.28});tone(a,{f:784,t:.11,d:.2,type:'triangle',v:.28});},
  win:a=>[523,659,784,1047].forEach((f,i)=>tone(a,{f,t:i*.12,d:.35,type:'triangle',v:.3})),
  lose:a=>[392,330,262].forEach((f,i)=>tone(a,{f,t:i*.18,d:.4,type:'triangle',v:.28})),
};
function sfx(name){try{const a=audio();if(a&&SFX[name])SFX[name](a);}catch(e){}}

/* ---------- table effects: defeated units, units entering, legends called, attack arrow ---------- */
function snap(){
  const units={},gigR={};if(!s)return {units,gigR,legUp:new Set(),rivalUnits:new Set()};
  const names={};[...s.player.units,...s.ai.units].forEach(u=>{names[u.id]=u.name;});
  document.querySelectorAll('.bt-unit[data-id]').forEach(n=>{const c=n.querySelector('.bt-card');if(c)units[n.dataset.id]={r:c.getBoundingClientRect(),node:c.cloneNode(true),
    side:n.closest('#myUnits')?'player':'ai',name:names[n.dataset.id],gear:[...n.querySelectorAll('.bt-gear')].map(g=>({r:g.getBoundingClientRect(),node:g.cloneNode(true)}))};});
  const cred=side=>s[side].gigs.reduce((t,g)=>t+g.value,0);
  [['player','#myGigDice'],['ai','#rivalGigDice']].forEach(([side,sel])=>{const nodes=[...document.querySelectorAll(sel+' .bt-die')];s[side].gigs.forEach((g,i)=>{if(nodes[i])gigR[g.id]=nodes[i].getBoundingClientRect();});});
  const handR={};document.querySelectorAll('#hand .bt-hcard[data-id]').forEach(n=>{handR[n.dataset.id]=n.getBoundingClientRect();});
  const ready={};[...s.player.units,...s.ai.units].forEach(u=>{ready[u.id]=!!u.ready;});
  return {units,gigR,handR,ready,legUp:new Set([...s.player.legends,...s.ai.legends].filter(l=>l.faceUp).map(l=>l.id)),
    myUnits:new Set(s.player.units.map(u=>u.id)),rivalUnits:new Set(s.ai.units.map(u=>u.id)),
    hand:s.player.hand.length,eddies:s.player.eddies.length,atk:!!s.pendingAttack,turn:s.turn,finished:!!s.finished,
    pa:s.pendingAttack?JSON.parse(JSON.stringify(s.pendingAttack)):null,phase:s.phase,
    cred:{player:cred('player'),ai:cred('ai')},score:{player:s.player.gigs.length,ai:s.ai.gigs.length},gigIds:{player:new Set(s.player.gigs.map(g=>g.id)),ai:new Set(s.ai.gigs.map(g=>g.id))}};
}

/* ---------- combat staging (visual only: the engine has already resolved the fight) ---------- */
const LUNGE=430;   // ms from the start of the lunge to the moment of impact
/* what fight, if any, this action resolved: the attack comes from the click (your attack) or the pending attack (theirs),
   the powers from the engine's own fight line */
function fightInfo(b,msg,atk){
  const pa=atk||b.pa;if(!pa||!b.units[pa.attackerId])return null;
  if(s.pendingAttack&&s.pendingAttack.attackerId===pa.attackerId)return null;   // still waiting on a reaction
  const side=pa.attackingSide,def=side==='player'?'ai':'player';
  const m=msg.match(/單位交戰：(.+?) (-?\d+) PWR vs (.+?) (-?\d+) PWR/);
  if(m){let dId=pa.target?.kind==='unit'&&b.units[pa.target.defenderId]?.name===m[3]?pa.target.defenderId:null;
    if(!dId)dId=Object.keys(b.units).find(id=>b.units[id].side===def&&b.units[id].name===m[3])||null;
    if(!dId)return null;return {kind:'unit',side,aId:pa.attackerId,dId,ap:+m[2],dp:+m[4]};}
  const took=s[side].gigs.some(g=>b.gigIds[def].has(g.id));
  return took||pa.target?.kind==='gig'&&/宣告攻擊 委託區/.test(msg)||b.pa&&!atk&&pa.target?.kind==='gig'?{kind:'gig',side,aId:pa.attackerId}:null;
}
const ctr=r=>[r.left+r.width/2,r.top+r.height/2];
/* the attacker leaves its slot, rushes most of the way to the target, hits, and springs back (or stays down if it lost) */
function stageFight(fi,b,lost){
  const A=b.units[fi.aId];if(!A)return null;
  const T=fi.kind==='unit'?b.units[fi.dId]?.r:$(fi.side==='player'?'rivalGig':'myGig').getBoundingClientRect();if(!T)return null;
  const [ax,ay]=ctr(A.r),[tx,ty]=ctr(T),k=fi.kind==='unit'?.62:.55,dx=(tx-ax)*k,dy=(ty-ay)*k;
  const real=document.querySelector('.bt-unit[data-id="'+fi.aId+'"] .bt-card');
  const g=pin(A.node.cloneNode(true),A.r,'bt-fly');g.classList.add('bt-lunge');if(real)real.style.visibility='hidden';
  // lean the copy back by the mat's tilt so it reads as the card on the table, not a flat sticker
  const mt=getComputedStyle($('mat')).transform,tilt=mt&&mt!=='none'?Math.atan2(new DOMMatrix(mt).m23,new DOMMatrix(mt).m22)*180/Math.PI:0,lean='perspective(900px) rotateX('+tilt.toFixed(1)+'deg) ';
  const hit=LUNGE/(lost?LUNGE+60:LUNGE+460),kf=[{transform:lean+'none'},{transform:lean+'translate('+(-dx*.07)+'px,'+(-dy*.07)+'px) scale(1.03) rotate(-2deg)',offset:hit*.45},
    {transform:lean+'translate('+dx+'px,'+dy+'px) scale(1.06)',offset:hit},{transform:lean+'translate('+dx*.92+'px,'+dy*.92+'px) scale(1.04)',offset:Math.min(.99,hit+(1-hit)*.25)}];
  if(!lost)kf.push({transform:lean+'none'});else kf[kf.length-1].offset=1;
  // back in its slot it turns sideways, since attacking spent it
  const done=()=>{g.remove();if(!real)return;real.style.visibility='';
    if(real.closest('.bt-unit.is-spent'))real.animate([{transform:'rotate(0deg)'},{transform:'rotate(98deg)',offset:.68},{transform:'rotate(87deg)',offset:.85},{transform:'rotate(90deg)'}],{duration:440,easing:'cubic-bezier(.3,.7,.3,1)'});};
  g.animate(kf,{duration:lost?LUNGE+60:LUNGE+460,easing:'cubic-bezier(.45,0,.2,1)',fill:'both'}).finished.then(done,done);
  setTimeout(()=>{const px=ax+dx,py=ay+dy;burst(fi.kind==='unit'?(px+tx)/2:px,fi.kind==='unit'?(py+ty)/2:py,fi.side==='ai',true);sfx('clash');
    $('mat')?.animate([{transform:'none'},{transform:'translate(3px,-2px)'},{transform:'translate(-3px,2px)'},{transform:'none'}],{duration:220});
    if(fi.kind==='unit'){const dReal=document.querySelector('.bt-unit[data-id="'+fi.dId+'"] .bt-card');
      if(dReal)dReal.animate([{transform:'none'},{transform:'translate('+Math.sign(dx)*7+'px,'+Math.sign(dy)*7+'px) rotate(2deg)',filter:'brightness(1.8)'},{transform:'none'}],{duration:320,easing:'ease-out'});
      clash(fi,(ax+tx)/2,(ay+ty)/2);}},LUNGE);
  return [dx*.92,dy*.92];
}
/* the two powers meet in the middle; the higher one lights up */
function clash(fi,x,y){
  const mineA=fi.side==='player',w=fi.ap>fi.dp?'a':fi.dp>fi.ap?'d':'',box=el('div','bt-clash');box.style.left=x+'px';box.style.top=y+'px';
  const n=(v,who)=>{const b=el('b',(who===(mineA?'a':'d')?'is-me':'is-rival')+(w===who?' is-win':w?' is-lose':' is-lose'),String(v));return b;};
  box.append(n(fi.ap,'a'),el('i',null,'VS'),n(fi.dp,'d'));document.body.append(box);
  box.animate([{transform:'translate(-50%,-50%) scale(1.7)',opacity:0,filter:'blur(6px)'},{transform:'translate(-50%,-50%) scale(1)',opacity:1,filter:'blur(0)',offset:.14},
    {transform:'translate(-50%,-50%) scale(1)',opacity:1,offset:.78},{transform:'translate(-50%,-60%) scale(.96)',opacity:0}],{duration:1500,easing:'ease-out',fill:'both'}).finished.then(()=>box.remove(),()=>box.remove());
}
/* a unit leaving the field: it takes the hit, then travels to where it went (trash, deck or hand), its gear with it */
function leaveField(id,o,delay,from){
  const st=s[o.side],has=z=>(st[z]||[]).some(c=>c.id===id),dest=has('hand')?'hand':has('deck')?'deck':'trash';
  const mine=o.side==='player',pile=dest==='trash'?(mine?$('myTrash').closest('.bt-pile'):$('rivalTrashPile')):dest==='deck'?(mine?$('myDeck'):$('rivalDeck')).closest('.bt-pile'):mine?$('hand'):$('rivalMiniHand');
  const label={trash:'擊敗',deck:'回到牌庫',hand:'回到手牌'}[dest];
  const pr=pile?pile.getBoundingClientRect():null,[ox,oy]=ctr(o.r);
  let [px,py]=pr&&pr.width?ctr(pr):[ox,oy+60];if(dest==='hand'&&mine&&pr)py=pr.top+pr.height*.6;
  const sc=pr&&pr.height&&dest!=='hand'?Math.max(.25,Math.min(.9,pr.height/o.r.height)):.4,[fx,fy]=from||[0,0],grey=dest==='trash';
  const path=(node,r,d0,tag)=>{const g=pin(node,r,'bt-ghost');if(tag)g.append(el('b','bt-ghost-tag'+(grey?'':' is-cool'),label));
    const [cx,cy]=ctr(r),mx=px-cx,my=py-cy,lift=Math.min(110,Math.abs(mx)*.25+40),rot=(mine?-1:1)*(8+Math.abs(mx)/60);
    const a=g.animate([{transform:'translate('+fx+'px,'+fy+'px)',filter:'none',opacity:1},
      {transform:'translate('+(fx-6)+'px,'+fy+'px)',filter:'brightness(1.9) saturate(0)',offset:.08},{transform:'translate('+(fx+6)+'px,'+fy+'px)',offset:.16},
      {transform:'translate('+fx*.3+'px,'+fy*.3+'px)',filter:grey?'grayscale(1) brightness(.85)':'brightness(1.1)',opacity:1,offset:.38},
      {transform:'translate('+mx*.5+'px,'+(my*.5-lift)+'px) rotate('+rot*.6+'deg) scale('+(1+sc)/2+')',offset:.68},
      {transform:'translate('+mx+'px,'+my+'px) rotate('+rot+'deg) scale('+sc+')',filter:grey?'grayscale(1) brightness(.45)':'brightness(.8)',opacity:dest==='hand'?0:.25}],
      {duration:1250,delay:d0,easing:'cubic-bezier(.4,0,.3,1)',fill:'both'});
    const t=g.querySelector('.bt-ghost-tag');if(t)t.animate([{opacity:0,transform:'translate(-50%,-50%) rotate(-12deg) scale(1.6)'},{opacity:1,transform:'translate(-50%,-50%) rotate(-12deg) scale(1)',offset:.1},{opacity:1,offset:.4},{opacity:0,offset:.55}],{duration:1250,delay:d0,fill:'both'});
    return a.finished.then(()=>g.remove(),()=>g.remove());};
  path(o.node,o.r,delay,true).then(()=>{if(pile){pile.classList.remove('is-hit');void pile.offsetWidth;pile.classList.add('is-hit');setTimeout(()=>pile.classList.remove('is-hit'),600);}});
  (o.gear||[]).forEach((gr,i)=>path(gr.node,gr.r,delay+90+i*90,false));
}
/* street cred and the gig count move with the dice instead of jumping */
function countTo(node,from,to,delay){
  if(!node||from===to)return;node.textContent=String(from);
  setTimeout(()=>{const t0=performance.now(),d=Math.min(700,120+Math.abs(to-from)*40);
    const step=t=>{const k=Math.min(1,(t-t0)/d);node.textContent=String(Math.round(from+(to-from)*(1-Math.pow(1-k,3))));if(k<1)requestAnimationFrame(step);};requestAnimationFrame(step);
    const box=node.closest('.bt-cred');if(box){box.classList.remove('is-up','is-down');void box.offsetWidth;box.classList.add(to>from?'is-up':'is-down');setTimeout(()=>box.classList.remove('is-up','is-down'),900);}},delay);
}
function scoreTo(node,from,to,delay){
  if(!node||from===to)return;const put=n=>{node.replaceChildren(String(n),el('small',null,'/7'));};put(from);
  setTimeout(()=>{put(to);node.classList.remove('is-bump','is-drop');void node.offsetWidth;node.classList.add(to>from?'is-bump':'is-drop');setTimeout(()=>node.classList.remove('is-bump','is-drop'),900);},delay);
}
/* ROUND n · whose turn, swept across the middle of the table */
function turnBanner(delay){
  const mine=s.turn==='player',mid=$(mine?'myField':'rivalField');if(!mid)return;const r=$('mat').getBoundingClientRect(),m=mid.getBoundingClientRect();
  const ban=el('div','bt-turnban'+(mine?'':' is-rival'));ban.setAttribute('aria-hidden','true');
  Object.assign(ban.style,{left:r.left+'px',width:r.width+'px',top:(m.top+m.height/2)+'px'});
  const inner=el('div','bt-turnban-in');inner.append(el('small',null,'ROUND '+(s.round||1)),el('b',null,mine?'你的回合':'對手回合'));ban.append(inner);document.body.append(ban);
  ban.animate([{clipPath:'inset(0 100% 0 0)',opacity:1},{clipPath:'inset(0 0 0 0)',offset:.22},{clipPath:'inset(0 0 0 0)',opacity:1,offset:.76},{clipPath:'inset(0 0 0 100%)',opacity:.6}],{duration:1500,delay,easing:'cubic-bezier(.6,0,.3,1)',fill:'both'});
  inner.animate([{transform:'translateX(-60px)'},{transform:'translateX(0)',offset:.3},{transform:'translateX(12px)',offset:.76},{transform:'translateX(90px)'}],{duration:1500,delay,easing:'cubic-bezier(.5,0,.3,1)',fill:'both'}).finished.then(()=>ban.remove(),()=>ban.remove());
}
/* the end of the game takes the whole screen for a moment before the result dialog */
var endHold=false,fxBusyUntil=0;
const busyFor=ms=>{fxBusyUntil=Math.max(fxBusyUntil,performance.now()+ms);};
function endScreen(delay){
  const r=E.resultSummary(s),win=(r.winner||s.outcome?.winner)==='player';
  const fx=el('div','bt-endfx'+(win?' is-win':' is-lose'));fx.setAttribute('aria-hidden','true');
  const word=el('b','bt-endfx-word',win?'VICTORY':'DEFEAT');word.dataset.t=win?'VICTORY':'DEFEAT';
  fx.append(el('i','bt-endfx-bar'),word,el('span','bt-endfx-sub',(win?'勝利':'落敗')+' · '+r.title),el('i','bt-endfx-bar'));document.body.append(fx);
  fx.animate([{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.85},{opacity:0}],{duration:2300,delay,fill:'both'}).finished.then(()=>fx.remove(),()=>fx.remove());
  word.animate([{transform:'scale(1.6)',filter:'blur(10px)',letterSpacing:'.5em'},{transform:'scale(1)',filter:'blur(0)',letterSpacing:'.12em',offset:.18},{transform:'scale(1.03)',offset:.85},{transform:'scale(1.08)'}],{duration:2300,delay,easing:'cubic-bezier(.2,.8,.2,1)',fill:'both'});
  fx.querySelectorAll('.bt-endfx-bar').forEach((b,i)=>b.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)',offset:.2},{transform:'scaleX(1)'}],{duration:2300,delay:delay+i*60,easing:'cubic-bezier(.6,0,.2,1)',fill:'both'}));
  endHold=true;closeDialog();setTimeout(()=>{endHold=false;if(s&&s.finished)openDialog();},delay+2100);
}
/* a card travelling along an arc: lifts off, peaks, lands with a small squash */
function arcFly(f,dx,dy,{delay=0,s0=.35,r0=8,lift=120,dur=760,fade=true}={}){
  const k=[];
  for(let i=0;i<=10;i++){const t=i/10,e=1-Math.pow(1-t,3),x=dx*(1-e),y=dy*(1-e)-lift*Math.sin(Math.PI*e),sc=s0+(1.1-s0)*Math.min(1,e*1.6)-(e>.62?(e-.62)/.38*.1:0);
    k.push({transform:'translate('+x+'px,'+y+'px) rotate('+(r0*(1-e))+'deg) scale('+sc+')',opacity:fade?Math.min(1,.2+t*4):1,offset:t*.8});}
  k.push({transform:'translate(0,0) scale(1.04,.95)',opacity:1,offset:.9},{transform:'none',opacity:1,offset:1});
  return f.animate(k,{duration:dur,delay,easing:'linear',fill:'both'});
}
/* a card flying onto the tilted mat: it travels face-on to the viewer, then leans back into the table's angle as it lands.
   The clone sits in a copy of the stage's perspective and the mat's transform, so the landing frame matches the real card exactly. */
function flyIn(w,c,from,o={}){
  const done=n=>{n.remove();w.style.visibility='';};
  const mat=$('mat'),stage=mat&&mat.parentElement;
  // offsetLeft/Top are measured from the parent's padding edge, so each ancestor's border is added back
  const page=n=>{let x=0,y=0;while(n){x+=n.offsetLeft;y+=n.offsetTop;n=n.offsetParent;if(n){x+=n.clientLeft;y+=n.clientTop;}}return [x,y];};
  let lx=0,ly=0,n=c;while(n&&n!==mat){lx+=n.offsetLeft;ly+=n.offsetTop;n=n.offsetParent;if(n&&n!==mat){lx+=n.clientLeft;ly+=n.clientTop;}}
  const to=c.getBoundingClientRect();
  if(!mat||n!==mat||!c.offsetWidth){const f=pin(c.cloneNode(true),to,'bt-fly');f.style.boxShadow=getComputedStyle(c).boxShadow;w.style.visibility='hidden';
    arcFly(f,from.left+from.width/2-(to.left+to.width/2),from.top+from.height/2-(to.top+to.height/2),o).finished.then(()=>done(f),()=>done(f));return;}
  const ss=getComputedStyle(stage),ms=getComputedStyle(mat),sr=stage.getBoundingClientRect(),[sx0,sy0]=page(stage),[mx0,my0]=page(mat);
  const layer=el('div','bt-fly');Object.assign(layer.style,{left:sr.left+'px',top:sr.top+'px',width:stage.offsetWidth+'px',height:stage.offsetHeight+'px',perspective:ss.perspective,perspectiveOrigin:ss.perspectiveOrigin});
  const ghost=el('div');Object.assign(ghost.style,{position:'absolute',left:(mx0-sx0)+'px',top:(my0-sy0)+'px',width:mat.offsetWidth+'px',height:mat.offsetHeight+'px',transform:ms.transform,transformOrigin:ms.transformOrigin,transformStyle:'preserve-3d'});
  const cs=getComputedStyle(c),f=c.cloneNode(true);Object.assign(f.style,{boxShadow:cs.boxShadow,borderRadius:cs.borderRadius,position:'absolute',margin:0,left:(lx+mat.clientLeft)+'px',top:(ly+mat.clientTop)+'px',width:c.offsetWidth+'px',height:c.offsetHeight+'px'});
  ghost.append(f);layer.append(ghost);document.body.append(layer);w.style.visibility='hidden';
  const tilt=ms.transform&&ms.transform!=='none'?Math.atan2(new DOMMatrix(ms.transform).m23,new DOMMatrix(ms.transform).m22)*180/Math.PI:0;
  const kx=to.width/c.offsetWidth||1,ky=to.height/c.offsetHeight||1;
  const dx=(from.left+from.width/2-(to.left+to.width/2))/kx,dy=(from.top+from.height/2-(to.top+to.height/2))/ky;
  const {delay=0,s0=.35,r0=8,lift=36,dur=640,fade=true}=o,kf=[];
  for(let i=0;i<=12;i++){const t=i/12,e=1-Math.pow(1-t,3),sc=s0+(1-s0)*e,lean=e<.45?1:Math.max(0,1-(e-.45)/.4);
    kf.push({transform:'translate3d('+(dx*(1-e))+'px,'+(dy*(1-e)-lift*Math.sin(Math.PI*e))+'px,'+(40*Math.sin(Math.PI*e))+'px) rotateX('+(-tilt*lean)+'deg) rotate('+(r0*(1-e))+'deg) scale('+sc+')',opacity:fade?Math.min(1,.2+t*4):1,offset:t});}
  kf[kf.length-1].transform='none';
  // hand over to the real card under the clone, then fade the clone out so no seam shows
  const fadeOut=()=>{w.style.visibility='';layer.animate([{opacity:1},{opacity:0}],{duration:140,easing:'ease-out',fill:'forwards'}).finished.then(()=>layer.remove(),()=>layer.remove());};
  f.animate(kf,{duration:dur,delay,easing:'linear',fill:'both'}).finished.then(fadeOut,()=>done(layer));
}
function pin(node,r,cls){node.classList.add(cls);Object.assign(node.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});document.body.append(node);return node;}
function afterFx(b,fi){
  if(!s)return;
  const end=s.finished&&!b.finished;
  if(!end){
    if(s.player.eddies.length>b.eddies&&s.player.hand.length<b.hand)sfx('sell');
    else if(s.player.hand.length<b.hand&&b.turn==='player'&&s.phase!=='pregame')sfx('card');
    if(s.pendingAttack&&!b.atk&&s.pendingAttack.attackingSide==='ai')setTimeout(()=>sfx('attack'),300);
    if(s.turn==='player'&&b.turn==='ai')setTimeout(()=>sfx('turn'),200);
  }
  const now=new Set([...s.player.units,...s.ai.units].map(u=>u.id)),gone=Object.keys(b.units).filter(id=>!now.has(id));
  // the fight first: the attacker lunges, and whoever lost leaves the field only once the hit lands
  let from={},wait=0;
  if(fi&&!calm()){const aLost=gone.includes(fi.aId),off=stageFight(fi,b,aLost);wait=LUNGE;
    if(off&&aLost)from[fi.aId]=off;
    if(off&&fi.kind==='unit'&&gone.includes(fi.dId))from[fi.dId]=[Math.sign(off[0])*14,Math.sign(off[1])*14];}
  {let dk=0;gone.forEach(id=>setTimeout(()=>sfx('defeat'),wait+dk++*180));}
  {let ck=0;s.ai.units.forEach(u=>{if(!b.rivalUnits.has(u.id))setTimeout(()=>sfx('card'),ck++*300+500);});}
  if(!calm())gone.forEach((id,i)=>leaveField(id,b.units[id],wait+(from[id]?0:i*120),from[id]));
  // street cred and the gig count follow the dice: a gain counts up as the die lands, a loss as it leaves
  if(b.cred&&!calm())['player','ai'].forEach(side=>{const mine=side==='player',lag=fi&&fi.kind==='gig'?LUNGE:0;
    const up=s[side].gigs.length>b.score[side]||s[side].gigs.reduce((t,g)=>t+g.value,0)>b.cred[side],at=up?lag+1075:lag;
    countTo($(mine?'myCred':'rivalCred'),b.cred[side],s[side].gigs.reduce((t,g)=>t+g.value,0),at);
    scoreTo($(mine?'myScore':'rivalScore'),b.score[side],s[side].gigs.length,at);});
  const plate=$('rivalMiniHand').getBoundingClientRect();let k=0;
  s.ai.units.forEach(u=>{if(b.rivalUnits.has(u.id))return;const w=document.querySelector('#rivalUnits .bt-unit[data-id="'+u.id+'"]');if(!w)return;
    w.classList.add('is-new');setTimeout(()=>w.classList.remove('is-new'),1400+k*300);
    if(calm()||!plate.width)return;const c=w.querySelector('.bt-card');if(!c)return;
    flyIn(w,c,plate,{delay:k++*300,s0:.35,r0:8,fade:true});});
  s.player.units.forEach(u=>{if(b.myUnits.has(u.id)||!u.ready||calm())return;const r=b.handR?.[u.id],w=document.querySelector('#myUnits .bt-unit[data-id="'+u.id+'"]');if(!r||!w)return;
    const c=w.querySelector('.bt-card');if(!c)return;flyIn(w,c,r,{s0:r.width/c.getBoundingClientRect().width,r0:-4,fade:false});});
  if(b.ready&&!calm())document.querySelectorAll('.bt-unit[data-id]').forEach(w=>{const id=w.dataset.id;if(!(id in b.ready))return;
    const u=[...s.player.units,...s.ai.units].find(x=>x.id===id),c=w.querySelector('.bt-card');if(!u||!c||!!u.ready===b.ready[id])return;
    if(fi&&id===fi.aId)return;   // the attacker's own lunge already shows it acting
    c.animate(u.ready?[{transform:'rotate(90deg)'},{transform:'rotate(-8deg)',offset:.68},{transform:'rotate(3deg)',offset:.85},{transform:'rotate(0deg)'}]
      :[{transform:'rotate(0deg)'},{transform:'rotate(98deg)',offset:.68},{transform:'rotate(87deg)',offset:.85},{transform:'rotate(90deg)'}],{duration:440,easing:'cubic-bezier(.3,.7,.3,1)'});});
  [...s.player.legends,...s.ai.legends].forEach(l=>{if(!l.faceUp||b.legUp.has(l.id))return;const n=document.querySelector('[data-lid="'+l.id+'"]');if(n){n.classList.add('is-flash');setTimeout(()=>n.classList.remove('is-flash'),1300);}});
  const busy=fi?wait+(gone.length?1250:600):0;
  if(busy)busyFor(busy);
  if(end){setTimeout(()=>sfx(E.resultSummary(s).winner==='player'||s.outcome?.winner==='player'?'win':'lose'),busy);if(!calm())endScreen(busy);}
  else if(!calm()&&s.phase!=='pregame'&&(b.turn!==s.turn||b.phase==='pregame')){turnBanner(busy);busyFor(busy+1300);}
}
function drawAttack(){
  let svg=$('atkLine');const pa=atkPreview||(s&&!s.finished&&s.pendingAttack);
  if(!pa){if(svg)svg.remove();return;}
  const mine=pa.attackingSide==='player',a=document.querySelector((mine?'#myUnits':'#rivalUnits')+' .bt-unit[data-id="'+pa.attackerId+'"] .bt-card');
  const t=pa.target?.kind==='unit'?document.querySelector((mine?'#rivalUnits':'#myUnits')+' .bt-unit[data-id="'+pa.target.defenderId+'"] .bt-card'):$(mine?'rivalGig':'myGig');
  if(!a||!t){if(svg)svg.remove();return;}
  if(!svg){svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.id='atkLine';svg.setAttribute('aria-hidden','true');svg.innerHTML='<line/><polygon/>';document.body.append(svg);}
  svg.setAttribute('class','bt-atk'+(mine?' is-mine':''));
  const ar=a.getBoundingClientRect(),tr=t.getBoundingClientRect(),x1=ar.left+ar.width/2,y1=ar.top+ar.height/2;
  const x2=tr.left+tr.width/2,y2=pa.target?.kind==='unit'?tr.top+tr.height/2:(mine?tr.bottom-6:tr.top+6);
  const ang=Math.atan2(y2-y1,x2-x1),L=Math.hypot(x2-x1,y2-y1),ex=x2-Math.cos(ang)*14,ey=y2-Math.sin(ang)*14;
  const ln=svg.querySelector('line');ln.setAttribute('x1',x1);ln.setAttribute('y1',y1);ln.setAttribute('x2',ex);ln.setAttribute('y2',ey);
  const p=(d,r)=>[x2-Math.cos(ang+d)*r,y2-Math.sin(ang+d)*r].map(Math.round).join(',');
  svg.querySelector('polygon').setAttribute('points',[x2,y2].join(',')+' '+p(.5,18)+' '+p(-.5,18));
  if(L<20)svg.remove();
}
addEventListener('resize',()=>requestAnimationFrame(drawAttack));
function burst(x,y,rival,big){
  if(calm())return;
  const b=el('div','bt-burst'+(rival?' is-rival':''));b.style.left=x+'px';b.style.top=y+'px';
  const flash=el('i','flash'),ring=el('i','ring');b.append(flash,ring);
  const n=big?14:10,parts=[flash.animate([{transform:'scale(.3)',opacity:.9},{transform:'scale(1.4)',opacity:0}],{duration:420,easing:'ease-out',fill:'both'}),
    ring.animate([{transform:'scale(.4)',opacity:1},{transform:'scale('+(big?3.2:2.4)+')',opacity:0}],{duration:620,easing:'cubic-bezier(.2,.7,.3,1)',fill:'both'})];
  for(let i=0;i<n;i++){const sp=el('i','spark'),ang=i*360/n+fxRandom()*14,dist=(big?70:46)+fxRandom()*26;b.append(sp);
    parts.push(sp.animate([{transform:'rotate('+ang+'deg) translateY(-8px) scaleY(1)',opacity:1},{transform:'rotate('+ang+'deg) translateY(-'+dist+'px) scaleY(.3)',opacity:0}],{duration:520+fxRandom()*200,easing:'cubic-bezier(.1,.7,.3,1)',fill:'both'}));}
  document.body.append(b);Promise.all(parts.map(a=>a.finished.catch(()=>{}))).then(()=>b.remove());
}
function duelDie(label,value,rival,win){
  const f=el('figure'),d=el('div','bt-big-die'+(rival?' is-rival':'')+(win?' is-win':''));
  d.innerHTML='<svg viewBox="0 0 40 40" aria-hidden="true"><polygon points="'+SHAPE[20]+'"/></svg>';const b=el('b',null,value==null?'?':String(value));d.append(b);
  f.append(d,el('span',null,label));return {f,d,b};
}

/* ---------- deal: same motion as the original battle page (v3/turn-practice-ui.js) ---------- */
function deal(indices){
  if(calm())return Promise.resolve();
  const src=document.querySelector('.bt-row-me .bt-z-deck .bt-back');if(!src)return Promise.resolve();
  const r0=src.getBoundingClientRect(),sx=r0.left+r0.width/2,sy=r0.top+r0.height/2;
  const layer=el('div','bt-deal-layer');layer.setAttribute('aria-hidden','true');document.body.append(layer);
  const cards=[...document.querySelectorAll('#hand .bt-hcard')];
  return Promise.all(indices.map((idx,order)=>{
    const t=cards[idx];if(!t)return Promise.resolve();
    const r=t.getBoundingClientRect(),w=t.offsetWidth,h=t.offsetHeight,cx=r.left+r.width/2,cy=r.top+r.height/2;
    const clone=el('div','bt-deal-card');clone.style.cssText='left:'+(cx-w/2)+'px;top:'+(cy-h/2)+'px;width:'+w+'px;height:'+h+'px';
    const img=t.querySelector('img');clone.append(img?img.cloneNode(false):el('span',null,t.querySelector('span')?.textContent||''));
    layer.append(clone);t.style.visibility='hidden';setTimeout(()=>sfx('deal'),order*95);
    const rot=getComputedStyle(t).getPropertyValue('--r').trim()||'0deg';
    const a=clone.animate([{transform:'translate3d('+(sx-cx)+'px,'+(sy-cy)+'px,0) scale(.9) rotate(-3deg)',opacity:.8},{transform:'translate3d(0,0,0) scale(1) rotate('+rot+')',opacity:1}],{duration:530,delay:order*95,easing:'cubic-bezier(.25,.75,.18,1)',fill:'both'});
    const done=()=>{clone.remove();t.style.visibility='';};return a.finished.then(done,done);
  })).then(()=>layer.remove());
}

function undeal(){
  const cards=[...document.querySelectorAll('#hand .bt-hcard')];
  if(!cards.length||calm()){$('hand').replaceChildren();return Promise.resolve();}
  const src=document.querySelector('.bt-row-me .bt-z-deck .bt-back');const r0=src.getBoundingClientRect(),sx=r0.left+r0.width/2,sy=r0.top+r0.height/2;
  const layer=el('div','bt-deal-layer');layer.setAttribute('aria-hidden','true');document.body.append(layer);
  const runs=cards.map((t,order)=>{
    const r=t.getBoundingClientRect(),w=t.offsetWidth,h=t.offsetHeight,cx=r.left+r.width/2,cy=r.top+r.height/2;
    const clone=el('div','bt-deal-card');clone.style.cssText='left:'+(cx-w/2)+'px;top:'+(cy-h/2)+'px;width:'+w+'px;height:'+h+'px';
    const img=t.querySelector('img');clone.append(img?img.cloneNode(false):el('span'));layer.append(clone);t.style.visibility='hidden';
    const rot=getComputedStyle(t).getPropertyValue('--r').trim()||'0deg';
    return clone.animate([{transform:'translate3d(0,0,0) scale(1) rotate('+rot+')',opacity:1},{transform:'translate3d('+(sx-cx)+'px,'+(sy-cy)+'px,0) scale(.9) rotate(-3deg)',opacity:.6}],{duration:420,delay:(cards.length-1-order)*70,easing:'cubic-bezier(.5,0,.75,0)',fill:'both'}).finished.catch(()=>{});
  });
  return Promise.all(runs).then(()=>{layer.remove();$('hand').replaceChildren();});
}

/* ---------- table tour: zone texts from the original board tour (v3/board-tour.js) ---------- */
const TOUR=[
  {el:'#myDice',title:'合事佬區 / FIXER',desc:'還沒擲出的委託骰先放在這裡。每回合開始時，選一顆骰子擲出，移到自己的委託區。二十面骰必須最後才擲。',action:'左邊這一排就是你的六顆骰子。到擲骰階段它們會亮起來，點一顆就能擲。',detail:'四面骰（d4）、六面骰（d6）、八面骰（d8）、十面骰（d10）、十二面骰（d12）與二十面骰（d20）。'},
  {el:'.bt-gig-me',title:'我的委託區 / GIG',desc:'擲出或搶來的委託骰會放在此區。一般情況下，在你的回合開始時有至少 7 顆委託骰就能贏。',action:'注意這裡的「0 / 7」：看的是骰子「數量」，不是骰子的點數。',detail:'街頭聲望（Street Cred）是委託區骰子點數的合計，部分卡牌能力會用到。'},
  {el:'#myField',title:'我的場地 / FIELD',desc:'角色單位登場後放在場地上；可裝備的裝備卡也會跟隨對應角色。部分傳奇角色使用獨武俠（GO SOLO）後，也會進入場地。',action:'主要階段點兩下單位手牌就能出到這裡；點自己就緒的單位，再點亮起的目標就能攻擊。',detail:'剛登場的單位有 Lag，這回合不能攻擊。'},
  {el:'#myEddies',title:'我的資源區 / EDDIES',desc:'可以將一張具備賣牌標記的手牌面朝下放到資源區，成為 1 個 Eddies。支付費用時消耗資源。',action:'先點一張有變賣標記的手牌，再點這裡就能變賣，每回合一次。',detail:'Eddies 與委託骰不同；前者用來出牌，後者與勝負條件有關。'},
  {el:'#myLegends',title:'我的傳奇角色 / LEGENDS',desc:'開局有 3 張面朝下的傳奇卡。它們是牌組的核心，也可能提供支付費用的資源或其他能力。',action:'點蓋著的傳奇可以付 1 €$ 呼叫（每回合一次）；Eddies 不夠時，蓋著的傳奇也會被拿來付費。',detail:''},
  {el:'#hand',title:'我的手牌 / HAND',desc:'你能看見自己手上的卡，依照時機與費用決定出牌，或把有賣牌標記的卡賣成 Eddies。',action:'滑鼠移到卡上，左邊會出現大圖和中文效果；現在可以出的牌會有黃框。',detail:'對手手牌內容不會直接公開，避免透露原本隱藏的資訊。'},
  {el:'#rivalField',title:'對手的場地 / RIVAL',desc:'對手的角色與裝備會顯示在上半部。攻擊目標和 Blocker 攔截，都需要依照卡牌狀態與官方規則判斷。',action:'對手攻擊時會暫停等你反應：可以用攔截單位、Quick 手牌或呼叫傳奇，或直接「不反應」。',detail:''},
  {el:'.bt-phase',title:'回合與操作提示 / PHASE',desc:'正式遊戲需要依序處理回合開始、主要階段、卡牌效果與回合結束等事項。遊戲會在這裡提示目前輪到誰、可以做什麼。',action:'跟著這裡的提示和桌面中間的黃色按鈕一步步做；主要階段做完，按「結束回合」，對手會自動行動。',detail:'規則、卡牌效果與對手行動都由原本 v3 對戰的引擎處理。'}
];
const TOUR_KEY='nct-battle-table-tour-v1';
const seenTour=()=>{try{return localStorage.getItem(TOUR_KEY)==='1'}catch{return false}};
const markTour=()=>{try{localStorage.setItem(TOUR_KEY,'1')}catch{}};
let tourAt=-1;
function quad(node){
  const probes=[[0,0],[100,0],[100,100],[0,100]].map(([x,y])=>{const p=el('i','bt-probe');p.style.left=x+'%';p.style.top=y+'%';node.append(p);return p;});
  const pts=probes.map(p=>{const r=p.getBoundingClientRect();p.remove();return [r.left,r.top];});
  const cx=pts.reduce((a,p)=>a+p[0],0)/4,cy=pts.reduce((a,p)=>a+p[1],0)/4;
  return pts.map(([x,y])=>{const dx=x-cx,dy=y-cy,d=Math.hypot(dx,dy)||1;return [x+dx/d*8,y+dy/d*8];});
}
function placeSpot(){
  const spot=$('tourSpot');if(tourAt<0){spot.setAttribute('hidden','');return;}
  const node=document.querySelector(TOUR[tourAt].el);if(!node){spot.setAttribute('hidden','');return;}
  const q=quad(node),W=innerWidth,H=innerHeight;
  spot.setAttribute('viewBox','0 0 '+W+' '+H);
  spot.querySelector('path').setAttribute('d','M0 0H'+W+'V'+H+'H0Z M'+q.map(p=>p.join(' ')).join(' L')+'Z');
  spot.querySelector('polygon').setAttribute('points',q.map(p=>p.map(n=>Math.round(n)).join(',')).join(' '));
  spot.removeAttribute('hidden');
}
function showStep(i){
  tourAt=i;const t=TOUR[i];
  $('tourCount').textContent='AREA '+String(i+1).padStart(2,'0')+' / '+String(TOUR.length).padStart(2,'0');
  $('tourTitle').textContent=t.title;$('tourDesc').textContent=t.desc;$('tourAction').textContent=t.action;
  $('tourDetail').textContent=t.detail;$('tourDetail').hidden=!t.detail;
  $('tourPrev').disabled=i===0;$('tourNext').textContent=i===TOUR.length-1?'開始操作':'下一步';
  $('tour').hidden=false;pv.hidden=true;placeSpot();$('tourTitle').focus();
}
function endTour(){tourAt=-1;$('tour').hidden=true;$('tourIntro').hidden=true;placeSpot();markTour();$('primary').focus();}
function openIntro(){$('tourIntro').hidden=false;$('tourIntroTitle').focus();}
$('tourStart').onclick=()=>{$('tourIntro').hidden=true;showStep(0);};
$('tourSkip').onclick=endTour;$('tourEnd').onclick=endTour;
$('tourPrev').onclick=()=>{if(tourAt>0)showStep(tourAt-1);};
$('tourNext').onclick=()=>{if(tourAt<TOUR.length-1)showStep(tourAt+1);else endTour();};
$('tourBtn').onclick=()=>{$('tourIntro').hidden=true;showStep(0);};
addEventListener('resize',placeSpot);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&(tourAt>=0||!$('tourIntro').hidden)){e.stopImmediatePropagation();endTour();}},true);

/* ---------- deck builder: the 34 main cards + 6 legends the engine already plays ---------- */
const COLORS={Red:'紅',Green:'綠',Blue:'藍',Yellow:'黃'};
function deckCheck(c){
  const errs=[],legs=(c.legends||[]).map(n=>LEGEND_POOL().find(l=>l.name===n)).filter(Boolean);
  const total=Object.values(c.cards||{}).reduce((a,b)=>a+b,0),cap={};
  legs.forEach(l=>{const r=RETAIL[l.name];cap[l.color]=(cap[l.color]||0)+((r&&r.retailRam)||0);});
  if(new Set(legs.map(l=>legendName(l.name))).size!==legs.length)errs.push('傳奇卡不能同名，即使副標題不同。');
  if(legs.length!==3)errs.push('傳奇卡要選 3 張（目前 '+legs.length+'）');
  if(total<40||total>50)errs.push('主牌組要 40～50 張（目前 '+total+'）');
  Object.entries(c.cards||{}).forEach(([n,q])=>{const b=mainSpec(n);if(!b){errs.push(zh(n)+' 不能放入主牌組');return;}if(q>3)errs.push(zh(n)+' 超過 3 張');
    const ram=(RETAIL[n]&&RETAIL[n].retailRam)||0;if(q&&ram>(cap[b.color]||0))errs.push(zh(n)+'：'+COLORS[b.color]+'色 RAM '+ram+' 超過上限 '+(cap[b.color]||0));});
  return {ok:!errs.length,errs,total,cap};
}
let B=null;
const starterDeck=k=>{const P_=k==='theHeist'?HP:EPD,cards={};const d=k==='theHeist'?'heist':'power';
  Object.values(RETAIL).forEach(r=>{if(r.deck===d&&!r.isLegend&&P_.byName.get(r.name))cards[r.name]=r.qty;});
  const legs=Object.values(RETAIL).filter(r=>r.deck===d&&r.isLegend).map(r=>r.name);return {legends:legs,cards};};
function openBuilder(){
  if(!Object.keys(RETAIL).length)return say('卡片資料還在載入，請稍等一下再試');
  const saved=loadCustom();B={draft:saved?JSON.parse(JSON.stringify(saved)):starterDeck('theHeist'),filter:'all',type:'all',cost:'all',q:'',usable:false,legOpen:null};$('bdSearch').value='';
  closeDialog();$('builder').hidden=false;document.body.classList.add('is-building');renderBuilder();$('builderTitle').focus();
  {const todo=[...Object.values(RETAIL).filter(r=>!EXTRA.has(r.name)).map(r=>facts(r.name).full)].filter(u=>u&&!FULL_OK.has(u));const next=()=>{const u=todo.shift();if(!u||!B)return;const im=new Image();im.src=u;(im.decode?im.decode():Promise.resolve()).then(()=>{FULL_OK.add(u);idle(next);},()=>idle(next));};idle(next);}
}
function closeBuilder(){pv.style.top=pv.style.left=pv.style.right='';pv.classList.remove('is-right');B=null;$('builder').hidden=true;document.body.classList.remove('is-building');hidePreview();openDialog();}
function renderBuilder(){
  if(!B)return;const d=B.draft,chk=deckCheck(d);
  $('bdCount').textContent=chk.total;$('bdCount').parentNode.classList.toggle('is-bad',chk.total<40||chk.total>50);
  $('bdCaps').replaceChildren(...Object.keys(COLORS).map(c=>{const t=el('span','bt-cap is-'+c.toLowerCase()+((chk.cap[c]||0)?'':' is-zero'));t.append(el('i'),document.createTextNode(COLORS[c]+' RAM ≤ '+(chk.cap[c]||0)));return t;}));
  // legends: collapsed shows the 3 picks (and empty slots); expanded lists every Legend
  const allLeg=LEGEND_POOL(),open=B.legOpen||d.legends.length<3&&B.legOpen!==false;
  const toggleLeg=(name,on)=>{B.legOpen=on?true:open;if(on)d.legends=d.legends.filter(n=>n!==name);else{if(d.legends.some(n=>legendName(n)===legendName(name)))return bsay('同名傳奇卡只能選一張，請先取消原本的版本。');if(d.legends.length>=3)return bsay('傳奇卡最多 3 張，先取消一張');d.legends.push(name);}renderBuilder();};
  const split=zh=>{const i=zh.indexOf('：');return i<0?[zh,'']:[zh.slice(0,i),zh.slice(i+1)];};
  const colorOf=l=>(RETAIL[l.name]||{}).color||l.color||'';
  // a picked Legend in one of the three slots: art, character name over the card title, a quiet remove button
  const slotTile=l=>{const f=facts(l),[who,title]=split(f.zh),b=el('div','bt-bd-slot is-'+(colorOf(l)||'none').toLowerCase());
    const pic=el('button','bt-bd-slotpic');pic.type='button';pic.dataset.peek=l.name;pic.setAttribute('aria-label','查看 '+f.zh);
    const txt=el('span','bt-bd-slottxt');txt.append(el('b',null,who),el('small',null,title));pic.append(cardImg(f),txt);
    pic.addEventListener('click',()=>{if(open&&innerWidth>760){B.legView=l.name;renderBuilder();return;}B.peek=B.peek===l.name?null:l.name;peekRefresh();});
    const x=el('button','bt-bd-slotx','×');x.type='button';x.setAttribute('aria-label','取消 '+f.zh);x.addEventListener('click',()=>toggleLeg(l.name,true));
    b.append(pic,x);return b;};
  const picked=d.legends.map(n=>allLeg.find(l=>l.name===n)).filter(Boolean);
  // the three slots never move; the list opens below them, with the chosen Legend's details beside it
  const slots=el('div','bt-bd-legslots');slots.append(...picked.map(slotTile),...Array.from({length:3-picked.length},()=>{const e=el('button','bt-bd-slot is-empty','＋ 選擇傳奇');e.type='button';e.addEventListener('click',()=>{B.legOpen=true;renderBuilder();});return e;}));
  slots.append($('bdLegMore'));
  const kids=[slots];
  if(open){const full=d.legends.length>=3,pool=el('div','bt-bd-legpool'+(full?' is-full':''));
    if(!B.legView||!allLeg.some(l=>l.name===B.legView))B.legView=(picked[0]||allLeg[0]||{}).name;
    // colour tabs over the list: the Legends' colours set the deck's RAM, so that is the natural way to narrow 26 cards
    const COLS=[['all','全部'],['Red','紅'],['Green','綠'],['Blue','藍'],['Yellow','黃']],lc=B.legColor||'all';
    const tabs=el('div','bt-bd-legtabs');tabs.setAttribute('role','group');tabs.setAttribute('aria-label','傳奇顏色');
    tabs.append(...COLS.map(([k,t])=>{const n=k==='all'?allLeg.length:allLeg.filter(l=>colorOf(l)===k).length,b=el('button',null);b.type='button';b.setAttribute('aria-pressed',String(lc===k));
      if(k!=='all')b.append(el('i','bt-dot is-'+k.toLowerCase()));b.append(document.createTextNode(t),el('small',null,String(n)));
      b.addEventListener('click',()=>{B.legColor=k;renderBuilder();});return b;}));
    const shown=lc==='all'?allLeg:allLeg.filter(l=>colorOf(l)===lc);
    const list=el('div','bt-bd-leglist');list.setAttribute('role','list');
    list.append(...shown.map(l=>{const f=facts(l),on=d.legends.includes(l.name),[who,title]=split(f.zh),row=el('div','bt-bd-legitem'+(on?' is-on':'')+(B.legView===l.name?' is-view':''));row.setAttribute('role','listitem');
      const pic=el('button','bt-bd-legline');pic.type='button';pic.dataset.peek=l.name;pic.setAttribute('aria-label','查看 '+f.zh);
      const txt=el('span','bt-bd-slottxt');txt.append(el('b',null,who),el('small',null,title));
      pic.append(el('i','bt-dot is-'+(colorOf(l)||'none').toLowerCase()),cardImg(f),txt);
      pic.addEventListener('click',()=>{if(innerWidth>760){B.legView=l.name;renderBuilder();}else{B.peek=B.peek===l.name?null:l.name;peekRefresh();}});
      const tg=el('button','bt-chip bt-sm',on?'−':'+');tg.type='button';tg.disabled=!on&&full;tg.setAttribute('aria-pressed',String(on));tg.setAttribute('aria-label',(on?'取消 ':'選用 ')+f.zh);
      tg.addEventListener('click',()=>{B.legView=l.name;toggleLeg(l.name,on);});
      row.append(pic,tg);return row;}));
    const vl=allLeg.find(l=>l.name===B.legView),det=el('div','bt-bd-legdetail');
    if(vl){const f=facts(vl),on=d.legends.includes(vl.name),pic=el('div','bt-bd-legdpic');pic.append(cardImg(f,true));
      const info=el('div','bt-bd-legdinfo'),stats=el('div','bt-pv-stats');
      [['費用',f.cost],['戰力',f.power],['RAM',f.ram]].forEach(([k,v])=>{if(v==null||v==='')return;const box=el('div','bt-pv-stat');box.append(el('span',null,k),el('b',null,String(v)));stats.append(box);});
      const act=el('button',on?'bt-chip bt-sm':'bt-primary bt-sm',on?'取消選用':full?'已選滿 3 張':'選用這張傳奇');act.type='button';act.disabled=!on&&full;act.addEventListener('click',()=>toggleLeg(vl.name,on));
      info.append(el('h3',null,f.zh),el('p','bt-pv-en',f.name),stats,el('p','bt-pv-text',f.text||f.textEn||''),act);det.append(pic,info);}
    const left=el('div','bt-bd-legleft');left.append(tabs,list);
    pool.append(left,det);kids.push(pool);
    const keep=$('bdLegends').querySelector('.bt-bd-leglist')?.scrollTop||0;queueMicrotask(()=>{list.scrollTop=keep;});
    if(!B.legWasOpen&&!calm())pool.animate([{opacity:0,transform:'translateY(-6px)'},{opacity:1,transform:'none'}],{duration:180,easing:'ease-out'});}
  B.legWasOpen=open;$('builder').classList.toggle('is-legopen',open);
  $('bdLegends').replaceChildren(...kids);
  $('bdLegCount').textContent=d.legends.length+' / 3';
  const more=$('bdLegMore');more.textContent=open?'收合':'更換傳奇（共 '+allLeg.length+' 張）';more.setAttribute('aria-expanded',String(open));
  // pool
  const pool=Object.values(RETAIL).filter(r=>!r.isLegend&&mainSpec(r.name)).sort((a,b)=>(a.retailCost??0)-(b.retailCost??0)||a.name.localeCompare(b.name));
  document.querySelectorAll('#bdFilter button').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.f===B.filter)));
  document.querySelectorAll('#bdType button').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.t===B.type)));
  document.querySelectorAll('#bdCost button').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.c===B.cost)));
  $('bdUsable').setAttribute('aria-pressed',String(!!B.usable));
  const query=(B.q||'').trim().toLowerCase();
  const shown=pool.filter(r=>{const f=facts(r.name),c=r.retailCost??f.cost??0;
    return (B.filter==='all'||r.color===B.filter)&&(B.type==='all'||f.type===B.type)&&(B.cost==='all'||(B.cost==='6'?c>=6:c===+B.cost))
      &&(!B.usable||(r.retailRam||0)<=(chk.cap[r.color]||0))&&(!query||f.zh.toLowerCase().includes(query)||r.name.toLowerCase().includes(query));});
  $('bdShown').textContent='顯示 '+shown.length+' / '+pool.length+' 種 · 點卡圖看詳細';
  $('bdPool').replaceChildren(...(shown.length?[]:[el('p','bt-bd-none','沒有符合條件的卡牌')]),...shown.map(r=>{
    const q=d.cards[r.name]||0,f=facts(r.name),over=(r.retailRam||0)>(chk.cap[r.color]||0);
    const t=el('div','bt-bd-card'+(q?' has-qty':'')+(over?' is-over':''));const pic=el('button','bt-bd-pic');pic.type='button';
    pic.append(cardImg(f));if(q)pic.append(el('b','bt-bd-qty','×'+q));if(over)pic.append(el('i','bt-bd-flag','RAM '+(r.retailRam||0)+' 超過'));
    pic.dataset.peek=r.name;pic.setAttribute('aria-label','查看 '+f.zh);pic.addEventListener('click',()=>{B.peek=B.peek===r.name?null:r.name;peekRefresh();});pic.addEventListener('contextmenu',e=>{e.preventDefault();add(r.name,-1);});
    const ctl=el('div','bt-bd-ctl'),minus=el('button','bt-chip bt-sm','−'),plus=el('button','bt-chip bt-sm','+');minus.type=plus.type='button';
    minus.setAttribute('aria-label','減少 '+f.zh);plus.setAttribute('aria-label','增加 '+f.zh);minus.disabled=!q;plus.disabled=q>=3;
    minus.addEventListener('click',()=>add(r.name,-1));plus.addEventListener('click',()=>add(r.name,1));
    ctl.append(minus,el('span',null,f.zh),plus);t.append(pic,ctl);return t;}));
  // list
  const rows=Object.entries(d.cards).filter(([,q])=>q>0).map(([n,q])=>({n,q,r:RETAIL[n]||{}})).sort((a,b)=>(a.r.retailCost??0)-(b.r.retailCost??0)||a.n.localeCompare(b.n));
  const TYPES=[['Unit','單位'],['Gear','裝備'],['Program','程式']],typeOf=n=>facts(n).type;
  $('bdList').replaceChildren(...TYPES.flatMap(([t,label])=>{const grp=rows.filter(x=>typeOf(x.n)===t);if(!grp.length)return [];
    const head=el('li','bt-bd-grp');head.append(el('span',null,label),el('em',null,String(grp.reduce((n,x)=>n+x.q,0))));
    return [head,...grp.map(({n,q,r})=>{const li=el('li','is-'+String(r.color||'').toLowerCase());li.append(el('b',null,String(r.retailCost??'–')),el('span',null,zh(n)),el('em',null,'×'+q));li.tabIndex=0;li.setAttribute('role','button');li.setAttribute('aria-label','跳到 '+zh(n));li.addEventListener('click',()=>jumpTo(n));li.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();jumpTo(n);}});return li;})];}));
  $('bdErrs').replaceChildren(...(chk.ok?[el('li','is-ok','牌組合法，可以使用')]:chk.errs.slice(0,6).map(e=>el('li',null,e))));
  $('bdSave').disabled=!chk.ok;peekRefresh();
}
function peekRefresh(){
  document.querySelectorAll('#builder .is-peek').forEach(n=>n.classList.remove('is-peek'));
  const name=B&&B.peek,node=name&&[...document.querySelectorAll('#builder [data-peek]')].find(n=>n.dataset.peek===name);
  if(!node){clearTimeout(pvTimer);pv.classList.remove('is-out');pv.hidden=true;document.body.classList.remove('is-hand-preview');if(B)B.peek=null;return;}
  node.classList.add('is-peek');node.closest('.bt-bd-card')?.classList.add('is-peek');node.closest('.bt-bd-leg')?.classList.add('is-peek');node.closest('.bt-bd-legrow')?.classList.add('is-peek');showPreview(LEGEND_POOL().find(l=>l.name===name)||name);document.body.classList.add('is-hand-preview');
  const r=node.getBoundingClientRect(),row=$('bdLegends').getBoundingClientRect(),w=pv.offsetWidth,h=pv.offsetHeight,M=24;
  if(innerWidth<=760){
    const top=r.top>=h+22?r.top-h-10:r.bottom+10;
    pv.style.left="12px";pv.style.right="auto";pv.style.top=Math.max(12,Math.min(top,innerHeight-h-12))+"px";return;
  }
  let x,y;
  if(node.closest('.bt-bd-legrow')){x=r.left;y=row.bottom+10;}
  else{x=r.left+r.width/2<innerWidth/2?r.right+12:r.left-12-w;y=r.top;}
  x=Math.max(M,Math.min(x,innerWidth-w-M));y=Math.max(row.bottom+10,Math.min(y,innerHeight-h-M));
  pv.style.left=Math.round(x)+'px';pv.style.top=Math.round(y)+'px';pv.style.right='auto';
}
/* deck list → pool: scroll the pool to that card and flash it; clear filters first if they hide it */
function jumpTo(n){
  if(!B)return;const find=()=>[...$('bdPool').querySelectorAll('.bt-bd-pic')].find(p=>p.dataset.peek===n);
  let pic=find();
  if(!pic){Object.assign(B,{filter:'all',type:'all',cost:'all',q:'',usable:false});$('bdSearch').value='';renderBuilder();pic=find();if(pic)bsay('已清除篩選，顯示這張卡');}
  if(!pic)return;B.peek=null;peekRefresh();
  const card=pic.closest('.bt-bd-card');card.scrollIntoView({block:'center',behavior:calm()?'auto':'smooth'});
  card.classList.remove('is-jump');void card.offsetWidth;card.classList.add('is-jump');setTimeout(()=>card.classList.remove('is-jump'),1600);
}
function bsay(t){$('bdMsg').textContent=t;clearTimeout(bsay.t);bsay.t=setTimeout(()=>{$('bdMsg').textContent='';},3000);}
function add(n,k){const d=B.draft,q=(d.cards[n]||0)+k;if(q>3)return bsay('同名卡最多 3 張');if(k>0&&Object.values(d.cards).reduce((a,b)=>a+b,0)>=50)return bsay('主牌組最多 50 張');
  if(q<=0)delete d.cards[n];else d.cards[n]=q;renderBuilder();}
$('bdFilter').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!B)return;B.filter=b.dataset.f;renderBuilder();});
$('bdType').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!B)return;B.type=b.dataset.t;renderBuilder();});
$('bdCost').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!B)return;B.cost=b.dataset.c;renderBuilder();});
$('bdUsable').addEventListener('click',()=>{if(!B)return;B.usable=!B.usable;renderBuilder();});
$('bdSearch').addEventListener('input',e=>{if(!B)return;B.q=e.target.value;renderBuilder();});
$('bdLegMore').addEventListener('click',()=>{if(!B)return;const open=B.legOpen||B.draft.legends.length<3&&B.legOpen!==false;B.legOpen=!open;renderBuilder();});
$('bdFromHeist').addEventListener('click',()=>{B.draft=starterDeck('theHeist');renderBuilder();});
$('bdFromPower').addEventListener('click',()=>{B.draft=starterDeck('embracingPower');renderBuilder();});
$('bdClear').addEventListener('click',()=>{B.draft={legends:[],cards:{}};renderBuilder();});
$('bdCancel').addEventListener('click',closeBuilder);
$('bdSave').addEventListener('click',()=>{if(!deckCheck(B.draft).ok)return;try{localStorage.setItem(CUSTOM_KEY,JSON.stringify(B.draft));}catch(e){}
  DECK.me='custom';try{localStorage.setItem('nct-bt-decks',JSON.stringify(DECK));}catch(e){}pv.style.top=pv.style.left=pv.style.right='';B=null;$('builder').hidden=true;document.body.classList.remove('is-building');hidePreview();startNew();render();openDialog();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&B){e.stopImmediatePropagation();if(B.peek){B.peek=null;peekRefresh();}else closeBuilder();}},true);
$('builder').addEventListener('click',e=>{if(!B||e.target!==$('builder'))return;if(B.peek){B.peek=null;peekRefresh();}else if($('builder').classList.contains('is-legopen')){B.legOpen=false;renderBuilder();}});

/* ---------- sound + settings buttons ---------- */
const SPK_ON='<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M17 9a4 4 0 0 1 0 6"/>',SPK_OFF='<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M17 10l4 4M21 10l-4 4"/>';
function syncSettings(){
  $('soundBtn').setAttribute('aria-pressed',String(SET.sound));$('soundBtn').querySelector('svg').innerHTML=SET.sound?SPK_ON:SPK_OFF;$('soundBtn').setAttribute('aria-label',SET.sound?'音效：開':'音效：關');
  document.querySelectorAll('.bt-seg').forEach(g=>{const k=g.dataset.set,v=k==='sound'?(SET.sound?'on':'off'):SET[k];g.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===v)));});
  $('setVolume').value=SET.volume;$('setVolumeOut').textContent=SET.volume;
}
$('soundBtn').addEventListener('click',()=>{SET.sound=!SET.sound;saveSet();syncSettings();sfx('turn');});
document.querySelectorAll('.bt-seg').forEach(g=>g.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const k=g.dataset.set;
  if(k==='sound')SET.sound=b.dataset.v==='on';else SET[k]=b.dataset.v;saveSet();syncSettings();if(k==='sound')sfx('turn');}));
$('setVolume').addEventListener('input',e=>{SET.volume=Number(e.target.value);saveSet();$('setVolumeOut').textContent=SET.volume;});
$('setVolume').addEventListener('change',()=>sfx('gig'));
function setPanel(open){$('settings').hidden=!open;$('setBtn').setAttribute('aria-expanded',String(open));}
$('setBtn').addEventListener('click',e=>{e.stopPropagation();setPanel($('settings').hidden);});
document.addEventListener('click',e=>{if(!$('settings').hidden&&!e.target.closest('#settings,#setBtn'))setPanel(false);});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('settings').hidden){setPanel(false);$('setBtn').focus();}});
syncSettings();

/* ---------- log drawer ---------- */
const tab=$('logTab'),log=$('log');
let logByHover=false;
let logT=0;
function slideLog(open){const m=$('logMask');clearTimeout(logT);
  if(open){log.hidden=false;m.hidden=false;void log.offsetWidth;log.classList.add('is-open');m.classList.add('is-open');}
  else{log.classList.remove('is-open');m.classList.remove('is-open');logT=setTimeout(()=>{if(!log.classList.contains('is-open')){log.hidden=true;m.hidden=true;}},calm()?0:260);}}
function setLog(open,quiet){slideLog(open);tab.setAttribute('aria-expanded',String(open));if(open)log.scrollTop=log.scrollHeight;if(!quiet){if(open)$('logClose').focus();else tab.focus();}if(!open)logByHover=false;}
tab.onclick=()=>{if(!$('dialog').hidden)return;setLog(!log.classList.contains('is-open'));};
$('logClose').onclick=()=>setLog(false);
$('logMask').onclick=()=>setLog(false,true);

/* ---------- fit the mat between the top bar and the hand ---------- */
const stage=document.querySelector('.bt-stage');
function fit(){
  mat.style.removeProperty('height');mat.style.setProperty('--lift','0px');
  if(matchMedia('(max-width:760px)').matches)return;
  const sr=stage.getBoundingClientRect(),cs=getComputedStyle(stage);
  const T=sr.top+parseFloat(cs.paddingTop),B=sr.bottom-parseFloat(cs.paddingBottom);
  let h=B-T,lift=0;
  for(let i=0;i<5;i++){mat.style.height=h+'px';mat.style.setProperty('--lift',lift+'px');const r=mat.getBoundingClientRect();h=h*(B-T)/r.height;lift+=T-r.top;}
  mat.style.height=h+'px';mat.style.setProperty('--lift',lift+'px');fitUnits();
}
addEventListener('resize',()=>{fit();placeSpot();});

/* ---------- boot ---------- */
fetch('../retail-starters.json?v=1').then(r=>r.ok?r.json():Promise.reject(r.status)).catch(()=>({cards:[]})).then(m=>{
  (m.cards||[]).forEach(c=>{if(!RETAIL[c.name])RETAIL[c.name]=c;});
  EXTRA.forEach(c=>{RETAIL[c.name]={...c,retailCost:c.cost,retailRam:c.ram,retailPower:c.power};});
  startNew();
  render();fit();if(document.fonts)document.fonts.ready.then(fit);
  openDialog();
});
/* ---------- problem report: everything needed to replay this game ---------- */
function buildReport(){
  const assets=[...document.querySelectorAll('script[src],link[rel=stylesheet]')].map(n=>n.getAttribute('src')||n.getAttribute('href')).filter(u=>u&&!/^https?:/.test(u));
  let custom=null;try{custom=loadCustom();}catch(e){}
  return {kind:'nct-battle-report',version:1,createdAt:new Date().toISOString(),page:location.href,
    userAgent:navigator.userAgent,viewport:innerWidth+'x'+innerHeight,assets,
    seed:SEED,replayUrl:location.origin+location.pathname+'?seed='+SEED,
    decks:{choice:{...DECK},customDeck:custom,playerDeckKey:s?.deckKey,opponentDeckKey:s?.opponentDeckKey},
    settings:{...SET,autopay:autoPayOn},actions:ACTIONS,truncated,checkpoints:1,log:logLines,state:s};
}
function reportFile(){const r=buildReport();return {text:JSON.stringify(r,null,1),name:'nct-report-'+r.seed+'-'+r.createdAt.replace(/[:.]/g,'-').slice(0,19)+'.json'};}
$('reportCopy').addEventListener('click',()=>{const {text}=reportFile();const done=ok=>{$('reportMsg').textContent=ok?'已複製，直接貼給 Claude 就可以':'無法自動複製，請改按「下載」';};
  if(navigator.clipboard?.writeText)navigator.clipboard.writeText(text).then(()=>done(true),()=>done(false));else done(false);});
$('reportSave').addEventListener('click',()=>{const {text,name}=reportFile();const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'application/json'}));a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},500);$('reportMsg').textContent='已下載 '+name;});
/* Phone: an open hand card covers the table, so the first tap outside the hand only closes it.
 * The card stays picked; the next tap, with the table in view, chooses the target. */
document.addEventListener('click',e=>{const b=document.body.classList;
  if(innerWidth>760||pv.hidden||!b.contains('is-hand-preview')||b.contains('is-building')||e.target.closest('#hand,#dialog'))return;
  e.stopPropagation();e.preventDefault();clearTimeout(pvTimer);pv.classList.remove('is-out');pv.hidden=true;b.remove('is-hand-preview');},true);
/* Phone: the tool buttons live in a small menu. */
{const mb=$('menuBtn'),box=$('tools'),set=on=>{box.classList.toggle('is-open',on);mb.setAttribute('aria-expanded',String(on));mb.setAttribute('aria-label',on?'關閉選單':'開啟選單');};
mb.addEventListener('click',e=>{e.stopPropagation();set(!box.classList.contains('is-open'));});
document.addEventListener('click',e=>{if(!box.contains(e.target)||e.target.closest('#tourBtn,#concedeBtn'))set(false);});
document.addEventListener('keydown',e=>{if(e.key==='Escape')set(false);});}
window.__btDebug={report:buildReport,get state(){return s;},run:fn=>run(()=>fn(s,P))};
})();
