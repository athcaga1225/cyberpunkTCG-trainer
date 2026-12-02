// 新手教學：12 堂課，每堂一個小練習。
// 這裡的練習是 UI 示意：數值照 V3 課程內容寫死，正式版要改由 V3 規則引擎判定。
import { $, esc, store, DIE_SHAPES } from './util.js';
import { cardByName } from './cards.js';
import { LESSONS } from './data/lessons.js';
import { ZONES } from './data/zones.js';

const ALL_DICE = [4, 6, 8, 10, 12, 20];
const stealCount = (power) => (power <= 0 ? 0 : Math.floor(power / 10) + 1);

let current = Math.min(11, Math.max(0, store.get('nct-v4-lesson', 0)));
const done = new Set(store.get('nct-v4-done', []));

// Per-lesson practice state; reset whenever the lesson changes.
const fresh = () => ({
  rolled: {}, power: 6, gigs: 3, step: 0, sold: 0, tapped: 0, flipped: null,
  spent: [false, true], gear: false, blockerReady: true, credDice: [2, 4, 6], play: 0,
});
let s = fresh();

/* ---------- small view helpers ---------- */
const big = (value, label, color = 'var(--y)') =>
  `<div class="lab-big"><div class="read" style="color:${color}">${value}</div><div class="note">${label}</div></div>`;
const chip = (text, on) => `<span class="lab-chip${on ? ' on' : ''}">${text}</span>`;
const cardImg = (name, label, { turned = false } = {}) => {
  const card = cardByName(name);
  const art = card?.img ? `<img src="${esc(card.img)}" alt="${esc(card.en)}" data-fallback="${card.index}">` : `<div class="slot cut">${esc(name)}</div>`;
  return `<figure class="lab-card${turned ? ' turned' : ''}">${art}<figcaption class="note">${label}</figcaption></figure>`;
};
const dieSVG = (sides, value) =>
  `<svg viewBox="0 0 56 56" aria-hidden="true"><polygon points="${DIE_SHAPES[sides]}" fill="none" stroke="currentColor" stroke-width="2.5"/>${
    value != null ? `<text x="28" y="35" text-anchor="middle" font-family="Rajdhani" font-size="20" font-weight="700" fill="currentColor">${value}</text>` : ''
  }</svg>`;

/* ---------- practices ---------- */
function diceRoller() {
  const left = ALL_DICE.filter((d) => !(d in s.rolled));
  const allowed = left.length > 1 ? left.filter((d) => d !== 20) : left;
  const dice = ALL_DICE.map((d) => {
    const value = s.rolled[d];
    const can = value == null && allowed.includes(d);
    return `<button class="die cut${value != null ? ' on' : ''}" data-act="roll" data-n="${d}" ${can ? '' : 'disabled'} aria-label="擲 d${d}">${dieSVG(d, value)}<span>d${d}</span></button>`;
  }).join('');
  const count = Object.keys(s.rolled).length;
  const cred = Object.values(s.rolled).reduce((a, b) => a + b, 0);
  const note = count
    ? `委託骰 ${count} 顆 · 街頭聲望 ${cred}${count === 6 ? ' <button class="btn o cut sm" data-act="reroll">重擲</button>' : ''}`
    : '點一顆骰子擲出。d20 要等其他骰子都擲完。';
  return `<div><div class="dice">${dice}</div><p class="note lab-foot">${note}</p></div>`;
}

function stealSlider() {
  const p = s.power;
  return `<div class="range">
    <div class="range-read">${big(`<span id="pw">${p}</span>`, '戰力')}${big(`<span id="st">${stealCount(p)}</span>`, '可搶委託骰', 'var(--c)')}</div>
    <input type="range" min="0" max="19" value="${p}" id="power" aria-label="戰力">
    <p class="note" id="stealNote">${p === 0 ? '戰力 0 搶不到骰子。' : '戰力 1–9 搶 1 顆，10–19 搶 2 顆。'}</p></div>`;
}

function winMeter() {
  const won = s.gigs >= 7;
  const pips = Array.from({ length: 7 }, (_, i) => `<i class="${i < s.gigs ? 'on' : ''}"></i>`).join('');
  return `<div class="lab-col"><div class="meter" aria-label="委託骰 ${s.gigs} / 7">${pips}</div>
    <div class="read" style="color:${won ? 'var(--y)' : 'var(--ink)'}">${won ? 'WIN' : `${s.gigs} / 7`}</div>
    <div class="lab-row"><button class="btn cut" data-act="gig" ${won ? 'disabled' : ''}>搶一顆</button><button class="btn o cut" data-act="gigReset">重來</button></div></div>`;
}

