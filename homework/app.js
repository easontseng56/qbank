// 百題炸裂線上版（學生端）：畫面和操作與口袋刷題相同（共用 start/quiz.js、weak.js），差別只有題目，以及：照題號出題、第一次作答才算成績
// 答案不在這裡：送出那一題之前伺服器只給題目的金鑰，批改和詳解都由 backend/Code.gs 決定要不要給。
'use strict';
const $ = s => document.querySelector(s), view = $('#view');
const ACC = 'chemHw.account';
const CRAMS = ['游濤', '未來領袖', '山熊', '哲人', '大學門', '線上班'], GRADES = ['高一', '高二', '高三'];   // 與 Code.gs 一致
const AW = 'H 1、C 12、N 14、O 16、F 19、Na 23、Mg 24.3、Al 27、Si 28、P 31、S 32、Cl 35.5、K 39、Ca 40、Cr 52、Mn 55、Fe 56、Ni 58.7、Cu 63.5、Zn 65.4、Br 80、Ag 108、I 127、Ba 137、Pt 195、Au 197、Pb 207';   // 有些題目寫「見封面週期表」
let me = null, home = null, books = null, run = null, skew = 0, fav = { q: {}, f: [] };   // fav：收藏 {q:{題號:[時間, 資料夾]}, f:[資料夾]}，畫面在 book.js

