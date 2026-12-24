// 學生登入與雲端同步：Google 登入 → 填姓名 → 紀錄存到老師的試算表（backend/Code.gs）
// 作答時先存這台裝置，再每 5 題、離開頁面或換回來時上傳；斷線時照樣能練，連上後補傳。
'use strict';
const ACC_KEY = 'chemPractice.account', CONSENT = '20261224c', SYNC_EVERY = 5;
let me = null;                 // {session, email, name, school, grade, open, term, books}
let dirty = new Set(), syncing = null, syncErr = '', syncT = 0;
const dbKey = () => KEY + ':' + me.email;

async function api(action, data = {}) {
  let r;
  try { r = await (await fetch(PRACTICE.api, { method: 'POST', body: JSON.stringify({ action, session: me && me.session, ...data }) })).json(); }   // 純文字內容，不觸發 CORS 預檢
  catch (e) { throw Object.assign(new Error('連不上伺服器，請檢查網路'), { code: 'net' }); }
  if (!r.ok) throw Object.assign(new Error({ auth: '登入已過期，請重新登入', busy: '現在使用的人較多，請稍後再試', name: '請填姓名', consent: '請先勾選同意', school: '請填學校', grade: '請選年級', code: '啟動碼不對，請向老師確認', locked: '資料已確認過，不能更改；有錯請告訴老師', banned: '這個帳號已被老師停用，請直接聯絡老師' }[r.error] || '伺服器忙碌，請稍後再試'), { code: r.error });
  return r;
}
const store = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); return true; } catch (e) { return false; } };
const fetchLocal = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };

// ---------- 紀錄轉換與合併 ----------
const stamp = (d, id) => Math.max((d.t || {})[id] || 0, (d.log[id] || [])[3] || 0, d.fav[id] || 0);
const pack = id => { const r = db.log[id] || [0, 0, 0, 0]; return [r[0], r[1], r[2], r[3], id in db.wrong ? db.wrong[id] : -1, db.fav[id] || 0, stamp(db, id), CH[byId.get(id).ch][0]]; };
function unpack(q) {
  const d = blank();
  for (const id in q) { const a = q[id]; if (a[0]) d.log[id] = a.slice(0, 4); if (a[4] >= 0) d.wrong[id] = a[4]; if (a[5]) d.fav[id] = a[5]; d.t[id] = a[6]; }
  return clean(d);
}
function mergeDb(from) {   // 每題取修改時間較新的一邊；回傳有改到的題號
  const ids = new Set([...Object.keys(from.log), ...Object.keys(from.wrong), ...Object.keys(from.fav), ...Object.keys(from.t || {})]), hit = [];
  for (const id of ids) {
    if (stamp(from, id) <= stamp(db, id)) continue;
    for (const k of ['log', 'wrong', 'fav']) if (id in from[k]) db[k][id] = from[k][id]; else delete db[k][id];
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
  const ids = [...dirty].filter(id => byId.has(id)), q = Object.fromEntries(ids.map(id => [id, pack(id)])), who = me;
  syncing = api('save', { q, total: openTotal() }).then(() => {
    if (me !== who) return;
    for (const id of ids) if (stamp(db, id) === q[id][6]) dirty.delete(id);   // 上傳途中又作答的留到下次
    syncErr = ''; keepDirty();
  }, e => { if (me !== who) return; syncErr = e.message; if (e.code === 'auth') expire(); else if (e.code === 'banned') expire(e.message); else if (e.code === 'no_profile') { me.name = ''; store(ACC_KEY, me); route(); } else syncT = setTimeout(sync, 60000); })
    .finally(() => { syncing = null; showSync(); });
  showSync();
  return syncing;
}
function beacon() { if (me && dirty.size && !syncing && navigator.sendBeacon) navigator.sendBeacon(PRACTICE.api, JSON.stringify({ action: 'save', session: me.session, total: openTotal(), q: Object.fromEntries([...dirty].filter(id => byId.has(id)).map(id => [id, pack(id)])) })); }   // 不清 dirty：下次開啟會再送一次，伺服器依時間去重
addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') beacon(); else sync(); });
addEventListener('online', () => sync());
const syncText = () => syncing ? '上傳中…' : syncErr ? `還有 ${dirty.size} 題沒上傳：${syncErr}` : dirty.size ? `還有 ${dirty.size} 題等待上傳` : '紀錄已存到雲端';
function showSync() { const el = $('#syncState'); if (el) el.textContent = syncText(); }

// 開啟網站：先用這台的紀錄，背景抓雲端合併
async function openAccount() {
  dirty = new Set((fetchLocal(dbKey() + ':dirty') || []).filter(id => byId.has(id)));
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
    Object.assign(me, s.profile); store(ACC_KEY, me); takeState(s);
    if (['', '#home', '#map', '#review', '#me'].includes(location.hash)) route();
  } catch (e) { syncErr = e.message; if (e.code === 'auth') expire(); else if (e.code === 'banned') expire(e.message); showSync(); }
}
function expire(msg) { keepDirty(); save(); me = null; run = null; store(ACC_KEY, null); db = blank(); dirty = new Set(); toast(msg || '登入已過期，請重新登入。沒上傳的紀錄還在這台裝置'); route(); if (msg) $('#gmsg').textContent = msg; }

