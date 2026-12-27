(()=>{
 const {add,white,blue,gold,green,red,grey,bg,fmt,range,join,text,box,dot,path,line,arrow,trace,group,portion,plot,bars,table,particles,choices,numbers}=window.ChemVisual;

 add('I-2-G03','開口式水銀壓力計',i=>{
  const p=740+5*(i%4),h=10+5*Math.floor(i/2),d=i%2?h:-h;
  function draw(u){
   const a=120+d*u,b=120-d*u;
   return text(87,26,'待測氣體')+text(259,26,`大氣壓${p} mmHg`)+path('M82 40V170Q82 210 123 210H225Q270 210 270 170V40M108 40V170Q108 184 123 184H225Q244 184 244 170V40')+
   path(`M95 ${a}V170Q95 197 123 197H225Q257 197 257 170V${b}`,blue,22).replace('round','butt')+
   line(93,a,257,a,grey,1,'4 4')+line(93,b,257,b,grey,1,'4 4')+text(175,126,fmt(h*u)+' mm',gold);
  }
  return ['忽略毛細現象，兩側水銀面靜止時，待測氣體的壓力為何？',draw(1),[p+d,p-d,p,p+2*d].map(v=>v+' mmHg'),
  '同一水平面上相連的靜止水銀壓力相等。',`氣體側液面較${d>0?'低':'高'}，氣壓比大氣壓${d>0?'高':'低'}${h} mmHg，為${p+d} mmHg。`,
  draw,`大氣壓${p} mmHg，氣體側水銀面較${d>0?'低':'高'}${h} mm。`,'從等高位置觀察兩側液面差。'];
 },true);
 add('I-2-G04','氣體狀態圖的轉換',i=>{
  const j=i%3,k=2+Math.floor(i/3);
  const fs=[t=>.83/(1+(k-1)*t),t=>.83*(1+(k-1)*t)/k,()=>.65,t=>.83*((1+(k-1)*t)/k)**2];
  const names=['反比曲線','正比直線','水平線','平方曲線'];
  const show=u=>group(16,7,plot([()=>.65,t=>.83*((1+(k-1)*t)/k)**2,fs[1]][j],u),2)+text(75,24,'T（K）')+text(172,217,'V（L）')+text(42,211,1)+text(312,211,k);
  return ['定量理想氣體由1 L膨脹至右端體積。圖中的絕對溫度可能固定、與體積成正比或與體積平方成正比。哪一圖表示同區間的壓力與體積關係？',show(1),
  choices(range(4,n=>(n+j)%4),n=>plot(fs[n]),n=>names[n]),'P與絕對溫度成正比，與體積成反比。',
  `圖中T${['不變','與V的平方成正比','與V成正比'][j]}，因此P與V的關係是${names[j]}。`,
  ()=>join(2,z=>group(8+176*z,50,plot(z?fs[j]:[()=>.65,fs[3],fs[1]][j],1,z?gold:blue))+text(87+176*z,31,z?'相對壓力':'相對溫度',z?gold:blue)+text(22+176*z,162,'1',grey,14)+text(154+176*z,162,k,grey,14)+text(88+176*z,186,'體積（L）',grey,14))+text(180,218,'定量理想氣體　PV ＝ nRT',white,16),`體積從1增至${k} L，T${['固定','與體積平方成正比','與體積成正比'][j]}。`];
 });
 add('I-2-G05','活塞與分子速率分布',i=>{
  const t=200+50*(i%4),k=[.5,1,2][Math.floor(i/4)],end=t*k;
  const curve=(r,u=1,c=blue)=>trace(x=>[12+140*x,91-50*(4*x)**2*Math.exp(1-(4*x)**2/r)/r**1.5],c,u);
  const state=(n,u=1)=>line(12,10,12,91)+line(12,91,155,91)+curve(1)+curve([.5,1,2,1.5][n],u,gold);
  const names=['峰值向左且升高','曲線重合','峰值向右且降低','峰值略向右且略降低'];
  const j=Math.floor(i/4),opts=[0,1,2,3];
  const body=join(2,l=>{const x=32+l*181,y=50+l*45;return text(x+55,28,(l?end:t)+' K')+path(`M${x} 40V185H${x+110}V40`)+line(x,y,x+110,y,grey,7)+join(8,z=>dot(x+15+26*(z%4),y+24+32*Math.floor(z/4),5,blue))})+arrow(150,128,202,128);
  return ['同一份理想氣體壓縮前後均達熱平衡。橫軸為分子速率，縱軸為機率密度。藍線為原分布，哪一張黃線符合壓縮後的分布？',body,
  choices(opts.sort((a,b)=>(b===j)-(a===j)),n=>n===3?line(12,10,12,91)+line(12,91,155,91)+curve(1)+trace(x=>[12+140*x,91-36*(4*x)**2*Math.exp(1-(4*x)**2)],gold):state(n),n=>n===3?'峰位不變，峰值降低':names[n]),
  '同一種理想氣體的分子速率分布取決於絕對溫度。',`溫度由${t} K變成${end} K，${names[j]}。`,
  u=>group(24,19,line(12,10,12,91)+line(12,91,155,91)+curve(1)+curve(1+(k-1)*u,1,gold),2)+text(180,24,fmt(t+(end-t)*u)+' K')+text(300,221,'速率')+text(140,221,k===1?'溫度相同，分布重合':'兩曲線下面積相等',grey,15),`壓縮前為${t} K，後為${end} K。`];
 });
 add('I-2-G06','氣體逸散速率',i=>{
  const m=[2,4,16,20][i%4],r=2+Math.floor(i/4),flip=i%2,vals=flip?[m*r*r,m]:[m,m*r*r];
  const data=[['假想氣體','甲','乙'],['莫耳質量（g/mol）',...vals]];
  return ['同溫同壓下，甲、乙分別由相同小孔向真空逸散，初始莫耳逸散速率甲：乙為何？',text(180,22,'莫耳質量（g/mol）')+join(2,j=>{
    const x=28+j*176;
    return group(x,0,path('M55 70H0V175H128V70H73')+join(8,k=>dot(18+k%4*30,102+44*Math.floor(k/4),7,j?gold:blue))+dot(64,50,6,j?gold:blue)+text(64,207,(j?'乙　':'甲　')+vals[j]));
   }),[flip?'1：'+r:r+'：1',flip?r+'：1':'1：'+r,'1：1',r*r+'：1'],
   '氣體逸散速率與莫耳質量的平方根成反比。',`兩者莫耳質量相差${r*r}倍，較輕的${flip?'乙':'甲'}逸散速率為另一氣體的${r}倍。`,
   u=>text(180,24,'極短時間內的相對逸散量')+bars(['甲','乙'],flip?[1,r]:[r,1],r,u),data.flat().join('、')];
 },true);
 add('I-2-G07','器壁碰撞頻率',i=>{
  const a=2+i%4,k=[.5,1,2][Math.floor(i/4)],data=[['狀態','甲','乙'],['體積（L）',a,a*k],['溫度（K）',300,300]];
  const dir=k<1?'增加':k>1?'減少':'不變';
  return ['定量理想氣體在兩個狀態下均勻分布。由甲變為乙後，單位時間內撞擊單位面積器壁的分子數如何改變？',text(180,20,'兩個狀態均為300 K')+join(2,j=>{
    const v=j?a*k:a,h=144*v/Math.max(a,a*k),x=27+j*181;
    return group(x,0,path('M0 31V180H124V31')+line(2,180-h,122,180-h,grey,6)+line(62,180-h,62,28,grey,5)+
    join(8,l=>dot(18+l%4*29,180-h*(.25+.45*Math.floor(l/4)),5,blue))+text(62,207,(j?'乙　':'甲　')+v+' L',gold));
   }),[dir,...['增加','減少','不變','無法判斷'].filter(x=>x!==dir)],
  '同溫下平均速率不變，單位面積的碰撞頻率與分子數密度成正比。',`體積變為${k}倍，分子數密度變為${1/k}倍，故碰撞頻率${dir}。`,
  u=>text(180,24,'單位面積累計碰撞次數的相對值')+bars(['甲','乙'],[1,1/k],2,u),data.flat().join('、')];
 });
 add('I-2-G08','隔板抽離後的分壓',i=>{
  const a=1+i%3,b=4-a,p=2+Math.floor(i/3),target=i%2?'乙':'甲',v=i%2?b:a;
  const count=a*p+b;
  function draw(u){
   // 同溫時各色點數與初始 PV 成正比，每點代表相同莫耳數。
   const chamber=box(20,62,320,122);
   if(!u)return chamber+line(20+a*80,62,20+a*80,184)+text(20+a*40,42,'甲 '+a+' L',blue)+text(180+a*40,42,'乙 '+b+' L',gold)+
    join(a,j=>join(p,k=>dot(60+j*80,62+122*(k+.5)/p,6,blue)))+join(b,j=>dot(60+(a+j)*80,123,6,gold))+
    text(180,212,'甲原壓力'+p+' atm，乙原壓力1 atm');
   const cols=Math.ceil(count/2);
   return chamber+text(180,36,'混合後可用體積皆為 4 L')+
    join(count,j=>dot(20+320*((j%cols)+.5)/(j<cols?cols:count-cols),j<cols?99:148,6,Math.floor((j+.5)*b/count)!==Math.floor((j-.5)*b/count)?gold:blue))+
    text(100,213,'甲 '+a*p+' 份',blue,16)+text(260,213,'乙 '+b+' 份',gold,16);
  }
  const result=(i%2?1:p)*v/4;
  return [`兩種理想氣體不反應。定溫抽離隔板，混合均勻後${target}的分壓是多少？`,draw(0),numbers(result,.25,'atm'),'各氣體的莫耳數和溫度不變，分壓與可用體積成反比。',
   `${target}可用體積由${v} L變成4 L，分壓為${i%2?1:p} × ${v} ÷ 4＝${result} atm。`,draw,`甲${a} L、${p} atm，乙${b} L、1 atm。`,'每個圓點代表相同莫耳數。'];
 },true);
 add('I-2-G09','氣體擴散相遇位置',i=>{
  const m=2+i%3,r=2+Math.floor(i/2)%2,L=(r+1)*(10+i),flip=i%2===0,vals=flip?[m,m*r*r]:[m*r*r,m];
  const x=L*(flip?r:1)/(1+r);
  function draw(u){return text(180,33,'假想氣體的莫耳質量（g/mol）')+text(57,78,'甲 '+vals[0],blue)+text(300,78,'乙 '+vals[1],gold)+box(23,92,314,47)+box(24,94,312*x/L*u,43,'none','#24465a')+box(336-312*(1-x/L)*u,94,312*(1-x/L)*u,43,'none','#68482a')+text(180,173,`管長${L} cm`)}
  return ['兩端同時釋出甲、乙。假設擴散前緣的速率與莫耳質量平方根成反比，兩前緣相遇處離甲端多遠？',draw(0),numbers(x,5,'cm'),'相同時間內，前進距離比等於速率比。',
  `甲、乙前進距離比為${flip?r+'：1':'1：'+r}，相加為${L} cm，甲前進${x} cm。`,
  draw,`甲、乙的莫耳質量依序為${vals.join('、')} g/mol，管長${L} cm。`];
 },true);


 add('I-2-G10','排水集氣與蒸氣壓校正',i=>{
  const pressure=735+5*i,t=[20,25,30][i%3],v=[17.5,23.8,31.8][i%3];
  const d=[0,-5,10,5,0,-10,-5,10,0,0,-10,5][i],y=130+3*d,h=Math.abs(d)*13.6;
  const wet=pressure+d,total=wet-v,level=d<0?'高於':d>0?'低於':'等高';
  const draw=u=>box(28,130,85,74,'none','#24465a',0)+box(247,130,85,74,'none','#24465a',0)+box(113,y,134,204-y,'none','#24465a',0)+
   path('M27 91V205H333V91M113 178V44H247V178')+line(27,130,113,130,blue)+line(247,130,333,130,blue)+line(113,y,247,y,blue)+
   text(180,25,'大氣壓 '+pressure+' mmHg')+text(180,66,'氣體 X ＋ 水蒸氣',white,15)+text(180,89,u?'總壓 '+wet+' mmHg':t+' °C',gold,15)+
   (d?line(247,y,326,y,grey,1,'4 4')+line(257,y,257,130,gold,2)+text(291,Math.min(y,130)-9,h+' mm',gold,15):text(290,117,'等高',gold,15))+
   text(180,199,'水的飽和蒸氣壓 '+v+' mmHg',white,16);
  const rule=d?'水面較低的一側壓力較大，先校正水柱壓差，再扣除水蒸氣分壓。':'水面等高時，管內總壓等於大氣壓。';
  const steps=d?'水柱壓差相當於 '+h+' ÷ 13.6＝'+Math.abs(d)+' mmHg。管內水面較'+(d<0?'高':'低')+'，總壓為 '+pressure+(d<0?' − ':' ＋ ')+Math.abs(d)+'＝'+wet+' mmHg。':'';
  return ['排水集氣後水面靜止，管內水蒸氣已飽和。氣體 X 不溶於水且不與水反應。'+(d?'取水銀密度為水的13.6倍，忽略毛細現象。':'')+'X 的分壓是多少？',draw(0),
   [total,wet,d?pressure-d-v:pressure+v,d?pressure-v:pressure-2*v].map(x=>fmt(x)+' mmHg'),
   rule,steps+'X 的分壓為 '+wet+' − '+v+'＝'+fmt(total)+' mmHg。',
   ()=>draw(1), '大氣壓'+pressure+' mmHg，飽和蒸氣壓'+v+' mmHg，'+(d?'管內水面'+level+'外側'+h+' mm。':'水面等高。')];
 },true);
})();
