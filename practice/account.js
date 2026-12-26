// 學生帳號與雲端同步：紀錄存到老師的試算表（backend/Code.gs）；登入和填資料在 ../start/
// 作答時先存這台裝置，再每 5 題、離開頁面或換回來時上傳；斷線時照樣能練，連上後補傳。
'use strict';
const ACC_KEY = 'chemPractice.account', SYNC_EVERY = 5;
let me = null;                 // {session, email, name, school, grade, open, term, books}
let dirty = new Set(), syncing = null, syncErr = '', syncT = 0;
const dbKey = () => KEY + ':' + me.email;

async function api(action, data = {}) {
  let r;
  try { r = await (await fetch(PRACTICE.api, { method: 'POST', body: JSON.stringify({ action, session: me && me.session, ...data }) })).json(); }   // 純文字內容，不觸發 CORS 預檢
  catch (e) { throw Object.assign(new Error('連不上伺服器，請檢查網路'), { code: 'net' }); }
  if (!r.ok) throw Object.assign(new Error({ auth: '登入已過期，請重新登入', busy: '現在使用的人較多，請稍後再試', code: '啟動碼不對，請向老師確認', banned: '這個帳號已被老師停用，請直接聯絡老師' }[r.error] || '伺服器忙碌，請稍後再試'), { code: r.error });
  return r;
}
const store = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); return true; } catch (e) { return false; } };
const fetchLocal = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };

// ---------- 紀錄轉換與合併 ----------
const stamp = (d, id) => Math.max((d.t || {})[id] || 0, (d.log[id] || [])[3] || 0, d.fav[id] || 0);
const pack = id => { const r = db.log[id] || [0, 0, 0, 0]; return [r[0], r[1], r[2], r[3], id in db.wrong ? db.wrong[id] : -1, db.fav[id] || 0, stamp(db, id), id === FOLD ? '必修 1-1' : CH[byId.get(id).ch][0], ...(db.x[id] ? [db.fold[id] || '', ...db.x[id]] : db.fold[id] ? [db.fold[id]] : [])]; };
function unpack(q) {
  const d = blank();
  for (const id in q) { const a = q[id]; if (a[0]) d.log[id] = a.slice(0, 4); if (a[4] >= 0) d.wrong[id] = a[4]; if (a[5]) d.fav[id] = a[5]; if (a[8]) d.fold[id] = a[8]; if (a.length > 9) d.x[id] = a.slice(9); d.t[id] = a[6]; }
  return clean(d);
}
function mergeDb(from) {   // 每題取修改時間較新的一邊；回傳有改到的題號
  const ids = new Set([...Object.keys(from.log), ...Object.keys(from.wrong), ...Object.keys(from.fav), ...Object.keys(from.t || {})]), hit = [];
  for (const id of ids) {
    if (stamp(from, id) <= stamp(db, id)) continue;
    for (const k of ['log', 'wrong', 'fav', 'fold', 'x']) if (id in from[k]) db[k][id] = from[k][id]; else delete db[k][id];
    db.t[id] = stamp(from, id); hit.push(id);
  }
  return hit;
}

// ---------- 同步 ----------
function touch(id) { db.t[id] = Date.now(); dirty.add(id); clearTimeout(syncT); if (dirty.size >= SYNC_EVERY) sync(); else syncT = setTimeout(sync, 60000); }
function keepDirty() { if (me) store(dbKey() + ':dirty', [...dirty]); }
async function sync() {
  clearTimeout(syncT);
  if (!me || !dirty.size) return;
  if (syncing) return syncing;
  const ids = [...dirty].filter(known), q = Object.fromEntries(ids.map(id => [id, pack(id)])), who = me;
  syncing = api('save', { q, total: openTotal() }).then(() => {
    if (me !== who) return;
    for (const id of ids) if (stamp(db, id) === q[id][6]) dirty.delete(id);   // 上傳途中又作答的留到下次
    syncErr = ''; keepDirty();
  }, e => { if (me !== who) return; syncErr = e.message; if (e.code === 'auth') expire(); else if (e.code === 'banned') expire(e.message); else if (e.code === 'no_profile') { me.name = ''; store(ACC_KEY, me); route(); } else syncT = setTimeout(sync, 60000); })
    .finally(() => { syncing = null; showSync(); });
  showSync();
  return syncing;
}
function beacon() { if (me && dirty.size && !syncing && navigator.sendBeacon) navigator.sendBeacon(PRACTICE.api, JSON.stringify({ action: 'save', session: me.session, total: openTotal(), q: Object.fromEntries([...dirty].filter(known).map(id => [id, pack(id)])) })); }   // 不清 dirty：下次開啟會再送一次，伺服器依時間去重
addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') beacon(); else sync(); });
addEventListener('online', () => sync());
const syncText = () => syncing ? '上傳中…' : syncErr ? `還有 ${dirty.size} 題沒上傳：${syncErr}` : dirty.size ? `還有 ${dirty.size} 題等待上傳` : '紀錄已存到雲端';
function showSync() { const el = $('#syncState'); if (el) el.textContent = syncText(); }

