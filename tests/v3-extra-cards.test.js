const assert=require('node:assert/strict');
const extra=require('../v3/battle-table/extra-cards');
const P=require('../v3/turn-practice'), E=require('../v3/heist-effects'), C=require('../v3/mirror-combat');
const cards=[...extra.values()].filter(c=>!c.isLegend).map(c=>({...c,id:c.name}));
const sources=n=>Array.from({length:n},(_,i)=>({kind:'eddie',id:String(i)}));
function fresh(){
 const s=require('../v3/starter-match').fresh();
 s.turn='player';s.phase='main';
 s.player.hand=cards.slice();s.player.eddies=sources(10).map(x=>({...x,ready:true}));
 s.player.gigs=[{value:1}];s.ai.gigs=[{value:2}];
 return s;
}
for(const c of cards){
 const s=fresh();
 if(c.type==='Program'){assert(P.sell(s,c.id).ok);continue;}
 if(c.type==='Gear'){
  assert(P.sell(s,c.id).ok);
  s.player.units=[{name:'host',id:'host',power:3,ready:true,gear:[]}];
  const r=P.gear(s,c.id,sources(c.cost),'host');
  assert(r.ok,r.reason);
  const u=r.state.player.units[0];
  assert.equal(C.power(u),3+c.power);
  E.spend(r.state,'player',u);E.spend(r.state,'player',u);E.pump(r.state,[]);
  assert.equal(r.state.player.hand.length,cards.length-(c.spendEffect==='draw-one'?0:1));
  continue;
 }
 const r=P.play(s,c.id,sources(c.cost));
 assert(r.ok,r.reason);
 const next=r.state,u=next.player.units[0];
 assert.equal(next.player.hand.length,cards.length-1+(c.name.startsWith('Delamain')?2:0));
 assert.equal(C.targets(next,'player',u.id).gigs,['Riding Nomad','Modded Kusanagi'].includes(c.name));
 u.ready=false;E.endTurn(next,'player');E.pump(next,[]);
 assert.equal(u.ready,c.name==='Modded Muramasa');
 u.ready=false;next.player.gigs[0].value=2;E.endTurn(next,'player');E.pump(next,[]);
 assert.equal(u.ready,false);
}

const fs=require('node:fs'),path=require('node:path');
for(const card of extra.values()){
 const original=path.resolve(__dirname,'..',card.retailImageUrl);
 const thumb=path.resolve(__dirname,'../v3/battle-table/art',path.basename(original).replace(/\.jpg$/,'.webp'));
 const bytes=fs.statSync(thumb).size;
 assert(bytes>0 && bytes<fs.statSync(original).size,card.name+' needs a smaller thumbnail');
}

function board(prefix){
 const s=fresh(),card=cards.find(c=>c.name.startsWith(prefix));
 assert(card,prefix);
 s.player.units=[{...card,id:'a',ready:true,lag:false,gear:[]}];
 s.player.gigs=[{id:'p',sides:10,value:2}];
 s.ai.gigs=[{id:'r',sides:6,value:1}];
 s.ai.hand=[{id:'h',name:'Test'}];
 return s;
}
function steal(s){
 const attack=C.begin(s,'player','a',{kind:'gig'});
 assert(attack.ok,attack.reason);
 const result=C.end(attack.state,'ai',['r']);
 assert(result.ok,result.reason);
 return result.state;
}
// Kerry Eurodyne: The Last Rockerboy: {Spend} is activated. Attacking (which spends him) draws nothing;
// activating draws 2 only with an 8+ Gig.
for(const value of [7,8]){
 const s=board('Kerry');
 s.player.gigs[0].value=value;
 const attack=C.begin(s,'player','a',{kind:'gig'});
 assert.equal(attack.state.player.hand.length,s.player.hand.length);
 assert(E.abilityList(s,'player').some(a=>a.mode==='kerryDraw'));
 const activated=P.activate(s,'a','kerryDraw',[]);
 assert(activated.ok,activated.reason);
 assert.equal(activated.state.player.hand.length,s.player.hand.length+(value===8?2:0));
 assert(!activated.state.player.units[0].ready);
 assert(!P.activate(activated.state,'a','kerryDraw',[]).ok);
 s.player.units[0].lag=true;
 assert(!P.activate(s,'a','kerryDraw',[]).ok);
}
{
 const s=board('Valentino');
 s.ai.units=[{id:'b',ready:true,gear:[{blocker:true}]},{id:'c',ready:true},{id:'d',ready:false}];
 assert.deepEqual(C.targets(s,'player','a').units,['b','d']);
 assert(C.begin(s,'player','a',{kind:'unit',defenderId:'b'}).ok);
 s.ai.gigs[0].value=2;
 assert.deepEqual(C.targets(s,'player','a').units,['d']);
}
{
 const s=board('Nadia');
 s.player.units[0].lag=true;
 s.ai.units=[{id:'d',ready:false}];
 assert(!C.targets(s,'player','a').gigs);
 s.ai.gigs.push({id:'r2',sides:4,value:1});
 assert.deepEqual(C.targets(s,'player','a'),{units:[],gigs:true});
 assert.equal(steal(s).player.gigs.length,2);
}
{
 const s=board('Maelstrom');
 assert.equal(steal(s).ai.hand.length,1);
 s.player.units[0].gear=[{power:1}];
 const next=steal(s);
 assert.equal(next.ai.hand.length,0);
 assert.equal(next.ai.trash.at(-1).id,'h');
}
{
 const s=board('Rockn');
 s.player.units.push({...board('6th').player.units[0],id:'watcher'});
 const next=steal(s);
 const choose=delta=>E.resolve(next,'player',{side:'player',gigId:'p',delta});
 assert(!choose(7).ok);
 assert.equal(choose(6).state.player.gigs[0].value,8);
 assert(choose(0).ok);
 s.ai.gigs[0].sides=4;
 assert(!E.pending(steal(s)));
}

function use(s,id){
 const c=cards.find(c=>c.retailImageUrl.endsWith('/'+id+'.webp'));
 const result=(c.type==='Unit'?P.play:P.program)(s,c.id,sources(c.cost),{});
 assert(result.ok,result.reason);
 return result.state;
}
const target=(id,power,ready=true)=>({id,name:id,type:'Unit',power,ready,gear:[]});
for(const [id,type] of [['027','Unit'],['114','Program']]){
 const s=fresh();
 s.player.trash=[{id:'old',type}];
 s.player.deck=[{id:'leave',type},{id:'pick',type},{id:'bad',type:'Gear'},{id:'other',type}];
 const next=use(s,id);
 E.pump(next);
 assert.equal(next.player.deck.length,1);
 assert.deepEqual(E.options(next,E.pending(next)).map(c=>c.id),['other','pick']);
 assert(!E.resolve(next,'player',{cardId:'old'}).ok);
 const result=E.resolve(next,'player',{cardId:'pick'}).state;
 assert.equal(result.player.hand.at(-1).id,'pick');
 assert(!result.player.trash.some(c=>c.id==='pick'));
 assert(!E.pending(result));
 s.player.deck=[{id:'only',type:'Gear'}];
 const short=use(s,id);
 assert(!E.pending(short)&&!short.finished&&!short.player.deck.length);
}
for(const id of ['098','105']){
 const s=fresh();
 s.ai.units=[target('ready',2),target('spent',10,false)];
 s.player.units=[target('friendly',4,false)];
 const next=use(s,id);
 assert.equal(next.ai.units[0].ready,id==='105');
 assert(E.options(next,E.pending(next)).some(u=>u.id==='friendly'));
 if(id==='105')assert(!E.resolve(next,'player',{side:'ai',unitId:'ready'}).ok);
 const result=E.resolve(next,'player',{side:'ai',unitId:'spent'}).state;
 assert.equal(result.ai.units.length,1);
 assert.equal(result.player.trash.at(-1).type,'Program');
 assert(!E.pending(use(fresh(),id)));
}
{
 const next=use(fresh(),'010');
 const unit=next.player.units[0];
 assert.equal(C.power(unit),0);
 assert.equal(C.power(E.resolve(next,'player',{unitId:unit.id}).state.player.units[0]),2);
}
{
 const s=fresh();
 s.ai.units=[target('weak',2),target('tied',1),target('high',3)];
 s.ai.units[1].gear=[{name:'gear',power:1}];
 const next=use(s,'133');
 assert.deepEqual(E.options(next,E.pending(next)).map(u=>u.id),['weak','tied']);
 assert(!E.resolve(next,'player',{unitId:'high'}).ok);
 const result=E.resolve(next,'player',{unitId:'tied'}).state;
 assert.deepEqual(result.ai.deck.slice(0,2).map(c=>c.id||c.name).sort(),['gear','tied']);
 assert(!(result.ai.trash||[]).some(c=>c.name==='gear'));
 assert(!E.pending(use(fresh(),'133')));
}
for(const [value,delta,draw] of [[4,-3,1],[4,-2,0],[1,0,1]]){
 const s=fresh();
 s.player.gigs=[{id:'die',sides:6,value}];
 const next=use(s,'139');
 const choose=d=>E.resolve(next,'player',{side:'player',gigId:'die',delta:d});
 assert(!choose(-4).ok);
 const result=choose(delta).state;
 assert.equal(result.player.hand.length,cards.length-1+draw);
 assert.equal(result.player.gigs[0].value,value+delta);
}

