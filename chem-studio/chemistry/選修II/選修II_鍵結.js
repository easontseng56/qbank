(()=>{
 const {add,white,blue,gold,green,red,grey,bg,fmt,range,join,text,box,dot,path,line,arrow,trace,group,portion,plot,bars,table,particles,choices,numbers}=window.ChemVisual;

 for(const key of ['II-2-G03','II-2-G04','II-2-G08'])window.ChemVisual.motion.add(key);
 const species=[['CO₂',2,0],['BeCl₂',2,0],['HCN',2,0],['BF₃',3,0],['SO₃',3,0],['NO₃⁻',3,0],['CH₄',4,0],['NH₄⁺',4,0],['CF₄',4,0],['NH₃',3,1],['NF₃',3,1],['H₂O',2,2]];
 const shapes=['直線形','平面三角形','正四面體形','三角錐形','角形'];
 function geom(k,u=1){
  const coords=[[[-60,0],[60,0]],[[0,-40],[-43,26],[43,26]],[[0,-41],[-57,8],[47,29],[-8,39]],[[-53,17],[48,22],[-4,42]],[[-39,30],[39,30]]][k];
  return coords.map(([x,y],j)=>{
   const z=k===2?j-1:k===3?j:-1;
   return (z===2?path(`M80 47L${76+x*u} ${47+y*u}L${84+x*u} ${47+y*u}Z`,white,1,'',white):line(80,47,80+x*u,47+y*u,white,2,z===1?'3 3':''))+dot(80+x*u,47+y*u,8,blue);
  }).join('')+dot(80,47,10,gold);
 }
 for(const hybrid of [false,true])add(hybrid?'II-2-G04':'II-2-G03',hybrid?'電子域與混成軌域':'電子域與分子形狀',i=>{
  const [s,a,b]=species[i],k=b?b+2:a-2;
  const center=['C','Be','C','B','S','N','C','N','C','N','N','O'][i];
  const reason=['兩個雙鍵','兩個單鍵','一個單鍵與一個參鍵','三個單鍵','三個等價的硫氧鍵','三個等價的氮氧鍵','四個單鍵','四個單鍵','四個單鍵','三個單鍵','三個單鍵','兩個單鍵'][i];
  const options=['sp','sp²','sp³','sp³d'];
  return [`${s} 以 ${center} 為中心原子。依高中常用的${hybrid?'混成軌域':'價殼層電子對互斥'}模型，${hybrid?'中心原子採何種混成？':'哪一圖表示這個粒子的形狀？只看原子相對位置，實楔、虛線分別表示伸向前方、後方。'}`,null,
  hybrid?range(4,j=>options[(a+b-2+j)%4]):choices([k,...[0,4,1,3,2].filter(j=>j!==k&&j!==[2,2,4,0,2][k])],j=>geom(j),j=>shapes[j]),
  '一組多重鍵算一個電子域。每對孤電子也占一個電子域。',`${center} 形成${reason}，占 ${a} 個鍵結域，另有 ${b} 對孤電子，共 ${a+b} 個電子域，${hybrid?'以'+options[a+b-2]+'混成描述':'粒子呈'+shapes[k]}。`,
  u=>group(20,6,geom(k,.75+.25*u)+join(b,j=>{const x=b===1?80:j?99:61;return dot(x-4,21,2.8,gold)+dot(x+4,21,2.8,gold)}),2)+text(180,222,s+'　'+(hybrid?(a+b)+' 個電子域　'+options[a+b-2]:shapes[k]),gold),s+' 的中心原子為 '+center];
 });
 add('II-2-G05','路易斯結構的八隅體',i=>{
  const pairs=1+i%3,central=['N','O','F'][pairs-1],n=4-pairs,j=Math.floor(i/3);
  function draw(v,u=1){
   return text(80,59,central,gold,21)+join(n,k=>{const a=(k+j)*Math.PI/2;return line(80+13*Math.cos(a),52+13*Math.sin(a),80+29*Math.cos(a),52+29*Math.sin(a))+text(80+39*Math.cos(a),58+39*Math.sin(a),'H')})+
   join(v,k=>{const a=(k+n+j)*Math.PI/2+(k>=pairs?.52:0);return join(2,s=>dot(80+18*Math.cos(a)+(s-.5)*7*Math.sin(a),52+18*Math.sin(a)-(s-.5)*7*Math.cos(a),2.8,blue))});
  }
  return ['中性分子中的氫皆形成單鍵。依八隅體規則補上中心原子的孤電子對，哪張圖正確？',group(20,8,draw(0),2),
  choices([pairs,...[0,1,2,3].filter(x=>x!==pairs)],x=>draw(x),x=>x+'對孤電子'),
  '中心原子周圍共需四對電子，鍵結電子與孤電子均計入。',`${central}已形成${n}個單鍵，所以還需${pairs}對孤電子。`,
  u=>group(20,8,draw(Math.round(pairs*u)),2),`${central}與${n}個H以單鍵相連。`];
 },false,3);
 add('II-2-G06','形式電荷',i=>{
  const [s,v,n,b]=[['C',4,0,3],['C',4,1,3],['N',5,0,4],['N',5,1,3],['N',5,2,2],['O',6,1,3],['O',6,2,2],['O',6,3,1],['F',7,3,1],['Cl',7,4,0],['B',3,0,4],['B',3,0,3]][i];
  const q=v-2*n-b,data=[['原子','價電子數','孤電子對','鍵級總和'],[s,v,n,b]];
  return ['依路易斯結構中的局部資訊，指定原子的形式電荷是多少？',text(180,24,[1,4,5,7,10].includes(i)?`指定原子為 ${s}`:`中性${s}原子有${v}個價電子`)+dot(180,111,26,'#24465a')+text(180,118,s,white,23)+
   join(b,j=>{const t=j*Math.PI/2;return line(180+29*Math.cos(t),111+29*Math.sin(t),180+78*Math.cos(t),111+78*Math.sin(t),blue,3)})+
   join(n,j=>{const t=(b+j)*Math.PI/2;return join(2,k=>dot(180+35*Math.cos(t)+(k-.5)*14*Math.sin(t),111+35*Math.sin(t)+(k-.5)*14*Math.cos(t),5))})+text(180,219,'每條線代表一個單鍵，圓點為孤電子',grey,14),[q,...[-1,0,1,2].filter(x=>x!==q)].map(fmt),
  '形式電荷為中性原子的價電子數扣除非鍵結電子數與鍵級總和。',`${v} − 2 × ${n} − ${b}＝${fmt(q)}。`,
  u=>table([['原有價電子',v],['非鍵結電子',u<.33?'？':2*n],['分得鍵結電子',u<.66?'？':b],['形式電荷',u<.9?'？':fmt(q)]],Math.min(3,Math.floor(u*4))),data.flat().join('、')];
 },true);
 add('II-2-G07','軌域重疊形成的鍵',i=>{
  const side=i%2,k=22+2*Math.floor(i/2);
  function draw(u){
   return line(22,115,338,115,grey,1.5,'4 4')+text(180,213,'水平虛線為核間軸')+join(2,j=>{
    const x=180+(j?1:-1)*(k+8+(1-u)*38);
    return join(2,s=>`<ellipse cx="${x+(side?0:(s?1:-1)*k)}" cy="${115+(side?(s?1:-1)*40:0)}" rx="${side?49:k+1}" ry="${side?38:25}" opacity=".65" fill="${(side?s:s===j)?gold:blue}"/>`)+dot(x,115,4,white);
   });
  }
  return ['兩個p軌域同相重疊的部分如圖，同色表示同相。此種重疊形成何種鍵？',draw(1),[side?'π鍵':'σ鍵',side?'σ鍵':'π鍵','離子鍵','氫鍵'],
  '沿核間軸正面重疊形成σ鍵，平行軌域側向重疊形成π鍵。',side?'重疊區在核間軸上下兩側，形成π鍵。':'重疊區位於核間軸上，形成σ鍵。',draw,side?'兩個p軌域平行且垂直核間軸。':'兩個p軌域均沿核間軸排列。'];
 },false,2);
 add('II-2-G08','分子偶極方向',i=>{
  const theta=i%4*Math.PI/2,phi=[.7,.9,1.1][Math.floor(i/4)];
  const tip=(a,r)=>[180+r*Math.cos(a),112+r*Math.sin(a)];
  const draw=u=>join(2,j=>{const a=theta+(j?phi:-phi);return arrow(...tip(a,14),...tip(a,73),blue)+dot(...tip(a,85),9,blue)})+dot(180,112,9)+
   (u?arrow(180,112,...tip(theta,118*Math.cos(phi)*u),gold):'')+text(180,220,'兩鍵偶極大小相等');
  return ['只考慮圖示兩個鍵偶極。分子偶極的方向為何？',draw(0),range(4,j=>['向右','向下','向左','向上'][(j+i)%4]),
   '兩個等長向量相加，合向量沿夾角的角平分線。',`兩箭頭在垂直於角平分線的方向互相抵銷，合向量${['向右','向下','向左','向上'][i%4]}。`,
   draw,`兩箭頭分別與水平正向夾${fmt((theta-phi)*180/Math.PI)}°和${fmt((theta+phi)*180/Math.PI)}°，順時針為正。`];
 });
 add('II-2-G09','氫鍵的形成條件',i=>{
   const j=i>>1,adv=i%2;
   const donor=['H₂O','NH₃','HF','CH₃OH'][j%4],acceptor=['CH₃OCH₃','CH₃COCH₃','CH₃CHO'][Math.floor(j/4)];
   const sets=adv?[[donor,acceptor],['CH₃OCH₃','CH₃CHO'],['CH₃COCH₃','CH₄'],['C₂H₆',donor]]:
     [[donor,'H₂O'],[['CH₄','C₂H₆','N₂'][Math.floor(j/4)],'N₂'],['CO₂','C₂H₆'],['CH₄',donor]];
   const k=(j+Math.floor(j/4))%4;
   const data=[['組別','分子一','分子二'],...range(4,t=>['甲乙丙丁'[t],...sets[(t-k+4)%4]])];
   return ['依高中常用的氫鍵判斷原則，哪組的兩個分子之間能形成氫鍵？',table(data),range(4,t=>'甲乙丙丁'[(k+t)%4]),
     '供氫端須有與 N、O 或 F 直接鍵結的 H，另一端須有可接受氫鍵的孤電子對。',
     donor+' 可提供氫，'+sets[0][1]+' 的氧有孤電子對。'+(adv?'即使受氫分子沒有 O－H 鍵，仍可接受氫鍵。':'其他組合缺少適當的供氫端或受氫端。'),
     ()=>table(data,k+1),data.flat().join('、')];
 },false,24);

 add('II-2-G10','位能曲線比較鍵長與鍵能',i=>{
   const j=i>>1,adv=i%2,short=j%2,deep=Math.floor(j/2)%2,ratio=2+Math.floor(j/4);
   const depth=k=>k===deep?ratio*100:100;
   const pos=k=>k===short?118:204;
   const y=(k,x)=>70+depth(k)*.27*(1-(1-Math.exp((pos(k)-x)/24))**2);
   const draw=sol=>text(80,18,'位能 (kJ/mol)',white,15)+line(38,25,38,203)+line(38,70,336,70,grey,1.5,'4 4')+text(23,75,0)+text(291,54,'原子分離',grey,14)+
    line(38,203,335,203)+text(296,222,'核間距',grey,14)+
    join(2,k=>{
     const x=pos(k),v=y(k,x),c=k?gold:blue,left=x-24*Math.log(1+Math.sqrt(1+36/(depth(k)*.27)));
     return trace(t=>{const z=left+(331-left)*t;return [z,y(k,z)]},c)+dot(x,v,4,c)+text(x,v+19,'甲乙'[k]+' −'+depth(k),c,15)+
       (sol?(adv?arrow(x+5,70,x+5,v-2,c):line(x,v+22,x,203,c,1.5,'4 3')):'');
    });
   const ans=adv?(deep?'1：'+ratio:ratio+'：1'):'甲乙'[short];
   const opts=adv?[ans,deep?ratio+'：1':'1：'+ratio,'1：1',(ratio+1)+'：1']:[ans,'甲乙'[1-short],'兩者相同','無法判斷'];
   return ['兩種雙原子分子的位能曲線如圖。'+(adv?'以位能井深估計鍵能，甲、乙的鍵能比為何？':'哪一種的平衡鍵長較短？'),draw(false),opts,
     '最低點的橫座標是平衡鍵長，從最低點到分離極限的能量差是位能井深。',
     adv?`甲、乙的井深分別為 ${depth(0)} 與 ${depth(1)} kJ/mol，化簡得 ${ans}。`:`${ans}的最低點較靠左，對應的核間距較小。`,
     ()=>draw(true),`${'甲乙'[short]}的最低點偏左。甲、乙最低位能為 −${depth(0)}、−${depth(1)} kJ/mol。`];
 },false,24);
})();
