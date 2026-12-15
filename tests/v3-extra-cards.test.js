const assert=require('node:assert/strict');
const extra=require('../v3/battle-table/extra-cards');
const P=require('../v3/turn-practice'), E=require('../v3/heist-effects'), C=require('../v3/mirror-combat');
const cards=[...extra.values()].map(c=>({...c,id:c.name}));
const sources=n=>Array.from({length:n},(_,i)=>({kind:'eddie',id:String(i)}));
function fresh(){
 const s=require('../v3/starter-match').fresh();
 s.turn='player';s.phase='main';
 s.player.hand=cards;s.player.eddies=sources(5).map(x=>({...x,ready:true}));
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
