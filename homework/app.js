// 口袋百題 回家作業（學生端）：登入 → 看作業 → 計時作答 → 伺服器批改 → 弱點分析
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
  locked: '資料已確認過，不能更改；有錯請告訴老師', banned: '這個帳號已被老師停用，請直接聯絡老師', no_hw: '找不到這份作業，請重新整理', closed: '這份作業已經截止', done: '這份作業已經交過了', not_done: '還沒交卷',
  empty: '這個範圍沒有題目，請放寬題型或難度', teacher: '這個帳號不是老師帳號', hw_name: '請填作業名稱', due: '截止時間要在現在之後' };
async function api(action, data = {}) {
  let r;
  try { r = await (await fetch(HW.api, { method: 'POST', body: JSON.stringify({ action, session: me && me.session, ...data }) })).json(); }   // 純文字內容，不觸發 CORS 預檢
  catch (e) { throw Object.assign(new Error('連不上伺服器，請檢查網路'), { code: 'net' }); }
  if (!r.ok) throw Object.assign(new Error(MSG[r.error] || '伺服器忙碌，請稍後再試'), { code: r.error });
  if (r.now) skew = r.now - Date.now();   // 倒數以伺服器時間為準，改手機時鐘沒有用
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
const inApp = () => /\bLine\/|FBAN|FBAV|Instagram|MicroMessenger/i.test(navigator.userAgent);   // Google 不允許在這些 App 的內建瀏覽器登入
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
  view.innerHTML = `<section class="card gate"><h1>登入後寫作業</h1><p class="lede">每個人抽到的題目不同，交卷後看正確率、花費時間和弱點。</p>
    ${inApp() ? '<p class="warn">請改用 Safari 或 Chrome 開啟：點右上角選單，選「用瀏覽器開啟」。Google 不允許在這個 App 裡登入。</p>' : '<div id="gbtn"></div>'}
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
    <label>啟動碼<input name="code" required maxlength="12" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="老師給你的 6 碼"></label>
    <p class="warn"><b>請填真實資料。</b>老師依姓名登記作業成績，確認後不能自己更改。</p>
    ${privacyHtml}<label class="ck"><input type="checkbox" name="ok" required> 我已閱讀並同意上面的說明</label></div>
    <div id="check" hidden></div><p id="gmsg" class="hint" role="status"></p>
    <div class="tools"><button class="btn pri">下一步</button><button type="button" class="btn" id="back" hidden>回去修改</button>${me.teacher ? '<a class="link" href="#t">我是老師，直接到老師頁</a>' : ''}</div></form>`;
  const f = $('#pform'), go = f.querySelector('.pri'); let sure = false;
  const step = on => { sure = on; $('#fields').hidden = on; $('#check').hidden = $('#back').hidden = !on; go.textContent = on ? '確認，開始使用' : '下一步'; go.disabled = false; $('#gmsg').textContent = ''; };
  $('#back').onclick = () => step(false);
  f.onsubmit = async e => {
    e.preventDefault();
    const d = { name: f.name.value.trim(), school: f.school.value.trim(), grade: f.grade.value, cram: f.cram.value, code: f.code.value.trim() };
    if (!d.name || !d.school) { $('#gmsg').textContent = '姓名和學校都要填'; return; }
    if (!sure) { $('#check').innerHTML = `<p>請再看一次，<b>確認後不能更改</b>：</p><dl><dt>姓名</dt><dd>${esc(d.name)}</dd><dt>學校</dt><dd>${esc(d.school)}</dd><dt>年級</dt><dd>${esc(d.grade)}</dd><dt>補習班</dt><dd>${esc(d.cram)}</dd></dl>`; step(true); scrollTo(0, 0); return; }
    go.disabled = true; $('#gmsg').textContent = '儲存中…';
    try { take(await api('profile', { ...d, consent: f.ok.checked ? CONSENT : '' })); route(); toast('資料已建立'); }
    catch (x) { if (x.code === 'auth' || x.code === 'banned') return signOut(x.message); if (x.code === 'code') step(false); go.disabled = false; $('#gmsg').textContent = x.message; }
  };
}

