// One set of live controls serves both layouts. Markers retain desktop order.
(() => {
  const $ = s => document.querySelector(s);
  const make = (tag, cls, text) => {
    const el = document.createElement(tag);
    el.className = cls;
    if (text) el.textContent = text;
    return el;
  };
  const button = (label, action, icon, cls='studio-btn') => {
    const b = make('button', cls, label);
    b.type = 'button';
    if (icon) b.prepend(studioIcon(icon));
    b.onclick = action;
    return b;
  };
  const body = document.body, content = $('.controls-content');
  const [display, advanced, labs] = content.querySelectorAll(':scope > details');
  const [point, face] = advanced.querySelectorAll('.panel-wrapper');
  const labGrid = labs.querySelector('.panel-wrapper');
  const bar = $('.studio-bar'), sheet = $('.studio-sheet');
  const head = $('.studio-head'), title = $('#studio-title');
  const tools = $('.studio-tools'), page = $('.studio-page');
  const indicator = $('.studio-scroll-indicator');
  const exit = button('返回分子', () => loadMolecule(currentKey,currentVariantKey,false),'arrow-left','studio-exit');
  const restore = button('恢復介面', close, 'minimize','studio-restore');
  body.append(restore,exit);
  const labels = {data:'物質資料', model:'顯示工具',geo:'顯示工具', rx:'化學反應',
    balance:'平衡反應式',lab:'化學實驗室',more:'更多功能',orbit:'原子軌域',settings:'介面設定',about:'關於本站'};
  const parent = {geo:'model',balance:'more',orbit:'more',settings:'more',about:'more',focus:'more'};
  const side = matchMedia('(orientation:landscape) and (max-height:500px)');
  for(const el of document.querySelectorAll('details.control-group > summary,.expandable-toggle,.orbital-summary')) {
    const arrow=studioIcon('chevron-down');
    arrow.classList.add('studio-arrow');
    el.append(arrow);
  }
  const slots = new Map();
  let active='', mobile=false, last='';
  let dataOffset=0, dataKey, dataVariant;
  let hintTimer;
  function updateScrollHint() {
    const height=page.clientHeight, range=page.scrollHeight-height;
    sheet.classList.toggle('has-more', range-page.scrollTop>2);
    indicator.hidden=range<=2;
    if(range<=2) return;
    const track=height-10, thumb=Math.max(22,track*height/page.scrollHeight);
    const offset=Math.max(0,Math.min(1,page.scrollTop/range))*(track-thumb);
    indicator.style.height=thumb+'px';
    indicator.style.transform='translateY('+(head.offsetHeight+6+offset)+'px)';
  }
  page.addEventListener('scroll',()=>{
    updateScrollHint();
    sheet.classList.add('is-scrolling');
    clearTimeout(hintTimer);
    hintTimer=setTimeout(()=>sheet.classList.remove('is-scrolling'),650);
  },{passive:true});
  const resizeHint=new ResizeObserver(updateScrollHint);
  resizeHint.observe(page);
  resizeHint.observe($('#data-card'));
  resizeHint.observe($('#knowledge-card'));
  const dock = (el, target=page) => {
    const mark = document.createComment('desktop');
    el.before(mark);
    slots.set(el,mark);
    target.append(el);
  };
  function reset() {
    window.ReactionExplorer?.pause();
    if(active==='data') dataOffset=page.scrollTop;
    sheet.classList.remove('has-more','is-scrolling');
    for (const [el,mark] of slots) mark.replaceWith(el);
    slots.clear();
    if(active==='rx'){
      head.onpointerdown=head.onpointerup=head.onpointercancel=null;
      window.ReactionExplorer.unmount();
    }
    head.querySelector('.studio-tabs')?.remove();
    sheet.classList.remove('rx-raised');
    page.replaceChildren();
    tools.replaceChildren();
    body.classList.remove('studio-focus');
    if (isFaceBuildMode && active==='geo') toggleFaceBuildMode();
    if(active==='balance') {
      body.classList.remove('eq-kbd-open');
      const keyboard=$('#equation-soft-keyboard');
      keyboard.classList.remove('active');
      keyboard.setAttribute('aria-hidden','true');
      $('#equation-editor').classList.remove('balance-kbd-active');
    }
  }
  const gameMenu = $('#game-menu');
  $('#studio-games').onclick = () => gameMenu.showModal();
  $('#studio-games').disabled=false;
  gameMenu.onclick = e => {
    if(e.target.closest('a')) {
      gameMenu.close();
      return;
    }
    if(e.target !== gameMenu) return;
    const r = gameMenu.getBoundingClientRect();
    if(e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) gameMenu.close();
  };
  function layout() {
    if (!mobile) return;
    const focus = active==='focus';
    const wide = side.matches && active && !focus;
    const top = focus ? 0 : Math.ceil($('#studio-search').getBoundingClientRect().bottom)+4;
    const bottom = wide || !active ? bar.getBoundingClientRect().top : $('#controls-panel').getBoundingClientRect().top;
    const end = focus ? innerHeight : bottom;
    // Keep the original camera center when the width-limited model clears the game button.
    const gameBottom = focus ? 0 : Math.ceil($('#studio-games').getBoundingClientRect().bottom)+4;
    const spare = (end-top-$('#viewport').clientWidth*460/425)/2;
    const gap = Math.max(0,Math.min(top+spare >= gameBottom ? top : gameBottom,end-90));
    body.style.setProperty('--stage-top',gap+'px');
    body.style.setProperty('--stage-bottom',Math.max(0,innerHeight-end)+'px');
    body.style.setProperty('--stage-right',wide ? sheet.offsetWidth+'px' : '0px');
    const familyHeight = $('#family-bar')?.offsetHeight || 0;
    const reserve = familyHeight ? familyHeight+12 : 0;
    body.style.setProperty('--family-space',reserve+'px');
    const w = $('#viewport').clientWidth, h = Math.max(1,end-gap-reserve);
    // Fit the original molecular camera into the usable rectangle without altering user zoom.
    // The data sheet hides the family bar, but long chains still need the same clearance.
    const diameter = reserve || active==='data' || window.familyUI?.networkVisible ? window.familyUI?.diameter || 0 : 0;
    const factor = Math.min(h/Math.max(460,diameter),w/Math.max(425,diameter));
    if (factor > 0) $('#molecule-svg').setAttribute('viewBox',[-w/factor/2,-h/factor/2,w/factor,h/factor].join(' '));
    if (window.currentOrbitalMode) renderOrbitals();
  }
  new ResizeObserver(layout).observe(sheet);
  new ResizeObserver(layout).observe($('.viewport-header'));
  window.addEventListener('resize',layout);
  window.addEventListener('familychange',layout);
  function close() {
    if (!active) return;
    show('');
  }
  window.studioClose=close;
  function back() {
    if (parent[active] && !['geo','focus'].includes(active)) show(parent[active]);
    else close();
  }
  function tabs(items) {
    const row=make('div','studio-tabs');
    for(const [id,label] of items) {
      const b=button(label,()=>active==='rx'?window.ReactionExplorer.selectTab(id):show(id));
      b.dataset.tab=id;
      b.setAttribute('aria-pressed',(active==='rx'?window.ReactionExplorer.source:active)===id);
      row.append(b);
    }
    if(active==='rx') tools.before(row);
    else page.append(row);
  }
  function show(id) {
    if (!mobile) return;
    if (window.currentOrbitalMode && ['data','rx','model','geo'].includes(id)) loadMolecule(currentKey,currentVariantKey,false);
    if (id==='data' || !id) centerStructure();
    reset();
    active=id;
    body.dataset.sheet=id;
    for(const b of bar.children) b.setAttribute('aria-expanded',b.dataset.id===(parent[id]||id));
    if (!id || id==='focus') {
      body.classList.toggle('studio-focus',!!id);
      layout();
      return;
    }
    title.textContent=labels[id];
    if(id==='balance') title.append(StudioHelp.button(id));
    if(id!=='balance' && StudioHelp.topics[id]) tools.append(StudioHelp.button(id));
    if (parent[id] && id!=='geo') tools.append(button('返回',back));
    const x=button('',close,'x','studio-close');
    x.setAttribute('aria-label','關閉');
    tools.append(x);
    if (id==='data') {
      dock($('#data-card'));
      dock($('#knowledge-card'));
    } else if(id==='model'||id==='geo') {
      tabs([['model','顯示設定'],['geo','幾何分析']]);
      if(id==='model') {
        const grid=make('div','studio-switches');
        page.append(grid);
        dock(display.querySelector('.finish-options'),grid);
        for(const row of display.querySelectorAll(':scope > .switch-container')) dock(row,grid);

      } else {
        dock(point);
        dock(face);
      }
    } else if(id==='rx') {
      tabs([['atlas','反應地圖'],['catalog','全部反應']]);
      const lift=button('⌃',()=>raise(!sheet.classList.contains('rx-raised')));
      function raise(up){
        sheet.classList.toggle('rx-raised',up);
        lift.textContent=up?'⌄':'⌃';
        lift.setAttribute('aria-label',up?'降低反應面板':'提高反應面板');
        lift.setAttribute('aria-expanded',up);
      }
      raise(mobile);
      tools.prepend(lift);
      let y;
      head.onpointerdown=e=>{
        if(active!=='rx'||!e.isPrimary)return;
        y=e.clientY;
        e.target.setPointerCapture(e.pointerId);
      };
      head.onpointercancel=()=>y=undefined;
      head.onpointerup=e=>{
        if(active==='rx'&&Math.abs(e.clientY-y)>22){
          raise(e.clientY<y);
          const block=ev=>{ev.preventDefault();ev.stopImmediatePropagation()};
          head.addEventListener('click',block,{once:true,capture:true});
          setTimeout(()=>head.removeEventListener('click',block,true),350);
        }
        y=undefined;
      };
      dock($('#variant-selector'));
      dock($('#reaction-explorer'));
      window.ReactionExplorer.mount();
    } else if(id==='balance') dock($('#balance-card'));
    else if(id==='lab') dock(labGrid);
    else if(id==='orbit') {
      dock($('#orbital-controls'));
      page.querySelector('details').open=true;
    } else if(id==='more') {
      const grid=make('div','studio-grid');
      page.append(grid);
      const add=(name,icon,fn)=>grid.append(button(name,fn,icon));
      add('導覽','compass',()=>{
        show('');
        GuideSystem.open();
      });
      add('平衡反應式','equation',()=>show('balance'));
      add('電子組態','orbit',()=>$('#btn-open-config').click());
      add('原子軌域','axis-3d',()=>show('orbit'));
      add('點群對稱','gem',()=>{show('geo');point.classList.add('expanded')});
      add('每日運勢','clover',()=>openFortuneModal());
      add('全螢幕','expand',()=>show('focus'));
      add('節能模式','battery',e=>{
        togglePerformanceMode();
        e.currentTarget.setAttribute('aria-pressed',!!window.isPerformanceMode);
      });
      grid.lastChild.setAttribute('aria-pressed',!!window.isPerformanceMode);
      add('介面設定','settings',()=>show('settings'));
      add('關於本站','studio-about',()=>show('about'));
    } else if(id==='settings') {
      for(const [cls,label] of [['still','減少介面動態'],['quiet','隱藏推薦物質']]) {
        const b=button(label,()=>{
          const on=body.classList.toggle('studio-'+cls);
          b.setAttribute('aria-pressed',on);
          save(cls,on);
          layout();
        });
        b.setAttribute('aria-pressed',body.classList.contains('studio-'+cls));
        page.append(b);
      }
    } else if(id==='about') {
      dock(content.querySelector('a[href*="threads"]'));
      page.append(make('p','studio-hint','CHEM STUDIO  ·  圖示設計 CHEM STUDIO · CityPulso / PulsoIcon'));
      const license=make('a','studio-license','圖示授權說明');
      license.href='orbital-icons.LICENSE.txt';
      license.target='_blank';
      page.append(license);
    }

    page.scrollTop=id==='data' ? dataOffset : 0;
    updateScrollHint();
    layout();
  }
  window.studioBalance=()=>{
    if(mobile)show('balance');
    else{
      const card=$('#balance-card');
      card.closest('details')?.setAttribute('open','');
      card.scrollIntoView({block:'center'});
    }
  };
  for(const b of bar.children) {
    const id=b.dataset.id;
    b.addEventListener('click',()=> (parent[active]||active)===id ? close() : show(id));
  }
  function sync() {
    const next=studioViewport.matches || body.classList.contains('simulate-mobile');
    if (mobile && !next) {
      close();
      $('#molecule-svg').setAttribute('viewBox','-400 -300 800 600');
    }
    mobile=next;
    body.dataset.sheet=active;
    body.classList.toggle('studio-mobile',mobile);
    layout();
  }
  studioViewport.addEventListener('change',sync);
  new MutationObserver(()=>{
    if(last!==body.className){last=body.className;sync()}
  }).observe(body,{attributes:true,attributeFilter:['class']});
  const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('studio.'+key))??fallback}catch{return fallback}};
  const save=(key,value)=>{try{localStorage.setItem('studio.'+key,JSON.stringify(value))}catch{}};
  for(const k of ['still','quiet']) body.classList.toggle('studio-'+k,!!read(k,false));
  const recent=make('div','studio-recent');
  $('#substanceListContainer').before(recent);
  window.studioRemember=(key,v)=>{
    if(key!==dataKey || v!==dataVariant) {
      dataKey=key;
      dataVariant=v;
      dataOffset=0;
      if(active==='data') page.scrollTop=0;
    }
    const stored=read('recent',[]);
    const items=Array.isArray(stored)?stored.filter(item=>{
      if(!Array.isArray(item))return false;
      const [k,v]=item;
      return k!==key && Object.hasOwn(MOLECULE_DB,k) && (!v||Object.hasOwn(MOLECULE_DB[k].variants||{},v));
    }):[];
    items.unshift([key,v]);
    save('recent',items.slice(0,8));
    recent.replaceChildren(make('span','','最近瀏覽'));
    for(const [k,variant] of items.slice(0,8)){
      const record=MOLECULE_DB[k].variants?.[variant];
      const label=record?.resonance ? record.fullKey.split('|')[1] : variant||k;
      const item=button(label,()=>{
        closeSubstanceModal(); if(active!=='rx')close(); moleculeHistory=[]; loadMolecule(k,variant);
      });
      if(!variant && Object.hasOwn(MOLECULE_DB,k)){
        const formula=make('span');
        formula.innerHTML=formatMoleculeLabel(MOLECULE_DB[k].displayFormula||k);
        item.replaceChildren(formula);
      }
      recent.append(item);
    }
    requestAnimationFrame(()=>{layout();updateScrollHint()});
  };
  if(currentKey) window.studioRemember(currentKey,currentVariantKey);
  for(const el of [$('#studio-search'),$('.calibration-entry-btn'),$('.fortune-entry-btn'),$('#fortune-card'),$('#knowledge-card .card-title')]){
    el.setAttribute('role','button');
    el.tabIndex=0;
    el.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();el.click()}};
  }
  const resultInput=$('#substanceSearchInput');
  resultInput.addEventListener('keydown',e=>{
    if(e.isComposing)return;
    const first=$('#substanceListContainer .element-card');
    if(e.key==='Enter' && resultInput.value.trim() && first){e.preventDefault();first.click()}
    if(e.key==='ArrowDown' && first){e.preventDefault();first.focus()}
  });
  $('#substanceListContainer').addEventListener('keydown',e=>{
    if(!e.target.matches('.element-card')||!['ArrowDown','ArrowUp'].includes(e.key))return;
    e.preventDefault();
    if(e.key==='ArrowDown')e.target.nextElementSibling?.focus();
    else (e.target.previousElementSibling||resultInput).focus();
  });
  const updateFace=()=>{
    body.classList.toggle('studio-face',isFaceBuildMode);
    if(isFaceBuildMode && active==='geo') page.scrollTop=0;
  };
  new MutationObserver(updateFace).observe($('#btn-face-mode'),{childList:true});
  new MutationObserver(()=>body.classList.toggle('studio-orbital',window.currentOrbitalMode))
    .observe($('#viewport'),{attributes:true,attributeFilter:['class']});
  const overlays = [
    ['body[data-lab-open]',()=>LabHost.close()],
    ['#family-sheet',()=>$('#family-sheet').close()],
    ['#guide-system-wrapper',()=>GuideSystem.close()], ['#fortune-modal.show',()=>closeFortuneModal()],
    ['#element-intro-overlay',()=>closeElementIntro()],
    ['#substance-modal',()=>closeSubstanceModal()], ['#config-modal',()=>closeConfigModal()],
    ['#calibration-modal',()=>closeCalibrationModal()]
  ];
  const overlay=()=>LabHost.active ? overlays[0] : overlays.slice(1).find(([s])=>$(s)?.getClientRects().length);
  let previous, returning=false;
  function syncHistory(){
    if(!mobile && !previous)return;
    const now=overlay();
    if(now && !previous && !history.state?.overlay) history.pushState({overlay:true},'');
    if(!now && previous && history.state?.overlay){ returning=true; history.back(); }
    previous=now;
  }
  // Observe only overlay roots. The model updates hundreds of SVG nodes every frame.
  const watched = new WeakSet();
  const historyObserver = new MutationObserver(syncHistory);
  function watchOverlays() {
    historyObserver.observe(body,{attributes:true,attributeFilter:['data-lab-open']});
    for (const [selector] of overlays.slice(1)) {
      const el=$(selector.split('.')[0]);
      if (!el || watched.has(el)) continue;
      watched.add(el);
      historyObserver.observe(el,{attributes:true,attributeFilter:['class','style','open','data-lab-open']});
    }
    syncHistory();
  }
  new MutationObserver(watchOverlays).observe(body,{childList:true});
  watchOverlays();
  window.addEventListener('popstate',()=>{
    if(!mobile)return;
    if(returning){returning=false;previous=null;syncHistory();return}
    const modal=overlay();
    if(modal){modal[1]();previous=null;if(overlay()===modal && modal[0]==='#calibration-modal')syncHistory();return}

  });
  window.addEventListener('keydown',e=>{
    if(e.key!=='Escape'||e.defaultPrevented||e.isComposing||document.querySelector('dialog:modal'))return;
    const current=overlay();
    if(current){
      if(['#fortune-modal.show','#element-intro-overlay','#substance-modal','#config-modal','#calibration-modal'].includes(current[0]))current[1]();
      return;
    }
    if(mobile)back();
  });
  sync();
})();
