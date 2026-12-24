// 學生練習版：選章節 → 作答 → 詳解；錯題本、收藏與進度跟著學生帳號（登入與雲端同步在 account.js）
// 題目顯示沿用出題系統的 render.js（questionHtml／blocks／imgsHtml）、chapters.js（章節名稱）
'use strict';
const $ = s => document.querySelector(s);
const view = $('#view');
const KEY = 'chemPractice.v1';
const TYPE = ['單選', '多選', '非選'];
const LEVELS = { 易: [1, 2], 中: [3], 難: [4, 5] };
const ZONES = { 化奧: '化奧初選', 學測模: '學測模考', 分科模: '分科模考' };   // 加密題庫（zone/，tools/build_zones.py 產生），章節代碼寫成「化奧 選V2-5」
const ALL_BOOKS = [...BOOKS, ...Object.keys(ZONES)];
const CLEAR_AFTER = 2;   // 錯題連續答對幾次就移出錯題本

let Q = [];                    // 索引：{id, ch, type, lv}
let CH = [];                   // [章節代碼, 檔名]
const byId = new Map(), byCh = new Map(), loaded = new Map();
let run = null;                // 目前這一回：{name, ids, i, log: {id: 對錯}}
let picked = new Set(), graded = false;

// ---------- 紀錄 ----------
// log[id] = [作答次數, 答對次數, 最近一次對錯, 最近時間]；wrong[id] = 在錯題本內已連續答對幾次；fav[id] = 收藏時間；t[id] = 最近修改時間（多台裝置合併用）
const blank = () => ({ log: {}, wrong: {}, fav: {}, t: {}, pick: null });
let db = blank();
const clean = d => {
  const o = blank();
  for (const k of ['log', 'wrong', 'fav', 't']) for (const id in (d && d[k]) || {}) if (byId.has(id)) o[k][id] = d[k][id];
  if (d && d.pick) o.pick = d.pick;
  return o;
};
function save() {
  if (me && (!store(dbKey(), db) || !keepDirtyOk())) toast('這個瀏覽器無法儲存紀錄（可能是無痕模式），請保持連線讓紀錄上傳');
  const n = Object.keys(db.wrong).length;
  $('#navWrong').textContent = n; $('#navWrong').hidden = !n;
}
const keepDirtyOk = () => store(dbKey() + ':dirty', [...dirty]);
function record(id, ok) {
  const r = db.log[id] || [0, 0, 0, 0];
  db.log[id] = [r[0] + 1, r[1] + (ok ? 1 : 0), ok ? 1 : 0, Date.now()];
  let left = false;
  if (!ok) db.wrong[id] = 0;
  else if (id in db.wrong && ++db.wrong[id] >= CLEAR_AFTER) { delete db.wrong[id]; left = true; }
  touch(id); save();
  return left;
}