// 開啟網站：先用這台的紀錄，背景抓雲端合併
async function openAccount() {
  dirty = new Set((fetchLocal(dbKey() + ':dirty') || []).filter(known));
  db = clean(fetchLocal(dbKey()));
  save();
}
function takeState(s) {
  const cloud = unpack(s.q || {});
  mergeDb(cloud);
  for (const id of Object.keys(db.t).concat(Object.keys(db.log))) if (stamp(db, id) > stamp(cloud, id)) dirty.add(id);   // 雲端沒有或較舊的補傳
  save(); keepDirty(); sync();
}
async function pull() {
  try {
    const who = me, s = await api('pull'); if (me !== who) return;
    if (!s.profile) { me.name = ''; store(ACC_KEY, me); return route(); }
    const had = me.books; Object.assign(me, s.profile); if (had) noteNew(had); store(ACC_KEY, me); takeState(s);
    if (['', '#home', '#map', '#review', '#weak', '#me'].includes(location.hash)) route();
  } catch (e) { syncErr = e.message; if (e.code === 'auth') expire(); else if (e.code === 'banned') expire(e.message); showSync(); }
}
function expire(msg) { keepDirty(); save(); me = null; store(ACC_KEY, null); LINK.go('practice/' + location.hash, msg || '登入已過期，請重新登入。沒上傳的紀錄還在這台裝置'); }

// ---------- 啟動碼與我的資料（登入、填基本資料都在 ../start/） ----------
const gradeText = () => me.grade === '全部' ? '全部題庫' : me.books.map(bookName).join('、');
function codeForm(b) {   // 開通新的題庫：選哪一個，再輸入啟動碼；原本的紀錄都保留
  const has = !!me.books, lock = b && b.dataset.lock, left = ALL_BOOKS.filter(x => !(me.books || []).includes(x));
  view.innerHTML = `<form class="card gate" id="cform"><h1>${lock ? '解鎖' + bookName(lock) : '輸入啟動碼'}</h1><p class="lede">${has ? `已解鎖：${esc(gradeText())}。` : '選要開通的題庫，再輸入老師給的啟動碼。'}百題炸裂的同一冊會一起開通。</p>
    <label>題庫<select name="book">${left.map(x => `<option value="${x}" ${x === lock ? 'selected' : ''}>${bookName(x)}</option>`).join('')}</select></label>
    <label>啟動碼<input name="code" required maxlength="12" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="6 碼"></label><p id="gmsg" class="hint" role="status"></p>
    <div class="tools"><button class="btn pri">開通</button>${has ? '<button type="button" class="btn" data-act="codeBack">返回</button>' : '<button type="button" class="btn" data-act="logout">登出</button>'}</div></form>`;
  const f = $('#cform'), go = f.querySelector('.pri'); scrollTo(0, 0);
  f.onsubmit = async e => {
    e.preventDefault(); go.disabled = true; $('#gmsg').textContent = '確認中…';
    try {
      const s = await api('activate', { code: f.code.value, book: f.book.value });
      const had = me.books; Object.assign(me, s.profile); noteNew(had); store(ACC_KEY, me); takeState(s);
      P().book = s.book; save();
      location.hash = '#home'; route(); toast('已解鎖' + bookName(s.book));
    } catch (x) {
      if (x.code === 'auth') return expire(); if (x.code === 'banned') return expire(x.message);
      go.disabled = false; $('#gmsg').textContent = x.message;
    }
  };
}
function profile() {   // 我的資料
  view.innerHTML = `<h1>我的資料</h1><p class="lede">資料有錯，或想刪除帳號，請告訴老師。</p>
  <section class="card"><h2>基本資料</h2><dl class="info"><dt>姓名</dt><dd>${esc(me.name)}</dd><dt>學校</dt><dd>${esc(me.school)}</dd><dt>年級</dt><dd>${esc(me.grade)}${/高[一二三]/.test(me.grade) ? '<small>每年七月自動加一級</small>' : ''}</dd><dt>補習班</dt><dd>${esc(me.cram || '未填')}</dd><dt>Google 帳號</dt><dd>${esc(me.email)}</dd></dl></section>
  <section class="card"><h2>已解鎖</h2><dl class="info"><dt>題庫</dt><dd>${esc(gradeText())}</dd></dl>
  ${me.grade === '全部' ? '' : '<div class="tools"><button class="btn sm" data-act="codeForm">輸入新的啟動碼</button></div>'}</section>
  <section class="card"><h2>練習成果</h2>${statsHtml()}<p class="hint" id="syncState">${esc(syncText())}</p></section>
  <section class="card"><h2>帳號</h2><div class="tools"><button class="btn sm" data-act="logout">登出</button></div></section>`;
}
const ACC_ACT = {
  codeForm(b) { codeForm(b); }, codeBack: () => route(),
  async logout() {
    if (dirty.size && me.name) { await sync(); if (dirty.size && !confirm(`還有 ${dirty.size} 題沒上傳，先留在這台裝置，下次登入同一個帳號會補傳。確定登出？`)) return; }
    clearTimeout(syncT); LINK.out(); me = null; location.replace('../start/');
  },
};
