// 口袋百題 老師端（#t）：派作業、看全班與個人、退回重做。權限由伺服器依「老師」分頁判斷。
'use strict';
let T = null, form = null;   // T＝老師首頁資料；form＝新作業表單的選擇
const range = h => `${h.crams.length ? h.crams.join('、') : '全部補習班'}・${h.grades.length ? h.grades.join('、') : '全部年級'}`;
const flags = s => s ? s.split('、').map(f => `<span class="tagx bad">${esc(f)}</span>`).join(' ') : '';
async function teacherRoute(h) {
  const [, a, b] = h.split('/');
  view.innerHTML = '<p class="empty">載入中…</p>';
  try {
    if (!T || !a) T = await api('tHome');
    if (location.hash !== h && !(h === '#home')) return;
    scrollTo(0, 0);
    if (a === 'new') return tNew(); if (a === 'hw') return await tHw(b); if (a === 'stu') return await tStu(b); if (a === 'view') return await tView(b); if (a === 'all') return tAll();
    tHome();
  } catch (e) { fail(e); }
}
function tHome() {
  view.innerHTML = `<h1>老師</h1><p class="lede">派作業、看成績和弱點。</p><div class="tools"><a class="btn pri" style="text-decoration:none" href="#t/new">派新作業</a><a class="btn" style="text-decoration:none" href="#t/all">學生名單（${T.students.length}）</a></div>
    <section class="card"><h2>給學生的啟動碼</h2><p class="code" style="margin:0">${esc(T.code)}</p><p class="hint" style="margin:6px 0 10px">學生第一次登入要輸入。要換碼，直接改試算表「設定」分頁，已加入的人不受影響。</p><button class="btn sm" data-act="copyInvite">複製邀請文字</button></section>
    ${T.hw.length ? T.hw.map(h => `<article class="card hw"><div><h2>${esc(h.name)} ${h.open ? '' : '<span class="tagx">已關閉</span>'}</h2><p>${h.n} 題・${esc(range(h))}${h.due ? '・' + esc(day(h.due)) + ' 截止' : ''}</p><p>已交 <b>${h.done}／${h.all}</b>${h.doing ? `・作答中 ${h.doing}` : ''}${h.avg == null ? '' : `・平均 <b>${h.avg}%</b>`} ${h.flag ? `<span class="tagx bad">${h.flag} 人要看一下</span>` : ''}</p></div><a class="btn" style="text-decoration:none" href="#t/hw/${esc(h.id)}">看結果</a></article>`).join('') : '<p class="empty">還沒有作業，按「派新作業」開始。</p>'}`;
}
function tAll() {
  view.innerHTML = `<h1>學生名單</h1><p class="lede">點名字看個人弱點。要停用帳號，在試算表「學生」分頁的帳號狀態填「停用」。</p><section class="card">${T.students.length ? T.students.map(s => `<a class="srow" style="text-decoration:none;color:inherit" href="#t/stu/${esc(s.sub)}"><span class="top1"><b>${esc(s.name)}</b><span>${esc(s.cram)}</span><span>${esc(s.school)} ${esc(s.grade)}</span>${s.off ? '<span class="tagx">停用</span>' : ''}</span></a>`).join('') : '<p class="empty">還沒有學生加入。</p>'}</section>`;
}

