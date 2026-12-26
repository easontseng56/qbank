/**
 * 百題炸裂線上版（Apps Script，綁在「百題炸裂線上版」試算表上）
 * @OnlyCurrentDoc
 *
 * 照百題原題號，約 10 題一組、一組一列；寫完一題就批改並鎖定，可以跳題，沒寫的不算錯。
 * 只讀寫這一份試算表。答案只存在這裡，由伺服器批改；送出那一題之前，學生的裝置拿不到答案、出處與詳解。
 * 部署：在試算表的 Apps Script 貼上本檔 → 執行一次 setup → 指令碼屬性 CLIENT_ID → 部署為網頁應用程式（執行身分：我；存取：任何人）。
 */
var HEAD = {
  '學生': ['Gmail', '姓名', '學校', '年級', '補習班', '帳號狀態（停用＝不能登入）', '加入日期', '說明版本', '帳號 ID', '已開通的冊（用、分開；口袋刷題有開通的冊會自動補上）'],
  '目標': ['代號', '目標名稱', '冊', '刷到第幾題', '截止時間', '補習班', '年級', '狀態', '建立時間', '建立者'],
  '成績': ['組別', '題號範圍', '姓名', '學校', '年級', '補習班', '狀態', '正確率', '有把握答對率', '答對', '題數', '待訂正', '花費時間（分）', '離開畫面次數', '離開秒數', '提醒', '弱點', '開始', '最近作答', '第幾次', '帳號 ID', '作答 ID', '內容（勿改）'],
  '老師': ['Gmail（列在這裡的帳號可以派作業、看全部成績）'],
  '題目（勿改）': ['題號', '冊', '題型序', '單複選', '答案', '選項數', '難度', '最短秒數', '參考秒數', '能力', '出處', '關'],
  '收藏（勿改）': ['帳號 ID', '姓名', '內容'],
  '金鑰（勿改）': ['主金鑰']
};
var GRADES = ['高一', '高二', '高三'];
var CRAMS = ['游濤', '未來領袖', '山熊', '哲人', '大學門', '線上班'];   // 與 app.js 的 CRAMS 一致
var CAUSES = 8;               // 錯因選項數，與 app.js 的 CAUSES 一致
var ABILITY = ['觀念理解', '性質記憶', '計算', '圖表判讀', '實驗', '閱讀情境', '跨章整合'];   // 與 books.json 一致
var BOOKS = { a1: '高一 CH1', a2: '高一 CH2', a3: '高一 CH3', a4: '高一 CH4', b1: '選化1 CH1', b2: '選化1 CH2', b3: '選化1 CH3', c1: '選化2 CH1', c2: '選化2 CH2', c3: '選化2 CH3', d1: '選化3 CH1', d2: '選化3 CH2', e1: '選化4 CH1', e2: '選化4 CH2', f1: '選化5 CH1', f2: '選化5 CH2' };   // 成績分頁用的簡稱；加新冊時一起加
var CLEAR_AFTER = 2, FOLD_MAX = 20, FOLD_LEN = 12;   // 錯題連續答對幾次移出；資料夾上限（與 book.js 一致）
var PRACTICE_URL = 'https://script.google.com/macros/s/AKfycbwJKob9L_-y_3hWQxrmA27yCbh029CdCOQYt7ztZl694O-U19Ppuv5E-3oAEQpWKq20/exec';   // 口袋刷題的伺服器：啟動碼只有那邊一套（Eason 2026-12-26），一組碼兩站同一冊一起開
var VOLUME = { '必修': 'a', '選I': 'b', '選II': 'c', '選III': 'd', '選IV': 'e', '選V': 'f' };   // 口袋刷題的冊 → 本站代號的第一個字
var BANK_URL = 'https://easontseng56.github.io/qbank/homework/bank.txt';
var SESSION_DAYS = 30;
var S = { aid: 0, name: 1, who: 2, school: 3, grade: 4, cram: 5, state: 6, acc: 7, sure: 8, right: 9, n: 10, left: 11, min: 12, out: 13, outs: 14, flag: 15, weak: 16, start: 17, end: 18, nth: 19, sub: 20, id: 21, data: 22 };

