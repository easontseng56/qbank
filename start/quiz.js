// 選題、計時、一回結果：百題炸裂（homework/app.js）和口袋刷題（practice/app.js）共用同一份，兩邊的畫面才會一樣
// 用到各站自己的 $、run、P()、summary()、answering()、keyPick()、chips、pct
'use strict';
const LOCK = '<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path fill="currentColor" d="M4 7V5a4 4 0 0 1 8 0v2h.5A1.5 1.5 0 0 1 14 8.5v5a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 2 13.5v-5A1.5 1.5 0 0 1 3.500 7H4zm1.700 0h4.600V5a2.300 2.300 0 0 0-4.600 0v2z"/></svg>';
const SEAL = '<i class="seal"><svg viewBox="0 0 16 16" aria-hidden="true"><path class="arm" fill="none" stroke="currentColor" stroke-width="1.7" d="M4.800 8V5a3.200 3.200 0 0 1 6.400 0v3"/><rect x="2" y="7" width="12" height="8" rx="1.500" fill="currentColor"/></svg></i>';
let newBook = '', openT;   // 剛解鎖、還沒播特效的冊別；每一冊只在解鎖當下播一次
function playOpen() {   // 首頁可能連續重畫兩次，等最後一次畫完才播
  clearTimeout(openT);
  openT = setTimeout(() => {
    const el = $('.book.sealed'); newBook = ''; if (!el) return;
    el.classList.replace('sealed', 'opening');
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) { el.querySelector('.seal').remove(); el.classList.remove('opening'); return; }
    for (let i = 0; i < 22; i++) el.insertAdjacentHTML('beforeend', `<i class="spark" style="--a:${i * 360 / 22 + Math.random() * 12}deg;--d:${90 + Math.random() * 90}px;--s:${5 + Math.random() * 7}px"></i>`);
    setTimeout(() => { el.classList.remove('opening'); el.querySelectorAll('.seal,.spark').forEach(x => x.remove()); }, 2400);
  }, 250);
}
const numBox = (key, max, label, unit) => `<label class="num"><input type="number" inputmode="decimal" min="1" max="${max}" step="${max < 100 ? 0.5 : 1}" data-num="${key}" value="${P()[key]}" aria-label="${label}"> ${unit}</label>`;
const clockRow = paper => {   // 整份考卷和章節練習分開記（Eason 2026-12-25：章節先求觀念，整份練配速）
  const v = P()[paper ? 'pclock' : 'clock'], hint = { off: paper ? '想練配速，建議用倒數。' : '', up: '看自己平均一題花多久。', down: paper ? '時間照題數算，時間到會直接看結果。' : '時間到會直接看結果。' }[v];
  return `<div class="row"><span>計時</span><div><div class="chips">${chips(paper ? 'pclock' : 'clock', [['off', '不計時'], ['up', '計時'], ['down', '倒數']], x => x === v)}${v !== 'down' ? '' : paper ? numBox('per', 10, '每題幾分鐘', '分鐘／題') : numBox('mins', 300, '倒數分鐘', '分鐘')}</div>${hint || v !== 'off' ? `<p class="hint">${hint}${v === 'off' ? '' : '看詳解和離開題目頁時會暫停。'}</p>` : ''}</div></div>`;
};
// ---------- 計時：used＝已累計的毫秒，from＝這一段從幾點開始（0＝暫停）。用時鐘相減，手機鎖螢幕或切到別的 App 也照算 ----------
let tickT;
const used = c => c.used + (c.from ? Date.now() - c.from : 0);
const mmss = ms => { const s = Math.max(0, Math.round(ms / 1000)), h = Math.floor(s / 3600), z = n => String(n).padStart(2, '0'); return (h ? h + ':' + z(Math.floor(s / 60) % 60) : Math.floor(s / 60)) + ':' + z(s % 60); };
function clock(on) {
  clearInterval(tickT); const c = run && run.clock; if (!c) return;
  if (on && !c.from) c.from = Date.now(); else if (!on) { c.used = used(c); c.from = 0; }
  tick(); if (on) tickT = setInterval(tick, 500);
}
function tick() {
  const c = run && run.clock, el = $('#clock'); if (!c) return clearInterval(tickT);
  const left = c.limit - used(c);
  if (el) { el.textContent = c.limit ? '剩 ' + mmss(left) : mmss(used(c)); el.classList.toggle('late', !!c.limit && left < 60000); }
  if (c.limit && left <= 0 && c.from) { c.up = true; clock(false); run.i = run.ids.length; if (location.hash === '#q') summary(); }
}

const watch = { ms: 0, from: 0 };   // 這一題花的時間；切到別的畫面就暫停，最多算 20 分鐘
function watchOn(on) { if (watch.from) { watch.ms += Date.now() - watch.from; watch.from = 0; } if (on) watch.from = Date.now(); }
document.addEventListener('visibilitychange', () => { if (watch.from || (!document.hidden && answering() && location.hash === '#q')) watchOn(!document.hidden); });
/** 做完一回的標題：答對幾題、正確率、作答時間 */
function sumHead(ok, n) {
  const c = run.clock;
  return `<h1>${c && c.up ? '時間到，' : ''}${n ? `答對 ${ok}／${n} 題` : '這一回沒有作答'}</h1><p class="lede">${esc(run.name)}${n ? `，正確率 ${pct(ok, n)}%` : ''}${run.ids.length > n ? `，沒作答 ${run.ids.length - n} 題` : ''}${c ? `，作答時間 ${mmss(c.limit ? Math.min(c.used, c.limit) : c.used)}${n ? `，平均每題 ${Math.round(c.used / n / 1000)} 秒` : ''}` : ''}</p>`;
}
/** 首頁的冊別卡片；sealed＝剛解鎖，要播特效。沒解鎖的按了去輸入啟動碼 */
function bookCard(b, name, open, n, done, on) {
  if (!open) return `<button class="book off" data-b="${b}" data-act="codeForm" data-lock="${b}" aria-label="${name}，未解鎖，按這裡輸入啟動碼"><b>${name}</b><span>${LOCK}未解鎖</span><small>${n.toLocaleString()} 題</small></button>`;
  return `<button class="book${b === newBook ? ' sealed' : ''}" data-b="${b}" data-book="${b}" aria-pressed="${on}"><b>${name}</b><span>已解鎖</span><small>做過 ${done.toLocaleString()}／${n.toLocaleString()}</small><i class="prog"><b style="width:${pct(done, n)}%"></b></i>${b === newBook ? SEAL : ''}</button>`;
}
const statRow = (n, acc, wrong, fav) => `<div class="stats"><div class="stat">做過<b>${n}</b>題</div><div class="stat">正確率<b>${acc}</b></div><div class="stat">錯題<b>${wrong}</b>題</div><div class="stat">收藏<b>${fav}</b>題</div></div>`;
addEventListener('keydown', e => {   // 電腦：A～E 或 1～5 選答，Enter 送出／下一題
  if (location.hash !== '#q' || !$('#qbar') || e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input,select')) return;
  const k = /^[1-9]$/.test(e.key) ? String.fromCharCode(64 + Number(e.key)) : e.key.toUpperCase();
  if (/^[A-J]$/.test(k)) keyPick(k);
  else if (e.key === 'Enter' && !e.target.closest('button,a')) { const b = $('#qbar .pri'); if (b && !b.disabled && b.dataset.act !== 'self') b.click(); }
});