// Retail batch 4. Test combat through the same target and reaction paths as the table.
const unit=(id,key=id)=>({...cards.find(c=>c.retailImageUrl.endsWith('/'+id+'.webp')),id:key,ready:true,lag:false,gear:[]});
function resolve(s,choice){
 const result=E.resolve(s,'player',choice);
 assert(result.ok,result.reason);
 return result.state;
}
function block(id){
 const s=board('Rockn');s.turn='ai';
 s.player.units=[unit(id)];s.ai.units=[target('enemy',5)];
 const attack=C.begin(s,'ai','enemy',{kind:'gig'});
 assert(attack.ok,attack.reason);
 const result=C.react(attack.state,'player',{kind:'block',blockerId:id});
 assert(result.ok,result.reason);
 return result.state;
}
{
 const s=block('013');
 assert(!E.resolve(s,'player',{gigId:'p',side:'player',delta:4}).ok);
 assert.equal(resolve(s,{gigId:'p',side:'player',delta:3}).player.gigs[0].value,5);
 const next=block('043');
 assert.equal(next.ai.hand.length,0);
 assert.equal(next.ai.trash.at(-1).id,'h');
}
{
 const s=block('125');
 assert.equal(s.player.hand.length,cards.length+1);
 const next=resolve(s,{cardId:s.player.hand[0].id});
 const u=next.player.units[0];u.ready=true;
 E.spend(next,'player',u);
 assert(!E.pending(next));
 E.resetTurn(next);u.ready=true;E.spend(next,'player',u);E.pump(next);
 assert.equal(E.pending(next).type,'discard');
}
for(const value of [1,3]){
 const s=fresh();s.player.gigs[0].value=value;
 s.ai.units=[target('small',2),target('large',3),target('huge',4)];
 const next=use(s,'016');
 assert.equal(E.options(next,E.pending(next)).length,value===1?1:2);
 assert(!E.resolve(next,'player',{side:'ai',unitId:'huge'}).ok);
 assert.equal(resolve(next,{side:'ai',unitId:'small'}).ai.units.length,2);
}
{
 const s=fresh();s.player.units=[unit('018')];s.player.trash=[unit('043')];
 E.defeatUnit(s,'player','018');E.pump(s);
 assert(!E.resolve(s,'player',{cardId:'018'}).ok);
 assert.equal(resolve(s,{cardId:'043'}).player.hand.at(-1).id,'043');
}
{
 const s=fresh();s.player.gigs=[2,3,4,5].map(value=>({value}));
 s.player.units=[unit('048')];
 const next=C.begin(s,'player','048',{kind:'gig'}).state;
 assert.equal(C.power(next.player.units[0]),12);
 E.defeatUnit(next,'player','048');E.pump(next);
 assert.equal(next.player.hand.length,cards.length+2);
}
{
 const s=fresh();s.player.units=[{...unit('120'),lag:true}];s.ai.units=[unit('050')];
 assert(!C.targets(s,'player','120').gigs);
 s.ai.units=[];assert(C.targets(s,'player','120').gigs);
 s.player.units[0].gear=[{id:'g'}];
 E.endTurn(s,'player');E.pump(s);
 assert.equal(s.player.units.length,0);
 assert.equal(s.player.hand.at(-2).id,'g');
 assert(!(s.player.trash||[]).some(c=>c.id==='g'));
 assert.equal(s.player.hand.at(-1).id,'120');
 assert(!('lag' in s.player.hand.at(-1)));
}
for(const hasGear of [false,true]){
 const s=fresh();s.player.units=[unit('054')];
 s.player.deck=[unit('013'),unit('016'),unit('018'),hasGear?{type:'Gear',id:'g',name:'Test',cost:3}:unit('048')];
 const next=C.begin(s,'player','054',{kind:'gig'}).state;
 const result=hasGear?resolve(next,{cardId:'g'}):next;
 assert.equal(result.player.deck.at(-1).id,'013');
 assert.equal(result.player.hand.length,cards.length+Number(hasGear));
}
for(const attacking of [false,true]){
 const s=fresh();
 s.player.units=[attacking?unit('079'):target('big',5)];
 s.ai.units=[attacking?target('big',5,false):{...unit('079'),ready:false}];
 const next=C.begin(s,'player',s.player.units[0].id,{kind:'unit',defenderId:s.ai.units[0].id}).state;
 const result=C.end(next,'ai').state;
 assert.equal(result.player.units.length+result.ai.units.length,0);
}
{
 const s=fresh();s.player.units=[{...unit('082'),ready:false}];
 s.player.legends.forEach((l,i)=>{l.ready=false;l.faceUp=i===0;});
 E.endTurn(s,'player');E.pump(s);
 assert.equal(E.options(s,E.pending(s)).length,1);
 assert(resolve(s,{unitId:s.player.legends[0].id}).player.legends[0].ready);
}
{
 const s=use(fresh(),'090');
 assert.equal(E.pending(s).type,'freeCall');
 assert(!resolve(s,{}).player.calledThisTurn);
 assert(resolve(s,{legendId:s.player.legends[0].id}).player.calledThisTurn);
 const used=fresh();used.player.calledThisTurn=true;
 assert(!E.pending(use(used,'090')));
}
{
 const s=fresh();s.player.units=[{...unit('013'),lag:true},unit('048')];
 const next=use(s,'091');
 assert.deepEqual(E.options(next,E.pending(next)).map(c=>c.id),['013']);
 const result=resolve(next,{unitId:'013'});
 assert(C.targets(result,'player','013').gigs);
 E.resetTurn(result);assert(!C.targets(result,'player','013').gigs);
}
{
 const s=board('Wraith');s.player.units.push(target('other',1,false));
 const next=steal(s);
 assert.equal(E.pending(next).type,'readyMatch');
 assert(resolve(next,{unitId:'other'}).player.units[1].ready);
}
{
 const s=fresh();s.player.units=[unit('115')];
 assert(!C.targets(s,'player','115').gigs);
 const next=use(s,'105');
 assert(C.targets(next,'player','115').gigs);
 E.resetTurn(next);assert(!C.targets(next,'player','115').gigs);
}

// Batch 5: paid cost does not change the printed cost.
const A=require('../v3/battle-actions');
for(const id of ['056','081']){
 const s=fresh(),c=unit(id);
 if(id==='056')s.player.trash=[unit('013'),unit('018'),unit('094')];
 else s.ai.units=[unit('013'),unit('018')];
 assert.equal(A.playCost(s,'player',c),c.cost-2);
 assert(!P.play(s,c.name,sources(c.cost)).ok);
 const r=P.play(s,c.name,sources(c.cost-2));
 assert(r.ok,r.reason);assert.equal(r.state.player.units[0].cost,c.cost);
 (id==='056'?s.player.trash:s.ai.units).push(...Array(8).fill(unit('013')));
 assert.equal(A.playCost(s,'player',c),1);
}
{
 const s=fresh(),host=unit('018'),shield=unit('094'),gear=unit('096');
 s.player.units=[host];s.player.legends[0].faceUp=true;
 assert(P.gear(s,gear.name,sources(gear.cost-1),host.id).ok);
 const equipped=P.gear(s,shield.name,sources(2),host.id).state;
 assert(A.unitStats(equipped.player.units[0]).blocker);
 const l=s.player.legends.find(l=>l.goSolo);
 l.faceUp=true;s.ai.units=[{...unit('013'),gear:[shield]}];
 assert(!P.goSolo(s,l.id,sources(l.cost)).ok);
 assert(P.goSolo(s,l.id,sources(l.cost+2)).ok);
}
{
 const s=fresh();s.player.units=[{...unit('018'),gear:[unit('094')]}];
 s.ai.units=[unit('013'),unit('016')];
 const pending=use(s,'045');
 assert.equal(resolve(pending,{skip:true}).player.units[0].gear.length,1);
 const next=resolve(pending,{gearId:'094'});
 assert.equal(next.player.trash.at(-1).id,'094');
 assert(!E.resolve(next,'player',{side:'ai',unitId:'016'}).ok);
 assert.equal(resolve(next,{side:'ai',unitId:'013'}).ai.units.length,1);
}
for(const id of ['046','137']){
 const s=fresh();s.player.gigs=[{value:1},{value:3}];
 s.player.deck=[unit('016'),unit('048'),unit('013'),unit('018'),unit('043')];
 const next=use(s,id);
 assert(!E.resolve(next,'player',{cardIds:['013','013']}).ok);
 if(id==='046'){
  assert(!E.resolve(next,'player',{cardIds:['018']}).ok);
  assert.equal(resolve(next,{cardIds:[]}).player.deck.at(-1).id,'016');
 }else{
  assert(!E.resolve(next,'player',{cardIds:[]}).ok);
  assert(!E.resolve(next,'player',{cardIds:['013','018','043']}).ok);
 }
 const result=resolve(next,{cardIds:['013','043']});
 assert.equal(result.player.deck.length,3);
 assert.equal(result.player.hand.length,cards.length+1);
}
{
 const s=fresh();s.player.gigs=[{id:'a',value:2,sides:4},{id:'b',value:5,sides:6}];
 const next=use(s,'101');
 assert(!E.resolve(next,'player',{from:'player:b',to:'player:a'}).ok);
 const done=resolve(next,{from:'player:a',to:'player:b'});
 assert.equal(done.player.gigs[1].value,2);
 assert.equal(done.player.hand.length,cards.length);
 assert.equal(resolve(next,{skip:true}).player.hand.length,cards.length-1);
}
for(const id of ['118','123']){
 const s=fresh();s.ai.units=[unit('013'),{...unit('048'),gear:[unit('094')]}];
 const pending=use(s,id);
 const ids=[unit('027').name,unit('105').name].slice(0,id==='118'?2:1);
 assert(!E.resolve(pending,'player',{cardIds:[unit('013').name]}).ok);
 const next=resolve(pending,{cardIds:ids});
 assert.equal(next.player.trash.length,ids.length);
 if(id==='118')assert(!E.resolve(next,'player',{unitId:'048'}).ok);
 const done=resolve(next,{unitId:'013'});
 assert.equal(done.ai.deck[0].id,'013');
 if(id==='123'){
  done.player.units[0].lag=false;
  const r=C.begin(done,'player',unit('123').name,{kind:'gig'});
  assert.equal(E.pending(r.state).type,'discardPrograms');
  assert(!E.pending(resolve(r.state,{skip:true})));
 }
}
{
 const s=fresh();s.player.units=[unit('013')];s.ai.units=[unit('016'),{...unit('048'),ready:false}];
 const next=resolve(use(s,'140'),{unitId:'013'});
 assert.equal(next.player.deck[0].id,'013');
 assert(!E.resolve(next,'player',{unitId:'016'}).ok);
 const done=resolve(next,{unitId:'048'});
 assert.equal(done.ai.deck[0].id,'048');assert.equal(done.player.trash.at(-1).name,unit('140').name);
 assert(!E.pending(use(fresh(),'140')));
}

