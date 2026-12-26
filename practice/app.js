// 學生練習版：選章節 → 作答 → 詳解；錯題本、收藏與進度跟著學生帳號（登入與雲端同步在 account.js）
// 題目顯示沿用出題系統的 render.js（questionHtml／blocks／imgsHtml）、chapters.js（章節名稱）
'use strict';
const $ = s => document.querySelector(s);
const view = $('#view');
const KEY = 'chemPractice.v1';
const TYPE = ['單選', '多選', '非選'];
const LEVELS = { 易: [1, 2], 中: [3], 難: [4, 5] };
const ZONES = { 化奧: '化奧初選', 學測模: '學測模考', 分科模: '分科模考' };   // 加密題庫（zone/，tools/build_zones.py 產生），三區都按年份一份一份選（Eason 2026-12-25），代碼寫成「學測模 113-全模E3」「化奧 2026-初選」
const YEAR = b => b === '化奧' ? ' 年' : ' 學年';
const ALL_BOOKS = [...BOOKS, ...Object.keys(ZONES)];
const CLEAR_AFTER = 2;   // 錯題連續答對幾次就移出錯題本

let Q = [];                    // 索引：{id, ch, type, lv}
let CH = [];                   // [章節代碼, 檔名]
const byId = new Map(), byCh = new Map(), loaded = new Map();
let run = null;                // 目前這一回：{name, ids, i, log: {id: 對錯}, clock: 計時（沒開就沒有）}
let picked = new Set(), graded = false;

