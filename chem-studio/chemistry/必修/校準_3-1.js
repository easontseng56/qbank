(({unit,grid,nums,V})=>{
 const {text,dot,box,line,path,blue,green,gold,white,grey,fmt,join}=V;
 unit('3-1',[
  ['分散與導電性','分散情形與實驗判斷|電解質強弱與粒子|狀態與導電粒子'],
  ['解離與離子數量','解離式與粒子圖|離子數量與濃度互推']
 ],(add,push,old,family)=>{
   const {salts,strong,weak,neutral,electronic,molten,dry}=CalibrationSolutions,{shuffle}=CalibrationDrills.examples(31);
   const labels=['溶液','膠體','懸浮液'],materials=[['食鹽水','葡萄糖水','蔗糖水','稀酒精水溶液'],['稀牛奶','稀澱粉糊','明膠分散液'],['粗泥沙水','粉筆灰與水的混合液','細砂與水的混合液']];
   for(let i=0;i<3;i++)for(const f of materials[i]){
     const obs=[['不明顯','不沉降','通過'],['明顯','不沉降','通過'],['明顯','會沉降','部分被截留']][i];
     const why=f+' 在一般觀察時間內'+obs[1]+'，光束路徑'+obs[0]+'，分散粒子可由普通濾紙測試，結果為「'+obs[2]+'」。';
     const fig=grid(['光束路徑','靜置後','普通濾紙'],[obs]);
     const other=materials.filter((r,j)=>j!==i).map(r=>shuffle(r)[0]);
     for(const j of (f===materials[i][0]?[0,1,2]:[1,2]))add('A01',j===1?2:1,'disp:'+f,['依表中實驗結果，此樣品最符合哪一類？','表中樣品最可能是何者？',f+' 的分散情形屬於哪一類？'][j],j===1?f:labels[i],j===1?other:labels,'先看是否沉降、能否通過普通濾紙，再看光束路徑是否明顯。',(j===0?why.replace(f,'此樣品'):why)+'屬於'+labels[i]+'。',j===2?null:fig);
   }
   const groups=[strong,weak,neutral],names=['強電解質','弱電解質','非電解質'];
   for(const [i,list] of groups.entries())for(const f of list){
     const reason=f+' 溶於水後，'+['溶解的部分幾乎完全形成離子。','只有一部分形成離子，仍有大量未形成離子的分子。','主要以分子存在，不因溶解而產生離子。'][i];
     const other=groups.filter(r=>r!==list).map(r=>shuffle(r)[0]);
     for(const rev of [false,true])add('A02',1,'class:'+f,rev?'在稀水溶液中，以下哪種溶質屬於'+names[i]+'？':f+' 溶於水後，依形成離子的程度應如何分類？',rev?f:names[i],rev?other:names,'強弱取決於溶解的溶質形成離子的程度。',reason);
     if(i!==1){
       const set=shuffle(groups[2-i]).slice(0,3);
       const t='四種水溶液均為 25 °C、0.001 M。何者的導電度最'+(i===0?'大':'小')+'？';
       add('A03',2,'conduct:'+f,t,f,set,'同條件下，比較有無大量可移動的離子。',reason+'其他三種皆為'+names[2-i]+'。');
     }
   }
   for(const n of [6,8,10,12])for(const m of [0,1,2,n]){
     const label=names[m===0?2:m===n?0:1],pair='weak:'+n+':'+m;
     const art=sol=>text(180,21,'每組紅、藍粒子代表一份溶質',white,15)+join(n,i=>{
       const x=56+(i%4)*82,y=55+Math.floor(i/4)*51,free=i<m;
       return dot(x-(free?16:10),y,10,blue)+dot(x+(free?16:10),y,10,V.red)+(free?text(x-16,y+5,'＋','#142532',13)+text(x+16,y+5,'−','#142532',13):'');
     })+(sol?text(180,211,'形成離子 '+m+' 份，未形成離子 '+(n-m)+' 份',green,15):'');
     const t='圖示某溶質溶於水後的粒子。相連代表完整分子，分開代表正、負離子。';
     const why='共 '+n+' 份溶質，'+m+' 份形成離子，'+(n-m)+' 份仍為分子。故為'+label+'。';
     const fig=[art(false),'水中溶質粒子分布',art(true)];
     add('A02',2,pair,t+'此溶質屬於哪一類？',label,names,'比較形成離子的溶質占比。',why,fig);
     add('A02',2,pair,t+'忽略水，圖中的溶質粒子共有幾個？',n+m,nums('',n,m,2*m,2*n,n-m,n+1,n+2,n+3),'每個完整分子算一個粒子，每個離子也各算一個。',why+'粒子總數＝'+(n-m)+'＋'+m+' × 2＝'+(n+m)+'。',fig,true);
   }
   const carriers=['電子','離子','幾乎不導電'];
   const states=[electronic,[...molten,...strong.map(x=>x+'(aq)')],[...dry,...neutral.map(x=>x+'(aq)'),'石英(s)','蔗糖(s)','HCl(g)']];
   for(const [i,list] of states.entries())for(const f of list){
     const why=f+[' 具有可移動的電子。',' 含可自由移動的離子。',dry.includes(f)?' 中的離子固定在晶格中。':' 缺乏足量可移動的帶電粒子。'][i];
     add('A03',1,'state:'+f,'考慮 '+f+' 標示的狀態，若可導電，主要靠哪種粒子？',carriers[i],carriers,'電解質能否導電須看狀態及離子是否可移動。',why);
     add('A03',2,'state:'+f,'依所標示的狀態，何者'+(i===2?'幾乎不導電':'主要靠'+carriers[i]+'移動而導電')+'？',f,shuffle(states.filter(r=>r!==list).flat()),'區分電子與可移動的離子。',why);
   }
   for(const [f,pos,neg,a,b] of salts){
     const ion=(x,n)=>(n===1?'':n)+x+'(aq)',rhs=ion(pos,a)+' ＋ '+ion(neg,b);
     const why=f+' → '+rhs+'。陽離子、陰離子與全部離子的個數比為 '+a+'：'+b+'：'+(a+b)+'。';
     const guide='多原子離子保持完整，核對原子數和總電荷。';
     const draw=(n,sol)=>text(180,22,'完全解離的粒子示意圖',white,16)+[a,b].map((m,i)=>{
       const y=74+89*i;
       return text(52,y+5,i?neg:pos,i?gold:blue,17)+join(n*m,j=>dot(115+(j%6)*39,y+(Math.floor(j/6)*26)-(n*m>6?13:0),10,i?gold:blue)+text(115+(j%6)*39,y+(Math.floor(j/6)*26)-(n*m>6?13:0)+5,i?'−':'＋','#182327',13))+
       (sol?text(180,y+42,n*m+' 個',green,14):'')
     }).join('');
     add('B01',1,'salt:'+f,f+' 置於水中完全解離，反應式右側為何？',rhs,[ion(pos,b+1)+' ＋ '+ion(neg,a+1),ion(pos,a)+' ＋ '+ion(neg,b+1),ion(pos,a+1)+' ＋ '+ion(neg,b)],guide,why);
     for(const n of [2,3,4]){
       const art=[draw(n,false),pos+' 和 '+neg+' 的示意圖',draw(n,true)];
       add('B01',2,'fig:'+f+':'+n,'圖中每個圓點代表一個離子，正負號只表示電性。溶質最可能是何者？',f,shuffle(salts.filter(r=>r[1]===pos||r[2]===neg).map(r=>r[0]).filter(x=>x!==f)).concat(shuffle(salts.map(r=>r[0]))),guide,'圖中有 '+n*a+' 個 '+pos+' 和 '+n*b+' 個 '+neg+'。'+why,art);
       add('B01',2,'fig:'+f+':'+n,'每點代表一個離子，正負號只表示電性。這些離子來自幾個 '+f+' 化學式單位？',n,nums('',n*a,n*b,n*(a+b),1,2,3,4),guide,why+'由陽離子可得 '+n*a+' ÷ '+a+'＝'+n+'。',art,true);
     }
     const labels=[f+'（按配製量計）',pos,neg,'全部離子'],coef=[1,a,b,a+b];
     for(const [i,p] of labels.entries())for(const [j,q] of labels.entries())if(i!==j){
       for(const u of ['mol','M'])for(const v of ['mol','M']){
         if(u===v&&coef[i]===coef[j])continue;
         family('B02',u===v?1:2,['ions',f,i,j,u,v].join(':'),9,z=>{
           const L=[0.1,0.25,0.5][z%3],C=[0.01,0.02,0.05][Math.floor(z/3)];
           const x=C*coef[i]*(u==='M'?1:L),y=C*coef[j]*(v==='M'?1:L);
           const ask=f+' 在水中完全解離，忽略其他反應。'+(u!==v?'溶液體積為 '+L*1000+' mL。':'')+p+' 的'+(u==='M'?'濃度':'莫耳數')+'為 '+fmt(x)+' '+u+'，求'+q+'的'+(v==='M'?'濃度':'莫耳數')+'。';
           const step=why+(u!==v?'體積為 '+L+' L。':'')+fmt(x)+' ÷ '+coef[i]+' × '+coef[j]+(u===v?'':u==='M'?' × '+L:' ÷ '+L)+'＝'+fmt(y)+' '+v+'。';
           return [ask,fmt(y)+' '+v,nums(' '+v,x,x*coef[i]/coef[j],y*2,y/2,y*10,y/10),'同體積下，莫耳數比與濃度比相同。莫耳數＝莫耳濃度 × 體積（L）。',step,null,true];
         });
       }
     }
   }
 });
})(CoreChem);