// ---------- 派作業 ----------
const pool = () => { const B = books.books.find(b => b.code === form.book); return B.q.filter(q => (!form.topics.size || form.topics.has(q[1])) && (!form.lv.size || form.lv.has(q[3]))); };
function tNew() {
  const d = new Date(Date.now() + 7 * 864e5 + 8 * 36e5).toISOString().slice(0, 10);   // 預設一週後晚上十點（台灣時間）
  form = { book: books.books[0].code, topics: new Set(), lv: new Set(), crams: new Set(), grades: new Set(), sol: '截止後' };
  view.innerHTML = `<h1>派新作業</h1><p class="lede">每位學生會從你選的範圍各自抽題，題型平均分配。</p><form class="card form" id="tform">
    <label>作業名稱<input name="name" required maxlength="40" placeholder="例：選化4 第一次回家作業"></label>
    <label>冊別<select name="book">${books.books.map(b => `<option value="${esc(b.code)}">${esc(b.name)}（${b.q.length} 題）</option>`).join('')}</select></label>
    <fieldset><legend>題型<small>不選就是全部</small></legend><div class="chips" id="fTopics"></div></fieldset>
    <fieldset><legend>難度<small>1 最簡單，5 最難；不選就是全部</small></legend><div class="chips" id="fLv"></div></fieldset>
    <div class="two"><label>每人題數<input name="n" type="number" inputmode="numeric" min="1" max="50" value="10" required></label><label>限時（分鐘）<small>留空＝不限時</small><input name="limit" type="number" inputmode="numeric" min="0" max="300" placeholder="不限時"></label></div>
    <p class="hint" id="fPool" role="status"></p>
    <label>截止時間<input name="due" type="datetime-local" value="${d}T22:00"></label>
    <fieldset><legend>派給哪些補習班<small>不選就是全部</small></legend><div class="chips" id="fCrams"></div></fieldset>
    <fieldset><legend>派給哪些年級<small>不選就是全部</small></legend><div class="chips" id="fGrades"></div></fieldset>
    <fieldset><legend>答案和詳解什麼時候開放</legend><div class="chips" id="fSol"></div><p class="hint" style="margin:8px 0 0">建議截止後。先交的人看不到答案，就不能傳給還沒寫的人。</p></fieldset>
    <p id="fmsg" class="hint" role="status"></p><div class="tools"><button class="btn pri">派出作業</button><a class="link" href="#t">取消</a></div></form>`;
  const f = $('#tform'); f.onsubmit = tSend; f.book.onchange = () => { form.book = f.book.value; form.topics.clear(); tForm(); }; f.n.oninput = tForm; tForm();
}
function tForm() {
  const B = books.books.find(b => b.code === form.book), f = $('#tform');
  $('#fTopics').innerHTML = chips('f', B.topics.map((t, i) => ['topics:' + i, t]), v => form.topics.has(+v.split(':')[1]));
  $('#fLv').innerHTML = chips('f', [1, 2, 3, 4, 5].map(i => ['lv:' + i, i]), v => form.lv.has(+v.split(':')[1]));
  $('#fCrams').innerHTML = chips('f', CRAMS.map(c => ['crams:' + c, c]), v => form.crams.has(v.split(':')[1]));
  $('#fGrades').innerHTML = chips('f', GRADES.map(c => ['grades:' + c, c]), v => form.grades.has(v.split(':')[1]));
  $('#fSol').innerHTML = chips('f', [['sol:截止後', '截止後（建議）'], ['sol:交卷後', '交卷後馬上看']], v => form.sol === v.split(':')[1]);
  const have = pool().length, n = +f.n.value || 0;
  $('#fPool').textContent = !have ? '這個範圍沒有題目，請放寬題型或難度。' : `範圍內有 ${have} 題。` + (n > have ? `不夠 ${n} 題，每人會寫 ${have} 題。` : have < n * 3 ? '題數偏少，同學之間會抽到不少一樣的題，建議放寬到 ' + n * 3 + ' 題以上。' : '同學之間很少抽到一樣的題。');
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-f]'); if (!b || !form) return;
  const [k, v] = b.dataset.f.split(':');
  if (k === 'sol') form.sol = v; else { const x = /topics|lv/.test(k) ? +v : v; form[k].delete(x) || form[k].add(x); }
  tForm();
});
async function tSend(e) {
  e.preventDefault(); const f = e.target, b = f.querySelector('.pri'); b.disabled = true; $('#fmsg').textContent = '儲存中…';
  try {
    T = await api('tNew', { name: f.name.value, book: form.book, topics: [...form.topics], lv: [...form.lv], n: f.n.value, limit: f.limit.value, due: f.due.value, crams: [...form.crams], grades: [...form.grades], sol: form.sol });
    home = null; toast('作業已派出'); location.hash = '#t';
  } catch (x) { b.disabled = false; $('#fmsg').textContent = x.message; }
}

