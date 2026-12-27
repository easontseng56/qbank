(()=>{
 const {add,white,blue,gold,green,red,grey,bg,fmt,range,join,text,box,dot,path,line,arrow,trace,group,portion,plot,bars,table,particles,choices,numbers}=window.ChemVisual;

 function profile(a,b,h,u=1,c=blue){
  return line(10,9,10,91)+line(10,91,153,91)+trace(t=>[10+t*140,91-(t<.5?a+(h-a)*Math.sin(t*Math.PI)**2:b+(h-b)*Math.sin(t*Math.PI)**2)],c,u)
 }
 add('I-1-G03','催化劑與反應途徑',i=>{
  const a=i%2?43-Math.floor(i/2):12+2*i,b=i%2?12+2*(i-1):43-i/2,h=80,k=60;
  const values=[[a,b,k],[a,b,h],[a,6,k],[b,a,k]];
  const draw=u=>group(22,8,profile(a,b,h)+profile(a,b,k,u,gold),2)+text(42,24,'焓')+text(283,215,'反應進程');
  return ['在相同條件下加入催化劑。哪一圖可能是新的反應途徑？各圖縱軸刻度相同，橫軸為反應進程。',draw(0),
   choices(values,v=>profile(...v),v=>['峰值降低，'+(a>b?'終點低於起點':'終點高於起點'),'曲線不變','終點降到最低','峰值降低，'+(a>b?'終點高於起點':'終點低於起點')][values.indexOf(v)]),
   '催化劑提供活化能較低的途徑，不改變反應焓。',`本圖為${a>b?'放熱':'吸熱'}反應。保持兩端高度不變，只降低圖中的能障。`,
   draw,`起點相對高度為${a}，峰值80，終點${b}。`];
 });
 for(const rev of [false,true])add(rev?'I-1-G04':'I-1-G05',rev?'逆反應的活化能':'能量圖與反應熱',i=>{
  const a=i%2?43-Math.floor(i/2):12+2*i,b=i%2?12+2*(i-1):43-i/2,h=72+i%3*4,v=rev?h-b:b-a;
  const draw=u=>group(23,9,profile(a,b,h),2)+text(66,24,'相對焓（kJ）')+text(54,181-2*a,a)+text(305,181-2*b,b)+text(188,177-2*h,h)+text(289,218,'反應進程')+
    (u?line(43,191-2*a,236,191-2*a,grey,1,"4 4")+line(236,191-2*b,323,191-2*b,grey,1,"4 4")+(rev?line(183,191-2*h,236,191-2*h,grey,1,"4 4"):"")+arrow(236,191-2*(rev?b:a),236,191-2*((rev?b:a)+v*u)): '');
  return [rev?'以圖示能量為準，逆反應的活化能為何？':'反應由左向右進行，依圖示計量，反應焓為何？',draw(0),
  [v,rev?h-a:-v,rev?h:h-a,rev?Math.abs(b-a):h-b].map(x=>fmt(x)+' kJ'),
  rev?'逆反應從原生成物的能階爬升至峰頂。':'反應焓等於生成物的焓減去反應物的焓。',
  `${rev?h:b} − ${rev?b:a}＝${fmt(v)} kJ。`,draw,`起點${a}、峰頂${h}、終點${b} kJ。`];
 },true);
 add('I-1-G06','鍵能與反應焓',i=>{
  const a=200+i*10,b=300+i*5,c=239+i*10,v=a+b-2*c;
  const data=[['鍵','X—X','Y—Y','X—Y'],['鍵能',a,b,c]];
  return ['假想氣相反應X₂ ＋ Y₂ → 2XY。圖中鍵能單位為kJ/mol，消耗1 mol X₂時的反應焓為何？',text(180,25,'鍵能（kJ/mol）')+join(3,j=>{
     const x=66+114*j;
     return line(x-24,100,x+24,100,white,4)+join(2,k=>{const s=['XX','YY','XY'][j][k];return dot(x-27+54*k,100,20,s==='X'?blue:gold)+text(x-27+54*k,107,s,bg,18)})+text(x,162,[a,b,c][j],green,20);
   }),
  [v,-v,a+b-c,c-a-b].map(x=>fmt(x)+' kJ'),'斷鍵吸熱，成鍵放熱。',
  `斷裂各1 mol X—X與Y—Y，形成2 mol X—Y，反應焓為${a} ＋ ${b} − 2 × ${c}＝${fmt(v)} kJ。`,
  u=>text(180,24,'能量（kJ）')+bars(['斷鍵吸收','成鍵放出'],[(a+b)*portion(u,0,.5),2*c*portion(u,.5)],Math.max(a+b,2*c)),data.flat().join('、')];
 },true);
 add('I-1-G07','熱量計與能量守恆',i=>{
  const m=50+10*i,t=2+i%4,cool=i%3===1||i%3===2&&i%2===0,change=cool?-t:t,verb=cool?'放出':'吸收',c=20+10*(i%3),v=(m*4+c)*t;
  const data=[['溶液質量',m+' g'],['溶液比熱','4 J/(g·°C)'],['量熱器熱容量',c+' J/°C'],['起始溫度','20 °C'],['終溫',(20+change)+' °C']];
  return [`反應在絕熱量熱器中進行，溶液與量熱器起初同溫。反應共${cool?'吸收':'放出'}多少熱量？`,text(180,21,`溶液${m} g　比熱4 J/(g·°C)`)+join(2,j=>{
    const x=90+180*j,h=56+j*change*9;
    return box(x-56,101,112,76,white,'#24465a')+box(x-63,94,126,11,grey,'#414c55')+box(x-6,34,12,117,white,bg)+line(x,148,x,148-h,red,6)+dot(x,150,7,red)+text(x+35,73,(20+j*change)+' °C',gold)+text(x,197,j?'反應後':'反應前');
   })+text(180,220,`量熱器熱容量${c} J/°C`,grey),[v,m*4*t,c*t,v*2].map(x=>x+' J'),
  '反應與量熱器、溶液交換的熱量大小相等，方向相反。',`${cool?'降':'升'}溫${t} °C，溶液${verb}${4*m*t} J，量熱器${verb}${c*t} J，反應共${cool?'吸收':'放出'}${v} J。`,
  u=>text(180,24,verb+'熱量（J）')+bars(['溶液','量熱器'],[4*m*t,c*t],4*m*t,u),data.flat().join('、')];
 },true);


 add('I-1-T01','實驗推理｜量熱器的散熱誤差',i=>{
  const m=50+10*(i%3),dt=3+Math.floor(i/3),loss=1+i%2;
  return [`在放熱反應中，${m} g溶液實際應升溫${dt} °C，但因散熱少升了${loss} °C。溶液比熱為4 J/(g·°C)，忽略容器吸熱，據此算出的放熱量少了多少焦耳？`,null,numbers(m*4*loss,40,'J'),
   '熱量差與溫升的測量誤差成正比。',`少計的熱量為${m} × 4 × ${loss}＝${m*4*loss} J。`,
   u=>text(180,24,'溫升（°C）')+bars(['無散熱','實測'],[dt,dt-loss],dt,u)];
 },true);
})();
