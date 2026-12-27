export const $ = (t, a = {}, kids = []) => {
  const e = document.createElement(t);
  for (const [k, v] of Object.entries(a)) {
    if (k === 'class') e.className = v; else if (k === 'html') e.innerHTML = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v);
  }
  for (const c of [].concat(kids)) e.append(c.nodeType ? c : document.createTextNode(c));
  return e;
};
// 滑桿：回傳 {row, get, set}
export function slider(label, min, max, step, val, fmt, onchange) {
  const out = $('span', { class: 'val' });
  const inp = $('input', { type: 'range', min, max, step, value: val });
  const upd = () => { out.textContent = fmt(+inp.value); };
  inp.addEventListener('input', () => { upd(); onchange && onchange(+inp.value); });
  upd();
  return { row: $('div', { class: 'row' }, [$('label', {}, label), inp, out]), get: () => +inp.value,
           set: v => { inp.value = v; upd(); } };
}
export function chips(items, cur, onpick) {
  const box = $('div', { class: 'chips' });
  const bs = items.map(([k, label]) => {
    const b = $('button', { class: k === cur ? 'on' : '' }, label);
    b.onclick = () => { bs.forEach(x => x.classList.remove('on')); b.classList.add('on'); onpick(k); };
    box.append(b); return b;
  });
  return box;
}
import { bg, panel, glassRect } from './kit.js';
export function canvas(root, h = 360, opt = {}) {
  const c = $('canvas'); c.style.height = h + 'px'; root.append(c);
  const ctx = c.getContext('2d');
  const fit = () => {
    const d = Math.min(devicePixelRatio || 1, 2), w = c.clientWidth;
    c.width = w * d; c.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0); c.W = w; c.H = h;
  };
  const cr = ctx.clearRect.bind(ctx);
  ctx.clearRect = (x, y, w, h2) => { cr(x, y, w, h2); if (w >= c.W - 1 && !opt.nobg) bg(ctx, c.W, c.H, opt.bench); };
  const sr = ctx.strokeRect.bind(ctx);
  ctx.strokeRect = (x, y, w, h2) => {
    const s = ctx.strokeStyle;
    if (opt.nobg) return sr(x, y, w, h2);
    if (s === '#bbbbbb') { panel(ctx, x - 8, y - 8, w + 16, h2 + 16); }
    else if (s === '#778899') glassRect(ctx, x, y, w, h2);
    else sr(x, y, w, h2);
  };
  fit(); addEventListener('resize', fit);
  return { c, ctx, fit };
}
// 動畫迴圈，離開頁面時由 stop 停止
export function loop(fn) {
  let on = true, last = performance.now();
  const f = t => { if (!on) return; const dt = Math.min(.05, (t - last) / 1000); last = t; fn(dt, t / 1000); requestAnimationFrame(f); };
  requestAnimationFrame(f);
  return () => { on = false; };
}
export const read = (items) => {
  const nodes = items.map(([l]) => { const b = $('b', {}, '–'); return [b, $('div', {}, [$('small', {}, l), b])]; });
  return { el: $('div', { class: 'read' }, nodes.map(n => n[1])), set: (i, v) => { nodes[i][0].textContent = v; } };
};
