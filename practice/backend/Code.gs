/**
 * 口袋刷題 學生紀錄（Apps Script，綁在「口袋刷題_學生練習紀錄」試算表上）
 * @OnlyCurrentDoc
 *
 * 只讀寫這一份試算表。學生用 Google 登入，伺服器驗證後才收資料；每個人只讀得到自己的紀錄。
 * 部署：擴充功能 → Apps Script 貼上本檔 → 執行一次 setup → 部署為網頁應用程式（執行身分：我；存取：任何人）。
 */
var TAB = { stu: '學生', key: '啟動碼', ch: '各章進度', raw: '原始紀錄（勿改）', zk: '金鑰（勿改）', boss: '老師' };
var HEAD = ['Gmail', '姓名', '學校', '備註（老師填）', '做過題數', '完成度', '作答次數', '答對率', '目前錯題', '已訂正錯題', '最近練習', '加入日期', '說明版本', '帳號 ID', '年級', '補習班', '', '帳號狀態', '必修化學', '選化1', '選化2', '選化3', '選化4', '選化5', '化奧初選', '學測模考', '分科模考'];
var GRADES = ['高一', '高二', '高三', '全部', '畢業'];   // 「全部」只能由老師在試算表選，給老師自己用；高三過了七月變「畢業」
var CRAMS = ['游濤', '未來領袖', '山熊', '哲人', '大學門', '線上班'];   // 補習班選單；改這裡也要改 account.js 的 CRAMS
var UNITS = [['必修化學', '必修'], ['選化1', '選I'], ['選化2', '選II'], ['選化3', '選III'], ['選化4', '選IV'], ['選化5', '選V'], ['化奧初選', '化奧'], ['學測模考', '學測模'], ['分科模考', '分科模']];   // 一冊一組啟動碼（Eason 2026-12-24）。學生輸入啟動碼才會開通，不會自動升級
var ALL_BOOKS = UNITS.map(function (u) { return u[1]; });
var ZONES = ['化奧', '學測模', '分科模'];   // 題目加密放在網站上，解鎖的帳號才拿得到金鑰（隱藏分頁「金鑰（勿改）」；換金鑰要重跑 tools/build_zones.py）
var CHUNK = 45000;        // 單一儲存格上限 50,000 字
var SESSION_DAYS = 30;

