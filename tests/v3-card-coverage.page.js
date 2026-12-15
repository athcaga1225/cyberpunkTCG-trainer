(()=>{
 const X=window.NCTExtraCards,HP=window.NCTV3Heist,EPD=window.NCTV3Embracing,PT=window.NCTV3TurnPractice,E=window.NCTV3Effects,C=window.NCTV3Combat,A=window.NCTV3Actions,SM=window.NCTV3StarterMatch;
 const legendList=[...Object.values(PT.legendSpecs),...EPD.legends];
 const spec=n=>X.get(n)||HP.byName.get(n)||EPD.byName.get(n)||legendList.find(l=>l.name===n);
 const names=[...new Set([...HP.byName.keys(),...EPD.byName.keys(),...EPD.legends.map(l=>l.name),...Object.values(PT.legendSpecs).map(l=>l.name),...X.keys()])].sort();
 let uid=0;const inst=(n,o={})=>{const c=JSON.parse(JSON.stringify(spec(n)));return {...c,id:'cv'+(uid++)+'-'+n.replace(/[^a-z0-9]/gi,'').slice(0,10),...o};};
 const onField=(n,o={})=>inst(n,{ready:true,lag:false,gear:[],...o});
 const S=()=>window.__btDebug.state;
 const U=(id,pw,o={})=>({name:'Offduty Malfini',id,type:'Unit',color:'Yellow',cost:2,power:pw,ready:true,lag:false,gear:[],tags:['MERC'],...o});
 const PRISTINE=JSON.stringify(S());
 function base(){
  const s=JSON.parse(PRISTINE);
  Object.assign(s,{turn:'player',phase:'main',round:3,finished:false,pendingEffects:[],pendingAttack:null,afterEffects:null});
  s.opening={...(s.opening||{}),winner:'player',orderChosen:true,first:'player',handDecisions:{player:'keep',ai:'keep'}};
  for(const w of ['player','ai']){const q=s[w];q.calledThisTurn=false;q.soldThisTurn=false;q.playedProgram=false;q.trash=[];q.removed=[];}
  const P=s.player,Q=s.ai;
  P.eddies=Array.from({length:15},(_,i)=>({id:'cve'+i,ready:true,faceUp:false}));
  P.hand=[inst('Floor It'),inst('Kiroshi Optics'),inst('Offduty Malfini'),inst('Psycho Squad')];
  P.trash=[inst('Reboot Optics'),inst('Offduty Malfini'),inst('Mandibular Upgrade'),inst("Afterparty at Lizzie's"),inst('Secondhand Bombus')];
  P.units=[U('host',3,{gear:[]}),U('mate',4,{ready:false,tags:['CORPO','ARASAKA']})];
  P.legends.forEach((l,i)=>{l.faceUp=i===0;l.ready=true;l.gear=[];});
  P.gigs=[{id:'pg1',value:3,sides:6},{id:'pg2',value:3,sides:8},{id:'pg3',value:1,sides:4}];
  Q.gigs=[{id:'ag1',value:6,sides:6},{id:'ag2',value:9,sides:10},{id:'ag3',value:5,sides:12}];
  // fixer keeps the dice not in play so each side still owns 6 dice
  P.fixer=[20,12,10];Q.fixer=[20,8,4];
  Q.units=[U('rweak',1,{ready:false,tags:['CORPO']}),U('rbig',12,{ready:false,gear:[{...inst('Kiroshi Optics'),power:1}]}),U('ratk',5,{ready:true,tags:['DRONE','GANGER']})];
  Q.hand=Q.deck.splice(-3);Q.eddies=Array.from({length:5},(_,i)=>({id:'cvae'+i,ready:true,faceUp:false}));
  return s;
 }
 function count(s){const out={};for(const w of ['player','ai']){const q=s[w];
   const g=[...q.units,...q.legends].reduce((n,u)=>n+(u.gear||[]).length,0);
   out[w]=q.deck.length+q.hand.length+(q.trash||[]).length+(q.removed||[]).length+q.units.length+q.legends.length+g+q.eddies.length+((q.fixerCards||[]).length);}
  out.dice=s.player.gigs.length+s.ai.gigs.length+s.player.fixer.length+s.ai.fixer.length;return out;}
 function inv(s,base){const bad=[];const c=count(s);
  for(const k of ['player','ai','dice'])if(c[k]!==base[k])bad.push(k+' '+base[k]+'→'+c[k]);
  for(const w of ['player','ai'])for(const g of s[w].gigs)if(!(g.value>=1&&g.value<=g.sides))bad.push('die d'+g.sides+'='+g.value);
  for(const w of ['player','ai'])for(const u of [...s[w].units])if(!Number.isFinite(C.power(u)))bad.push('power NaN '+u.name);
  const ids=new Map();for(const w of ['player','ai'])for(const z of ['deck','hand','trash','removed','units','legends'])for(const c2 of s[w][z]||[]){for(const x of [c2,...(c2.gear||[])]){if(!x||!x.id)continue;const k=x.id;if(ids.has(k))bad.push('dup id '+k+' '+ids.get(k)+'/'+w+'.'+z);else ids.set(k,w+'.'+z);}}
  return bad;}
 const set=st=>window.__btDebug.run(()=>({ok:true,state:st,message:'覆蓋測試'}));
 const payN=n=>S().player.eddies.filter(e=>e.ready).slice(0,n).map(e=>({kind:'eddie',id:e.id}));
 const call=(fn)=>{let r;window.__btDebug.run(()=>{r=fn();return r&&r.ok?r:(r||{ok:false,message:'no result'});});return r&&r.ok?true:(r&&(r.message||r.reason)||'failed');};
 window.__cov={dump:()=>{const s=S(),o={};for(const w of ['player','ai'])for(const z of ['deck','hand','trash','removed','units','legends'])o[w+'.'+z]=(s[w][z]||[]).map(c=>c.id+(c.gear&&c.gear.length?'['+c.gear.map(g=>g.id).join(',')+']':''));return o;},names,spec:n=>{const c=spec(n);return c&&{type:c.type,quick:!!c.quick,goSolo:!!c.goSolo,blocker:!!c.blocker,isLegend:!!(c.isLegend||c.type==='Legend'),programEffect:c.programEffect,name:c.name,cost:c.cost}},
  base,count,inv,set,S,
  setup(n,mode){uid=0;const s=base();const c=spec(n);const isLeg=c.isLegend||c.type==='Legend';let out;
   if(isLeg){s.player.legends[1]={...inst(n),ready:true,faceUp:mode!=='call',gear:[],lag:false};out={s,id:s.player.legends[1].id};}
   else if(c.type==='Unit'&&mode!=='play'){const u=onField(n);s.player.units.push(u);out={s,id:u.id};}
   else if(c.type==='Gear'&&mode!=='equip'){const g=inst(n);s.player.units[0].gear.push(g);out={s,id:'host',gearId:g.id};}
   else{const card=inst(n);s.player.hand.push(card);out={s,id:card.id};}
   if(mode==='quick'||mode==='block'){s.turn='ai';const a=C.begin(s,'ai','ratk',{kind:'gig'});out.s=a.ok?a.state:s;out.beginFail=a.ok?null:a.message;}
   return out;},
  act(mode,ctx,n){const P=window.NCTV3TurnPractice,s=S();const c=spec(n);
   switch(mode){
    case 'play':{const card=s.player.hand.find(x=>x.id===ctx.id);const cost=A.playCost(s,'player',card);
      if(c.type==='Unit')return call(()=>P.play(s,ctx.id,payN(cost)));
      if(c.type==='Gear')return call(()=>P.gear(s,ctx.id,payN(cost),'host'));
      if(card.name==='Floor It')return call(()=>P.program(s,ctx.id,payN(cost),{rivalUnitId:'rweak'}));
      if(card.name==="Afterparty at Lizzie's")return call(()=>P.program(s,ctx.id,payN(cost),{side:'player',gigId:'pg1',delta:1}));
      return call(()=>P.program(s,ctx.id,payN(cost)));}
    case 'equip':{const card=s.player.hand.find(x=>x.id===ctx.id);return call(()=>P.gear(s,ctx.id,payN(A.playCost(s,'player',card)),'host'));}
    case 'quick':{const card=s.player.hand.find(x=>x.id===ctx.id);return call(()=>P.defend(s,{kind:'quick',cardId:ctx.id,sources:payN(A.playCost(s,'player',card)),rivalUnitId:'ratk'}));}
    case 'call':return call(()=>P.callLegend(s,ctx.id,payN(1)));
    case 'solo':return call(()=>P.goSolo(s,ctx.id,payN(A.soloCost(s,'player',s.player.legends.find(l=>l.id===ctx.id)))));
    case 'spend':return P.canSpendLegend(s,ctx.id)?call(()=>P.spendLegend(s,ctx.id)):'no spend ability';
    case 'attackGig':return call(()=>P.reactAttack(s,ctx.id,{kind:'gig'}));
    case 'fightWin':return call(()=>P.reactAttack(s,ctx.id,{kind:'unit',defenderId:'rweak'}));
    case 'fightLose':return call(()=>P.reactAttack(s,ctx.id,{kind:'unit',defenderId:'rbig'}));
    case 'block':{const bl=C.blockers(s).map(u=>u.id);const who=ctx.blockerId;if(!who)return bl.length?'not a blocker (others can: '+bl.join(',')+')':'no blocker';return call(()=>P.defend(s,{kind:'block',blockerId:who}));}
    case 'endTurn':return call(()=>P.pass(s));
    default:if(mode.startsWith('activate:')){const m=mode.slice(9);const a=E.abilityList(s,'player').find(x=>x.mode===m&&(x.id===ctx.id||x.id===ctx.gearId||x.host===ctx.id));if(!a)return 'ability not offered';return call(()=>P.activate(s,a.id,a.mode,payN(a.cost)));}
   }
   return 'unknown mode';},
  probe(n){const c=spec(n);const isLeg=c.isLegend||c.type==='Legend';const r=this.setup(n,isLeg?'faceup':'onfield');this.set(r.s);return this.abilities(r);},
  summary(){const s=S(),o={};for(const w of ['player','ai']){const q=s[w];o[w]={hand:q.hand.length,deck:q.deck.length,trash:(q.trash||[]).length,removed:(q.removed||[]).length,eddiesReady:q.eddies.filter(e=>e.ready).length,eddies:q.eddies.length,
   units:q.units.map(u=>u.id+':'+C.power(u)+(u.ready?'':'s')+'/g'+(u.gear||[]).length).sort().join(' '),legendsUp:q.legends.filter(l=>l.faceUp).length,legendsReady:q.legends.filter(l=>l.ready).length,gigs:q.gigs.map(g=>'d'+g.sides+'='+g.value).sort().join(' ')};}return o;},
  diff(a,b){const out=[];for(const w of ['player','ai'])for(const k of Object.keys(a[w]))if(a[w][k]!==b[w][k])out.push((w==='player'?'我':'敵')+'.'+k+' '+a[w][k]+'→'+b[w][k]);return out;},
  abilities(ctx){const s=S();return E.abilityList(s,'player').filter(a=>a.id===ctx.id||a.host===ctx.id||a.id===ctx.gearId).map(a=>a.mode);},
  pending(){const s=S(),e=E.pending(s);return e?{type:e.type,mode:e.mode,who:e.who,source:e.source}:null;},
  canBlock(id){return C.blockers(S()).some(u=>u.id===id);}
 };
})();
