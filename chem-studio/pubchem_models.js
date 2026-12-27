// Geometry for records without a PubChem conformer is schematic, in viewer units.
(()=>{
const atom=(elem,x=0,y=0,z=0,lpCount)=>({elem,x,y,z,lpCount});
const star=(center,ends,orders=[])=>({
  atoms:[center,...ends],bonds:ends.map((_,i)=>[0,i+1,orders[i]||'single'])
});
const F=(x,y,z)=>atom('F',x,y,z,3);
const lone=(a,...dirs)=>({...a,lp3d:dirs.map(([x,y,z])=>({x,y,z}))});
function geometry(i,raw){
  if(raw){
    const [points,edges]=raw;
    const atoms=points.map(([el,x,y,z])=>atom(el,x,y,z));
    const bonds=edges.map(([a,b,n])=>[a,b,['','single','double','triple'][n]]);
    if(i===26) atoms[edges.find(([a,b,n])=>n===1&&atoms[a].elem==='O')[0]].lpCount=3;
    if(i===5) atoms[0].lpCount=2;
    return {atoms,bonds};
  }
  switch(i){
    case 0:return star(lone(atom('Br'),[-.5,0,.866],[-.5,0,-.866]),[F(7,80),F(7,-80),F(72,0)]);
    case 1:return star(atom('P'),[F(0,0,80),F(0,0,-80),F(0,74),F(64.09,-37),F(-64.09,-37)]);
    case 2:return star(lone(atom('Se'),[0,-1,0]),[F(0,6,81),F(0,6,-81),F(58,46),F(-58,46)]);
    case 3:case 4:return star(lone(atom(i===3?'Cl':'I'),[-1,0,0]),[F(75,0),F(7,78),F(7,-78),F(7,0,78),F(7,0,-78)]);
    case 6:return star(atom('Be'),[F(-70,0),F(70,0)]);
    case 7:return star(atom('Se',0,18,0,2),[atom('H',42,-23),atom('H',-42,-23)]);
    case 8:return star(lone(atom('As',0,12),[0,1,0]),[atom('H',0,-20,49),atom('H',42.44,-20,-24.5),atom('H',-42.44,-20,-24.5)]);
    case 16:case 17:case 18:case 19:{
      const [left,right]=pubchemRecords[i][0].match(/[A-Z][a-z]?/g);
      return star(atom(left,-45),[atom(right,45)]);
    }
    case 22:{
      const cl=lone(atom('Cl',0,15,0,1),[0,1,1],[0,1,-1]);
      cl.radical=true;
      cl.pairedDirections=1;
      return star(cl,[atom('O',60,-23),atom('O',-60,-23)],['double','double']);
    }
    case 23:case 24:{
      const n=i===23?3:2;
      const atoms=getTetra(i===23?'Mn':'Cr','O',74);
      atoms.slice(1).forEach((a,j)=>a.lpCount=j<n?2:3);
      return star(atoms[0],atoms.slice(1),Array(n).fill('double'));
    }
    case 25:{
      // Two tetrahedra share only the oxygen at index 0.
      const atoms=[atom('O',0,30,0,2)],bonds=[];
      for(const sign of [-1,1]){
        const c=atoms.length;
        atoms.push(atom('Cr',sign*64,0,0,0));
        bonds.push([c,0,'single']);
        for(let j=0;j<3;j++){
          const t=2*Math.PI*j/3, u=62*Math.cos(t);
          bonds.push([c,atoms.length,j===0?'single':'double']);
          atoms.push(atom('O',sign*(84-.424*u),-9-.906*u,62*Math.sin(t),j===0?3:2));
        }
      }
      return {atoms,bonds};
    }
    default:return salt(i);
  }
}
function salt(i){
  const atoms=[],bonds=[];
  function ion(root,prefix,x){
    const model=Object.values(MOLECULE_DB[root].variants).find(v=>v.fullKey.startsWith(prefix+'|'));
    const offset=atoms.length;
    atoms.push(...model.atomsRaw.map(a=>({...a,x:a.x+x})));
    for(const [a,b,type] of model.bondsRaw)bonds.push([offset+a,offset+b,type||'single']);
  }
  if(i===29){
    ion('H2SO4','SO4 2-',0);
    for(const x of [-124,124])atoms.push({...atom('Na',x,0,0,0),atomLabel:'Na⁺'});
  }else{
    ion('NH3','NH4 +',i===27?-56:-79);
    atoms[0].atomLabel='N⁺';
    if(i===27)atoms.push({...atom('Cl',62,0,0,4),atomLabel:'Cl⁻'});
    else ion('HNO3','NO3 -',63);
  }
  return {atoms,bonds};
}
const alkane=['C','sp³','四面體連結','約 109.5°',null,'碳原子形成四個單鍵。切換同分異構物可比較碳鏈分支及沸點。'];
const diatomic=['-','-','直線形','-', 'Cinfv','兩種不同的鹵素原子以單鍵相連，各有三對孤電子對。'];
const meta=[
 ['Br','sp³d','T 形','<90°','C2v','AX₃E₂。兩對孤電子對占赤道位置，留下兩個軸向鍵及一個赤道鍵。'],
 ['P','sp³d','三角雙錐形','90°、120°、180°','D3h','AX₅。三個赤道鍵互成 120°，兩個軸向鍵垂直於赤道面。'],
 ['Se','sp³d','翹翹板形','<90°、<120°','C2v','AX₄E。一對孤電子對位於赤道位置，可與 SF₄、TeF₄ 比較。'],
 ...['Cl','I'].map(e=>[e,'sp³d²','四角錐形','約 90°','C4v','AX₅E。六個電子域呈八面體排列，一對孤電子對位於頂端鍵的對面。']),
 ['C','sp','直線形','180°','Cinfv','O=C=S 的兩端原子不同，鍵偶極無法完全抵消。',['COS','硫化羰','氧硫化碳']],
 ['Be','sp','直線形','180°','Dinfh','圖示為氣相單體 F–Be–F。固態具有延伸結構，熔沸點為整體物質的物性。',['二氟化鈹']],
 ['Se','sp³','折線形','約 91°','C2v','硒有兩對孤電子對，可與水和硫化氫比較。'],
 ['As','sp³','三角錐形','約 92°','C3v','砷有三個鍵結和一對孤電子對。',['砷化三氫','胂']],
 ...['丁烷|n-butane','2-甲基丙烷|2-methylpropane|丁烷','己烷|n-hexane','異己烷|己烷','己烷','新己烷|己烷','己烷'].map(s=>[...alkane,s.split('|')]),
 ...['氟化氯','氟化溴','氯化碘','溴化碘'].map(s=>[...diatomic,[s]]),
 ['N','sp²','折線形','約 113°','Cs','Cl–N=O 的氮原子有一對孤電子對。',['亞硝醯氯','氯化亞硝酰']],
 ['S','sp³','四面體形','約 109.5°','C2v','硫與兩個氧及兩個氯相連，實際鍵角會偏離理想四面體。',['二氯化硫醯','磺醯氯','硫酰氯']],
 ['Cl','-','折線形','約 117°','C2v','中性自由基有 19 個價電子，含一個未成對電子。圖示採擴大八隅體表示，與亞氯酸根不同。'],
 ['Mn','-','正四面體形','109.5°','Td','四條 Mn–O 鍵等價，圖中僅畫出一個共振式。',['高錳酸根']],
 ['Cr','-','正四面體形','109.5°','Td','四條 Cr–O 鍵等價，圖中僅畫出一個共振式。'],
 ['Cr','-','兩個四面體共頂點','約 109.5°（鉻中心）',null,'兩個鉻各連四個氧，其中一個橋氧由兩個鉻共用。圖示為一個共振式。',['二鉻酸根']],
 ['C','sp²','平面三角形','約 120°','C2v','甲酸的共軛鹼。兩條碳氧鍵等價，圖示為一個共振式。',['蟻酸根']],
 ...['NH₄⁺ 與 Cl⁻（1：1）','NH₄⁺ 與 NO₃⁻（1：1）','Na⁺ 與 SO₄²⁻（2：1）'].map(r=>['Ionic','離子組成','-','-',null,r+'。圖示只呈現離子比例，相對位置不代表晶格。',[],r])
];
const groups=new Map();
const sub=s=>s.replace(/\d/g,d=>'₀₁₂₃₄₅₆₇₈₉'[d]);
for(const [i,[key,name,en,cid,mp,bp,raw]] of pubchemRecords.entries()){
  const [center,hybrid,shape,angle,pg,note,aliases=[],ratio]=meta[i];
  const isomer=i>=9&&i<=15;
  const id=key+'|'+name;
  const {atoms,bonds}=geometry(i,raw);
  const desc='<strong>'+name+'（'+en+'）</strong><br>'+note+'<br>PubChem CID '+cid+' · '+(raw?'PubChem 3D 座標':ratio?'離子組成示意':'幾何示意');
  if(isomer){
    if(!groups.has(key))groups.set(key,{});
    groups.get(key)[id]={atoms,bonds,mp,bp,desc};
  }else{
    addMol(id,center,hybrid,shape,angle,mp,bp,atoms,bonds,null,desc,pg);
    if(ratio)Object.assign(MOLECULE_DB[key],{isIonic:true,edgeRelation:ratio});
  }
  const [base,charge]=key.split(' ');
  const tags=[key,name,en,...aliases,sub(base)+(charge?charge==='-'?'⁻':'²⁻':'')];
  if(charge)tags.push(base+charge,base+'^'+charge,name+'離子');
  for(const t of tags)MOLECULE_INDEX[t.toUpperCase()]??={key,variant:isomer&&t!==key?id:null};
  SUBSTANCE_LIST.push({key:isomer?id:key,formula:key,name,english:en,category:isomer?'烷類':ratio?'鹽類':charge?'陰離子':'無機分子',tags:[...tags,...(pg?[pg]:[])]});
}
for(const [key,variants] of groups)addMol(key,...alkane.slice(0,4),'-','-',[],[],variants);
for(const row of SUBSTANCE_LIST){
  const alias=({C2H5CHO:'C3H6O',CH3COCH3:'C3H6O',CH3COOH:'C2H4O2',HCOOCH3:'C2H4O2'})[row.formula]||
    (row.name==='乙苯'?'C6H5CH2CH3':null);
  if(alias)row.tags.push(alias,sub(alias));
}
})();
