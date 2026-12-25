// 百題炸裂線上版（學生端）：題號總表照百題順序，任何一題都能點進去；寫完一題按「對答案」→ 伺服器批改並鎖定，馬上看詳解 → 錯題本重做 → 弱點分析
// 答案不在這裡：送出那一題之前伺服器只給題目的金鑰，批改和詳解都由 backend/Code.gs 決定要不要給。
'use strict';
const $ = s => document.querySelector(s), view = $('#view');
const ACC = 'chemHw.account', DRAFT = 'chemHw.draft:', CONSENT = '20261225a';
const CRAMS = ['游濤', '未來領袖', '山熊', '哲人', '大學門', '線上班'], GRADES = ['高一', '高二', '高三'];   // 與 Code.gs 一致
const CONF = ['用猜的', '不太確定', '確定'];
const CAUSES = ['觀念不懂', '公式或性質忘了', '計算錯', '題目看錯', '看不懂題目', '時間不夠', '粗心', '用猜的'];   // 只能往後加，順序存在紀錄裡
const ADVICE = {   // 能力 → 下一步怎麼補
  觀念理解: '先回講義把這幾題的觀念重讀一次，再用自己的話講出為什麼。', 性質記憶: '把答錯的顏色、反應、製備整理成一張小卡，隔天再默寫一次。',
  計算: '把算式寫在紙上，標出每一步的單位，再對照詳解找出從哪一步開始不同。', 圖表判讀: '先看座標軸、單位和標示，再看題目問什麼。',
  實驗: '畫出裝置圖，說出每個步驟的目的和觀察到的現象。', 閱讀情境: '先看題目問什麼，再回文章圈出數據和條件。', 跨章整合: '列出這題用到哪幾章，先補最不熟的那一章。' };
const AW = 'H 1、C 12、N 14、O 16、F 19、Na 23、Mg 24.3、Al 27、Si 28、P 31、S 32、Cl 35.5、K 39、Ca 40、Cr 52、Mn 55、Fe 56、Ni 58.7、Cu 63.5、Zn 65.4、Br 80、Ag 108、I 127、Ba 137、Pt 195、Au 197、Pb 207';   // 有些題目寫「見封面週期表」
let me = null, home = null, books = null, run = null, skew = 0, fav = { q: {}, f: [] };   // fav：收藏 {q:{題號:[時間, 資料夾]}, f:[資料夾]}，畫面在 book.js

const store = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 無痕模式或空間滿：只影響重新整理後能不能接續 */ } };
const load = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
let toastT; function toast(s) { const t = $('#toast'); t.textContent = s; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2800); }
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
const mmss = ms => { const s = Math.max(0, Math.round(ms / 1000)), z = n => String(n).padStart(2, '0'), h = Math.floor(s / 3600); return (h ? h + ':' + z(Math.floor(s / 60) % 60) : Math.floor(s / 60)) + ':' + z(s % 60); };
const secs = s => s < 60 ? s + ' 秒' : Math.floor(s / 60) + ' 分' + (s % 60 ? ' ' + s % 60 + ' 秒' : '');
const day = ms => new Date(ms).toLocaleString('zh-TW', { timeZone: 'Asia/Taipei', month: 'numeric', day: 'numeric', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false });
const uline = h => h.replace(/\[\[(\/?)(uu?)\]\]/g, (m, end, k) => end ? '</u>' : k === 'uu' ? '<u class="d">' : '<u>');
const chips = (name, list, on) => list.map(([v, t]) => `<button type="button" class="chip" data-${name}="${esc(v)}" aria-pressed="${!!on(v)}">${esc(t)}</button>`).join('');
const MSG = { auth: '登入已過期，請重新登入', busy: '現在使用的人較多，請稍後再試', name: '請填姓名', consent: '請先勾選同意', school: '請填學校', grade: '請選年級', cram: '請選補習班', code: '啟動碼不對，請向老師確認', slow: '輸入錯誤太多次，請一小時後再試', shut: '這一冊還沒開通，請先輸入啟動碼',
  locked: '資料已確認過，不能更改；有錯請告訴老師', banned: '這個帳號已被老師停用，請直接聯絡老師', no_hw: '找不到這些題目，請重新整理', blank: '請先選答案', done: '這幾題都寫過了', not_done: '還沒寫',
  teacher: '這個帳號不是老師帳號', goal_name: '請填目標名稱', due: '截止時間要在現在之後', to: '請填這一冊的題號', fold: '資料夾名稱不能用，或已經有 20 個' };
async function api(action, data = {}) {
  let r;
  try { r = await (await fetch(HW.api, { method: 'POST', body: JSON.stringify({ action, session: me && me.session, ...data }) })).json(); }   // 純文字內容，不觸發 CORS 預檢
  catch (e) { throw Object.assign(new Error('連不上伺服器，請檢查網路'), { code: 'net' }); }
  if (!r.ok) throw Object.assign(new Error(MSG[r.error] || '伺服器忙碌，請稍後再試'), { code: r.error });
  if (r.now) skew = r.now - Date.now();   // 截止時間以伺服器為準
  return r;
}
function fail(e, retry) {   // 頁面載入失敗
  if (e.code === 'auth' || e.code === 'banned') return signOut(e.message);
  view.innerHTML = `<p class="empty">${esc(e.message)}<br><br>${retry === false ? '<a class="link" href="#home">回作業列表</a>' : '<button class="btn" data-act="reload">再試一次</button>'}</p>`;
}

