// 題目標記：好題（★）、備註、勘誤回報。三份清單都在雲端 題庫池\07_紀錄\，不改題庫 JSON，也不放進公開網站。
//   好題精選\好題清單.json  與 picks/ 網頁共用同一份
//   題目備註\題目備註.json  本檔建立（2026-12-24）；一題一則，舊內容留在 history
//   勘誤\勘誤清單.json      與 errata/ 網頁共用同一份
'use strict';

const LOG_FOLDER = (window.CONFIG && CONFIG.logFolderId) || '1UfdFC4p6tGiCwU3juP8ZSpmq6Kz-Zgtc';   // 題庫池\07_紀錄（資料夾 ID 本身不含內容）
const normTag = s => String(s || '').trim().replace(/^【|】$/g, '').replace(/\s+/g, '').replace(/[－—–]/g, '-');
const paperOf = path => String(path || '').split('/').pop().replace(/\.json$/, '');
const pickKey = (path, tag) => paperOf(path) + '|' + String(tag || '').trim().replace(/^【|】$/g, '').replace(/\s+/g, '');   // 與 picks/ 的 keyOf 相同
const nowStr = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`; };

// 雲端 07_紀錄\<dir>\<file> 的 {version, updated, items[]}。改資料一律「重讀最新版 → 套用 → 寫回」，同一頁的多次修改排隊執行。
class LogStore {
  constructor(dir, file, prefix, empty = {}) { Object.assign(this, { dir, file, prefix, empty, dirId: null, fileId: null, chain: Promise.resolve(), pending: 0 }); }
  async child(parent, name) {
    const q = encodeURIComponent(`'${parent}' in parents and trashed=false and name='${name}'`);
    const d = await (await S.fs.req(`${S.fs.api}/drive/v3/files?q=${q}&fields=files(id)&supportsAllDrives=true&includeItemsFromAllDrives=true`)).json();
    return (d.files || [])[0] || null;
  }
  async read() {
    if (!this.dirId) { const f = await this.child(LOG_FOLDER, this.dir); this.dirId = f && f.id; }
    if (this.dirId && !this.fileId) { const f = await this.child(this.dirId, this.file); this.fileId = f && f.id; }
    if (!this.fileId) return Object.assign({ version: 1 }, this.empty, { items: [] });
    const d = await (await S.fs.req(`${S.fs.api}/drive/v3/files/${this.fileId}?alt=media&supportsAllDrives=true&t=${Date.now()}`, { cache: 'no-store' })).json();
    if (!Array.isArray(d.items)) throw new Error(this.file + ' 格式不對，為避免蓋掉資料先不寫入');
    return d;
  }
  async write(d) {
    const u = `${S.fs.api}/upload/drive/v3/files`, blob = new Blob([JSON.stringify(d, null, 1)], { type: 'application/json' });
    if (this.fileId) { await S.fs.req(`${u}/${this.fileId}?uploadType=media&fields=id&supportsAllDrives=true`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: blob }); return; }
    if (!this.dirId) this.dirId = (await (await S.fs.req(`${S.fs.api}/drive/v3/files?fields=id&supportsAllDrives=true`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: this.dir, mimeType: FOLDER, parents: [LOG_FOLDER] }) })).json()).id;
    const fd = new FormData();
    fd.append('metadata', new Blob([JSON.stringify({ name: this.file, parents: [this.dirId], mimeType: 'application/json' })], { type: 'application/json' }));
    fd.append('file', blob);
    this.fileId = (await (await S.fs.req(`${u}?uploadType=multipart&fields=id&supportsAllDrives=true`, { method: 'POST', body: fd })).json()).id;
  }
  mutate(fn) {
    this.pending++;
    const run = async () => {
      const d = await this.read(), out = fn(d);
      d.updated = new Date().toISOString();
      await this.write(d);
      return out;
    };
    const p = this.chain.then(run, run).finally(() => { this.pending--; });
    this.chain = p.catch(() => { });
    return p;
  }
  nextId(d) { return this.prefix + String(d.items.reduce((m, x) => Math.max(m, parseInt(String(x.id).slice(1)) || 0), 0) + 1).padStart(4, '0'); }
}
const PICKS = new LogStore('好題精選', '好題清單.json', 'P', { label: '周逸精選' });
const NOTES = new LogStore('題目備註', '題目備註.json', 'N');
const ERRATA = new LogStore('勘誤', '勘誤清單.json', 'E');
const ERR_OPEN = ['待處理', '處理中'];

// 讀三份清單；任何一份讀不到就略過那一份，不影響出題
async function loadMarks() {
  if (S.fs.kind !== 'drive') return;
  const get = async (st, put) => { try { put((await st.read()).items); } catch (e) { console.warn('讀不到 ' + st.file + '，略過', e); } };
  await Promise.all([
    get(PICKS, a => { S.picks = new Map(a.filter(x => x.key).map(x => [x.key, x])); }),
    get(NOTES, a => { S.notes = new Map(a.filter(x => x.key).map(x => [x.key, x])); }),
    get(ERRATA, a => { S.errata = new Map(); for (const x of a) if (x.tag) addErrata(x); }),
  ]);
}
function addErrata(x) { const t = normTag(x.tag); if (!S.errata.has(t)) S.errata.set(t, []); S.errata.get(t).push(x); }
function applyMarks(all) {
  for (const r of all) { r.key = pickKey(r.path, r.tag); r.pick = S.picks.get(r.key) || null; r.note = S.notes.get(r.key) || null; }
}
const errataOf = r => S.errata.get(normTag(r.tag)) || [];

async function markReady() {   // 標記功能只在網路版、登入後可用
  if (!S.fs || S.fs.kind !== 'drive') { toast('好題、備註、勘誤要在網路版登入 Google 後使用'); return false; }
  try { await ensureLogin(); return true; } catch (e) { return false; }
}
const markBase = r => ({ key: r.key, tag: normTag(r.tag), paper: paperOf(r.path), path: r.path, bank: r.source });

// ---------- 好題 ----------
async function toggleStar(r) {
  if (r.starBusy || !await markReady()) return;
  const old = r.pick, by = S.fs.user, t = nowStr();
  if (old && (old.note || (old.by && old.by !== by)) && !confirm(`這題由 ${old.by || '（未記錄）'} 標為好題${old.note ? '，理由：' + old.note : ''}。\n確定取消？`)) return;
  const item = { id: '', ...markBase(r), type: r.type, tiers: r.tiers, chapters: r.mains, head: String(r.head || '').replace(/<[^>]+>/g, '').slice(0, 120), note: '', by, created: t, history: [{ t, by, do: '加入精選（出題系統）' }] };
  const set = v => { r.pick = v; v ? S.picks.set(r.key, v) : S.picks.delete(r.key); paintMarks(r); };
  r.starBusy = true; set(old ? null : item);   // 先變色，背景存檔；失敗再還原
  try {
    await PICKS.mutate(d => {
      const i = d.items.findIndex(x => x.key === r.key);
      if (old) { if (i >= 0) d.items.splice(i, 1); }
      else if (i < 0) { item.id = PICKS.nextId(d); d.items.push(item); }
    });
    toast(old ? '已取消好題' : '★ 已存成好題');
  } catch (e) { set(old); toast('好題沒有存成功，已還原：' + e.message, 7000); }
  r.starBusy = false;
}

// ---------- 備註（顯示在題目下方，不會印到考卷）----------
const noteDraft = new Map();   // 還沒儲存的內容，翻頁回來還在
function noteHtml(r) { return r.note ? `<b>備註</b><span class="nt">${esc(r.note.note)}</span><span class="by">${esc((r.note.by || '').split('@')[0])}　${esc(r.note.updated || r.note.created || '')}</span>` : ''; }
function openNote(el, r) {
  const box = el.querySelector('.qnote'); if (box.querySelector('textarea')) { box.querySelector('textarea').focus(); return; }
  box.hidden = false;
  box.innerHTML = `<textarea rows="2" placeholder="例：第二小題可改成計算題；高二班上次錯很多"></textarea><span class="nbtn"><button class="pri" data-act="noteSave">儲存備註</button><button data-act="noteCancel">取消</button>${r.note ? '<button class="del" data-act="noteDel">刪除備註</button>' : ''}</span>`;
  const ta = box.querySelector('textarea'); ta.value = noteDraft.get(r.key) ?? (r.note ? r.note.note : '');
  ta.oninput = () => noteDraft.set(r.key, ta.value);
  ta.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) saveNote(el, r, ta.value); };
  ta.focus();
}
function closeNote(el, r) { noteDraft.delete(r.key); el.querySelector('.qnote').innerHTML = ''; paintMarks(r); }
async function saveNote(el, r, text) {
  text = text.trim();
  if (text === (r.note ? r.note.note : '')) return closeNote(el, r);
  if (!text && !confirm('刪除這題的備註？')) return;
  if (!await markReady()) return;
  const btns = [...el.querySelectorAll('.nbtn button')]; btns.forEach(b => { b.disabled = true; });
  const by = S.fs.user, t = nowStr();
  try {
    const saved = await NOTES.mutate(d => {
      const i = d.items.findIndex(x => x.key === r.key), old = d.items[i];
      if (!text) { if (i >= 0) { (d.removed = d.removed || []).push({ ...old, removedBy: by, removedAt: t }); d.items.splice(i, 1); } return null; }
      if (!old) { const x = { id: NOTES.nextId(d), ...markBase(r), note: text, by, created: t, updated: t, history: [] }; d.items.push(x); return x; }
      (old.history = old.history || []).push({ t: old.updated || old.created, by: old.by, note: old.note });
      return Object.assign(old, { note: text, by, updated: t });
    });
    r.note = saved; saved ? S.notes.set(r.key, saved) : S.notes.delete(r.key);
    closeNote(el, r); toast(saved ? '備註已儲存' : '備註已刪除');
  } catch (e) { btns.forEach(b => { b.disabled = false; }); toast('備註沒有存成功，內容還在，請再按一次：' + e.message, 7000); }
}

// ---------- 回報勘誤 ----------
const ERR_BANK = { '化奧': '競賽', '學科能力競賽': '競賽', '清華盃': '競賽', '指考分科模考': '分科模考' };   // 其餘來源名稱與 errata/ 的題庫選項相同
const ERR_KINDS = ['題目', '答案', '詳解', '圖表', '分類', '缺頁殘缺', '其他'];
let errRow = null;
async function openErrata(r) {
  if (!await markReady()) return;
  errRow = r;
  const old = errataOf(r), mine = S.fs.user === (CONFIG.primaryAccount || '');
  $('#errTag').textContent = r.tag;
  $('#errOld').innerHTML = old.length ? `這題已有 ${old.length} 筆回報：` + old.map(x => `<a href="errata/#${esc(x.id)}" target="_blank">${esc(x.id)}（${esc(x.status)}）</a> ${esc(String(x.problem || '').slice(0, 60))}`).join('；') : '';
  $('#errKind').innerHTML = ERR_KINDS.map((k, i) => `<label><input type="radio" name="errKind" value="${k}"${i ? '' : ' checked'}> ${k}</label>`).join('');
  $('#errProblem').value = $('#errSug').value = ''; $('#errNow').checked = false; $('#errNowBox').hidden = !mine; $('#errMsg').textContent = ''; $('#errSend').disabled = false;
  $('#errDlg').showModal(); $('#errProblem').focus();
}
async function sendErrata() {
  const r = errRow, problem = $('#errProblem').value.trim(), suggestion = $('#errSug').value.trim(), go = $('#errNow').checked;
  if (!problem) { $('#errMsg').textContent = '請寫哪裡有錯。'; $('#errProblem').focus(); return; }
  if (go && !suggestion) { $('#errMsg').textContent = '要直接交給週一處理，請寫清楚正確內容。'; $('#errSug').focus(); return; }
  $('#errSend').disabled = true; $('#errMsg').textContent = '送出中…';
  const t = nowStr(), by = S.fs.user, src = r.source;
  const item = { id: '', tag: normTag(r.tag), paper: paperOf(r.path), bank: ERR_BANK[src] || src, kind: document.querySelector('input[name=errKind]:checked').value,
    problem, suggestion, source: '出題系統回報', reporter: by, created: t, status: go ? '處理中' : '待處理', resolution: go ? '改法：' + suggestion : '', attachments: [], history: [{ t, by, do: go ? '回報，並指定改法（處理中）' : '回報' }] };
  try {
    await ERRATA.mutate(d => { item.id = ERRATA.nextId(d); d.items.push(item); });
    addErrata(item); paintMarks(r); $('#errDlg').close();
    toast(`已送出勘誤 ${item.id}（${item.status}）`, 6000);
  } catch (e) { $('#errSend').disabled = false; $('#errMsg').textContent = '沒有送出成功，內容還在，請再按一次：' + e.message; }
}
window.addEventListener('beforeunload', e => { if ([PICKS, NOTES, ERRATA].some(s => s.pending)) e.preventDefault(); });   // 還在存檔時關頁會先詢問
