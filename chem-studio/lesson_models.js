// Keep reaction keys intact while grouping the corresponding cards in the browser.
(()=>{
const sub=s=>s.replace(/\d/g,d=>'₀₁₂₃₄₅₆₇₈₉'[d]);
function index(key,variant,formula,name,category,aliases=[]){
 const tags=[...new Set([formula,sub(formula),formula.replace(/ /g,''),name,category,...aliases.filter(Boolean)])];
 for(const tag of tags)if(tag!==category)MOLECULE_INDEX[tag.toUpperCase()]??={key,variant};
 SUBSTANCE_LIST.push({key:variant||key,modelKey:key,variantKey:variant,formula,name,category,tags});
}
function fit(atoms){
 const r=Math.max(...atoms.map(a=>Math.hypot(a.x,a.y,a.z)+24));
 const factor=Math.min(1,154/r);
 for(const a of atoms){
   a.x*=factor;a.y*=factor;a.z*=factor;
   a.r=(ELEMENT_PROPS[a.elem]?.r3d||20)*factor;a.modelScale=factor;
 }
}
function group(key,type='isomer'){
 if(!MOLECULE_DB[key]){
   addMol(key,'C','依原子而定','依局部結構','依鍵結而異','-','-',[],[],{},null,null,type);
 }
 return MOLECULE_DB[key];
}
for(const [key,originals] of Object.entries({C2H7N:['CH3NHCH3'],C3H9N:['N(CH3)3'],C3H6O2:['CH3CH2COOH','CH3COOCH3','HCOOC2H5'],
 C4H8O2:['CH3COOC2H5'],C7H8O:['C6H5CH2OH'],甘胺酸:['NH2CH2COOH']})){
 const g=group(key,key==='甘胺酸'?'acid':'isomer');
 for(const k of originals){
   const m=MOLECULE_DB[k],row=SUBSTANCE_LIST.find(r=>r.key.split('|')[0]===k);
   const id=m.fullKey;
   g.variants[id]={...m,fullKey:key==='甘胺酸'?k+'|甘胺酸（未解離示意）':id};
   row.tags.push(key,sub(key));Object.assign(row,{modelKey:key,variantKey:id});
 }
}
for(const [key,name,f,alias,note,points,edges] of lessonCoordinates){
 const acid=['甘胺酸','丙胺酸'].includes(key);
 const formula=f.replace(/([+-])$/,' $1');
 const atoms=points.map(([elem,x,y,z,q])=>({elem,x,y,z,...(q?{atomLabel:elem+(q>0?'⁺':'⁻'),lpCount:q<0?3:0}:{})}));
 fit(atoms);
 const bonds=edges.map(([a,b,n])=>[a,b,['','single','double','triple'][n]]);
 const id=key+'|'+name;
 const category=acid?'胺基酸':/糖|澱粉|纖維素/.test(name)?'醣類':'有機分子';
 const g=group(key,acid?'acid':'isomer');
 const grouped=acid||Object.keys(g.variants).length||lessonCoordinates.filter(row=>row[0]===key).length>1;
 const m={...g,atomsRaw:atoms,bondsRaw:bonds,desc:note,mp:'-',bp:'-',pg:null,displayFormula:formula,fullKey:id};
 delete m.variants;
 if(grouped)g.variants[id]=m;else MOLECULE_DB[key]=m;
 index(key,grouped?id:null,formula,name,category,alias.split('|'));
}
// Structures with noncovalent contacts. Dashed segments never enter the bond count.
const add=(p,q)=>p.map((a,i)=>a+q[i]),mul=(p,k)=>p.map(a=>a*k);
let atoms=[],bonds=[],contacts=[];
function point(elem,p,lpCount,atomLabel){
 atoms.push({elem,x:p[0],y:p[1],z:p[2],lpCount,atomLabel});return atoms.length-1;
}
function attach(parent,el,p,order='single',lp){
 const i=point(el,p,lp);bonds.push([parent,i,order]);return i;
}
function save(key,name,desc,aliases=[],opts={}){
 fit(atoms);
 const {center='-',shape='分子間作用力',formula=key,category='分子間作用力',variant,angle='-',hybrid='-'}=opts;
 const id=key+'|'+name;
 if(variant){
   const g=group(key);
   g.variants[id]={center,shape,hybrid,angle,atomsRaw:atoms,bondsRaw:bonds,fullKey:id,desc,mp:'-',bp:'-',displayFormula:formula,complex:true};
 }else{
   addMol(id,center,hybrid,shape,angle,'-','-',atoms,bonds,null,desc);
   Object.assign(MOLECULE_DB[key],{contacts,displayFormula:formula,complex:category==='配位化合物'});
 }
 index(key,variant?id:null,formula,name,category,aliases);
 atoms=[];bonds=[];contacts=[];
}
// Schematic snapshots. Tilt the entire donor, preserving its internal angles.
const donorArm=(x,bend)=>{
 const t=bend*Math.PI/180;
 return (u,v,z=0)=>[x+u*Math.cos(t)-v*Math.sin(t),u*Math.sin(t)+v*Math.cos(t),z];
};
const ammoniaAcceptor=x=>{
 const n=point('N',[x,0,0],1);
 for(let j=0;j<3;j++)attach(n,'H',[x+16,-40*Math.cos(j*2*Math.PI/3),40*Math.sin(j*2*Math.PI/3)]);
 return n;
};
for(const waterOnly of [true,false]){
 const arm=donorArm(-66,waterOnly?0:6.8);
 const o=point('O',arm(0,0),2),h=attach(o,'H',arm(42,0));
 attach(o,'H',arm(-10.5,40.67));
 if(waterOnly){
   const acceptor=point('O',[66,0,0],2);
   for(const s of [-1,1])attach(acceptor,'H',[79.6,s*33.2,21.8]);
   contacts.push([h,acceptor]);
   save('(H2O)2','水二聚體','水分子以 O–H···O 氫鍵相連。',['水分子間氫鍵','氫鍵','Water dimer']);
 }else{
   contacts.push([h,ammoniaAcceptor(66)]);
   save('NH3·H2O','氨與水','水的氫朝向氨的氮，形成 O–H···N 氫鍵。這裡沒有發生質子轉移。',['氨水','氫鍵','Ammonia-water dimer']);
 }
}
{
 const arm=donorArm(-68,14.5),n=point('N',arm(0,0),1);
 const h=attach(n,'H',arm(43,0));
 for(const s of [-1,1])attach(n,'H',arm(-12.6,23.7,s*33.6));
 contacts.push([h,ammoniaAcceptor(68)]);
 save('(NH3)2','氨二聚體','兩個氨分子以略彎的 N–H···N 氫鍵相連，這只是其中一種姿勢。',['氨分子間氫鍵','氫鍵','Ammonia dimer']);
}
for(let i=0;i<4;i++){
 const s=(-1)**i,f=point('F',[90*i-150,26*s,0],3);
 if(i)contacts.push([f-1,f]);
 attach(f,'H',[90*i-117,7*s,0]);
}
save('(HF)4','氟化氫鏈','鋸齒狀氫鍵鏈中的四個 HF 分子。',['氟化氫','氫鍵','(HF)n']);
for(const methyl of [false,true]){
 for(const s of [-1,1]){
   const c=point('C',[83*s,0,0]);
   const o=attach(c,'O',[55*s,49*s,0]);
   attach(o,'H',[15*s,49*s,0]);
   attach(c,'O',[55*s,-49*s,0],'double');
   const t=attach(c,methyl?'C':'H',[(methyl?148:128)*s,0,0]);
   if(methyl)for(let j=0;j<3;j++)attach(t,'H',[163*s,43*Math.cos(j*2.0944),43*Math.sin(j*2.0944)]);
 }
 const step=atoms.length/2;
 contacts.push([2,step+3],[step+2,3]);
 save(methyl?'(CH3COOH)2':'(HCOOH)2',methyl?'乙酸二聚體':'甲酸二聚體','兩個羧基形成兩條氫鍵，構成環狀二聚體。',['氫鍵',methyl?'醋酸二聚體':'蟻酸二聚體']);
}
for(const ether of [false,true]){
 const o=point('O',[-25,0,0],2);
 for(const s of [-1,1]){
   if(!ether&&s===1){attach(o,'H',[-47,34,0]);continue}
   const c=attach(o,'C',[-61,s*52,0]);
   const t=attach(c,'C',[-127,s*44,0]);
   for(const z of [-1,1])attach(c,'H',[-47,s*75,36*z]);
   for(let j=0;j<3;j++)attach(t,'H',[-144,s*44+43*Math.cos(j*2.0944),43*Math.sin(j*2.0944)]);
 }
 const ow=point('O',[95,0,0],2);
 contacts.push([attach(ow,'H',[54,0,0]),o]);attach(ow,'H',[105,40,0]);
 save(ether?'C4H10O·H2O':'C2H5OH·H2O',ether?'乙醚與水':'乙醇與水',ether?'乙醚的氧能接受水提供的氫鍵。':'乙醇的羥基可以接受或提供氫鍵。',['氫鍵',ether?'乙醚＋水':'乙醇＋水']);
}
// These are intermolecular snapshots, not bulk samples with their own phase transitions.
for(const [key,shape,initialView,size] of [
 ['(H2O)2','O–H···O 氫鍵',[-0.26452,-0.04973,0.46676],1],
 ['NH3·H2O','O–H···N 氫鍵',[-2.69165,2.78969,-2.78276],1],
 ['(NH3)2','N–H···N 氫鍵',[-0.15112,2.82241,-0.48154],0.83],
 ['(HF)4','鋸齒狀氫鍵鏈片段',[-3.04123,-0.11397,0.72564],1],
 ['(HCOOH)2','雙氫鍵形成環狀二聚體',[-0.26452,-0.04973,0.46676],1],
 ['(CH3COOH)2','雙氫鍵形成環狀二聚體',[-2.89737,-0.14407,2.09985],0.92],
 ['C2H5OH·H2O','水與羥基形成氫鍵',[0.36327,0.52718,2.3962],0.9],
 ['C4H10O·H2O','水與醚氧形成氫鍵',[2.67607,2.708,-2.16457],0.84]
]){
 const m=MOLECULE_DB[key];
 Object.assign(m,{shape,initialView,mp:'不適用（分子群示意）',bp:'不適用（分子群示意）'});
 for(const a of m.atomsRaw)a.r*=size*(a.elem==='H'?.83:.92);
}
const directions=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
const sideways=d=>[d[2],d[0],d[1]];
for(const na of [true,false]){
 point(na?'Na':'Cl',[0,0,0],na?0:4,na?'Na⁺':'Cl⁻');
 for(const d of directions){
   const p=mul(d,na?87:118),o=point('O',p,2);
   if(na){
     for(const s of [-1,1])attach(o,'H',add(mul(d,110),mul(sideways(d),30*s)));
     contacts.push([0,o]);
   }else{
     contacts.push([0,attach(o,'H',mul(d,80))]);
     attach(o,'H',add(mul(d,128),mul(sideways(d),37)));
   }
 }
 const key=na?'Na(H2O)6 +':'Cl(H2O)6 -';
 const note='六個水分子呈現離子與水的取向，實際水合數會變動。';
 save(key,na?'鈉離子水合':'氯離子水合',note,['水合離子',na?'Na+':'Cl-',na?'水合鈉離子':'水合氯離子',na?'Sodium ion hydration':'Chloride ion hydration'],
   {shape:na?'水的氧端朝向 Na⁺':'水的一個氫朝向 Cl⁻',hybrid:'水中的氧約為 sp³',angle:'水分子內約 104.5°'});
 Object.assign(MOLECULE_DB[key],{massLabel:'圖示組合莫耳質量',chargeNote:note,mp:'不適用（水合示意）',bp:'不適用（水合示意）'});
}
const ring=Array.from({length:6},(_,i)=>[115*Math.cos(i*Math.PI/3),115*Math.sin(i*Math.PI/3),20.33*(-1)**i]);
for(const [i,p] of ring.entries()){
 const o=point('O',p,2),next=ring[(i+1)%6];
 const h=attach(o,'H',add(mul(p,.65),mul(next,.35)));
 // Use the outward tetrahedral direction for the other donor.
 // The two remaining directions accept H bonds from the previous and adjacent layers.
 const radial=43*Math.sqrt(8)/3;
 attach(o,'H',add(p,[radial*p[0]/115,radial*p[1]/115,-43*(-1)**i/3]));
 contacts.push([h,3*((i+1)%6)]);
}
save('(H2O)6','冰晶六元環','六方冰網絡中的椅式六元環，僅顯示環內氫鍵，環外的水分子省略。',['冰','冰晶體','氫鍵','分子晶體','Ice Ih','(H2O)6'],
 {formula:'H2O',shape:'椅式六元環',hybrid:'氧約為 sp³',angle:'相鄰三個氧約 109.5°'});
Object.assign(MOLECULE_DB['(H2O)6'],{formulaCounts:{H:2,O:1},massLabel:'H₂O 莫耳質量',
 ionPairLabel:'只畫出六個水分子，環外氫鍵省略',mp:'約 0 °C（常壓）',bp:'約 100 °C（常壓下的水）'});
for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++){
 if((x+y+z+3)%2)continue;
 const p=[x*100,y*100,z*100],c=point('C',p);
 for(const s of [-1,1])attach(c,'O',add(p,mul([y?1:-1,z?1:-1,x?1:-1],24*s)),'double');
}
save('(CO2)14','乾冰晶胞','CO₂ 分子中心位於立方晶胞的頂點與面心，分子軸沿不同體對角線。圖中含邊界共享的分子，晶胞內合計四個 CO₂。',['乾冰','分子晶體','二氧化碳晶體','Dry ice'],{formula:'CO2',shape:'立方晶胞，分子呈直線形',hybrid:'碳為 sp',angle:'O–C–O 為 180°'});
Object.assign(MOLECULE_DB['(CO2)14'],{formulaCounts:{C:1,O:2},massLabel:'CO₂ 莫耳質量',
 ionPairLabel:'8 個頂點與 6 個面心合計 4 個 CO₂',mp:'常壓下直接昇華',bpLabel:'常壓昇華溫度',bp:'約 −78.5 °C'});

for(const [key,initialView,size] of [
 ['Na(H2O)6 +',[-2.2218,-.29673,1.00138],.79],
 ['Cl(H2O)6 -',[-2.64153,-2.35072,1.82237],1],
 ['(H2O)6',[.16,.25,.1],1],
 ['(CO2)14',[-2.37996,-1.19637,.65045],.73]
]){
 const m=MOLECULE_DB[key];
 m.initialView=initialView;
 for(const a of m.atomsRaw)a.r*=size*(a.elem==='H'?.83:.92);
}
// Coordination geometry. Dative contacts point from the ligand to the metal.
function ligand(d,el,len=82){
 const p=mul(d,len),l=point(el,p,el==='O'?1:el==='Cl'?3:0);
 bonds.push([l,0,'coordinate']);
 if(el==='C'){attach(l,'N',mul(d,len+48),'triple',1);return}
 if(el==='Cl')return;
 const count=el==='O'?2:3;
 for(let i=0;i<count;i++){
   const t=i*2*Math.PI/count;
   const off=add(mul(sideways(d),Math.cos(t)),mul(sideways(sideways(d)),Math.sin(t)));
   attach(l,'H',add(mul(d,len+(count===2?23:13)),mul(off,count===2?30:36)));
 }
}
function complex(f,name,shape,desc,tags,variant=false){
 save(f,name,desc+' 圖示聚焦配位幾何，省略電子點。',tags,{category:'配位化合物',center:atoms[0].elem,shape,variant});
}
for(const [f,name,metal,el] of [
 ['[Cu(H2O)6] 2+','六水合銅(II)離子','Cu','O'],['[Cu(NH3)4(H2O)2] 2+','四氨二水合銅(II)離子','Cu','N'],
 ['[Co(H2O)6] 2+','六水合鈷(II)離子','Co','O'],['[Fe(H2O)6] 3+','六水合鐵(III)離子','Fe','O'],
 ['[Fe(CN)6] 3-','六氰合鐵(III)離子','Fe','C'],['[Fe(CN)6] 4-','六氰合鐵(II)離子','Fe','C']
]){
 point(metal,[0,0,0],0);
 for(const d of directions){
   const axial=metal==='Cu'&&d[2]!==0;
   ligand(d,axial?'O':el,axial?105:82);
 }
 complex(f,name,metal==='Cu'?'拉長八面體':'八面體',metal==='Cu'?'兩個軸向水配體與銅的距離較長。':el==='C'?'六個氰離子以碳端配位。':'六個水分子以氧端配位。',[f.replace(/[\[\] ]/g,''),metal+'錯離子',el==='N'?'銅氨錯離子':'']);
}
point('Co',[0,0,0],0);
for(const p of [[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]])bonds.push([point('Cl',mul(p,57),3),0,'coordinate']);
complex('[CoCl4] 2-','四氯合鈷(II)離子','四面體','四個氯離子圍繞鈷離子。',['CoCl42-','氯化鈷錯離子']);
point('Fe',[0,0,0],0);
for(const [a,b] of [[0,2],[3,4],[5,1]]){
 for(const [x,y] of [[a,b],[b,a]]){
   const pos=(i,j)=>add(mul(directions[x],i),mul(directions[y],j));
   const o=point('O',pos(82,6),2);bonds.push([o,0,'coordinate']);
   const c=attach(o,'C',pos(99,58));
   attach(c,'O',pos(150,70),'double');
   if(x===b)bonds.push([c-3,c,'single']);
 }
}
complex('[Fe(C2O4)3] 3-','三草酸合鐵(III)離子','扭曲八面體','三個雙齒草酸根各以兩個氧配位，配位數為六。',['草酸鐵','鐵草酸錯離子']);
for(const cis of [true,false]){
 point('Pt',[0,0,0],0);
 directions.slice(0,4).forEach((d,j)=>ligand(d,(cis?j%2===0:j<2)?'N':'Cl',90));
 complex('[Pt(NH3)2Cl2]',cis?'順鉑':'反鉑','平面正方形',cis?'兩個氯在相鄰位置。':'兩個氯在相對位置。',['Pt(NH3)2Cl2','二氨二氯合鉑(II)',cis?'cisplatin':'transplatin'],true);
}
// Use coordination numbers for metal centres. Keep comparable structures at the same starting angle.
const aquaView=[-.23787,-2.2034,2.64162],cyanideView=[2.22801,.19431,.93734];
const platinumView=[.1182,-.3733,.80421];
for(const [key,initialView,size,english,...aliases] of [
 ['[Cu(H2O)6] 2+',aquaView,.78,'Hexaaquacopper(II)','水合銅離子'],
 ['[Cu(NH3)4(H2O)2] 2+',[1.79611,3.08599,1.152],.86,'Tetraamminediaquacopper(II)','銅氨離子'],
 ['[Co(H2O)6] 2+',aquaView,.78,'Hexaaquacobalt(II)','水合鈷離子'],
 ['[Fe(H2O)6] 3+',aquaView,.78,'Hexaaquairon(III)','水合鐵離子'],
 ['[Fe(CN)6] 3-',cyanideView,.98,'Ferricyanide','鐵氰根','赤血鹽','Hexacyanoferrate(III)'],
 ['[Fe(CN)6] 4-',cyanideView,.98,'Ferrocyanide','亞鐵氰根','黃血鹽','Hexacyanoferrate(II)'],
 ['[CoCl4] 2-',[-1.57306,-.29405,1.7864],1,'Tetrachlorocobaltate(II)'],
 ['[Fe(C2O4)3] 3-',[2.44423,-.7451,-3.02232],.93,'Ferrioxalate','Tris(oxalato)ferrate(III)'],
 ['[Pt(NH3)2Cl2]|順鉑',platinumView,.75,'Cisplatin','順式二氨二氯合鉑'],
 ['[Pt(NH3)2Cl2]|反鉑',platinumView,.75,'Transplatin','反式二氨二氯合鉑']
]){
 const row=SUBSTANCE_LIST.find(r=>r.key===key);
 row.english=english;
 row.tags=[...new Set([...row.tags,english,...aliases])];
 const m=row.variantKey?MOLECULE_DB[row.modelKey].variants[key]:MOLECULE_DB[key];
 const count=m.bondsRaw.filter(b=>b[2]==='coordinate').length;
 const metal=m.atomsRaw[0].elem;
 const angle=m.shape==='四面體'?'約 109.5°':key.includes('C2O4')?'同一草酸根約 80° 至 83°':'約 90° / 180°';
 Object.assign(m,{initialView,hybrid:String(count),angle,
   formulaUnitGeometry:['配位數','配位形狀','配體間夾角']});
 if(metal!=='Pt')Object.assign(m,{mp:'不適用（錯離子）',bp:'不適用（錯離子）'});
 else if(english==='Cisplatin')Object.assign(m,{mp:'約 270 °C（分解）',bp:'受熱分解'});
 else Object.assign(m,{mp:'約 340 °C（分解）',bp:'受熱分解'});
 if(key==='[Cu(H2O)6] 2+')m.chargeNote='圖示為常見的六配位模型，水溶液中也可能出現五配位。';
 for(const a of m.atomsRaw)a.r*=size*(a.elem==='H'?.83:.92);
}
})();
