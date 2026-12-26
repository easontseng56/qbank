// 錯題與弱點分析：百題炸裂、口袋刷題、口袋系列首頁和老師頁共用
'use strict';
const ABILITY = ['觀念理解', '性質記憶', '計算', '圖表判讀', '實驗', '閱讀情境', '跨章整合'];   // 與 homework/backend/Code.gs 一致；只能往後加
const CONF = ['用猜的', '不太確定', '確定'];
const CAUSES = ['觀念不懂', '公式或性質忘了', '計算錯', '題目看錯', '看不懂題目', '時間不夠', '粗心', '用猜的'];   // 只能往後加，順序存在紀錄裡
const ADVICE = {   // 能力 → 下一步怎麼補
  觀念理解: '先回講義把這幾題的觀念重讀一次，再用自己的話講出為什麼。', 性質記憶: '把答錯的顏色、反應、製備整理成一張小卡，隔天再默寫一次。',
  計算: '把算式寫在紙上，標出每一步的單位，再對照詳解找出從哪一步開始不同。', 圖表判讀: '先看座標軸、單位和標示，再看題目問什麼。',
  實驗: '畫出裝置圖，說出每個步驟的目的和觀察到的現象。', 閱讀情境: '先看題目問什麼，再回文章圈出數據和條件。', 跨章整合: '列出這題用到哪幾章，先補最不熟的那一章。' };
const secs = s => s < 60 ? s + ' 秒' : Math.floor(s / 60) + ' 分' + (s % 60 ? ' ' + s % 60 + ' 秒' : '');
const isWeak = (c, avg) => c[0] >= 3 && (c[1] / c[0] < 0.6 || c[1] / c[0] < avg - 0.2);
/** 弱點分析。title、name：最後一張分類卡的標題與代號轉名稱（沒有 title 就不列）；unit：題或次；cls：全班 */
function weakHtml(w, { title = '', name = k => k, unit = '題', cls = false } = {}) {
  if (!w.n) return '<p class="empty">寫完第一題，這裡就會有分析。</p>';
  const avg = w.ok / w.n, ab = w.ab.map((c, i) => ({ name: ABILITY[i], c })).filter(x => x.c[0]), weak = ab.filter(x => isWeak(x.c, avg)).sort((a, b) => a.c[1] / a.c[0] - b.c[1] / b.c[0]);
  const row = (label, c, wide) => `<div class="wrow ${wide ? 'wide' : ''} ${isWeak(c, avg) ? 'weak' : ''}"><span>${esc(label)}</span><span class="prog"><b style="width:${pct(c[1], c[0])}%"></b></span><b class="p">${pct(c[1], c[0])}%</b><small>${c[1]}／${c[0]} ${unit}</small></div>`;
  const tp = Object.entries(w.tp).map(([k, c]) => ({ name: name(k), c })).sort((a, b) => a.c[1] / a.c[0] - b.c[1] / b.c[0]);
  const [mis, un, luck, sure] = w.kind, tips = weak.slice(0, 2).map(x => `<b>${esc(x.name)}</b>（答對 ${pct(x.c[1], x.c[0])}%）：${ADVICE[x.name]}`);
  if (mis >= 2) tips.push(`<b>有 ${mis} 題選「確定」卻答錯</b>：這是觀念記錯，比不會更要優先改。`);
  const cs = w.cause.map((n, i) => [CAUSES[i], n]).filter(x => x[1]).sort((a, b) => b[1] - a[1]);
  if (cs.length && cs[0][1] >= 2 && cs[0][0] === '題目看錯') tips.push('<b>常看錯題目</b>：先圈出「何者錯誤」「應選幾項」再作答。');
  if (cs.length && cs[0][1] >= 2 && /計算錯|粗心/.test(cs[0][0])) tips.push('<b>常算錯</b>：寫完先估一次數量級和單位。');
  const slow = w.ref ? w.sec / w.ref : 0, timed = w.timed == null ? w.n : w.timed;   // timed：有記時間的題數
  return `${tips.length ? `<section class="card"><h2>${cls ? '全班先補這些' : '先補這些'}</h2><ul class="advice">${tips.map(t => `<li>${t}</li>`).join('')}</ul></section>` : w.n < 10 ? '<p class="hint">題數還少，多寫幾題會更準。</p>' : '<p class="hint">沒有明顯偏低的能力。</p>'}
    ${ab.length ? `<section class="card"><h2>能力</h2>${ab.map(x => row(x.name, x.c)).join('')}<p class="hint" style="margin:10px 0 0">一題可能同時考兩種以上能力。紅色＝至少 3 題，且答對率不到 60% 或比平均低 20 個百分點。</p></section>` : ''}
    ${mis + un + luck + sure ? `<section class="card"><h2>把握度和對錯</h2><div class="four"><div><b>${sure}</b>確定，答對<small>真的會</small></div><div><b>${luck}</b>沒把握，答對<small>不算真的會，要再看</small></div><div class="${mis ? 'hot' : ''}"><b>${mis}</b>確定，答錯<small>觀念記錯，最優先</small></div><div><b>${un}</b>沒把握，答錯<small>還沒學會</small></div></div></section>` : ''}
    ${title ? `<section class="card"><h2>${title}</h2>${tp.map(x => row(x.name, x.c, true)).join('')}</section>` : ''}
    ${cs.length ? `<section class="card"><h2>${cls ? '學生' : '自己'}標的錯因</h2>${cs.map(([n, c]) => `<div class="wrow wide"><span>${esc(n)}</span><span class="prog"><b style="width:${pct(c, cs[0][1])}%"></b></span><b class="p">${c}</b><small>題</small></div>`).join('')}</section>` : ''}
    ${timed ? `<section class="card"><h2>速度</h2><p style="margin:0">平均每題 ${secs(Math.round(w.sec / timed))}${w.ref ? `，${slow < 0.5 ? '比參考時間快很多，確認有把題目讀完' : slow > 1.5 ? '比參考時間慢，先練熟再求快' : '和參考時間差不多'}。<span class="hint">參考時間依題目長度和難度估算，每題約 ${secs(Math.round(w.ref / timed))}。</span>` : '。'}</p></section>` : ''}`;
}