// ---------- 紀錄 ----------
// log[id] = [作答次數, 答對次數, 最近一次對錯, 最近時間]；wrong[id] = 在錯題本內已連續答對幾次；fav[id] = 收藏時間；fold[id] = 收藏資料夾；x[id] = [最近把握度（−1＝沒選）, 累計秒數, 錯因（−1＝沒標）, 能力編號]；t[id] = 最近修改時間（多台裝置合併用）
// 資料夾清單存在假題號 FOLD 底下（fold[FOLD]＝JSON 陣列），跟題目紀錄一起同步，空資料夾才不會不見
const FOLD = '#資料夾', known = id => byId.has(id) || id === FOLD;
const blank = () => ({ log: {}, wrong: {}, fav: {}, fold: {}, x: {}, t: {}, pick: null });
let db = blank();
const clean = d => {
  const o = blank();
  for (const k of ['log', 'wrong', 'fav', 'fold', 'x', 't']) for (const id in (d && d[k]) || {}) if (known(id)) o[k][id] = d[k][id];
  if (d && d.pick) o.pick = d.pick;
  return o;
};
function save() {
  if (me && (!store(dbKey(), db) || !keepDirtyOk())) toast('這個瀏覽器無法儲存紀錄（可能是無痕模式），請保持連線讓紀錄上傳');
  const n = Object.keys(db.wrong).length;
  $('#navWrong').textContent = n; $('#navWrong').hidden = !n;
}
const keepDirtyOk = () => store(dbKey() + ':dirty', [...dirty]);
function record(id, ok, conf = -1, sec = 0) {
  const old = db.x[id] || [-1, 0, -1, ''];
  db.x[id] = [conf, Math.min(99999, old[1] + sec), old[2], cur && cur.id === id ? abilityOf(cur, CH[byId.get(id).ch][0]) : old[3]];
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
// 題庫裡的 [[u]]…[[/u]] 是底線、[[uu]]…[[/uu]] 是雙底線；畫面轉成 <u>，純文字的地方拿掉
const uline = h => h.replace(/\[\[(\/?)(uu?)\]\]/g, (m, end, k) => end ? '</u>' : k === 'uu' ? '<u class="d">' : '<u>');
const plain = s => String(s).replace(/\[\[\/?uu?\]\]/g, '');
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
const isPaper = c => !!ZONES[c.split(' ')[0]];
const paperOf = c => { const [b, t] = c.split(' '), i = t.indexOf('-'); return { b, y: t.slice(0, i), name: t.slice(i + 1) }; };
const chName = c => { if (isPaper(c)) { const p = paperOf(c); return `${ZONES[p.b]}｜${p.y} ${p.name}`; } return chapterName(c); };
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
  p.clock = p.clock || 'off'; p.mins = p.mins || 30; p.pclock = p.pclock || 'down'; p.per = p.per || 2; p.yr = p.yr || {}; p.mix = p.mix || null;   // 章節：計時方式（預設不計時）、倒數分鐘；整份考卷：計時方式（預設倒數）、每題幾分鐘、年份；易中難各幾題
  if (me && me.books) { if (!me.books.includes(p.book)) p.book = me.books[0]; p.chs = p.chs.filter(c => isOpen(c) && !isPaper(c)); }
  return p;
};
function pool() {
  const p = P(), lv = p.mix ? [] : p.lv.flatMap(k => LEVELS[k]);
  return Q.filter(q => p.chs.includes(CH[q.ch][0]) && p.types.includes(q.type) && (!lv.length || lv.includes(q.lv)) && !(p.fresh && db.log[q.id]));
}
const LV = Object.keys(LEVELS), lvIn = (qs, k) => qs.filter(q => LEVELS[k].includes(q.lv));
const mixTotal = () => { const qs = pool(); return LV.reduce((n, k, i) => n + Math.min(P().mix[i], lvIn(qs, k).length), 0); };
const numBox = (key, max, label, unit) => `<label class="num"><input type="number" inputmode="decimal" min="1" max="${max}" step="${max < 100 ? 0.5 : 1}" data-num="${key}" value="${P()[key]}" aria-label="${label}"> ${unit}</label>`;
const clockRow = paper => {   // 整份考卷和章節練習分開記（Eason 2026-12-25：章節先求觀念，整份練配速）
  const v = P()[paper ? 'pclock' : 'clock'], hint = { off: paper ? '想練配速，建議用倒數。' : '', up: '看自己平均一題花多久。', down: paper ? '時間照題數算，時間到會直接看結果。' : '時間到會直接看結果。' }[v];
  return `<div class="row"><span>計時</span><div><div class="chips">${chips(paper ? 'pclock' : 'clock', [['off', '不計時'], ['up', '計時'], ['down', '倒數']], x => x === v)}${v !== 'down' ? '' : paper ? numBox('per', 10, '每題幾分鐘', '分鐘／題') : numBox('mins', 300, '倒數分鐘', '分鐘')}</div>${hint || v !== 'off' ? `<p class="hint">${hint}${v === 'off' ? '' : '看詳解和離開題目頁時會暫停。'}</p>` : ''}</div></div>`;
};
const paperMins = n => Math.max(1, Math.round(n * P().per));
function barText() {
  const p = P(), c = pool().length;
  if (!p.chs.length) return '先勾選至少一節';
  if (!p.mix) return `已選 ${p.chs.length} 節，符合條件 ${c.toLocaleString()} 題`;
  const want = p.mix.reduce((a, b) => a + b, 0), got = mixTotal();
  return `已選 ${p.chs.length} 節，會出 ${got} 題` + (got < want ? `（題目不夠，少 ${want - got} 題）` : '');
}
function showBar() { $('#pickbar .grow').textContent = barText(); $('#pickbar .btn').disabled = !(P().mix ? mixTotal() : pool().length); }
function papersHtml(b) {   // 加密題庫：選年份 → 一份一份列出來；每年只有一份的（化奧）直接全部列出
  const p = P(), all = CH.map(([c], i) => ({ c, i, ...(isPaper(c) ? paperOf(c) : {}) })).filter(x => x.b === b), yrs = [...new Set(all.map(x => x.y))], y = yrs.includes(p.yr[b]) ? p.yr[b] : yrs[0], one = yrs.length === all.length;
  return `<section class="card"><h2>${ZONES[b]}　選年份</h2>${clockRow(true)}${one ? '' : `<div class="chips vols">${chips('yr', yrs.map(v => [v, v + YEAR(b)]), v => v === y)}</div>`}
    ${all.filter(x => one || x.y === y).map(x => {
    const s = chStat(x.i), part = s.done && s.done < s.total;
    return `<div class="paper"><span><b>${esc(x.y)} ${esc(x.name)}</b><small>${s.total} 題${p.pclock === 'down' ? `，${part ? '剩下的' : ''}倒數 <span data-pm="${part ? s.total - s.done : s.total}">${paperMins(part ? s.total - s.done : s.total)}</span> 分鐘` : ''}${s.done ? `，做過 ${s.done} 題，答對率 ${pct(s.ok, s.n)}%` : ''}</small></span>${part ? `<button class="btn sm" data-paper="${x.i}" data-all="1">重做</button>` : ''}<button class="btn ${s.done === s.total ? '' : 'pri '}sm" data-paper="${x.i}" ${part ? '' : 'data-all="1"'}>${part ? '接著做' : s.done ? '重做' : '開始'}</button></div>`;
  }).join('')}</section>`;
}
function goPaper(i, all) {   // 照原卷題序；接著做＝只出還沒做過的
  const qs = byCh.get(i).filter(q => all || !db.log[q.id]);
  if (qs.length) begin(chName(CH[i][0]).split('｜')[1], qs.map(q => q.id), P().pclock, paperMins(qs.length));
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
  }).join('')}</div>`;
  if (ZONES[p.book]) { view.innerHTML = h + papersHtml(p.book) + threeStats(); if (newBook) playOpen(); return; }
  h += `<section class="card"><h2>${bookName(p.book)}　章節</h2>`;
  h += '<div class="secs">';
  let last = '';
  CH.forEach(([c], i) => {
    const [b, s] = c.split(' ');
    if (b !== p.book) return;
    if (s[0] !== last) { last = s[0]; h += `<h3>第 ${s[0]} 章　${esc(CHAP[b][s[0]])}</h3>`; }
    h += `<label class="sec"><input type="checkbox" data-ch="${esc(c)}" ${p.chs.includes(c) ? 'checked' : ''}><span>${esc(s)} ${esc(SEC[b][s])}</span><i>${byCh.get(i).length}</i></label>`;
  });
  h += `</div><button class="link" data-act="all">全選這一冊</button>　<button class="link" data-act="none">清除全部章節</button></section>
  <section class="card"><h2>條件</h2>
    <div class="row"><span>題型</span><div class="chips">${chips('type', TYPE.map((t, i) => [i, i === 2 ? '非選（自行對答案）' : t]), v => p.types.includes(v))}</div></div>
    ${p.mix ? '' : `<div class="row"><span>難度</span><div class="chips">${chips('lv', LV.map(k => [k, k]), v => p.lv.includes(v))}</div></div>`}
    <div class="row"><span>範圍</span><div class="chips">${chips('fresh', [[1, '只出沒做過的'], [0, '全部都出']], v => !!v === p.fresh)}</div></div>
    <div class="row"><span>題數</span><div class="chips">${chips('n', [5, 10, 20, 40].map(n => [n, n + ' 題']).concat([['mix', '易中難各幾題']]), v => p.mix ? v === 'mix' : v === p.n)}</div></div>
    ${p.mix ? `<div class="row"><span>各幾題</span><div class="mix">${LV.map((k, i) => `<label class="num">${k} <input type="number" inputmode="numeric" min="0" max="100" data-mix="${i}" value="${p.mix[i]}" aria-label="${k}的題數"> <small>共 ${lvIn(pool(), k).length.toLocaleString()} 題</small></label>`).join('')}</div></div>` : ''}
    ${clockRow()}
  </section>${threeStats()}
  <div class="bar" id="pickbar"><span class="grow"></span><button class="btn pri" data-act="start">開始練習</button></div>`;
  view.innerHTML = h; showBar(); if (newBook) playOpen();
}
function begin(name, ids, mode = 'off', mins = P().mins) {
  run = { name, ids, i: 0, log: {} };
  if (mode !== 'off') run.clock = { limit: mode === 'down' ? mins * 60000 : 0, used: 0, from: 0 };
  if (location.hash === '#q') question(); else location.hash = '#q';
}

// ---------- 計時 ----------
// used＝已累計的毫秒，from＝這一段從幾點開始（0＝暫停）。用時鐘相減，手機鎖螢幕或切到別的 App 也照算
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

// ---------- 作答 ----------
let cur = null, conf = -1;   // conf：這題選的把握度
const watch = { ms: 0, from: 0 };   // 這一題花的時間；切到別的畫面就暫停，最多算 20 分鐘
function watchOn(on) { if (watch.from) { watch.ms += Date.now() - watch.from; watch.from = 0; } if (on) watch.from = Date.now(); }
document.addEventListener('visibilitychange', () => { if (watch.from || (!document.hidden && cur && !graded && location.hash === '#q')) watchOn(!document.hidden); });
async function question() {
  if (!run) { location.hash = '#home'; return; }
  if (run.i >= run.ids.length) return summary();
  $('.hop').hidden = true;   // 作答中不放切換，免得誤觸離開
  const id = run.ids[run.i], meta = byId.get(id);
  view.innerHTML = '<p class="empty">載入題目中…</p>';
  let q;
  try { q = await getQ(id); }
  catch (e) { view.innerHTML = '<p class="empty">題目載入失敗，請檢查網路。<br><br><button class="btn" data-act="retry">再試一次</button></p>'; return; }
  if (location.hash !== '#q' || run.ids[run.i] !== id) return;   // 載入途中已離開或換題
  cur = q; picked = new Set(); graded = false; conf = -1; watch.ms = watch.from = 0;
  const [code] = CH[meta.ch], imgs = q.images || [];
  const r = { q: { ...q, options: [] }, dir: 'img', tag: id, tg: q.type };
  let h = `<div class="qmeta"><span>第 ${run.i + 1}／${run.ids.length} 題</span><span>${esc(run.name)}</span>${run.clock ? '<b id="clock" role="timer" aria-live="off"></b>' : ''}</div><div class="prog"><b style="width:${pct(run.i, run.ids.length)}%"></b></div>
    <article class="card"><div class="qmeta"><b>${esc(q.type)}</b><span>${esc(chName(code))}</span><span>${esc(id)}</span>${favBox(id)}</div>
    <div class="stem">${uline(groupHtml(r, {}) + questionHtml(r, null, { tag: false }))}</div>`;
  if (q.options) {
    const bare = imgs.some(i => i.hide_options || i.allopts || i.site === 'options') || q.options.every(o => !o[1]) || q.options.filter(o => /^(見|如)圖/.test(o[1])).length > 1;
    const small = imgs.filter(i => i.opt);
    h += `<div class="ops${bare && !small.length ? ' letters' : ''}">` + q.options.map(([k, t]) => `<button class="op" data-op="${k}" aria-pressed="false" aria-label="選項 ${k}${bare ? '' : ' ' + esc(plain(t))}"><span class="k">${k}</span>${bare ? '' : `<span>${uline(esc(t))}</span>`}${small.filter(i => i.opt === k).map(i => optImgHtml('img', i)).join('')}<em></em></button>`).join('') + '</div>';
  }
  h += `<div class="conf" id="conf" hidden></div><div id="res"></div></article><div class="bar" id="qbar"></div>`;
  view.innerHTML = h; showImages(view); bar(); clock(true); watchOn(!document.hidden); scrollTo(0, 0);
}
// ---------- 收藏資料夾 ----------
const FOLD_MAX = 20, FOLD_LEN = 12;
function folders() {   // 清單＋題目上有寫、清單卻沒有的（兩台裝置同時改時會發生）
  let a = []; try { a = JSON.parse(db.fold[FOLD] || '[]'); } catch (e) { /* 壞掉就當空的 */ }
  return [...new Set(a.concat(Object.keys(db.fav).map(id => db.fold[id]).filter(Boolean)))];
}
function setFolders(a) { db.fold[FOLD] = JSON.stringify(a); touch(FOLD); }
function setFold(id, name) { if (name) db.fold[id] = name; else delete db.fold[id]; touch(id); }
function addFolder(raw) {   // 回傳資料夾名稱；不能用就提示並回傳空字串
  const name = raw.replace(/[\s<>"'\\]+/g, ' ').trim().slice(0, FOLD_LEN), a = folders();
  if (!name) { toast('請輸入資料夾名稱'); return ''; }
  if (!a.includes(name)) { if (a.length >= FOLD_MAX) { toast(`最多 ${FOLD_MAX} 個資料夾`); return ''; } setFolders([...a, name]); }
  return name;
}
const foldSel = id => `<select class="fsel" data-fold="${esc(id)}" aria-label="收藏資料夾"><option value="">未分類</option>${folders().map(f => `<option ${db.fold[id] === f ? 'selected' : ''}>${esc(f)}</option>`).join('')}<option value="#new">＋ 新資料夾</option></select>`;
const foldForm = (act, id, v = '') => `<form class="ff" data-ff="${act}" data-id="${esc(id)}"><input maxlength="${FOLD_LEN}" value="${esc(v)}" placeholder="資料夾名稱" aria-label="資料夾名稱" autocomplete="off"><button class="btn sm">確定</button></form>`;
const favBtn = id => `<button class="fav" data-act="fav" data-id="${esc(id)}" aria-pressed="${id in db.fav}">${id in db.fav ? '★ 已收藏' : '☆ 收藏'}</button>`;
const favBox = id => `<span class="favbox">${id in db.fav ? foldSel(id) : ''}${favBtn(id)}</span>`;
function bar() {
  const b = $('#qbar'), lastQ = run.i === run.ids.length - 1;
  const next = `<button class="btn pri" data-act="next">${lastQ ? '看結果' : '下一題'}</button>`;
  if (graded) b.innerHTML = '<span class="grow"></span>' + next;
  else if (cur.options) b.innerHTML = `<span class="grow">${picked.size && conf < 0 ? '先選把握度' : cur.type === '多選' ? '多選題，可選一個以上' : ''}</span><button class="btn" data-act="skip">跳過</button><button class="btn pri" data-act="submit" ${picked.size && conf >= 0 ? '' : 'disabled'}>送出答案</button>`;
  else if ($('#res').innerHTML) b.innerHTML = '<span class="grow">你答對了嗎？</span><button class="btn" data-act="self" data-ok="0">答錯</button><button class="btn pri" data-act="self" data-ok="1">答對</button>';
  else b.innerHTML = '<span class="grow">先在紙上寫完再看答案</span><button class="btn" data-act="skip">跳過</button><button class="btn pri" data-act="reveal">看答案</button>';
}
function solHtml(o) {
  return uline(o.solution.length ? blocks(o.solution).join('') : '') + imgsHtml('img', o.answer_images || [], false);
}
function choose(k) {
  if (graded || !cur || !cur.options || !cur.options.some(o => o[0] === k)) return;
  if (cur.type === '單選') picked = new Set([k]); else if (!picked.delete(k)) picked.add(k);
  view.querySelectorAll('.op').forEach(b => b.setAttribute('aria-pressed', picked.has(b.dataset.op)));
  showConf(); bar();
}
function showConf() { const c = $('#conf'); c.hidden = !picked.size; if (!picked.size) conf = -1; c.innerHTML = picked.size ? confHtml(conf) : ''; }
function submit() {
  if (graded || !picked.size || conf < 0) return;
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
  graded = true; run.log[cur.id] = ok; clock(false); watchOn(false); $('#conf').hidden = true;
  const left = record(cur.id, ok, conf, Math.min(1200, Math.round(watch.ms / 1000)));
  if (!ok) $('#res .verdict').insertAdjacentHTML('afterend', whyHtml(db.x[cur.id][2]));
  if (!ok) toast('已收進錯題本'); else if (left) toast(`連續答對 ${CLEAR_AFTER} 次，移出錯題本`);
  bar();
}
function next() { run.i++; question(); }
async function summary() {
  sync(); clock(false); $('.hop').hidden = false;
  const c = run.clock, ids = Object.keys(run.log), ok = ids.filter(i => run.log[i]).length, bad = ids.filter(i => !run.log[i]);
  view.innerHTML = `<h1>${c && c.up ? '時間到，' : ''}${ids.length ? `答對 ${ok}／${ids.length} 題` : '這一回沒有作答'}</h1><p class="lede">${esc(run.name)}${ids.length ? `，正確率 ${pct(ok, ids.length)}%` : ''}${run.ids.length > ids.length ? `，沒作答 ${run.ids.length - ids.length} 題` : ''}${c ? `，作答時間 ${mmss(c.limit ? Math.min(c.used, c.limit) : c.used)}${ids.length ? `，平均每題 ${Math.round(c.used / ids.length / 1000)} 秒` : ''}` : ''}</p>
    ${bad.length ? `<section class="card"><h2>這回答錯的題</h2><div id="badList"></div></section>` : ''}
    <div class="tools">${bad.length ? '<button class="btn pri" data-act="redo">重做答錯的題</button>' : ''}${run.start ? '<button class="btn pri" data-act="start0">回口袋系列</button>' : ''}<button class="btn" data-act="home">回去選題</button><button class="btn" data-act="review">看錯題本</button></div>`;
  if (bad.length) { run.bad = bad; await list($('#badList'), bad); }
}

// ---------- 章節進度 ----------
function map() {
  let h = '<h1>章節進度</h1><p class="lede">點任一節直接練 10 題。做滿 5 題後，正確率低於 60% 會標紅。</p>';
  for (const b of me.books) {
    h += `<section class="card"><h2>${esc(ZONES[b] || BOOK_FULL[b])}</h2>`;
    if (ZONES[b]) { h += mapPapers(b) + '</section>'; continue; }
    CH.forEach(([c], i) => {
      const [v, sec] = c.split(' '); if (v !== b) return;
      const s = chStat(i), a = pct(s.ok, s.n);
      h += `<button class="mrow" data-go="${i}"><span>${esc(sec)} ${esc(SEC[b][sec])}</span><div class="prog"><b style="width:${pct(s.done, s.total)}%"></b></div><span>${s.done}／${s.total}</span><span class="${s.n >= 5 && a < 60 ? 'weak' : ''}">${s.n ? a + '%' : '未練習'}</span></button>`;
    });
    h += '</section>';
  }
  view.innerHTML = h;
}
function mapPapers(b) {   // 模考按年份收合，點一份就接著做
  const by = new Map(); CH.forEach(([c], i) => { if (c.startsWith(b + ' ')) { const p = paperOf(c); by.set(p.y, [...(by.get(p.y) || []), [p.name, chStat(i), i]]); } });
  const rows = ([y, a]) => a.map(([name, s, i]) => { const v = pct(s.ok, s.n); return `<button class="mrow" data-paper="${i}" ${s.done === s.total ? 'data-all="1"' : ''}><span>${esc(y)} ${esc(name)}</span><div class="prog"><b style="width:${pct(s.done, s.total)}%"></b></div><span>${s.done}／${s.total}</span><span class="${s.n >= 5 && v < 60 ? 'weak' : ''}">${s.n ? v + '%' : '未練習'}</span></button>`; }).join('');
  if ([...by.values()].every(a => a.length === 1)) return [...by].map(rows).join('');   // 每年只有一份就不用收合
  return [...by].map(([y, a]) => `<details><summary>${esc(y)}${YEAR(b)}　${a.length} 份，做過 ${a.reduce((n, x) => n + x[1].done, 0)}／${a.reduce((n, x) => n + x[1].total, 0)} 題</summary>${rows([y, a])}</details>`).join('');
}
async function weak() {   // 我的弱點
  const w = await selfWeak(Object.fromEntries(Object.keys(db.log).map(id => [id, pack(id)]))); if (location.hash !== '#weak') return;
  view.innerHTML = `<h1>我的弱點</h1><p class="lede">作答 ${w.n} 次合計${w.n ? `，正確率 ${pct(w.ok, w.n)}%` : ''}。</p>${weakHtml(w, { title: '章節', name: LINK.chapterName, unit: '次' })}`;
}
const threeStats = () => { const L = Object.values(db.log); return threeHtml(L.length, streakOf(new Set(L.map(r => new Date(r[3] + 8 * 36e5).toISOString().slice(0, 10)))), Object.values(db.x).reduce((s, x) => s + x[1], 0) / 60); };
function goCh(i) {
  const all = byCh.get(i).filter(q => q.type < 2), fresh = all.filter(q => !db.log[q.id]);
  const ids = shuffle((fresh.length ? fresh : all).map(q => q.id)).slice(0, 10);
  if (ids.length) begin(chName(CH[i][0]), ids, P().clock); else toast('這一節目前只有非選題，請到「練習」勾選非選');
}

// ---------- 錯題本 ----------
let tab = 'wrong', filt = '', fold = '';   // fold：收藏正在看的資料夾（''＝全部，'#none'＝未分類）
const bookIds = () => {
  const src = db[tab], t = id => tab === 'fav' ? db.fav[id] : (db.log[id] || [])[3] || 0;
  return Object.keys(src).filter(id => canRead(id)).filter(id => tab !== 'fav' || !fold || (db.fold[id] || '#none') === fold).filter(id => !filt || CH[byId.get(id).ch][0] === filt).sort((a, b) => t(b) - t(a));
};
const statsHtml = () => {
  const L = Object.values(db.log), n = L.reduce((a, r) => a + r[0], 0), ok = L.reduce((a, r) => a + r[1], 0);
  return `<div class="stats"><div class="stat">做過<b>${L.length}</b>題</div><div class="stat">正確率<b>${n ? pct(ok, n) + '%' : '－'}</b></div><div class="stat">錯題<b>${Object.keys(db.wrong).length}</b>題</div><div class="stat">收藏<b>${Object.keys(db.fav).length}</b>題</div></div>`;
};
function review() {
  const fs = folders(), nIn = f => Object.keys(db.fav).filter(id => canRead(id) && (!f || (db.fold[id] || '#none') === f)).length;
  if (fold && fold !== '#none' && !fs.includes(fold)) fold = '';
  const chs = [...new Set(Object.keys(db[tab]).filter(canRead).map(id => byId.get(id).ch))].sort((a, b) => a - b);
  if (filt && !chs.some(i => CH[i][0] === filt)) filt = '';
  const ids = bookIds();
  view.innerHTML = `<h1>錯題本</h1><p class="lede">答錯的題會自動收進來，連續答對 ${CLEAR_AFTER} 次就移出。</p>
    ${statsHtml()}
    <section class="card"><div class="tools"><div class="chips">${chips('tab', [['wrong', '錯題'], ['fav', '收藏']], v => v === tab)}</div></div>
    ${tab === 'fav' ? `<div class="folds"><div class="chips vols">${chips('foldtab', [['', `全部 ${nIn('')}`], ['#none', `未分類 ${nIn('#none')}`], ...fs.map(f => [f, `${f} ${nIn(f)}`])], v => v === fold)}<button class="chip add" data-act="foldNew">＋ 新資料夾</button></div>
    ${fold && fold !== '#none' ? '<button class="link" data-act="foldRename">改名</button>　<button class="link" data-act="foldDel">刪除這個資料夾</button>' : ''}<div id="ffbox"></div></div>` : ''}<div class="tools">
    ${chs.length ? `<select id="filt" aria-label="篩選章節"><option value="">全部章節</option>${chs.map(i => `<option ${CH[i][0] === filt ? 'selected' : ''} value="${esc(CH[i][0])}">${esc(chName(CH[i][0]))}</option>`).join('')}</select>` : ''}
    ${ids.length ? `<button class="btn pri sm" data-act="book">練這 ${Math.min(ids.length, 20)} 題</button>` : ''}</div>
    <div id="bookList">${ids.length ? '' : `<p class="empty">${tab === 'wrong' ? '目前沒有錯題。' : fold ? '這個資料夾還沒有題目。' : '還沒有收藏題目。作答時按「☆ 收藏」就會出現在這裡。'}</p>`}</div></section>`;
  if (ids.length) list($('#bookList'), ids.slice(0, 50), true, ids.length);
}
async function list(el, ids, del, total) {
  el.innerHTML = '<p class="empty">載入中…</p>';
  let qs;
  try { qs = await Promise.all(ids.map(getQ)); } catch (e) { el.innerHTML = '<p class="empty">題目載入失敗，請檢查網路後重新整理。</p>'; return; }
  el.innerHTML = qs.map(q => {
    const head = (q.stem.find(s => s.trim()) || (q.group && q.group.stem[0]) || '（圖題）');
    return `<div class="item"><button data-one="${esc(q.id)}"><span class="t">${esc(plain(head))}</span><small>${esc(q.type)}　${esc(chName(CH[byId.get(q.id).ch][0]))}　${esc(q.id)}</small></button>${del && tab === 'fav' ? foldSel(q.id) : ''}${del ? `<button class="btn sm" data-del="${esc(q.id)}" aria-label="移除 ${esc(q.id)}">移除</button>` : ''}</div>`;
  }).join('') + (total > ids.length ? `<p class="hint">只列最近 ${ids.length} 題，共 ${total} 題。</p>` : '');
}
// ---------- 事件 ----------
const flip = (a, v) => { const i = a.indexOf(v); if (i < 0) a.push(v); else a.splice(i, 1); };
const ACT = {
  resume() { location.hash = '#q'; }, home() { location.hash = '#home'; }, review() { location.hash = '#review'; }, start0() { location.href = '../start/#wrong'; }, retry: () => question(),
  all() { const p = P(); CH.forEach(([c]) => { if (c.startsWith(p.book + ' ') && !p.chs.includes(c)) p.chs.push(c); }); save(); home(); },
  none() { P().chs = []; save(); home(); },
  start() {
    const p = P(), qs = pool(), ids = p.mix ? LV.flatMap((k, i) => shuffle(lvIn(qs, k)).slice(0, p.mix[i])).map(q => q.id) : shuffle(qs.map(q => q.id)).slice(0, p.n);   // 各幾題：由易到難
    if (ids.length) begin(p.chs.length === 1 ? chName(p.chs[0]) : `${p.chs.length} 節混合`, ids, p.clock);
  },
  submit, reveal, next, skip: next, self(b) { finish(b.dataset.ok === '1'); },
  fav(b) { const id = b.dataset.id; if (id in db.fav) { delete db.fav[id]; delete db.fold[id]; } else db.fav[id] = Date.now(); touch(id); save(); b.closest('.favbox').outerHTML = favBox(id); },
  foldNew() { $('#ffbox').innerHTML = foldForm('new', ''); $('#ffbox input').focus(); },
  foldRename() { $('#ffbox').innerHTML = foldForm('rename', '', fold); $('#ffbox input').select(); },
  foldDel(b) {   // 按兩次才刪；題目留在收藏的「未分類」
    if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = '再按一次確定刪除（題目會移到未分類）'; return; }
    const f = fold; Object.keys(db.fav).filter(id => db.fold[id] === f).forEach(id => setFold(id, '')); setFolders(folders().filter(x => x !== f)); fold = ''; save(); review();
  },
  redo() { begin('重做錯題', run.bad.slice()); },
  book() { begin(tab === 'wrong' ? '錯題練習' : '收藏練習', shuffle(bookIds()).slice(0, 20), P().clock); },
  ...ACC_ACT,
};
view.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  const d = b.dataset, p = P();
  if (d.act) return ACT[d.act](b);
  if (d.op) return choose(d.op);
  if (d.conf) { conf = +d.conf; showConf(); return bar(); }
  if (d.why) { db.x[cur.id][2] = +d.why; touch(cur.id); save(); view.querySelectorAll('[data-why]').forEach(x => x.setAttribute('aria-pressed', x === b)); return; }
  if (d.go) return goCh(Number(d.go));
  if (d.paper) return goPaper(Number(d.paper), !!d.all);
  if (d.one) return begin('單題練習', [d.one]);
  if (d.del) { delete db[tab][d.del]; if (tab === 'fav') delete db.fold[d.del]; touch(d.del); save(); return review(); }
  if (d.tab) { tab = d.tab; filt = ''; return review(); }
  if (d.foldtab !== undefined) { fold = d.foldtab; filt = ''; return review(); }
  else if (d.book) p.book = d.book;
  else if (d.type) flip(p.types, Number(d.type));
  else if (d.lv) flip(p.lv, d.lv);
  else if (d.fresh) p.fresh = d.fresh === '1';
  else if (d.n === 'mix') p.mix = p.mix || [4, 4, 2];
  else if (d.n) { p.n = Number(d.n); p.mix = null; }
  else if (d.clock) p.clock = d.clock;
  else if (d.pclock) p.pclock = d.pclock;
  else if (d.yr) p.yr[p.book] = d.yr;
  else return;
  const y = scrollY; save(); home(); scrollTo(0, y);
});
view.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.ch) { flip(P().chs, t.dataset.ch); save(); const y = scrollY; home(); scrollTo(0, y); view.querySelector(`[data-ch="${t.dataset.ch}"]`).focus({ preventScroll: true }); }
  else if (t.id === 'filt') { filt = t.value; review(); }
  else if (t.dataset.mix || t.matches('[data-num]')) num(t, true);
  else if (t.dataset.fold) {
    const id = t.dataset.fold;
    if (t.value === '#new') { t.outerHTML = foldForm('put', id); view.querySelector(`.ff[data-id="${CSS.escape(id)}"] input`).focus(); return; }
    setFold(id, t.value); save(); toast(t.value ? `已放進「${t.value}」` : '已移到未分類'); if (location.hash === '#review') review();
  }
});
function num(t, fix) {   // 題數、分鐘：打字時先記，離開欄位才把超出範圍的數字改回來
  const p = P(), st = Number(t.step) || 1, v = Math.min(Number(t.max), Math.max(Number(t.min), Math.floor(Number(t.value) / st) * st || 0));
  if (t.dataset.mix) { p.mix[Number(t.dataset.mix)] = v; showBar(); }
  else { p[t.dataset.num] = v; view.querySelectorAll('[data-pm]').forEach(e => { e.textContent = paperMins(Number(e.dataset.pm)); }); }   // 整份考卷的倒數分鐘跟著改
  if (fix) t.value = v; save();
}
view.addEventListener('input', e => { if (e.target.dataset.mix || e.target.matches('[data-num]')) num(e.target); });
view.addEventListener('submit', e => {
  const f = e.target; if (!f.dataset.ff) return;
  e.preventDefault(); const act = f.dataset.ff, id = f.dataset.id, name = addFolder(f.querySelector('input').value); if (!name) return;
  if (act === 'put') setFold(id, name);
  if (act === 'rename' && name !== fold) { const old = fold; Object.keys(db.fav).filter(x => db.fold[x] === old).forEach(x => setFold(x, name)); setFolders(folders().filter(x => x !== old)); }
  if (act !== 'put') fold = name;
  save(); toast(act === 'put' ? `已放進「${name}」` : act === 'new' ? '已新增資料夾' : '已改名');
  if (location.hash === '#q') f.closest('.favbox').outerHTML = favBox(id); else review();
});
addEventListener('keydown', e => {   // 電腦：A～E 或 1～5 選答，Enter 送出／下一題
  if (!me || !me.books || location.hash !== '#q' || !cur || !$('#qbar') || e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input,select')) return;
  const k = /^[1-9]$/.test(e.key) ? String.fromCharCode(64 + Number(e.key)) : e.key.toUpperCase();
  if (/^[A-J]$/.test(k)) choose(k);
  else if (e.key === 'Enter' && !e.target.closest('button,a')) { const b = $('#qbar .pri'); if (b && !b.disabled && b.dataset.act !== 'self') b.click(); }
});
function route() {
  document.body.classList.toggle('locked', !me || !me.name || !me.books);
  if (!me || !me.name) return LINK.go('practice/' + location.hash);
  if (!me.books) return codeForm();
  if (location.hash === '#redo') {   // 從刷題總覽帶過來的錯題
    const ids = LINK.redo.take().filter(id => byId.has(id) && canRead(id)); history.replaceState(null, '', ids.length ? '#q' : '#review');
    if (ids.length) { begin('重做錯題', ids); run.start = true; }
    return route();
  }
  const h = location.hash.slice(1) || 'home', page = { home, map, review, weak, me: profile, q: question }[h] ? h : 'home';
  if (page !== 'q') { clock(false); watchOn(false); } $('.hop').hidden = false;
  document.querySelectorAll('[data-nav]').forEach(a => a.dataset.nav === page ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  ({ home, map, review, weak, me: profile, q: question })[page](); if (page !== 'q') scrollTo(0, 0);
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
  route(); if (me && me.name) pull();
})();
