/**
 * 化學練習室 學生紀錄（Apps Script，綁在「學生練習紀錄」試算表上）
 * @OnlyCurrentDoc
 *
 * 只讀寫這一份試算表。學生用 Google 登入，伺服器驗證後才收資料；每個人只讀得到自己的紀錄。
 * 部署：擴充功能 → Apps Script 貼上本檔 → 執行一次 setup → 部署為網頁應用程式（執行身分：我；存取：任何人）。
 */
var TAB = { stu: '學生', ch: '各章進度', raw: '原始紀錄（勿改）' };
var HEAD = ['Gmail', '姓名', '學校', '班級', '做過題數', '完成度', '作答次數', '答對率', '目前錯題', '已訂正錯題', '最近練習', '加入日期', '說明版本', '帳號 ID'];
var CHUNK = 45000;        // 單一儲存格上限 50,000 字
var SESSION_DAYS = 30;

function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), p = PropertiesService.getScriptProperties();
  if (!p.getProperty('SECRET')) p.setProperty('SECRET', Utilities.getUuid() + Utilities.getUuid());
  sheet_(ss, TAB.stu, HEAD); sheet_(ss, TAB.ch, ['姓名', '帳號 ID']);
  sheet_(ss, TAB.raw, ['帳號 ID', '內容']).hideSheet();
}
function sheet_(ss, name, head) {
  var s = ss.getSheetByName(name);
  if (!s) { s = ss.insertSheet(name); s.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold'); s.setFrozenRows(1); }
  return s;
}

function doGet() { return out_({ ok: true, app: 'chem-practice' }); }
function doPost(e) {
  try {
    var body = e && e.postData && e.postData.contents || '';
    if (body.length > 2000000) throw err_('too_big');
    var q = JSON.parse(body);
    if (q.action === 'login') return out_(login_(q));
    var sub = checkSession_(q.session);
    if (q.action === 'pull') return out_(state_(sub));
    if (q.action === 'profile') return out_(profile_(sub, q));
    if (q.action === 'save') return out_(save_(sub, q));
    if (q.action === 'delete') return out_(remove_(sub));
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
  sh.getRange(row, 2, 1, a.length).setValues([a]);
}
function state_(sub) {
  var sh = tab_('stu'), row = find_(sh, 14, sub); if (!row) return { ok: true, profile: null, q: {} };
  var v = sh.getRange(row, 1, 1, 4).getDisplayValues()[0];
  return { ok: true, profile: { email: v[0], name: v[1], school: v[2], cls: v[3] }, q: readRaw_(sub).q };
}

function profile_(sub, q) {
  var name = text_(q.name, 20), email = readSession_(q.session).e;
  if (!name) throw err_('name');
  if (!q.consent) throw err_('consent');
  var info = [email, name, text_(q.school, 30), text_(q.cls, 20)];
  var lock = LockService.getScriptLock(); if (!lock.tryLock(20000)) throw err_('busy');
  try {   // 新增列時鎖住，兩個人同時加入不會寫到同一列
    var sh = tab_('stu'), ch = tab_('ch'), raw = tab_('raw'), row = find_(sh, 14, sub);
    if (row) sh.getRange(row, 1, 1, 4).setValues([info]);
    else sh.appendRow(info.concat([0, 0, 0, '', 0, 0, '', now_(), text_(q.consent, 10), id_(sub)]));
    row = find_(ch, 2, sub);
    if (row) ch.getRange(row, 1).setValue(name); else ch.appendRow([name, id_(sub)]);
    if (!find_(raw, 1, sub)) raw.appendRow([id_(sub), '~{}']);
    SpreadsheetApp.flush();
  } finally { lock.releaseLock(); }
  return state_(sub);
}

// ---------- 存紀錄 ----------
// q[題號] = [作答次數, 答對次數, 最近對錯, 最近時間, 錯題本連對次數(−1＝不在), 收藏時間(0＝無), 修改時間, 章節]；同一題以修改時間新的為準
function save_(sub, p) {
  var sh = tab_('stu'), row = find_(sh, 14, sub); if (!row) throw err_('no_profile');
  var cur = readRaw_(sub), n = 0, max = Date.now() + 6e5;
  if (!cur.row) throw err_('no_profile');
  for (var id in p.q || {}) {
    var a = p.q[id];
    if (id.length > 60 || !Array.isArray(a) || a.length !== 8 || !/^[^\s=<>]{1,4} \d-\d$/.test(a[7])) continue;
    var v = a.slice(0, 7).map(Number); if (!v.every(isFinite)) continue;
    v[6] = Math.min(v[6], max);   // 裝置時鐘快太多時不讓它永遠蓋過別台
    v.push(a[7]);
    if (!cur.q[id] || cur.q[id][6] < v[6]) { cur.q[id] = v; n++; }
  }
  if (n) writeRaw_(cur.row, cur.q);
  summary_(sub, sh, row, cur.q, Number(p.total) || 0);
  return { ok: true, saved: n };
}
function summary_(sub, sh, row, q, total) {
  var done = 0, tries = 0, right = 0, wrong = 0, fixed = 0, last = 0, by = {};
  for (var id in q) {
    var a = q[id]; if (a[4] >= 0) wrong++;
    if (!a[0]) continue;
    done++; tries += a[0]; right += a[1]; last = Math.max(last, a[3]);
    if (a[1] < a[0] && a[4] < 0) fixed++;
    var c = by[a[7]] || (by[a[7]] = [0, 0, 0]); c[0]++; c[1] += a[0]; c[2] += a[1];
  }
  sh.getRange(row, 5, 1, 7).setValues([[done, total ? done / total : 0, tries, tries ? right / tries : '', wrong, fixed,
    last ? Utilities.formatDate(new Date(last), 'Asia/Taipei', 'yyyy-MM-dd HH:mm') : '']]);
  sh.getRange(row, 6).setNumberFormat('0.0%'); sh.getRange(row, 8).setNumberFormat('0%');
  var ch = tab_('ch'), r = find_(ch, 2, sub); if (!r) return;
  var head = ch.getRange(1, 1, 1, ch.getLastColumn()).getDisplayValues()[0], add = Object.keys(by).filter(function (k) { return head.indexOf(k) < 0; });
  if (add.length) {   // 第一次有人做到這一節才加欄
    var lock = LockService.getScriptLock(); if (!lock.tryLock(10000)) return;
    try {
      head = ch.getRange(1, 1, 1, ch.getLastColumn()).getDisplayValues()[0];
      add = add.filter(function (k) { return head.indexOf(k) < 0; });
      if (add.length) { ch.getRange(1, head.length + 1, 1, add.length).setValues([add]).setFontWeight('bold'); head = head.concat(add); SpreadsheetApp.flush(); }
    } finally { lock.releaseLock(); }
  }
  if (head.length > 2) ch.getRange(r, 3, 1, head.length - 2).setValues([head.slice(2).map(function (k) { var c = by[k]; return c ? c[0] + ' 題，對 ' + Math.round(c[2] / c[1] * 100) + '%' : ''; })]);
}

// 學生自己刪除：清空他的三列（不刪列，避免別人正在寫入時錯位）
function remove_(sub) {
  [['stu', 14], ['ch', 2], ['raw', 1]].forEach(function (x) {
    var sh = tab_(x[0]), row = find_(sh, x[1], sub);
    if (row) sh.getRange(row, 1, 1, sh.getLastColumn()).clearContent();
  });
  return { ok: true };
}
