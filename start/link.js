// 百題炸裂（homework/）和口袋刷題（practice/）共用：登入狀態、啟動碼、章節對照。兩站同網域，登入資料都存在這台的 localStorage
// 登入只在 start/ 做一次；兩站發現沒登入就回到 start/，登入後再送回原本那一頁
'use strict';
const LINK = (() => {
  const KEY = { p: 'chemPractice.account', h: 'chemHw.account' }, API = { p: PRACTICE.api, h: HW.api }, DB = 'chemPractice.v1:';   // p＝口袋刷題，h＝百題炸裂
  const VOLUME = { 必修: ['a1', 'a2', 'a3', 'a4'], 選I: ['b1', 'b2', 'b3'], 選II: ['c1', 'c2', 'c3'], 選III: ['d1', 'd2'], 選IV: ['e1', 'e2'], 選V: ['f1', 'f2'] };   // 與 homework/backend/Code.gs 的 VOLUME 一致
  const MSG = { auth: '登入已過期，請重新登入', busy: '現在使用的人較多，請稍後再試', name: '請填姓名', school: '請填學校', grade: '請選年級', cram: '請選補習班', consent: '請先勾選同意', code: '啟動碼不對，請向老師確認', banned: '這個帳號已被老師停用，請直接聯絡老師', teacher: '這個帳號不在口袋刷題的老師名單' };
  const read = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const write = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 無痕模式或空間滿 */ } };
  const get = site => read(KEY[site]), session = site => (get(site) || {}).session;

  async function post(site, action, data = {}) {
    let r;
    try { r = await (await fetch(API[site], { method: 'POST', body: JSON.stringify({ action, session: session(site), ...data }) })).json(); }   // 純文字內容，不觸發 CORS 預檢
    catch (e) { throw Object.assign(new Error('連不上伺服器，請檢查網路'), { code: 'net' }); }
    if (!r.ok) throw Object.assign(new Error(MSG[r.error] || '伺服器忙碌，請稍後再試'), { code: r.error, site });
    return r;
  }
  /** 把伺服器回的帳號資料存成該站原本的格式 */
  function keep(site, s) {
    const old = get(site) || {}, me = { session: s.session || old.session, email: s.email || old.email, hint: s.googleName || old.hint };
    write(KEY[site], site === 'h' ? { ...me, profile: s.profile, teacher: s.teacher } : { ...me, fresh: old.fresh, ...(s.profile || { name: '', school: '', grade: '' }) });
    return s;
  }
  /** 用口袋刷題的登入換百題炸裂的登入，並把開通的冊補過去；回傳百題炸裂的首頁資料 */
  async function pair() {
    const s = await post('h', 'pair', { ps: session('p') }), p = get('p');
    if (p && p.name) { p.books = s.books.length ? s.books : null; write(KEY.p, p); }
    return keep('h', s);
  }
  const lack = open => ((get('p') || {}).books || []).flatMap(b => VOLUME[b] || []).some(c => !open.includes(c));   // 口袋刷題開了、百題炸裂還沒開
  /** 輸入啟動碼：兩站同一冊一起開 */
  async function unlock(code) { const s = keep('p', await post('p', 'activate', { code })), h = get('h'); return { book: s.book, home: h && h.profile ? await pair() : null }; }

  /** 去登入（或補資料）；完成後回到 to，例如 'practice/#map' */
  function go(to, msg = '') { try { sessionStorage.setItem('start.msg', msg); } catch (e) { /* 只少一句提示 */ } location.replace('../start/?to=' + encodeURIComponent(to)); }
  function out() {   // 登出：兩站一起。口袋刷題還沒上傳的紀錄留著，下次同一個帳號登入會補傳
    const p = get('p'), k = p && DB + p.email;
    if (k && !(read(k + ':dirty') || []).length) { write(k, null); write(k + ':dirty', null); }
    write(KEY.p, null); write(KEY.h, null);
  }
  const was = session('p') + '|' + session('h');
  addEventListener('pageshow', e => { if (e.persisted && was !== session('p') + '|' + session('h')) location.reload(); });   // 登出或換人之後按「上一頁」，不可以看到前一個人的畫面

  /** 從總覽帶題目過去重做 */
  const redo = { put: ids => sessionStorage.setItem('start.redo', JSON.stringify(ids)), take: () => { let a = []; try { a = JSON.parse(sessionStorage.getItem('start.redo') || '[]'); sessionStorage.removeItem('start.redo'); } catch (e) { /* 當作沒有 */ } return a; } };

  // ---------- 口袋刷題的章節 → 百題炸裂的 16 章 ----------
  let map = null;   // 模考與化奧題沒有章節，用 map.json（題號 → 章）
  function chapter(id, label) {
    const m = /^(必修|選[IV]+) (\d)-(\d)$/.exec(label || ''); if (!m) return map && map[id];
    const c = +m[2], s = +m[3], L = VOLUME[m[1]];
    if (m[1] === '必修') return c === 1 && s < 4 ? 'a1' : c === 1 || (c === 2 && s === 1) ? 'a2' : c === 2 || (c === 3 && s < 4) ? 'a3' : 'a4';
    return L.length === 3 ? L[c - 1] : L[m[1] === '選V' ? +(c > 2) : +(c === 3)];   // 選III、選IV：第 1、2 章在前一本；選V：第 3、4 章在後一本
  }
  /** 口袋刷題的紀錄 → {章: {n 題數, tries 作答次數, right 答對次數, wrong: [錯題題號]}}；對不到章的放在 '' */
  async function tally(q) {
    const ids = Object.keys(q).filter(id => id[0] !== '#');
    if (!map && ids.some(id => !/^(必修|選)/.test(q[id][7]))) map = await fetch('../start/map.json').then(r => r.ok ? r.json() : null).catch(() => null);
    const o = {};
    for (const id of ids) {
      const a = q[id], c = chapter(id, a[7]) || '', x = o[c] || (o[c] = { n: 0, tries: 0, right: 0, wrong: [] });
      if (a[0]) { x.n++; x.tries += a[0]; x.right += a[1]; }
      if (a[4] >= 0) x.wrong.push(id);
    }
    return o;
  }
  return { get, post, keep, pair, lack, unlock, go, out, redo, tally, read, write, DB, forget: site => write(KEY[site], null) };
})();
