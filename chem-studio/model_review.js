// Applied after the legacy and supplemental records, before search and family indexing.
(()=>{
 const db=MOLECULE_DB, variants=k=>Object.values(db[k].variants);
 for(const count of [36,40,50,60,70,80,90,100]){
  const key='C'+count,m=db[key],row=SUBSTANCE_LIST.find(r=>r.formula===key);
  m.orbitalNote=m.hybrid;
  // Fit the entire cage at every orientation without changing bond angles.
  const scale=Math.min(1,130/Math.max(...m.atomsRaw.map(a=>Math.hypot(a.x,a.y,a.z))));
  for(const a of m.atomsRaw)Object.assign(a,{x:a.x*scale,y:a.y*scale,z:a.z*scale,r:14*scale,modelScale:scale});
  if(count===60||count===70)Object.assign(m,{mpLabel:'相變',mp:'減壓下可昇華'});
  const subscript=String(count).replace(/\d/g,d=>'₀₁₂₃₄₅₆₇₈₉'[d]);
  row.tags=[...new Set([...row.tags,'C'+subscript,'Fullerene '+key,'富勒烯'+key,...(count===60?['Buckyball','足球碳']:[])])];
 }
 const alkaliNames={Li:['Lithium'],Na:['Sodium','Natrium'],K:['Potassium','Kalium'],Rb:['Rubidium'],Cs:['Caesium','Cesium']};
 const earthNames={Be:['Beryllium'],Mg:['Magnesium'],Ca:['Calcium'],Sr:['Strontium'],Ba:['Barium']};
 const metalNames={Po:['Polonium','α-釙'],Fe:['Iron','Alpha iron','α鐵'],Cu:['Copper'],Ag:['Silver'],Au:['Gold'],Al:['Aluminium','Aluminum'],Zn:['Zinc'],Ti:['Titanium','α鈦']};
 const chlorineNames={CCl4:['Carbon tetrachloride','Tetrachloromethane','四氯甲烷'],NCl3:['Nitrogen trichloride','Trichloramine','三氯胺'],
  OCl2:['Dichlorine monoxide','Cl2O','一氧化二氯'],SCl2:['Sulfur dichloride','Sulphur dichloride']};
 for(const row of SUBSTANCE_LIST){
  const names=chlorineNames[row.formula];
  if(!Array.isArray(names))continue;
  row.english=names[0];
  row.tags=[...new Set([...row.tags,...names])];
 }
 // Retain the model bond lengths while matching the measured Cl–X–Cl angles.
 for(const [key,angle,mp] of [['OCl2',110.9,'-120.6'],['SCl2',102.7,'-122']]){
  const [center,left,right]=db[key].atomsRaw,half=angle*Math.PI/360;
  const radius=Math.hypot(left.x-center.x,left.y-center.y);
  for(const [atom,sign] of [[left,1],[right,-1]]){
   atom.x=center.x+sign*radius*Math.sin(half);
   atom.y=center.y-radius*Math.cos(half);
  }
  Object.assign(db[key],{angle:angle+'°',mp});
 }
 {
  const [n,...ends]=db.NCl3.atomsRaw,angle=107.8;
  const length=Math.hypot(ends[0].z,ends[0].y-n.y);
  const height=length*Math.sqrt((1+2*Math.cos(angle*Math.PI/180))/3);
  const radius=Math.sqrt(length*length-height*height);
  ends.forEach((a,i)=>{
   const t=i*2*Math.PI/3;
   Object.assign(a,{x:radius*Math.sin(t),y:n.y-height,z:radius*Math.cos(t)});
  });
  db.NCl3.angle=angle+'°';
 }
 Object.assign(db.Po,{massDigits:3,massLabel:'釙-209 莫耳質量'});
 db.Fe.massDigits=3;
 Object.assign(db.Au,{mp:'1064.18',bp:'約 2856 °C'});
 Object.assign(db.Be,{bp:'約 2468 °C'});
 Object.assign(db.Sr,{bp:'約 1377 °C'});
 Object.assign(db.Ba,{bp:'約 1845 °C'});
 for(const row of SUBSTANCE_LIST){
  const earth=earthNames[row.formula],metal=metalNames[row.formula],names=earth||alkaliNames[row.formula]||metal;
  if(!Array.isArray(names)||!db[row.formula]?.isMetal)continue;
  row.english=names[0];
  const family=metal?[]:earth?['鹼土金屬','Alkaline earth metal']:['鹼金屬','Alkali metal'];
  row.tags=[...new Set([...row.tags,...names,...family])];
 }
 {
  const rad=Math.PI/180, m=db.B2H6, d=66*Math.sin(41.9*rad), z=66*Math.cos(41.9*rad);
  const x=d+60*Math.cos(60.5*rad), y=60*Math.sin(60.5*rad);
  Object.assign(m,{hydrogenBridges:true,shape:'兩個 B–H–B 氫橋',hybrid:'三中心二電子鍵',
   angle:'B–H–B 83.8°、橋氫夾角 96.2°、末端氫夾角 121°',initialView:[.2,.75],
   desc:'兩個氫橋各由三個原子共享一對電子。'});
  [[-d,0,0],[d,0,0],[0,0,z],[0,0,-z],[-x,y,0],[-x,-y,0],[x,y,0],[x,-y,0]]
   .forEach(([x,y,z],i)=>Object.assign(m.atomsRaw[i],{x,y,z,lpCount:0,bridgeH:i===2||i===3}));
  for(const b of m.bondsRaw)if(m.atomsRaw[b[1]].bridgeH)b[2]='bridge3c';
  Object.assign(SUBSTANCE_LIST.find(s=>s.key===m.fullKey),{category:'氫化物'});
  const acid=db['B(OH)3'];
  Object.assign(acid,{angle:'O–B–O 120°',initialView:[.1,1.2],mp:'受熱脫水'});
  const row=SUBSTANCE_LIST.find(s=>s.key===acid.fullKey);
  row.tags.push('H3BO3','正硼酸');
  for(let i=0;i<3;i++){
   const o=acid.atomsRaw[[0,2,3][i]], h=acid.atomsRaw[i+4], t=2*Math.PI*i/3;
   Object.assign(o,{x:68.645*Math.cos(t),z:68.645*Math.sin(t)});
   Object.assign(h,{x:o.x+48.415*Math.cos(t+67.54*rad),z:o.z+48.415*Math.sin(t+67.54*rad)});
  }
 }
 // All terminal ligands in these ions are assigned −1. I3− has no distinct ligand element.
 for(const key of ['SiF6 2-','PF6 -','SbF6 -','BF4 -','AlCl4 -','BH4 -','ICl2 -','ICl4 -','I3 -']){
  const m=db[key],n=m.atomsRaw.length-1;
  m.singleIon=true;
  if(key==='I3 -')m.averageOxidation='−1/3';
  else m.ligandChargeBalance=key==='SiF6 2-'?-2:-1;
  if(m.hybrid.includes('d'))m.hybrid=m.orbitalNote=m.hybrid+'（傳統模型）';
  if(key==='BF4 -')m.bondsRaw=[1,2,3,4].map(i=>[0,i,'single']);
  if(n===6){
   m.angle='90°、180°';
   m.initialView=[.78,.61];
  }else if(key==='ICl4 -'){
   m.shape='平面正方形';
   m.angle='90°、180°';
   m.initialView=[.2,1.2];
  }else if(n===2){
   m.initialView=[.34,.28];
   if(key==='I3 -')for(const a of m.atomsRaw){a.x*=.84;a.r=18}
  }else m.initialView=[0,0];
  const row=SUBSTANCE_LIST.find(s=>s.key===m.fullKey);
  const [formula,charge]=key.split(' ');
  row.tags.push(formula+charge,'['+formula+']'+charge);
 }
 {
  const m=db.AlCl3, d=db.Al2Cl6;
  Object.assign(m,{shape:'平面三角形（氣相單體）',hybrid:'sp²',angle:'120°',pg:'D3h',
   mp:'約 193–194 °C（密封）',bp:'常壓約 180 °C 昇華',desc:'氣相單體呈平面三角形，無水固體則具有層狀結構。'});
  m.bondsRaw=[[0,1,'single'],[0,2,'single'],[0,3,'single']];
  m.atomsRaw.slice(1).forEach((a,i)=>{
   const phi=2*Math.PI*i/3;
   Object.assign(a,{x:90*Math.sin(phi),y:90*Math.cos(phi),lpCount:3,r:24});
  });
  db.AlF3.shape='平面三角形（氣相單體）';
  db.AlF3.mp='約 1290 °C（無水物）';
  Object.assign(d,{angle:'約 79°、101°、118°',shape:'共邊雙四面體（氣相）',
   mp:m.mp,bp:m.bp,
   desc:'中央有兩個橋接氯，鋁與末端氯的鍵較短。相變資料對應無水氯化鋁。'});
  const rad=Math.PI/180, bridge=82, end=bridge*206/221;
  const x=bridge*Math.cos(39.5*rad),y=bridge*Math.sin(39.5*rad);
  const t=x+end*Math.cos(59*rad), z=end*Math.sin(59*rad);
  [[x,0,0],[-x,0,0],[0,-y,0],[0,y,0],[t,0,z],[t,0,-z],[-t,0,z],[-t,0,-z]].forEach(
   ([x,y,z],i)=>Object.assign(d.atomsRaw[i],{x,y,z}));
 }
 for(const [key,values] of Object.entries({'CN -':{C:2,N:-3},'O2 2-':{O:-1},'C2 2-':{C:-1}})){
  Object.assign(db[key],{singleIon:true,shape:'雙原子離子',angle:'不適用',ionOxidation:values});
 }
 // Eclipsed ferrocene. Ring centroids and delocalization circles are guides, not atoms.
 {
  const m=db['Fe(C5H5)2'],fe={elem:'Fe',x:0,y:0,z:0,lpCount:0,r:23};
  const atoms=[fe],bonds=[],lines=[];
  for(const z of [-82,82]){
   const offset=atoms.length;
   const point=(i,n,r)=>({x:r*Math.cos(2*Math.PI*i/n),y:r*Math.sin(2*Math.PI*i/n),z});
   for(let i=0;i<5;i++){
    atoms.push({elem:'C',...point(i,5,61),lpCount:0,r:15},{elem:'H',...point(i,5,115),lpCount:0,r:9});
    bonds.push([offset+2*i,offset+2*((i+1)%5),'single'],[offset+2*i,offset+2*i+1,'single']);
   }
   lines.push({start:fe,end:{x:0,y:0,z}});
   for(let i=0;i<32;i++)lines.push({start:point(i,32,32),end:point(i+1,32,32)});
  }
  for(const p of new Set([...atoms,...lines.flatMap(l=>[l.start,l.end])])){
   p.x*=.84;p.y*=.84;p.z*=.84;
   if(p.r)p.r*=.9;
  }
  Object.assign(m,{center:'Fe',complex:true,ringCoordination:'兩個 η⁵ 環，18 電子',
   shape:'三明治型（重疊式）',hybrid:'sp²（環上碳）',angle:'108°（環內 C–C–C）',
   mp:'173–174 °C',bp:'249',atomsRaw:atoms,bondsRaw:bonds,extraLines:lines,
   desc:'兩個環戊二烯基各以五個碳共同與鐵配位，環內圓圈表示離域電子。'});
 }
 // Keep legacy keys for recent items and links. Only the electron assignments differ.
 const az=db['N3 -'].variants;
 const reflected='N3 -|次要共振結構 (N-N≡N)';
 const left=variants('N3 -')[1];
 az[reflected]={...left,fullKey:reflected,bondsRaw:[[0,1,'single'],[0,2,'triple']],
  atomsRaw:left.atomsRaw.map((a,i)=>({...a,lpCount:[0,3,1][i]}))};
 const row=SUBSTANCE_LIST.find(s=>s.key===left.fullKey);
 SUBSTANCE_LIST.push({...row,key:reflected,variantKey:reflected,tags:[...row.tags]});
 const groups={
  N2O:['一氧化二氮',60,68,
   ['主要式','N≡N⁺–O⁻','氧的電負度比氮大，負形式電荷落在氧上較有利。'],
   ['次要式','⁻N=N⁺=O','負形式電荷在末端氮上。兩式中間的氮都帶 +1 形式電荷。']],
  'N3 -':['疊氮根',67,67,
   ['主要式','⁻N=N⁺=N⁻','兩端等價，各帶 −1 形式電荷，避免在單一氮上集中 −2。'],
   ['次要式 A','N≡N⁺–N²⁻','右端氮的形式電荷為 −2。這兩個次要式互為鏡像，貢獻相同。'],
   ['次要式 B','²⁻N–N⁺≡N','左端氮的形式電荷為 −2。實際兩條 N–N 鍵等長。']],
  'SCN -':['硫氰酸根',62,84,
   ['共振式 A','N≡C–S⁻','硫帶 −1 形式電荷。此式凸顯碳氮鍵的三鍵特性。'],
   ['共振式 B','⁻N=C=S','氮帶 −1 形式電荷。兩式都對實際結構有貢獻，負電荷分布在兩端。']],
  'OCN-':['氰酸根',62,70,
   ['主要式','N≡C–O⁻','中心是碳。負形式電荷在電負度較高的氧上。'],
   ['次要式','⁻N=C=O','中心是碳。負形式電荷改由氮承擔。'],
   ['極小貢獻式','²⁻N–C≡O⁺','氮帶 −2、氧帶 +1 形式電荷，電荷分離大，貢獻很小。']],
  'CNO -':['雷酸根',63,71,
   ['主要式','⁻C≡N⁺–O⁻','中心是氮。碳與氧各帶 −1 形式電荷，中心氮為 +1。與氰酸根的原子連接順序不同。'],
   ['次要式','²⁻C=N⁺=O','中心是氮。末端碳帶 −2 形式電荷，貢獻較小。']]
 };
 for(const [key,[name,l,r,...forms]] of Object.entries(groups)){
  Object.entries(db[key].variants).forEach(([id,m],i)=>{
   const [label,structure,explain]=forms[i],formula=id.split('|')[0];
   Object.assign(m,{fullKey:formula+'|'+name+' · '+label,resonance:structure,
    shape:'直線形',hybrid:'sp（中心'+m.center+'）',
    desc:'<strong>'+name+' · '+label+'</strong><br>'+explain+'<br>共振式共用相同的原子骨架，僅改變電子的分配。實際結構是共振混成體。'});
   m.atomsRaw.forEach((a,j)=>{a.x=[0,-l,r][j];a.lpCount=j?a.lpCount:0});
   const entry=SUBSTANCE_LIST.find(s=>s.key===id);
   Object.assign(entry,{name:name+'（'+label+'）',common:structure,modelKey:key,variantKey:id});
   entry.tags.push('共振',structure,id.split('|')[1].split('(').pop().replace(')',''));
  });
 }
 // Network fragments contain only nearest neighbours. Exposed boundary sites are
 // a cut through a periodic solid, not isolated charged molecular termini.
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
 Object.assign(db.SiF4,{mp:'−86.8 °C（2.24 bar 三相點）',bp:'常壓約 −95 °C 昇華'});
 Object.assign(db.BeCl2,{shape:'直線形（氣相單體）',mp:'約 415 °C'});
 {
  const m=db.PBr5, row=SUBSTANCE_LIST.find(s=>s.key===m.fullKey);
  Object.assign(row,{category:'無機化合物',tags:['PBr5','五溴化磷','PBr4+','溴化物','四面體']});
  const v=90/Math.sqrt(3);
  Object.assign(m,{shape:'[PBr₄]⁺ 四面體形',hybrid:'sp³（陽離子中的磷）',angle:'約 109.5°',pg:null,
   ionPairLabel:'[PBr₄]⁺ 與 Br⁻，比例 1：1',mp:'-',bp:'受熱分解',
   atomsRaw:[{elem:'P',x:-48,y:0,z:0,lpCount:0},
    ...[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]].map(([x,y,z])=>({elem:'Br',x:v*x-48,y:v*y,z:v*z,lpCount:3,
     lp3d:[{x,y,z:-z},{x,y:-y,z},{x:-x,y,z}]})),
    {elem:'Br',x:120,y:0,z:0,lpCount:4,ionCharge:-1,
     lp3d:[{x:1,y:0,z:0},{x:-1,y:0,z:0},{x:0,y:1,z:0},{x:0,y:-1,z:0}]}],
   bondsRaw:[1,2,3,4].map(i=>[0,i,'single'])});
  for(const a of m.atomsRaw){
   const scale=0.76;
   Object.assign(a,{x:a.x*scale,y:a.y*scale,z:a.z*scale,r:15,modelScale:scale});
  }
  for(const k of ['PCl5','SF6','SF4','ClF3','XeF2','XeF4','BrF5','IF7','SeF6','TeF6','AsF5','TeF4']){
   const d=db[k];
   d.hybrid=d.orbitalNote=d.hybrid+'（傳統模型）';
  }
  Object.assign(db.PCl5,{shape:'三角雙錐形（氣相）',angle:'90°、120°、180°',mp:'-',bp:'常壓約 160 °C 昇華'});
  db.PCl5.atomsRaw.slice(3).forEach((a,i)=>{
   const t=i*2*Math.PI/3;
   Object.assign(a,{x:80*Math.sin(t),y:80*Math.cos(t)});
  });
  Object.assign(db.SF6,{mp:'−49.6 °C（0.231 MPa 三相點）',bp:'常壓約 −63.8 °C 昇華',angle:'90°、180°'});
  const rad=Math.PI/180;
  const [s,...fs]=db.SF4.atomsRaw, [, ...fc]=db.ClF3.atomsRaw;
  s.lp3d=[{x:0,y:-1,z:0}];
  db.SF4.angle='87.8°、101.6°、173.1°';
  db.ClF3.angle='87.5°、175°';
  for(const i of [0,1]){
   const sign=i===0?1:-1;
   Object.assign(fs[i],{y:82.3*Math.cos(86.535*rad),z:sign*82.3*Math.sin(86.535*rad)});
   Object.assign(fs[i+2],{x:sign*77.25*Math.sin(50.775*rad),y:77.25*Math.cos(50.775*rad)});
   Object.assign(fc[i],{x:84.85*Math.cos(87.5*rad),y:sign*84.85*Math.sin(87.5*rad)});
  }
  fc[2].x=79.85;
  Object.assign(db.XeF2,{mp:'約 129 °C（三相點）',bp:'常壓昇華'});
  Object.assign(db.XeF4,{shape:'平面正方形',angle:'90°、180°',mp:'117.1 °C（三相點）',bp:'常壓昇華'});
  Object.assign(db.SeF6,{angle:'90°、180°',mp:'約 −35 °C（加壓）',bp:'常壓約 −47 °C 昇華'});
  Object.assign(db.TeF6,{angle:'90°、180°',mp:'約 −38 °C（加壓）',bp:'常壓約 −39 °C 昇華'});
  Object.assign(db.IF7,{shape:'五角雙錐形（理想化）',angle:'72°、90°、144°、180°',
   mp:'約 6.5 °C（自身蒸氣壓下）',bp:'常壓約 4.8 °C 昇華'});
  db.AsF5.angle='90°、120°、180°';
  for(const [key,n,ax,eq] of [['AsF5',3,77.355,75.06],['IF7',5,80.37,83.61]]){
   const [,a,b,...ring]=db[key].atomsRaw;
   a.y=ax;b.y=-ax;
   ring.forEach((atom,i)=>{
    const t=2*Math.PI*i/n;
    Object.assign(atom,{x:eq*Math.cos(t),z:eq*Math.sin(t)});
   });
  }
  db.BrF5.angle='84.8°、89.5°、169.6°';
  const [br,top,...base]=db.BrF5.atomsRaw;
  br.lp3d=[{x:-1,y:0,z:0}];
  top.x=76.005;
  base.forEach((a,i)=>{
   const t=i*Math.PI/2,r=79.83*Math.sin(84.8*rad);
   Object.assign(a,{x:79.83*Math.cos(84.8*rad),y:r*Math.sin(t),z:r*Math.cos(t)});
  });
  Object.assign(db.TeF4,{shape:'翹翹板形（孤立單體）',angle:'83.0°、106.7°、156.4°（計算模型）',mp:'約 130 °C',bp:'-'});
  const [,ta,tb,tc,td]=db.TeF4.atomsRaw;
  const half=53.35*rad, tilt=Math.acos(Math.cos(83*rad)/Math.cos(half));
  for(const [a,b,sign] of [[ta,tc,1],[tb,td,-1]]){
   Object.assign(a,{x:78.36*Math.cos(tilt),y:sign*78.36*Math.sin(tilt)});
   Object.assign(b,{x:76.56*Math.cos(half),z:sign*76.56*Math.sin(half)});
  }
  // Tilt the model and its electron domains together to keep axial sites visible.
  const initialViews={XeF2:[0,0],XeF4:[-.15,-.26],BrF5:[-1.05,.39],IF7:[-3.06,.07],
   SeF6:[-1.05,.26],TeF6:[-1.05,.26],AsF5:[1.95,.78],TeF4:[-2.4,.52]};
  for(const a of db.IF7.atomsRaw.slice(1)){a.r=12;a.modelScale=.83}
  for(const k of ['XeF2','XeF4','BrF5','IF7','SeF6','TeF6','AsF5','TeF4']){
   const m=db[k], tilt=(k==='XeF2'?66:28)*rad, turn=(k==='XeF4'?62:24)*rad;
   m.initialView=initialViews[k];
   for(const v of [...m.atomsRaw,...(m.atomsRaw[0].lp3d||[])]){
    const {x,y,z}=v, depth=y*Math.sin(tilt)+z*Math.cos(tilt);
    v.y=y*Math.cos(tilt)-z*Math.sin(tilt);
    v.x=x*Math.cos(turn)+depth*Math.sin(turn);
    v.z=depth*Math.cos(turn)-x*Math.sin(turn);
   }
  }
 }
 {
  const m=db.HOCN, [,n,o,h]=m.atomsRaw, rad=Math.PI/180;
  Object.assign(m,{shape:'碳處近直線形，氧處折線形',hybrid:'C：sp（近似）',
   angle:'OCN 176.8°、HOC 109.7°（計算值）',mp:'-',bp:'-'});
  Object.assign(o,{x:-78,y:0});
  Object.assign(n,{x:69.48*Math.cos(3.2*rad),y:69.48*Math.sin(3.2*rad)});
  Object.assign(h,{x:o.x+57.78*Math.cos(109.7*rad),y:57.78*Math.sin(109.7*rad)});
 }
 for(const k of ['AlBr3','AlI3'])db[k].shape='平面三角形（氣相單體）';
 Object.assign(db.NBr3,{mp:'-',bp:'-'});
 Object.assign(db.NI3,{bp:'-',shape:'三角錐形（不含氨的單體）'});
 for(const [x,name] of [['Br','一氧化二溴'],['I','一氧化二碘']]){
  const k='O'+x+'2', formula=x+'2O', m=db[k];
  const ox=SUBSTANCE_LIST.find(s=>s.key===m.fullKey);
  Object.assign(m,{fullKey:k+'|'+name,displayFormula:formula});
  Object.assign(ox,{key:m.fullKey,formula,name,tags:[...ox.tags,formula,name,x+'O'+x]});
 }
 // NI3 and SI2 use schematic coordinates only. No experimental angle is asserted.
 const angleNotes={NBr3:'（計算值）',SBr2:'（計算值）',OI2:'（估計值）'};
 for(const [key,deg] of Object.entries({NF3:102.4,PF3:97.7,OF2:103.1,SF2:98.1,PCl3:100.1,
  NBr3:106.4,PBr3:101,OBr2:112.2,SBr2:104.8,NI3:110,PI3:102,OI2:115,SI2:104,
  XeO3:103,AsF3:96.2,SbCl3:97.2})){
  const m=db[key], [c,...outer]=m.atomsRaw, n=outer.length, r=distance(c,outer[0]);
  const h=r*Math.sqrt((1+(n-1)*Math.cos(deg*Math.PI/180))/n), radial=Math.sqrt(r*r-h*h);
  m.angle=['NI3','SI2'].includes(key)?'僅示意，角度未核實':deg+'°'+(angleNotes[key]||'');
  if(n===3)c.lp3d=[{x:0,y:-1,z:0}];
  outer.forEach((a,i)=>{
   const t=(i+(n===2 ? 0.5 : 0))*2*Math.PI/n;
   Object.assign(a,{x:c.x+radial*Math.sin(t),y:c.y+h,z:c.z+radial*Math.cos(t)});
  });
 }
 Object.assign(db.XeO3,{mp:'-',bp:'-',angle:'約 103°（晶體平均示意）'});
 db.XeO4.bp='受熱分解';
 Object.assign(db.ICl3,{shape:'T 形（單體示意）',angle:'90°、180°（理想值）',
  mp:'-',bp:'受熱分解',hybrid:'sp³d（傳統模型）',orbitalNote:'sp³d（傳統模型）'});
 db.ICl3.atomsRaw[0].lp3d=[{x:-.5,y:0,z:Math.sqrt(.75)},{x:-.5,y:0,z:-Math.sqrt(.75)}];
 for(const [key,degrees,ro,rf] of [['XeOF4',91.8,76.635,85.5],['IOF5',97.2,77.625,82.17]]){
  const m=db[key], iodine=key==='IOF5', angle=degrees*Math.PI/180;
  m.atomsRaw[1].y=ro;
  if(iodine)m.atomsRaw[2].y=-rf;
  m.atomsRaw.slice(iodine?3:2).forEach((a,i)=>{
   const t=i*Math.PI/2, radius=rf*Math.sin(angle);
   Object.assign(a,{x:radius*Math.cos(t),y:rf*Math.cos(angle),z:radius*Math.sin(t)});
  });
  m.hybrid=m.orbitalNote='sp³d²（傳統模型）';
  m.angle=iodine?'O–I–F 約 97.2°、180°':'O–Xe–F 約 91.8°';
  m.shape=iodine?'扭曲八面體形':'四角錐形';
  m.initialView=[-.75,.65];
  m.bp='-';
 }
 for(const [k,view] of Object.entries({XeO3:[-.75,1.04],XeO4:[0,0],AsF3:[-.9,.91],SbCl3:[-.75,1.04],ICl3:[0,-.26]})){
  db[k].initialView=view;
 }
 function network(m,atoms,spacing,counts,hybrid,shape,angle,coordination,desc){
  const bonds=[];
  atoms.forEach((a,i)=>{
   a.lpCount=0;
   for(let j=0;j<i;j++)if(Math.abs(distance(a,atoms[j])-spacing)<spacing*.01)bonds.push([j,i,'single']);
  });
  Object.assign(m,{atomsRaw:atoms,bondsRaw:bonds,formulaCounts:counts,network:coordination,
   hybrid,shape,angle,pg:null,desc:desc+'<br>畫面只截取部分晶格，邊界外的鍵仍會延伸。配位數以晶體內部為準。'});
 }
 const [diamond,graphite]=variants('C'),[cubic,hex]=variants('BN');
 for(const row of SUBSTANCE_LIST){
  if(row.formula==='BN'){
   const isCubic=row.key===cubic.fullKey;
   const aliases=isCubic?['Cubic boron nitride','立方氮化硼','F-43m','Borazon']:
    ['Hexagonal boron nitride','六方氮化硼','層狀氮化硼','P63/mmc','White graphite'];
   row.english=aliases[0];
   row.tags=[...new Set([...row.tags.filter(t=>t!=='Fd-3m'),...aliases])];
  }
  if(row.formula==='NH4 +'){
   row.english='Ammonium ion';
   row.tags=[...new Set([...row.tags,'Ammonium ion','NH4+'])];
  }
 }
 for(const m of [diamond,graphite,cubic,hex]){
  m.mp=m.bp='-';
 }
 Object.assign(graphite,{mp:'常壓下昇華',bpLabel:'昇華溫度',bp:'約 3825 °C'});
 Object.assign(diamond,{mp:'常壓下可先轉為石墨',bp:'常壓不適用'});
 Object.assign(db.SiO2,{mp:'約 1713 °C（方矽石）',bp:'約 2230 °C'});
 for(const m of [diamond,cubic,db.Si]){
  const sites=[],step=23;
  for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++)for(let k=-5;k<=5;k++){
   const odd=i&1;
   if((j&1)!==odd||(k&1)!==odd||(i+j+k-3*odd)%4||i*i+j*j+k*k>25)continue;
   const elem=m===cubic?(odd?'N':'B'):m.center;
   sites.push({elem,x:step*i,y:step*j,z:step*k,r:elem==='Si'?12:10});
  }
  const d=step*Math.sqrt(3);
  const atoms=sites.filter(a=>sites.filter(b=>Math.abs(distance(a,b)-d)<.01).length>=2);
  network(m,atoms,d,m===cubic?{B:1,N:1}:{[m.center]:1},'sp³',m===cubic?'閃鋅礦型':'金剛石型','約 109.5°',m===cubic?'B、N 各 4':m.center+' 為 4',
   m===cubic?'立方氮化硼中，每個硼與四個氮相鄰，氮也由四個硼包圍。四個鍵等價，形成堅硬的三維網狀結構。':
   m===diamond?'金剛石中，每個碳與四個碳形成正四面體網絡，硬度高。常壓下加熱時，可能先轉化成石墨。':
   '晶體矽由共用頂點的四面體網絡構成，每個矽與四個矽鍵結。矽是半導體。');
 }
 for(const m of [graphite,hex]){
  const atoms=[],bn=m===hex,d=34;
  // Seven fused hexagons per plane. Integer lattice keys avoid seams.
  for(let layer=0;layer<3;layer++){
   const seen=new Set();
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    if(Math.abs(i+j)>1)continue;
    for(const [a,b] of [[2,0],[1,1],[-1,1],[-2,0],[-1,-1],[1,-1]]){
     const x=3*i+a,z=i+2*j+b,id=x+','+z;
     if(seen.has(id))continue;
     seen.add(id);
     const elem=bn?(((x+6)%3===1)!==!!(layer%2)?'B':'N'):'C';
     atoms.push({elem,x:(x/2+(bn?0:(layer%2)-.5))*d,y:(layer-1)*d*(bn?2.30:2.36),z:z*Math.sqrt(3)*d/2,r:9.5});
    }
   }
  }
  network(m,atoms,d,bn?{B:1,N:1}:{C:1},'sp²','六角層狀','120°（層內）',bn?'B、N 各 3':'C 為 3',
   bn?'六方氮化硼的層內由硼、氮交替排列。圖示 AA′ 堆疊，硼與相鄰層的氮上下對齊。六方氮化硼是電絕緣體。':
   '石墨的六角碳網以 AB 方式錯位堆疊。層內有離域 π 電子，沿層面容易導電。層間作用較弱，容易滑動。常壓下石墨受熱昇華。');
 }
 // Alpha quartz P 32 2 1, CMU Structure Type 097, origin on the Si twofold axis.
 const silicon=[],oxygen=[],unit=18;
 for(let [elem,x,y,z] of [['Si',.4697,0,0],['O',.4133,.2672,.1188],['O',.1461,-.2672,-.1188]]){
  for(let turn=0;turn<3;turn++){
   for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)for(let k=-2;k<=2;k++){
    const a={elem,x:(x+i-.4697-(y+j)/2)*4.9137*unit,y:(z+k)*5.4047*unit,z:(y+j)*4.9137*Math.sqrt(3)/2*unit,r:elem==='Si'?9:7};
    if(elem==='O')oxygen.push(a);
    else if(Math.hypot(a.x,a.y,a.z)<unit*6.25)silicon.push(a);
   }
   [x,y,z]=[-y,x-y,z-1/3];
  }
 }
 network(db.SiO2,silicon.concat(oxygen.filter(a=>silicon.some(b=>distance(a,b)<unit*1.65))),unit*1.61,{Si:1,O:2},
  'sp³（Si）','共頂點四面體','約 109.5°（O–Si–O）','Si 為 4，O 為 2',
  'α-石英中，每個矽由四個氧包圍，橋氧由兩個四面體共用。Si–O–Si 鍵角約 144°，與四面體內的 O–Si–O 鍵角不同。');
 const geometry={
  'NH4 +':['正四面體','109.5°'],'PH4 +':['正四面體','109.5°'],
  'NH2 -':['角形','小於 109.5°'],'H3O +':['三角錐形','約 113°']
 };
 for(const g of Object.values(db)){
  if(g.variantType!=='acid')continue;
  for(const m of Object.values(g.variants)){
   const [f,name]=m.fullKey.split('|');
   if(geometry[f])[m.shape,m.angle]=geometry[f];
   if(f==='PH3'){
    m.hybrid=m.orbitalNote='以 3p 成分為主';
    m.desc='氫磷氫鍵角約 93.3°。磷的三個成鍵軌域以 3p 成分為主，孤電子對保留較多 3s 特性。';
   }
   if(['OH -','HS -','ClO -','NaClO','Ca(ClO)2'].includes(f)){
    m.shape='雙原子'+(f.includes('ClO')?'（ClO⁻）':'離子');m.angle=m.hybrid='不適用';
   }
   if(/ [0-9]*[+-]$/.test(m.displayFormula||f))m.singleIon=true;
   if(!m.singleIon&&/鈉|鉀|銅|鈣|鎂|鋅|鐵|銀|鋇|銨/.test(name))m.salt=true;
   const angle={H2O:104.5,H2S:92.1,NH3:106.7,PH3:93.3,'H3O +':113,'NH2 -':103}[f];
   if(angle){
    const [center,...hydrogens]=m.atomsRaw;
    const r=distance(center,hydrogens[0]);
    const cos=Math.cos(angle*Math.PI/180);
    const height=r*Math.sqrt(hydrogens.length===2?(1+cos)/2:(1+2*cos)/3);
    const radius=Math.sqrt(r*r-height*height);
    hydrogens.forEach((h,i)=>{
     const theta=hydrogens.length===2?Math.PI*(i+.5):i*2*Math.PI/3;
     Object.assign(h,{x:center.x+radius*Math.sin(theta),y:center.y-height,z:center.z+radius*Math.cos(theta)});
    });
   }
   if(f==='Ca3(PO4)2'){
    const p=db.H3PO4.variants[Object.keys(db.H3PO4.variants).find(id=>id.startsWith('PO4 3-|'))];
    m.atomsRaw=[];m.bondsRaw=[];
    for(const offset of [-95,95]){
     const n=m.atomsRaw.length;
     m.atomsRaw.push(...p.atomsRaw.map(a=>({...a,x:a.x+offset})));
     m.bondsRaw.push(...p.bondsRaw.map(([i,j,t])=>[i+n,j+n,t||'single']));
    }
    for(const y of [-85,0,85])m.atomsRaw.push({elem:'Ca',x:0,y,z:0,r:16,lpCount:0,ionCharge:2});
    m.desc='每個化學式單位含三個鈣離子和兩個磷酸根，總電荷為零。圖示離子比例與磷酸根形狀。';
   }
   if(m.salt){
    const charges={Na:1,K:1,Ag:1,Ca:2,Mg:2,Cu:2,Fe:2,Zn:2,Ba:2};
    for(const a of m.atomsRaw)if(charges[a.elem])Object.assign(a,{ionCharge:charges[a.elem],lpCount:0});
    m.bondsRaw=m.bondsRaw.filter(b=>b[2]!=='ionic_thin');
   }
   if(['NaClO','NaHSO4','Na2SO3','Na2S2O3','CuSO4','FeSO4','ZnSO4','NaH2PO2','Cu(NO3)2','Ca(H2PO4)2'].includes(f))m.mp=m.bp='-';
   if(['CaCO3','MgCO3','NaHCO3'].includes(f)){m.mp='常壓下熔融前分解';m.bp='不適用'}
   if(f==='H2SO3')m.desc='模型呈現亞硫酸分子。氣相實驗已偵測到這個分子，二氧化硫水溶液中的主要含硫物種則隨酸鹼度改變。';
   if(f==='HClO4'){
    m.angle='約 109.5°（理想四面體）';
    m.mp=m.bp='-';
    m.desc='過氯酸的羥基氧和其他三個氧不等價。失去質子後，游離過氯酸根的四個氧才等價。';
   }
   if(f==='KClO4')m.desc='過氯酸鉀在室溫水中的溶解度較低，曾用於鉀的重量分析。';
   if(f==='HClO'){
    const [o,cl,h]=m.atomsRaw;
    const phi=Math.atan2(cl.y-o.y,cl.x-o.x)-102.5*Math.PI/180;
    const r=distance(o,h);
    Object.assign(h,{x:o.x+r*Math.cos(phi),y:o.y+r*Math.sin(phi)});
    m.angle='約 102.5°（氣態）';
   }
   const haloAngle={HBrO3:104.5,'BrO3 -':104.5,KBrO3:104.6,AgBrO3:104.5,
    HIO3:98,'IO3 -':100,KIO3:100,HClO3:107,'ClO3 -':107,KClO3:107,NaClO3:107,HClO2:111,'ClO2 -':111,NaClO2:111}[f];
   if(haloAngle){
    const count=f.includes('ClO2')?2:3, deg=haloAngle;
    const acid=f.startsWith('H'), center=m.atomsRaw[0];
    const c=Math.cos(deg*Math.PI/180), r=70;
    const height=r*Math.sqrt(count===3?(1+2*c)/3:(1+c)/2);
    const radius=Math.sqrt(r*r-height*height);
    for(let i=0;i<count;i++){
     const angle=count===3?i*2*Math.PI/3:(i+.5)*Math.PI;
     const oxygen=m.atomsRaw[i+1];
     const x=center.x+radius*Math.sin(angle),y=center.y-height,z=center.z+radius*Math.cos(angle);
     if(acid&&i===count-1){
      const h=m.atomsRaw[count+1];
      h.x+=x-oxygen.x;h.y+=y-oxygen.y;h.z+=z-oxygen.z;
     }
     Object.assign(oxygen,{x,y,z});
    }
    m.angle='約 '+deg+'°'+(acid?'（結構示意）':m.salt?'（離子參考值）':'');
    if(f==='KBrO3')m.angle='約 104.6°（295 K 晶體）';
    if(f==='HIO3'){
     m.mp='受熱脫水';m.bp='不適用';
     m.desc='碘酸晶體由氫鍵連結。模型用代表角度呈現三角錐骨架，實際三個氧碘氧鍵角不完全相同。';
    }
    if(['KBrO3','AgBrO3','KIO3'].includes(f))Object.assign(m.atomsRaw[4],{x:98,y:18,z:35});
    if(f==='HClO3')m.mp='-';
    if(f==='ClO3 -')m.desc='氯酸根呈三角錐形，中心氯有一對孤電子對。';
    if(f==='KClO3'||f==='NaClO3'){
     m.bp='受熱分解';
     Object.assign(m.atomsRaw[4],{x:98,y:18,z:35});
    }
   }
   if(f==='NH4ClO4'){
    m.mp='熔融前分解';
    m.bp='不適用';
    m.desc='銨根與過氯酸根皆近似四面體。約 240 °C 的晶相變化不代表熔化。';
    const n=m.atomsRaw[5], r=40, radial=r*Math.sqrt(8)/3;
    Object.assign(n,{x:130,lpCount:0});
    for(let j=0;j<3;j++){
     const phi=j*2*Math.PI/3;
     Object.assign(m.atomsRaw[6+j],{x:n.x-r/3,y:n.y+radial*Math.cos(phi),z:n.z+radial*Math.sin(phi)});
    }
    Object.assign(m.atomsRaw[9],{x:n.x+r,y:n.y,z:n.z});
   }
   if(f==='H2PO3 -')m.desc='亞磷酸氫根 H₂PO₃⁻ 還有一個羥基，另一個氫直接與磷相連。';
   if(f==='HPO3 2-')m.desc='亞磷酸根 HPO₃²⁻ 保留一條磷氫鍵，兩個羥基上的氫都已解離。';
   if(f==='NaH2PO2')m.desc='圖示無水次磷酸鈉。常見的一水合物另含結晶水，兩種形式都能提供次磷酸根。';
   if(['H3PO4','H3PO3','H3PO2'].includes(f))m.bp='受熱分解';
   if(f!=='PO4 3-' && m.center==='P' && f.includes('PO') && m.angle==='109.5°')
    m.angle='約 109.5°（理想四面體）';
   if(['HNO2','NO2 -','NaNO2','KNO2'].includes(f)){
    const cis=f==='HNO2', deg=cis?113.5:115;
    const theta=(90-deg)*Math.PI/180;
    const [,o,oh,h]=m.atomsRaw;
    const length=cis?76:o.y;
    Object.assign(oh,{x:length*Math.cos(theta),y:length*Math.sin(theta)});
    if(cis){
     const phi=theta+76*Math.PI/180;
     Object.assign(h,{x:oh.x+53*Math.cos(phi),y:oh.y+53*Math.sin(phi)});
    }
    m.angle='約 '+deg+'°'+(cis?'（順式）':m.salt?'（游離離子參考值）':'');
    m.desc=cis?'圖示順式亞硝酸，氫與末端氧在中間氮氧鍵的同一側。':
     '亞硝酸根的中心氮有一對孤電子對。游離離子中的兩條氮氧鍵等長。';
   }
   if(['KNO3','NaNO3','AgNO3','NaNO2'].includes(f))m.bp='受熱分解';
   if(['H2S2O3','HS2O3 -','S2O3 2-','Na2S2O3'].includes(f)){
    // Low-temperature spectra support HS–SO₂–OH and HS–SO₃⁻.
    const acid=f==='H2S2O3', sh=acid||f==='HS2O3 -';
    m.bondsRaw=[[0,1,'single'],[0,2,'double'],[0,3,'single'],[0,4,'double']];
    if(sh){
     Object.assign(m.atomsRaw[5],{x:-46,y:90,z:-27});
     m.bondsRaw.push([1,5,'single']);
    }
    if(acid){
     Object.assign(m.atomsRaw[6],{x:85,y:5,z:60});
     m.bondsRaw.push([3,6,'single']);
     m.mp='-';
     m.pg='C1';
    }
    m.angle='約 109.5°（理想四面體）';
    m.desc=acid?'低溫光譜支持一個氫接硫、另一個氫接氧的結構。':
     sh?'低溫分離出的銨鹽中，氫接在末端硫上。':
     m.salt?'圖示無水硫代硫酸鈉。常見的海波晶體含五個結晶水。':
     '圖中硫硫鍵以單鍵表示，三個氧在游離離子中等價。';
   }
   if(f==='HSO3 -')m.desc='亞硫酸氫根可接受或釋出質子。水中可觀察到氫接在氧或硫上的兩種互變異構形式。';
   if(f==='NaHSO3')m.desc='亞硫酸氫鈉可還原水中的餘氯，也能和許多醛形成可分離的加成物。';
   if(f==='CaSO3')m.desc='圖示無水亞硫酸鈣。濕式煙氣脫硫過程中可生成半水亞硫酸鈣，進一步氧化可得到石膏。';
   if(f==='H2C2O4'){m.mp='189.5 (分解)';m.bp='分解'}
   if(f==='CaSO4')m.desc='圖示無水硫酸鈣。常見的石膏為二水合硫酸鈣，兩者含水量不同。';
   if(f==='FeSO4')m.desc='圖示無水硫酸亞鐵。常見的綠礬為七水合硫酸亞鐵。';
   if(f==='ZnSO4')m.desc='圖示無水硫酸鋅。皓礬通常指七水合硫酸鋅。';
   if(f==='MgSO4')m.desc='圖示無水硫酸鎂。瀉鹽通常指七水合硫酸鎂。';
  }
 }
 const xylenes={'乙苯':['-95','136.2'],'鄰二甲苯':['-25.2','144.4'],'間二甲苯':['-47.9','139.1'],'對二甲苯':['13.3','138.4']};
 for(const m of [...variants('C8H10'),db.C6H5CH2CH3]){
  [m.mp,m.bp]=xylenes[m.fullKey.split('|')[1]]||xylenes['乙苯'];
 }
 // Local carbon geometry follows the bonds of the selected isomer.
 for(const [key,g] of Object.entries(db)){
  if(!g.variants||!(g.variantType==='isomer'&&key.startsWith('C')||['C8H10','甘胺酸','丙胺酸'].includes(key)))continue;
  for(const m of Object.values(g.variants)){
   const name=m.fullKey.split('|')[1];
   const orders=m.atomsRaw.map(()=>0);
   for(const [a,b,type] of m.bondsRaw){
    const pi=type==='triple'?2:type==='double'?1:0;
    orders[a]+=pi;orders[b]+=pi;
   }
   const types=[2,1,0].filter(n=>orders.some((v,i)=>v===n&&m.atomsRaw[i].elem==='C'));
   if(!types.length)continue;
   m.hybrid=types.map(n=>['sp³','sp²','sp'][n]).join(' / ');
   m.shape=types.map(n=>['四面體','平面三角形','直線形'][n]).join(' / ');
   m.angle='約 '+types.map(n=>['109.5°','120°','180°'][n]).join(' / ');
   m.localCarbon=true;
   if(/環/.test(name)){
    m.shape='環狀骨架';
    m.angle=/環丙烷/.test(name)?'約 60°（環內）':name.includes('環丁烷')&&!name.includes('雙')?'約 90°（環內）':name==='環戊烷'?'約 105°（環內）':'依環中位置而異';
   }
   if(name==='桶烯'){m.shape='籠狀骨架';m.angle='依位置而異'}
   if(name==='丙二烯')m.shape='直線軸，兩端平面垂直';
   if(key==='C2H7N'||key==='C3H9N'){m.localCarbon=false;m.hybrid='sp³（N）';m.shape='三角錐形（N）';m.angle='約 107° 至 109°'}
  }
 }
 for(const m of variants('[Pt(NH3)2Cl2]'))m.angle='90° / 180°';
 const ethyl=variants('C8H10').find(m=>m.fullKey.includes('乙苯'));
 // Use the complete reaction graph before applying conformer coordinates.
 Object.assign(ethyl,{atomsRaw:db.C6H5CH2CH3.atomsRaw,bondsRaw:db.C6H5CH2CH3.bondsRaw});
 for(const field of ['localCarbon','hybrid','shape','angle'])db.C6H5CH2CH3[field]=ethyl[field];
 {
  const rad=Math.PI/180;
  const methyl=(hs,c,r,deg,sign,phase=0)=>{
   const u=-sign*r*Math.cos(deg*rad),v=r*Math.sin(deg*rad);
   hs.forEach((a,i)=>{
    const t=phase+i*2*Math.PI/3;
    Object.assign(a,{x:c.x+u,y:c.y+v*Math.cos(t),z:c.z+v*Math.sin(t)});
   });
  };
  const nitro=db.CH3NO2, [o1,o2,n,c,...h]=nitro.atomsRaw;
  Object.assign(nitro,{hybrid:'C sp³、N sp²',shape:'碳近四面體，氮平面三角形',
   angle:'O–N–O 125.3°、H–C–N 107.2°',initialView:[2.7,.78]});
  n.x=-37.225;c.x=37.225;
  for(const [o,sign] of [[o1,1],[o2,-1]])
   Object.assign(o,{x:n.x-61.2*Math.cos(62.65*rad),y:sign*61.2*Math.sin(62.65*rad)});
  methyl(h,c,54.4,107.2,1,Math.PI/2);
  const ethane=db.C2H6, [a,b,...ends]=ethane.atomsRaw;
  Object.assign(ethane,{shape:'交錯式，碳周圍近四面體',angle:'H–C–C 110.9°',initialView:[2.25,-.65]});
  a.x=-38.5;b.x=38.5;
  methyl(ends.slice(0,3),a,54.5,110.9,-1);
  methyl(ends.slice(3),b,54.5,110.9,1,Math.PI);
  const chloro=db.CH3Cl,[cl,carbon,...hs]=chloro.atomsRaw;
  Object.assign(chloro,{hybrid:'sp³',shape:'近四面體形',angle:'H–C–Cl 108.2°、H–C–H 110.8°',initialView:[-.75,-1.17]});
  cl.y=89.25;
  hs.forEach((a,i)=>{
   const t=i*2*Math.PI/3,r=54.5*Math.sin(108.16*rad);
   Object.assign(a,{x:r*Math.sin(t),y:54.5*Math.cos(108.16*rad),z:r*Math.cos(t)});
  });
  const ethene=db.C2H4;
  ethene.initialView=[0,-.13];
  ethene.angle='H–C–H 117.6°、H–C–C 121.2°';
  for(const a of ethene.atomsRaw){
   a.x=Math.sign(a.x)*(33.5+(a.elem==='H'?54.5*Math.cos(58.8*rad):0));
   a.y=Math.sign(a.y)*54.5*Math.sin(58.8*rad);
  }
  const acetylene=db.C2H2.variants['C2H2|乙炔'];
  Object.assign(acetylene,{mp:'−80.8 °C（1.28 bar 三相點）',bp:'常壓約 −84 °C 昇華'});
  for(const a of acetylene.atomsRaw)if(a.elem==='H')a.x=Math.sign(a.x)*83;
  acetylene.initialView=[0,0];
 }
 {
  // 1 Å = 50 model units. Azimuth is measured about the in-plane bond axis.
  const deg=Math.PI/180;
  const place=(a,base,r,az,bend=0,twist=0)=>{
   const t=az*deg,u=50*r*Math.cos(bend*deg),v=50*r*Math.sin(bend*deg);
   const side=v*Math.cos(twist*deg);
   Object.assign(a,{x:base.x+u*Math.cos(t)-side*Math.sin(t),
    y:base.y+u*Math.sin(t)+side*Math.cos(t),z:base.z+v*Math.sin(twist*deg)});
  };
  const origin=a=>Object.assign(a,{x:0,y:0,z:0});
  const pair=(a,b,center,r,axis,bend,span,phase)=>{
   const half=Math.asin(Math.sin(span*deg/2)/Math.sin(bend*deg))/deg;
   place(a,center,r,axis,bend,phase-half);
   place(b,center,r,axis,bend,phase+half);
  };
  const hyd=db.N2H4,[n,m,h,i,j,k]=hyd.atomsRaw;
  Object.assign(hyd,{angle:'H–N–N 108.9°、H–N–H 106°',shape:'扭轉形，氮周圍呈三角錐形'});
  origin(n);n.x=-36.15;place(m,n,1.446,0);
  pair(h,i,n,1.016,0,108.85,106,0);
  pair(j,k,m,1.016,180,108.85,106,90);
  const ha=db.NH2OH,[o,q,u,v,w]=ha.atomsRaw;
  Object.assign(ha,{angle:'H–N–O 107.0°、N–O–H 101.4°、H–N–H 103.3°',
   shape:'氮呈三角錐形，氧呈折線形',pg:'Cs',bp:'70 °C（60 mmHg）'});
  origin(q);q.x=-36.325;place(o,q,1.453,0);
  pair(u,v,q,1.016,0,107.01,103.25,0);
  place(w,o,.962,78.63);
  const ma=db.CH3NH2,[mN,h1,h2,mC,...hs]=ma.atomsRaw;
  delete mN.lp3d;
  Object.assign(ma,{angle:'H–N–C 111°、H–N–H 105.8°、H–C–H 108.4°',shape:'氮呈三角錐形，碳近四面體形'});
  origin(mN);mN.x=-36.775;place(mC,mN,1.471,0);
  pair(h1,h2,mN,1.018,0,111,105.8,0);
  const hcn=Math.acos(-Math.sqrt((1+2*Math.cos(108.4*deg))/3))/deg;
  hs.forEach((a,t)=>place(a,mC,1.093,180,hcn,180+t*120));
  const carbonyls=db.C3H6O.variants;
  const ald=carbonyls['C2H5CHO|丙醛'],ket=carbonyls['CH3COCH3|丙酮'];
  Object.assign(ald,{angle:'C–C–O 124.4°、H–C–O 120.5°、C–C–C 113.8°',bp:'49'});
  const [ox,mid,end,co,a,b,c,d,e,f]=ald.atomsRaw;
  origin(mid);mid.y=-23;
  place(co,mid,1.509,160);place(end,mid,1.523,46.2);
  place(ox,co,1.21,104.4);place(f,co,1.115,224.9);
  pair(a,b,mid,1.105,160,111.9,105,0);
  pair(c,d,end,1.103,226.2,110.3,107,180);
  place(e,end,1.096,337.9);
  ket.angle='C–C–O 122°、C–C–C 116°';
  hyd.initialView=[.6,-.91];ha.initialView=[-2.55,-.65];ma.initialView=[-.75,.52];
  ald.initialView=[-.9,0];ket.initialView=[.75,0];
  const [ko,kc,right,left,...kh]=ket.atomsRaw;
  origin(kc);kc.y=14;place(ko,kc,1.214,90);
  for(const [t,atom,axis] of [[0,right,-32],[3,left,212]]){
   place(atom,kc,1.52,axis);
   for(let l=0;l<3;l++)place(kh[t+l],atom,1.103,axis+180,110.5,t===0?180+120*l:120*l);
  }
  const ether=db.CH3OCH3,[eo,er,el,...eh]=ether.atomsRaw;
  Object.assign(ether,{angle:'C–O–C 111.2°',shape:'氧呈折線形，碳近四面體形'});
  for(const [t,atom,axis] of [[0,er,-34.4],[3,el,214.4]]){
   place(atom,eo,1.411,axis);
   place(eh[t],atom,1.085,axis+180,107.12,t?0:180);
   pair(eh[t+1],eh[t+2],atom,1.099,axis+180,111.01,108.03,t?180:0);
  }
  const acid=db.HCOOH,[ac,ao,oh,ch,ho]=acid.atomsRaw;
  Object.assign(acid,{shape:'反式，分子共平面',angle:'O–C–O 124.9°、C–O–H 106.3°',hybrid:'羧基碳 sp²'});
  place(ao,ac,1.202,90);place(oh,ac,1.343,-34.9);
  place(ch,ac,1.097,214.1);place(ho,oh,.972,38.8);
  const dc=db.CH2Cl2,[dcC,cl1,cl2,dh1,dh2]=dc.atomsRaw;
  Object.assign(dc,{angle:'Cl–C–Cl 112.2°、H–C–H 112.1°、H–C–Cl 108.1°',shape:'近四面體形'});
  for(const sign of [1,-1]){
   place(sign>0?cl1:cl2,dcC,1.767,-90,56.1,sign>0?0:180);
   place(sign>0?dh1:dh2,dcC,1.085,90,56.05,sign*90);
  }
  const tc=db.CHCl3,[ta,tb,td,tcC,th]=tc.atomsRaw;
  Object.assign(tc,{angle:'Cl–C–Cl 110.9°、H–C–Cl 108.0°',shape:'近四面體形'});
  place(th,tcC,1.073,90);
  [ta,tb,td].forEach((a,i)=>place(a,tcC,1.762,90,107.98,i*120));
  // Use the same staggered electron-pair layout about all three C–Cl axes.
  for(const atom of [ta,tb,td]){
   const x=atom.x/88.1,y=atom.y/88.1,z=atom.z/88.1,r=Math.hypot(x,z);
   atom.lp3d=[0,120,240].map(t=>{
    const u=Math.sqrt(8)*Math.cos((t+60)*deg)/3,v=Math.sqrt(8)*Math.sin((t+60)*deg)/3;
    return {x:x/3-(x*y*u+z*v)/r,y:y/3+r*u,z:z/3+(x*v-z*y*u)/r};
   });
  }
  const [hc,hn,hh]=db.HCN.atomsRaw;
  place(hn,hc,1.156,0);place(hh,hc,1.064,180);
  const nitrile=db.CH3CN,[nc,nn,mc,...mh]=nitrile.atomsRaw;
  Object.assign(nitrile,{angle:'C–C–N 180°、H–C–C 109.4°',shape:'腈基呈直線形，甲基碳近四面體形',hybrid:'腈基碳 sp、甲基碳 sp³',mp:'−45.7',bp:'81.6'});
  place(nn,nc,1.157,0);place(mc,nc,1.458,180);
  mh.forEach((a,i)=>place(a,mc,1.104,0,109.44,i*120));
  // Neutron diffraction, 12 K. Gas-phase urea is slightly nonplanar.
  const urea=db['CO(NH2)2'],[uc,uo,ul,ur,...uh]=urea.atomsRaw;
  Object.assign(urea,{angle:'N–C–N 117.2°、O–C–N 121.4°（12 K）',shape:'晶體中近似平面',hybrid:'碳、氮近似 sp²'});
  place(uo,uc,1.265,90);
  // Place the delocalized pairs normal to the conjugated plane.
  for(const atom of [ul,ur])atom.lp3d=[{x:0,y:0,z:1}];
  oh.lp3d=[{x:0,y:0,z:1},{x:0,y:-1,z:0}];
  ether.initialView=[2.25,-.26];acid.initialView=[.328,.672];
  dc.initialView=[-2.25,-.13];tc.initialView=[-.4,.64];
  Object.assign(db.HCN,{initialView:[0,0],mp:'−13.4',bp:'25.6'});
  nitrile.initialView=[-.6,-.65];urea.initialView=[-.574,.546];
  for(const [t,atom,axis,s] of [[0,ul,211.4,1],[2,ur,-31.4,-1]]){
   place(atom,uc,1.349,axis);
   place(uh[t],atom,1.008,axis+180+s*119.1);
   place(uh[t+1],atom,1.001,axis+180-s*120.5);
  }
  const thionyl=db.SOCl2,phosphoryl=db.POCl3;
  thionyl.initialView=[2.706,.336];phosphoryl.initialView=[2.829,.168];
  {
   const [s,o,l,r]=thionyl.atomsRaw;
   origin(s);place(o,s,1.443,90);
   pair(l,r,s,2.076,90,106.3,96.1,90);
   Object.assign(thionyl,{angle:'O–S–Cl 106.3°、Cl–S–Cl 96.1°',shape:'三角錐形'});
  }
  {
   const [p,o,...cl]=phosphoryl.atomsRaw;
   origin(p);place(o,p,1.455,90);
   cl.forEach((a,i)=>place(a,p,1.989,90,114.8,i*120));
   Object.assign(phosphoryl,{angle:'O–P–Cl 114.8°、Cl–P–Cl 103.7°',shape:'近四面體形'});
  }
  // Place the double bond along x in every isomer to preserve the comparison.
  const offset=(a,c,phase)=>{
   const norm=Math.hypot(a.x-c.x,a.y-c.y),x=(a.x-c.x)/norm,y=(a.y-c.y)/norm;
   a.lp3d=[0,120,240].map(t=>{
    const phi=(t+phase)*Math.PI/180,u=Math.sqrt(8)*Math.cos(phi)/3;
    return {x:x/3-y*u,y:y/3+x*u,z:Math.sqrt(8)*Math.sin(phi)/3};
   });
  };
  function halogenPairs(m,phase){
   const [a,b,l,r]=m.atomsRaw;
   offset(l,a,phase);
   offset(r,m.fullKey.includes('1,1-')?a:b,m.fullKey.includes('反')?-phase:180-phase);
  }
  function backbone(m,r){
   const [a,b]=m.atomsRaw;
   origin(a);a.x=-25*r;place(b,a,r,0);
   m.initialView=[.041,.588];
   return m.atomsRaw;
  }
  for(const m of variants('N2F2')){
   const cis=m.fullKey.includes('順式'),bend=cis?114.5:106,r=cis?1.384:1.40;
   const [a,b,l,rgt]=backbone(m,cis?1.214:1.21);
   place(l,a,r,bend);place(rgt,b,r,180+(cis?-bend:bend));
   halogenPairs(m,cis?35:30);
   Object.assign(m,{angle:'F–N–N 約 '+bend+'°',shape:'平面形',mp:cis?'低於 −196 °C':'−172',bp:cis?'−105.7':'−111.4'});
  }
  for(const m of variants('C2H2Cl2')){
   m.shape='分子共平面，碳呈平面三角形';
   if(m.fullKey.includes('1,1-')){
    const [a,b,l,r,h,i]=backbone(m,1.324);
    place(l,a,1.710,122.75);place(r,a,1.710,-122.75);
    place(h,b,1.070,60);place(i,b,1.070,-60);
    halogenPairs(m,65);
    Object.assign(m,{angle:'Cl–C–Cl 114.5°、H–C–H 120°',mp:'−122.5',bp:'31.7'});
   }else{
    const cis=m.fullKey.includes('順-');
    // Z: CCCBDB. E: IR substitution structure (J. Phys. Chem. A, 1998).
    const [cc,ccl,ch,acl,ah]=cis?[1.317,1.717,1.101,124.2,123.2]:[1.305,1.740,1.078,119.9,125.3];
    const [a,b,l,r,h,i]=backbone(m,cc);
    place(l,a,ccl,acl);place(r,b,ccl,180+(cis?-acl:acl));
    place(h,a,ch,-ah);place(i,b,ch,180+(cis?ah:-ah));
    halogenPairs(m,35);
    Object.assign(m,{angle:'Cl–C–C '+acl+'°、H–C–C '+ah+'°',mp:cis?'−80.0':'−49.8'});
   }
  }
  // Preserve the database atom indices. Hydrogen positions complete the
  // measured or idealized carbon skeleton without changing bond topology.
  const xyz=(a,x,y,z)=>Object.assign(a,{x,y,z});
  const vector=(a,b)=>[a.x-b.x,a.y-b.y,a.z-b.z];
  const norm=v=>v.map(x=>x/Math.hypot(...v));
  const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
  const combine=(u,v,a,b)=>u.map((x,i)=>a*x+b*v[i]);
  const shift=(a,c,v,r)=>xyz(a,...[c.x,c.y,c.z].map((x,i)=>x+50*r*v[i]));
  const methylAt=(hs,c,base,ref,angle=110,phase=180)=>{
   const axis=norm(vector(base,c)),side=norm(cross(axis,vector(ref,base))),flat=cross(side,axis);
   hs.forEach((h,i)=>{
    const t=deg*(phase+120*i),radial=combine(flat,side,Math.cos(t),Math.sin(t));
    shift(h,c,combine(axis,radial,Math.cos(angle*deg),Math.sin(angle*deg)),1.09);
   });
  };
  const methyleneAt=(a,b,c,l,r,span=107.5,ra=1.09,rb=1.09)=>{
   const u=norm(vector(c,l)),v=norm(vector(c,r));
   const out=norm(combine(u,v,1,1)),normal=norm(cross(u,v));
   const x=Math.cos(span*deg/2),y=Math.sin(span*deg/2);
   shift(a,c,combine(out,normal,x,y),ra);
   shift(b,c,combine(out,normal,x,-y),rb);
  };
  const pentane=name=>db.C5H12.variants['C5H12|'+name];
  const c4=name=>db.C4H8.variants['C4H8|'+name];
  {
   const m=pentane('正戊烷'),[a,b,c,d,e,...h]=m.atomsRaw;
   Object.assign(m,{pg:'C2v',shape:'全反式鋸齒狀碳鏈',angle:'C–C–C 約 112.9°'});
   origin(a);a.y=-21;
   place(b,a,1.531,33.55);place(c,a,1.531,146.45);
   place(d,b,1.531,-33.55);place(e,c,1.531,213.55);
   methyleneAt(h[0],h[1],a,b,c);methyleneAt(h[2],h[3],b,a,d);methyleneAt(h[4],h[5],c,a,e);
   methylAt(h.slice(6,9),d,b,a,110.4);methylAt(h.slice(9),e,c,a,110.4);
  }
  {
   const m=pentane('異戊烷'),[a,b,c,d,e,...h]=m.atomsRaw;
   Object.assign(m,{pg:'C1',shape:'支鏈，碳周圍近四面體形',angle:'近四面體角（示意）',bp:'28.0'});
   xyz(a,-40,0,0);place(b,a,1.53,0);place(e,b,1.53,68);
   place(c,a,1.53,0,111,180);place(d,a,1.53,0,111,60);place(h[0],a,1.09,0,108,-60);
   methyleneAt(h[1],h[2],b,a,e);
   methylAt(h.slice(3,6),c,a,b);methylAt(h.slice(6,9),d,a,b);methylAt(h.slice(9),e,b,a);
  }
  {
   const m=pentane('新戊烷'),[a,...rest]=m.atomsRaw;
   Object.assign(m,{angle:'C–C–C 109.5°',shape:'四個甲基呈正四面體排列'});
   origin(a);
   [[-1,-1,1],[1,-1,-1],[-1,1,-1],[1,1,1]].forEach((v,i)=>shift(rest[i],a,norm(v),1.537));
   for(let i=0;i<4;i++)methylAt(rest.slice(4+3*i,7+3*i),rest[i],a,rest[(i+1)%4],112.2);
  }
  {
   const m=c4('1-丁烯'),[a,b,c,d,...h]=m.atomsRaw;
   Object.assign(m,{pg:'C1',shape:'雙鍵區共平面，碳鏈扭轉',angle:'雙鍵碳周圍約 120°、飽和碳近四面體角'});
   xyz(c,-27,-26,0);place(d,c,1.34,180);place(a,c,1.51,56);
   place(b,a,1.53,236,112,58.8);
   methyleneAt(h[0],h[1],a,c,b);methylAt(h.slice(2,5),b,a,c);
   place(h[5],c,1.085,-62);place(h[6],d,1.085,121);place(h[7],d,1.085,-121);
  }
  for(const cis of [true,false]){
   const m=c4(cis?'順-2-丁烯':'反-2-丁烯'),[a,b,c,d,h,i,...hs]=m.atomsRaw;
   const angle=cis?125.4:123.8,r=cis?1.506:1.508,cc=cis?1.346:1.347;
   Object.assign(m,{shape:'雙鍵區共平面，甲基碳近四面體形',angle:'C–C=C '+angle+'°'});
   xyz(a,-25*cc,cis?-28:0,0);place(b,a,cc,0);
   place(c,a,r,angle);place(d,b,r,180+(cis?-angle:angle));
   place(h,a,1.085,-118);place(i,b,1.085,cis?298:62);
   methylAt(hs.slice(0,3),c,a,b,110,0);methylAt(hs.slice(3),d,b,a,110,0);
  }
  {
   const m=c4('2-甲基丙烯'),[a,b,c,d,...h]=m.atomsRaw;
   Object.assign(m,{shape:'雙鍵區共平面，甲基碳近四面體形',angle:'甲基間 115.3°、C–C=C 122.4°',mp:'−140.7'});
   origin(a);place(d,a,1.33,90);place(b,a,1.51,212.35);place(c,a,1.51,-32.35);
   methylAt(h.slice(0,3),b,a,d,110.7,0);methylAt(h.slice(3,6),c,a,d,110.7,0);
   place(h[6],d,1.085,30.75);place(h[7],d,1.085,149.25);
  }
  {
   const m=c4('環丁烷'),atoms=m.atomsRaw;
   Object.assign(m,{pg:'D2d',shape:'四元環沿對角線折起',angle:'環內約 88.1°、折疊角約 29.8°'});
   const t=Math.tan(14.9*deg)/Math.SQRT2,w=25*1.5474/Math.hypot(1,t);
   [[1,1,1],[-1,1,-1],[-1,-1,1],[1,-1,-1]].forEach(([x,y,z],i)=>xyz(atoms[i],x*w,y*w,z*w*t));
   for(let i=0;i<4;i++){
    const j=4+2*i;
    methyleneAt(atoms[j+(i%2)],atoms[j+1-(i%2)],atoms[i],atoms[(i+1)%4],atoms[(i+3)%4],109.15,1.083,1.081);
   }
  }
  {
   const m=c4('甲基環丙烷'),[a,b,c,d,h,i,j,k,l,...hs]=m.atomsRaw;
   Object.assign(m,{shape:'三元環，甲基伸出環平面',angle:'環內約 60°（示意）',mp:'−177.2'});
   xyz(a,-21,0,0);place(b,a,1.51,-30);place(c,a,1.51,30);
   place(d,a,1.52,0,125,-90);place(h,a,1.09,0,125,90);
   methyleneAt(i,j,b,c,a,114);methyleneAt(k,l,c,a,b,114);
   methylAt(hs,d,a,h);
  }
  pentane('正戊烷').initialView=[.697,0];
  pentane('異戊烷').initialView=[-.574,.588];
  pentane('新戊烷').initialView=[0,0];
  c4('1-丁烯').initialView=[-.287,-.504];
  c4('順-2-丁烯').initialView=[0,-.882];
  c4('反-2-丁烯').initialView=[.041,.798];
  c4('2-甲基丙烯').initialView=[.738,0];
  // Uniformly enlarge the compact ring models to keep projected H atoms distinct.
  for(const [name,scale,pose] of [['環丁烷',1.51,[-.82,-.378]],['甲基環丙烷',1.30,[.492,-.924]]]){
   const m=c4(name);m.initialView=pose;
   for(const atom of m.atomsRaw)xyz(atom,atom.x*scale,atom.y*scale,atom.z*scale);
  }
  // Heptanes. Point groups refer to these illustrative conformers.
  const buildHeptane=(name,pg,path,branches,custom)=>{
   const m=db.C7H16.variants['C7H16|'+name],a=m.atomsRaw,r=1.534;
   const near=a.map(()=>[]);
   for(const [i,j] of m.bondsRaw){near[i].push(j);near[j].push(i)}
   origin(a[path[0]]);
   for(let i=1;i<path.length;i++)place(a[path[i]],a[path[i-1]],r,i%2?33.7:-33.7);
   for(const [c,l,b,i,j] of branches)methyleneAt(a[i],a[j],a[c],a[l],a[b],109,i<7?r:1.09,j<7?r:1.09);
   if(custom)custom(a,r);
   for(let i=0;i<7;i++){
    const cs=near[i].filter(j=>j<7),hs=near[i].filter(j=>j>=7).map(j=>a[j]);
    if(cs.length===2)methyleneAt(...hs,a[i],a[cs[0]],a[cs[1]]);
    if(cs.length===1)methylAt(hs,a[i],a[cs[0]],a[near[cs[0]].find(j=>j<7&&j!==i)]);
   }
   const offset=['x','y','z'].map(k=>a.reduce((s,p)=>s+p[k],0)/a.length);
   for(const p of a)xyz(p,p.x-offset[0],p.y-offset[1],p.z-offset[2]);
   const views={
    '正庚烷':[-0.656,-0.042],
    '2-甲基己烷':[-0.697,-0.042],
    '3-甲基己烷':[0.697,-0.168],
    '2,2-二甲基戊烷':[-0.697,-0.042],
    '2,4-二甲基戊烷':[0.656,-0.126],
    '2,3-二甲基戊烷':[0.738,0.21],
    '3,3-二甲基戊烷':[0,1.428],
    '3-乙基戊烷':[0.41,-0.714],
    '2,2,3-三甲基丁烷':[0.533,0.42],
   };
   Object.assign(m,{pg,initialView:views[name],shape:'各碳近四面體形',angle:'局部約 109.5°（示意）'});
   return m;
  };
  buildHeptane('正庚烷','C2v',[5,3,1,0,2,4,6],[]).angle='C–C–C 約 112.6°';
  buildHeptane('2-甲基己烷','C1',[4,0,1,2,3,6],[[0,4,1,5,7]]);
  buildHeptane('3-甲基己烷','C1',[6,3,1,0,2,5],[[0,1,2,4,7]]);
  buildHeptane('2,2-二甲基戊烷','Cs',[5,0,1,2,6],[[0,5,1,3,4]]);
  buildHeptane('2,4-二甲基戊烷','C2',[3,1,0,2,5],[[1,0,3,4,9],[2,0,5,6,10]]);
  buildHeptane('2,3-二甲基戊烷','C1',[4,1,0,2,6],[[0,1,2,7,3],[1,4,0,8,5]]).mp='−123.8（NIST 收錄，1961）';
  buildHeptane('3,3-二甲基戊烷','C2v',[5,1,0,2,6],[[0,1,2,3,4]]);
  buildHeptane('3-乙基戊烷','C3',[0],[],(a,r)=>{
   xyz(a[7],0,0,54.5);
   for(let i=1;i<=3;i++){
    place(a[i],a[0],r,i*120,19.47,-90);
    const u=norm(vector(a[0],a[i])),v=norm(cross(u,[0,0,1]));
    const w=combine(cross(v,u),v,.5,Math.sqrt(.75));
    shift(a[i+3],a[i],combine(u,w,Math.cos(112.6*deg),Math.sin(112.6*deg)),r);
   }
  });
  buildHeptane('2,2,3-三甲基丁烷','Cs',[0],[],(a,r)=>{
   place(a[1],a[0],r,0);
   for(let i=0;i<3;i++){
    place(a[i+2],a[0],r,0,110,120*i);
    place(a[[7,5,6][i]],a[1],i?r:1.09,180,110,120*i);
   }
  });
  // C5H10: idealized conformers. Keep the double bond and its four immediate neighbours planar.
  const c5h10=(name,pg,build,ring,angle)=>{
   const m=db.C5H10.variants['C5H10|'+name],a=m.atomsRaw;
   const methyl=(i,h,b,ref,phase=180)=>methylAt(a.slice(h,h+3),a[i],a[b],a[ref],110,phase);
   const ch2=(i,h,l,r,span)=>methyleneAt(a[h],a[h+1],a[i],a[l],a[r],span);
   build(a,methyl,ch2);
   const mid=['x','y','z'].map(k=>a.reduce((s,p)=>s+p[k],0)/a.length);
   // Uniform display scale for compact rings prevents projected hydrogen overlap.
   const [zoom,...view]={
    '1-戊烯':[1,0.041,-0.714],
    '順-2-戊烯':[1,-0.041,0.756],
    '反-2-戊烯':[1,0,0.798],
    '2-甲基-1-丁烯':[1,0.041,-0.714],
    '2-甲基-2-丁烯':[1,-0.041,-0.84],
    '3-甲基-1-丁烯':[1,-0.123,0.672],
    '環戊烷':[1.29,0.738,-0.252],
    '甲基環丁烷':[1.62,-0.792,-0.495],
    '1,1-二甲基環丙烷':[1.5,0.82,0.588],
    '順-1,2-二甲基環丙烷':[1.62,-0.792,0.858],
    '反-1,2-二甲基環丙烷':[1.62,-0.858,0.66],
    '乙基環丙烷':[1.62,-1.188,-0.957],
   }[name];
   m.initialView=view;
   for(const p of a)xyz(p,(p.x-mid[0])*zoom,(p.y-mid[1])*zoom,(p.z-mid[2])*zoom);
   m.pg=pg;m.shape=ring||'雙鍵區共平面，飽和碳近四面體形';
   m.angle=angle||'雙鍵處約 120°，飽和碳約 109.5°';
   return m;
  };
  const vinyl=(a,c,l,r,h)=>{
   origin(a[l]);place(a[r],a[l],1.34,0);place(a[c],a[l],1.51,124);
   place(a[h],a[l],1.085,-118);place(a[13],a[r],1.085,59);place(a[14],a[r],1.085,-59);
  };
  c5h10('1-戊烯','Cs',(a,me,ch2)=>{
   vinyl(a,1,3,4,12);place(a[0],a[1],1.534,56);place(a[2],a[0],1.534,124);
   ch2(0,5,1,2);ch2(1,7,0,3);me(2,9,0,1);
  });
  for(const cis of [true,false]){
   c5h10(cis?'順-2-戊烯':'反-2-戊烯','C1',(a,me,ch2)=>{
    const s=cis?1:-1,t=cis?125:124;
    origin(a[1]);place(a[3],a[1],1.34,0);
    place(a[0],a[1],1.51,t);place(a[4],a[3],1.51,s*(180-t));
    place(a[7],a[1],1.085,t/2-180);place(a[11],a[3],1.085,-s*t/2);
    place(a[2],a[0],1.534,t+180,112,cis?119:120);
    ch2(0,5,1,2);me(2,8,0,1);me(4,12,3,1,0);
   });
  }
  c5h10('2-甲基-1-丁烯','C1',(a,me,ch2)=>{
   origin(a[1]);place(a[4],a[1],1.34,0);
   place(a[0],a[1],1.51,122);place(a[3],a[1],1.51,-122);
   place(a[13],a[4],1.085,59);place(a[14],a[4],1.085,-59);
   place(a[2],a[0],1.534,302,112,120);ch2(0,5,1,2);me(2,7,0,1);me(3,10,1,4,0);
  });
  c5h10('2-甲基-2-丁烯','Cs',(a,me)=>{
   origin(a[0]);place(a[1],a[0],1.34,0);place(a[2],a[0],1.51,125);
   place(a[3],a[0],1.51,-120);place(a[4],a[1],1.51,54);place(a[5],a[1],1.085,-63);
   me(2,6,0,1,0);me(3,9,0,1,0);me(4,12,1,0,0);
  });
  c5h10('3-甲基-1-丁烯','Cs',(a,me)=>{
   vinyl(a,0,3,4,12);place(a[5],a[0],1.09,55);
   methyleneAt(a[1],a[2],a[0],a[3],a[5],112,1.534,1.534);
   me(1,6,0,3);me(2,9,0,3);
  });
  c5h10('環戊烷','Cs',(a,me,ch2)=>{
   const r=1.535;
   origin(a[3]);place(a[4],a[3],r,0);place(a[1],a[3],r,107);place(a[2],a[4],r,73);
   const w=(a[2].x-a[1].x)/2,z=.38*50*r;
   xyz(a[0],25*r,a[1].y+Math.sqrt((50*r)**2-w*w-z*z),z);
   const cycle=[0,1,3,4,2];
   cycle.forEach((j,i)=>ch2(j,5+2*j,cycle[(i+4)%5],cycle[(i+1)%5]));
  },'五元環，信封式構形','環內約 105°（示意）');
  c5h10('甲基環丁烷','Cs',(a,me,ch2)=>{
   const t=Math.tan(10.65*deg)/Math.SQRT2,w=25*1.545/Math.hypot(1,t);
   [[1,1,1],[-1,1,-1],[1,-1,-1],[-1,-1,1]].forEach(([x,y,z],i)=>xyz(a[i],x*w,y*w,z*w*t));
   methyleneAt(a[5],a[4],a[0],a[1],a[2],111,1.09,1.52);
   ch2(1,6,0,3,109);ch2(2,8,0,3,109);ch2(3,10,1,2,109);me(4,12,0,5);
  },'四元環折起，甲基朝外','環內約 89°（示意）');
  const smallRing=(name,pg,substitute)=>c5h10(name,pg,(a,me,ch2)=>{
   origin(a[0]);place(a[1],a[0],1.51,0);place(a[2],a[0],1.51,60);
   substitute(a,me,ch2);
  },'三元環，取代基伸出環平面','環內約 60°（示意）');
  smallRing('1,1-二甲基環丙烷','C2v',(a,me,ch2)=>{
   methyleneAt(a[3],a[4],a[0],a[1],a[2],115,1.51,1.51);
   ch2(1,5,0,2,114);ch2(2,7,0,1,114);me(3,9,0,4);me(4,12,0,3);
  });
  for(const cis of [true,false]){
   smallRing(cis?'順-1,2-二甲基環丙烷':'反-1,2-二甲基環丙烷',cis?'Cs':'C2',(a,me,ch2)=>{
    methyleneAt(a[3],a[5],a[0],a[1],a[2],114,1.51,1.09);
    methyleneAt(a[4],a[6],a[1],a[cis?2:0],a[cis?0:2],114,1.51,1.09);
    ch2(2,7,0,1,114);me(3,9,0,5);me(4,12,1,6);
   });
  }
  smallRing('乙基環丙烷','Cs',(a,me,ch2)=>{
   methyleneAt(a[3],a[5],a[0],a[1],a[2],114,1.51,1.09);
   place(a[4],a[3],1.534,210,11,-90);
   ch2(1,6,0,2,114);ch2(2,8,0,1,114);ch2(3,10,0,4);me(4,12,3,0);
  });
  // C8 aromatics: equal ring distances independent of the Kekulé bond labels.
  // Point groups apply to one idealized rotamer including methyl hydrogens.
  const arylCenter={x:0,y:0,z:0};
  for(const m of [...variants('C8H10'),db.C6H5CH2CH3]){
   const a=m.atomsRaw,name=m.fullKey.split('|')[1];
   m.initialView={'乙苯':[-.205,.38],'鄰二甲苯':[.615,.294],'間二甲苯':[-.451,.462],'對二甲苯':[.656,-.42]}[name];
   const aryl=(i,az,h)=>{
    place(a[i],arylCenter,1.397,az);
    if(h!==null)place(a[h],a[i],1.085,az);
   };
   if(name==='乙苯'){
    for(let i=2;i<8;i++)aryl(i,180+(i-2)*60,i===2?null:i+10);
    place(a[1],a[2],1.51,180);place(a[0],a[1],1.53,0,113,90);
    methyleneAt(a[11],a[12],a[1],a[2],a[0]);methylAt(a.slice(8,11),a[0],a[1],a[2]);
    m.pg='Cs';m.symVectors={s:[0,1,0]};
   }else{
    const [pg,angles,ringH]={
     '鄰二甲苯':['C2v',[60,120,0,180,-60,-120],[8,11,9,10]],
     '間二甲苯':['Cs',[150,30,90,210,330,270],[8,9,10,11]],
     '對二甲苯':['C2h',[0,180,-60,-120,60,120],[8,9,10,11]]
    }[name];
    m.pg=pg;
    m.symVectors=pg==='C2h'?{C2:[0,0,1],sh:[0,0,1],i:[0,0,0]}:
     pg==='Cs'?{s:[0,0,1]}:{C2:[0,1,0],sv1:[0,0,1],sv2:[1,0,0]};
    angles.forEach((az,i)=>aryl(i,az,i<2?null:ringH[i-2]));
    for(let i=0;i<2;i++){
     const az=angles[i],c=a[i+6];
     place(c,a[i],1.51,az);
     const phase=name==='鄰二甲苯'&&i===0?0:180;
     for(let j=0;j<3;j++)place(a[12+3*i+j],c,1.09,az+180,110,phase+120*j);
    }
   }
   m.shape='苯環共平面，側鏈碳近四面體形';
   m.angle='苯環約 120°，側鏈約 109.5°';
   const mid=['x','y','z'].map(k=>a.reduce((s,p)=>s+p[k],0)/a.length);
   const zoom=1.12;
   for(const p of a)xyz(p,(p.x-mid[0])*zoom,(p.y-mid[1])*zoom,(p.z-mid[2])*zoom);
  }
  // C6H12O6. Lesson coordinates use y up, whereas the SVG camera has y down
  // and positive z towards the viewer. The three original models already use screen axes.
  const hexoses={
   '半乳糖':['β-D-吡喃半乳糖（六員環）','約 167–170 °C（分解）'],
   '葡萄糖':['β-D-吡喃葡萄糖（六員環）','無水 α 約 146 °C，β 約 150 °C'],
   '果糖':['β-D-吡喃果糖（六員環）','約 100–104 °C（分解，依測法而異）'],
   '開鏈葡萄糖':['開鏈，C1 為醛基碳','不適用（溶液中開鏈型）'],
   'α-D-葡萄糖':['六員環，C1 羥基與 C6 異側','約 146 °C（無水晶體）'],
   'β-D-葡萄糖':['六員環，C1 羥基與 C6 同側','約 150 °C（無水晶體）'],
   '開鏈果糖':['開鏈，C2 為酮基碳','不適用（溶液中開鏈型）'],
   'β-D-呋喃果糖':['五員環，C2 羥基與 C6 同側','未列單一環型熔點']
  };
  for(const [name,[shape,mp]] of Object.entries(hexoses)){
   const m=db.C6H12O6.variants['C6H12O6|'+name];
   m.initialView={
    '半乳糖':[-0.697,0.21],
    '葡萄糖':[0.533,-0.798],
    '果糖':[-0.123,-0.798],
    '開鏈葡萄糖':[-0.205,-0.966],
    'α-D-葡萄糖':[0,-0.924],
    'β-D-葡萄糖':[0.41,-0.756],
    '開鏈果糖':[-0.082,-0.252],
    'β-D-呋喃果糖':[0.328,-0.714],
   }[name];
   const lesson=m.atomsRaw[0].elem==='C',open=name.startsWith('開鏈');
   const factor=lesson?1.58:1.42;
   for(const p of m.atomsRaw)xyz(p,p.x*factor,p.y*factor*(lesson?-1:1),p.z*factor);
   Object.assign(m,{shape,mp,pg:'C1',bp:open||name==='β-D-呋喃果糖'?'不適用':'分解',
    angle:open?'羰基碳約 120°，其餘約 109.5°':'碳周圍近四面體，約 109.5°'});
  }
  // Representative planar conformers. Only the cis diacid has a facing OH and carbonyl.
  const organicVariant=(key,name)=>db[key].variants[key+'|'+name];
  for(const cis of [true,false]){
   const m=organicVariant('C4H4O4',cis?'順丁烯二酸':'反丁烯二酸');
   const [a,b,l,r,oh,co,rh,rc,h,k,u,v]=m.atomsRaw,t=cis?130:124;
   xyz(a,-33.5,0,0);xyz(b,33.5,0,0);
   place(l,a,1.49,t);place(h,a,1.085,t/2-180);
   place(oh,l,1.33,t-64);place(co,l,1.215,t+54);
   place(u,oh,.975,t+(cis?223:8));
   if(cis){
    place(r,b,1.49,180-t);place(k,b,1.085,-t/2);
    place(rh,r,1.33,-14);place(rc,r,1.215,104);place(v,rh,.975,58);
    Object.assign(m,{pg:'Cs',symVectors:{s:[0,0,1]},shape:'近共平面，兩羧基同側',bp:'約 135 °C 分解'});
   }else{
    for(const [p,q] of [[r,l],[k,h],[rh,oh],[rc,co],[v,u]])xyz(p,-q.x,-q.y,0);
    Object.assign(m,{pg:'C2h',symVectors:{C2:[0,0,1],sh:[0,0,1],i:[0,0,0]},shape:'平面構形，兩羧基異側',bp:'加熱可昇華、分解'});
   }
   m.angle='各碳近 120°（示意）';
  }
  {
   const m=organicVariant('C3H6','丙烯'),[c,a,b,d,e,f,h,j,k]=m.atomsRaw;
   origin(a);place(b,a,1.353,0);place(c,a,1.488,124.8);
   place(h,a,1.085,-117.6);place(j,b,1.085,59);place(k,b,1.085,-59);
   methylAt([d,e,f],c,a,b,110,0);m.angle='C–C=C 約 124.8°，甲基約 109.5°';
  }
  {
   const m=organicVariant('C3H6','環丙烷'),a=m.atomsRaw;
   for(let i=0;i<3;i++)place(a[i],arylCenter,1.501/Math.sqrt(3),-90+120*i);
   for(let i=0;i<3;i++)methyleneAt(a[3+2*i],a[4+2*i],a[i],a[(i+1)%3],a[(i+2)%3],114.5,1.083,1.083);
   m.angle='環內 60°，H–C–H 約 114.5°';m.shape='三元環，碳骨架共平面';
  }
  for(const name of ['1-丙醇','2-丙醇','甲乙醚']){
   const m=organicVariant('C3H8O',name),a=m.atomsRaw,[o,c,d,e]=a;
   origin(c);
   if(name==='1-丙醇'){
    place(e,c,1.53,214);place(d,c,1.53,-34);place(o,d,1.43,34);place(a[11],o,.96,-38);
    methyleneAt(a[4],a[5],c,d,e);methyleneAt(a[6],a[7],d,c,o);methylAt(a.slice(8,11),e,c,d);
   }else if(name==='2-丙醇'){
    place(o,c,1.43,-90);place(a[4],c,1.09,19);place(a[11],o,.96,198);
    methyleneAt(d,e,c,o,a[4],112,1.53,1.53);
    methylAt(a.slice(5,8),d,c,o);methylAt(a.slice(8,11),e,c,o);
    for(const p of a)xyz(p,-p.z,p.y,p.x);
    m.symVectors={s:[1,0,0]};
   }else{
    origin(o);place(c,o,1.415,145.85);place(d,o,1.407,34.15);place(e,d,1.521,-34);
    methylAt(a.slice(4,7),c,o,d);methyleneAt(a[7],a[8],d,o,e);methylAt(a.slice(9),e,d,o);
    m.angle='C–O–C 約 111.7°，碳周圍約 109.5°';
    m.mp='−113 °C（PubChem 收錄）';
   }
  }
  for(const key of ['C4H4O4','C3H6','C3H8O'])for(const m of variants(key)){
   const a=m.atomsRaw,mid=['x','y','z'].map(k=>a.reduce((s,p)=>s+p[k],0)/a.length);
   const factor=m.fullKey.endsWith('環丙烷')?1.68:1.16;
   m.initialView={
    '順丁烯二酸':[0.41,-0.126],
    '反丁烯二酸':[-0.082,-0.126],
    '丙烯':[0.123,-0.294],
    '環丙烷':[-0.861,0.042],
    '1-丙醇':[0.492,0],
    '2-丙醇':[0.164,-0.672],
    '甲乙醚':[-0.533,-0.084],
   }[m.fullKey.split('|')[1]];
   for(const p of a)xyz(p,(p.x-mid[0])*factor,(p.y-mid[1])*factor,(p.z-mid[2])*factor);
  }
  // Staggered chloroalkanes. Keep the original indices used by the bond tables.
  const chloroModels=[
   ['C3H6Cl2','1,1-二氯丙烷','資料待核','88.1'],
   ['C3H6Cl2','1,2-二氯丙烷','−100.5','96.3'],
   ['C3H6Cl2','1,3-二氯丙烷','−99.5 °C（WHO）','120.4'],
   ['C3H6Cl2','2,2-二氯丙烷','約 −34 °C','69.3'],
   ['C3H7Cl','1-氯丙烷','−122.9','46.6'],
   ['C3H7Cl','2-氯丙烷','−117.2','35.7'],
   ['C2H4Cl2','1,1-二氯乙烷','−97','57.3'],
   ['C2H4Cl2','1,2-二氯乙烷','−35.7','83.5']
  ];
  for(const [i,[key,name,mp,bp]] of chloroModels.entries()){
   const m=organicVariant(key,name),a=m.atomsRaw;
   const [c,d,e]=a.filter(p=>p.elem==='C'),h=a.filter(p=>p.elem==='H');
   const [l,r]=a;
   origin(c);
   if(i<5){
    place(d,c,1.53,34);place(e,c,1.53,146);
    if(i===3){
     methyleneAt(l,r,c,d,e,110,1.78,1.78);
     methylAt(h.slice(0,3),d,c,e);methylAt(h.slice(3),e,c,d);
    }else{
     if(i===1)methyleneAt(l,h[0],c,d,e,109,1.79);
     else methyleneAt(h[0],h[1],c,d,e);
     if(i===0){
      place(h[2],d,1.09,-34);methyleneAt(l,r,d,c,h[2],110,1.78,1.78);
     }else{
      const cl=i===1?r:l,j=i===1?1:2;
      place(cl,d,1.79,-35);methyleneAt(h[j],h[j+1],d,c,cl);
     }
     if(i===2){
      place(r,e,1.79,215);methyleneAt(h[4],h[5],e,c,r);
     }else methylAt(h.slice(-3),e,c,d);
    }
   }else if(i===5){
    place(l,c,1.79,-90);place(h[0],c,1.09,19);
    methyleneAt(d,e,c,l,h[0],112,1.53,1.53);
    methylAt(h.slice(1,4),d,c,l);methylAt(h.slice(4),e,c,l);
   }else{
    place(d,c,1.53,180);
    if(i===6){
     place(h[0],c,1.09,70);methyleneAt(l,r,c,d,h[0],110,1.77,1.77);
     methylAt(h.slice(1),d,c,h[0]);
    }else{
     place(l,c,1.79,69);place(r,d,1.79,249);
     methyleneAt(h[0],h[1],c,d,l);methyleneAt(h[2],h[3],d,c,r);
    }
   }
   if(m.pg==='Cs')m.symVectors={s:[0,0,1]};
   if(m.pg==='C2v')m.symVectors={C2:[0,1,0],sv1:[0,0,1],sv2:[1,0,0]};
   if(m.pg==='C2h')m.symVectors={C2:[0,0,1],sh:[0,0,1],i:[0,0,0]};
   const mid=['x','y','z'].map(k=>a.reduce((s,p)=>s+p[k],0)/a.length);
   m.initialView=[[-.451,-.042],[.533,-.042],[.861,-.252],[-.533,-.042],[.451,0],[-.164,.882],[.369,-.126],[-.328,.924]][i];
   const scale=[1.19,1.19,.93,1.09,1.19,1.19,1.07,1.19][i];
   for(const p of a)xyz(p,(p.x-mid[0])*scale,(p.y-mid[1])*scale,(p.z-mid[2])*scale);
   Object.assign(m,{mp,bp,shape:['同碳二氯，末端取代','鄰碳二氯，含手性中心','兩端取代，雙反式構形','同碳二氯，中央取代','一級鹵代烷，反式構形','二級鹵代烷','同碳二氯，交錯構形','鄰碳二氯，反式構形'][i]});
  }
  // The isomers share an inventory group, but keep distinct atom and bond tables.
  for(const key of ['C2H4O2','C6H4Cl2','C7H7Cl'])for(const m of variants(key)){
   const a=m.atomsRaw,name=m.fullKey.split('|')[1];
   m.symVectors={s:[0,0,1]};
   if(key==='C2H4O2'){
    const [o,d,me,c,h,j,k,u]=a;
    origin(c);
    if(name==='乙酸'){
     place(me,c,1.517,180);place(o,c,1.361,69.4);place(d,c,1.212,-53.4);
     place(u,o,.97,-3.6);methylAt([h,j,k],me,c,o);
     Object.assign(m,{angle:'O–C–O 約 123°，甲基約 109.5°',shape:'羧基共平面，甲基碳呈四面體',bp:'118.1'});
    }else{
     place(o,c,1.334,180);place(d,c,1.2,-54.1);place(u,c,1.101,70.7);
     place(me,o,1.437,-114.8);methylAt([h,j,k],me,o,c);
     Object.assign(m,{angle:'O–C–O 約 125.9°，C–O–C 約 114.8°',shape:'酯基共平面，甲基碳呈四面體',mp:'約 −100 °C',bp:'約 32 °C'});
    }
   }else if(key==='C6H4Cl2'){
    const pos='鄰間對'.indexOf(name[0])+1;
    let h=8;
    for(let j=0;j<6;j++){
     const az=60*j-(pos===1?90:0)-30*pos,cl=j===0||j===pos;
     place(a[j],arylCenter,1.397,az);
     place(a[cl?(j===0?6:7):h++],a[j],cl?1.74:1.084,az);
    }
    m.mp=['−17','−24.8','約 53 °C'][pos-1];
    m.shape=['鄰位，苯環平面','間位，苯環平面','對位，苯環平面'][pos-1];
    m.symVectors=pos===3?{C2:[0,0,1],i:[0,0,0],sh:[0,0,1],sv:[1,0,0]}:
     {C2:pos===1?[0,1,0]:[1,0,0],sv1:[0,0,1],sv2:pos===1?[1,0,0]:[0,1,0]};
   }else{
    const pos=name==='氯化苄'?0:'鄰間對'.indexOf(name[0])+1;
    const ring=[1,2,5,7,6,3],hs=[[8,12,14,13,9],[null,12,14,13,8],[8,null,14,13,9],[8,13,null,14,9]][pos];
    ring.forEach((i,j)=>{
     const az=60*j-90;
     place(a[i],arylCenter,1.397,az);
     if(j===0)place(a[4],a[i],1.51,az);
     else if(j===pos)place(a[0],a[i],1.74,az);
     else place(a[hs[j-1]],a[i],1.084,az);
    });
    if(!pos){
     place(a[0],a[4],1.79,-90,69,90);
     methyleneAt(a[10],a[11],a[4],a[1],a[0]);
     m.symVectors={s:[1,0,0]};
    }else{
     methylAt((pos===1?[9,10,11]:[10,11,12]).map(i=>a[i]),a[4],a[1],a[2]);
    }
    m.pg='Cs';
    m.shape=pos?'苯環平面，甲基碳呈四面體':'苯環平面，苄位碳呈四面體';
    m.angle='環內約 120°，側鏈碳約 109.5°';
    m.mp=['−39.2','−35','−47.8','7.4'][pos];
   }
   const mid=['x','y','z'].map(k=>a.reduce((s,p)=>s+p[k],0)/a.length);
   m.initialView={'乙酸':[.287,-.21],'甲酸甲酯':[.369,-.21],'鄰二氯苯':[.3,-.21],'間二氯苯':[0,0],'對二氯苯':[0,0],
    '氯化苄':[-.328,0],'鄰氯甲苯':[.533,-.63],'間氯甲苯':[.246,-.63],'對氯甲苯':[.205,-.63]}[name];
   const scale=key==='C2H4O2'?1.28:1.04;
   for(const p of a)xyz(p,(p.x-mid[0])*scale,(p.y-mid[1])*scale,(p.z-mid[2])*scale);
  }
  // Two tetrachloroethanes and all nine constitutional isomers of C4H6.
  const smallIsomers=[
   ['1,1,2,2-四氯乙烷','−42.5','146','交錯構形，兩個氫呈反式','碳周圍約 109.5°'],
   ['1,1,1,2-四氯乙烷','−70.2','130.2','交錯構形，兩端取代不同','碳周圍約 109.5°'],
   ['1-丁炔','−125.7','8.1','末端三鍵，碳鏈彎折','三鍵處 180°，C–C–C 約 111.9°'],
   ['2-丁炔','−32.3','27','四個碳共線，甲基重疊構形','三鍵處 180°，甲基約 109.5°'],
   ['1,2-丁二烯','−136.2','10.9','累積雙鍵，兩端取代基所在平面互相垂直','C=C=C 約 180°，C–C=C 約 124°'],
   ['1,3-丁二烯','−108.9','−4.5','共軛雙鍵，平面 s-trans 構形','C–C=C 約 122.9°'],
   ['環丁烯','資料待核','約 2 °C','四員環，碳骨架共平面','雙鍵碳約 94.2°，其餘約 85.8°（環內）'],
   ['1-甲基環丙烯','資料待核','易聚合，未列實測值','甲基接在環內雙鍵碳上','環內約 50.8°、64.6°、64.6°（示意）'],
   ['3-甲基環丙烯','資料待核','文獻值 −4 °C','甲基接在環內飽和碳上','環內約 50.8°、64.6°、64.6°（示意）'],
   ['亞甲基環丙烷','約 −139 至 −136 °C','文獻值 8.8、11 °C','三員環，雙鍵伸向環外','環內約 63.9°、58.1°、58.1°'],
   ['雙環丁烷','資料待核','8.3','兩個三員環共用一條邊','環內約 60°，環面夾角約 123°']
  ];
  for(const [i,[name,mp,bp,shape,angle]] of smallIsomers.entries()){
   const m=organicVariant(i<2?'C2H2Cl4':'C4H6',name),a=m.atomsRaw;
   const [p,q,r,s,h,j,k,l,u,v]=a;
   const axisY={x:0,y:50,z:0};
   const inversion=(b,c)=>xyz(b,-c.x,-c.y,-c.z);
   if(i<2){
    xyz(h,-38.5,0,0);inversion(j,h);
    place(s,j,1.78,70);
    if(i===0){
     place(k,h,1.09,250);inversion(l,k);
     methyleneAt(p,q,h,j,k,111,1.78,1.78);inversion(r,p);inversion(s,q);
    }else{
     place(p,h,1.78,250);methyleneAt(q,r,h,j,p,110,1.78,1.78);
     methyleneAt(k,l,j,h,s,108);
    }
   }else if(i===2){
    origin(p);place(q,p,1.544,146);place(r,p,1.457,34.1);place(s,r,1.217,34.1);place(v,s,1.06,34.1);
    methyleneAt(h,j,p,q,r);methylAt([k,l,u],q,p,r);
   }else if(i===3){
    xyz(r,-30.35,0,0);inversion(s,r);place(p,r,1.468,180);inversion(q,p);
    methylAt([h,j,k],p,r,axisY,110.7);methylAt([l,u,v],q,s,axisY,110.7);
    m.symVectors={C3:[1,0,0],S3:[1,0,0],sh:[1,0,0],sv:[0,0,1]};
   }else if(i===4){
    origin(r);place(q,r,1.301,180);place(s,r,1.314,0);place(p,q,1.515,236);place(l,q,1.08,118);
    methylAt([h,j,k],p,q,r);place(u,s,1.08,0,60,90);place(v,s,1.08,0,60,-90);
   }else if(i===5){
    xyz(p,-36.9,0,0);inversion(q,p);place(r,p,1.337,122.9);inversion(s,r);
    place(h,p,1.085,241.45);inversion(j,h);
    place(k,r,1.085,62.9);place(l,r,1.085,182.9);inversion(u,k);inversion(v,l);
   }else if(i===6){
    xyz(p,-39.15,0,0);xyz(q,39.15,0,0);place(r,p,1.517,-85.8);xyz(s,-r.x,r.y,0);
    methyleneAt(h,j,p,q,r,109.2);methyleneAt(k,l,q,p,s,109.2);
    place(u,r,1.08,-133.5);xyz(v,-u.x,u.y,0);
   }else if(i===7||i===8){
    origin(p);place(q,p,1.51,-115.4);place(r,p,1.51,-64.6);
    if(i===7){
     methyleneAt(h,j,p,q,r,114);place(s,q,1.49,-147.7);place(k,r,1.08,-32.3);methylAt([l,u,v],s,q,r);
    }else{
     methyleneAt(s,h,p,q,r,114,1.51,1.09);place(j,q,1.08,-147.7);place(k,r,1.08,-32.3);
     methylAt([l,u,v],s,p,h);m.symVectors={s:[1,0,0]};
    }
   }else if(i===9){
    origin(r);place(p,r,1.457,-121.95);place(q,r,1.457,-58.05);place(s,r,1.332,90);
    methyleneAt(h,j,p,q,r,113.5);methyleneAt(k,l,q,p,r,113.5);
    place(u,s,1.088,32.85);place(v,s,1.088,147.15);
   }else{
    xyz(p,-37.5,0,0);inversion(q,p);
    const height=37.5*Math.sqrt(3),half=61.5*deg;
    xyz(r,0,height*Math.sin(half),height*Math.cos(half));xyz(s,0,-r.y,r.z);
    place(h,p,1.09,180,52,-90);xyz(j,-h.x,0,h.z);
    methyleneAt(k,l,r,p,q,114);methyleneAt(u,v,s,p,q,114);
   }
   if(m.pg==='C2h')m.symVectors={C2:[0,0,1],sh:[0,0,1],i:[0,0,0]};
   if(m.pg==='Cs'&&i!==8)m.symVectors={s:[0,0,1]};
   if(m.pg==='C2v')m.symVectors={C2:i===10?[0,0,1]:[0,1,0],sv1:[1,0,0],sv2:i===10?[0,1,0]:[0,0,1]};
   const mid=['x','y','z'].map(key=>a.reduce((sum,p)=>sum+p[key],0)/a.length);
   const scale=[1.16,1.16,1.1,1.04,1.12,1.14,1.4,1.22,1.22,1.36,1.5][i];
   m.initialView=[[-.615,-1.008],[.369,-.756],[.533,0],[.041,.252,.24],[.041,.84,.72],[.697,.21],[0,.336],[.492,0],[.287,.084],[-.041,-.378],[-.041,-.504,.72]][i];
   for(const t of a)xyz(t,(t.x-mid[0])*scale,(t.y-mid[1])*scale,(t.z-mid[2])*scale);
   Object.assign(m,{mp,bp,angle,shape});
  }
  for(const m of [...variants('C3H4'),...variants('C8H8')]){
   const a=m.atomsRaw,[p,q,r,h,j,k,l]=a,name=m.fullKey.split('|')[1];
   if(name==='丙二烯'){
    origin(q);place(p,q,1.308,0);place(r,q,1.308,180);
    place(h,p,1.087,59.1);place(j,p,1.087,-59.1);
    place(k,r,1.087,180,59.1,90);place(l,r,1.087,180,59.1,-90);
    Object.assign(m,{shape:'累積雙鍵，兩端平面互相垂直',angle:'C=C=C 180°，H–C–H 約 118.2°',
     mp:'約 −136 °C',bp:'約 −34 °C',symVectors:{C2:[1,0,0],S4:[1,0,0],C2perp:[0,1,1],sd:[0,0,1]}});
   }else if(name==='丙炔'){
    origin(q);place(p,q,1.46,90);place(r,q,1.207,-90);place(l,r,1.06,-90);
    for(let i=0;i<3;i++)place(a[3+i],p,1.096,-90,110.6,90+i*120);
    Object.assign(m,{shape:'碳鏈共線，甲基碳呈四面體',angle:'三鍵處 180°，甲基 H–C–C 約 110.6°',
     symVectors:{C3:[0,1,0],sv:[1,0,0]}});
   }else if(name==='環丙烯'){
    origin(p);place(q,p,1.509,-64.6);place(r,p,1.509,-115.4);
    methyleneAt(h,j,p,q,r,114.6,1.088,1.088);
    place(k,q,1.072,-30.1);place(l,r,1.072,-149.9);
    Object.assign(m,{shape:'三員環，雙鍵位於環內',angle:'環內約 50.8°、64.6°、64.6°',
     mp:'資料待核',bp:'−36 °C（744 mmHg）',symVectors:{C2:[0,1,0],sv1:[1,0,0],sv2:[0,0,1]}});
   }else if(name==='苯乙烯'){
    [0,1,3,5,4,2].forEach((n,t)=>{
     place(a[n],arylCenter,1.399,t*60);
     if(n)place(a[n+7],a[n],1.102,t*60);
    });
    place(a[6],p,1.475,0);place(a[7],a[6],1.355,-53.1);
    place(a[13],a[6],1.102,63.45);place(a[14],a[7],1.102,6.9);place(a[15],a[7],1.102,-113.1);
    Object.assign(m,{shape:'苯環與乙烯基共平面構形',angle:'苯環內約 120°，側鏈 C–C=C 約 127°',
     mp:'−30.7',bp:'約 145 °C',symVectors:{s:[0,0,1]}});
   }else if(name==='桶烯'){
    // Three equivalent bridges. The bridgeheads lie on z and are not bonded.
    const half=1.335/2,rad=1.538*Math.cos(22.9*deg),top=half+1.538*Math.sin(22.9*deg);
    for(const sign of [1,-1]){
     const t=sign===1?0:1;
     xyz(a[t],0,0,50*sign*top);xyz(a[t+8],0,0,50*sign*(top+1.09));
     [[2,6,10,13],[3,4,12,11],[5,7,15,14]].forEach((row,b)=>{
      const az=(120*b-30)*deg,c=a[row[t]];
      xyz(c,50*rad*Math.cos(az),50*rad*Math.sin(az),50*sign*half);
      const tilt=33.55*deg;
      shift(a[row[t+2]],c,[Math.cos(tilt)*Math.cos(az),Math.cos(tilt)*Math.sin(az),sign*Math.sin(tilt)],1.08);
     });
    }
    Object.assign(m,{shape:'雙環骨架，三條等效的橋',angle:'橋上 C–C=C 約 113°',mp:'資料待核',bp:'資料待核',
     symVectors:{C3:[0,0,1],S3:[0,0,1],sh:[0,0,1],C2:[0,1,0],sv:[1,0,0]}});
   }else continue;
   const mid=['x','y','z'].map(key=>a.reduce((sum,p)=>sum+p[key],0)/a.length);
   const scale={'丙二烯':1.45,'丙炔':1.27,'環丙烯':1.52,'苯乙烯':1.04,'桶烯':1.35}[name];
   m.initialView={'丙二烯':[.574,.588,.15],'丙炔':[-.041,-.252,.72],'環丙烯':[.041,.252,1.44],
    '苯乙烯':[-.246,-.084,1.05],'桶烯':[.082,.588,1.8]}[name];
   for(const t of a)xyz(t,(t.x-mid[0])*scale,(t.y-mid[1])*scale,(t.z-mid[2])*scale);
  }
 }
 {
  const data={
   '1-丁醇':['直鏈一級醇','−89.5','117.7',[.123,.672,1.68]],
   '2-丁醇':['二級醇，顯示一種鏡像異構物','−115 °C（ICSC）','約 99 °C',[.779,.42,.24]],
   '2-甲基-1-丙醇':['支鏈一級醇','−108 °C（ICSC）','約 108 °C',[.041,1.008,1.44]],
   '2-甲基-2-丙醇':['三級醇','約 25–26 °C','82.4',[-.697,.588,0]],
   '乙醚':['兩個乙基，伸展構形','−116.3','34.6',[.615,-.42,.48]],
   '甲基正丙基醚':['甲基與直鏈丙基，伸展構形','約 −139 °C（三相點）','約 39 °C',[-.615,.588,.48]],
   '甲基異丙基醚':['甲基與異丙基，非對稱構形','約 −145 °C（穩定晶相三相點）','30.8',[.861,.672,1.2]]
  };
  for(const m of variants('C4H10O')){
   const name=m.fullKey.split('|')[1],a=m.atomsRaw;
   if(!data[name])continue;
   const [shape,mp,bp,initialView]=data[name],alcohol=name.endsWith('醇');
   Object.assign(m,{shape:shape+'，氧處呈折線形',mp,bp,initialView,
    angle:alcohol?'C–O–H 約 106–109°（示意）':'C–O–C 約 112°（示意）'});
   if(name==='乙醚'){
    for(const [i,j] of [[1,2],[3,4],[5,8],[6,7],[9,12],[10,14],[11,13]])
     Object.assign(a[j],{x:-a[i].x,y:a[i].y,z:a[i].z});
    m.symVectors={C2:[0,1,0],sv1:[1,0,0],sv2:[0,0,1]};
   }else if(name==='甲基正丙基醚'){
    for(const i of [0,1,2,3,4,10,13])a[i].z=0;
    for(const [i,j] of [[5,6],[7,8],[9,11],[12,14]])
     Object.assign(a[j],{x:a[i].x,y:a[i].y,z:-a[i].z});
    m.symVectors={s:[0,0,1]};
   }else if(name==='甲基異丙基醚')m.pg='C1';
   for(const k of ['x','y','z']){
    const mean=a.reduce((v,p)=>v+p[k],0)/a.length;
    for(const p of a)p[k]-=mean;
   }
  }
 }
 {
  const deg=Math.PI/180;
  for(const key of ['CH3CHO','C3H3N','C2H3Cl','C3H8','C7H6O3','C9H8O4']){
   const m=db[key],a=m.atomsRaw;
   const set=(i,x,y,z=0)=>Object.assign(a[i],{x,y,z});
   const bond=(i,j,d,t)=>set(i,a[j].x+d*Math.cos(t*deg),a[j].y+d*Math.sin(t*deg));
   let scale=50;
   if(key==='CH3CHO'){
    set(2,0,0);set(1,-1.501,0);bond(0,2,1.216,-56.1);bond(6,2,1.114,62.5);
    const cos=Math.sqrt((1+2*Math.cos(108.3*deg))/3),r=1.086*Math.sqrt(1-cos*cos);
    [4,3,5].forEach((i,j)=>set(i,-1.501-1.086*cos,-r*Math.cos(j*120*deg),r*Math.sin(j*120*deg)));
    Object.assign(m,{shape:'醛基呈平面，甲基碳呈四面體',angle:'C–C=O 約 124°，甲基 H–C–H 約 108°'});
    scale=63;
   }else if(key==='C3H3N'){
    set(1,0,0);set(3,-1.426,0);set(0,-2.590,0);
    bond(2,1,1.339,57.4);bond(4,1,1.086,-64.3);
    bond(5,2,1.086,-2.6);bond(6,2,1.086,117.4);
    Object.assign(m,{shape:'平面骨架，腈基呈直線',angle:'C=C–C 約 123°，C–C≡N 約 180°'});
    scale=54;
   }else if(key==='C2H3Cl'){
    set(1,0,0);set(2,1.332,0);bond(0,1,1.726,-122.3);bond(3,1,1.09,123.8);
    bond(4,2,1.079,60.5);bond(5,2,1.079,-60);
    Object.assign(m,{shape:'平面，兩個碳均呈平面三角形排列',angle:'Cl–C=C 約 122°'});
    scale=62;
   }else if(key==='C3H8'){
    set(0,0,.5863);set(3,0,1.245,.876);set(4,0,1.245,-.876);
    for(const [s,i,j,k] of [[-1,1,5,7],[1,2,9,8]]){
     set(i,s*1.2681,-.2626);set(j,s*1.3271,-.9014,.88);set(j+1,s*1.3271,-.9014,-.88);
     set(k,s*2.1576,.3742);
    }
    Object.assign(m,{shape:'碳骨架彎曲，各碳近四面體',hybrid:'sp³',angle:'C–C–C 約 112.4°',
      symVectors:{C2:[0,1,0],sv1:[1,0,0],sv2:[0,0,1]}});
    scale=58;
   }else if(key==='C7H6O3'){
    // Idealized planar conformer with phenolic O–H pointing toward the carbonyl.
    [3,4,6,8,7,5].forEach((i,j)=>set(i,1.4*Math.cos(j*60*deg),1.4*Math.sin(j*60*deg)));
    [11,13,12,10].forEach((i,j)=>bond(i,[6,8,7,5][j],1.08,120+60*j));
    bond(9,3,1.47,0);bond(2,9,1.23,57);bond(1,9,1.34,-63);bond(15,1,.97,10);
    bond(0,4,1.36,60);bond(14,0,.97,-12);
    Object.assign(m,{shape:'近共平面，酚羥基朝向羰基氧',angle:'苯環與羧基碳周圍約 120°',
     bp:'211 °C（2.7 kPa）'});
    scale=40;
   }else{
    // Schematic conformer: the acetyl plane is rotated out of the aromatic plane.
    [4,5,7,9,8,6].forEach((i,j)=>set(i,1.4*Math.cos(j*60*deg),1.4*Math.sin(j*60*deg)));
    [14,16,15,13].forEach((i,j)=>bond(i,[7,9,8,6][j],1.08,120+60*j));
    bond(10,5,1.48,60);bond(1,10,1.34,125);bond(20,1,.97,52);bond(2,10,1.22,0);
    set(0,2.79,0);set(11,3.39,0,1.21);set(3,2.68,0,2.19);set(12,4.89,0,1.25);
    [17,18,19].forEach((i,j)=>{
     const t=(60+120*j)*deg;
     set(i,5.253,1.028*Math.sin(t),1.25+1.028*Math.cos(t));
    });
    scale=50.6;
    Object.assign(m,{shape:'苯環呈平面，乙醯氧基偏離環面',hybrid:'sp² / sp³',
     angle:'苯環與羰基碳約 120°，甲基碳約 109.5°',mp:'約 135 °C（快速加熱）',bp:'約 140 °C 分解'});
   }
   if(m.pg==='Cs')m.symVectors={s:[0,0,1]};
   m.initialView={CH3CHO:[-.205,.252,0],C3H3N:[-.041,0,.72],C2H3Cl:[-.041,.168,1.68],
    C3H8:[-.451,.42,.72],C7H6O3:[.041,-.084,.96],C9H8O4:[.656,.504,.98]}[key];
   for(const k of ['x','y','z']){
    const mean=a.reduce((v,p)=>v+p[k],0)/a.length;
    for(const p of a)p[k]=(p[k]-mean)*scale;
   }
  }
 }
 // Keep the Lewis bond orders for electron counting. Delocalized pairs
 // share a bond length in the idealized carboxylate geometry.
 for(const m of variants('H2C2O4')){
  const f=m.fullKey.split('|')[0],a=m.atomsRaw,acid=f==='H2C2O4',mono=f==='HC2O4 -',free=f==='C2O4 2-';
  const unit=m.salt?49:65,rad=Math.PI/180;
  const set=(i,x,y,z=0)=>Object.assign(a[i],{x:unit*x,y:unit*y,z:unit*z});
  for(const [sign,c,o,p] of [[1,4,0,2],[-1,5,1,3]]){
   const proton=acid||mono&&sign===-1;
   const x=sign*(acid ? .772 : .78);
   set(c,x,0);
   const arm=(i,r,theta)=>{
    const y=sign*r*Math.sin(theta*rad),twist=free&&sign===-1;
    set(i,x+sign*r*Math.cos(theta*rad),twist?0:y,twist?y:0);
   };
   if(proton){
    arm(o,1.336,68.1);arm(p,1.205,-56.9);
    const t=(68.1+180-104.4)*rad;
    set(mono?6:o+6,a[o].x/unit+sign*.97*Math.cos(t),a[o].y/unit+sign*.97*Math.sin(t));
   }else{
    arm(o,1.25,63);arm(p,1.25,-63);
   }
  }
  if(acid){
   Object.assign(m,{shape:'反式平面構形',angle:'O–C–O 約 125°，C–O–H 約 104°',
    symVectors:{C2:[0,0,1],sh:[0,0,1],i:[0,0,0]}});
  }else{
   m.shape=free?'兩端各呈平面三角形，示意互相垂直':mono?'羧基與羧酸根近共平面（示意）':'兩端碳各呈平面三角形';
   m.angle='O–C–O 約 126°（示意）';
   m.chargeNote=mono?'圖示一種共振式，–COO⁻ 的負電荷分散在兩個氧上。':
    '圖示一種共振式，兩端的 –COO⁻ 各帶一個負電荷。';
   if(mono)m.symVectors={s:[0,0,1]};
   if(free)Object.assign(m,{pg:'D2d',symVectors:{C2:[1,0,0],S4:[1,0,0],C2perp:[0,1,1],sd:[0,0,1]}});
   if(m.salt){
    m.pg=null;
    // Spread the three Lewis dot pairs around each O− in the formula-unit view.
    for(const i of [0,1]){
     const u=(i===0?63:243)*rad;
     a[i].lp3d=[-68,0,68].map(d=>{
      const v=u+d*rad;
      return {x:Math.cos(v),y:Math.sin(v),z:d ? .26 : -.7};
     });
    }
    m.chargeNote+=' 金屬離子只表示比例。';
    m.mp=f==='K2C2O4'?'約 400 °C（無水）':'熔融前分解';m.bp='受熱分解';
    if(f==='K2C2O4'){
     set(6,3.26,0);set(7,-3.26,0);
     m.desc='無水草酸鉀中的草酸根呈平面形。鉀離子與草酸根的數量比為 2 比 1。';
    }else{
     set(6,0,2.65);
     m.desc='圖示鈣離子和草酸根各一個，僅表示組成比例。晶體中的鈣離子與多個氧相鄰。';
    }
   }
  }
  m.initialView=acid||mono?[-.123,-.588,0]:free?[.697,-.084,1.92]:
   f==='K2C2O4'?[-.041,0,.72]:[-.041,.06,1.2];
 }
 {
  const deg=Math.PI/180;
  for(const key of ['C2H4(OH)2','C3H5(OH)3','C8H9NO2','C6H5CH3','C6H6','CH3COOCH3','CH3COOC2H5']){
   const m=db[key],a=m.atomsRaw,row=SUBSTANCE_LIST.find(s=>s.key===m.fullKey);
   const put=(i,x,y,z=0)=>Object.assign(a[i],{x,y,z});
   const arm=(i,c,r,t)=>put(i,a[c].x+r*Math.cos(t*deg),a[c].y+r*Math.sin(t*deg));
   let scale=1;
   if(key==='C2H4(OH)2'){
    Object.assign(m,{pg:'C1',shape:'鄰交構形，兩個碳各近四面體',angle:'O–C–C 約 110°，O–C–C–O 二面角約 61°'});
    row.tags=row.tags.filter(s=>s!=='C2').concat('C1','Ethylene glycol');
    scale=1.18;
   }else if(key==='C3H5(OH)3'){
    Object.assign(m,{shape:'三個碳各近四面體',angle:'碳周圍約 109.5°（示意）',mp:'約 18 °C',bp:'約 290 °C（伴隨分解）'});
    row.tags.push('Glycerol','Glycerin');
   }else if(key==='C8H9NO2'){
    // Idealized coplanar ring and amide. The methyl group is tetrahedral.
    for(const i of [16,18])put(i,-168,46,i===16?-41:41);
    put(17,-202,-15);
    Object.assign(m,{hybrid:'sp² / sp³',shape:'苯環與醯胺基近共平面（示意）',
     angle:'苯環及醯胺基約 120°，甲基碳約 109.5°',mp:'約 168–169 °C',bp:'受熱分解'});
    row.tags.push('Acetaminophen','Paracetamol','乙醯胺酚','對乙醯胺基苯酚','乙醯氨酚');
    for(const p of a)p.r={C:15,N:14,O:14,H:9.5}[p.elem];
    scale=.927;
   }else if(key==='C6H5CH3'){
    Object.assign(m,{hybrid:'sp² / sp³',shape:'苯環呈平面，甲基碳近四面體',
      angle:'苯環約 120°，甲基碳約 109.5°',symVectors:{s:[0,1,0]}});
    scale=1.08;
   }else if(key==='C6H6'){
    for(let i=0;i<6;i++){
     const t=i*60*deg;
     put(i,1.397*Math.cos(t),1.397*Math.sin(t));
     put(i+6,2.481*Math.cos(t),2.481*Math.sin(t));
    }
    scale=51;
    m.chargeNote='交替單雙鍵是共振式之一。苯環的六條碳碳鍵等長。';
   }else if(key==='CH3COOCH3'){
    put(1,0,0);put(0,-1.496,0);arm(2,1,1.206,55.5);arm(3,1,1.357,-67.5);arm(4,3,1.438,-3.9);
    const methyl=(i,h,t)=>{
     const u=t*deg;
     [0,120,240].forEach((v,j)=>{
      const w=1.078*Math.sqrt(8)/3*Math.cos(v*deg);
      put(h+j,a[i].x+1.078/3*Math.cos(u)-w*Math.sin(u),a[i].y+1.078/3*Math.sin(u)+w*Math.cos(u),
       1.078*Math.sqrt(8)/3*Math.sin(v*deg));
     });
    };
    methyl(0,5,180);methyl(4,8,-3.9);
    Object.assign(m,{hybrid:'sp² / sp³',shape:'酯基近共平面，甲基碳近四面體',angle:'O=C–O 約 123°，C–O–C 約 116°'});
    scale=53;
   }else{
    // NIST CCCBDB trans ethyl acetate geometry reordered to match existing bonds.
    [[1.0009,-1.6266],[1.0752,-.1205],[2.2122,.2727],[0,.6876],[-1.2859,.0218],[-2.434,1.0102],
     [2.0357,-2.0141],[.4586,-1.9362,.9117],[.4586,-1.9362,-.9117],[-1.3528,-.6036,-.9086],
     [-1.3528,-.6036,.9086],[-3.3794,.4382],[-2.3515,1.6322,.9096],[-2.3515,1.6322,-.9096]]
      .forEach((p,i)=>put(i,...p));
    Object.assign(m,{hybrid:'sp² / sp³',shape:'反式構形，碳與氧共平面',angle:'O=C–O 約 124°，C–O–C 約 116°'});
    scale=51;
   }
   if(m.pg==='Cs'&&key!=='C6H5CH3')m.symVectors={s:[0,0,1]};
   m.initialView={'C2H4(OH)2':[-.943,-.084,1.92],'C3H5(OH)3':[-.943,.42,1.92],
    C8H9NO2:[.246,-.84,.9],C6H5CH3:[.615,-.084,.48],C6H6:[.02,.03,0],
    CH3COOCH3:[.451,-.84,.72],CH3COOC2H5:[-.041,-.756,1.92]}[key];
   for(const axis of ['x','y','z']){
    const mean=a.reduce((v,p)=>v+p[axis],0)/a.length;
    for(const p of a)p[axis]=(p[axis]-mean)*scale;
   }
   if(key==='CH3COOCH3'||key==='CH3COOC2H5'){
    const selected=db[row.modelKey].variants[row.variantKey];
    for(const field of ['atomsRaw','bondsRaw','initialView','symVectors','shape','angle','hybrid','pg','mp','bp'])
     selected[field]=m[field];
   }
  }
 }
 {
  // Gas-phase structures from NIST CCCBDB, with symmetry-equivalent sites averaged.
  for(const key of ['CH3NHCH3','N(CH3)3','HCONH2','CH3CONH2']){
   const m=db[key],a=m.atomsRaw;
   let points,scale;
   if(key==='CH3NHCH3'){
    points=[[.0934,-.552,0],[-.6454,-1.2544,0]];
    for(const [i,s,h] of [[2,1,4],[3,-1,7]]){
     points[i]=[-.022,.2554,s*1.2139];
     points[h]=[-.9221,.8833,s*1.2437];
     points[h+1]=[.844,.9287,s*1.2609];
     points[h+2]=[-.0138,-.3909,s*2.0843];
    }
    scale=63;
    Object.assign(m,{shape:'氮周圍呈三角錐形',angle:'C–N–C 約 112°，H–N–C 約 109°',
     symVectors:{s:[0,0,1]},bp:'約 7 °C'});
   }else if(key==='N(CH3)3'){
    points=[[0,0,-.3852]];
    for(let i=0;i<3;i++){
     const t=2*Math.PI*i/3,c=Math.cos(t),s=Math.sin(t);
     const rotate=(x,y,z)=>[x*c-y*s,x*s+y*c,z];
     points[1+i]=rotate(1.37995,0,.0634);
     points[4+3*i]=rotate(1.4499,0,1.1492);
     points[5+3*i]=rotate(1.9038,.901,-.3156);
     points[6+3*i]=rotate(1.9038,-.901,-.3156);
    }
    scale=61;
    Object.assign(m,{shape:'氮周圍呈三角錐形',angle:'C–N–C 約 111°',bp:'約 3 °C',
     symVectors:{C3:[0,0,1],sv:[0,1,0]}});
   }else if(key==='HCONH2'){
    points=[[0,.4165,0],[1.1942,.2217,0],[-.9373,-.5551,0],[-.4299,1.4182,0],
     [-.6608,-1.5171,0],[-1.902,-.2881,0]];
    scale=76;
    Object.assign(m,{shape:'醯胺基近共平面',angle:'O=C–N 約 125°，H–N–H 約 122°',
     mp:'約 2.5 °C',bp:'約 210 °C（伴隨分解）',symVectors:{s:[0,0,1]}});
    a[2].lp3d=[{x:0,y:0,z:1}];
   }else{
    // Show the idealized planar amide limit, keeping the methyl hydrogens tetrahedral.
    points=[[-1.3674,-.3302,0],[.072,.1552,0],[.3726,1.3376,0],[1.0259,-.8416,0],
     [-2.0656,.5484,0],[-1.55725,-.9584,-.9105],[-1.55725,-.9584,.9105],
     [2.005,-.5675,0],[.7853,-1.8244,0]];
    scale=63;
    Object.assign(m,{hybrid:'sp² / sp³',shape:'醯胺基近共平面，甲基碳近四面體',
     angle:'O=C–N 約 122°，C–C=O 約 123°',mp:'約 81 °C',symVectors:{s:[0,0,1]}});
    a[3].lp3d=[{x:0,y:0,z:1}];
   }
   const mid=[0,1,2].map(j=>points.reduce((s,p)=>s+p[j],0)/points.length);
   points.forEach(([x,y,z],i)=>Object.assign(a[i],{x:(x-mid[0])*scale,y:(y-mid[1])*scale,z:(z-mid[2])*scale}));
   m.initialView={'CH3NHCH3':[.369,-.504,.48],'N(CH3)3':[-.615,.42,1.68],
    HCONH2:[.451,-.168,1.92],CH3CONH2:[.533,.252,0]}[key];
   const row=SUBSTANCE_LIST.find(r=>r.key===m.fullKey);
   if(row.modelKey){
    const selected=db[row.modelKey].variants[row.variantKey];
    for(const field of ['atomsRaw','bondsRaw','initialView','symVectors','shape','angle','hybrid','pg','mp','bp'])
     selected[field]=m[field];
    selected.localCarbon=false;
   }
  }
 }
 // Td cages. Fix the P tetrahedron and derive the oxygen positions from gas diffraction.
 for(const key of ['P4O6','P4O10']){
  const m=db[key],pent=key==='P4O10',half=(pent?126.4:123.5)*Math.PI/360;
  const edge=55*Math.SQRT2,bridge=55+edge/Math.tan(half);
  const terminal=55+edge/Math.sin(half)*1.429/1.604/Math.sqrt(3);
  m.atomsRaw.slice(4).forEach((o,i)=>{
   for(const axis of ['x','y','z'])o[axis]=Math.sign(o[axis])*(i<6?bridge:terminal);
  });
  m.initialView=pent?[-.287,.084,.195]:[.205,.168,.96];
  if(pent)for(const a of m.atomsRaw){
   a.x*=.79;a.y*=.79;a.z*=.79;a.modelScale=.79;a.r=a.elem==='P'?15:12;
  }
  Object.assign(m,pent?{angle:'P–O–P 126.4°，橋氧–P–橋氧 約 100°',mp:'約 340 °C（六方晶型）',bp:'約 360 °C 昇華'}:
   {angle:'P–O–P 123.5°，O–P–O 約 102°',mp:'23.8 °C',bp:'約 174 °C'});
 }
 {
  const m=db.S8,c=Math.cos(107.8*Math.PI/180);
  const h=105*Math.sin(Math.PI/8)*Math.sqrt((c+Math.SQRT1_2)/(1-c));
  for(const a of m.atomsRaw){
   const r=95/Math.hypot(a.x,a.y);
   a.x*=r;a.y*=r;a.z=Math.sign(a.z)*h*95/105;
   a.modelScale=.90;a.r=16;
  }
  Object.assign(m,{initialView:[-.779,-.336,.48],angle:'S–S–S 約 108°',hybrid:'sp³',mp:'約 119 °C（單斜硫）'});
 }
 // Gas-phase X–A–A–X geometries from CCCBDB and JANAF. C2 bisects the two terminal directions.
 for(const [key,aa,ax,angle,torsion,scale,mp,bp,en] of [
  ['H2S2',2.056,1.342,97.88,90.3,67,'約 −90 °C','約 70 °C（估計）','Disulfane'],
  ['S2Cl2',1.931,2.057,108.2,84.8,51,'−77 °C','138 °C','Disulfur dichloride'],
  ['O2F2',1.217,1.575,109.5,87.5,68,'約 −154 °C','約 −57 °C（伴隨快速分解）','Dioxygen difluoride'],
  ['C2N2',1.389,1.154,180,0,57,'約 −28 °C','約 −21 °C','Cyanogen']
 ]){
  const m=db[key],row=SUBSTANCE_LIST.find(s=>s.key===m.fullKey);
  const linear=key==='C2N2',center=linear||key==='O2F2'?2:0;
  const theta=angle*Math.PI/180,phi=torsion*Math.PI/360;
  const b=aa/2,dx=b-ax*Math.cos(theta),r=linear?0:ax*Math.sin(theta);
  const y=r*Math.cos(phi)/2,z=r*Math.sin(phi);
  for(const i of [0,1]){
   const sign=i? -1:1;
   Object.assign(m.atomsRaw[center+i],{x:sign*b*scale,y:-y*scale,z:0});
   Object.assign(m.atomsRaw[2-center+i],{x:sign*dx*scale,y:y*scale,z:sign*z*scale});
  }
  Object.assign(m,{mp,bp,angle:linear?'180°':angle+'°，二面角 '+torsion+'°',
   fullKey:[key,row.name,en].join('|')});
  if(!linear)Object.assign(m,{shape:'扭轉構形 (Skew)',symVectors:{C2:[0,1,0]},initialView:[-.205,.168,.48]});
  else m.initialView=[0,0,0];
  Object.assign(row,{key:m.fullKey,common:en,tags:[...row.tags,en]});
  if(key==='H2S2')row.tags.push('Hydrogen disulfide','HSSH');
  if(key==='S2Cl2')row.tags.push('Sulfur monochloride','ClSSCl');
  if(key==='O2F2')row.tags.push('FOOF');
  if(linear)row.tags.push('NCCN','Ethanedinitrile');
 }
 // Gas-phase models. Angstrom distances are scaled uniformly within each molecule.
 for(const [key,en] of [['N2O3','Dinitrogen trioxide'],['N2O4','Dinitrogen tetroxide'],['N2O5','Dinitrogen pentoxide']]){
  const m=db[key],row=SUBSTANCE_LIST.find(s=>s.key===m.fullKey),rad=Math.PI/180;
  const cos=t=>Math.cos(t*rad),sin=t=>Math.sin(t*rad);
  const points=[];
  if(key==='N2O3'){
   points.push([-.932,0,0],[.932,0,0],[-.932+1.142*cos(105.5),1.142*sin(105.5),0],
    [.932-1.202*cos(112.7),1.202*sin(112.7),0],[.932-1.217*cos(117.5),-1.217*sin(117.5),0]);
   Object.assign(m,{hybrid:'sp²（兩個氮）',angle:'O–N–N 105.5°（NO 端），O–N–O 129.8°',
    shape:'不對稱平面構形',mp:'約 −101 °C',bp:'受解離影響，無單一沸點',initialView:[0,0,0]});
  }else if(key==='N2O4'){
   const x=.891+1.19*cos(67.7),y=1.19*sin(67.7);
   points.push([-.891,0,0],[.891,0,0],[-x,y,0],[-x,-y,0],[x,y,0],[x,-y,0]);
   Object.assign(m,{angle:'O–N–O 135.4°，N–N–O 112.3°',initialView:[0,0,0]});
  }else{
   // C2 minimum from gas electron diffraction (2001), planar local NO3 approximation.
   const x=sin(56.15),y=cos(56.15),phi=33.7;
   points.push([0,0,0],[-1.505*x,-1.505*y,0],[1.505*x,-1.505*y,0]);
   for(const s of [-1,1])for(const side of [-1,1]){
    const t=112.9-side*3.35,r=1.505-1.188*cos(t),q=side*1.188*sin(t);
    points.push([s*(r*x+q*cos(phi)*y),-r*y+q*cos(phi)*x,s*q*sin(phi)]);
   }
   Object.assign(m,{shape:'氣態分子，兩端扭轉',hybrid:'氮 sp²，橋氧 sp³',
    angle:'N–O–N 約 112°，末端 O–N–O 約 134°',symVectors:{C2:[0,1,0]},
    mp:'常壓下昇華',bp:'常壓下無液態沸點',initialView:[-.041,-.756,1.2]});
  }
  const scale=key==='N2O5'?48:68;
  const mid=[0,1,2].map(i=>points.reduce((total,p)=>total+p[i],0)/points.length);
  points.forEach(([x,y,z],i)=>Object.assign(m.atomsRaw[i],{x:(x-mid[0])*scale,y:(y-mid[1])*scale,z:z*scale}));
  m.fullKey=[key,row.name,en].join('|');
  Object.assign(row,{key:m.fullKey,common:en,tags:[...row.tags,en]});
 }
 {
  const m=db.C2H5Cl,row=SUBSTANCE_LIST.find(s=>s.key===m.fullKey);
  const points=[[-1.1206,-.1505,0],[.4757,.6568,0],[1.5949,-.3563,0],
   [.5019,1.2871,-.88415],[.5019,1.2871,.88415],[2.5527,.1648,0],
   [1.5349,-.9918,-.8828],[1.5349,-.9918,.8828]];
  points.forEach(([x,y,z],i)=>Object.assign(m.atomsRaw[i],{x:(.716-x)*68,y:(y-.148)*68,z:z*68}));
  Object.assign(m,{fullKey:'C2H5Cl|氯乙烷|Chloroethane',angle:'Cl–C–C 約 111°',hybrid:'sp³',
   shape:'兩個碳各呈近四面體',symVectors:{s:[0,0,1]},initialView:[.451,-.084,0],mp:'約 −138 °C',bp:'約 12.3 °C'});
  Object.assign(row,{key:m.fullKey,common:'Chloroethane',tags:[...row.tags,'Chloroethane','Ethyl chloride','CH3CH2Cl']});
 }
 {
  const m=db.CHOCHO,row=SUBSTANCE_LIST.find(s=>s.key===m.fullKey);
  for(const i of [0,1]){
   const s=i?1:-1,angle=Math.PI/180;
   for(const [j,r,t] of [[i,0,0],[2+i,1.212,121.2],[4+i,1.12,-112.2]])
    Object.assign(m.atomsRaw[j],{x:s*(.763-r*Math.cos(t*angle))*72,y:-s*r*Math.sin(t*angle)*72,z:0});
  }
  Object.assign(m,{angle:'O=C–C 約 121°，H–C–C 約 112°',shape:'反式平面構形',
   symVectors:{C2:[0,0,1],sh:[0,0,1]},initialView:[0,0,0],mp:'約 15 °C（無水）',bp:'50.4 °C（無水）'});
  row.tags.push('Glyoxal','Ethanedial','OHCCHO','C2H2O2');
 }
 // CCCBDB gas geometries, retaining the atom indices used in reaction animations.
 for(const key of ['CH3OH','C2H5OH','C10H15N','C22H14','C16H10','C10H8']){
  const m=db[key],a=m.atomsRaw,row=SUBSTANCE_LIST.find(s=>s.key===m.fullKey);
  const names={CH3OH:['Methanol','Methyl alcohol'],C2H5OH:['Ethanol','Ethyl alcohol'],
   C10H15N:['Methamphetamine','甲基安非他命'],C22H14:['Pentacene','並五苯','五苯'],
   C16H10:['Pyrene'],C10H8:['Naphthalene']}[key];
  row.tags.push(...names);
  if(!row.common)row.common=names[0];
  if(key==='CH3OH'||key==='C2H5OH'){
   const methyl=key==='CH3OH';
   const points=methyl?[[-.0503,.6685,0],[-.0503,-.7585,0],[-1.0807,1.0417,0],
    [.465,1.0417,.8924],[.465,1.0417,-.8924],[.8544,-1.0677,0]]:
    [[-1.1867,-.2472,0],[0,.5526,0],[1.1879,-.3829,0],[-.0227,1.1812,.8852],
    [-.0227,1.1812,-.8852],[2.0985,.2306,0],[1.1184,-1.0093,-.8869],[1.1184,-1.0093,.8869],[-1.9237,.385,0]];
   const scale=methyl?87:65;
   m.initialView=methyl?[-.123,-.168,0]:[.123,-.504,1.2];
   points.forEach(([x,y,z],i)=>Object.assign(a[i],{x:x*scale,y:y*scale,z:z*scale}));
   Object.assign(m,{symVectors:{s:[0,0,1]},hybrid:'sp³',shape:methyl?'碳近四面體，氧為折線形':'反式構形（C–C–O–H）',
    angle:methyl?'C–O–H 約 109°':'C–C–O 約 108°，C–O–H 約 105°',bp:methyl?'64.7 °C':'78.4 °C'});
  }else{
   const amine=key==='C10H15N',scale={C10H15N:.59,C22H14:.39,C16H10:.54,C10H8:.75}[key];
   const cx=amine?12:0;
   for(const p of a){
    p.x=(p.x-cx)*scale;p.y*=scale;p.z*=scale;
    p.r=(p.elem==='H'?11:17)*scale;p.modelScale=scale;
   }
   if(amine){
    row.common='甲基安非他命';
    m.initialView=[.369,-.336,.96];
    Object.assign(m,{shape:'游離鹼，苯環平面、胺氮三角錐',mp:'約 3 °C（游離鹼）',bp:'約 212 °C（游離鹼）'});
   }else{
    Object.assign(m,{angle:'環內角約 120°',shape:'稠合芳香環（平面示意）',
     initialView:[0,0,key==='C22H14'?.78:0]});
    if(key==='C22H14')Object.assign(m,{mp:'文獻值不一，受昇華影響',bp:'無可靠常壓值'});
    if(key==='C16H10')m.mp='約 151 °C';
   }
  }
 }
 // Retain the legacy key for saved selections. Display and index a clean formula.
 const hch='C6\u200bH6\u200bCl6\u200b';
 for(const [key,name,en,scale] of [
  ['C7H5(NO2)3','三硝基甲苯','2,4,6-Trinitrotoluene',.55],
  [hch,'γ-六氯環己烷','Lindane',.64],['C6H5OH','苯酚','Phenol',.8],
  ['C8H9NO','乙醯苯胺','Acetanilide',.59],['C6H5COOH','苯甲酸','Benzoic acid',.69],
  ['C6H5NH2','苯胺','Aniline',.76]
 ]){
  const m=db[key],a=m.atomsRaw,row=SUBSTANCE_LIST.find(s=>s.key===m.fullKey);
  const put=(i,x,y,z=0)=>Object.assign(a[i],{x,y,z});
  const cos=t=>Math.cos(t*Math.PI/180),sin=t=>Math.sin(t*Math.PI/180);
  m.fullKey=[key,name,en,...m.fullKey.split('|').slice(2).filter(v=>v!==name)].join('|');
  Object.assign(row,{key:m.fullKey,name,english:en});
  row.tags.push(name,en);
  if(key===hch){
   const ring=[6,7,9,11,10,8];
   // Ideal chair. Three consecutive axial chlorines followed by three equatorial.
   ring.forEach((i,j)=>{
    const t=30+60*j,s=j%2?-1:1,r=77*Math.sqrt(8)/3,z=s*77/6;
    put(i,r*cos(t),r*sin(t),z);
    for(const [k,length,axial] of [[i-6,89,j<3],[i+6,54.5,j>=3]]){
     const d=r+(axial?0:length*Math.sqrt(8)/3);
     put(k,d*cos(t),d*sin(t),z+(axial?1:-1/3)*s*length);
    }
   });
   Object.assign(m,{displayFormula:'C6H6Cl6',shape:'椅形，氯原子三軸向、三赤道向',angle:'理想化約 109.5°',
    symVectors:{s:[1,0,0]},mp:'約 113 °C',bp:'約 323 °C（760 mmHg）'});
   row.common='靈丹';row.tags.push('靈丹','林丹','γ-HCH','gamma-HCH','六氯環己烷(γ)');
   MOLECULE_INDEX.C6H6CL6={key,variant:null};
  }else if(key==='C7H5(NO2)3'){
   // Illustrative mirror-related ortho twists. The crystal torsions are not unique.
   for(const [j,t] of [0,60,-60,180,120,-120].entries())put(j+9,70*cos(t),70*sin(t));
   for(const [j,t] of [60,-60,180].entries()){
    const tilt=j===2?0:42,sign=j===1?-1:1;
    put(6+j,143*cos(t),143*sin(t));
    for(const [i,d] of [[0,2],[1,3],[4,5]][j].map((i,n)=>[i,n?-1:1])){
     const r=143+61*cos(62),q=d*61*sin(62);
     put(i,r*cos(t)-sign*q*sin(t)*cos(tilt),r*sin(t)+sign*q*cos(t)*cos(tilt),q*sin(tilt));
    }
   }
   put(15,145,0);put(16,124*cos(120),124*sin(120));put(17,124*cos(-120),124*sin(-120));
   for(const [j,t] of [0,120,240].entries())put(j+18,145+54/3,51*sin(t),51*cos(t));
   Object.assign(m,{symVectors:{s:[0,1,0]},shape:'苯環平面，鄰位硝基扭轉示意',hybrid:'環碳、氮 sp²，甲基碳 sp³',
    angle:'環內角約 120°，甲基約 109.5°',bp:'加熱分解，無正常沸點'});
   row.tags.push('C7H5N3O6','2,4,6-三硝基甲苯');
  }else if(key==='C6H5NH2'){
   for(const [j,i] of [1,5,4,3,2,0].entries()){
    put(i,70*cos(j*60),70*sin(j*60));
    if(j)put([0,11,10,9,8,7][j],124*cos(j*60),124*sin(j*60));
   }
   put(6,140,0);
   for(const s of [-1,1])put(s===1?12:13,140+51*cos(56.55)*cos(37.5),s*51*sin(56.55),51*cos(56.55)*sin(37.5));
   Object.assign(m,{shape:'苯環平面，胺氮呈淺三角錐',angle:'環內角約 120°，H–N–H 約 113°',
    hybrid:'環碳 sp²，胺氮與苯環共軛',symVectors:{s:[0,1,0]}});
  }else if(key==='C8H9NO'){
   row.common='乙醯胺苯';row.tags.push('乙醯胺苯');row.tags=row.tags.map(v=>v==='C1'?'Cs':v);
   put(16,173,56,44.5);put(18,173,56,-44.5);put(17,213,-9);
   Object.assign(m,{pg:'Cs',symVectors:{s:[0,0,1]},shape:'反式醯胺與苯環近共平面',hybrid:'醯胺氮近 sp²，甲基碳 sp³',
    angle:'苯環約 120°，甲基約 109.5°'});
  }else if(key==='C6H5OH'){
   put(12,-138+47.8*cos(109),-47.8*sin(109));
   Object.assign(m,{angle:'環內角約 120°，C–O–H 約 109°',mp:'約 40.9 °C',bp:'約 182 °C'});
  }else m.angle='苯環約 120°';
  const mid=['x','y','z'].map(c=>(Math.max(...a.map(p=>p[c]))+Math.min(...a.map(p=>p[c])))/2);
  for(const p of a){
   p.x=(p.x-mid[0])*scale;p.y=(p.y-mid[1])*scale;p.z=(p.z-mid[2])*scale;
   p.r=(p.elem==='H'?11:p.elem==='Cl'?19:17)*scale;p.modelScale=scale;
  }
  m.initialView={'C7H5(NO2)3':[-.205,-.252,1.2],[hch]:[.369,-.588,1.2],
   C6H5OH:[.041,0,.96],C8H9NO:[.533,-.336,.72],C6H5COOH:[.041,0,.72],C6H5NH2:[-.451,.168,.48]}[key];
 }
 for(const [key,en,scale] of [
  ['C6H5Cl','Chlorobenzene',.86],['C6H5Br','Bromobenzene',.84],
  ['C6H5SO3H','Benzenesulfonic acid',.71],['C6H5NO2','Nitrobenzene',.79],
  ['C12H18O6','Hexamethoxybenzene',.55]
 ]){
  const m=db[key],a=m.atomsRaw,row=SUBSTANCE_LIST.find(s=>s.key===m.fullKey);
  const put=(i,x,y,z=0)=>Object.assign(a[i],{x,y,z});
  const cos=t=>Math.cos(t*Math.PI/180),sin=t=>Math.sin(t*Math.PI/180);
  if(!m.fullKey.toLowerCase().includes(en.toLowerCase()))m.fullKey+='|'+en;
  Object.assign(row,{key:m.fullKey,english:en});row.tags.push(en);
  if(key==='C12H18O6'){
   m.mp='81 °C';
   // Ideal alternating rotamer, not a crystal structure.
   [6,7,9,11,10,8].forEach((i,j)=>{
    const c=cos(j*60),s=sin(j*60),d=j%2?-1:1,u=cos(62),v=sin(62);
    put(i,70*c,70*s);put(i-6,138*c,138*s);
    const r=138+71*u,z=71*v;
    put(i+6,r*c,r*s,z*d);
    for(const [h,t] of [60,180,300].entries()){
     const x=r+18*u-18*Math.sqrt(8)*cos(t)*v,y=18*Math.sqrt(8)*sin(t);
     put(18+3*(i-6)+h,x*c-y*s,x*s+y*c,d*(z+18*v+18*Math.sqrt(8)*cos(t)*u));
    }
   });
   row.tags=row.tags.map(v=>v==='C6h'?'D3d':v);
   Object.assign(m,{shape:'甲氧基上下交替（理想構形）',pg:'D3d',symVectors:{C3:[0,0,1],S6:[0,0,1],C2:[0,1,0],sd:[0,1,0]},
    hybrid:'環碳 sp²，甲基碳 sp³',angle:'環內角約 120°，甲基約 109.5°'});
  }else if(key==='C6H5SO3H'){
   for(const [j,i] of [4,6,8,9,7,5].entries()){
    put(i,70*cos(j*60),70*sin(j*60));
    if(j)put(i+5,124*cos(j*60),124*sin(j*60));
   }
   put(0,158,0);put(1,158+79/3,0,79*Math.sqrt(8)/3);
   for(const d of [-1,1])put(d===1?2:3,182,d*72*Math.sqrt(2/3),-72*Math.sqrt(2)/3);
   put(15,a[1].x+48,0,a[1].z);
   Object.assign(m,{shape:'苯環平面，硫周圍近四面體',hybrid:'環碳 sp²，硫近 sp³',symVectors:{s:[0,1,0]},
    angle:'環內角約 120°，硫周圍約 109.5°',mp:'65–66 °C（無水）',bp:'171–172 °C（0.13 hPa）'});
  }else{
   const nitro=key==='C6H5NO2',i=nitro?3:1,side=key==='C6H5Cl'?-1:1;
   for(const [j,t] of [0,60,-60,120,-120,180].entries()){
    put(i+j,side*70*sin(t),70*cos(t));
    if(j)put(i+j+5,side*124*sin(t),124*cos(t));
   }
   m.hybrid='環碳 sp²';m.angle='環內角約 120°';
   if(nitro){
    put(2,0,143.4);
    for(const d of [-1,1])put(d===1?0:1,d*61.15*sin(62.1),143.4+61.15*cos(62.1));
    m.angle='環內角約 120°，O–N–O 約 124.2°';m.hybrid='環碳、氮 sp²';
   }else put(0,0,side===1?165:157);
  }
  for(const c of ['x','y','z']){
   const mid=(Math.max(...a.map(p=>p[c]))+Math.min(...a.map(p=>p[c])))/2;
   for(const p of a)p[c]=(p[c]-mid)*scale;
  }
  for(const p of a){p.r=({H:11,Cl:19,Br:21,S:19}[p.elem]||17)*scale*(key==='C12H18O6'?.69:1);p.modelScale=scale;}
  m.initialView=({C6H5SO3H:[.041,-.252,.96],C6H5NO2:[-.041,-.504,.48],C12H18O6:[0,0,.24]})[key]||[.205,-.336,.72];
 }
 // The formula-unit illustration and the crystal describe the same bulk salt.
 for(const [key,english,mp,bp] of [
  ['KCl','Potassium chloride','770','1420'],['KI','Potassium iodide','681','1323'],
  ['KBr','Potassium bromide','734','1435'],['NaF','Sodium fluoride','993','1704'],
  ['LiF','Lithium fluoride','848.2','1676'],
  ['LiCl','Lithium chloride','610 °C（無水）','1383 °C（無水）'],
  ['LiBr','Lithium bromide','552 °C（無水）','約 1300 °C（無水）'],
  ['LiI','Lithium iodide','469 °C（無水）','1171 °C（無水）'],
  ['NaBr','Sodium bromide','747 °C（無水）','1390 °C（無水）'],
  ['NaI','Sodium iodide','660 °C（無水）','1304 °C（無水）'],
  ['KF','Potassium fluoride','858 °C（無水）','1502 °C（無水）'],
  ['RbF','Rubidium fluoride','795 °C（無水）','1410 °C（無水）'],
  ['RbCl','Rubidium chloride','718 °C（無水）','1390 °C（無水）'],
  ['RbBr','Rubidium bromide','693 °C（無水）','1340 °C（無水）'],
  ['RbI','Rubidium iodide','642 °C（無水）','1300 °C（無水）'],
  ['CsF','Cesium fluoride','703 °C（無水）','1251 °C（無水）'],
  ['CsCl','Cesium chloride','646 °C（無水）','1297 °C（無水）'],
  ['CsBr','Cesium bromide','636 °C（無水）','約 1300 °C（無水）'],
  ['CsI','Cesium iodide','621 °C（無水）','1280 °C（無水）'],
  ['AgCl','Silver chloride','455','1547'],['AgBr','Silver bromide','432','1502'],
  ['MgO','Magnesium oxide','約 2830 °C','約 3600 °C'],
  ['CaO','Calcium oxide','約 2570 °C','約 2850 °C'],
  ['SrO','Strontium oxide','約 2665 °C','約 3200 °C'],
  ['NiO','Nickel(II) oxide','1955','-'],
  ['MgS','Magnesium sulfide','高於 2000 °C','-'],
  ['CaS','Calcium sulfide','約 2525 °C','-'],
  ['SrS','Strontium sulfide','高於 2000 °C','-'],
  ['BaS','Barium sulfide','資料不一','-'],
  ['MgF2','Magnesium fluoride','約 1260 °C','約 2230 °C'],
  ['SnO2','Tin(IV) oxide','約 1630 °C','-'],
  ['NiF2','Nickel(II) fluoride','1474 °C（無水）','資料不一'],
  ['SrF2','Strontium fluoride','1477','2460'],
  ['BaF2','Barium fluoride','1368','2260'],
  ['NaCl','Sodium chloride','801','1465'],
  ['CuCl','Copper(I) chloride','約 423 °C','1490'],
  ['ZnS','Zinc sulfide','約 1185 °C','常壓下昇華'],
  ['TiO2','Titanium dioxide','1843','約 2972 °C'],
  ['Cu2O','Copper(I) oxide','約 1232 °C','約 1800 °C'],
  ['BaO','Barium oxide','1923','約 2000 °C'],
  ['ZnO','Zinc oxide','約 1975 °C（需足夠氧分壓）','常壓高溫易分解']
 ]){
  const root=db[key],variants=Object.entries(root.variants);
  const unit=variants.find(([id])=>id.startsWith('Simple|'))[1];
  const cell=variants.find(([id])=>id.startsWith('Crystal|'))[1];
  for(const m of [root,...Object.values(root.variants)]){
   Object.assign(m,{mp,bp});
   if(key==='ZnS')m.mpLabel='昇華溫度';
   if(key==='Cu2O')m.bpLabel='熱分解溫度';
  }
  Object.assign(unit,{hybrid:cell.hybrid,shape:cell.shape,angle:cell.angle+'（晶體中）'});
  if(key==='ZnS')unit.hybrid='閃鋅礦型或纖鋅礦型';
  if(key==='Cu2O')unit.ionPairLabel='僅示 2：1 組成比例，排列不代表鍵角';
  for(const row of SUBSTANCE_LIST.filter(s=>s.modelKey===key)){
   row.english=english;
   const synonyms={MgO:['苦土','方鎂石'],CaO:['生石灰','Quicklime'],ZnO:['鋅白','Zinc white'],
    NiO:['氧化鎳(II)','Nickel oxide','Nickel monoxide'],MgS:['Magnesium sulphide'],
    CaS:['Calcium sulphide','Oldhamite'],SrS:['Strontium sulphide'],BaS:['Barium sulphide'],
    MgF2:['Magnesium difluoride','Sellaite'],SnO2:['Tin dioxide','Cassiterite','錫石','氧化錫(IV)'],
    NiF2:['Nickel difluoride','Nickel fluoride','氟化鎳(II)'],
    SrF2:['Strontium difluoride','Fluorite'],BaF2:['Barium difluoride','Frankdicksonite','Fluorite'],
    NaCl:['食鹽','岩鹽','Halite','Rock salt'],CuCl:['氯化銅(I)','Cuprous chloride','Nantokite'],
    ZnS:['Zinc sulphide'],TiO2:['Titanium(IV) oxide','Titania','鈦白粉','鈦白','金紅石','Rutile'],
    Cu2O:['Cuprous oxide','Cuprite','赤銅礦','氧化銅(I)']};
   if(key==='ZnS'&&row.variantKey.startsWith('Crystal|'))row.tags=[...row.tags,...(row.variantKey.endsWith('纖鋅礦型')?['Wurtzite']:['閃鋅礦型','Sphalerite','Zinc blende'])];
   const alternate=english.startsWith('Cesium ')?[english.replace('Cesium','Caesium')]:[];
   row.tags=[...new Set([...row.tags,english,...alternate,row.variantKey.split('|')[1],...(synonyms[key]||[])])];
  }
 }
 {
  const m=db.CuO,row=SUBSTANCE_LIST.find(s=>s.formula==='CuO');
  Object.assign(m,{isIonic:true,formulaUnitGeometry:['晶系','銅的局部配位','銅的最近鄰數'],hybrid:'單斜晶系',shape:'近似平面正方形',angle:'4（晶體中）',
   mpLabel:'分解溫度',mp:'約 1030 °C（空氣中）',bp:'常壓下先分解'});
  Object.assign(m.atomsRaw[0],{ionCharge:2,atomLabel:'Cu²⁺'});
  Object.assign(m.atomsRaw[1],{ionCharge:-2,atomLabel:'O²⁻'});
  row.english='Copper(II) oxide';
  row.tags.push(row.english,'Cupric oxide','氧化銅(II)','氧化銅（Ⅱ）','黑銅礦','Tenorite');
 }
 for(const [key,english,tags,props] of [
  ['AgI','Silver iodide',['碘化銀(I)','β-AgI','γ-AgI','α-AgI'],{
   formulaUnitGeometry:['常溫晶型','銀的局部配位','配位數（β、γ）'],
   hybrid:'纖鋅礦型或閃鋅礦型',shape:'近四面體（β、γ）',angle:'4：4',
   mp:'約 555 °C',bp:'1506',chargeNote:'約 147 °C 轉為 α 相，銀離子可快速移動。'}],
  ['NaH','Sodium hydride',['氫化物'],{
   formulaUnitGeometry:['常溫晶型','局部配位','晶體配位數'],
   hybrid:'岩鹽型',shape:'八面體',angle:'6：6',mpLabel:'熱分解',mp:'溫度隨氫氣壓力而變',bp:'常壓下先分解'}],
  ['HgS','Mercury(II) sulfide',['Cinnabar','Metacinnabar','Mercuric sulfide','辰砂','黑辰砂','硃砂','朱砂','銀朱'],{
   formulaUnitGeometry:['硃砂晶系','硃砂中的汞','汞的最近鄰數'],
   hybrid:'三方晶系',shape:'近直線形',angle:'硃砂 2，黑辰砂 4',
   ionPairLabel:'汞與硫的原子數比為 1：1',mpLabel:'昇華溫度',mp:'約 583 °C（伴隨分解）',bp:'常壓下先分解'}]
 ]){
  const m=db[key],row=SUBSTANCE_LIST.find(s=>s.formula===key);
  Object.assign(m,{isIonic:true,...props});
  if(key!=='HgS')m.atomsRaw.forEach((a,i)=>Object.assign(a,{ionCharge:i?-1:1,atomLabel:a.elem+(i?'⁻':'⁺')}));
  row.english=english;
  row.tags=[...new Set([...row.tags,english,...tags])];
 }
 // AX₂ formula units show stoichiometry. Bulk coordination refers to the specified crystal.
 for(const [key,english,tags,metal,hybrid,shape,angle,mp,bp] of [
  ['MgCl2','Magnesium chloride',['無水氯化鎂','苦滷'],'鎂','層狀（無水物）','八面體','6','714','1412'],
  ['CaCl2','Calcium chloride',['無水氯化鈣'],'鈣','扭曲金紅石型（無水物）','近八面體','6','772','1935'],
  ['BaCl2','Barium chloride',['無水氯化鋇'],'鋇','氯化鉛型（無水物）','扭曲三帽三角柱','9','962','1560'],
  ['CuCl2','Copper(II) chloride',['Cupric chloride','氯化銅（Ⅱ）','氯化銅(II)'],'銅','單斜晶系（無水物）','拉長的八面體','4 短＋2 長','約 620 °C（可先部分分解）','受熱分解為氯化亞銅和氯氣'],
  ['PbI2','Lead(II) iodide',['Lead iodide','黃金雨','碘化鉛（Ⅱ）','碘化鉛(II)'],'鉛','層狀結構','八面體','6','約 402 °C','約 872 °C（分解）'],
  ['CaH2','Calcium hydride',['Hydrolith'],'鈣','氯化鉛型','九配位多面體','9','約 816 °C（氫氣背壓下）','高溫可分解']
 ]){
  const m=db[key],row=SUBSTANCE_LIST.find(s=>s.formula===key);
  Object.assign(m,{isIonic:true,hybrid,shape,angle,mp,bp,
   formulaUnitGeometry:['常溫晶體結構',metal+'的局部配位',metal+'的配位數'],
   ionPairLabel:'僅示 1：2 組成比例，排列不代表鍵角'});
  m.atomsRaw.forEach((a,i)=>Object.assign(a,{ionCharge:i?-1:2,atomLabel:a.elem+(i?'⁻':'²⁺')}));
  row.english=english;
  row.tags=[...new Set([...row.tags,english,...tags])];
 }
 {
  const root=db.CaF2,unit=root.variants['Simple|基本單元'],cell=root.variants['Crystal|螢石型'];
  for(const m of [root,unit,cell])Object.assign(m,{mp:'1418',bp:'約 2500 °C'});
  Object.assign(unit,{hybrid:cell.hybrid,shape:cell.shape,angle:'8：4（晶體中）',ionPairLabel:'僅示 1：2 組成比例，排列不代表鍵角'});
  for(const row of SUBSTANCE_LIST.filter(s=>s.modelKey==='CaF2')){
   row.english='Calcium fluoride';
   row.tags=[...new Set([...row.tags,row.english,'Fluorite','Fluorspar','螢石','萤石',row.variantKey.split('|')[1]])];
  }
 }
 for(const [key,english,mp,bp] of [
  ['Na2O','Sodium oxide','約 1132 °C','高溫可分解'],
  ['Li2O','Lithium oxide','1438','-'],
  ['K2S','Potassium sulfide','約 840 °C（無水物）','-'],
  ['K2O','Potassium oxide','約 350 °C（分解）','受熱分解'],
  ['Na2S','Sodium sulfide','約 1172 °C（無水物）','高溫可分解']
 ]){
  const root=db[key],unit=root.variants['Simple|基本單元'],cell=root.variants['Crystal|反螢石型'];
  for(const m of [root,unit,cell]){
   Object.assign(m,{mp,bp});
   if(key==='K2O')m.mpLabel='熱分解溫度';
  }
  Object.assign(unit,{hybrid:cell.hybrid,shape:cell.shape,angle:'4：8（晶體中）',ionPairLabel:'僅示 2：1 組成比例，排列不代表鍵角'});
  for(const row of SUBSTANCE_LIST.filter(s=>s.modelKey===key)){
   row.english=english;
   const aliases={Na2S:['Sodium sulphide','硫化鹼'],K2S:['Potassium sulphide','Dipotassium sulfide'],Li2O:['Dilithium oxide']};
   row.tags=[...new Set([...row.tags,english,'Antifluorite',row.variantKey.split('|')[1],...(aliases[key]||[])])];
  }
 }
 for(const [key,val,english,alias,mp,bp] of [
  ['FeCl2',2,'Iron(II) chloride','Ferrous chloride','677','1023'],
  ['FeCl3',3,'Iron(III) chloride','Ferric chloride','約 306 °C（伴隨分解）','約 316 °C（可分解）']
 ]){
  const m=db[key],row=SUBSTANCE_LIST.find(s=>s.formula===key);
  Object.assign(m,{isIonic:true,hybrid:'層狀（無水物）',shape:'八面體',angle:'6',mp,bp,
   formulaUnitGeometry:['常溫晶體結構','鐵的局部配位','鐵的配位數'],
   ionPairLabel:'僅示 1：'+val+' 組成比例，排列不代表鍵角'});
  m.atomsRaw.forEach((a,i)=>Object.assign(a,{ionCharge:i?-1:val,atomLabel:i?'Cl⁻':val===2?'Fe²⁺':'Fe³⁺'}));
  row.english=english;
  row.tags=[...new Set([...row.tags,english,alias,val===2?'氯化鐵（Ⅱ）':'氯化鐵（Ⅲ）',val===2?'二氯化鐵':'三氯化鐵'])];
 }
 for(const [key,metal,english,tags,mp,bp] of [
  ['Al2O3','鋁','Aluminium oxide',['Aluminum oxide','Alumina','Corundum','剛玉','紅寶石','藍寶石'],'約 2054 °C（剛玉）','約 2977 °C'],
  ['Fe2O3','鐵','Iron(III) oxide',['Ferric oxide','Hematite','赤鐵礦','三氧化二鐵','氧化鐵（Ⅲ）'],'約 1565 °C（可能先失氧）','高溫可分解']
 ]){
  const m=db[key],row=SUBSTANCE_LIST.find(s=>s.formula===key);
  Object.assign(m,{isIonic:true,hybrid:'剛玉型（α 相）',shape:'扭曲八面體',angle:'6',mp,bp,
   formulaUnitGeometry:['常溫晶體結構',metal+'的局部配位',metal+'的配位數'],
   ionPairLabel:'僅示 2：3 組成比例，排列不代表鍵角'});
  m.atomsRaw.forEach(a=>Object.assign(a,{ionCharge:a.elem==='O'?-2:3,atomLabel:a.elem==='O'?'O²⁻':a.elem+'³⁺'}));
  row.english=english;
  row.tags=[...new Set([...row.tags,english,...tags])];
 }
 // Local carbon geometry. Keep reaction and isomer-list views consistent.
 for(const [key,mp,bp,tags] of [
  ['HCHO','−92','−19.3',['Methanal','CH2O','蟻醛']],
  ['CH3CH2COOH','−21','141',['Propanoic acid']],
  ['C6H5CH2OH','−15','205',['Phenylmethanol','苄醇']],
  ['C6H5CHO','−26','179',['Benzenecarbaldehyde']],
  ['C6H5COOC2H5','−34','212',['Benzoic acid ethyl ester','C9H10O2']],
  ['HCOOC2H5','約 −80 °C','約 54 °C',['Ethyl methanoate','蟻酸乙酯']]
 ]){
  const row=SUBSTANCE_LIST.find(s=>s.key===key);
  row.tags=[...new Set([...row.tags,...tags])];
  const planar=key==='HCHO'||key==='C6H5CHO';
  const initialView={CH3CH2COOH:[-.255,-.688,.78],C6H5CH2OH:[.595,-.086,.78],
   C6H5CHO:[-.085,.086,1.95],C6H5COOC2H5:[.935,.86,.39],HCOOC2H5:[-.255,-.258,1.17]}[key];
  const props={mp,bp,initialView,localCarbon:true,hybrid:planar?'sp²':'sp² / sp³',
   shape:planar?'平面三角形':'平面三角形 / 四面體',angle:planar?'約 120°':'約 120° / 109.5°'};
  if(key==='HCHO'){
   const t=116.133*Math.PI/360,x=-1.111*Math.cos(t),y=1.111*Math.sin(t);
   [[0,0],[1.205,0],[x,y],[x,-y]].forEach(([u,v],i)=>Object.assign(db[key].atomsRaw[i],{x:u*48,y:v*48,z:0}));
   Object.assign(props,{pg:'C2v',angle:'H–C–H 116.1°、H–C–O 121.9°',initialView:[0,0,0]});
  }
  Object.assign(db[key],props);
  if(row.variantKey)Object.assign(db[row.modelKey].variants[row.variantKey],props);
 }
 // Distinguish the chair from the half-chair and label reduced-pressure boiling points.
 for(const [key,mp,bp,initialView,tags] of [
  ['C6H10','約 −104 °C','約 83 °C',[.255,.86,1.95],['Cyclohex-1-ene','半椅式']],
  ['C6H12','約 6.5 °C','80.7',[.085,.86,0],['椅式環己烷','椅式構形']],
  ['C6H10Cl2','待查證','69 °C（11 mmHg）',[.959442,-.685300,.676005],['反式二氯環己烷','反式-1,2-二氯環己烷']],
  ['C6H10Br2','待查證','102 °C（14 mmHg）',[-.931857,.597500,-2.787342],['反式二溴環己烷','反式-1,2-二溴環己烷']],
  ['C6H10(OH)2','約 98 至 100 °C','116 °C（13 mmHg）',[.340156,-.50451,2.845421],['順式環己二醇','順式-1,2-環己二醇','C6H12O2']]
 ]){
  const m=db[key],row=SUBSTANCE_LIST.find(s=>s.key===key);
  Object.assign(m,{mp,bp,initialView,localCarbon:true,ringConformation:true,hybrid:'sp³',shape:'椅式',angle:'約 111° 至 112°'});
  if(key==='C6H10')Object.assign(m,{hybrid:'sp² / sp³',shape:'半椅式',angle:'雙鍵碳約 123°，其餘約 111° 至 113°'});
  if(key==='C6H12')m.angle='約 111.4°';
  row.tags=[...new Set([...row.tags,...tags])];
 }
 for(const [key,mp,bp,initialView,tags] of [
  ['BrCH2CH2Br','約 10 °C','約 131 °C',[-.94388,-1.00139,.05794],['Ethylene dibromide','EDB','二溴乙烷','C2H4Br2']],
  ['CH3CHBrCH2Br','約 −55.5 °C','約 142 °C',[.00482,-.09847,1.10998],['Propylene dibromide','C3H6Br2']],
  ['C3H6(OH)2','−59','188.2',[.42473,-.72443,1.85116],['1,2-Propanediol','丙二醇','C3H8O2']],
  ['CHBrCHBr','約 −6.5 °C','約 108 °C',[.32590,-1.1626,1.6102],['反式二溴乙烯','trans-1,2-Dibromoethylene','(E)-1,2-Dibromoethene','C2H2Br2']],
  ['CHBr2CHBr2','約 0 °C','約 243 °C（可分解）',[-.39489,.38133,1.22308],['Acetylene tetrabromide','四溴乙烷','C2H2Br4']],
  ['CH3CBr2CHBr2','待查證','待查證',[.85768,-.46846,.06808],['四溴丙烷','C3H4Br4']],
  ['C6H2Br3OH','95.5','286',[.34144,-.02649,.22490],['2,4,6-三溴酚','C6H3Br3O']]
 ]){
  const m=db[key],row=SUBSTANCE_LIST.find(s=>s.key===key);
  const planar=key==='CHBrCHBr'||key==='C6H2Br3OH';
  Object.assign(m,{mp,bp,initialView,localCarbon:true,hybrid:planar?'sp²':'sp³',
   shape:planar?'平面三角形':'四面體',angle:planar?'約 120°':'約 109.5°'});
  row.tags=[...new Set([...row.tags,...tags])];
 }
 {
  const t=56.2*Math.PI/180,h=1.311*24,x=h+1.319*48*Math.cos(t),y=1.319*48*Math.sin(t);
  [[x,y],[h,0],[x,-y],[-h,0],[-x,-y],[-x,y]].forEach(([x,y],i)=>Object.assign(db.C2F4.atomsRaw[i],{x,y,z:0}));
  Object.assign(db.C2F4,{pg:'D2h'});
  const sp2={hybrid:'sp²',shape:'平面三角形',angle:'約 120°'};
  const mixed={hybrid:'sp² / sp³',shape:'平面三角形 / 四面體',angle:'約 120° / 109.5°'};
  for(const [key,mp,bp,initialView,tags,geometry] of [
   ['C2F4','−131.2','−75.9',[.006,-.040,3.006],['TFE','Tetrafluoroethene','鐵氟龍原料'],{...sp2,angle:'F–C–F 112.4°、C–C–F 123.8°'}],
   ['C6H4(COOH)2','約 427 °C（密封管）','常壓下昇華',[.09313,-1.10374,1.71114],['PTA','1,4-苯二甲酸','C8H6O4','PET原料'],sp2],
   ['H2N(CH2)6NH2','約 42 °C','約 205 °C',[1.54719,.76412,1.56358],['1,6-Hexanediamine','HMDA','1,6-己二胺','C6H16N2'],{hybrid:'sp³',shape:'四面體',angle:'約 109.5°'}],
   ['HOOC(CH2)4COOH','約 152 °C','約 338 °C（可分解）',[.52730,-.71358,.88615],['Hexanedioic acid','C6H10O4'],mixed],
   ['NH2CH2CONHCH2COOH','約 214 °C（開始分解）','受熱分解',[1.52219,-.76414,2.31961],['甘氨酰甘氨酸','Gly-Gly','Diglycine','C4H8N2O3'],{...mixed,mpLabel:'熱分解溫度'}]
  ]){
   Object.assign(db[key],{mp,bp,initialView,localCarbon:true,...geometry});
   const row=SUBSTANCE_LIST.find(s=>s.key===key);
   row.tags=[...new Set([...row.tags,...tags])];
  }
  const neutral={localCarbon:true,...mixed,mp:'固態以雙性離子存在',bp:'受熱分解',initialView:[-.17790,.33340,.49910]};
  const forms=db['甘胺酸'].variants;
  Object.assign(db.NH2CH2COOH,neutral);
  Object.assign(forms['NH2CH2COOH|甘胺酸'],neutral);
  for(const [name,initialView] of [['陽離子',[-.22539,.94998,1.48760]],['雙性離子',[-.91440,.82748,.50609]],['陰離子',[-.58571,.23834,.20015]]]){
   const m=forms['甘胺酸|甘胺酸（'+name+'）'];
   Object.assign(m,{initialView,mp:'不適用',bp:'不適用'});
   if(name==='雙性離子'){
    Object.assign(m,{mp:'受熱分解',bp:'受熱分解'});
    for(const a of m.atomsRaw)a.r*=.9;
   }
   if(name!=='陽離子')m.chargeNote='羧酸根的兩個氧分擔負電荷，模型顯示其中一個共振式。';
  }
 }
 {
  const ester={localCarbon:true,hybrid:'sp² / sp³',shape:'平面三角形 / 四面體',angle:'約 120° / 109.5°'};
  for(const [key,mp,bp,geometry,tags] of [
   ['CH3CH2COOC2H5','約 −73 °C','約 99 °C',{...ester,initialView:[-.40865,.78362,1.87015]},['Ethyl propanoate','C5H10O2']],
   ['C6H5COOCH3','約 −12.4 °C','約 199 °C',{...ester,initialView:[.70014,-.72371,.87060]},['Methyl benzenecarboxylate','C8H8O2']],
   ['C6H11OH','約 23 °C','約 161 °C',{localCarbon:true,hybrid:'sp³',shape:'四面體',angle:'約 109.5°',initialView:[.71430,.28590,.56095]},['Cyclohexan-1-ol','C6H12O']],
   ['KOH','約 380 °C（無水）','約 1324 °C',{},['苛性鉀','Caustic potash']]
  ]){
   Object.assign(db[key],{mp,bp,...geometry});
   const row=SUBSTANCE_LIST.find(s=>s.key===key);
   row.tags=[...new Set([...row.tags,...tags])];
  }
 }
 {
  for(const key of ['Cu^2+','Ag(NH3)2^+'])Object.assign(db[key],{mp:'不適用',bp:'不適用'});
  db['Ag(NH3)2^+'].initialView=[.96147,-.56091,.83998];
  const decomp={mpLabel:'熱分解溫度',bp:'受熱分解'};
  Object.assign(db.KMnO4,{...decomp,mp:'約 240 °C',initialView:[.22190,.12672,2.36323]});
  for(const m of Object.values(db.MnO2.variants))Object.assign(m,{...decomp,mp:'約 500 °C 以上（依條件而異）'});
  db.MnO2.variants['Simple|基本單元'].initialView=[-.95015,-.10513,.70863];
  for(const [key,...tags] of [
   ['Cu^2+','二價銅離子','Cupric ion'],['Ag(NH3)2^+','銀氨離子','二氨合銀離子'],
   ['KMnO4','過錳酸鉀溶液'],['MnO2','軟錳礦','Pyrolusite','氧化錳(IV)']
  ]){
   const row=SUBSTANCE_LIST.find(s=>s.key===key);
   row.tags=[...new Set([...row.tags,...tags])];
  }
 }
 // PubChem uses y up. Match the SVG axes and the corrected D-hexoses above.
 for(const [name,shape,mp,initialView] of [
  ['蔗糖','六員環與五員環，α(1→2)β','約 185.5 °C（伴隨分解）',[-1.28228,.58748,2.70201]],
  ['麥芽糖','兩個六員環，α(1→4)','約 102 °C（一水合物）',[.02307,-.61429,.93155]],
  ['乳糖','兩個六員環，β(1→4)','約 252 °C（無水 β 型，分解）',[.57376,.06589,.41421]]
 ]){
  const m=db.C12H22O11.variants['C12H22O11|'+name];
  const factor=name==='蔗糖'?1.36*1.08:1.36;
  for(const a of m.atomsRaw){
   a.x*=factor;a.y*=-factor;a.z*=factor;
   if(a.elem==='H')a.r*=.8;
  }
  Object.assign(m,{initialView,mp,bp:'受熱分解',shape,angle:'碳周圍近四面體，約 109.5°'});
 }
 {
  const acetate={localCarbon:true,hybrid:'羧基碳 sp²、甲基碳 sp³',shape:'平面三角形／四面體',
   angle:'約 120°／109.5°',chargeNote:'乙酸根以一個共振式表示，兩個氧分擔負電荷。'};
  const aromatic={localCarbon:true,hybrid:'sp²',shape:'平面三角形',angle:'約 120°'};
  // Show the free acetate ion in both models, without crystal packing.
  const [,c,p,q]=db.CH3COONa.atomsRaw;
  const ratio=Math.hypot(p.x-c.x,p.y-c.y)/Math.hypot(q.x-c.x,q.y-c.y);
  q.x=c.x+(q.x-c.x)*ratio;q.y=c.y+(q.y-c.y)*ratio;
  for(const [key,geometry,mp,bp,initialView,tags] of [
   ['CH3COO^-',acetate,'不適用','不適用',[.61210,-.49886,2.59006],['乙酸根離子','Ethanoate ion']],
   ['CH3COONa',acetate,'約 328 °C（無水）','受熱分解',[-.94365,.12368,2.79691],['無水乙酸鈉','Sodium ethanoate']],
   ['C6H5NH3Cl',{...aromatic,chargeNote:'苯胺鎓離子的氮帶正電，周圍四條鍵近似四面體。'},'約 198 °C','約 245 °C',[.66900,-.41360,.47076],['氯化苯胺鎓','Aniline hydrochloride']],
   ['C6H5ONa',{...aromatic,chargeNote:'苯氧離子的負電荷可分散到苯環，模型顯示一個共振式。'},'約 384 °C','待查證',[.21287,-.50652,2.06795],['苯氧化鈉','Sodium phenate']]
  ]){
   Object.assign(db[key],geometry,{mp,bp,initialView});
   const row=SUBSTANCE_LIST.find(s=>s.key===key);
   row.tags=[...new Set([...row.tags,...tags])];
  }
 }
 for(const [key,mp,bp='待查證'] of [
  ['C15H31COOH','約 62.5 °C','約 339 °C'],
  ['C17H35COOH','約 69.3 °C','約 358–361 °C'],
  ['C17H33COOH','約 13–16 °C（依晶型）','約 195 °C（0.001 bar）'],
  ['C15H31COONa','約 270 °C'],
  ['C17H35COONa','約 245–270 °C'],
  ['C17H33COONa','232–235 °C'],
  ['C3H5(OOCC15H31)3','約 66 °C（β 型）'],
  ['C3H5(OOCC17H35)3','約 73 °C（β 型）'],
  ['C3H5(OOCC17H33)3','約 5 °C（β 型）']
 ]){
  const m=db[key];
  Object.assign(m,{localCarbon:true,hybrid:'sp²／sp³',shape:'平面三角形／四面體',angle:'約 120°／109.5°',mp,bp});
  if(!key.endsWith('COONa'))continue;
  m.chargeNote='羧酸根的兩個氧分擔負電荷，模型顯示其中一個共振式。';
  const [q,c,p]=m.atomsRaw;
  const ratio=Math.hypot(p.x-c.x,p.y-c.y,p.z-c.z)/Math.hypot(q.x-c.x,q.y-c.y,q.z-c.z);
  for(const d of ['x','y','z'])q[d]=c[d]+(q[d]-c[d])*ratio;
 }
 for(const [key,mp,mixed,tags] of [
  ['PE','約 110–115 °C（低密度）、125–135 °C（高密度）',false,['LDPE','HDPE']],
  ['PP','約 160–165 °C（等規）',false,['聚丙烯纖維']],
  ['PVC','無固定熔點（一般非晶型）',false,['聚氯乙烯樹脂']],
  ['PS','無固定熔點（一般非晶型）',true,['保麗龍','發泡聚苯乙烯']],
  ['PTFE','約 327 °C（再熔融）',false,['不沾鍋','Teflon']],
  ['PET','約 245–260 °C（結晶區）',true,['聚酯纖維']],
  ['尼龍66','約 260 °C',true,['尼龍 6,6','聚醯胺66']]
 ]){
  Object.assign(db[key],{mp,bp:'沸騰前分解',localCarbon:true,
   hybrid:mixed?'sp²／sp³':'sp³',shape:mixed?'平面三角形／四面體':'四面體',
   angle:mixed?'約 120°／109.5°':'約 109.5°'});
  const row=SUBSTANCE_LIST.find(s=>s.key===key);
  row.tags=[...new Set([...row.tags,...tags])];
 }
 {
  // Scale the distances within each molecule. The central atom remains at the origin.
  const rad=d=>d*Math.PI/180;
  function pair(m,i,axis,r,angle){
   for(const sign of [1,-1]){
    const a=m.atomsRaw[i++];
    a[axis[0]]=r*Math.cos(rad(angle));
    a[axis[1]]=sign*r*Math.sin(rad(angle));
   }
  }
  const br=db.BrF3,p=db.PF5,se=db.SeF4,cl=db.ClF5,iodine=db.IF5;
  pair(br,1,'xy',80,86.21);
  br.atomsRaw[3].x=80*172.1/181;
  br.angle='約 86.2°、172.4°';
  const equator=80*153.4/157.7;
  p.atomsRaw[3].y=equator;
  pair(p,4,'yx',equator,120);
  pair(se,1,'yz',81,169.2/2);
  pair(se,3,'yx',81*168.2/177.1,100.55/2);
  Object.assign(se,{angle:'約 86.6°、100.6°、169.2°',mp:'−13.8 °C',bp:'106 °C'});
  for(const [m,angle] of [[cl,86.5],[iodine,81.9]]){
   pair(m,2,'xy',80,angle);
   pair(m,4,'xz',80,angle);
  }
  cl.angle='頂端與底角約 86.5°';
  // IF5 uses the mean molecular dimensions in the low-temperature crystal (Durbank et al.).
  iodine.atomsRaw[1].x=80*175/187;
  Object.assign(iodine,{angle:'頂端與底角約 81.9°（低溫晶體）',mp:'約 9.4 °C',bp:'約 100.5 °C（估算）'});
  for(const m of [br,p,se,cl,iodine]){
   m.hybrid=m.orbitalNote=(m===cl||m===iodine?'sp³d²':'sp³d')+'（傳統模型）';
  }
  const [s,o,c]=db.OCS.atomsRaw;
  o.x=c.x+(c.x-s.x)*116/156;
  br.initialView=[0,0,Math.PI/2];
  p.initialView=[.15,1,-1.2];
  se.initialView=[0,1.02];
  cl.initialView=[-.612,-.816];
  iodine.initialView=[-.612,-.816];
  db.OCS.initialView=[0,0];
 }
 {
  Object.assign(db.BeF2,{shape:'直線形（氣態單體）',initialView:[0,0]});
  const se=db.H2Se,arsine=db.AsH3;
  for(const m of [se,arsine])m.hybrid=m.orbitalNote='以 4p 成分為主';
  se.angle='約 90.9°';
  const halfAngle=90.9*Math.PI/360;
  for(const [i,h] of se.atomsRaw.slice(1).entries()){
   h.x=(i===0?1:-1)*59*Math.sin(halfAngle);
   h.y=se.atomsRaw[0].y-59*Math.cos(halfAngle);
  }
  arsine.angle='約 92.1°';
  // Three H atoms at 120° azimuth intervals have cos(H-As-H) = (3 cos²(theta) - 1)/2.
  const height=59*Math.sqrt((1+2*Math.cos(92.083*Math.PI/180))/3);
  const radius=Math.sqrt(59**2-height**2);
  for(const [i,h] of arsine.atomsRaw.slice(1).entries()){
   h.x=radius*Math.sin(i*2*Math.PI/3);
   h.y=arsine.atomsRaw[0].y-height;
   h.z=radius*Math.cos(i*2*Math.PI/3);
  }
  se.initialView=[0,0];
  arsine.initialView=[-1.05,-.78];
  for(const [key,pm,mp,bp] of [
   ['ClF',162.83,'約 −155.6 °C','約 −100 °C'],
   ['BrF',175.9,'難以分離純品','易歧化'],
   ['ICl',232.1,'α 型 27.2 °C、β 型 13.9 °C','約 97 °C（分解）'],
   ['IBr',246.9,'約 52 °C','約 116 °C（分解）']
  ]){
   const m=db[key];
   Object.assign(m,{mp,bp,angle:'不適用（雙原子）',initialView:[0,-.26]});
   m.atomsRaw[0].x=-pm/4;
   m.atomsRaw[1].x=pm/4;
  }
 }
 {
  const rad=angle=>angle*Math.PI/180;
  const n=db.NOCl,s=db.SO2Cl2,cl=db.ClO2;
  const set=(atom,x,y,z=0)=>Object.assign(atom,{x,y,z});
  // Gas-phase geometry. Use the two terminal bond lengths at the same scale.
  set(n.atomsRaw[2],-16,21);
  set(n.atomsRaw[0],-16+95*Math.cos(rad(25)),21-95*Math.sin(rad(25)));
  const no=95*113.9/197.5;
  set(n.atomsRaw[1],-16+no*Math.cos(rad(138.3)),21-no*Math.sin(rad(138.3)));
  n.angle='約 113.3°';
  set(s.atomsRaw[2],0,12);
  for(const [i,sign] of [-1,1].entries()){
   set(s.atomsRaw[i],sign*100*Math.sin(rad(50)),12-100*Math.cos(rad(50)));
   const so=100*140.4/201.1;
   set(s.atomsRaw[3+i],0,12+so*Math.cos(rad(61.75)),sign*so*Math.sin(rad(61.75)));
   set(cl.atomsRaw[1+i],sign*72*Math.sin(rad(58.7)),15-72*Math.cos(rad(58.7)));
  }
  s.angle='約 100°、107.7°、123.5°';
  cl.angle='約 117.4°';
  cl.chargeNote='中性自由基，共 19 個價電子，其中一個未成對。';
  for(const key of ['MnO4 -','CrO4 2-','Cr2O7 2-']){
   Object.assign(db[key],{mp:'不適用',bp:'不適用',chargeNote:key==='Cr2O7 2-'?
    '兩個鉻共用一個橋氧。圖中只畫出一個共振式。':'四條金屬與氧之間的鍵等價。圖中只畫出一個共振式。'});
  }
  const di=db['Cr2O7 2-'];
  di.angle='鉻中心約 109.5°，橋氧約 126°';
  // Two ideal tetrahedra sharing one O. Keep each Cr–O bridge longer than the terminal bonds.
  const bridge=74,terminal=bridge*163/179;
  set(di.atomsRaw[0],0,bridge*Math.cos(rad(63)));
  for(const [i,sign] of [[1,-1],[5,1]]){
   const x=sign*bridge*Math.sin(rad(63)),ux=-x/bridge,uy=Math.cos(rad(63));
   set(di.atomsRaw[i],x,0);
   for(let j=0;j<3;j++){
    const az=rad(120*j),side=Math.sqrt(8)/3*terminal;
    set(di.atomsRaw[i+j+1],x-ux*terminal/3-sign*uy*side*Math.cos(az),
     -uy*terminal/3+sign*ux*side*Math.cos(az),side*Math.sin(az));
   }
  }
  n.initialView=[0,0];
  s.initialView=[-.30,-1.55];
  cl.initialView=[0,-.1];
  db['MnO4 -'].initialView=[1.45,.8];
  db['CrO4 2-'].initialView=[1.45,.8];
  di.initialView=[0,.33];
 }
 {
  const f=db['HCOO -'];
  Object.assign(f,{mp:'不適用',bp:'不適用',angle:'O–C–O 約 130°（氣相計算）',initialView:[0,0],
   chargeNote:'兩條碳氧鍵等價，模型只畫出其中一個共振式。'});
  const r=65*Math.PI/180;
  for(const [i,sign] of [-1,1].entries()){
   Object.assign(f.atomsRaw[i],{x:sign*62*Math.sin(r),y:f.atomsRaw[2].y-62*Math.cos(r)});
  }
  Object.assign(db.NH4Cl,{mp:'約 338 °C（昇華並解離）',bp:'受熱分解',
   angle:'銨根約 109.5°',shape:'銨根為正四面體',hybrid:'銨根的氮為 sp³',initialView:[.22,.35]});
  Object.assign(db.NH4NO3,{mp:'約 170 °C',bp:'受熱分解',
   angle:'銨根約 109.5°，硝酸根約 120°',shape:'正四面體、平面三角形',
   hybrid:'銨根的氮為 sp³，硝酸根的氮為 sp²',initialView:[.22,.35]});
  Object.assign(db.Na2SO4,{mp:'884 °C（無水）',bp:'高溫分解',angle:'硫酸根約 109.5°',
   shape:'硫酸根為正四面體',hybrid:'硫酸根的硫為 sp³（傳統模型）',initialView:[.14,-.48]});
  const a=db.Na2SO4.atomsRaw;
  for(let j=0;j<3;j++){
   const az=j*2*Math.PI/3,side=68*Math.sqrt(8)/3;
   Object.assign(a[j+2],{x:side*Math.sin(az),y:-68/3,z:-side*Math.cos(az)});
  }
 }
 {
  // PubChem aggregates multiple reports. For 3-methylpentane use the crystallized
  // sample studied by Finke and Messerly (1973), DOI 10.1016/S0021-9614(73)80085-0.
  for(const [v,mp,bp,initialView] of [
   ['C4H10|正丁烷','−138.3','−0.5',[.3,-1.5]],
   ['C4H10|異丁烷','−159.6','−11.7',[1.1,.3]],
   ['C6H14|正己烷','−95.3','68.7',[.167,-1.5]],
   ['C6H14|2-甲基戊烷','−153.6','60.3',[-.1,-.9]],
   ['C6H14|3-甲基戊烷','−162.9','63.3',[0,-2.033]],
   ['C6H14|2,2-二甲基丁烷','−99.7','49.7',[-.7,-.8]],
   ['C6H14|2,3-二甲基丁烷','−128.5','58.0',[.8,.4]]
  ]){
   const m=db[v.split('|')[0]].variants[v];
   Object.assign(m,{mp:'約 '+mp+' °C',bp:'約 '+bp+' °C',initialView,
    shape:'各碳周圍近似四面體',angle:'理想四面體約 109.5°'});
   if(v==='C6H14|正己烷')for(const atom of m.atomsRaw){
    for(const axis of ['x','y','z'])atom[axis]*=1.14;
   }
  }
 }
 // These isomers share a formula but have separate phase data and search names.
 for(const [v,mp,bp,english,...names] of [
  ['C2H7N|乙胺','−81','16.6','Ethylamine','Ethanamine','CH3CH2NH2'],
  ['C3H9N|正丙胺','−83','48.6','n-Propylamine','Propylamine','Propan-1-amine','CH3CH2CH2NH2'],
  ['C3H9N|異丙胺','−95','32.4','Isopropylamine','Propan-2-amine','(CH3)2CHNH2'],
  ['C3H9N|甲乙胺',null,'36.5','Ethylmethylamine','N-Methylethanamine','N-Methylethylamine','CH3CH2NHCH3'],
  ['C4H8O2|丁酸','−5.7','163.5','Butyric acid','Butanoic acid','CH3CH2CH2COOH'],
  ['C4H8O2|異丁酸','−47','154','Isobutyric acid','2-Methylpropanoic acid','(CH3)2CHCOOH'],
  ['C4H8O2|丙酸甲酯','−87.5','79.8','Methyl propionate','Methyl propanoate','CH3CH2COOCH3'],
  ['C4H8O2|甲酸正丙酯','−92.9','81.0','Propyl formate','Propyl methanoate','n-Propyl formate','HCOOCH2CH2CH3'],
  ['C4H8O2|甲酸異丙酯','−80','68.2','Isopropyl formate','Isopropyl methanoate','HCOOCH(CH3)2'],
  ['C7H8O|鄰甲酚','30.9','191.0','o-Cresol','2-Methylphenol','ortho-Cresol'],
  ['C7H8O|間甲酚','12.2','202.3','m-Cresol','3-Methylphenol','meta-Cresol'],
  ['C7H8O|對甲酚','34.7','201.9','p-Cresol','4-Methylphenol','para-Cresol'],
  ['C7H8O|苯甲醚','−37','154','Anisole','Methoxybenzene','Methyl phenyl ether','C6H5OCH3'],
  ['C4H8O|丁醛','−99','74.8','Butanal','Butyraldehyde','n-Butyraldehyde','正丁醛','CH3CH2CH2CHO'],
  ['C4H8O|2-甲基丙醛','−65.9','64','2-Methylpropanal','Isobutyraldehyde','Isobutanal','異丁醛','(CH3)2CHCHO'],
  ['C4H8O|2-丁酮','−86','80','2-Butanone','Butan-2-one','Methyl ethyl ketone','MEK','甲乙酮','CH3COCH2CH3'],
  ['C6H4Br2|鄰二溴苯','6','224','1,2-Dibromobenzene','o-Dibromobenzene','583-53-9'],
  ['C6H4Br2|間二溴苯','−7','218','1,3-Dibromobenzene','m-Dibromobenzene','108-36-1'],
  ['C6H4Br2|對二溴苯','87','220.4','1,4-Dibromobenzene','p-Dibromobenzene','106-37-6'],
  ['C6H3Br3|1,2,3-三溴苯','88','283','1,2,3-Tribromobenzene','608-21-9'],
  ['C6H3Br3|1,2,4-三溴苯','42 至 45','275','1,2,4-Tribromobenzene','615-54-3'],
  ['C6H3Br3|1,3,5-三溴苯','123','271','1,3,5-Tribromobenzene','626-39-1'],
  ['C6H6O2|鄰苯二酚','105','245.5','Catechol','Pyrocatechol','1,2-Benzenediol','Benzene-1,2-diol','兒茶酚','120-80-9'],
  ['C6H6O2|間苯二酚','110','280','Resorcinol','1,3-Benzenediol','Benzene-1,3-diol','108-46-3'],
  ['C6H6O2|對苯二酚','172','285','Hydroquinone','Quinol','1,4-Benzenediol','Benzene-1,4-diol','氫醌','123-31-9']
 ]){
  const row=SUBSTANCE_LIST.find(r=>r.variantKey===v);
  const m=db[row.modelKey].variants[v];
  row.english=english;
  row.tags=[...new Set([...row.tags,english,...names])];
  m.mp=mp?'約 '+mp+' °C':'-';
  m.bp='約 '+bp+' °C';
  if(row.formula.endsWith('N'))m.angle='約 106° 至 111°（N）';
 }
 {
  const geometry={localCarbon:true,hybrid:'sp² / sp³',shape:'平面三角形 / 四面體',angle:'約 120° / 109.5°'};
  for(const [name,initialView,english,...aliases] of [
   ['陽離子',[-2.38863,-.43825,-2.99833],'Alanine cation','Alaninium','丙胺酸陽離子'],
   ['雙性離子',[2.96788,.69167,1.79497],'Alanine zwitterion','Alanine','丙胺酸雙性離子','丙胺酸兩性離子'],
   ['陰離子',[2.80638,2.40309,-1.40004],'Alanine anion','Alaninate','丙胺酸陰離子','丙胺酸根']
  ]){
   const v='丙胺酸|丙胺酸（'+name+'）';
   const row=SUBSTANCE_LIST.find(r=>r.variantKey===v);
   row.english=english;
   row.tags=[...new Set([...row.tags,english,...aliases])];
   const m=db['丙胺酸'].variants[v];
   const phase=name==='雙性離子'?'受熱分解':'不適用';
   Object.assign(m,geometry,{initialView,mp:phase,bp:phase});
   for(const atom of m.atomsRaw)atom.r*=.9;
   if(name!=='陽離子')m.chargeNote='羧酸根的兩個氧分擔負電荷，模型顯示其中一個共振式。';
  }
  const lactic=SUBSTANCE_LIST.find(r=>r.key==='C3H6O3');
  lactic.english='Lactic acid';
  lactic.tags=[...new Set([...lactic.tags,'Lactic acid','2-Hydroxypropanoic acid','CH3CH(OH)COOH'])];
  Object.assign(db.C3H6O3,geometry,{initialView:[-.6508,-2.46013,.76031],mp:'單一鏡像約 53 °C，等量混合約 17 °C',bp:'常壓下受熱分解'});
 }
 // The source coordinates for L-tartaric acid and L-ascorbic acid use y up.
 // Project into the y-down SVG frame without reversing their stereochemistry.
 for(const [key,english,mp,bp,initialView,...tags] of [
  ['C6H8O7','Citric acid','約 153 °C（無水）','受熱分解',[2.28607,2.70631,2.59423],'77-92-9'],
  ['C4H6O6','Tartaric acid','約 168 至 170 °C（L 型）','受熱分解',[-.20894,-2.98888,3.04802],'L-Tartaric acid','L-酒石酸','87-69-4'],
  ['C6H8O6','Ascorbic acid','約 190 至 192 °C（伴隨分解）','受熱分解',[2.83864,-2.20563,-.18548],'L-Ascorbic acid','L-抗壞血酸','維他命C','50-81-7']
 ]){
  const m=db[key], row=SUBSTANCE_LIST.find(r=>r.key===key);
  row.english=english;
  row.tags=[...new Set([...row.tags,english,...tags])];
  for(const a of m.atomsRaw){
   if(key!=='C6H8O7')a.y*=-1;
   a.r*=a.elem==='H'?.79:.91;
  }
  Object.assign(m,{mp,bp,initialView,localCarbon:true,hybrid:'sp² / sp³',
   shape:'平面三角形 / 四面體',angle:'約 120° / 109.5°'});
 }
 {
  const variants=db.C18H32O16.variants;
  const malt=variants['C18H32O16|澱粉片段（麥芽三糖）'],cell=variants['C18H32O16|纖維素片段（纖維三糖）'];
  // Compare the two 1→4 linkages with the same β reducing end.
  // Rigidly fitted terminal glucopyranose, in the original y-up coordinates.
  const terminal=[
   [17,54.051,18.8492,-11.786],
   [18,74.7252,23.4113,-31.1723],
   [19,89.4595,44.83,-25.2011],
   [20,102.2131,41.8232,-2.2539],
   [21,83.0506,40.0517,18.7435],
   [22,65.665,17.9553,14.422],
   [23,47.0348,19.3527,33.5086],
   [24,95.2618,37.7294,42.3276],
   [25,117.868,62.7428,1.669],
   [26,63.7846,27.9685,-57.087],
   [27,83.4181,31.7524,-74.5182],
   [48,40.5589,34.1362,-12.6191],
   [49,87.1269,7.2404,-32.4029],
   [50,114.2712,25.4167,-2.813],
   [51,72.2048,57.2989,19.6678],
   [52,75.6725,0.4272,17.3062],
   [53,41.0636,2.2498,36.0077],
   [54,81.993,33.6872,54.1083],
   [55,117.7146,65.6513,19.5645],
   [56,52.1874,44.6843,-57.3049],
   [57,52.6899,12.2009,-63.4916],
   [58,94.4808,43.9623,-66.8204]
  ];
  for(const [i,x,y,z] of terminal){
   const t=cell.atomsRaw[i],modelScale=malt.atomsRaw[0].modelScale;
   malt.atomsRaw[i]={...t,x,y,z,r:t.r*modelScale/t.modelScale,modelScale};
  }
  malt.initialView=[-2.86665,-2.28765,-.61708];
  cell.initialView=[.45871,2.53304,2.13047];
  db.C7H13N3O4.initialView=[-.88423,2.9719,-.04272];
  malt.bondsRaw=cell.bondsRaw.map(b=>b.slice());
  for(const [key,m,english,link] of [
   ['C18H32O16|澱粉片段（麥芽三糖）',malt,'Maltotriose','α'],
   ['C18H32O16|纖維素片段（纖維三糖）',cell,'Cellotriose','β'],
   ['C7H13N3O4',db.C7H13N3O4,'Gly-Ala-Gly','']
  ]){
   const row=SUBSTANCE_LIST.find(r=>r.key===key);
   row.english=english;
   row.tags=[...new Set([...row.tags,english,...(link?[]:['Glycyl-L-alanylglycine','GAG'])])];
   for(const a of m.atomsRaw){
    a.y*=-1;
    a.r*=(a.elem==='H'?.8:1)*(m===malt?.625:m===cell?.74:.87);
   }
   m.localCarbon=true;
   Object.assign(m,link?{hybrid:'sp³',shape:'三個六員環，'+link+'(1→4)',angle:'約 109.5°'}:
    {hybrid:'sp² / sp³',shape:'平面三角形 / 四面體',angle:'約 120° / 109.5°'});
  }
 }
 for(const key of ['Cr','V','Nb','Mo','Ta','W'])db[key].initialView=[.48,.37];
 for(const key of ['Ni','Pb','Pt','Rh','Pd','Ir'])db[key].initialView=[.16,.38];
 for(const key of ['Co','Sc','Zr','Ru','Cd','Hf','Re','Os'])db[key].shape='約 74%（理想模型）';
})();