const PRACTICES = [
  // 1 事前準備
  () => `<div class="lab-row">${[1, 2, 3].map(() => '<div class="slot cut">傳奇</div>').join('')}</div>
    <div class="stack"><i></i><i></i><i>40+</i></div>
    <div class="dice">${ALL_DICE.map((d) => `<svg width="36" height="36" viewBox="0 0 56 56" role="img" aria-label="d${d}"><polygon points="${DIE_SHAPES[d]}" fill="none" stroke="#5CF0FF" stroke-width="3"/></svg>`).join('')}</div>
    <p class="note lab-full">3 張傳奇（蓋著） · 40–50 張主牌 · 6 顆委託骰 · 起手 6 張</p>`,
  // 2 回合流程
  () => {
    const steps = ['重置', '抽牌', '擲委託骰', '主要階段'];
    const hint = ['已使用的卡牌直立回來', '從牌庫抽 1 張', '合事佬區擲 1 顆骰子', '變賣、出牌、呼叫、攻擊都在這裡'];
    return `<div class="lab-col"><div class="lab-row">${steps.map((t, i) => chip(t, i === s.step)).join('<span class="sep">›</span>')}</div>
      <p class="note">${hint[s.step]}</p><button class="btn cut" data-act="step">${s.step === 3 ? '回合結束，重來' : '下一步'}</button></div>`;
  },
  // 3 變賣與支付
  () => `<div class="lab-row">${big(s.sold + s.tapped, '可用 €$')}<div class="lab-col tight">
      <button class="btn cut" data-act="sell" ${s.sold ? 'disabled' : ''}>變賣一張手牌 ＋1</button>
      <button class="btn o cut" data-act="tap" ${s.tapped >= 3 ? 'disabled' : ''}>橫置一張傳奇 ＋1（${s.tapped}/3）</button></div></div>
    <p class="note lab-full">${s.sold ? '變賣每回合只能一次。' : '有變賣標籤的手牌才能賣。'}</p>`,
  // 4 呼叫傳奇
  () => {
    const names = ['V: Corporate Exile', 'Viktor Vektor: Sit Down and Relax', 'Jackie Welles: Pour One Out For Me'];
    const slots = names.map((name, i) => {
      if (s.flipped === i) {
        const card = cardByName(name);
        return card?.img ? `<img class="slot-card" src="${esc(card.img)}" alt="${esc(card.en)}" data-fallback="${card.index}">` : `<div class="slot cut on">${esc(card?.zh ?? name)}</div>`;
      }
      return `<button class="slot cut" data-act="call" data-n="${i}" ${s.flipped != null ? 'disabled' : ''} aria-label="翻開第 ${i + 1} 張傳奇">?</button>`;
    }).join('');
    return `<div class="lab-row">${slots}</div><p class="note lab-full">${s.flipped == null ? '付 1 €$，點一張蓋牌翻開。' : '已呼叫，CALL 能力在這時觸發。這回合不能再呼叫。'}</p>`;
  },
  // 5 擲骰
  diceRoller,
  // 6 就緒與已使用
  () => `<div class="lab-row wide">${['Evelyn Parker: Scheming Siren', 'Chrome Fang'].map((name, i) =>
      `<button class="bare" data-act="spent" data-n="${i}" aria-label="切換 ${esc(name)} 的狀態">${cardImg(name, s.spent[i] ? '已使用 · <b class="hl">可被攻擊</b>' : '就緒 · 不能被攻擊', { turned: s.spent[i] })}</button>`).join('')}</div>
    <p class="note lab-full">點卡牌切換直立／橫置。</p>`,
  // 7 搶骰
  stealSlider,
  // 8 裝備
  () => {
    const power = 8 + (s.gear ? 2 : 0);
    return `<div class="lab-row">${big(power, '單位戰力')}${big(stealCount(power), '可搶委託骰', 'var(--c)')}
      <button class="bare" data-act="gear">${cardImg('Mantis Blades', s.gear ? '已裝上 螳螂刀 +2' : '點我裝上 螳螂刀')}</button></div>
      <p class="note lab-full">戰力 8 只能搶 1 顆；裝上 +2 到 10，就能搶 2 顆。</p>`;
  },
  // 9 攔截
  () => `<div class="lab-col"><div class="lab-row">${chip('對手攔截角色：就緒', s.blockerReady)}${chip('已使用', !s.blockerReady)}</div>
    <button class="btn o cut" data-act="blocker">切換狀態</button>
    <div class="read" style="font-size:36px;color:${s.blockerReady ? 'var(--r)' : 'var(--c)'}">${s.blockerReady ? '被攔下' : '搶骰成功'}</div>
    <p class="note">${s.blockerReady ? '改成跟攔截角色交戰，這次搶不到骰子。' : '橫置的角色不能攔截，攻擊照常搶骰。'}</p></div>`,
  // 10 勝負
  winMeter,
  // 11 街頭聲望
  () => {
    const sides = [6, 8, 12];
    const dice = s.credDice.map((v, i) => `<button class="die cut on" data-act="cred" data-n="${i}" aria-label="重擲 d${sides[i]}">${dieSVG(sides[i], v)}<span>d${sides[i]}</span></button>`).join('');
    return `<div class="lab-col"><div class="dice">${dice}</div>
      <div class="lab-row wide">${big(`${s.credDice.length} 顆`, '委託骰（看勝負）', 'var(--ink)')}${big(s.credDice.reduce((a, b) => a + b, 0), '街頭聲望（看能力）')}</div>
      <p class="note">點骰子重擲，聲望會變，顆數不變。</p></div>`;
  },
  // 12 實際出牌
  () => {
    const steps = ['變賣一張手牌', '橫置一張傳奇', '支付 2 €$ 打出單位'];
    const result = s.play >= 3 ? cardImg('Ruthless Lowlife', '已進場 · <b class="hl">Lag</b>：本回合不能攻擊') : big(Math.min(s.play, 2), '可用 €$');
    return `<div class="lab-col"><div class="lab-row">${steps.map((t, i) => chip(t, i < s.play)).join('')}</div>${result}
      <button class="btn cut" data-act="play">${s.play >= 3 ? '重來' : `下一步：${steps[s.play]}`}</button></div>`;
  },
];