// Batch 6: use the battle table's retail Legend specs through CALL and Go Solo.
function legendBoard(effect){
 const s=fresh(),card=[...extra.values()].find(c=>c.legendEffect===effect);
 assert(card.isLegend&&E.knownLegend(card));
 s.player.legends=[{...card,id:'legend',faceUp:false,ready:true}];
 return s;
}
{
 const s=legendBoard('streetkid');
 s.player.trash=[unit('029')];s.player.deck=[unit('007'),unit('020'),unit('119')];
 const r=P.callLegend(s,'legend',sources(1));assert(r.ok,r.reason);
 assert.equal(r.state.player.deck.length,0);
 assert.equal(resolve(r.state,{cardId:'029'}).player.hand.at(-1).id,'029');
}
{
 const s=legendBoard('smasher');s.ai.units=[target('boss',15)];
 s.player.legends[0].faceUp=true;
 const r=P.goSolo(s,'legend',sources(9));assert(r.ok,r.reason);
 const next=resolve(r.state,{side:'ai',unitId:'boss'});
 assert.equal(next.ai.units.length,0);
 E.defeatUnit(next,'player','legend');assert.equal(next.player.removed.at(-1).id,'legend');
}
{
 const s=legendBoard('sasha');s.player.legends[0].faceUp=true;
 s.player.deck=[unit('007')];s.ai.hand=[unit('013')];
 const solo=P.goSolo(s,'legend',sources(5)).state;
 const next=C.begin(solo,'player','legend',{kind:'gig'}).state;
 assert.equal(C.power(next.player.units[0]),6);
 assert.equal(next.player.hand.at(-1).id,'007');
 E.defeatUnit(next,'player','legend');E.pump(next);
 assert(!next.ai.hand.length);
}
{
 const s=fresh();s.player.gigs=[8,9,10].map(value=>({value}));
 assert.equal(A.playCost(s,'player',unit('015')),4);
 assert.equal(A.playCost(s,'player',unit('030')),3);
 s.player.units=[unit('007')];s.ai.units=[target('low',9),target('equal',10)];
 const r=P.program(s,unit('030').name,sources(3));
 assert(r.ok,r.reason);assert.deepEqual(E.options(r.state,E.pending(r.state)).map(u=>u.id),['low']);
}
{
 const s=board('V: Roamer');s.ai.gigs[0].value=2;
 const next=steal(s);
 assert(!E.resolve(next,'player',{side:'player',gigId:'p',delta:1}).ok);
 assert.equal(resolve(next,{side:'player',gigId:'r',delta:4}).player.gigs[1].value,6);
 s.player.gigs=[{value:8},{value:8}];E.endTurn(s,'player');E.pump(s);
 assert.equal(s.player.hand.length,cards.length+1);
}
{
 const s=fresh();s.ai.units=[target('a',4),target('b',3),target('c',5)];
 assert(!E.resolve(use(s,'029'),'player',{unitIds:['a','b']}).ok);
 s.ai.gigs.push({value:3},{value:4});
 const next=use(s,'029');
 assert(!E.resolve(next,'player',{unitIds:['a','c']}).ok);
 assert.equal(resolve(next,{unitIds:['a','b']}).ai.units[0].id,'c');
}
{
 const s=fresh();s.ai.units=[unit('010'),unit('013')];s.ai.hand=[unit('029'),unit('007')];
 s.player.gigs=[{value:3}];
 const next=resolve(use(s,'044'),{side:'ai',unitId:'010'});
 E.defeatUnit(next,'player',unit('044').name);E.pump(next);
 assert.equal(next.ai.hand.length,0);
}
{
 const s=fresh();s.player.units=[unit('089'),unit('007')];
 const next=C.begin(s,'player','007',{kind:'gig'}).state;
 assert.equal(C.power(next.player.units[1]),12);
 s.player.units[1].ready=false;E.endTurn(s,'player');E.pump(s);
 assert(resolve(s,{unitIds:['007']}).player.units[1].ready);
}
{
 const s=fresh();s.player.units=[unit('119')];s.player.deck=[unit('007')];s.player.eddies[0].ready=false;
 assert(!C.targets(s,'player','119').gigs);
 E.endTurn(s,'player');E.pump(s);
 assert.equal(resolve(s,{type:'Gear'}).player.trash.at(-1).id,'007');
 const next=resolve(s,{type:'Unit'});
 assert(resolve(next,{eddieIds:['0']}).player.eddies[0].ready);
}
{
 const s=fresh();s.ai.units=[unit('007')];
 const next=resolve(use(s,'131'),{unitId:'007'});
 assert.equal(E.pending(next).type,'freeCall');
 const done=resolve(next,{});done.turn='ai';
 assert(!C.targets(done,'ai','007').gigs);
 E.beginTurn(done,'player');assert(C.targets(done,'ai','007').gigs);
}
for(const id of ['135','138']){
 const s=fresh();s.player.gigs=[{sides:4,value:1}];s.ai.units=[target('small',4),target('large',6)];
 const next=use(s,id);
 const result=id==='135'?resolve(resolve(next,{unitId:'small'}),{unitId:'small'}):next;
 assert.equal(result.ai.deck[0].id,'small');
 assert.equal(C.power(result.ai.units[0]),id==='135'?6:1);
 s.player.gigs[0].value=3;
 const single=use(s,id);assert.equal(E.pending(single).type,'chooseDebuff');
 assert.equal(resolve(single,{mode:'bottomUnit'}).ai.units.length,2);
}

