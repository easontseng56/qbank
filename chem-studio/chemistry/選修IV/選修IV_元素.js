(()=>{
 const {add,white,blue,gold,green,red,grey,bg,fmt,range,join,text,box,dot,path,line,arrow,trace,group,portion,plot,bars,table,particles,choices,numbers}=window.ChemVisual;

 add('IV-1-G02','氧化數變化與電子轉移',i=>{
  const [s,a,b]=[['Fe',2,3],['Mn',7,2],['Cr',6,3],['S',-2,0],['Cu',2,0],['N',-3,0]][i%6],n=1+Math.floor(i/6),v=(b-a)*n;
  const draw=u=>text(180,23,s+'的氧化數')+text(61,105,fmt(a),blue,28)+text(301,105,fmt(b),green,28)+arrow(97,96,98+163*u,96)+text(180,154,s+'原子共'+n+' mol');
  return ['只看圖中元素的氧化數變化。這些原子共得到或失去多少電子？',draw(1),
   [v,-v,2*v,-2*v].map(x=>(x>0?'失去':'得到')+Math.abs(x)+' mol電子'),'氧化數升高表示失去電子，降低表示得到電子。',`每個${s}原子的氧化數改變${Math.abs(a-b)}，共${v>0?'失去':'得到'}${Math.abs(v)} mol電子。`,
   u=>draw(u)+text(180,201,'電子轉移量 '+fmt(Math.abs(v)*u)+' mol',gold),`${n} mol ${s}從${fmt(a)}變為${fmt(b)}。`];
 },true);
 add('IV-1-G03','過錳酸鉀滴定的終點',i=>{
  const mode=Math.floor(i/4),order=[[0,1,2,3],[2,0,3,1],[1,3,0,2],[3,2,1,0]][i%4];
  const ask=['哪瓶剛達滴定終點？','哪瓶的粉紅色只短暫出現，尚未達終點？','哪瓶可判斷滴定液已明顯過量？'][mode];
  const target=[2,1,3][mode],a=order.indexOf(target),labels='甲乙丙丁';
  const colors=['無色','淡粉紅','深紫紅'],inks=['#dce9ec','#f2bfd1','#941866'];
  const observations=[[0,0],[1,0],[1,1],[2,2]];
  const draw=show=>text(180,20,'搖勻後的觀察紀錄',white,16)+join(4,k=>{
   const x=54+k*77,[start,end]=observations[order[k]];
   return (show&&a===k?box(x-3,29,74,190,gold,'none',6):'')+
    text(x+34,49,labels[k],show&&a===k?gold:white,16)+
    text(x+34,76,colors[start],white,15)+
    path(`M${x+23} 93v15l-19 45h60l-19-45V93`,white,2)+
    path(`M${x+15} 130h38l9 22h-56Z`,'none',0,'',inks[end])+
    text(x+34,185,colors[end],white,15);
  })+text(26,76,'立刻',grey,14)+text(26,184,'30秒',grey,14);
  const why=labels[a]+['首次出現的淡粉紅色維持了30秒。','先呈淡粉紅色，30秒內褪色，表示仍有草酸消耗過錳酸根。','持續呈深紫紅色，表示過錳酸根已明顯過量。'][mode];
  return ['用過錳酸鉀溶液滴定以硫酸酸化的草酸溶液，接近終點時保持溫熱，逐滴加入並搖勻。圖示四瓶各自的觀察，只考慮過錳酸根的顏色。'+ask,draw(false),range(4,k=>labels[(k+a)%4]),
   '以首次出現且持續30秒的淡粉紅色為終點。',why,()=>draw(true),
   order.map((rank,k)=>labels[k]+'由'+colors[observations[rank][0]]+'至30秒後'+colors[observations[rank][1]]).join('、')];
 });
 add('IV-3-G02','晶體堆積的配位數',i=>{
  const k=i%3,a=18+Math.floor(i/3)*3,n=[4,6,8][k];
  const draw=u=>dot(180,113,14,gold)+join(n,j=>{
   const t=j*2*Math.PI/n,x=180+3*a*Math.cos(t),y=113+3*a*Math.sin(t);
   return line(180,113,x,y,grey,1.5,j%2?'4 3':'')+dot(x,y,14,blue)+text(x,y+5,u*n>=j+1?j+1:'',bg,14);
  })+text(180,220,'中心原子的最近鄰投影示意圖',grey,14);
  return ['圖中畫出所有與中心原子距離最近的原子，實線和虛線皆表示相鄰。中心原子的配位數是多少？',draw(0),[n,...[4,6,8,12].filter(s=>s!==n)].map(String),
  '配位數為距離中心原子最近的相鄰原子數，不計中心本身。',`周圍有${n}個最近鄰，故配位數為${n}。`,draw,`投影中有${n}條線由中心連往不同原子。`];
 });
 add('IV-3-G03','金屬冶煉與還原劑用量',i=>{
  const [s,m]=[['Fe₂O₃',3],['Fe₃O₄',4],['CuO',1]][i%3],a=2+Math.floor(i/3);
  const draw=u=>text(180,30,s+'　'+a+' mol')+arrow(180,43,180,76)+box(72,80,216,52,grey,'#4a3420')+text(180,112,'以CO完全還原')+arrow(130,132,88,171)+arrow(230,132,274,171)+text(86,199,'金屬')+text(270,199,u?fmt(u*a*m)+' mol CO₂':'CO₂');
  return ['依圖中流程，若CO只轉變為CO₂，完全還原這批金屬氧化物至少消耗幾莫耳CO？',draw(0),numbers(a*m,a,'mol'),
  '每個CO分子接受一個氧原子，形成一個CO₂分子。',`每1 mol ${s}含${m} mol氧原子，${a} mol共需${a*m} mol CO。`,draw,`以CO還原${a} mol ${s}，產物為金屬與CO₂。`];
 },true);
 add('IV-3-G04','氣體收集方式',i=>{
  const heavy=i%2,dissolve=i%3===0,m=heavy?35+i:15+i;
  const data=[['假想氣體','空氣'],[m+' g/mol','29 g/mol'],['氣體對水的溶解度',dissolve?'易溶':'難溶']];
  const opts=['排水法','向上排空氣法','向下排空氣法','三者皆不可'],k=dissolve?heavy?1:2:0;
  return ['氣體不與水或空氣反應，圖中數值為平均莫耳質量。若優先避免混入空氣，且不能明顯溶損，最合適的集氣方法為何？',window.ChemVisual.columns('氣體'+(dissolve?'易溶':'難溶')+'於水　莫耳質量（g/mol）',['氣體','空氣'],[m,29]),range(4,j=>opts[(j+k)%4]),
   '難溶於水時可用排水法。易溶於水時，依密度差判斷排空氣方向。',dissolve?`氣體易溶於水，密度比空氣${heavy?'大':'小'}，故採${opts[k]}。`:'氣體難溶於水，排水法較能避免混入空氣。',
   u=>table(data,u<.5?2:1)+text(180,202,u>.7?opts[k]:'先比較水溶性',gold),data.flat().join('、')];
 });
 add('IV-3-G05','金屬置換的活性順序',i=>{
  const order=['甲乙丙','甲丙乙','乙甲丙','乙丙甲','丙甲乙','丙乙甲'][i%6],rev=i>=6;
  const data=[['金屬片','鹽溶液所含金屬','觀察'],...range(2,j=>[order[j+ +rev],order[j+1- +rev],rev?'無反應':'有金屬析出'])];
  return ['假設三種金屬均形成二價離子，忽略鈍化，各組條件相同，活性較大的金屬才可置換活性較小者。哪一個活性順序正確？',join(2,j=>window.ChemVisual.beaker(86+188*j,data[j+1][0]+'金屬片','含'+data[j+1][1]+'離子的溶液',80,box(-11,46,22,104,grey,'#55585d')+(rev?'':join(6,l=>dot(l%2?13:-13,105+8*l,5,gold)))+text(33,80,rev?'無析出':'析出',gold,14))),
  [order,order[1]+order[0]+order[2],order[0]+order[2]+order[1],order[2]+order[1]+order[0]].map(v=>[...v].join('＞')),
  '能從鹽溶液置換出另一金屬時，金屬片的活性較大。',`由兩次觀察可得${order[0]}比${order[1]}活潑，${order[1]}又比${order[2]}活潑。`,u=>table(data,u<.5?1:2),data.flat().join('、')];
 });
})();
