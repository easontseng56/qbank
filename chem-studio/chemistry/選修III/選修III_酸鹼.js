(()=>{
 const {add,white,blue,gold,green,red,grey,bg,fmt,range,join,text,box,dot,path,line,arrow,trace,group,portion,plot,bars,table,particles,choices,numbers}=window.ChemVisual;

 // 解電荷平衡式求一元弱酸滴定曲線。t 為加入的鹼量除以當量。
 function ph(t,pka){
  let lo=0,hi=14;
  for(let n=0;n<48;n++){
   const p=(lo+hi)/2,h=10**-p,c=.1/(1+t);
   if(h+c*t>1e-14/h+c/(1+10**(pka-p)))lo=p;else hi=p;
  }
  return (lo+hi)/2;
 }
 function titrate(pka,equiv,t,u=1){
  const y=x=>188-11*ph(x,pka),p=t*u;
  return line(35,24,35,188)+line(35,188,340,188)+text(22,16,'pH')+
   join(3,j=>text(18,193-j*77,j*7,grey,14))+line(35,111,335,111,grey,1,'4 4')+
   trace(x=>[35+x*296,y(1.48*x)],blue,1,2.8,296)+
   line(235,25,235,188,grey,1,'3 3')+text(235,208,equiv)+text(310,208,'mL')+
   dot(35+200*p,y(p),5)+text(180,19,`P　滴入${fmt(p*equiv)} mL`,gold);
 }
 const spec=([a,b,c,d])=>particles([a,b,c,d],['HA','A⁻','Na⁺','OH⁻'],4);
 const labels=([a,b,c,d])=>`HA、A⁻、Na⁺、OH⁻依序有${a}、${b}、${c}、${d}份`;
 add('III-3-G03','滴定曲線與粒子圖',i=>{
  const k=i%6,e=20+20*Math.floor(i/6),pka=4+i%3;
  const state=n=>[Math.max(0,4-n),Math.min(n,4),n,Math.max(0,n-4)];
  const options=[k,(k+1)%6,(k+3)%6,(k+5)%6].map(state);
  return ['25 °C時以0.10 M NaOH滴定等濃度的一元弱酸HA。垂直虛線標示當量體積。忽略微量解離與水解，每個符號代表相同莫耳數。哪張圖符合P點？',
   titrate(pka,e,k/4),choices(options,spec,labels),'每加入1份OH⁻，可將1份HA轉變為A⁻，同時帶入1份Na⁺。',
   `當量體積為${e} mL，將起初的HA視為4份，加入的NaOH為${k}份。${labels(state(k))}。`,
   u=>{
    const n=Math.round(u*k),v=state(n);
    return text(180,22,`NaOH　${n}份（${e*n/4} mL）`,gold)+group(6,38,spec(v),1.14)+
     group(188,43,line(5,105,155,105)+line(5,10,5,105)+line(105,10,105,105,grey,1,'3 3')+
      trace(x=>[5+x*145,105-6.5*ph(x*1.45,pka)],blue,1,2.4,145)+dot(5+n*25,105-6.5*ph(n/4,pka))+
      text(24,15,'pH',grey,14)+text(106,123,'當量點',grey,14))+
      text(180,192,`HA剩${v[0]}份，形成${v[1]}份A⁻`)+text(180,216,`Na⁺有${v[2]}份，過量OH⁻有${v[3]}份`,blue);
   },
   `當量體積${e} mL，P點滴入${e*k/4} mL。`];
 });
 add('III-3-G04','緩衝溶液的粒子變化',i=>{
  const a=4+i%3,b=9-a,acid=i%2===0,n=1+Math.floor(i/4),d=acid?n:-n;
  const draw=x=>particles([x,9-x],['HA','A⁻'],4);
  const possible=[a+d,a,a-d,...range(9,k=>k)].filter((x,j,z)=>x>=0&&x<=9&&z.indexOf(x)===j).slice(0,4);
  return [`圖中只畫出緩衝溶液的HA與A⁻。加入${n}份${acid?'H⁺':'OH⁻'}，忽略後續微量解離與水解。哪一圖符合反應結果？`,group(20,12,draw(a),2),
   choices(possible,draw,x=>`HA有${x}份，A⁻有${9-x}份`),'加入強酸時A⁻接受質子，加入強鹼時HA提供質子。',
   `${n}份${acid?'A⁻轉為HA':'HA轉為A⁻'}，因此HA有${a+d}份，A⁻有${b-d}份。`,
   ()=>table([['份數','HA','A⁻'],['起初',a,b],['變化',fmt(d),fmt(-d)],['反應後',a+d,b-d]],3),`HA有${a}份，A⁻有${b}份。`];
 });
 add('III-3-G05','指示劑與滴定終點',i=>{
  const a=3+i%4,j=i%4,h=2+Math.floor(i/4);
  const spans=[[a+.5,a+h-.5],[a-2,a-.5],[a+h+.5,a+h+2],[a-1,a+h+1]];
  function draw(u){return text(180,22,'色帶為變色範圍，框內為pH急遽變化區')+box(40+a*21,34,h*21,146,gold,'#493821')+join(4,k=>{
   const [x,y]=spans[(k+j)%4];
   return text(19,60+k*34,'甲乙丙丁'[k])+line(40+21*x,55+k*34,40+21*y,55+k*34,blue,8);
  })+line(40,192,334,192)+join(8,k=>text(40+42*k,215,k*2))+text(22,195,'pH',grey,14)+(u==null?'':line(40+294*u,36,40+294*u,179,white))}
  const name='甲乙丙丁'[(4-j)%4];
  return ['若要求指示劑的整段變色範圍都落在滴定曲線的pH急遽變化區內，應選哪一種？',draw(),[name,...[...'甲乙丙丁'].filter(x=>x!==name)],
   '比較每段變色範圍的兩端與急遽變化區的上下限。',`只有${name}的變色範圍完全落在pH ${a}至${a+h}之間。`,
   u=>draw(u)+box(34,39+34*((4-j)%4),306,31,green),`pH急變區為${a}至${a+h}。`+range(4,k=>'甲乙丙丁'[k]+spans[(k+j)%4].join('至')).join('。')];
 });
 add('III-3-G06','酸鹼物種分布',i=>{
  const pka=3+i%6,x=pka+(i<6?-1:1);
  const draw=u=>line(31,34,31,185)+line(31,185,331,185)+text(73,22,'所占比例')+
   join(2,j=>trace(t=>[31+300*t,185-150/(1+10**((t*12-pka)*(j?-1:1)))],j?gold:blue,u))+
   text(52,65,'HA',blue)+text(308,65,'A⁻',gold)+line(31+25*x,30,31+25*x,185,white,1.5,'4 3')+
   text(31+25*x,207,x)+text(322,209,'pH')+text(29+25*pka,103,'½',white,14);
  return ['一元弱酸HA的兩條曲線表示各物種所占比例。虛線處哪一種物種占一半以上？',draw(1),[x<pka?'HA':'A⁻',x<pka?'A⁻':'HA','兩者各半','無法判斷'],
  '兩條曲線交點處，兩物種各占一半。',`pH為${x}時位於交點${x<pka?'左':'右'}側，${x<pka?'HA':'A⁻'}的曲線較高。`,
  ()=>draw(1)+line(31,110,331,110,grey,1,'4 5')+join(2,j=>dot(31+25*x,185-150/(1+10**(j?1:-1)),5,j?grey:green)),`HA比例隨pH提高而減少，與A⁻交於pH ${pka}，虛線為pH ${x}。`];
 });
 add('III-3-G07','當量點與酸鹼強弱',i=>{
  const acid=i%2===0,strong=i%4>=2,pka=4+i%3,e=20+10*Math.floor(i/4);
  const value=r=>{
   const excess=.1*(1-r)/(1+r);
   const p=strong?(r<=1?0:14)+(r<=1?-1:1)*Math.log10((Math.abs(excess)+Math.sqrt(excess**2+4e-14))/2):ph(r,pka);
   return acid?p:14-p;
  };
  const location=strong?'等於':acid?'高於':'低於',sample=(strong?'強':'弱')+(acid?'酸':'鹼');
  const draw=show=>line(36,28,36,190)+line(36,190,332,190)+text(20,18,'pH')+line(36,113,332,113,grey,1,'3 4')+text(18,118,7)+
   trace(x=>[36+290*x,190-11*value(1.45*x)],blue,1,3,290)+line(236,30,236,190,grey,1,'3 4')+
   dot(236,190-11*value(1),5,gold)+text(236,211,e)+text(309,211,'mL')+
   (show?text(123,24,'當量點 pH '+location+' 7',gold,16):'');
  return ['25 °C時，用一元強酸或一元強鹼滴定未知的一元酸或一元鹼。圓點為當量點，忽略活度修正。原燒杯中裝的是哪一類溶液？',draw(false),[sample,...['弱酸','弱鹼','強酸','強鹼'].filter(x=>x!==sample)],
  '由起始pH判斷酸鹼性，再比較當量點的pH和7。',`起初呈${acid?'酸':'鹼'}性，當量點pH${location}7。`+(strong?'強酸與強鹼恰好中和，所生成的鹽不明顯水解。':acid?'弱酸的共軛鹼水解，使溶液呈鹼性。':'弱鹼的共軛酸水解，使溶液呈酸性。'),
  ()=>draw(true),`曲線${acid?'上升':'下降'}，當量體積為${e} mL，當量點pH${location}7。`];
 });
 add('III-3-G08','滴定器材殘水的影響',i=>{
  const k=i%3,c=[.1,.2,.15,.05][Math.floor(i/3)],a=[10,20,25,50][(Math.floor(i/3)+k)%4];
  const vessel=['滴定管','燒杯','移液管'][k],effect=['偏高','相同','偏低'][k];
  const why=['滴定管中的水稀釋NaOH，達當量點需較大體積。以原標示濃度計算會高估酸濃度。','燒杯中的水只稀釋酸液，酸的莫耳數不變，滴定用量相同。','移液管中的水使量取的酸液變稀。同一刻度體積中酸的莫耳數較少，耗用鹼液較少，低估原酸濃度。'][k];
  const data=[['使用前','甲','乙'],...['移液管','燒杯','滴定管'].map(s=>[s,'正確處理',s===vessel?'殘留清水':'正確處理'])];
  return [`兩組用容量為${a} mL的移液管從同一瓶鹽酸取樣，移入燒杯，以標示濃度${fmt(c)} M的NaOH滴定至當量點。殘水在讀取刻度前已與管內液體混勻。均按標示濃度計算，乙求得的原鹽酸濃度相較於甲如何？`,
   table(data),[effect,...['偏高','偏低','相同','無法判斷'].filter(x=>x!==effect)],'當量時酸與鹼的莫耳數相同，兩組以相同的取樣體積計算。',why,
   ()=>table([['比較','甲','乙'],['酸莫耳數','基準',k===2?'減少':'相同'],['鹼液濃度','原值',k===0?'降低':'不變'],['鹼液用量','基準',['較大','相同','較小'][k]],['計算結果','正確',effect]],4),`甲器材處理正確，乙的${vessel}殘留清水。`];
 });

 add('III-3-G09','比較兩條滴定曲線',i=>{
  const e=10+5*(i%4),pka=4+Math.floor(i/4),flip=i%2;
  const acid=(t,weak)=>weak?ph(t,pka):14-ph(t,pka);
  function draw(u){return line(28,29,28,190)+line(28,190,334,190)+line(28,113,331,113,grey,1,'4 3')+text(13,118,7)+text(17,18,'pH')+
   join(2,j=>trace(t=>[28+300*t,190-11*acid(1.5*t,j===flip)],j?gold:blue,u,2.5,300))+
   text(90,21,'甲　實線',blue)+text(211,21,'乙　圓點',gold)+join(Math.floor(u*15)+1,j=>dot(28+20*j,190-11*acid(j/10,flip===1),3.5,gold))+text(228,211,e)+text(314,211,'mL');
  }
  const names=['甲為弱酸、乙為弱鹼','甲為弱鹼、乙為弱酸','兩者均為弱酸','兩者均為弱鹼'];
  return ['兩杯未知弱電解質分別以等濃度的強酸或強鹼滴定。已知兩者各為一元弱酸或一元弱鹼，哪一組符合圖示？',draw(1),range(4,k=>names[(k+flip)%4]),
   '加入強鹼滴定弱酸時pH上升，加入強酸滴定弱鹼時pH下降。',`甲的pH隨滴加而${flip?'下降':'上升'}，乙則相反。因此${names[flip]}。`,draw,`甲的pH${flip?'下降':'上升'}，乙反向變化，當量體積皆為${e} mL。`];
 });
})();
