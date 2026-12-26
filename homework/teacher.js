// 百題炸裂線上版 老師端（#t）：看每個人刷到哪、設定進度目標、全班弱點、退回重寫。權限由伺服器依「老師」分頁判斷。
'use strict';
const pickBook = () => `<select data-tbsel aria-label="看哪一冊">${books.books.map(b => `<option value="${esc(b.code)}" ${b.code === tb ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}</select>`;
const firstBook = () => (T && T.goals.length ? T.goals[T.goals.length - 1].book : books.books.map(b => [b.code, T ? T.students.reduce((n, s) => n + nOf(s, b.code), 0) : 0]).sort((a, b) => b[1] - a[1])[0][0]);   // 先看最近派作業的那一冊，沒派過就看寫最多題的
let PT = null, PE = '';   // 口袋刷題的練習摘要（依帳號 ID 對應）；讀不到時 PE 是原因，作業照常顯示
let T = null, form = null, tb = null, tc = '';   // T＝老師首頁資料；form＝目標表單的選擇；tb＝正在看哪一冊；tc＝補習班篩選
const range = h => `${h.crams.length ? h.crams.join('、') : '全部補習班'}・${h.grades.length ? h.grades.join('、') : '全部年級'}`;
const flags = s => s ? s.split('、').map(f => `<span class="tagx bad">${esc(f)}</span>`).join(' ') : '';
const inGoal = (g, s) => !s.off && (!g.crams.length || g.crams.includes(s.cram)) && (!g.grades.length || g.grades.includes(s.grade));
const qIn = (code, to = 999) => levels().filter(l => l.book === code).flatMap(l => l.q).filter(id => num(id) <= to);
const lack = (g, s) => qIn(g.book, g.to).filter(id => !(s.q[g.book] || []).includes(num(id))).length;   // 離目標還差幾題
const nOf = (s, code) => (s.q[code] || []).length;
async function teacherRoute(h) {
  const [, a, b] = h.split('/');
  view.innerHTML = '<p class="empty">載入中…</p>';
  try {
    if (!T || !a) {
      const [t, p] = await Promise.all([api('tHome'), LINK.post('p', 'tAll').catch(e => { PE = e.message; return null; })]);
      T = t; if (p) { PT = p; PE = ''; }
    }
    if (location.hash !== h) return;
    scrollTo(0, 0); tb = tb || firstBook();
    if (a === 'new') return tNew(); if (a === 'goal') return tGoal(b); if (a === 'stu') return await (T.students.some(s => s.sub === b) ? tStu(b) : tSelf(b)); if (a === 'view') return await tView(b); if (a === 'class') return await tClass();
    tHome();
  } catch (e) { fail(e); }
}
function tHome() {
  const B = bookOf(tb), all = qIn(tb).length, list = T.students.concat(onlySelf()).filter(s => !tc || s.cram === tc).map(s => ({ ...s, b: nOf(s, tb) })).sort((a, b) => b.b - a.b);
  view.innerHTML = `<h1>老師</h1><p class="lede">看每個人刷到哪、設定進度目標。</p>
    <div class="tools"><a class="btn pri" style="text-decoration:none" href="#t/new">設定進度目標</a><a class="btn" style="text-decoration:none" href="#t/class">全班弱點</a></div>
    ${T.goals.map(g => { const who = T.students.filter(s => inGoal(g, s)), ok = who.filter(s => !lack(g, s)).length; return `<article class="card hw"><div><h2>${esc(g.name)} ${g.open ? '' : '<span class="tagx">已收起</span>'}</h2><p>${esc(day(g.due))} 前，${esc(bookOf(g.book).name)}刷到第 ${g.to} 題</p><p>${esc(range(g))}・達成 <b>${ok}／${who.length}</b> 人</p></div><a class="btn" style="text-decoration:none" href="#t/goal/${esc(g.id)}">看名單</a></article>`; }).join('')}
    <section class="card"><h2>進度</h2><div class="chips">${pickBook()}</div><div class="chips" style="margin:8px 0 6px">${chips('tc', [['', '全部'], ...CRAMS.filter(c => T.students.some(s => s.cram === c)).map(c => [c, c])], v => v === tc)}</div>
    ${PE ? `<p class="warn">讀不到口袋刷題的紀錄：${esc(PE)}。下面只有作業。</p>` : ''}${list.length ? list.map(s => `<a class="srow" style="text-decoration:none;color:inherit" href="#t/stu/${esc(s.sub)}"><span class="top1"><b>${esc(s.name)}</b><span>${esc(s.cram)}・${esc(s.grade)}</span>${s.off ? '<span class="tagx">停用</span>' : ''}${s.flag ? `<span class="tagx bad">${s.flag} 次要看一下</span>` : ''}</span><span class="duo"><span><i>作業</i>${s.only ? '<small>還沒登入百題炸裂</small>' : `<b>${s.b}／${all} 題</b><span class="prog"><b style="width:${s.b / all * 100}%"></b></span><small>${s.n ? `全部 ${s.n} 題・答對 ${pct(s.right, s.n)}%・待訂正 ${s.left} 題・${Math.round(s.min)} 分鐘・最近 ${esc(s.last.slice(5))}` : s.doing ? '寫到一半，還沒交卷' : '還沒開始'}</small>`}</span><span><i>自己練</i>${selfHtml(s.sub)}</span></span></a>`).join('') : '<p class="empty">還沒有學生。把下面的邀請文字貼給學生。</p>'}</section>
    <section class="card"><h2>啟動碼（一冊一組，兩站通用）</h2>${PT ? PT.codes.map(([, n, c]) => `<p class="wrow" style="display:flex;justify-content:space-between;margin:0;padding:4px 0"><span>${esc(n)}</span><b>${esc(c)}</b></p>`).join('') : `<p class="hint">${esc(PE)}</p>`}<p class="hint" style="margin:6px 0 10px">學生輸入一次，百題炸裂和口袋刷題的同一冊會一起開通。要換碼，到口袋刷題試算表的「啟動碼」分頁改；已開通的人不受影響。</p><button class="btn sm" data-act="copyInvite">複製邀請文字（${esc(volOf(bookOf(tb)))}）</button></section>`;
}

// ---------- 自己練（口袋刷題） ----------
const onlySelf = () => PT ? PT.students.filter(p => p.n && !T.students.some(s => s.sub === p.sub)).map(p => ({ ...p, only: true, q: {}, flag: 0 })) : [];   // 只用口袋刷題、還沒開始寫作業的人
function selfHtml(sub) {
  const p = PT && PT.students.find(x => x.sub === sub);
  return p && p.n ? `<b>${p.n} 題</b><small>答對 ${esc(p.acc)}・錯題 ${p.wrong} 題・最近 ${esc(p.last.slice(5))}</small>` : `<small>${PT ? '還沒開始' : '讀不到'}</small>`;
}
/** 一個學生自己練的各章答對率，弱的在前面 */
async function selfCard(sub) {
  if (!PT || !PT.students.some(x => x.sub === sub && x.n)) return `<section class="card"><h2>自己練（口袋刷題）</h2><p class="empty">${PT ? '還沒開始。' : esc(PE)}</p></section>`;
  const o = await LINK.tally((await LINK.post('p', 'tOne', { sub })).q), rows = Object.entries(o).filter(([, x]) => x.tries).sort((a, b) => a[1].right / a[1].tries - b[1].right / b[1].tries);
  return `<section class="card"><h2>自己練（口袋刷題）</h2><p style="margin:0 0 8px">${selfHtml(sub).replace('</b>', '</b>　')}</p>${rows.map(([c, x]) => `<div class="wrow wide ${x.tries >= 5 && x.right / x.tries < 0.6 ? 'weak' : ''}"><span>${esc(c ? bookOf(c).name : '其他')}</span><span class="prog"><b style="width:${pct(x.right, x.tries)}%"></b></span><b class="p">${pct(x.right, x.tries)}%</b><small>${x.n} 題</small></div>`).join('')}</section>`;
}
async function tSelf(sub) {   // 只有口袋刷題紀錄的學生
  const s = PT && PT.students.find(x => x.sub === sub); if (!s) { location.hash = '#t'; return; }
  view.innerHTML = `<p style="margin:0"><a href="#t">‹ 老師頁</a></p><h1>${esc(s.name)}</h1><p class="lede">${esc(s.school)}・${esc(s.grade)}・${esc(s.cram)}</p><section class="card"><h2>作業（百題炸裂）</h2><p class="empty">還沒登入百題炸裂。</p></section>${await selfCard(sub)}`;
}

// ---------- 進度目標 ----------
function tNew() {
  const d = new Date(Date.now() + 7 * 864e5 + 8 * 36e5).toISOString().slice(0, 10);   // 預設一週後晚上十點（台灣時間）
  form = { book: tb, crams: new Set(), grades: new Set() };
  view.innerHTML = `<h1>設定進度目標</h1><p class="lede">學生首頁會顯示還差幾題。沒有目標也可以自己往下刷。</p><form class="card form" id="tform">
    <label>名稱<input name="name" required maxlength="40" placeholder="例：第一週進度"></label>
    <label>冊<select name="book">${books.books.map(b => `<option value="${esc(b.code)}" ${b.code === tb ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}</select></label>
    <label>刷到第幾題<select name="to"></select></label><p class="hint" id="fPool" role="status"></p>
    <label>截止時間<input name="due" type="datetime-local" required value="${d}T22:00"></label>
    <fieldset><legend>哪些補習班<small>不選就是全部</small></legend><div class="chips" id="fCrams"></div></fieldset>
    <fieldset><legend>哪些年級<small>不選就是全部</small></legend><div class="chips" id="fGrades"></div></fieldset>
    <p id="fmsg" class="hint" role="status"></p><div class="tools"><button class="btn pri">存成目標</button><a class="link" href="#t">取消</a></div></form>`;
  const f = $('#tform'); f.onsubmit = tSend; f.book.onchange = () => { form.book = f.book.value; tTo(); }; f.to.onchange = tForm; tTo();
}
function tTo() { const f = $('#tform'), L = levels().filter(l => l.book === form.book); f.to.innerHTML = L.map((l, i) => `<option value="${l.b}" ${i === Math.min(2, L.length - 1) ? 'selected' : ''}>第 ${l.b} 題</option>`).join(''); tForm(); }
function tForm() {
  $('#fPool').textContent = `線上共 ${qIn(form.book, +$('#tform').to.value).length} 題。`;
  $('#fCrams').innerHTML = chips('f', CRAMS.map(c => ['crams:' + c, c]), v => form.crams.has(v.split(':')[1]));
  $('#fGrades').innerHTML = chips('f', GRADES.map(c => ['grades:' + c, c]), v => form.grades.has(v.split(':')[1]));
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-f],[data-tc]'); if (!b) return;
  if (b.dataset.tc != null) { tc = b.dataset.tc; location.hash === '#t/class' ? teacherRoute('#t/class') : tHome(); }
  else { const [k, v] = b.dataset.f.split(':'); form[k].delete(v) || form[k].add(v); tForm(); }
});
document.addEventListener('change', e => { if (e.target.matches('[data-tbsel]')) { tb = e.target.value; location.hash === '#t/class' ? teacherRoute('#t/class') : tHome(); } });
async function tSend(e) {
  e.preventDefault(); const f = e.target, b = f.querySelector('.pri'); b.disabled = true; $('#fmsg').textContent = '儲存中…';
  try { T = await api('tNew', { name: f.name.value, book: form.book, to: f.to.value, due: f.due.value, crams: [...form.crams], grades: [...form.grades] }); home = null; toast('目標已設定'); location.hash = '#t'; }
  catch (x) { b.disabled = false; $('#fmsg').textContent = x.message; }
}
let G = null;
function tGoal(id) {
  const g = T.goals.find(x => x.id === id); if (!g) { location.hash = '#t'; return; }
  const who = T.students.filter(s => inGoal(g, s)), no = who.map(s => ({ ...s, k: lack(g, s) })).filter(s => s.k).sort((a, b) => b.k - a.k), ok = who.filter(s => !lack(g, s)); G = { g, no };
  view.innerHTML = `<p style="margin:0"><a href="#t">‹ 老師頁</a></p><h1>${esc(g.name)}</h1><p class="lede">${esc(day(g.due))} 前，${esc(bookOf(g.book).name)}刷到第 ${g.to} 題（線上 ${qIn(g.book, g.to).length} 題）・${esc(range(g))}</p>
    <section class="card"><h2>還沒達成（${no.length} 人）</h2>${no.length ? no.map(s => `<a class="srow" style="text-decoration:none;color:inherit" href="#t/stu/${esc(s.sub)}"><span class="top1"><b>${esc(s.name)}</b><span>${esc(s.cram)}・${esc(s.grade)}</span><span class="r">差 ${s.k} 題</span></span></a>`).join('') + '<div class="tools" style="margin-top:12px"><button class="btn sm" data-act="copyNone">複製提醒文字</button></div>' : '<p class="empty">全部達成了。</p>'}</section>
    ${ok.length ? `<section class="card"><h2>已達成（${ok.length} 人）</h2><p style="margin:0">${ok.map(s => esc(s.name)).join('、')}</p></section>` : ''}
    <div class="tools"><button class="btn sm" data-act="tState" data-id="${esc(g.id)}" data-open="${g.open ? '' : '1'}">${g.open ? '收起這個目標' : '重新顯示'}</button></div>`;
}

