(()=>{
 const {add,white,blue,gold,green,red,grey,bg,fmt,range,join,text,box,dot,path,line,arrow,trace,group,portion,plot,bars,table,particles,choices,numbers}=window.ChemVisual;

 // 1-1-A03。每個字串代表一種粒子，單字母是獨立原子。
 const sets=[
  'A','B','AA','BB','AAA','AB','ABA','BAB','ABC','A B','A BB','B AA','AA BB','AA AAA',
  'A BC','A BBC','AA AB','AB ABA','ABA BAB','AA BBB','AB BC','AA BB AB',
  'A B CC','A B AC','A BB BC','AA BB CC','AA AB BAB','AA AAA AB','AB BC AC','A B C','A BB CC BC','AA BB AB ABA','A B C D','A BB CC DD','AB CD','A BC DD','AA BB C D','AB AC AD'
 ].map(s=>s.split(' '));
 const kinds=['單質','化合物','只含單質的混合物','含化合物的混合物'];
 const compound=s=>new Set(s).size>1;
 const kind=list=>(list.length>1?2:0)+Number(list.some(compound));
 const symbols={A:blue,B:gold,C:green,D:'#bcaff3'};
 function formula(s){
  return [...new Set(s)].map(a=>a+['','','₂','₃'][s.split(a).length-1]).join('');
 }
 function particle(s,x,y,r=15){
  const spacing=r*(r===10?2.45:2.55),left=x-(s.length-1)*spacing/2;
  return (s.length>1?line(left,y,2*x-left,y,white,3):'')+
    [...s].map((a,i)=>dot(left+i*spacing,y,r,symbols[a])+text(left+i*spacing,y+r*.35,a,bg,Math.max(13,r*1.12))).join('');
 }
 const cards=[];
 sets.forEach((list,j)=>{
  cards.push({list,j,mode:'class',level:1});
  if(list.length>1||list[0].length>1)cards.push({list,j,mode:'elements',level:1});
  if(list.length>1||compound(list[0]))cards.push({list,j,mode:'species',level:1});
  if(list.length>1)cards.push({list,j,mode:'compare',level:2});
 });
 const comparisons=[
  ['A','AB','A BB','AA AB'],['AA','ABA','A B','AB ABA'],['B','ABC','AA AAA','A BC'],
  ['AAA','BAB','AA BB','AB BC'],['BB','AB','A CC','AA BC']
 ];
 comparisons.forEach((group,j)=>kinds.forEach((_,target)=>cards.push({mode:'choose',j,target,level:2})));
 add('B1-G04','A03　彩色粒子圖',i=>{
  const {mode,list,j,level,target}=cards[i];
  const legend='不同字母代表不同元素，短線相連的原子組成一個分子。';
  const meta={studyLevel:level,numeric:['species','elements'].includes(mode),pair:'G04:'+ (mode==='choose'?'grid:':'sample:')+j};
  if(mode==='choose'){
   const options='甲乙丙丁'.split('');
   const order=range(4,n=>(n+j+target*3)%4);
   const samples=order.map(k=>comparisons[j][k].split(' '));
   const idx=order.indexOf(target),ans=options[idx];
   function draw(solution){
    return join(4,n=>{
     const x=n%2*177+5,y=5+Math.floor(n/2)*113,items=samples[n],mark=solution&&n===idx;
     return box(x,y,172,107,mark?green:grey)+text(x+18,y+22,options[n],mark?green:white,15)+
       join(4,k=>particle(items[(k+Math.floor(k/2))%items.length],x+43+k%2*86,y+36+Math.floor(k/2)*47,10));
    });
   }
   return [legend+'哪一圖是「'+kinds[target]+'」？',draw(false),[ans,...options.filter(x=>x!==ans)],
    '先辨認各圖有幾種粒子，再看每種粒子含幾種元素。',
    options.map((a,n)=>a+'有'+samples[n].map(formula).join('、')+'，是'+kinds[order[n]]+'。').join(''),
    draw,samples.map((ss,n)=>options[n]+'圖有'+ss.map(formula).join('、')).join('；'),null,meta];
  }
  const L=list.length,N=new Set(list.join('')).size;
  const seq=[0,3,1,4,2,5].map(k=>list[(k+j)%L]);
  const body=seq.map((s,k)=>particle(s,62+k%3*118,60+Math.floor(k/3)*108)).join('');
  const solution=()=>list.map((s,k)=>{
    const x=180+(L<=2?(k-(L-1)/2)*165:(k%2-.5)*165),y=L<=2?95:53+Math.floor(k/2)*106;
    return particle(s,x,y)+text(x,y+42,formula(s)+'　'+(compound(s)?'化合物':'單質'),white,16);
  }).join('');
  const elements=[...new Set(list.join(''))].sort().join('、');
  const desc='圖中有'+list.map(formula).join('、')+'，共'+L+'種物質。含有的元素為'+elements+'，共'+N+'種。';
  let q,opts,why;
  if(mode==='class'){
   const t=kind(list);
   q='這份樣品屬於哪一類？';opts=[kinds[t],...kinds.filter((_,n)=>n!==t)];
   why=['只有一種物質，且只含一種元素。','只有一種物質，分子中含不同元素。','有多種物質，每種都只含一種元素。','有多種物質，其中'+list.filter(compound).map(formula).join('、')+'的分子含不同元素。'][t];
  }else if(mode==='compare'){
   const rel=['元素種類較多','物質種類較多','兩者一樣多','無法判斷'];
   const a=rel[N>L?0:N<L?1:2];
   q='比較元素種類數和物質種類數，何者正確？';opts=[a,...rel.filter(s=>s!==a)];
   why='同一元素可出現在不同粒子中，重複的元素或物質只計一次。';
  }else{
   const element=mode==='elements',v=element?N:L;
   q='這份樣品含幾種'+(element?'元素':'物質')+'？';
   opts=[v,...[1,2,3,4].filter(x=>x!==v)].map(x=>x+' 種');
   why=element?'相同字母只計一次，不能把原子總數當作元素種類數。':'相同的粒子只計一次，位置和數量都不影響種類。';
  }
  return [legend+q,body,opts,'每種粒子各取一個來看。',desc+why,solution,seq.map(formula).join('、'),null,meta];
 },false,cards.length);
 add('B1-G05','色層分析與成分比對',i=>{
  const j=i%4,d=30+5*Math.floor(i/4),h=[d,d+30,d+60,d+90];
  const draw=u=>box(42,22,276,163)+line(42,174,318,174)+line(42,29,318,29,grey,1.5,'4 4')+
   join(5,k=>text(72+54*k,210,'甲乙丙丁X'[k])+dot(72+54*k,174-h[k===4?j:k]*u,7,k===4?gold:blue))+text(180,16,'溶劑前緣',grey,14);
  return ['各標準品與X同時在同一張濾紙上展開。依移動距離，X的斑點與哪一標準品的Rf值相同？',draw(1),range(4,k=>'甲乙丙丁'[(k+j)%4]),
   'Rf值為斑點移動距離除以溶劑前緣移動距離。',`各斑點起點相同，X與${'甲乙丙丁'[j]}在相同高度，Rf值相同。僅憑這項結果無法確認物質相同。`,
   u=>draw(u)+line(72+54*j,174-h[j]*u,288,174-h[j]*u,green,1,'4 4'),`甲乙丙丁及X的相對移動距離為${[...h,h[j]].join('、')}。`];
 });
 add('B1-G06','常壓蒸餾的裝置修正',i=>{
  const fixes=['將感溫球上移至支管口','對調冷卻水進、出口','解除接收端密封','三處都符合要求，無須調整'];
  const reasons=['感溫球浸在液面下，量到的是液體溫度。應使球頂與支管下緣齊平，量取進入冷凝管的蒸氣溫度。','高處進水不易排盡夾套內的空氣。應使冷卻水從低處進、高處出，讓夾套充滿水。','接收端密封會使加熱中的裝置有壓力累積的危險。常壓蒸餾必須保留通氣口。','感溫球在支管口，冷卻水低進高出，接收端與大氣相通。'];
  function draw(solution){
   const j=solution?3:i,y=j===0?163:78;
   return path('M53 110V40H81V62L278 158V183M81 110V72L269 164V183M53 110A41 41 0 1 0 81 110')+
    path('M27 151H107A40 40 0 0 1 27 151Z',blue,1.4,'','#24465a')+
    box(50,34,34,10,grey,'#565650',1)+line(67,13,67,y,white,4)+dot(67,y,6,red)+
    path('M109 96L123 68L145 79L154 60L162 64L153 83L252 131L238 159L215 148L206 167L198 163L207 144Z',blue,2)+
    (j===1?arrow(168,39,158,59):arrow(158,59,168,39))+(j===1?arrow(201,169,191,190):arrow(191,190,201,169))+
    text(186,28,j===1?'進水':'出水',blue)+text(185,209,j===1?'出水':'進水',blue)+
    path('M253 171V191L239 218H330L313 191V171')+(j===2?box(250,167,66,10,grey,gold,1):'')+
    (solution?line(73,72,84,72,green,2,'2 2')+text(71,216,'球頂對齊支管下緣',green,14)+text(289,67,'接收端通氣',green,14)+arrow(302,78,302,158,green):'');
  }
  return ['常壓蒸餾時要量測進入冷凝管的蒸氣溫度。紅點為感溫球，接收瓶口若有粗黃條表示密封。檢查感溫球、水流與接收端，應如何調整？',draw(false),range(4,k=>fixes[(i+k)%4]),
   '下圖為正確裝置。感溫球量測蒸氣，冷卻水低進高出，接收端保持通氣。',reasons[i],()=>draw(true),
   `感溫球在${i===0?'液面下':'支管口'}，冷卻水由${i===1?'高':'低'}處進，接收端${i===2?'密封':'開放'}。`];
 },false,4);
 add('B1-G07','加熱曲線的物態',i=>{
  const j=i%5,shift=12*Math.floor(i/5),pts=[[36,182],[78+shift,135],[152,135],[202,72],[263+shift,72],[328,33]],names=['固態','固、液共存','液態','液、氣共存','氣態'];
  const draw=u=>line(36,20,36,182)+line(36,182,333,182)+text(65,17,'溫度')+text(291,211,'時間')+
   join(5,k=>line(...pts[k],...pts[k+1],blue,3))+dot((pts[j][0]+pts[j+1][0])/2,(pts[j][1]+pts[j+1][1])/2,6)+
   join(5,k=>u&&k===j?line(...pts[k],...pts[k+1],k===j?gold:grey,2):'');
  return ['定壓加熱純固體，未發生化學反應與昇華。圓點所示時刻，物質處於何種狀態？',draw(0),[names[j],...names.filter((_,n)=>n!==j&&n!==(j+1+Math.floor(i/5))%5)],'兩段水平區分別為熔化與沸騰，三段斜線依序為固態、液態與氣態升溫。',`圓點位於第${j+1}段，為${names[j]}。`,
  draw,`圓點位於第${j+1}段中央。`];
 });
 add('B1-G08','過濾與洗滌的物質去向',i=>{
  const a=3+i%4,b=3+Math.floor(i/4),target=i%2;
  const draw=u=>text(180,23,'A不溶於水，B完全溶解')+path('M86 54L180 140L274 54M180 140V166M115 157V213H245V157')+
   join(a,j=>dot(153+j%4*17,78+15*Math.floor(j/4)+10*u,6,blue)+text(153+j%4*17,82+15*Math.floor(j/4)+10*u,'A',bg,10))+
   join(b,j=>dot(146+j*17,59+135*portion(u,.31,.72),6,gold)+text(146+j*17,63+135*portion(u,.31,.72),'B',bg,10));
  return [`以足量水溶解並過濾，充分洗滌後合併所有濾液。忽略損失，每個符號代表1 g。${target?'濾液蒸乾後所得固體':'濾紙上烘乾的固體'}有幾克？`,draw(0),numbers(target?b:a,1,'g'),
   '不溶的A留在濾紙上，已溶解的B隨水通過濾紙。',`${target?'B進入濾液':'A留在濾紙上'}，共有${target?b:a} g。`,()=>text(180,31,'充分洗滌並合併濾液',white,17)+group(0,37,table([['去向','物質','乾燥後質量'],['濾紙上','A',a+' g'],['合併濾液','B',b+' g']],target?2:1)),`A有${a}份，B有${b}份。A不溶於水，B完全溶解。`];
 },true);
 add('B1-G09','紙上層析的起始位置',i=>{
  // 依序為合格、起始點浸液、紙端未接觸溶劑、用墨水畫線。
  const j=i%4,order=range(4,n=>(j+n)%4),target=[0,1,2][Math.floor(i/4)];
  const topics=['適合直接開始展開','樣品會直接浸入槽內的溶劑','濾紙下端無法吸到溶劑'];
  const cases=['紙端浸入，樣品在液面上，鉛筆畫線','樣品浸液','紙端懸空','墨水畫線'];
  const draw=solution=>join(4,n=>{
   const k=order[n],x=46+89*n,base=k===1?143:94;
   return text(x,25,'甲乙丙丁'[n],solution&&k===target?green:white)+
    path(`M${x-37} 56v113h74V56`)+box(x-35,125,70,42,'none','#24465a',0)+
    box(x-19,42,38,(k===2?110:158)-42,grey,'#e8e4d8',1)+
    line(x-18,base,x+18,base,k===3?red:bg,2)+dot(x,base,5,'#823f9d')+
    line(x-36,125,x+36,125,blue,2)+text(x,195,k===3?'墨水':'鉛筆',k===3?red:grey,15)+
    (solution&&k===target?box(x-41,33,82,172,green):'');
  });
  const ans=order.indexOf(target);
  return ['紙上層析開始前，藍線為溶劑液面，紫點為樣品。下方標示畫起始線的工具，墨水可溶於展開液。哪一組'+topics[target]+'？',draw(false),
   range(4,k=>'甲乙丙丁'[(ans+k)%4]),'濾紙下端須接觸溶劑，樣品點須高於液面。起始線用鉛筆畫，以免墨水展開干擾判讀。',
   '甲乙丙丁'[ans]+'的情況是「'+cases[target]+'」。'+['此時溶劑可沿紙上升，帶動樣品。','應降低溶劑液面，仍讓紙端浸入。','應將紙端降至液面下，保持樣品點在液面上方。'][target],()=>draw(true),order.map((k,n)=>'甲乙丙丁'[n]+cases[k]).join('、')];
 });
 add('B2-G03','限量試劑與反應後粒子圖',i=>{
  const a=2+i%4,b=1+Math.floor(i/4),n=Math.min(Math.floor(a/2),b),v=[a-2*n,b-n,2*n];
  const draw=x=>particles(x,['H₂','O₂','H₂O'],4);
  function regroup(u){
   const atom=(x,y,s)=>dot(x,y,s==='O'?12:9,s==='O'?gold:blue)+text(x,y+4,s,bg,12);
   const rows=join(n,j=>{
    const y=55+75*j,f=portion(u*n-j,.15,.78),oxy=17+52*f;
    let g=f<.18?line(163,y,197,y):'';
    for(const sign of [-1,1]){
     const x=180+sign*oxy;
     for(const h of [-1,1]){
      const hx=180+sign*(121-37*f),hy=y+h*(13+6*f);
      if(f>.82)g+=line(x,y,hx,hy);
      if(f<.18&&h===1)g+=line(hx,y-13,hx,y+13);
      g+=atom(hx,hy,'H');
     }
     g+=atom(x,y,'O');
    }
    return g;
   });
   return text(180,18,'2H₂ ＋ O₂ → 2H₂O',white,16)+rows+
     text(180,180,`未配對　H₂有${v[0]}個，O₂有${v[1]}個`,grey,15)+
     text(180,210,`已形成${2*Math.min(n,Math.floor(u*n+.32))}個水分子`,green);
  }
  const opts=[v,[a,b,0],[v[0],v[1],n],[v[0]+1,v[1],2*n]];
  return ['氫氣和氧氣只生成水，反應以完整分子為單位，直到無法再反應。哪一圖正確？',group(20,11,draw([a,b,0]),2),
  choices(opts,draw,w=>'H₂、O₂、H₂O各'+w.join('、')+'個'),'每2個氫分子與1個氧分子生成2個水分子。',
  `可進行${n}組反應，生成${2*n}個水分子，剩${v[0]}個氫分子與${v[1]}個氧分子。`,
  regroup,`氫分子${a}個，氧分子${b}個。`,'以每兩個氫分子和一個氧分子為一組，示意原子重組，不表示實際反應機構。'];
 });
 add('B2-G04','由粒子變化推回反應係數',i=>{
  const n=1+i%3,a=1+Math.floor(i/3);
  const data=[['物質','A','B','C'],['反應前',n*a+2,a+1,0],['反應後',2,1,2*a]];
  const picture=join(2,j=>group(5+j*182,54,particles(data[j+1].slice(1),['A','B','C'],5),1.06)+text(90+j*182,38,data[j+1][0]))+text(180,203,'每個符號代表 1 mol',grey);
  return ['A與B反應生成C，以最簡正整數表示，A與B的反應係數比為何？',picture,range(4,k=>1+(n-1+k)%4+'：1'),
  '反應係數比等於消耗量的莫耳比。',`A減少${n*a} mol，B減少${a} mol，故係數比為${n}：1。`,
  u=>text(180,24,'剩餘或生成的量（mol）')+bars(['A','B','C'],[2+n*a*(1-u),1+a*(1-u),2*a*u],Math.max(2+n*a,2*a)),data.flat().join('、')];
 },true);
 add('B2-G05','密閉與開放系統的秤量',i=>{
  const gas=2+i%4,m=120+10*Math.floor(i/4),closed=i%2;
  const draw=u=>box(64,170,232,45,grey)+text(180,199,u===0?m+' g':'秤量中',gold,20)+path('M130 43V70L88 153H272L230 70V43')+
   (closed?line(129,43,231,43,gold,7):'')+join(gas,j=>dot(143+17*j,123-u*(closed?56:111),6,blue))+text(180,93,'氣體 '+gas+' g');
  return ['容器與內容物起初的總質量如圖。反應生成圖示質量的氣體，若有開口則氣體全部逸出，忽略空氣浮力及其他交換。反應後秤得幾克？',draw(0),numbers(closed?m:m-gas,gas,'g'),
  '秤得的總質量只會因物質進出系統而改變。',closed?'瓶口密封，生成的氣體仍留在秤上，總質量不變。':`逸出${gas} g氣體，總質量變為${m-gas} g。`,
  u=>draw(u).replace('秤量中',u===1?(closed?m:m-gas)+' g':'反應中'),`容器${closed?'密閉':'開放'}，起初${m} g，生成氣體${gas} g。`];
 },true);


 add('B3-G03','導電裝置與自由離子',i=>{
  const n=2+i%4,m=1+Math.floor(i/4),on=i%2,ion=i%4<2;
  const draw=u=>path('M70 80V203H290V80M104 161V43H164M196 43H256V161')+
   line(162,43,173,43)+line(187,43,198,43)+line(173,28,173,58)+line(187,35,187,51)+line(104,129,104,181,grey,7)+line(256,129,256,181,grey,7)+line(72,112,288,112,blue)+
   box(100,64,8,22,bg,bg,0)+line(104,64,on?104:85,86,gold,3)+
   join(n,j=>ion?dot(146+16*u,128+j*14,7,blue)+text(146+16*u,132+j*14,'+',bg,13)+dot(218-16*u,128+j*14,7,gold)+text(218-16*u,132+j*14,'−',bg,13):dot(169+j*13,158,6,grey))+
   text(180,224,`電源${m+2} V　${ion?'＋、−為自由離子':'圓點為中性分子'}`,white,14)+text(66,42,'＋')+text(290,42,'−');
  const opts=['有電流','僅開關未閉合','僅缺乏自由離子','兩項原因都有'],k=on?(ion?0:2):(ion?1:3);
  return ['圖中兩電極接上直流電源，忽略水的解離，假設有自由離子時可發生電極反應。依圖判斷電路狀態或無電流的原因。',draw(0),range(4,j=>opts[(j+k)%4]),
  '溶液中必須有可自由移動的離子，且外電路須閉合。',`開關${on?'已':'未'}閉合，溶液${ion?'有':'沒有'}自由離子，故選「${opts[k]}」。`,u=>draw(on?u:0)+box(75,58,43,33,u>.5?gold:grey),`開關${on?'閉合':'斷開'}，水中有${n}組${ion?'正負離子':'中性分子'}。`];
 });
 add('B3-G04','稀釋後的粒子分布',i=>{
  const n=2+i%4,k=2+Math.floor(i/4);
  const draw=([a,v])=>box(5,5,150,92)+box(6,96-v*21,148,v*21,'none','#24465a',0)+join(a,j=>dot(18+(j%6)*24,87-(Math.floor(j/6)*14+(v-1)*4*(j%3)),5,blue))+text(80,20,fmt(v)+' L');
  return [`將圖中1 L溶液加水稀釋至${k} L，溶質未反應或流失，每個圓點代表相同莫耳數的溶質。哪一圖的體積與粒子數正確？`,group(20,12,draw([n,1]),2),
  choices([[n,k],[n+1,k],[n-1,k],[n,k-1]],draw,([x,y])=>`${x}份，${y} L`),'稀釋只改變體積，溶質莫耳數不變。',`體積增為${k}倍，圖中仍應有${n}個圓點。`,
  ()=>text(86,40,'加水前')+text(274,40,'加水後')+group(4,51,draw([n,1]))+group(195,51,draw([n,k]))+arrow(168,107,192,107)+text(180,196,'溶質仍有 '+n+' 份',gold),`1 L中有${n}個圓點。`];
 });
 add('B3-G05','強酸強鹼混合後的粒子圖',i=>{
  const a=2+i%4,b=2+Math.floor(i/4),k=a-b;
  const draw=v=>particles([Math.max(v,0),Math.max(0,-v)],['H⁺','OH⁻'],4);
  const data=[['溶液','HCl','NaOH'],['莫耳數（mmol）',a,b]];
  const opts=[k,...[0,-1,1,2].filter(v=>v!==k)].slice(0,4);
  return ['混合兩溶液，忽略水的自解離與旁觀離子。每個粒子代表1 mmol，哪一圖正確？',window.ChemVisual.mixture(['HCl',a+' mmol'],['NaOH',b+' mmol'],'＋'),
  choices(opts,draw,v=>v?Math.abs(v)+' mmol '+(v>0?'H⁺':'OH⁻'):'無過量離子'),'H⁺與OH⁻以1：1中和。',`相消${Math.min(a,b)} mmol後，${k?'剩下'+Math.abs(k)+' mmol '+(k>0?'H⁺':'OH⁻'):'兩者都用完'}。`,
  ()=>table([['mmol','H⁺','OH⁻'],['混合前',a,b],['中和消耗',Math.min(a,b),Math.min(a,b)],['過量',Math.max(k,0),Math.max(-k,0)]],3),data.flat().join('、')];
 });
 add('B4-G02','界面活性劑與油水界面',i=>{
  const r=27+i*2,oil=i%2;
  function draw(k,u=1){
   return dot(80,50,48,oil?'#24465a':'#574329')+dot(80,50,r*.62,oil?'#574329':'#24465a')+
   join(8,j=>{const t=j*Math.PI/4,x=80+r*.62*Math.cos(t),y=50+r*.62*Math.sin(t),p=t+[0,Math.PI,Math.PI/2,-Math.PI/2][k];
    return line(x-11*Math.cos(p)*u,y-11*Math.sin(p)*u,x+10*Math.cos(p)*u,y+10*Math.sin(p)*u,white,2)+dot(x+10*Math.cos(p)*u,y+10*Math.sin(p)*u,4,green);
   });
  }
  const ans=oil?0:1;
  return ['圖中圓頭為親水端，細線為疏水鏈。中央小液滴與外層液體如圖，哪一圖最符合界面活性劑的排列？',
  dot(180,111,105,oil?'#24465a':'#574329')+dot(180,111,r*1.25,oil?'#574329':'#24465a')+text(180,116,oil?'油':'水')+text(180,33,oil?'水':'油'),
  choices(range(4,j=>(j+ans)%4),k=>draw(k),k=>['圓頭朝外','圓頭朝內','圓頭沿切線順時針','圓頭沿切線逆時針'][k]),
  '親水端朝向水相，疏水鏈伸向油相。',`水在${oil?'外':'內'}側，因此圓頭朝${oil?'外':'內'}。`,
  u=>group(20,12,draw(ans,u),2),`中央是${oil?'油':'水'}，外側是${oil?'水':'油'}。`];
 });
 add('B4-G03','硬水與肥皂沉澱',i=>{
  const a=1+i%4,b=3+Math.floor(i/4),v=Math.max(0,b-2*a),data=[['粒子','Ca²⁺','RCOO⁻'],['含量（mmol）',a,b]];
  return ['肥皂陰離子與硬水中的鈣離子生成難溶的Ca(RCOO)₂，視為完全反應。還剩幾毫莫耳游離的肥皂陰離子？',window.ChemVisual.mixture(['硬水','Ca²⁺ '+a+' mmol',84,join(a,k=>dot(-32+k%2*44,112+33*Math.floor(k/2),9,blue))],['肥皂水','RCOO⁻ '+b+' mmol',84,join(b,k=>line(-16,96+k*15,24,96+k*15)+dot(-19,96+k*15,5,gold))],'＋'),numbers(v,1,'mmol'),
  '每1 mmol鈣離子可結合2 mmol肥皂陰離子。',`最多結合${Math.min(2*a,b)} mmol肥皂陰離子，剩下${v} mmol。`,
  u=>text(180,24,'肥皂陰離子（mmol）')+bars(['游離','已結合'],[b-(b-v)*u,(b-v)*u],b),data.flat().join('、')];
 },true);
 add('B4-G04','清潔劑的去污實驗',i=>{
  const a=4+i%4,b=a+Math.floor(i/4)-1,w=20+i;
  const data=[['布片（g）','甲','乙'],['乾淨時',w,w+2],['沾油後',w+10,w+12],['洗後乾燥',w+a,w+2+b]];
  const opts=['乙較佳','兩者相同','甲較佳','無法比較'],k=Math.sign(b-a)+1;
  return ['使用兩種清潔劑，布料與操作條件相同，僅油脂被洗去，無其他殘留。哪一組去除的油脂比例較高？',text(180,21,'乾燥布片質量（g）')+join(2,j=>join(3,k=>{
     const x=34+k*110+j*43,h=2.7*data[k+1][j+1];
     return box(x,175-h,36,h,'none',j?gold:blue,2)+text(x+18,167-h,data[k+1][j+1])+text(x+18,192,j?'乙':'甲',grey,14);
   }))+line(19,176,340,176)+join(3,k=>text(74+110*k,216,data[k+1][0])),range(4,j=>opts[(k+j)%4]),
  '先扣除布重，再用洗去的油脂質量除以原有油脂質量。',`原有油脂各10 g，甲洗去${10-a} g，乙洗去${10-b} g，故${opts[k]}。`,
  u=>text(180,24,'布上油脂質量（g）')+bars(['甲','乙'],[10-u*(10-a),10-u*(10-b)],10),data.flat().join('、')];
 });

 add('B1-T01','實驗推理｜分離與回收',i=>{
  const s=3+i%4,loss=1+Math.floor(i/4),m=s+loss+4;
  return [`將${m} g食鹽與砂的混合物加水充分溶解，過濾、洗滌後，乾燥的砂重${s} g。合併濾液蒸乾後只回收4 g食鹽，途中損失多少克食鹽？假設砂完全回收。`,null,numbers(loss,1,'g'),
   '先由質量守恆求原有食鹽，再扣掉回收量。',`原有食鹽${m} − ${s}＝${m-s} g，少收回${loss} g。`,
   u=>text(180,28,'質量（g）')+bars(['原混合物','乾砂','回收鹽','損失'],[m,s*portion(u,0,.33),4*portion(u,.33,.66),loss*portion(u,.66)],m)];
 },true);
 add('B2-T01','定量推理｜反應後的氣體體積',i=>{
  const a=2+i%4,b=1+Math.floor(i/4),used=Math.min(a,2*b),remaining=a+b-1.5*used;
  return [`同溫同壓下，氫氣${a} L與氧氣${b} L完全反應，冷卻使水凝結。忽略水蒸氣，回到原溫、原壓時，剩餘氣體共多少公升？`,null,numbers(remaining,.5,'L'),
  '同溫同壓時氣體體積比等於莫耳數比，氫與氧按2：1反應。',`氫氣消耗${used} L，氧氣消耗${used/2} L，扣掉已凝結的水後，剩餘氣體為${remaining} L。`,
  u=>text(180,24,'換算至原溫、原壓的氣體體積（L）')+bars(['氫氣','氧氣'],[a-used*u,b-used*u/2],Math.max(a,b))];
 },true);
 add('B3-T01','實驗推理｜定量瓶未達或超過刻度',i=>{
  const a=2+i%4,v=[100,250,500][Math.floor(i/4)],over=1+Math.floor(i/4),correct=i%2,short=i%4<2;
  return [`以${a} mmol溶質配製${v} mL溶液，加水後發現溶液體積比目標${short?'少':'多'}${over} mL，混合均勻後${correct?(short?'補水至刻度再混勻':'吸出多餘的溶液至刻度'):'直接使用'}。假設溶質全溶，所得濃度相對預定值如何？`,null,
  range(4,j=>['偏低','偏高','相同','資料不足'][(j+(short?correct?2:1:0))%4]),'混合均勻後取出部分溶液不改變濃度，補水則會稀釋溶液。',short?(correct?'補水至刻度後，溶質量與體積均符合原訂條件，濃度相同。':'水加得太少，溶質量不變，實際體積較小，濃度偏高。'):`溶質${a} mmol分散於${v+over} mL，比原訂體積大，所以濃度偏低。${correct?'吸出部分溶液時也會移去溶質。':''}`,
  ()=>{const actual=v+(short?-over:over),end=correct?v:actual;
   return table([['狀態','體積（mL）','溶質（mmol）'],['目標',v,a],['混勻後',actual,a],[correct?(short?'補水後':'吸出後'):'直接使用',end,!short&&correct?'約 '+fmt(a*v/actual):a]],3);
  },null];
 });
 add('B3-G07','滴定管尖端氣泡與實際用量',i=>{
  const initial=1+i%3,delta=10+2*Math.floor(i/3),bubble=[.1,.2,.3][i%3],gone=i%2===0;
  const trueVol=delta-(gone?bubble:0);
  const draw=sol=>join(2,j=>{
   const x=92+176*j,air=!j||!gone;
   return text(x,25,j?'滴定後':'滴定前')+text(x,52,(initial+j*delta).toFixed(2)+' mL',gold,17)+
    box(x-16,66,32,40,white,'#24465a',1)+line(x-30,105,x+30,105,white,4)+
    path(`M${x-11} 109V137L${x-4} 154V168H${x+4}V154L${x+11} 137V109`,white,1.8,'','#24465a')+
    (air?dot(x,124,8,bg,blue):'')+text(x,192,air?'氣泡 '+bubble.toFixed(2)+' mL':'充滿滴定液',air?blue:green,15);
  })+(sol?text(180,219,'實際滴出　'+delta+' − '+(gone?bubble:0)+' ＝ '+trueVol.toFixed(2)+' mL',gold,15):'');
  return ['圖中數字為滴定管讀數，圖示放大活栓下方的尖端。忽略掛滴、漏液與蒸發，氣泡以外的空間均充滿液體。流入錐形瓶的滴定液有多少？',draw(false),
   [trueVol,delta+bubble,gone?delta:delta-bubble,initial+delta].map(x=>x.toFixed(2)+' mL'),
   '滴定管讀數差包含填補氣泡空間的液量。正式滴定前應先排除尖端氣泡，才記初讀數。',
   '讀數差為'+delta+' mL。'+(gone?'氣泡消失，有'+bubble.toFixed(2)+' mL留在尖端，應扣除。':'氣泡體積不變，尖端內液量未改變，無須扣除。'),()=>draw(true),
   '初讀數'+initial+' mL，末讀數'+(initial+delta)+' mL。尖端氣泡由'+bubble+' mL變為'+(gone?0:bubble)+' mL。'];
 },true);
 add('B3-G06','量器操作與視差',i=>{
  const j=i%3,h=78+Math.floor(i/3)*17,y=h+(j-1)*45;
  const draw=u=>box(140,22,88,185,grey)+box(142,h,84,205-h,'none','#24465a',1)+path(`M142 ${h-11}Q184 ${h+11} 226 ${h-11}`,blue,2)+
   join(16,k=>line(140,34+k*10,k%5===0?166:155,34+k*10,white,1.5))+
   dot(44,y,8,white)+dot(47,y,4,bg)+line(44,y,184,h,gold,2,'4 3')+line(40,h,277,h,grey,1.5,'3 4')+text(290,33,'刻度向上增大',grey,14)+
   (u?dot(140,y+(h-y)*96/140,5,green):'');
  const opts=['偏高','正確','偏低','無法判斷'];
  return ['量筒靠近眼睛的一側有刻度。依圖中視線延伸至凹液面最低點，讀值與實際值相比如何？',draw(false),range(4,k=>opts[(k+j)%4]),
  '觀察視線與近側刻度的交點，並與液面最低點的水平線比較。',`視線穿過近側刻度處${['高於','等於','低於'][j]}液面最低點的高度，故讀值${opts[j]}。`,
  u=>draw(u>.4),`眼睛${['高於','平視','低於'][j]}液面最低點。刻度由下往上增加。`];
 });
})();

