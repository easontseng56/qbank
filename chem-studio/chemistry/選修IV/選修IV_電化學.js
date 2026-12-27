(()=>{
 const {add,white,blue,gold,green,red,grey,bg,fmt,range,join,text,box,dot,path,line,arrow,trace,group,portion,plot,bars,table,particles,choices,numbers}=window.ChemVisual;

 const metals=[['Zn',-.76],['Fe',-.44],['Cu',.34],['Ni',-.25]];
 function cell(i){
  const l=metals[i%4],r=metals[(i%4+1+Math.floor(i/4))%4],right=l[1]<r[1];
  function draw(u=0,mode=''){
   const x=right?54:306,y=360-x;
   const bowl=join(2,j=>{
    const m=j?r:l,p=18+194*j,a=j?306:54,w=18+(j===Number(right)?8:-8)*u;
    return box(p,112,130,74,'none','#24465a',0)+path(`M${p} 84v102h130V84`)+box(a-w/2,67,w,100,white,'#564734',1)+text(p+65,210,`${m[0]}²⁺　${fmt(m[1])} V`)+text(p+(j?48:86),77,m[0],gold);
   });
   const salt='M107 137V99Q107 91 115 91H245Q253 91 253 99V137';
   return bowl+path('M54 67V29H306V67')+path(salt,'#bcaff3',12)+text(180,77,'KNO₃',white,15)+
   (mode==='wire'||mode==='current'?arrow(x,29,y,29,mode==='wire'?gold:grey)+dot(x+(y-x)*u,29,5,green)+text(180,18,'電子',green,15)+arrow(y,47,x,47,mode==='current'?gold:grey)+text(93,62,'傳統電流',white,14):'')+
   (mode==='salt'?join(2,j=>{const a=(right!==!!j)?253:107;return dot(180+(a-180)*portion(u,0,.65),91+46*portion(u,.65),5,j?gold:blue)+text(180+(a-180)*portion(u,0,.65)+(a>180?22:-22),114+46*portion(u,.65),j?'NO₃⁻':'K⁺',j?gold:blue,14)}):'');
  }
  return {l,r,right,draw,alt:`左電極${l[0]}，標準還原電位${fmt(l[1])} V；右電極${r[0]}，標準還原電位${fmt(r[1])} V，鹽橋為硝酸鉀。`};
 }
 const intro='原電池由標準狀態開始放電，圖中標示標準還原電位。';
 const dirs=['向右','向左','兩側都流入鹽橋','兩側都流出鹽橋'];
 for(const salt of [false,true])add(salt?'IV-2-G09':'IV-2-G08',salt?'鹽橋中的離子遷移':'外電路的電子與電流',i=>{
  const {l,r,right,draw,alt}=cell(i),rev=i%3===1,dir=right!==rev,ion=rev?'NO₃⁻':'K⁺';
  const ans=dir?0:1;
  const opts=salt?[dirs[ans],dirs[1-ans],'只在鹽橋中往返','進入外電路']: [dirs[ans],dirs[1-ans],'方向週期性改變','沒有淨流動'];
  return [intro+(salt?`鹽橋內的${ion}沿水平段往哪一側淨移動？`:`外電路上方水平導線中的${rev?'傳統電流':'電子'}方向為何？`),draw(),opts,
   salt?'陽離子往陰極槽，陰離子往陽極槽，以維持兩側電中性。':'電子由陽極流向陰極，傳統電流方向相反。',
   `${(right?l:r)[0]}的標準還原電位較低，為陽極，${(right?r:l)[0]}為陰極。因此${salt?ion:rev?'電流':'電子'}${opts[0]}。`,
   u=>draw(u,salt?'salt':rev?'current':'wire'),alt,salt?'觀察K⁺和NO₃⁻各自移往哪一杯。':'綠點代表電子，金色箭頭標示題目所問的方向。'];
 });
 add('IV-2-G10','放電後的離子組成',i=>{
  const {l,r,right,draw,alt}=cell(i),d=right?1:-1;
  const values=[[4+d,4-d],[4-d,4+d],[5,5],[3,3]];
  const drawIons=v=>group(0,28,particles([v[0]],[''],3),.5)+group(80,28,particles([0,v[1]],['',''],3),.5)+text(40,22,l[0]+'²⁺')+text(120,22,r[0]+'²⁺');
  return [intro+'兩槽起初各有4份圖示的二價金屬離子，每份代表相同莫耳數。放電至陰極析出1份金屬，過程中只有金屬及其二價離子參與電極反應。放電後兩槽的二價金屬離子數符合哪一圖？',draw(),choices(values,drawIons,v=>`左${v[0]}份、右${v[1]}份`),
   '陽極金屬溶解，陰極金屬離子還原。兩者電荷數相同，增減量相等。',`左槽${l[0]}²⁺${right?'增加':'減少'}1份，右槽${r[0]}²⁺${right?'減少':'增加'}1份。`,
   ()=>table([['金屬離子',l[0]+'²⁺',r[0]+'²⁺'],['放電前',4,4],['變化',right?'＋1':'−1',right?'−1':'＋1'],['放電後',...values[0]]],3),alt];
 });
 add('IV-2-G11','放電時兩電極的總質量',i=>{
  const {l,r,right,draw,alt}=cell(i),m={Zn:65.4,Cu:63.5,Fe:55.8,Ni:58.7},n=(i%3+1)*.1,delta=+((right?1:-1)*(m[r[0]]-m[l[0]])*n).toFixed(3);
  return [intro+`僅有圖示金屬及其二價離子參與電極反應，兩金屬的莫耳質量由左至右為${m[l[0]]}、${m[r[0]]} g/mol。轉移${fmt(2*n)} mol電子，兩極總質量變化量（末減初）為何？`,
   draw(),[delta,-delta,delta*2,0].map(x=>fmt(x)+' g'),'每轉移2 mol電子，陽極溶解1 mol金屬，陰極析出1 mol金屬。',
   `陰極析出${fmt(n)} mol，陽極溶解同樣的莫耳數，總質量變化為${fmt(n)} ×（${m[(right?r:l)[0]]} − ${m[(right?l:r)[0]]}）＝${fmt(delta)} g。`,
   u=>draw(u,'wire')+text(180,52,`總質量變化${fmt(delta*u)} g`,green,14),alt];
 },true);
 add('IV-2-G12','電流圖與鍍層質量圖',i=>{
  const j=i%3,a=1+Math.floor(i/3),b=[0,a/2,a*2][j];
  const f=(t,r)=>(Math.min(t,.5)+Math.max(0,t-.5)*r)*.58;
  const draw=u=>group(18,21,line(14,10,14,90)+line(14,90,150,90)+path(`M14 55H81V${90-35*b/a}H148`,blue,2)+line(81,11,81,90,grey,1,'3 3'),2)+text(180,19,`前半段${a} A，後半段${b} A`)+text(310,222,'時間')+
   (u==null?'':group(18,21,trace(x=>[14+x*134,90-78*f(x,b/a)],gold,u),2));
  return ['電鍍時，金屬離子足量，電流效率為100%。下列何圖為鍍層質量隨時間的變化？',draw(),choices(range(4,k=>(k+j)%4),k=>plot(t=>f(t,[0,.5,2,1][k])),k=>['後半段不變','後半段斜率減半','後半段斜率加倍','斜率不變'][k]),
   '鍍層質量的增加速率與電流成正比。',`電流由${a} A變成${b} A，後半段的斜率為前半段的${b/a}倍。`,
   u=>group(29,0,line(14,10,14,90)+line(14,90,270,90)+path(`M14 55H142V${90-35*b/a}H270`,blue,3)+line(14,110,14,190)+line(14,190,270,190)+trace(t=>[14+256*t,190-78*f(t,b/a)],gold,u)+line(142,8,142,190,grey,1,'3 3')+line(14+256*u,8,14+256*u,190,white,1))+
     text(80,26,'電流 I',blue)+text(91,127,'鍍層質量',gold)+text(280,216,'時間',grey)+text(101,216,'後段 '+fmt(b)+' A',grey,15),`前後兩段時間相等，電流依序為${a}、${b} A。`,'藍線為電流，黃線為累積鍍層質量，兩者共用時間軸。'];
 });
 add('IV-2-G13','電解水的集氣體積',i=>{
  const flip=i%2,v=5+i,askH=i%4<2,known=askH?v:2*v,target=askH?2*v:v;
  const pole=h=>h?'負極':'正極',gas=h=>h?'H₂':'O₂';
  function draw(solved){
   const bath=box(29,129,302,55,'none','#24465a',0)+path('M29 109V184H331V109')+line(30,129,330,129,blue,1.5)+text(180,173,'稀硫酸',white,15);
   const tubes=join(2,j=>{
    const h=j===flip,x=96+168*j,vol=h?2*v:v,mask=!solved&&h===askH;
    const y=h?118:78;
    return text(x,21,pole(h)+(solved?'  '+gas(h):''),gold,17)+
     box(x-32,39,64,93,'none',bg,0)+box(x-32,y,64,158-y,'none','#24465a',0)+
     line(x-32,y,x+32,y,blue,1.5)+join(9,k=>line(x-32,48+9*k,x-25+(k%2?0:4),48+9*k,grey,1))+
     (mask?box(x-32,40,64,90,'none','#36434a',0):'')+
     path(`M${x-33} 158V38H${x+33}V158`)+
     text(x+3,mask?90:67,mask?'？':vol+' mL',white,15)+
     box(x-5,137,10,36,white,'#80796c',1)+line(x,173,x,192,grey,2)+
     join(3,k=>dot(x+(k%2?6:-5),132-k*6,2,blue));
   });
   return bath+tubes+text(180,218,solved?'同溫同壓下　H₂：O₂ ＝ 2：1':'接直流電源・灰色遮罩處待求',grey,15);
  }
  return [`以惰性電極電解稀硫酸，僅生成氫氣和氧氣。忽略氣體溶解及逸失，體積均已換算至同溫同壓的乾燥狀態。${pole(askH)}收集的氣體有多少？`,draw(false),[target,known,askH?known/2:known*2,askH?known*3:known*1.5].map(x=>fmt(x)+' mL'),
  '2H₂O → 2H₂ ＋ O₂。負極產生氫氣，正極產生氧氣，同溫同壓下體積比為2：1。',`${pole(!askH)}收集${known} mL ${gas(!askH)}，${pole(askH)}的${gas(askH)}體積為${known}${askH?' × 2':' ÷ 2'}＝${target} mL。`,
  ()=>draw(true),`${pole(!askH)}收集${known} mL，${pole(askH)}體積未知。`];
 },true);
 add('IV-2-G14','電鍍的電流效率',i=>{
  const n=2+i%4,p=60+10*Math.floor(i/4),m=n*108*p/100;
  const data=[['電子總量',n+' mmol'],['鍍銀前','10.000 g'],['鍍銀後',(10+m/1000).toFixed(4)+' g']];
  return ['以Ag⁺溶液鍍銀，銀的莫耳質量為108 g/mol，質量增加均來自銀。電流效率約為多少？',text(180,23,`鍍銀　通過${n} mmol電子`)+window.ChemVisual.scale(85,'10.0000','g')+window.ChemVisual.scale(275,(10+m/1000).toFixed(4),'g')+box(53,83,64,15,grey,'#a77548')+box(243,80,64,18,white,'#a6afb9')+text(85,215,'鍍銀前')+text(275,215,'鍍銀後'),numbers(p,10,'%'),
   '電流效率等於實際析出量除以理論析出量，再乘以100%。',`理論析出${n*108} mg銀，實際增加${fmt(m)} mg，電流效率為${p}%。`,
   u=>text(180,24,'鍍銀質量（mg）')+bars(['理論','實際'],[n*108,m],n*108,u),data.flat().join('、')];
 },true);


 add('IV-2-T01','定量推理｜離子電量與析出量',i=>{
  const [s,z]=[['Ag⁺',1],['Cu²⁺',2],['Al³⁺',3]][i%3],n=2+Math.floor(i/3);
  return [`電解含${s}的熔融鹽，陰極只析出對應金屬，電流效率為100%。通過${n*z} mol電子可析出幾莫耳金屬？`,null,numbers(n,1,'mol'),
  '每個陽離子得到的電子數等於其所帶的正電荷數。',`每析出1 mol金屬需${z} mol電子，因此可析出${n*z} ÷ ${z}＝${n} mol。`,
  u=>text(180,22,'莫耳數')+bars(['通過的電子','析出的金屬'],[n*z,n],n*z,u)];
 },true);
})();
