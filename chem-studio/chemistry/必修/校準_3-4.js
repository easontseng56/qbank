(({unit,grid,nums,V})=>{
 const {fmt,box,line,text,gold,blue,green,grey,white,dot}=V;
 const oldKeys=['b34Class','b34Properties','b34Levels','b34Heat','b34Reaction','b34Experiment','b34Quant'];
 unit('3-4',[
  ['酸、鹼與鹽','分類與鹽類水溶液|強弱與可中和的量|指示劑與範圍'],
  ['pH 與水的解離','濃度、pH 與 pOH|濃度倍數與差值|溫度與中性判斷'],
  ['稀釋與酸鹼混合','稀釋與極稀溶液|過量、混合後 pH 與生成水'],
  ['中和與滴定','完全中和的用量互推|滴定曲線與當量點|滴定操作與誤差']
 ],(add,push,old,family)=>{
   const map={Kind:'A01',Strength:'A02',Valence:'A02',Property:'A03',Dissolve:'B01',Convert:'B01',PH:'B01',Ratio:'B02',Water:'B01',Temp:'B03',Nature:'B03',Dilute:'C01',Mix:'C02',Yield:'C02',Titrate:'D01',Curve:'D02',Point:'D02',Lab:'D03'};
   for(const rows of old.values())for(const q of rows){
     const [_,tag,sub]=q._templateId.split(':'),id=tag?.slice(3);
     if(id==='Kind'&&sub.startsWith('名稱'))continue;
     let code=id==='Property'&&sub.startsWith('鹽')?'A01':map[id]||({'B3-G01':'D03','B3-G05':'C02','B3-G07':'D03'})[q._templateId];
     push(code,{...q,pair:q.pair||q.figureId||q.question});
   }
   for(const [strong,weak,ion] of [['HCl','CH₃COOH','H⁺'],['HNO₃','HCOOH','H⁺'],['NaOH','NH₃','OH⁻'],['KOH','CH₃NH₂','OH⁻']]){
     const acid=ion==='H⁺';
     for(const c of [0.01,0.05,0.1]){
       const key='partial:'+strong+':'+weak+':'+c;
       const prefix='等體積的 '+strong+' 和 '+weak+' 水溶液濃度均為 '+c+' M。前者完全形成離子，後者只部分形成離子，忽略水的自解離。';
       const step='兩者每莫耳完全反應時能中和的量相同。當下的 ['+ion+'] 前者約為 '+c+' M，後者小於 '+c+' M。';
       for(const [ask,ans] of [['哪一杯的 pH 較大？',acid?weak:strong],['哪一杯的 ['+ion+'] 較大？',strong],['哪一杯完全中和時需要較多的 '+(acid?'NaOH':'HCl')+'？','相同']])
         add('A02',2,key,prefix+ask,ans,[strong,weak,'相同'],'比較 pH 要看水中實際離子濃度。完全中和要看可反應的總量。',step+(acid?'氫離子濃度越大，pH 越小。':'氫氧根離子濃度越大，pH 越大。'));
     }
   }
   for(const z of [12,13,14,15])for(const d of [-1,-0.5,0,0.5,1]){
     const neutral=z/2,h=neutral+d;
     for(const j of [0,1]){
       const ans=d===0?'中性':d>0?'鹼性':'酸性';
       const r=[['純水',neutral,neutral],['待測液',h,z-h]],fig=grid(['水樣','pH','pOH'],[['純水',j?neutral:'？',j?'？':neutral],['待測液',j?'？':h,j?z-h:'？']],r);
       add('B03',2,'water:'+z+':'+d,'同一溫度下測得表中數據。待測液呈何性質？',ans,['酸性','中性','鹼性'],'中性的條件是氫離子濃度與氫氧根離子濃度相同。','純水的 pH 和 pOH 都是 '+neutral+'，兩者總和為 '+z+'。待測液的 pH 為 '+h+'，與 '+neutral+' 比較可知為'+ans+'。',fig);
     }
   }
   for(const [acid,a] of [['HCl',1],['HNO₃',1],['H₂SO₄',2],['CH₃COOH',1],['H₂C₂O₄',2]])for(const [base,b] of [['KOH',1],['NaOH',1],['Ba(OH)₂',2]]){
     if(b===2&&a===2)continue;
     for(const vol of [10,20,25])for(const index of [0,1,2,3]){
       const start=[0.4,1.2,2.35,3.1][index],mL=vol*a/(b*2),end=start+mL;
       const key='titrate:'+acid+':'+base+':'+vol+':'+index;
       family('D01',2,key,4,j=>{
         const c=[0.02,0.04,0.05,0.08][j],cb=c*2;
         const v=[c,cb,start,end][index],u=index<2?' M':' mL';
         const r=[[acid,c,vol],[base,cb,mL]],t=[[acid,index===0?'？':c,vol],[base,index===1?'？':cb,'—']];
         const fig=grid(['溶液','濃度 (M)','用量 (mL)'],t,r);
         const ask='以 '+base+' 滴定 '+acid+' 至完全中和。滴定管'+(index===2?'起始讀數未知':'起始讀數 '+start.toFixed(2)+' mL')+'，'+(index===3?'最終讀數未知':'最終讀數 '+end.toFixed(2)+' mL')+'。求'+[acid+' 的濃度',base+' 的濃度','起始讀數','最終讀數'][index]+'。';
         const why='每莫耳酸可提供 '+a+' mol H⁺，每莫耳鹼提供 '+b+' mol OH⁻。';
         const step='酸提供 '+a+' × '+c+' × '+vol+'＝'+fmt(a*c*vol)+' mmol H⁺。鹼的用量為 '+fmt(end)+' − '+fmt(start)+'＝'+mL+' mL。完全中和時 '+a+' × '+c+' × '+vol+'＝'+b+' × '+cb+' × '+mL+'。';
         return [ask,fmt(v)+u,nums(u,...(index<2?[c,cb,c/2,c*4,c/4]:[mL,fmt(end+start)*1,v+1,v-0.1,v+0.5])),why,step,fig,true];
       });
     }
   }
 },oldKeys);
})(CoreChem);