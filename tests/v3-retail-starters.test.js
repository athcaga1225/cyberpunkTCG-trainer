/* Offline integrity checks for independently verified Retail starter printings. */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const manifest=JSON.parse(read('v3/retail-starters.json'));
const beta=JSON.parse(read('beta-cards.json')).cards;
assert.equal(manifest.schemaVersion,1);
assert.equal(manifest.cards.length,40);
assert.equal(new Set(manifest.cards.map(c=>`${c.deck}:${c.id}`)).size,40);
const decode=s=>s.replaceAll('&amp;','&').replaceAll('&#39;',"'").replaceAll('&quot;','"');
const collections=[...read('v3/index.html').matchAll(/<details class="deck-collection">[\s\S]*?<\/details>/g)];
for(const [deck,name] of [['heist','The Heist'],['power','Embracing Power']]){
 const cards=manifest.cards.filter(c=>c.deck===deck);
 assert.deepEqual(cards.map(c=>c.id),Array.from({length:20},(_,i)=>String(i+1).padStart(3,'0')));
 assert.equal(cards.filter(c=>c.isLegend).reduce((sum,c)=>sum+c.qty,0),3);
 assert.equal(cards.filter(c=>!c.isLegend).reduce((sum,c)=>sum+c.qty,0),40);
 const collection=collections.find(m=>m[0].includes(`<strong>${name}</strong>`));
 assert(collection,'Existing Beta starter collection: '+deck);
 const anchors=[...collection[0].matchAll(/<a class="deck-tile"[\s\S]*?<\/a>/g)];
 assert.equal(anchors.length,20);
 for(const [anchor] of anchors){
  const sourceName=decode(anchor.match(/data-card-name="([^"]+)"/)[1]);
  const card=cards.find(c=>c.name===sourceName);
  assert(card,'Retail must preserve Beta deck identity: '+sourceName);
  assert.equal(card.qty,Number(anchor.match(/<b>×(\d+)<\/b>/)[1]),'Deck quantity: '+sourceName);
  assert.equal(card.isLegend,anchor.includes('LEGEND ·'));
  assert.equal(card.betaStarterId,'β'+anchor.match(/<span>(?:LEGEND|MAIN) · B(\d+)<\/span>/)[1]);
 }
}
for(const card of manifest.cards){
 const key=`${card.deck}:${card.id}`;
 assert.equal(card.set,'retail-starter');
 assert.equal(card.officialCollectorNumber.padStart(3,'0'),card.id,'Keep original official number alongside normalized display number');
 assert(card.retailPrintingId!==card.betaPrintingId,'Distinct physical printing: '+key);
 assert.equal(new URL(card.officialUrl).searchParams.get('printing'),card.retailPrintingId);
 assert.equal(new URL(card.betaOfficialUrl).searchParams.get('printing'),card.betaPrintingId);
 assert.equal(new URL(card.retailRemoteImageUrl).searchParams.get('printing'),card.retailPrintingId);
 assert.equal(new URL(card.retailRemoteImageUrl).hostname,'api.netdeck.gg');
 assert(!/[?&](Expires|Signature|Key-Pair-Id)=/.test(card.retailRemoteImageUrl));
 assert.equal(card.retailImageUrl,`v3/retail-art/starter-${card.deck}-${card.id}.webp`);
 const bytes=fs.readFileSync(path.join(root,card.retailImageUrl));
 assert.equal(bytes.toString('ascii',0,4),'RIFF');
 assert.equal(bytes.toString('ascii',8,12),'WEBP');
 assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),card.imageSha256,'Verified art bytes: '+key);
 assert(card.retailRarity&&card.betaStarterRarity&&card.officialRulesEnglish&&card.retailPrintedRulesEnglish&&card.betaPrintedRulesEnglish);
 assert.equal(card.rarityDiffersFromBeta,card.retailRarity!==card.betaStarterRarity);
 assert.equal(card.printedRulesDifferFromBeta,card.retailPrintedRulesEnglish!==card.betaPrintedRulesEnglish);
 if(card.betaId)assert(beta.some(c=>c.id===card.betaId&&c.name===card.name),'Canonical family mapping: '+key);
 assert(card.type&&card.color&&Array.isArray(card.tags)&&card.retailRam!=null,'Required detail fields: '+key);
}
assert.equal(manifest.cards.filter(c=>c.betaId===null).length,4,'Four starter-only families do not have a Beta booster/Topper ID');
console.log('PASS Retail starters: 2 × 20 independently identified printings, 3+40 deck quantities, Beta composition parity, comparison metadata and 40 verified local images');
