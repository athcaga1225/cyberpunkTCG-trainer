// 規則資料：術語搜尋。其餘段落是 index.html 裡的靜態內容。
import { $, esc } from './util.js';
import { TERMS } from './data/terms.js';

function render() {
  const q = $('q').value.trim().toLowerCase();
  const hits = TERMS.filter((t) => !q || t.join(' ').toLowerCase().includes(q));
  $('qn').textContent = hits.length ? `${hits.length} 個術語，點名稱展開` : '沒有符合的術語，換個中文或英文關鍵字試試。';
  $('terms').innerHTML = hits
    .map(([name, meaning, example]) => `<details><summary>${esc(name)}</summary><p>${esc(meaning)}</p><p class="ex">${esc(example)}</p></details>`)
    .join('');
}

export function initRules() {
  render();
  $('q').addEventListener('input', render);
}
