(()=>{
 const {add,white,blue,gold,green,red,grey,bg,fmt,range,join,text,box,dot,path,line,arrow,trace,group,portion,plot,bars,table,particles,choices,numbers}=window.ChemVisual;

 const slots=(n,u=1)=>join(3,j=>box(7+j*49,29,47,44,grey)+
 (j<Math.min(3,n)?arrow(20+j*49,65,20+j*49,64-28*u,blue):'')+(j+3<n?arrow(39+j*49,36,39+j*49,37+28*u,gold):''))+
 text(80,19,'p副殼層')+text(80,94,n+' e⁻',grey,14);
 add('II-1-G03','基態軌域填電子',i=>{
  const n=1+i%6,shell=2+Math.floor(i/6),z=(shell===2?4:12)+n;
  const given=i<6?z+' p⁺':(z-1)+' e⁻',label=i<6?'中性原子':'一價陽離子';
  return [i<6?'圖中的原子處於基態，哪一圖符合指定副殼層的電子分布？':'圖中離子得到一個電子成為中性原子後，哪一圖符合該原子基態的 3p 排列？',(i<6?join(shell,j=>dot(180,100,45+18*j,'none',grey))+dot(180,100,27,'#24465a',blue)+text(180,106,given)+text(53,25,'原子核',grey,14)+line(79,32,158,83,grey,1):
   text(90,67,'一價陽離子',grey,17)+box(27,83,126,54,blue)+text(90,117,given,blue,21)+arrow(161,110,204,110)+text(182,95,'＋e⁻',gold,16)+text(273,67,'中性原子',grey,17)+box(212,83,122,54,gold)+text(273,117,'？',gold,21))+text(180,211,`指定中性原子的 ${shell}p 副殼層`),
  choices(range(4,j=>1+(n-1+j)%6),v=>slots(v),v=>v+'個p電子'),'先依能量由低至高填入電子，同能量軌域先各自占有一個自旋平行的電子。',
  `${i<6?'':'中性原子比陽離子多一個電子，'}共有${z}個電子，扣除先填入的${z-n}個，${shell}p有${n}個電子。`,u=>group(20,15,slots(Math.round(n*u)),2),`${label}，${given}，指定${shell}p。`];
 });
 add('II-1-G04','未成對電子數',i=>{
  const advanced=i>=12,n=1+i%6,shell=2+Math.floor(i/6)%2;
  const core=shell===2?'[He] 2s²':'[Ne] 3s²';
  const config=shell+'p'+'⁰¹²³⁴⁵⁶'[n],k=Math.min(n,6-n);
  const prompt=advanced?`第${shell}週期第${12+n}族元素的基態原子有幾個未成對電子？`:
    `某原子的基態組態為 ${core} ${config}，共有幾個未成對電子？`;
  const why=advanced?`最外層有 ${n+2} 個電子，扣除 ${shell}s² 的兩個，剩下 ${n} 個填入 ${shell}p。`:'其他已占用的副殼層都已填滿。';
  return [prompt,null,range(4,j=>String((j+k)%4)),'等能的 p 軌域先各填入一個自旋平行的電子，再開始配對。',
    why+`${config} 有 ${Math.max(0,n-3)} 對電子，留下 ${k} 個未成對電子。`,
    ()=>CalibrationStructure.spinDiagram([{n:shell,type:'p',count:n}])];
 },true,24);
 add('II-1-G05','逐次游離能的跳升',i=>{
  const n=1+i%4,p=1+Math.floor(i/4),v=range(5,j=>p*(2+j*2+(j>=n?19:0)));
  const draw=u=>text(180,22,'假想主族元素的逐次游離能（相對值）')+bars(['第一','第二','第三','第四','第五'],v,Math.max(...v),u);
  const group=[1,2,13,14],advanced=i>=6;
  return ['某假想第三週期主族元素的前五次游離能如圖。'+(advanced?'該元素位於第幾族？':'該元素的價電子有幾個？'),draw(1),range(4,j=>String(advanced?group[(j+n-1)%4]:1+(j+n-1)%4)),
   '移走所有價電子後，接著移去內層電子需要的能量大幅提高。',`第${n+1}次游離能明顯跳升，故原有${n}個價電子。`+(advanced?`第三週期有${n}個價電子的元素位於第${group[n-1]}族。`:""),
   u=>draw(u) +line(50+(n-1)*65,183-130*v[n-1]/v[4],50+(n-.5)*65,183-130*v[n-1]/v[4],white,1.5,'3 3')+arrow(50+(n-.5)*65,183-130*v[n-1]/v[4],50+(n-.5)*65,183-130*v[n]/v[4],gold),v.join('、')];
 });
 add('II-1-G06','能階差與譜線位置',i=>{
  const k=1+i%4,a=1+Math.floor(i/4),E=[a,2*a,4*a,(5+k)*a],start=i<6?2+i%2:3,end=i<6?0:1+i%2,d=E[start]-E[end];
  const opts=[...new Set([d,E[start],E[end],...range(10,t=>(t+1)*a)])].slice(0,4);
  const draw=(u,caption=true)=>join(4,j=>line(70,188-148*E[j]/E[3],268,188-148*E[j]/E[3],blue)+text(45,193-148*E[j]/E[3],E[j]))+
  arrow(170,188-148*E[start]/E[3],170,188-148*(E[start]-d*u)/E[3])+text(180,20,'假想原子的能量（eV）')+(caption?text(180,218,'光子能量刻度由0至'+10*a+' eV'):'');
  return ['圖示電子躍遷只放出一個光子。各圖橫軸皆為光子能量，哪一圖的譜線位置正確？',draw(1),
   choices(opts,v=>line(15,72,145,72)+join(11,j=>line(15+j*13,72,15+j*13,j%5?76:80,grey,1))+line(15+13*v/a,16,15+13*v/a,71,gold,4)+text(15,94,'0',grey,12)+text(145,94,10*a,grey,12)+text(80,95,v+' eV'),v=>v+' eV'),
   '發射光子的能量等於高低能階的能量差。',`${E[start]} − ${E[end]}＝${d} eV。`,
   u=>{
    const p=portion(u,0,.55),m=portion(u,.55,.95),x=32+296*d/(10*a);
    return group(55,2,draw(p,false),.68)+
      line(32,198,328,198,grey)+line(x,198,x,198-36*m,gold,3)+text(32,217,'0',grey,14)+
      text(318,217,10*a+' eV',grey,14)+(m>0?text(x,155,d+' eV',gold,14):'');
   },`由${E[start]} eV降至${E[end]} eV。`];
 });
 add('II-1-G07','電子雲與節面',i=>{
  const j=i%3,axis='xyz'[j],planes=['yz平面','xz平面','xy平面','沒有節面'];
  const axes=[[108,34],[-100,46],[0,-84]],names=['x','y','z'];
  const angle=Math.atan2(axes[j][1],axes[j][0])*180/Math.PI;
  const [a,b]=axes.filter((_,k)=>k!==j);
  const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([r,s])=>
    [180+.74*(r*a[0]+s*b[0]),106+.74*(r*a[1]+s*b[1])].join(',')).join(' ');
  const draw=sol=>join(3,k=>{
    const [x,y]=axes[k];
    return line(180-x,106-y,180+x,106+y,grey,1.4)+text(180+x*1.17,111+y*1.08,names[k],white,16);
  })+join(2,k=>{
    const x=180+(k?1:-1)*axes[j][0]*.48,y=106+(k?1:-1)*axes[j][1]*.48;
    return `<ellipse cx="${x}" cy="${y}" rx="${Math.hypot(...axes[j])*.45}" ry="20" transform="rotate(${angle} ${x} ${y})" fill="${k?blue:gold}" opacity=".89"/>`+text(x,y+6,k?'＋':'−',bg,19);
  })+(sol?`<polygon points="${corners}" fill="${green}" fill-opacity=".28" stroke="${green}" stroke-width="2"/>`:'')+
    dot(180,106,3,white)+text(180,218,sol?'節面為 '+planes[j]:'正負號表示波函數的正負',sol?green:grey,16);
  return [i<3?`圖中為 沿 ${axis} 軸的 2p 軌域，節面是哪一個平面？`:'圖中 2p 軌域在哪一個座標平面上的電子機率密度處處為零？',
    draw(false),[planes[j],...planes.filter(x=>x!==planes[j])],
    '2p 軌域的節面通過原子核，並垂直於兩瓣的排列方向。',
    `兩瓣沿 ${axis} 軸排列。令 ${axis}＝0，得到 ${planes[j]}，此平面上的波函數為零。`,
    ()=>draw(true),`兩瓣沿 ${axis} 軸排列，分別標有正號及負號。`];
 },false,6);
 add('II-1-G08','等電子粒子的半徑',i=>{
  const n=i%2?18:10,base=n-3+i%3,ids=range(4,j=>base+((j+Math.floor(i/3))%4)),big=i%2;
  const advanced=i>=6;
  const label=z=>advanced?(z===n?'中性':(Math.abs(z-n)===1?'':Math.abs(z-n))+(z>n?'＋':'−')):z+' p⁺';
  const data=[['粒子',...'甲乙丙丁'],[advanced?'電荷':'質子數',...ids.map(label)],['電子數',n,n,n,n]];
  const k=ids.indexOf(big?base:base+3);
  return [`依圖比較這四個等電子粒子，半徑最${big?'大':'小'}的是哪一個？`,text(180,24,`各粒子均有${n}個電子`)+join(4,j=>{
    const x=48+j*88;
    return dot(x,106,38,'none',grey)+dot(x,106,24,'#24465a',blue)+text(x,112,label(ids[j]),white,15)+text(x,170,'甲乙丙丁'[j],gold);
  })+text(180,212,advanced?'圈內為電荷，圈的大小不代表半徑':'示意圖的大小不代表實際半徑',grey,14),range(4,j=>'甲乙丙丁'[(j+k)%4]),(advanced?'質子數等於電子數加上帶正負號的電荷數。':'')+'電子數相同時，核電荷愈大，對電子的吸引力愈強。',
   `${'甲乙丙丁'[k]}的質子數最${big?'少':'多'}，半徑最${big?'大':'小'}。`,
   u=>join(4,j=>dot(48+88*j,106,36-4*(ids[j]-base)*u,'#24465a',blue)+text(48+88*j,111,'Z='+ids[j],white,13)+text(48+88*j,175,'甲乙丙丁'[j]))+text(180,30,'Z 為質子數，圓圈只表示半徑相對大小',grey,15),data.flat().join('、'),'圓的大小只表示半徑的相對次序。'];
 });
 add('II-1-G09','氫原子光譜系列',i=>{
  const [m,n]=[[2,1],[3,2],[4,3],[3,1],[4,2],[5,3],[5,1],[5,2],[4,1],[5,4]][i];
  const nm=91.18/(1/n**2-1/m**2),region=nm<380?'紫外光':nm>780?'紅外光':'可見光';
  const levels=[...new Set([1,2,3,n,m])].sort((a,b)=>a-b);
  const y=a=>181-32*levels.indexOf(a);
  const draw=sol=>text(180,22,'氫原子能階（僅列部分，間距未按比例）',grey,15)+
   levels.map(a=>line(80,y(a),sol?180:290,y(a),a===n&&sol?gold:blue)+text(43,y(a)+5,'n='+a)).join('')+
   arrow(sol?130:175,y(m),sol?130:175,y(n))+(sol?
   text(266,70,['萊曼','巴耳末','帕申','布拉克'][n-1]+'系',gold,17)+text(266,107,'約 '+Math.round(nm)+' nm',white,18)+text(266,144,region,gold,18)+
   text(180,216,n===2?'巴耳末系也包含紫外光譜線':'光子能量愈高，波長愈短',grey,15):'');
  const names=['萊曼系','巴耳末系','帕申系','布拉克系'];
  if(i<5)return ['圖中氫原子躍遷產生的譜線屬於哪一系列？',draw(false),range(4,j=>names[(n-1+j)%4]),
   '放射光譜的系列由終態決定。',`由 n＝${m} 降至 n＝${n}，屬於${names[n-1]}。`,()=>draw(true),`n由${m}降到${n}。`];
  return ['氫原子發生圖示躍遷。取可見光範圍380至780 nm，波長約為91.18 nm除以終態與初態的主量子數平方倒數之差。發出的光位於哪個波段？',draw(false),[region,...['紫外光','可見光','紅外光','微波'].filter(x=>x!==region)],
   '先計算波長，再與可見光的界線比較。',`由 n＝${m} 降到 n＝${n}，λ ≈ 91.18 ÷ (1/${n}² − 1/${m}²) nm ≈ ${Math.round(nm)} nm，屬於${region}。`,
   ()=>draw(true),`n由${m}降到${n}。`];
 },false,10);
})();