const store = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 無痕模式或空間滿：只影響重新整理後能不能接續 */ } };
const load = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
let toastT; function toast(s) { const t = $('#toast'); t.textContent = s; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2800); }
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
/** 弱點分析的題型卡 */
const TOPIC = { title: '題型', name: k => { const [b, t] = k.split('|'), B = bookOf(b); return B ? B.topics[t] : k; } };
const day = ms => new Date(ms).toLocaleString('zh-TW', { timeZone: 'Asia/Taipei', month: 'numeric', day: 'numeric', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false });
const uline = h => h.replace(/\[\[(\/?)(uu?)\]\]/g, (m, end, k) => end ? '</u>' : k === 'uu' ? '<u class="d">' : '<u>');
const chips = (name, list, on) => list.map(([v, t]) => `<button type="button" class="chip" data-${name}="${esc(v)}" aria-pressed="${!!on(v)}">${esc(t)}</button>`).join('');
const MSG = { auth: '登入已過期，請重新登入', busy: '現在使用的人較多，請稍後再試', shut: '這一冊還沒開通，請先輸入啟動碼',
  banned: '這個帳號已被老師停用，請直接聯絡老師', no_hw: '找不到這些題目，請重新整理', blank: '請先選答案', done: '這幾題都寫過了', not_done: '還沒寫',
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
  view.innerHTML = `<p class="empty">${esc(e.message)}<br><br>${retry === false ? '<a class="link" href="#home">回練習</a>' : '<button class="btn" data-act="reload">再試一次</button>'}</p>`;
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

// ---------- 帳號（登入、填資料都在 ../start/，見 start/link.js） ----------
const copy = async (s, ok = '已複製，可以貼到 Line') => { try { await navigator.clipboard.writeText(s); toast(ok); } catch (e) { prompt('請複製這段文字', s); } };
function take(s) { if (s.teacher && s.open) s.open = LINK.own(s.open); home = s; if (s.fav) fav = s.fav; me.profile = s.profile; me.teacher = s.teacher; store(ACC, me); if (s.at) badge(); }
function signOut(msg = '') { store(ACC, null); me = null; LINK.go('homework/' + location.hash, msg); }   // 登入過期或停用；start/ 會盡量自動換新的登入

// ---------- 題號總表 ----------
const num = id => +id.split('-')[1], bookOf = c => books.books.find(b => b.code === c);
let LV = null;   // 每約 10 題一組：{id, book, a, b, q:[題號]}
function levels() {
  if (!LV) { LV = []; for (const B of books.books) for (const [a, b] of B.levels) LV.push({ id: `${B.code}-${String(a).padStart(3, '0')}`, book: B.code, a, b, q: B.q.map(q => q[0]).filter(id => num(id) >= a && num(id) <= b) }); }
  return LV;
}
const lvOf = id => levels().find(l => l.id === id);
/** 一章每題的狀態：ok 答對、fix 訂正完成、no 待訂正、'' 沒寫；from＝這題在哪一份紀錄 */
function progress(code, at) {
  const st = {}, from = {}, all = levels().filter(l => l.book === code).flatMap(l => l.q);
  for (const t of at) if (t.state === '已交' && t.lv.split('-')[0] === code) for (const [id, v] of Object.entries(t.q)) { st[id] = ['no', 'fix', 'ok'][v]; from[id] = t.id; }
  const did = all.filter(id => from[id]), open = all.filter(id => !from[id]), far = {}; for (const id of did) { const l = qLv(id).id; if (!(far[l] > num(id))) far[l] = num(id); }
  const skips = open.filter(id => far[qLv(id).id] > num(id));   // 跳過＝同一組寫過後面的題，這題沒寫
  return { st, from, all: all.length, n: did.length, left: did.filter(id => st[id] === 'no').length, skip: skips.length, next: open[0], open };
}
const lvMap = {}, qLv = id => { if (!lvMap[id]) for (const l of levels()) for (const x of l.q) lvMap[x] = l; return lvMap[id]; };
const isOpen = code => home.open.includes(code);   // 開通的章由伺服器決定
const VOLS = Object.keys(LINK.VOLUME), chsOf = v => LINK.VOLUME[v].map(bookOf), volOpen = v => LINK.VOLUME[v].some(isOpen);
const volName = v => v === '必修' ? '必修化學' : '選修化學 ' + v.slice(1), chTitle = B => B.name.replace(/^.*CH(\d) /, '第 $1 章　');
const secName = t => t.split('→')[0];

// ---------- 書櫃：一章一本，照題號 1、2、3 往下寫（Eason 2026-12-27） ----------
function goalHtml(g, i) {
  const left = progress(g.book, home.at).open.filter(id => num(id) <= g.to).length, over = g.due < Date.now() + skew;
  return `<section class="card goal ${left ? over ? 'late' : '' : 'ok'}"><b>${esc(g.name)}</b><span>${esc(day(g.due))} 前，${esc(bookOf(g.book).name)}刷到第 ${g.to} 題</span><strong>${left ? `${over ? '已過期，' : ''}還差 ${left} 題${isOpen(g.book) ? `<br><button class="btn pri sm" data-act="goal" data-i="${i}">接著寫</button>` : ''}` : '已達成'}</strong></section>`;
}
const threeStats = () => { const L = home.at.filter(a => a.state === '已交'); return threeHtml(doneN(), streakOf(new Set(L.flatMap(a => a.days)), Date.now() + skew), L.reduce((s, a) => s + (+a.min || 0), 0)); };
const doneN = () => new Set(home.at.flatMap(a => a.state === '已交' ? Object.keys(a.q) : [])).size;
/** 一本書的封面：沒解鎖的按了去輸入啟動碼 */
function cover(v, B) {
  const p = progress(B.code, home.at), [, n, t] = /CH(\d) (.*)$/.exec(B.name), head = `<em>第 ${n} 章</em><b>${esc(t)}</b>`;
  if (!isOpen(B.code)) return `<button class="book vol off" data-b="${v}" data-act="codeForm" data-lock="${v}" aria-label="${esc(B.name)}，未解鎖，按這裡輸入啟動碼">${head}<span>${LOCK}未解鎖</span><small>${p.all} 題</small></button>`;
  return `<button class="book vol${v === newBook ? ' sealed' : ''}" data-b="${v}" data-act="book1" data-id="${B.code}">${head}<small>${p.n === p.all ? '整本寫完' : `${p.n}／${p.all} 題`}<strong>${pct(p.n, p.all)}%</strong></small><i class="prog"><b style="width:${p.n / p.all * 100}%"></b></i>${v === newBook ? SEAL : ''}</button>`;
}
function homeView() {
  if (!VOLS.some(volOpen)) return codeForm();
  const back = home.at.filter(a => a.state === '退回').map(a => lvOf(a.lv)).filter(l => l && isOpen(l.book) && l.q.some(id => !progress(l.book, home.at).from[id]));
  const last = load('chemHw.last'), B = last && isOpen(last) && bookOf(last), p = B && progress(last, home.at);
  view.innerHTML = `<h1>選一本，照題號往下寫</h1><p class="lede">一章一本，寫完一題馬上看詳解。${VOLS.every(volOpen) ? '' : '<button class="link" data-act="codeForm">輸入新的啟動碼</button>'}</p>
    ${home.goals.map(goalHtml).join('')}${back.map(l => `<div class="card tools"><span>老師請你重寫：${esc(bookOf(l.book).name)} 第 ${l.a}–${l.b} 題</span><button class="btn sm" data-act="again" data-id="${l.id}">重寫</button></div>`).join('')}
    ${p && p.n && p.next ? `<section class="card cont"><div><small>上次寫到</small><b>${esc(B.name)}</b><div class="prog"><b style="width:${p.n / p.all * 100}%"></b></div></div><button class="btn pri" data-act="goOn" data-id="${last}">接著寫第 ${num(p.next)} 題</button></section>` : ''}
    ${VOLS.map(v => `<section class="shelf"><h2>${volName(v)}</h2><div class="books">${chsOf(v).map(B => cover(v, B)).join('')}</div></section>`).join('')}${threeStats()}`;
  if (newBook) playOpen();
}
/** 翻開一本：每一節一段，題號照順序排；沒上線的題號標「看紙本」 */
function bookView(code) {
  const B = bookOf(code); if (!B || !isOpen(code)) return void (location.hash = '#home');
  const p = progress(code, home.at), v = LINK.bookOf(code), have = new Set(B.q.map(q => q[0])), end = B.levels[B.levels.length - 1][1], ST = { ok: '答對', fix: '訂正完成', no: '待訂正' }, ok = Object.values(p.st).filter(x => x === 'ok').length;
  const cell = n => { const id = `${code}-${String(n).padStart(3, '0')}`, s = p.st[id] || ''; return have.has(id) ? `<button data-act="goto" data-id="${id}" class="${s} ${id === p.next ? 'next' : ''}" aria-label="第 ${n} 題，${ST[s] || '沒寫'}">${n}</button>` : `<span class="off" title="不在線上，請看紙本">${n}</span>`; };
  const secs = B.topics.map((t, i) => ({ t, q: B.q.filter(q => q[1] === i).map(q => q[0]) })).filter(x => x.q.length).map((x, i, L) => ({ ...x, a: i ? num(x.q[0]) : 1, b: L[i + 1] ? num(L[i + 1].q[0]) - 1 : end }));
  view.innerHTML = `<p class="up"><a href="#home">‹ 書櫃</a></p><section class="open1 book" data-b="${v}"><em>${volName(v)}　第 ${/CH(\d)/.exec(B.name)[1]} 章</em><h1>${esc(B.name.replace(/^.*CH\d /, ''))}</h1><div class="big"><b>${p.n}</b><span>／${p.all} 題</span><strong>${pct(p.n, p.all)}%</strong></div><div class="prog"><b style="width:${p.n / p.all * 100}%"></b></div><small>${p.n ? `一次答對 ${pct(ok, p.n)}%${p.left ? `・待訂正 ${p.left} 題` : ''}${p.skip ? `・跳過 ${p.skip} 題` : ''}` : '從第 1 題開始，寫一題亮一格'}</small></section>
    ${secs.map(x => { const did = x.q.filter(id => p.from[id]), a = pct(did.filter(id => p.st[id] === 'ok').length, did.length); return `<section class="card part1"><h2>${esc(secName(x.t))}<small>${did.length}／${x.q.length}${did.length >= 5 ? `　<i class="${a < 60 ? 'weak' : ''}">答對 ${a}%</i>` : ''}</small></h2><div class="prog"><b style="width:${did.length / x.q.length * 100}%"></b></div><div class="qmap">${Array.from({ length: x.b - x.a + 1 }, (_, i) => cell(x.a + i)).join('')}</div></section>`; }).join('')}
    <p class="legend"><i class="ok"></i>答對<i class="fix"></i>訂正完成<i class="no"></i>待訂正（按一下重寫）<i></i>沒寫<i class="off"></i>看紙本</p>
    <div class="bar"><span class="grow">${p.next ? `還有 ${p.open.length} 題` : '整本寫完了'}</span>${p.left ? `<button class="btn mend" data-act="mend" data-id="${code}">訂正 ${p.left} 題</button>` : ''}${p.next ? `<button class="btn pri" data-act="goOn" data-id="${code}">${p.n ? `接著寫第 ${num(p.next)} 題` : `從第 ${num(p.next)} 題開始`}</button>` : '<button class="btn pri" data-act="review">看錯題本</button>'}</div>`;
}
/** 從某一題往下寫到這本的最後一題；不指定就從最前面沒寫的開始 */
function goOn(code, from = 0) { store('chemHw.last', code); begin(bookOf(code).name, progress(code, home.at).open.filter(id => num(id) >= from), code); }
/** 訂正：把這本還是紅色的題再寫一次，答對就變黃色 */
function mend(code, from = 0) { const st = progress(code, home.at).st; begin('訂正', Object.keys(st).filter(id => st[id] === 'no' && num(id) >= from).sort((a, b) => num(a) - num(b)), code); }
function codeForm(b) {   // 開通新的題庫：選哪一冊，再輸入啟動碼；和口袋刷題一起開
  const lock = b && b.dataset.lock, any = VOLS.some(volOpen), left = VOLS.filter(v => !volOpen(v));
  view.innerHTML = `<form class="card gate" id="cform"><h1>${lock ? '解鎖' + volName(lock) : '輸入啟動碼'}</h1><p class="lede">${any ? `已解鎖：${VOLS.filter(volOpen).map(volName).join('、')}。` : '選要開通的題庫，再輸入老師給的啟動碼。'}輸入一次，這一冊的每一章都會打開。</p>
    <label>題庫<select name="book">${left.map(v => `<option value="${v}" ${v === lock ? 'selected' : ''}>${volName(v)}</option>`).join('')}</select></label>
    <label>啟動碼<input name="code" required maxlength="12" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="6 碼"></label><p id="gmsg" class="hint" role="status"></p>
    <div class="tools"><button class="btn pri">開通</button>${any ? '<button type="button" class="btn" data-act="codeBack">返回</button>' : '<button type="button" class="btn" data-act="logout">登出</button>'}</div></form>`;
  const f = $('#cform'), go = f.querySelector('.pri'); scrollTo(0, 0);
  f.onsubmit = async e => {
    e.preventDefault(); go.disabled = true; $('#gmsg').textContent = '確認中…';
    try { const v = f.book.value, r = await LINK.unlock(v, f.code.value.trim()); if (r.home) take(r.home); newBook = v; if (location.hash === '#home') route(); else location.hash = '#home'; toast('已解鎖' + volName(v)); }
    catch (x) { if (x.code === 'auth' || x.code === 'banned') return signOut(x.message); go.disabled = false; $('#gmsg').textContent = x.message; }
  };
}
let want = '';   // 點了哪一題：載入結果後直接跳到那題
function goto(id) {   // 紅色直接訂正；綠色、黃色看詳解；沒寫過的從這題開始往下寫
  const p = progress(id.split('-')[0], home.at), from = p.from[id];
  if (p.st[id] === 'no') return mend(id.split('-')[0], num(id));
  if (from) { want = id; if (location.hash === '#r/' + from) resultView(from); else location.hash = '#r/' + from; }
  else goOn(id.split('-')[0], num(id));
}
function begin(name, ids, book = '') {   // book：照題號寫一本，上方顯示整本進度
  if (!home.at.length && !load('chemHw.rules')) return rules(() => begin(name, ids, book));
  run = { name, ids, i: 0, log: {}, cur: null, book };
  if (location.hash === '#q') question(); else location.hash = '#q';
}
let agree = null;
function rules(then) {   // 第一次作答前講清楚規則
  agree = then;
  view.innerHTML = `<section class="card gate"><h1>開始之前</h1><ul class="rules" style="margin-top:14px">
    <li>題號和紙本百題一樣，但<b>選項順序每個人不同</b>，抄同學的代號沒有用。</li>
    <li>每題選完答案，再選<b>把握度</b>。用猜的就老實選「用猜的」，不會扣分。</li>
    <li>不會的可以<b>跳過</b>，不算錯，之後再回來寫。</li>
    <li>按<b>送出答案</b>，馬上看對錯和詳解。成績只算<b>第一次的答案</b>，之後可以重練，但不改成績。</li>
    <li>答錯的題會自動收進<b>錯題本</b>，連續答對 2 次才移出。</li>
    <li>系統會記錄每題時間、改答案次數和<b>離開這個畫面的次數</b>，老師看得到。</li></ul>
    <div class="tools"><button class="btn pri" data-act="agree">開始</button><button class="btn" data-act="codeBack">先不要</button></div></section>`; scrollTo(0, 0);
}

// ---------- 作答 ----------
const answering = () => !!(run && run.cur && !run.cur.res && run.i < run.ids.length);
// 離開畫面：只在寫「算成績」的題時記，n 次數、s 秒數、from 從幾點離開、id 哪一題；跟著下一次送出一起上傳
const away = { n: 0, s: 0, from: 0, id: '', ...load('chemHw.away') };
function leave() { if (answering() && run.cur.score && !away.from) { away.from = Date.now(); away.id = run.cur.id; store('chemHw.away', away); } }
function back(id) { if (!away.from) return; const s = Math.round((Date.now() - away.from) / 1000); away.from = 0; if (s >= 2 && away.id === id) { away.n++; away.s += Math.min(s, 3600); } store('chemHw.away', away); }
document.addEventListener('visibilitychange', () => { if (location.hash === '#q') document.hidden ? leave() : back(run && run.cur && run.cur.id); });
addEventListener('pagehide', leave);
const parts = {};   // 每約 10 題一份紀錄，寫到那一組才跟伺服器拿：{id, seed, q:[[題號, 金鑰]]}
const part = lv => parts[lv] || (parts[lv] = api('start', { lv }).catch(e => { delete parts[lv]; throw e; }));
let stale = 0;   // 有新作答，伺服器算的弱點要重抓；每次作答加一，免得舊資料蓋掉新的
async function refresh() { const v = stale, s = await favQ.then(() => api('home')); if (v === stale) { stale = 0; take(s); } }
function noteCheck(lv, at, id, right, sec) {   // 先改手上的進度，不必每題重抓
  let h = home.at.find(a => a.id === at); if (!h) home.at.push(h = { lv, id: at }); if (h.state !== '已交') Object.assign(h, { state: '已交', q: {}, w: {}, days: [], min: 0 });
  h.q[id] = right ? 2 : 0; if (!right) h.w[id] = 0; h.min = +h.min + sec / 60; const d = new Date(Date.now() + skew + 8 * 36e5).toISOString().slice(0, 10); if (!h.days.includes(d)) h.days.push(d);
  results.delete(at); stale++; badge();
}
const mark = () => { const t = esc(`${me.profile.name} ${me.email.split('@')[0]}`); return `background-image:url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="210" height="120"><text x="10" y="80" transform="rotate(-18 100 60)" font-size="13" fill="#7a8f94" fill-opacity=".2">${t}</text></svg>`).replace(/'/g, '%27')}")`; };   // 淡淡的姓名浮水印，截圖外傳看得出是誰
async function question(again) {
  if (!run) { location.hash = '#home'; return; }
  if (run.i >= run.ids.length) return summary();
  $('.hop').hidden = true; document.body.classList.add('quiz');   // 作答中不放分頁和選單，上方只留進度條和離開
  const R = run, id = R.ids[R.i], lv = qLv(id).id;
  if (!R.cur || R.cur.id !== id) {
    view.innerHTML = '<p class="empty">載入題目中…</p>'; let q, seed, at = answered(id), score = !at;
    try {
      if (score) { const p = await part(lv), k = p.q.find(x => x[0] === id); if (!k) throw Object.assign(new Error(MSG.done), { code: 'done' }); at = p.id; seed = p.seed; q = await unseal(id, 'q', k[1]); }
      else { await needKeys([id]); seed = Math.floor(Math.random() * 1e9) + 1; q = await unseal(id, 'q', keys[id]); }
    } catch (e) {
      if (e.code === 'auth' || e.code === 'banned') return signOut(e.message);
      if (e.code === 'done' && !again) { delete parts[lv]; try { stale++; await refresh(); } catch (x) { return fail(x); } if (run === R && location.hash === '#q') question(true); return; }   // 在別台裝置寫過了
      if (location.hash === '#q') view.innerHTML = `<p class="empty">${esc(e.message)}<br><br><button class="btn" data-act="retry">再試一次</button></p>`; return;
    }
    if (run !== R || R.ids[R.i] !== id || location.hash !== '#q') return;   // 載入途中已離開或換題
    R.cur = { id, q, lv, at, score, ops: order(q, id, seed), p: [], c: -1, ch: 0, res: null }; watch.ms = watch.from = 0;
  }
  back(id); draw(); scrollTo(0, 0); if (R.cur.res) return;
  clock(true); watchOn(!document.hidden);
  const nx = R.ids[R.i + 1]; if (nx && !answered(nx)) part(qLv(nx).id).then(p => { const k = p.q.find(x => x[0] === nx); return k && unseal(nx, 'q', k[1]); }).catch(() => {});
}
const need = q => /原子量|週期表|克|公斤|\d ?m?g(?![a-z])/.test([...((q.group || {}).stem || []), ...(q.crop ? [q.text] : [...q.stem, ...q.options.map(o => o[1])])].join(''));
/** 畫目前這一題；送出後選項排回紙本順序，和詳解的代號一致 */
function draw() {
  const { id, q, ops, p, res, sol, err, score } = run.cur;
  const g = run.book && progress(run.book, home.at), at = g ? g.n / g.all * 100 : run.i / run.ids.length * 100, was = g && res && score ? (g.n - 1) / g.all * 100 : at;   // 批改完，進度條從原本的位置往前長
  view.innerHTML = `<div class="qtop"><div><button class="link" data-act="${g ? 'toBook' : 'quit'}" aria-label="離開作答">‹ ${g ? '題號表' : '離開'}</button><b>${g ? `第 ${num(id)} 題` : `第 ${run.i + 1}／${run.ids.length} 題`}</b><span>${esc(run.name)}</span><strong>${g ? `${g.n}／${g.all}` : ''}</strong></div><div class="prog fat" role="progressbar" aria-valuenow="${Math.round(at)}" aria-valuemin="0" aria-valuemax="100"><b style="width:${at}%;--from:${was}%"></b></div></div>
    <article class="card test" style="${esc(mark())}"><div class="qmeta"><b>${esc(q.type)}</b><span>${esc(bookName(id))}</span><span>${no(id)}</span>${q.at ? `<span>紙本：${esc(q.at)}</span>` : ''}${score ? '' : '<span>重練，不改成績</span>'}${favBox(id)}</div>
    ${qHtml(q, res ? q.options : ops, { relabel: q.mix && !res, pressed: k => p.includes(k), mark: res && (k => { const m = p.includes(k), a = res.ans.includes(k); return { cls: a ? 'ok' : m ? 'no' : '', note: a ? (m ? '答對' : q.type === '單選' ? '正解' : '漏選') : m ? '不該選' : '' }; }) })}
    ${!res && need(q) ? `<details class="aw"><summary>常用原子量</summary><p>${AW}</p></details>` : ''}<div class="conf" id="conf" hidden></div>
    <div id="res">${res ? `<div class="res"><p class="verdict ${res.right ? 'ok' : 'no'}" role="status">${res.right ? '答對了' : `答錯了，正解是 ${esc(res.ans)}`}</p>${res.right ? '' : whyHtml(res.c)}${q.mix ? '<p class="hint" style="margin-top:12px">選項已排回紙本順序，和詳解的代號一致。</p>' : ''}<div class="sol">${sol ? solHtml(sol) : `<p class="empty">${esc(err || '載入詳解中…')}${err ? '<br><br><button class="btn" data-act="solAgain">再試一次</button>' : ''}</p>`}</div></div>` : ''}</div></article><div class="bar" id="qbar"></div>`;
  showImages(view, { ...q.pic, ...(sol ? sol.pic : {}) }); bar();
}
function bar() {
  const { p, c, res, score, q } = run.cur, ready = p.length && (!score || c >= 0), cf = $('#conf');
  view.querySelectorAll('.op').forEach(b => b.setAttribute('aria-pressed', p.includes(b.dataset.op)));
  cf.hidden = !p.length || !!res || !score; cf.innerHTML = cf.hidden ? '' : confHtml(c);
  $('#qbar').innerHTML = res ? `<span class="grow"></span><button class="btn pri" data-act="next">${run.i === run.ids.length - 1 ? '看結果' : '下一題'}</button>`
    : `<span class="grow">${p.length && !ready ? '先選把握度' : q.type === '多選' ? '多選題，可選一個以上' : ''}</span><button class="btn" data-act="next">跳過</button><button class="btn pri" data-act="submit" ${ready ? '' : 'disabled'}>送出答案</button>`;
}
function choose(k) {
  const x = run && run.cur; if (!x || x.res || x.busy) return;
  const had = x.p.join(''); if (x.q.type === '單選') x.p = [k]; else x.p = x.p.includes(k) ? x.p.filter(y => y !== k) : x.p.concat(k);
  if (had && had !== x.p.join('') && (x.q.type === '單選' || x.c >= 0)) x.ch++;
  if (!x.p.length) x.c = -1; bar();
}
const keyPick = L => { const x = run && run.cur; if (!x) return; const o = x.q.mix ? x.ops['ABCDEFGHIJ'.indexOf(L)] : x.ops.find(o => o[0] === L); if (o) choose(o[0]); };
async function submit(b) {
  const R = run, x = R.cur; if (x.res || x.busy || !x.p.length || (x.score && x.c < 0)) return;
  watchOn(false); clock(false); x.busy = true; view.querySelectorAll('.op,.chip,#qbar button').forEach(e => { e.disabled = true; }); b.textContent = '批改中…';
  const sec = Math.min(7200, Math.round(watch.ms / 1000)), { n, s } = away, here = () => run === R && R.cur === x && location.hash === '#q';
  const red = !x.score && progress(x.id.split('-')[0], home.at).st[x.id] === 'no';
  try {
    const r = x.score ? await api('check', { id: x.at, q: x.id, a: [x.p.join(''), x.c, sec, x.ch, x.ops.map(([o], i) => x.p.includes(o) ? 'ABCDEFGHIJ'[i] : '').join('')], out: n, outs: s }) : await api('fix', { id: x.at, q: x.id, p: x.p.join('') });
    if (x.score) { away.n -= n; away.s -= s; store('chemHw.away', away); noteCheck(x.lv, x.at, x.id, r.right, sec); } else noteFix(x.at, x.id, r);
    x.res = { c: -1, ...r }; x.busy = false; R.log[x.id] = r.right;
    if (!r.right) toast('已收進錯題本'); else if (r.out) toast(`連續答對 ${CLEAR_AFTER} 次，移出錯題本`); else if (red) toast('訂正完成，題號變黃色');
    if (here()) { draw(); $('#res').scrollIntoView({ block: 'center', behavior: 'smooth' }); }
    await loadSol(R, x);
  } catch (e) {
    x.busy = false; if (e.code === 'auth' || e.code === 'banned') return signOut(e.message); if (e.code === 'no_hw') { delete parts[x.lv]; R.cur = null; stale++; }   // 老師剛退回這一組：重新拿一份
    if (!here()) return toast(e.message);
    draw(); $('#qbar .grow').textContent = `${e.message}，請再按一次`; clock(true); watchOn(!document.hidden);
  }
}
async function loadSol(R, x) { x.err = ''; try { x.sol = await unseal(x.id, 's', x.res.sol); } catch (e) { x.err = e.message; } if (run === R && R.cur === x && location.hash === '#q') { const y = scrollY; draw(); scrollTo(0, y); } }
async function why(c) {   // 標錯因（可以不標）
  const x = run.cur, old = x.res.c, show = () => { if (run && run.cur === x) view.querySelectorAll('[data-why]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.why === x.res.c)); };
  x.res.c = c; show(); try { await api('cause', { id: x.at, q: x.id, c }); stale++; } catch (e) { x.res.c = old; show(); toast('錯因沒存到：' + e.message); }
}
function next() { run.i++; run.cur = null; question(); }
function summary() {
  clock(false); watchOn(false); run.cur = null; $('.hop').hidden = false; document.body.classList.remove('quiz'); if (stale) refresh().catch(() => {});
  const ids = Object.keys(run.log), bad = ids.filter(i => !run.log[i]), g = run.book && progress(run.book, home.at);
  view.innerHTML = `${g && !g.next ? `<section class="card done1"><h2>整本寫完了</h2><p>${esc(run.name)}，${g.all} 題都寫過。</p></section>` : ''}${sumHead(ids.length - bad.length, ids.length)}
    ${bad.length ? '<section class="card"><h2>這回答錯的題</h2><div id="badList"></div></section>' : ''}
    <div class="tools">${bad.length ? '<button class="btn pri" data-act="redo">重做答錯的題</button>' : ''}${g ? `<button class="btn ${bad.length ? '' : 'pri'}" data-act="toBook">回題號表</button>` : ''}${run.start ? '<button class="btn pri" data-act="start0">回我的資料</button>' : ''}<button class="btn" data-act="home">回書櫃</button><button class="btn" data-act="review">看錯題本</button></div>`;
  run.bad = bad; if (bad.length) list($('#badList'), bad); scrollTo(0, 0);
}
// ---------- 結果與弱點 ----------
const results = new Map();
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
    <div class="tools">${p.next ? `<button class="btn ${left ? '' : 'pri'}" data-act="goto" data-id="${p.next}">接著寫：第 ${num(p.next)} 題</button>` : ''}<a class="link" href="#b/${r.lv.split('-')[0]}">回題號表</a></div>`;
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
async function weakView() {
  if (stale) { view.innerHTML = '<p class="empty">載入中…</p>'; try { await refresh(); } catch (e) { return fail(e); } if (location.hash !== '#weak') return; }
  view.innerHTML = `<h1>我的弱點</h1><p class="lede">寫過的 ${home.weak.n} 題合計${home.weak.n ? `，正確率 ${pct(home.weak.ok, home.weak.n)}%` : ''}。</p>${weakHtml(home.weak, TOPIC)}`;
}
const statsHtml = () => statRow(doneN(), home.weak.n ? pct(home.weak.ok, home.weak.n) + '%' : '－', Object.keys(wrongs()).length, Object.keys(fav.q).length);

// ---------- 換頁與按鈕 ----------
async function route() {
  const h = location.hash || '#home', top = h.slice(1).split('/')[0];
  if (top !== 'q') { leave(); clock(false); watchOn(false); if (stale && home) refresh().catch(() => {}); } $('.hop').hidden = false; if (top !== 'q') document.body.classList.remove('quiz');
  if (top === 'me') return location.replace('../start/');
  document.body.classList.toggle('locked', !me); document.body.classList.toggle('teach', top === 't' && !!(me && me.teacher));
  document.querySelectorAll('[data-nav]').forEach(a => a.toggleAttribute('aria-current', a.dataset.nav === ({ r: 'home', b: 'home', q: '' }[top] ?? top)));
  if (!HW.api) { view.innerHTML = '<p class="empty">系統準備中。</p>'; return; }
  if (!me || !LINK.get('p')) return LINK.go('homework/' + location.hash);
  if (top === 'q' && !run) return void (location.hash = '#home');
  if (!home || !books) {
    view.innerHTML = '<p class="empty">載入中…</p>';
    try { const [s, b] = await Promise.all([home || favQ.then(() => api('home')), books || fetch('books.json?v=8').then(r => r.json())]); books = b; if (s !== home) take(s); if (home.open && !me.teacher && LINK.lack(home.open)) await LINK.pair().then(take, () => {}); } catch (e) { return fail(e); }
    return route();
  }
  if (top === 't') return me.teacher ? teacherRoute(h) : fail({ message: MSG.teacher }, false);
  if (!me.profile) return LINK.go('homework/' + location.hash);
  if (top === 'q') return question();
  if (top === 'redo') return redoList();
  if (top === 'b') { scrollTo(0, 0); return bookView(h.slice(3)); }
  if (top === 'r') return resultView(h.slice(3));
  scrollTo(0, 0); (top === 'weak' ? weakView : top === 'review' ? reviewView : homeView)();
}
const ACT = {
  reload: () => { home = null; route(); }, retry: () => question(), goto: b => goto(b.dataset.id), mend: b => mend(b.dataset.id), redo: b => b.dataset.i ? see(+b.dataset.i, true) : begin('重做錯題', run.bad.slice()), fix, see: b => see(+b.dataset.i),
  codeForm, codeBack: () => { if (location.hash === '#home') homeView(); else route(); }, agree: () => { store('chemHw.rules', 1); agree(); }, submit, next, resume: () => { location.hash = '#q'; },
  home: () => { location.hash = '#home'; }, start0: () => { location.href = '../start/#wrong'; }, solAgain: () => loadSol(run, run.cur),
  book1: b => { location.hash = '#b/' + b.dataset.id; }, goOn: b => goOn(b.dataset.id), quit: () => { location.hash = run.start ? '#home' : '#review'; }, toBook: () => { location.hash = '#b/' + run.book; },
  goal: b => { const g = home.goals[+b.dataset.i]; begin(g.name, progress(g.book, home.at).open.filter(id => num(id) <= g.to), g.book); },
  again: b => { const l = lvOf(b.dataset.id), f = progress(l.book, home.at).from; begin(`第 ${l.a}–${l.b} 題`, l.q.filter(id => !f[id])); },
  logout: () => { const t = location.hash.startsWith('#t'); LINK.out(); location.replace(t ? '../teacher/' : '../start/'); },
};
document.addEventListener('click', e => {
  const z = e.target.closest('img[data-act=zoom]'); if (z) { z.classList.toggle('big'); return; }
  const b = e.target.closest('button,a[data-act]'); if (!b || b.disabled) return;
  const d = b.dataset, q = location.hash === '#q' && run && run.cur;
  if (d.act && ACT[d.act]) { if (b.tagName === 'A') e.preventDefault(); return ACT[d.act](b); }
  if (d.op) { if (q) choose(d.op); else if (cur && cur.redo) redoPick(d.op); return; }
  if (d.conf && q) { q.c = +d.conf; return bar(); }
  if (d.why && q) return why(+d.why);
  if (d.cause) return cause(+d.cause);
});
for (const ev of ['copy', 'contextmenu']) document.addEventListener(ev, e => { if (e.target.closest && e.target.closest('.test')) e.preventDefault(); });
addEventListener('hashchange', route);
me = load(ACC);
addEventListener('DOMContentLoaded', route);
