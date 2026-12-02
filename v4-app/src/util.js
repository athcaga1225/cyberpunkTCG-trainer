export const $ = (id) => document.getElementById(id);

export const esc = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);

// localStorage can be missing or throw (private mode, sandboxed frames).
export const store = {
  get(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* progress simply isn't remembered */
    }
  },
};

// Outline polygons for each gig die, drawn in a 56×56 box.
export const DIE_SHAPES = {
  4: '28,4 52,48 4,48',
  6: '6,6 50,6 50,50 6,50',
  8: '28,3 53,28 28,53 3,28',
  10: '28,3 52,22 43,51 13,51 4,22',
  12: '28,3 47,10 53,28 47,46 28,53 9,46 3,28 9,10',
  20: '28,3 52,16 52,40 28,53 4,40 4,16',
};

export const COLORS = {
  Red: { hex: '#F8504A', zh: '紅' },
  Yellow: { hex: '#E3BA52', zh: '黃' },
  Green: { hex: '#55B980', zh: '綠' },
  Blue: { hex: '#42ACDA', zh: '藍' },
};

export const TYPES = { Legend: '傳奇', Unit: '單位', Gear: '裝備', Program: '程式' };

export const DECKS = {
  heist: { name: 'The Heist', colors: '黃／藍', style: '裝備、資源與干擾' },
  power: { name: 'Embracing Power', colors: '紅／綠', style: '戰力、委託骰與場面控制' },
};

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