const ACTIONS = {
  roll: (n) => { s.rolled[n] = 1 + Math.floor(Math.random() * n); },
  reroll: () => { s.rolled = {}; },
  gig: () => { s.gigs = Math.min(7, s.gigs + 1); },
  gigReset: () => { s.gigs = 3; },
  step: () => { s.step = (s.step + 1) % 4; },
  sell: () => { s.sold = 1; },
  tap: () => { s.tapped = Math.min(3, s.tapped + 1); },
  call: (n) => { s.flipped = n; },
  spent: (n) => { s.spent[n] = !s.spent[n]; },
  gear: () => { s.gear = !s.gear; },
  blocker: () => { s.blockerReady = !s.blockerReady; },
  cred: (n) => { s.credDice[n] = 1 + Math.floor(Math.random() * [6, 8, 12][n]); },
  play: () => { s.play = s.play >= 3 ? 0 : s.play + 1; },
};

/* ---------- page ---------- */
function render() {
  const pct = Math.round((done.size / LESSONS.length) * 100);
  $('pct').textContent = `${pct}%`;
  $('pbar').style.width = `${pct}%`;
  $('chap').innerHTML = LESSONS.map(([title], i) =>
    `<button class="${done.has(i) ? 'done' : ''}" data-lesson="${i}" ${i === current ? 'aria-current="step"' : ''}><span class="n">${done.has(i) ? '✓' : String(i + 1).padStart(2, '0')}</span>${esc(title)}</button>`).join('');
  const [title, question, answer] = LESSONS[current];
  $('stage').innerHTML = `<span class="tag">第 ${current + 1} 課 · ${esc(title)}</span><h2>${esc(question)}</h2><p>${esc(answer)}</p>
    <div class="vis cut">${PRACTICES[current]()}</div>
    <div class="lnav"><button class="btn o cut" data-move="-1" ${current === 0 ? 'disabled' : ''}>上一課</button>
    <button class="btn cut" data-move="1">${current === LESSONS.length - 1 ? '完成課程' : '完成，下一課'}</button></div>`;
}

function goTo(index) {
  current = Math.min(LESSONS.length - 1, Math.max(0, index));
  s = fresh();
  store.set('nct-v4-lesson', current);
  render();
}

let zone = 'gigs';
function renderMap() {
  $('map').innerHTML = ZONES.map(([key, name]) => `<button style="grid-area:${key}" data-zone="${key}" aria-pressed="${key === zone}">${name}</button>`).join('');
  const [, name, text] = ZONES.find(([key]) => key === zone);
  $('mapinfo').innerHTML = `<b>${name}</b>${text}`;
}

export function initLearn() {
  render();
  renderMap();
  $('chap').addEventListener('click', (e) => {
    const b = e.target.closest('[data-lesson]');
    if (b) goTo(+b.dataset.lesson);
  });
  $('stage').addEventListener('input', (e) => {
    if (e.target.id !== 'power') return;
    s.power = +e.target.value;
    $('pw').textContent = s.power;
    $('st').textContent = stealCount(s.power);
    $('stealNote').textContent = s.power === 0 ? '戰力 0 搶不到骰子。' : '戰力 1–9 搶 1 顆，10–19 搶 2 顆。';
  });
  $('stage').addEventListener('click', (e) => {
    const act = e.target.closest('[data-act]');
    if (act && !act.disabled) {
      ACTIONS[act.dataset.act]?.(+act.dataset.n);
      render();
      return;
    }
    const move = e.target.closest('[data-move]');
    if (!move || move.disabled) return;
    if (+move.dataset.move > 0) done.add(current);
    store.set('nct-v4-done', [...done]);
    goTo(current + +move.dataset.move);
    $('stage').scrollIntoView({ block: 'start' });
  });
  $('map').addEventListener('click', (e) => {
    const b = e.target.closest('[data-zone]');
    if (!b) return;
    zone = b.dataset.zone;
    renderMap();
  });
}
