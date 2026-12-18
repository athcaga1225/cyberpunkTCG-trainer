'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const dir=path.join(__dirname,'../v3'),cssNames=fs.readdirSync(dir).filter(n=>n.endsWith('.css'));
for(const name of cssNames){const src=fs.readFileSync(path.join(dir,name),'utf8');assert(!/!\s*important\b/i.test(src),name+': no priority flags');}
for(const name of fs.readdirSync(dir).filter(n=>/\.(js|html)$/.test(n))){const src=fs.readFileSync(path.join(dir,name),'utf8');assert(!/!\s*important\b/i.test(src),name+': no embedded CSS priority flags');assert(!/setProperty\([^;]+['"]important['"]/.test(src),name+': no runtime priority flags');}
const html=fs.readFileSync(path.join(dir,'index.html'),'utf8');assert(html.includes('v3/site.css?v='),'versioned stylesheet loaded: site.css');assert(!/<style[\s>]/i.test(html),'page CSS lives in named external files');
assert((/v3\/site-presentation\.css\?v=\d+/.test(html))&&(/v3\/site-presentation\.js\?v=\d+/.test(html)),'versioned website presentation is loaded');
const sitePresentation=fs.readFileSync(path.join(dir,'site-presentation.css'),'utf8');assert(!sitePresentation.includes('--nct-type-'),'new site typography stays independent');assert.equal([...sitePresentation.matchAll(/--site-type-[a-z-]+:/g)].length,6,'website uses six typography roles');
assert(sitePresentation.includes('body:not(.battle-wide)'),'website presentation stays scoped');
assert(!fs.readFileSync(path.join(dir,'site.css'),'utf8').includes('--nct-type-'),'site typography independent of battle tokens');
const order=html.indexOf('v3/style-order.css?');
assert(order>=0&&order<html.indexOf('v3/site.css?'),'layer order precedes site styles');
console.log('PASS V3 CSS policy: no priority flags, external versioned stylesheets, six website typography roles.');
