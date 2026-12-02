// 進入對戰：選牌組。V4 對戰桌面完成前，「開始對戰」連到 V3 的對戰頁。
import { $, DECKS } from './util.js';

let mine = 'heist';
let rival = 'power';

function render() {
  const options = (selected, attr) =>
    Object.entries(DECKS)
      .map(([key, d]) => `<button class="pn" data-${attr}="${key}" aria-pressed="${key === selected}"><span class="nm">${d.name}</span><span class="muted">${d.colors} · ${d.style}</span></button>`)
      .join('');
  $('pmine').innerHTML = options(mine, 'mine');
  $('popp').innerHTML = options(rival, 'rival');
  $('vs').textContent = `${DECKS[mine].name}  vs  ${DECKS[rival].name}`;
}

export function chooseMyDeck(key) {
  if (!DECKS[key]) return;
  mine = key;
  render();
}

export function initBattle() {
  render();
  $('pmine').addEventListener('click', (e) => {
    const b = e.target.closest('[data-mine]');
    if (b) chooseMyDeck(b.dataset.mine);
  });
  $('popp').addEventListener('click', (e) => {
    const b = e.target.closest('[data-rival]');
    if (!b) return;
    rival = b.dataset.rival;
    render();
  });
}
