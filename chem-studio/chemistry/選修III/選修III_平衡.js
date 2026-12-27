(()=>{
 const {add,white,blue,gold,green,red,grey,bg,fmt,range,join,text,box,dot,path,line,arrow,trace,group,portion,plot,bars,table,particles,choices,numbers}=window.ChemVisual;

 // A ⇌ B 為一級可逆反應。以等速率的起點為基準，擾動後由兩個初速推算共同終值。
 const graph=(a,b,u=1,mini=false,base=.4,K=1,conc=false)=>{
  const x=mini?10:32,y=mini?92:188,w=mini?142:300,h=mini?86:158;
  const e=t=>(1-Math.exp(-6*t))/(1-Math.exp(-6));
  const final=(a+K*b)/(1+K);
  const lineFor=(v,c,d)=>{
   const scale=conc?(d?Math.min(1,K):Math.min(1,1/K)):1;
   return path(`M${x} ${y-h*base*scale}H${x+w*Math.min(.26,u)}`+(u<.26?'':`V${y-h*v*scale}`+join(46,i=>{
   const t=i/45*(u-.26)/.74;
   return `L${x+w*(.26+.74*t)} ${y-h*scale*(v+(final-v)*e(t))}`;
  })),c,d?2:3,d)};
  return line(x,8,x,y,grey)+line(x,y,x+w,y,grey)+line(x+.26*w,y-h,x+.26*w,y,grey,1,'3 4')+lineFor(a,blue,'')+lineFor(b,gold,'5 4');
 };
 const legend=(a,b)=>text(97,22,'實線 '+a,blue)+text(248,22,'虛線 '+b,gold)+text(309,214,'時間');
 const desc=(a,b,base=.4)=>[a,b].map((v,i)=>(i?'虛線':'實線')+(v===base?'未突變':v>base?'突升':'突降')).join('、');
 for(const reverse of [false,true])add(reverse?'III-1-G04':'III-1-G03',reverse?'速率圖推回濃度圖':'濃度圖推回正逆反應速率',i=>{
  const d=(.12+.08*Math.floor(i/4))*(i%4<2?1:-1),s=.4+d;
  const values=[[s,.4],[.4,s],[s,s],[.4-d,.4-d]],j=[0,1,2,3,2,0,1,2,0,1,1,0][i];
  const [a,b]=values[j],opts=[values[j],...values.filter((_,k)=>k!==j)];
  const K=(i+Math.floor(i/4))%2?2:.5;
  const draw=(v,w,conc,mini=false)=>graph(v,w,1,mini,.4,K,conc);
  const label=reverse?['正反應','逆反應']:['[A]','[B]'];
  const solution=reverse?['[A]','[B]']:['正反應','逆反應'];
  return [`定溫下，A(g) ⇌ B(g)的正逆反應皆為一級，Kc＝${K}。平衡後瞬間改變一種物質的量或容器體積。哪一圖符合${reverse?'濃度':'速率'}變化？實線、虛線依序為${solution.join('、')}。`,
   draw(a,b,!reverse)+legend(...label),choices(opts,([v,w])=>draw(v,w,reverse,true),v=>desc(...v)),
   '正反應速率與[A]成正比，逆反應速率與[B]成正比。',
   `操作瞬間${desc(a,b)}。定溫時兩個速率常數各自固定，速率與對應濃度同方向突變。新平衡時正逆速率相等，[B] 則為 [A] 的 ${K} 倍。`,
   ()=>group(15,0,draw(a,b,true),.54)+group(15,106,draw(a,b,false),.54)+
    text(266,39,'濃度',white,16)+text(266,68,'實線 A　虛線 B',blue,14)+text(266,143,'反應速率',white,16)+text(266,172,'實線 正　虛線 逆',gold,14)+text(180,225,'時間 →　直虛線為操作時刻',grey,14),`${label.join('、')}依序以實線、虛線表示，${desc(a,b)}。平衡時[B]是[A]的${K}倍。`];
 });
 add('III-1-G05','體積改變後的平衡粒子數',i=>{
  const a=4+2*(i%3),b=2+Math.floor(i/3),small=i%2===0;
  const change=small?1:-1;
  const draw=([x,y])=>particles([x,y],['A','B'],5);
  const values=[[a-2*change,b+change],[a,b],[a-change,b+change],[a,b+change]];
  return [`2A(g) ⇌ B(g)已達平衡，圖中每個符號代表相同莫耳數。方框不表示實際體積。視為理想氣體，定溫將體積${small?'縮小':'增大'}，哪張粒子圖可能是新平衡？`,
   group(20,12,draw([a,b]),2),choices(values,draw,([x,y])=>`A有${x}份、B有${y}份`),
   '加壓有利於氣體莫耳數較少的一側，減壓則相反。',`反應向${small?'右':'左'}移動，每${small?'消耗':'生成'}2份A就${small?'生成':'消耗'}1份B，故可能有${values[0][0]}份A及${values[0][1]}份B。`,
   ()=>text(85,32,'原平衡')+text(275,32,'可能的新平衡')+group(5,55,draw([a,b]))+group(195,55,draw(values[0]))+arrow(168,105,192,105)+text(180,196,small?'消耗 2 份 A，生成 1 份 B':'消耗 1 份 B，生成 2 份 A',gold),`A有${a}份，B有${b}份。`];
 });
 add('III-1-G06','由平衡位移判斷反應熱',i=>{
  const hot=i%2===0,end=i%4<2,initial=3+i,delta=(hot===end?1:-1)*2;
  const draw=u=>text(180,26,'A(g) ⇌ B(g)　平衡時B的量（mol）')+bars(['改變前',hot?'升溫後':'降溫後'],[initial,initial+delta*u],initial+2);
  return ['密閉定容下只改變溫度，氣體視為理想氣體。依兩次平衡組成，正反應的反應熱有何特性？',draw(1),[end?'吸熱':'放熱',end?'放熱':'吸熱','反應熱為零','資料不足'],
  '升溫使平衡向吸熱方向移動，降溫使平衡向放熱方向移動。',`${hot?'升溫':'降溫'}後B${delta>0?'增加':'減少'}，平衡向${delta>0?'右':'左'}移動，所以正反應${end?'吸熱':'放熱'}。`,
  draw,`A與B可逆轉換，${hot?'升溫':'降溫'}前後平衡時B由${initial} mol變為${initial+delta} mol。`,'長條用來比較兩次平衡組成，中間高度僅示意變化方向。'];
 });
 add('III-1-G07','混合後的反應方向',i=>{
  const a=2+i%4,k=1+Math.floor(i/4),b=k*a+(i%3-1);
  const data=[['物質','A','B'],['混合後（mol）',a,b]];
  const dir=b===k*a?2:b<k*a?0:1,opts=['往右','往左','已達平衡','無法判斷'];
  return [`A(g) ⇌ B(g)的濃度平衡常數為${k}。定溫定容下，依剛混合時的組成，淨反應方向為何？`,window.ChemVisual.columns('剛混合時的量（mol）',['A','B'],[a,b]),range(4,j=>opts[(j+dir)%4]),
   '濃度反應商為[B]除以[A]，體積相同，可直接比較莫耳數的比值。',`Q＝${b} ÷ ${a}，${['小於','大於','等於'][dir]}平衡常數${k}，故${opts[dir]}。`,
   u=>text(180,26,'以目前A的量比較B（mol）')+bars(['實際B','依比例求B'],[b,k*a],k*a+1,u),data.flat().join('、')];
 });
 add('III-1-G08','加入催化劑後的平衡',i=>{
  const m=2+i%4,k=2+Math.floor(i/4),v=k*m;
  const remove=i%2===1,askForward=i%4<2,initial=remove?v:m,end=remove?m:v;
  const data=[['速率（mM/s）','正反應','逆反應'],['操作前',initial,initial],['操作後',askForward?'？':end,askForward?end:'？']];
  return [`定溫、定容下，${remove?'從已達平衡的系統移除催化劑':'向已達平衡的系統加入催化劑'}，忽略體積變化。表中問號處應填多少？`,table(data),numbers(end,1,'mM/s',1),
   '催化劑改變正逆反應速率，不改變平衡組成。',`${remove?'移除':'加入'}催化劑後，正逆反應速率一起${remove?'降低':'升高'}，兩者仍相等。由表中已知的${askForward?'逆':'正'}反應速率可知，兩者都是${end} mM/s。`,
   ()=>table([data[0],data[1],['操作後',end,end]],2),data.flat().join('、')];
 },true);


 add('III-1-T01','觀念推理｜惰性氣體與平衡',i=>{
  const [a,b]=[[1,1],[1,2],[2,1],[2,3],[3,2],[1,3]][Math.floor(i/2)],fixed=i%2===0;
  const j=fixed||a===b?2:a<b?0:1,opts=['向右移動','向左移動','不移動','無法判斷'];
  return [`假設理想氣體反應${a===1?'':a}A(g) ⇌ ${b===1?'':b}B(g)已達平衡。定溫、定${fixed?'容':'壓'}加入不參與反應的氦氣，平衡如何改變？`,null,range(4,k=>opts[(j+k)%4]),
  '判斷參與反應的氣體分壓是否改變。',fixed?'體積不變，A、B分壓都不變，平衡不移動。':`容器膨脹，A、B分壓同時下降。${a===b?'兩側氣體係數相同，平衡不移動。':'平衡朝氣體係數較大的一側移動。'}`,
  ()=>{
   const panel=(x,n)=>{
    const w=100+50*n*Number(!fixed);
    return box(x-w/2,48,w,109)+join(8,j=>dot(x+w*((j%4+.5)/4-.5),73+58*Math.floor(j/4),6,j%2?blue:gold))+
     (n?join(4,j=>text(x+w*((j+.5)/4-.5),107,'He',green,14)):'');
   };
   return panel(80,0)+panel(265,1)+text(80,30,'原平衡')+text(265,30,'加氦後瞬間')+arrow(142,104,180,104)+
    text(180,187,fixed?'定容，反應氣體分壓不變':'定壓，反應氣體分壓降低',gold,16)+text(180,217,'平衡判斷　'+opts[j],white,16);
  },null,'每個符號代表等量氣體，右圖尚未發生平衡位移。'];
 });

 // A ⇌ B，k正/k逆 = K。以原正逆速率為1，解析解為單指數趨近平衡。
 add('III-1-G09','濃度不相等時的動態平衡',i=>{
  const K=2+i%3,op=Math.floor(i/3),a=op===0?2:op===1?.5:1,b=op===2?2:op===3?.5:1;
  const end=(a+K*b)/(1+K);
  function pair(x,y,z,w,u=1,mini=false){
   const l=mini?12:25,h=mini?76:128,width=mini?138:306,base=mini?91:182;
   function lineFor(start,next,last,c,d){
    const f=t=>last+(next-last)*(Math.exp(-6*t)-Math.exp(-6))/(1-Math.exp(-6));
    const at=l+width*.24;
    return path(`M${l} ${base-h*start}H${l+width*Math.min(.24,u)}`+(u<.24?'':`V${base-h*next}`+join(41,j=>{
     const t=(u-.24)*j/40/.76;return `L${at+width*.76*t} ${base-h*f(t)}`;
    })),c,2.5,d);
   }
   return line(l,11,l,base)+line(l,base,l+width,base)+line(l+width*.24,base-h,l+width*.24,base,grey,1,'3 4')+
    lineFor(x,a*x,z,blue,'')+lineFor(y,b*y,w,gold,'5 4');
  }
  const x=.45/K,y=.45;
  const initial=pair(x,y,end*x,end*y)+legend('[A]','[B]');
  const s=end*.45,t=.45*(end>1?.66:1.35);
  const options=[[s,s],[s,t],[t,s],[t,t]];
  const label=([p,q])=>p===q?'最後相等且比原來'+(p>.45?'高':'低'):'最後正反應速率較'+(p>q?'高':'低');
  return [`定溫定容下，A ⇌ B正、逆反應均為一級，Kc＝${K}。圖中改變一種物質的量。哪一圖符合正、逆反應速率？實線為正反應，虛線為逆反應。`,
   initial,choices(options,([p,q])=>pair(.45,.45,p,q,1,true),label),
   '平衡時兩速率相等，濃度則須符合[B]與[A]的比值等於Kc。',
   `${a!==1?'[A]':'[B]'}瞬間${a+b>2?'上升':'下降'}，使${a!==1?'正':'逆'}反應先變${a+b>2?'快':'慢'}。最後兩速率相等，且皆比原先${s>.45?'高':'低'}。`,
   u=>group(10,2,pair(x,y,end*x,end*y,u),.52)+group(10,112,pair(.45,.45,s,s,u),.52)+text(258,39,'上圖　濃度')+text(258,68,'實線A、虛線B',grey,14)+text(258,151,'下圖　速率')+text(258,182,'實線正、虛線逆',grey,14)+text(177,226,'時間 →',grey,13),
   `起初[B]為[A]的${K}倍，${a!==1?'[A]':'[B]'}突變為原來的${a*b}倍，再逐漸達平衡。`,'兩圖共用時間軸。拖曳至虛線處，觀察哪條曲線先改變。'];
 });
})();
