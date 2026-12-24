// 口袋百題 回家作業（學生端）：照百題原題號一關一關刷 → 伺服器批改 → 收集元素卡 → 訂正完變金卡 → 弱點分析
// 答案不在這裡：交卷前伺服器只給題目的金鑰，批改和詳解都由 backend/Code.gs 決定要不要給。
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
// 一關一張元素卡，跨冊接著排（關卡數不可超過這裡的元素數）
const EL = 'H氫 He氦 Li鋰 Be鈹 B硼 C碳 N氮 O氧 F氟 Ne氖 Na鈉 Mg鎂 Al鋁 Si矽 P磷 S硫 Cl氯 Ar氬 K鉀 Ca鈣 Sc鈧 Ti鈦 V釩 Cr鉻 Mn錳 Fe鐵 Co鈷 Ni鎳 Cu銅 Zn鋅 Ga鎵 Ge鍺 As砷 Se硒 Br溴 Kr氪 Rb銣 Sr鍶 Y釔 Zr鋯 Nb鈮 Mo鉬 Tc鎝 Ru釕 Rh銠 Pd鈀 Ag銀 Cd鎘 In銦 Sn錫'.split(' ').map(x => x.match(/([A-Za-z]+)(.)/).slice(1));
let me = null, home = null, books = null, run = null, skew = 0;