function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), p = PropertiesService.getScriptProperties();
  if (!p.getProperty('GRADE_YEAR')) p.setProperty('GRADE_YEAR', String(gradeYear_()));
  if (!p.getProperty('SECRET')) p.setProperty('SECRET', Utilities.getUuid() + Utilities.getUuid());
  var stu = sheet_(ss, TAB.stu, HEAD);
  stu.getRange(1, 1, 1, HEAD.length).setValues([HEAD]).setFontWeight('bold');
  list_(stu, 18, ['停用', '刪除', '已刪除']);
  list_(stu, 15, GRADES); list_(stu, 16, CRAMS);
  stu.hideColumns(13, 2); stu.showColumns(16, 1); stu.hideColumns(17, 1);
  var key = sheet_(ss, TAB.key, ['冊別', '代號', '啟動碼（清空這格會自動換新碼）']), old = key.getRange(2, 1, UNITS.length, 3).getDisplayValues();
  key.getRange(2, 3, UNITS.length, 1).setNumberFormat('@');
  key.getRange(2, 1, UNITS.length, 3).setValues(UNITS.map(function (u, i) { return [u[0], u[1], old[i][1] === u[1] && old[i][2] || newCode_()]; }));
  key.getRange(1, 1, 1, 2).setValues([['冊別', '代號']]);
  var n = stu.getLastRow() - 1;
  if (n > 0) { var box = stu.getRange(2, 19, n, UNITS.length), was = box.getDisplayValues(); box.insertCheckboxes(); box.setValues(was.map(function (r) { return r.map(function (x) { return x.toUpperCase() === 'TRUE'; }); })); }
  sheet_(ss, TAB.ch, ['姓名', '帳號 ID']); sheet_(ss, TAB.boss, ['Gmail（列在這裡的帳號，可以在百題炸裂老師頁看全部學生的練習）']);
  sheet_(ss, TAB.raw, ['帳號 ID', '內容']).hideSheet();
  var zk = sheet_(ss, TAB.zk, ['題庫', '金鑰']), zv = zk.getRange(2, 1, ZONES.length, 2).getDisplayValues();
  zk.getRange(2, 1, ZONES.length, 2).setValues(ZONES.map(function (z, i) { return [z, zv[i][0] === z && zv[i][1] || newKey_()]; })); zk.hideSheet();
}
function newKey_() { return 'k' + Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Utilities.getUuid() + Utilities.getUuid()).map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join(''); }   // 開頭加 k，避免被當成數字
function keys_(books) {
  var o = {}; if (!books.some(function (b) { return ZONES.indexOf(b) >= 0; })) return o;
  tab_('zk').getRange(2, 1, ZONES.length, 2).getDisplayValues().forEach(function (r) { if (books.indexOf(r[0]) >= 0) o[r[0]] = r[1].slice(1); });
  return o;
}
function list_(sh, col, items) { sh.getRange(2, col, 500, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(items, true).setAllowInvalid(false).build()); }
function grow_(sh, n) { var m = sh.getMaxColumns(); if (m < n) sh.insertColumnsAfter(m, n - m); return sh; }   // 新分頁只有 26 欄，超過要先加欄
function sheet_(ss, name, head) {
  var s = ss.getSheetByName(name);
  if (s) return grow_(s, head.length);
  s = grow_(ss.insertSheet(name), head.length); s.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold'); s.setFrozenRows(1);
  return s;
}