// ---------- 看結果 ----------
let H = null;
async function tHw(id) {
  const r = H = await api('tHw', { hw: id }), h = r.hw, done = r.rows.filter(x => x.state === '已交'), bad = done.filter(x => x.flag);
  const avg = k => done.length ? Math.round(done.reduce((s, x) => s + parseFloat(x[k]), 0) / done.length) : 0;
  const line = x => `<a class="srow" style="text-decoration:none;color:inherit" href="${x.state === '作答中' ? '#t/stu/' + esc(x.sub) : '#t/view/' + esc(x.id)}"><span class="top1"><b>${esc(x.name)}</b><span>${esc(x.cram)}・${esc(x.grade)}</span>${x.state === '已交' ? '' : `<span class="tagx">${esc(x.state)}</span>`}${flags(x.flag)}<span class="r">${esc(x.acc)}</span></span><small>${x.acc ? `有把握又答對 ${esc(x.sure)}・${esc(x.min)} 分鐘${+x.out ? `・離開 ${esc(x.out)} 次` : ''}${x.weak ? '・弱點：' + esc(x.weak) : ''}` : '還沒交卷'}</small></a>`;
  view.innerHTML = `<p style="margin:0"><a href="#t">‹ 作業列表</a></p><h1>${esc(h.name)}</h1><p class="lede">${h.n} 題・${esc(range(h))}${h.due ? '・' + esc(day(h.due)) + ' 截止' : ''}</p>
    <div class="stats three"><div class="stat"><b>${done.length}／${done.length + r.none.length + r.rows.filter(x => x.state === '作答中').length}</b>已交</div><div class="stat"><b>${avg('acc')}%</b>平均正確率</div><div class="stat"><b>${avg('min')} 分</b>平均花費時間</div></div>
    ${bad.length ? `<section class="card"><h2>要看一下（${bad.length} 人）</h2><p class="hint">提醒只是線索，請點進去看作答再判斷。確定是亂寫，可以退回重做。</p>${bad.map(line).join('')}</section>` : ''}
    <section class="card"><h2>成績</h2>${r.rows.length ? r.rows.slice().sort((a, b) => parseFloat(b.acc || -1) - parseFloat(a.acc || -1)).map(line).join('') : '<p class="empty">還沒有人寫。</p>'}</section>
    ${r.none.length ? `<section class="card"><h2>還沒寫（${r.none.length} 人）</h2><p>${r.none.map(x => esc(x.name)).join('、')}</p><button class="btn sm" data-act="copyNone">複製催交文字</button></section>` : ''}
    ${done.length ? `<h2 style="margin-top:24px">全班弱點</h2>${weakHtml(r.weak, '全班', true)}<section class="card"><h2>錯最多的題</h2><p class="hint">上課可以先講這幾題。點開看題目和詳解。</p>${r.hard.map((x, i) => `<details data-hard="${i}"><summary><span style="flex:1">${esc(x.tag)}</span><span style="font-size:14px;color:var(--muted)">${x.ok}／${x.n} 人答對${x.wn > 1 ? `，${x.wn} 人選 ${esc(x.wrong)}` : ''}</span></summary><div class="hq"></div></details>`).join('')}</section>` : ''}
    <div class="tools"><button class="btn sm" data-act="tState" data-id="${esc(h.id)}" data-open="${h.open ? '' : '1'}">${h.open ? '關閉這份作業' : '重新開放'}</button></div>`;
  view.querySelectorAll('[data-hard]').forEach(d => d.addEventListener('toggle', async () => {
    const x = r.hard[d.dataset.hard], box = d.querySelector('.hq'); if (!d.open || box.innerHTML) return; box.innerHTML = '<p class="empty">載入題目中…</p>';
    try { const q = await unseal(x.id, 'q', x.key), s = await unseal(x.id, 's', x.sol); box.innerHTML = qHtml(q, q.options, { mark: k => ({ cls: x.ans.includes(k) ? 'ok' : '', note: x.ans.includes(k) ? '正解' : '' }) }) + `<div class="res sol"><p class="verdict">答案 ${esc(x.ans)}・平均 ${secs(x.sec)}</p>${solHtml(s)}</div>`; showImages(box, { ...q.pic, ...s.pic }); }
    catch (e) { box.innerHTML = `<p class="empty">${esc(e.message)}</p>`; }
  }));
}
async function tStu(sub) {
  const r = await api('tStu', { sub });
  view.innerHTML = `<p style="margin:0"><a href="#t/all">‹ 學生名單</a></p><h1>${esc(r.name)}</h1><p class="lede">${esc(r.school)}・${esc(r.grade)}・${esc(r.cram)}</p><section class="card"><h2>交過的作業</h2>${r.rows.length ? r.rows.map(x => `<a class="srow" style="text-decoration:none;color:inherit" ${x.state === '作答中' ? '' : `href="#t/view/${esc(x.id)}"`}><span class="top1"><b>${esc(x.name)}</b>${x.state === '已交' ? '' : `<span class="tagx">${esc(x.state)}</span>`}${flags(x.flag)}<span class="r">${esc(x.acc)}</span></span><small>${x.end ? esc(x.end) + '・' + esc(x.min) + ' 分鐘' : ''}</small></a>`).join('') : '<p class="empty">還沒寫過作業。</p>'}</section>${weakHtml(r.weak, r.name)}`;
}
async function tView(id) {
  const r = await api('tView', { id });
  view.innerHTML = `<p style="margin:0"><a href="#t/hw/${esc(r.hw)}">‹ ${esc(r.name)}</a></p><h1>${esc(r.who)}</h1><p class="lede">${esc(r.end)} 交卷${r.state === '退回' ? '・已退回重做' : ''}・離開畫面 ${esc(r.out)} 次，共 ${secs(+r.outs)}</p>${r.flag ? `<p>${flags(r.flag)}</p>` : ''}${statHtml(r)}
    <section class="card"><h2>逐題作答</h2><p class="hint">每題秒數寫在題號下面，太短的題可能沒讀完。</p><div class="grid">${r.q.map((x, i) => `<button data-act="see" data-i="${i}" class="${x.a[5] ? 'ok' : 'no'}" style="height:50px;line-height:1.2" aria-label="第 ${i + 1} 題，${x.a[5] ? '答對' : '答錯'}，${x.a[2]} 秒">${i + 1}<small style="display:block;font-weight:400;font-size:11px">${x.a[2]} 秒</small></button>`).join('')}</div><div id="one"></div></section>
    ${r.state === '已交' ? `<div class="tools"><button class="btn danger" data-act="tRedo" data-id="${esc(id)}" data-hw="${esc(r.hw)}">退回重做</button><span class="hint" style="margin:0">會重新抽題，這次的紀錄保留但不算進弱點。</span></div>` : ''}${weakHtml(r.weak, r.who)}`;
  cur = { r, me: false };
}
const copy = async s => { try { await navigator.clipboard.writeText(s); toast('已複製，可以貼到 Line'); } catch (e) { prompt('請複製這段文字', s); } };
const site = () => location.origin + location.pathname;
Object.assign(ACT, {
  copyInvite: () => copy(`【口袋百題 回家作業】\n1. 用 Safari 或 Chrome 打開 ${site()}\n2. 用 Google 帳號登入，填真實姓名、學校\n3. 啟動碼：${T.code}`),
  copyNone: () => copy(`【作業提醒】${H.hw.name}\n${H.hw.due ? day(H.hw.due) + ' 截止\n' : ''}還沒寫：${H.none.map(x => x.name).join('、')}\n${site()}`),
  async tState(b) { b.disabled = true; try { T = await api('tState', { hw: b.dataset.id, open: !!b.dataset.open }); home = null; location.hash = '#t'; } catch (e) { b.disabled = false; toast(e.message); } },
  async tRedo(b) {   // 按兩次才送出，避免誤觸
    if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = '再按一次確定退回'; return; }
    b.disabled = true; try { await api('tRedo', { id: b.dataset.id }); toast('已退回，學生會看到「老師請你重做」'); location.hash = '#t/hw/' + b.dataset.hw; } catch (e) { b.disabled = false; toast(e.message); }
  },
});
