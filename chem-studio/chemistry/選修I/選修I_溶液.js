(()=>{
 const {add,white,blue,gold,green,red,grey,bg,fmt,range,join,text,box,dot,path,line,arrow,trace,group,portion,plot,bars,table,particles,choices,numbers}=window.ChemVisual;

 add('I-3-G08','理想溶液的蒸氣組成',i=>{
  const a=20+i*5,b=i%2?a*2:a/2,x=.2+.2*(i%4);
  const pa=a*x,pb=b*(1-x),ans=100*pa/(pa+pb);
  const draw=u=>text(180,23,'分壓（mmHg）')+bars(['甲','乙'],[pa,pb],Math.max(pa,pb),u);
  const data=[['成分','甲','乙'],['純液蒸氣壓',a,b],['液相莫耳分率',fmt(x),fmt(1-x)]];
  return ['定溫下，兩種揮發性液體形成理想溶液。蒸氣壓單位為mmHg。平衡時，蒸氣中甲的莫耳百分率約為多少？',text(180,22,'純液蒸氣壓（mmHg）')+text(79,63,'甲　'+a,blue,20)+text(280,63,'乙　'+b,gold,20)+
   box(32,90,x*296,60,'none',blue,0)+box(32+x*296,90,(1-x)*296,60,'none',gold,0)+text(32+x*148,126,fmt(x),bg,18)+text(328-(1-x)*148,126,fmt(1-x),bg,18)+text(180,182,'液相莫耳分率')+text(32+x*148,83,'甲',grey,14)+text(328-(1-x)*148,83,'乙',grey,14),numbers(Math.round(ans),10,'%').map((s,j)=>+s.split(' ')[0]>100?(Math.round(ans)-j*10)+' %':s),
  '各成分的分壓等於純液蒸氣壓乘以液相莫耳分率。',`甲、乙分壓各為${fmt(pa)}、${fmt(pb)} mmHg。甲的分壓除以總壓，約為${Math.round(ans)}%。`,
  draw,data.flat().join('、')];
 },true);
 add('I-3-G09','蒸氣壓與液相組成',i=>{
  const a=30+5*i,b=a*(i%2?2:.5),k=Math.max(a,b);
  const f=t=>.85*(a*t+b*(1-t))/k,lines=[f,t=>f(1-t),t=>.85*a*t/k,t=>.85*b*(1-t)/k];
  const data=[['物質','甲','乙'],['純液蒸氣壓',a,b]];
  return ['甲、乙形成理想溶液，圖中蒸氣壓單位為mmHg。橫軸為甲的莫耳分率（0至1），何者是總蒸氣壓圖？',window.ChemVisual.columns('純液蒸氣壓（mmHg）',['甲','乙'],[a,b]),
   choices([0,1,2,3],j=>plot(lines[j]),j=>[a>b?'兩端非零，往右上升':'兩端非零，往右下降',a>b?'兩端非零，往右下降':'兩端非零，往右上升','由零上升','下降至零'][j]),
   '總蒸氣壓是兩個分壓的和。',`左端為純乙的${b} mmHg，右端為純甲的${a} mmHg，兩點以直線相連。`,
   u=>group(22,9,plot(f,u)+trace(x=>[14+134*x,90-78*lines[2](x)],gold,u)+trace(x=>[14+134*x,90-78*lines[3](x)],green,u),2)+text(180,218,'甲的莫耳分率'),data.flat().join('、'),'藍線為總壓，黃線與綠線分別為甲與乙的分壓。'];
 });
 add('I-3-G10','滲透平衡時的液面',i=>{
  const n=2+i%4,m=n+((Math.floor(i/4))-1);
  function tube(k,u=1){
   const l=41+k*u,r=41-k*u;
   return box(8,l,69,93-l,'none','#24465a',0)+box(82,r,69,93-r,'none','#24465a',0)+path('M7 8V94H152V8')+line(80,8,80,94,'#bcaff3',4)+
    join(n,j=>dot(20+j%3*21,72+13*Math.floor(j/3),4,blue))+join(m,j=>dot(95+j%3*21,72+13*Math.floor(j/3),4,gold));
  }
  // 等截面管的高度差須小於兩側剛好等濃度時的差。
  const shift=Math.max(1,Math.floor(52/(m+n)*.8));
  const d=Math.sign(m-n)*shift,opts=[d,...[-shift,0,shift].filter(z=>z!==d)];
  return ['兩側開口、同溫，起初等體積、等壓。圓點代表等量的蔗糖，中央膜只允許水通過。液面差僅示意方向。哪張圖符合達平衡後的液面關係？',group(20,14,tube(0),2),
  [...choices(opts,k=>tube(k),k=>k===0?'兩側等高':k>0?'右側較高':'左側較高'),['兩側同時升高',tube(0).replaceAll('y="41"','y="27"').replaceAll('height="52"','height="66"')]],
  '水會淨流向溶質粒子濃度較高的一側，直到壓力差抵銷滲透效應。',`左、右各有${n}、${m}份蔗糖，故${d===0?'兩側液面仍然等高':d>0?'右側液面較高':'左側液面較高'}。`,
  u=>group(20,14,tube(d,u),2)+text(180,225,d===0?'沒有淨流動':d>0?'右側較高，平衡後無淨流動':'左側較高，平衡後無淨流動',gold,15),`兩側起初等高，左${n}份、右${m}份蔗糖。`];
 });
 add('I-3-G11','結晶後的母液組成',i=>{
  const s=10+5*i,w=50*(i%3+1),n=s*w/100,more=5*(i%4+1);
  const data=[['水量（g）','溶質總量（g）'],[w,fmt(n+more)],['溫度（°C）','溶解度（g／100 g水）'],[20,s]];
  return ['依圖配製溶液，20 °C達平衡後濾去未溶固體，忽略水分損失。所得濾液的重量百分濃度約為多少？',window.ChemVisual.beaker(180,'水量 '+w+' g','20 °C時每100 g水可溶解'+s+' g',95,join(16,j=>dot(-39+j%8*11,153+10*Math.floor(j/8),4,white))+text(0,123,fmt(n+more)+' g',gold,18)+text(0,97,'加入溶質')),numbers(Math.round(s*100/(100+s)),4,'%'),
   '濾液為飽和溶液，未溶固體不計入溶液質量。',`${w} g水可溶解${n} g溶質，故濃度為${n} ÷ ${w+n} × 100% ≈ ${Math.round(s*100/(100+s))}%。`,
   u=>text(180,23,'溶質質量（g）')+bars(['留在濾液','濾出固體'],[n+more*(1-u),more*u],n+more),data.flat().join('、')];
 },true);
 add('I-3-G12','沸點與溶質粒子總量',i=>{
  const a=2+i%4,w=[250,500,500,250][i%4],z=[500,250,500,250][i%4];
  const b=2*a*z/w+Math.floor(i/4)-1;
  const data=[['溶液','甲','乙'],['溶質','NaCl','蔗糖'],['溶質（mmol）',a,b],['水量（g）',w,z]];
  const left=2*a*1000/w,right=b*1000/z,d=Math.sign(left-right);
  const opts=['乙較高','兩者相同','甲較高','無法判斷'];
  return ['同一外壓下，兩杯理想稀水溶液的沸點何者較高？假設NaCl完全解離，兩種溶質均不揮發。',table(data),range(4,j=>opts[(1+d+j)%4]),
  '比較每公斤水中溶質粒子的莫耳數。',`甲為 2 × ${a} ÷ ${w/1000}＝${left} mmol/kg，乙為 ${b} ÷ ${z/1000}＝${right} mmol/kg，故${opts[1+d]}。`,
  ()=>text(180,22,'每公斤水的溶質粒子量（mmol）')+bars(['甲','乙'],[left,right],Math.max(left,right)),data.flat().join('、')];
 });
 add('I-3-G13','分次萃取後的剩餘量',i=>{
  const n=2+i%2,k=[1,2,3,2,1,2][Math.floor(i/2)],w=40,v=[20,40,80][Math.floor(i/2)%3],top=(i+Math.floor(i/2))%2===0;
  const ratio=1+k*v/w,answer=(i%3+2)*(ratio%1?2**n:1),a=answer*ratio**n;
  const remaining=range(n+1,j=>a/ratio**j);
  const data=[['水層體積','每次有機溶劑'],[w+' mL',v+' mL'],['原溶質質量','分配係數'],[a+' mg',k]];
  // 直筒型分液漏斗。中間兩色區塊共用同一分界，標出每次用量。
  const Y=65+91*(top?v:w)/(w+v);
  const layer=(isOrg,y1,y2)=>{
    const y=(y1+y2)/2,c=isOrg?gold:blue;
    return box(132,y1,96,y2-y1,'none',isOrg?'#594529':'#23465a',0)+
      text(180,y+5,isOrg?'有機層':'水層',c,16)+line(isOrg?231:129,y,isOrg?250:110,y,c,1.5)+text(isOrg?289:70,y+6,(isOrg?v:w)+' mL',c,17);
  };
  const vessel=layer(top,65,Y)+layer(!top,Y,146)+path('M132 146L176 162V169H184V162L228 146Z','none',1,'',top?'#23465a':'#594529')+line(132,Y,228,Y,white,1)+
    path('M164 32V43L131 58V146L175 162V195M196 32V43L229 58V146L185 162V195')+
    box(160,30,40,10,grey,'#555b61',2)+box(159,169,42,9,white,'#555b61',2);
  return [`用圖示體積的新鮮有機溶劑萃取${n}次，兩溶劑互不相溶。每次分層後保留水層，移去有機層。分配係數為平衡時有機層濃度除以水層濃度，忽略體積變化。最後水層剩幾毫克溶質？`,
    text(180,20,'分配係數　'+k)+vessel+text(180,218,'原溶質質量 '+a+' mg'),numbers(answer,1,'mg',1),
    '每次水層保留比例＝水層體積 ÷（水層體積 ＋ 分配係數 × 有機層體積）。',
    `每次保留 ${w} ÷（${w} ＋ ${k} × ${v}）的溶質，水層依序剩下 ${remaining.slice(1).join('、')} mg。`,
    ()=>table([['次數','水層（mg）','累計萃出（mg）'],...remaining.map((x,j)=>[j,x,a-x])],n+1),data.flat().join('、')+(top?'，有機層在上。':'，有機層在下。')];
 },true);

})();
