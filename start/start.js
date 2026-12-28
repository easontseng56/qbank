// 口袋系列的登入與「我的資料」頁；teacher/ 也用這支當老師的登入頁。登入一次兩站通用；把兩站的錯題與答對率依百題的 16 章合在一起。題目內容不在這裡，點題號回原本那一站重做
'use strict';
const $ = s => document.querySelector(s), view = $('#view');
const CRAMS = ['游濤', '未來領袖', '山熊', '哲人', '大學門', '線上班'], GRADES = ['高一', '高二', '高三'], CONSENT = '20261227a';   // 補習班與兩站的 Code.gs 一致
const ZONE = { 必修: '必修化學', 選I: '選化1', 選II: '選化2', 選III: '選化3', 選IV: '選化4', 選V: '選化5', 化奧: '化奧初選', 學測模: '學測模考', 分科模: '分科模考' };
const to = (/^(homework|practice)\/(#.*)?$/.exec(new URL(location.href).searchParams.get('to') || '') || [''])[0];   // 登入後要回去的頁面，只接受這兩站
const TEACH = /\/teacher\/$/.test(location.pathname);   // 老師入口：獨立網址，學生頁面不放連結（Eason 2026-12-27）
let P = null, H = null, books = null, wrong = {};   // P、H＝兩站伺服器回的資料；wrong：{章: {h: 題號, p: 題號}}

let toastT; function toast(s) { const t = $('#toast'); t.textContent = s; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2800); }
const pct = (a, b) => b ? Math.round(a / b * 100) : 0, num = id => +id.split('-')[1];
const day = ms => new Date(ms).toLocaleString('zh-TW', { timeZone: 'Asia/Taipei', month: 'numeric', day: 'numeric', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false });

// ---------- 登入 ----------
// App 的內建瀏覽器（Google 不允許在裡面登入）：已知的 App、iOS 內嵌頁（沒有 Safari 字樣）、Android WebView
const inApp = () => { const u = navigator.userAgent; return /\bLine\/|FBAN|FBAV|Instagram|MicroMessenger|; wv\)/i.test(u) || (/iPhone|iPad|iPod/.test(u) && !/Safari\//.test(u)); };
const privacy = `<details class="priv"><summary>我們會記錄什麼？（個人資料告知）</summary><ul>
  <li><b>蒐集者</b>：周逸化學。</li><li><b>目的</b>：保存練習紀錄、批改回家作業、分析弱點，讓老師了解學習狀況。</li>
  <li><b>項目</b>：Gmail、姓名、學校、年級、補習班；每題的答案、對錯、錯題與收藏、把握度、花費時間、你自己標的錯因；在百題炸裂還會記改答案次數、作答中離開畫面的次數與時間。</li>
  <li><b>兩站共用</b>：百題炸裂和口袋刷題用同一份基本資料，老師看得到你在兩站的紀錄。</li>
  <li><b>自動提醒</b>：系統會依時間和答案規律提醒老師留意，由老師判斷，不會自動處罰。</li>
  <li><b>期間與方式</b>：從你登入起，到你請老師刪除，或停用滿一年由老師清除為止；存在老師的 Google 試算表，只有授課團隊看得到，不公開、不提供給其他人。</li>
  <li><b>你的權利</b>：可以查看、要求更正、停止使用或刪除；請告訴老師，由老師處理。</li>
  <li><b>亂填的處理</b>：姓名、學校、年級或補習班不實，老師會刪除帳號和紀錄，只留 Gmail 與帳號識別碼，用來避免重複註冊。</li>
  <li><b>不提供的影響</b>：不登入就無法使用這兩站，可以改請老師給紙本，不影響上課權益。</li></ul>
  <p>完整說明：<a href="../homework/privacy.html" target="_blank" rel="noopener">百題炸裂</a>、<a href="../practice/privacy.html" target="_blank" rel="noopener">口袋刷題</a></p></details>`;
function gate(msg = '') {
  const u = new URL(location.href);
  if (/\bLine\//i.test(navigator.userAgent) && !u.searchParams.has('openExternalBrowser')) { u.searchParams.set('openExternalBrowser', '1'); location.replace(u); return; }
  view.innerHTML = `<section class="card gate"><h1>${TEACH ? '老師登入' : '口袋系列'}</h1><p class="lede">${TEACH ? '只有老師名單裡的帳號可以進入。' : '百題炸裂寫作業，口袋刷題自己練，錯題和弱點合在一起看。'}</p>
    ${inApp() ? '<p class="warn"><b>這裡不能登入，請改用 Safari 或 Chrome。</b>Google 不允許在 App 內建的瀏覽器登入。複製網址，貼到 Safari 開就可以。</p>' : '<div id="gbtn"></div>'}
    <div class="tools" style="margin-top:12px"><button class="btn sm ${inApp() ? 'pri' : ''}" data-act="copyUrl">複製網址</button>${inApp() ? '' : '<span class="hint" style="margin:0">按了登入沒反應？複製網址，改用 Safari 或 Chrome 開。</span>'}</div>
    <p id="gmsg" class="hint" role="status">${esc(msg)}</p>${TEACH ? '' : privacy}</section>`;
  if (!inApp()) googleButton();
}
async function googleButton() {
  try {
    if (!window.google || !google.accounts) await new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.onload = res; s.onerror = rej; document.head.append(s); });
    const el = $('#gbtn'); if (!el) return;
    google.accounts.id.initialize({ client_id: PRACTICE.clientId, callback: onCredential });
    google.accounts.id.renderButton(el, { theme: 'filled_blue', size: 'large', text: 'signin_with', shape: 'pill', locale: 'zh_TW', width: 260 });
  } catch (e) { const m = $('#gmsg'); if (m) m.textContent += ' 登入元件載入失敗，請檢查網路後重新整理。'; }
}
async function onCredential(c) {
  $('#gmsg').textContent = '登入中，約需幾秒…';
  try {
    const [p, h] = await Promise.all(['p', 'h'].map(k => LINK.post(k, 'login', { credential: c.credential })));
    P = LINK.keep('p', p); H = LINK.keep('h', h); await ready();
  } catch (e) { LINK.forget('p'); LINK.forget('h'); $('#gmsg').textContent = e.message; }
}

// ---------- 載入 ----------
async function main() {
  let msg = ''; try { msg = sessionStorage.getItem('start.msg') || ''; sessionStorage.removeItem('start.msg'); } catch (e) { /* 只少一句提示 */ }
  if (!LINK.get('p')) return gate(msg);
  try {
    const h = LINK.get('h') ? LINK.post('h', 'home').then(s => LINK.keep('h', s)).catch(e => { if (e.code === 'auth') return LINK.pair(); throw e; }) : LINK.pair();   // 只登入過口袋刷題的舊帳號，不用再按一次 Google
    [P, H] = await Promise.all([LINK.post('p', 'pull').then(s => LINK.keep('p', s)), h]); await ready();
  } catch (e) {
    if (e.code === 'auth') { LINK.forget('p'); return gate(e.message); }
    if (e.code === 'banned') { LINK.out(); return gate(e.message); }
    view.innerHTML = `<p class="empty">${esc(e.message)}<br><br><button class="btn" data-act="reload">再試一次</button></p>`;
  }
}
async function ready() {
  if (TEACH) {
    if (H.teacher) return location.replace('../' + (to.startsWith('homework/#t') ? to : 'homework/#t'));
    view.innerHTML = `<section class="card gate"><h1>這個帳號不是老師帳號</h1><p class="lede">${esc((LINK.get('h') || {}).email)} 不在老師名單裡。</p><div class="tools"><button class="btn pri" data-act="logout">換一個帳號</button><a class="link" href="../start/">到學生入口</a></div></section>`; return;
  }
  if (H.open && !H.teacher && LINK.lack(H.open)) H = await LINK.pair();
  const site = to.split('/')[0];
  if (site === 'practice' ? P.profile : site && H.profile) return location.replace('../' + to);
  if (!P.profile && !H.profile) return view.innerHTML = formHtml(), form();
  if (!books) books = await fetch('../homework/books.json?v=8').then(r => r.json());
  await draw();
}

// ---------- 基本資料（一次填，兩站都建立） ----------
const known = () => { const a = P.profile || H.profile || {}; return { name: a.name || '', school: a.school || '', grade: GRADES.includes(a.grade) ? a.grade : '', cram: CRAMS.includes(a.cram) ? a.cram : '' }; };
const pick = (name, list, v) => `<select name="${name}" required><option value="">請選擇</option>${list.map(x => `<option ${x === v ? 'selected' : ''}>${x}</option>`).join('')}</select>`;
function formHtml() {
  const k = known(), half = P.profile || H.profile, m = new Date().getMonth();
  return `<form class="card gate" id="pform"><h1>${half ? `開通${P.profile ? '百題炸裂' : '口袋刷題'}` : '填寫基本資料'}</h1><p class="lede">${half ? '沿用你填過的資料，確認後就能用。' : esc((LINK.get('p') || {}).email)}</p>
    ${half ? '' : '<p class="tools" style="margin:-8px 0 18px"><button type="button" class="btn sm" data-act="logout">登出 Google 帳號</button></p>'}
    <div id="fields"><label>真實姓名<input name="name" required maxlength="20" autocomplete="name" value="${esc(k.name || P.googleName || (LINK.get('p') || {}).hint || '')}" ${k.name ? 'readonly' : ''}></label>
    <label>學校<input name="school" required maxlength="30" value="${esc(k.school)}" ${k.school ? 'readonly' : ''} placeholder="例：竹北高中"></label>
    <label>年級${pick('grade', GRADES, k.grade)}</label><label>補習班${pick('cram', CRAMS, k.cram)}</label>
    ${half ? '' : `<p class="hint">年級每年七月會自動加一級${m === 6 || m === 7 ? '，現在請填九月開學後的年級' : ''}。</p>
    <p class="warn"><b>請填真實資料，確認後不能自己更改。</b>亂填的話，老師會刪除帳號和全部紀錄，而且不能重新加入。</p>`}
    ${privacy}<label class="ck"><input type="checkbox" name="ok" required> 我已閱讀並同意上面的說明</label></div>
    <div id="check" hidden></div><p id="gmsg" class="hint" role="status"></p>
    <div class="tools"><button class="btn pri">${half ? '確認開通' : '下一步'}</button><button type="button" class="btn" id="back" hidden>回去修改</button></div></form>`;
}
function form() {
  const f = $('#pform'), go = f.querySelector('.pri'), half = P.profile || H.profile; let sure = !!half;
  const step = on => { sure = on; $('#fields').hidden = on; $('#check').hidden = $('#back').hidden = !on; go.textContent = on ? '確認，開始使用' : '下一步'; go.disabled = false; $('#gmsg').textContent = ''; };
  $('#back').onclick = () => step(false);
  f.onsubmit = async e => {
    e.preventDefault();
    const d = { name: f.name.value.trim(), school: f.school.value.trim(), grade: f.grade.value, cram: f.cram.value, consent: f.ok.checked ? CONSENT : '' };
    if (!d.name || !d.school) { $('#gmsg').textContent = '姓名和學校都要填'; return; }
    if (!sure) {   // 確認後就鎖住，所以送出前再看一次
      $('#check').innerHTML = `<p>請再看一次，<b>確認後不能更改</b>：</p><dl><dt>姓名</dt><dd>${esc(d.name)}</dd><dt>學校</dt><dd>${esc(d.school)}</dd><dt>年級</dt><dd>${esc(d.grade)}</dd><dt>補習班</dt><dd>${esc(d.cram)}</dd></dl>`;
      step(true); scrollTo(0, 0); return;
    }
    go.disabled = true; $('#gmsg').textContent = '儲存中，約需幾秒…';
    try {
      if (!P.profile) { P = LINK.keep('p', await LINK.post('p', 'profile', d)); const k = LINK.DB + LINK.get('p').email; LINK.write(k, null); LINK.write(k + ':dirty', null); }   // 新帳號從零開始：清掉這台上同一個 Gmail 被刪除前的紀錄
      if (!H.profile) H = LINK.keep('h', await LINK.post('h', 'profile', { ...d, ps: LINK.get('p').session }));
      await ready(); scrollTo(0, 0); toast('資料已建立');
    } catch (x) {
      if (['auth', 'banned', 'locked'].includes(x.code)) return main();
      go.disabled = false; $('#gmsg').textContent = x.message;
    }
  };
}

// ---------- 總覽 ----------
/** 作業：{章: {n 寫過, right 第一次就答對, wrong: [錯題]}} */
function hwTally() {
  const o = {};
  for (const t of H.at || []) if (t.state === '已交') {
    const c = t.lv.split('-')[0], x = o[c] || (o[c] = { n: 0, right: 0, wrong: [] }), v = Object.values(t.q);
    x.n += v.length; x.right += v.filter(k => k === 2).length; x.wrong.push(...Object.keys(t.w));
  }
  for (const c in o) o[c].wrong.sort();
  return o;
}
/** 口袋刷題：雲端紀錄，加上這台還沒上傳的 */
function cloudQ() {
  const q = Object.fromEntries(Object.entries(P.q).filter(([, a]) => a[6] >= LINK.SINCE)), k = LINK.DB + LINK.get('p').email, d = LINK.read(k);
  if (d) for (const id of LINK.read(k + ':dirty') || []) if (q[id]) { const r = d.log[id] || [0, 0]; q[id] = [r[0], r[1], r[2], 0, id in d.wrong ? d.wrong[id] : -1, 0, 0, q[id][7], '', ...((d.x || {})[id] || [])]; }
  return q;
}
const chWeak = x => x.all >= 5 && x.rate < 60;
const chips = (name, list, on) => list.map(([v, t]) => `<button type="button" class="chip" data-${name}="${esc(v)}" aria-pressed="${!!on(v)}">${esc(t)}</button>`).join('');
const ART = {   // 卡片角落的圖：苯環向外炸開、錐形瓶冒泡
  boom: '<svg class="art" viewBox="0 0 120 120" aria-hidden="true"><g class="spin"><path d="M60 38l19 11v22L60 82 41 71V49z"/><circle cx="60" cy="60" r="11"/><path class="ray" d="M60 30V14M34 75l-14 8M86 75l14 8"/><path class="ray b" d="M60 90v16M34 45l-14-8M86 45l14-8"/></g></svg>',
  '': '<svg class="art" viewBox="0 0 120 120" aria-hidden="true"><path d="M50 30h20M53 30v24L32 92a6 6 0 0 0 5 9h46a6 6 0 0 0 5-9L67 54V30M41 78h38"/><circle class="bub" cx="54" cy="72" r="3.5"/><circle class="bub b" cx="64" cy="74" r="2.5"/><circle class="bub c" cx="59" cy="70" r="2"/></svg>' };
const site = (dir, cls, title, desc, n, unit, acc, bad, go) => `<a class="site ${cls}" href="../${dir}/#home">${ART[cls]}<h2>${title}</h2><p>${desc}</p><div class="big"><b>${n.toLocaleString()}</b><span>${unit}</span></div><p class="sub">${n ? `答對 ${acc}%・錯 ${bad} 題` : '還沒開始'}</p><span class="go">${go}<i aria-hidden="true">→</i></span></a>`;
async function draw() {
  const half = !P.profile || !H.profile, h = hwTally(), q = cloudQ(), p = await LINK.tally(q), sum = (o, k) => Object.values(o).reduce((s, x) => s + (k === 'wrong' ? x.wrong.length : x[k]), 0);
  const name = LINK.chapterName, self = await selfWeak(q), both = H.weak ? addWeak(H.weak, self) : self;
  const rows = [...books.books.map(b => b.code), ''].map(c => { const a = h[c] || { n: 0, right: 0, wrong: [] }, b = p[c] || { n: 0, tries: 0, right: 0, wrong: [] }, all = a.n + b.tries; return { c, a, b, all, rate: pct(a.right + b.right, all) }; });
  const list = rows.filter(x => x.c && x.all).sort((x, y) => (y.all >= 5) - (x.all >= 5) || x.rate - y.rate), weak = list.filter(chWeak), bad = rows.filter(x => x.a.wrong.length + x.b.wrong.length).sort((x, y) => y.a.wrong.length + y.b.wrong.length - x.a.wrong.length - x.b.wrong.length);
  wrong = Object.fromEntries(rows.map(x => [x.c, { h: x.a.wrong, p: x.b.wrong }]));
  const total = books.books.filter(b => (H.teacher ? LINK.own(H.open || []) : H.open || []).includes(b.code)).reduce((s, b) => s + b.q.length, 0), done = sum(h, 'n'), tries = sum(p, 'tries');
  const goals = (H.goals || []).map(g => { const b = books.books.find(b => b.code === g.book), did = new Set((H.at || []).filter(t => t.state === '已交').flatMap(t => Object.keys(t.q))); return { ...g, name2: b.name, left: b.q.filter(q => num(q[0]) <= g.to && !did.has(q[0])).length }; }).filter(g => g.left);
  const vols = P.profile && P.profile.books || [];
  view.innerHTML = `<h1>我的資料</h1><p class="lede">${weak.length ? `先補 ${esc(name(weak[0].c))}，兩站合計答對 ${weak[0].rate}%。` : done + tries ? '目前沒有明顯偏弱的章。' : '選一站開始寫，這裡會自動整理錯題和弱點。'}</p>
    ${half ? formHtml() : ''}
    ${P.profile && !vols.length ? codeCard(vols) : ''}
    ${goals.map(g => `<section class="card goal ${g.due < Date.now() ? 'late' : ''}"><b>${esc(g.name)}</b><span>${esc(day(g.due))} 前，${esc(g.name2)}刷到第 ${g.to} 題</span><strong>${g.due < Date.now() ? '已過期，' : ''}還差 ${g.left} 題</strong></section>`).join('')}
    ${half ? '' : `<div class="sites">${site('homework', 'boom', '百題炸裂', '照題號順序刷', done, total ? `／${total.toLocaleString()} 題` : '題', pct(sum(h, 'right'), done), sum(h, 'wrong'), done ? '接著寫' : '開始寫')}<div class="site off" aria-disabled="true"><h2>口袋刷題</h2><p>自己選範圍練</p><div class="big"><b>🔒</b></div><p class="sub">尚未開放</p></div></div>`}
    ${!list.length && !bad.length ? '<section class="card soon"><h2>章節弱點和錯題</h2><p>寫過題目後，這裡會列出每一章的答對率和答錯的題。</p><div class="ghost" aria-hidden="true"><i></i><i></i><i></i></div></section>' : ''}
    ${list.length ? `<section class="card"><h2>章節弱點</h2><p class="hint">兩站合併計算，最弱的在最上面。紅色＝至少寫 5 題，而且答對不到 60%。</p>${list.map(x => `<div class="ch ${chWeak(x) ? 'weak' : ''}"><span>${esc(name(x.c))}</span><b class="p">${x.rate}%</b><span class="prog"><b style="width:${x.rate}%"></b></span><small>${[x.a.n && `作業 ${pct(x.a.right, x.a.n)}%（${x.a.n} 題）`, x.b.tries && `自己練 ${pct(x.b.right, x.b.tries)}%（${x.b.n} 題）`].filter(Boolean).join('　')}${x.all < 5 ? '　題數還少' : ''}</small></div>`).join('')}</section>` : ''}
    ${bad.length ? `<section class="card wr" id="wrong"><h2>錯題（共 ${sum(h, 'wrong') + sum(p, 'wrong')} 題）</h2><p class="hint">點題號，回原本那一站重做。連續答對 2 次就移出。</p>${bad.map((x, i) => `<details ${i ? '' : 'open'}><summary><span>${esc(name(x.c))}</span><i>${x.a.wrong.length + x.b.wrong.length} 題</i></summary>${set(x.c, 'h', x.a.wrong)}${set(x.c, 'p', x.b.wrong)}</details>`).join('')}</section>` : ''}
    ${both.n ? weakHtml(both, { unit: '次' }) : ''}
    ${vols.length ? codeCard(vols) : ''}
    ${half ? '' : infoCard()}
    <div class="foot"><button class="link" data-act="logout">登出</button><span class="hint" style="margin:0">兩站會一起登出</span></div>`;
  if (half) form(); if ($('#cform')) $('#cform').onsubmit = unlock;
}
function infoCard() {   // 收合：打開才看得到姓名
  const p = P.profile;
  return `<details class="card inf"><summary>基本資料</summary><dl class="info"><dt>姓名</dt><dd>${esc(p.name)}</dd><dt>學校</dt><dd>${esc(p.school)}</dd><dt>年級</dt><dd>${esc(p.grade)}${/高[一二三]/.test(p.grade) ? '<small>每年七月自動加一級</small>' : ''}</dd><dt>補習班</dt><dd>${esc(p.cram || '未填')}</dd><dt>Google 帳號</dt><dd>${esc((LINK.get('p') || {}).email)}</dd></dl><p class="hint">資料有錯，或想刪除帳號，請告訴老師。</p></details>`;
}
function codeCard(vols) {
  const left = Object.keys(ZONE).filter(b => !vols.includes(b));
  return `<section class="card"><h2>啟動碼</h2><p class="hint">${vols.length ? `已開通：${vols.map(v => ZONE[v]).join('、')}。` : '選要開通的題庫，再輸入老師給的啟動碼。'}兩站的同一冊會一起開通。</p>${left.length ? `<form id="cform" class="ff" style="flex-wrap:wrap"><select name="book" class="fsel" aria-label="題庫">${left.map(b => `<option value="${b}">${ZONE[b]}</option>`).join('')}</select><input name="code" required maxlength="12" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="啟動碼" aria-label="啟動碼"><button class="btn sm">開通</button></form>` : ''}<p id="cmsg" class="hint" role="status" style="margin:8px 0 0"></p></section>`;
}
const SHOW = 30;
function set(c, site, ids) {
  if (!ids.length) return '';
  const label = id => site === 'h' ? `第 ${num(id)} 題` : id;
  return `<h3>${site === 'h' ? '作業（百題炸裂）' : '自己練（口袋刷題）'} ${ids.length} 題</h3><div class="set"><div class="qs">${ids.slice(0, SHOW).map(id => `<button class="chip" data-act="redo" data-site="${site}" data-id="${esc(id)}">${esc(label(id))}</button>`).join('')}</div>
    <button class="btn sm" data-act="redo" data-site="${site}" data-ch="${c}">${ids.length > 20 ? '重做前 20 題' : `重做這 ${ids.length} 題`}</button></div>`;
}
async function unlock(e) {
  e.preventDefault(); const f = e.target, b = f.querySelector('button'); b.disabled = true; $('#cmsg').textContent = '開通中，約需幾秒…';
  try { const r = await LINK.unlock(f.book.value, f.code.value.trim()); P = await LINK.post('p', 'pull'); if (r.home) H = r.home; await draw(); toast(`已開通${ZONE[r.book]}`); }
  catch (x) { if (x.code === 'auth' || x.code === 'banned') return main(); b.disabled = false; $('#cmsg').textContent = x.message; }
}
const ACT = {
  async copyUrl() { const u = location.origin + location.pathname; try { await navigator.clipboard.writeText(u); toast('已複製，請貼到 Safari 開啟'); } catch (e) { prompt('請複製這段文字', u); } },
  reload: () => location.reload(),
  redo(b) { const s = b.dataset.site; LINK.redo.put(b.dataset.id ? [b.dataset.id] : wrong[b.dataset.ch][s].slice(0, 20)); location.href = `../${s === 'h' ? 'homework' : 'practice'}/#redo`; },
  logout() { LINK.out(); if (window.google && google.accounts) google.accounts.id.disableAutoSelect(); location.replace('./'); },
};
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && !b.disabled) ACT[b.dataset.act](b); });
addEventListener('pageshow', e => { if (e.persisted) location.reload(); });   // 重做完按上一頁回來，數字要更新
main();