// Batch 7 — a hidden Legend paid as a resource has no Spend ability.
const payWithLegend=s=>{
 const paid=A.pay(s,'player',1,[{kind:'legend',id:'legend'}]);
 assert(paid.ok,paid.reason);E.pump(paid.state);return paid.state;
};
for(const effect of ['dexter-grid','muamar','padre','wakako']){
 const s=legendBoard(effect);
 s.player.units=[target('friend',4)];s.ai.units=[target('rival',5)];
 s.player.gigs=[{id:'a',sides:6,value:2},{id:'b',sides:8,value:2}];
 s.ai.gigs=[{id:'c',sides:4,value:3}];
 assert(!E.pending(payWithLegend(s)));
 const called=P.callLegend(s,'legend',sources(1)).state;
 const draw=resolve(called,{draw:true});
 assert.equal(draw.player.hand.length,s.player.hand.length+1);
 const selection=resolve(called,{draw:false});
 const next=resolve(selection,{unitId:['padre','wakako'].includes(effect)?'rival':'friend'});
 assert(!E.pending(payWithLegend(next)));
 assert(P.canSpendLegend(next,'legend'));
 const activated=P.spendLegend(next,'legend');
 assert(activated.ok,activated.reason);
 const spent=activated.state;
 assert(!activated.state.player.legends[0].ready);
 assert(next.player.legends[0].ready);
 assert.deepEqual(activated.state.player.eddies,next.player.eddies);
 if(effect==='padre'){
  assert(!next.ai.units[0].ready);
  assert(!E.resolve(spent,'player',{skip:true}).ok);
  assert(!E.resolve(spent,'player',{from:'player:a',to:'player:b'}).ok);
  const copied=resolve(spent,{from:'player:a',to:'ai:c'});
  assert.equal(copied.ai.gigs[0].value,2);
  assert.equal(copied.player.hand.length,s.player.hand.length);
 }else{
  const adjust=delta=>E.resolve(spent,'player',{side:'ai',gigId:'c',delta});
  assert(!adjust(2).ok);
  if(effect==='dexter-grid'){
   assert.equal(C.power(next.player.units[0]),6);
   assert.equal(adjust(1).state.ai.gigs[0].value,4);
   assert(!adjust(-1).ok);
  }else if(effect==='muamar'){
   assert(!adjust(0).ok);assert(adjust(-1).ok&&adjust(1).ok);
   next.ai.units[0].ready=false;
   const attack=C.begin(next,'player','friend',{kind:'unit',defenderId:'rival'});
   const after=C.end(attack.state,'ai').state;
   assert.equal(after.player.units.length,1);E.resetTurn(after);
   assert(!after.player.units[0].fightProtection);
  }else{
   assert.equal(C.power(next.ai.units[0]),3);
   assert.equal(adjust(-2).state.ai.gigs[0].value,1);
   assert(!adjust(1).ok);
  }
 }
}
{
 const s=legendBoard('royce'),l=s.player.legends[0];
 l.faceUp=true;l.gear=[unit('024'),unit('059')];
 const next=P.goSolo(s,l.id,sources(l.cost)).state,u=next.player.units[0];
 assert.equal(C.power(u),14);assert.equal(E.cardPower(u),14);
 assert(!E.defeatUnit(next,'player',u.id));assert.equal(u.gear.length,1);
 assert.equal(C.power(u),11);
 E.resetTurn(next);assert.equal(C.power(u),9);
 E.beginTurn(next,'player');assert.equal(C.power(u),11);
 assert(E.defeatUnit(next,'player',u.id));
}
{
 const s=legendBoard('judy');
 s.player.legends[0].faceUp=true;
 s.player.deck=[unit('029')];
 const paid=payWithLegend(s);
 assert(!E.pending(paid));assert.equal(paid.player.deck.length,1);
 const activated=P.spendLegend({...s,player:{...s.player,eddies:[]}},'legend');
 assert(activated.ok);
 assert.equal(E.pending(activated.state).type,'judyTake');
 const done=P.resolveEffect(activated.state,{take:true});
 assert(done.ok);
 assert.equal(done.state.player.hand.at(-1).id,'029');
 assert(!P.spendLegend(done.state,'legend').ok);
 const pending=activated.state;
 assert.equal(resolve(pending,{take:false}).player.trash.at(-1).id,'029');
 assert.equal(resolve(pending,{take:true}).player.hand.at(-1).id,'029');
 s.player.units=[target('friend',2)];
 const next=use(s,'029');
 assert.equal(E.pending(next).type,'legendTarget');
 assert.equal(C.power(resolve(next,{unitId:'friend'}).player.units[0]),3);
}
{
 const s=board('Rockn'),u=s.player.units[0];
 u.lag=true;u.gear=[unit('059')];s.ai.units=[target('spent',2,false)];
 s.ai.gigs.push({id:'d',value:2,sides:6});
 assert(!C.targets(s,'player','a').gigs);
 s.ai.gigs.push({id:'e',value:3,sides:8});
 assert.deepEqual(C.targets(s,'player','a'),{units:['spent'],gigs:true});
 s.ai.units.push(unit('050'));assert(!C.targets(s,'player','a').gigs);
}
{
 const s=board('Riding');s.player.units[0].gear=[unit('060')];
 s.ai.gigs.push({id:'dup',value:2,sides:8},{id:'valid',value:4,sides:10},{id:'last',value:5,sides:12});
 const next=steal(s);
 assert(!E.resolve(next,'player',{gigId:'dup'}).ok);
 const done=resolve(next,{gigId:'valid'});
 assert.equal(done.player.gigs.length,3);assert(!E.pending(done));
 done.player.units[0].ready=true;
 const attack=C.begin(done,'player','a',{kind:'gig'}).state;
 assert(!E.pending(C.end(attack,'ai',['dup']).state));
}
for(const value of [1,2]){
 const s=legendBoard('rogue'),l=s.player.legends[0];l.faceUp=true;
 s.ai.gigs=[{id:'r',sides:6,value}];s.ai.hand=[unit('013')];
 const solo=P.goSolo(s,l.id,sources(l.cost)).state;
 const attack=C.begin(solo,'player',l.id,{kind:'gig'}).state;
 const next=C.end(attack,'ai',['r']).state;
 assert.equal(next.ai.hand.length,value===1?0:1);
 assert.equal(next.player.hand.length,s.player.hand.length+(value===2?1:0));
}

{
 const deny=(s,id='legend')=>{
  const before=JSON.stringify(s);
  assert.equal(P.canSpendLegend(s,id),false);
  assert(!P.spendLegend(s,id).ok);
  assert.equal(JSON.stringify(s),before);
 };
 const s=legendBoard('muamar');
 deny(s);
 s.player.legends[0].faceUp=true;
 assert(P.canSpendLegend(s,'legend'));
 deny(s,'unknown');
 deny({...s,turn:'ai'});
 deny({...s,phase:'react',pendingAttack:{defendingSide:'player'}});
 deny({...s,phase:'draw'});
 deny({...s,finished:true});
 deny({...s,pendingAttack:{}});
 E.queue(s,'player','adjust',{min:-1,max:1});
 deny(s);
 const passive=legendBoard('royce');
 passive.player.legends[0].faceUp=true;
 deny(passive);
}

// Batch 8 — combat outcomes, program timing and the first Cyberware discount.
function fight8(s){
 const a=C.begin(s,'player',s.player.units[0].id,{kind:'unit',defenderId:s.ai.units[0].id});
 assert(a.ok,a.reason);
 const r=C.end(a.state,'ai');assert(r.ok,r.reason);return r.state;
}
{
 const s=board('Johnny Silverhand');
 s.ai.units=[{...target('corp',16,false),tags:['CORPO']},target('other',4,false)];
 const first=fight8(s);assert(first.player.units[0].ready);
 assert.equal(first.ai.units.length,1);
 const second=fight8(first);assert(!second.player.units[0].ready);
 E.resetTurn(second);assert(!second.player.units[0].wonThisTurn);
}
{
 const s=board('Rockn');
 s.ai.units=[target('rival',5),{...target('saved',1),gear:[unit('024')]}];
 const next=use(s,'041');
 assert.deepEqual(next.player.units.map(u=>u.power),[15]);
 assert.deepEqual(next.ai.units.map(u=>u.id),['saved']);
 assert.equal(next.ai.units[0].gear.length,0);
}
{
 const s=board('Viktor Vektor: Drop');
 const gears=s.player.hand.filter(c=>c.type==='Gear'&&c.tags.includes('CYBERWARE'));
 const g=gears[0],cost=Math.max(1,g.cost-3);
 assert.equal(A.playCost(s,'player',g),cost);
 const r=P.gear(s,g.id,sources(cost),'a');assert(r.ok,r.reason);
 assert.equal(A.playCost(r.state,'player',gears[1]),gears[1].cost);
 E.resetTurn(r.state);assert.equal(A.playCost(r.state,'player',g),cost);
}
for(const odd of [false,true]){
 const s=board('Rockn');s.player.soldThisTurn=true;
 if(odd)s.player.gigs.push({value:3});
 s.player.deck=[unit('011'),unit('041'),unit('057')];
 const next=use(s,'066');
 assert.equal(next.player.eddies.at(-1).id,'eddie-057');
 assert.equal(next.player.deck.length,odd?0:2);
 assert(next.player.soldThisTurn);
}
{
 const s=board('Rockn');s.ai.units=[target('enemy',3)];
 const next=use(s,'068');
 assert(!E.resolve(next,'player',{side:'ai',unitId:'enemy'}).ok);
 const done=resolve(next,{side:'player',unitId:'a'});
 assert.equal(done.player.units.length+done.ai.units.length,0);
}
for(const margin of [2,3]){
 const s=board('Rockn');s.ai.gigs[0].value=2;
 s.ai.units=[target('enemy',8-margin,false)];
 const next=fight8(use(s,'028'));
 if(margin===2){assert(next.player.appetite);assert(!E.pending(next));}
 else assert.equal(resolve(next,{gigId:'r'}).player.gigs.length,2);
}
// Safety Override and the losing Unit's own "defeat the winner" ability are two defeats:
// a Deadman Transmitter on the winner replaces only one of them.
{
 const s=board('Maelstrom Zealots');s.turn='ai';
 const dm=cards.find(c=>c.name==='Deadman Transmitter');
 s.ai.units=[{...target('enemy',12),gear:[{...dm,id:'dm'}]}];
 s.player.units[0].ready=false;
 s.player.hand.push({...cards.find(c=>c.name==='Safety Override'),id:'so'});
 const a=C.begin(s,'ai','enemy',{kind:'unit',defenderId:'a'});
 const r=C.react(a.state,'player',{kind:'quick',cardId:'so',sources:sources(2)});
 assert(r.ok,r.reason);
 const next=C.end(r.state,'player').state;
 assert(!E.pending(next),'identical defeats need no ordering prompt');
 assert.equal(next.ai.units.length,0,'second defeat goes through after the Transmitter');
 assert(next.ai.trash.some(c=>c.id==='dm'));
}
{
 const s=board('Rockn');s.turn='ai';s.ai.units=[target('enemy',12)];
 s.player.units[0].ready=false;
 const a=C.begin(s,'ai','enemy',{kind:'unit',defenderId:'a'});
 const r=C.react(a.state,'player',{kind:'quick',cardId:unit('069').name,sources:sources(2)});
 assert(r.ok,r.reason);
 const next=C.end(r.state,'player').state;
 assert.equal(next.ai.units.length+next.player.units.length,0);
 assert(!next.player.safety);
}