// ---------- 弱點與個人 ----------
async function tClass() {
  const r = await api('tBook', { book: tb, cram: tc });
  view.innerHTML = `<p style="margin:0"><a href="#t">‹ 老師頁</a></p><h1>全班弱點</h1><p class="lede">${r.weak.n} 題次合計${r.weak.n ? `，正確率 ${pct(r.weak.ok, r.weak.n)}%` : ''}。</p>
    <div class="chips">${pickBook()}</div><div class="chips" style="margin:8px 0 14px">${chips('tc', [['', '全部'], ...CRAMS.map(c => [c, c])], v => v === tc)}</div>
    ${r.hard.length ? `<section class="card"><h2>錯最多的題</h2><p class="hint">上課可以先講這幾題。點開看題目和詳解。</p>${r.hard.map((x, i) => `<details data-hard="${i}"><summary><span style="flex:1"><b>第 ${num(x.id)} 題</b> <small style="color:var(--muted)">${esc(x.tag)}</small></span><span style="font-size:14px;color:var(--muted)">${x.ok}／${x.n} 人答對${x.wn > 1 ? `，${x.wn} 人選 ${esc(x.wrong)}` : ''}</span></summary><div class="hq"></div></details>`).join('')}</section>` : ''}${r.weak.n ? weakHtml(r.weak, '全班', true) : '<p class="empty">還沒有人交卷。</p>'}`;
  view.querySelectorAll('[data-hard]').forEach(d => d.addEventListener('toggle', async () => {
    const x = r.hard[d.dataset.hard], box = d.querySelector('.hq'); if (!d.open || box.innerHTML) return; box.innerHTML = '<p class="empty">載入題目中…</p>';
    try { const q = await unseal(x.id, 'q', x.key), s = await unseal(x.id, 's', x.sol); box.innerHTML = qHtml(q, q.options, { mark: k => ({ cls: x.ans.includes(k) ? 'ok' : '', note: x.ans.includes(k) ? '正解' : '' }) }) + `<div class="res sol"><p class="verdict">答案 ${esc(x.ans)}・平均 ${secs(x.sec)}</p>${solHtml(s)}</div>`; showImages(box, { ...q.pic, ...s.pic }); }
    catch (e) { box.innerHTML = `<p class="empty">${esc(e.message)}</p>`; }
  }));
}
async function tStu(sub) {
  const [r, self] = await Promise.all([api('tStu', { sub }), selfCard(sub).catch(e => `<section class="card"><h2>自己練（口袋刷題）</h2><p class="empty">${esc(e.message)}</p></section>`)]), list = r.at.slice().reverse();
  view.innerHTML = `<p style="margin:0"><a href="#t">‹ 老師頁</a></p><h1>${esc(r.name)}</h1><p class="lede">${esc(r.school)}・${esc(r.grade)}・${esc(r.cram)}</p>
    <h2 class="part">作業（百題炸裂）</h2>${books.books.map(b => { const p = progress(b.code, r.at); return !p.n ? '' : `<section class="card"><h2>${esc(b.name)}<span style="float:right">${p.n}／${p.all} 題</span></h2><div class="prog fat"><b style="width:${p.n / p.all * 100}%"></b></div><p class="hint" style="margin:0">待訂正 ${p.left} 題・跳過 ${p.skip} 題・錯題本 ${r.at.filter(t => t.state === '已交' && t.lv.startsWith(b.code + '-')).reduce((n, t) => n + Object.keys(t.w).length, 0)} 題</p></section>`; }).join('')}
    <section class="card"><h2>作答紀錄</h2>${list.length ? list.map(x => { const l = lvOf(x.lv), left = x.q ? Object.values(x.q).filter(v => !v).length : 0; return `<a class="srow" style="text-decoration:none;color:inherit" ${x.state === '作答中' ? '' : `href="#t/view/${esc(x.id)}"`}><span class="top1"><b>${esc(bookOf(l.book).name.slice(0, 7))} 第 ${l.a}–${l.b} 題</b>${x.state === '作答中' ? '' : `<span>交 ${x.n} 題</span>`}${x.state === '已交' ? '' : `<span class="tagx">${esc(x.state)}</span>`}${flags(x.flag)}<span class="r">${esc(x.acc)}</span></span><small>${x.end ? `${esc(x.end)}・${esc(x.min)} 分鐘${x.q ? left ? `・待訂正 ${left} 題` : '・訂正完' : ''}` : ''}</small></a>`; }).join('') : '<p class="empty">還沒開始。</p>'}</section>${weakHtml(r.weak, r.name)}${self}`;
}
async function tView(id) {
  const r = await api('tView', { id }), l = lvOf(r.lv);
  view.innerHTML = `<p style="margin:0"><a href="#t/stu/${esc(r.sub)}">‹ ${esc(r.who)}</a></p><h1>${esc(r.who)}・第 ${l.a}–${l.b} 題</h1><p class="lede">最近作答 ${esc(r.end)}${r.state === '退回' ? '・已退回重寫' : ''}・離開畫面 ${esc(r.out)} 次，共 ${secs(+r.outs)}</p>${r.flag ? `<p>${flags(r.flag)}</p>` : ''}${statHtml(r)}
    <section class="card"><h2>逐題作答</h2><p class="hint">題號下面是秒數，太短的題可能沒讀完。虛線框＝訂正完成。</p><div class="grid">${r.q.map((x, i) => `<button data-act="see" data-i="${i}" class="${stOf(x)}" style="height:50px;line-height:1.2" aria-label="第 ${num(x.id)} 題，${stText[stOf(x)]}，${x.a[2]} 秒">${num(x.id)}<small style="display:block;font-weight:400;font-size:11px">${x.a[2]} 秒</small></button>`).join('')}</div><div id="one"></div></section>
    ${r.state === '已交' ? `<div class="tools"><button class="btn danger" data-act="tRedo" data-id="${esc(id)}" data-sub="${esc(r.sub)}">退回重寫這 ${r.q.length} 題</button><span class="hint" style="margin:0">其他題的進度保留。</span></div>` : ''}`;
  cur = { r, me: false };
}
const site = () => location.origin + location.pathname;
Object.assign(ACT, {
  copyInvite: () => { const vol = volOf(bookOf(tb)), code = ((PT ? PT.codes : []).find(c => c[1] === (tb[0] === 'a' ? '必修化學' : vol)) || [])[2] || '（請問老師）'; copy(`【百題炸裂線上版】照題號順序刷，也可以跳題\n1. 用 Safari 或 Chrome 打開 ${site()}\n2. 用 Google 帳號登入，填真實姓名、學校\n3. 輸入啟動碼：${code}（${vol}，口袋刷題的同一冊也會一起開通）`); },
  copyNone: () => copy(`【${G.g.name}】${day(G.g.due)} 前刷到第 ${G.g.to} 題\n還沒完成：${G.no.map(x => `${x.name}（差 ${x.k} 題）`).join('、')}\n${site()}`),
  async tState(b) { b.disabled = true; try { T = await api('tState', { goal: b.dataset.id, open: !!b.dataset.open }); home = null; location.hash = '#t'; } catch (e) { b.disabled = false; toast(e.message); } },
  async tRedo(b) {   // 按兩次才送出，避免誤觸
    if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = '再按一次確定退回'; return; }
    b.disabled = true; try { await api('tRedo', { id: b.dataset.id }); toast('已退回，學生要重寫這幾題'); home = null; location.hash = '#t/stu/' + b.dataset.sub; } catch (e) { b.disabled = false; toast(e.message); }
  },
});
