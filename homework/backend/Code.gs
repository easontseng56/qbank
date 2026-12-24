/**
 * 口袋百題 回家作業（Apps Script，綁在「口袋百題_回家作業」試算表上）
 * @OnlyCurrentDoc
 *
 * 只讀寫這一份試算表。答案只存在這裡，由伺服器批改；交卷前學生的裝置拿不到答案、出處與詳解。
 * 部署：在試算表的 Apps Script 貼上本檔 → 執行一次 setup → 指令碼屬性 CLIENT_ID → 部署為網頁應用程式（執行身分：我；存取：任何人）。
 */
var HEAD = {
  '學生': ['Gmail', '姓名', '學校', '年級', '補習班', '帳號狀態（停用＝不能登入）', '加入日期', '說明版本', '帳號 ID'],
  '作業': ['代號', '作業名稱', '冊別', '題型', '題數', '難度', '限時（分）', '截止時間', '補習班', '年級', '詳解開放', '狀態', '建立時間', '建立者'],
  '成績': ['作業代號', '作業名稱', '姓名', '學校', '年級', '補習班', '狀態', '正確率', '有把握答對率', '答對', '題數', '花費時間（分）', '離開畫面次數', '離開秒數', '提醒', '弱點', '開始', '交卷', '第幾次', '帳號 ID', '作答 ID', '內容（勿改）'],
  '老師': ['Gmail（列在這裡的帳號可以派作業、看全部成績）'],
  '設定': ['項目', '內容'],
  '題目（勿改）': ['題號', '冊', '題型序', '單複選', '答案', '選項數', '難度', '最短秒數', '參考秒數', '能力', '出處'],
  '金鑰（勿改）': ['主金鑰']
};
var GRADES = ['高一', '高二', '高三'];
var CRAMS = ['游濤', '未來領袖', '山熊', '哲人', '大學門', '線上班'];   // 與 app.js 的 CRAMS 一致
var CAUSES = 8;               // 錯因選項數，與 app.js 的 CAUSES 一致
var ABILITY = ['觀念理解', '性質記憶', '計算', '圖表判讀', '實驗', '閱讀情境', '跨章整合'];   // 與 books.json 一致
var SESSION_DAYS = 30, MAX_Q = 50;
var S = { aid: 0, name: 1, who: 2, school: 3, grade: 4, cram: 5, state: 6, acc: 7, sure: 8, right: 9, n: 10, min: 11, out: 12, outs: 13, flag: 14, weak: 15, start: 16, end: 17, nth: 18, sub: 19, id: 20, data: 21 };

