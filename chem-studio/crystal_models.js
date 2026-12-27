// Crystallographic sites in fractions of a conventional cell, plus periodic images.
(()=>{
const half=[.5,.5,.5],zero=[0,0,0],fcc=[zero,[0,.5,.5],[.5,0,.5],[.5,.5,0]];
const plus=(a,b)=>a.map((v,i)=>v+b[i]),shift=(arr,t)=>arr.map(a=>plus(a,t).map(v=>v%1));
const tetra=shift(fcc,[.25,.25,.25]),allT=tetra.concat(shift(fcc,[.75,.75,.75]));
const hex=[zero,[1/3,1/3,.5]],u=.305;
const types={
 SC:['簡單立方',[zero],[],[6]],BCC:['體心立方',[zero,half],[],[8]],FCC:['面心立方',fcc,[],[12]],
 HCP:['六方最密堆積',hex,[],[12]],rock:['岩鹽型',shift(fcc,half),fcc,[6,6]],
 cs:['氯化銫型',[half],[zero],[8,8]],zb:['閃鋅礦型',tetra,fcc,[4,4]],
 fluor:['螢石型',fcc,allT,[8,4]],anti:['反螢石型',allT,fcc,[4,8]],
 wz:['纖鋅礦型',hex,shift(hex,[0,0,.375]),[4,4]],
 rutile:['金紅石型',[zero,half],[[u,u,0],[1-u,1-u,0],[.5-u,.5+u,.5],[.5+u,.5-u,.5]],[6,3]],
 cuprite:['赤銅礦型',tetra,[zero,half],[2,4]]
};
const palette={Fe:'#92a1ae',Mg:'#ccd6df',Ag:'#e0e5ed',Cu:'#e28e5b',Au:'#f8bd47',Al:'#b1bfcc',Zn:'#9bafca',Na:'#ac91f7',Cs:'#89b7fb',Cl:'#69ce89',F:'#9bdfb0',S:'#eac656',O:'#f07869',Br:'#d58a57',I:'#b692e3',Ca:'#76b4ff',K:'#cf99ec',Li:'#ffacb4',Sr:'#82b7de',Ba:'#6db6b9',Ti:'#9cb1be'};
const ionicSize={Rb:152,Ni:69,Sn:69,Mn:53,Na:102,K:138,Li:76,Cs:167,Ag:115,Mg:72,Ca:100,Sr:118,Ba:135,Zn:60,Cu:60,Ti:61,F:133,Cl:181,Br:196,I:220,S:184,O:140};
const norm=a=>Math.hypot(...a),distance=(a,b)=>norm(a.map((v,i)=>v-b[i]));
function cell(type,elements){
 const [name,a,b,cn]=types[type],hexagonal=['HCP','wz'].includes(type),metal=!b.length;
 const side=hexagonal?85:154, height=side*(hexagonal?Math.sqrt(8/3):type==='rutile'?.644:1);
 const xyz=([x,y,z])=>[side*(hexagonal?x+y/2:x-.5),side*(hexagonal?y*Math.sqrt(.75):y-.5),height*(z-.5)];
 const planes=[[0,0,1,height/2],[0,0,-1,height/2]],edges=[];
 const count=hexagonal?6:4;
 const ring=Array.from({length:count},(_,j)=>{
   const t=2*Math.PI*j/count,angle=hexagonal?t+Math.PI/6:t;
   planes.push([Math.cos(angle),Math.sin(angle),0,side*(hexagonal?Math.sqrt(.75):.5)]);
   const r=side*(hexagonal?1:Math.SQRT1_2),s=hexagonal?t:t+Math.PI/4;
   return [r*Math.cos(s),r*Math.sin(s)];
 });
 for(let i=0;i<count;i++){
   const p=ring[i],q=ring[(i+1)%count];
   for(const z of [-height/2,height/2])edges.push([[...p,z],[...q,z]]);
   edges.push([[...p,-height/2],[...p,height/2]]);
 }
 const sites=[],all=[];
 for(const [species,basis] of [a,b].entries())for(const frac of basis)
 for(let x=-2;x<=2;x++)for(let y=-2;y<=2;y++)for(let z=-1;z<=2;z++){
   const p=xyz(plus(frac,[x,y,z])),elem=elements[species];
   const n={p,elem,species,color:palette[elem]||'#b4c8e0'};
   all.push(n);
   const d=planes.map(([i,j,k,w])=>i*p[0]+j*p[1]+k*p[2]-w);
   if(Math.max(...d)<.001){
     const lateral=d.slice(2).filter(v=>Math.abs(v)<.001).length;
     n.share=(Math.abs(Math.abs(p[2])-height/2)<.001?2:1)*(lateral===2&&hexagonal?3:2**lateral);
     n.index=sites.length;sites.push(n);
   }
 }
 for(const n of sites){
   n.near=all.filter(v=>v!==n&&(metal||v.elem!==n.elem)).sort((l,r)=>distance(l.p,n.p)-distance(r.p,n.p)).slice(0,cn[n.species]);
 }
 const contact=distance(sites[0].p,sites[0].near[0].p);
 const radii=elements.map((el,s)=>{
   const ref=sites.find(n=>n.species===s);
   return Math.min(contact*(metal?.5:ionicSize[el]/(ionicSize[elements[0]]+ionicSize[elements[1]])),
     ...all.filter(n=>n.species===s&&n!==ref).map(n=>distance(n.p,ref.p)/2));
 });
 for(const n of all){
   n.radius=radii[n.species];n.ball=Math.min(n.radius*.85,metal?18:13+10*n.radius/contact);
 }
 const links=sites.flatMap(n=>n.near.filter(v=>v.index>n.index).map(v=>[n.index,v.index,'ionic_thin']));
 return {name,type,metal,elements,sites,cn,links,edges,planes,side,height,hexagonal};
}
function register(key,type,title){
 const els=key.match(/[A-Z][a-z]?/g),c=cell(type,els);
 const charges=c.metal?[0]:type==='anti'?[1,-2]:type==='rutile'&&key.endsWith('O2')?[4,-2]:
   key==='Cu2O'?[1,-2]:key.endsWith('2')?[2,-1]:/[OS]$/.test(key)?[2,-2]:[1,-1];
 c.labels=els.map((e,i)=>e+({'0':'','1':'⁺','2':'²⁺','4':'⁴⁺','-1':'⁻','-2':'²⁻'})[charges[i]]);
 let root=MOLECULE_DB[key];
 if(!root){
   const atoms=[{elem:els[0],x:-38,y:0,z:0},{elem:els[1],x:38,y:0,z:0}];
   if(key.includes('2')){
     const repeated=key.endsWith('2')?1:0;
     atoms[1-repeated].x=0;atoms[repeated].x=-65;atoms.push({...atoms[repeated],x:65});
   }
   addMol(key+'|'+title,'Ionic','離子比例','-','-','-','-',atoms,[],null,'僅表示化學式中的離子比例。');
   root=MOLECULE_DB[key];root.isIonic=true;root.edgeRelation='離子比例示意';
   SUBSTANCE_LIST.push({formula:key,name:title,key,category:'鹽類',tags:[key,title]});
 }
 let model=root;
 if(!c.metal){
   const row=SUBSTANCE_LIST.find(s=>s.formula===key&&!s.key.includes('|Crystal|'));
   title=title||row.name.split(' ')[0];
   if(!root.variants){
     const id='Simple|基本單元';
     root.variants={[id]:{...root,fullKey:key+'|'+title+'（基本單元）'}};
     root.variantType='structure';row.name=title+' (基本單元)';
   }
   const simple=Object.keys(root.variants).find(k=>k.startsWith('Simple|'));
   const unit=root.variants[simple];
   unit.isIonic=true;
   for(const a of unit.atomsRaw){
     a.ionCharge=charges[els.indexOf(a.elem)];
     a.atomLabel=c.labels[els.indexOf(a.elem)];
   }
   unit.fullKey=key+'|'+title+'（'+(key==='MnO2'?'局部配位':'基本單元')+'）';
   unit.edgeRelation??='離子組成示意';
   Object.assign(row,{modelKey:key,variantKey:simple});
   const existing=Object.keys(root.variants).find(k=>k.startsWith('Crystal|'));
   const id=type!=='wz'&&existing||'Crystal|'+c.name;
   const prev=root.variants[id]||root.variants[simple];
   model=root.variants[id]={...prev,fullKey:key+'|'+title+'（'+c.name+'）',isIonic:true,center:'Ionic',pg:null,
     hybrid:c.name,shape:(ionicSize[els[0]]/ionicSize[els[1]]).toFixed(2)+'（示意）',angle:c.cn.join('：'),
     edgeRelation:({rock:'a = 2(r⁺ + r⁻)',cs:'√3 a = 2(r⁺ + r⁻)',zb:'√3 a = 4(r⁺ + r⁻)',fluor:'√3 a = 4(r⁺ + r⁻)',anti:'√3 a = 4(r⁺ + r⁻)'})[type]||'—',
     desc:(root.variants[id]?.desc||'')+'<br>'+c.name+'。點選任一離子可觀察完整的最近鄰配位，包含相鄰晶胞。半徑為教學示意。'};
   delete model.variants;
   let card=SUBSTANCE_LIST.find(s=>s.key===key+'|'+id);
   if(!card){card={formula:key,name:title+' (晶體堆積)',key:key+'|'+id,category:'離子晶體',tags:[key,title]};SUBSTANCE_LIST.push(card)}
   Object.assign(card,{modelKey:key,variantKey:id,name:title+' (晶體堆積 · '+c.name+')'});
   card.tags.push('離子晶體','晶體','晶格',c.name);
 }
 if(c.metal)SUBSTANCE_LIST.find(s=>s.formula===key).tags.push('金屬晶體','晶格',c.name,type);
 model.crystal=c;
 if(c.metal)model.desc='<strong>'+c.name+'（'+type+'）</strong><br>理想空間利用率 '+model.shape+'，配位數 '+c.cn[0]+'。'+
   ({SC:'沿邊相接。',BCC:'沿體對角線相接。',FCC:'沿面對角線相接。沿最密面逐層觀察 ABCABC 排列。',HCP:'理想六方柱模型。最密層呈 ABAB 排列。'})[type]+
   '點選任一原子可查看跨晶胞的最近鄰。';
 model.formulaCounts=Object.fromEntries([...key.matchAll(/([A-Z][a-z]?)(\d*)/g)].map(([,el,n])=>[el,Number(n||1)]));
 model.atomsRaw=c.sites.map(({p:[x,y,z],elem,ball,near,species})=>({elem,x,y,z,r:ball,lpCount:0,ionCharge:charges[species],isRepresentative:near.every(n=>n.index!=null)}));
 model.bondsRaw=c.links;
 model.extraLines=c.edges.map(([p,q])=>({start:{x:p[0],y:p[1],z:p[2]},end:{x:q[0],y:q[1],z:q[2]}}));
}

const extra={BCC:'Cr V Nb Mo Ta W',FCC:'Ni Pb Pt Rh Pd Ir',HCP:'Co Sc Zr Ru Cd Hf Re Os'};
const mass={Zr:91.224,Nb:92.906,Mo:95.95,Ru:101.07,Rh:102.906,Pd:106.42,Cd:112.414,Hf:178.49,Ta:180.948,W:183.84,Re:186.207,Os:190.23,Ir:192.217};
for(const [type,list] of Object.entries(extra))for(const el of list.split(' ')){
 const d=ELECTRON_DATA.find(r=>r.s===el),name=d.cn;
 ELEMENT_PROPS[el]??={ve:d.iupac,c3d:'#bcc4ce',r3d:22,lp:0,mass:mass[el]};
 const cubic=type!=='HCP',prior=MOLECULE_INDEX[el.toUpperCase()];
 addMol(el+'|'+name,'Metal',types[type][0]+' ('+type+')',type==='BCC'?'68%':'74%',String(types[type][3][0]),d.mp.replace('°C',''),d.bp.replace('°C',''),[],[],null,'常溫晶體的理想堆積示意。');
 if(prior)MOLECULE_INDEX[el.toUpperCase()]=prior;
 Object.assign(MOLECULE_DB[el],{isMetal:true,isIonic:true,edgeRelation:cubic?(type==='BCC'?'√3 a = 4r':'√2 a = 4r'):'a = 2r'});
 SUBSTANCE_LIST.push({formula:el,name,key:el,category:'金屬晶體',tags:[el,name,d.n]});
}
const added={SrF2:'氟化鍶',BaF2:'氟化鋇',Li2O:'氧化鋰',K2S:'硫化鉀',MgF2:'氟化鎂',SnO2:'二氧化錫',NiF2:'氟化鎳',NiO:'氧化鎳',SrO:'氧化鍶',MgS:'硫化鎂',CaS:'硫化鈣',SrS:'硫化鍶',BaS:'硫化鋇'};
for(const [cat,cn] of Object.entries({Li:'鋰',Na:'鈉',K:'鉀',Rb:'銣',Cs:'銫'}))
 for(const [an,anion] of Object.entries({F:'氟',Cl:'氯',Br:'溴',I:'碘'})){
   const k=cat+an;
   register(k,cat==='Cs'&&an!=='F'?'cs':'rock',anion+'化'+cn);
 }
for(const [type,keys] of Object.entries({rock:'MgO CaO SrO BaO AgCl AgBr NiO MgS CaS SrS BaS',zb:'ZnS CuCl',rutile:'TiO2 MgF2 SnO2 NiF2 MnO2',cuprite:'Cu2O',
 fluor:'CaF2 SrF2 BaF2',anti:'Na2O Li2O K2O Na2S K2S',wz:'ZnS ZnO',
 SC:'Po',BCC:'Li Na K Rb Cs Ba Fe '+extra.BCC,FCC:'Ca Sr Cu Ag Au Al '+extra.FCC,HCP:'Be Mg Zn Ti '+extra.HCP}))
 for(const k of keys.split(' '))register(k,type,added[k]);
})();