// 1-1-A05～A08。每個相只建一筆；多顆晶體或多滴同種油沿用同一筆。
(()=>{
 const {add,text,line,dot,path,box,join,group,arrow,bg,white,grey,blue,green,gold}=window.ChemVisual;
 const {shuffle}=window.CalibrationDrills.examples(116);
 const gas={name:'上方空氣',state:'氣',form:'air',ink:grey};
 const water={name:'水',state:'液',form:'water',ink:blue,fill:'#20516c'};
 const ice={name:'冰塊',state:'固',form:'ice',ink:'#c0eaff'};
 const sand={name:'石英砂',state:'固',form:'sand',ink:'#ecb98c'};
 const bead={name:'玻璃珠',state:'固',form:'bead',ink:'#d0b8ff'};
 const copper={name:'銅粒',state:'固',form:'copper',ink:'#ff987b'};
 const oil=name=>({name,state:'液',form:'oil',ink:gold,fill:'#936022'});
 const oils=['食用油','橄欖油','花生油','玉米油','葵花油','大豆油','礦物油','正己烷'].map(oil);
 const drops={...oil('分散的油滴'),form:'drops'};
 const solutes=['食鹽','蔗糖','葡萄糖','氯化鉀','硝酸鉀','硝酸鈉','氯化銨','硫酸鉀'];
 const solution=(s,sat=false)=>({...water,labelSolute:!sat,name:(sat?'飽和':'')+s+'水溶液',dissolved:true});
 const crystal=s=>({name:s+'晶體',state:'固',form:'crystal',ink:'#c4e9ce'});
 const solutions=solutes.map(s=>solution(s)).concat(['乙醇水溶液','食鹽與糖的水溶液','澄清石灰水','稀醋酸','硫酸銅水溶液'].map(name=>({...water,name,dissolved:true,fill:name==='硫酸銅水溶液'?'#126799':water.fill})));
 const countStates=ps=>new Set(ps.map(p=>p.state)).size;
 const names=ps=>ps.map(p=>p.name).join('、');
 const sampleKey=ps=>'cup:'+ps.map(p=>p.name).sort().join('|');
 const airNote=ps=>ps.includes(gas)?'計入杯內液面上方的空氣。':'不計上方空氣。';
 const alt=ps=>'燒杯中有'+names(ps)+'。';
 const phaseText=ps=>{
   const lines=[];
   for(const state of ['氣','液','固']){
     const xs=ps.filter(p=>p.state===state);
     if(xs.length)lines.push(names(xs)+(xs.length>1?'各為一':'為一')+state+'相');
   }
   return lines.join('，')+'，共'+ps.length+'相。';
 };
 function reason(ps){
   if(ps.includes(drops))return '同一種油即使分散為許多小滴，仍只算一個油相。';
   if(ps.some(p=>p.form==='ice'))return '冰塊再多也只算一個固相。';
   if(ps.some(p=>p.form==='crystal'))return '已溶解的部分和水形成一相，剩下的晶體另算一相。';
   if(ps.some(p=>p.dissolved))return '溶解在水中的溶質不另算一相。';
   if(ps.filter(p=>p.state==='液').length>1)return '互不相溶的液體分層，各算一相。';
   if(ps.includes(gas))return '上方空氣中的氣體彼此混勻，合計一個氣相。';
   return '相同材質的顆粒分散在不同位置，仍屬同一相。';
 }
 // 固定 360 × 230，標線在窄螢幕也不穿過材料名稱。
 function beaker(ps,solved=false,compact=false,offset=0){
   const liquid=ps.find(p=>p.form==='water'),upper=ps.find(p=>p.form==='oil');
   const base=(upper?106:68)+offset,top=upper?54+offset:base;
   const deposits=ps.filter(p=>['sand','crystal','bead','copper'].includes(p.form));
   const layer=(y,end,p)=>path('M37 '+y+' Q108 '+(y+6)+' 179 '+y+' V'+end+' H37Z','none',0,'',p.fill)
      +path('M37 '+y+' Q108 '+(y+6)+' 179 '+y,p.ink,2.2);
   let b=path('M24 24H179V198Q179 207 170 207H46Q37 207 37 198V41Z','none',0,'','#293136');
   if(upper)b+=layer(top,base+5,upper);
   b+=layer(base,202,liquid);
   const labels=[];
   const tag=(p,x,y,h)=>labels.push({p,x,y,h});
   if(ps.includes(gas))tag(gas,119,40,27);
   if(upper)tag(upper,133,top+26,ps.some(p=>p.form==='ice')?56:78);
   if(ps.some(p=>p.form==='ice')){
     const cube=(x,y,a)=>'<g transform="translate('+x+' '+y+') rotate('+a+')">'+
       box(-15,-15,30,30,ice.ink,'#76bfe2',5)+path('M-10 7V-8H7','#d5faff',2.5)+'</g>';
     if(ps.find(p=>p.form==='ice').broken)b+=join(7,k=>box(45+18*k,base-5+k%2*4,15,16,ice.ink,'#76bfe2',3));
     else b+=cube(62,base+7,-12)+cube(103,base+5,9)+cube(145,base+6,-6);
     tag(ice,145,base+7,upper?99:70);
   }
   if(ps.includes(drops)){
     for(const [x,y,r] of [[68,102,8],[91,139,6],[129,97,11],[58,158,9],[115,174,7],[145,148,8],[96,86,4],[77,185,5]])
       b+=dot(x,y,r,'#b77b27',gold)+dot(x-r*.3,y-r*.35,1.9,'#ffe6a8');
     tag(drops,129,97,84);
   }
   const wy=ps.some(p=>p.form==='ice')?base+43:ps.includes(drops)?125:base+36;
   // 已溶解的成分共用同一液層，讀題時不能以標籤數代替相數。
   if(!solved&&!upper&&liquid.labelSolute){
     tag({...liquid,name:'水'},118,92,92);
     tag({...liquid,name:'已溶解的'+liquid.name.slice(0,-3)},90,132,132);
   }else tag(liquid,118,wy,wy);
   deposits.forEach(p=>{
     const y=183;
     if(p.form==='sand'){
       b+=path('M37 200V'+(y-3)+' Q78 '+(y-14)+' 112 '+(y-4)+' T179 '+(y-7)+' V201H37Z','none',0,'','#966749');
       b+=join(50,k=>dot(42+(k*37)%132,y-3+(k*13)%16,1.4+k%3*.35,k%2?'#edc297':'#684734'));
     }else if(p.form==='crystal'){
       b+=join(p.partial?4:10,k=>'<g transform="translate('+(47+(p.partial?34:13)*k)+' '+(194-k%3*5)+') rotate('+(k%2?-18:22)+')">'+box(-6,-6,12,12,p.ink,'#77b899',1)+'</g>');
     }else{
       b+=join(7,k=>dot(48+20*k,192,9,p.form==='bead'?'#8264b0':'#a64e32',p.ink)+dot(45+20*k,189,2.5,white));
     }
     tag(p,132,p.form==='crystal'?190:p.form==='sand'?y+4:192,187);
   });
   b+=path('M23 24H180V198Q180 207 171 207H45Q36 207 36 198V42L23 24',white,2.4)
     +line(43,48,43,171,'#ffffff42',3)+join(7,i=>line(37,49+19*i,i%2?46:52,49+19*i,'#e1f4f8bb',1.6));
   if(upper)b+=line(50,top+11,87,top+12,'#ffde8799',2.4);
   if(compact)return b;
   labels.sort((a,b)=>a.h-b.h).forEach(({p,x,y,h},i)=>{
     b+=path('M'+x+' '+y+' H185 L202 '+h+' H210',p.ink,1.5)+dot(x,y,3,p.ink,bg);
     b+=text(216,h+5,solved?(i+1)+'　'+p.state+'相':p.name,solved?green:white,solved?17:Math.min(16,Math.floor(138/p.name.length)),'start');
   });
   return b;
 }
 const samples=[],used=new Set();
 function sample(ps,level){
   const key=sampleKey(ps);
   if(!used.has(key)){used.add(key);samples.push({ps,level})}
 }
 for(const s of solutions)sample([s],1);
 for(const s of [ice,sand,bead,copper,drops])sample([water,s],1);
 for(const o of oils){
   sample([o,water],1);
   sample([o,water,sand],2);
   sample([gas,o,water],2);
   if(['正己烷','礦物油','橄欖油'].includes(o.name)){
     sample([o,water,ice],2);
     sample([o,water,ice,sand],2);
   }
 }
 for(const [j,s] of solutes.entries()){
   const l=solution(s,true),k=crystal(s);
   sample([l,k],1);
   sample([solutions[j],j%2?sand:bead],1);
   sample([gas,l,k],2);
   sample([oils[j],l,k],2);
   sample([gas,oils[j],l,k],2);
 }
 for(const s of [water,...solutions.slice(0,5)]){
   sample([gas,s],1);
   sample([gas,s,sand],2);
 }
 sample([water,ice],1);
 sample([gas,water,ice],2);
 sample([gas,water,drops],2);
 const answers=(a,all)=>[a,...all.filter(b=>b!==a)];
 function question(ps,level,q,options,basis,why,frame=()=>beaker(ps,true),pair=sampleKey(ps)){
   return [q,beaker(ps),options,basis,why,frame,alt(ps),null,{studyLevel:level,pair}];
 }
 add('B1-G10','A05　判斷相數',i=>{
   const {ps,level}=samples[i];
   return question(ps,level,'圖中樣品共有幾相？'+airNote(ps),answers(ps.length+' 相',['1 相','2 相','3 相','4 相']),
     '組成與性質均一的部分算一相。',phaseText(ps)+reason(ps));
 },false,samples.length);
 // 均勻性採明確的單相或多相材料。基礎指定類別，進階由圖辨認再跨材料比對。
 const groups=[[],[]];
 for(const [name,c,reason] of window.CalibrationFoundationData.samples){
   if(c>=2)groups[c-2].push([name,reason]);
 }
 const extra=[
  [['氮氣與氬氣混勻','兩種氣體形成單一氣相'],['氮與氦混勻的氣體','兩種氣體混成一相'],['均勻的氫氮混合氣','不同氣體混成一相'],
   ['澄清的硝酸鉀水溶液','硝酸鉀均勻分散在水中'],['澄清的氯化鈣水溶液','氯化鈣已溶解'],['澄清的硫酸鎂水溶液','硫酸鎂已溶解'],
   ['澄清的氫氧化鈉溶液','只有一個液相'],['澄清的硫酸鈉水溶液','硫酸鈉已溶解'],['碘完全溶於正己烷','只有一個液相'],
   ['銅鎳單相固溶體','銅與鎳形成一個固相'],['金銀單相固溶體','金和銀形成一個固相'],['乙二醇與水完全混合','兩液體互溶'],
   ['糖和鹽完全溶於水','兩種溶質同在一個液相'],['澄清的硝酸鈉溶液','硝酸鈉已溶解'],['稀硝酸','硝酸和水混成一相']],
  [['冰浮在食鹽水中','冰和鹽水分屬固相與液相'],['沾有露珠的玻璃片','玻璃與水滴分屬固相與液相'],['分層的水和礦物油','兩種液體不互溶'],
   ['水中有細小油滴','油滴與水各成一相'],['帶有蔗糖晶體的糖水','晶體和糖水各成一相'],['混有石英砂的糖水','砂粒沒有溶解'],
   ['氯化鉀晶體與飽和溶液共存','晶體與溶液各為一相'],['含空氣泡的水','氣泡與水是不同的相'],['石墨粉與食鹽晶體混合','兩種固體各成一相'],
   ['混有玻璃珠的鹽水','玻璃與鹽水分屬不同的相'],['石英砂與銅屑混合','兩種固體各成一相'],['有沉澱的石灰水','固體沉澱與液體分開'],
   ['帶有冰晶的果汁','冰晶與液體不屬於同一相'],['含果肉的西瓜汁','果肉與汁液分開'],['硫粉分散於水中','硫粉未溶於水'],
   ['分層的水和橄欖油','兩種液體互不相溶']]
 ];
 groups.forEach((xs,i)=>xs.push(...extra[i]));
 const uniform=['均勻混合物','非均勻混合物'];
 const references=[
   [...solutions,...['蔗糖和葡萄糖','食鹽與氯化鉀','硫酸鈉','硝酸鈉和蔗糖','氯化鈣','硫酸鎂','食鹽與葡萄糖','甘油','氫氧化鈉','小蘇打','果糖','尿素','硝酸鉀與食鹽','麥芽糖','硫酸銨','碳酸鈉','氯化鎂','硝酸鎂','葡萄糖與果糖','乙二醇','硝酸鈣','硫酸鋅','氯化鋰','硝酸銨'].map(s=>solution(s))],
   [[water,drops],[water,sand],[water,bead],[water,copper],...oils.map(o=>[o,water]),...solutes.map(s=>[solution(s,true),crystal(s)]),...solutions.slice(0,8).map(s=>[s,sand]),...solutions.slice(0,8).map(s=>[s,bead]),[water,ice,sand]]
 ];
 const matches=[];
 for(const [k,items] of groups.entries())items.forEach((row,j)=>{
   matches.push({k,row});
   const refs=references[k],ref=refs[j%refs.length];
   matches.push({k,row,ps:k?ref:[ref]});
 });
 add('B1-G11','A06　混合物的均勻性',i=>{
   const {k,row:example,ps}=matches[i];
   // 類比題固定圖的範圍，從同類中另選正解，避免圖形直接綁定答案。
   const row=ps?groups[k][Math.floor(Math.random()*groups[k].length)]:example;
   const [ans,why]=row;
   const other=shuffle([...groups[1-k]]).slice(0,3);
   const stem=ps?'下列哪一項與圖中的樣品同屬一類混合物？請依均勻性判斷，不計空氣。':'下列哪一項是'+uniform[k]+'？';
   const rule='均勻混合物只有一相，非均勻混合物有兩相以上。';
   const explanation=ps&&ps.includes(drops)?'小油滴雖多，仍屬同一油相。':'';
   const reason=(ps?explanation+phaseText(ps)+'圖中是'+uniform[k]+'。':'')+ans+'（'+why+'）是'+uniform[k]+'。其餘三項都是'+uniform[1-k]+'。';
   const opts=[ans,...other.map(x=>x[0])];
   const frame=()=>ps?beaker(ps,true):[row,...other].map(([n],j)=>box(6,6+55*j,348,49,j?grey:green,j?'#24292b':'#1a3833')+text(18,37+55*j,n,white,15,'start')+text(340,37+55*j,uniform[j?1-k:k],j?grey:green,15,'end')).join('');
   return [stem,ps?beaker(ps):null,opts,rule,reason,frame,ps?alt(ps):'',null,{studyLevel:ps?2:1,pair:ps?sampleKey(ps):'uniform:'+ans}];
 },false,matches.length);
 // 條件改變只替換發生變化的部分，保留下來的相由前後兩張圖共用。
 const changes=[];
 function change(before,after,action,why,level=1){
   changes.push({before,after,action,why,level});
 }
 for(const [j,s] of solutes.entries()){
   const l=solution(s,true),k=crystal(s),u=solution(s);
   const extra=[oils[j]];
   change([l,k],[u],'加水攪拌，所有晶體恰好溶完','最後一顆晶體溶解後，原來的固相消失');
   change([u],[l,k],'蒸發部分水，直到有晶體析出，仍有溶液','晶體析出，增加一個固相');
   change([u],[u],'加入少量'+s+'並使它完全溶解','加入的'+s+'全部溶入原液，沒有形成另一相');
   change([l,k,...extra],[l,{...k,partial:true},...extra],'加入少量水，部分晶體溶解，靜置分層後仍有晶體','晶體雖然減少，固相仍存在',2);
   change([l,k,...extra],[u,...extra],'加足量水使所有晶體溶解，再靜置至液體分層','晶體完全溶解，'+extra[0].name+'仍單獨成相',2);
   change([u,...extra],[l,k,...extra],'移走部分水，使'+s+'析出晶體，仍有溶液','析出的'+s+'晶體形成新的固相',2);
 }
 for(const o of oils){
   change([o,water],[water,drops],'振盪使油層分散成許多小油滴，油與水仍不互溶','油滴數量增加，仍是同一油相，水也仍為一相',2);
   change([o,water,sand],[o,water],'把石英砂全部分離，保留原來的兩種液體','石英砂移除後，兩種液體仍然分層',1);
   change([water],[o,water],'加入與水不互溶的'+o.name+'，靜置至分層','兩液體不互溶，多出一個液相',1);
 }
 change([water,ice],[water],'讓全部冰塊熔化','冰熔化成水，固相消失');
 change([water,ice,sand],[water,sand],'讓全部冰塊熔化','冰熔化成水，但石英砂仍形成固相',2);
 change([water,ice],[water,{...ice,broken:true}],'把冰塊敲碎，冰和水仍共存','碎冰的組成與結構相同，仍只算一個固相',2);
 change([water,drops],[oils[0],water],'靜置至油滴合併成一層油','油滴合併前後，油和水始終各為一相',2);
 function transition(before,after){
   const label=(a,b)=>a+' 相 → '+b+' 相',n=before.length,m=after.length;
   const other=n>1?n-1:2;
   if(m===n&&n>1)return [label(n,n),label(n,n-1),label(n,n+1),label(other,other)];
   return [label(n,m),label(n,m===n?n+1:n),label(other,m),label(other,m===n?n+1:n)];
 }
 function comparison(before,after){
   return [[before,'操作前'],[after,'操作後']].map(([xs,title],j)=>{
     const x=5+193*j;
     const crystals=ls=>ls.find(p=>p.form==='crystal');
     const shift=!j?0:crystals(before)?(crystals(after)?-7:-14):crystals(after)?14:0;
     const counts=['液','固'].map(t=>[t,xs.filter(p=>p.state===t).length]).filter(([,n])=>n).map(([t,n])=>n+' '+t+'相').join('、');
     // 縮圖只保留燒杯，各相物態在下方註明。
     return text(x+74,22,title,grey,16)+group(x+6,25,beaker(xs,false,true,shift),.66)+
       text(x+74,187,xs.length+' 相',green,19)+text(x+74,214,counts,white,15);
   }).join('')+arrow(149,100,199,100);
 }
 add('B1-G12','A07　相數的變化',i=>{
   const {before,after,action,why,level}=changes[i];
   return question(before,level,action+'。相數如何變化？不計氣相。',transition(before,after),
     '比較操作前後有哪些相出現或消失。','操作前，'+phaseText(before)+why+'。操作後，'+phaseText(after),
     ()=>comparison(before,after),sampleKey(before));
 },false,changes.length);

 const states=['固','液','氣'];
 const stateOptions=['只有液態','固態和液態','液態和氣態','固、液、氣三態'];
 const stateName=ps=>stateOptions[Number(ps.some(p=>p.state==='固'))+2*Number(ps.includes(gas))];
 const pairs=samples.map(({ps})=>ps).filter(ps=>ps.length>=2);
 const tasks=[...samples.map(({ps})=>({ps,level:1})),...pairs.map(ps=>({ps,level:2}))];
 add('B1-G13','A08　相數與物態',i=>{
   const {ps,level}=tasks[i],m=countStates(ps),n=ps.length;
   const label=([a,b])=>a+' 相、'+b+' 種物態';
   const key=label([n,m]);
   const pool=[[1,1],[2,1],[2,2],[3,1],[3,2],[3,3],[4,2],[4,3]];
   const others=pool.filter(p=>label(p)!==key).sort(([x,y],[a,b])=>Math.abs(x-n)+Math.abs(y-m)-Math.abs(a-n)-Math.abs(b-m));
   const options=level===1?answers(stateName(ps),stateOptions):[key,...others.slice(0,3).map(label)];
   const why=phaseText(ps)+'物態只分固、液、氣。這裡有'+states.filter(s=>ps.some(p=>p.state===s)).join('、')+'，共'+m+'種物態。';
   return question(ps,level,(level===1?'圖中樣品有哪些物態？':'哪一組正確表示圖中的相數與物態種類數？')+airNote(ps),
    options,'不同的相可以有相同的物態。',why);
 },false,tasks.length);
})();