// Batch 9: each Gig can only be part of one pair.
const pairs9=n=>Array.from({length:n},(_,i)=>({id:'pair'+i,value:3,sides:6}));
for(const n of [1,2,3,4]){
 const s=legendBoard('hanako');s.player.legends[0].faceUp=true;
 s.player.gigs=pairs9(n);s.ai.gigs=[{id:'r',value:2,sides:4}];
 const before=s.player.hand.length;
 E.beginTurn(s,'player');
 assert.equal(s.player.hand.length,before+Math.floor(n/2));
 const swap=P.spendLegend(s,'legend');assert(swap.ok,swap.reason);
 assert(!E.resolve(swap.state,'player',{skip:true}).ok);
 const done=resolve(swap.state,{friendlyGigId:'pair0',rivalGigId:'r'});
 assert.equal(done.ai.gigs[0].id,'pair0');
 assert.equal(done.player.gigs.at(-1).value,2);
}
{
 const s=board('Pepe');s.player.gigs=pairs9(3);
 for(const l of s.player.legends){l.ready=false;l.faceUp=true;}
 s.player.legends.push({...unit('011'),id:'hidden',faceUp:false,ready:false});
 const a=C.begin(s,'player','a',{kind:'gig'});assert(a.ok,a.reason);
 const opts=E.options(a.state,E.pending(a.state));
 assert.deepEqual(opts.map(l=>l.legendEffect).sort(),['jackie','v']);
 assert(!E.resolve(a.state,'player',{unitIds:['hidden']}).ok);
 const done=resolve(a.state,{unitIds:opts.map(l=>l.id)});
 assert.equal(done.player.legends.filter(l=>l.ready).length,2);
}
{
 const s=board('Rockn');s.player.gigs=pairs9(4);
 s.ai.units=[target('a',2),target('b',4),target('c',2,false)];
 const next=use(s,'088');
 assert(!E.resolve(next,'player',{unitIds:['a']}).ok);
 const done=resolve(next,{unitIds:['a','b']});
 const legal=C.targets(done,'player',unit('088').name);
 assert.deepEqual(legal.units,['a','b','c']);assert(!legal.gigs);
}
for(const id of ['084','100']){
 const s=board('Rockn');s.ai.units=[target('x',4)];
 const next=resolve(use(s,id),{unitId:'x'});
 assert.equal(next.ai.units[0].ready,id==='084');
 assert.equal(next.ai.units[0].readyLockedBy,'player');
 if(id==='100')assert.equal(next.player.hand.length,s.player.hand.length);
 next.ai.units[0].ready=false;E.beginTurn(next,'ai');
 E.queue(next,'ai','readyHost',{unitId:'x'});E.pump(next);
 assert(!next.ai.units[0].ready);
 E.beginTurn(next,'player');assert(!next.ai.units[0].readyLockedBy);
 s.player.gigs[0].value=3;
 const odd=use(s,id);
 if(id==='084')assert(!E.pending(odd));
 else assert.equal(resolve(odd,{unitId:'x'}).player.hand.length,s.player.hand.length-1);
}
for(const id of ['102','103']){
 const s=board('Rockn');s.turn='ai';
 s.player.legends.forEach((l,i)=>l.faceUp=i<2);
 s.player.units[0].ready=false;
 s.ai.units=[{...target('enemy',9),tags:['DRONE']}];
 const a=C.begin(s,'ai','enemy',id==='102'?{kind:'unit',defenderId:'a'}:{kind:'gig'});
 const r=P.defend(a.state,{kind:'quick',cardId:unit(id).name,sources:sources(unit(id).cost)});
 assert(r.ok,r.reason);
 const selected=resolve(r.state,{unitId:id==='102'?'a':'enemy'});
 if(id==='103')assert.equal(selected.player.hand.length,s.player.hand.length);
 const done=C.end(selected,'player').state;
 assert.equal(done.player.units.length,1);
 assert.equal(done.ai.units.length,id==='102'?0:1);
 assert.equal(done.player.gigs.length,1);
 E.resetTurn(done);
 assert(!done.player.units[0].fightBoost&&!done.ai.units[0]?.stealPenalty);
}

// Batch 10 — use both main phase and reaction entry points.
for(const quick of [false,true]){
 const s=board('Rockn');s.ai.units=[{...target('enemy',5),gear:[{id:'g',name:'g',cost:2,power:2},{id:'big',power:3}]}];
 s.player.units[0].gear=[{id:'own',power:1}];
 let next;
 if(quick){
  s.turn='ai';
  const attack=C.begin(s,'ai','enemy',{kind:'gig'});
  next=P.defend(attack.state,{kind:'quick',cardId:unit('031').name,sources:sources(1)}).state;
 }else next=use(s,'031');
 const program=unit('031').name;
 assert(!next.player.trash?.some(c=>c.id===program));
 assert.deepEqual(next.resolvingPrograms.map(x=>x.card.id),[program]);
 assert.deepEqual(E.options(next,E.pending(next)).map(g=>g.id),['g']);
 assert(!E.resolve(next,'player',{skip:true}).ok);
 const done=resolve(next,{side:'ai',gearId:'g'});
 assert.equal(done.resolvingPrograms.length,0);
 assert.equal(done.player.trash.filter(c=>c.id===program).length,1);
 assert.equal(done.ai.units[0].gear.length,1);
 assert.equal(done.player.hand.length,s.player.hand.length-1);
}
{
 const s=board('Rockn');s.ai.units=[target('enemy',10,false)];
 s.player.units[0].gear=[{id:'g',power:1}];
 const next=use(s,'067');
 assert(!E.resolve(next,'player',{side:'ai',unitId:'enemy'}).ok);
 const buff=resolve(next,{side:'player',unitId:'a'});
 assert.equal(C.power(buff.player.units[0]),12);
 const done=fight8(buff);
 assert.equal(done.ai.units.length,0);
 assert.equal(done.player.units.length,1);
 E.endTurn(done,'player');E.pump(done);assert.equal(done.player.units.length,0);
 E.endTurn(buff,'player');E.pump(buff);assert.equal(buff.player.units.length,1);
}
{
 const s=board('Meredith');s.ai.units=[{...target('enemy',6,false),type:'Legend'}];
 assert.equal(fight8(s).player.units.length,1);
 s.player.trash=[unit('085')];
 E.queue(s,'ai','swapGigs',{mandatory:true});E.pump(s);
 assert.equal(E.pending(s).type,'recoverAny');
 assert.equal(resolve(s,{cardId:'085'}).player.hand.at(-1).id,'085');
 assert.equal(resolve(s,{skip:true}).player.trash.length,1);
}
{
 const s=board('Panam');s.player.legends=[{...P.legendSpecs.v,id:'l',faceUp:false,ready:true}];
 const called=P.callLegend(s,'l',[]);assert(called.ok,called.reason);
 assert.deepEqual(called.state.player.eddies,s.player.eddies);
 assert(!P.callLegend({...s,player:{...s.player,units:[]}},'l',[]).ok);
 assert(P.callLegend(s,'l',sources(1)).ok);
 const a=C.begin(called.state,'player','a',{kind:'gig'});
 const done=resolve(a.state,{cardId:s.player.hand[0].id});
 assert.equal(done.player.hand.length,s.player.hand.length);
 assert.equal(done.player.deck.length,s.player.deck.length-1);
}
{
 const s=board('Rockn');s.player.deck=['011','041','057','085'].map(id=>unit(id));
 const done=use(s,'099');
 assert.deepEqual(done.player.hand.slice(-2).map(c=>c.id),['041','011']);
 assert(done.player.trash.some(c=>c.id==='085'));
 E.queue(s,'player','fool',{owner:'ai'});const count=s.ai.hand.length;
 assert.equal(resolve(s,{trash:false}).ai.hand.length,count+2);
}
{
 const s=board('Rockn');s.player.fixer=[];s.player.legends=[{...P.legendSpecs.v,id:'v',faceUp:true}];
 const r=P.program(s,unit('134').name,sources(1));assert(r.ok,r.reason);
 assert.equal(resolve(r.state,{mode:'draw'}).player.hand.length,s.player.hand.length+1);
 const lock=resolve(resolve(r.state,{mode:'nocturneLock'}),{side:'player',unitId:'a'});
 assert(!C.targets(lock,'player','a').gigs);
 E.beginTurn(lock,'player');assert(C.targets(lock,'player','a').gigs);
 const solo=resolve(resolve(r.state,{mode:'soloDiscount'}),{legendId:'v'});
 assert.equal(A.soloCost(solo,'player',solo.player.legends[0]),3);
 assert(P.goSolo(solo,'v',sources(4).slice(1)).ok);
 E.resetTurn(solo);assert.equal(A.soloCost(solo,'player',solo.player.legends[0]),5);
}

