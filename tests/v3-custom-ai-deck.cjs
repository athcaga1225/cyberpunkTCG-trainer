const pool = new Map([...require('../v3/battle-table/extra-cards').values()].map(c=>[c.retailImageUrl.slice(-8,-5),c]));
const ids='052 048 050 114 115 120 121 125 122 127 129 131 139 134'.split(' ');
const deck={
 legends:['038','108','110'].map(id=>pool.get(id).name),
 cards:Object.fromEntries(ids.map((id,i)=>[pool.get(id).name,i===13?1:3]))
};
module.exports={deck,pool};
