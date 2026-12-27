// The teaching view groups examples without changing the synthesis path graph.
(()=>{
 const {records,names}=ReactionLibrary;
 const chains=['C15H31','C17H35','C17H33'];
 const fats=chains.map(r=>'C3H5(OOC'+r+')3');
 const families=[
  ['醇類','R–OH','氧化、脫水、酯化、與鈉反應',['CH3OH','C2H5OH','CH3CH2CH2OH','CH3CHOHCH3','CH3CH2CH2CH2OH','(CH3)2CHCH2OH','C6H11OH','C6H5CH2OH','C2H4(OH)2','C3H6(OH)2','C6H10(OH)2','C3H5(OH)3']],
  ['烷類','C–H','取代、燃燒、脫氫與環烷烴的製備',['CH4','C2H6','C3H8','C6H12']],
  ['烯類','C=C','加成、氧化、聚合',['C2H4','C3H6','C6H10','C6H5CHCH2','CH2CHCl','C2F4']],
  ['炔類','C≡C','部分與完全加成、水合、三聚',['C2H2','C3H4']],
  ['鹵烴','C–X','水解、消去、加成與鹵烴的製備',['CH3Cl','C2H5Cl','CH3CHClCH3','CH2CHCl','C2F4','CHClCHCl','CHBrCHBr','ClCH2CH2Cl','BrCH2CH2Br','CH3CHCl2','CHCl2CHCl2','CHBr2CHBr2','CH3CHClCH2Cl','CH3CHBrCH2Br','CH3CBr2CHBr2','C6H10Cl2','C6H10Br2','C6H5Cl','ClC6H4CH3','C6H5CH2Cl']],
  ['芳香烴','Ar–H','苯環取代、側鏈反應、加氫',['C6H6','C7H8','C6H5CH2CH3','C6H5CHCH2']],
  ['酚類','Ar–OH','與鹼反應、溴化',['C6H5OH','C6H2Br3OH','C6H5ONa']],
  ['醚類','R–O–R′','由兩個醇分子脫水形成醚',['CH3OCH3','C2H5OC2H5']],
  ['醛類','R–CHO','氧化、還原、銀鏡反應',['HCHO','CH3CHO','CH3CH2CHO','CH3CH2CH2CHO','(CH3)2CHCHO','C6H5CHO']],
  ['酮類','R–CO–R′','羰基還原、二級醇氧化',['CH3COCH3']],
  ['羧酸','R–COOH','解離、中和、酯化、還原',['CH3COOH','HCOOH','CH3CH2COOH','C6H5COOH','C6H4(COOH)2','HOOC(CH2)4COOH',...chains.map(x=>x+'COOH')]],
  ['酯類','R–COOR′','酯化、酸性水解、鹼性水解',['CH3COOC2H5','CH3COOCH3','HCOOC2H5','CH3CH2COOC2H5','C6H5COOCH3','C6H5COOC2H5','CH3COOCH2CH2CH3','CH3COOCH(CH3)2','CH3COOCH2CH2CH2CH3','CH3COOCH2CH(CH3)2',...fats]],
  ['含氮物','–NH₂、–NO₂','硝化、還原、質子化、縮合',['CH3NO2','C6H5NO2','C6H5NH2','C6H5NH3Cl','H2N(CH2)6NH2','NH2CH2COOH','NH2CH2CONHCH2COOH']],
  ['磺酸','Ar–SO₃H','苯的磺化與去磺化',['C6H5SO3H']],
  ['醣類','單醣與雙醣','水解、發酵、光合作用與呼吸作用',['C6H12O6','果糖','半乳糖','C12H22O11','麥芽糖','乳糖']],
  ['油脂','三酸甘油酯','酯化、水解與皂化',[...fats,'C3H5(OH)3',...chains.flatMap(x=>[x+'COOH',x+'COONa'])]],
  ['胺基酸與胜肽','–CO–NH–','甘胺酸縮合形成二胜肽',['NH2CH2COOH','NH2CH2CONHCH2COOH']],
  ['高分子','[ … ]ₙ','加成聚合與縮合聚合',['PE','PP','PVC','PS','PTFE','PET','尼龍66']],
  ['有機鹽與離子','R–COO⁻ 等','中和、解離、皂化、醇與鈉的反應',['CH3COO^-','CH3COONa',...chains.map(x=>x+'COONa'),'C6H5ONa','C6H5NH3Cl','CH3ONa','C2H5ONa','CH3CH2CH2ONa','CH3CH(ONa)CH3','CH3CH2CH2CH2ONa','(CH3)2CHCH2ONa']],
  ['碳氧化物','CO、CO₂','燃燒產物、蒸氣重組與光合作用',['CO','CO2']]
 ];
 const ids=[...new Set(families.flatMap(f=>f[3]))];
 const family=id=>families.find(f=>f[3].includes(id));
 const extraNames={
  CH3CH2CH2CH2OH:'正丁醇','(CH3)2CHCH2OH':'異丁醇',CH3CH2CH2CHO:'丁醛','(CH3)2CHCHO':'2-甲基丙醛',
  CH3COOCH2CH2CH3:'乙酸正丙酯','CH3COOCH(CH3)2':'乙酸異丙酯',CH3COOCH2CH2CH2CH3:'乙酸正丁酯','CH3COOCH2CH(CH3)2':'乙酸異丁酯',
  BrCH2CH2Br:'1,2-二溴乙烷',ClCH2CH2Cl:'1,2-二氯乙烷','C2H4(OH)2':'乙二醇'
 };
 const sub=s=>s.replace(/\d/g,d=>'₀₁₂₃₄₅₆₇₈₉'[d]);
 const label=id=>extraNames[id]||names[id]||sub(id);
 const facts={
  CH4:['CH4','飽和烴','四個 C–H 鍵等價，單氯取代只得到一種構造。'],
  C2H6:['C2H6','飽和烴','兩個碳以單鍵相連，脫氫後可形成雙鍵。'],
  C2H4:['C2H4','碳碳雙鍵','加成反應使雙鍵變為單鍵，兩端各接上新的原子或基團。'],
  CH3OH:['CH4O','單碳醇','只有一個碳，無法分子內脫水生成烯烴。'],
  C2H5OH:['C2H6O','一級醇','羥基接在末端碳上，控制氧化可得乙醛，再氧化可得乙酸。'],
  CH3CH2CH2OH:['C3H8O','一級醇','羥基接在第 1 個碳上，控制氧化得到丙醛。'],
  CH3CHOHCH3:['C3H8O','二級醇','羥基接在第 2 個碳上，氧化得到丙酮。'],
  CH3CH2CH2CH2OH:['C4H10O','一級醇','1-丁醇，碳鏈沒有分支，控制氧化得到丁醛。'],
  '(CH3)2CHCH2OH':['C4H10O','一級醇','2-甲基-1-丙醇，碳鏈有分支，羥基仍接在末端碳上。'],
  CH3CHO:['C2H4O','醛基','羰基碳直接連著氫，可再氧化成羧酸。'],
  CH3COCH3:['C3H6O','酮羰基','羰基碳連著兩個碳，還原可得二級醇。'],
  CH3COOH:['C2H4O2','羧基','羧基可解離出氫離子，也能與醇反應形成酯。'],
  CH3COOC2H5:['C4H8O2','酯基','酸性水解得到酸與醇，鹼性水解得到羧酸鹽與醇。'],
  CH3OCH3:['C2H6O','醚鍵','氧連接兩個甲基，沒有 O–H 鍵。']
 };
 Object.assign(extraNames,{
  果糖:'果糖',尼龍66:'尼龍66',C15H31COOH:'棕櫚酸',C17H35COOH:'硬脂酸',C17H33COOH:'油酸',
  C15H31COONa:'棕櫚酸鈉',C17H35COONa:'硬脂酸鈉',C17H33COONa:'油酸鈉',
  CHBrCHBr:'反-1,2-二溴乙烯',CHBr2CHBr2:'1,1,2,2-四溴乙烷',CH3CBr2CHBr2:'1,1,2,2-四溴丙烷',
  CH3CHBrCH2Br:'1,2-二溴丙烷','C3H6(OH)2':'1,2-丙二醇','C3H5(OH)3':'甘油',C6H2Br3OH:'2,4,6-三溴苯酚',
  C6H5NH3Cl:'苯胺鹽酸鹽',C6H5ONa:'苯酚鈉',H2:'氫氣',Na:'鈉',MnO2:'二氧化錳',KOH:'氫氧化鉀',HBr:'溴化氫',
  HCl:'氯化氫',Ag:'銀',Cu2O:'氧化亞銅',NH3:'氨',KCl:'氯化鉀',NO2:'二氧化氮'
 });
 const shortNames={PET:'PET',PS:'PS',PVC:'PVC',PE:'PE',PP:'PP',PTFE:'PTFE',CHBrCHBr:'反式二溴乙烯',CHClCHCl:'反式二氯乙烯',
  CHBr2CHBr2:'四溴乙烷',CHCl2CHCl2:'四氯乙烷',CH3CBr2CHBr2:'四溴丙烷',C6H10Cl2:'反式二氯環己烷',C6H10Br2:'反式二溴環己烷',
  'C6H10(OH)2':'順式環己二醇',C6H2Br3OH:'三溴苯酚',NH2CH2CONHCH2COOH:'甘胺醯甘胺酸'};
 const short=id=>shortNames[id]||label(id);
 const polymers=new Map(records.filter(r=>r.unit).map(r=>[r.right[0].id,r]));
 const sugars={C6H12O6:'葡萄糖',果糖:'果糖',半乳糖:'半乳糖',C12H22O11:'蔗糖',乳糖:'乳糖',麥芽糖:'麥芽糖'};
 const sugarTypes={C6H12O6:'醛己糖',果糖:'酮己糖',半乳糖:'醛己糖',C12H22O11:'葡萄糖＋果糖',乳糖:'葡萄糖＋半乳糖',麥芽糖:'葡萄糖＋葡萄糖'};
 function formulaOf(id){
  if(polymers.has(id))return '[–'+polymers.get(id).unit+'–]ₙ';
  if(id in sugars)return ['C6H12O6','果糖','半乳糖'].includes(id)?'C6H12O6':'C12H22O11';
  if(id==='CH3COO^-')return 'C2H3O2⁻';
  const counts={};
  const expanded=id.replace(/\(([A-Za-z0-9]+)\)(\d*)/g,(_,g,n)=>g.repeat(+n||1));
  for(const [,e,n] of expanded.matchAll(/([A-Z][a-z]?)(\d*)/g))counts[e]=(counts[e]||0)+(+n||1);
  return ['C','H',...Object.keys(counts).filter(x=>x!=='C'&&x!=='H').sort()].filter(x=>counts[x]).map(x=>x+(counts[x]>1?counts[x]:'')).join('');
 }
 const notes={
  CO:['碳氧化物','碳與氧之間有三鍵。含碳燃料不完全燃燒時可能生成一氧化碳。'],
  CO2:['碳氧化物','兩個 C=O 排成一直線。含碳燃料完全燃燒時生成二氧化碳。'],
  C2H2:['末端炔','三鍵可分步加成，先形成雙鍵，再形成單鍵。'],
  C3H4:['末端炔','丙炔水合後經互變異構形成丙酮。'],
  C6H6:['芳香環','六個碳形成平面環，環上的 π 電子離域。'],
  C7H8:['芳香烴','苯環與甲基側鏈都能發生取代，反應條件決定取代位置。'],
  C6H5CHCH2:['芳香烯烴','苯環連接乙烯基，側鏈的雙鍵可進行加成聚合。'],
  C6H5OH:['酚羥基','羥基直接連在苯環上，可與氫氧化鈉反應。'],
  C6H5CH2OH:['一級醇','羥基在苯環旁的亞甲基上，氧化可形成苯甲醛。'],
  C6H11OH:['二級醇','帶有羥基的碳在六員環中，和兩個碳相連。'],
  'C3H5(OH)3':['三元醇','三個羥基都可與脂肪酸酯化，形成油脂。'],
  HCHO:['醛基','最簡單的醛，羰基碳和兩個氫直接相連。'],
  C6H5NH2:['芳香胺','胺基直接接在苯環上，可接受質子。'],
  NH2CH2COOH:['胺基酸','具有胺基和羧基，兩個分子可縮合成二胜肽。'],
  NH2CH2CONHCH2COOH:['二胜肽','兩個甘胺酸殘基以 –CO–NH– 相連。'],
  C6H5NH3Cl:['銨鹽','苯胺接受一個質子，形成苯胺鎓離子。'],
  C6H5ONa:['酚鹽','酚羥基失去氫離子後，留下苯氧負離子。'],
  'CH3COO^-':['羧酸根','乙酸的共軛鹼，在水中可接受質子。']
 };
 for(const id of ids){
  if(facts[id])continue;
  let type=family(id)[0],note;
  if(notes[id])[type,note]=notes[id];
  else if(id in sugars){
   type=formulaOf(id)==='C6H12O6'?'單醣':'雙醣';
   note=type==='單醣'?label(id)+'屬於'+sugarTypes[id]+'。':'水解產物為'+sugarTypes[id]+'。';
  }else if(polymers.has(id)){
   const r=polymers.get(id);type=r.condition;note='單體為'+r.left.map(t=>label(t.id)).join('與')+'，圖中以重複單元表示。';
  }else if(fats.includes(id)){type='三酸甘油酯';note='甘油與三個脂肪酸分子酯化，形成三個酯鍵。'}
  else if(id.endsWith('ONa')||id.includes('(ONa)')){type=id.includes('COONa')?'羧酸鹽':'醇鈉';note=type==='醇鈉'?'醇的羥基失去氫離子，形成醇鹽。':'羧酸根帶有一個負電荷，與鈉離子形成鹽。'}
  else if(type==='醇類'){type='二元醇';note='分子含兩個羥基，這裡的羥基位在相鄰的碳上。'}
  else if(type==='含氮物'){type=id.endsWith('NO2')?'硝基化合物':'二胺';note=type==='二胺'?'兩端的胺基都可參與縮合聚合。':'硝基透過氮原子接在碳上。'}
  else if(type==='羧酸'){type=id.includes('(COOH)2')||id.startsWith('HOOC')?'二羧酸':'羧基';note=type==='二羧酸'?'兩端的羧基可參與縮合聚合。':'羧基中的羰基和羥基共用同一個碳原子。'}
  else note=({烯類:'含有碳碳雙鍵，可參與加成反應。',烷類:'碳原子之間只有單鍵，屬於飽和烴。',醛類:'含有 –CHO，羰基碳直接連接氫。',酯類:'可由羧酸與醇酯化形成，水解可斷開酯鍵。',醚類:'氧原子連接兩個烴基，沒有羥基。',芳香烴:'苯環連接乙基，側鏈脫氫可得苯乙烯。',酚類:'苯環上有三個溴與一個酚羥基。',鹵烴:'烴中的氫被鹵素取代，結構中有碳鹵鍵。',磺酸:'苯環上以碳硫鍵連接磺酸基。'})[type];
  facts[id]=[formulaOf(id),type,note];
 }
 // Space-separated groups with vertical bonds above/below and explicit bond orders.
 const drawings={
  CH4:'H C/H/H H',C2H6:'H C/H/H C/H/H H',C2H4:'H2C =CH2',
  CH3OH:'H C/H/H OH',C2H5OH:'H C/H/H C/H/H OH',
  CH3CH2CH2OH:'H3C CH2 CH2 OH',CH3CHOHCH3:'H3C CH/OH CH3',
  CH3CH2CH2CH2OH:'H3C CH2 CH2 CH2 OH','(CH3)2CHCH2OH':'H3C CH/CH3 CH2 OH',
  CH3CHO:'H3C C/=O H',CH3COCH3:'H3C C/=O CH3',CH3COOH:'H3C C/=O OH',
  CH3COOC2H5:'H3C C/=O O C2H5',CH3OCH3:'H3C O CH3',C2H5OC2H5:'C2H5 O C2H5',
  CH3Cl:'H3C Cl',C2H5Cl:'C2H5 Cl',CH3NO2:'H3C NO2',CO2:'O =C =O',CO:'C #O',
  C3H4:'H3C C #CH',PE:'[–CH2–CH2–]ₙ','BrCH2CH2Br':'Br CH2 CH2 Br','ClCH2CH2Cl':'Cl CH2 CH2 Cl',
  'C2H4(OH)2':'HO CH2 CH2 OH',CH3CHClCH3:'H3C CH/Cl CH3',
  CH3ONa:'H3C O⁻ Na⁺',C2H5ONa:'C2H5 O⁻ Na⁺',CH3CH2CH2ONa:'C3H7 O⁻ Na⁺',
  CH3CH2CH2CH2ONa:'C4H9 O⁻ Na⁺',CH3CH2CH2COOH:'C3H7 C/=O OH',
  CH3COOCH2CH2CH2CH3:'H3C C/=O O C4H9','CH3COOCH2CH(CH3)2':'H3C C/=O O i-C4H9',
  CH3COOCH2CH2CH3:'H3C C/=O O C3H7','CH3COOCH(CH3)2':'H3C C/=O O i-C3H7',
  HCHO:'H C/=O H',CH3CH2CHO:'C2H5 C/=O H',CH3CH2CH2CHO:'C3H7 C/=O H','(CH3)2CHCHO':'(CH3)2CH C/=O H',
  C3H6:'H3C CH =CH2',CH3COOCH3:'H3C C/=O O CH3',C2H2:'HC #CH',
  CH3COONa:'H3C C/=O O⁻ Na⁺','CH3COO^-':'H3C C/=O O⁻'
 };
 function el(tag,cls='',text){
  const e=document.createElement(tag);e.className=cls;if(text!=null)e.textContent=text;return e;
 }
 function btn(text,action,cls='',aria){
  const b=el('button',cls,text);b.type='button';b.onclick=action;if(aria)b.setAttribute('aria-label',aria);return b;
 }
 function icon(key,aria,fn,cls=''){
  const b=btn('',fn,cls,aria);b.append(studioIcon(key));return b;
 }
 function svgEl(tag,attrs={}){
  const e=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);
  return e;
 }
 Object.assign(drawings,{
  H2:'H H',O2:'O =O',H2O:'H O H',HCl:'H Cl',HBr:'H Br',C3H8:'H3C CH2 CH3',C2F4:'F2C =CF2',CH2CHCl:'H2C =CHCl',
  CHClCHCl:'ClHC =CHCl',CHBrCHBr:'BrHC =CHBr',CHBr2CHBr2:'Br2HC CHBr2',CHCl2CHCl2:'Cl2HC CHCl2',
  CH3CBr2CHBr2:'H3C CBr2 CHBr2',CH3CHCl2:'H3C CHCl2',CH3CHClCH2Cl:'H3C CH/Cl CH2Cl',CH3CHBrCH2Br:'H3C CH/Br CH2Br',
  'C3H6(OH)2':'H3C CH/OH CH2OH','C3H5(OH)3':'HOCH2 CH/OH CH2OH',HCOOH:'H C/=O OH',HCOOC2H5:'H C/=O O C2H5',
  CH3CH2COOH:'C2H5 C/=O OH',CH3CH2COOC2H5:'C2H5 C/=O O C2H5',
  'HOOC(CH2)4COOH':'HOOC (CH2)4 COOH',H2NCH2COOH:'H2N CH2 COOH',NH2CH2COOH:'H2N CH2 COOH',
  NH2CH2CONHCH2COOH:'H2N CH2 C/=O NH CH2 COOH','H2N(CH2)6NH2':'H2N (CH2)6 NH2',
  'CH3CH(ONa)CH3':'H3C CH/ONa CH3','(CH3)2CHCH2ONa':'(CH3)2CH CH2 ONa'
 });
 const rings={
  C6H6:'',C7H8:'CH3',C6H5Cl:'Cl',C6H5NO2:'NO2',C6H5NH2:'NH2',C6H5SO3H:'SO3H',C6H5OH:'OH',C6H5ONa:'ONa',C6H5NH3Cl:'NH₃⁺ Cl⁻',
  C6H5CHO:'CHO',C6H5COOH:'COOH',C6H5CH2OH:'CH2OH',C6H5CH2Cl:'CH2Cl',C6H5CH2CH3:'CH2CH3',C6H5CHCH2:'CH=CH2',
  C6H5COOCH3:'COOCH3',C6H5COOC2H5:'COOC2H5',ClC6H4CH3:'CH3',C6H2Br3OH:'OH','C6H4(COOH)2':'COOH',
  C6H12:'',C6H10:'',C6H11OH:'OH',C6H10Br2:'Br',C6H10Cl2:'Cl','C6H10(OH)2':'OH'
 };
 function drawRing(svg,id){
  const cyclic=['C6H12','C6H10','C6H11OH','C6H10Br2','C6H10Cl2','C6H10(OH)2'].includes(id);
  const point=(i,r)=>[r*Math.cos(i*Math.PI/3),r*Math.sin(i*Math.PI/3)];
  const line=(p,q)=>svg.append(svgEl('line',{x1:p[0],y1:p[1],x2:q[0],y2:q[1],stroke:'#e7dcd0','stroke-width':2.2}));
  for(let i=0;i<6;i++)line(point(i,32),point(i+1,32));
  if(!cyclic)svg.append(svgEl('circle',{cx:0,cy:0,r:18,fill:'none',stroke:'#e7dcd0','stroke-width':2}));
  if(id==='C6H10')line(point(0,26),point(1,26));
  const subs=[[0,rings[id]]];
  if(id==='ClC6H4CH3')subs.push([5,'Cl']);
  if(id==='C6H4(COOH)2')subs.push([3,'HOOC']);
  if(id==='C6H2Br3OH')subs.push([1,'Br'],[3,'Br'],[5,'Br']);
  if(cyclic&&id.includes('C6H10')&&rings[id])subs.push([5,rings[id]]);
  let min=-36,max=36,top=-34,bottom=34;
  for(const [i,s] of subs)if(s){
   const [x,y]=point(i,50),w=s.length*12;
   line(point(i,32),[x,y]);
   const t=svgEl('text',{x:i===3?x-2:x+2,y:y+6,'text-anchor':i===3?'end':'start',fill:'#87dfd0'});
   t.textContent=sub(s);svg.append(t);
   min=Math.min(min,x-w-4);max=Math.max(max,x+w+4);top=Math.min(top,y-14);bottom=Math.max(bottom,y+14);
  }
  svg.setAttribute('viewBox',[min,top,max-min,bottom-top].join(' '));return svg;
 }
 function structure(id,small=false){
  const compact={CH4:'CH4',C2H6:'H3C CH3',CH3OH:'H3C OH',C2H5OH:'C2H5 OH'};
  const spec=small&&compact[id]||drawings[id]||(polymers.has(id)||sugars[id]||fats.includes(id)?facts[id][0]:chemical(id));
  const svg=svgEl('svg',{role:'img','aria-label':sub(id.replace('^',''))});
  if(id in rings)return drawRing(svg,id);
  const groups=spec.split(' ').map(s=>s.split('/'));
  const high=groups.some(g=>g[1]),low=groups.some(g=>g[2]);
  const clean=s=>s.replace(/^[=#]/,'');
  const width=s=>[...clean(s)].reduce((n,c)=>n+(/\d|⁺|⁻/.test(c)?9:c==='l'?5:13),0);
  function atom(s,x,y){
   const t=svgEl('text',{x,y:y+6,'text-anchor':'middle',fill:/^(O|HO|Cl|Br|NO)/.test(clean(s))?'#87dfd0':'#fffaf2'});
   t.textContent=sub(clean(s));svg.append(t);
  }
  function bond(s,x,y,u,v){
   if(s==='Na⁺')return;
   for(const d of s.startsWith('=')?[-2.4,2.4]:s.startsWith('#')?[-4,0,4]:[0]){
    const a=x===u?d:0,b=y===v?d:0;
    svg.append(svgEl('line',{x1:x+a,y1:y+b,x2:u+a,y2:v+b,stroke:'#d7cabb','stroke-width':1.8}));
   }
  }
  let left=3;
  for(const [s,up,down] of groups){
   const x=left+width(s)/2;
   if(left>3)bond(s,left-19,0,left-2,0);
   atom(s,x,0);
   for(const [side,sign] of [[up,-1],[down,1]])if(side){
    const branchX=x-(s==='CH'?6:0);
    bond(side,branchX,11*sign,branchX,26*sign);atom(side,branchX,37*sign);
   }
   left+=width(s)+21;
  }
  svg.setAttribute('viewBox',`0 ${high?-49:-13} ${left-15} ${26+(high?36:0)+(low?36:0)}`);
  return svg;
 }
 // Additional examples are local to the atlas. Keep the equation renderer and coefficients shared.
 const examples=records.filter(r=>ReactionLibrary.onOrganicMap(r));
 function add(title,left,right,condition,change,reversible=false){
  const side=terms=>terms.map(t=>typeof t==='string'?{id:t,n:1}:{id:t[1],n:t[0]});
  examples.push({title,left:side(left),right:side(right),condition,change,reversible});
 }
 for(const [i,a] of families[0][3].slice(0,6).entries()){
  const alkoxy=a==='CH3CHOHCH3'?'CH3CH(ONa)CH3':a.slice(0,-1)+'Na';
  extraNames[alkoxy]=['甲醇鈉','乙醇鈉','正丙醇鈉','異丙醇鈉','正丁醇鈉','異丁醇鈉'][i];
  add('與鈉反應',[[2,a],[2,'Na']],[[2,alkoxy],'H2'],'無水醇與金屬鈉','羥基的氫被鈉取代，生成醇鈉並放出氫氣。');
  if(i<2)continue;
  const ester=['CH3COOCH2CH2CH3','CH3COOCH(CH3)2','CH3COOCH2CH2CH2CH3','CH3COOCH2CH(CH3)2'][i-2];
  add('酯化與水解',['CH3COOH',a],[ester,'H2O'],'酸催化，加熱','乙酸與'+label(a)+'形成'+label(ester)+'與水。',true);
  if(i<4)continue;
  const aldehyde=i===4?'CH3CH2CH2CHO':'(CH3)2CHCHO';
  add('醇的氧化',[[2,a],'O2'],[[2,aldehyde],[2,'H2O']],'控制催化氧化，總式','末端的 –CH₂OH 氧化為 –CHO，碳骨架保留。');
  add('羰基還原',[aldehyde,'H2'],[a],'催化氫化','醛基還原為 –CH₂OH。');
  add('完全燃燒',[a,[6,'O2']],[[4,'CO2'],[5,'H2O']],'氧氣充足','四個碳原子分別形成四個二氧化碳分子。');
 }
 const main={
  CH4:['氯化取代','硝化反應','蒸氣重組','不完全燃燒','完全燃燒'],
  C2H6:['氯化取代','脫氫','不完全燃燒','完全燃燒'],
  C2H4:['水合','催化加氫','鹵素加成','氯化氫加成','溫和氧化','PE 聚合'],
  CH3CHO:['醛的氧化','羰基還原','銀鏡反應','斐林反應'],
  CH3COCH3:['羰基還原'],
  CH3COOH:['酯化','中和','與小蘇打反應','乙酸解離','羧酸還原'],
  CH3COOC2H5:['酸性水解','鹼性水解']
 };
 const alcohol=['醇的氧化','強氧化','酯化','與鈉反應','分子間脫水','分子內脫水','燃燒'];
 const reverseTitles={
  '水合':'分子內脫水','甲醇合成':'甲醇分解','磺化':'去磺化','乙苯脫氫':'側鏈加氫','油脂水解':'油脂酯化',
  '蒸氣重組':'甲烷化','乙酸解離':'乙酸根質子化','乙酸根水解':'中和'
 };
 function groupTitle(r,reverse){
  if(r.title.includes('酯化'))return reverse?'酸性水解':'酯化';
  if(reverse)return reverseTitles[r.title]||r.title+'（逆）';
  if(['溴加成','氯加成'].includes(r.title))return '鹵素加成';
  if(r.title==='丙醇脫水')return '分子內脫水';
  return r.title;
 }
 const entries=new Map(ids.map(id=>[id,[new Map(),new Map()]]));
 for(const original of examples){
  for(const reverse of original.reversible?[false,true]:[false]){
   const r=reverse?{...original,left:original.right,right:original.left}:original;
   for(const incoming of [false,true]){
    const targets=(incoming?r.left:r.right).filter(t=>entries.has(t.id));
    for(const {id} of (incoming?r.right:r.left)){
     if(!entries.has(id)||!targets.length)continue;
     let title=groupTitle(r,reverse);
     if(!incoming&&family(id)===families[0]&&title.includes('燃燒'))title='燃燒';
     if(incoming&&id==='C2H5OH'&&title.endsWith('還原'))title='還原';
     const grouped=entries.get(id)[+incoming];
     if(!grouped.has(title))grouped.set(title,[]);
     const item={r,target:targets[0].id,reverse};
     const list=grouped.get(title);
     if(['CH3COOC2H5','BrCH2CH2Br'].includes(item.target))list.unshift(item);else list.push(item);
    }
   }
  }
 }
 function groupsFor(id,incoming){
  const order=main[id]||alcohol;
  const rank=g=>order.includes(g.title)?order.indexOf(g.title):order.length;
  const groups=[...entries.get(id)[+incoming]].map(([title,items])=>({title,items}));
  if(!incoming)groups.sort((a,b)=>rank(a)-rank(b));
  return groups;
 }
 const specialFormulas={CH3CHOHCH3:'CH₃CH(OH)CH₃','CH3COO^-':'CH₃COO⁻','H3O^+':'H₃O⁺','OH^-':'OH⁻','Cu^2+':'Cu²⁺','Ag(NH3)2^+':'[Ag(NH₃)₂]⁺'};
 const chemical=id=>specialFormulas[id]||sub(id);
 // Each product list is shared by the branch, category results and reaction panel.
 function products(r){
  if(!r.unit)return r.right;
  const chain=[{id:r.right[0].id,n:1}];
  if(r.left.length>1)chain.push({id:'H2O',n:'(2n−1)'});
  return chain;
 }
 const count=n=>n===1?'':String(n);
 const factor=t=>count(t.n)+(t.n!==1&&ids.includes(t.id)?'×':'');
 const codeName=id=>ids.includes(id)?short(id):chemical(id);
 function productText(r){
  return products(r).map(t=>factor(t)+codeName(t.id)).join(' + ');
 }
 function equation(r){
  if(!r.unit)return format(r).replaceAll('CH₃CHOHCH₃','CH₃CH(OH)CH₃');
  const reactants=r.left.map(t=>'n '+chemical(t.id)).join(' + ');
  if(r.left.length===1)return reactants+' → [–'+r.unit+'–]ₙ';
  // A single open chain from n diacids and n diols/diamines has 2n−1 links.
  const repeat=r.right[0].id==='PET'?'O–CH₂–CH₂–O–CO–C₆H₄–CO':'NH–(CH₂)₆–NH–CO–(CH₂)₄–CO';
  return reactants+' → H–['+repeat+']ₙ–OH + (2n−1) H₂O';
 }
 const counterpart={CH4:'C2H6',C2H6:'CH4',C2H4:'C2H6',C2H5OH:'CH3OCH3',CH3CH2CH2OH:'CH3CHOHCH3',CH3CHOHCH3:'CH3CH2CH2OH',CH3CH2CH2CH2OH:'(CH3)2CHCH2OH','(CH3)2CHCH2OH':'CH3CH2CH2CH2OH',CH3CHO:'CH3COCH3',CH3COCH3:'CH3CHO',CH3COOH:'CH3COOC2H5',CH3COOC2H5:'CH3COOH'};
 const dialog=el('dialog','oa');dialog.setAttribute('aria-label','有機地圖');
 const sheet=el('dialog','oa oa-sheet');
 document.body.append(dialog,sheet);
 let center='C2H5OH',mode=1,incoming=false,other,format,expanded,selectedFamily=family(center),page=0;
 const body=el('div','oa-body');
 const head=el('header','oa-head');
 const title=el('strong','','有機地圖');title.prepend(studioIcon('orbit'));
 head.append(title,icon('x','關閉有機地圖',()=>dialog.close(),'oa-x'));
 const nav=el('nav');
 const tabs=['官能基分類','放射圖','結構比較'].map((t,i)=>btn(t,()=>{mode=i;expanded=selectedFamily;draw()}));
 nav.append(...tabs);dialog.append(head,nav,body);
 function choose(id,f=family(id),direction=false){
  center=id;selectedFamily=f;page=0;
  other=counterpart[id]||ids.find(x=>x!==id&&facts[x][0]===facts[id][0])||f[3].find(x=>x!==id)||'C2H5OH';
  incoming=groupsFor(id,direction).length?direction:!direction;
  mode=1;draw();
 }
 function selector(labels,value,fn,aria){
  const select=el('select');select.setAttribute('aria-label',aria);
  for(const [key,name] of labels)select.add(new Option(name,key));
  select.value=value;select.onchange=()=>fn(select.value);return select;
 }
 function draw(){
  resize?.disconnect();body.replaceChildren();body.scrollTop=0;
  tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===mode));
  if(mode===0)return categories();
  if(mode===2)return compare();
  const controls=el('div','oa-controls'),f=selectedFamily,members=f[3];
  const selectFamily=selector(families.map(g=>[g[0],g[0]]),f[0],name=>{
   const g=families.find(g=>g[0]===name);choose(g===families[0]?'C2H5OH':g[3][0],g);
  },'物質類別');
  const step=d=>choose(members[(members.indexOf(center)+d+members.length)%members.length],f,incoming);
  const prev=icon('chevron-right','上一種物質',()=>step(-1),'oa-prev'),next=icon('chevron-right','下一種物質',()=>step(1));
  prev.disabled=next.disabled=members.length===1;
  controls.append(selectFamily,prev,selector(members.map(id=>[id,short(id)]),center,id=>choose(id,f),'中心物質'),next);
  const board=el('div','oa-board');
  const foot=el('div','oa-foot');
  const directions=el('div','oa-dir');
  for(const [i,t] of ['主要反應','如何製備'].entries()){
   const b=btn(t,()=>{incoming=!!i;page=0;draw()});b.disabled=!groupsFor(center,!!i).length;b.setAttribute('aria-pressed',incoming===!!i);directions.append(b);
  }
  const all=groupsFor(center,incoming),pages=Math.ceil(all.length/6);
  const groups=all.slice(6*page,6*page+6);
  if(pages>1){
   const more=btn('更多 '+(page+1)+'/'+pages,()=>{page=(page+1)%pages;draw()},'oa-more','切換反應分頁');
   directions.append(more);
  }
  foot.append(directions,el('small','',incoming?'箭頭指向中心物質，點分支看完整反應':'點分支看反應式與條件，點中心換物質'));
  body.append(controls,board,foot);
  const hub=btn('',()=>{mode=0;expanded=f;draw()},'oa-hub','切換中心物質，'+label(center));
  hub.classList.toggle('oa-wordy',short(center).length>4);
  hub.append(structure(center),el('strong','',short(center)),el('small','',facts[center][1]));
  const wires=svgEl('svg',{'aria-hidden':'true',class:'oa-wires'});
  board.append(wires,hub);
  const positions={
   1:[[50,13]],2:[[50,12],[50,88]],3:[[50,11],[81,77],[19,77]],
   4:[[19,19],[81,19],[81,81],[19,81]],
   5:[[50,10],[83,24],[76,82],[24,82],[17,24]],
   6:[[50,10],[83,23],[83,77],[50,90],[17,77],[17,23]]
  };
  const leaves=groups.map((g,i)=>{
   const [x,y]=positions[groups.length][i],target=g.items[0].target;
   const b=btn('',()=>detail(g),'oa-leaf');
   b.style.left=x+'%';b.style.top=y+'%';
   const caption=el('span','',g.title);
   if(g.items.length>1)caption.append(el('sup','',g.items.length));
   const r=g.items[0].r;
   const compact={CH3CHO:'CH₃CHO',CH3COOH:'CH₃COOH',CH3COOC2H5:'CH₃COOC₂H₅',
    CH3CH2CHO:'C₂H₅CHO',CH3CH2CH2CHO:'C₃H₇CHO','(CH3)2CHCHO':'(CH₃)₂CHCHO',
    CH3COCH3:'CH₃COCH₃',CH3COONa:'CH₃COONa','CH3COO^-':'CH₃COO⁻',HCHO:'HCHO'};
   b.append(caption,structure(target,true));
   if(compact[target])b.append(el('em','oa-condensed',compact[target]));
   const description=incoming?r.left.map(t=>(r.unit?'n×':factor(t))+codeName(t.id)).join(' + '):productText(r);
   b.append(el('b','',description));
   b.title=equation(r);
   b.setAttribute('aria-label',g.title+' '+equation(r));
   if(description.length>9)b.classList.add('oa-long');
   if(description.length>16)b.classList.add('oa-dense');
   board.append(b);return b;
  });
  function connect(){
   const w=board.clientWidth,h=board.clientHeight;
   const radius=hub.offsetWidth/2;
   wires.replaceChildren();
   leaves.forEach(b=>{
    const dx=b.offsetLeft-w/2,dy=b.offsetTop-h/2,len=Math.hypot(dx,dy),x=dx/len,y=dy/len;
    const end=len-Math.min(b.offsetWidth/2/Math.abs(x),b.offsetHeight/2/Math.abs(y))-4;
    const p=t=>[w/2+x*t,h/2+y*t];
    const [a,c]=p(radius+3),[u,v]=p(end);
    const [tx,ty]=p(incoming?radius+3:end),sign=incoming?-1:1;
    wires.append(svgEl('line',{x1:a,y1:c,x2:u,y2:v}),svgEl('path',{d:`M${tx-7*x*sign-4*y} ${ty-7*y*sign+4*x} L${tx} ${ty} L${tx-7*x*sign+4*y} ${ty-7*y*sign-4*x}`}));
   });
  }
  board.classList.toggle('oa-in',incoming);
  resize=new ResizeObserver(connect);resize.observe(board);resize.observe(hub);leaves.forEach(b=>resize.observe(b));connect();
 }
 let resize;
 dialog.onclose=()=>resize?.disconnect();
 function categories(){
  const search=el('input','oa-search'),results=el('div','oa-grid');
  search.type='search';search.placeholder='搜尋物質名稱、分子式或結構簡式';search.setAttribute('aria-label',search.placeholder);
  body.append(search,results);
  const fold=s=>s.normalize('NFKC').toLowerCase().replaceAll(' ','');
  search.oninput=()=>{
   const q=fold(search.value);
   for(const row of body.querySelectorAll('.oa-family'))row.hidden=!!q;
   results.replaceChildren();
   if(!q)return;
   const words=id=>[id,label(id),facts[id][0],chemical(id),short(id),facts[id][2].split('，')[0]].map(fold);
   const exact=ids.filter(id=>words(id).includes(q));
   for(const id of exact.length?exact:ids.filter(id=>words(id).some(w=>w.includes(q)))){
    const pick=btn('',()=>choose(id));
    pick.append(structure(id),el('b','',label(id)));results.append(pick);
   }
   if(!results.childElementCount)results.append(el('p','','找不到相符的物質'));
  };
  for(const f of families){
   const row=el('div','oa-family'),active=f===expanded;
   const b=btn('',()=>{expanded=active?null:f;categoriesRedraw()},'oa-family-toggle');
   b.setAttribute('aria-expanded',active);
   b.append(el('b','',f[0]),el('span','',f[1]),studioIcon('chevron-down'),el('small','',f[2]));
   row.append(b);body.append(row);
   if(active){
    const grid=el('div','oa-grid'),filters=el('div','oa-filters');
    const reactions=new Map();
    for(const id of f[3])for(const g of groupsFor(id,false)){
     if(!reactions.has(g.title))reactions.set(g.title,[]);
     reactions.get(g.title).push([id,g]);
    }
    function filter(name){
     for(const b of filters.children)b.setAttribute('aria-pressed',b.textContent===name);
     grid.replaceChildren();
     if(name==='選物質'){grid.append(...picks);return}
     for(const [id,g] of reactions.get(name)){
      const b=btn('',()=>detail(g,0,id,false),'oa-example');
      const note=name==='醇的氧化'?
       (id==='CH3OH'?'甲醇氧化生成最簡單的醛':facts[id][1]+'氧化生成'+(id==='CH3CHOHCH3'?'酮':'醛')):
       g.items[0].r.condition;
      const r=g.items[0].r;
      const raw=r.left.map(t=>(r.unit?'n×':factor(t))+codeName(t.id)).join(' + ');
      b.append(el('b','',raw),el('span','',r.reversible?'⇌':'→'),el('b','',productText(r)),el('small','',note+(g.items.length>1?' · '+g.items.length+' 種反應':'')));
      grid.append(b);
     }
    }
    for(const name of ['選物質',...reactions.keys()])filters.append(btn(name,()=>filter(name)));
    const picks=[];
    for(const id of f[3]){
     const pick=btn('',()=>choose(id,f));pick.setAttribute('aria-pressed',id===center);
     pick.append(structure(id),el('b','',label(id)),el('small','',facts[id][1]));
     picks.push(pick);
    }
    filter('選物質');row.append(filters,grid);
   }
  }
  function categoriesRedraw(){
   const scroll=body.scrollTop;draw();body.scrollTop=scroll;
   if(expanded)body.querySelector('[aria-expanded=true]').scrollIntoView({block:'nearest'});
  }
 }
 function compare(){
  const pair=el('div','oa-pair');
  const choices=ids;
  [center,other].forEach((id,i)=>{
   const col=el('div','oa-col');
   const select=selector((i?choices:ids).filter(x=>x!==(i?center:other)).map(x=>[x,label(x)]),id,x=>{
    if(i)other=x;else {center=x;selectedFamily=family(x);incoming=!groupsFor(x,false).length;page=0}draw();
   },i?'比較物質':'基準物質');
   const [formula,type,note]=facts[id];
   const image=el('div','oa-structure');image.append(structure(id));
   col.append(select,image,el('b','',sub(formula)),el('strong','',type),el('p','',note));
   if(ids.includes(id))col.append(btn('看放射圖',()=>choose(id),'oa-go'));
   pair.append(col);
  });
  body.append(pair);
  const tip=el('section','oa-summary');
  tip.append(el('b','','結構判讀'),el('p','',polymers.has(center)||polymers.has(other)?'高分子以重複單元表示，n 代表重複次數。':facts[center][0]===facts[other][0]?'分子式相同，結構或立體排列不同，兩者互為同分異構物。':'分子式不同。比較碳骨架、鍵的種類與官能基所在位置。'));
  body.append(tip);
  const shortcuts=el('div','oa-shortcuts');
  for(const [a,b,title] of [['C2H5OH','CH3OCH3','醇與醚'],['CH3CH2CH2OH','CH3CHOHCH3','一級與二級醇'],['CH3CH2CH2CH2OH','(CH3)2CHCH2OH','直鏈與支鏈']]){
   shortcuts.append(btn(title,()=>{center=a;other=b;selectedFamily=family(a);page=0;incoming=false;draw()}));
  }
  body.append(shortcuts);
 }
 function detail(group,index=0,source=center,isIncoming=incoming){
  const {title,items}=group,{r,target,reverse}=items[index];
  sheet.replaceChildren();sheet.setAttribute('aria-label',title);
  const h=el('header','oa-head');
  h.append(el('strong','',title),icon('x','關閉反應',()=>sheet.close(),'oa-x'));sheet.append(h);
  if(items.length>1){
   const options=el('div','oa-options');
   items.forEach(({target,r},i)=>{
    const b=btn(title==='燃燒'?r.title:label(target),()=>detail(group,i,source,isIncoming));
    b.setAttribute('aria-pressed',i===index);options.append(b);
   });
   sheet.append(options);
  }
  const reaction=el('div','oa-reaction');
  for(const [i,terms] of [r.left,products(r)].entries()){
   const side=el('div','oa-side');
   const mainId=i?(isIncoming?source:target):(isIncoming?target:source);
   side.append(structure(mainId));
   const ordered=[...terms].sort((a,b)=>Number(b.id===mainId)-Number(a.id===mainId));
   for(const [j,t] of ordered.entries()){
    const prefix=r.unit&&!i?'n × ':factor(t);
    const name=ids.includes(t.id)?label(t.id):chemical(t.id);
    const line=el(j?'span':'b','oa-term',(j?'＋ ':'')+prefix+name);
    if(t.id==='H2')line.append('（氫氣）');
    if(t.id==='H2O')line.append('（水）');
    side.append(line);
   }
   if(i)reaction.append(el('span','',r.reversible?'⇌':'→'));
   reaction.append(side);
  }
  const info=el('section','oa-info');
  const reverseNote={
   '蒸氣重組':'一氧化碳與氫氣反應生成甲烷和水。','水合':'環己醇脫去水，形成環己烯。','磺化':'苯磺酸去磺化，生成苯。','乙苯脫氫':'苯乙烯的側鏈雙鍵加氫，生成乙苯。',
   '油脂水解':'甘油與三個脂肪酸分子形成三個酯鍵，釋出三個水分子。','甲醇合成':'甲醇分解產生一氧化碳與氫氣。',
   '乙酸根水解':'乙酸與氫氧根反應，生成乙酸根和水。','乙酸解離':'乙酸根由水合氫離子接受質子，生成乙酸和水。'
  };
  let change=reverse?(reverseNote[r.title]||'酯與水反應生成羧酸和醇，過量水有利於水解。'):r.change;
  if(r.unit&&r.left.length>1)change='以一條無環直鏈為例，2n 個單體形成 2n−1 個連接鍵，並產生 2n−1 個水分子。';
  const eq=el('strong','oa-equation');
  const parts=equation(r).split(/ (→|⇌) /);
  eq.append(el('span','',parts[0]),' '+parts[1]+' ',el('span','',parts[2]));
  const condition=reverse&&r.title==='水合'?'酸催化，加熱脫水':reverse&&r.title==='乙苯脫氫'?'催化加氫':r.condition;
  info.append(eq,el('b','',condition),el('p','',change));
  const links=new Set([target,...r.left.map(t=>t.id),...r.right.map(t=>t.id)]);
  for(const id of links)if((mode===0||id!==source)&&ids.includes(id))info.append(btn('以'+label(id)+'為中心',()=>{sheet.close();choose(id)},'oa-go'));
  sheet.append(reaction,info);
  if(!sheet.open)sheet.showModal();sheet.scrollTop=0;
 }
 sheet.onclick=e=>{if(e.target===sheet&&e.clientY<sheet.getBoundingClientRect().top)sheet.close()};
 window.OrganicAtlas={open(id,equation){
  format=equation;
  const start=ids.includes(id)?id:ids.find(x=>label(x)===id)||({'1-丁醇':'CH3CH2CH2CH2OH','2-甲基-1-丙醇':'(CH3)2CHCH2OH'})[id]||center;
  choose(start);dialog.showModal();
 }};
})();