// Final retail batch: use the same inputs as the battle table.
const retail=id=>({...([...extra.values()].find(c=>c.retailImageUrl.endsWith('/'+id+'.webp'))),id,ready:true,faceUp:true,gear:[]});
function setup11(...ids){
 const s=board('Rockn');s.player.legends=ids.map(retail);s.ai.units=[target('enemy',4,false)];
 return s;
}
function pick11(s,mode,id){
 const e=E.pending(s);assert.equal(e?.mode,mode,e?.type);
 const o=E.options(s,e).find(o=>!id||o.card?.id===id);
 assert(o,mode+' '+id);return resolve(s,{id:o.id});
}
function fire11(s,id,mode,n=0){
 const r=P.activate(s,id,mode,sources(n));assert(r.ok,r.reason);return r.state;
}
{
 const s=setup11('003');s.player.gigs[0].value=9;s.player.units[0].lag=true;
 assert(!P.activate(s,'003','johnny',[]).ok);
 const n=pick11(fire11(s,'003','johnny',1),'johnny');
 assert.equal(C.power(n.player.units[0]),10);
 assert.deepEqual(C.targets(n,'player','a'),{units:['enemy'],gigs:false});
 assert(!P.activate(n,'003','johnny',sources(1)).ok);
}
{
 const s=setup11();s.player.units=[unit('009')];s.player.gigs[0].value=10;
 const a=C.begin(s,'player','009',{kind:'gig'});
 const n=pick11(a.state,'sombreron');assert.equal(C.power(n.player.units[0]),14);
 assert.equal(n.player.eddies.filter(e=>!e.ready).length,2);
}
{
 const s=setup11();s.player.trash=[unit('010')];
 const played=pick11(use(s,'022'),'steel','010');
 assert.equal(E.pending(played).type,'boostFriendly');const n=resolve(played,{unitId:'a'});
 assert.equal(n.player.trash.length,0);assert(n.player.units.at(-1).earlyUntilEnd);
 n.ai.units[0].tags=['ARASAKA'];const count=n.player.hand.length;
 E.defeatUnit(n,'ai','enemy');E.pump(n);assert.equal(n.player.hand.length,count+1);
}
{
 const s=setup11();s.ai.units[0].ready=true;
 const n=pick11(use(s,'032'),'diplomacy');
 assert.equal(C.power(n.player.units[0]),11);
 assert.deepEqual(C.targets(n,'player','a').units,['enemy']);
 s.ai.gigs[0].value=5;
 const weak=pick11(use(s,'032'),'diplomacy');assert.equal(C.power(weak.player.units[0]),8);
 assert(weak.player.units[0].aimReady);
}
{
 const s=setup11('036');s.player.legends[0].faceUp=false;s.player.units[0].gear=[unit('059')];
 const r=P.callLegend(s,'036',sources(1));assert(r.ok);
 const n=pick11(r.state,'dumCall');assert.equal(n.player.hand.length,s.player.hand.length+2);
 s.player.legends[0].faceUp=true;
 const buff=pick11(fire11(s,'036','dum',1),'dum');
 assert.equal(C.power(buff.player.units[0]),C.power(s.player.units[0])+1);
}
{
 assert(!E.abilityList(setup11('037'),'player').some(a=>a.mode==='kerryDraw'));
 const s=setup11('037');s.phase='start';s.step='roll';s.player.fixer=[20];
 const n=resolve(P.roll(s,20,20).state,{skip:true});
 assert.equal(n.player.hand.length,s.player.hand.length+3);
}
{
 const s=setup11('039');const n=pick11(pick11(fire11(s,'039','river'),'river',unit('059').name),'equip','a');
 assert.equal(n.player.units[0].gear.length,1);
 const count=n.player.deck.length;E.defeatUnit(n,'player','a');E.pump(n);
 assert.equal(pick11(n,'riverTrash').player.deck.length,count-1);
}
{
 const s=setup11();s.player.units.push(unit('042'));s.player.units[0].gear=[unit('059')];
 E.spend(s,'player',s.player.units[0]);const count=s.player.hand.length;E.pump(s);assert.equal(s.player.hand.length,count+1);
 s.turn='ai';s.ai.units[0].ready=true;
 const a=C.begin(s,'ai','enemy',{kind:'gig'});
 const n=pick11(C.end(a.state,'player').state,'prevent');
 assert.equal(n.player.gigs.length,1);assert.equal(n.player.hand.length,count);
}
{
 const s=setup11();s.player.trash=[unit('059')];
 const n=pick11(pick11(use(s,'058'),'pinch'),'equip','a');
 assert.equal(n.player.units[0].gear[0].id,'059');
}
{
 const s=setup11();s.player.trash=[unit('010')];s.player.units[0].gear=[unit('063')];
 E.defeatUnit(s,'player','a');E.pump(s);
 const n=pick11(s,'relic','010');assert.equal(n.player.units[0].id,'010');assert.equal(n.player.deck[0].id,'a');
}
{
 const s=setup11();s.player.deck=[unit('010'),unit('059'),unit('041'),unit('085')];
 const n=use(s,'070');assert.equal(E.options(n,E.pending(n)).length,2);
 const done=pick11(resolve(n,{id:'1'}),'equip','a');assert.equal(done.player.units[0].gear[0].id,'059');
}
{
 const s=setup11('071');s.player.units=[unit('010')];s.player.gigs=pairs9(2);
 s.turn='ai';s.ai.units[0].ready=true;
 const attack=C.begin(s,'ai','enemy',{kind:'gig'});
 const n=pick11(fire11(attack.state,'071','guard',1),'guard');
 assert.equal(C.blockers(n).length,1);
 const r=C.react(n,'player',{kind:'block',blockerId:'010'});assert(r.ok,r.reason);
 assert.equal(pick11(r.state,'guardLoot').player.hand.length,n.player.hand.length);
}
{
 const s=setup11('073');E.defeatUnit(s,'player','a');E.pump(s);
 assert.equal(resolve(s,{skip:true}).player.units.length,0);
 const n=pick11(s,'save');assert.equal(n.player.units.length,1);assert.equal(n.player.removed[0].id,'073');
}
{
 const s=setup11('075');s.player.units[0].ready=false;s.player.legends[0].gear=[unit('059')];
 const n=pick11(pick11(fire11(s,'075','cavalry',2),'cavalry'),'equip');
 assert(n.player.units[0].ready);assert.equal(n.player.units[0].gear.length,1);
}
{
 const s=setup11();s.ai.units[0].cost=1;s.player.units[0].gear=[unit('093')];
 const n=pick11(pick11(fire11(s,'a','overwatch',1),'overwatch'),'snipe');
 assert.equal(n.ai.units.length,0);
}
{
 const s=setup11();s.ai.gigs=pairs9(3);s.player.trash=[unit('021'),unit('054')];
 const r=P.program(s,unit('104').name,sources(3));assert(r.ok,r.reason);
 const n=pick11(pick11(r.state,'together','021'),'together','054');
 assert.equal(n.player.units.length,3);assert.equal(n.player.trash.length,1);
}
{
 const s=setup11('106');s.player.gigs=pairs9(2).map(g=>({...g,value:1}));s.player.trash=[unit('069')];
 const n=fire11(s,'106','minDiscount');assert.equal(A.playCost(n,'player',unit('069')),1);
 const done=pick11(fire11(s,'106','soul',1),'soul');
 assert.equal(done.player.deck[0].id,'069');assert.equal(done.player.eddies.filter(e=>!e.ready).length,3);
}
{
 const s=setup11('107');s.player.units[0].tags=['GANGER'];s.player.eddies[0].ready=false;
 const n=steal(s);assert.equal(E.pending(n).type,'readyEddies');
 s.player.eddies[0].ready=true;
 const coerced=pick11(fire11(s,'107','mox',1),'mox');assert.equal(coerced.ai.units[0].mustAttack,'next');
}
{
 const s=setup11();s.player.units=[unit('116')];s.player.deck=[unit('010')];
 const n=fire11(s,'116','judyTop',1);assert.equal(resolve(n,{id:'1'}).player.units.length,2);
 assert.equal(resolve(n,{id:'0'}).player.hand.at(-1).id,'010');
}
{
 const s=setup11();s.player.trash=[unit('069')];
 const n=pick11(use(s,'117'),'lizzy','069');assert(n.player.safety);assert.equal(n.player.deck[0].id,'069');
}
{
 const n=pick11(use(setup11(),'122'),'mox');n.turn='ai';n.ai.units[0].ready=true;
 E.beginTurn(n,'ai');assert.equal(C.plan(n,'ai').attackerId,'enemy');
}
{
 const s=setup11();s.player.units.push(unit('126'));s.player.eddies.slice(-2).forEach(e=>e.ready=false);
 assert.equal(E.pending(steal(s)).count,2);
 const n=pick11(fire11(s,'126','queen',2),'queen');
 assert.equal(C.power(n.ai.units[0]),0);
}
{
 const s=use(setup11(),'127');s.turn='ai';s.ai.units=[retail('073')];
 const a=C.begin(s,'ai','073',{kind:'gig'});assert(a.ok,a.reason);
 assert.equal(C.end(a.state,'player').state.player.gigs.length,1);
 E.beginTurn(s,'player');assert(!s.player.westbrook);
}
{
 const s=setup11();s.player.trash=[{id:'floor',name:'Floor It',type:'Program',cost:1}];
 const n=pick11(use(s,'117'),'lizzy','floor');
 const done=pick11(n,'programTarget','enemy');
 assert.equal(C.power(done.ai.units[0]),3);
 assert.equal(done.player.deck[0].id,'floor');
}
{
 const s=setup11('106');s.player.trash=[{id:'party',name:"Afterparty at Lizzie's",type:'Program',cost:1}];
 const n=pick11(fire11(s,'106','soul',1),'soul');
 const done=resolve(n,{id:'1'});
 assert.equal(done.player.gigs[0].value,1);assert.equal(done.player.deck[0].id,'party');
}

