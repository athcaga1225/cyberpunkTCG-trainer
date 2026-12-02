// 卡牌介紹：牌組切換、類型篩選、卡牌詳情。
import { $, esc, COLORS, TYPES, DECKS } from './util.js';
import { allCards, faceHTML, displayName } from './cards.js';

let deck = 'heist';
let type = 'all';
let lastFocus = null;

function render() {
  const list = allCards().filter((c) => c.deck === deck);
  const legends = list.filter((c) => c.legend).length;
  const mainCount = list.filter((c) => !c.legend).reduce((n, c) => n + c.qty, 0);
  $('dinfo').textContent = `${legends} 張傳奇 · 主牌組 ${mainCount} 張 · ${list.length} 種卡牌`;
  $('chips').innerHTML = ['all', 'Legend', 'Unit', 'Gear', 'Program']
    .map((t) => `<button data-type="${t}" aria-pressed="${t === type}">${t === 'all' ? '全部' : TYPES[t]}</button>`)
    .join('');
  $('grid').innerHTML = list
    .filter((c) => type === 'all' || c.type === type)
    .map((c) => `<button class="card" data-card-index="${c.index}"><div class="face">${faceHTML(c)}</div><div class="cap"><span>${esc(displayName(c))}</span><span>×${c.qty}</span></div></button>`)
    .join('');
  document.querySelectorAll('#tabs button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.deck === deck));
}

export function openCard(card) {
  lastFocus = document.activeElement;
  const color = COLORS[card.color];
  const power = card.power == null ? '' : card.type === 'Gear' ? `戰力 +${card.power}` : `戰力 ${card.power}`;
  const meta = [
    color && `<span style="border-color:${color.hex};color:${color.hex}">${color.zh}</span>`,
    TYPES[card.type] && `<span>${TYPES[card.type]}</span>`,
    card.cost != null && `<span>費用 ${card.cost}</span>`,
    power && `<span>${power}</span>`,
    card.ram != null && `<span>RAM ${card.ram}</span>`,
    `<span>${DECKS[card.deck].name} ×${card.qty}</span>`,
  ].filter(Boolean).join('');
  $('sbox').innerHTML = `<button class="x cut" id="sx" aria-label="關閉">✕</button>
    <div><div class="face">${faceHTML(card)}</div></div>
    <div><h2 id="sname">${esc(displayName(card))}</h2><div class="lat muted">${esc(card.en)}</div>
    <div class="meta">${meta}</div>
    <div class="ab"><small>繁體中文</small><p>${esc(card.abilityZh || '中文翻譯待補')}</p></div>
    <div class="ab en"><small>Official English</small><p>${esc(card.abilityEn || '')}</p></div></div>`;
  $('sheet').classList.add('on');
  document.body.classList.add('locked');
  $('sx').focus();
}

function closeCard() {
  $('sheet').classList.remove('on');
  document.body.classList.remove('locked');
  lastFocus?.focus();
}

export function showDeck(key) {
  if (DECKS[key]) {
    deck = key;
    type = 'all';
    render();
  }
}

export function initDecks() {
  render();
  $('tabs').addEventListener('click', (e) => {
    const b = e.target.closest('[data-deck]');
    if (b) showDeck(b.dataset.deck);
  });
  $('chips').addEventListener('click', (e) => {
    const b = e.target.closest('[data-type]');
    if (!b) return;
    type = b.dataset.type;
    render();
  });
  $('grid').addEventListener('click', (e) => {
    const b = e.target.closest('[data-card-index]');
    if (b) openCard(allCards()[+b.dataset.cardIndex]);
  });
  $('sheet').addEventListener('click', (e) => {
    if (e.target.id === 'sheet' || e.target.closest('#sx')) closeCard();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && $('sheet').classList.contains('on')) closeCard();
  });
}
