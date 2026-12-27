// 必修 1-1。公開編號對應核心判斷，圖和解析共用同一組資料。
window.CalibrationMatter=(()=>{
 const D=window.CalibrationFoundationData;
 const {text,line,box,arrow,dot,path,white,grey,gold,green,blue,red,bg,join,fmt}=window.ChemVisual;
 const {shuffle,pick}=window.CalibrationDrills.examples(117);
 const groups={},labels={},types={};
 function section(key,name,make){labels[key]=name;groups[key]=make}
 function build(key,all){
   const out=[];
   function save(code,title,q){
     const id='B1:'+code;
     const pair=q.pair||code+':'+(q.diagram?JSON.stringify(q.diagram):q.question);
     types[code]=title;
     const meta={type:code+'　'+title,_templateId:id,pair,studyLevel:q.studyLevel||1,sourceId:q.sourceId};
     const item={...q,...meta};
     // 具備替換選項的舊題在抽卷時才產生最終題目，須保留現行題名與分級。
     if(q.atVariant)item.atVariant=index=>({...q.atVariant(index),...meta});
     out.push(item);
   }
   function add(code,title,level,pair,question,answer,opts,basis,why,art=null,numeric=false){
     const forcedOpts=[...new Set([answer,...opts])].map(String);
     if(forcedOpts.length<2||!basis||!why)throw Error(code+' '+question);
     const figureId=art?code+'-'+out.length:undefined;
     save(code,title,{question,answer:String(answer),forcedOpts,studyLevel:level,pair,numeric,
       atomPair:forcedOpts.length===2,displayMode:'text',figureId,
       diagram:art?{chem:figureId,alt:art[1],body:box(0,0,360,230,'none',bg,0)+art[0]}:null,
       solutionSVG:art?.[2]?box(0,0,360,230,'none',bg,0)+art[2]:undefined,
       showExplanation:true,chemExplanation:true,correctReason:why,visualNote:basis,
       explanation:{basis,steps:why,conclusion:String(answer),labels:['原理','推理','答案']}});
   }
   // 原版已驗證的裝置與操作題，保留圖和選項解析，統一抽題編號。
   function take(source,code,title,ids,level,adapt=q=>q){
     for(const item of all[source]||[]){
       if(!ids.split(' ').includes(item._templateId))continue;
       const q=adapt({...item});
       if(q)save(code,title,{...q,studyLevel:level||q.studyLevel,sourceId:item._templateId});
     }
   }
   groups[key](add,take);
   return out.sort((a,b)=>a.type.slice(0,3).localeCompare(b.type.slice(0,3)));
 }
 const choices=(n,unit,vs)=>[...new Set([n,...vs].filter(x=>x>=0).map(v=>fmt(v)+unit))].slice(0,4);
 const mark='甲乙丙丁';
 const degree=n=>fmt(n)+' °C';
 const salts=[...D.salts,'氯化銨','硫酸鉀','硝酸銨','氯化鈣'];
 
 const stable=['氯化鈉','氯化鉀','硫酸鉀','溴化鉀','溴化鈉','碘化鉀'];
 const solids=['石英砂','玻璃珠','瓷片','玻璃碎粒','粗砂'];
 function classify(add,key,code,noun,extra){
   const orig=D[key],half=orig.length/2,groups=[orig.slice(0,half).concat(extra[0]),orig.slice(half).concat(extra[1])];
   const cats=['物理'+noun,'化學'+noun],rule=key==='properties'?'判斷這項性質是否涉及生成新物質的能力。':'判斷過程中是否生成新物質。';
   groups.forEach((rows,k)=>rows.forEach(([name,why],i)=>{
     const other=groups[1-k],pair=code+name,reason=name+'，'+why+'，屬於'+cats[k]+'。';
     const post=(level,stem,a,opts,r)=>add(code,noun+'分類與比較',level,pair,stem,a,opts,rule,r);
     post(1,'「'+name+'」屬於哪一類'+noun+'？',cats[k],cats,reason);
     post(1,'下列哪一項屬於'+cats[k]+'？',name,shuffle(other).slice(0,3).map(r=>r[0]),reason);
     for(const same of [0,1]){
       const [ex,w]=pick((same?rows:other).filter(r=>r[0]!==name));
       const wrong=shuffle(same?other:rows.filter(r=>r[0]!==name)).slice(0,3);
       post(2,'哪一項與「'+name+'」的'+noun+'分類'+(same?'相同':'不同')+'？',ex,wrong.map(r=>r[0]),reason+ex+'，'+w+'，屬於'+cats[same?k:1-k]+'。');
     }
   }));
 }
 function table(head,rows){
   const n=head.length,h=190/(rows.length+1),w=342/n;
   return [head,...rows].map((row,i)=>row.map((cell,j)=>box(9+w*j,20+h*i,w,h,'#596974',i?bg:'#2d424d',0)+text(9+w*(j+.5),25+h*(i+.5),cell,i?white:gold,Math.min(16,Math.floor((w-5)/String(cell).length)))).join('')).join('');
 }
 section('properties','物理與化學性質、變化',(add,take)=>{
   classify(add,'properties','B01','性質',[
    [['鋁能導熱','熱傳導不改變成分'],['金的密度大於銀','可直接比較等體積金屬的質量'],['氦氣的密度比空氣小','測量密度無須反應'],['石英能刮傷玻璃','描述硬度'],['乾燥的氯化鈉晶體不易導電','描述電荷移動的難易'],['氬在室溫下為無色氣體','描述外觀與物態']],
    [['銅可被硝酸氧化','描述氧化反應'],['甲醇可燃','燃燒會產生新物質'],['鋅能與鹽酸產生氫氣','描述產氣反應'],['鎂能與氧形成氧化鎂','生成新化合物'],['氮氣可與氫氣合成氨','描述化合反應'],['氧化鈣能和二氧化碳化合','可形成碳酸鈣']]]);
   changeCases(add,take);
 });
 section('measurementB','量筒讀值、排水與密度',add=>{
   equipmentCases(add,true);
   function scale(x,h,unit,has,solved,hidden=false){
     const y=n=>190-7*n;
     let s=box(x-24,30,48,161,white,'#263339',4)+line(x-33,192,x+33,192,white,3);
     if(!hidden)s+=box(x-22,y(h),44,189-y(h),blue,'#255778',0)+line(x-22,y(h),x+22,y(h),gold,2);
     if(has)s+=box(x-14,162,28,24,grey,'#946342',7);
     for(let i=0;i<=20;i++){
       s+=line(x+24,y(i),x+(i%5?30:36),y(i),grey,1.3);
       if(i%5===0)s+=text(x+41,y(i)+5,i*unit,white,14,'start');
     }
     if(hidden)s+=text(x,106,'？',gold,23);
     if(solved)s+=text(x-32,y(h)+5,h*unit,green,16,'end');
     return text(x,21,has?'浸入後':'浸入前',grey,15)+s;
   }
   const metals=[['鋁',2.7],['銅',8.9],['鋅',7.1],['鐵',7.9],['金',19.3],['銀',10.5],['鉛',11.3],['錫',7.3],['鎳',8.9],['鈦',4.5]];
   for(const [i,[metal,d]] of metals.entries())for(let j=0;j<6;j++){
     const step=[1,2,5][j%3],a=5+(i+j)%7,v=2+(3*i+j)%6,b=a+v;
     const V=v*step,m=fmt(d*V),pair='cylinder'+[a,b,step];
     const art=(solve,hide)=>scale(64,a,step,false,solve)+scale(245,b,step,true,solve,hide&&!solve)+text(180,219,'每小格 '+step+' mL',grey,15);
     const fig=hide=>[art(false,hide),'量筒每格 '+step+' mL，初讀數 '+a*step+' mL'+(hide?'，末讀數待求。':'，末讀數 '+b*step+' mL。'),art(true,hide)];
     const diff='排水體積為 '+b*step+' − '+a*step+'＝'+V+' mL，等於金屬體積 '+V+' cm³。';
     const base='實心金屬完全浸沒，無氣泡、無溢水。';
     add('C02','量筒排水讀值',step===1?1:2,pair,base+'金屬的體積是多少？',V+' cm³',choices(V,' cm³',[b*step,a*step,V+step,V-step]),'排水體積等於末讀數減初讀數。',diff,fig(false),true);
     add('C03','密度與排水量',1,pair,'一塊質量 '+m+' g 的'+base+'密度是多少？',fmt(d)+' g/cm³',choices(d,' g/cm³',[d*2,d/2,d+step]),'密度等於質量除以體積。',diff+'密度為 '+m+' ÷ '+V+'＝'+d+' g/cm³。',fig(false),true);
     add('C03','密度與排水量',2,pair,'實心'+metal+'塊質量 '+m+' g，密度 '+d+' g/cm³。完全浸入水中，無氣泡、無溢水。量筒末讀數是多少？',b*step+' mL',choices(b*step,' mL',[V,a*step,b*step+step,b*step-step]),'先由質量和密度求體積，再加回初讀數。','體積為 '+m+' ÷ '+d+'＝'+V+' cm³，末讀數為 '+a*step+' ＋ '+V+'＝'+b*step+' mL。',fig(true),true);
   }
 });
 function changeCases(add,take){
   classify(add,'changes','B02','變化',[
    [['把冰磨成刨冰','只有形狀改變'],['液態氧汽化','氧分子未變'],['酒精揮發','乙醇只是由液態變成氣態'],['海水曬鹽','水蒸發後原有鹽類析出'],['熔融的金冷卻成固體','只發生凝固'],['磁選從砂中分出鐵屑','成分未變']],
    [['鋼絲絨燃燒','生成鐵的氧化物'],['麵團發酵產氣','酵母菌分解糖生成二氧化碳'],['生石灰與水生成熟石灰','生成氫氧化鈣'],['氫與氧反應生成水','氫氧重新結合成水'],['鎂與鹽酸產生氣泡','生成氫氣'],['二氧化碳與氫氧化鈉反應','生成碳酸鹽或碳酸氫鹽']]]);
   const evidence={
    '水沸騰':'液態水變成水蒸氣，分子仍是水','汽水開瓶':'原本溶解的二氧化碳逸出','加熱水使溶解的空氣逸出':'水中原有的氣體逸出',
    '鋅與稀鹽酸反應':'鋅與酸反應生成氫氣','雙氧水分解':'過氧化氫分解生成氧氣和水','小蘇打與白醋反應':'酸與碳酸氫鈉反應生成二氧化碳',
    '水凝固':'水結成冰，組成不變','食鹽水蒸發析晶':'原有的食鹽析出','碘蒸氣凝華':'氣態碘直接變為固態碘',
    '鐵釘表面生成鐵鏽':'鐵被氧化形成鐵鏽','鎂帶燃燒留下白色粉末':'鎂與氧反應生成氧化鎂','石灰水通入少量二氧化碳而混濁':'生成碳酸鈣沉澱',
    '紅墨水加水稀釋後變淡':'色素濃度降低，沒有生成新物質','藍色硫酸銅溶液加水後變淡':'溶液稀釋，銅離子濃度降低',
    '銅在空氣中加熱變黑':'銅氧化生成黑色氧化銅','銀飾硫化變黑':'銀飾表面生成硫化銀','蘋果切面氧化變褐':'切面成分氧化後生成有色物質',
    '冰熔化':'水分子不變','乾冰昇華':'二氧化碳由固態直接變為氣態','液態水汽化':'水分子不變',
    '碳酸鈣受熱分解':'生成氧化鈣和二氧化碳','碳酸氫鈉受熱分解':'生成碳酸鈉、水與二氧化碳'
   };
   take('changes','B03','相似現象的判別','B1x:changes:evidence',2,q=>{
     const names=[...q.question.matchAll(/「([^」]+)」/g)].map(m=>m[1]);
     const why=names.map(n=>n+'時，'+evidence[n]+'。').join('');
     return {...q,chemExplanation:true,pair:q.question.split('。')[0],correctReason:why,
      explanation:{...q.explanation,basis:'即使外觀相似，也要分別檢查是否生成新物質。',steps:why}};
   });
   for(const [feature,a,b,w,z] of [
     ['放熱','水蒸氣凝結','甲烷燃燒','水分子不變','生成二氧化碳與水'],
     ['放熱','水凝固','鹽酸與氫氧化鈉中和','水只改變排列','氫離子與氫氧根離子生成水'],
     ['發光','隔絕氧氣的鎢絲受熱白熾','鎂帶燃燒','隔絕氧氣的鎢絲因高溫發光','生成氧化鎂'],
     ['變成白色固體','水蒸氣凝華成白霜','鈣與氧反應','冰仍是水','生成氧化鈣'],
     ['出現白霧或白煙','水蒸氣冷凝成霧','氨與氯化氫形成白煙','小液滴仍是水','生成氯化銨固體']]){
     for(const i of [0,1])add('B03','相似現象的判別',2,'evidence'+a,'「'+a+'」和「'+b+'」都可能'+feature+'。何者'+(i?'有':'沒有')+'生成新物質？',[a,b][i],[a,b],'外觀或熱效應不能單獨證明化學變化。',a+'時，'+w+'。'+b+'時，'+z+'。');
   }
 }
 const states=['固態','液態','氣態'];
 const transitions=[[0,1,'熔化'],[1,0,'凝固'],[1,2,'汽化'],[2,1,'凝結'],[0,2,'昇華'],[2,0,'凝華']];
 function particles(x,state,flip){
   const pts=[[15,22],[57,14],[90,26],[35,49],[79,61],[13,76],[44,91],[97,94],[60,119],[17,119],[102,126],[68,40]];
   return box(x,39,122,148,grey,'#253239')+join(12,i=>{
     const a=i%4,b=Math.floor(i/4);
     const [u,v]=state===2?pts[i]:state===0?[25+a*24,81+b*24]:[18+a*25+([1,7,3,10,12,8,15,11,0,5,0,3][i]),83+b*22+(i*7%9)];
     return dot(x+(flip?122-u:u),39+v,9,blue,white);
   });
 }
 function curve(t,lo,focus,solve,cool){
   const hi=lo+60,vals=[lo-30,lo,lo,hi,hi,hi+30],X=n=>58+278*n/t[5],Y=n=>solve?151-(n-lo)*.91:155-(n-lo);
   if(cool)vals.reverse();
   let g=text(8,solve?48:18,'溫度（°C）',white,14,'start')+text(347,224,(cool?'冷卻':'加熱')+'時間（min）',white,14,'end')+
    line(58,solve?55:26,58,186,grey)+line(58,186,343,186,grey);
   if(solve){
     const phases=['固態','固液共存','液態','液氣共存','氣態'];
     if(cool)phases.reverse();
     phases.forEach((phase,i)=>{
       const active=focus.includes(i),x=[27,104,180,256,333][i];
       g+=text(x,21,phase,active?gold:grey,14);
       if(i<4)g+=text([59,147,213,300][i],21,'→',grey,14);
     });
   }
   for(const n of [lo-30,lo,hi,hi+30])g+=text(49,Y(n)+5,fmt(n),white,14,'end')+line(58,Y(n),336,Y(n),grey,1,'4 4');
   t.forEach((v,i)=>{
     const x=X(v),y=Y(vals[i]);
     if(i)g+=line(x,y,x,186,grey,1,'3 4');
     g+=text(x,202,v,white,14);
     if(i===5)return;
     const a=X(t[i+1]),b=Y(vals[i+1]),hot=focus.includes(i);
     g+=line(x,y,a,b,hot?gold:blue,hot?4:3);
     if(hot)g+=dot((x+a)/2,(y+b)/2,5,white,bg);
     if(solve&&hot&&y===b)g+=text((x+a)/2,y-13,(t[i+1]-v)+' 分',green,13);
   });
   return g;
 }
 // 1-1 heat 開始
 // 教師指定的進階熱平衡。熱量用 cal，取高中常用近似值，質量以 g 計。
 function thermalCases(add){
   const temps=(v,arr)=>[...new Set([v,...arr].map(degree))].slice(0,4);
   const common='隔熱且不計容器吸熱，';
   const heatFig=(a,b,sol)=>[table(['樣品','質量 (g)','初溫 (°C)'],[a,b]),
      [a,b].map(([name,m,t])=>name+' '+m+' g、'+degree(t)).join('；'),sol];
   // 混合時刻至達平衡的過程不連線，避免暗示已知傳熱速率。
   function mixGraph(a,b,tf){
     const low=Math.min(a[2],b[2]),high=Math.max(a[2],b[2]),y=v=>161-104*(v-low)/(high-low);
     const draw=sol=>{
       let g=text(10,19,'溫度 (°C)',white,14,'start')+text(336,19,'僅記錄混合前與平衡後',grey,13,'end')+
         path('M48 31V181H340',white,1.8)+line(172,32,172,181,grey,1.3,'4 3')+
         text(172,201,'混合',white,14)+text(280,201,'達平衡後',green,14)+text(337,222,'時間',white,14,'end');
       for(const [name,m,t] of [a,b]){
         const c=t===low?blue:gold,h=y(t);
         g+=line(49,h,172,h,c,3)+text(38,h+5,t,white,15,'end')+text(111,h-9,name+' '+m+' g',c,15);
       }
       return g+(sol?line(237,y(tf),332,y(tf),green,3)+text(284,y(tf)-9,degree(tf),green,16):
         box(236,37,97,136,grey,'#263239')+text(284,112,'？',white,23));
     };
     return [draw(false),[a,b].map(([n,m,t])=>n+' '+m+' g、'+degree(t)).join('，')+'，求平衡溫度。',draw(true)];
   }
   function balance(lines){
     return lines.map(([label,n],i)=>box(13,14+i*69,334,60,grey,i===2?'#183c39':'#273136')+
       text(25,51+i*69,label,i===2?green:white,16,'start')+text(332,51+i*69,n,i===2?green:gold,16,'end')).join('');
   }
   // 五段共用一份溫度、時間、功率與質量。斜段以 Q = mcΔT，平台以 Q = mL 計。
   for(const [j,times] of [[2,3,4,6,2],[3,4,6,7,2],[2,2,6,8,3],[4,3,6,5,2],[2,4,8,6,3],[3,5,4,7,2]].entries())for(const cool of [false,true])for(const factor of [1,2]){
     const mass=(j%3+1)*60,P=mass/60*15*factor,lo=[-10,20,40,0,30,10][j],dt=cool?[...times].reverse():times,t=[0];
     for(const d of dt)t.push(t.at(-1)+d);
     const y=[lo-30,lo,lo,lo+60,lo+60,lo+90];if(cool)y.reverse();
     const names=cool?['氣態','凝結','液態','凝固','固態']:['固態','熔化','液態','沸騰','氣態'];
     const heat=cool?'放熱':'吸熱',work=cool?'放熱功率':'加熱功率',dir=cool?'冷卻':'加熱',given='假想純物質在定壓下以固定功率'+heat+'，忽略容器熱容量與熱損失。';
     const pair='full:'+ [mass,P,lo,Number(cool),...dt],data='質量 '+mass+' g，',power=work+'為 '+P+' W，',unit=' J/(g·°C)';
     const rule='功率是每秒傳遞的熱量，1 W＝1 J/s。斜段的熱量＝質量 × 比熱 × 溫差大小。';
     const change='平台期間溫度不變，每克相變熱量＝功率 × 秒數 ÷ 質量。';
     const fig=ids=>[curve(t,lo,[],false,cool),dir+'曲線，時間（分）'+t.join('、')+'，溫度（°C）'+y.join('、')+'。',curve(t,lo,ids,true,cool)];
     function ask(ids,stem,n,u,wrong,why,hint=rule){
       add('D04','溫度變化與熱量',2,pair,given+stem,fmt(n)+u,choices(n,u,[...wrong,n*2,n/2,n*3]),hint,why,fig(ids),true);
     }
     const info=i=>{
       const d=Math.abs(y[i+1]-y[i]),s=60*dt[i],Q=P*s,C=d?Q/(mass*d):0,L=Q/mass;
       const label=names[i],desc=label+'段從第 '+t[i]+' 到第 '+t[i+1]+' 分鐘，共 '+dt[i]+' × 60＝'+s+' s。'+(d?'溫差為 '+d+' °C。':'溫度維持 '+degree(y[i])+'。');
       return {d,s,Q,C,L,label,desc};
     };
     for(const i of [0,2,4]){
       const {d,s,Q,C,label,desc}=info(i);
       const known=label+'比熱為 '+fmt(C)+unit+'，';
       ask([i],data+power+'求'+label+'比熱。',C,unit,[C/60,C*d/60,C*60],desc+heat+'量為 '+P+' × '+s+'＝'+Q+' J。比熱＝'+Q+' ÷（'+mass+' × '+d+'）＝'+fmt(C)+unit+'。');
       ask([i],data+known+'求'+work+'。',P,' W',[P*60,P/60,Q],desc+heat+'量為 '+mass+' × '+fmt(C)+' × '+d+'＝'+Q+' J。功率＝'+Q+' ÷ '+s+'＝'+P+' W。');
       ask([i],power+known+'樣品質量為多少？',mass,' g',[mass/60,mass*2,mass/2],desc+heat+'量為 '+P+' × '+s+'＝'+Q+' J。質量＝'+Q+' ÷（'+fmt(C)+' × '+d+'）＝'+mass+' g。');
     }
     const ref=info(2),known='液態比熱為 '+fmt(ref.C)+unit+'，';
     for(const i of [1,3]){
       const {s,Q,L,label,desc}=info(i),verb=cool?'放出':'吸收';
       const required='每克物質在'+label+'時'+verb+'多少熱量？';
       const getL=desc+'每克'+verb+' '+P+' × '+s+' ÷ '+mass+'＝'+L+' J/g。';
       ask([i],data+power+required,L,' J/g',[Q,L/60,Q/60],getL,change);
       ask([i],data+'每克物質在'+label+'時'+verb+' '+L+' J，求'+work+'。',P,' W',[P*60,P/60,Q],desc+'功率＝'+mass+' × '+L+' ÷ '+s+'＝'+P+' W。',change);
       ask([2,i],data+known+required,L,' J/g',[L/60,Q,ref.L],ref.desc+'功率＝'+mass+' × '+fmt(ref.C)+' × 60 ÷ '+ref.s+'＝'+P+' W。'+getL,rule+change);
       const mult=[2,4][j%2];
       ask([i],data+power+'若僅把功率改為 '+(mult*P)+' W，完成'+label+'需要幾分鐘？',dt[i]/mult,' min',[dt[i],dt[i]*mult,t[i+1]],desc+'相變熱量相同，功率變為 '+mult+' 倍，所需時間變為原來的 '+fmt(1/mult)+' 倍。時間＝'+dt[i]+' ÷ '+mult+'＝'+fmt(dt[i]/mult)+' min。','同樣質量在相同壓力下完成同一相變，所需時間與功率成反比。');
       const f=dt[i]%2===0?2:3,elapsed=dt[i]/f,at=t[i]+elapsed;
       if(Number.isInteger(at))ask([i],data+'第 '+at+' 分鐘時，已有多少克完成'+label+'？',mass/f,' g',[mass,mass-mass/f,mass/4],desc+'經過 '+at+' − '+t[i]+'＝'+elapsed+' 分鐘，完成的質量＝'+mass+' × '+elapsed+' ÷ '+dt[i]+'＝'+fmt(mass/f)+' g。','功率固定，平台內完成相變的質量與已經過的時間成正比。');
     }
     const solid=cool?4:0,gas=cool?0:4;
     for(const i of [solid,gas]){
       const {C,d,label,desc}=info(i);
       ask([2,i],known+'求'+label+'比熱。',C,unit,[ref.C,ref.C*ref.C/C,ref.C*dt[i]/dt[2]],ref.desc+desc+'每秒每克交換熱量相同，所以'+label+'比熱＝'+fmt(ref.C)+' ×（'+dt[i]+' ÷ '+dt[2]+'）×（60 ÷ '+d+'）＝'+fmt(C)+unit+'。','同一樣品功率固定，比熱與每度溫差所需的時間成正比。');
     }
     const compare=[solid,2,gas],rates=compare.map(i=>info(i).C);
     for(const high of [false,true]){
       const target=(high?Math.max:Math.min)(...rates),ans=compare.filter((i,k)=>rates[k]===target).map(i=>names[i]).join('、');
       const opts=['固態','液態','氣態',ans.includes('、')?ans:'固態、氣態'];
       {
         const why=compare.map(i=>names[i]+'段為 '+dt[i]+' 分鐘、溫差 '+info(i).d+' °C').join('，')+'。換算每變化 30 °C 所需時間依序為 '+compare.map(i=>fmt(dt[i]*30/info(i).d)).join('、')+' 分鐘，因此'+ans+'比熱最'+(high?'大':'小')+'。';
         add('D04','溫度變化與熱量',2,pair,given+'比較固、液、氣三態的比熱。比熱最'+(high?'大':'小')+'的物態有哪些？請選完整組合。',ans,opts,
           '功率、質量相同，比較三段斜線每變化相同溫度所花的時間。時間越長，比熱越大。',why,fig(compare));
       }
     }
     const seconds=t[5]*60,total=P*seconds;
     ask([0,1,2,3,4],data+known+'從開始至圖示結束，共'+heat+'多少？',total/1000,' kJ',[ref.Q/1000,(total-P*60*(dt[1]+dt[3]))/1000,total/60/1000],ref.desc+'功率＝'+mass+' × '+fmt(ref.C)+' × 60 ÷ '+ref.s+'＝'+P+' W。全程包含兩段平台，共 '+t[5]+' 分鐘。總熱量＝'+P+' × '+seconds+' ÷ 1000＝'+fmt(total/1000)+' kJ。',rule+'平台期間仍持續傳熱。');
   }
   // 用熱容量決定溫差比例，避免算完才對選項四捨五入。
   for(const cold of [10,20,25])for(const [m,n] of [[100,100],[100,200],[300,100],[100,300]])for(const [ca,cb] of [[1,1],[1,0.5],[0.5,1]])for(const size of [1,2]){
     const a=m*ca,b=n*cb,hot=cold+(a+b)/10,tf=cold+b/10;
     if(hot>95)continue;
     const water=ca===cb,u=m*size,v=n*size;
     const intro=water?'混合兩份水，水的比熱為 1 cal/(g·°C)。':'混合兩種假想液體，甲、乙的比熱依序為 '+ca+'、'+cb+' cal/(g·°C)。';
     const why='甲每升高 1 °C 吸熱 '+a*size+' cal，乙每降低 1 °C 放熱 '+b*size+' cal。設末溫為 T，'+a*size+' ×（T − '+cold+'）＝'+b*size+' ×（'+hot+' − T）。解得 '+degree(tf)+'。';
     add('D05','混合後的溫度',water?1:2,'mix:'+ [u,v,cold,hot,ca,cb],intro+common+'無反應、相變或額外混合熱。平衡後溫度是多少？',
       degree(tf),temps(tf,[(cold+hot)/2,cold+hot-tf,cold+5,hot-5,cold,hot]),'熱液放出的熱量等於冷液吸收的熱量。',why,
       size===1?mixGraph(['甲',u,cold],['乙',v,hot],tf):heatFig(['甲',u,cold],['乙',v,hot],balance([['甲升溫',degree(tf-cold)],['乙降溫',degree(hot-tf)],['平衡溫度',degree(tf)]])),true);
   }
   // 平衡容器維持常壓，無熱量與物質散失。達到相變溫度後再比較潛熱。
   for(const steam of [false,true])for(const w of (steam?[90,180,270]:[80,160,240]))for(const t of (steam?[10,40,70]:[20,40,60])){
     const material=steam?'水蒸氣':'冰',boundary=steam?100:0,L=steam?540:80;
     const capacity=w*Math.abs(t-boundary),edge=capacity/L,word=steam?'凝結':'熔化',verb=steam?'放出':'吸收';
     for(const m of [edge/2,edge,edge+5,edge+15]){
       const pair='latent:'+material+':'+w+':'+t+':'+m,full=m*L,remaining=+(Math.max(0,m-edge)).toFixed(4);
       const tf=boundary+(steam?-1:1)*Math.max(0,capacity-full)/(w+m);
       const temp=+tf.toFixed(1),energy=Math.min(capacity,full),delta=Math.abs(t-boundary);
       const stem='1 atm 隔熱可變容積容器中，純水與'+material+'達平衡，無物質逸出，忽略容器吸熱。水的比熱為 1 cal/(g·°C)，每克'+material+word+verb+' '+L+' cal。';
       const why='原有的水'+(steam?'升':'降')+'至 '+degree(boundary)+' 需要'+(steam?'吸收':'放出')+' '+w+' × '+delta+'＝'+capacity+' cal。'+material+'全數'+word+'會'+verb+' '+m+' × '+L+'＝'+full+' cal。';
       const result=remaining?'只能'+word+' '+capacity+' ÷ '+L+'＝'+edge+' g，剩 '+remaining+' g '+material+'，末溫維持 '+degree(boundary)+'。':
         full===capacity?'熱量恰好相等，全部'+word+'，末溫恰為 '+degree(boundary)+'。':
         '全部'+word+'後共有 '+(w+m)+' g 水。末溫＝'+boundary+(steam?' − ':' ＋ ')+'（'+capacity+' − '+full+'）÷ '+(w+m)+' ≈ '+degree(temp)+'。';
       const fig=heatFig(['液態水',w,t],[material,m,boundary],balance([['已'+word,fmt(energy/L)+' g'],['剩餘'+material,fmt(remaining)+' g'],['平衡溫度',degree(temp)]]));
       const rule='先比較水到達相變溫度時的熱量與全部'+word+'所需交換的熱量。';
       const ask=(q,a,opts)=>add('D06','冰、水與水蒸氣',2,pair,stem+q,a,opts,rule,why+result,w>=180&&q.startsWith('末溫')?mixGraph(['液態水',w,t],[material,m,boundary],temp):fig,true);
       ask('末溫是多少？必要時取至小數第一位。',degree(temp),temps(temp,[boundary,+((t+boundary)/2).toFixed(1),t,steam?90:10,steam?80:20]));
       ask('最後剩下多少克未'+word+'的'+material+'？',fmt(remaining)+' g',choices(remaining,' g',[0,m,edge/2,m/2,m/4,edge/4]));
     }
   }
 }
 // 1-1 heat 結束
 // 1-1 相界熱量 開始
 // 相圖與分段熱量共用熔點、沸點及熱性質。1 atm 水平線通過兩個精確交點。
 function phaseEnergy(add){
   for(const melt of [20,40])for(const boil of [100,120])for(const mass of [10,20,50])for(const cool of [false,true])for(const [lo,hi] of [[0,80],[60,150],[0,150]]){
     const X=t=>64+1.7*t,a=X(melt),b=X(boil),r=a-19,from=cool?hi:lo,to=cool?lo:hi;
     const draw=sol=>{
       let g=text(8,18,'P (atm)',grey,14,'start')+text(340,18,'假想物質的相圖',white,15,'end')+
         arrow(42,180,345,180,white)+arrow(42,180,42,25,white)+text(336,221,'T (°C)',grey,14,'end')+
         path('M43 173 Q'+(r-12)+' 164 '+r+' 146 L'+a+' 102 L'+(a+30)+' 32',blue,2.5)+
         path('M'+r+' 146 Q'+((r+b)/2)+' 140 '+b+' 102 Q'+(b+35)+' 76 328 35',blue,2.5)+
         dot(r,146,4,white)+dot(328,35,4,white)+text(67,78,'固',white,15)+text(190,66,'液',white,15)+text(291,152,'氣',white,15)+
         line(42,102,339,102,grey,1.4,'5 3')+text(33,107,'1',gold,15,'end');
       for(const t of [0,melt,boil,150]){
         g+=text(X(t),200,t,white,14)+line(X(t),180,X(t),102,grey,1,'3 4');
       }
       if(sol){
         g+=arrow(X(from),102,X(to),102,gold);
         for(const [t,n] of [[melt,'熔點'],[boil,'沸點']])if(lo<t&&t<hi)g+=dot(X(t),102,5,green)+text(X(t),91,n,green,14);
       }
       return g;
     };
     const cp=[1,2,1.5],fusion=mass===20?60:80,vapor=mass===50?220:200;
     const segments=[];
     function step(n,f,v){segments.push([n,f,v])}
     if(lo<melt){step('固態','1 × '+(melt-lo),melt-lo);step(cool?'凝固':'熔化',String(fusion),fusion)}
     const gap=Math.min(hi,boil)-Math.max(lo,melt);
     step('液態','2 × '+gap,2*gap);
     if(hi>boil){step(cool?'凝結':'汽化',String(vapor),vapor);step('氣態','1.5 × '+(hi-boil),1.5*(hi-boil))}
     if(cool)segments.reverse();
     const sum=segments.reduce((z,e)=>z+e[2],0),Q=mass*sum,op=cool?'放出':'吸收',pair='cross:'+ [melt,boil,mass,from,to,fusion,vapor];
     const info='1 atm 下，'+mass+' g 純物質由 '+degree(from)+(cool?' 冷卻':' 加熱')+'至 '+degree(to)+'。固、液、氣比熱依序為 '+cp.join('、')+' J/(g·°C)，熔化熱、汽化熱依序為 '+fusion+'、'+vapor+' J/g。';
     const basis='沿 1 atm 水平線判斷經過哪些相區與相界。溫度改變計入比熱，跨越相界另計相變熱。';
     const steps='熔點 '+degree(melt)+'，沸點 '+degree(boil)+'。依序經過'+segments.map(e=>e[0]).join('、')+'。每克'+op+' '+segments.map(e=>e[1]).join(' ＋ ')+'＝'+sum+' J。共 '+mass+' × '+sum+'＝'+Q+' J。';
     const fig=[draw(false),'1 atm 交點在 '+melt+' °C 與 '+boil+' °C。',draw(true)];
     const sensible=segments.filter(e=>e[0].endsWith('態')).reduce((s,e)=>s+e[2],0),watts=mass*2;
     for(const timed of [false,true]){
       const u=timed?' s':' kJ',f=timed?watts:1000,n=Q/f;
       const ask=timed?'若每秒'+op+' '+watts+' J，全程需時多久？':'全程'+op+'多少熱量？';
       add('D07','相圖與分段熱量',2,pair,info+ask,fmt(n)+u,choices(n,u,[mass*sensible/f,mass*(sum-sensible)/f,mass*(hi-lo)*2/f,n*2,n/2]),basis,steps+(timed?'時間＝'+Q+' ÷ '+watts+'＝'+n+' s。':'換算得 '+fmt(n)+' kJ。'),fig,true);
     }
   }
 }
 // 1-1 相界熱量 結束
 section('statesB','物質三態、溫度曲線與熱平衡',add=>{
   thermalCases(add);
   phaseEnergy(add);
   const materials=[['水',0,100],['乙醇',-114,78],['汞',-39,357],['溴',-7,59],['氧',-219,-183],['氮',-210,-196],['氯',-101,-34],['苯',6,80],['碘',114,184],['乙酸',17,118],['氬',-189,-186],['甲醇',-98,65],['丙酮',-95,56],['甲烷',-183,-162],['氨',-78,-33],['金',1064,2836],['銅',1085,2560],['鋁',660,2519]];
   for(const [name,lo,hi] of materials)for(const j of [0,1,2]){
     const gap=[5,10,20][j],ts=[lo-gap,[lo+1,Math.floor((lo+hi)/2),hi-1][j],hi+gap];
     const intro='1 atm 下，'+name+'的熔點約為 '+degree(lo)+'，沸點約為 '+degree(hi)+'。';
     const rule='定壓下，低於熔點是固態，兩點之間是液態，高於沸點是氣態。';
     ts.forEach((v,i)=>{
       const pair='state'+name+v,why=[degree(v)+' 低於熔點 '+degree(lo),degree(lo)+' ＜ '+degree(v)+' ＜ '+degree(hi),degree(v)+' 高於沸點 '+degree(hi)][i]+'，故為'+states[i]+'。';
       add('D01','熔沸點與物態',1,pair,intro+degree(v)+' 時的穩定物態為何？',states[i],states,rule,why);
       add('D01','熔沸點與物態',1,pair,intro+'哪個溫度對應'+states[i]+'？',degree(v),ts.map(degree),rule,why);
     });
   }
   for(let i=0;i<materials.length;i+=2){
     const pair=materials.slice(i,i+2);
     for(const temp of [-150,25,90,150]){
       const tags=pair.map(([,m,b])=>states[temp<m?0:temp>b?2:1]);
       const chart=table(['物質','熔點（°C）','沸點（°C）'],pair.map(([n,m,b])=>[n,fmt(m),fmt(b)]));
       const ans=tags.join('、');
       add('D01','熔沸點與物態',2,'dual'+i+temp,'表列 1 atm 下的近似值。'+degree(temp)+' 時，由上到下兩種物質的穩定物態依序為何？',ans,shuffle(states.flatMap(a=>states.map(b=>a+'、'+b))).filter(x=>x!==ans).slice(0,3),'分別比較同一溫度與兩列熔、沸點。',pair.map(([n,m,b],k)=>n+'的熔、沸點為 '+degree(m)+'、'+degree(b)+'，'+degree(temp)+[' 低於熔點',' 介於兩者間',' 高於沸點'][states.indexOf(tags[k])]+'，為'+tags[k]).join('。')+'。',[chart,pair.map(r=>r.join('、')).join('。')]);
     }
   }
   transitions.forEach(([a,b,name],i)=>{
     for(const flip of [false,true]){
       const draw=(solved,reverse=false)=>particles(16,a,flip)+particles(222,b,!flip)+(reverse?arrow(213,111,147,111):arrow(147,111,213,111))+text(77,211,solved?states[a]:'變化前')+text(283,211,solved?states[b]:'變化後')+text(180,23,solved?(reverse?'逆向為'+transitions[i^1][2]:name):'同一純物質',gold,16);
       const fig=[draw(false),'同種粒子在兩個容器中，箭頭指向右方。',draw(true)];
       const heat=a<b?'吸熱':'放熱',why=states[a]+'直接變為'+states[b]+'稱為'+name+'，過程'+heat+'。';
       const basis='固態粒子規則排列，液態緊密而不規則，氣態間距較大。';
       add('D02','相變與吸放熱',1,'particle'+i+flip,'依粒子排列示意圖判斷，箭頭表示哪一種直接相變？',name,[1,2,3].map(d=>transitions[(i+d)%6][2]),basis,why,fig);
       add('D02','相變與吸放熱',2,'particle'+i+flip,'圖中相變逆向進行時，名稱和吸放熱如何配對？',transitions[i^1][2]+'、'+(a<b?'放熱':'吸熱'),[name,transitions[i^1][2]].flatMap(t=>[t+'、吸熱',t+'、放熱']),basis,why+'逆向為'+transitions[i^1][2]+'，熱量傳遞方向也相反。',[fig[0],fig[1],draw(true,true)]);
     }
   });
   for(let j=0;j<12;j++)for(const cool of [false,true]){
     const lo=-20+10*(j%6),t=[0],dt=[2+j%2,3+j%3,4,5+j%4,3];
     if(cool)dt.reverse();
     dt.forEach(v=>t.push(t.at(-1)+v));
     const tag=cool?'冷卻':'加熱',prefix='假想純物質在定壓下以固定速率'+(cool?'放熱':'吸熱')+'，忽略熱損失與過冷。';
     const phase=['只有固態','固液共存','只有液態','液氣共存','只有氣態'];
     const fig=ids=>[curve(t,lo,ids,false,cool),tag+'曲線，轉折時刻 '+t.join('、')+' 分，平台溫度 '+lo+'、'+(lo+60)+' °C。',curve(t,lo,ids,true,cool)];
     const pair='curve'+j+cool;
 // 1-1 plateau 開始
     for(const melt of [true,false]){
       const idx=melt?(cool?3:1):(cool?1:3),name=melt?'熔點':'沸點',value=melt?lo:lo+60;
       const event=melt?(cool?'凝固':'熔化'):(cool?'凝結':'沸騰');
       add('D03','溫度曲線判讀',1,pair,prefix+'由圖判斷，此物質的'+name+'為何？',degree(value),[lo-30,lo,lo+60,lo+90].map(degree),
         '低溫平台對應熔點，高溫平台對應沸點。','第 '+t[idx]+' 至 '+t[idx+1]+' 分鐘正在'+event+'，溫度維持 '+degree(value)+'，所以'+name+'為 '+degree(value)+'。',
         [curve(t,lo,[],false,cool),tag+'曲線，兩段平台分別為 '+degree(cool?lo+60:lo)+' 和 '+degree(cool?lo:lo+60)+'。',curve(t,lo,[idx],true,cool)+text(246,49,name+' '+degree(value),green,15)]);
     }
 // 1-1 plateau 結束
     for(let i=0;i<5;i++){
       const index=cool?4-i:i,phaseChange=index%2===1;
       const op=index===1?(cool?'凝固':'熔化'):(cool?'凝結':'沸騰');
       const why='第 '+t[i]+' 至 '+t[i+1]+' 分鐘'+(phaseChange?'溫度不變，正在'+op+'，'+phase[index]:'為'+tag+'曲線的斜段，'+phase[index])+'。';
       add('D03','溫度曲線判讀',phaseChange?2:1,pair,prefix+'白點所示時刻的物態為何？',phase[index],phase.filter((_,k)=>k!==index).slice(0,3),'平台內部正在相變，斜段只有一種物態。',why,fig([i]));
       if(!phaseChange)continue;
       const d=dt[i];
       add('D04','溫度變化與熱量',1,pair,prefix+op+'過程持續幾分鐘？',d+' min',choices(d,' min',[t[i+1],t[i],d+1,d+2]),'平台持續時間等於終點時刻減起點時刻。',why+'共 '+t[i+1]+' − '+t[i]+'＝'+d+' min。',fig([i]),true);
       const power=2+j%5;
       add('D04','溫度變化與熱量',2,pair,prefix+'每分鐘'+(cool?'放出':'吸收')+' '+power+' kJ，'+op+'期間共傳遞多少熱量？',d*power+' kJ',choices(d*power,' kJ',[t[i+1]*power,t[i]*power,d,power*(d+1),power*(d+2)]),'相變時溫度不變，熱量仍持續傳遞。',why+'熱量為 '+power+' ×（'+t[i+1]+' − '+t[i]+'）＝'+d*power+' kJ。',fig([i]),true);
     }
   }
 });
 // P–T 為示意座標，兩段二次曲線的標記點由相同的參數式計算。
 function diagramPT(dir,dx,marker,route,solution=false){
   const x=144+dx,y=137,cap=305+dx,fx=x+dir*48;
   const sub='M'+(x-100)+' 187 Q'+(x-50)+' 183 '+x+' 137';
   const vap='M'+x+' 137 Q'+(x+95)+' 121 '+cap+' 39';
   let s=arrow(29,198,345,198,white)+arrow(29,198,29,12,white)+text(47,22,'P',white,16)+text(340,219,'T',white,16);
   s+=path(sub,blue,3)+path(vap,green,3)+line(x,y,fx,33,gold,3);
   s+=dot(x,y,4,white)+dot(cap,39,4,white);
   if(solution)s+=text(74,48,'固',white,16)+text(x+65,47,'液',white,16)+text(282,144,'氣',white,16);
   if(marker){
     const [u,v]=marker;
     s+=dot(u,v,7,red,white)+text(u+13,v-8,'X',white,16);
   }
   if(route){
     const [u,v,a,b]=route;
     s+=dot(u,v,4,white)+arrow(u,v,a,b,white)+text(u-10,v-8,'甲',white,14)+text(a+12,b>180?b-5:b+17,'乙',white,14);
   }
   return s;
 }
 // E 圖題擴充開始
 function expandE(add){
   // 水僅考一般冰與液態水的平衡。兩圖不按真實溫壓比例繪製。
   for(const water of [0,1])for(const [j,[dx,width]] of [[0,33],[-6,26],[6,37]].entries()){
     const name=mark[water],other=mark[1-water],pair='ptCompare:'+water+':'+j;
     const draw=(solve,change=0)=>[0,1].map(i=>{
       const X=i*180,x=82+dx,dir=i===water?-1:1;
       const at=y=>x+dir*width*(137-y)/94;
       let g=text(94,19,solve?mark[i]+(dir===-1?'　水':'　一般物質'):mark[i],solve?green:white,16);
       g+=arrow(16,183,168,183,white)+arrow(16,183,16,30,white)+text(31,40,'P',white,14)+text(166,201,'T',white,14);
       g+=path('M23 172 Q'+(x-20)+' 165 '+x+' 137',blue,2.5)+
         path('M'+x+' 137 Q138 124 157 61',green,2.5)+dot(157,61,3,white)+
         line(x,137,at(43),43,gold,3.2)+dot(x,137,3.8,white);
       if(solve){
         g+=text(39,94,'固',grey,14)+text(124,82,'液',grey,14)+text(134,161,'氣',grey,14);
         if(change){
           const a=change===1?111:61,b=172-a;
           for(const y of [a,b])g+=line(17,y,at(y),y,grey,1,'4 4')+dot(at(y),y,3,white);
           g+=arrow(at(a),a,at(b),b,gold);
         }
         g+=text(92,220,change?'熔點'+(change*dir>0?'升高':'降低'):(dir===-1?'液態密度較大':'固態密度較大'),green,14);
       }
       return '<g transform="translate('+X+' 0)">'+g+'</g>';
     }).join('')+line(180,10,180,220,'#475258',1);
     const premise='甲、乙為水與一般物質的 P–T 示意圖，順序未知。';
     const alt='兩圖縱軸為壓力，橫軸為溫度。甲的固液線向'+(water?'右':'左')+'上傾斜，乙向'+(water?'左':'右')+'上傾斜。';
     const opts=['甲','乙','兩者皆是','兩者皆非'];
     for(const change of [1,-1])for(const target of [1,-1]){
       const inc=change===1,ans=change*target<0?name:other;
       const why=name+'的固液線向左上傾斜，'+other+'向右上傾斜。'+(inc?'加壓':'減壓')+'時，'+name+'的熔點'+(inc?'降低':'升高')+'，'+other+'則'+(inc?'升高':'降低')+'。';
       add('E03','壓力與熔沸點',1,pair,premise+'在圖示範圍內，'+(inc?'加壓':'減壓')+'時，哪一物質的熔點'+(target===1?'升高':'降低')+'？',ans,opts,
         '沿固液平衡線移動，向右表示溫度升高，向左表示降低。',why,[draw(false),alt,draw(true,change)]);
     }
     const hint='在熔點附近加壓，有利於同質量下體積較小、密度較大的那一相。';
     for(const [question,ans] of [['哪張圖代表水？',name],['哪一物質的固態密度大於液態密度？',other],['哪一物質熔化時體積縮小？',name]]){
       add('E03','壓力與熔沸點',2,pair,premise+'已知一般冰的密度小於液態水。'+question,ans,opts,hint,
         name+'加壓時熔點降低，有利於熔化，所以液態較密，對應水。'+other+'加壓時熔點升高，固態較密。'+(question.includes('體積')?'水由冰熔化後密度增加，同質量下體積縮小。':''),
         [draw(false),alt,draw(true)]);
     }
   }
 }
 // E 圖題擴充結束
 // 1-1 定量判相 開始
 // 高溫區只畫相鄰關係。低溫固相段依 Kennedy & Kennedy 在 1100～1600 °C 的擬合。
 function carbonOutline(sol){
   return path('M63 132 L142.2 104.34 L178.2 89.34 L248 62 L281 30',white,2.4)+
      path('M65 181 Q197 178 232 148 Q264 109 248 62M232 148 Q283 137 333 79',white,2.4)+
      text(104,55,sol?'金剛石':'固相甲',white,15)+text(108,147,sol?'石墨':'固相乙',white,15)+text(290,65,'液態',white,15)+text(282,154,'氣態',white,15)+
      dot(248,62,4,blue)+dot(232,148,4,blue);
 }
 function carbonStudy(add){
   const phases=['金剛石、石墨、液態','石墨、液態、氣態','金剛石、液態、氣態','金剛石、石墨、氣態'];
   const stem='延伸｜圖為碳的相圖示意，兩種固相為石墨與金剛石，同溫時金剛石在較高壓力下穩定。';
   function art(i,sol,route=null){
     let g=arrow(63,184,347,184,grey)+arrow(63,184,63,13,grey)+text(36,25,'壓力',grey,15)+text(332,206,'溫度',grey,15)+carbonOutline(sol);
     if(route){
       const [a,b,c,d]=route;
       g+=dot(a,b,4,gold)+arrow(a,b,c,d,sol?green:gold)+text(a+(a>270?0:-11),b-6,'起',gold,13)+text(c+(c>270?0:10),d-6,'終',gold,13);
     }else{
       const [x,y]=[[248,62],[232,148]][i];
       g+=dot(x,y,7,sol?green:gold,bg)+text(x-14,y-8,'X',gold,15);
     }
     return g+text(180,222,sol&&!route?phases[i]+' 共存':'示意圖，未按比例繪製',sol?green:grey,14);
   }
   for(const i of [0,1]){
     const region=i?'下方':'上方',why='固相甲在高壓側，為金剛石，乙為石墨。'+region+'交點鄰接'+phases[i]+'三個相區。'+(i?'金剛石區沒有接觸 X。':'氣態區沒有接觸 X。');
     add('E01','相區與共存條件',2,'carbonJunction:'+i,stem+'在 X 點，哪些相能同時平衡共存？',phases[i],phases,'只有同時接觸同一交點的相區才能在該點共存。',why,[art(i,false),'標記在'+region+'三相點。',art(i,true)]);
     add('E01','相區與共存條件',2,'carbonJunction:'+i,stem+'從 X 點保持溫度不變，稍微'+(i?'降低':'提高')+'壓力，哪一相穩定？',i?'氣態':'金剛石',['金剛石','石墨','液態','氣態'],'定溫改變壓力時沿鉛直線移動。',why+'由 X 向'+(i?'下進入氣態區。':'上進入金剛石區。'),[art(i,false),'標記在'+region+'三相點。',art(i,true)]);
   }
   const routes=[
     [[93,86,303,86],['金剛石','石墨','液態']],
     [[93,125,317,125],['石墨','液態','氣態']],
     [[139,136,139,42],['石墨','金剛石']],
     [[95,167,317,167],['石墨','氣態']]
   ];
   for(const [i,[r,names]] of routes.entries())for(const reverse of [false,true]){
     const route=reverse?[...r.slice(2),...r.slice(0,2)]:r;
     const labels=routes.map(([,seq])=>(reverse?[...seq].reverse():seq).join(' → '));
     const answer=labels[i],axis=i===2?'定溫':'定壓';
     const why='高壓側固相甲為金剛石，乙為石墨。從起點到終點，'+axis+(i===2?(reverse?'減壓':'加壓'):(reverse?'降溫':'升溫'))+'，跨過 '+(names.length-1)+' 條相界。穩定相依序是'+answer+'。不考慮實際轉變速率。';
     add('E02','沿路徑判相變',2,'carbonPath:'+i+':'+reverse,stem+'沿箭頭從起點移至終點，依序經過哪些單相區？',answer,labels,'由起點沿箭頭讀取，每跨過一條相界就改變穩定相。',why,[art(0,false,route),'碳的'+axis+'路徑。',art(0,true,route)]);
   }
 }
 // 數值題只用圖示範圍內的點。水、CO₂ 採近似相界，按關鍵座標分段放大，避免把相界擠成一點。
 function pointCases(add){
   carbonStudy(add);
   const sets=[
     ['水',.01,100000,[[-40,.0128],[-20,.103],[.01,.612],[20,2.34],[50,12.35],[80,47.4],[100,101.3],[120,198.5],[150,476],[180,1000],[250,3976],[300,8588],[350,16530],[374,22064]],[-9,100000],
       [[-20,100,0],[20,100,1],[20,1,2],[120,100,2],[120,500,1],[-20,.03,2],[100,101.3,3],[.01,.612,4]]],
     ['CO₂',10,50000,[[-100,14],[-78.5,101.3],[-56.6,518],[-40,1004],[-20,1970],[0,3485],[20,5730],[30,7214],[31,7377]],[-46,50000],
       [[-90,100,0],[-70,100,2],[-40,2000,1],[0,100,2],[0,5000,1],[10,7200,1],[-56.6,518,4],[-20,1970,3]]],
     ['假想物質甲',1,1000,[[-60,2],[-30,7],[0,20],[30,46],[60,110],[90,280],[120,740]],[22,1000],
       [[-30,200,0],[-30,3,2],[30,200,1],[60,30,2],[60,110,3],[0,20,4],[10,900,0]]],
     ['碳（C）',3,8,[[1100,4.69],[1600,5.94]],null,
       [...[1200,1300,1400,1500].flatMap(t=>[[t,3,0],[t,7.5,1],[t,+(1.94+t/400).toFixed(2),2]]),[1100,5.3,1],[1600,5.3,0]]]
   ];
   for(const [name,min,max,curve,tip,cases] of sets){
     const carbon=!tip,unit=carbon?'GPa':'kPa',labels=carbon?['石墨','金剛石','石墨與金剛石共存']:['固態','液態','氣態','液氣共存','三相共存'];
     const water=name==='水',co2=name==='CO₂';
     const x=t=>carbon?63+.072*t:water?(t<=0?142+1.95*t:t<100?142+.75*t:217+(t-100)*.32):co2?63+1.84*(t+100):63+1.34*(t+60);
     const y=p=>carbon?160.62-12*p:182-152*Math.log10(p/min)/Math.log10(max/min);
     const [tc,pc]=curve.at(-1),[tt,pt]=curve[2]||[];
     const boundary=pts=>path('M'+pts.map(([a,b])=>x(a)+' '+y(b)).join(' L'),white,2.4);
     for(const [t,p,k] of cases){
       const u=x(t),v=y(p),temp=String(t).replace('-','−');
       const point=temp+' °C、'+p+' '+unit;
       const draw=(sol,route,travel=false)=>{
         let g=text(10,18,'P ('+unit+')',grey,14,'start')+text(336,18,name+'　相圖',white,16,'end')+
           box(63,30,271,152,grey,'none',0)+text(333,222,'T (°C)',grey,14,'end');
         if(carbon)g+=carbonOutline(sol);
         else g+=boundary(curve)+boundary([curve[2],tip])+dot(x(tt),y(pt),4,blue)+dot(x(tc),y(pc),4,red);
         const tickColor=sol?gold:grey;
         const xScale=carbon?[0,1100,1600]:name==='CO₂'?[-100,-56.6,-25,0,31]:name==='水'?[-40,0,100,220,374]:[-60,0,40,80,120];
         const yScale=carbon?[3,5,7,9]:name==='CO₂'?[10,100,518,2000,7377,50000]:name==='水'?[.01,.612,10,100,1000,22064]:[1,20,100,740];
         for(const a of xScale)if(Math.abs(x(a)-u)>37&&(!route||Math.abs(x(a)-x(route[0]))>37))g+=line(x(a),182,x(a),186,grey,1)+text(x(a),201,fmt(a),grey,12);
         for(const b of yScale)if(Math.abs(y(b)-v)>17&&(!route||Math.abs(y(b)-y(route[1]))>17))g+=line(59,y(b),63,y(b),grey,1)+text(56,y(b)+4,fmt(b),grey,12,'end');
         g+=line(u,182,u,186,tickColor,1.5)+line(59,v,63,v,tickColor,1.5)+text(56,v+4,String(p),tickColor,13,'end')+text(u,201,temp,tickColor,13);
         
         const coords=carbon?[]:co2?[[99,63],[191,53],[260,149]]:water?[[92,65],[177,52],[264,146]]:[[84,65],[193,55],[264,147]];
         coords.forEach(([a,b],i)=>{
           if((Math.abs(a-u)<26&&Math.abs(b-v)<21)||(Math.abs(a-x(route[0]))<26&&Math.abs(b-y(route[1]))<21)){
             if(i===1){a+=co2?32:37;b=48;}
             else b+=b<90?30:-31;
           }
           g+=box(a-(carbon?26:18),b-14,carbon?52:36,17,'none',bg,1)+text(a,b,labels[i],white,16)});
         const [a,b,rev]=route,A=x(a),B=y(b);
         if(a!==t)g+=line(A,182,A,186,tickColor,1.5)+text(A,201,fmt(a),sol?green:grey,13);
         if(b!==p)g+=line(59,B,63,B,tickColor,1.5)+text(56,B+4,fmt(b),sol?green:grey,13,'end');
         if(sol){
           const guide=(a,b,color)=>line(63,b,a,b,color,1.4,'4 3')+line(a,182,a,b,color,1.4,'4 3')+dot(a,b,4,color,bg);
           g+=guide(u,v,gold)+guide(A,B,green);
           if(travel)g+=rev?arrow(A,B,u,v,green):arrow(u,v,A,B,green);
         }
         return g+(carbon?text(64,222,'示意圖，刻度不等距',grey,13,'start'):dot(65,217,4,blue)+text(73,222,'三相點',grey,13,'start')+dot(126,217,4,red)+text(134,222,'臨界點',grey,13,'start')+text(246,222,'刻度不等距',grey,13));
       };
       const intro=carbon?'延伸｜碳的兩種固相為石墨與金剛石。相同溫度下，金剛石在較高壓力下穩定。':(name==='假想物質甲'?'延伸｜':'')+name+'的相圖如圖，依圖示近似值作答。';
       const reason=carbon?['在固相乙區，即石墨','在固相甲區，即金剛石','在兩固相的相界上，兩者可共存']:
          ['在固相區','在液相區','在氣相區','在液氣平衡線上','在三相點'];
       for(const [a,b,j] of cases){
         if(a===t&&p===b||a!==t&&Math.abs(x(a)-u)<(carbon?35:38)||b!==p&&Math.abs(y(b)-v)<18)continue;
         if(carbon&&a!==t&&p!==b||!carbon&&a!==t&&p!==b&&a<t)continue;
         const answer=labels[k]+'、'+labels[j],ref=fmt(a)+' °C、'+b+' '+unit;
         const pool=carbon?[0,1,2]:[0,1,2,...(k>=3?[k]:[]),...(j>=3?[j]:[])];
         const alt=(index,offset)=>pool.filter(i=>i!==index)[offset];
         const format=(p,q)=>labels[p]+'、'+labels[q];
         const wrong=[format(alt(k,0),j),format(k,alt(j,0)),k!==j?format(j,k):format(alt(k,1),alt(j,1))];
         const basis=carbon?'先比較相界兩側的壓力，判定甲為金剛石、乙為石墨，再分別定位。':'依序由兩軸找交點。相區內為單相，相界上則可有多相共存。';
         const pairKey='ptPair:'+name+':'+[a+','+b,t+','+p].sort().join('/');
         add('E01','相區與共存條件',carbon||k>=3||j>=3||a!==t&&b!==p?2:1,pairKey,
           intro+'兩份樣品分別在（'+point+'）與（'+ref+'）達平衡。依序可觀察到哪些相？',answer,wrong,basis,
           '第一份（橙點）'+reason[k]+'，第二份（綠點）'+reason[j]+'。依序為'+answer+'。'+(carbon?'相圖只表示平衡關係，不能推知轉變速率。':''),
           [draw(false,[a,b]),name+'，請比較 '+point+' 及 '+ref+'。',draw(true,[a,b])]);
       }
       if(carbon)continue;
       const routes=water?[[ -20,100,120,100,0],[20,100,20,1,1],[120,100,120,500,2]]:
          co2?[[-90,100,0,100,3],[0,100,0,5000,2],[-40,2000,-40,100,1]]:
             [[-30,200,110,200,0],[60,30,60,400,2],[-30,3,-30,100,4]];
       const changes=['先熔化再汽化','汽化','凝結','昇華','凝華','先凝結再凝固'];
       const reverse=[5,2,1,4,3,0],process=['固態經液態變為氣態','液態變為氣態','氣態變為液態','固態直接變為氣態','氣態直接變為固態','氣態經液態變為固態'];
       for(const [a,b,c,d,i] of routes)if(a===t&&b===p)for(const rev of [false,true]){
         const z=rev?reverse[i]:i,other=fmt(c)+' °C、'+d+' kPa',start=rev?other:point,end=rev?point:other;
         const condition=a===c?'定溫':'定壓',route=[c,d,rev];
         add('E02','沿路徑判相變',2,'ptMove:'+name+':'+[a,b,c,d],intro+'由 '+start+' '+condition+'變到 '+end+'，過程中發生什麼相變？',changes[z],
           [changes[reverse[z]],...changes.filter((_,j)=>j!==z&&j!==reverse[z]).slice(0,2)],'先找起點的相區，再沿'+condition+'路徑逐一檢查跨越的相界。',start+' 到 '+end+'，沿途由'+process[z]+'，所以是'+changes[z]+'。'+(z===3||z===4?'過程沒有經過液態。':''),
           [draw(false,route,true),name+'，由'+start+'變至'+end,draw(true,route,true)]);
       }
     }
   }
 }
 // 1-1 定量判相 結束
 section('phasePT','三相圖（P–T 圖）',add=>{
   expandE(add);
   pointCases(add);
   for(const dir of [1,-1])for(const dx of [-12,0,12]){
     const x=144+dx,tag='pt'+dir+':'+dx;
     const intro='純物質的 P–T 示意圖中，縱軸為壓力，橫軸為溫度。';
     const fig=(pt,route)=>[diagramPT(dir,dx,pt,route),'固液線向'+(dir>0?'右':'左')+'上傾斜。'+(pt?'紅點 X 標出待判斷的位置。':route?'白色箭頭由甲指向乙。':'圖中三條相界交於一點。'),diagramPT(dir,dx,pt,route,true)];
     const routes=[
       [[65,84,x+60,84],0,'越過固液線，由固態進入液態'],
       [[x+60,84,315,84],2,'越過液氣線，由液態進入氣態'],
       [[60,165,201,165],4,'壓力低於三相點壓力，從固態直接進入氣態'],
       [[x+82,172,x+82,72],3,'在臨界溫度以下定溫加壓，由氣態進入液態'],
       [[x-46,191,x-46,112],5,'溫度低於三相點溫度，定溫加壓由氣態進入固態'],
       [[64,86,313,86],6,'依次越過固液線和液氣線，先熔化，再汽化']
     ];
     for(const [i,[r,k,w]] of routes.entries())for(const rev of [false,true]){
       const path=rev?[r[2],r[3],r[0],r[1]]:r;
       const answers=k===6?['熔化後汽化','凝結後凝固','直接昇華','直接凝華']:transitions.map(t=>t[2]);
       const a=k===6?answers[+rev]:answers[k^Number(rev)];
       const why=rev?(k===6?'沿箭頭由氣態進入液態，再進入固態。':'沿箭頭從'+states[transitions[k][1]]+'直接進入'+states[transitions[k][0]]+'。'):w+'。';
       add('E02','沿路徑判相變',i>=3?2:1,tag+'path'+i,intro+'沿箭頭從甲緩慢移至乙，發生哪種相變？',a,k===6?answers:[answers[k^Number(!rev)],...shuffle(answers.filter((_,j)=>Math.floor(j/2)!==Math.floor(k/2))).slice(0,2)],'水平移動為定壓，垂直移動為定溫。沿箭頭依序辨認跨越的相界。',why+'因此為'+a+'。',fig(null,path));
     }
     for(const [melt,inc] of [[true,true],[true,false],[false,true],[false,false]]){
       const n=melt?'熔點':'沸點',right=melt?dir>0:true,up=inc===right;
       add('E03','壓力與熔沸點',melt?2:1,tag+n+inc,intro+'在圖示的'+(melt?'固液':'液氣')+'平衡線範圍內，壓力'+(inc?'升高':'降低')+'時，'+n+'如何變化？',up?'升高':'降低',['升高','降低','不變'],'在同一相界上比較不同壓力對應的橫座標。',(melt?'固液':'液氣')+'平衡線向'+(right?'右':'左')+'上傾斜。壓力'+(inc?'升高':'降低')+'時，交點向'+(up?'右':'左')+'移，'+n+(up?'升高':'降低')+'。',fig(null,null));
     }
   }
 });
 section('identifyB','物質鑑別、導電性與焰色',(add,take)=>{
   const flames=[['鋰','LiCl','深紅色','紅'],['鈉','NaCl','黃色','黃'],['鉀','KCl','淡紫色','紫'],['鈣','CaCl₂','橙紅色','紅'],['鍶','SrCl₂','紅色','紅'],['鋇','BaCl₂','黃綠色','綠'],['銅','CuCl₂','藍綠色','綠']];
   const none=['蔗糖','葡萄糖','尿素','果糖','麥芽糖','乳糖','木糖醇','甘露醇'];
   const flame='焰色與金屬',conduct='導電性與離子',limit='鑑別方法與限制';
   take('identifyB','F01',flame,'B1x:identifyB:color B1x:identifyB:salt B1x:identifyB:metal B1x:identifyB:flamePair B1x:identifyB:filter',0,q=>({...q,studyLevel:/filter|flamePair/.test(q._templateId)?2:1,pair:'flame'+q.correctReason.split('。')[0]}));
   for(const [metal,symbol,color] of [['鈉','Na','黃色'],['鉀','K','淡紫色'],['鋰','Li','深紅色']]){
     for(const tail of ['NO₃','₂CO₃','₂SO₄']){
       const salt=symbol+tail,chloride=symbol+'Cl';
       add('F01',flame,2,'compareFlame'+salt,'已知 '+chloride+' 的典型焰色是'+color+'。若改用 '+salt+'，預期主要焰色為何？',color,['黃色','淡紫色','深紅色','藍綠色'],'比較兩種鹽含有的金屬元素。',chloride+' 和 '+salt+' 都含'+metal+'，改變陰離子後仍呈現'+metal+'的特徵焰色'+color+'。');
     }
   }
   for(const [i,r] of flames.entries())for(const s of flames.filter(x=>r[3]!==x[3])){
     const third=pick(none),set=shuffle([r,s,[null,third,'未測']]),refs=set.map(a=>a[1]);
     const rows=set.map((a,j)=>[mark[j],a[0]?'良好':'極弱',a[2]]);
     const art=[table(['樣品','導電性','焰色'],rows),rows.map(row=>row.join('、')).join('。')];
     for(const rev of [true,false]){
       const j=(i+flames.indexOf(s))%3;
       const why=set.map((a,h)=>mark[h]+(a[0]?'呈'+a[2]+'，為 '+a[1]:'導電性極弱，為'+third)).join('。')+'。';
       add('F04','綜合實驗辨識',2,'test'+refs.join('/'),shuffle(refs).join('、')+'各配成 0.1 M 水溶液，同溫下測得下表。'+(rev?'哪份樣品含 '+refs[j]+'？':mark[j]+'的溶質為何？'),rev?mark[j]:refs[j],rev?['甲','乙','丙']:refs,'先依導電性找出非電解質，再用焰色區分兩種鹽。',why,art);
     }
   }
   for(const [i,salt] of salts.entries()){
     const rule='導電需要能自由移動的帶電粒子。';
     const pair='ion'+salt;
     add('F02',conduct,1,pair,'乾燥的'+salt+'晶體和它的 0.1 M 水溶液，何者較易導電？','水溶液',['水溶液','乾燥晶體','兩者相同'],rule,salt+'晶體中的離子位置固定，溶於水後離子能移動。');
     for(const [j,n] of none.entries()){
       const items=shuffle([salt,n]),strong=(i+j)%2===0,pair='compare'+salt+n;
       const why=salt+'溶於水形成可移動的離子，'+n+'主要以中性分子存在。';
       add('F02',conduct,1,pair,items.join('與')+'均能溶於水。何者為'+(strong?'電解質':'非電解質')+'？',strong?salt:n,items,rule,why);
       add('F02',conduct,1,pair,items.join('和')+'各配成 0.1 M 水溶液。同溫下何者導電性較'+(strong?'好':'差')+'？',strong?salt:n,items,rule,why);
       const high=mark[(i+j)%2],ask=mark[Math.floor(j/2)%2];
       add('F02',conduct,2,pair,'甲、乙兩杯裝的是'+items.join('和')+'的水溶液，順序未知。同溫、同莫耳濃度下，'+high+'杯導電性明顯較強。'+ask+'杯的溶質是什麼？',ask===high?salt:n,items,rule,why+'所以'+high+'杯含'+salt+'。');
     }
     const other=pick(none);
     add('F03',limit,1,pair,'要區分白色的'+salt+'與'+other+'晶體，下列何法最適合？','配成等濃度水溶液測導電性',['只看晶體顏色','只測乾燥固體的導電性','只看是否溶於水'],'鑑別需要能使樣品表現不同的測試。','兩者都能溶於水，但只有'+salt+'溶液中有大量可移動的離子。');
   }
   take('identifyB','F03',limit,'B1x:identifyB:limit',2);
   for(const [a,b] of [['NaCl','KCl'],['LiCl','NaCl'],['CaCl₂','KCl'],['BaCl₂','NaCl'],['SrCl₂','KCl'],['LiCl','BaCl₂']]){
     const cs=[a,b].map(x=>flames.find(r=>r[1]===x)[2]);
     add('F03',limit,1,'test'+a+b,'兩瓶白色晶體分別是 '+a+' 和 '+b+'，下列哪個測試可直接區分？','觀察焰色',['只看能否溶於水','只看水溶液能否導電','只觀察晶體顏色'],'選擇兩者結果不同的測試。','兩者均可溶於水且溶液都會導電，但 '+a+' 呈'+cs[0]+'，'+b+' 呈'+cs[1]+'。');
   }
 });
 // 1-1 裝置判斷 開始
 function separationLab(add){
   // 配置與作答圖共用繪製函式。以正確、錯置、錯置三組資料產生調整與後果。
   function check(id,j,stem,rule,options,draw){
     const dist=id==='bulb',code=dist?'G05':'G04',title=dist?'蒸餾裝置判讀':'操作與誤差';
     for(const [f,[fix,result,why,alt]] of options.entries()){
       const fig=[draw(f,false),alt,draw(0,true)];
       for(const effect of [false,true])add(code,title,effect?2:1,'setup:'+id+':'+j+':'+f,
         stem+(effect?'依圖操作，最可能出現什麼結果？':'依圖應如何調整？'),effect?result:fix,
         options.map(o=>o[+effect]),rule,why,fig);
     }
   }
   for(let j=0;j<4;j++){
     const sample=['食鹽水','海水','稀蔗糖水','含不揮發染料的墨水'][j],h=68+j*9;
     check('bulb',j,'用簡單蒸餾從'+sample+'回收水。只檢查溫度計感溫球的位置。','感溫球頂端應與蒸餾頭支管口下緣齊平，以測量進入冷凝管的蒸氣溫度。',[
       ['位置正確，維持原位','可測得進入支管的蒸氣溫度','球頂對齊支管下緣，球體位於蒸氣流經之處，不必調整。','球頂與支管下緣同高。'],
       ['下移至球頂對齊支管下緣','感溫球高於蒸氣主要流道，讀值可能偏低','球體在支管上方，蒸氣大多先從支管流出，球體受熱不足。應將溫度計下移。','球體在支管上方。'],
       ['上移至球頂對齊支管下緣','量到瓶中液體的溫度','球體浸入'+sample+'，量到的是液溫。應上移到蒸氣進入支管的位置。','球體浸入瓶中液體。']
     ],(f,sol)=>{
       const y=[h,32,178][f],c=sol?green:gold;
       return path('M101 127V19H147V'+(h-16)+'l132 37M147 127V'+h+'l128 37M101 127A50 50 0 1 0 147 127',white,2.5)+
         path('M76 174H172A48 48 0 0 1 76 174Z',blue,1.5,'','#214e67')+
         box(96,15,56,12,grey,'#565650',1)+line(124,5,124,y+5,white,5)+box(117,y,14,19,c,'#c27235',7)+
         line(67,h,148,h,c,1.6,'4 3')+line(85,y+10,115,y+10,c,1.5)+text(80,y+15,'感溫球',c,14,'end')+
         arrow(138,119,138,h-6,blue)+arrow(158,h-5,240,h+18,blue)+text(252,h-18,'往冷凝管',blue,15)+
         path('M147 '+h+' L179 146 H201',c,1.6)+dot(147,h,3,c)+text(206,151,'支管口下緣',c,15,'start')+
         text(266,196,sol?'球頂與下緣齊平':'蒸餾頭局部圖',c,15);
     });
     const crystal=['硝酸鉀','氯化鉀','硝酸鈉','氯化鈉'][j];
     check('vacuum',j,'以布氏漏斗減壓抽濾，收集'+crystal+'晶體。濾紙已用少量溶劑潤濕，檢查孔板上的平整圓形濾紙。','濾紙要平貼孔板，蓋住全部小孔，與漏斗內徑相配。',[
       ['維持濾紙大小與位置','液體經濾紙通過，晶體留在紙上','濾紙平貼且覆蓋全部小孔，適合抽濾。','濾紙置中，所有孔均被覆蓋。'],
       ['改用較大的合適濾紙','外圈多處小孔露出，可能漏失晶體','濾紙太小，外圈的孔未被覆蓋，部分晶體可直接穿過孔板。','濾紙置中但外圈孔露出。'],
       ['將濾紙移回孔板中央','僅一側小孔露出，可能漏失晶體','紙張大小足夠，但偏向一側。將紙移回中央即可覆蓋所有小孔。','濾紙偏向一側，有孔露出。']
     ],(f,sol)=>{
       const x=254+(f===2?(j%2?12:-12):0),r=f===1?37+j:59;
       let g=path('M23 20V69L66 93V129M125 20V69L82 93V129M23 58H125M55 119V145L15 208H134L94 145V133H147M94 125H147M94 125V119',white,2.4)+
         line(26,54,122,54,gold,4)+box(51,108,46,11,grey,'#62574f',1)+arrow(149,129,171,129,blue)+
         text(74,46,'布氏漏斗',white,14)+text(75,198,'抽濾瓶',white,14)+text(253,22,'孔板俯視',white,16)+dot(254,101,73,'#343f44',grey);
       for(const ring of [0,27,54])g+=join(ring?ring===27?8:16:1,i=>dot(254+ring*Math.cos(i*Math.PI/(ring===54?8:4)),101+ring*Math.sin(i*Math.PI/(ring===54?8:4)),3.4,bg,white));
       return g+dot(x,101,r,'#ffca7677',gold)+text(254,196,sol?'全部小孔已覆蓋':'金色圓片為濾紙',sol?green:gold,14)+text(244,219,'側管接安全瓶及抽氣源',blue,13);
     });
     const plant=['菠菜葉','紫蘇葉','紅色花瓣','綠葉'][j],start=136+j*5;
     check('tlc',j,'以溶劑萃取'+plant+'色素，進行薄層色層分析。檢查展開槽內的液面。','薄層板底端要接觸展開液，點樣處應高於液面。',[
       ['液面合適，維持原位','色素從起始線隨展開液向上分離','板底浸入展開液而樣品點高於液面，可開始展開。','液面位於板底與樣品點之間。'],
       ['降低液面至起始線下，仍浸到板底','樣品可能直接溶入槽內','點樣處浸入展開液，色素可能從薄層板流失。應降低液面。','液面高於起始線。'],
       ['加液至浸到板底，低於起始線','展開液接觸不到板底，無法向上移動','液面低於板底，展開液無法沿薄層板上升，應補充展開液。','液面低於板底。']
     ],(f,sol)=>{
       const y=[start+17,start-24,192][f];
       const note=(a,k,s,c)=>path('M169 '+a+'H205L226 '+k+'H237',c,1.6)+text(244,k+5,s,c,15,'start');
       return box(18,23,186,184,white,'none',3)+box(10,14,202,12,grey,'#404b51',2)+box(48,39,121,142,grey,'#e1dfca',1)+
         line(48,start,169,start,bg,1.4,'5 3')+join(3,i=>dot(76+i*32,start,5,['#176544','#be592f','#986297'][i]))+
         box(20,y,182,205-y,'none','#4ab7ff59',0)+line(20,y,202,y,blue,2)+
         note(39,45,'薄層板',white)+note(start,f===1?135:97,'起始線',gold)+note(y,[144,94,198][f],'液面',blue)+note(181,f===2?158:188,'板底',grey)+
         (sol?text(113,224,'液面在板底和起始線之間',green,13):'');
     });
   }
 }
 // 1-1 裝置判斷 結束
 // 1-1 分離應用 開始
 function moreSeparations(add){
   const seq='分離流程與缺步';
   function flow(id,intro,steps,notes,wrong){
     for(const [i,a] of steps.entries()){
       const show=sol=>steps.map((s,j)=>{
         const co=j!==i?white:sol?green:gold;
         return box(47,8+57*j,266,39,co,'#273137')+text(180,33+57*j,j===i&&!sol?'？':s,co,16)+(j?arrow(180,57*j-8,180,57*j+5,grey):'');
       }).join('');
       add('G10',seq,2,'steps:'+id,intro+'由上往下，缺少的是哪一步？',a,wrong,'先確認各步驟的產物與下一步的目的。',notes[i]+'。',[show(false),steps.map((s,j)=>i===j?'？':s).join(' → '),show(true)]);
     }
   }
   for(const salt of ['硝酸鉀','硝酸鈉','氯化鉀']){
     flow('recrystal'+salt,'含砂的粗'+salt+'要用水再結晶。已知砂不溶，鹽在熱水中的溶解度較大。',['用少量足夠的熱水溶解鹽','趁熱過濾除砂','冷卻濾液析晶','抽濾並以少量冰水洗晶體'],
       ['用足量熱水溶解'+salt+'，水過多會減少冷卻後的析晶量','趁熱除砂，避免'+salt+'先在濾紙上析出而隨砂損失','降溫使溶解度下降，多出的'+salt+'析出','用抽濾收集晶體，以少量冰水洗去附著在晶體表面的溶液並減少溶解損失'],
       ['加大量冷水稀釋','蒸乾含砂的混合物','用磁鐵吸出砂粒']);
   }
   for(const plant of ['菠菜葉','紅色花瓣','紫蘇葉']){
     flow('leaf'+plant,'要取出'+plant+'中可溶於指定溶劑的色素，除去碎屑後以薄層色層分析分離。',['加適當溶劑研磨萃取','過濾除去碎屑','取濾液點樣並晾乾','以展開液展開'],
       ['研磨增加接觸面積，色素溶入溶劑','濾紙截留碎屑，已溶解的色素進入濾液','少量點樣再晾乾，能保持起始斑點集中','色素與兩相的作用程度不同，沿薄層板移動的距離不同'],
       ['蒸乾後只收集溶劑','把樣品點浸入液面下','用磁鐵分出不同色素']);
   }
   for(const ion of ['鈣','鎂'])for(const precip of [true,false]){
     const ionName=ion+'離子';
     const aim=precip?'已加試劑使'+ionName+'形成粗大、不溶的沉澱。立即除去沉澱，保留原水中的可溶成分':'不形成沉澱，以含鈉離子的樹脂交換水中溶解的'+ionName;
     add('G01','依目標選分離法',2,'soft:'+ion+precip,'要軟化含'+ionName+'的硬水。'+aim+'，應使用哪種方法？',precip?'過濾':'離子交換',['過濾','離子交換','分液','昇華'],'先區別溶解的離子與已析出的固體。',
       precip?'先讓'+ionName+'形成沉澱，再以濾紙截留固體。單用濾紙不能去除溶解的離子。':'樹脂留住'+ionName+'並釋出鈉離子，使水的硬度下降。');
   }
   for(const [sample,solid] of [['泥水','泥沙'],['砂水混合物','細砂'],['石英砂與水','石英砂']]){
     for(const disturb of [false,true]){
       const draw=sol=>{
         const shake=disturb&&!sol;
         return path('M40 30V192Q40 200 48 200H171Q180 200 180 192V30L194 22',white,3)+box(43,69,134,127,'none','#26465b',0)+line(43,69,177,69,blue)+
           join(66,i=>dot(49+(i*73)%123,194-(shake?(i*31)%120:Math.floor(i/11)*3),2.4,gold))+
           text(271,60,shake?'剛攪動':'充分靜置',white,17)+text(270,102,shake?'顆粒懸浮':'上層澄清',blue,16)+text(270,189,shake?'少量沉積':'固體沉底',gold,16)+
           (sol?text(178,221,'待固體沉降後，沿杯口緩慢傾出清液',green,14):'');
       };
       add('G04','操作與誤差',1,'settle:'+solid+disturb,'要用傾析分離'+sample+'，盡量避免倒出'+solid+'。此刻如何操作？',
         disturb?'繼續靜置待沉降':'緩慢倒出上層清液',['繼續靜置待沉降','緩慢倒出上層清液','攪拌後立刻倒出'],'傾析利用固體沉降後，上層與底部的組成不同。',disturb?solid+'仍在液中懸浮，現在倒出容易帶走固體。應先靜置。':solid+'已沉底，輕緩傾倒並保留底部少量液體，可減少固體混入。',[draw(false),disturb?'顆粒懸浮':'顆粒沉底',draw(true)]);
     }
   }
   for(const sub of ['碘','樟腦','假想固體甲'])for(const residue of ['細砂','食鹽']){
     const draw=sol=>path('M53 63V186H207V63',white,2.5)+box(40,38,180,23,blue,'#2a5767')+
       join(13,i=>path('M'+(60+11*i)+' 62l5 10 5 -10',gold,1.7,'','#b58140'))+
       join(30,i=>dot(61+i*37%139,182-i%3*4,3,grey))+
       join(3,i=>arrow(80+i*49,156,80+i*49,92,blue))+text(130,27,'冷卻表面',blue,16)+
       text(275,81,sol?sub:'甲處晶體',gold,16)+text(275,180,sol?residue:'乙處殘留物',white,16)+text(131,215,'受熱',gold);
     for(const up of [true,false])add('G06','追蹤分離產物',1,'sub:'+sub+residue,'在圖示條件下，只有'+sub+'能昇華，'+residue+'不揮發，兩者不反應。充分分離後，'+(up?'甲':'乙')+'處的固體是什麼？',up?sub:residue,[sub,residue,'兩者的混合物'],'能昇華的成分變成氣體，在較冷處直接凝華。',sub+'由固態變為氣態，再於甲處凝華。'+residue+'始終留在乙處。',[draw(false),'甲在冷卻表面，乙在底部。',draw(true)]);
   }
   // 給出溶解度，僅做比例與守恆；不假設各鹽具有相同數據。
   for(const [i,[hot,cold]] of [[80,30],[90,40],[120,30],[65,25]].entries())for(const w of [50,100,150,200])for(const loss of [0,10,20]){
     const left=w-loss,before=w*hot/100,after=left*cold/100,gain=before-after;
     const intro='假想鹽'+mark[i]+'的溶解度如下表，單位為每 100 g 水可溶的克數。取含水 '+w+' g 的 80 °C 飽和溶液，'+(loss?'過程中共蒸發 '+loss+' g 水，':'水量不變，')+'冷卻至 20 °C 達平衡。晶體不含結晶水。';
     const rule='溶解度按水的質量換算，析晶量＝原溶質質量 − 結晶後仍溶解的溶質質量。';
     const steps='原先溶有 '+w+' × '+hot+' ÷ 100＝'+before+' g。'+(loss?'剩水 '+w+' − '+loss+'＝'+left+' g。':'')+'冷卻後，溶液中仍溶有 '+left+' × '+cold+' ÷ 100＝'+after+' g，析出 '+before+' − '+after+'＝'+gain+' g。';
     for(const ask of [true,false]){
       const value=ask?gain:after;
       add('G15','冷卻結晶與溶質量',loss?2:1,'crystal:'+ [hot,cold,w,loss],intro+(ask?'析出多少克晶體？':'溶液中還溶有多少克鹽？'),fmt(value)+' g',choices(value,' g',[gain,after,before,hot-cold,cold,left+w]),rule,steps,
         [table(['溫度（°C）','溶解度'],[[80,hot],[20,cold]]),'80 °C 為 '+hot+'，20 °C 為 '+cold+'。',table(['原溶質','仍溶解的鹽','析出晶體'],[[before+' g',after+' g',gain+' g']])],true);
     }
   }
 }
 // 1-1 分離應用 結束
 section('method','分離實驗與純化',(add,take)=>{
   const method='依目標選分離法',principle='分離依據與限制';
   const clean=q=>({...q,pair:'method'+q.question.split('。')[0]});
   take('method','G01',method,'B1:method B1:goal',1,clean);
   take('principle','G02',principle,'B1:principle B1:error',0,clean);
   take('method','G02',principle,'B1:principle B1:error',0,clean);
   const names=D.methods.map(m=>m[0]),basis='先確認要回收的物質，再選擇可利用的性質差異。';
   for(const [i,[name,rule]] of D.methods.entries()){
     const wrong=shuffle(names.filter(t=>t!==name&&!([name,t].every(n=>['過濾','減壓抽濾'].includes(n)))&&!(name==='冷卻結晶'&&t==='再結晶')&&!(name==='再結晶'&&t==='冷卻結晶'))).slice(0,3);
     add('G02',principle,1,'rule'+i,'哪種分離方法主要依據「'+rule+'」？',name,wrong,'方法須符合題目的操作原理。',D.methods[i][2]+'，符合'+name+'的原理。');
   }
   for(const salt of stable)for(const [goal,ans,why] of [
     ['讓水直接逸散，留下乾鹽','蒸發','鹽不易揮發，水逸散後留下乾鹽'],
     ['不使用分餾柱，將水蒸氣冷凝收集','簡單蒸餾','水汽化後再冷凝，可回收水，鹽留在原容器']]){
     add('G01',method,2,'goal'+salt,'從澄清的'+salt+'水溶液出發，目標是'+goal+'。應選哪種方法？',ans,['簡單蒸餾','過濾','蒸發','分液'],basis,why+'。已溶解的'+salt+'可隨水通過一般濾紙。');
   }
   for(const [i,g] of solids.entries())for(const salt of stable){
     add('G01',method,2,'goal'+g+salt,'要去除'+salt+'溶液中粗大的'+g+'顆粒，保留原有溶液，不加熱也不等沉降。應採用何法？','過濾',['分液','簡單蒸餾','冷卻結晶'],basis,g+'不溶於水且顆粒大，可由濾紙截留。溶解的'+salt+'與水一起通過。');
   }
   for(const [material,answer,why] of [
     ...['蔗糖','葡萄糖','尿素','果糖','麥芽糖'].map(s=>[s+'完全溶於水','分子小於濾紙孔隙','溶質以微小分子分散，隨水通過濾紙']),
     ...solids.map(s=>[s+'粗粒分散於水中','不溶顆粒大於濾紙孔隙','粗粒被截留在濾紙上'])]){
     add('G02',principle,2,'pore'+material,material+'，用一般濾紙過濾。哪一項正確說明溶質或顆粒的去向？',answer,['分子小於濾紙孔隙','不溶顆粒大於濾紙孔隙','濾紙能吸收全部溶劑','溶於水就會被濾紙截留'],'考慮粒子大小與濾紙孔隙。',material+'，'+why+'。');
   }
   moreSeparations(add);
   separationLab(add);
   apparatusCases(add,take);
   productCases(add,take);
   sequenceCases(add,take);
   chromatographyCases(add,take);
 });
 function operation(add,code,rows){
   for(const [method,proper,why,bad,result,other] of rows){
     const rule='要讓操作符合'+method+'的分離目的。',pair=code+proper;
     const reason=proper+'，'+why+'。若'+bad+'，'+result+'。';
     add(code,'操作與誤差',1,pair,method+'時，哪一項做法恰當？',proper,[proper,bad],rule,reason);
     add(code,'操作與誤差',2,pair,method+'時，若'+bad+'，會有什麼主要影響？',result,[result,other,why],rule,reason);
   }
 }
 // 實驗器材圖題擴充開始
 // 量筒歸 C01，分離器材歸 G04。0 合規，1、2 各有一項錯，解析重畫合規狀態。
 function equipmentCases(add,readingOnly=false){
   const liquid='#245676',amber='#92632e',glass='#e3edf0';
   const tag=(x,y,h,label,color=white)=>path('M'+x+' '+y+' H211 L228 '+h+' H237',color,1.4)+dot(x,y,3,color,bg)+text(243,h+5,label,color,15,'start');
   function lab(id,j,stem,rule,cases,render){
     if(readingOnly!==(id==='cylinder'))return;
     const code=readingOnly?'C01':'G04',title=readingOnly?'量筒視線與讀值':'操作與誤差';
     for(const [fault,[fix,impact,why]] of cases.entries()){
       const [body,description]=render(fault);
       const solution=render(0)[0]+text(180,220,fault?'調整後':'正確配置',green,15);
       const pair='apparatus:'+id+':'+j+':'+fault;
       const art=[body,description,solution];
       add(code,title,1,pair,stem+'依圖應如何調整？',fix,cases.map(r=>r[0]),rule,why,art);
       add(code,title,2,pair,stem+'維持圖中配置，最可能出現哪種結果？',impact,cases.map(r=>r[1]),rule,why,art);
     }
   }
   for(let j=0;j<3;j++){
     const solid=['粗砂','石英砂','玻璃粉'][j];
     lab('filter',j,'用一般濾紙分離水中的'+solid+'。檢查液面與漏斗頸位置。','液面應低於濾紙上緣，漏斗頸下端靠住接收杯內壁。',[
       ['兩處都不需調整','濾液沿杯壁流下，粗粒留在濾紙上','液面低於濾紙上緣，'+solid+'被截留。頸端靠壁可引導濾液流下。'],
       ['減少每次倒入的混合液','部分顆粒可能繞過濾紙進入濾液','液面高過濾紙上緣，'+solid+'可能由濾紙外側漏下。須分次加入。'],
       ['移動接收杯，使漏斗頸下端靠壁','濾液從杯中央滴下，較易飛濺','漏斗頸下端懸在杯中央，濾液容易飛濺。移動接收杯使頸端貼壁，液面高度維持原狀。']
     ],f=>{
       const y=f===1?28+j*2:60+j*5,left=f===2?52:99,w=96+j*4;

       let g=path('M'+left+' 124V191Q'+left+' 198 '+(left+6)+' 198H'+(left+w-6)+'Q'+(left+w)+' 198 '+(left+w)+' 191V124',glass,2.4)
         +box(left+3,172,w-6,23,blue,liquid,1)
         +path('M13 18H29L99 102V149L111 142V102L181 18H197',glass,2.4)
         +path('M'+(105-(102-y)*.83)+' '+y+'H'+(105+(102-y)*.83)+'L105 101Z','none',0,'',liquid)
         +line(105-(102-y)*.83,y,105+(102-y)*.83,y,blue,2.5)
         +path('M52 43L105 99L158 43',gold,2.6)+line(52,43,158,43,gold,1.7,'4 3')
         +join(6,k=>dot(93+k*4.7,78+k%2*6,2.3,gold))
         +tag(149,43,f===1?61:36,'濾紙上緣',gold)
         +tag(114,y,f===1?19:78,'液面',blue)+tag(103,146,116,'漏斗頸下端')
         +tag(left+w,163,168,'接收杯',grey);
       return [g,'液面'+(f===1?'高於':'低於')+'濾紙上緣，漏斗頸下端'+(f===2?'位於杯中央':'靠杯壁')+'。'];
     });
     const oil=['食用油','礦物油','橄欖油'][j];
     lab('funnel',j,oil+'與水已分層。要從分液漏斗下端持續放出水，檢查上塞和活栓。','放出下層前移開上塞，讓空氣進入，再開啟活栓。',[
       ['上塞和活栓均不需調整','下層水可順利流出','上端通氣，活栓孔也和出口相通，下層水可流出。'],
       ['先關活栓，移開上塞再開啟','水可能先流出少量，隨後流動不順','上塞密封，液體流出後漏斗內氣壓降低，妨礙持續放液。先關活栓、移開上塞，再開啟活栓放液。'],
       ['打開活栓，保持上端通氣','活栓阻斷出口，水無法流出','上塞已取下，但活栓孔與下方管道垂直，仍須打開活栓。']
     ],f=>{
       const y=76+8*j;
       // 沿漏斗內壁取點，液面改變時色塊仍貼合管壁。
       const border=h=>{const t=(Math.sqrt(8100+44*(h-36))-90)/22;return 90-144*t+152*t*t};
       const fill=(top,end,color)=>{
         const pts=Array.from({length:end-top+1},(_,n)=>[border(top+n),top+n]);
         return path('M'+pts.concat(pts.slice().reverse().map(([x,h])=>[210-x,h])).map(a=>a.join(' ')).join('L')+'Z','none',0,'',color);
       };
       const g=path('M90 14V36Q18 81 98 137V193H112V137Q192 81 120 36V14',glass,2.5)
         +fill(43,y,amber)+fill(y,137,liquid)+box(99,136,12,14,'none',liquid,0)+line(border(y),y,210-border(y),y,blue,1.7)
         +path('M90 14V36Q18 81 98 137V193H112V137Q192 81 120 36V14',glass,2.5)
         +(f===1?path('M84 9H126L117 32H93Z',grey,1.8,'','#90837d'):'')
         +box(74,149,62,18,grey,'#3d4749',3)+(f===2?line(88,158,122,158,white,5):line(105,149,105,167,white,5))
         +tag(120,18,19,f===1?'已塞緊':'上口開放')+tag(116,55,60,oil,gold)+tag(117,105,103,'水',blue)
         +tag(112,158,153,'活栓孔',white)+text(285,187,'白線示孔道',grey,14);
       return [g,(f===1?'上口塞緊':'上口開放')+'，活栓孔呈'+(f===2?'水平':'垂直')+'，上層為'+oil+'，下層為水。'];
     });
     const m=12+j*3,w=m+2+j;
     lab('rotor',j,'離心機僅放兩支同規格的管子。甲為樣品管，乙為配平管。圖示質量含管及內容物。','兩支管的總質量要相同，並放在通過轉軸的相對位置。',[
       ['兩管均不需調整','兩管質量相同且位置相對，符合平衡要求','兩管各為 '+m+' g，且相隔半圈，對轉軸的作用互相抵消。'],
       ['只要將乙移到甲的正對面','兩管等重，但位置造成不平衡','兩管各為 '+m+' g，卻未隔著轉軸相對。啟動前應將乙移到甲的正對面。'],
       ['位置不變，將乙調至 '+m+' g','位置相對，但質量差造成不平衡','甲為 '+m+' g，乙為 '+w+' g。兩管雖然相對，乙仍較重。須先使總質量相同。']
     ],f=>{
       const a=[0,1,7][j],b=(a+(f===1?3:4))%8;
       let g=dot(102,102,92,'#303d46',grey)+dot(102,102,43,bg,grey)+dot(102,102,10,grey,white);
       for(let k=0;k<8;k++){
         const x=102+67*Math.sin(k*Math.PI/4),y=102-67*Math.cos(k*Math.PI/4);
         const id=k===a?'甲':k===b?'乙':'';
         g+=dot(x,y,17,id==='甲'?blue:id?gold:bg,id?white:grey);
         if(id)g+=text(x,y+6,id,bg,17);
       }
       return [g+text(274,52,'總質量',white,16)+line(217,64,330,64,grey,1)+text(274,94,'甲　'+m+' g',blue,17)+text(274,131,'乙　'+(f===2?w:m)+' g',gold,17)+text(274,176,'其餘孔位空置',grey,14),
        '甲、乙相隔 '+(f===1?135:180)+' 度，甲重 '+m+' g，乙重 '+(f===2?w:m)+' g。'];
     });
     const temp=['水','食鹽水','蔗糖水'][j];
     const reading=26+7*j;
     lab('cylinder',j,'量筒直立，內裝無色的'+temp+'。依圖中眼睛與視線判斷讀值方式。','眼睛與凹液面最低點同高，視線保持水平。',[
       ['視線高度合適','讀值與液面最低點的刻度相符','視線與凹液面的最低點同高，可讀得 '+reading+' mL。'],
       ['降低視線至凹液面最低點','視線通過近側刻度時偏高，讀值偏大','眼睛高於液面，俯視時近側交點高於正確讀值 '+reading+' mL。應降低視線。'],
       ['抬高視線至凹液面最低點','視線通過近側刻度時偏低，讀值偏小','眼睛低於液面，仰視時近側交點低於正確讀值 '+reading+' mL。應抬高視線。']
     ],f=>{
       const h=90+14*j,y=h+[0,-61,61][f];
       let g=path('M45 13V189H156V13M27 191H174',white,2.5)
         +path('M47 '+(h-12)+' Q100 '+(h+12)+' 154 '+(h-12)+'V187H47Z',blue,2,'',liquid);
       for(let n=-5;n<=5;n++){
         const tick=h+12*n;
         g+=line(155,tick,n%2?143:132,tick,white,1.4);
         if(n%2===0)g+=line(45,tick,54,tick,grey,1.2)+text(36,tick+5,reading-n,white,14,'end');
       }
       g+=text(15,20,'mL',grey,14,'start')+dot(100,h,3.5,gold)+line(100,h,273,y,gold,2,'6 4')+
         path('M274 '+y+'q27 -29 56 0q-29 29 -56 0Z',white,2,'','#344149')+dot(302,y,10,white)+dot(298,y,6,bg)+
         text(302,y<100?y+35:y-25,'眼睛',white,15);
       return [g,'視線從右側'+(f===1?'斜向下':f===2?'斜向上':'水平')+'看向凹液面最低點，量筒刻度向上遞增。'];
     });
   }
 }
 // 實驗器材圖題擴充結束
 function apparatusCases(add,take){
   equipmentCases(add);
   take('tool','G03','器材與用途','B1:tool variant:apparatus',1);
   take('tool','G04','操作與誤差','B1x:tool:proper B1x:tool:improper B1x:tool:purpose',0,q=>({...q,pair:'tool'+q.correctReason}));
   operation(add,'G04',[
    ['過濾','液面保持在濾紙邊緣以下','可讓液體經過濾紙','把液體倒到高過濾紙上緣','懸浮粒子可能繞過濾紙進入濾液','可讓濾紙孔隙變小'],
    ['分液','界面到活栓時停止放液','能分開兩層液體','界面通過後仍繼續放液','部分上層液混入下層收集瓶','能使兩液完全互溶'],
    ['冷卻結晶','讓熱飽和溶液充分冷卻再收晶','可使更多溶質析出','尚未冷卻就收集硝酸鉀晶體','較多硝酸鉀留在溶液中','會使溶液中的水全部汽化']]);
   take('tool','G05','蒸餾裝置判讀','B1x:tool:inlet B1x:tool:outlet',1);
   take('B1-G06','G05','蒸餾裝置判讀','B1-G06',2);
   for(const i of [0,1,2,3]){
     const a=mark[i],b=mark[(i+1)%4],x=115+i*12;
     const art=solved=>text(54,30,'蒸氣',grey)+text(301,206,'餾液',grey)+
       path('M24 46L321 161 M24 57L321 172',white,2.4)+
       path('M65 62L71 45L'+(x-6)+' '+(45+(x-77)*.388)+'v-34h12v39L285 128L278 145M61 71L54 90L219 154V189H231V159L267 173L274 154',blue,2.5)+
       text(x-25,27,solved?'出水':a,gold)+text(225,212,solved?'進水':b,gold)+
       (solved?arrow(240,194,240,167,green)+arrow(x+15,51,x+15,19,green):'');
     add('G05','蒸餾裝置判讀',1,'water'+i,'要使圖中冷凝管的夾套充滿冷卻水，進水口與出水口依序是哪兩處？',b+'、'+a,[a+'、'+b,b+'、'+a],'冷卻水從低處進、高處出。','從較低的'+b+'進水，可將夾套內空氣從高處的'+a+'排出。',[art(false),'冷凝管高處為'+a+'，低處為'+b,art(true)]);
   }
 }
 function productCases(add,take){
   const dest='追蹤分離產物',wash='洗滌與回收',layers='分層與放液',partition='萃取與溶質分配';
   take('product','G06',dest,'B1:product',1,q=>q.question.includes('用一般濾紙過濾，濾渣')?null:q);
   for(const salt of salts)for(const solid of solids){
     const stem='將'+salt+'和'+solid+'加到足量的水中攪拌，待可溶物完全溶解後過濾。';
     const rule='不溶的粗粒留在濾紙上，溶解的部分隨水通過。';
     const why=salt+'可溶於水，與水形成濾液。'+solid+'不溶於水，留在濾紙上。';
     for(const residue of [true,false])add('G06',dest,1,salt+solid,stem+(residue?'充分洗滌後濾紙上留下什麼固體？':'濾液的主要成分是什麼？'),residue?solid:salt+'與水',[solid,salt,salt+'與水',solid+'與水'],rule,why);
   }
   take('B1-G08','G07',wash,'B1-G08',1);
   for(const [i,salt] of stable.entries())for(const [j,s] of solids.entries()){
     const dry=3+j,carry=1+i%3,sum=6+i,loss=sum-carry,pair='wash'+s+salt;
     const intro='取 '+dry+' g '+s+'和 '+sum+' g '+salt+'，加足量水溶解後過濾。初次濾液含 '+loss+' g 鹽，其餘鹽在濾渣附著的溶液中。忽略其他損失。';
     const rule='附著的溶液也含鹽，蒸乾時水會離開，鹽會留下。';
     const why='附著的鹽為 '+sum+' − '+loss+'＝'+carry+' g。';
     add('G07',wash,2,pair,intro+'未洗滌就將濾渣乾燥，所得固體共幾克？',(dry+carry)+' g',choices(dry+carry,' g',[dry,sum+dry,carry,loss,sum]),rule,why+'乾燥後有'+s+'和鹽，共 '+dry+' ＋ '+carry+'＝'+(dry+carry)+' g。',null,true);
     add('G07',wash,2,pair,intro+'若以水充分洗滌濾渣，單獨蒸乾洗液，能多回收多少鹽？',carry+' g',choices(carry,' g',[dry,sum+dry,loss,sum]),rule,why+'洗液帶走這部分鹽，蒸乾可回收 '+carry+' g。',null,true);
   }
   const solvents=[['正己烷',0.66],['環己烷',0.78],['甲苯',0.87],['二氯甲烷',1.33],['氯仿',1.48],['四氯化碳',1.59],['正庚烷',0.68],['正辛烷',0.70],['氯苯',1.11],['溴苯',1.49]];
   for(const [i,[name,d]] of solvents.entries()){
     const top=d<1?name:'水',bottom=d<1?'水':name;
     const t=name+'（'+d+' g/mL）與水（1.00 g/mL）已分層。';
     const why='密度較小的'+top+'在上層，'+bottom+'在下層。';
     const art=solved=>path('M80 16H120V38Q185 95 110 152V205H90V152Q15 95 80 38Z',white,2.5)+
       path('M70 52H130Q147 70 145 93H55Q53 70 70 52Z','none',0,'','#8a6128')+
       path('M55 95H145Q141 118 108 151V166H92V151Q59 118 55 95Z','none',0,'','#245779')+
       box(72,166,56,10,grey,'#697479',2)+line(100,171,100,150,white,3)+
       line(117,73,188,73,gold)+line(111,119,188,119,blue)+text(200,79,solved?top:'甲層',gold,17,'start')+text(200,125,solved?bottom:'乙層',blue,17,'start')+
       text(190,212,'顏色只用於區分液層',grey,14,'start');
     const fig=[art(false),'分液漏斗上層為甲，下層為乙。',art(true)];
     for(const up of [true,false])add('G08',layers,1,'layer'+i,t+(up?'甲':'乙')+'層是哪一種液體？',up?top:bottom,[name,'水'],'無須由顏色猜測，依密度判斷。',why,fig);
     add('G08',layers,2,'layer'+i,t+'移開上塞，打開下方活栓。哪一種液體先流出？',bottom,[name,'水'],'下層液體接近活栓。',why+'因此先流出'+bottom+'。',fig);
     for(let j=0;j<4;j++){
       const v=j===0?30:j===1?10:j===2?60:40,w=j===0?30:j===1?50:j===2?10:20;
       const ca=i%2?2:5,cb=i%2?5:2,ma=ca*v,mb=cb*w;
       const tab=[table(['液層','體積 (mL)','濃度 (mg/L)'],[['上層',v,ca],['下層',w,cb]]),'上層 '+v+' mL、'+ca+' mg/L，下層 '+w+' mL、'+cb+' mg/L。'];
       const base=t+'假想色素在兩層間達平衡，忽略色素對密度的影響。';
       const pair='extract'+i+j;
       add('G09',partition,1,pair,base+'依表判斷，色素在哪一種溶劑中的平衡濃度較高？',ca>cb?top:bottom,[name,'水'],'先看濃度，再以密度判斷溶劑位置。',why+'濃度較高的是'+(ca>cb?'上':'下')+'層（'+Math.max(ca,cb)+' mg/L）。',tab);
       add('G09',partition,2,pair,base+'哪一種溶劑層含有較多色素？',ma>mb?top:bottom,[name,'水','兩層一樣多'],'溶質質量等於質量濃度乘以體積。先將 mL 換為 L。',why+'上層含 '+ca+' × '+fmt(v/1000)+'＝'+fmt(ma/1000)+' mg，下層含 '+cb+' × '+fmt(w/1000)+'＝'+fmt(mb/1000)+' mg，所以'+(ma>mb?top:bottom)+'層較多。',tab,true);
     }
   }
 }
 function sequenceCases(add,take){
   const seq='分離流程與缺步';
   take('sequence','G10',seq,'B1:sequence variant:target B1x:sequence:workflow',0,q=>/硝酸|氯化銨/.test(q.question)&&q._templateId!=='B1x:sequence:workflow'?null:q);
   const options=['磁選','加足量水','過濾','蒸餾濾液','蒸乾濾液','分液','洗滌濾渣'];
   for(const [i,salt] of stable.entries())for(const [j,s] of solids.entries()){
     for(const [aim,end,why] of [['讓水逸散，取得乾鹽','蒸乾濾液','鹽不易揮發，蒸乾濾液就能留下鹽'],['回收加入的水','蒸餾濾液','收集冷凝的水蒸氣才能回收水']]){
       const list=['磁選','加足量水','過濾',end];
       const notes=['先用磁鐵單獨移走鐵粉',salt+'溶於水，'+s+'不溶','濾紙截留'+s+'，鹽隨水進入濾液',why];
       for(const pos of [(i+j)%3,3]){
         const flow=solve=>list.map((op,k)=>{
           const x=23+(k>1?171:0),y=30+k%2*96,focus=pos===k;
           return box(x,y,140,60,focus?gold:grey,focus?'#473722':'#283336')+text(x+70,y+37,focus&&!solve?'？':op,focus?gold:white,17);
         }).join('')+arrow(93,93,93,121)+arrow(264,93,264,121)+path('M163 156H178V60H191',gold,2)+arrow(178,60,191,60);
         add('G10',seq,2,'flow'+s+salt+end,'鐵粉、'+s+'和'+salt+'混合。先乾式移走鐵粉，再用水分離其餘固體，最後'+aim+'。沿箭頭閱讀，問號是哪個步驟？',list[pos],shuffle(options.filter(o=>o!==list[pos]&&!list.includes(o))).slice(0,3),'根據下一步要處理的材料，回推缺少的操作。',notes.join('。')+'。',[flow(false),list.map((o,k)=>pos===k?'？':o).join(' → '),flow(true)]);
       }
     }
     const sand=3+j,got=4+i+j,lost=1+(i+j)%4,total=sand+got+lost;
     const stem='將 '+total+' g 的'+salt+'和'+s+'混合物加水溶解可溶部分，過濾並洗滌。'+s+'完全回收，乾燥後為 '+sand+' g。';
     const pair='mass'+i+j;
     add('G11','回收與質量守恆',1,pair,stem+'原有多少克'+salt+'？',got+lost+' g',choices(got+lost,' g',[sand,total,total+sand,got]),'只計混合前原有的兩種乾燥固體。','原有'+salt+'的質量為 '+total+' − '+sand+'＝'+(got+lost)+' g。',null,true);
     add('G11','回收與質量守恆',2,pair,stem+'合併濾液蒸乾後回收 '+got+' g 乾鹽。損失多少克鹽？',lost+' g',choices(lost,' g',[got,got+lost,total-sand+1,total]),'以原有鹽量減去實際回收量。','原有 '+total+' − '+sand+'＝'+(got+lost)+' g '+salt+'，損失 '+(got+lost)+' − '+got+'＝'+lost+' g。',null,true);
   }
 }
 function chromatographyCases(add,take){
   take('chromaB','G04','操作與誤差','B1x:chromaB:proper B1x:chromaB:improper B1x:chromaB:purpose',0,q=>({...q,pair:'chrom'+q.correctReason}));
   take('B1-G09','G04','操作與誤差','B1-G09',2);
   operation(add,'G04',[
    ['紙上層析','少量點樣並等乾後再補點','可維持起始斑點集中','一次滴入大量樣品','起始斑點過大而容易重疊','各成分會有相同的溶解度'],
    ['紙上層析','讓起始線與液面平行','各點與液面距離一致','紙張明顯傾斜使一端樣品浸液','該點樣品可能洗入槽內','可讓所有斑點變小'],
    ['紙上層析','用不同毛細管分別點不同樣品','可避免樣品互相污染','同一毛細管未洗淨就換樣','前一樣品的成分可能混入','可讓展開液更快上升']]);
   const rule='Rf＝斑點自起始線移動的距離 ÷ 溶劑前緣自起始線移動的距離。';
   for(const front of [4,5,6,7,8,9,10])for(const ratio of [.2,.3,.4,.5,.6,.7,.8]){
     const start=1+(front+Math.round(ratio*10))%3,spot=+(ratio*front).toFixed(2),top=front+start,c=start+spot;
     const pair='rf'+front+ratio;
     const art=(solved,zero)=>box(32,10,125,208,grey,'#2e3737')+
       line(32,28,157,28,blue,2,'5 4')+line(32,183,157,183,white)+dot(95,183-155*ratio,8,gold)+
       [[28,top,'前緣'],[183-155*ratio,c,'斑點'],[183,start,'起始線']].map(([y,v,n],i)=>
        line(106,y,174,y,grey,1,'3 4')+text(182,y+5,n+'  '+fmt(v-(zero?start:0))+' cm',solved&&i<2?green:white,15,'start')).join('')+
       text(249,216,zero?'自起始線量起':'自同一基準量起',grey,14);
     const why='斑點移動 '+fmt(c)+' − '+start+'＝'+spot+' cm，前緣移動 '+top+' − '+start+'＝'+front+' cm。';
     const calc='Rf＝'+spot+' ÷ '+front+'＝'+ratio+'。';
     for(const zero of [true,false]){
       const opts=choices(ratio,'',[1-ratio,ratio+.1,ratio-.1,.4,.6,.8].filter(x=>x>0&&x<1));
       add('G12','Rf 與距離',zero?1:2,pair,'依圖中的位置讀值，這個斑點的 Rf 值是多少？',fmt(ratio),opts,rule,(zero?'':why)+calc,[art(false,zero),'前緣、斑點和起始線分別位在 '+[top,c,start].map(v=>fmt(v-(zero?start:0))).join('、')+' cm。',art(true,true)],true);
     }
     for(const forward of [true,false]){
       const v=forward?spot:front;
       const stem='Rf＝'+ratio+'，'+(forward?'溶劑前緣移動 '+front+' cm，斑點':'斑點移動 '+spot+' cm，溶劑前緣')+'自起始線移動多少公分？';
       const opts=choices(v,' cm',[v*.5,v*.8,v*1.1,v*.9]);
       add('G12','Rf 與距離',forward?1:2,pair,stem,fmt(v)+' cm',opts,rule,(forward?'斑點距離＝'+ratio+' × '+front:'前緣距離＝'+spot+' ÷ '+ratio)+'＝'+fmt(v)+' cm。',null,true);
     }
   }
   const rank='比較移動與滯留',standard='比對標準品';
   take('chromaB','G13',rank,'B1x:chromaB:ranktrue B1x:chromaB:rankfalse',1,q=>({...q,pair:'rank'+JSON.stringify(q.diagram)}));
   take('chromaB','G14',standard,'B1x:chromaB:standard',2,q=>({...q,pair:'match'+JSON.stringify(q.diagram)}));
   take('B1-G05','G14',standard,'B1-G05',1);
   for(const i of [0,1,2,3,4,5])for(const wide of [false,true]){
     const values=[[.25,.5,.75],[.25,.75,.5],[.5,.25,.75],[.5,.75,.25],[.75,.25,.5],[.75,.5,.25]][i];
     const fig=(extra,solve)=>box(24,12,312,187,grey,'#2b3435')+line(24,180,336,180)+line(24,38,336,38,blue,2,'5 4')+text(180,29,'溶劑前緣',blue,14)+
       values.map((v,k)=>text(65+75*k,219,mark[k])+dot(65+75*k,180-142*v,7,white)).join('')+
       (extra?text(290,219,'X')+values.map((v,k)=>k===i%3?'':dot(290,180-142*v,7,gold)+(solve?line(65+75*k,180-142*v,290,180-142*v,green,1.5,'4 3'):'')).join(''):'');
     const a=mark[values.indexOf(wide ? .75 : .25)];
     add('G13',rank,2,'travel'+i,'同張紙展開，起始線相同。何者在固定相中相對滯留最'+(wide?'弱':'強')+'？',a,['甲','乙','丙'],'相同條件下，滯留越強，斑點相對前緣移動越短。',a+'移動距離最'+(wide?'長，Rf 最大，滯留最弱':'短，Rf 最小，滯留最強')+'。',[fig(false),'三個斑點的相對高度由低至高為'+[.25,.5,.75].map(v=>mark[values.indexOf(v)]).join('、')]);
     if(!wide){
       const pairs=['乙、丙','甲、丙','甲、乙'];
       add('G14',standard,2,'standard'+i,'未知樣品 X 的兩個斑點，分別與哪兩種標準品的 Rf 相同？',pairs[i%3],pairs,'同一張層析紙上，由相同起始線量到同一高度時，Rf 相同。','X 的兩個斑點分別與'+pairs[i%3]+'等高。這只能支持可能含有這兩種物質，不能單憑 Rf 確認身分。',[fig(true),'甲乙丙為標準品，X 有兩個斑點。',fig(true,true)]);
     }
   }
 }
 return {groups,build,labels,types};
})();