// ---------- 題目（加密檔：前 12 bytes 是 IV，後面是 AES-GCM 密文） ----------
const cache = new Map();
function unseal(id, kind, hex) {
  const k = id + kind;
  if (!cache.has(k)) cache.set(k, (async () => {
    const r = await fetch(`q/${k}.bin`); if (!r.ok) throw new Error('題目載入失敗，請檢查網路');
    const buf = await r.arrayBuffer(), key = await crypto.subtle.importKey('raw', Uint8Array.from(hex.match(/../g), x => parseInt(x, 16)), 'AES-GCM', false, ['decrypt']);
    return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: buf.slice(0, 12) }, key, buf.slice(12))));
  })().catch(e => { cache.delete(k); throw e; }));
  return cache.get(k);
}
function showImages(root, pic) {
  root.querySelectorAll('.cut[data-s]').forEach(e => { const b = pic[e.dataset.s]; if (b) { e.style.setProperty('--s', `url("data:image/webp;base64,${b}")`); e.removeAttribute('data-s'); } });
  root.querySelectorAll('img[data-src]').forEach(im => { const b = pic[im.dataset.src.replace(/^x\//, '')]; im.alt = b ? '題目附圖' : '圖片載入失敗'; if (b) { im.src = 'data:image/webp;base64,' + b; im.removeAttribute('data-src'); } });
}
function order(q, id, seed) {   // 選項順序：同一份卷每次打開都一樣，不同人不一樣
  const o = q.options.slice(); if (!q.mix || !seed) return o;
  let x = seed; for (const c of id) x = (x * 31 + c.charCodeAt(0)) >>> 0;
  for (let i = o.length - 1; i > 0; i--) { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; const j = Math.floor(x / 4294967296 * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
  return o;
}
// ---------- 裁圖題（紙本 PDF 直接切成小塊，依螢幕寬度重排；資料由 tools/crop_books.py 產生） ----------
/** list：[x, y, 寬, 高, 基線以下] 一小塊、null 換行、['f', 圖名, 寬] 整張圖；單位 pt。wide＝可用寬度 px */
function cutHtml(list, size, strip, kind, wide) {
  const most = Math.max(1, ...list.map(t => t && t[0] !== 'f' ? t[2] : 0)), k = Math.max(1, Math.min(1.42, wide / most)), px = n => (n * k).toFixed(2) + 'px', out = [];
  let run = '';
  const flush = () => { if (run) out.push(`<span class="cut" data-s="${kind}_${strip}" style="--w:${px(size[0])}">${run}</span>`); run = ''; };
  for (const t of list) {
    if (!t) run += run ? '<br>' : '';
    else if (t[0] === 'f') { flush(); out.push(`<img class="fig" data-act="zoom" data-src="${kind}_${t[1]}" style="width:${Math.round(t[2] * 1.25)}px" alt="">`); }
    else run += `<i style="width:${px(t[2])};height:${px(t[3])};background-position:-${px(t[0])} -${px(t[1])};vertical-align:-${px(t[4])}"></i>`;
  }
  flush(); return out.join('');
}
const fullHtml = (kind, w) => `<div class="full"><img data-act="zoom" data-src="${kind}_full" style="--w:${Math.round(w * 1.3)}px" alt=""><small>點圖可以放大</small></div>`;
const roomPx = () => Math.min(innerWidth, 800) - 68;   // 卡片裡可用的寬度
const cutQ = q => q.full ? fullHtml('q', q.full) : cutHtml(q.flow, q.size, 'strip', 'q', roomPx());
/** 題目＋選項。mark(代號) → {cls, note}：檢討時標對錯 */
function qHtml(q, ops, { relabel, pressed, mark } = {}) {
  const r = { q: { ...q, options: [] }, dir: 'x', tag: '', tg: q.type }, small = (q.images || []).filter(i => i.opt);
  return `<div class="stem">${q.crop ? cutQ(q) : uline(groupHtml(r, {}) + questionHtml(r, null, { tag: false }))}</div><div class="ops${q.bare && !small.length ? ' letters' : ''}">`
    + ops.map(([k, t], i) => { const m = mark && mark(k), L = relabel ? 'ABCDEFGHIJ'[i] : k;
      return `<button type="button" class="op ${m ? m.cls : ''}" data-op="${k}" ${mark ? 'disabled' : `aria-pressed="${pressed(k)}"`}><span class="k">${L}</span>${q.bare ? '' : `<span>${q.crop ? cutHtml(t, q.size, 'strip', 'q', roomPx() - 90) : uline(esc(t))}</span>`}${small.filter(i => i.opt === k).map(i => optImgHtml('x', i)).join('')}<em>${m ? m.note : ''}</em></button>`; }).join('') + '</div>';
}

// ---------- 登入 ----------
// App 的內建瀏覽器（Google 不允許在裡面登入）：已知的 App、iOS 內嵌頁（沒有 Safari 字樣）、Android WebView
const inApp = () => { const u = navigator.userAgent; return /\bLine\/|FBAN|FBAV|Instagram|MicroMessenger|; wv\)/i.test(u) || (/iPhone|iPad|iPod/.test(u) && !/Safari\//.test(u)); };
const copy = async (s, ok = '已複製，可以貼到 Line') => { try { await navigator.clipboard.writeText(s); toast(ok); } catch (e) { prompt('請複製這段文字', s); } };
const privacyHtml = `<details class="priv"><summary>我們會記錄什麼？（個人資料告知）</summary><ul>
  <li><b>蒐集者</b>：周逸化學。</li><li><b>目的</b>：批改回家作業、分析弱點，讓老師了解學習狀況。</li>
  <li><b>項目</b>：Gmail、姓名、學校、年級、補習班；每題的答案、收藏的題目、把握度、每題花費時間、改答案次數、作答中離開畫面的次數與時間、你自己標的錯因。</li>
  <li><b>自動提醒</b>：系統會依時間和答案規律提醒老師留意，由老師判斷，不會自動處罰。</li>
  <li><b>期間與方式</b>：從你登入起，到你請老師刪除，或停用滿一年由老師清除為止；存在老師的 Google 試算表，只有授課團隊看得到，不公開、不提供給其他人。</li>
  <li><b>你的權利</b>：可以查看、要求更正、停止使用或刪除；請告訴老師，由老師處理。</li>
  <li><b>不提供的影響</b>：不登入就無法在本站寫作業，可以改請老師給紙本，不影響上課權益。</li></ul><p><a href="privacy.html" target="_blank" rel="noopener">完整說明</a></p></details>`;
function gate(msg = '') {
  const u = new URL(location.href);
  if (/\bLine\//i.test(navigator.userAgent) && !u.searchParams.has('openExternalBrowser')) { u.searchParams.set('openExternalBrowser', '1'); location.replace(u); return; }
  view.innerHTML = `<section class="card gate"><h1>照順序刷完百題</h1><p class="lede">照百題的題號往下寫，也可以跳題，隨時接著上次的進度。</p>
    ${inApp() ? '<p class="warn"><b>這裡不能登入，請改用 Safari 或 Chrome。</b>Google 不允許在 App 內建的瀏覽器登入。複製網址，貼到 Safari 開就可以。</p>' : '<div id="gbtn"></div>'}
    <div class="tools" style="margin-top:12px"><button class="btn sm ${inApp() ? 'pri' : ''}" data-act="copyUrl">複製網址</button>${inApp() ? '' : '<span class="hint" style="margin:0">按了登入沒反應？複製網址，改用 Safari 或 Chrome 開。</span>'}</div>
    <p id="gmsg" class="hint" role="status">${esc(msg)}</p>${privacyHtml}</section>`;
  if (!inApp()) googleButton();
}
async function googleButton() {
  try {
    if (!window.google || !google.accounts) await new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.onload = res; s.onerror = rej; document.head.append(s); });
    const el = $('#gbtn'); if (!el) return;
    google.accounts.id.initialize({ client_id: HW.clientId, callback: onCredential });
    google.accounts.id.renderButton(el, { theme: 'filled_blue', size: 'large', text: 'signin_with', shape: 'pill', locale: 'zh_TW', width: 260 });
  } catch (e) { const m = $('#gmsg'); if (m) m.textContent = '登入元件載入失敗，請檢查網路後重新整理。'; }
}
async function onCredential(c) {
  if ($('#gmsg')) $('#gmsg').textContent = '登入中，約需幾秒…';
  try { const s = await api('login', { credential: c.credential }); me = { session: s.session, email: s.email, hint: s.googleName }; take(s); route(); }
  catch (e) { me = null; if ($('#gmsg')) $('#gmsg').textContent = e.message; }
}
function take(s) { home = s; if (s.fav) fav = s.fav; me.profile = s.profile; me.teacher = s.teacher; store(ACC, me); $('#navT').hidden = !s.teacher; if (s.at) badge(); }
function signOut(msg = '') { store(ACC, null); me = home = run = null; cache.clear(); results.clear(); fav = { q: {}, f: [] }; drill = null; for (const k in keys) delete keys[k]; $('#navT').hidden = $('#navWrong').hidden = true; if (window.google && google.accounts) google.accounts.id.disableAutoSelect(); if (location.hash !== '#home') { history.replaceState(null, '', '#home'); } route(); if (msg && $('#gmsg')) $('#gmsg').textContent = msg; }
function profileForm() {
  view.innerHTML = `<form class="card gate" id="pform"><h1>填寫基本資料</h1><p class="lede">${esc(me.email)}</p>
    <div id="fields"><label>真實姓名<input name="name" required maxlength="20" autocomplete="name" value="${esc(me.hint || '')}"></label>
    <label>學校<input name="school" required maxlength="30" placeholder="例：竹北高中"></label>
    <label>年級<select name="grade" required><option value="">請選擇</option>${GRADES.map(g => `<option>${g}</option>`).join('')}</select></label>
    <label>補習班<select name="cram" required><option value="">請選擇</option>${CRAMS.map(c => `<option>${c}</option>`).join('')}</select></label>
    <p class="warn"><b>請填真實資料。</b>老師依姓名登記作業成績，確認後不能自己更改。</p>
    ${privacyHtml}<label class="ck"><input type="checkbox" name="ok" required> 我已閱讀並同意上面的說明</label></div>
    <div id="check" hidden></div><p id="gmsg" class="hint" role="status"></p>
    <div class="tools"><button class="btn pri">下一步</button><button type="button" class="btn" id="back" hidden>回去修改</button>${me.teacher ? '<a class="link" href="#t">先不用，回老師頁</a>' : ''}</div></form>`;
  const f = $('#pform'), go = f.querySelector('.pri'); let sure = false;
  const step = on => { sure = on; $('#fields').hidden = on; $('#check').hidden = $('#back').hidden = !on; go.textContent = on ? '確認，開始使用' : '下一步'; go.disabled = false; $('#gmsg').textContent = ''; };
  $('#back').onclick = () => step(false);
  f.onsubmit = async e => {
    e.preventDefault();
    const d = { name: f.name.value.trim(), school: f.school.value.trim(), grade: f.grade.value, cram: f.cram.value };
    if (!d.name || !d.school) { $('#gmsg').textContent = '姓名和學校都要填'; return; }
    if (!sure) { $('#check').innerHTML = `<p>請再看一次，<b>確認後不能更改</b>：</p><dl><dt>姓名</dt><dd>${esc(d.name)}</dd><dt>學校</dt><dd>${esc(d.school)}</dd><dt>年級</dt><dd>${esc(d.grade)}</dd><dt>補習班</dt><dd>${esc(d.cram)}</dd></dl>`; step(true); scrollTo(0, 0); return; }
    go.disabled = true; $('#gmsg').textContent = '儲存中…';
    try { take(await api('profile', { ...d, consent: f.ok.checked ? CONSENT : '' })); route(); toast('資料已建立'); }
    catch (x) { if (x.code === 'auth' || x.code === 'banned') return signOut(x.message); go.disabled = false; $('#gmsg').textContent = x.message; }
  };
}

// ---------- 題號總表 ----------
const num = id => +id.split('-')[1], bookOf = c => books.books.find(b => b.code === c);
let LV = null;   // 每約 10 題一組：{id, book, a, b, q:[題號]}
function levels() {
  if (!LV) { LV = []; for (const B of books.books) for (const [a, b] of B.levels) LV.push({ id: `${B.code}-${String(a).padStart(3, '0')}`, book: B.code, a, b, q: B.q.map(q => q[0]).filter(id => num(id) >= a && num(id) <= b) }); }
  return LV;
}
const lvOf = id => levels().find(l => l.id === id);
/** 一冊每題的狀態：ok 答對、fix 訂正完成、no 待訂正、draft 選了還沒對答案、'' 沒寫；from＝這題在哪一份紀錄 */
function progress(code, at) {
  const st = {}, from = {}, all = levels().filter(l => l.book === code).flatMap(l => l.q);
  for (const t of at) {
    if (t.lv.split('-')[0] !== code) continue;
    if (t.state !== '退回') { const d = load(DRAFT + t.id); for (const [id, x] of Object.entries(d && d.a || {})) if (x.p.length && !st[id]) st[id] = 'draft'; }
    if (t.state === '已交') for (const [id, v] of Object.entries(t.q)) { st[id] = ['no', 'fix', 'ok'][v]; from[id] = t.id; }
  }
  const did = all.filter(id => from[id]), open = all.filter(id => !from[id]), far = {}; for (const id of did) { const l = qLv(id).id; if (!(far[l] > num(id))) far[l] = num(id); }
  const skip = open.filter(id => far[qLv(id).id] > num(id));   // 跳過＝同一組寫過後面的題，這題沒寫
  return { st, from, all: all.length, n: did.length, left: did.filter(id => st[id] === 'no').length, skip: skip.length, next: open.find(id => far[qLv(id).id] && !skip.includes(id)) || open.find(id => !skip.includes(id)) || open[0], open };   // 先把寫到一半的那一組寫完，再往下，最後才回頭補跳過的
}
const lvMap = {}, qLv = id => { if (!lvMap[id]) for (const l of levels()) for (const x of l.q) lvMap[x] = l; return lvMap[id]; };
const isOpen = code => home.open.includes(code), volOf = b => b.name.split(' CH')[0];   // 開通的冊由伺服器決定；同一冊的各章放在一起
function streak(at) {   // 連續幾天有寫（今天還沒寫，算到昨天）
  const days = new Set(at.filter(a => a.state === '已交').flatMap(a => a.days)), d = k => new Date(Date.now() + skew + 8 * 36e5 - k * 864e5).toISOString().slice(0, 10);
  let k = days.has(d(0)) ? 0 : 1, n = 0; while (days.has(d(k))) { n++; k++; } return n;
}
let shelf = null;
function goalHtml(g) {
  const left = progress(g.book, home.at).open.filter(id => num(id) <= g.to).length, over = g.due < Date.now() + skew;
  return `<section class="card goal ${left ? over ? 'late' : '' : 'ok'}"><b>${esc(g.name)}</b><span>${esc(day(g.due))} 前，${esc(bookOf(g.book).name)}刷到第 ${g.to} 題</span><strong>${left ? `${over ? '已過期，' : ''}還差 ${left} 題` : '已達成'}</strong></section>`;
}
const ST = { ok: '答對', fix: '訂正完成', no: '待訂正', draft: '選了還沒對答案' };
function homeView() {
  const last = home.at[home.at.length - 1]; if (!shelf) shelf = load('chemHw.shelf') || (last ? last.lv.split('-')[0] : home.open[0] || (home.goals[0] || {}).book || books.books[0].code); if (!bookOf(shelf)) shelf = books.books[0].code;
  const p = progress(shelf, home.at), B = bookOf(shelf), all = books.books.reduce((s, b) => s + progress(b.code, home.at).n, 0), days = streak(home.at), back = home.at.filter(a => a.state === '退回' && a.lv.split('-')[0] === shelf).map(a => lvOf(a.lv)).filter(l => l && l.q.some(id => !p.from[id]));
  const ids = new Set(levels().filter(l => l.book === shelf).flatMap(l => l.q)), end = B.levels[B.levels.length - 1][1], cell = n => { const id = `${shelf}-${String(n).padStart(3, '0')}`, s = p.st[id] || ''; return ids.has(id) ? `<button data-act="goto" data-id="${id}" class="${s} ${id === p.next ? 'next' : ''}" aria-label="第 ${n} 題，${ST[s] || '沒寫'}">${n}</button>` : `<span class="off" title="不在線上，請看紙本">${n}</span>`; };
  view.innerHTML = `${home.goals.map(goalHtml).join('')}
    <div class="chips" style="margin-bottom:8px">${chips('vol', [...new Set(books.books.map(volOf))].map(v => [v, v]), v => v === volOf(B))}</div>
    <div class="chips" style="margin-bottom:14px">${chips('shelf', books.books.filter(b => volOf(b) === volOf(B)).map(b => [b.code, `${isOpen(b.code) ? '' : '🔒 '}${b.name.slice(volOf(b).length + 1)}`]), v => v === shelf)}</div>
    ${isOpen(shelf) ? `<section class="card hero"><div class="big"><b>${p.n}</b><span>／${p.all} 題</span><strong>${pct(p.n, p.all)}%</strong></div><div class="prog fat"><b style="width:${p.n / p.all * 100}%"></b></div>
      ${p.next ? `<button class="btn pri wide" data-act="goto" data-id="${p.next}">${p.n ? '接著寫' : '開始'}：第 ${num(p.next)} 題</button>` : `<p class="fin">整本寫完了${p.left ? `，還有 ${p.left} 題可以訂正` : '，而且全部訂正完！'}</p>`}
      ${back.length ? `<p class="warn" style="margin:10px 0 0">老師請你重寫：${back.map(l => `第 ${l.a}–${l.b} 題`).join('、')}</p>` : ''}
      ${p.left || p.skip ? `<p class="hint" style="margin:10px 0 0">${[p.left && `待訂正 ${p.left} 題`, p.skip && `跳過 ${p.skip} 題`].filter(Boolean).join('、')}，點下面的題號就能回去寫。</p>` : ''}</section>
    <section class="card"><h2>題號</h2><p class="hint">照順序寫，也可以直接點任何一題。</p><div class="qmap">${Array.from({ length: end }, (_, i) => cell(i + 1)).join('')}</div>
      <p class="legend"><i class="ok"></i>答對<i class="fix"></i>訂正完成<i class="no"></i>待訂正<i class="draft"></i>選了還沒對答案<i></i>沒寫<i class="off"></i>看紙本</p></section>` : `<section class="card"><h2>${esc(B.name)}</h2><p>這一冊有 ${p.all} 題可以線上寫，還沒開通。</p><form id="unlock" class="ff"><input name="code" required maxlength="12" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="啟動碼" aria-label="啟動碼"><button class="btn pri">開通</button></form><p id="umsg" class="hint" role="status">啟動碼請問老師，一冊一組。</p></section>`}
    <div class="stats three"><div class="stat"><b>${all}</b>累積題數</div><div class="stat"><b>${days} 天</b>連續刷題</div><div class="stat"><b>${Math.round(home.at.reduce((s, a) => s + (a.state === '已交' ? +a.min || 0 : 0), 0))} 分</b>累積時間</div></div>`;
}
let want = '';   // 點了哪一題：載入後直接跳到那題
function goto(id) {
  const from = progress(id.split('-')[0], home.at).from[id]; want = id;
  if (from) { if (location.hash === '#r/' + from) resultView(from); else location.hash = '#r/' + from; }
  else if (home.at.length) start(qLv(id).id); else rules(id);
}
function rules(id) {   // 第一次作答前講清楚規則
  view.innerHTML = `<section class="card gate"><h1>開始之前</h1><ul class="rules" style="margin-top:14px">
    <li>題號和紙本百題一樣，但<b>選項順序每個人不同</b>，抄同學的代號沒有用。</li>
    <li>每題選完答案，再選<b>把握度</b>。用猜的就老實選「用猜的」，不會扣分。</li>
    <li>不會的可以<b>跳過</b>，不算錯，之後再回來寫。</li>
    <li>寫完一題按<b>對答案</b>，馬上看對錯和詳解。<b>按了就不能再改</b>，正確率以第一次的答案計算。</li>
    <li>答錯的題會自動收進<b>錯題本</b>，連續答對 2 次才移出。</li>
    <li>系統會記錄每題時間、改答案次數和<b>離開這個畫面的次數</b>，老師看得到。</li></ul>
    <div class="tools"><button class="btn pri" data-act="start" data-id="${esc(qLv(id).id)}">開始</button><a class="link" href="#home" data-act="reload">先不要</a></div></section>`; scrollTo(0, 0);
}
async function start(id) {
  view.innerHTML = '<p class="empty">載入題目中…</p>';
  try {
    const p = await api('start', { lv: id }), d = load(DRAFT + p.id) || {};
    run = { ...p, a: d.a || {}, i: d.i || 0, out: d.out || 0, outs: d.outs || 0, hid: d.hid || 0, on: 0 };
    home = null;   // 回題號表時重抓
    const w = run.q.findIndex(q => q[0] === want); if (w >= 0) run.i = w; want = '';
    back();   // 上次離開後到現在也算離開畫面
    if (location.hash === '#do') doView(); else location.hash = '#do';
  } catch (e) { if (e.code === 'done') { toast(e.message); home = null; return route(); } fail(e); }
}

// ---------- 作答 ----------
const rec = id => run.a[id] || (run.a[id] = { p: [], c: -1, t: 0, ch: 0, s: '' });
const busy = () => { const q = run && run.q[run.i]; return !!q && !(run.a[q[0]] && run.a[q[0]].r); };   // 正在寫、還沒對答案；看詳解時離開畫面不計
function keep() { if (run) store(DRAFT + run.id, { a: Object.fromEntries(Object.entries(run.a).filter(([, x]) => !x.r)), i: run.i, out: run.out, outs: run.outs, hid: run.hid }); }
function lap() { if (run && run.on) { const id = run.q[run.i] && run.q[run.i][0]; if (id) rec(id).t += Date.now() - run.on; run.on = 0; } }   // 把這段時間記到目前這題
function away() { if (busy() && !run.hid && location.hash === '#do') { lap(); run.hid = Date.now(); keep(); } }
function back() { if (run && run.hid) { const s = Math.round((Date.now() - run.hid) / 1000); run.hid = 0; if (s >= 2) { run.out++; run.outs += s; } keep(); if (location.hash === '#do') run.on = Date.now(); } }
document.addEventListener('visibilitychange', () => document.hidden ? away() : back());
addEventListener('pagehide', away);
setInterval(() => {
  if (!run || location.hash !== '#do' || run.sending) return;
  const el = $('#clock');
  if (el) el.textContent = mmss(Object.values(run.a).reduce((s, x) => s + x.t, 0) + (run.on ? Date.now() - run.on : 0));
}, 500);
const mark = () => { const t = esc(`${me.profile.name} ${me.email.split('@')[0]}`); return `background-image:url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="210" height="120"><text x="10" y="80" transform="rotate(-18 100 60)" font-size="13" fill="#7a8f94" fill-opacity=".2">${t}</text></svg>`).replace(/'/g, '%27')}")`; };   // 淡淡的姓名浮水印，截圖外傳看得出是誰
async function doView() {
  if (!run) { location.hash = '#home'; return; }
  if (run.i >= run.q.length) return sheet();
  const [id, key] = run.q[run.i]; view.innerHTML = '<p class="empty">載入題目中…</p>'; run.on = 0;
  let q; try { q = await unseal(id, 'q', key); } catch (e) { view.innerHTML = '<p class="empty">題目載入失敗，請檢查網路。<br><br><button class="btn" data-act="reload">再試一次</button></p>'; return; }
  if (!run || location.hash !== '#do' || (run.q[run.i] || [])[0] !== id) return;
  const ops = order(q, id, run.seed), x = rec(id); run.cur = { q, ops, id };
  if (x.r) return checked();
  view.innerHTML = `<div class="qmeta"><button class="btn sm" data-act="sheet">這組題號</button><span>${run.i + 1}／${run.q.length}</span><b id="clock" role="timer" aria-live="off"></b></div><div class="prog"><b style="width:${pct(run.i, run.q.length)}%"></b></div>
    <article class="card test" style="${esc(mark())}"><div class="qmeta"><b class="qn">第 ${num(id)} 題</b><b>${esc(q.type)}</b>${q.type === '多選' ? '<span>可選一個以上</span>' : ''}${q.at ? `<span>紙本：${esc(q.at)}</span>` : ''}${favBox(id)}</div>${qHtml(q, ops, { relabel: q.mix, pressed: k => x.p.includes(k) })}${/原子量|週期表|克|公斤|\d ?m?g(?![a-z])/.test([...((q.group || {}).stem || []), ...(q.crop ? [q.text] : [...q.stem, ...q.options.map(o => o[1])])].join('')) ? `<details class="aw"><summary>常用原子量</summary><p>${AW}</p></details>` : ''}
    <div class="conf" id="conf"></div></article><div class="bar" id="qbar"></div>`;
  showImages(view, q.pic); bar(); scrollTo(0, 0); if (!document.hidden) run.on = Date.now();
  const nx = run.q[run.i + 1]; if (nx) unseal(nx[0], 'q', nx[1]).catch(() => {});
}
/** 對完答案：選項排回紙本順序，和詳解的代號一致 */
async function checked(fresh) {
  const { q, id } = run.cur, x = rec(id), o = x.r;
  let s = null, err = ''; try { s = await unseal(id, 's', o.sol); } catch (e) { err = e.message; }
  if (!run || location.hash !== '#do' || (run.q[run.i] || [])[0] !== id) return;
  view.innerHTML = `<div class="qmeta"><button class="btn sm" data-act="sheet">這組題號</button><span>${run.i + 1}／${run.q.length}</span><b id="clock" role="timer" aria-live="off"></b></div><div class="prog"><b style="width:${pct(run.i + 1, run.q.length)}%"></b></div>
    <article class="card test" style="${esc(mark())}"><div class="qmeta"><b class="qn">${no(id)}</b><b>${esc(q.type)}</b><span>${esc(o.tag)}</span>${favBox(id)}</div>${qHtml(q, q.options, { mark: k => { const m = x.p.includes(k), a = o.ans.includes(k); return { cls: a ? 'ok' : m ? 'no' : '', note: a ? (m ? '選對' : '正解') : m ? '不該選' : '' }; } })}
    <div class="res sol" id="got"><p class="verdict ${o.right ? 'ok' : 'no'}" role="status">${o.right ? '答對了' : '答錯了'}，答案 ${esc(o.ans)}</p>${o.right ? '' : `<p class="hint">已收進錯題本。</p><div class="why"><p>這題為什麼錯？</p><div class="chips">${chips('why', CAUSES.map((t, n) => [n, t]), v => v === o.c)}</div></div>`}${q.mix ? '<p class="hint" style="margin-top:12px">選項已排回紙本順序，和詳解的代號一致。</p>' : ''}
    ${s ? solHtml(s) : `<p class="empty">${esc(err)}<br><br><button class="btn" data-act="reload">再試一次</button></p>`}</div></article>
    <div class="bar" id="qbar"><button class="btn" data-act="prev" ${run.i ? '' : 'disabled'}>上一題</button><span class="grow"></span><button class="btn pri" data-act="next">${run.i === run.q.length - 1 ? '看這組結果' : '下一題'}</button></div>`;
  showImages(view, { ...q.pic, ...(s ? s.pic : {}) });
  if (fresh) $('#got').scrollIntoView({ block: 'center', behavior: 'smooth' }); else scrollTo(0, 0);
}
async function check(b) {
  const R = run, { id } = R.cur, x = rec(id); if (x.r || R.sending || !x.p.length || x.c < 0) return;
  lap(); keep(); R.sending = true; view.querySelectorAll('.op,.chip,#qbar button').forEach(e => { e.disabled = true; }); b.textContent = '批改中…';
  const { out, outs } = R;
  try {
    x.r = await api('check', { id: R.id, q: id, a: [x.p.join(''), x.c, Math.round(x.t / 1000), x.ch, x.s], out, outs });
    R.out -= out; R.outs -= outs; R.sending = false; home = null; results.delete(R.id);
    store(DRAFT + R.id, { a: Object.fromEntries(Object.entries(R.a).filter(([, y]) => !y.r)), i: R.i, out: R.out, outs: R.outs, hid: 0 });
    if (run === R) { R.hid = 0; if (location.hash === '#do' && (R.q[R.i] || [])[0] === id) await checked(true); }
  } catch (e) {
    R.sending = false; if (e.code === 'auth' || e.code === 'banned') return signOut(e.message); if (run !== R || !$('#qbar')) return toast(e.message);
    view.querySelectorAll('.op').forEach(e => { e.disabled = false; }); bar(); $('#qbar .grow').textContent = `${e.message}，請再按一次`; if (!document.hidden) R.on = Date.now();
  }
}
async function why(c) {   // 標錯因（可以不標）
  const R = run, id = R.cur.id, o = rec(id).r, old = o.c, draw = () => { if (run === R && R.cur.id === id) view.querySelectorAll('[data-why]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.why === o.c)); };
  o.c = c; draw(); try { await api('cause', { id: R.id, q: id, c }); } catch (e) { o.c = old; draw(); toast('錯因沒存到：' + e.message); }
}
function bar() {
  const x = rec(run.cur.id);
  view.querySelectorAll('.op').forEach(b => b.setAttribute('aria-pressed', x.p.includes(b.dataset.op)));
  $('#conf').innerHTML = x.p.length ? `<p>這題有多少把握？</p><div class="chips">${chips('conf', CONF.map((t, i) => [i, t]), v => v === x.c)}</div>` : '';
  $('#qbar').innerHTML = `<button class="btn" data-act="prev" ${run.i ? '' : 'disabled'}>上一題</button><span class="grow">${x.p.length && x.c < 0 ? '先選把握度' : ''}</span>${x.p.length ? `<button class="btn pri" data-act="check" ${x.c < 0 ? 'disabled' : ''}>對答案</button>` : `<button class="btn" data-act="next">跳過</button>`}`;
}
function pick(k) {
  const { q, ops, id } = run.cur, x = rec(id), had = x.p.join('');
  if (q.type === '單選') x.p = [k]; else x.p = x.p.includes(k) ? x.p.filter(y => y !== k) : x.p.concat(k);
  if (had && had !== x.p.join('') && (q.type === '單選' || x.c >= 0)) x.ch++;
  x.s = ops.map(([o], i) => x.p.includes(o) ? 'ABCDEFGHIJ'[i] : '').join(''); if (!x.p.length) x.c = -1;
  bar(); keep();
}
function go(i) { lap(); run.i = i; keep(); doView(); }
function sheet() {   // 這一組的題號與結果
  lap(); const got = run.q.filter(([id]) => run.a[id] && run.a[id].r), ok = got.filter(([id]) => run.a[id].r.right).length, l = lvOf(run.lv), rest = run.q.findIndex(([id]) => !(run.a[id] && run.a[id].r)), cls = id => { const x = run.a[id] || {}; return x.r ? x.r.right ? 'ok' : 'no' : x.p && x.p.length ? 'done' : ''; };
  view.innerHTML = `<h1>第 ${l.a}–${l.b} 題</h1><p class="lede">${got.length ? `剛剛寫了 ${got.length} 題，答對 ${ok} 題。` : '還沒對答案。'}${rest >= 0 ? `還有 ${run.q.length - got.length} 題沒寫，不算錯，之後再回來寫也可以。` : ''}</p>
    <section class="card"><div class="grid">${run.q.map(([id], i) => `<button data-act="jump" data-i="${i}" class="${cls(id)}" aria-label="第 ${num(id)} 題，${{ ok: '答對', no: '答錯', done: '選了還沒對答案', '': '沒寫' }[cls(id)]}">${num(id)}</button>`).join('')}</div></section>
    <div class="tools"><button class="btn ${rest < 0 ? 'pri' : ''}" data-act="onward">${rest < 0 ? '寫下一組' : '先寫下一組'}</button>${rest >= 0 ? `<button class="btn pri" data-act="jump" data-i="${rest}">寫第 ${num(run.q[rest][0])} 題</button>` : ''}<button class="btn" data-act="leave">回題號表</button></div>`; scrollTo(0, 0);
}
async function onward() {   // 下一組還有沒寫完的題
  const lv = levels(), at = run.lv, book = at.split('-')[0]; leave(); view.innerHTML = '<p class="empty">載入中…</p>';
  try { take(await favQ.then(() => api('home'))); } catch (e) { return fail(e); }
  const p = progress(book, home.at), i = lv.findIndex(l => l.id === at), l = lv.slice(i + 1).concat(lv.slice(0, i)).find(l => l.book === book && l.q.some(id => !p.from[id]));
  if (l) goto(l.q.find(id => !p.from[id])); else if (location.hash === '#home') homeView(); else location.hash = '#home';
}
function leave() { lap(); run.hid = 0; keep(); run = null; location.hash = '#home'; }   // 自己按的不算離開畫面；選到一半的答案存在這台裝置
// ---------- 結果與弱點 ----------
const results = new Map();
const isWeak = (c, avg) => c[0] >= 3 && (c[1] / c[0] < 0.6 || c[1] / c[0] < avg - 0.2);
/** 弱點分析；who＝'你' 或學生姓名 */
function weakHtml(w, who = '你', cls = false) {
  if (!w.n) return '<p class="empty">寫完第一題，這裡就會有分析。</p>';
  const avg = w.ok / w.n, ab = w.ab.map((c, i) => ({ name: books.ability[i], c })).filter(x => x.c[0]), weak = ab.filter(x => isWeak(x.c, avg)).sort((a, b) => a.c[1] / a.c[0] - b.c[1] / b.c[0]);
  const row = (name, c, wide) => `<div class="wrow ${wide ? 'wide' : ''} ${isWeak(c, avg) ? 'weak' : ''}"><span>${esc(name)}</span><span class="prog"><b style="width:${pct(c[1], c[0])}%"></b></span><b class="p">${pct(c[1], c[0])}%</b><small>${c[1]}／${c[0]} 題</small></div>`;
  const tp = Object.entries(w.tp).map(([k, c]) => { const [b, t] = k.split('|'), B = books.books.find(x => x.code === b); return { name: B ? B.topics[t] : k, c }; }).sort((a, b) => a.c[1] / a.c[0] - b.c[1] / b.c[0]);
  const [mis, un, luck, sure] = w.kind, tips = weak.slice(0, 2).map(x => `<b>${esc(x.name)}</b>（答對 ${pct(x.c[1], x.c[0])}%）：${ADVICE[x.name]}`);
  if (mis >= 2) tips.push(`<b>有 ${mis} 題選「確定」卻答錯</b>：這是觀念記錯，比不會更要優先改。`);
  const cs = w.cause.map((n, i) => [CAUSES[i], n]).filter(x => x[1]).sort((a, b) => b[1] - a[1]);
  if (cs.length && cs[0][1] >= 2 && cs[0][0] === '題目看錯') tips.push('<b>常看錯題目</b>：先圈出「何者錯誤」「應選幾項」再作答。');
  if (cs.length && cs[0][1] >= 2 && /計算錯|粗心/.test(cs[0][0])) tips.push('<b>常算錯</b>：寫完先估一次數量級和單位。');
  const slow = w.ref ? w.sec / w.ref : 0;
  return `${tips.length ? `<section class="card"><h2>${cls ? '全班先補這些' : '先補這些'}</h2><ul class="advice">${tips.map(t => `<li>${t}</li>`).join('')}</ul></section>` : w.n < 10 ? '<p class="hint">題數還少，多寫幾題會更準。</p>' : '<p class="hint">沒有明顯偏低的能力。</p>'}
    <section class="card"><h2>能力</h2>${ab.map(x => row(x.name, x.c)).join('')}<p class="hint" style="margin:10px 0 0">一題可能同時考兩種以上能力。紅色＝至少 3 題，且答對率不到 60% 或比平均低 20 個百分點。</p></section>
    <section class="card"><h2>把握度和對錯</h2><div class="four"><div><b>${sure}</b>確定，答對<small>真的會</small></div><div><b>${luck}</b>沒把握，答對<small>不算真的會，要再看</small></div><div class="${mis ? 'hot' : ''}"><b>${mis}</b>確定，答錯<small>觀念記錯，最優先</small></div><div><b>${un}</b>沒把握，答錯<small>還沒學會</small></div></div></section>
    <section class="card"><h2>題型</h2>${tp.map(x => row(x.name, x.c, true)).join('')}</section>
    ${cs.length ? `<section class="card"><h2>${cls ? '學生' : '自己'}標的錯因</h2>${cs.map(([n, c]) => `<div class="wrow wide"><span>${esc(n)}</span><span class="prog"><b style="width:${pct(c, cs[0][1])}%"></b></span><b class="p">${c}</b><small>題</small></div>`).join('')}</section>` : ''}
    <section class="card"><h2>速度</h2><p style="margin:0">平均每題 ${secs(Math.round(w.sec / w.n))}，${slow < 0.5 ? '比參考時間快很多，確認有把題目讀完' : slow > 1.5 ? '比參考時間慢，先練熟再求快' : '和參考時間差不多'}。<span class="hint">參考時間依題目長度和難度估算，每題約 ${secs(Math.round(w.ref / w.n))}。</span></p></section>`;
}
const statHtml = r => `<div class="stats three"><div class="stat"><b>${esc(r.acc)}</b>正確率（${esc(r.right)}／${r.q.length}）</div><div class="stat"><b>${esc(r.sure)}</b>有把握又答對</div><div class="stat"><b>${esc(r.min)} 分</b>花費時間</div></div>`;
const stOf = x => x.a[5] ? 'ok' : x.f ? 'fix' : 'no', stText = { ok: '答對', fix: '訂正完成', no: '待訂正' };
const gridHtml = r => `<div class="grid">${r.q.map((x, i) => `<button data-act="see" data-i="${i}" class="${stOf(x)}" aria-label="第 ${num(x.id)} 題，${stText[stOf(x)]}">${num(x.id)}</button>`).join('')}</div>`;
async function resultView(id) {
  view.innerHTML = '<p class="empty">載入結果中…</p>';
  let r = results.get(id);
  try { if (!r) results.set(id, r = await api('result', { id })); if (!home) take(await favQ.then(() => api('home'))); } catch (e) { return fail(e); }   // 標錯因後會清掉 home，這裡補抓
  if (location.hash !== '#r/' + id) return;
  const l = lvOf(r.lv), p = progress(l.book, home.at), left = r.q.filter(x => !x.a[5] && !x.f).length, w = r.q.findIndex(x => x.id === want); want = '';
  view.innerHTML = `<h1>第 ${l.a}–${l.b} 題</h1><p class="lede" id="gotMsg">${left ? `寫了 ${r.q.length} 題，還有 ${left} 題待訂正。` : `寫了 ${r.q.length} 題，全部會了。`}</p>
    <section class="card"><div class="prog fat" style="margin-top:0"><b style="width:${p.n / p.all * 100}%"></b></div><p class="hint" style="margin:0">${esc(bookOf(l.book).name)} ${p.n}／${p.all} 題</p></section>
    ${statHtml(r)}<section class="card"><h2>逐題檢討</h2><p class="hint">${left ? '點紅色的題看詳解、標為什麼錯，再訂正。' : '點題號可以看詳解。'}</p>${gridHtml(r)}<div id="one"></div></section>
    <div class="tools">${p.next ? `<button class="btn ${left ? '' : 'pri'}" data-act="goto" data-id="${p.next}">接著寫：第 ${num(p.next)} 題</button>` : ''}<a class="link" href="#home">回題號表</a></div>`;
  cur = { r, me: true }; scrollTo(0, 0); if (w >= 0) see(w);
}
let cur = null;   // 正在檢討的作業 {r, me}
async function see(i, redo) {
  const { r } = cur, x = r.q[i], box = $('#one'), [mine, conf, sec, ch, , ok] = x.a;
  view.querySelectorAll('.grid button').forEach((b, j) => b.classList.toggle('now', j === i)); box.innerHTML = '<p class="empty">載入題目中…</p>';
  let q, s = null; const show = !redo;
  try { q = await unseal(x.id, 'q', x.key); if (show) s = await unseal(x.id, 's', x.sol); } catch (e) { box.innerHTML = `<p class="empty">${esc(e.message)}</p>`; return; }
  cur.i = i; cur.redo = redo ? { q, p: [] } : null;
  const head = `<div class="qmeta" style="border-top:1px solid var(--line);padding-top:14px"><b class="qn">第 ${num(x.id)} 題</b><b>${esc(q.type)}</b><span class="tagx ${{ ok: 'ok', fix: 'ok', no: 'bad' }[stOf(x)]}">${!ok && !x.f && !mine ? '空白' : stText[stOf(x)]}</span>${mine ? `<span>${CONF[conf]}</span>` : ''}<span>花了 ${secs(sec)}</span>${ch ? `<span>改過 ${ch} 次</span>` : ''}${show ? `<span>${esc(x.tag)}</span>` : ''}${cur.me ? favBox(x.id) : ''}</div>`;
  if (redo) box.innerHTML = head + qHtml(q, order(q, x.id, Math.floor(Math.random() * 1e9) + 1), { relabel: q.mix, pressed: () => false }) + '<p id="rmsg" class="hint" role="status" style="margin:12px 0 0"></p><div class="tools" style="margin-top:10px"><button class="btn pri" data-act="fix" disabled>送出訂正</button><button class="btn" data-act="see" data-i="' + i + '">再看詳解</button></div>';
  else box.innerHTML = `${head}
    ${qHtml(q, q.options, { mark: k => { const m = mine.includes(k), a = show && x.ans.includes(k); return { cls: a ? 'ok' : m ? 'no' : '', note: a ? (m ? '選對' : '正解') : m ? (show ? '不該選' : '你選的') : '' }; } })}
    ${ok ? '' : cur.me ? `<div class="why"><p>這題為什麼錯？</p><div class="chips">${chips('cause', CAUSES.map((t, n) => [n, t]), v => v === x.c)}</div></div>` : x.c >= 0 ? `<p class="hint" style="margin:12px 0 0">學生標的錯因：${CAUSES[x.c]}</p>` : ''}
    ${s ? `<div class="res sol"><p class="verdict">答案 ${esc(x.ans)}</p>${solHtml(s)}</div>${cur.me && !ok && !x.f ? `<div class="tools" style="margin-top:14px"><button class="btn pri" data-act="redo" data-i="${i}">看懂了，訂正這題</button></div>` : ''}` : ''}`;
  showImages(box, { ...q.pic, ...(s ? s.pic : {}) }); box.scrollIntoView({ block: 'start', behavior: 'smooth' });
}
function redoPick(k) {
  const { q } = cur.redo; cur.redo.p = q.type === '單選' ? [k] : cur.redo.p.includes(k) ? cur.redo.p.filter(y => y !== k) : cur.redo.p.concat(k);
  document.querySelectorAll('#one .op').forEach(b => b.setAttribute('aria-pressed', cur.redo.p.includes(b.dataset.op))); $('[data-act=fix]').disabled = !cur.redo.p.length;
}
async function fix(b) {
  const { r, i, redo } = cur, x = r.q[i]; b.disabled = true; $('#rmsg').textContent = '批改中…';
  try {
    const o = await api('fix', { id: r.id, q: x.id, p: redo.p.join('') });
    if (!o.right) { noteFix(r.id, x.id, o); results.set(r.id, r); $('#rmsg').textContent = '還不對，再想一次，或回去看詳解。'; b.disabled = false; return; }
    x.f = 1; r.left = o.left; noteFix(r.id, x.id, o); results.set(r.id, r);
    await resultView(r.id); if (!o.left) toast('這幾題全部訂正完'); else { toast(`訂正完成，還有 ${o.left} 題`); $('.grid').scrollIntoView({ block: 'center' }); }
  } catch (e) { if (e.code === 'auth' || e.code === 'banned') return signOut(e.message); b.disabled = false; const m = $('#rmsg'); m ? m.textContent = e.message : toast(e.message); }
}
const solHtml = s => s.crop ? s.full ? fullHtml('s', s.full) : s.flow ? cutHtml(s.flow, s.size, 'strip', 's', roomPx()) : '<p class="hint">紙本沒有這題的詳解。</p>' : uline(s.solution && s.solution.length ? blocks(s.solution).join('') : '') + imgsHtml('x', s.answer_images || [], false);
async function cause(c) {
  const { r, i } = cur, x = r.q[i], old = x.c; x.c = c; see(i);
  try { await api('cause', { id: r.id, q: x.id, c }); home = null; } catch (e) { x.c = old; toast('錯因沒存到：' + e.message); }
}
function weakView() { view.innerHTML = `<h1>我的弱點</h1><p class="lede">寫過的 ${home.weak.n} 題合計${home.weak.n ? `，正確率 ${pct(home.weak.ok, home.weak.n)}%` : ''}。</p>${weakHtml(home.weak)}`; }
function meView() {
  const p = me.profile;
  view.innerHTML = `<h1>我的資料</h1><p class="lede">資料有錯，或想刪除帳號，請告訴老師。</p><section class="card"><dl class="info"><dt>姓名</dt><dd>${esc(p.name)}</dd><dt>學校</dt><dd>${esc(p.school)}</dd><dt>年級</dt><dd>${esc(p.grade)}</dd><dt>補習班</dt><dd>${esc(p.cram)}</dd><dt>Google 帳號</dt><dd>${esc(me.email)}</dd></dl><div class="tools"><button class="btn sm" data-act="logout">登出</button></div></section><p><a href="privacy.html">個人資料說明</a></p>`;
}

// ---------- 換頁與按鈕 ----------
async function route() {
  const h = location.hash || '#home', top = h.slice(1).split('/')[0];
  document.body.classList.toggle('locked', !me || top === 'do');
  document.querySelectorAll('[data-nav]').forEach(a => a.toggleAttribute('aria-current', a.dataset.nav === (top === 'r' ? 'home' : top === 'drill' ? 'review' : top)));
  if (busy() && top !== 'do' && !run.hid) { lap(); run.hid = Date.now(); keep(); } else if (run && top === 'do' && run.hid) back();   // 切到本站其他頁也算離開
  if (!HW.api) { view.innerHTML = '<p class="empty">系統準備中。</p>'; return; }
  if (!me) return gate();
  if (top === 'do') return run ? doView() : void (location.hash = '#home');
  if (!home || !books) {
    view.innerHTML = '<p class="empty">載入中…</p>';
    try { const [s, b] = await Promise.all([home || favQ.then(() => api('home')), books || fetch('books.json?v=6').then(r => r.json())]); books = b; if (s !== home) take(s); } catch (e) { return fail(e); }
    return route();
  }
  if (top === 't') return me.teacher ? teacherRoute(h) : fail({ message: MSG.teacher }, false);
  if (!me.profile && me.teacher && !location.hash) { location.hash = '#t'; return; }   // 老師登入直接到老師頁；要用學生畫面試寫，再點「題號」填資料
  if (!me.profile) return profileForm();
  if (top === 'r') return resultView(h.slice(3));
  if (top === 'drill') return drillView();
  scrollTo(0, 0); (top === 'weak' ? weakView : top === 'me' ? meView : top === 'review' ? reviewView : homeView)();
}
const ACT = {
  copyUrl: () => copy(location.origin + location.pathname, '已複製，請貼到 Safari 開啟'), reload: () => { if (!run) home = null; route(); }, goto: b => goto(b.dataset.id), sheet: () => { lap(); sheet(); run.on = 0; }, leave, redo: b => see(+b.dataset.i, true), fix, check, onward, start: b => start(b.dataset.id), prev: () => go(run.i - 1), next: () => go(run.i + 1), jump: b => go(+b.dataset.i), see: b => see(+b.dataset.i),
  logout: () => signOut(),
};
document.addEventListener('click', e => {
  const z = e.target.closest('img[data-act=zoom]'); if (z) { z.classList.toggle('big'); return; }
  const b = e.target.closest('button,a[data-act]'); if (!b || b.disabled) return;
  if (b.dataset.act && ACT[b.dataset.act]) { if (b.tagName === 'A') e.preventDefault(); ACT[b.dataset.act](b); }
  else if (b.dataset.op && run && location.hash === '#do') pick(b.dataset.op);
  else if (b.dataset.op && location.hash === '#drill') drillPick(b.dataset.op);
  else if (b.dataset.op && cur && cur.redo) redoPick(b.dataset.op);
  else if (b.dataset.shelf) { shelf = b.dataset.shelf; store('chemHw.shelf', shelf); homeView(); }
  else if (b.dataset.vol) { const l = books.books.filter(x => volOf(x) === b.dataset.vol); shelf = (l.find(x => isOpen(x.code)) || l[0]).code; store('chemHw.shelf', shelf); homeView(); }
  else if (b.dataset.conf && run) { rec(run.cur.id).c = +b.dataset.conf; bar(); keep(); }
  else if (b.dataset.why && run && location.hash === '#do') why(+b.dataset.why);
  else if (b.dataset.cause) cause(+b.dataset.cause);
});
document.addEventListener('submit', async e => {
  if (e.target.id !== 'unlock') return;
  e.preventDefault(); const f = e.target, b = f.querySelector('button'), book = shelf; b.disabled = true; $('#umsg').textContent = '開通中…';
  try { home.open = (await api('unlock', { book, code: f.code.value })).open; toast('已開通'); if (location.hash === '#home' || !location.hash) homeView(); }
  catch (x) { if (x.code === 'auth' || x.code === 'banned') return signOut(x.message); b.disabled = false; $('#umsg').textContent = x.message; }
});
for (const ev of ['copy', 'contextmenu']) document.addEventListener(ev, e => { if (e.target.closest && e.target.closest('.test')) e.preventDefault(); });
addEventListener('hashchange', route);
me = load(ACC); if (me && me.teacher) $('#navT').hidden = false;
addEventListener('DOMContentLoaded', route);
