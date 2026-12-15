'use strict';
// Battle table (v3/battle-table) structure check: the page's scripts and stylesheet exist,
// table.js parses, and every element id that table.js looks up is present in the page.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const dir=path.join(__dirname,'../v3/battle-table');
const html=fs.readFileSync(path.join(dir,'index.html'),'utf8');
const js=fs.readFileSync(path.join(dir,'table.js'),'utf8');
const css=fs.readFileSync(path.join(dir,'table.css'),'utf8');

// every local script / stylesheet the page loads exists and is versioned
const refs=[...html.matchAll(/(?:<script[^>]+src|<link[^>]+href)="([^"]+)"/g)].map(m=>m[1]).filter(u=>!/^(https?:)?\/\//.test(u)&&/\.(js|css)(\?|$)/.test(u));
assert(refs.length>=3,'page loads its scripts and stylesheet');
for(const u of refs){const file=path.join(dir,u.split('?')[0]);assert(fs.existsSync(file),'missing file: '+u);assert(/\?v=/.test(u),'unversioned reference: '+u);}
assert(refs.some(u=>/^table\.js\?v=/.test(u))&&refs.some(u=>/^table\.css\?v=/.test(u)),'table.js and table.css are loaded');

// table.js and every loaded engine script parse
for(const u of refs.filter(u=>/\.js(\?|$)/.test(u))){const file=path.join(dir,u.split('?')[0]);assert.doesNotThrow(()=>new vm.Script(fs.readFileSync(file,'utf8'),{filename:file}),'syntax error in '+u);}

// ids used by table.js through $('id') exist in the page (ids created at runtime are listed here)
const runtime=new Set(['atkLine','logMask']);
const ids=new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]));
const used=[...new Set([...js.matchAll(/\$\('([A-Za-z0-9_-]+)'\)/g)].map(m=>m[1]))];
const missing=used.filter(id=>!ids.has(id)&&!runtime.has(id)&&!new RegExp("\\.id\\s*=\\s*'"+id+"'").test(js));
assert.deepEqual(missing,[],'ids used by table.js but missing from the page: '+missing.join(', '));

// the stylesheet keeps the battle table's own rules (no priority flags, like the rest of v3)
assert(!/!\s*important\b/i.test(css),'table.css: no priority flags');
console.log('v3 battle table: '+refs.length+' assets, '+used.length+' element ids checked');
