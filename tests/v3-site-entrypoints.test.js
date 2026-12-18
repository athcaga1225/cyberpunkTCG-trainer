'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
for(const version of ['v3','v4']){
 const html=fs.readFileSync(path.join(root,version,'index.html'),'utf8');
 assert(html.includes('<base href="../">'));
 const refs=[...html.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)="([^"]+)"/g)]
  .map(m=>m[1].split(/[?#]/)[0]).filter(ref=>!/^https?:/.test(ref));
 assert(refs.length>0);
 for(const ref of refs)assert(fs.statSync(path.join(root,ref)).isFile(),version+' missing '+ref);
 assert(!html.includes('id="battle"'));
 assert(html.includes('v3/battle-table/'));
 assert(html.includes('data-go="battle"'));
 console.log('PASS',version,refs.length,'local references and battle entry');
}
