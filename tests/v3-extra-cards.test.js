const assert=require('node:assert/strict');
const extra=require('../v3/battle-table/extra-cards');
const P=require('../v3/turn-practice'), E=require('../v3/heist-effects'), C=require('../v3/mirror-combat');
const cards=[...extra.values()].map(c=>({...c,id:c.name}));
const sources=n=>Array.from({length:n},(_,i)=>({kind:'eddie',id:String(i)}));
function fresh(){
 const s=require('../v3/starter-match').fresh();
 s.turn='player';s.phase='main';
 s.player.hand=cards;s.player.eddies=sources(6).map(x=>({...x,ready:true}));
 s.player.gigs=[{value:1}];s.ai.gigs=[{value:2}];
 return s;
}
for(const c of cards){
 const s=fresh();
 if(c.type==='Gear'){
  assert(P.sell(s,c.id).ok);
  s.player.units=[{name:'host',id:'host',power:3,ready:true,gear:[]}];
  const r=P.gear(s,c.id,sources(c.cost),'host');
  assert(r.ok,r.reason);
  const u=r.state.player.units[0];
  assert.equal(C.power(u),5);
  E.spend(r.state,'player',u);E.spend(r.state,'player',u);E.pump(r.state,[]);
  assert.equal(r.state.player.hand.length,cards.length);
  continue;
 }
 const r=P.play(s,c.id,sources(c.cost));
 assert(r.ok,r.reason);
 const next=r.state,u=next.player.units[0];
 assert.equal(next.player.hand.length,cards.length-1+(c.name.startsWith('Delamain')?2:0));
 assert.equal(C.targets(next,'player',u.id).gigs,c.name==='Riding Nomad');
 u.ready=false;E.endTurn(next,'player');E.pump(next,[]);
 assert.equal(u.ready,c.name==='Modded Muramasa');
 u.ready=false;next.player.gigs[0].value=2;E.endTurn(next,'player');E.pump(next,[]);
 assert.equal(u.ready,false);
}

const fs=require('node:fs'),path=require('node:path');
for(const card of extra.values()){
 const original=path.resolve(__dirname,'..',card.retailImageUrl);
 const thumb=path.resolve(__dirname,'../v3/battle-table/art',path.basename(original));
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
for(const value of [7,8]){
 const s=board('Kerry');
 s.player.gigs[0].value=value;
 const attack=C.begin(s,'player','a',{kind:'gig'});
 assert.equal(attack.state.player.hand.length,s.player.hand.length+(value===8?2:0));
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
