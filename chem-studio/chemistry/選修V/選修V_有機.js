(()=>{
 const {add,white,blue,gold,green,red,grey,bg,fmt,range,join,text,box,dot,path,line,arrow,trace,group,portion,plot,bars,table,particles,choices,numbers}=window.ChemVisual;

 const sub=n=>String(n).replace(/\d/g,x=>'₀₁₂₃₄₅₆₇₈₉'[x]);
 const alk=n=>n===1?'CH₃':'C'+sub(n)+'H'+sub(2*n+1);
 const str=(s,c=white)=>text(80,57,s,c,Math.min(20,245/s.length));
 const product=(start,terms,opts,basis,steps,focus,pair)=>{
  // 比較反應前、後的局部結構，不將淨變化當作反應機構。
  function animate(u){
   const band=([left,order,right],y,c,p)=>{
    const edge=order===2?4:0;
    return text(152,y+6,left,white,19,'end')+text(208,y+6,right,white,19,'start')+
     join(order,j=>line(161,y-edge+j*8,199,y-edge+j*8,c,3))+
     box(157,y-13,46,26,c,'none',6).replace('<rect',`<rect opacity="${p}"`);
   };
   const progress=portion(u,.25,.61);
   return text(180,22,'反應前　局部結構',grey,15)+band(pair[0],54,gold,portion(u,0,.25))+
     arrow(180,76,180,77+42*progress,gold)+text(268,102,terms,grey,14)+
     (u>=.61?band(pair[1],146,green,portion(u,.61,.8)):'')+
     (u>=.8?text(180,184,'產物　'+opts[0],green,18):'')+
     text(180,216,'只比較鍵結的淨變化',grey,14);
  }
  const draw=text(180,42,start,white,21)+arrow(180,58,180,130)+text(268,100,terms,gold,14)+text(180,179,'？',white,23);
  return ['圖中烷基皆為直鏈，依反應條件，主要有機產物的結構簡式為何？',draw,choices(opts,v=>str(v)),basis,steps,animate,start+'，條件為'+terms+'。',focus];
 };
 add('V-1-G02','烯烴的加成產物',i=>{
  const r=alk(i%4+1),s=r+'CH＝CH₂',opts=[r+'CHBrCH₂Br',r+'CH₂CH₃',r+'CHClCH₂Cl',r+'CH₂CH₂Br'],j=Math.floor(i/4);
  return product(s,['Br₂，避光','H₂／Ni','Cl₂，避光'][j],[opts[j],...opts.filter((_,k)=>k!==j)],'碳碳雙鍵加成後變為單鍵，原來的兩個碳各接上一個原子。',
  `碳骨架不變，雙鍵兩端分別加上${['Br','H','Cl'][j]}，得到${opts[j]}。`,'雙鍵改為單鍵，兩端各增加一個原子。',[[r+'CH',2,'CH₂'],[r+['CHBr','CH₂','CHCl'][j],1,['CH₂Br','CH₃','CH₂Cl'][j]]]);
 });
 function stereo(a,b,c,d,twist=0){
  return line(58,48,102,48)+line(58,54,102,54)+text(49,57,'C')+text(111,57,'C')+join(4,j=>{
   const x=j<2?49:111,y=j%2?1:-1,r=j<2?-1:1;
   return line(x+r*6,51+y*7,x+r*17,51+y*21)+text(x+r*22,56+y*33,[a,b,c,d][j],j===twist?gold:white,14);
  });
 }
 add('V-1-G03','順反異構物',i=>{
  const r=alk(1+i%3),s=alk(1+Math.floor(i/3)%2),cis=i<6;
  const draw=(u)=>group(20,9,stereo(r,'H',cis?s:'H',cis?'H':s),2)+line(31,111,330,111,grey,1,'3 4')+(u?join(2,k=>dot(k?295:75,k&&!cis?45:177,26,'none',gold)):'');
  return ['以雙鍵兩端的氫原子為比較對象，圖中烯烴的組態為何？',draw(0),[cis?'順式':'反式',cis?'反式':'順式','沒有順反異構','須知道分子量才能判斷'],
  '雙鍵不能自由旋轉，兩端相同的取代基在同側為順式。',`兩個H位於雙鍵的${cis?'同':'相異'}側，因此為${cis?'順':'反'}式。`,draw,`左上${r}，左下H，右上${cis?s:'H'}，右下${cis?'H':s}。`];
 });
 add('V-1-G04','碳鏈旋轉與結構辨認',i=>{
  const n=7+i%4,p=1+Math.floor(i/4),match=(i+Math.floor(i/4))%2,q=match?n-1-p:0;
  function chain(k,u=0,reverse=false){
   const v=j=>[15+130*j/(n-1),61+(j%2?8:-8)];
   return join(n-1,j=>line(...v(j),...v(j+1)))+line(...v(k),v(k)[0],v(k)[1]-34,blue)+join(Math.round(n*u),j=>text(v(j)[0],92,reverse?n-j:k?j+1:j+2,grey,13))+(u&&!k?text(15,10,1,grey,13):'');
  }
  const draw=u=>text(86,34,'甲')+text(274,34,'乙')+group(5,52,chain(p,u))+group(195,52,chain(q,u,!!match))+text(180,192,'每個端點與轉折處各代表一個碳原子',grey);
  return ['兩個開鏈烷烴的骨架式如圖。甲與乙的關係為何？',draw(0),[match?'同一種化合物':'結構異構物',match?'結構異構物':'同一種化合物','碳數不同','順反異構物'],
   '改變編號方向不改變碳原子的連接方式。',match?'甲由左起、乙由右起編號，支鏈位置相同，為同一種化合物。':'兩者碳數相同，但甲有支鏈，乙為直鏈，兩者互為結構異構物。',draw,`甲由左起第${p+1}個碳另連一個碳，乙由左起第${q+1}個碳另連一個碳。`];
 });
 add('V-1-G05','π鍵與完全氫化',i=>{
  const a=1+i%3,b=Math.floor(i/3),s=join(a,()=> 'CH＝CH—')+join(b,()=> 'C≡C—'),count=a+2*b;
  const draw=u=>text(180,41,'開鏈烴的骨架式')+join(2*(a+b)+1,j=>{
    const x=20+j*320/(2*(a+b)+1),y=j>=2*a?116:j%2?90:116,l=320/(2*(a+b)+1);
    const order=j%2?(j<2*a?2:3):1;
    return join(order,p=>{const dy=(p-(order-1)/2)*5;return line(x,y+dy,x+l,(j>=2*a?116:206-y)+dy,blue,2)});
   })+join((a+b)*u,j=>text(20+(2*j+1.5)*320/(2*(a+b)+1),158,j<a?'1':'2',gold,16))+(u?text(180,198,'各多重鍵需加的 H₂ 分子數',grey,15):'');
  return ['1 mol圖中烴類完全氫化成烷烴，需要多少莫耳H₂？',draw(0),numbers(count,1,'mol'),'每個雙鍵消耗1分子H₂，每個三鍵消耗2分子H₂。',
  `共有${a}個雙鍵與${b}個三鍵，需${a} ＋ 2 × ${b}＝${count} mol H₂。`,draw,'CH₃—'+s+'CH₃'];
 },true);
 add('V-2-G03','手性碳的判斷',i=>{
  const r=alk(1+i%3),s=['Cl','Br','OH','F'][Math.floor(i/3)],ok=i%2,a=[r,'H',s,ok?'CH₂OH':r];
  const draw=u=>text(180,118,'C',gold,24)+join(4,j=>{
   const t=j*Math.PI/2;
   return line(180+17*Math.cos(t),110+17*Math.sin(t),180+56*Math.cos(t),110+56*Math.sin(t),j<4*u?gold:white)+text(180+99*Math.cos(t),116+82*Math.sin(t),a[j]);
  });
  return ['圖示中心碳為四面體構造。依四個取代基判斷，中心碳是否為手性碳？',draw(0),[ok?'是':'否',ok?'否':'是','必須知道鍵角','必須知道旋光方向'],
   '四面體碳原子連接四個不同取代基時，該碳為手性碳。',ok?'四個取代基互不相同，因此是手性碳。':`其中有兩個相同的${r}基團，故不具手性。`,draw,'取代基依序為'+a.join('、')];
 });
 add('V-2-G04','鹵烷的取代反應',i=>{
  const r=alk(i%4+1),x=['Cl','Br','I'][Math.floor(i/4)];
  return product(r+'CH₂'+x,'NaOH水溶液',[r+'CH₂OH',r+'CHO',r+'COOH',r+'CH₃'],'一級鹵烷與氫氧化鈉水溶液進行取代反應。',`羥基取代${x}，碳數不變，產生${r}CH₂OH。`,`以OH取代${x}。`,[[r+'CH₂',1,x],[r+'CH₂',1,'OH']]);
 });
 add('V-2-G05','鹵烷的消去反應',i=>{
  const r=alk(i%4+1),x=['Cl','Br','I'][Math.floor(i/4)];
  const q=product(r+'CH₂CH₂'+x,'醇溶KOH，加熱',[r+'CH＝CH₂',r+'CH₂CH₂OH',r+'C≡CH',r+'CH₂CH₃'],'鹵烷消去鹵化氫，形成碳碳雙鍵。',`鹵素${x}與鄰碳的一個H共同脫去，生成${r}CH＝CH₂。`,'觀察相鄰兩個碳之間的鍵級。',[[r+'CH₂',1,'CH₂'+x],[r+'CH',2,'CH₂']]);
  q[0]='若圖中的鹵烷進行消去反應，所生成的烯烴為何？';return q;
 });
 add('V-2-G06','醇的氧化產物',i=>{
  const r=alk(i%4+1),j=Math.floor(i/4),secondary=j===2,s=r+(secondary?'CH(OH)CH₃':'CH₂OH');
  const opts=[r+'CHO',r+'COOH',r+'COCH₃',r+'CH₃'];
  return product(s,['限制氧化劑並蒸出產物','充分氧化','溫和氧化'][j],[opts[j],...opts.filter((_,k)=>k!==j)],
   '一級醇可氧化成醛，再氧化成羧酸。二級醇氧化形成酮。',`圖示為${secondary?'二':'一'}級醇，依條件得到${opts[j]}。`,'比較帶羥基的碳在氧化前後的鍵結。',[[secondary?r+'CH(CH₃)':r+'CH₂',1,'OH'],[r+['CH','C(OH)','C(CH₃)'][j],2,'O']]);
 });
 add('V-2-G07','酯化反應的連接位置',i=>{
  const a=1+i%4,b=1+Math.floor(i/4),r=alk(a),s=alk(b);
  const opts=[r+'COO'+s,r+'O'+s,r+'CO'+s,r+'COO'+alk(b+1)];
  return product(r+'COOH ＋ HO'+s,'酸催化，加熱',opts,'羧酸與醇酯化生成酯和水。',`羧酸提供${r}CO部分，醇提供O${s}部分，連成${opts[0]}，另生成水。`,'辨認酯基兩側碳鏈的來源。',[[r+'C(＝O)',1,'OH'],[r+'C(＝O)',1,'O'+s]]);
 });
 add('V-2-G08','酯水解與產物配對',i=>{
  const r=alk(i%4+1),s=alk(1+Math.floor(i/4)),alkali=i%2;
  const q=product(r+'COO'+s,alkali?'NaOH水溶液':'稀酸，加熱',[s+'OH',s+'COOH',r+'CHO',s+'Cl'],'一般羧酸酯水解時，與酯氧相接的烷基形成醇。',`酯氧右邊是${s}，故水解可得${s}OH，另一產物為${r}COO${alkali?'Na':'H'}。`,'水解後，原來與酯氧相連的烷基形成醇。',[[r+'C(＝O)',1,'O'+s],['H',1,'O'+s]]);
  q[0]='圖中烷基均為正烷基。此酯水解時生成哪一種醇？';q[2]=choices([s+'OH',...[1,2,3,4].map(alk).filter(x=>x!==s).map(x=>x+'OH')],v=>str(v));return q;
 });


 add('V-2-G09','有機物檢驗與對照組',i=>{
  const j=i%4,k=Math.floor(i/4),s=['乙醛','丙醛','丁醛'][k],samples=[s,'苯甲醛','丙酮','乙酸'];
  const data=[['檢驗','甲','乙','丙','丁'],...['銀鏡','斐林','NaHCO₃'].map((v,t)=>[v,...range(4,l=>[[1,1,0,0],[1,0,0,0],[0,0,0,1]][t][l^j]?'＋':'−')])];
  const target=[0,2,3,1][j]^k,a=target^j;
  const reason=['銀鏡和斐林試驗都呈陽性，符合脂肪醛。','能還原多侖試劑，通常不還原斐林試劑，符合苯甲醛。','三項都呈陰性，四種樣品中只有丙酮符合。','加入碳酸氫鈉產生二氧化碳，四種樣品中只有乙酸符合。'][target];
  return [`甲至丁四瓶分裝${samples.join('、')}，各一瓶，順序未知。分取新樣檢驗，＋與−表示陽性與陰性。哪一瓶是${samples[target]}？`,table(data),range(4,l=>'甲乙丙丁'[(a+l)%4]),
  '先分辨羧酸與醛，再以斐林試驗區分脂肪醛和苯甲醛。',`${'甲乙丙丁'[a]}${reason}`,
  ()=>table(data)+box(14+(a+1)*66.4,16,66.4,182,gold)+text(180,221,`${'甲乙丙丁'[a]}為${samples[target]}`,gold,15),data.flat().join('、')];
 });
})();
