// Shared by the battle table and the offline report reader. No DOM access.
(function (root) {
  'use strict';
  function generator(seed) {
    let state = (seed >>> 0) || 1;
    function random() {
      state = (state + 0x6D2B79F5) >>> 0;
      let t = state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    return {random, get state() { return state; }};
  }

  // Diagnostic checkpoint only. The reader also compares the complete final JSON.
  function fingerprint(state) {
    const text = JSON.stringify(state);
    let hash = 2166136261;
    for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
    return (hash >>> 0).toString(16);
  }

  function applyCustom(st, deck, mainSpec, legends, retail, side='player') {
    const prefix=side==='ai'?'ai-cu-':'cu-';
    const cards = [];
    for (const [name, count] of Object.entries(deck.cards)) {
      const spec = mainSpec(name);
      if (!spec || !Number.isInteger(count) || count < 0 || count > 3) throw Error('自訂牌組卡名或數量無效');
      for (let i = 0; i < count; i++) cards.push({...spec,
        tags: spec.tags || retail[name]?.tags?.map(t => t.toUpperCase()),
        id: prefix + name.replace(/[^a-z0-9]/gi, '-') + '-' + i});
    }
    const legs = deck.legends.map(name => legends.find(l => l.name === name));
    if (legs.length !== 3 || legs.some(l => !l) || cards.length < 40 || cards.length > 50)
      throw Error('自訂牌組不完整');
    for (let i = legs.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [legs[i], legs[j]] = [legs[j], legs[i]];
    }
    st[side].hand = [];
    st[side].deck = cards;
    st[side].legends = legs.map((l, i) => ({...l, id:prefix+'legend-'+i, ready:true, faceUp:false}));
    st[side==='ai'?'opponentDeckKey':'deckKey'] = 'custom';
    return st;
  }

  const api = {generator, fingerprint, applyCustom};
  if (typeof module !== 'undefined') module.exports = api;
  else root.NCTReportCore = api;
})(globalThis);
