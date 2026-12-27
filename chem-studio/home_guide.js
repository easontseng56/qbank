const GuideSystem = (() => {
  const $ = s => document.querySelector(s);
  const mobile = () => document.body.classList.contains('studio-mobile');
  const key = 'chem.homeGuide.v1';
  const steps = [
    ['物質檢索','search','輸入「水」或 H₂O，點選搜尋結果，就能把模型換成水分子。','#studio-search'],
    ['旋轉模型','atom','用一指拖曳旋轉，雙指開合縮放。點一下原子，查看它的資訊。','#molecule-svg'],
    ['資料','chart-column','點「資料」，往下滑到「小知識」，讀讀物質的歷史、性質與應用。有多篇時，重選同一物質就能讀到另一篇。','#data-card'],
    ['顯示','tools','打開顯示工具，切換模型的呈現方式，觀察原子與鍵結的排列。','details.control-group summary'],
    ['反應','shuffle','選擇反應，沿著反應路徑，觀察起始物如何轉變成產物。','#reaction-explorer'],
    ['實驗室','beaker','選「電解實驗」觀察兩極變化，或選「焰色實驗」比較譜線。按 ⓘ 查看操作方法。','details.control-group:last-of-type summary'],
    ['更多','grid-3x3','平衡反應式、電子組態和原子軌域都在這裡。想再看一次，點「導覽」。','[onclick="GuideSystem.open()"]']
  ];
  const hint = document.createElement('aside');
  hint.id='tour-hint';
  hint.innerHTML='<button class="tour-start">第一次使用？<b>開始導覽 →</b></button><button class="tour-x" aria-label="關閉提示"></button>';
  hint.querySelector('button').prepend(studioIcon('compass'));
  hint.lastChild.append(studioIcon('x'));
  function dismiss(){
    hint.remove();
    try { localStorage.setItem(key,'1'); } catch {}
  }
  hint.lastChild.onclick=dismiss;
  hint.firstChild.onclick=open;
  try { if(!localStorage.getItem(key)) document.body.append(hint); } catch {}
  const dlg=document.createElement('dialog');
  dlg.id='guide-system-wrapper';
  dlg.setAttribute('aria-label','導覽');
  dlg.innerHTML='<div class="tour-light"></div><section><header><strong></strong><button class="tour-x" aria-label="關閉導覽"></button></header><div class="tour-body" aria-live="polite"></div><footer></footer></section>';
  const [light,card]=dlg.children;
  const [head,main,foot]=card.children;
  head.lastChild.append(studioIcon('x'));
  head.lastChild.onclick=close;
  dlg.oncancel=e=>{e.preventDefault();close()};
  document.body.append(dlg);
  let index=0, map=false, scroll=0;
  function open(){
    dismiss();
    scroll=$('#controls-panel').scrollTop;
    dlg.showModal();
    render(0);
  }
  function close(){
    dlg.close();
    $('#controls-panel').scrollTop=scroll;
    if(mobile()) $('.studio-bar [data-id="more"]').focus({preventScroll:true});
  }
  function button(text,action,icon){
    const el=document.createElement('button');
    el.textContent=text;
    if(icon) el.prepend(studioIcon(icon));
    el.onclick=action;
    return el;
  }
  function render(i){
    map=i===null;
    if(!map) index=i;
    dlg.classList.toggle('tour-map',map);
    main.replaceChildren();
    foot.replaceChildren();
    const [title,icon,copy]=steps[index];
    const desktopCopy={
      1:'用滑鼠拖曳旋轉，滾輪縮放。點一下原子，查看它的資訊。',
      2:'在右側往下捲到「小知識」，讀讀物質的歷史、性質與應用。有多篇時，重選同一物質就能讀到另一篇。',
      6:'右側有平衡反應式和進階功能。按上方「導覽」可以重新觀看。'
    };
    head.firstChild.textContent=map?'首頁地圖':!mobile() && index===6?'導覽與其他工具':title;
    head.firstChild.prepend(studioIcon(map?'compass':icon));
    if(map){
      const grid=document.createElement('div');
      grid.className='tour-grid';
      steps.forEach(([name,glyph],n)=>{
        const b=button(name,()=>render(n),glyph);
        b.setAttribute('aria-current',String(n===index));
        grid.append(b);
      });
      grid.children[1].innerHTML='<svg viewBox="0 0 180 90" width="164" aria-hidden="true"><path d="M45 62L90 28 135 62" fill="none" stroke="#92816d" stroke-width="9"/><g stroke-width="2"><circle cx="90" cy="28" r="25" fill="#953c30" stroke="#f68e70"/><g fill="#dcd6ce" stroke="#fff"><circle cx="45" cy="62" r="16"/><circle cx="135" cy="62" r="16"/></g></g><g text-anchor="middle" font-size="16" fill="#fff"><text x="90" y="34">O</text><text x="45" y="68" fill="#28221e">H</text><text x="135" y="68" fill="#28221e">H</text></g></svg>旋轉模型';
      main.append('點選圖示，直接查看操作方式。',grid);
      foot.append(button('回到第 '+(index+1)+' 步',()=>render(index)));
    }else{
      const track=document.createElement('div');
      track.className='tour-track';
      for(let j=0;j<7;j++) track.append(document.createElement(j<=i?'b':'span'));
      head.firstChild.append(Object.assign(document.createElement('small'),{textContent:(i+1)+' / 7'}));
      main.append(!mobile() && desktopCopy[i] || copy,track);
      foot.append(button('地圖',()=>render(null),'compass'));
      if(i) foot.append(button('上一步',()=>render(i-1)));
      foot.append(button(i===6?'完成':'下一步',i===6?close:()=>render(i+1)));
    }
    card.scrollTop=0;
    position();
    foot.lastChild.focus({preventScroll:true});
  }
  function position(){
    if(!dlg.open || map) return;
    const w=dlg.clientWidth,h=dlg.clientHeight;
    const beside=index===1 && w>h && w>=560;
    card.style.width=beside?Math.min(358,Math.floor(w*.33))+'px':'';
    const target=mobile() && index>=2 ? $('.studio-bar').children[index-2] : $(steps[index][3]);
    if(!mobile() && index>=2) target.scrollIntoView({block:'center',behavior:'instant'});
    let {left,top,width,height}=target.getBoundingClientRect();
    if(index===1){
      const size=beside?Math.min(height+12,w-2*card.offsetWidth-56):Math.min(width*.92,height,w*.94,h-card.offsetHeight-30);
      left+=(width-size)/2;top+=(height-size)/2;width=height=size;
    }
    if(!mobile() && height>100 && index>=2) height=80;
    const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
    const y=clamp(top,4,h-height-4);
    Object.assign(light.style,{left:left-3+'px',top:y-3+'px',width:width+6+'px',height:height+6+'px',borderRadius:index===1?'50%':'14px'});
    if(beside){
      card.style.left=mobile()?w-card.offsetWidth-12+'px':Math.max(12,left+width+12)+'px';
      card.style.top=(h-card.offsetHeight)/2+'px';
      return;
    }
    const x=clamp(left+(width-card.offsetWidth)/2,12,w-card.offsetWidth-12);
    const below=y+height+16;
    const cy=below+card.offsetHeight<h-10?below:y-card.offsetHeight-16;
    card.style.left=x+'px';
    card.style.top=clamp(cy,10,h-card.offsetHeight-10)+'px';
  }
  new ResizeObserver(position).observe(dlg);
  window.addEventListener('resize',()=>requestAnimationFrame(()=>{if(dlg.open)render(map?null:index)}));
  return {open,close};
})();