// ---------- 登入畫面 ----------
const inApp = () => /\bLine\/|FBAN|FBAV|Instagram|MicroMessenger/i.test(navigator.userAgent);   // Google 不允許在這些 App 的內建瀏覽器登入
const privacyHtml = `<details class="priv"><summary>我們會記錄什麼？（個人資料告知）</summary><ul>
  <li><b>蒐集者</b>：周逸化學。</li><li><b>目的</b>：保存你的練習紀錄，讓老師了解學習狀況。</li>
  <li><b>項目</b>：Gmail、姓名、學校、年級、作答與錯題紀錄。</li>
  <li><b>期間與方式</b>：從你登入起到你刪除，或停用滿一年由老師清除為止；存在老師的 Google 試算表，只有授課團隊看得到，不公開、不提供給其他人。</li>
  <li><b>你的權利</b>：可以查看、要求更正、停止使用或刪除；姓名、學校、年級要更正請告訴老師；在「我的帳號」按「刪除我的資料」就會立刻清除，也可以直接告訴老師。</li>
  <li><b>亂填的處理</b>：姓名、學校或年級不實，老師會刪除帳號和紀錄，只留 Gmail 與帳號識別碼，用來避免重複註冊。</li>
  <li><b>不提供的影響</b>：不登入就無法使用本站練習，不影響上課權益。</li></ul><p><a href="privacy.html" target="_blank" rel="noopener">完整說明</a></p></details>`;
