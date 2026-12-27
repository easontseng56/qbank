(()=>{
 const {add,white,blue,gold,green,red,grey,bg,fmt,range,join,text,box,dot,path,line,arrow,trace,group,portion,plot,bars,table,particles,choices,numbers}=window.ChemVisual;

 const axes=(y,x='時間')=>line(40,37,40,190)+line(40,190,332,190)+text(59,24,y)+text(306,216,x)+text(25,195,0);
 const curve=(f,u=1,c=blue)=>trace(t=>[40+t*284,190-145*f(t)],c,u);
 const fall=(k,t)=>Math.exp(-k*t);
 add('II-3-G04','由濃度判讀消耗速率',i=>{
  const k=i%4,p=1.5+Math.floor(i/4)*.5;
  const slope=[t=>1-.8*t,t=>.2+.8*t,t=>Math.exp(-p*t),t=>.7];
  const amount=[t=>t-.4*t*t,t=>.2*t+.4*t*t,t=>(1-Math.exp(-p*t))/p,t=>.7*t];
  const start=.78+.06*Math.floor(i/4),f=t=>start-amount[k](t);
  const names=['線性下降','線性上升','下降並逐漸趨緩','維持固定'];
  const rates=[0,.5,1].map(t=>Math.round(100*slope[k](t)));
  const draw=u=>axes('[A]（M）')+curve(f,u)+text(217,23,'斜率絕對值（相對值）',green,15)+
   join(3,j=>{
    const x=40+142*j,y=190-145*f(j/2),lo=j? -26:0,hi=j===2?0:26;
    const dy=145*slope[k](j/2)/284;
    return line(x+lo,y+lo*dy,x+hi,y+hi*dy,green,4)+dot(x,y,4,green)+text(x+(j===2?-5:16),y-15,rates[j],green,15);
   });
  return ['定容下，A持續被消耗。綠線為等時間隔取的三條切線，數字為斜率絕對值的相對值（取整數）。哪一圖符合A的消耗速率隨時間的變化？',draw(1),
   choices(range(4,j=>(k+j)%4),j=>plot(t=>.9*slope[j](t)),j=>names[j]),
   '消耗速率是濃度對時間曲線斜率的相反數。',
   `三個時刻的相對消耗速率為${rates.join("、")}。斜率的絕對值${names[k]}，因此消耗速率也${names[k]}。`,
   u=>{
    const x=40+284*u,y=190-145*f(u),dy=21*145/284*slope[k](u);
    return group(28,0,axes('','')+curve(f)+line(x-21,y-dy,x+21,y+dy,green,3)+dot(x,y),.56)
     +group(28,108,axes('','')+curve(t=>.9*slope[k](t),u,gold)+dot(x,190-145*.9*slope[k](u)),.56)
     +line(28+.56*x,20,28+.56*x,220,grey,1,'3 4')+text(283,49,'濃度 [A]',blue)+text(283,78,'綠線為切線',green,14)+text(283,160,'相對消耗速率',gold,14)+text(283,202,'時間 →',white,14);
   },
   '三個時刻的相對消耗速率為'+rates.join('、')+'。A的濃度下降，曲線'+['呈開口向上的拋物線','呈開口向下的拋物線','按指數衰減','為一直線'][k]+'。'];
 });
 add('II-3-G03','反應物與生成物曲線',i=>{
  
  const k=1+i%4,r=Math.floor(i/4)+1,init=i%2===1;
  const a=t=>.85*fall(k,t),b=t=>.85-a(t);
  const goal=init?a:b;
  const funcs=[goal,goal===a?b:a,t=>goal===a?.85*(1-t):.85*t,t=>goal===a?.85*(1-t*t):.85*t*t];
  const direction='另一種物質的濃度';
  const given=init?b:a;
  const stem=axes('濃度')+text(228,26,`A → ${r===1?'':r}B　起初只有A`,gold)+curve(given)+text(321,181-145*given(1),init?'B':'A');
  const opts=choices([0,1,2,3],j=>plot(funcs[j]),j=>[(goal===a?'下降，逐漸趨緩':'上升，逐漸趨緩'),(goal===a?'上升，逐漸趨緩':'下降，逐漸趨緩'),(goal===a?'等速下降':'等速上升'),(goal===a?'下降，愈來愈陡':'上升，愈來愈陡')][j]);
  return [`定溫、定容下，反應對A為一級。橫軸為時間，哪一圖符合${direction}變化？各圖縱軸各自縮放，原點皆為零。`,stem,opts,
  '反應物消耗多少，生成物就按係數比增加。',
  `每消耗1 mol A就生成${r} mol B。隨著A減少，反應逐漸變慢，故${direction}${goal===a?'下降':'上升'}，曲線逐漸趨緩。`,
  u=>axes('相對濃度')+curve(t=>a(t)/r,u)+curve(b,u,gold)+text(220,22,'藍 A　黃 B　同一尺度',gold,15)+
    dot(40+284*u,190-145*a(u)/r,4,blue)+dot(40+284*u,190-145*b(u),4,gold)+text(140,215,'消耗 A：生成 B ＝ 1：'+r,grey,14),
  `${init?'B從零增加':'A由高濃度下降'}，變化逐漸趨緩。A生成${r}倍莫耳數的B。`];
 });
 add('II-3-G05','從產氣曲線求瞬時速率',i=>{
  const v=2+i%4,t=3+Math.floor(i/4),m=t*v;
  const draw=u=>axes('體積（mL）','時間（s）')+curve(x=>.8*(1-(1-x)**2),1)+line(40,161,40+284*u,161-116*u,gold)+
    dot(40,161,4,gold)+dot(324,45,4,gold)+dot(182,103)+text(182,86,'P',gold)+text(82,132,`(0, ${m})`,gold)+text(268,39,`(${t}, ${5*m})`,gold);
  // y = 0.2 + 0.8x 在 x=0.5 與 y=0.8(2x−x²) 相切。
  return ['定溫、定壓下收集氣體。圖中直線為P點的切線，括號內依序為時間與體積。P點的產氣速率是多少？',draw(1),numbers(4*v,v,'mL/s'),
  '曲線上某點的瞬時速率等於該點的切線斜率。',`沿切線取兩點，體積差為${4*m} mL，時間差為${t} s，速率為${4*v} mL/s。`,
  u=>draw(u)+line(40,161,40+284*u,161,green)+line(40+284*u,161,40+284*u,161-116*u,green),`切線通過（0，${m}）與（${t}，${5*m}）。`];
 },true);
 add('II-3-G06','碰撞方向與能量',i=>{
  const e=30+5*i,flip=i%2,hit=i%3===0?'B':'C',reverse=hit==='C';
  function draw(u){return join(4,j=>{
    const ok=(j%2===flip),hot=(j<2)===(i%4<2),y=58+44*j,x=80+60*u;
    return text(23,y+5,'甲乙丙丁'[j])+dot(x,y,14,blue)+text(x,y+5,'A',bg)+arrow(x+17,y,164,y)+line(193,y,223,y)+
    [0,1].map(k=>dot(193+k*30,y,14,gold)+text(193+k*30,y+5,((ok!==reverse)?'BC':'CB')[k],bg)).join('')+text(292,y+5,e+(hot?5:-5));
  })+text(180,22,'碰撞能量（kJ/mol）',grey)}
  const n=(i%4<2?0:2)+flip;
  return [`假設A必須從${hit}端撞上BC，且碰撞能量至少為${e} kJ/mol才會反應。何者為有效碰撞？`,draw(0),range(4,j=>'甲乙丙丁'[(j+n)%4]),'有效碰撞須同時符合方向與能量條件。',`${'甲乙丙丁'[n]}從${hit}端接近，能量為${e+5} kJ/mol，兩項條件都符合。`,()=>table([['組別','方向','能量'],...range(4,j=>['甲乙丙丁'[j],j%2===flip?'符合':'不符',(j<2)===(i%4<2)?'足夠':'不足'])],n+1),range(4,j=>`${'甲乙丙丁'[j]}為A碰${((j%2===flip)!==reverse)?'B':'C'}端，能量${e+((j<2)===(i%4<2)?5:-5)}`).join('。')];
 });
 add('II-3-G07','能量分布與活化能',i=>{
  const ea=40+5*i,cut=ea/150,low=i%2===0,delta=10+5*(i%3),after=ea+(low?-delta:delta);
  const f=x=>Math.sqrt(x*12)*Math.exp(.5-6*x);
  const draw=p=>axes('相對數量','能量')+curve(f)+line(40+284*p,45,40+284*p,190,gold)+text(40+284*p,43,fmt(150*p),gold)+join(45,j=>{let x=p+(1-p)*j/45;return line(40+284*x,189,40+284*x,190-145*f(x),green,1)});
  return [`定溫下，圖中直線標示活化能（kJ/mol）。改走活化能為${after} kJ/mol的途徑，達到門檻的粒子比例如何改變？`,draw(cut),[low?'增加':'減少',low?'減少':'增加','不變','降為零'],'定溫下同一群粒子的能量分布不變。',`門檻從${ea}變為${after} kJ/mol，門檻右側的面積${low?'增加':'減少'}。`,u=>draw((ea+(after-ea)*u)/150),`能量分布圖的門檻為${ea} kJ/mol。`];
 });
 add('II-3-G08','初速法的控制變因',i=>{
  const a=i+1,b=2+i%3,left=(i+Math.floor(i/4))%2===0;
  const rows=[[a,b],[a*2,b],[a,b*2],[2*a,2*b]],p=left?1:2;
  // 12 個版本恰好走過四組實驗的所有有序配對。
  const base=i%4,answer=(base+1+Math.floor(i/4))%4;
  const rest=i%2?[3,3-p]:[3-p,3];
  const ids=range(4,k=>k===base?0:k===answer?p:rest.shift()),loc=x=>'甲乙丙丁'[ids.indexOf(x)];
  const data=[['實驗','[A]（mM）','[B]（mM）'],...ids.map((k,n)=>['甲乙丙丁'[n],...rows[k]])];
  return [`反應物只有A、B。定溫下，已測得實驗${loc(0)}的初速率。要單獨判斷${left?'A':'B'}的反應級數，還需測量哪一組？`,text(180,20,'反應物初濃度（mM）')+join(4,n=>{const x=53+85*n;return text(x,212,'甲乙丙丁'[n])+join(2,j=>{const v=rows[ids[n]][j],h=115*v/Math.max(2*a,2*b);return box(x-34+36*j,173-h,32,h,'none',j?gold:blue,2)+text(x-18+36*j,165-h,v)+text(x-18+36*j,190,j?'B':'A',grey,14)})})+line(12,174,347,174),[loc(p),loc(3),loc(3-p),'四組都要'],'保持其他反應物的初濃度不變，只改變目標物的初濃度。',`比較${loc(0)}與${loc(p)}，${left?'B':'A'}的初濃度固定，${left?'A':'B'}的初濃度變成2倍。`,u=>table(data,1+ids.indexOf(u<.5?0:p)),data.map(r=>r.join('、')).join('。')];
 });
 add('II-3-G09','半衰期與剩餘濃度',i=>{
  const t=2+i%4,n=2+Math.floor(i/4),a=16*(i%3+1),adv=i>=4,k=adv?n:1;
  const draw=u=>grid('[A] (mM)','時間 (s)')+chart(x=>2**(-4*x),blue)+
    join(2,j=>{const x=X+W*k*j/4,y=Y-132/2**(k*j);return guide(x,y)+dot(x,y,4,gold)+text(30,y+5,a/2**(k*j))+(j?text(x,201,k*t):'')})+
    (u?join(n,j=>dot(X+W*(j+1)/4,Y-132/2**(j+1),4,gold))+text(224,21,'每 '+t+' s 減半',gold,16):'');
  return ['定溫定容下 A 依一級反應分解。'+(adv?'由圖推算半衰期為幾秒？':`經過 ${t*n} 秒後，A 的濃度為何？`),draw(0),
  adv?pick4(t+' s',[t/2,t*2,t*n,t].map(m=>m+' s')):[n,n-1,n+1,0].map(m=>a/2**m+' mM'),'一級反應每經過一個半衰期，濃度減半。',
  adv?`${range(n+1,j=>a/2**j).join(' → ')} mM，共減半 ${n} 次，半衰期為 ${n*t} ÷ ${n}＝${t} s。`:`由圖得半衰期為 ${t} s，經過 ${n} 個半衰期，濃度由 ${a} mM 降為 ${a/2**n} mM。`,
  ()=>draw(1),`濃度從 ${a} mM 降至 ${a/2**k} mM 需 ${k*t} 秒。`];
 },true);


 add('II-3-T01','定量推理｜速率定律',i=>{
  const n=i%3,m=1+i%2,r=2+Math.floor(i/3),k=r**n*2**m;
  return [`定溫下，反應對A為${n}級，對B為${m}級。若把A的初濃度調為原來的${r}倍，B的初濃度調為原來的2倍，初速率變為原來的幾倍？`,null,
   numbers(k,1,'倍',1),'依各反應物的反應級數分別求倍率，再相乘。',`A造成${r**n}倍，B造成${2**m}倍，合併得到${k}倍。`,
   u=>text(180,24,'初速率的相對值')+bars(['原來','只改A','同時改A、B'],[1,r**n*portion(u,0,.5),k*portion(u,.5)],k)];
 },true);
 // 每對題目共用資料。基礎判讀一項關係，進階多做一次換算或比較。
 const ab=(i)=>i%2?'乙':'甲';
 function pick4(ans,others){
   return [ans,...[...new Set(others)].filter(s=>s!==ans).slice(0,3)];
 }
 const label2=(a,b,y=22)=>text(155,y,'甲 '+a,blue,15)+text(255,y,'乙 '+b,gold,15);
 const W=264,X=53,Y=182;
 const grid=(y,x)=>line(X,40,X,Y)+line(X,Y,X+W+7,Y)+text(57,21,y,white,15)+text(287,221,x,grey,14)+text(37,199,'0',grey,14);
 const chart=(f,c)=>trace(t=>[X+W*t,Y-132*f(t)],c,1,2.7);
 const guide=(x,y)=>line(x,Y,x,y,grey,1.2,'4 3')+line(X,y,x,y,grey,1.2,'4 3');

 add('II-3-G10','產氣量與區間平均速率',i=>{
   const j=i>>1,adv=i%2,t=2+j%4,V=8*(2+Math.floor(j/4)),fast=j%2,late=Math.floor(j/2)%2===1;
   // 在 t 和 2t 讀值。快速者每段剩 1/4，慢速者每段剩 1/2。
   const start=late?1:0,end=start+1;
   const at=(a,k)=>V*(1-2**(-k*(a===fast?2:1)));
   const diff=a=>at(a,end)-at(a,start);
   const a=diff(0),b=diff(1),ratio=late?[3,4]:[3,2],r=fast?[...ratio].reverse():ratio;
   const draw=sol=>grid('體積 (mL)','時間 (s)')+label2('實線','虛線',40)+
     join(2,k=>line(X+W*(k+1)/2,48,X+W*(k+1)/2,Y,grey,1,'3 4')+text(X+W*(k+1)/2,201,(k+1)*t))+
     join(2,k=>{
       const c=k?gold:blue,f=u=>at(k,u*2)/V;
       return trace(u=>[X+W*u,Y-132*f(u)],c,1,2.6).replace('stroke-dasharray="none"',k?'stroke-dasharray="7 4"':'stroke-dasharray="none"')+
       join(2,z=>{const u=z+1,x=X+W*u/2,y=Y-132*f(u/2);return dot(x,y,4,c)+text(x+(z?-6:4),y+(k===fast?-11:21),at(k,u),c,15)})+
       (sol?line(X+W*start/2,Y-132*f(start/2),X+W*end/2,Y-132*f(end/2),c,4,'3 4'):'');
     });
   const stem=`定溫定壓收集氣體，標示值為累積體積。第${start*t}至${end*t}秒間，`;
   const ans=r.join('：');
   return [stem+(adv?'甲、乙平均產氣速率比為何？':'哪組的平均產氣速率較大？'),draw(false),
    adv?pick4(ans,['3：2','2：3','3：4','4：3']):[ab(+(b>a)),ab(+(a>b)),'兩者相等','無法判斷'],
    '等長時間內，應比較體積增加量。',`甲增加 ${at(0,end)} − ${at(0,start)}＝${a} mL，乙增加 ${at(1,end)} − ${at(1,start)}＝${b} mL。速率比為 ${ans}。`,()=>draw(true),
    `第${t}、${2*t}秒，甲為${at(0,1)}、${at(0,2)}，乙為${at(1,1)}、${at(1,2)} mL。`];
 },false,24);

 add('II-3-G11','初速曲線與反應級數',i=>{
   const j=i>>1,n=j%3,a=1+Math.floor(j/3),factor=j%2?5:4,adv=i%2;
   const f=t=>n===0?.5:t**n;
   const draw=sol=>grid('初速 (相對值)','[A] (mM)')+chart(f,blue)+join(3,k=>{
     const t=(k+1)/3,x=X+t*W,y=Y-132*f(t);
     return guide(x,y)+text(x,201,(k+1)*a)+dot(x,y,4,gold)+text(x-8,y-10,(k+1)**n,gold);
   })+(sol?text(222,22,['零級','一級','二級'][n],gold):'');
   return ['定溫下只改變 A 的初濃度。'+(adv?`若速率式適用範圍不變，將 [A] 從 ${a} mM 調成 ${factor*a} mM，初速是原來的幾倍？`:'反應對 A 為幾級？'),draw(false),
    adv?pick4(factor**n+' 倍',[1,factor,factor**2,factor**3].map(v=>v+' 倍')):range(4,k=>['零級','一級','二級','三級'][(n+k)%4]),
    '固定其他條件，初速與 [A] 的 n 次方成正比。',`濃度加倍時初速變為 ${2**n} 倍，故為${['零','一','二'][n]}級。`+(adv?`濃度變為 ${factor} 倍，速率變為 ${factor} 的 ${n} 次方倍。`:''),()=>draw(true),
    `濃度為${a}、${2*a}、${3*a} mM，初速依序為1、${2**n}、${3**n}。`];
 },false,24);

 add('II-3-G12','兩步反應的活化能比較',i=>{
   const j=i>>1,rev=i%2,v=5*(1+j%4),mid=j%2?40:10,start=20,end=30;
   const p=70+v,q=75+5*Math.floor(j/4);
   const levels=[start,p,mid,q,end],names=['反應物','峰一','中間物','峰二','生成物'];
   const ea=[p-(rev?mid:start),q-(rev?end:mid)];
   const draw=sol=>text(180,21,'相對能量 (kJ/mol)',white,16)+line(23,35,23,188)+line(23,188,346,188)+
    join(4,k=>trace(t=>[46+70*(t+k),185-1.38*(levels[k]+(levels[k+1]-levels[k])*(1-Math.cos(Math.PI*t))/2)],blue))+
    join(5,k=>text(46+70*k,175-1.38*levels[k],levels[k],white)+text(46+70*k,209,names[k],grey,14))+
    (sol?join(2,k=>{const x=116+140*k+(rev?16:-16),y=185-1.38*levels[2*k+1];return arrow(x,y+1.38*ea[k],x,y,gold)+text(x+(rev?19:-19),y+.69*ea[k]+4,ea[k],gold,14)}):'');
   const ans=ea[0]===ea[1]?'兩者相等':ea[0]>ea[1]?'峰一':'峰二';
   return [rev?'由右往左反應，通過峰一與峰二所需的兩個局部活化能相差多少 kJ/mol？':'由左往右反應，通過哪個峰所需的局部活化能較大？',draw(false),
    rev?numbers(Math.abs(ea[0]-ea[1]),5):pick4(ans,['峰一','峰二','兩者相等','無法判斷']),
    '各步活化能要由該步的起點量到峰頂。',`峰一為 ${p} − ${rev?mid:start}＝${ea[0]}，峰二為 ${q} − ${rev?end:mid}＝${ea[1]} kJ/mol。`+(rev?`相差 ${Math.abs(ea[0]-ea[1])} kJ/mol。`:''),
    ()=>draw(true),levels.map((v,k)=>names[k]+v).join('、')];
 },false,24);

 add('II-3-G13','溫度與有效碰撞比例',i=>{
   const j=i>>1,hot=j%2,cut=.46+.04*Math.floor(j/2),adv=i%2;
   const scale=k=>k===hot?5:9;
   const f=(k,t)=>Math.sqrt(t)*scale(k)**1.5*Math.exp(-scale(k)*t)/4.25;
   const draw=sol=>grid('機率密度','動能')+text(173,21,'甲',blue)+text(228,21,'乙',gold)+
    join(2,k=>{const c=k?gold:blue;return chart(t=>f(k,t),c)+text(X+W/(2*scale(k))+(k===hot?25:0),Y-132*f(k,.5/scale(k))-10,ab(k),c)+
      (sol?join(42,m=>{const t=cut+(1-cut)*m/42;return line(X+t*W,Y,X+t*W,Y-132*f(k,t),c,1)}):'')})+
    line(X+W*cut,53,X+W*cut,Y,white,1.5,'4 4')+text(X+W*cut,44,'門檻',white,14);
   const target=adv?hot:1-hot;
   return ['同一種氣體在兩種溫度下的動能分布，總面積相等。'+(adv?'保持門檻不變，哪組粒子達到門檻的比例較高？':'哪組溫度較低？'),draw(false),
    [ab(target),ab(1-target),'兩者相同','無法判斷'],'升溫使分布變寬，峰值降低並向右移。',`${ab(hot)}溫度較高，其門檻右方的面積較大，達到門檻的粒子比例較高。`,()=>draw(true),`${ab(hot)}的峰較低且偏右，門檻在兩曲線交點右方。`];
 },false,12);

 add('II-3-G14','接觸面積與反應終點',i=>{
   const j=i>>1,adv=i%2,fast=j%2,t=2+Math.floor(j/2),V=20+10*(j%3),multiple=2+Math.floor(j/2)%2;
   const draw=sol=>grid('氣體體積 (mL)','時間 (s)')+text(190,20,'甲',blue)+text(248,20,'乙',gold)+
    line(X,50,X+W,50,grey,1,'4 3')+text(30,55,V)+text(30,121,V/2)+
    join(2,k=>{const c=k?gold:blue,tau=k===fast?1:multiple,x=X+W*tau/6;return chart(u=>1-2**(-6*u/tau),c)+guide(x,116)+dot(x,116,4,c)+text(x,201,t*tau)+text(180,k===fast?59:multiple===3?137:122,ab(k),c)+
      (sol?text(245,141+22*k,ab(k)+'：'+(k===fast?'粉末':'塊狀'),c,15):'')});
   return [`等質量的純碳酸鈣粉末與塊狀固體，分別加入相同過量鹽酸。其餘條件相同，忽略氣體溶解。`+(adv?`收集前 ${V/2} mL 氣體時，甲、乙平均產氣速率比為何？`:'哪條曲線對應粉末？'),draw(false),
    adv?[fast?'1：'+multiple:multiple+'：1',fast?multiple+'：1':'1：'+multiple,'1：1','4：1']:[ab(fast),ab(1-fast),'兩組皆為粉末','無法判斷'],
    '等量反應物完全反應時產氣總量相同，粉末接觸面積較大。',`${ab(fast)}用 ${t} 秒、${ab(1-fast)}用 ${multiple*t} 秒產生相同體積的氣體，前者平均速率為後者的 ${multiple} 倍。`,
    ()=>draw(true),`終點均為${V} mL，${ab(fast)}先達一半體積。`];
 },false,20);

 window.ChemVisual.motion.add('II-3-G15');
 window.ChemVisual.motion.add('II-3-G16');
 const orderNames=['零級','一級','二級','三級'];
 // 以濃度減半為取樣點。零、一、二級所需時間依序減半、相等、加倍。
 add('II-3-G15','濃度曲線與連續減半時間',i=>{
   const j=i>>1,n=j%3,a=16*(1+Math.floor(j/6)),h=2*(2+Math.floor(j/3)),adv=i%2;
   const ratio=2**(n-1),end=h*(1+ratio),last=h*ratio**2;
   const f=t=>[1-t/2,2**(-t),1/(1+t)][n];
   const draw=sol=>grid('[A] (mM)','時間 (s)')+chart(t=>f(t*end/h),blue)+
    [0,h,end].map((t,k)=>{
      const x=X+W*t/end,y=Y-132/2**k;
      return guide(x,y)+dot(x,y,4,gold)+text(30,y+5,a/2**k)+ (k?text(x,201,t):'');
    }).join('')+(sol?text(218,24,'依序耗時 '+h+'、'+(end-h)+' s',gold,15):'');
   return ['定溫定容下 A 分解，反應級數只可能為零、一或二級。'+(adv?
    `從圖中最後一點再降至 ${a/8} mM，還需幾秒？`:'依濃度連續減半的時間判斷，這是幾級反應？'),draw(false),
    adv?pick4(last+' s',[h/4,h,h*4,h*2].map(v=>v+' s')):pick4(orderNames[n],orderNames.slice(0,3).concat('無法判斷')),
    '濃度每減半一次，下一次減半所需時間在零級減半、一級不變、二級加倍。',
    `由 ${a} 降到 ${a/2} mM 用了 ${h} s，再降至 ${a/4} mM 用了 ${end} − ${h}＝${end-h} s。耗時${['減半','不變','加倍'][n]}，故為${orderNames[n]}。`+(adv?`下一段需要 ${last} s。`:''),
    u=>draw(true)+dot(X+W*u,Y-132*f(u*end/h),6,green),`時間為 0、${h}、${end} s 時，濃度依序為 ${a}、${a/2}、${a/4} mM。`];
 },false,24);
 add('II-3-G16','一級反應的速率與時間',i=>{
   const j=i>>1,adv=i%2,d=2+j%2,h=2+Math.floor(j/2)%3,v=d**4*(1+Math.floor(j/6));
   const draw=sol=>grid('速率 (μM/s)','時間 (s)')+chart(t=>d**(-2*t),blue)+
    join(3,k=>{const x=X+W*k/2,y=Y-132/d**k;
      return guide(x,y)+dot(x,y,4,gold)+(k?text(x,201,k*h):'')+text(x+(k?0:22),y-10,v/d**k,gold);
    })+(sol?text(227,21,'每 '+h+' s 除以 '+d,gold,16):'');
   const ask=adv?`速率首次降至 ${v/d**4} μM/s 時，從開始共過了幾秒？`:`第 ${3*h} 秒時，A 的消耗速率是多少？`;
   return ['定溫定容下 A 依一級反應分解。'+ask,draw(false),
    adv?pick4(4*h+' s',[2,3,4,5].map(k=>h*k+' s')):pick4(v/d**3+' μM/s',[1,2,3,4].map(k=>v/d**k+' μM/s')),
    '一級反應的速率正比於濃度。相同時間間隔內，速率剩下的比例固定。',
    `每 ${h} s，速率變為前一次的 1/${d}。速率依序為 ${range(adv?5:4,k=>v/d**k).join('、')} μM/s。`+(adv?`共有 4 段，經過 4 × ${h}＝${4*h} s。`:''),
    u=>draw(true)+dot(X+W*u,Y-132*d**(-2*u),6,green),`時間為 0、${h}、${2*h} 秒，速率為 ${v}、${v/d}、${v/d**2} μM/s。`];
 },true,24);
 
})();