function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), p = PropertiesService.getScriptProperties();
  if (!p.getProperty('SECRET')) p.setProperty('SECRET', Utilities.getUuid() + Utilities.getUuid());
  Object.keys(HEAD).forEach(function (name) {
    var s = ss.getSheetByName(name) || ss.insertSheet(name), h = HEAD[name];
    s.getRange(1, 1, 1, h.length).setValues([h]).setFontWeight('bold'); s.setFrozenRows(1);
    s.getRange(2, 1, s.getMaxRows() - 1, h.length).setNumberFormat('@');   // 全部存成文字，避免代號被當成數字或日期
    if (/勿改/.test(name)) s.hideSheet();
  });
  var st = tab_('設定');
  if (st.getLastRow() < 2) st.appendRow(['啟動碼', newCode_()]);
  tab_('成績').hideColumns(S.sub + 1, 3);
}
function newCode_() { var a = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', c = ''; for (var i = 0; i < 6; i++) c += a.charAt(Math.floor(Math.random() * a.length)); return c; }   // 不用 I、L、O、0、1，避免看錯

function doGet() { return out_({ ok: true, app: 'chem-homework' }); }
function doPost(e) {
  try {
    var body = e && e.postData && e.postData.contents || '';
    if (body.length > 300000) throw err_('too_big');
    var q = JSON.parse(body);
    if (q.action === 'login') return out_(login_(q));
    var me = readSession_(q.session), has = function (o) { return Object.prototype.hasOwnProperty.call(o, q.action); }, staff = has(TEACHER);
    if (!staff && !has(STUDENT)) throw err_('bad_action');
    var fn = (staff ? TEACHER : STUDENT)[q.action];
    if (staff && !isTeacher_(me.e)) throw err_('teacher');
    return out_(fn(me, q));
  } catch (x) {
    if (!x.code) console.error(x);
    return out_({ ok: false, error: x.code || 'server' });
  }
}
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function err_(code) { var e = new Error(code); e.code = code; return e; }

// ---------- 登入 ----------
function login_(q) {
  var r = UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(String(q.credential || '')), { muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) throw err_('auth');
  var t = JSON.parse(r.getContentText()), client = PropertiesService.getScriptProperties().getProperty('CLIENT_ID');
  var issOk = t.iss === 'https://accounts.google.com' || t.iss === 'accounts.google.com';
  if (!client || t.aud !== client || !issOk || String(t.email_verified) !== 'true' || Number(t.exp) * 1000 < Date.now()) throw err_('auth');
  var me = { s: String(t.sub), e: String(t.email).toLowerCase() }, o = home_(me);
  o.session = makeSession_(me); o.email = me.e; o.googleName = t.name || '';
  return o;
}
function sign_(s) { return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(s, PropertiesService.getScriptProperties().getProperty('SECRET'))); }
function makeSession_(me) { var b = Utilities.base64EncodeWebSafe(JSON.stringify({ s: me.s, e: me.e, x: Date.now() + SESSION_DAYS * 864e5 })); return b + '.' + sign_(b); }
function readSession_(tok) {
  var a = String(tok || '').split('.');
  if (a.length !== 2 || sign_(a[0]) !== a[1]) throw err_('auth');
  var o = JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(a[0])).getDataAsString());
  if (o.x < Date.now()) throw err_('auth');
  return o;
}
function isTeacher_(email) { return rows_('老師').some(function (r) { return r[0].trim().toLowerCase() === email; }); }