function gate(msg = '') {
  const line = /\bLine\//i.test(navigator.userAgent), u = new URL(location.href);
  if (line && !u.searchParams.has('openExternalBrowser')) { u.searchParams.set('openExternalBrowser', '1'); location.replace(u); return; }
  view.innerHTML = `<section class="card gate"><h1>登入後開始練習</h1><p class="lede">${Q.length.toLocaleString()} 題段考題、立即看詳解，錯題本跟著帳號走。</p>
    ${inApp() ? '<p class="warn">請改用 Safari 或 Chrome 開啟：點右上角選單，選「用瀏覽器開啟」。Google 不允許在這個 App 裡登入。</p>' : '<div id="gbtn"></div>'}
    <p id="gmsg" class="hint" role="status">${esc(msg)}</p>${privacyHtml}</section>`;
  if (!inApp()) googleButton();
}
async function googleButton() {
  try {
    if (!window.google || !google.accounts) await new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.onload = res; s.onerror = rej; document.head.append(s); });
    const el = $('#gbtn'); if (!el) return;
    google.accounts.id.initialize({ client_id: PRACTICE.clientId, callback: onCredential });
    google.accounts.id.renderButton(el, { theme: 'filled_blue', size: 'large', text: 'signin_with', shape: 'pill', locale: 'zh_TW', width: 260 });
  } catch (e) { const m = $('#gmsg'); if (m) m.textContent = '登入元件載入失敗，請檢查網路後重新整理。'; }
}
async function onCredential(c) {
  const m = $('#gmsg'); if (m) m.textContent = '登入中，約需幾秒…';
  try {
    const s = await api('login', { credential: c.credential });
    me = { session: s.session, email: s.email, ...(s.profile || { name: '', school: '', grade: '' }), hint: s.googleName };
    store(ACC_KEY, me); await openAccount();
    if (s.profile) takeState(s);
    route();
  } catch (e) { me = null; if ($('#gmsg')) $('#gmsg').textContent = e.message; }
}
function profileForm() {
  view.innerHTML = `<form class="card gate" id="pform"><h1>填寫基本資料</h1><p class="lede">${esc(me.email)}</p>
    <div id="fields"><label>真實姓名<input name="name" required maxlength="20" autocomplete="name" value="${esc(me.name || me.hint || '')}"></label>
    <label>學校<input name="school" required maxlength="30" value="${esc(me.school || '')}" placeholder="例：竹北高中"></label>
    <label>年級<select name="grade" required><option value="">請選擇</option>${['高一', '高二', '高三'].map(g => `<option>${g}</option>`).join('')}</select></label>
    <label>啟動碼<input name="code" required maxlength="12" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="老師給你的 6 碼"></label>
    <p class="hint">啟動碼決定開放哪些題目。姓名、學校、年級確認後不能更改。</p>
    <p class="warn"><b>請填真實資料。</b>姓名、學校或年級亂填，老師會刪除帳號和全部練習紀錄，而且不能重新加入。</p>
    ${privacyHtml}<label class="ck"><input type="checkbox" name="ok" required> 我已閱讀並同意上面的說明</label></div>
    <div id="check" hidden></div><p id="gmsg" class="hint" role="status"></p>
    <div class="tools"><button class="btn pri">下一步</button><button type="button" class="btn" data-act="editBack" hidden>回去修改</button></div></form>`;
  const f = $('#pform'), go = f.querySelector('.pri'), alt = f.querySelector('.tools .btn:last-child');
  let sure = false;
  const step = on => {   // 送出前再看一次，因為確認後就鎖住
    sure = on; $('#fields').hidden = on; $('#check').hidden = !on; go.textContent = on ? '確認，開始練習' : '下一步'; go.disabled = false;
    alt.hidden = !on; $('#gmsg').textContent = '';
  };
  f.back = () => step(false);
  f.onsubmit = async e => {
    e.preventDefault();
    const d = { name: f.name.value.trim(), school: f.school.value.trim(), grade: f.grade.value, code: f.code.value.trim() };
    if (!d.name || !d.school) { $('#gmsg').textContent = '姓名和學校都要填'; return; }
    if (!sure) {
      $('#check').innerHTML = `<p>請再看一次，<b>確認後不能更改</b>：</p><dl><dt>姓名</dt><dd>${esc(d.name)}</dd><dt>學校</dt><dd>${esc(d.school)}</dd><dt>年級</dt><dd>${esc(d.grade)}</dd></dl>`;
      step(true); scrollTo(0, 0); return;
    }
    go.disabled = true; $('#gmsg').textContent = '儲存中…';
    try {
      const s = await api('profile', { ...d, consent: f.ok.checked ? CONSENT : '' });
      Object.assign(me, s.profile); store(ACC_KEY, me);
      const old = fetchLocal(KEY); if (old) { const o = clean(old); mergeDb(o); if (!db.pick) db.pick = o.pick; }   // 這台裝置以前沒登入時的紀錄，併進第一個在這裡建立資料的帳號
      takeState(s); if (old) store(KEY, null);
      location.hash = '#home'; route(); toast('資料已建立');
    } catch (x) {
      if (x.code === 'auth') return expire(); if (x.code === 'banned') return expire(x.message);
      if (x.code === 'locked') return pull();
      if (x.code === 'code') step(false);
      go.disabled = false; $('#gmsg').textContent = x.message;
    }
  };
}
const unitName = u => u.length > 2 ? u + '學期' : u;
const gradeText = () => me.grade === '全部' ? '全部年級' : (me.open || []).map(unitName).join('＋');
const UNLOCK = { 必修: ['高一'], 選I: ['高二上'], 選II: ['高二上', '高二下'], 選III: ['高二下', '高三上'], 選IV: ['高三上', '高三下'], 選V: ['高三下'] };   // 和 backend/Code.gs 的 UNITS 對應
function codeForm(b) {   // 升級或加開：輸入老師給的啟動碼，舊的範圍和錯題都保留
  const has = !!me.books, lock = b && b.dataset.lock;
  view.innerHTML = `<form class="card gate" id="cform"><h1>${lock ? '解鎖' + bookName(lock) : '輸入啟動碼'}</h1><p class="lede">${lock ? `需要「${UNLOCK[lock].map(unitName).join('」或「')}」的啟動碼，請向老師拿。解鎖後錯題和紀錄都會保留。` : has ? `已開通：${esc(gradeText())}。輸入新的啟動碼會多開一個範圍，錯題和紀錄都會保留。` : '你的帳號還沒有開通題目，請輸入老師給的啟動碼。'}</p>
    <label>啟動碼<input name="code" required maxlength="12" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="6 碼"></label><p id="gmsg" class="hint" role="status"></p>
    <div class="tools"><button class="btn pri">開通</button>${has ? '<button type="button" class="btn" data-act="codeBack">返回</button>' : '<button type="button" class="btn" data-act="logout">登出</button>'}</div></form>`;
  const f = $('#cform'), go = f.querySelector('.pri'); scrollTo(0, 0);
  f.onsubmit = async e => {
    e.preventDefault(); go.disabled = true; $('#gmsg').textContent = '確認中…';
    try {
      const s = await api('activate', { code: f.code.value });
      Object.assign(me, s.profile); store(ACC_KEY, me); takeState(s);
      const b = { 高一: '必修', 高二上: '選I', 高二下: '選III', 高三上: '選IV', 高三下: '選V' }[s.unit]; if (b) { P().book = lock && me.books.includes(lock) ? lock : b; save(); }
      location.hash = '#home'; route(); toast('已開通' + unitName(s.unit));
    } catch (x) {
      if (x.code === 'auth') return expire(); if (x.code === 'banned') return expire(x.message);
      go.disabled = false; $('#gmsg').textContent = x.message;
    }
  };
}
function profile() {   // 我的資料
  view.innerHTML = `<h1>我的資料</h1><p class="lede">姓名、學校或年級有錯，請告訴老師更改。</p>
  <section class="card"><h2>基本資料</h2><dl class="info"><dt>姓名</dt><dd>${esc(me.name)}</dd><dt>學校</dt><dd>${esc(me.school)}</dd><dt>年級</dt><dd>${esc(me.grade)}</dd><dt>Google 帳號</dt><dd>${esc(me.email)}</dd></dl></section>
  <section class="card"><h2>已解鎖</h2><dl class="info"><dt>範圍</dt><dd>${esc(gradeText())}</dd><dt>冊別</dt><dd>${me.books.map(bookName).join('、')}</dd></dl>
  ${me.grade === '全部' ? '' : '<div class="tools"><button class="btn sm" data-act="codeForm">輸入新的啟動碼</button></div>'}</section>
  <section class="card"><h2>練習成果</h2>${statsHtml()}<p class="hint" id="syncState">${esc(syncText())}</p>
  <div class="tools"><button class="btn sm" data-act="syncNow">立即上傳</button><button class="btn sm" data-act="export">下載備份</button><button class="btn sm" data-act="import">匯入備份</button><input type="file" id="file" accept=".json,application/json" hidden></div></section>
  <section class="card"><h2>帳號</h2><div class="tools"><button class="btn sm" data-act="logout">登出</button><button class="btn sm danger" data-act="wipe">刪除我的資料</button></div></section>`;
}
const ACC_ACT = {
  async syncNow() { if (dirty.size) await sync(); showSync(); if (!syncErr) toast('紀錄已存到雲端'); },
  codeForm(b) { codeForm(b); }, codeBack: () => route(),
  editBack() { $('#pform').back(); },
  async logout() {
    if (dirty.size && me.name) { await sync(); if (dirty.size && !confirm(`還有 ${dirty.size} 題沒上傳，登出會清掉這台裝置上的紀錄。確定登出？`)) return; }
    signOut(); toast('已登出');
  },
  async wipe(b) {
    if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = '無法復原，再按一次確定刪除'; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = '刪除我的資料'; } }, 5000); return; }
    b.disabled = true; clearTimeout(syncT);
    try { if (syncing) await syncing; await api('delete'); dirty.clear(); signOut(); toast('你的資料已全部刪除'); }
    catch (e) { b.disabled = false; toast('沒有刪除成功：' + e.message); }
  },
};
function signOut() {   // 共用電腦：登出就清掉這台上的紀錄
  store(dbKey(), null); store(dbKey() + ':dirty', null); store(ACC_KEY, null);
  if (window.google && google.accounts) google.accounts.id.disableAutoSelect();
  clearTimeout(syncT); me = null; run = null; db = blank(); dirty = new Set(); syncErr = ''; save(); location.hash = '#home'; route();
}
