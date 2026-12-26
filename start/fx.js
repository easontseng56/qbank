// 換頁進場、數字往上數、批改回饋。只加樣式，不碰各站的資料；同一頁改條件重畫時不播
'use strict';
(() => {
  const v = document.querySelector('#view'); if (!v || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  let page = true, judge = false; const timer = {};
  const flash = (c, ms) => { v.classList.add(c); clearTimeout(timer[c]); timer[c] = setTimeout(() => v.classList.remove(c), ms); };
  function count(el) {   // 只處理純整數或百分比
    const m = /^(\d[\d,]*)(%?)$/.exec(el.textContent.trim()), n = m && +m[1].replace(/,/g, ''); if (!n) return;
    const end = el.textContent, t0 = performance.now();
    const step = t => { const k = Math.min(1, (t - t0) / 700); el.textContent = k < 1 ? Math.round(n * (1 - (1 - k) ** 3)).toLocaleString() + m[2] : end; if (k < 1 && el.isConnected) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  addEventListener('hashchange', () => { page = true; });
  document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (!b) return; if (['next', 'start', 'redo', 'agree'].includes(b.dataset.act)) page = true; if (b.dataset.act === 'submit') judge = true; }, true);
  new MutationObserver(() => {
    const only = v.children.length === 1 && v.firstElementChild.matches('.empty');   // 還在載入
    if (page && !only && v.children.length) { page = false; flash('enter', 1200); v.querySelectorAll('.stat b,.big b').forEach(count); }
    if (judge && v.querySelector('.verdict')) { judge = false; flash('judge', 700); }
  }).observe(v, { childList: true, subtree: true });
})();