// ---------- 年級 ----------
// 每年七月自動加一個年級（Eason 2026-12-25）：七月後第一個人連線時，把整張「學生」分頁一起升級，只做一次。只改年級，不會多開題庫
function gradeYear_() { var a = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM').split('-'); return Number(a[0]) - (Number(a[1]) < 7 ? 1 : 0); }
function promote_() {
  var p = PropertiesService.getScriptProperties(), now = gradeYear_(), was = Number(p.getProperty('GRADE_YEAR')) || now;
  if (now <= was) return;
  var lock = LockService.getScriptLock(); if (!lock.tryLock(20000)) throw err_('busy');
  try {
    was = Number(p.getProperty('GRADE_YEAR')); if (now <= was) return;   // 別人剛升過
    var sh = tab_('stu'), n = sh.getLastRow() - 1, up = ['高一', '高二', '高三', '畢業'];
    if (n > 0) { var r = sh.getRange(2, 15, n, 1); r.setValues(r.getDisplayValues().map(function (v) { var i = up.indexOf(v[0].trim()); return [i < 0 ? v[0] : up[Math.min(3, i + now - was)]]; })); }
    SpreadsheetApp.flush(); p.setProperty('GRADE_YEAR', String(now));
  } finally { lock.releaseLock(); }
}

// ---------- 啟動碼與開放範圍 ----------
function newCode_() { var a = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', c = ''; for (var i = 0; i < 6; i++) c += a.charAt(Math.floor(Math.random() * a.length)); return c; }   // 不用 I、L、O、0、1，避免看錯
function unit_(code, book) {   // 啟動碼 → 第幾個範圍；不對就擋。book＝學生選的題庫（各題庫的碼可以一樣，Eason 2026-12-27）；沒給就取第一個相符的
  code = String(code || '').replace(/\s/g, '').toUpperCase();
  if (code.length >= 4) {
    var v = tab_('key').getRange(2, 1, UNITS.length, 3).getDisplayValues();
    for (var i = 0; i < v.length; i++) if ((!book || v[i][1] === book) && v[i][2].trim().toUpperCase() === code) for (var k = 0; k < UNITS.length; k++) if (UNITS[k][0] === v[i][0].trim()) return k;
  }
  throw err_('code');
}
function open_(sh, row) {   // 「學生」分頁 S～AA 欄的勾選框＝已開通的範圍；老師可以直接勾選或取消
  var v = sh.getRange(row, 15, 1, 4 + UNITS.length).getDisplayValues()[0], on = UNITS.filter(function (u, i) { return v[4 + i].toUpperCase() === 'TRUE'; });
  var books = v[0].trim() === '全部' ? ALL_BOOKS : on.map(function (u) { return u[1]; });
  return { grade: v[0].trim(), books: books };
}
function grant_(sh, row, k) {
  var r = sh.getRange(row, 19, 1, UNITS.length), v = r.getDisplayValues()[0].map(function (x) { return x.toUpperCase() === 'TRUE'; });
  v[k] = true; r.insertCheckboxes(); r.setValues([v]);
}
function activate_(sub, q) {
  var k = unit_(q.code, q.book), sh = tab_('stu'), row = find_(sh, 14, sub); if (!row) throw err_('no_profile');
  if (sh.getRange(row, 18).getDisplayValue().trim()) throw err_('banned');
  grant_(sh, row, k); SpreadsheetApp.flush();
  var s = state_(sub); s.book = UNITS[k][1]; return s;
}
// 老師在試算表操作：「學生」帳號狀態選「刪除」就清掉他的紀錄並擋住再次加入；「啟動碼」清空一格就自動換新碼
function onEdit(e) {
  var r = e.range, sh = r.getSheet(), name = sh.getName(), from = Math.max(2, r.getRow()), to = r.getRow() + r.getNumRows() - 1;
  if (name === TAB.key && r.getColumn() <= 3 && r.getColumn() + r.getNumColumns() > 3) for (var i = from; i <= Math.min(to, UNITS.length + 1); i++) {
    var c = sh.getRange(i, 3); if (!c.getDisplayValue().trim()) c.setValue(newCode_());
  }
  if (name === TAB.stu && r.getColumn() === 18 && r.getNumColumns() === 1) for (var j = from; j <= to; j++) {
    var sub = sh.getRange(j, 14).getDisplayValue(); if (!sub || sh.getRange(j, 18).getDisplayValue() !== '刪除') continue;
    wipe_(sub, ['ch', 'raw']);
    sh.getRange(j, 2, 1, 12).clearContent(); sh.getRange(j, 15, 1, 4).setValues([['', '', '', '已刪除']]); sh.getRange(j, 19, 1, UNITS.length).clearContent();   // 留 Gmail 與帳號 ID，才擋得住重新加入
  }
}

function doGet() { return out_({ ok: true, app: 'chem-practice' }); }
function doPost(e) {
  try {
    var body = e && e.postData && e.postData.contents || '';
    if (body.length > 2000000) throw err_('too_big');
    var q = JSON.parse(body);
    promote_();
    if (q.action === 'login') return out_(login_(q));
    var sub = checkSession_(q.session);
    if (q.action === 'pull') return out_(state_(sub));
    if (q.action === 'profile') return out_(profile_(sub, q));
    if (q.action === 'activate') return out_(activate_(sub, q));
    if (q.action === 'save') return out_(save_(sub, q));
    if (q.action === 'who') return out_(who_(sub, q));
    if (q.action === 'tAll' || q.action === 'tOne') { if (!isTeacher_(readSession_(q.session).e)) throw err_('teacher'); return out_(q.action === 'tAll' ? tAll_() : tOne_(q)); }
    throw err_('bad_action');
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
  var s = state_(t.sub);
  s.session = makeSession_(t.sub, t.email); s.googleName = t.name || ''; s.email = t.email;
  return s;
}
function sign_(s) { return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(s, PropertiesService.getScriptProperties().getProperty('SECRET'))); }
function makeSession_(sub, email) {
  var b = Utilities.base64EncodeWebSafe(JSON.stringify({ s: sub, e: email, x: Date.now() + SESSION_DAYS * 864e5 }));
  return b + '.' + sign_(b);
}
function readSession_(tok) {
  var a = String(tok || '').split('.');
  if (a.length !== 2 || sign_(a[0]) !== a[1]) throw err_('auth');
  var o = JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(a[0])).getDataAsString());
  if (o.x < Date.now()) throw err_('auth');
  return o;
}
function checkSession_(tok) { return readSession_(tok).s; }

