import { esc, COLORS, TYPES } from './util.js';

let cards = [];
const byName = new Map();

export async function loadCards() {
  const res = await fetch(new URL('./data/cards.json', document.baseURI));
  if (!res.ok) throw new Error(`cards.json ${res.status}`);
  cards = (await res.json()).cards;
  cards.forEach((card, index) => {
    card.index = index;
    if (!byName.has(card.en)) byName.set(card.en, card);
  });
  return cards;
}

export const allCards = () => cards;
export const cardByName = (name) => byName.get(name);
export const displayName = (card) => card.zh || card.en;

// Shown when a card has no art URL or the image fails to load.
export function placeholderHTML(card) {
  const color = COLORS[card.color]?.hex ?? '#8A93B8';
  return `<div class="phc"><i style="background:${color}"></i><div><b>${esc(displayName(card))}</b><br><small>${esc(card.en)}</small></div><small>${TYPES[card.type] ?? ''} · 卡圖待補</small></div>`;
}

export function faceHTML(card) {
  if (!card.img) return placeholderHTML(card);
  return `<img src="${esc(card.img)}" alt="${esc(card.en)}" loading="lazy" decoding="async" data-fallback="${card.index}">`;
}

// Swap broken card images for the placeholder (delegated, so it covers re-renders).
export function watchImageErrors(rootEl) {
  rootEl.addEventListener(
    'error',
    (event) => {
      const img = event.target;
      if (!(img instanceof HTMLImageElement)) return;
      const index = img.dataset.fallback;
      if (index != null && cards[index]) img.outerHTML = placeholderHTML(cards[index]);
      else if (img.dataset.card) img.style.visibility = 'hidden';
    },
    true,
  );
}

// Static <img data-card="Card Name"> placeholders in index.html get their art here.
export function fillCardImages(scope = document) {
  scope.querySelectorAll('img[data-card]').forEach((img) => {
    const card = cardByName(img.dataset.card);
    if (card?.img) img.src = card.img;
  });
}