const confHtml = on => `<p>這題有多少把握？</p><div class="chips">${chips('conf', CONF.map((t, i) => [i, t]), v => v === on)}</div>`;
const whyHtml = on => `<div class="why"><p>這題為什麼錯？</p><div class="chips">${chips('why', CAUSES.map((t, i) => [i, t]), v => v === on)}</div></div>`;

// ---------- 口袋刷題的分析 ----------
/** 口袋刷題的題目沒有能力標籤，從題目、選項、詳解的文字推估（規則同 homework/tools/build_books.py 的 crop_abilities）；回傳 '02' 這種編號字串 */
function abilityOf(q, label) {
  const g = q.group || {}, t = [...(g.stem || []), ...q.stem, ...(q.options || []).map(o => o[1])].join(''), s = (q.solution || []).join('\n'), has = r => r.test(t);
  const calc = (has(/多少|若干|幾|為何[?？]|約為|比(值)?為|求/) && has(/\d/) && (s.match(/[=＝×÷]|\d\s*[+\-−]\s*\d/g) || []).length >= 2) || (s.match(/[=＝×÷]/g) || []).length >= 5;
  const a = [calc ? 2 : /^選IV 3-|^必修 4-|^選V [34]-/.test(label) || has(/醣|蛋白質|脂肪|核酸|清潔劑|藥物|塑膠|液晶|半導體|奈米|顏色|俗名/) ? 1 : 0];
  if ((q.images || []).length || (g.images || []).length || has(/附圖|附表|[上下右左]圖|[上下右左]表|曲線|關係圖/)) a.push(3);
  if (has(/實驗(?!式)|滴定|裝置|試管|燒杯|層析|蒸餾/)) a.push(4);
  if (t.length > 230) a.push(5);
  return a.join('');
}
/** 口袋刷題的紀錄 → 和百題炸裂伺服器 analyse_ 一樣的格式；單位是作答次數。q 的格式見 practice/backend/Code.gs 的 save_ */
async function selfWeak(q) {
  const w = { n: 0, ok: 0, sec: 0, timed: 0, ref: 0, ab: ABILITY.map(() => [0, 0]), tp: {}, kind: [0, 0, 0, 0], cause: CAUSES.map(() => 0) }, by = await LINK.tally(q);
  for (const c in by) if (by[c].tries) { w.tp[c] = [by[c].tries, by[c].right]; w.n += by[c].tries; w.ok += by[c].right; }
  for (const id in q) {
    const [n, ok, last] = q[id], [conf = -1, sec = 0, cause = -1, ab = ''] = q[id].slice(9); if (!n || id[0] === '#') continue;
    for (const k of String(ab)) { w.ab[k][0] += n; w.ab[k][1] += ok; }
    if (conf >= 0) w.kind[last ? (conf === 2 ? 3 : 2) : (conf === 2 ? 0 : 1)]++;
    if (cause >= 0) w.cause[cause]++;
    if (sec) { w.sec += sec; w.timed += n; }
  }
  return w;
}
/** 兩站合併 */
function addWeak(a, b) {
  const sum = (x, y) => x.map((v, i) => v + (y[i] || 0));
  return { n: a.n + b.n, ok: a.ok + b.ok, sec: a.sec + b.sec, timed: a.n + b.timed, ref: 0, ab: a.ab.map((c, i) => [c[0] + b.ab[i][0], c[1] + b.ab[i][1]]), tp: {}, kind: sum(a.kind, b.kind), cause: sum(a.cause, b.cause) };
}
/** 累積題數、連續天數、累積時間 */
const threeHtml = (n, days, min) => `<div class="stats three"><div class="stat"><b>${n}</b>累積題數</div><div class="stat"><b>${days} 天</b>連續刷題</div><div class="stat"><b>${Math.round(min)} 分</b>累積時間</div></div>`;
/** days：有寫的日期（YYYY-MM-DD，台灣時間）；今天還沒寫，算到昨天 */
function streakOf(days, now = Date.now()) { const d = k => new Date(now + 8 * 36e5 - k * 864e5).toISOString().slice(0, 10); let k = days.has(d(0)) ? 0 : 1, n = 0; while (days.has(d(k))) { n++; k++; } return n; }
