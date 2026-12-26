// 錯題本與收藏資料夾（做法和口袋刷題一樣）：答錯自動收進來，連續答對 2 次移出；收藏可分資料夾，跟著帳號走。
// 錯題狀態在成績裡（at[].w），收藏在「收藏（勿改）」分頁；批改一律由伺服器做。
'use strict';
const CLEAR_AFTER = 2, FOLD_MAX = 20, FOLD_LEN = 12;   // 與 Code.gs 一致
let tab = 'wrong', fold = '', filt = '', drill = null;   // fold：正在看的資料夾（''＝全部，'#none'＝未分類）；drill：正在重做的題
const plain = s => String(s).replace(/\[\[\/?uu?\]\]/g, '');
const no = id => `第 ${num(id)} 題`, bookName = id => bookOf(id.split('-')[0]).name;
/** 錯題 → [在哪一份紀錄, 已連續答對幾次, 最近作答時間] */
function wrongs() { const o = {}; for (const t of home.at) if (t.state === '已交') for (const [id, n] of Object.entries(t.w || {})) o[id] = [t.id, n, t.end]; return o; }
function badge() { const n = home ? Object.keys(wrongs()).length : 0, b = $('#navWrong'); b.hidden = !n; b.textContent = n; }

// ---------- 收藏（先改畫面，再依序存到伺服器） ----------
let favQ = Promise.resolve();
function favOp(op) {
  const q = fav.q;
  if (op.op === 'put') { q[op.id] = [q[op.id] ? q[op.id][0] : Date.now(), op.fold || '']; if (op.fold && !fav.f.includes(op.fold)) fav.f.push(op.fold); }
  if (op.op === 'del') delete q[op.id];
  if (op.op === 'add' && !fav.f.includes(op.fold)) fav.f.push(op.fold);
  if (op.op === 'move') { for (const k in q) if (q[k][1] === op.fold) q[k][1] = op.to; fav.f = [...new Set(fav.f.map(x => x === op.fold ? op.to : x).filter(Boolean))]; }   // 改名；to 空白＝刪除資料夾，題目留在未分類
  favQ = favQ.then(() => api('fav', op)).catch(e => { if (e.code === 'auth' || e.code === 'banned') return signOut(e.message); home = null; toast('收藏沒存到：' + e.message); });
}
const cleanFold = s => s.replace(/[\s<>"'\\]+/g, ' ').replace(/^[ =+\-@#]+/, '').trim().slice(0, FOLD_LEN).trim();
const foldSel = id => `<select class="fsel" data-fold="${esc(id)}" aria-label="收藏資料夾"><option value="">未分類</option>${fav.f.map(f => `<option ${fav.q[id][1] === f ? 'selected' : ''}>${esc(f)}</option>`).join('')}<option value="#new">＋ 新資料夾</option></select>`;
const foldForm = (act, id, v = '') => `<form class="ff" data-ff="${act}" data-id="${esc(id)}"><input maxlength="${FOLD_LEN}" value="${esc(v)}" placeholder="資料夾名稱" aria-label="資料夾名稱" autocomplete="off"><button class="btn sm">確定</button></form>`;
const favBox = id => `<span class="favbox">${fav.q[id] ? foldSel(id) : ''}<button class="fav" data-act="fav" data-id="${esc(id)}" aria-pressed="${!!fav.q[id]}">${fav.q[id] ? '★ 已收藏' : '☆ 收藏'}</button></span>`;

// ---------- 錯題本頁 ----------
const nIn = f => Object.values(fav.q).filter(v => !f || (v[1] || '#none') === f).length;
function bookIds() {
  const w = wrongs(), ids = tab === 'wrong' ? Object.keys(w).sort((a, b) => a < b ? -1 : 1) : Object.keys(fav.q).filter(id => !fold || (fav.q[id][1] || '#none') === fold).sort((a, b) => fav.q[b][0] - fav.q[a][0]);
  return ids.filter(id => qLv(id) && (!filt || id.startsWith(filt + '-')) && isOpen(id.split('-')[0]));
}
const answered = id => progress(id.split('-')[0], home.at).from[id];
function reviewView() {
  if (fold && fold !== '#none' && !fav.f.includes(fold)) fold = '';
  const ids = bookIds(), can = ids.filter(answered), w = wrongs();
  view.innerHTML = `<h1>錯題本</h1><p class="lede">答錯的題會自動收進來，連續答對 ${CLEAR_AFTER} 次就移出。</p>
    <section class="card"><div class="chips" style="margin-bottom:12px">${chips('tab', [['wrong', `錯題 ${Object.keys(w).length}`], ['fav', `收藏 ${nIn('')}`]], v => v === tab)}</div>
    ${tab === 'fav' ? `<div class="folds"><div class="chips vols">${chips('foldtab', [['', `全部 ${nIn('')}`], ['#none', `未分類 ${nIn('#none')}`], ...fav.f.map(f => [f, `${f} ${nIn(f)}`])], v => v === fold)}<button class="chip add" data-act="foldNew">＋ 新資料夾</button></div>
      ${fold && fold !== '#none' ? '<button class="link" data-act="foldRename">改名</button>　<button class="link" data-act="foldDel">刪除這個資料夾</button>' : ''}<div id="ffbox"></div></div>` : ''}
    <div class="tools"><select id="filt" class="fsel" style="max-width:100%" aria-label="篩選冊別"><option value="">全部冊別</option>${books.books.map(b => `<option value="${esc(b.code)}" ${b.code === filt ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}</select>
      ${can.length ? `<button class="btn pri sm" data-act="drill">${tab === 'wrong' ? '重做' : '練'}這 ${Math.min(can.length, 20)} 題</button>` : ''}</div>
    <div id="bookList">${ids.length ? '<p class="empty">載入中…</p>' : `<p class="empty">${tab === 'wrong' ? '目前沒有錯題。' : fold ? '這個資料夾還沒有題目。' : '還沒有收藏題目。作答或看詳解時按「☆ 收藏」就會出現在這裡。'}</p>`}</div></section>`;
  if (ids.length) list(ids);
}
const keys = {};   // 題目金鑰
async function needKeys(ids) { const miss = ids.filter(id => !keys[id]); if (miss.length) Object.assign(keys, (await api('keys', { ids: miss })).keys); }
async function list(ids) {
  const el = $('#bookList'), w = wrongs(), part = ids.slice(0, 50); let qs;
  try { await needKeys(part); qs = await Promise.all(part.map(id => unseal(id, 'q', keys[id]))); } catch (e) { if (e.code === 'auth' || e.code === 'banned') return signOut(e.message); el.innerHTML = `<p class="empty">${esc(e.message)}</p>`; return; }
  if (!el.isConnected) return;
  el.innerHTML = qs.map((q, i) => { const id = part[i], head = q.crop ? q.head : q.stem.find(s => s.trim()) || (q.group && q.group.stem[0]) || '（圖題）';
    return `<div class="item"><button data-act="${answered(id) ? 'one' : 'goto'}" data-id="${id}"><span class="t">${esc(plain(head))}</span><small>${no(id)}　${esc(q.type)}　${esc(bookName(id))}${tab === 'wrong' && w[id][1] ? '　再對 1 次就移出' : ''}${answered(id) ? '' : '　還沒寫'}</small></button>${tab === 'fav' ? foldSel(id) + `<button class="btn sm" data-act="favDel" data-id="${id}" aria-label="移除第 ${num(id)} 題">移除</button>` : ''}</div>`; }).join('') + (ids.length > part.length ? `<p class="hint">只列前 ${part.length} 題，共 ${ids.length} 題。</p>` : '');
}

// ---------- 重做：一題一題批改，不影響原本的正確率 ----------
const shuffle = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
function begin(ids) { drill = { ids, i: 0, ok: 0 }; if (location.hash === '#drill') drillView(); else location.hash = '#drill'; }
function redoList() {   // 從刷題總覽帶過來的錯題
  const ids = LINK.redo.take().filter(id => qLv(id) && isOpen(id.split('-')[0]) && answered(id));
  history.replaceState(null, '', ids.length ? '#drill' : '#review'); if (!ids.length) return route();
  drill = { ids, i: 0, ok: 0, start: true }; drillView();
}
async function drillView() {
  if (!drill) { location.hash = '#review'; return; }
  const D = drill, id = D.ids[D.i]; D.p = []; D.res = null; D.q = null;
  if (!id) { view.innerHTML = `<h1>做完了</h1><p class="lede">${D.ids.length} 題答對 ${D.ok} 題。</p><div class="tools"><button class="btn pri" data-act="review">${D.start ? '回口袋系列' : '回錯題本'}</button></div>`; return; }
  view.innerHTML = '<p class="empty">載入題目中…</p>';
  let q; try { await needKeys([id]); q = await unseal(id, 'q', keys[id]); } catch (e) { return fail(e); }
  if (drill !== D || D.ids[D.i] !== id || location.hash !== '#drill') return;
  D.q = q; D.ops = order(q, id, Math.floor(Math.random() * 1e9) + 1);
  view.innerHTML = `<div class="qmeta"><span>重做 ${D.i + 1}／${D.ids.length}</span></div><article class="card test" style="${esc(mark())}"><div class="qmeta"><b class="qn">${no(id)}</b><b>${esc(q.type)}</b>${favBox(id)}</div><div id="dq"></div><p id="dmsg" class="hint" role="status" style="margin:12px 0 0"></p><div id="dres"></div></article><div class="bar" id="qbar"></div>`;
  drillDraw(); scrollTo(0, 0);
}
function drillDraw() {
  const { q, ops, p, res } = drill;
  $('#dq').innerHTML = qHtml(q, res ? q.options : ops, { relabel: q.mix && !res, pressed: k => p.includes(k), mark: res && (k => { const m = p.includes(k), a = res.ans.includes(k); return { cls: a ? 'ok' : m ? 'no' : '', note: a ? (m ? '選對' : '正解') : m ? '不該選' : '' }; }) });
  showImages($('#dq'), q.pic);
  $('#qbar').innerHTML = `<button class="btn" data-act="review">結束</button><span class="grow"></span>${res ? `<button class="btn pri" data-act="drillNext">${drill.i + 1 < drill.ids.length ? '下一題' : '看結果'}</button>` : `<button class="btn pri" data-act="drillSend" ${p.length ? '' : 'disabled'}>送出</button>`}`;
}
function drillPick(k) {
  const D = drill; if (!D.q || D.res || D.busy) return;
  D.p = D.q.type === '單選' ? [k] : D.p.includes(k) ? D.p.filter(x => x !== k) : D.p.concat(k);
  view.querySelectorAll('.op').forEach(b => b.setAttribute('aria-pressed', D.p.includes(b.dataset.op))); $('[data-act=drillSend]').disabled = !D.p.length;
}
async function drillSend(b) {
  const D = drill, id = D.ids[D.i]; b.disabled = true; D.busy = true; $('#dmsg').textContent = '批改中…';
  try {
    const o = await api('fix', { id: answered(id), q: id, p: D.p.join('') }), s = await unseal(id, 's', o.sol);
    D.busy = false; if (drill !== D || !$('#dres')) return;
    noteFix(answered(id), id, o); D.res = o; if (o.right) D.ok++; $('#dmsg').textContent = ''; drillDraw();
    $('#dres').innerHTML = `<div class="res sol"><p class="verdict ${o.right ? 'ok' : 'no'}">${o.right ? '答對了' : '答錯了'}，答案 ${esc(o.ans)}${o.right && o.out ? '，移出錯題本' : o.right && o.w < CLEAR_AFTER ? '，再對 1 次就移出錯題本' : ''}</p>${solHtml(s)}</div>`; showImages($('#dres'), s.pic);
  } catch (e) { D.busy = false; if (e.code === 'auth' || e.code === 'banned') return signOut(e.message); if (!$('#dmsg')) return; b.disabled = false; $('#dmsg').textContent = e.message; }
}
/** 批改後把手上的進度一起改掉，不必整份重抓 */
function noteFix(at, id, o) {
  results.delete(at); const h = home && home.at.find(a => a.id === at); if (!h) return;
  if (o.w < CLEAR_AFTER) h.w[id] = o.w; else delete h.w[id];
  if (o.right && !h.q[id]) h.q[id] = 1; badge();
}

Object.assign(ACT, {
  review: () => { if (drill && drill.start) { location.href = '../start/#wrong'; return; } drill = null; if (location.hash === '#review') reviewView(); else location.hash = '#review'; },
  one: b => begin([b.dataset.id]), drill: () => begin((tab === 'wrong' ? x => x : shuffle)(bookIds().filter(answered)).slice(0, 20)), drillSend, drillNext: () => { drill.i++; drillView(); },
  fav: b => { const id = b.dataset.id; favOp(fav.q[id] ? { op: 'del', id } : { op: 'put', id, fold: '' }); b.closest('.favbox').outerHTML = favBox(id); },
  favDel: b => { favOp({ op: 'del', id: b.dataset.id }); reviewView(); },
  foldNew: () => { $('#ffbox').innerHTML = foldForm('add', ''); $('#ffbox input').focus(); },
  foldRename: () => { $('#ffbox').innerHTML = foldForm('rename', '', fold); $('#ffbox input').select(); },
  foldDel: b => {   // 按兩次才刪；題目留在收藏的「未分類」
    if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = '再按一次確定刪除（題目會移到未分類）'; return; }
    favOp({ op: 'move', fold, to: '' }); fold = ''; reviewView();
  },
});
document.addEventListener('click', e => {
  const d = (e.target.closest('button') || { dataset: {} }).dataset;
  if (d.tab) { tab = d.tab; reviewView(); } else if (d.foldtab != null) { fold = d.foldtab; reviewView(); }
});
document.addEventListener('change', e => {
  const t = e.target, id = t.dataset.fold;
  if (t.id === 'filt') { filt = t.value; reviewView(); }
  if (!id) return;
  if (t.value === '#new') { t.outerHTML = foldForm('put', id); view.querySelector(`.ff[data-id="${id}"] input`).focus(); return; }
  favOp({ op: 'put', id, fold: t.value }); toast(t.value ? `已放進「${t.value}」` : '已移到未分類'); if (location.hash === '#review') reviewView();
});
document.addEventListener('submit', e => {
  const f = e.target; if (!f.dataset.ff) return;
  e.preventDefault(); const act = f.dataset.ff, id = f.dataset.id, name = cleanFold(f.querySelector('input').value);
  if (!name) return toast('請輸入資料夾名稱');
  if (!fav.f.includes(name) && act !== 'rename' && fav.f.length >= FOLD_MAX) return toast(`最多 ${FOLD_MAX} 個資料夾`);
  if (act === 'put') favOp({ op: 'put', id, fold: name }); else if (act === 'add') favOp({ op: 'add', fold: name }); else if (name !== fold) favOp({ op: 'move', fold, to: name });
  if (act !== 'put') fold = name;
  toast(act === 'put' ? `已放進「${name}」` : act === 'add' ? '已新增資料夾' : '已改名');
  const box = f.closest('.favbox'); if (box) box.outerHTML = favBox(id); else reviewView();
});