// ---------- 工具 ----------
let toastT;
function toast(s) { const t = $('#toast'); t.textContent = s; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const chips = (name, list, on) => list.map(([v, t]) => `<button class="chip" data-${name}="${esc(v)}" aria-pressed="${on(v)}">${esc(t)}</button>`).join('');
// 加密檔（*.bin）：前 12 bytes 是 IV，後面是 AES-GCM 密文；金鑰由伺服器只給已解鎖的帳號（me.keys）
const zoneOf = { o: '化奧', x: '學測模', f: '分科模' }, blobs = new Map();
async function openBin(url) {
  const hex = ((me && me.keys) || {})[zoneOf[url.match(/zone\/(\w)\//)[1]]]; if (!hex) throw new Error('locked');
  const r = await fetch(url); if (!r.ok) throw new Error(r.status);
  const buf = await r.arrayBuffer(), key = await crypto.subtle.importKey('raw', Uint8Array.from(hex.match(/../g), x => parseInt(x, 16)), 'AES-GCM', false, ['decrypt']);
  return crypto.subtle.decrypt({ name: 'AES-GCM', iv: buf.slice(0, 12) }, key, buf.slice(12));
}
function openImg(url) {
  if (!blobs.has(url)) blobs.set(url, openBin(url).then(b => URL.createObjectURL(new Blob([b], { type: 'image/webp' }))).catch(e => { blobs.delete(url); throw e; }));
  return blobs.get(url);
}
function dropLocked() {   // 登出或換帳號：把解開過的內容從記憶體清掉
  for (const p of blobs.values()) p.then(u => URL.revokeObjectURL(u), () => {});
  blobs.clear(); for (const i of [...loaded.keys()]) if (CH[i][1].endsWith('.bin')) loaded.delete(i);
}
async function loadCh(i) {
  const f = 'data/' + CH[i][1];
  if (!loaded.has(i)) loaded.set(i, (f.endsWith('.bin') ? openBin(f).then(b => JSON.parse(new TextDecoder().decode(b))) : fetch(f).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }))
    .then(a => new Map(a.map(q => [q.id, q]))).catch(e => { loaded.delete(i); throw e; }));
  return loaded.get(i);
}
const canRead = id => { const b = CH[byId.get(id).ch][0].split(' ')[0]; return !ZONES[b] || !!(me && me.keys && me.keys[b]); };   // 加密題庫被老師收回時，錯題紀錄留著但先不列
const getQ = async id => (await loadCh(byId.get(id).ch)).get(id);
function showImages(root) { root.querySelectorAll('img[data-src]').forEach(im => {
  im.alt = '題目附圖'; const u = im.dataset.src;
  if (u.endsWith('.bin')) openImg(u).then(s => { im.src = s; }, () => { im.alt = '圖片載入失敗，請重新整理'; }); else im.src = u;
}); }
function chStat(i) {
  let done = 0, ok = 0, n = 0;
  for (const q of byCh.get(i)) { const r = db.log[q.id]; if (r) { done++; n += r[0]; ok += r[1]; } }
  return { total: byCh.get(i).length, done, n, ok };
}

// ---------- 選題 ----------
const bookName = b => ZONES[b] ? ZONES[b] : b === '必修' ? '必修化學' : '選修化學 ' + b.slice(1);
// 「選V 2-5」→ 選V、2-5；「化奧 選V2-5」→ 化奧、選V、2-5
const chOf = c => { const [b, s] = c.split(' '), m = s.match(/^(\D*)(.+)$/); return { b, vol: m[1] || b, s: m[2] }; };
const chName = c => { const x = chOf(c), n = chapterName(x.vol + ' ' + x.s); return ZONES[x.b] ? ZONES[x.b] + '｜' + n : n; };
const LOCK = '<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path fill="currentColor" d="M4 7V5a4 4 0 0 1 8 0v2h.5A1.5 1.5 0 0 1 14 8.5v5a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 2 13.5v-5A1.5 1.5 0 0 1 3.500 7H4zm1.700 0h4.600V5a2.300 2.300 0 0 0-4.600 0v2z"/></svg>';
const SEAL = '<i class="seal"><svg viewBox="0 0 16 16" aria-hidden="true"><path class="arm" fill="none" stroke="currentColor" stroke-width="1.7" d="M4.800 8V5a3.200 3.200 0 0 1 6.400 0v3"/><rect x="2" y="7" width="12" height="8" rx="1.500" fill="currentColor"/></svg></i>';
let newBook = '', openT;   // 剛解鎖、還沒播特效的冊別；每一冊只在解鎖當下播一次
function noteNew(had) { newBook = me.books && me.books.find(b => !(had || []).includes(b)) || newBook; }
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
// 開放範圍由啟動碼決定（backend/Code.gs 的 UNITS），不會自動升級；範圍被老師取消後，舊的錯題仍留在錯題本
const isOpen = c => !!(me && me.books) && me.books.includes(c.split(' ')[0]);
const openTotal = () => Q.filter(q => isOpen(CH[q.ch][0])).length;
const P = () => {
  const p = db.pick || (db.pick = { book: '必修', chs: [], types: [0, 1], lv: [], fresh: true, n: 10 });
  if (me && me.books) { if (!me.books.includes(p.book)) p.book = me.books[0]; p.chs = p.chs.filter(isOpen); }
  return p;
};
function pool() {
  const p = P(), lv = p.lv.flatMap(k => LEVELS[k]);
  return Q.filter(q => p.chs.includes(CH[q.ch][0]) && p.types.includes(q.type) && (!lv.length || lv.includes(q.lv)) && !(p.fresh && db.log[q.id]));
}
function home() {
  const p = P();
  let h = `<h1>選章節，開始練習</h1><p class="lede">已解鎖 ${me.books.length} 個題庫，共 ${openTotal().toLocaleString()} 題，作答後立即看詳解。${me.grade === '全部' ? '' : '<button class="link" data-act="codeForm">輸入新的啟動碼</button>'}</p>`;
  if (run && run.i < run.ids.length) h += `<div class="card tools"><span>上次的「${esc(run.name)}」做到第 ${run.i + 1}／${run.ids.length} 題</span><button class="btn sm" data-act="resume">繼續</button></div>`;
  h += `<div class="books">${ALL_BOOKS.map(b => {   // 六冊和三個加密題庫都列出來；沒解鎖的灰色，按了去輸入啟動碼
    const qs = Q.filter(q => CH[q.ch][0].startsWith(b + ' ')), n = qs.length.toLocaleString(), name = bookName(b);
    if (!me.books.includes(b)) return `<button class="book off" data-b="${b}" data-act="codeForm" data-lock="${b}" aria-label="${name}，未解鎖，按這裡輸入啟動碼"><b>${name}</b><span>${LOCK}未解鎖</span><small>${n} 題</small></button>`;
    const done = qs.filter(q => db.log[q.id]).length;
    return `<button class="book${b === newBook ? ' sealed' : ''}" data-b="${b}" data-book="${b}" aria-pressed="${b === p.book}"><b>${name}</b><span>已解鎖</span><small>做過 ${done.toLocaleString()}／${n}</small><i class="prog"><b style="width:${pct(done, qs.length)}%"></b></i>${b === newBook ? SEAL : ''}</button>`;
  }).join('')}</div>
  <section class="card"><h2>${bookName(p.book)}　章節</h2>`;
  const zone = !!ZONES[p.book], inBook = CH.filter(([c]) => c.startsWith(p.book + ' ')).map(([c]) => c);
  if (zone) {
    const vols = [...new Set(inBook.map(c => chOf(c).vol))];
    if (vols.length > 1) h += `<div class="chips vols">${chips('vol', vols.map(v => [v, bookName(v)]), v => inBook.filter(c => chOf(c).vol === v).every(c => p.chs.includes(c)))}</div>`;
  }
  h += '<div class="secs">';
  let last = '';
  CH.forEach(([c], i) => {
    const { b, vol, s } = chOf(c);
    if (b !== p.book) return;
    if (vol + s[0] !== last) { last = vol + s[0]; h += `<h3>${zone ? bookName(vol) + '　' : ''}第 ${s[0]} 章　${esc(CHAP[vol][s[0]])}</h3>`; }
    h += `<label class="sec"><input type="checkbox" data-ch="${esc(c)}" ${p.chs.includes(c) ? 'checked' : ''}><span>${esc(s)} ${esc(SEC[vol][s])}</span><i>${byCh.get(i).length}</i></label>`;
  });
  h += `</div><button class="link" data-act="all">${zone ? '全選這一區' : '全選這一冊'}</button>　<button class="link" data-act="none">清除全部章節</button></section>
  <section class="card"><h2>條件</h2>
    <div class="row"><span>題型</span><div class="chips">${chips('type', TYPE.map((t, i) => [i, i === 2 ? '非選（自行對答案）' : t]), v => p.types.includes(v))}</div></div>
    <div class="row"><span>難度</span><div class="chips">${chips('lv', Object.keys(LEVELS).map(k => [k, k]), v => p.lv.includes(v))}</div></div>
    <div class="row"><span>範圍</span><div class="chips">${chips('fresh', [[1, '只出沒做過的'], [0, '全部都出']], v => !!v === p.fresh)}</div></div>
    <div class="row"><span>題數</span><div class="chips">${chips('n', [5, 10, 20, 40].map(n => [n, n + ' 題']), v => v === p.n)}</div></div>
  </section>`;
  const c = pool().length;
  h += `<div class="bar"><span class="grow">${p.chs.length ? `已選 ${p.chs.length} 節，符合條件 ${c.toLocaleString()} 題` : '先勾選至少一節'}</span><button class="btn pri" data-act="start" ${c ? '' : 'disabled'}>開始練習</button></div>`;
  view.innerHTML = h; if (newBook) playOpen();
}
function begin(name, ids) {
  run = { name, ids, i: 0, log: {} };
  if (location.hash === '#q') question(); else location.hash = '#q';
}

// ---------- 作答 ----------
let cur = null;
async function question() {
  if (!run) { location.hash = '#home'; return; }
  if (run.i >= run.ids.length) return summary();
  const id = run.ids[run.i], meta = byId.get(id);
  view.innerHTML = '<p class="empty">載入題目中…</p>';
  let q;
  try { q = await getQ(id); }
  catch (e) { view.innerHTML = '<p class="empty">題目載入失敗，請檢查網路。<br><br><button class="btn" data-act="retry">再試一次</button></p>'; return; }
  if (location.hash !== '#q' || run.ids[run.i] !== id) return;   // 載入途中已離開或換題
  cur = q; picked = new Set(); graded = false;
  const [code] = CH[meta.ch], imgs = q.images || [];
  const r = { q: { ...q, options: [] }, dir: 'img', tag: id, tg: q.type };
  let h = `<div class="qmeta"><span>第 ${run.i + 1}／${run.ids.length} 題</span><span>${esc(run.name)}</span></div><div class="prog"><b style="width:${pct(run.i, run.ids.length)}%"></b></div>
    <article class="card"><div class="qmeta"><b>${esc(q.type)}</b><span>${esc(chName(code))}</span><span>${esc(id)}</span>${favBtn(id)}</div>
    <div class="stem">${groupHtml(r, {})}${questionHtml(r, null, { tag: false })}</div>`;
  if (q.options) {
    const bare = imgs.some(i => i.hide_options || i.allopts || i.site === 'options') || q.options.every(o => !o[1]) || q.options.filter(o => /^(見|如)圖/.test(o[1])).length > 1;
    const small = imgs.filter(i => i.opt);
    h += `<div class="ops${bare && !small.length ? ' letters' : ''}">` + q.options.map(([k, t]) => `<button class="op" data-op="${k}" aria-pressed="false" aria-label="選項 ${k}${bare ? '' : ' ' + esc(t)}"><span class="k">${k}</span>${bare ? '' : `<span>${esc(t)}</span>`}${small.filter(i => i.opt === k).map(i => optImgHtml('img', i)).join('')}<em></em></button>`).join('') + '</div>';
  }
  h += `<div id="res"></div></article><div class="bar" id="qbar"></div>`;
  view.innerHTML = h; showImages(view); bar(); scrollTo(0, 0);
}
const favBtn = id => `<button class="fav" data-act="fav" data-id="${esc(id)}" aria-pressed="${id in db.fav}">${id in db.fav ? '★ 已收藏' : '☆ 收藏'}</button>`;
function bar() {
  const b = $('#qbar'), lastQ = run.i === run.ids.length - 1;
  const next = `<button class="btn pri" data-act="next">${lastQ ? '看結果' : '下一題'}</button>`;
  if (graded) b.innerHTML = '<span class="grow"></span>' + next;
  else if (cur.options) b.innerHTML = `<span class="grow">${cur.type === '多選' ? '多選題，可選一個以上' : ''}</span><button class="btn" data-act="skip">跳過</button><button class="btn pri" data-act="submit" ${picked.size ? '' : 'disabled'}>送出答案</button>`;
  else if ($('#res').innerHTML) b.innerHTML = '<span class="grow">你答對了嗎？</span><button class="btn" data-act="self" data-ok="0">答錯</button><button class="btn pri" data-act="self" data-ok="1">答對</button>';
  else b.innerHTML = '<span class="grow">先在紙上寫完再看答案</span><button class="btn" data-act="skip">跳過</button><button class="btn pri" data-act="reveal">看答案</button>';
}
function solHtml(o) {
  return (o.solution.length ? blocks(o.solution).join('') : '') + imgsHtml('img', o.answer_images || [], false);
}
function choose(k) {
  if (graded || !cur || !cur.options || !cur.options.some(o => o[0] === k)) return;
  if (cur.type === '單選') picked = new Set([k]); else if (!picked.delete(k)) picked.add(k);
  view.querySelectorAll('.op').forEach(b => b.setAttribute('aria-pressed', picked.has(b.dataset.op)));
  bar();
}
function submit() {
  if (graded || !picked.size) return;
  const mine = [...picked].sort().join(''), ok = mine === cur.answer;
  view.querySelectorAll('.op').forEach(b => {
    const k = b.dataset.op, right = cur.answer.includes(k), me = picked.has(k);
    b.disabled = true;
    if (right) { b.classList.add('ok'); b.querySelector('em').textContent = me ? '答對' : '漏選'; if (cur.type === '單選' && !me) b.querySelector('em').textContent = '正解'; }
    else if (me) { b.classList.add('no'); b.querySelector('em').textContent = '不該選'; }
  });
  const s = solHtml(cur);
  $('#res').innerHTML = `<div class="res"><p class="verdict ${ok ? 'ok' : 'no'}">${ok ? '答對了' : `答錯了，正解是 ${cur.answer}`}</p><div class="sol">${s || '<p class="hint">這題目前沒有文字詳解。</p>'}</div></div>`;
  showImages($('#res')); finish(ok);
}
function reveal() {
  const parts = cur.parts || [];
  let h = '<div class="res"><p class="verdict">參考答案</p><div class="sol">';
  if (cur.answer) h += `<p><b>${esc(cur.answer)}</b></p>`;
  h += solHtml(cur);
  for (const p of parts) h += `<p><span class="pl">${esc(p.label)}</span> <b>${esc(p.answer)}</b></p>` + (p.solution.length ? blocks(p.solution).join('') : '');
  $('#res').innerHTML = h + '</div></div>'; showImages($('#res')); bar();
}
function finish(ok) {
  graded = true; run.log[cur.id] = ok;
  const left = record(cur.id, ok);
  if (!ok) toast('已收進錯題本'); else if (left) toast(`連續答對 ${CLEAR_AFTER} 次，移出錯題本`);
  bar();
}
function next() { run.i++; question(); }
async function summary() {
  sync();
  const ids = Object.keys(run.log), ok = ids.filter(i => run.log[i]).length, bad = ids.filter(i => !run.log[i]);
  view.innerHTML = `<h1>${ids.length ? `答對 ${ok}／${ids.length} 題` : '這一回沒有作答'}</h1><p class="lede">${esc(run.name)}${ids.length ? `，正確率 ${pct(ok, ids.length)}%` : ''}${run.ids.length > ids.length ? `，跳過 ${run.ids.length - ids.length} 題` : ''}</p>
    ${bad.length ? `<section class="card"><h2>這回答錯的題</h2><div id="badList"></div></section>` : ''}
    <div class="tools">${bad.length ? '<button class="btn pri" data-act="redo">重做答錯的題</button>' : ''}<button class="btn" data-act="home">回去選題</button><button class="btn" data-act="review">看錯題本</button></div>`;
  if (bad.length) { run.bad = bad; await list($('#badList'), bad); }
}

// ---------- 章節進度 ----------
function map() {
  let h = '<h1>章節進度</h1><p class="lede">點任一節直接練 10 題。做滿 5 題後，正確率低於 60% 會標紅。</p>';
  for (const b of me.books) {
    h += `<section class="card"><h2>${esc(ZONES[b] || BOOK_FULL[b])}</h2>`;
    CH.forEach(([c], i) => {
      const x = chOf(c); if (x.b !== b) return;
      const s = chStat(i), a = pct(s.ok, s.n);
      h += `<button class="mrow" data-go="${i}"><span>${ZONES[b] ? esc(x.vol) + ' ' : ''}${esc(x.s)} ${esc(SEC[x.vol][x.s])}</span><div class="prog"><b style="width:${pct(s.done, s.total)}%"></b></div><span>${s.done}／${s.total}</span><span class="${s.n >= 5 && a < 60 ? 'weak' : ''}">${s.n ? a + '%' : '未練習'}</span></button>`;
    });
    h += '</section>';
  }
  view.innerHTML = h;
}
function goCh(i) {
  const all = byCh.get(i).filter(q => q.type < 2), fresh = all.filter(q => !db.log[q.id]);
  const ids = shuffle((fresh.length ? fresh : all).map(q => q.id)).slice(0, 10);
  if (ids.length) begin(chName(CH[i][0]), ids); else toast('這一節目前只有非選題，請到「練習」勾選非選');
}

// ---------- 錯題本 ----------
let tab = 'wrong', filt = '';
const bookIds = () => {
  const src = db[tab], t = id => tab === 'fav' ? db.fav[id] : (db.log[id] || [])[3] || 0;
  return Object.keys(src).filter(id => canRead(id)).filter(id => !filt || CH[byId.get(id).ch][0] === filt).sort((a, b) => t(b) - t(a));
};
const statsHtml = () => {
  const L = Object.values(db.log), n = L.reduce((a, r) => a + r[0], 0), ok = L.reduce((a, r) => a + r[1], 0);
  return `<div class="stats"><div class="stat">做過<b>${L.length}</b>題</div><div class="stat">正確率<b>${n ? pct(ok, n) + '%' : '－'}</b></div><div class="stat">錯題<b>${Object.keys(db.wrong).length}</b>題</div><div class="stat">收藏<b>${Object.keys(db.fav).length}</b>題</div></div>`;
};
function review() {
  const chs = [...new Set(Object.keys(db[tab]).filter(canRead).map(id => byId.get(id).ch))].sort((a, b) => a - b);
  if (filt && !chs.some(i => CH[i][0] === filt)) filt = '';
  const ids = bookIds();
  view.innerHTML = `<h1>錯題本</h1><p class="lede">答錯的題會自動收進來，連續答對 ${CLEAR_AFTER} 次就移出。</p>
    ${statsHtml()}
    <section class="card"><div class="tools"><div class="chips">${chips('tab', [['wrong', '錯題'], ['fav', '收藏']], v => v === tab)}</div>
    ${chs.length ? `<select id="filt" aria-label="篩選章節"><option value="">全部章節</option>${chs.map(i => `<option ${CH[i][0] === filt ? 'selected' : ''} value="${esc(CH[i][0])}">${esc(chName(CH[i][0]))}</option>`).join('')}</select>` : ''}
    ${ids.length ? `<button class="btn pri sm" data-act="book">練這 ${Math.min(ids.length, 20)} 題</button>` : ''}</div>
    <div id="bookList">${ids.length ? '' : `<p class="empty">${tab === 'wrong' ? '目前沒有錯題。' : '還沒有收藏題目。作答時按「☆ 收藏」就會出現在這裡。'}</p>`}</div></section>`;
  if (ids.length) list($('#bookList'), ids.slice(0, 50), true, ids.length);
}
async function list(el, ids, del, total) {
  el.innerHTML = '<p class="empty">載入中…</p>';
  let qs;
  try { qs = await Promise.all(ids.map(getQ)); } catch (e) { el.innerHTML = '<p class="empty">題目載入失敗，請檢查網路後重新整理。</p>'; return; }
  el.innerHTML = qs.map(q => {
    const head = (q.stem.find(s => s.trim()) || (q.group && q.group.stem[0]) || '（圖題）');
    return `<div class="item"><button data-one="${esc(q.id)}"><span class="t">${esc(head)}</span><small>${esc(q.type)}　${esc(chName(CH[byId.get(q.id).ch][0]))}　${esc(q.id)}</small></button>${del ? `<button class="btn sm" data-del="${esc(q.id)}" aria-label="移除 ${esc(q.id)}">移除</button>` : ''}</div>`;
  }).join('') + (total > ids.length ? `<p class="hint">只列最近 ${ids.length} 題，共 ${total} 題。</p>` : '');
}
function exportDb() {
  const a = document.createElement('a'), d = new Date();
  a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: KEY, ...db })], { type: 'application/json' }));
  a.download = `化學練習紀錄_${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}.json`;
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
async function importDb(file) {
  let d;
  try { d = JSON.parse(await file.text()); } catch (e) { d = null; }
  if (!d || d.app !== KEY) { toast('這不是本站的備份檔'); return; }
  mergeDb(clean(d)).forEach(id => dirty.add(id));   // 合併：同一題保留較新的紀錄
  save(); sync(); route(); toast('已匯入備份');
}

