// Builds v4-app/public/data/cards.json from the data V3 already ships:
//   starter-decks.js (deck lists), beta-cards.json (stats and text),
//   v3/battle-preview.js (Beta card art URLs).
// V4 never edits these sources; rerun this script when they change.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');

const sandbox = { window: {} };
vm.runInNewContext(read('starter-decks.js'), sandbox);
const decks = sandbox.window.NCT_STARTER_DECKS;

const beta = new Map(JSON.parse(read('beta-cards.json')).cards.map((c) => [c.name, c]));

const preview = read('v3/battle-preview.js');
const start = preview.indexOf('art={') + 4;
let depth = 0, end = start;
for (; end < preview.length; end++) {
  if (preview[end] === '{') depth++;
  else if (preview[end] === '}' && --depth === 0) break;
}
const art = JSON.parse(preview.slice(start, end + 1));

const deckKey = { theHeist: 'heist', embracingPower: 'power' };
const cards = [];
for (const [key, deck] of Object.entries(decks)) {
  const short = deckKey[key];
  if (!short) continue;
  const rows = [
    ...deck.legends.map(({ name, qty }) => ({ name, qty, legend: true })),
    ...deck.main.map(({ name, qty }) => ({ name, qty, legend: false })),
  ];
  for (const { name, qty, legend } of rows) {
    const b = beta.get(name) || {};
    cards.push({
      deck: short,
      id: art[short]?.[name]?.id ?? null,
      en: name,
      zh: b.nameZh ?? null,
      type: b.type ?? (legend ? 'Legend' : null),
      color: b.color ?? null,
      cost: b.cost ?? null,
      power: b.power ?? null,
      ram: b.ram ?? null,
      qty,
      legend,
      img: art[short]?.[name]?.url ?? null,
      abilityZh: b.abilityZh ?? null,
      abilityEn: b.abilityEnglish ?? b.officialRulesEnglish ?? null,
    });
  }
}

const out = join(root, 'v4-app/public/data/cards.json');
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify({ generatedFrom: ['starter-decks.js', 'beta-cards.json', 'v3/battle-preview.js'], cards }, null, 1) + '\n');
console.log(`cards.json: ${cards.length} cards, ${cards.filter((c) => c.img).length} with art`);
