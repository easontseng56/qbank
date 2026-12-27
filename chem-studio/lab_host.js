// Keep one experiment in the foreground. Iframe labs are disposed on exit.
const LabHost = (() => {
  let active;
  function track(dialog, close) {
    const entry = {dialog, close, trigger:document.activeElement};
    active = entry;
    window.ReactionExplorer?.pause();
    dialog.addEventListener('close', () => {
      if (active !== entry) return;
      active = null;
      document.body.removeAttribute('data-lab-open');
      if (entry.trigger?.isConnected) entry.trigger.focus({preventScroll:true});
    }, {once:true});
    dialog.showModal();
    dialog.scrollTop = 0;
    document.body.dataset.labOpen = '';
  }
  function frameLab(id, title, file, message, wrapper=false) {
    let dialog, frame, timer;
    function close() {
      if (!dialog) return;
      clearTimeout(timer);
      dialog.close();
      dialog.remove();
      dialog = frame = null;
    }
    function open(query='', hash='') {
      const url = file + '?v=20261226' + query + hash;
      if (frame) {
        if (frame.getAttribute('src') !== url) frame.src = url;
        return;
      }
      if (active?.dialog.open) return;
      dialog = document.createElement('dialog');
      dialog.className = 'studio-lab';
      dialog.setAttribute('aria-label', title);
      frame = document.createElement('iframe');
      (wrapper ? dialog : frame).id = id;
      frame.title = title;
      frame.allowFullscreen = true;
      frame.src = url;
      const pending=document.createElement('div');
      pending.className='studio-lab-loading';
      pending.hidden=true;
      const caption=document.createElement('span');
      caption.setAttribute('role','status');
      caption.textContent='載入'+title+'中…';
      const exit=document.createElement('button');
      exit.type='button';exit.setAttribute('aria-label','取消載入，返回實驗室');
      exit.append(studioIcon('x'));exit.onclick=close;
      pending.append(caption,exit);
      timer=setTimeout(()=>pending.hidden=false,700);
      frame.onload = event => {
        if(event.target!==frame)return;
        clearTimeout(timer);
        const doc=frame.contentDocument;
        if(location.protocol!=='file:'&&(!doc||!doc.querySelector('#exit,.lab-back'))){
          pending.hidden=false;caption.textContent=title+'載入失敗，請關閉後重試。';
          exit.focus();return;
        }
        pending.hidden=true;
        frame.focus({preventScroll:true});
      };
      dialog.append(frame,pending);
      dialog.oncancel = event => { event.preventDefault(); close(); };
      document.body.append(dialog);
      track(dialog, close);
    }
    window.addEventListener('message', event => {
      if (frame && event.source === frame.contentWindow && (event.origin === location.origin || (location.protocol === 'file:' && event.origin === 'null')) && event.data === message) close();
    });
    return {open, close};
  }
  return {frameLab, track, get active(){return !!active?.dialog.open}, close(){active?.close()}};
})();
window.LabHost = LabHost;
const ElectroLab = LabHost.frameLab('electro-lab','電化學實驗室','lab_electro.html','close-electro');
const PrecipitationLab = LabHost.frameLab('precipitation-lab','沉澱實驗','lab_precipitation.html','precipitation-close');
window.PrecipitationLab = PrecipitationLab;
window.openPeriodicTable = LabHost.frameLab('periodic-lab-overlay','元素週期表','lab_periodic.html','close-periodic').open;
window.openBondLab = LabHost.frameLab('bond-lab','混成與鍵結','lab_bond.html','close-bond').open;
if (location.hash === '#precipitation') window.addEventListener('load', () => PrecipitationLab.open());
if (location.hash === '#electro') window.addEventListener('load', () => ElectroLab.open());