const store = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 無痕模式或空間滿：只影響重新整理後能不能接續 */ } };
const load = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
let toastT; function toast(s) { const t = $('#toast'); t.textContent = s; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2800); }
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
const mmss = ms => { const s = Math.max(0, Math.round(ms / 1000)), z = n => String(n).padStart(2, '0'), h = Math.floor(s / 3600); return (h ? h + ':' + z(Math.floor(s / 60) % 60) : Math.floor(s / 60)) + ':' + z(s % 60); };
const secs = s => s < 60 ? s + ' 秒' : Math.floor(s / 60) + ' 分' + (s % 60 ? ' ' + s % 60 + ' 秒' : '');
const day = ms => new Date(ms).toLocaleString('zh-TW', { timeZone: 'Asia/Taipei', month: 'numeric', day: 'numeric', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false });
const uline = h => h.replace(/\[\[(\/?)(uu?)\]\]/g, (m, end, k) => end ? '</u>' : k === 'uu' ? '<u class="d">' : '<u>');
const chips = (name, list, on) => list.map(([v, t]) => `<button type="button" class="chip" data-${name}="${esc(v)}" aria-pressed="${!!on(v)}">${esc(t)}</button>`).join('');
const MSG = { auth: '登入已過期，請重新登入', busy: '現在使用的人較多，請稍後再試', name: '請填姓名', consent: '請先勾選同意', school: '請填學校', grade: '請選年級', cram: '請選補習班', code: '啟動碼不對，請向老師確認',
  locked: '資料已確認過，不能更改；有錯請告訴老師', banned: '這個帳號已被老師停用，請直接聯絡老師', no_hw: '找不到這一關，請重新整理', order: '要先寫完前一關，才能開這一關', done: '這一關已經交過了', not_done: '還沒交卷',
  teacher: '這個帳號不是老師帳號', goal_name: '請填目標名稱', due: '截止時間要在現在之後', to: '請填這一冊的題號' };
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
function showImages(root, pic) { root.querySelectorAll('img[data-src]').forEach(im => { const b = pic[im.dataset.src.replace(/^x\//, '')]; im.alt = b ? '題目附圖' : '圖片載入失敗'; if (b) { im.src = 'data:image/webp;base64,' + b; im.removeAttribute('data-src'); } }); }
function order(q, id, seed) {   // 選項順序：同一份卷每次打開都一樣，不同人不一樣
  const o = q.options.slice(); if (!q.mix || !seed) return o;
  let x = seed; for (const c of id) x = (x * 31 + c.charCodeAt(0)) >>> 0;
  for (let i = o.length - 1; i > 0; i--) { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; const j = Math.floor(x / 4294967296 * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
  return o;
}
/** 題目＋選項。mark(代號) → {cls, note}：檢討時標對錯 */
function qHtml(q, ops, { relabel, pressed, mark } = {}) {
  const r = { q: { ...q, options: [] }, dir: 'x', tag: '', tg: q.type }, small = (q.images || []).filter(i => i.opt);
  return `<div class="stem">${uline(groupHtml(r, {}) + questionHtml(r, null, { tag: false }))}</div><div class="ops${q.bare && !small.length ? ' letters' : ''}">`
    + ops.map(([k, t], i) => { const m = mark && mark(k), L = relabel ? 'ABCDEFGHIJ'[i] : k;
      return `<button type="button" class="op ${m ? m.cls : ''}" data-op="${k}" ${mark ? 'disabled' : `aria-pressed="${pressed(k)}"`}><span class="k">${L}</span>${q.bare ? '' : `<span>${uline(esc(t))}</span>`}${small.filter(i => i.opt === k).map(i => optImgHtml('x', i)).join('')}<em>${m ? m.note : ''}</em></button>`; }).join('') + '</div>';
}

// ---------- 登入 ----------
// App 的內建瀏覽器（Google 不允許在裡面登入）：已知的 App、iOS 內嵌頁（沒有 Safari 字樣）、Android WebView
const inApp = () => { const u = navigator.userAgent; return /\bLine\/|FBAN|FBAV|Instagram|MicroMessenger|; wv\)/i.test(u) || (/iPhone|iPad|iPod/.test(u) && !/Safari\//.test(u)); };
const copy = async (s, ok = '已複製，可以貼到 Line') => { try { await navigator.clipboard.writeText(s); toast(ok); } catch (e) { prompt('請複製這段文字', s); } };
const privacyHtml = `<details class="priv"><summary>我們會記錄什麼？（個人資料告知）</summary><ul>
  <li><b>蒐集者</b>：周逸化學。</li><li><b>目的</b>：批改回家作業、分析弱點，讓老師了解學習狀況。</li>
  <li><b>項目</b>：Gmail、姓名、學校、年級、補習班；每次作業的答案、把握度、每題花費時間、改答案次數、作答中離開畫面的次數與時間、你自己標的錯因。</li>
  <li><b>自動提醒</b>：系統會依時間和答案規律提醒老師留意，由老師判斷，不會自動處罰。</li>
  <li><b>期間與方式</b>：從你登入起，到你請老師刪除，或停用滿一年由老師清除為止；存在老師的 Google 試算表，只有授課團隊看得到，不公開、不提供給其他人。</li>
  <li><b>你的權利</b>：可以查看、要求更正、停止使用或刪除；請告訴老師，由老師處理。</li>
  <li><b>不提供的影響</b>：不登入就無法在本站寫作業，可以改請老師給紙本，不影響上課權益。</li></ul><p><a href="privacy.html" target="_blank" rel="noopener">完整說明</a></p></details>`;
function gate(msg = '') {
  const u = new URL(location.href);
  if (/\bLine\//i.test(navigator.userAgent) && !u.searchParams.has('openExternalBrowser')) { u.searchParams.set('openExternalBrowser', '1'); location.replace(u); return; }
  view.innerHTML = `<section class="card gate"><h1>一關一關刷完百題</h1><p class="lede">照百題的題號往下寫，寫完一關收集一張元素卡，隨時接著上次的進度。</p>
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
function take(s) { home = s; me.profile = s.profile; me.teacher = s.teacher; store(ACC, me); $('#navT').hidden = !s.teacher; }
function signOut(msg = '') { store(ACC, null); me = home = run = null; cache.clear(); $('#navT').hidden = true; if (window.google && google.accounts) google.accounts.id.disableAutoSelect(); if (location.hash !== '#home') { history.replaceState(null, '', '#home'); } route(); if (msg && $('#gmsg')) $('#gmsg').textContent = msg; }
function profileForm() {
  view.innerHTML = `<form class="card gate" id="pform"><h1>填寫基本資料</h1><p class="lede">${esc(me.email)}</p>
    <div id="fields"><label>真實姓名<input name="name" required maxlength="20" autocomplete="name" value="${esc(me.hint || '')}"></label>
    <label>學校<input name="school" required maxlength="30" placeholder="例：竹北高中"></label>
    <label>年級<select name="grade" required><option value="">請選擇</option>${GRADES.map(g => `<option>${g}</option>`).join('')}</select></label>
    <label>補習班<select name="cram" required><option value="">請選擇</option>${CRAMS.map(c => `<option>${c}</option>`).join('')}</select></label>
    ${me.teacher ? '' : '<label>啟動碼<input name="code" required maxlength="12" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="老師給你的 6 碼"></label>'}
    <p class="warn"><b>請填真實資料。</b>老師依姓名登記作業成績，確認後不能自己更改。</p>
    ${privacyHtml}<label class="ck"><input type="checkbox" name="ok" required> 我已閱讀並同意上面的說明</label></div>
    <div id="check" hidden></div><p id="gmsg" class="hint" role="status"></p>
    <div class="tools"><button class="btn pri">下一步</button><button type="button" class="btn" id="back" hidden>回去修改</button>${me.teacher ? '<a class="link" href="#t">先不用，回老師頁</a>' : ''}</div></form>`;
  const f = $('#pform'), go = f.querySelector('.pri'); let sure = false;
  const step = on => { sure = on; $('#fields').hidden = on; $('#check').hidden = $('#back').hidden = !on; go.textContent = on ? '確認，開始使用' : '下一步'; go.disabled = false; $('#gmsg').textContent = ''; };
  $('#back').onclick = () => step(false);
  f.onsubmit = async e => {
    e.preventDefault();
    const d = { name: f.name.value.trim(), school: f.school.value.trim(), grade: f.grade.value, cram: f.cram.value, code: f.code ? f.code.value.trim() : '' };
    if (!d.name || !d.school) { $('#gmsg').textContent = '姓名和學校都要填'; return; }
    if (!sure) { $('#check').innerHTML = `<p>請再看一次，<b>確認後不能更改</b>：</p><dl><dt>姓名</dt><dd>${esc(d.name)}</dd><dt>學校</dt><dd>${esc(d.school)}</dd><dt>年級</dt><dd>${esc(d.grade)}</dd><dt>補習班</dt><dd>${esc(d.cram)}</dd></dl>`; step(true); scrollTo(0, 0); return; }
    go.disabled = true; $('#gmsg').textContent = '儲存中…';
    try { take(await api('profile', { ...d, consent: f.ok.checked ? CONSENT : '' })); route(); toast('資料已建立'); }
    catch (x) { if (x.code === 'auth' || x.code === 'banned') return signOut(x.message); if (x.code === 'code') step(false); go.disabled = false; $('#gmsg').textContent = x.message; }
  };
}

// ---------- 闖關首頁 ----------
const num = id => +id.split('-')[1], bookOf = c => books.books.find(b => b.code === c);
let LV = null;   // 全部關卡：{id, z 原子序, book, a, b, q:[題號]}
function levels() {
  if (!LV) { LV = []; for (const B of books.books) for (const [a, b] of B.levels) LV.push({ id: `${B.code}-${String(a).padStart(3, '0')}`, z: LV.length + 1, book: B.code, a, b, q: B.q.map(q => q[0]).filter(id => num(id) >= a && num(id) <= b) }); }
  return LV;
}
const lvOf = id => levels().find(l => l.id === id);
/** 一冊的進度；at＝伺服器給的每關摘要 */
function progress(code, at) {
  const lv = levels().filter(l => l.book === code).map(l => { const t = at.filter(a => a.lv === l.id).pop(), q = t && t.q ? Object.values(t.q) : []; return { ...l, at: t, st: !t || t.state === '退回' ? '' : t.state === '作答中' ? 'doing' : q.every(x => x) ? 'gold' : 'done', left: q.filter(x => !x).length }; });
  const ok = lv.filter(l => l.st === 'done' || l.st === 'gold'), next = lv.find(l => !ok.includes(l)), sum = a => a.reduce((s, l) => s + l.q.length, 0);
  return { lv, next, n: sum(ok), all: sum(lv), left: ok.reduce((s, l) => s + l.left, 0), gold: ok.filter(l => l.st === 'gold').length, cards: ok.length, upto: next ? next.a - 1 : lv[lv.length - 1].b };
}
const cardHtml = (l, tag = 'button', attr = '') => { const [sym, zh] = EL[l.z - 1], got = l.st === 'done' || l.st === 'gold';
  return `<${tag} class="el ${l.st || 'lock'} ${l.now ? 'now' : ''}" ${attr} ${tag === 'button' ? `aria-label="第 ${l.a} 到 ${l.b} 題，${l.st === 'gold' ? '金卡，全部訂正完' : got ? `已完成，還有 ${l.left} 題待訂正` : l.now ? '現在要寫的關卡' : l.st === 'doing' ? '寫到一半' : '還沒開'}"` : ''}><i>${l.z}</i><b>${got ? sym : l.now ? '?' : ''}${got || l.now ? '' : '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M7 10V7a5 5 0 0 1 10 0v3h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1zm2 0h6V7a3 3 0 0 0-6 0z"/></svg>'}</b><span>${got ? zh : l.now ? (l.st === 'doing' ? '寫一半' : '下一關') : ''}</span><small>${l.a}–${l.b}</small>${got && l.left ? `<em>${l.left}</em>` : ''}</${tag}>`; };
function streak(at) {   // 連續幾天有交卷（今天還沒寫，算到昨天）
  const days = new Set(at.filter(a => a.state === '已交').map(a => a.end.slice(0, 10))), d = k => new Date(Date.now() + skew + 8 * 36e5 - k * 864e5).toISOString().slice(0, 10);
  let k = days.has(d(0)) ? 0 : 1, n = 0; while (days.has(d(k))) { n++; k++; } return n;
}
let shelf = null;
function goalHtml(g) {
  const p = progress(g.book, home.at), qs = levels().filter(l => l.book === g.book && l.a <= g.to), left = qs.filter(l => !p.lv.some(x => x.id === l.id && (x.st === 'done' || x.st === 'gold'))), over = g.due < Date.now() + skew;
  return `<section class="card goal ${left.length ? over ? 'late' : '' : 'ok'}"><b>${esc(g.name)}</b><span>${esc(day(g.due))} 前，${esc(bookOf(g.book).name)}刷到第 ${g.to} 題</span><strong>${left.length ? `${over ? '已過期，' : ''}還差 ${left.length} 關（${left.reduce((s, l) => s + l.q.length, 0)} 題）` : '已達成'}</strong></section>`;
}
function homeView() {
  const last = home.at[home.at.length - 1]; if (!shelf) shelf = load('chemHw.shelf') || (last ? last.lv.split('-')[0] : books.books[0].code); if (!bookOf(shelf)) shelf = books.books[0].code;
  const p = progress(shelf, home.at), all = books.books.map(b => progress(b.code, home.at)), tot = k => all.reduce((s, x) => s + x[k], 0), days = streak(home.at);
  if (p.next) { const x = p.lv.find(l => l.id === p.next.id); x.now = true; p.next = x; }
  view.innerHTML = `${home.goals.map(goalHtml).join('')}
    <div class="chips" style="margin-bottom:14px">${chips('shelf', books.books.map(b => [b.code, b.name]), v => v === shelf)}</div>
    <section class="card hero"><div class="big"><b>${p.n}</b><span>／${p.all} 題</span><strong>${pct(p.n, p.all)}%</strong></div><div class="prog fat"><b style="width:${p.n / p.all * 100}%"></b></div>
      ${p.next ? `<button class="btn pri wide" data-act="ready" data-id="${p.next.id}">${p.next.st === 'doing' ? '繼續寫' : p.next.at ? '老師請你重寫' : p.n ? '接著刷' : '開始刷'}：第 ${p.next.a}–${p.next.b} 題</button>` : `<p class="fin">整本刷完了${p.left ? `，還有 ${p.left} 題可以訂正` : '，而且全部訂正完！'}</p>`}
      ${p.left && p.next ? `<p class="hint" style="margin:10px 0 0">有 ${p.left} 題待訂正。點有紅色數字的卡片去訂正，訂正完會變金卡。</p>` : ''}</section>
    <section class="card"><h2>元素卡 ${p.cards}／${p.lv.length}${p.gold ? `<span class="tagx gold">金卡 ${p.gold}</span>` : ''}</h2><div class="els">${p.lv.map(l => cardHtml(l, 'button', `data-act="card" data-id="${l.id}"`)).join('')}</div></section>
    <div class="stats three"><div class="stat"><b>${tot('n')}</b>累積題數</div><div class="stat"><b>${days} 天</b>連續刷題</div><div class="stat"><b>${Math.round(home.at.reduce((s, a) => s + (a.state === '已交' ? +a.min || 0 : 0), 0))} 分</b>累積時間</div></div>`;
}
function card(id) {
  const p = progress(lvOf(id).book, home.at), l = p.lv.find(x => x.id === id);
  if (l.st === 'done' || l.st === 'gold') location.hash = '#r/' + l.at.id; else if (p.next && p.next.id === id) ready(id); else toast(`先寫完第 ${p.next.a}–${p.next.b} 題，才會開這一關`);
}
function skipText(l) { const s = bookOf(l.book).skip.filter(n => n >= l.a && n <= l.b); return s.length ? `第 ${s.join('、')} 題不在線上（多半是非選題），請看紙本百題。` : ''; }
function ready(id) {   // 開始前先講清楚規則；第一關才列完整規則
  const l = lvOf(id), at = home.at.filter(a => a.lv === id).pop(), first = !home.at.some(a => a.state === '已交');
  if (at && at.state === '作答中') return start(id);
  view.innerHTML = `<section class="card gate"><h1>第 ${l.a}–${l.b} 題</h1><p class="lede">${esc(bookOf(l.book).name)}・線上 ${l.q.length} 題・寫完收集第 ${l.z} 張元素卡</p>${skipText(l) ? `<p class="hint">${skipText(l)}</p>` : ''}<ul class="rules">
    ${first ? '<li>題號和紙本百題一樣，但<b>選項順序每個人不同</b>，抄同學的代號沒有用。</li>' : ''}
    <li>每題選完答案，再選<b>把握度</b>。用猜的就老實選「用猜的」，不會扣分。</li>
    ${first ? '<li>系統會記錄每題時間、改答案次數和<b>離開這個畫面的次數</b>，老師看得到。</li>' : ''}
    <li>寫完這一關才會批改。答錯沒關係，訂正完一樣拿金卡。</li></ul>
    <div class="tools"><button class="btn pri" data-act="start" data-id="${esc(id)}">開始</button><a class="link" href="#home" data-act="reload">先不要</a></div></section>`; scrollTo(0, 0);
}
async function start(id) {
  view.innerHTML = '<p class="empty">載入題目中…</p>';
  try {
    const p = await api('start', { lv: id }), d = load(DRAFT + p.id) || {};
    run = { ...p, a: d.a || {}, i: d.i || 0, out: d.out || 0, outs: d.outs || 0, hid: d.hid || 0, on: 0 };
    back();   // 上次離開後到現在也算離開畫面
    if (location.hash === '#do') doView(); else location.hash = '#do';
  } catch (e) { if (e.code === 'done' || e.code === 'order') { toast(e.message); home = null; return route(); } fail(e); }
}

// ---------- 作答 ----------
const rec = id => run.a[id] || (run.a[id] = { p: [], c: -1, t: 0, ch: 0, s: '' });
const done = id => { const x = run.a[id]; return x && x.p.length && x.c >= 0; };
function keep() { if (run) store(DRAFT + run.id, { a: run.a, i: run.i, out: run.out, outs: run.outs, hid: run.hid }); }
function lap() { if (run && run.on) { const id = run.q[run.i] && run.q[run.i][0]; if (id) rec(id).t += Date.now() - run.on; run.on = 0; } }   // 把這段時間記到目前這題
function away() { if (run && !run.hid && location.hash === '#do') { lap(); run.hid = Date.now(); keep(); } }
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
  view.innerHTML = `<div class="qmeta"><span>這一關 ${run.i + 1}／${run.q.length}</span><b id="clock" role="timer" aria-live="off"></b></div><div class="prog"><b style="width:${pct(run.i, run.q.length)}%"></b></div>
    <article class="card test" style="${esc(mark())}"><div class="qmeta"><b class="qn">第 ${num(id)} 題</b><b>${esc(q.type)}</b>${q.type === '多選' ? '<span>可選一個以上</span>' : ''}</div>${qHtml(q, ops, { relabel: q.mix, pressed: k => x.p.includes(k) })}${/原子量|週期表|克|公斤|\d ?m?g(?![a-z])/.test([...((q.group || {}).stem || []), ...q.stem, ...q.options.map(o => o[1])].join('')) ? `<details class="aw"><summary>常用原子量</summary><p>${AW}</p></details>` : ''}
    <div class="conf" id="conf"></div></article><div class="bar" id="qbar"></div>`;
  showImages(view, q.pic); bar(); scrollTo(0, 0); if (!document.hidden) run.on = Date.now();
  const nx = run.q[run.i + 1]; if (nx) unseal(nx[0], 'q', nx[1]).catch(() => {});
}
function bar() {
  const x = rec(run.cur.id), last = run.i === run.q.length - 1;
  view.querySelectorAll('.op').forEach(b => b.setAttribute('aria-pressed', x.p.includes(b.dataset.op)));
  $('#conf').innerHTML = x.p.length ? `<p>這題有多少把握？</p><div class="chips">${chips('conf', CONF.map((t, i) => [i, t]), v => v === x.c)}</div>` : '';
  $('#qbar').innerHTML = `<button class="btn" data-act="prev" ${run.i ? '' : 'disabled'}>上一題</button><span class="grow">${x.p.length && x.c < 0 ? '先選把握度' : ''}</span>${x.p.length ? `<button class="btn pri" data-act="next" ${x.c < 0 ? 'disabled' : ''}>${last ? '檢查並交卷' : '下一題'}</button>` : `<button class="btn" data-act="next">${last ? '檢查並交卷' : '先跳過'}</button>`}`;
}
function pick(k) {
  const { q, ops, id } = run.cur, x = rec(id), had = x.p.join('');
  if (q.type === '單選') x.p = [k]; else x.p = x.p.includes(k) ? x.p.filter(y => y !== k) : x.p.concat(k);
  if (had && had !== x.p.join('') && (q.type === '單選' || x.c >= 0)) x.ch++;
  x.s = ops.map(([o], i) => x.p.includes(o) ? 'ABCDEFGHIJ'[i] : '').join(''); if (!x.p.length) x.c = -1;
  bar(); keep();
}
function go(i) { lap(); run.i = i; keep(); doView(); }
function sheet() {   // 交卷前檢查
  run.on = 0; const miss = run.q.filter(([id]) => !done(id)).length, unsure = run.q.filter(([id]) => done(id) && run.a[id].c < 2).length;
  view.innerHTML = `<div class="qmeta"><span>第 ${lvOf(run.lv).a}–${lvOf(run.lv).b} 題</span><b id="clock" role="timer" aria-live="off"></b></div><h1>${miss ? `還有 ${miss} 題沒寫` : '全部寫完了'}</h1><p class="lede">${unsure ? `有 ${unsure} 題沒把握，可以點題號回去再看。` : '點題號可以回去檢查。'}交卷後不能修改。</p>
    <div class="grid">${run.q.map(([id], i) => `<button data-act="jump" data-i="${i}" class="${done(id) ? 'done' : ''}" aria-label="第 ${num(id)} 題${done(id) ? '' : '，沒寫'}">${num(id)}</button>`).join('')}</div>
    <p id="smsg" class="hint" role="status"></p><div class="tools"><button class="btn pri" data-act="send">${miss ? '確定交卷，空白算錯' : '交卷'}</button><button class="btn" data-act="jump" data-i="0">從頭檢查</button></div>`; scrollTo(0, 0);
}
async function send() {
  if (!run || run.sending) return; lap(); run.sending = true; keep(); const id = run.id;
  if (run.i < run.q.length) { run.i = run.q.length; sheet(); }
  view.querySelectorAll('button').forEach(b => { b.disabled = true; }); $('#smsg').textContent = '批改中…';
  const a = {}; for (const [q] of run.q) { const x = run.a[q]; if (x) a[q] = [x.p.join(''), Math.max(0, x.c), Math.round(x.t / 1000), x.ch, x.s]; }
  try { const r = await api('submit', { id, a, out: run.out, outs: run.outs }); store(DRAFT + id, null); run = null; home = null; results.set(id, r); fresh = id; location.hash = '#r/' + id; }
  catch (e) {
    if (run) run.sending = false; if (e.code === 'auth' || e.code === 'banned') return signOut(e.message);
    sheet(); $('#smsg').textContent = `${e.message}。答案還在這台裝置，請再按一次交卷。`;
  }
}

// ---------- 結果與弱點 ----------
const results = new Map();
const isWeak = (c, avg) => c[0] >= 3 && (c[1] / c[0] < 0.6 || c[1] / c[0] < avg - 0.2);
/** 弱點分析；who＝'你' 或學生姓名 */
function weakHtml(w, who = '你', cls = false) {
  if (!w.n) return '<p class="empty">寫完第一關，這裡就會有分析。</p>';
  const avg = w.ok / w.n, ab = w.ab.map((c, i) => ({ name: books.ability[i], c })).filter(x => x.c[0]), weak = ab.filter(x => isWeak(x.c, avg)).sort((a, b) => a.c[1] / a.c[0] - b.c[1] / b.c[0]);
  const row = (name, c, wide) => `<div class="wrow ${wide ? 'wide' : ''} ${isWeak(c, avg) ? 'weak' : ''}"><span>${esc(name)}</span><span class="prog"><b style="width:${pct(c[1], c[0])}%"></b></span><b class="p">${pct(c[1], c[0])}%</b><small>${c[1]}／${c[0]} 題</small></div>`;
  const tp = Object.entries(w.tp).map(([k, c]) => { const [b, t] = k.split('|'), B = books.books.find(x => x.code === b); return { name: B ? B.topics[t] : k, c }; }).sort((a, b) => a.c[1] / a.c[0] - b.c[1] / b.c[0]);
  const [mis, un, luck, sure] = w.kind, tips = weak.slice(0, 2).map(x => `<b>${esc(x.name)}</b>（答對 ${pct(x.c[1], x.c[0])}%）：${ADVICE[x.name]}`);
  if (mis >= 2) tips.push(`<b>有 ${mis} 題選「確定」卻答錯</b>：這是觀念記錯，比不會更要優先改。`);
  const cs = w.cause.map((n, i) => [CAUSES[i], n]).filter(x => x[1]).sort((a, b) => b[1] - a[1]);
  if (cs.length && cs[0][1] >= 2 && cs[0][0] === '題目看錯') tips.push('<b>常看錯題目</b>：先圈出「何者錯誤」「應選幾項」再作答。');
  if (cs.length && cs[0][1] >= 2 && /計算錯|粗心/.test(cs[0][0])) tips.push('<b>常算錯</b>：寫完先估一次數量級和單位。');
  const slow = w.ref ? w.sec / w.ref : 0;
  return `${tips.length ? `<section class="card"><h2>${cls ? '全班先補這些' : '先補這些'}</h2><ul class="advice">${tips.map(t => `<li>${t}</li>`).join('')}</ul></section>` : w.n < 10 ? '<p class="hint">題數還少，多刷幾關會更準。</p>' : '<p class="hint">沒有明顯偏低的能力。</p>'}
    <section class="card"><h2>能力</h2>${ab.map(x => row(x.name, x.c)).join('')}<p class="hint" style="margin:10px 0 0">一題可能同時考兩種以上能力。紅色＝至少 3 題，且答對率不到 60% 或比平均低 20 個百分點。</p></section>
    <section class="card"><h2>把握度和對錯</h2><div class="four"><div><b>${sure}</b>確定，答對<small>真的會</small></div><div><b>${luck}</b>沒把握，答對<small>不算真的會，要再看</small></div><div class="${mis ? 'hot' : ''}"><b>${mis}</b>確定，答錯<small>觀念記錯，最優先</small></div><div><b>${un}</b>沒把握，答錯<small>還沒學會</small></div></div></section>
    <section class="card"><h2>題型</h2>${tp.map(x => row(x.name, x.c, true)).join('')}</section>
    ${cs.length ? `<section class="card"><h2>${cls ? '學生' : '自己'}標的錯因</h2>${cs.map(([n, c]) => `<div class="wrow wide"><span>${esc(n)}</span><span class="prog"><b style="width:${pct(c, cs[0][1])}%"></b></span><b class="p">${c}</b><small>題</small></div>`).join('')}</section>` : ''}
    <section class="card"><h2>速度</h2><p style="margin:0">平均每題 ${secs(Math.round(w.sec / w.n))}，${slow < 0.5 ? '比參考時間快很多，確認有把題目讀完' : slow > 1.5 ? '比參考時間慢，先練熟再求快' : '和參考時間差不多'}。<span class="hint">參考時間依題目長度和難度估算，每題約 ${secs(Math.round(w.ref / w.n))}。</span></p></section>`;
}
const statHtml = r => `<div class="stats three"><div class="stat"><b>${esc(r.acc)}</b>正確率（${esc(r.right)}／${r.q.length}）</div><div class="stat"><b>${esc(r.sure)}</b>有把握又答對</div><div class="stat"><b>${esc(r.min)} 分</b>花費時間</div></div>`;
const stOf = x => x.a[5] ? 'ok' : x.f ? 'fix' : 'no', stText = { ok: '答對', fix: '訂正完成', no: '待訂正' };
const gridHtml = r => `<div class="grid">${r.q.map((x, i) => `<button data-act="see" data-i="${i}" class="${stOf(x)}" aria-label="第 ${num(x.id)} 題，${stText[stOf(x)]}">${num(x.id)}</button>`).join('')}</div>`;
let fresh = '';   // 剛交卷的那一關：顯示收集動畫
async function resultView(id) {
  view.innerHTML = '<p class="empty">載入結果中…</p>';
  let r = results.get(id);
  try { if (!r) results.set(id, r = await api('result', { id })); if (!home) take(await api('home')); } catch (e) { return fail(e); }   // 標錯因後會清掉 home，這裡補抓
  if (location.hash !== '#r/' + id) return;
  const l = lvOf(r.lv), p = progress(l.book, home.at), nx = p.next, left = r.q.filter(x => !x.a[5] && !x.f).length, isNew = fresh === id; fresh = '';
  view.innerHTML = `<section class="card got ${isNew ? 'pop' : ''}">${cardHtml({ ...l, st: left ? 'done' : 'gold', left }, 'div')}<div><h1>${isNew ? `收集到 ${EL[l.z - 1].join(' ')}！` : `第 ${l.a}–${l.b} 題`}</h1><p class="lede" id="gotMsg">${left ? `還有 ${left} 題待訂正，訂正完變金卡。` : '這一關全部會了，拿到金卡。'}</p><div class="prog fat"><b style="width:${p.n / p.all * 100}%"></b></div><p class="hint" style="margin:0">${esc(bookOf(l.book).name)} ${p.n}／${p.all} 題</p></div></section>
    ${statHtml(r)}<section class="card"><h2>逐題檢討</h2><p class="hint">${left ? '點紅色的題：先標為什麼錯，看完詳解再訂正。' : '點題號可以看詳解。'}</p>${gridHtml(r)}<div id="one"></div></section>
    <div class="tools">${nx ? `<button class="btn ${left ? '' : 'pri'}" data-act="ready" data-id="${nx.id}">下一關：第 ${nx.a}–${nx.b} 題</button>` : ''}<a class="link" href="#home">回進度</a></div>`;
  cur = { r, me: true }; scrollTo(0, 0);
}
let cur = null;   // 正在檢討的作業 {r, me}
async function see(i, redo) {
  const { r } = cur, x = r.q[i], box = $('#one'), [mine, conf, sec, ch, , ok] = x.a;
  view.querySelectorAll('.grid button').forEach((b, j) => b.classList.toggle('now', j === i)); box.innerHTML = '<p class="empty">載入題目中…</p>';
  let q, s = null; const show = !redo && (!cur.me || ok || x.c >= 0);   // 先想為什麼錯，才給答案和詳解
  try { q = await unseal(x.id, 'q', x.key); if (show) s = await unseal(x.id, 's', x.sol); } catch (e) { box.innerHTML = `<p class="empty">${esc(e.message)}</p>`; return; }
  cur.i = i; cur.redo = redo ? { q, p: [] } : null;
  const head = `<div class="qmeta" style="border-top:1px solid var(--line);padding-top:14px"><b class="qn">第 ${num(x.id)} 題</b><b>${esc(q.type)}</b><span class="tagx ${{ ok: 'ok', fix: 'ok', no: 'bad' }[stOf(x)]}">${!ok && !x.f && !mine ? '空白' : stText[stOf(x)]}</span>${mine ? `<span>${CONF[conf]}</span>` : ''}<span>花了 ${secs(sec)}</span>${ch ? `<span>改過 ${ch} 次</span>` : ''}${show ? `<span>${esc(x.tag)}</span>` : ''}</div>`;
  if (redo) box.innerHTML = head + qHtml(q, order(q, x.id, Math.floor(Math.random() * 1e9) + 1), { relabel: q.mix, pressed: () => false }) + '<p id="rmsg" class="hint" role="status" style="margin:12px 0 0"></p><div class="tools" style="margin-top:10px"><button class="btn pri" data-act="fix" disabled>送出訂正</button><button class="btn" data-act="see" data-i="' + i + '">再看詳解</button></div>';
  else box.innerHTML = `${head}
    ${qHtml(q, q.options, { mark: k => { const m = mine.includes(k), a = show && x.ans.includes(k); return { cls: a ? 'ok' : m ? 'no' : '', note: a ? (m ? '選對' : '正解') : m ? (show ? '不該選' : '你選的') : '' }; } })}
    ${ok ? '' : cur.me ? `<div class="why"><p>這題為什麼錯？${x.c < 0 ? '選了就能看詳解' : ''}</p><div class="chips">${chips('cause', CAUSES.map((t, n) => [n, t]), v => v === x.c)}</div></div>` : x.c >= 0 ? `<p class="hint" style="margin:12px 0 0">學生標的錯因：${CAUSES[x.c]}</p>` : ''}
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
    if (!o.right) { $('#rmsg').textContent = '還不對，再想一次，或回去看詳解。'; b.disabled = false; return; }
    x.f = 1; r.left = o.left; const h = home && home.at.find(a => a.id === r.id); if (h && h.q) h.q[x.id] = 1;
    if (!o.left) fresh = r.id; await resultView(r.id); if (!o.left) { $('.got h1').textContent = '變成金卡了！'; toast('這一關全部訂正完'); } else { toast(`訂正完成，還有 ${o.left} 題`); $('.grid').scrollIntoView({ block: 'center' }); }
  } catch (e) { if (e.code === 'auth' || e.code === 'banned') return signOut(e.message); b.disabled = false; const m = $('#rmsg'); m ? m.textContent = e.message : toast(e.message); }
}
const solHtml = s => uline(s.solution && s.solution.length ? blocks(s.solution).join('') : '') + imgsHtml('x', s.answer_images || [], false);
async function cause(c) {
  const { r, i } = cur, x = r.q[i], old = x.c; x.c = c; see(i);
  try { await api('cause', { id: r.id, q: x.id, c }); home = null; } catch (e) { x.c = old; toast('錯因沒存到：' + e.message); }
}
function weakView() { view.innerHTML = `<h1>我的弱點</h1><p class="lede">${home.weak.times} 關、${home.weak.n} 題合計${home.weak.n ? `，正確率 ${pct(home.weak.ok, home.weak.n)}%` : ''}。</p>${weakHtml(home.weak)}`; }
function meView() {
  const p = me.profile;
  view.innerHTML = `<h1>我的資料</h1><p class="lede">資料有錯，或想刪除帳號，請告訴老師。</p><section class="card"><dl class="info"><dt>姓名</dt><dd>${esc(p.name)}</dd><dt>學校</dt><dd>${esc(p.school)}</dd><dt>年級</dt><dd>${esc(p.grade)}</dd><dt>補習班</dt><dd>${esc(p.cram)}</dd><dt>Google 帳號</dt><dd>${esc(me.email)}</dd></dl><div class="tools"><button class="btn sm" data-act="logout">登出</button></div></section><p><a href="privacy.html">個人資料說明</a></p>`;
}

// ---------- 換頁與按鈕 ----------
async function route() {
  const h = location.hash || '#home', top = h.slice(1).split('/')[0];
  document.body.classList.toggle('locked', !me || top === 'do');
  document.querySelectorAll('[data-nav]').forEach(a => a.toggleAttribute('aria-current', a.dataset.nav === (top === 'r' ? 'home' : top)));
  if (run && top !== 'do' && !run.hid) { lap(); run.hid = Date.now(); keep(); } else if (run && top === 'do' && run.hid) back();   // 切到本站其他頁也算離開
  if (!HW.api) { view.innerHTML = '<p class="empty">系統準備中。</p>'; return; }
  if (!me) return gate();
  if (top === 'do') return run ? doView() : void (location.hash = '#home');
  if (!home || !books) {
    view.innerHTML = '<p class="empty">載入中…</p>';
    try { const [s, b] = await Promise.all([home || api('home'), books || fetch('books.json?v=3').then(r => r.json())]); books = b; if (s !== home) take(s); } catch (e) { return fail(e); }
    return route();
  }
  if (top === 't') return me.teacher ? teacherRoute(h) : fail({ message: MSG.teacher }, false);
  if (!me.profile && me.teacher && !location.hash) { location.hash = '#t'; return; }   // 老師登入直接到老師頁；要用學生畫面試寫，再點「闖關」填資料
  if (!me.profile) return profileForm();
  if (top === 'r') return resultView(h.slice(3));
  scrollTo(0, 0); (top === 'weak' ? weakView : top === 'me' ? meView : homeView)();
}
const ACT = {
  copyUrl: () => copy(location.origin + location.pathname, '已複製，請貼到 Safari 開啟'), reload: () => { if (!run) home = null; route(); }, ready: b => { if (location.hash !== '#home') { history.pushState(null, '', '#home'); document.querySelectorAll('[data-nav]').forEach(a => a.toggleAttribute('aria-current', a.dataset.nav === 'home')); } ready(b.dataset.id); }, card: b => card(b.dataset.id), redo: b => see(+b.dataset.i, true), fix, start: b => start(b.dataset.id), prev: () => go(run.i - 1), next: () => go(run.i + 1), jump: b => go(+b.dataset.i), send, see: b => see(+b.dataset.i),
  logout: () => signOut(),
};
document.addEventListener('click', e => {
  const b = e.target.closest('button,a[data-act]'); if (!b || b.disabled) return;
  if (b.dataset.act && ACT[b.dataset.act]) { if (b.tagName === 'A') e.preventDefault(); ACT[b.dataset.act](b); }
  else if (b.dataset.op && run && location.hash === '#do') pick(b.dataset.op);
  else if (b.dataset.op && cur && cur.redo) redoPick(b.dataset.op);
  else if (b.dataset.shelf) { shelf = b.dataset.shelf; store('chemHw.shelf', shelf); homeView(); }
  else if (b.dataset.conf && run) { rec(run.cur.id).c = +b.dataset.conf; bar(); keep(); }
  else if (b.dataset.cause) cause(+b.dataset.cause);
});
for (const ev of ['copy', 'contextmenu']) document.addEventListener(ev, e => { if (e.target.closest && e.target.closest('.test')) e.preventDefault(); });
addEventListener('hashchange', route);
me = load(ACC); if (me && me.teacher) $('#navT').hidden = false;
addEventListener('DOMContentLoaded', route);
