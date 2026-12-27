(()=>{
const {names,scenes}=ReactionLibrary;
names['Ag(NH3)2^+']='二氨合銀(I)離子';
const {records,organicGroups:groups,onOrganicMap:onMap}=ReactionLibrary;
const fold=value=>String(value??'').normalize('NFKC').toLowerCase().replace(/[\s^]/g,'').replace(/−/g,'-');
function closeButton(name,fn){
 const b=button('',fn,'rx-close');
 b.setAttribute('aria-label',name);
 b.append(studioIcon('x'));return b;
}
const host=document.getElementById('reaction-explorer');
const modal=document.createElement('dialog');
modal.className='rx-atlas';document.body.append(modal);
const mainDialog=modal;
const sub=s=>s.replace(/\d/g,n=>'₀₁₂₃₄₅₆₇₈₉'[n]);
function formula(id){
 if(id==='Ag(NH3)2^+')return '[Ag(NH₃)₂]⁺';
 if(['果糖','半乳糖'].includes(id))return 'C₆H₁₂O₆（'+id+'）';
 if(['麥芽糖','乳糖'].includes(id))return 'C₁₂H₂₂O₁₁（'+id+'）';
 if(id==='尼龍66')return id;
 const [f,c='']=id.split('^');
 return sub(f)+c.replace(/./g,x=>({'-':'⁻','+':'⁺'}[x]||'⁰¹²³⁴⁵⁶⁷⁸⁹'[x]));
}
names['果糖']='果糖';
names.C6H5NH3Cl='苯胺鹽酸鹽';
names.C6H5ONa='苯酚鈉';
for(const [chain,acid] of [['C15H31','棕櫚酸'],['C17H35','硬脂酸'],['C17H33','油酸']]){
 names[chain+'COOH']=acid;
 names[chain+'COONa']=acid+'鈉';
}
const label=id=>names[id]||formula(id);
const displayFormula=id=>id.startsWith('C3H5(OOC')&&MOLECULE_DB[id]?.displayFormula?sub(MOLECULE_DB[id].displayFormula):formula(id).split('（')[0];
const all=[...new Set(records.flatMap(r=>[...r.left,...r.right].map(x=>x.id)))];
const models=new Map(),ids=new Map();
const aliases={ClC6H4CH3:'鄰氯甲苯',CHCl2CHCl2:'1,1,2,2-四氯乙烷',CH3CHCl2:'1,1-二氯乙烷',ClCH2CH2Cl:'1,2-二氯乙烷',CH3CHClCH2Cl:'1,2-二氯丙烷'};
for(const [key,m] of Object.entries(MOLECULE_DB)){
 for(const [variant,model] of m.variants?Object.entries(m.variants):[['',m]]){
  const parts=(variant||model.fullKey||key).split('|').map(s=>s.trim());
  if(model.isIonic&&m.variants)parts.push(...m.fullKey.split('|').slice(1));
  const id=all.find(x=>parts.slice(1).includes(aliases[x]||names[x]))||
    all.find(x=>!['C6H10','C6H12','C3H6','C3H4','C6H12O6','C12H22O11'].includes(x)&&parts[0].replace(/\s/g,'')===x.replace('^',''));
  if(!id||!model.atomsRaw?.length)continue;
  const ref={key,variant:variant||null,model};
  ids.set(key+'|'+variant,id);
  if(!models.has(id))models.set(id,ref);
  if(!names[id]&&parts[1])names[id]=parts[1];
 }
}
const edges=[];
for(const r of records){
 edges.push({...r,reverse:false});
 if(r.reversible)edges.push({...r,left:r.right,right:r.left,reverse:true});
}
const involves=(side,id)=>side.some(x=>x.id===id);
const around=(id,incoming=false)=>edges.filter(r=>involves(incoming?r.right:r.left,id))
 .sort((a,b)=>Number((a[incoming?'right':'left'][0].id!==id))-Number((b[incoming?'right':'left'][0].id!==id)));
const node=(tag,cls,text)=>{const n=document.createElement(tag);n.className=cls;if(text!=null)n.textContent=text;return n};
function button(text,fn,cls=''){
 const b=node('button',cls,text);b.type='button';b.onclick=fn;return b;
}
function side(xs,coeff=true){return xs.map(x=>(coeff&&x.n>1?x.n:'')+formula(x.id)).join(' + ')}
function equation(r){
 return r.unit?r.left.map(x=>'n '+formula(x.id)).join(' + ')+' → [–'+r.unit+'–]ₙ'+(r.left.length>1?' + 水（省略端基與水的係數）':'') : side(r.left)+(r.reversible?' ⇌ ':' → ')+side(r.right);
}
let current='',trail=[],running,internal=false;
function stop(){
 cancelAnimationFrame(running);
 running=null;
 const scene=document.getElementById('scene-root');
 scene.style.removeProperty('opacity');
 scene.style.removeProperty('filter');
}
function sync(){
 if(internal||!currentKey)return;
 const id=ids.get(currentKey+'|'+(currentVariantKey||''))||currentVariantKey?.split('|')[1]||currentKey;
 if(!embedded&&current===id&&host.querySelector(':scope > details')&&!host.querySelector('.rx-player'))return;
 trail=[];current=id;list();
}
function visit(id,save=true){
 if(save&&current!==id)trail.push(current);
 current=id;
 showModel(id);
 list();
}
function showModel(id){
 const ref=models.get(id);
 if(!ref)return false;
 internal=true;
 try{loadMolecule(ref.key,ref.variant)}finally{internal=false}
 return true;
}
function organicButton(){
 return button('有機地圖',()=>OrganicAtlas.open(current,equation),'rx-organic');
}
function top(){
 const row=node('div','rx-row rx-nav');
 if(trail.length)row.append(button('‹ 上一步',()=>visit(trail.pop(),false)));
 row.append(organicButton(),button('反應地圖',()=>atlas(current),'rx-gold'),button('全部反應',catalog));
 host.append(row);
 if(trail.length)host.append(node('div','rx-caption',[...trail.slice(-4),current].map(label).join(' → ')));
 if(!models.has(current)&&all.includes(current))host.append(node('p','rx-caption','正在探索 '+label(current)+' · 僅顯示反應資料，上方模型保留原物質。'));
}
function card(r,incoming=false){
 const to=(incoming?r.left:r.right)[0].id;
 const products=productsByReaction.get(r.right);
 const destination=incoming?'由 '+label(to):'→ '+r.right.filter(t=>products.includes(t.id)).map(t=>(t.n>1?t.n+' × ':'')+label(t.id)).join(' ＋ ');
 const b=button('',()=>detail(r),'rx-card');
 b.append(node('strong','',r.title+(r.reverse?'（逆向）':'')+(r.reversible?' ⇌':'')),node('span','',destination),node('small','',r.condition+(r.bromine?' · 溴水檢驗':'')));
 return b;
}
let panel=null,embedded=null,disposeMap=null;
function unmount(){
 if(panel) dismiss('leave');
 disposeMap?.();disposeMap=null;
 embedded?.remove();embedded=null;
 host.hidden=false;
}
function mount(){
 unmount();

 embedded=node('dialog','rx-atlas rx-map rx-inline');
 host.before(embedded);
 list();
}
function refresh(){
 if(!embedded)return;
 disposeMap?.();disposeMap=null;
 highlight('atlas');
 host.hidden=true;
 atlas(current,embedded);
}
function highlight(source){
 document.querySelectorAll('.studio-tabs [data-tab="rx"],.studio-tabs [data-tab="atlas"],.studio-tabs [data-tab="catalog"]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===source));
}
function dismiss(target){
 const saved=panel;
 if(saved){
  panel=null;
  stop();clearPair();current=saved.id;showModel(current);
  host.replaceChildren(...saved.nodes);
  saved.page.scrollTop=saved.offset;
  highlight('rx');
  if(embedded){
   host.hidden=true;
   highlight('atlas');
   if(target!=='leave')embedded.setAttribute('open','');
   if(target==='atlas'||target==='leave')return;
  }
  if(target===saved.source && saved.back){
   modal.replaceChildren(...saved.dialog);
   modal.className=saved.style;
   modal.setAttribute('aria-label',saved.title);
   modal.oncancel=saved.cancel;modal.onclose=saved.close;
   saved.back();modal.scrollTop=saved.scroll;
   return;
  }
 }
 if(target==='leave')return;
 if(embedded){
  highlight('atlas');
  host.hidden=true;
  if(target==='catalog')catalog();
  else if(!embedded.open)embedded.setAttribute('open','');
  return;
 }
 if(target==='atlas')atlas(current);
 else if(target==='catalog')catalog();
 else if(!saved)visit(current,false);
}
function list(){
 panel=null;highlight('rx');
 stop();clearPair();host.replaceChildren();
 if(embedded){refresh();return}
 top();
 const out=around(current),src=around(current,true);
 for(const [rows,incoming] of [[out,false],[src,true]]){
  if(!rows.length)continue;
  const details=node('details','');
  details.open=!incoming||!out.length;
  details.append(node('summary','',(incoming?'如何製備':'可進行的反應')+' · '+label(current)+'  '+rows.length));
  const grid=node('div','rx-grid');
  rows.forEach(r=>grid.append(card(r,incoming)));
  details.append(grid);host.append(details);
 }
 if(!src.length&&!out.length)host.append(node('p','rx-caption','此物質尚無收錄反應。可從全部反應選擇其他物質。'));
 host.closest('.studio-page')?.scrollTo(0,0);
}
function modalPage(title){
 window.ReactionExplorer.pause();
 modal.onclose=modal.oncancel=null;
 modal.className='rx-atlas';modal.setAttribute('aria-label',title);modal.replaceChildren();
 const head=node('div','rx-row rx-head');
 head.append(node('strong','',title),closeButton('關閉',()=>modal.close()));
 modal.append(head);
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
}
function catalog(term='',category='所有類別'){
 if(typeof term!=='string')term='';
 modalPage('反應總覽');
 const q=node('input','');q.placeholder='搜尋物質、化學式、反應或現象';q.type='search';q.setAttribute('aria-label',q.placeholder);
 const select=node('select','');select.setAttribute('aria-label','反應分類');
 for(const g of ['所有類別',...new Set(records.map(r=>r.group))])select.add(new Option(g,g));
 const area=node('div','rx-grid'), count=node('small','rx-count');
 count.setAttribute('role','status');
 const index=records.map(r=>[r,fold([r.group,r.title,r.bromine?'溴水 不飽和鍵檢驗 Br2 CCl4':'',r.change,r.condition,equation(r),...[...r.left,...r.right].flatMap(x=>[x.id,label(x.id),models.get(x.id)?.model.fullKey])].join('｜'))]);
 const draw=()=>{
   area.replaceChildren();
   const terms=q.value.trim().split(/\s+/).map(fold);
   for(const [r,words] of index){
    if(select.selectedIndex&&r.group!==select.value)continue;
    if(!terms.every(term=>words.includes(term)))continue;
    const b=button('',()=>{
      const offset=modal.scrollTop,term=q.value,category=select.value;
      detail(r,()=>{
        if(!q.isConnected)catalog(term,category);
        else if(!modal.open)modal.showModal();
        modal.scrollTop=offset;
        if(b.isConnected)b.focus({preventScroll:true});
      },true);
    },'rx-card');
    b.append(node('strong','',r.title),node('span','',equation(r)),node('small','',r.group));area.append(b);
   }
   count.textContent=area.children.length+' 個反應';
   if(!area.children.length)area.append(node('p','rx-caption','沒有相符的反應，請換個關鍵字或類別。'),
     button('清除篩選',()=>{q.value='';select.selectedIndex=0;draw();q.focus()}));
 };
 const filters=node('div','rx-row rx-filters');
 q.value=term;select.value=category;
 filters.append(q,select);modal.firstChild.append(filters);modal.append(count,area);
 q.oninput=select.onchange=()=>{modal.scrollTop=0;draw()};draw();
}
const pairView=node('div','rx-duo');
document.getElementById('viewport').append(pairView);
function clearPair(){pairView.replaceChildren()}
function showPair(items,product){
 clearPair();
 pairView.dataset.phase=product?'生成物':'反應物';
 for(const [i,item] of items.entries()){
   if(i)pairView.append(node('span','rx-join','＋'));
   const {id,n}=item,model=models.get(id)?.model;
   const card=button('',()=>visit(id),'rx-particle');
   pairView.append(card);
   card.append(node('strong','',label(id)),node('span','',(n>1?n+' × ':'')+displayFormula(id)));
   if(!model){
     card.append(node('small','','尚無立體模型'));
     continue;
   }
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
   const root=document.createElementNS(svg.namespaceURI,'g');
   svg.append(root);card.prepend(svg);
   const objects=processAtomsData(model.atomsRaw,model.bondsRaw,model.center);
   const molecule={...model,renderObjects:model.isIonic?objects.filter(o=>o.type!=='electron'):objects,bonds3D:model.bondsRaw};
   let matrix=[1,0,0,0,1,0,0,0,1],drag,frame;
   // Draw with the same camera and ball-and-stick renderer, restoring the single view immediately.
   function paint(dx=0,dy=0){
     const saved=[sceneRoot,currentMolecule,currentMatrix,scale,panOffset,customFaces];
     try{
       sceneRoot=root;currentMolecule=molecule;currentMatrix=matrix;
       scale=1;panOffset={x:0,y:0};customFaces=[];
       applyRotation(dx,dy,0);matrix=currentMatrix;
       renderScene();
       const prefix='rx'+i+'-';
       for(const def of root.querySelectorAll('[id]'))def.id=prefix+def.id;
       for(const el of root.querySelectorAll('[fill^="url("],[stroke^="url("],[filter^="url("]')){
         for(const key of ['fill','stroke','filter']){
           const value=el.getAttribute(key);
           if(value?.startsWith('url(#')&&!value.includes('soft-glow'))el.setAttribute(key,value.replace('url(#','url(#'+prefix));
         }
       }
       if(!svg.hasAttribute('viewBox')){
         const radius=Math.max(...objects.filter(o=>o.type==='atom').map(o=>Math.hypot(o.x,o.y,o.z)+o.r))+14;
         svg.setAttribute('viewBox',[-radius,-radius,2*radius,2*radius].join(' '));
       }
     }finally{
       [sceneRoot,currentMolecule,currentMatrix,scale,panOffset,customFaces]=saved;
     }
   }
   paint(.28,-.22);
   let vx=0,vy=0;
   function coast(){
     if(!card.isConnected||card.offsetWidth===0||Math.hypot(vx,vy)<.00001)return;
     paint(vx*=.96,vy*=.96);
     frame=requestAnimationFrame(coast);
   }
   card.onpointerdown=e=>{
     if(!e.isPrimary)return;
     cancelAnimationFrame(frame);
     card.setPointerCapture(e.pointerId);
     drag={x:e.clientX,y:e.clientY,moved:false};
   };
   card.onpointermove=e=>{
     if(!drag||!card.hasPointerCapture(e.pointerId))return;
     const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
     if(!drag.moved&&Math.hypot(dx,dy)<4)return;
     const sensitivity=e.pointerType==='touch'?.004:.005;
     drag={x:e.clientX,y:e.clientY,moved:true,time:performance.now()};
     vx=dx*sensitivity;vy=-dy*sensitivity;
     paint(vx,vy);
   };
   card.onpointerup=e=>{
     if(e.isPrimary&&drag?.moved&&performance.now()-drag.time<75)frame=requestAnimationFrame(coast);
   };
   card.onclick=e=>{if(!e.detail||!drag?.moved)visit(id)};
 }
}
for(const t of ['touchstart','touchmove','touchend','mousedown','mouseup','mousemove','click','wheel']){
 pairView.addEventListener(t,e=>e.stopPropagation());
}
function detail(r,back,fromCatalog=false){
 const page=host.closest('.studio-page');
 if(page&&!panel){
  const source=embedded?(modal.open?'catalog':'atlas'):!back?'rx':modal.classList.contains('rx-map')?'atlas':'catalog';
  if(embedded){embedded.removeAttribute('open');host.hidden=false}
  panel={source,back,id:current,nodes:[...host.childNodes],page,offset:page.scrollTop,
   dialog:[...modal.childNodes],style:modal.className,title:modal.getAttribute('aria-label'),
   cancel:modal.oncancel,close:modal.onclose,scroll:modal.scrollTop};
  highlight(source);
 }
 if(modal.open)modal.close();
 if(!panel&&!involves(r.left,current)&&!involves(r.right,current))visit(r.left[0].id);
 stop();clearPair();host.replaceChildren();
 const row=node('div','rx-row');
 row.append(button('‹ 反應清單',()=>visit(current,false)));
 if(back)row.append(button(fromCatalog?'返回全部反應':'返回地圖',back));
 else if(!host.closest('.studio-page'))row.append(button('反應地圖',()=>atlas(current)),button('全部反應',catalog));
 const heading=node('div','rx-detail-head');
 heading.append(node('h3','',r.title));
 if(panel){
  const close=()=>dismiss(panel.source);
  const x=closeButton('收起反應詳情',close);heading.append(x);
  let start;
  heading.onpointerdown=e=>{if(!x.contains(e.target)){start=e.clientY;heading.setPointerCapture(e.pointerId)}};
  heading.onpointercancel=()=>start=undefined;
  heading.onpointerup=e=>{if(e.clientY-start>48&&page.scrollTop===0)close();start=undefined};
 }
 host.append(heading,node('div','rx-eq',equation(r)),node('p','rx-caption',r.condition));
 if(!panel)host.append(row);
 const options=edges.filter(x=>x.left[0].id===r.left[0].id&&x.condition!==r.condition&&
   (x.left[1]?.id===r.left[1]?.id||x.title===r.title));
 if(options.length){
   const more=node('details','');more.append(node('summary','','比較其他反應條件'));
   options.forEach(x=>more.append(card(x)));host.append(more);
 }
 const stage=node('div','rx-stage'),controls=node('div','rx-row');
 const status=node('small','');
 controls.classList.add('rx-player');
 heading.after(controls);
 host.append(stage);
 const scene=document.getElementById('scene-root');
 const reduced=()=>document.body.classList.contains('studio-still')||matchMedia('(prefers-reduced-motion: reduce)').matches;
 const targets=[r.left[0].id,r.right[0].id];
 const sides=[r.left,r.right].map(side=>side.filter(t=>substances.includes(t.id)&&!['CO','CO2'].includes(t.id)));
 const fades=targets.every(id=>models.has(id));
 let elapsed=0,shown=-1,step=-1,last=0;
 const play=button('暫停',()=>running?pause():start(),'rx-gold');
 const prev=button('上一步',()=>seek(step===2?750:0));
 const next=button('下一步',()=>seek(step===0?750:3000));
 controls.append(prev,play,next,status);
 const explanation=(r.reverse?'原式正向說明｜':'')+r.change;
 function render(){
   const product=elapsed>=1500;
   const index=Number(product);
   if(shown!==index){
     clearPair();
     if(models.has(targets[index]))showModel(targets[index]);
     if(sides[index].length===2)showPair(sides[index],product);
     else if(!models.has(targets[index])){
       // Keep an unrelated molecule out of the experiment when a 3D asset is unavailable.
       pairView.dataset.phase=product?'生成物':'反應物';
       const summary=node('div','rx-formula-summary');
       summary.append(node('strong','',side(product?r.right:r.left)),node('small','','化學式示意'));
       pairView.append(summary);
     }
     shown=index;
   }
   const phase=product?2:elapsed>=750?1:0;
   if(step!==phase){
     step=phase;
     status.textContent=['反應物','變化','生成物'][step];
     stage.replaceChildren(node('small','',['01　反應物','02　反應中心與變化','03　生成物'][step]));
     if(step===1){
       const pair=node('div','rx-row');
       pair.append(node('span','rx-old',side(r.left)),node('span','','→'),node('span','rx-new',side(r.right)));
       stage.append(pair);
     }else{
       const pair=sides[index].length===2;
       for(const {id,n} of product?r.right:r.left){
         stage.append(button((n>1?n+' × ':'')+(names[id]?label(id)+' · ':'')+displayFormula(id)+' ↗',()=>visit(id),'rx-chip'));
       }
       if(pair)stage.append(node('small','','拖曳可分別旋轉，點選可單獨查看。'));
       else stage.append(node('small','',models.has(targets[index])?'模型顯示'+label(targets[index])+'，點選物質繼續探索。':'此物質暫無立體模型，點選物質可查看相關反應。'));
     }
   }
   play.textContent=running?'暫停':elapsed===3000?'重播':elapsed?'繼續':'開始反應';
   prev.disabled=elapsed===0;
   next.disabled=elapsed===3000;
 }
 function frame(now){
   elapsed=Math.min(3000,elapsed+now-last);
   last=now;
   if(elapsed===3000){stop();render();return}
   if(fades&&!reduced()){
     const fade=Math.pow(1-Math.abs(elapsed-1500)/1500,2);
     scene.style.opacity=String(1-fade);
     scene.style.filter='blur('+(8*fade)+'px)';
   }
   render();
   running=requestAnimationFrame(frame);
 }
 function pause(){stop();render()}
 function seek(ms){stop();elapsed=ms;render()}
 function start(){
   if(elapsed===3000)elapsed=0;
   last=performance.now();
   running=requestAnimationFrame(frame);
   render();
 }
 render();
 host.append(node('p','',explanation));
 if(r.bromine){
   const box=node('div','rx-stage'),tabs=node('div','rx-row'),info=node('p','');
   const drawTest=water=>{
     Array.from(tabs.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===Number(water))));
     info.textContent=water?'溴水的橙褐色逐漸褪去。水也可能參與反應，'+(r.bromine==='alkene'?'烯烴可形成溴醇。':'此處只比較褪色現象。')+'上方結構與反應式示範非水加成。':'溴的四氯化碳溶液逐漸褪色。上方反應式與模型對應此條件。';
   };
   tabs.append(button('Br₂／CCl₄',()=>drawTest(false)),button('溴水',()=>drawTest(true)));
   box.append(node('strong','','不飽和鍵檢驗'),tabs,info,node('small','','在烴類比較中觀察溴被消耗。其他物質也可能使溴褪色。'));
   drawTest(false);host.append(box);
 }
 const extras=node('div','rx-row');
 if(r.reversible)extras.append(button('切換方向',()=>detail(edges.find(x=>x.left===r.right&&x.right===r.left),back,fromCatalog)));
 extras.append(button('結構比較',()=>compare(r)),button('探索 '+label(r.right[0].id),()=>visit(r.right[0].id),'rx-gold'));
 if(!r.unit && [...r.left,...r.right].every(x=>/^[A-Za-z0-9()+^\-]+$/.test(x.id))){
   const raw=side=>side.map(x=>x.id).join(' + ');
   extras.append(button('反應式配平',()=>window.rxInsert(raw(r.left)+' → '+raw(r.right))));
 }
 if(scenes[r.title])extras.append(button('平衡實驗室',()=>{window.ReactionExplorer.pause();EquilibriumLab.open(scenes[r.title])}));
 if(r.title==='水的電解')extras.append(button('電解實驗',()=>ElectroLab.open('&experiment=water')));
 if(r.salt)extras.append(button('沉澱實驗',()=>PrecipitationLab.open('&solid='+encodeURIComponent(r.right[0].id))));
 if(groups.has(r.group)){
   const assays={C2H4:['br2','乙烯'],C2H2:['alkyne','乙炔'],C6H5OH:['fecl3','苯酚'],CH3CHO:['tollens','乙醛'],C2H5OH:['na','乙醇']};
   const target=assays[targets[0]]||assays[targets[1]];
   extras.append(button(target?'檢驗'+target[1]:'官能基檢驗',()=>OrganicLab.open(...(target||[]))));
 }
 host.append(extras);
 if(r.salt){
  const a=r.left[0].id,b=side(r.left.slice(1)),m=r.m===1?'':r.m,solid=side(r.right);
  const spec=m+'Na⁺ + '+m+'NO₃⁻';
  const lines=['完整反應式｜'+formula(r.salt)+' + '+(r.left[1].n===1?'':r.left[1].n)+formula(r.base)+' → '+solid+'↓ + '+m+'NaNO₃','完整離子式｜'+formula(a)+' + '+b+' + '+spec+' → '+solid+'↓ + '+spec,'淨離子式｜'+equation(r)+'↓'];
  const box=node('div','rx-eq',lines[0]),tabs=node('div','rx-row');
  ['完整式','離子式','淨離子式'].forEach((s,i)=>tabs.append(button(s,()=>{box.textContent=lines[i]})));
  host.append(tabs,box);
 }
 if(r.redox){
  const [a,,x]=r.redox;
  host.append(node('div','rx-eq','氧化　'+a+' → '+formula(r.right[1].id)+' + '+x+'e⁻'),node('div','rx-eq','還原　'+side(r.left.slice(1))+' + '+x+'e⁻ → '+side(r.right.slice(0,1))));
 }
 if(r.unit){
  const slider=node('input','');slider.type='range';slider.min=1;slider.max=8;slider.value=3;slider.setAttribute('aria-label','重複單元數');
  const chain=node('div','rx-eq'),polymer=models.get(targets[1])?.model;
  slider.value=polymer?.repeatCount||3;
  slider.oninput=()=>{
    chain.textContent=slider.value+' 個單元　–'+Array(+slider.value).fill(r.unit).join('–')+'–';
    if(!polymer?.repeatModel||polymer.repeatCount===+slider.value)return;
    polymer.repeatCount=+slider.value;
    if(shown===1)showModel(targets[1]);
  };
  host.append(slider,chain);slider.oninput();
 }
 host.closest('.studio-page')?.scrollTo(0,0);
 if(!document.body.classList.contains('studio-mobile'))host.scrollIntoView({block:'nearest'});
}

function compare(r){
 modalPage('結構變化');
 modal.append(node('div','rx-eq',equation(r)));
 const grid=node('div','rx-grid');modal.append(grid);
 drawStructures(grid,[r.left[0].id,r.right[0].id]);
 modal.append(node('p','rx-caption','以主要物質各一個粒子比較。珊瑚虛線與青綠實線標示數量減少、增加的鍵型，位置為投影示意。'),node('p','',(r.reverse?'原式正向說明｜':'')+r.change));
}
function drawStructures(grid,ids){
 const counts=id=>{
  const result={};const m=models.get(id)?.model;
  for(const [a,b,type] of m?.bondsRaw||[]){
   const k=[m.atomsRaw[a].elem,m.atomsRaw[b].elem].sort().join(String(type).includes('double')?'=':String(type).includes('triple')?'≡':'–');
   result[k]=(result[k]||0)+1;
  }
  return result;
 };
 const sets=ids.map(counts);
 ids.forEach((id,i)=>{
  const box=node('div','rx-stage');grid.append(box);
  box.append(node('small','',i?'主要產物':'起始物'),node('strong','',label(id)));
  const m=models.get(id)?.model;
  if(m?.bondsRaw&&m.atomsRaw.length<=50&&!m.bondsRaw.some(b=>String(b[2]).includes('ionic'))){
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
   box.append(svg);
   const pts=m.atomsRaw.map(a=>[a.x+.36*(a.z||0),-a.y+.22*(a.z||0)]);
   const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
   svg.setAttribute('viewBox',[Math.min(...xs)-24,Math.min(...ys)-24,Math.max(...xs)-Math.min(...xs)+48,Math.max(...ys)-Math.min(...ys)+48].join(' '));
   svg.style.width='100%';svg.style.height='155px';
   const put=(tag,attrs,t='')=>{const n=document.createElementNS(svg.namespaceURI,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);n.textContent=t;svg.append(n)};
   for(const [a,b,type] of m.bondsRaw){
    const [x,y]=pts[a],[u,v]=pts[b],angle=Math.atan2(v-y,u-x);
    const k=[m.atomsRaw[a].elem,m.atomsRaw[b].elem].sort().join(String(type).includes('double')?'=':String(type).includes('triple')?'≡':'–');
    const mark=models.has(ids[1-i])&&sets[i][k]>(sets[1-i][k]||0);
    for(const d of String(type).includes('double')?[-3,3]:String(type).includes('triple')?[-5,0,5]:[0]){
     const dx=d*Math.sin(angle),dy=-d*Math.cos(angle);
     put('line',{x1:x+dx,y1:y+dy,x2:u+dx,y2:v+dy,stroke:mark?(i?'#89d7bf':'#f2a08c'):'#aba296','stroke-width':3,'stroke-dasharray':mark&&!i?'6 3':'none'});
    }
   }
   pts.forEach(([x,y],j)=>{put('circle',{cx:x,cy:y,r:13,fill:'#302921',stroke:'#aa8857'});put('text',{x,y:y+5,fill:'#fff2dc','text-anchor':'middle','font-size':14},m.atomsRaw[j].elem)});
   box.append(node('small','',Object.entries(sets[i]).map(([k,n])=>k+' × '+n).join('　')));
  }else box.append(node('div','rx-eq',formula(id)));
  box.append(button(models.has(id)?'看立體模型':'查看反應',()=>{if(modal.open)modal.close();visit(id)}));
 });

}
// Keep reagents in the equation, but only traverse principal transformations.
const links=[],productsByReaction=new Map();
for(const r of edges){
 const multi=r.title.includes('酯化')||r.title.startsWith('油脂')||r.unit||['鹼性水解','蔗糖水解','乳糖水解','乙基化','烷基化'].includes(r.title);
 const main=side=>multi?side.filter(x=>!['H2O','NaOH','HCl'].includes(x.id)):side.slice(0,1);
 const products=main(r.right).map(x=>x.id);
 productsByReaction.set(r.right,products);
 if(!onMap(r))continue;
 for(const a of main(r.left))for(const to of products)links.push({from:a.id,to,r});

}
const substances=[...new Set(links.flatMap(l=>[l.from,l.to]))];
const adjacency=new Map(substances.map(x=>[x,[]]));
for(const link of links)adjacency.get(link.from).push(link);
const outgoing=id=>adjacency.get(id)||[];
const branches=id=>outgoing(id).filter(l=>l.to===productsByReaction.get(l.r.right)[0]);
function findPath(from,to){
 const queue=[[from,[]]],seen=new Set([from]);
 for(const [here,path] of queue){
   if(here===to)return path;
   for(const link of outgoing(here)){
     if(seen.has(link.to)||link.to!==to&&['CO2','CO'].includes(link.to))continue;
     seen.add(link.to);queue.push([link.to,[...path,link]]);
   }
 }
 return null;
}
function atlas(id,modal=mainDialog){
 const inline=modal===embedded;
 if(inline){
  modal.className='rx-atlas rx-map rx-inline';
  modal.setAttribute('open','');
  const h=node('div','rx-row rx-head');
  h.append(node('strong',''));
  modal.replaceChildren(h);
 }else modalPage('反應地圖');
 modal.classList.add('rx-map');
 let defaultCenter='C2H5OH',overviewFocus;
 if(!substances.includes(id))id='';
 const preview=x=>{
   if(!x)return;
   if(inline)current=x;
   if(!inline&&modal.classList.contains('rx-full'))return;
   const ref=models.get(x);
   modal.classList.toggle('rx-no-model',!ref);
   if(ref&&(ref.key!==currentKey||(ref.variant||'')!==(currentVariantKey||'')))showModel(x);
 };
 const head=modal.firstChild,full=button('全螢幕',()=>{
   const expanded=modal.classList.toggle('rx-full');
   if(inline){
     modal.close();
     if(expanded)modal.showModal();else modal.setAttribute('open','');
   }
   full.textContent=expanded?'縮回':'全螢幕';
   full.setAttribute('aria-pressed',expanded);
   if(!expanded)preview(mode===2?selected:id);
 });
 full.setAttribute('aria-pressed','false');
 if(inline)head.append(full);else head.insertBefore(full,head.lastChild);
 const modes=node('div','rx-row'),row=node('div','rx-row'),from=node('select',''),to=node('select','');
 const view=node('div','rx-pan'),canvas=node('div','rx-canvas'),toolbar=node('div','rx-row');
 const note=node('small',''),history=[],points=new Map();
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 const text=x=>label(x)+(names[x]?' · '+displayFormula(x):'');
 for(const s of [from,to]){
   s.setAttribute('aria-label',s===from?'中心物質或起點':'終點');
   for(const x of substances)s.add(new Option(text(x),x));
 }
 if(!id){
   const prompt=new Option('此物質未收錄 · 選擇物質','');
   prompt.disabled=true;
   from.add(prompt,0);
 }
 let mode=id?0:1,scale=1,cx=0,cy=0,bounds,focus,selected;
 const direction=node('select','rx-direction');
 direction.setAttribute('aria-label','反應方向');
 ['全部方向','如何製備','可進行反應'].forEach((t,i)=>direction.add(new Option(t,i)));
 direction.onchange=draw;
 const back=button('‹ 上一個',()=>{id=history.pop();preview(id);draw()});
 const find=button('找路徑',()=>draw());
 const swap=button('⇄',()=>{const origin=id;to.value&&choose(to.value);to.value=origin;draw()});
 swap.title='交換起點與終點';swap.setAttribute('aria-label',swap.title);
 const itinerary=node('div','rx-itinerary');
 const pathStep=node('span','');pathStep.setAttribute('role','status');
 const stepBack=button('‹',()=>stepAlong(-1)),stepNext=button('›',()=>stepAlong(1));
 stepBack.setAttribute('aria-label','路徑上一步');stepNext.setAttribute('aria-label','路徑下一步');
 itinerary.append(stepBack,pathStep,stepNext);
 itinerary.hidden=true;
 let route=[],position=0;
 function stepAlong(offset){
   position=Math.max(0,Math.min(position+offset,route.length));
   const item=route[position-1];
   selected=item?.to||id;
   preview(selected);focus=points.get(selected);
   for(const el of canvas.querySelectorAll('[data-id]'))el.classList.toggle('rx-center',el.dataset.id===selected);
   stepBack.disabled=!position;stepNext.disabled=position===route.length;
   pathStep.textContent=position+' / '+route.length+'　'+(item?item.r.title+' → ':'起點　')+label(selected);
   if(offset){scale=Math.max(.72,scale);center()}
 }
 const locate=button('',()=>searchMap());
 locate.append(studioIcon('search'));
 locate.title='搜尋地圖物質';locate.setAttribute('aria-label',locate.title);
 function searchMap(){
   const picker=node('dialog','rx-atlas rx-lookup');
   const field=node('input','');field.type='search';field.placeholder='搜尋名稱、化學式或英文';
   field.setAttribute('aria-label',field.placeholder);
   const h=node('div','rx-row rx-head'),grid=node('div','rx-grid');
   const target=node('select','');target.setAttribute('aria-label','套用位置');
   for(const t of mode===2?['起點','終點']:['中心物質'])target.add(new Option(t));
   h.append(field,target,closeButton('關閉搜尋',()=>picker.close()));
   picker.append(h,grid);
   function filter(){
     const q=fold(field.value);
     grid.replaceChildren();
     const choices=substances.map(x=>[x,[x,label(x),displayFormula(x),...(models.get(x)?.model.fullKey||'').split('|')].map(fold)])
       .filter(([,words])=>words.some(w=>w.includes(q))).sort((a,b)=>Number(b[1].includes(q))-Number(a[1].includes(q)));
     for(const [x] of choices){
       const b=button(text(x),()=>{
         picker.close();
         if(target.selectedIndex===1){to.value=x;draw()}else choose(x);
       },'rx-card');
       grid.append(b);
     }
     if(!grid.children.length)grid.textContent='找不到物質，請試試乙醇或 C2H5OH。';
   }
   field.oninput=filter;
   field.onkeydown=e=>{if(!e.isComposing&&e.key==='Enter')grid.firstElementChild?.click()};
   picker.onclose=()=>{picker.remove();locate.focus({preventScroll:true})};
   filter();document.body.append(picker);picker.showModal();field.focus();
 }
 const tabs=['中心物質','全圖','路徑'].map((t,i)=>button(t,()=>{
   if(mode===i)return;
   if(!id&&i!==1){from.remove(0);id=defaultCenter;preview(id)}
   if(mode===2&&selected!==id)preview(id);
   mode=i;
   if(i===2)to.value=['CH3COOC2H5','CH3COOH',...outgoing(id).map(l=>l.to)].find(x=>x!==id&&findPath(id,x))||id;
   draw();
 }));
 modes.append(organicButton(),...tabs);
 head.firstChild.replaceWith(modes);
 modal.setAttribute('aria-label','反應地圖');
 from.onchange=()=>choose(from.value);
 to.onchange=()=>draw();
 toolbar.append(button('−',()=>zoom(scale/1.25)),button('置中',center),button('＋',()=>zoom(scale*1.25)),button('適應全圖',fit),
   button('開啟物質',()=>{modal.close();visit(mode===2?selected:id)},'rx-gold'));
 view.append(canvas);modal.append(row,view,itinerary,toolbar,note,node('small','rx-missing','此物質暫無模型，上方保留原結構。'));
 function choose(x){
   if(id!==x){if(id)history.push(id);else from.remove(0);id=x;preview(id)}
   if(mode===1){
     if(!inline)toolbar.lastChild.disabled=false;
     if(scale<.6)scale=1;
     from.value=id;
     for(const b of canvas.querySelectorAll('[data-id]'))b.classList.toggle('rx-center',b.dataset.id===id);
     focus=points.get(id);center();
   }else draw();
 }
 function place(t,x,y,fn,cls,width){
   const b=button(t,fn,cls);
   b.onfocus=()=>{if(b.matches(':focus-visible')){cx=x;cy=y;scale=Math.max(.8,scale);apply()}};
   Object.assign(b.style,{left:x+'px',top:y+'px',width:width+'px'});
   canvas.append(b);
   bounds.left=Math.min(bounds.left,x-width/2);bounds.right=Math.max(bounds.right,x+width/2);
   bounds.top=Math.min(bounds.top,y-46);bounds.bottom=Math.max(bounds.bottom,y+46);
   return b;
 }
 function molecule(x,a,b,primary=true){
   const el=place(label(x),a,b,()=>{
     if(mode===2){
       const index=route.findIndex(l=>l.to===x);
       if(index>=0||x===id){position=index+1;stepAlong(0)}
       else {selected=x;preview(x);pathStep.textContent='共同產物　'+label(x)}
       focus=[a,b];note.textContent=text(x);
       for(const b of canvas.querySelectorAll('[data-id]'))b.classList.toggle('rx-center',b.dataset.id===x);
       center();
     }
     else choose(x);
   },'rx-node'+(x===id?' rx-center':''),132);
   el.dataset.id=x;
   if(names[x])el.append(node('span','',displayFormula(x)));
   if(primary||!points.has(x))points.set(x,[a,b]);
 }
 function reaction({r},x,y,arrow){
   const title=r.title==='油脂水解'&&r.reverse?'酯化':r.title.includes('酯化')?(r.reverse?'水解':'酯化'):r.title+(r.reverse?'（逆）':'');
   const b=place(title,x,y,()=>{
     if(inline){
       if(modal.classList.contains('rx-full'))full.click();
       detail(r);return;
     }
     restore();detail(r,()=>{
     window.ReactionExplorer.pause();
     if(view.isConnected){openMap();apply()}else atlas(id);
   })},'rx-edge',120);
   b.title=equation(r);
   b.setAttribute('aria-label',title+' '+equation(r));
   b.dataset.direction=arrow;
   b.append(node('small','',r.condition));
 }
 function wire(d,incoming=false){
   const path=document.createElementNS(svg.namespaceURI,'path');
   if(incoming)path.setAttribute('stroke','#76bcb6');
   path.setAttribute('d',d);svg.append(path);
 }
 // A single horizontal run carries the reaction label and arrowhead.
 function connect(l,x,y,end,row){
   const sign=Math.sign(end-x),turn=x+sign*90;
   wire('M'+x+' '+y+' H'+turn+' V'+row+' H'+end);
   reaction(l,(turn+end-sign*66)/2,row,sign>0?'→':'←');
 }
 function pair(ids,x,y,sign){
   const other=x+sign*162;
   molecule(ids[0],x,y,false);
   molecule(ids[1],other,y,false);
   const plus=node('span','rx-plus','＋');
   Object.assign(plus.style,{left:(x+other)/2+'px',top:y+'px'});
   canvas.append(plus);
 }
 function drawCenter(){
   molecule(id,0,0);
   // Always read from reactants on the left to products on the right.
   const sources=direction.value==='2'?[]:links.filter(l=>l.to===id),products=direction.value==='1'?[]:branches(id);
   if(!sources.length&&!products.length){
    note.classList.add('rx-warning');note.textContent='此方向尚無收錄反應';
   }
   for(const [incoming,list] of [[true,sources],[false,products]]){
     list.forEach((l,i)=>{
       const y=(i-(list.length-1)/2)*106;
       if(incoming){
         wire('M-356 '+y+' H-90 V0 H0',true);
         reaction(l,-190,y,'→');
         canvas.lastChild.style.setProperty('--rx-gold','#8ed8d0');
         molecule(l.from,-356,y);
       }else{
         connect(l,0,0,356,y);
         const ids=productsByReaction.get(l.r.right);
         if(ids.length===2)pair(ids,356,y,1);
         else molecule(l.to,356,y);
       }
     });
   }
 }
 // Pack short reaction trees by occupied column, leaving repeated leaves as links.
 function drawAll(){
   const seen=new Set(),trees=[];
   let bestSpan=Infinity;
   function branch(x,depth){
     const primary=!seen.has(x)&&depth<4;
     if(primary)seen.add(x);
     const rows=primary?branches(x).map(l=>{
       const ids=productsByReaction.get(l.r.right);
       // Reserve the next column for the second product. Both link to their own branches.
       const tree=ids.length===2?{ids,low:[0,0],high:[0,0]}:branch(l.to,depth+1);
       return {l,tree};
     }):[];
     const low=[],high=[];
     for(const row of rows){
       const t=row.tree;
       row.y=Math.max(0,...t.low.map((a,i)=>(high[i]??-1)+1-a));
       t.low.forEach((a,i)=>{
         low[i]??=a+row.y;
         high[i]=t.high[i]+row.y;
       });
     }
     const y=rows.length?(rows[0].y+rows.at(-1).y)/2:0;
     for(const row of rows)row.y-=y;
     return {x,primary,rows,low:[0,...low.map(a=>a-y)],high:[0,...high.map(a=>a-y)]};
   }
   for(const x of ['C2H2','C2H4','C2H5OH','C6H6','C3H4','CH4',...substances]){
     if(!seen.has(x)&&outgoing(x).length)trees.push(branch(x,0));
   }
   function paint(t,col,row){
     const a=col*356,b=row*106;
     if(t.ids){pair(t.ids,a,b,1);return}
     molecule(t.x,a,b,t.primary);
     for(const child of t.rows){
       const y=(row+child.y)*106;
       // Frame a complete single-product reaction before a substance is selected.
       if(!id&&!child.tree.ids){
         const span=Math.abs(y-b)+(t.x==='C2H5OH'?0:110);
         if(span<bestSpan){
           bestSpan=span;
           defaultCenter=t.x;
           overviewFocus=[a+178,(b+y)/2];
         }
       }
       connect(child.l,a,b,a+356,y);
       paint(child.tree,col+1,row+child.y);
     }
   }
   const floor=Array(12).fill(0);
   trees.sort((a,b)=>b.low.length-a.low.length);
   for(const t of trees){
     let best=Infinity,start=0;
     for(let col=0;col<=floor.length-t.low.length;col++){
       const y=Math.max(...t.low.map((a,i)=>floor[col+i]-a));
       if(y<best){start=col;best=y}
     }
     paint(t,start,best);
     t.high.forEach((a,i)=>floor[start+i]=best+a+1.2);
   }
 }
 function draw(){
   canvas.replaceChildren(svg);svg.replaceChildren();points.clear();
   bounds={left:Infinity,right:-Infinity,top:Infinity,bottom:-Infinity};
   tabs.forEach((t,i)=>t.setAttribute('aria-pressed',i===mode));
   from.value=id;selected=id;row.replaceChildren(locate,from);itinerary.hidden=true;route=[];position=0;
   if(!inline)toolbar.lastChild.disabled=!id;
   if(!mode)row.append(direction);
   if(!mode&&history.length){back.textContent=inline?'‹':'‹ 上一個';back.setAttribute('aria-label','上一個中心物質');row.append(back)}
   if(inline&&mode!==2)row.append(toolbar);else if(inline)view.append(toolbar);
   note.textContent=['箭頭指向產物，點反應名稱預覽。','點同名物質跳至分支，點反應預覽。','沿主要產物轉換，各步另需相應試劑。'][mode];
   note.classList.remove('rx-warning');
   if(mode===0)drawCenter();
   if(mode===1)drawAll();
   if(mode===2){
     preview(id);
     row.append(swap,to,find);
     const path=findPath(id,to.value);
     molecule(id,0,0);
     route=path||[];itinerary.hidden=!route.length;
     note.classList.toggle('rx-warning',!path?.length);
     if(!path?.length)note.textContent=path?'請選擇不同的終點。':'目前找不到相連的主要轉換路徑。';
     let x=0;
     path?.forEach(l=>{
       connect(l,x,0,x+356,0);
       x+=356;
       const ids=productsByReaction.get(l.r.right);
       if(ids.length===2){
         pair([ids.find(p=>p!==l.to),l.to],x,0,1);
         x+=162;
       }else molecule(l.to,x,0);
     });
     if(route.length)stepAlong(0);
   }
   focus=id?points.get(id):overviewFocus||points.get(defaultCenter);
   scale=Math.min(1,Math.max(.71,view.clientWidth/860));
   if(mode===2){fit();if(scale<.45){scale=.72;center()}}else {
     if(mode===1)scale=Math.min(1,Math.max(.74,view.clientWidth/960));
     if(!id)scale=Math.min(1,Math.max(1,view.clientWidth)/514);
     center();
     if(!mode&&view.clientWidth<620){
       cx=direction.value!=='1'&&branches(id).length?185:-178;
       if(note.classList.contains('rx-warning'))cx=0;
       if(cx===185&&branches(id).some(l=>productsByReaction.get(l.r.right).length===2))cx=259;
       if(!outgoing(id).length&&!links.some(l=>l.to===id))cx=0;
       scale=Math.min(1,Math.max(1,view.clientWidth)/(cx===259?676:510));
       apply();
     }
   }
 }
 let frame=0,box=view.getBoundingClientRect();
 function apply(){
   if(frame)return;
   frame=requestAnimationFrame(()=>{
     frame=0;
     const x=box.width/2-cx*scale,y=box.height/2-cy*scale;
     canvas.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+scale+')';
     canvas.classList.toggle('rx-far',scale<.45);
     canvas.classList.toggle('rx-mid',scale>=.45&&scale<.65);
     canvas.classList.toggle('rx-near',scale>=1.3);
   });
 }
 function center(){[cx,cy]=focus;apply()}
 function fit(){
   const {left,right,top,bottom}=bounds;
   scale=Math.min(1,Math.max(1,view.clientWidth)/(right-left+24),Math.max(1,view.clientHeight)/(bottom-top+24));
   cx=(left+right)/2;cy=(top+bottom)/2;apply();
 }
 function zoom(v,x=0,y=0){
   if(!(scale>0)||!Number.isFinite(v))return;
   const next=Math.min(2.5,Math.max(.015,v));
   cx+=x*(1/scale-1/next);cy+=y*(1/scale-1/next);
   scale=next;apply();
 }
 const fingers=new Map();
 view.tabIndex=0;view.setAttribute('aria-label','反應地圖，方向鍵平移，加減鍵縮放，Home 置中');
 view.onkeydown=e=>{
   if(e.altKey||e.ctrlKey||e.metaKey)return;
   const move=72/scale;
   switch(e.key){
    case 'ArrowLeft':cx-=move;break;
    case 'ArrowRight':cx+=move;break;
    case 'ArrowUp':cy-=move;break;
    case 'ArrowDown':cy+=move;break;
    case '+':case '=':zoom(scale*1.25);break;
    case '-':zoom(scale/1.25);break;
    case 'Home':center();break;
    case '0':fit();break;
    default:return;
   }
   e.preventDefault();apply();
 };
 let moved=false;
 function gesture(){
   const [a,b=a]=fingers.values();
   return [(a.x+b.x)/2,(a.y+b.y)/2,Math.hypot(a.x-b.x,a.y-b.y)];
 }
 view.onpointerdown=e=>{
   if(toolbar.contains(e.target)){moved=false;return}
   box=view.getBoundingClientRect();
   e.target.setPointerCapture(e.pointerId);
   if(!fingers.size){moved=false;modal.classList.add('rx-moving')}
   fingers.set(e.pointerId,e);
   if(fingers.size>1)moved=true;
 };
 view.onpointermove=e=>{
   if(!fingers.has(e.pointerId))return;
   const [x,y,d]=gesture(),prev=fingers.get(e.pointerId);
   if(!moved&&Math.hypot(e.x-prev.x,e.y-prev.y)<5)return;
   if(!moved)view.setPointerCapture(e.pointerId);
   moved=true;
   fingers.set(e.pointerId,e);
   const [u,v,r]=gesture(),rect=box;
   cx-=(u-x)/scale;cy-=(v-y)/scale;
   if(d&&r)zoom(scale*r/d,u-rect.left-rect.width/2,v-rect.top-rect.height/2);else apply();
 };
 view.onpointerup=view.onpointercancel=e=>{
   fingers.delete(e.pointerId);
   if(!fingers.size)modal.classList.remove('rx-moving');
 };
 view.onlostpointercapture=e=>{if(!view.hasPointerCapture(e.pointerId))view.onpointerup(e)};
 view.onpointerleave=e=>{if(e.pointerType==='mouse'&&!e.buttons)view.onpointerup(e)};
 view.addEventListener('click',e=>{if(moved&&e.detail&&!toolbar.contains(e.target))e.stopPropagation()},true);
 view.onwheel=e=>{
   e.preventDefault();
   const rect=view.getBoundingClientRect();
   zoom(scale*Math.exp(-e.deltaY*.002),e.clientX-rect.left-rect.width/2,e.clientY-rect.top-rect.height/2);
 };
 const resize=new ResizeObserver(()=>{box=view.getBoundingClientRect();apply()});
 let restore;
 function openMap(){
   if(!modal.open)modal.showModal();
   resize.observe(view);
   const key=currentKey,variant=currentVariantKey;
   restore=()=>{
     if(currentKey===key&&currentVariantKey===variant)return;
     internal=true;
     try{loadMolecule(key,variant)}finally{internal=false}
   };
   preview(mode===2?selected:id);
 }
 if(inline){
   modal.oncancel=e=>{e.preventDefault();full.click()};
   toolbar.lastChild.remove();toolbar.classList.add('rx-zoom');
   toolbar.firstChild.setAttribute('aria-label','縮小地圖');
   toolbar.children[2].setAttribute('aria-label','放大地圖');
   disposeMap=()=>{resize.disconnect();cancelAnimationFrame(frame);if(modal.open)modal.close()};
   draw();resize.observe(view);return;
 }
 modal.oncancel=()=>restore();
 head.lastChild.onclick=()=>{restore();modal.close()};
 modal.onclose=()=>{if(modal.open&&view.isConnected)return;resize.disconnect();fingers.clear();modal.classList.remove('rx-moving')};
 draw();openMap();
}
window.ReactionExplorer={mount,unmount,selectTab:dismiss,get source(){return panel?.source||'atlas'},pause(){if(running)host.querySelector('.rx-player .rx-gold')?.click()},get mapBusy(){if(embedded?.matches('.rx-moving,.rx-full'))return true;return modal.open?(modal.classList.contains('rx-full')||modal.classList.contains('rx-moving')):pairView.childElementCount>0&&(!document.body.classList.contains('studio-mobile')||document.body.dataset.sheet==='rx')},sync,list,atlas:()=>atlas(current),catalog,models,findPath:(a,b)=>findPath(a,b)?.map(l=>l.r)??null};
sync();
})();