// ---------- 事件 ----------
const flip = (a, v) => { const i = a.indexOf(v); if (i < 0) a.push(v); else a.splice(i, 1); };
const ACT = {
  resume() { location.hash = '#q'; }, home() { location.hash = '#home'; }, review() { location.hash = '#review'; }, retry: () => question(),
  all() { const p = P(); CH.forEach(([c]) => { if (c.startsWith(p.book + ' ') && !p.chs.includes(c)) p.chs.push(c); }); save(); home(); },
  none() { P().chs = []; save(); home(); },
  start() {
    const p = P(), ids = shuffle(pool().map(q => q.id)).slice(0, p.n);
    if (ids.length) begin(p.chs.length === 1 ? chName(p.chs[0]) : `${p.chs.length} 節混合`, ids);
  },
  submit, reveal, next, skip: next, self(b) { finish(b.dataset.ok === '1'); },
  fav(b) { const id = b.dataset.id; if (id in db.fav) delete db.fav[id]; else db.fav[id] = Date.now(); touch(id); save(); b.outerHTML = favBtn(id); },
  redo() { begin('重做錯題', run.bad.slice()); },
  book() { begin(tab === 'wrong' ? '錯題練習' : '收藏練習', shuffle(bookIds()).slice(0, 20)); },
  export: exportDb, import() { $('#file').click(); }, ...ACC_ACT,
};
view.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  const d = b.dataset, p = P();
  if (d.act) return ACT[d.act](b);
  if (d.op) return choose(d.op);
  if (d.go) return goCh(Number(d.go));
  if (d.one) return begin('單題練習', [d.one]);
  if (d.del) { delete db[tab][d.del]; touch(d.del); save(); return review(); }
  if (d.tab) { tab = d.tab; filt = ''; return review(); }
  if (d.vol) { const cs = CH.map(([c]) => c).filter(c => c.startsWith(p.book + ' ') && chOf(c).vol === d.vol), on = cs.every(c => p.chs.includes(c)); p.chs = p.chs.filter(c => !cs.includes(c)).concat(on ? [] : cs); }
  else if (d.book) p.book = d.book;
  else if (d.type) flip(p.types, Number(d.type));
  else if (d.lv) flip(p.lv, d.lv);
  else if (d.fresh) p.fresh = d.fresh === '1';
  else if (d.n) p.n = Number(d.n);
  else return;
  save(); home();
});
view.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.ch) { flip(P().chs, t.dataset.ch); save(); const y = scrollY; home(); scrollTo(0, y); view.querySelector(`[data-ch="${t.dataset.ch}"]`).focus({ preventScroll: true }); }
  else if (t.id === 'filt') { filt = t.value; review(); }
  else if (t.id === 'file' && t.files[0]) importDb(t.files[0]);
});
addEventListener('keydown', e => {   // 電腦：A～E 或 1～5 選答，Enter 送出／下一題
  if (!me || !me.books || location.hash !== '#q' || !cur || !$('#qbar') || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = /^[1-9]$/.test(e.key) ? String.fromCharCode(64 + Number(e.key)) : e.key.toUpperCase();
  if (/^[A-J]$/.test(k)) choose(k);
  else if (e.key === 'Enter' && !e.target.closest('button,a')) { const b = $('#qbar .pri'); if (b && !b.disabled && b.dataset.act !== 'self') b.click(); }
});
function route() {
  document.body.classList.toggle('locked', !me || !me.name || !me.books);
  if (!me) return gate();
  if (!me.name) return profileForm();
  if (!me.books) return codeForm();
  const h = location.hash.slice(1) || 'home', page = { home, map, review, me: profile, q: question }[h] ? h : 'home';
  document.querySelectorAll('[data-nav]').forEach(a => a.dataset.nav === page ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  ({ home, map, review, me: profile, q: question })[page](); if (page !== 'q') scrollTo(0, 0);
}
addEventListener('hashchange', route);
(async () => {
  try {
    const [x, z] = await Promise.all(['data/index.json', 'zone/index.json'].map(u => fetch(u, { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })));
    const n = x.ch.length; CH = x.ch.concat(z.ch);
    Q = x.q.concat(z.q.map(([id, ch, ...r]) => [id, ch + n, ...r])).map(([id, ch, type, lv]) => ({ id, ch, type, lv }));
  } catch (e) { view.innerHTML = '<p class="empty">題庫載入失敗，請檢查網路後重新整理。</p>'; return; }
  CH.forEach((c, i) => byCh.set(i, []));
  for (const q of Q) { byId.set(q.id, q); byCh.get(q.ch).push(q); }
  me = fetchLocal(ACC_KEY);
  if (me) await openAccount(); else save();
  route(); if (me) pull();
})();