// Verify coverage against retail identities, excluding alternate illustrations.
{
 const names=new Set([...extra.keys(),...require('../v3/retail-starters.json').cards.map(c=>c.name)]);
 assert.equal(names.size,150);
 for(const c of require('../v3/retail-official-verification.json').entries)assert(names.has(c.name),c.name);
 assert(names.has('Westbrook Netrunner'));
}
{
 const s=setup11('075');s.player.units=[1,2,3,4].map(i=>target('host'+i,1,false));
 for(const u of [...s.player.units,...s.player.legends]){u.ready=false;u.gear=[unit('059','gear'+u.id)];}
 E.endTurn(s,'player');E.pump(s);
 assert.equal(E.pending(s),null);
 assert([...s.player.units,...s.player.legends].every(x=>x.ready));
}
{
 const s=setup11('075'),u=s.player.units[0],l=s.player.legends[0];
 u.ready=l.ready=false;u.readyLockedBy='lock';
 for(const host of [u,l])E.queue(s,'player','readyHost',{source:l.name,unitId:host.id});
 E.queue(s,'player','draw',{source:'other',count:1});E.pump(s);
 assert.equal(E.pending(s).type,'order');
 const next=resolve(s,{effectId:s.pendingEffects.find(e=>e.type==='draw').id});
 assert.equal(E.pending(next),null);
 assert.equal(next.player.units[0].ready,false);
 assert.equal(next.player.legends[0].ready,true);
 assert.equal(next.player.hand.length,s.player.hand.length+1);
}
{
 const s=setup11('039');s.player.hand=[unit('059')];s.turn='ai';s.ai.units[0].ready=true;
 const attack=C.begin(s,'ai','enemy',{kind:'gig'});
 const equipped=pick11(pick11(fire11(attack.state,'039','river'),'river'),'equip','a');
 assert.equal(equipped.turn,'ai');assert.equal(equipped.phase,'react');assert(C.end(equipped,'player').ok);
}

// Mandatory protection applies before an optional save.
{
 const s=setup11('073');s.player.units[0].gear=[unit('024')];
 E.defeatUnit(s,'player','a');E.pump(s);
 assert(!E.pending(s));assert.equal(s.player.trash[0].id,'024');
 assert.equal(s.player.units.length,1);
 E.defeatUnit(s,'player','a');E.pump(s);
 assert.equal(E.pending(s).mode,'save');
}
{
 const s=setup11('038');s.player.legends[0].gear=[unit('129')];
 const paid=A.pay(s,'player',1,[{kind:'legend',id:'038'}]);
 assert(paid.ok,paid.reason);E.pump(paid.state);
 assert(!E.pending(paid.state));assert.equal(paid.state.player.hand.length,s.player.hand.length+1);
 const activated=P.spendLegend(s,'038');assert(activated.ok,activated.reason);
 assert.equal(E.pending(activated.state).type,'adjust');
 assert.equal(activated.state.player.hand.length,s.player.hand.length);
 const done=resolve(activated.state,{side:'player',gigId:'p',delta:1});
 assert.equal(done.player.hand.length,s.player.hand.length+1);
}
{
 const s=setup11('038');s.player.legends[0].gear=[unit('129')];
 s.turn='ai';s.ai.units[0].ready=true;
 const a=C.begin(s,'ai','enemy',{kind:'gig'});assert(a.ok,a.reason);
 const r=P.defend(a.state,{kind:'quick',cardId:unit('102').name,sources:[{kind:'legend',id:'038'}]});
 assert(r.ok,r.reason);assert.equal(E.pending(r.state).type,'legendTarget');
 assert(!C.end(r.state,'player').ok);
 assert.equal(r.state.player.hand.length,s.player.hand.length-1);
 assert.equal(resolve(r.state,{unitId:'a'}).player.hand.length,s.player.hand.length);
}
{
 const s=setup11();s.player.units=[unit('116')];s.player.units[0].lag=true;
 assert(!P.activate(s,'116','judyTop',sources(1)).ok);
}

// CR 10.14: the spent host's Gear draws only after the entire Program.
{
 const s=setup11();s.ai.units=[{...target('enemy',4),gear:[unit('129')]}];
 s.ai.deck=[unit('059')];s.ai.hand=[];
 const next=use(s,'098');
 assert.equal(E.pending(next)?.type,'defeatUnit');
 assert.equal(next.ai.hand.length,0);
 const done=resolve(next,{side:'ai',unitId:'enemy'});
 assert.equal(done.ai.units.length,0);
 assert.equal(done.ai.hand[0].id,'059');
 assert.equal(done.player.trash.at(-1).id,unit('098').name);
}

// CR 10.25–10.29: replacements interrupt the defeat, even inside a Program.
for(const skip of [true,false]){
 const s=setup11('073');s.player.units[0].ready=false;
 const pending=resolve(use(s,'098'),{side:'player',unitId:'a'});
 assert.equal(E.pending(pending)?.mode,'save');
 assert.equal(pending.resolvingPrograms.length,1);
 assert(!pending.player.trash?.some(c=>c.id===unit('098').name));
 const done=skip?resolve(pending,{skip:true}):pick11(pending,'save');
 assert.equal(done.player.units.length,skip?0:1);
 assert.equal(done.resolvingPrograms.length,0);
 assert.equal(done.player.trash.filter(c=>c.id===unit('098').name).length,1);
}
{
 const s=setup11('073');s.ai.deck=[unit('059')];s.ai.hand=[];s.turn='ai';
 E.wonFight(s,'ai',{gear:[{fightWinDraw:true,name:'winner gear'}]},1);
 E.defeatUnit(s,'player','a');E.pump(s);
 assert.equal(E.pending(s)?.mode,'save');
 assert.equal(s.ai.hand.length,0);
 assert.equal(pick11(s,'save').ai.hand.length,1);
}
{
 const s=setup11(),jackie=retail('073');jackie.goSolo=true;
 jackie.gear=[unit('024')];s.player.units.push(jackie);
 E.defeatUnit(s,'player','a');E.pump(s);
 const saved=pick11(s,'save');
 assert.deepEqual(saved.player.units.map(u=>u.id),['a','073']);
 assert.equal(saved.player.units[1].gear.length,0);
 assert.equal(saved.player.trash[0].id,'024');
 assert(!E.pending(saved));
}
{
 const s=setup11('073');s.player.units.push(target('second',3));
 E.defeatUnit(s,'player','a');E.defeatUnit(s,'player','second');E.pump(s);
 const saved=pick11(s,'save');
 assert.deepEqual(saved.player.units.map(u=>u.id),['a']);
 assert.equal(saved.player.removed.length,1);
 assert.equal(saved.player.trash.filter(c=>c.id==='second').length,1);
 assert(!E.pending(saved));
}

// Safety Override and the losing Unit can independently defeat the winner.
for(const intrinsic of [true,false]){
 const s=setup11();s.player.units=[intrinsic?unit('079'):target('small',1)];
 s.ai.units=[{...target('big',9,false),gear:[unit('024')]}];
 let n=use(s,'069');
 if(!intrinsic){
  n.player.hand.push(unit('069','second'));
  const r=P.program(n,'second',sources(4).slice(2),{});assert(r.ok,r.reason);n=r.state;
 }
 const done=fight8(n);
 assert(!E.pending(done));
 assert.equal(done.ai.units.length,0);
 assert.equal(done.ai.trash.filter(x=>x.id==='024').length,1);
 assert(!done.player.safety);
}

// Check printed keywords independently of the browser probe's offered modes.
{
 const starters=require('../v3/retail-starters.json').cards;
 const heist=require('../v3/heist-practice'),power=require('../v3/embracing-practice');
 for(const printed of [...starters,...extra.values()]){
  const name=printed.name,text=printed.officialRulesEnglish||'';
  const c=extra.get(name)||heist.byName.get(name)||power.byName.get(name)||printed;
  if(printed.type==='Program'){
   const s=setup11();s.turn='ai';s.ai.units[0].ready=true;
   s.player.hand=[{...c,id:'test'}];
   const attack=C.begin(s,'ai','enemy',{kind:'gig'});
   assert(attack.ok,attack.reason);
   assert.equal(!!c.quick,text.includes('{Quick}'),name);
   assert.equal(C.quicks(attack.state).length,text.includes('{Quick}')?1:0,name);
  }
  if(!text.includes('{Spend}'))continue;
  const s=setup11(),host={...c,id:'test',faceUp:true,ready:true,lag:false,gear:[]};
  if(c.isLegend)s.player.legends=[host];
  else if(c.type==='Gear')s.player.units[0].gear=[host];
  else s.player.units=[host];
  const offered=E.abilityList(s,'player').filter(a=>a.source===name);
  assert.equal(offered.length+Number(P.canSpendLegend(s,'test')),text.match(/\{Spend\}/g).length,name);
 }
}