// ---------- 試算表 ----------
function tab_(k) { return SpreadsheetApp.getActiveSpreadsheet().getSheetByName(TAB[k]); }
function find_(sh, col, sub) {   // 用帳號 ID 找列；你在試算表排序也不會錯位
  var n = sh.getLastRow(); if (n < 2) return 0;
  var c = sh.getRange(2, col, n - 1, 1).createTextFinder(String(sub)).matchEntireCell(true).findNext();
  return c ? c.getRow() : 0;
}
function text_(s, n) { return String(s == null ? '' : s).replace(/[\u0000-\u001f<>]/g, ' ').trim().slice(0, n).replace(/^[=+\-@']+/, ''); }   // 開頭的 = 會被試算表當公式
function int_(x, lo, hi) { return Math.max(lo, Math.min(hi, Math.floor(Number(x)) || 0)); }
function id_(sub) { return "'" + sub; }   // 帳號 ID 是 21 位數字，強制存成文字
function now_() { return Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd HH:mm'); }

function readRaw_(sub) {
  var sh = tab_('raw'), row = find_(sh, 1, sub); if (!row) return { row: 0, q: {} };
  var v = sh.getRange(row, 2, 1, Math.max(1, sh.getLastColumn() - 1)).getValues()[0].join('');
  return { row: row, q: v ? JSON.parse(v.replace(/^~/, '')) : {} };
}
function writeRaw_(row, q) {
  var sh = tab_('raw'), s = '~' + JSON.stringify(q), a = [];   // 開頭加 ~，避免被當成其他格式
  for (var i = 0; i < s.length; i += CHUNK) a.push(s.slice(i, i + CHUNK));
  while (a.length < sh.getLastColumn() - 1) a.push('');
  grow_(sh, a.length + 1).getRange(row, 2, 1, a.length).setValues([a]);
}
function state_(sub) {
  var sh = tab_('stu'), row = find_(sh, 14, sub); if (!row) return { ok: true, profile: null, q: {} };
  var v = sh.getRange(row, 1, 1, 18).getDisplayValues()[0];
  if (v[17].trim()) throw err_('banned');
  var c = open_(sh, row);
  return { ok: true, profile: { email: v[0], name: v[1], school: v[2], grade: c.grade, cram: v[15], books: c.books.length ? c.books : null, keys: keys_(c.books) }, q: readRaw_(sub).q };
}

// 建立資料：姓名、學校、年級、補習班確認後學生不能自己改，要改由老師在試算表改
function profile_(sub, q) {
  var name = text_(q.name, 20), school = text_(q.school, 30), g = GRADES.indexOf(q.grade), email = readSession_(q.session).e;
  if (!name) throw err_('name');
  if (!school) throw err_('school');
  if (g < 0 || g > 2) throw err_('grade');
  if (CRAMS.indexOf(q.cram) < 0) throw err_('cram');
  if (!q.consent) throw err_('consent');
  var unit = String(q.code || '').trim() ? unit_(q.code) : -1;   // 啟動碼可以之後再輸入
  var lock = LockService.getScriptLock(); if (!lock.tryLock(20000)) throw err_('busy');
  try {   // 新增列時鎖住，兩個人同時加入不會寫到同一列
    var sh = tab_('stu'), ch = tab_('ch'), raw = tab_('raw'), row = find_(sh, 14, sub), old = row ? sh.getRange(row, 1, 1, 18).getDisplayValues()[0] : [];
    if (row && old[17].trim()) throw err_('banned');
    if (row && old[1] && old[2] && old[14]) throw err_('locked');
    if (row) sh.getRange(row, 1, 1, 3).setValues([[email, name, school]]);
    else { sh.appendRow([email, name, school, '', 0, 0, 0, '', 0, 0, '', now_(), text_(q.consent, 10), id_(sub)]); row = find_(sh, 14, sub); }
    sh.getRange(row, 15, 1, 2).setValues([[GRADES[g], q.cram]]); if (unit >= 0) grant_(sh, row, unit);
    row = find_(ch, 2, sub);
    if (row) ch.getRange(row, 1).setValue(name); else ch.appendRow([name, id_(sub)]);
    if (!find_(raw, 1, sub)) raw.appendRow([id_(sub), '~{}']);
    SpreadsheetApp.flush();
  } finally { lock.releaseLock(); }
  return state_(sub);
}

// ---------- 和百題炸裂共用（homework/backend/Code.gs、start/） ----------
/** 百題炸裂的伺服器拿學生的登入憑證來問：這是誰、開通了哪幾冊 */
function who_(sub, q) {
  var p = state_(sub).profile;   // 停用的帳號在這裡就擋下
  return { ok: true, sub: sub, email: readSession_(q.session).e, books: p && p.books || [] };
}
function isTeacher_(email) { var s = tab_('boss'), n = s ? s.getLastRow() - 1 : 0; return n > 0 && s.getRange(2, 1, n, 1).getDisplayValues().some(function (r) { return r[0].trim().toLowerCase() === String(email).toLowerCase(); }); }
/** 老師：每個學生的練習摘要（直接讀「學生」分頁算好的欄位），和各冊啟動碼 */
function tAll_() {
  var sh = tab_('stu'), n = sh.getLastRow() - 1, num = function (s) { return Number(String(s).replace(/,/g, '')) || 0; };
  return { ok: true, codes: tab_('key').getRange(2, 1, UNITS.length, 3).getDisplayValues().map(function (r) { return [r[1], r[0], r[2].trim()]; }),
    students: (n > 0 ? sh.getRange(2, 1, n, 18).getDisplayValues() : []).filter(function (r) { return r[13] && r[1] && !/刪除/.test(r[17]); }).map(function (r) {
      return { sub: r[13], name: r[1], school: r[2], grade: r[14], cram: r[15], off: !!r[17].trim(), n: num(r[4]), tries: num(r[6]), acc: r[7], wrong: num(r[8]), last: r[10] };
    }) };
}
function tOne_(q) { return { ok: true, q: readRaw_(String(q.sub || '')).q }; }

// ---------- 存紀錄 ----------
// q[題號] = [作答次數, 答對次數, 最近對錯, 最近時間, 錯題本連對次數(−1＝不在), 收藏時間(0＝無), 修改時間, 章節或卷名, 收藏資料夾(沒有就省略), 最近把握度(−1＝沒選), 累計秒數, 錯因(−1＝沒標), 能力編號]；後四項一起有或一起沒有；「#資料夾」這一筆是資料夾清單；同一題以修改時間新的為準
function save_(sub, p) {
  var sh = tab_('stu'), row = find_(sh, 14, sub); if (!row) throw err_('no_profile');
  if (sh.getRange(row, 18).getDisplayValue().trim()) throw err_('banned');
  var open = open_(sh, row);
  var cur = readRaw_(sub), n = 0, max = Date.now() + 6e5;
  if (!cur.row) throw err_('no_profile');
  for (var id in p.q || {}) {
    var a = p.q[id];
    if (id.length > 60 || !Array.isArray(a) || a.length < 8 || (a.length > 9 && a.length !== 13) || !/^[^\s=<>]{1,4} ((必修|選[IV]{1,3})?\d-\d|\d{2,4}-[^\s=<>]{1,16})$/.test(a[7])) continue;
    var v = a.slice(0, 7).map(Number); if (!v.every(isFinite)) continue;
    v[6] = Math.min(v[6], max);   // 裝置時鐘快太多時不讓它永遠蓋過別台
    v.push(a[7]);
    if (a[8] || a.length === 13) v.push(id === '#資料夾' ? String(a[8]).slice(0, 600) : text_(a[8], 12));
    if (a.length === 13) v.push(int_(a[9], -1, 2), int_(a[10], 0, 99999), int_(a[11], -1, 7), String(a[12]).replace(/[^0-6]/g, '').slice(0, 7));
    if (!cur.q[id] || cur.q[id][6] < v[6]) { cur.q[id] = v; n++; }
  }
  if (n) writeRaw_(cur.row, cur.q);
  summary_(sub, sh, row, cur.q, Number(p.total) || 0, open);
  return { ok: true, saved: n };
}
function summary_(sub, sh, row, q, total, open) {   // 完成度＝目前開放範圍內做過的題數／範圍總題數
  var done = 0, inside = 0, tries = 0, right = 0, wrong = 0, fixed = 0, last = 0, by = {};
  for (var id in q) {
    var a = q[id]; if (a[4] >= 0) wrong++;
    if (!a[0]) continue;
    done++; if (!open || open.books.indexOf(a[7].split(' ')[0]) >= 0) inside++; tries += a[0]; right += a[1]; last = Math.max(last, a[3]);
    if (a[1] < a[0] && a[4] < 0) fixed++;
    var k = a[7].replace(/^(\S+ \D+)\d-\d$/, '$1').replace(/^(\S+ \d{2,4})-.*$/, '$1');   // 加密題庫合併到「化奧 2026」「學測模 113」這一層，免得欄數太多
    var c = by[k] || (by[k] = [0, 0, 0]); c[0]++; c[1] += a[0]; c[2] += a[1];
  }
  sh.getRange(row, 5, 1, 7).setValues([[done, total ? Math.min(1, inside / total) : 0, tries, tries ? right / tries : '', wrong, fixed,
    last ? Utilities.formatDate(new Date(last), 'Asia/Taipei', 'yyyy-MM-dd HH:mm') : '']]);
  sh.getRange(row, 6).setNumberFormat('0.0%'); sh.getRange(row, 8).setNumberFormat('0%');
  var ch = tab_('ch'), r = find_(ch, 2, sub); if (!r) return;
  var head = ch.getRange(1, 1, 1, ch.getLastColumn()).getDisplayValues()[0], add = Object.keys(by).filter(function (k) { return head.indexOf(k) < 0; });
  if (add.length) {   // 第一次有人做到這一節才加欄
    var lock = LockService.getScriptLock(); if (!lock.tryLock(10000)) return;
    try {
      head = ch.getRange(1, 1, 1, ch.getLastColumn()).getDisplayValues()[0];
      add = add.filter(function (k) { return head.indexOf(k) < 0; });
      if (add.length) { grow_(ch, head.length + add.length).getRange(1, head.length + 1, 1, add.length).setValues([add]).setFontWeight('bold'); head = head.concat(add); SpreadsheetApp.flush(); }
    } finally { lock.releaseLock(); }
  }
  if (head.length > 2) ch.getRange(r, 3, 1, head.length - 2).setValues([head.slice(2).map(function (k) { var c = by[k]; return c ? c[0] + ' 題，對 ' + Math.round(c[2] / c[1] * 100) + '%' : ''; })]);
}

// 清空某人的列（不刪列，避免別人正在寫入時錯位）。學生不能自己刪除帳號（Eason 2026-12-24），只由老師在帳號狀態選「刪除」觸發
function wipe_(sub, tabs) {
  tabs.forEach(function (k) {
    var sh = tab_(k), row = find_(sh, { ch: 2, raw: 1 }[k], sub);
    if (row) sh.getRange(row, 1, 1, sh.getLastColumn()).clearContent();
  });
}
