(()=>{
 const {add,white,blue,gold,green,red,grey,bg,fmt,range,join,text,box,dot,path,line,arrow,trace,group,portion,plot,bars,table,particles,choices,numbers}=window.ChemVisual;

 add('V-3-G03','單體與加成聚合物',i=>{
  const x=['F','Cl','CH₃','Br'][i%4],y=['H','F','CH₃'][Math.floor(i/4)];
  const unit=(l,r,k)=>line(8,53,54,53)+text(63,59,'C')+line(74,53,89,53)+text(98,59,'C')+line(107,53,152,53)+
    join(4,j=>{const a=j%2?98:63,b=j<2?1:-1;return line(a,53+b*9,a,53+b*21)+text(a,58+b*34,['H','H',l,r][j],j>=2?gold:white,14)})+
    path('M33 10H25V95H33M127 10H135V95H127')+text(146,96,'n',grey,14);
  const molecule=(x==='H'?'CH₂':x+'−CH')+'＝'+(y==='H'?'CH₂':'CH−'+y);
  const monomer=(u=0)=>text(180,36,molecule,white,21)+arrow(180,48,180,80)+text(249,71,'加成聚合',gold)+
   (u>.5?group(76,87,unit(x,y),1.3):text(180,154,'？',gold,32));
  const values=[[x,y],[x,x===y?'H':x],[y==='H'?'Cl':'H',y==='H'?'F':y],['Br','Br']];
  const opts=[...values,['F','F'],['Cl','Cl'],['H','H']].filter((v,j,z)=>z.findIndex(w=>[...w].sort().join() === [...v].sort().join())===j).slice(0,4);
  return ['以理想化模型推演，假設圖中單體能按相同方向逐一加成，只打開碳碳雙鍵的π鍵，不考慮立體規則性。哪一個重複單元正確？',monomer(),choices(opts,v=>unit(...v),v=>'兩個上方取代基為'+v.join('、')),
   '雙鍵變成單鍵，原來接在兩個碳上的取代基保留。',`兩個碳分別保留${x}與${y}，不脫去小分子。`,monomer,`單體為${molecule}。`];
 });
 add('V-3-G04','肽鍵與縮合位置',i=>{
  const r=['H','CH₃','CH₂OH'][i%3],shift=Math.floor(i/3);
  const draw=u=>text(180,37,'二肽的結構　R＝'+r)+[['H₂N',26],['CH',89],['C',143],['NH',192],['CH',246],['COOH',320]].map(([v,x])=>text(x,117,v,white,17)).join('')+
   [[46,73],[105,132],[154,175],[209,230],[262,289]].map(([x,z],j)=>line(x,111,z,111,u&&j===2?green:white,2.4)).join('')+
   text(89,155,'R')+line(89,122,89,139)+text(143,77,'O')+line(140,82,140,99)+line(146,82,146,99)+text(246,155,'H')+line(246,122,246,139)+
   [60,165,219,276].map((x,j)=>text(x,202,'甲乙丙丁'[(j+shift)%4],gold)+arrow(x,183,x,127,j===1&&u?green:grey)).join('');
  return ['圖中哪一個箭頭指向肽鍵的碳氮單鍵？',draw(false),range(4,j=>'甲乙丙丁'[(1+shift+j)%4]),
  '找出羰基碳直接連接氮原子的鍵。',`${'甲乙丙丁'[(1+shift)%4]}標示的是—CO—NH—中的碳氮單鍵。`,u=>draw(u>.4),`由左至右為${range(4,j=>'甲乙丙丁'[(j+shift)%4]).join('、')}，依序指向胺基與碳、羰基碳與氮、氮與下一個碳、末端碳與羧基的連接處。`];
 });
 add('V-3-G05','雙醣的水解產物',i=>{
  const n=1+i%4,k=Math.floor(i/4),s=['蔗糖','麥芽糖','乳糖'][k],other=['果糖','葡萄糖','半乳糖'][k];
  const product=k===1?2*n:n;
  const input=text(180,34,s+'完全水解',white,19)+join(n,j=>{
   const x=180+80*(j-(n-1)/2);
   return line(x-18,101,x+18,101,grey,3)+dot(x-18,101,13,blue)+dot(x+18,101,13,blue);
  })+text(180,170,'每對相連的圓代表一個'+s+'分子',grey,16);
  const explanation=()=>table([['產物','每個'+s,'共'+n+'個'+s],['葡萄糖',k===1?2:1,product],['果糖',k===0?1:0,k===0?n:0],['半乳糖',k===2?1:0,k===2?n:0]],1);
  return ['圖中的雙醣全部水解後，共生成幾個葡萄糖分子？',input,[product,k===1?n:2*n,0,3*n].map(x=>x+'個'),
   '一個雙醣分子完全水解會得到兩個單醣分子。',`每個${s}生成${k===1?'兩個葡萄糖':'一個葡萄糖與一個'+other}，共得到${n} × ${k===1?2:1}＝${product}個葡萄糖分子。`,explanation,`有${n}個${s}分子。`];
 });
 add('V-4-G02','矽晶體摻雜與載子',i=>{
  const x=['B','P','Al','As','Ga','Sb'][i%6],n=i%2,v=n?5:3;
  const draw=u=>join(4,j=>{const a=j*Math.PI/2,x=180+78*Math.cos(a),y=111+78*Math.sin(a);
   return line(180,111,x,y,grey)+dot(x,y,18,'#24465a',blue)+text(x,y+6,'Si');
  })+dot(180,111,18,gold)+text(180,117,i<6||u?x:'X',bg)+text(70,22,u?`${v}個價電子`:i<6?'摻入 '+x:'原子序 '+[5,15,13,33,31,51][i%6])+dot(222+60*u,110-36*u,8,n?green:bg,white)+text(284,210,u>.5?n?'自由電子':'電洞':'',gold)+text(79,210,'四面體的平面投影',grey,14);
  return ['在矽晶體中摻入少量圖示元素，假設雜質均已游離。形成哪種半導體，主要載子為何？',draw(0),
  [n?'n型、電子':'p型、電洞',n?'p型、電洞':'n型、電子','n型、電洞','p型、電子'],'矽有四個價電子，五價摻雜提供額外電子，三價摻雜產生電洞。',`${x}有${v}個價電子，形成${n?'n型半導體，主要載子為電子':'p型半導體，主要載子為電洞'}。`,draw,`矽晶體摻入${i<6?x:'原子序為'+[5,15,13,33,31,51][i%6]+'的元素'}。`];
 });
 add('V-4-G03','奈米粒子的表面原子比例',i=>{
  const n=i+3;
  function draw(u){
   const d=165/n;
   return join(n*n,j=>{const x=j%n,y=Math.floor(j/n),edge=x===0||y===0||x===n-1||y===n-1;
    return dot(97+d*(x+.5),26+d*(y+.5),.4*d,edge&&j<=n*n*u?gold:blue);
   })+text(180,217,`每邊${n}個原子，單層排列`);
  }
  return ['以二維正方形原子層模擬奈米材料。只計最外圈，邊界原子占全部原子的比例約為多少？',draw(-1),
  numbers(Math.round(100*(4*n-4)/n**2),5,'%'),'四條邊的原子數相加後，須扣掉重複計算的四個角。',`最外圈有${4*n-4}個原子，共${n*n}個，約占${Math.round(100*(4*n-4)/n**2)}%。`,draw,`單層排列，每邊${n}個原子。`];
 },true);

 add('V-3-T01','定量推理｜蛋白質的肽鍵數',i=>{
  const n=12+i,m=1+i%4;
  return [`某蛋白質分子由${m}條未成環的直鏈多肽構成，共含${n}個胺基酸殘基。各鏈之間無肽鍵，分子內共有幾個肽鍵？`,null,numbers(n-m,1,'個'),
  '一條有n個殘基的直鏈多肽含有n − 1個肽鍵。',`每條鏈都要少算一個連接處，所以共有${n} − ${m}＝${n-m}個肽鍵。`,
  u=>join(m,j=>{const l=Math.floor(n/m)+Number(j<n%m),d=Math.min(40,300/(l-1)),y=28+j*50;
   return join(l,k=>{const x=180+(k-(l-1)/2)*d;return (k<l-1&&k<(l-1)*u?line(x,y,x+d,y,white,3):'')+dot(x,y,6,blue)})})+text(180,222,'圓點為殘基，連線為肽鍵',grey),null,'以一種可能的鏈長分配示範，改變各鏈長度不影響肽鍵總數。'];
 },true);

 add('V-3-G06','蛋白質的變性與水解',i=>{
  const j=i%3,n=9+Math.floor(i/3);
  function chain(y,kind,u){
   const pts=range(n,k=>{
    const t=Math.PI*2*k/n;
    return [180+(117*Math.cos(t))*(1-u)+u*(35+290*k/(n-1)-180),y+32*Math.sin(t)*(1-u)+(k%2?9:-9)*u];
   });
   return join(n,k=>(k&&!(kind===1&&k===4||kind===2)?line(...pts[k-1],...pts[k],grey,2):'')+dot(...pts[k],7,k===0?gold:blue));
  }
  const draw=u=>chain(56,0,0)+arrow(180,98,180,132)+chain(172,u>.6?j:0,u)+text(180,225,'殘基總數 '+n+'　肽鍵 '+(u>.6?[n-1,n-2,0][j]:n-1),gold,14);
  const opts=['只有構形改變','部分肽鍵水解','完全水解','形成更長的肽鏈'];
  return ['同一條多肽處理前後如圖。圓點為胺基酸殘基或游離胺基酸，短線代表肽鍵。哪項敘述符合圖示？',draw(1),range(4,k=>opts[(k+j)%4]),
   '變性可改變立體構形，水解則會使肽鍵斷裂。',`原有${n-1}個肽鍵，處理後剩${[n-1,n-2,0][j]}個，因此${opts[j]}。`,draw,`原有${n}個殘基相連。處理後形成${[1,2,n][j]}段。`];
 });

 add('V-4-G04','高分子材料的交聯',i=>{
  const n=3+i%3,j=Math.floor(i/3);
  function draw(u){
   return join(4,k=>{const cross=k===j,x=30+78*k;
    return text(x+30,28,'甲乙丙丁'[k],white)+join(n,t=>{
     const y=61+t*33;
     return path(`M${x} ${y}q15 -15 30 0t30 0`,blue,3)+
      (cross&&t<n-1?line(x+26,y-2,x+26,y+31,gold,3)+line(x+43,y+8,x+43,y+41,gold,3):'');
    })+(u===k?box(x-5,34,72,176,green):'');
   });
  }
  return ['藍線表示高分子鏈，短直線表示鏈間共價鍵。各組的鏈長及鏈間作用力相近，哪一組最不容易因受熱而產生分子鏈的相對滑動？',draw(-1),range(4,k=>'甲乙丙丁'[(j+k)%4]),
  '交聯使不同高分子鏈以共價鍵連接，限制鏈與鏈之間的滑動。',`${'甲乙丙丁'[j]}的高分子鏈彼此以共價鍵相連，受熱時較不易滑動。`,u=>draw(u<.6?Math.floor(4*u/.6):j),`四組各有${n}條鏈，只有${'甲乙丙丁'[j]}有鏈間共價鍵。`];
 });
})();