// ---------- 作業列表 ----------
const draftHas = id => !!load(DRAFT + id);
function homeView() {
  const list = home.hw || [];
  const card = h => {
    const a = h.at, doing = a && a.state === '作答中', done = a && a.state === '已交', redo = a && a.state === '退回';
    const left = h.due && h.due - Date.now() - skew;
    return `<article class="card hw"><div><h2>${esc(h.name)}</h2><p>${h.n} 題・${h.limit ? `限時 ${h.limit} 分鐘` : '不限時'}${h.due ? `・${h.open ? `<span class="${left < 864e5 ? 'tagx bad' : ''}">${esc(day(h.due))} 截止</span>` : '已截止'}` : ''}</p>
      ${done ? `<p>正確率 <b>${esc(a.acc)}</b>・花了 ${esc(a.min)} 分鐘・${h.solOpen ? '詳解已開放' : '詳解截止後開放'}</p>` : redo ? '<p><span class="tagx bad">老師請你重做</span></p>' : doing ? '<p><span class="tagx bad">還沒交卷</span></p>' : ''}</div>
      ${done ? `<a class="btn" style="text-decoration:none" href="#r/${esc(a.id)}">看結果</a>` : h.open || doing ? `<button class="btn pri" data-act="ready" data-id="${esc(h.id)}">${doing ? '繼續作答' : redo ? '重做' : '開始'}</button>` : '<span class="tagx">未交</span>'}</article>`;
  };
  const todo = list.filter(h => !(h.at && h.at.state === '已交') && (h.open || h.at && h.at.state === '作答中')), rest = list.filter(h => !todo.includes(h));
  view.innerHTML = `<h1>${esc(me.profile.name)}，${todo.length ? `有 ${todo.length} 份作業要寫` : '目前沒有要寫的作業'}</h1><p class="lede">${todo.length ? '找一段不會被打斷的時間，開始後就會計時。' : '老師派新作業時會出現在這裡。'}</p>${todo.map(card).join('')}${rest.length ? `<h2 style="margin-top:24px">寫過的作業</h2>${rest.map(card).join('')}` : ''}`;
}
function ready(id) {   // 開始前先講清楚規則
  const h = home.hw.find(x => x.id === id), doing = h.at && h.at.state === '作答中';
  if (doing) return start(id);
  view.innerHTML = `<section class="card gate"><h1>${esc(h.name)}</h1><p class="lede">${h.n} 題・${h.limit ? `限時 ${h.limit} 分鐘，按下開始就倒數，時間到自動交卷` : '不限時，但會記錄花費時間'}</p><ul class="rules">
    <li>每個人的<b>題目、題序和選項順序都不一樣</b>，問同學「第幾題選什麼」沒有用。</li>
    <li>每題選完答案，再選<b>把握度</b>。用猜的就老實選「用猜的」，不會扣分，弱點分析才準。</li>
    <li>系統會記錄每題時間、改答案次數和<b>離開這個畫面的次數</b>，老師看得到。</li>
    <li>計算題請準備紙筆。只能交一次卷。</li></ul>
    <div class="tools"><button class="btn pri" data-act="start" data-id="${esc(id)}">開始作答</button><a class="link" href="#home" data-act="reload">先不要</a></div></section>`; scrollTo(0, 0);
}
async function start(id) {
  view.innerHTML = '<p class="empty">抽題中…</p>';
  try {
    const p = await api('start', { hw: id }), d = load(DRAFT + p.id) || {};
    run = { ...p, a: d.a || {}, i: d.i || 0, out: d.out || 0, outs: d.outs || 0, hid: d.hid || 0, on: 0 };
    back();   // 上次離開後到現在也算離開畫面
    if (location.hash === '#do') doView(); else location.hash = '#do';
  } catch (e) { if (e.code === 'done' || e.code === 'closed') { toast(e.message); home = null; return route(); } fail(e); }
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
const leftMs = () => run.limit ? run.start + run.limit * 60000 - Date.now() - skew : 0;
setInterval(() => {
  if (!run || location.hash !== '#do' || run.sending) return;
  const el = $('#clock');
  if (el) { el.textContent = run.limit ? '剩 ' + mmss(leftMs()) : mmss(Object.values(run.a).reduce((s, x) => s + x.t, 0) + (run.on ? Date.now() - run.on : 0)); el.classList.toggle('late', !!run.limit && leftMs() < 60000); }
  if (run.limit && leftMs() <= 0 && !run.up) { run.up = true; toast('時間到，自動交卷'); send(); }
}, 500);
const mark = () => { const t = esc(`${me.profile.name} ${me.email.split('@')[0]}`); return `background-image:url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="210" height="120"><text x="10" y="80" transform="rotate(-18 100 60)" font-size="13" fill="#7a8f94" fill-opacity=".2">${t}</text></svg>`).replace(/'/g, '%27')}")`; };   // 淡淡的姓名浮水印，截圖外傳看得出是誰
async function doView() {
  if (!run) { location.hash = '#home'; return; }
  if (run.i >= run.q.length) return sheet();
  const [id, key] = run.q[run.i]; view.innerHTML = '<p class="empty">載入題目中…</p>'; run.on = 0;
  let q; try { q = await unseal(id, 'q', key); } catch (e) { view.innerHTML = '<p class="empty">題目載入失敗，請檢查網路。<br><br><button class="btn" data-act="reload">再試一次</button></p>'; return; }
  if (!run || location.hash !== '#do' || (run.q[run.i] || [])[0] !== id) return;
  const ops = order(q, id, run.seed), x = rec(id); run.cur = { q, ops, id };
  view.innerHTML = `<div class="qmeta"><span>第 ${run.i + 1}／${run.q.length} 題</span><span>${esc(run.name)}</span><b id="clock" role="timer" aria-live="off"></b></div><div class="prog"><b style="width:${pct(run.i, run.q.length)}%"></b></div>
    <article class="card test" style="${esc(mark())}"><div class="qmeta"><b>${esc(q.type)}</b>${q.type === '多選' ? '<span>可選一個以上</span>' : ''}</div>${qHtml(q, ops, { relabel: q.mix, pressed: k => x.p.includes(k) })}${/原子量|週期表|克|公斤|\d ?m?g(?![a-z])/.test([...((q.group || {}).stem || []), ...q.stem, ...q.options.map(o => o[1])].join('')) ? `<details class="aw"><summary>常用原子量</summary><p>${AW}</p></details>` : ''}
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
  view.innerHTML = `<div class="qmeta"><span>${esc(run.name)}</span><b id="clock" role="timer" aria-live="off"></b></div><h1>${miss ? `還有 ${miss} 題沒寫` : '全部寫完了'}</h1><p class="lede">${unsure ? `有 ${unsure} 題沒把握，可以點題號回去再看。` : '點題號可以回去檢查。'}交卷後不能修改。</p>
    <div class="grid">${run.q.map(([id], i) => `<button data-act="jump" data-i="${i}" class="${done(id) ? 'done' : ''}" aria-label="第 ${i + 1} 題${done(id) ? '' : '，沒寫'}">${i + 1}</button>`).join('')}</div>
    <p id="smsg" class="hint" role="status"></p><div class="tools"><button class="btn pri" data-act="send">${miss ? '確定交卷，空白算錯' : '交卷'}</button><button class="btn" data-act="jump" data-i="0">從第一題檢查</button></div>`; scrollTo(0, 0);
}
async function send() {
  if (!run || run.sending) return; lap(); run.sending = true; keep(); const id = run.id;
  if (run.i < run.q.length) { run.i = run.q.length; sheet(); }
  view.querySelectorAll('button').forEach(b => { b.disabled = true; }); $('#smsg').textContent = '批改中…';
  const a = {}; for (const [q] of run.q) { const x = run.a[q]; if (x) a[q] = [x.p.join(''), Math.max(0, x.c), Math.round(x.t / 1000), x.ch, x.s]; }
  try { const r = await api('submit', { id, a, out: run.out, outs: run.outs }); store(DRAFT + id, null); run = null; home = null; results.set(id, r); location.hash = '#r/' + id; }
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
  if (!w.n) return '<p class="empty">交了第一份作業，這裡就會有分析。</p>';
  const avg = w.ok / w.n, ab = w.ab.map((c, i) => ({ name: books.ability[i], c })).filter(x => x.c[0]), weak = ab.filter(x => isWeak(x.c, avg)).sort((a, b) => a.c[1] / a.c[0] - b.c[1] / b.c[0]);
  const row = (name, c, wide) => `<div class="wrow ${wide ? 'wide' : ''} ${isWeak(c, avg) ? 'weak' : ''}"><span>${esc(name)}</span><span class="prog"><b style="width:${pct(c[1], c[0])}%"></b></span><b class="p">${pct(c[1], c[0])}%</b><small>${c[1]}／${c[0]} 題</small></div>`;
  const tp = Object.entries(w.tp).map(([k, c]) => { const [b, t] = k.split('|'), B = books.books.find(x => x.code === b); return { name: B ? B.topics[t] : k, c }; }).sort((a, b) => a.c[1] / a.c[0] - b.c[1] / b.c[0]);
  const [mis, un, luck, sure] = w.kind, tips = weak.slice(0, 2).map(x => `<b>${esc(x.name)}</b>（答對 ${pct(x.c[1], x.c[0])}%）：${ADVICE[x.name]}`);
  if (mis >= 2) tips.push(`<b>有 ${mis} 題選「確定」卻答錯</b>：這是觀念記錯，比不會更要優先改。`);
  const cs = w.cause.map((n, i) => [CAUSES[i], n]).filter(x => x[1]).sort((a, b) => b[1] - a[1]);
  if (cs.length && cs[0][1] >= 2 && cs[0][0] === '題目看錯') tips.push('<b>常看錯題目</b>：先圈出「何者錯誤」「應選幾項」再作答。');
  if (cs.length && cs[0][1] >= 2 && /計算錯|粗心/.test(cs[0][0])) tips.push('<b>常算錯</b>：寫完先估一次數量級和單位。');
  const slow = w.ref ? w.sec / w.ref : 0;
  return `${tips.length ? `<section class="card"><h2>${cls ? '全班先補這些' : '先補這些'}</h2><ul class="advice">${tips.map(t => `<li>${t}</li>`).join('')}</ul></section>` : w.n < 10 ? '<p class="hint">題數還少，多寫幾份會更準。</p>' : '<p class="hint">沒有明顯偏低的能力。</p>'}
    <section class="card"><h2>能力</h2>${ab.map(x => row(x.name, x.c)).join('')}<p class="hint" style="margin:10px 0 0">一題可能同時考兩種以上能力。紅色＝至少 3 題，且答對率不到 60% 或比平均低 20 個百分點。</p></section>
    <section class="card"><h2>把握度和對錯</h2><div class="four"><div><b>${sure}</b>確定，答對<small>真的會</small></div><div><b>${luck}</b>沒把握，答對<small>不算真的會，要再看</small></div><div class="${mis ? 'hot' : ''}"><b>${mis}</b>確定，答錯<small>觀念記錯，最優先</small></div><div><b>${un}</b>沒把握，答錯<small>還沒學會</small></div></div></section>
    <section class="card"><h2>題型</h2>${tp.map(x => row(x.name, x.c, true)).join('')}</section>
    ${cs.length ? `<section class="card"><h2>${cls ? '學生' : '自己'}標的錯因</h2>${cs.map(([n, c]) => `<div class="wrow wide"><span>${esc(n)}</span><span class="prog"><b style="width:${pct(c, cs[0][1])}%"></b></span><b class="p">${c}</b><small>題</small></div>`).join('')}</section>` : ''}
    <section class="card"><h2>速度</h2><p style="margin:0">平均每題 ${secs(Math.round(w.sec / w.n))}，${slow < 0.5 ? '比參考時間快很多，確認有把題目讀完' : slow > 1.5 ? '比參考時間慢，先練熟再求快' : '和參考時間差不多'}。<span class="hint">參考時間依題目長度和難度估算，每題約 ${secs(Math.round(w.ref / w.n))}。</span></p></section>`;
}
const statHtml = r => `<div class="stats three"><div class="stat"><b>${esc(r.acc)}</b>正確率（${esc(r.right)}／${r.q.length}）</div><div class="stat"><b>${esc(r.sure)}</b>有把握又答對</div><div class="stat"><b>${esc(r.min)} 分</b>花費時間</div></div>`;
async function resultView(id) {
  view.innerHTML = '<p class="empty">載入結果中…</p>';
  let r = results.get(id);
  try { if (!r) results.set(id, r = await api('result', { id })); } catch (e) { return fail(e); }
  if (location.hash !== '#r/' + id) return;
  const bad = r.q.filter(x => !x.a[5]).length;
  view.innerHTML = `<h1>${esc(r.name)}</h1><p class="lede">${esc(r.end)} 交卷</p>${statHtml(r)}
    <section class="card"><h2>逐題檢討</h2><p class="hint">${r.full ? `${bad ? `紅色是答錯的 ${bad} 題。先想想為什麼錯，標了錯因就能看詳解。` : '全對！點題號可以看詳解。'}` : '答案和詳解在作業截止後開放。現在可以先點紅色的題，重想一次並標錯因。'}</p>
    <div class="grid">${r.q.map((x, i) => `<button data-act="see" data-i="${i}" class="${x.a[5] ? 'ok' : 'no'}" aria-label="第 ${i + 1} 題，${x.a[5] ? '答對' : '答錯'}">${i + 1}</button>`).join('')}</div><div id="one"></div></section>${weakHtml(r.weak)}`;
  cur = { r, me: true }; scrollTo(0, 0);
}
let cur = null;   // 正在檢討的作業 {r, me}
async function see(i) {
  const { r } = cur, x = r.q[i], box = $('#one'), [mine, conf, sec, ch, , ok] = x.a;
  view.querySelectorAll('.grid button').forEach((b, j) => b.classList.toggle('now', j === i)); box.innerHTML = '<p class="empty">載入題目中…</p>';
  let q, s = null; const show = r.full && (!cur.me || ok || x.c >= 0);
  try { q = await unseal(x.id, 'q', x.key); if (show) s = await unseal(x.id, 's', x.sol); } catch (e) { box.innerHTML = `<p class="empty">${esc(e.message)}</p>`; return; }
  box.innerHTML = `<div class="qmeta" style="border-top:1px solid var(--line);padding-top:14px"><b>第 ${i + 1} 題・${esc(q.type)}</b><span class="tagx ${ok ? 'ok' : 'bad'}">${ok ? '答對' : mine ? '答錯' : '空白'}</span>${mine ? `<span>${CONF[conf]}</span>` : ''}<span>花了 ${secs(sec)}</span>${ch ? `<span>改過 ${ch} 次</span>` : ''}${show ? `<span>${esc(x.tag)}</span>` : ''}</div>
    ${qHtml(q, q.options, { mark: k => { const m = mine.includes(k), a = show && x.ans.includes(k); return { cls: a ? 'ok' : m && (show || ok) ? (ok ? 'ok' : 'no') : m ? 'no' : '', note: a ? (m ? '選對' : '正解') : m ? (show ? '不該選' : cur.me ? '你選的' : '學生選的') : '' }; } })}
    ${ok ? '' : cur.me ? `<div class="why"><p>這題為什麼錯？${r.full && x.c < 0 ? '選了就能看詳解' : ''}</p><div class="chips">${chips('cause', CAUSES.map((t, n) => [n, t]), v => v === x.c)}</div></div>` : x.c >= 0 ? `<p class="hint" style="margin:12px 0 0">學生標的錯因：${CAUSES[x.c]}</p>` : ''}
    ${s ? `<div class="res sol"><p class="verdict">答案 ${esc(x.ans)}</p>${solHtml(s)}</div>` : ''}`;
  showImages(box, { ...q.pic, ...(s ? s.pic : {}) }); cur.i = i; box.scrollIntoView({ block: 'start', behavior: 'smooth' });
}
const solHtml = s => uline(s.solution && s.solution.length ? blocks(s.solution).join('') : '') + imgsHtml('x', s.answer_images || [], false);
async function cause(c) {
  const { r, i } = cur, x = r.q[i], old = x.c; x.c = c; see(i);
  try { await api('cause', { id: r.id, q: x.id, c }); home = null; } catch (e) { x.c = old; toast('錯因沒存到：' + e.message); }
}
function weakView() { view.innerHTML = `<h1>我的弱點</h1><p class="lede">${home.weak.times} 份作業、${home.weak.n} 題合計${home.weak.n ? `，正確率 ${pct(home.weak.ok, home.weak.n)}%` : ''}。</p>${weakHtml(home.weak)}`; }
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
    try { const [s, b] = await Promise.all([home || api('home'), books || fetch('books.json?v=1').then(r => r.json())]); books = b; if (s !== home) take(s); } catch (e) { return fail(e); }
    return route();
  }
  if (top === 't') return me.teacher ? teacherRoute(h) : fail({ message: MSG.teacher }, false);
  if (!me.profile) return profileForm();
  if (top === 'r') return resultView(h.slice(3));
  scrollTo(0, 0); (top === 'weak' ? weakView : top === 'me' ? meView : homeView)();
}
const ACT = {
  reload: () => { if (!run) home = null; route(); }, ready: b => ready(b.dataset.id), start: b => start(b.dataset.id), prev: () => go(run.i - 1), next: () => go(run.i + 1), jump: b => go(+b.dataset.i), send, see: b => see(+b.dataset.i),
  logout: () => signOut(),
};
document.addEventListener('click', e => {
  const b = e.target.closest('button,a[data-act]'); if (!b || b.disabled) return;
  if (b.dataset.act && ACT[b.dataset.act]) { if (b.tagName === 'A') e.preventDefault(); ACT[b.dataset.act](b); }
  else if (b.dataset.op && run && location.hash === '#do') pick(b.dataset.op);
  else if (b.dataset.conf && run) { rec(run.cur.id).c = +b.dataset.conf; bar(); keep(); }
  else if (b.dataset.cause) cause(+b.dataset.cause);
});
for (const ev of ['copy', 'contextmenu']) document.addEventListener(ev, e => { if (e.target.closest && e.target.closest('.test')) e.preventDefault(); });
addEventListener('hashchange', route);
me = load(ACC); if (me && me.teacher) $('#navT').hidden = false;
addEventListener('DOMContentLoaded', route);
