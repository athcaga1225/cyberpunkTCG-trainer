import { $ } from './util.js';
import { loadCards, fillCardImages, watchImageErrors, cardByName } from './cards.js';
import { drawSkyline } from './skyline.js';
import { initLearn } from './learn.js';
import { initDecks, openCard, showDeck } from './decks.js';
import { initRules } from './rules.js';
import { initBattle, chooseMyDeck } from './battle.js';

const PAGES = ['home', 'learn', 'decks', 'rules', 'battle'];

function show(page) {
  if (!PAGES.includes(page)) page = 'home';
  PAGES.forEach((p) => $(p).classList.toggle('hide', p !== page));
  document.querySelectorAll('.nav [data-go]').forEach((b) =>
    b.dataset.go === page ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  $('nav').classList.remove('open');
  $('menu').setAttribute('aria-expanded', 'false');
}

function go(page) {
  if (location.hash === `#${page}`) show(page);
  else location.hash = page;
  window.scrollTo(0, 0);
}

document.addEventListener('click', (e) => {
  const link = e.target.closest('[data-go]');
  if (!link) return;
  if (link.dataset.deck) {
    chooseMyDeck(link.dataset.deck);
    showDeck(link.dataset.deck);
  }
  go(link.dataset.go);
  // Hero fan cards open straight into their detail view.
  const card = link.querySelector('img[data-card]') && cardByName(link.querySelector('img[data-card]').dataset.card);
  if (card && link.dataset.go === 'decks') {
    showDeck(card.deck);
    openCard(card);
  }
});

window.addEventListener('hashchange', () => {
  const page = location.hash.slice(1);
  if (PAGES.includes(page)) {
    show(page);
    window.scrollTo(0, 0);
  }
});

$('menu').addEventListener('click', () => {
  const open = $('nav').classList.toggle('open');
  $('menu').setAttribute('aria-expanded', String(open));
});

drawSkyline($('city'));
show(location.hash.slice(1) || 'home');

try {
  await loadCards();
  watchImageErrors(document.body);
  fillCardImages();
  initDecks();
  initLearn();
} catch (err) {
  console.error(err);
  $('grid').innerHTML = '<p class="muted">卡牌資料載入失敗，請重新整理。</p>';
}
initRules();
initBattle();