function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), p = PropertiesService.getScriptProperties();
  if (!p.getProperty('SECRET')) p.setProperty('SECRET', Utilities.getUuid() + Utilities.getUuid());
  Object.keys(HEAD).forEach(function (name) {
    var s = ss.getSheetByName(name) || ss.insertSheet(name), h = HEAD[name];
    s.getRange(1, 1, 1, h.length).setValues([h]).setFontWeight('bold'); s.setFrozenRows(1);
    s.getRange(2, 1, s.getMaxRows() - 1, h.length).setNumberFormat('@');   // 全部存成文字，避免代號被當成數字或日期
    if (/勿改/.test(name)) s.hideSheet();
  });
  var old = ss.getSheetByName('啟動碼'); if (old) old.hideSheet();   // 本站自己的啟動碼已停用，改用口袋刷題的
  importBank_();
  tab_('成績').showColumns(1, S.sub); tab_('成績').hideColumns(S.sub + 1, 3);
}

/** 從網站抓加密的答案表，解開後整張換掉「題目（勿改）」。加新冊：網站上線後再執行一次 setup。還沒填主金鑰時略過 */
function importBank_() {
  var m = tab_('金鑰（勿改）').getRange(2, 1).getDisplayValue().trim(); if (!m) return;
  var hex = function (a) { return a.map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join(''); }, mac = function (k, s) { return Utilities.computeHmacSha256Signature(s, k); };
  var p = UrlFetchApp.fetch(BANK_URL).getContentText().trim().split('.'), key = hex(mac(m, 'b|bank'));
  if (p.length !== 3 || hex(mac(key, 'mac|' + p[0] + '.' + p[1])) !== p[2]) throw new Error('答案表驗證失敗，沒有更新');
  var data = Utilities.base64Decode(p[1]), pad = [];
  for (var i = 0; i < data.length; i++) { if (i % 32 === 0) pad = mac(key, p[0] + '|' + i / 32); var x = (data[i] ^ pad[i % 32]) & 255; data[i] = x > 127 ? x - 256 : x; }
  var rows = Utilities.parseCsv(Utilities.ungzip(Utilities.newBlob(data, 'application/x-gzip')).getDataAsString()), w = HEAD['題目（勿改）'].length, s = tab_('題目（勿改）');
  if (rows.length < 100 || rows.some(function (r) { return r.length !== w; })) throw new Error('答案表格式不對，沒有更新');
  var more = rows.length + 1 - s.getMaxRows(); if (more > 0) s.insertRowsAfter(s.getMaxRows(), more);
  s.getRange(2, 1, s.getMaxRows() - 1, w).clearContent().setNumberFormat('@'); s.getRange(2, 1, rows.length, w).setValues(rows);
}

