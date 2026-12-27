// One navigation index for the viewer, including standalone models used by reactions.
(()=>{
 const $=id=>document.getElementById(id);
 const sheet=$('family-sheet'),list=$('family-list'),bar=document.createElement('div');
 const node=(name,cls,text)=>{
   const el=document.createElement(name);
   el.className=cls;
   if(text)el.textContent=text;
   return el;
 };
 function button(label,cls,action){
   const b=node('button',cls);
   b.type='button';b.setAttribute('aria-label',label);b.onclick=action;
   return b;
 }
 const index=new Map();
 const titles={acid:'酸鹼系列',resonance:'共振結構',allotrope:'同素異形體',structure:'晶體結構',polymorph:'晶體結構'};
 const special={'甘胺酸':'酸鹼型態','丙胺酸':'酸鹼型態',C6H12O6:'異構與型態',N2F2:'順反異構',C4H4O4:'順反異構','[Pt(NH3)2Cl2]':'順反異構'};
 const alkenes=['C3H6','C4H8','C5H10'];
 function category(k,type,name,m,formula){
   if(type==='structure')return m.crystal?'晶體堆積':'結構示意';
   if(type==='acid'){
     if(k.endsWith('胺酸'))return name.includes('未解離')?'分子表示法':'由酸性到鹼性';
     if(/ [0-9]*[+-]$/.test(formula))return '相關離子';
     return formula===k?'分子':'相關鹽類';
   }
   if(alkenes.includes(k))return name.includes('環')?'環烷烴':'烯烴';
   switch(k){
     case 'C4H6':case 'C3H4':return name.includes('環')?'環狀烴':name.includes('炔')?'炔烴':'二烯烴';
     case 'C2H6O':case 'C3H8O':case 'C4H10O':return name.includes('醚')?'醚類':'醇類';
     case 'C7H8O':return name.includes('酚')?'酚類':name.includes('醚')?'醚類':'醇類';
     case 'C2H4O2':case 'C3H6O2':case 'C4H8O2':return name.endsWith('酯')?'酯類':'羧酸';
     case 'C3H6O':case 'C4H8O':return name.endsWith('醛')?'醛類':'酮類';
     case 'C2H7N':case 'C3H9N':return name==='三甲胺'?'三級胺':['甲乙胺','二甲胺'].includes(name)?'二級胺':'一級胺';
     case 'C6H12O6':return name.includes('葡萄')?'葡萄糖':name.includes('果糖')?'果糖':'半乳糖';
     case 'C8H10':return name==='乙苯'?'乙苯':'二甲苯';
     case 'C7H16':case 'C6H14':case 'C5H12':return name.startsWith('正')?'直鏈烷':'支鏈烷';
     default:return '';
   }
 }
 // Correct the legacy ethylbenzene variant using the complete reaction geometry.
 const ethyl=MOLECULE_DB.C6H5CH2CH3;
 const aromatic=MOLECULE_DB.C8H10;
 aromatic.variantType='isomer';
 const ethylId=Object.keys(aromatic.variants).find(id=>id.split('|')[1]==='乙苯');
 Object.assign(aromatic.variants[ethylId],{atomsRaw:ethyl.atomsRaw,bondsRaw:ethyl.bondsRaw});
 function addGroup(k,type,entries){
   const sections=new Map();
   for(const item of entries){
     const {key,id,m}=item;
     const [formula,label]=m.fullKey.split('|');
     item.name=m.crystal?m.crystal.name:label||formula;
     item.formula=m.displayFormula||formula;
     const section=category(k,type,item.name,m,formula);
     if(!sections.has(section))sections.set(section,[]);
     sections.get(section).push(item);
   }
   const items=[...sections.values()].flat();
   const group={key:k,title:special[k]||titles[type]||'同分異構物',type,sections,items};
   items.forEach((item,i)=>{
     const ref={group,i};
     index.set(item.key+'|'+(item.id||''),ref);
     const single=item.id?.split('|')[0];
     if(single&&single!==item.key&&MOLECULE_DB[single]&&!MOLECULE_DB[single].variants)index.set(single+'|',ref);
   });
 }
 for(const [key,m] of Object.entries(MOLECULE_DB)){
   const entries=Object.entries(m.variants||{}).map(([id,v])=>({key,id,m:v}));
   if(entries.length>1)addGroup(key,m.variantType,entries);
 }
 index.set('C6H5CH2CH3|',index.get('C8H10|'+ethylId));
 const alcohols=['C2H5OH','CH3OCH3'];
 addGroup('C2H6O','isomer',alcohols.map(key=>({key,id:null,m:MOLECULE_DB[key]})));
 for(const row of SUBSTANCE_LIST)if(alcohols.includes(row.formula))row.tags.push('C2H6O','C₂H₆O');
 MOLECULE_INDEX.C2H6O??={key:'C2H5OH',variant:null};
 let active,switching=false;
 function choose(i){
   const {group}=active;
   if(sheet.open)sheet.close();
   const next=group.items[(i+group.items.length)%group.items.length];
   if(next===group.items[active.i])return;
   switching=true;
   try{loadMolecule(next.key,next.id)}finally{switching=false}
 }
 function open(){
   if(!active||sheet.open)return;
   const {group,i}=active;
   $('family-title').textContent=group.title;
   const caption=$('family-caption');
   caption.innerHTML=group.key.endsWith('胺酸')?group.key:formatFormula(group.key==='OCN-'?'OCN -':group.key);
   caption.append('  ·  '+group.items.length+' 個選項');
   list.replaceChildren();
   for(const [title,items] of group.sections){
     if(title)list.append(node('h3','',title));
     const grid=node('div','family-grid');
     for(const item of items){
       const n=group.items.indexOf(item),selected=n===i;
       const b=button(item.name,'family-option',()=>choose(n));
       b.setAttribute('aria-pressed',selected);
       if(group.type==='resonance'||item.name.length>16)b.classList.add('wide');
       const text=node('span','',item.name);
       if(item.m.resonance)text.append(node('small','',item.m.resonance));
       if(group.type==='acid'&&!group.key.endsWith('胺酸')){
         const formula=node('small','');formula.innerHTML=formatFormula(item.formula);text.append(formula);
       }
       b.append(text);
       if(selected)b.append(node('span','family-check','✓'));
       grid.append(b);
     }
     list.append(grid);
   }
   sheet.showModal();list.scrollTop=0;
   list.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'});
 }
 function launcher(label,cls){
   const b=button(label,cls,open);
   b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-controls',sheet.id);
   return b;
 }
 sheet.querySelector('button').onclick=()=>sheet.close();
 sheet.addEventListener('click',e=>{
   if(e.target!==sheet)return;
   const r=sheet.getBoundingClientRect();
   if(e.clientY<r.top||e.clientX<r.left||e.clientX>r.right||e.clientY>r.bottom)sheet.close();
 });
 const previous=button('上一個結構','family-prev',()=>choose(active.i-1));
 const next=button('下一個結構','family-next',()=>choose(active.i+1));
 const middle=launcher('選擇結構','family-open');
 const label=node('span',''),counter=node('span','family-count');
 previous.append(studioIcon('chevron-right'));next.append(studioIcon('chevron-right'));
 middle.append(label,counter,studioIcon('chevron-down'));
 bar.id='family-bar';bar.hidden=true;bar.setAttribute('role','group');bar.setAttribute('aria-label','結構切換');
 bar.append(previous,middle,next);
 for(const event of ['mousedown','touchstart','touchmove','touchend','wheel','dblclick'])bar.addEventListener(event,e=>e.stopPropagation());
 viewport.append(bar);
 bar.addEventListener('keydown',e=>{
   if(!active||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
   e.preventDefault();e.stopPropagation();
   const {i,group}=active;
   choose(e.key==='Home'?0:e.key==='End'?group.items.length-1:i+(e.key==='ArrowRight'?1:-1));
 });
 const refresh=()=>window.dispatchEvent(new Event('familychange'));
 new ResizeObserver(refresh).observe(bar);
 let diameter=0;
 function sync(key,id){
   active=index.get(key+'|'+(id||''));
   bar.hidden=!active;
   diameter=0;
   if(!active&&!currentMolecule.network){refresh();return}
   for(const atom of currentMolecule.renderObjects){
     if(atom.type!=='atom')continue;
     const r=Math.hypot(atom.x,atom.y,atom.z);
     diameter=Math.max(diameter,2.94*(r+atom.r)/Math.sqrt(Math.max(.25,1-(r/600)**2)));
   }
   refresh();
   if(!active)return;
   const {group,i}=active;
   label.textContent=group.title;
   counter.textContent=(i+1)+' / '+group.items.length;
   middle.setAttribute('aria-label',group.title+'，'+group.items[i].name+'，'+counter.textContent);
 }
 function crystalButton(name){
   const b=launcher('切換晶體結構，'+name,'family-crystal');
   b.append(name,studioIcon('chevron-down'));return b;
 }
 window.familyUI={sync,crystalButton,get networkVisible(){return currentMolecule?.network&&!window.currentOrbitalMode},get diameter(){return diameter},get open(){return sheet.open},get switching(){return switching}};
 if(currentKey)sync(currentKey,currentVariantKey);
})();