// ---------- 試算表 ----------
function tab_(name) { return SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name); }
function rows_(name) { var s = tab_(name), n = s.getLastRow() - 1; return n > 0 ? s.getRange(2, 1, n, HEAD[name].length).getDisplayValues() : []; }
function text_(s, n) { return String(s == null ? '' : s).replace(/[\u0000-\u001f<>]/g, ' ').trim().slice(0, n).replace(/^[=+\-@']+/, ''); }   // 開頭的 = 會被試算表當公式
function add_(name, row) {   // 由呼叫的人先鎖住；整列存成文字
  var s = tab_(name), n = s.getLastRow() + 1;
  if (n > s.getMaxRows()) s.insertRowsAfter(s.getMaxRows(), 200);
  s.getRange(n, 1, 1, row.length).setNumberFormat('@').setValues([row.map(String)]);
}
function stamp_(ms) { return Utilities.formatDate(new Date(ms), 'Asia/Taipei', 'yyyy-MM-dd HH:mm'); }
function when_(s) { var m = /^(\d{4})-(\d\d)-(\d\d)[ T](\d\d):(\d\d)/.exec(s || ''); return m ? Date.UTC(+m[1], m[2] - 1, +m[3], m[4] - 8, +m[5]) : 0; }   // 台灣時間 → 毫秒
function locked_(fn) {
  var lock = LockService.getScriptLock(); if (!lock.tryLock(20000)) throw err_('busy');
  try { var r = fn(); SpreadsheetApp.flush(); return r; } finally { lock.releaseLock(); }
}
function bank_() { var o = {}; rows_('題目（勿改）').forEach(function (r) { o[r[0]] = { id: r[0], book: r[1], topic: +r[2], one: r[3] === '單選', ans: r[4], n: +r[5], lv: +r[6], min: +r[7], ref: +r[8], ab: r[9].split('').map(Number), tag: r[10] }; }); return o; }
function key_(kind, id) {   // 每題一把金鑰，只給抽到這題的學生
  var m = tab_('金鑰（勿改）').getRange(2, 1).getDisplayValue().trim(); if (!/^[0-9a-f]{64}$/.test(m)) throw err_('key');
  key_ = function (k, i) { return Utilities.computeHmacSha256Signature(k + '|' + i, m).map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join(''); };
  return key_(kind, id);
}
function student_(sub) {
  var r = rows_('學生').filter(function (r) { return r[8] === sub; })[0]; if (!r) return null;
  if (r[5].trim()) throw err_('banned');
  return { name: r[1], school: r[2], grade: r[3], cram: r[4] };
}
function need_(me) { var p = student_(me.s); if (!p) throw err_('no_profile'); return p; }
function hw_(r) {
  return { id: r[0], name: r[1], book: r[2], topics: r[3] ? r[3].split(',').map(Number) : [], n: +r[4], lv: r[5] ? r[5].split(',').map(Number) : [], limit: +r[6] || 0, due: when_(r[7]),
    crams: r[8] ? r[8].split('、') : [], grades: r[9] ? r[9].split('、') : [], sol: r[10], open: r[11] !== '關閉' };
}
function hws_() { return rows_('作業').filter(function (r) { return r[0]; }).map(hw_); }
function theHw_(id) { var h = hws_().filter(function (h) { return h.id === id; })[0]; if (!h) throw err_('no_hw'); return h; }
function mine_(h, p) { return (!h.crams.length || h.crams.indexOf(p.cram) >= 0) && (!h.grades.length || h.grades.indexOf(p.grade) >= 0); }
function past_(h) { return h.due && Date.now() > h.due; }
function solOpen_(h) { return h.sol !== '截止後' || !h.due || past_(h) || !h.open; }
function attempts_() { return rows_('成績').map(function (r, i) { r.row = i + 2; return r; }).filter(function (r) { return r[S.id]; }); }
function find_(id, sub) {
  var r = attempts_().filter(function (r) { return r[S.id] === id && (!sub || r[S.sub] === sub); })[0]; if (!r) throw err_('no_hw');
  r.d = JSON.parse(r[S.data]); return r;
}

// ---------- 學生 ----------
function home_(me) {
  var p = student_(me.s), o = { ok: true, profile: p, teacher: isTeacher_(me.e), now: Date.now() };
  if (!p) return o;
  var mineRows = attempts_().filter(function (r) { return r[S.sub] === me.s; }), all = hws_();
  o.hw = all.filter(function (h) { return mine_(h, p) && (h.open || mineRows.some(function (r) { return r[S.aid] === h.id; })); }).map(function (h) {
    var a = mineRows.filter(function (r) { return r[S.aid] === h.id; }).pop();
    return { id: h.id, name: h.name, n: h.n, limit: h.limit, due: h.due, open: h.open && !past_(h), solOpen: solOpen_(h),
      at: a ? { id: a[S.id], state: a[S.state], acc: a[S.acc], min: a[S.min], end: a[S.end] } : null };
  }).reverse();
  o.weak = analyse_(mineRows.filter(function (r) { return r[S.state] === '已交'; }), bank_());
  return o;
}
function profile_(me, q) {
  var name = text_(q.name, 20), school = text_(q.school, 30);
  if (!name) throw err_('name'); if (!school) throw err_('school');
  if (GRADES.indexOf(q.grade) < 0) throw err_('grade'); if (CRAMS.indexOf(q.cram) < 0) throw err_('cram');
  if (!q.consent) throw err_('consent');
  var code = (rows_('設定').filter(function (r) { return r[0] === '啟動碼'; })[0] || [])[1] || '';
  if (!code || String(q.code || '').replace(/\s/g, '').toUpperCase() !== code.trim().toUpperCase()) throw err_('code');
  locked_(function () { if (student_(me.s)) throw err_('locked'); add_('學生', [me.e, name, school, q.grade, q.cram, '', stamp_(Date.now()), text_(q.consent, 10), me.s]); });
  return home_(me);
}
function shuffle_(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function pool_(h, bank) {
  return Object.keys(bank).filter(function (id) { var b = bank[id]; return b.book === h.book && (!h.topics.length || h.topics.indexOf(b.topic) >= 0) && (!h.lv.length || h.lv.indexOf(b.lv) >= 0); });
}
/** 每人抽不同的題；各題型平均分配，重做時先避開做過的題 */
function draw_(h, bank, seen) {
  var by = {}, out = [];
  shuffle_(pool_(h, bank)).sort(function (a, b) { return (seen[a] || 0) - (seen[b] || 0); }).forEach(function (id) { var t = bank[id].topic; (by[t] = by[t] || []).push(id); });
  var ts = shuffle_(Object.keys(by));
  while (out.length < h.n && ts.some(function (t) { return by[t].length; })) ts.forEach(function (t) { if (out.length < h.n && by[t].length) out.push(by[t].shift()); });
  return shuffle_(out);
}
function paper_(r) { return { ok: true, id: r[S.id], name: r[S.name], limit: r.d.limit, start: r.d.t0, now: Date.now(), seed: r.d.seed, q: r.d.q.map(function (id) { return [id, key_('q', id)]; }) }; }
function start_(me, q) {
  var p = need_(me), h = theHw_(q.hw); if (!mine_(h, p)) throw err_('no_hw');
  return locked_(function () {
    var old = attempts_().filter(function (r) { return r[S.sub] === me.s && r[S.aid] === h.id; }), last = old[old.length - 1];
    if (last && last[S.state] === '作答中') { last.d = JSON.parse(last[S.data]); return paper_(last); }   // 換裝置或重新整理：同一份卷繼續，計時不歸零
    if (last && last[S.state] === '已交') throw err_('done');
    if (!h.open || past_(h)) throw err_('closed');
    var seen = {}; old.forEach(function (r) { JSON.parse(r[S.data]).q.forEach(function (id) { seen[id] = 1; }); });
    var ids = draw_(h, bank_(), seen); if (!ids.length) throw err_('empty');
    var d = { q: ids, seed: Math.floor(Math.random() * 1e9) + 1, t0: Date.now(), limit: h.limit }, id = h.id + '-' + Utilities.getUuid().slice(0, 8);
    var row = [h.id, h.name, p.name, p.school, p.grade, p.cram, '作答中', '', '', '', ids.length, '', '', '', '', '', stamp_(d.t0), '', old.length + 1, me.s, id, JSON.stringify(d)];
    add_('成績', row); row = row.map(String); row.d = d; return paper_(row);
  });
}
/** q.a[題號] = [原本的選項代號, 把握度 0猜 1不太確定 2確定, 秒數, 改答案次數, 畫面上的選項代號] */
function submit_(me, q) {
  need_(me); var bank = bank_();
  locked_(function () {
    var r = find_(q.id, me.s); if (r[S.state] !== '作答中') return;   // 重送不重算
    var d = r.d, right = 0, sure = 0, sum = 0, now = Date.now(); d.a = {};
    d.q.forEach(function (id) {
      var x = q.a && q.a[id] || [], b = bank[id], pick = String(x[0] || '').replace(/[^A-J]/g, '').split('').sort().join('').slice(0, 10), conf = Math.max(0, Math.min(2, Number(x[1]) || 0));
      var sec = Math.max(0, Math.min(7200, Math.round(Number(x[2]) || 0))), ok = !!b && pick === b.ans ? 1 : 0;
      d.a[id] = [pick, conf, sec, Math.min(99, Number(x[3]) || 0), String(x[4] || '').replace(/[^A-J]/g, '').slice(0, 10), ok];
      right += ok; sure += ok && conf === 2 ? 1 : 0; sum += sec;
    });
    d.out = Math.max(0, Math.min(999, Number(q.out) || 0)); d.outs = Math.max(0, Math.min(99999, Math.round(Number(q.outs) || 0)));
    d.t1 = now; d.late = d.limit && now - d.t0 > d.limit * 60000 + 90000 ? 1 : 0;
    var n = d.q.length;
    r[S.state] = '已交'; r[S.acc] = Math.round(right / n * 100) + '%'; r[S.sure] = Math.round(sure / n * 100) + '%'; r[S.right] = right; r[S.min] = (sum / 60).toFixed(1);
    r[S.out] = d.out; r[S.outs] = d.outs; r[S.end] = stamp_(now);
    r[S.flag] = flags_(d, bank, sum, attempts_().filter(function (o) { return o[S.aid] === r[S.aid] && o[S.state] === '已交' && o[S.sub] !== me.s; })).join('、');
    r[S.weak] = weakText_(analyse_([r], bank));
    save_(r);
  });
  return result_(me, q);
}
function save_(r) { r[S.data] = JSON.stringify(r.d); tab_('成績').getRange(r.row, 1, 1, HEAD['成績'].length).setValues([r.slice(0, HEAD['成績'].length).map(String)]); }

/** 提醒只是線索，請老師看一下，不當作處罰依據 */
function flags_(d, bank, sum, others) {
  var f = [], n = d.q.length, fast = 0, ref = 0, right = 0, easy = 0, easyOk = 0, one = {}, ones = 0, run = 0, top = 0, prev = '', blank = 0;
  d.q.forEach(function (id) {
    var a = d.a[id], b = bank[id]; if (!b) return;
    ref += b.ref; right += a[5]; if (!a[0]) blank++;
    if (a[2] < b.min) fast++;
    if (b.lv <= 2) { easy++; easyOk += a[5]; }
    if (b.one && a[4]) { ones++; one[a[4]] = (one[a[4]] || 0) + 1; run = a[4] === prev ? run + 1 : 1; prev = a[4]; top = Math.max(top, run); }
  });
  var most = Object.keys(one).reduce(function (m, k) { return Math.max(m, one[k]); }, 0), sign = 0;
  if (n >= 5 && fast / n >= 0.3) sign++;                                       // 三成以上的題，連題目都來不及讀完
  if (ones >= 6 && (top >= 5 || most / ones >= 0.7)) sign++;                    // 答案有規律（選項已打亂，正常不會集中在同一個代號）
  if (easy >= 4 && easyOk / easy <= 0.3) sign++;                                // 簡單題的答對率接近亂猜
  if (sign >= 2) f.push('疑似亂寫');
  if (n >= 5 && right / n >= 0.8 && sum < ref * 0.3) f.push('很快又幾乎全對');
  if (d.out >= 5 || d.outs >= 180) f.push('常離開畫面');
  if (blank / n >= 0.2) f.push('空白 ' + blank + ' 題');
  if (d.late) f.push('超過時限');
  if (d.t1 - d.t0 + 60000 < sum * 1000) f.push('時間紀錄異常');
  others.forEach(function (o) {   // 同一題都錯，而且錯得一樣
    var e = JSON.parse(o[S.data]), both = 0, same = 0;
    d.q.forEach(function (id) { var x = d.a[id], y = e.a && e.a[id]; if (y && x[0] && y[0] && !x[5] && !y[5]) { both++; if (x[0] === y[0]) same++; } });
    if (both >= 5 && same / both >= 0.8) f.push('和' + o[S.who] + '錯得一樣（' + same + ' 題）');
  });
  return f;
}
/** 弱點：依能力、題型統計，加上錯的方式。rows 是「已交」的列 */
function analyse_(rows, bank) {
  var ab = ABILITY.map(function () { return [0, 0, 0, 0]; }), tp = {}, cause = [], kind = [0, 0, 0, 0], n = 0, ok = 0, sec = 0, ref = 0;   // ab：[題數, 答對, 秒數, 參考秒數]；kind：[確定卻錯, 不確定而錯, 猜對或沒把握對, 確定且對]
  for (var i = 0; i < CAUSES; i++) cause.push(0);
  rows.forEach(function (r) {
    var d = r.d || JSON.parse(r[S.data]);
    d.q.forEach(function (id) {
      var a = d.a[id], b = bank[id]; if (!a || !b) return;
      n++; ok += a[5]; sec += a[2]; ref += b.ref;
      b.ab.forEach(function (k) { var c = ab[k]; c[0]++; c[1] += a[5]; c[2] += a[2]; c[3] += b.ref; });
      var t = tp[b.book + '|' + b.topic] || (tp[b.book + '|' + b.topic] = [0, 0]); t[0]++; t[1] += a[5];
      kind[a[5] ? (a[1] === 2 ? 3 : 2) : (a[1] === 2 ? 0 : 1)]++;
      if (d.c && d.c[id] != null) cause[d.c[id]]++;
    });
  });
  return { n: n, ok: ok, sec: sec, ref: ref, ab: ab, tp: tp, kind: kind, cause: cause, times: rows.length };
}
function weakText_(w) {   // 至少 3 題、答對率不到六成，或比自己的平均低兩成
  var avg = w.n ? w.ok / w.n : 0;
  return w.ab.map(function (c, i) { return [ABILITY[i], c[0], c[0] ? c[1] / c[0] : 1]; }).filter(function (x) { return x[1] >= 3 && (x[2] < 0.6 || x[2] < avg - 0.2); })
    .sort(function (a, b) { return a[2] - b[2]; }).slice(0, 3).map(function (x) { return x[0] + ' ' + Math.round(x[2] * 100) + '%'; }).join('、');
}
function result_(me, q) {   // 交卷後的結果；詳解還沒開放時只告訴對錯，不給答案
  var r = find_(q.id, me.s); if (r[S.state] === '作答中') throw err_('not_done');
  return view_(r, bank_(), solOpen_(theHw_(r[S.aid])));
}
function view_(r, bank, full) {
  var d = r.d;
  return { ok: true, id: r[S.id], hw: r[S.aid], name: r[S.name], state: r[S.state], acc: r[S.acc], sure: r[S.sure], right: r[S.right], min: r[S.min], end: r[S.end], full: full, seed: d.seed, weak: analyse_([r], bank),
    q: d.q.map(function (id) {
      var a = d.a[id], b = bank[id], o = { id: id, key: key_('q', id), a: a, c: d.c && d.c[id] != null ? d.c[id] : -1, ref: b && b.ref };
      if (full && b) { o.ans = b.ans; o.tag = b.tag; o.sol = key_('s', id); }
      return o;
    }) };
}
function cause_(me, q) {   // 學生自己標錯因，之後可以改
  need_(me);
  locked_(function () {
    var r = find_(q.id, me.s), c = Number(q.c); if (r[S.state] !== '已交' || r.d.q.indexOf(q.q) < 0 || !(c >= 0 && c < CAUSES)) throw err_('bad_action');
    r.d.c = r.d.c || {}; r.d.c[q.q] = Math.floor(c); save_(r);
  });
  return { ok: true };
}
var STUDENT = { home: home_, profile: profile_, start: start_, submit: submit_, result: result_, cause: cause_ };

// ---------- 老師 ----------
function tHome_() {
  var at = attempts_(), stu = rows_('學生').filter(function (r) { return r[8]; });
  return { ok: true, code: (rows_('設定').filter(function (r) { return r[0] === '啟動碼'; })[0] || [])[1] || '', hw: hws_().map(function (h) {
    var a = at.filter(function (r) { return r[S.aid] === h.id; }), done = a.filter(function (r) { return r[S.state] === '已交'; });
    h.all = stu.filter(function (r) { return !r[5] && mine_(h, { cram: r[4], grade: r[3] }); }).length; h.done = done.length; h.doing = a.filter(function (r) { return r[S.state] === '作答中'; }).length;
    h.avg = done.length ? Math.round(done.reduce(function (s, r) { return s + parseFloat(r[S.acc]); }, 0) / done.length) : null; h.flag = done.filter(function (r) { return r[S.flag]; }).length;
    return h;
  }).reverse(), students: stu.map(function (r) { return { sub: r[8], name: r[1], school: r[2], grade: r[3], cram: r[4], off: !!r[5] }; }) };
}
function pick_(list, ok) { return (Array.isArray(list) ? list : []).filter(function (x) { return ok.indexOf(x) >= 0; }); }
function tNew_(me, q) {
  var bank = bank_(), name = text_(q.name, 40), nums = function (a, max) { return (Array.isArray(a) ? a : []).map(Number).filter(function (x) { return x >= 0 && x <= max && x % 1 === 0; }); };
  if (!name) throw err_('hw_name');
  var h = { book: text_(q.book, 6), topics: nums(q.topics, 30), lv: nums(q.lv, 5), n: Math.max(1, Math.min(MAX_Q, Math.floor(Number(q.n)) || 0)) };
  var have = pool_(h, bank).length; if (!have) throw err_('empty'); h.n = Math.min(h.n, have);
  var limit = Math.max(0, Math.min(300, Math.floor(Number(q.limit)) || 0)), due = when_(q.due); if (q.due && !(due > Date.now())) throw err_('due');
  locked_(function () {
    var id = 'H' + (rows_('作業').reduce(function (m, r) { return Math.max(m, +String(r[0]).slice(1) || 0); }, 0) + 1);
    add_('作業', [id, name, h.book, h.topics.join(','), h.n, h.lv.join(','), limit || '', due ? stamp_(due) : '', pick_(q.crams, CRAMS).join('、'), pick_(q.grades, GRADES).join('、'), due && q.sol === '截止後' ? '截止後' : '交卷後', '開放', stamp_(Date.now()), me.e]);
  });
  return tHome_();
}
function tState_(me, q) {   // 關閉或重新開放
  locked_(function () {
    var i = rows_('作業').map(function (r) { return r[0]; }).indexOf(q.hw); if (i < 0) throw err_('no_hw');
    tab_('作業').getRange(i + 2, 12).setValue(q.open ? '開放' : '關閉');
  });
  return tHome_();
}
function tHw_(me, q) {
  var h = theHw_(q.hw), bank = bank_(), at = attempts_().filter(function (r) { return r[S.aid] === h.id; }), done = at.filter(function (r) { return r[S.state] === '已交'; }), per = {}, got = {};
  done.forEach(function (r) { r.d = JSON.parse(r[S.data]); r.d.q.forEach(function (id) { var a = r.d.a[id], p = per[id] || (per[id] = [0, 0, 0, {}]); p[0]++; p[1] += a[5]; p[2] += a[2]; if (!a[5] && a[0]) p[3][a[0]] = (p[3][a[0]] || 0) + 1; }); });
  at.forEach(function (r) { if (r[S.state] !== '退回') got[r[S.sub]] = 1; });
  return { ok: true, hw: h, rows: at.map(function (r) { return { id: r[S.id], sub: r[S.sub], name: r[S.who], school: r[S.school], grade: r[S.grade], cram: r[S.cram], state: r[S.state], acc: r[S.acc], sure: r[S.sure], min: r[S.min], out: r[S.out], flag: r[S.flag], weak: r[S.weak], end: r[S.end], nth: r[S.nth] }; }),
    none: rows_('學生').filter(function (r) { return r[8] && !r[5] && !got[r[8]] && mine_(h, { cram: r[4], grade: r[3] }); }).map(function (r) { return { sub: r[8], name: r[1], cram: r[4], grade: r[3] }; }),
    weak: analyse_(done, bank),
    hard: Object.keys(per).filter(function (id) { return bank[id]; }).map(function (id) { var p = per[id], w = Object.keys(p[3]).sort(function (a, b) { return p[3][b] - p[3][a]; })[0]; return { id: id, tag: bank[id].tag, ans: bank[id].ans, n: p[0], ok: p[1], sec: Math.round(p[2] / p[0]), wrong: w || '', wn: w ? p[3][w] : 0, key: key_('q', id), sol: key_('s', id) }; })
      .sort(function (a, b) { return a.ok / a.n - b.ok / b.n || b.n - a.n; }).slice(0, 10) };
}
function tStu_(me, q) {
  var s = rows_('學生').filter(function (r) { return r[8] === q.sub; })[0]; if (!s) throw err_('no_hw');
  var at = attempts_().filter(function (r) { return r[S.sub] === q.sub; });
  return { ok: true, name: s[1], school: s[2], grade: s[3], cram: s[4], rows: at.map(function (r) { return { id: r[S.id], name: r[S.name], state: r[S.state], acc: r[S.acc], sure: r[S.sure], min: r[S.min], flag: r[S.flag], end: r[S.end] }; }).reverse(), weak: analyse_(at.filter(function (r) { return r[S.state] === '已交'; }), bank_()) };
}
function tView_(me, q) { var r = find_(q.id); if (!r.d.a) throw err_('not_done'); var o = view_(r, bank_(), true); o.who = r[S.who]; o.flag = r[S.flag]; o.out = r[S.out]; o.outs = r[S.outs]; return o; }
function tRedo_(me, q) {   // 退回重做：重新抽題，原本的紀錄保留但不列入弱點
  locked_(function () { var r = find_(q.id); if (r[S.state] === '退回') return; r[S.state] = '退回'; save_(r); });
  return { ok: true };
}
var TEACHER = { tHome: tHome_, tNew: tNew_, tState: tState_, tHw: tHw_, tStu: tStu_, tView: tView_, tRedo: tRedo_ };