function doGet() { return out_({ ok: true, app: 'chem-homework' }); }
function doPost(e) {
  try {
    var body = e && e.postData && e.postData.contents || '';
    if (body.length > 300000) throw err_('too_big');
    var q = JSON.parse(body);
    if (q.action === 'login') return out_(login_(q));
    if (q.action === 'pair') return out_(pair_(q));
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
  return enter_({ s: String(t.sub), e: String(t.email).toLowerCase() }, t.name);
}
function enter_(me, name) { var o = home_(me); o.session = makeSession_(me); o.email = me.e; o.googleName = name || ''; return o; }
/** 用口袋刷題的登入憑證登入本站，順便把那邊開通的冊補過來。憑證真假由口袋刷題的伺服器判斷 */
function pair_(q) {
  var w = who_(q.ps), me = { s: String(w.sub), e: String(w.email).toLowerCase() };
  if (student_(me.s)) grant_(me, w.books);
  var o = enter_(me); o.books = w.books; return o;
}
function who_(ps) {
  var r = UrlFetchApp.fetch(PRACTICE_URL, { method: 'post', contentType: 'text/plain', payload: JSON.stringify({ action: 'who', session: String(ps || '') }), muteHttpExceptions: true }), w;
  try { w = JSON.parse(r.getContentText()); } catch (e) { throw err_('busy'); }
  if (!w.ok || !w.sub) throw err_(w.error || 'busy');
  return w;
}
function grant_(me, vols) {   // 只加不減；老師要收回，兩邊都要取消
  var pre = vols.map(function (v) { return VOLUME[v]; }), want = Object.keys(BOOKS).filter(function (k) { return pre.indexOf(k.charAt(0)) >= 0; });
  locked_(function () {
    var i = rows_('學生').map(function (r) { return r[8]; }).indexOf(me.s), has = opened_(rows_('學生')[i][9]);
    if (want.every(function (k) { return has.indexOf(k) >= 0; })) return;
    tab_('學生').getRange(i + 2, 10).setValue(Object.keys(BOOKS).filter(function (k) { return has.indexOf(k) >= 0 || want.indexOf(k) >= 0; }).map(function (k) { return BOOKS[k]; }).join('、'));
  });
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
function bank_() { var o = {}; rows_('題目（勿改）').forEach(function (r) { o[r[0]] = { id: r[0], book: r[1], topic: +r[2], one: r[3] === '單選', ans: r[4], n: +r[5], lv: +r[6], min: +r[7], ref: +r[8], ab: r[9].split('').map(Number), tag: r[10], from: r[11] }; }); return o; }
function levels_(bank) {   // 依題目分頁的順序分組；代號＝冊-起始題號
  var by = {}, list = [];
  Object.keys(bank).forEach(function (id) { var b = bank[id], k = b.book + '-' + ('00' + b.from).slice(-3); if (!by[k]) list.push(by[k] = { id: k, book: b.book, q: [] }); by[k].q.push(id); });
  return list;
}
function key_(kind, id) {   // 每題一把金鑰，只在開始作答時給
  var m = tab_('金鑰（勿改）').getRange(2, 1).getDisplayValue().trim(); if (!/^[0-9a-f]{64}$/.test(m)) throw err_('key');
  key_ = function (k, i) { return Utilities.computeHmacSha256Signature(k + '|' + i, m).map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join(''); };
  return key_(kind, id);
}
function student_(sub) {
  var r = rows_('學生').filter(function (r) { return r[8] === sub; })[0]; if (!r) return null;
  if (r[5].trim()) throw err_('banned');
  return { name: r[1], school: r[2], grade: r[3], cram: r[4], books: r[9] };
}
/** 這個帳號開通了哪幾冊；老師全部都開 */
function open_(me, p) {
  return isTeacher_(me.e) ? Object.keys(BOOKS) : opened_(p.books);
}
function opened_(books) {
  var a = String(books || '').split(/[、,，]/).map(function (s) { return s.replace(/\s/g, '').toUpperCase(); });
  return Object.keys(BOOKS).filter(function (k) { return a.indexOf(BOOKS[k].replace(/\s/g, '').toUpperCase()) >= 0; });
}
function shut_(me, p, book) { if (open_(me, p).indexOf(book) < 0) throw err_('shut'); }
function need_(me) { var p = student_(me.s); if (!p) throw err_('no_profile'); return p; }
function goals_() {
  return rows_('目標').filter(function (r) { return r[0]; }).map(function (r) { return { id: r[0], name: r[1], book: r[2], to: +r[3], due: when_(r[4]), crams: r[5] ? r[5].split('、') : [], grades: r[6] ? r[6].split('、') : [], open: r[7] !== '關閉' }; });
}
function mine_(h, p) { return (!h.crams.length || h.crams.indexOf(p.cram) >= 0) && (!h.grades.length || h.grades.indexOf(p.grade) >= 0); }
/** 成績列；作答內容那一欄很大，要用才讀（data_ 讀一列，full＝整欄一起讀） */
function attempts_(full) {
  var s = tab_('成績'), n = s.getLastRow() - 1; if (n < 1) return [];
  return s.getRange(2, 1, n, full ? S.data + 1 : S.data).getDisplayValues().map(function (r, i) { r.row = i + 2; if (full && r[S.data]) r.d = JSON.parse(r[S.data]); return r; }).filter(function (r) { return r[S.id]; });
}
function data_(r) { if (!r.d) r.d = JSON.parse(tab_('成績').getRange(r.row, S.data + 1).getDisplayValue()); return r.d; }
function find_(id, sub) {
  var r = attempts_().filter(function (r) { return r[S.id] === id && (!sub || r[S.sub] === sub); })[0]; if (!r) throw err_('no_hw');
  data_(r); return r;
}
function of_(rows, sub) { return rows.filter(function (r) { return r[S.sub] === sub; }); }
function done_(rows) { return rows.filter(function (r) { return r[S.state] === '已交'; }); }

// ---------- 學生 ----------
function home_(me) {
  var p = student_(me.s), o = { ok: true, profile: p, teacher: isTeacher_(me.e), now: Date.now() };
  if (!p) return o;
  var rows = of_(attempts_(), me.s); o.open = open_(me, p); delete p.books;
  o.goals = goals_().filter(function (g) { return g.open && mine_(g, p); });
  o.at = rows.map(brief_); o.weak = analyse_(done_(rows), bank_()); o.fav = favs_(me.s).d;
  return o;
}
function wrote_(d) { return d.a ? d.q.filter(function (id) { return d.a[id] && d.a[id][0]; }) : []; }   // 有作答的題（空白＝跳過）
function streak_(d, id) { return d.w && d.w[id] != null ? d.w[id] : d.a[id][5] ? CLEAR_AFTER : d.f && d.f[id] ? 1 : 0; }   // 錯題已連續答對幾次；滿 CLEAR_AFTER＝不在錯題本
/** 一組的摘要；days＝哪幾天有寫；q＝每題狀態：2 一次答對、1 訂正完成、0 待訂正；w＝錯題本 {題號: 已連續答對幾次} */
function brief_(r) {
  var o = { lv: r[S.aid], id: r[S.id], state: r[S.state], acc: r[S.acc], min: r[S.min], end: r[S.end], flag: r[S.flag] };
  if (r[S.state] !== '作答中') o.n = r[S.n];
  if (r[S.state] === '已交') { var d = data_(r); o.q = {}; o.w = {}; o.days = d.days || [r[S.end].slice(0, 10)]; wrote_(d).forEach(function (id) { o.q[id] = d.a[id][5] ? 2 : d.f && d.f[id] ? 1 : 0; var k = streak_(d, id); if (k < CLEAR_AFTER) o.w[id] = k; }); }
  return o;
}
function profile_(me, q) {
  var name = text_(q.name, 20), school = text_(q.school, 30);
  if (!name) throw err_('name'); if (!school) throw err_('school');
  if (GRADES.indexOf(q.grade) < 0) throw err_('grade'); if (CRAMS.indexOf(q.cram) < 0) throw err_('cram');
  if (!q.consent) throw err_('consent');
  var w = q.ps ? who_(q.ps) : null; if (w && String(w.sub) !== me.s) throw err_('auth');
  locked_(function () { if (student_(me.s)) throw err_('locked'); add_('學生', [me.e, name, school, q.grade, q.cram, '', stamp_(Date.now()), text_(q.consent, 10), me.s, '']); });
  if (w) grant_(me, w.books);
  return home_(me);
}
function paper_(r, todo) { return { ok: true, id: r[S.id], lv: r[S.aid], start: r.d.t0, now: Date.now(), seed: r.d.seed, q: todo.map(function (id) { return [id, key_('q', id)]; }) }; }
function start_(me, q) {
  var p = need_(me), lvs = levels_(bank_()), lv = lvs.filter(function (l) { return l.id === q.lv; })[0]; if (!lv) throw err_('no_hw'); shut_(me, p, lv.book);
  return locked_(function () {
    var mine = of_(attempts_(), me.s), at = mine.filter(function (r) { return r[S.aid] === lv.id; }), last = at[at.length - 1];
    var did = {}; done_(at).forEach(function (r) { wrote_(data_(r)).forEach(function (id) { did[id] = 1; }); });
    var todo = lv.q.filter(function (id) { return !did[id]; }); if (!todo.length) throw err_('done');
    if (last && last[S.state] !== '退回') { data_(last); return paper_(last, todo); }   // 同一組接著寫，選項順序不變；被退回才另開一列
    var d = { q: todo, seed: Math.floor(Math.random() * 1e9) + 1, t0: Date.now() }, id = lv.id + '-' + Utilities.getUuid().slice(0, 8);
    var name = BOOKS[lv.book] || lv.book, row = [];
    for (var i = 0; i <= S.data; i++) row.push('');
    row[S.aid] = lv.id; row[S.name] = name + ' 第 ' + num_(lv.q[0]) + '–' + num_(lv.q[lv.q.length - 1]) + ' 題'; row[S.who] = p.name; row[S.school] = p.school; row[S.grade] = p.grade; row[S.cram] = p.cram; row[S.state] = '作答中';
    row[S.n] = todo.length; row[S.start] = stamp_(d.t0); row[S.nth] = at.length + 1; row[S.sub] = me.s; row[S.id] = id; row[S.data] = JSON.stringify(d);
    add_('成績', row); row.d = d; return paper_(row, todo);
  });
}
function num_(id) { return Number(id.split('-')[1]); }
/** 寫完一題就批改並鎖定，再送一次只回傳原本的結果。q.a = [原本的選項代號, 把握度 0猜 1不太確定 2確定, 秒數, 改答案次數, 畫面上的選項代號]；out、outs＝上一題之後離開畫面的次數與秒數 */
function check_(me, q) {
  var p = need_(me), bank = bank_(), b = Object.prototype.hasOwnProperty.call(bank, q.q) ? bank[q.q] : null; if (!b) throw err_('bad_action'); shut_(me, p, b.book);
  return locked_(function () {
    var r = find_(q.id, me.s), d = r.d, now = Date.now(), x = Array.isArray(q.a) ? q.a : [], pick = pick_(x[0]);
    if (r[S.state] === '退回') throw err_('no_hw');
    var lv = levels_(bank).filter(function (l) { return l.id === r[S.aid]; })[0]; if (!lv || lv.q.indexOf(q.q) < 0) throw err_('bad_action');
    var old = d.a && d.a[q.q];
    if (!old || !old[0]) {
      if (!pick) throw err_('blank');
      if (r[S.state] === '作答中') { d.q = []; d.a = {}; }   // 這一組的第一題
      d.q = wrote_(d); d.q.push(q.q);
      d.a[q.q] = old = [pick, Math.max(0, Math.min(2, Math.floor(Number(x[1])) || 0)), Math.max(0, Math.min(7200, Math.round(Number(x[2]) || 0))), Math.max(0, Math.min(99, Math.floor(Number(x[3])) || 0)), pick_(x[4]), pick === b.ans ? 1 : 0];
      d.out = Math.min(999, (d.out || 0) + Math.max(0, Math.floor(Number(q.out)) || 0)); d.outs = Math.min(99999, (d.outs || 0) + Math.max(0, Math.round(Number(q.outs)) || 0)); d.t1 = now;
      var today = stamp_(now).slice(0, 10); d.days = d.days || (r[S.end] ? [r[S.end].slice(0, 10)] : []); if (d.days.indexOf(today) < 0) d.days.push(today);
      score_(r, bank, d.q.length === lv.q.length || d.q.length % 5 === 0); save_(r);
    }
    return { ok: true, right: !!old[5], ans: b.ans, tag: b.tag, sol: key_('s', q.q), c: d.c && d.c[q.q] != null ? d.c[q.q] : -1 };
  });
}
/** 重算這一列的成績與提醒；compare＝也和同學比對（要讀全部成績，所以每 5 題和寫完一組時才做） */
function score_(r, bank, compare) {
  var d = r.d, n = d.q.length, right = 0, sure = 0, sum = 0, bad = 0;
  d.q.forEach(function (id) { var a = d.a[id]; right += a[5]; sure += a[5] && a[1] === 2 ? 1 : 0; sum += a[2]; if (!a[5] && !(d.f && d.f[id])) bad++; });
  r[S.state] = '已交'; r[S.n] = n; r[S.acc] = Math.round(right / n * 100) + '%'; r[S.sure] = Math.round(sure / n * 100) + '%'; r[S.right] = right; r[S.left] = bad; r[S.min] = (sum / 60).toFixed(1);
  r[S.out] = d.out; r[S.outs] = d.outs; r[S.end] = stamp_(d.t1);
  if (compare) d.same = same_(r, attempts_(true).map(function (x) { return x[S.id] === r[S.id] ? r : x; }));
  r[S.flag] = flags_(d, bank, sum).concat(d.same || []).join('、');
  r[S.weak] = weakText_(analyse_([r], bank));
}
function pick_(s) { return String(s || '').replace(/[^A-J]/g, '').split('').sort().join('').slice(0, 10); }
/** 訂正或在錯題本重做：答對才算訂正完成；連續答對 CLEAR_AFTER 次移出錯題本，答錯重新計算（原本答對的也會收進來）。正確率不變 */
function fix_(me, q) {
  need_(me);
  return locked_(function () {
    var r = find_(q.id, me.s), d = r.d, a = d.a && d.a[q.q], b = bank_()[q.q]; if (r[S.state] !== '已交' || !a || !a[0] || !b) throw err_('bad_action');
    var right = pick_(q.p) === b.ans, was = streak_(d, q.q), now = right ? Math.min(CLEAR_AFTER, was + 1) : 0;
    d.w = d.w || {}; d.w[q.q] = now; if (right && !a[5]) { d.f = d.f || {}; d.f[q.q] = 1; }
    r[S.left] = wrote_(d).filter(function (id) { return !d.a[id][5] && !(d.f && d.f[id]); }).length; save_(r);
    return { ok: true, right: right, left: r[S.left], w: now, out: was < CLEAR_AFTER && now === CLEAR_AFTER, ans: b.ans, sol: key_('s', q.q) };
  });
}
function keys_(me, q) {   // 錯題本與收藏列題目用；只給題目，不給詳解
  var open = open_(me, need_(me)), bank = bank_(), o = {};
  (Array.isArray(q.ids) ? q.ids : []).slice(0, 60).forEach(function (id) { if (Object.prototype.hasOwnProperty.call(bank, id) && open.indexOf(bank[id].book) >= 0) o[id] = key_('q', id); });
  return { ok: true, keys: o };
}
// ---------- 收藏：每人一列，d＝{q:{題號:[收藏時間, 資料夾]}, f:[資料夾]} ----------
function favs_(sub) {
  var rows = rows_('收藏（勿改）'), i = rows.map(function (r) { return r[0]; }).indexOf(sub);
  return { row: i < 0 ? 0 : i + 2, d: i < 0 ? { q: {}, f: [] } : JSON.parse(rows[i][2]) };
}
function fav_(me, q) {
  var p = need_(me), bank = bank_(), has = function (id) { return Object.prototype.hasOwnProperty.call(bank, id); };
  var name = function (s) { return text_(s, 40).replace(/[\s<>"'\\]+/g, ' ').replace(/^[ =+\-@#]+/, '').slice(0, FOLD_LEN).trim(); }, fold = name(q.fold), to = name(q.to);
  return locked_(function () {
    var x = favs_(me.s), d = x.d, need = function (f) { if (f && d.f.indexOf(f) < 0) { if (d.f.length >= FOLD_MAX) throw err_('fold'); d.f.push(f); } };
    if (q.op === 'put' && has(q.id)) { need(fold); d.q[q.id] = [d.q[q.id] ? d.q[q.id][0] : Date.now(), fold]; }
    else if (q.op === 'del' && has(q.id)) delete d.q[q.id];
    else if (q.op === 'add' && fold) need(fold);
    else if (q.op === 'move' && fold) {   // 改名；to 空白＝刪除資料夾，題目留在未分類
      Object.keys(d.q).forEach(function (id) { if (d.q[id][1] === fold) d.q[id][1] = to; });
      d.f = d.f.map(function (f) { return f === fold ? to : f; }).filter(function (f, i, a) { return f && a.indexOf(f) === i; });
    } else throw err_('bad_action');
    var row = [me.s, p.name, JSON.stringify(d)];
    if (x.row) tab_('收藏（勿改）').getRange(x.row, 1, 1, 3).setValues([row]); else add_('收藏（勿改）', row);
    return { ok: true };
  });
}
function save_(r) { r[S.data] = JSON.stringify(r.d); tab_('成績').getRange(r.row, 1, 1, HEAD['成績'].length).setValues([r.slice(0, HEAD['成績'].length).map(String)]); }

/** 提醒只是線索，請老師看一下，不當作處罰依據 */
function flags_(d, bank, sum) {
  var f = [], n = d.q.length, fast = 0, ref = 0, right = 0, easy = 0, easyOk = 0, one = {}, ones = 0, run = 0, top = 0, prev = '';
  d.q.forEach(function (id) {
    var a = d.a[id], b = bank[id]; if (!b) return;
    ref += b.ref; right += a[5];
    if (a[2] < b.min) fast++;
    if (b.lv <= 2) { easy++; easyOk += a[5]; }
    if (b.one && a[4]) { ones++; one[a[4]] = (one[a[4]] || 0) + 1; run = a[4] === prev ? run + 1 : 1; prev = a[4]; top = Math.max(top, run); }
  });
  var most = Object.keys(one).reduce(function (m, k) { return Math.max(m, one[k]); }, 0), sign = 0;
  if (n >= 4 && fast / n >= 0.3) sign++;                                       // 三成以上的題，連題目都來不及讀完
  if (ones >= 5 && (top >= 5 || most / ones >= 0.7)) sign++;                    // 答案有規律（選項已打亂，正常不會集中在同一個代號）
  if (easy >= 3 && easyOk / easy <= 0.34 || n >= 5 && right / n <= 0.2) sign++;   // 簡單題或整關的答對率接近亂猜
  if (sign >= 2) f.push('疑似亂寫');
  if (n >= 5 && right / n >= 0.8 && sum < ref * 0.3) f.push('很快又幾乎全對');
  if (d.out >= 5 || d.outs >= 180) f.push('常離開畫面');
  if (d.t1 - d.t0 + 60000 < sum * 1000) f.push('時間紀錄異常');
  return f;
}
/** 和同學比整本書：共同答錯至少 5 題，而且八成以上選一樣的錯答案（這次交的也要有）*/
function same_(r, all) {
  var mine = {}, hit = {}, sub = r[S.sub], book = r[S.aid].split('-')[0], add = function (x, fn) { x.d.q.forEach(function (id) { var a = x.d.a && x.d.a[id]; if (a && a[0] && !a[5]) fn(id, a[0]); }); };
  all.forEach(function (x) { if (x[S.sub] === sub && x[S.aid].split('-')[0] === book && (x === r || x[S.state] === '已交')) add(x, function (id, a) { mine[id] = a; }); });
  all.forEach(function (x) { if (x[S.sub] !== sub && x[S.state] === '已交') add(x, function (id, a) { if (!mine[id]) return; var h = hit[x[S.sub]] || (hit[x[S.sub]] = [x[S.who], 0, 0, 0]); h[1]++; if (mine[id] === a) { h[2]++; if (r.d.a[id]) h[3]++; } }); });
  return Object.keys(hit).filter(function (k) { return hit[k][3] && hit[k][1] >= 5 && hit[k][2] / hit[k][1] >= 0.8; }).slice(0, 3).map(function (k) { return '和' + hit[k][0] + '錯得一樣（' + hit[k][2] + ' 題）'; });
}
/** 弱點：依能力、題型統計，加上錯的方式。rows 是「已交」的列 */
function analyse_(rows, bank) {
  var ab = ABILITY.map(function () { return [0, 0, 0, 0]; }), tp = {}, cause = [], kind = [0, 0, 0, 0], n = 0, ok = 0, sec = 0, ref = 0;   // ab：[題數, 答對, 秒數, 參考秒數]；kind：[確定卻錯, 不確定而錯, 猜對或沒把握對, 確定且對]
  for (var i = 0; i < CAUSES; i++) cause.push(0);
  rows.forEach(function (r) {
    var d = data_(r);
    d.q.forEach(function (id) {
      var a = d.a[id], b = bank[id]; if (!a || !b || !a[0]) return;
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
function result_(me, q) {
  var r = find_(q.id, me.s); if (r[S.state] === '作答中') throw err_('not_done');
  return view_(r, bank_());
}
function view_(r, bank) {
  var d = r.d;
  return { ok: true, id: r[S.id], lv: r[S.aid], name: r[S.name], state: r[S.state], acc: r[S.acc], sure: r[S.sure], right: r[S.right], left: +r[S.left], min: r[S.min], end: r[S.end], seed: d.seed,
    q: wrote_(d).sort().map(function (id) { var b = bank[id]; return { id: id, key: key_('q', id), a: d.a[id], c: d.c && d.c[id] != null ? d.c[id] : -1, f: d.f && d.f[id] ? 1 : 0, ans: b.ans, tag: b.tag, sol: key_('s', id) }; }) };
}
function cause_(me, q) {   // 學生自己標錯因，之後可以改
  need_(me);
  locked_(function () {
    var r = find_(q.id, me.s), c = Number(q.c); if (r[S.state] !== '已交' || r.d.q.indexOf(q.q) < 0 || !(c >= 0 && c < CAUSES)) throw err_('bad_action');
    r.d.c = r.d.c || {}; r.d.c[q.q] = Math.floor(c); save_(r);
  });
  return { ok: true };
}
var STUDENT = { home: home_, profile: profile_, start: start_, check: check_, result: result_, cause: cause_, fix: fix_, keys: keys_, fav: fav_ };

// ---------- 老師 ----------
function tHome_() {
  var rows = attempts_(true), stu = rows_('學生').filter(function (r) { return r[8]; });
  return { ok: true, goals: goals_().reverse(), students: stu.map(function (s) {
    var mine = of_(rows, s[8]), ok = done_(mine), o = { sub: s[8], name: s[1], school: s[2], grade: s[3], cram: s[4], off: !!s[5], q: {}, doing: mine.some(function (r) { return r[S.state] === '作答中'; }), n: 0, right: 0, left: 0, min: 0, flag: 0, last: '' };
    ok.forEach(function (r) { var k = r[S.aid].split('-')[0]; o.q[k] = (o.q[k] || []).concat(wrote_(r.d).map(num_)); o.n += +r[S.n]; o.right += +r[S.right]; o.left += +r[S.left]; o.min += +r[S.min]; if (r[S.flag]) o.flag++; if (r[S.end] > o.last) o.last = r[S.end]; });
    return o;
  }) };
}
function only_(list, ok) { return (Array.isArray(list) ? list : []).filter(function (x) { return ok.indexOf(x) >= 0; }); }
function tNew_(me, q) {   // 進度目標：某天以前刷到第幾題
  var name = text_(q.name, 40), book = text_(q.book, 6), to = Math.floor(Number(q.to)) || 0, due = when_(q.due), bank = bank_();
  if (!name) throw err_('goal_name'); if (!(due > Date.now())) throw err_('due');
  if (!Object.keys(bank).some(function (id) { return bank[id].book === book && num_(id) <= to; })) throw err_('to');
  locked_(function () {
    var id = 'G' + (rows_('目標').reduce(function (m, r) { return Math.max(m, +String(r[0]).slice(1) || 0); }, 0) + 1);
    add_('目標', [id, name, book, to, stamp_(due), only_(q.crams, CRAMS).join('、'), only_(q.grades, GRADES).join('、'), '開放', stamp_(Date.now()), me.e]);
  });
  return tHome_();
}
function tState_(me, q) {   // 收起或重新顯示目標
  locked_(function () {
    var i = rows_('目標').map(function (r) { return r[0]; }).indexOf(q.goal); if (i < 0) throw err_('no_hw');
    tab_('目標').getRange(i + 2, 8).setValue(q.open ? '開放' : '關閉');
  });
  return tHome_();
}
function tBook_(me, q) {   // 全班弱點與最多人錯的題；可只看一個補習班
  var bank = bank_(), per = {}, rows = done_(attempts_(true)).filter(function (r) { return r[S.aid].split('-')[0] === q.book && (!q.cram || r[S.cram] === q.cram); });
  rows.forEach(function (r) { wrote_(r.d).forEach(function (id) { var a = r.d.a[id], p = per[id] || (per[id] = [0, 0, 0, {}]); p[0]++; p[1] += a[5]; p[2] += a[2]; if (!a[5] && a[0]) p[3][a[0]] = (p[3][a[0]] || 0) + 1; }); });
  return { ok: true, weak: analyse_(rows, bank), hard: Object.keys(per).filter(function (id) { return bank[id] && per[id][1] < per[id][0]; }).map(function (id) {
    var p = per[id], w = Object.keys(p[3]).sort(function (a, b) { return p[3][b] - p[3][a]; })[0];
    return { id: id, tag: bank[id].tag, ans: bank[id].ans, n: p[0], ok: p[1], sec: Math.round(p[2] / p[0]), wrong: w || '', wn: w ? p[3][w] : 0, key: key_('q', id), sol: key_('s', id) };
  }).sort(function (a, b) { return a.ok / a.n - b.ok / b.n || b.n - a.n; }).slice(0, 10) };
}
function tStu_(me, q) {
  var s = rows_('學生').filter(function (r) { return r[8] === q.sub; })[0]; if (!s) throw err_('no_hw');
  var rows = of_(attempts_(), q.sub);
  return { ok: true, name: s[1], school: s[2], grade: s[3], cram: s[4], at: rows.map(brief_), weak: analyse_(done_(rows), bank_()) };
}
function tView_(me, q) { var r = find_(q.id); if (!r.d.a) throw err_('not_done'); var o = view_(r, bank_()); o.who = r[S.who]; o.sub = r[S.sub]; o.flag = r[S.flag]; o.out = r[S.out]; o.outs = r[S.outs]; return o; }
function tRedo_(me, q) {   // 退回重寫：原本的紀錄保留，但不算進度也不列入弱點
  locked_(function () { var r = find_(q.id); if (r[S.state] === '退回') return; r[S.state] = '退回'; save_(r); });
  return { ok: true };
}
var TEACHER = { tHome: tHome_, tNew: tNew_, tState: tState_, tBook: tBook_, tStu: tStu_, tView: tView_, tRedo: tRedo_ };
