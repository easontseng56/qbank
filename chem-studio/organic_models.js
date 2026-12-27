// Coordinates are local. Register the same records in the model and search databases.
(()=>{
function geometry(key,n=3){
 const [points,edges,units]=organicCoordinates[key],atoms=[],index=new Map();
 points.forEach(([elem,x,y,z,q],i)=>{
   if(units&&units[i]>=n)return;
   index.set(i,atoms.length);
   const atom={elem,x,y,z};
   if(q)Object.assign(atom,{atomLabel:elem+(q>0?'⁺':'⁻'),lpCount:q<0?(elem==='Cl'?4:3):0});
   atoms.push(atom);
 });
 const bonds=edges.filter(([a,b])=>index.has(a)&&index.has(b))
   .map(([a,b,k])=>[index.get(a),index.get(b),['','single','double','triple'][k]]);
 // Limit the depth as well as the width so rotation never crosses the camera.
 for(const axis of ['x','y','z']){
   const values=atoms.map(a=>a[axis]),mid=(Math.min(...values)+Math.max(...values))/2;
   atoms.forEach(a=>a[axis]-=mid);
 }
 const radius=Math.max(...atoms.map(a=>Math.hypot(a.x,a.y,a.z)+25));
 const factor=Math.min(1,150/radius);
 for(const a of atoms){
   a.x*=factor;a.y*=factor;a.z*=factor;
   a.modelScale=factor;
   a.r=(ELEMENT_PROPS[a.elem]?.r3d||20)*factor;
   if(units)a.lpCount=0;
 }
 return {atoms,bonds};
}
function indexModel(key,name,formula,category,aliases,variant=null){
 const normalized=formula.replace(/[₀-₉]/g,d=>'₀₁₂₃₄₅₆₇₈₉'.indexOf(d)).replace('ₙ','n');
 const tags=[...new Set([formula,normalized,normalized.replace(/\d/g,d=>'₀₁₂₃₄₅₆₇₈₉'[d]),name,category,...aliases])];
 for(const alias of tags.filter(t=>t!==category)){
   const k=alias.toUpperCase();
   if(!MOLECULE_INDEX[k])MOLECULE_INDEX[k]={key,variant};
 }
 SUBSTANCE_LIST.push({key:variant||key,formula,name,category,english:aliases[0],tags,canReact:true});
}
const sugars=[
 ['蔗糖','Sucrose','砂糖',5988,'葡萄糖和果糖的兩個異頭碳以 α(1→2)β 糖苷鍵相連，屬非還原糖。加熱接近熔點時會分解。'],
 ['麥芽糖','Maltose','β-麥芽糖',6255,'兩個葡萄糖以 α(1→4) 糖苷鍵相連。還原端可變旋，此處顯示還原端為 β 型的構形。'],
 ['乳糖','Lactose','β-乳糖',6134,'半乳糖與葡萄糖以 β(1→4) 糖苷鍵相連。此處顯示葡萄糖還原端為 β 型的構形。']
];
const variants={};
for(const [name,en,alias,cid,desc] of sugars){
 const variant='C12H22O11|'+name;
 variants[variant]={...geometry(name),mp:name==='蔗糖'?'185.5':'-',pg:'C1',
   desc:desc+'<br>三維構形來源：<a target="_blank" rel="noopener" href="https://pubchem.ncbi.nlm.nih.gov/compound/'+cid+'">PubChem CID '+cid+'</a>'};
 indexModel('C12H22O11',name,'C12H22O11','醣類',[en,alias,'雙糖','C₁₂H₂₂O₁₁',String(cid)],variant);
}
addMol('C12H22O11','C','sp³','雙糖（環狀）','約 109.5°','-','-',[],[],variants);
function register(key,name,aliases,category,formula,desc,mp='-',options={}){
 const {atoms,bonds}=geometry(key);
 addMol(key+'|'+name,'C','多種','依局部結構而定','依鍵結而異',mp,'-',atoms,bonds,null,desc);
 Object.assign(MOLECULE_DB[key],{displayFormula:formula},options);
 indexModel(key,name,formula,category,[...aliases,key]);
}
const salt=ratio=>({isIonic:true,edgeRelation:ratio+'（1：1）'});
register('CH3COO^-','乙酸根',['Acetate','醋酸根','CH3COO-','CH3COO⁻'],'有機離子','CH₃COO⁻','乙酸的共軛鹼。兩條碳氧鍵等價，圖示為其中一個共振式。');
register('CH3COONa','乙酸鈉',['Sodium acetate','醋酸鈉','C2H3NaO2'],'有機酸鹽','CH3COONa','無水乙酸鈉由鈉離子與乙酸根組成。乙酸乙酯的鹼性水解會生成乙酸鈉和乙醇。','328',salt('Na⁺ 與 CH₃COO⁻'));
register('C6H5NH3Cl','苯胺鹽酸鹽',['Anilinium chloride','鹽酸苯胺','C6H8ClN'],'有機鹽','C6H5NH3Cl','苯胺的氮接受質子後形成苯胺鎓離子，與氯離子組成鹽。','-',salt('C₆H₅NH₃⁺ 與 Cl⁻'));
register('C6H5ONa','苯酚鈉',['Sodium phenoxide','酚鈉','Sodium phenolate'],'有機鹽','C6H5ONa','苯酚失去羥基的質子形成苯氧負離子，負電荷可藉共振離域。','-',salt('Na⁺ 與 C₆H₅O⁻'));
for(const [r,name,en,anion,tri,c,h,mp] of [
 ['C15H31','棕櫚酸','Palmitic acid','palmitate','Tripalmitin',16,32,'62.49'],
 ['C17H35','硬脂酸','Stearic acid','stearate','Tristearin',18,36,'69.3'],
 ['C17H33','油酸','Oleic acid','oleate','Triolein',18,34,'13.4']
]){
 const info=h===34?'第 9 與第 10 個碳之間為順式雙鍵，使碳鏈彎曲。':'碳鏈不含碳碳雙鍵，屬飽和脂肪酸。';
 register(r+'COOH',name,[en,'C'+c+'H'+h+'O2',h===34?'順式-9-十八碳烯酸':c===16?'十六酸':'十八酸'],'脂肪酸',r+'COOH',info+'模型呈現一種可能構形。',mp);
 register(r+'COONa',name+'鈉',['Sodium '+anion,'C'+c+'H'+(h-1)+'NaO2','肥皂'],'脂肪酸鹽',r+'COONa','皂化產物。長碳鏈疏水，羧酸根親水，鈉離子與陰離子分開顯示。',h===34?'232–235':'-',salt('Na⁺ 與脂肪酸根'));
 const key='C3H5(OOC'+r+')3';
 register(key,'三'+name+'甘油酯',[tri,'甘油三'+name+'酯','三酸甘油酯'],'油脂','C'+(3*c+3)+'H'+(3*h+2)+'O6',
   '由甘油與三個'+name+'分子形成三個酯鍵。完全水解可得甘油和三當量的脂肪酸。'+(h===36?'熔點隨晶型而變，所列為 β 型。':''),h===36?'73':'-');
}
for(const [key,name,english,unit,kind] of [
 ['PE','聚乙烯','Polyethylene','C2H4','乙烯'],
 ['PP','聚丙烯','Polypropylene','C3H6','丙烯'],
 ['PVC','聚氯乙烯','Polyvinyl chloride','C2H3Cl','氯乙烯'],
 ['PS','聚苯乙烯','Polystyrene','C8H8','苯乙烯'],
 ['PTFE','聚四氟乙烯','Polytetrafluoroethylene','C2F4','四氟乙烯'],
 ['PET','聚對苯二甲酸乙二酯','Polyethylene terephthalate','C10H8O4','乙二醇與對苯二甲酸'],
 ['尼龍66','尼龍 66','Nylon 66','C12H22N2O2','己二胺與己二酸']
]){
 const aliases=[english,'('+unit+')n'];
 if(key==='PTFE')aliases.push('鐵氟龍');
 if(key==='PET')aliases.push('聚酯','寶特瓶');
 if(key==='尼龍66')aliases.push('Nylon66','PA66','聚醯胺');
 register(key,name,aliases,'高分子','('+unit+')ₙ',kind+(kind.includes('與')?'縮合':'加成')+'聚合形成。模型顯示短鏈，省略端基與孤電子對。下列質量以單一重複單元計，實際鏈長與熱性質依樣品而異。','-',
   {repeatModel:n=>geometry(key,n),repeatCount:3,formulaCounts:Object.fromEntries([...unit.matchAll(/([A-Z][a-z]?)(\d*)/g)].map(([,el,s])=>[el,Number(s||1)]))});
}
// Earlier reaction-only models have no records in the static substance catalogue.
const prior={
 HCHO:'Formaldehyde',CH3CH2COOH:'Propionic acid',C6H5CH2OH:'Benzyl alcohol',C6H5CHO:'Benzaldehyde',
 C6H5COOC2H5:'Ethyl benzoate',C6H10:'Cyclohexene',C6H12:'Cyclohexane',C6H10Cl2:'trans-1,2-Dichlorocyclohexane',
 C6H10Br2:'trans-1,2-Dibromocyclohexane','C6H10(OH)2':'cis-1,2-Cyclohexanediol',BrCH2CH2Br:'1,2-Dibromoethane',
 CH3CHBrCH2Br:'1,2-Dibromopropane','C3H6(OH)2':'Propylene glycol',CHBrCHBr:'trans-1,2-Dibromoethene',
 CHBr2CHBr2:'1,1,2,2-Tetrabromoethane',CH3CBr2CHBr2:'1,1,2,2-Tetrabromopropane',C6H2Br3OH:'2,4,6-Tribromophenol',
 C2F4:'Tetrafluoroethylene','C6H4(COOH)2':'Terephthalic acid','H2N(CH2)6NH2':'Hexamethylenediamine',
 'HOOC(CH2)4COOH':'Adipic acid',NH2CH2COOH:'Glycine',NH2CH2CONHCH2COOH:'Glycylglycine',
 CH3CH2COOC2H5:'Ethyl propionate',HCOOC2H5:'Ethyl formate',C6H5COOCH3:'Methyl benzoate',C6H11OH:'Cyclohexanol'
};
for(const [key,en] of Object.entries(prior)){
 const model=MOLECULE_DB[key];
 if(model&&!SUBSTANCE_LIST.some(s=>s.key.split('|')[0]===key))indexModel(key,model.fullKey.split('|')[1],key,'有機分子',[en]);
}
for(const [key,name,en,formula] of [
 ['NaOH','氫氧化鈉','Sodium hydroxide'],['KOH','氫氧化鉀','Potassium hydroxide'],
 ['KMnO4','過錳酸鉀','Potassium permanganate'],['MnO2','二氧化錳','Manganese dioxide'],
 ['Ag(NH3)2^+','二氨合銀(I)離子','Diamminesilver(I)','[Ag(NH₃)₂]⁺'],['Cu^2+','銅(II)離子','Copper(II) ion','Cu²⁺']
])indexModel(key,name,formula||key,'無機物',[en,...MOLECULE_DB[key].fullKey.split('|')]);
})();