// CR 11.19.3.1: draw first, then resolve the faceplate's adjustment.
{
 const s=board('Kerry');s.player.gigs[0].value=8;
 s.player.units[0].gear=[{id:'face',name:'Zetatech Faceplate',spendEffect:'faceplate'}];
 const r=P.activate(s,'a','kerryDraw',[]);assert(r.ok,r.reason);
 assert.equal(r.state.player.hand.length,s.player.hand.length+2);
 assert.equal(E.pending(r.state)?.type,'adjust');
}

// CR 9.21–24: Overwatch can end an attack during the reaction window.
for(const protectedByGear of [false,true]){
 const s=setup11();s.turn='ai';s.player.units[0].gear=[unit('093')];
 s.ai.units[0]={...target('enemy',4),cost:1,gear:protectedByGear?[unit('024')]:[]};
 const attack=C.begin(s,'ai','enemy',{kind:'gig'});assert(attack.ok,attack.reason);
 const spent=fire11(attack.state,'a','overwatch',1);
 const n=pick11(pick11(spent,'overwatch',unit('069').name),'snipe');
 assert.equal(n.player.gigs.length,1);
 assert.equal(n.phase,protectedByGear?'react':'main');
 assert.equal(!!n.pendingAttack,protectedByGear);
 assert.equal(C.end(n,'player').ok,protectedByGear);
 if(protectedByGear)assert.equal(n.ai.units[0].gear.length,0);
}
// 089's attacking power must still count for 126 when 042 delays transfer.
for(const prevent of [false,true]){
 const s=setup11();s.turn='ai';s.player.units.push(unit('042'));
 s.player.gigs[0].value=5;s.player.hand=[unit('063')];
 s.ai.units=[target('enemy',4),unit('089'),unit('126')];
 s.ai.eddies=[{id:'cash',ready:false}];
 const a=C.begin(s,'ai','enemy',{kind:'gig'});assert(a.ok,a.reason);
 const pending=C.end(a.state,'player').state;
 assert.equal(E.pending(pending)?.mode,'prevent');
 assert.equal(C.power(pending.ai.units[0]),6);
 const done=prevent?pick11(pending,'prevent'):resolve(pending,{skip:true});
 assert.equal(done.ai.eddies[0].ready,!prevent);
 assert.equal(done.player.gigs.length,prevent?1:0);
 assert.equal(C.power(done.ai.units[0]),4);
}

// 123 removes its own target during the attack. Finish the other triggers,
// then resume main without offering a reaction or fighting a missing Unit.
{
 const s=setup11();s.player.units=[unit('123'),unit('089')];
 s.player.units[0].gear=[unit('129')];s.ai.units[0].gear=[unit('024')];
 const a=C.begin(s,'player','123',{kind:'unit',defenderId:'enemy'});assert(a.ok,a.reason);
 const first=a.state.pendingEffects.find(e=>e.type==='discardPrograms');
 const n=resolve(a.state,{effectId:first.id});
 const pending=resolve(n,{cardIds:[unit('069').name]});
 const done=resolve(pending,{unitId:'enemy'});
 assert.equal(done.pendingAttack,null);assert.equal(done.phase,'main');
 assert.equal(done.player.hand.length,s.player.hand.length);
 assert.deepEqual(done.ai.deck.slice(0,2).map(c=>c.id).sort(),['024','enemy']);
 assert.equal(done.player.units[0].attackPowerModifier,undefined);
 assert(!C.end(done,'ai').ok);
}

// CR 11.5.1.5–7: decide prevention for both dice before simultaneous transfer.
// In overtime the seventh die ends the game before any steal trigger resolves.
for(const count of [0,1,2]){
 const s=setup11();s.turn='ai';s.overtime=true;
 s.player.units=[unit('042')];s.player.hand=[unit('069'),unit('069','other')];
 s.player.gigs=[4,6,8,10,12,20].map(sides=>({id:'p'+sides,sides,value:2}));
 s.ai.gigs=s.player.gigs.map(g=>({...g,id:'a'+g.sides}));
 s.player.fixer=[];s.ai.fixer=[];s.ai.units=[target('enemy',10),unit('006')];
 const a=C.begin(s,'ai','enemy',{kind:'gig'});assert(a.ok,a.reason);
 let n=C.end(a.state,'player',['p4','p6']).state;
 for(let i=0;i<2;i++){
  assert.equal(n.ai.gigs.length,6);assert(!n.finished);
  n=i<count?pick11(n,'prevent'):resolve(n,{skip:true});
 }
 assert.equal(n.ai.gigs.length,8-count);
 assert.equal(n.player.gigs.length,4+count);
 assert.equal(n.player.hand.length,2-count);
 assert(!E.pending(n));
 if(count<2){
  assert.equal(n.winner,'ai');assert.equal(n.outcome.reason,'overtime-seven');
  assert(!n.pendingAttack);assert(!P.pass(n).ok);
 }else assert(!n.finished);
}

// Extra steal is already resolving. Its prevention must finish before the
// unrelated d6 adjustment can change the value of the selected die.
{
 const s=setup11();s.player.units=[target('a',3),unit('006')];
 s.player.units[0].gear=[unit('060')];s.ai.units=[unit('042')];
 s.ai.hand=[];s.ai.gigs.push({id:'second',sides:8,value:4});
 const n=steal(s);
 const extra=n.pendingEffects.find(e=>e.type==='extraSteal');
 const choose=resolve(n,{effectId:extra.id});
 const after=resolve(choose,{gigId:'second'});
 assert.equal(E.pending(after)?.type,'adjust');
 assert.equal(after.ai.gigs.length,0);
 assert.equal(after.player.gigs.length,3);
}

// Drawing the last card is legal. Only the next attempt loses, including
// mid-Program, where the pending resolution and both hands must be accounted for.
for(const size of [4,5]){
 const s=setup11();s.player.deck=Array.from({length:size},(_,i)=>unit('059','deck'+i));
 s.ai.deck=[];s.player.hand=[{...require('../v3/embracing-practice').byName.get('Shattered Memories'),id:'mem'}];s.ai.hand=[];
 const played=P.program(s,'mem',sources(4));assert(played.ok,played.reason);
 const done=resolve(played.state,{draw:true});
 assert.equal(done.player.deck.length,0);assert.equal(done.player.hand.length,size);
 assert.equal(done.resolvingPrograms.length,0);
 assert.equal(done.player.trash.filter(c=>c.id==='mem').length,1);
 assert(!E.pending(done));
 if(size===4){
  assert.equal(done.outcome.reason,'empty-deck');assert.equal(done.winner,'ai');
  assert(!P.resolveEffect(done,{draw:false}).ok);
 }else assert(!done.finished);
}

// When the last attacker disappears, the table's public command must resume
// the bot and hand control back, without a second defense command.
{
 const s=setup11();s.turn='ai';s.opponentNotes=[];s.opponentMainStep='attack';
 s.ai.units=[{...target('enemy',4),cost:1}];s.player.units[0].gear=[unit('093')];
 const a=C.begin(s,'ai','enemy',{kind:'gig'});
 const discard=fire11(a.state,'a','overwatch',1);
 const aim=pick11(discard,'overwatch',unit('069').name);
 const r=P.resolveEffect(aim,{id:E.options(aim,E.pending(aim))[0].id});
 assert(r.ok,r.reason);assert.equal(r.state.phase,'start');assert.equal(r.state.turn,'player');
 assert(!r.state.pendingAttack);assert.equal(r.state.player.gigs.length,1);
}

// 120 returns at end of turn, 067 defeats it. Resolve either first without
// moving the host twice or following it with already discarded Gear.
for(const first of ['defeatWinner','returnUnit']){
 const s=setup11();s.player.units=[{...unit('120'),gear:[unit('024')]}];
 const boosted=resolve(use(s,'067'),{side:'player',unitId:'120'});
 const a=C.begin(boosted,'player','120',{kind:'gig'});assert(a.ok,a.reason);
 const n=C.end(a.state,'ai').state;
 const end=P.pass(n);assert(end.ok,end.reason);
 const e=end.state.pendingEffects.find(x=>x.type===first);assert(e,first);
 const r=P.resolveEffect(end.state,{effectId:e.id});assert(r.ok,r.reason);
 const p=r.state.player;
 assert.equal(r.state.turn,'ai');assert.equal(p.units.length,0);
 assert.equal(p.hand.filter(x=>x.id==='120').length,1);
 assert(!p.hand.find(x=>x.id==='120').cyberBoost);
 assert.equal(p.hand.filter(x=>x.id==='024').length,Number(first==='returnUnit'));
 assert.equal(p.trash.filter(x=>x.id==='024').length,Number(first==='defeatWinner'));
}
