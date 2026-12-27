(({unit,grid,nums,V})=>{
 const {fmt,text,box,path,line,arrow,blue,gold,green,grey,white}=V;
 unit('3-2',[
  ['濃度與換算','溶質、溶劑與重量百分濃度|ppm 與質量單位|莫耳濃度與配製量|密度與跨單位換算'],
  ['濃度變化','稀釋、濃縮與加料|同溶質混合|分次取樣與稀釋'],
  ['實際配製與操作','純度與結晶水|操作與量器|濃度偏差與誤差']
 ],(add,push,old)=>{
   const group={'質量分率':'A01','溶質與水':'A01','溶液與水':'A01','莫耳濃度':'A03','公升與莫耳':'A03','質量與濃度':'A03','秤量':'A03','密度換算':'A04','ppm轉莫耳':'A04','兩液混合':'B02','等體積':'B02','連續稀釋':'B03','純度':'C01','水合物':'C01','操作順序':'C02','量器選擇':'C02'};
   for(const [k,rows] of old)for(const q of rows){
     const id=q._templateId.split(':').pop().split('-')[0],code=group[id]||(id.startsWith('ppm')?'A02':k==='volumeLab'?'C03':'B01');
     push(code,{...q,pair:q.figureId||q.question});
   }
   const substances=[['NaCl',58.5],['KCl',74.5],['葡萄糖',180],['蔗糖',342],['尿素',60],['NaOH',40],['KOH',56],['KNO₃',101],['Na₂CO₃',106],['NaNO₃',85],['NH₄Cl',53.5],['CaCl₂',111]];
   for(const [s,m] of substances){
     for(const g of [50,100,150,200,250,500])for(const p of [4,8,12]){
       const x=g*p/100,h=g-x;
       for(const rev of [true,false]){
         const v=rev?h:g;
         add('A01',1,'mass:'+s+g+':'+p,(rev?'配製 '+g+' g、重量百分濃度 '+p+'% 的 '+s+' 水溶液，需水幾克？':'以 '+h+' g 水配成重量百分濃度 '+p+'% 的 '+s+' 水溶液，溶液有幾克？'),v+' g',nums(' g',x,g,h,g+x,2*v,v/2),'水所占的質量分率＝1 − 溶質的質量分率。',rev?g+' ×（1 − '+p+'%）＝'+v+' g。':h+' ÷（1 − '+p+'%）＝'+v+' g。',null,true);
       }
     }
     for(const c of [0.1,0.2,0.4])for(const p of [50,80,100]){
       const vol=250,g=c*vol*m/10/p;
       const vals=[g,p,c,vol],labels=['試樣質量','純度','莫耳濃度','溶液體積'],u=[' g','%',' M',' mL'];
       for(const j of vals.keys()){
         const v=vals[j],note=labels.map((t,i)=>i===j?'':t+fmt(vals[i])+u[i]).filter(Boolean).join('，');
         const step='有效溶質質量＝'+fmt(g)+' × '+p+'%＝'+fmt(g*p/100)+' g。其莫耳數為 '+fmt(g*p/100)+' ÷ '+m+'＝'+fmt(c*vol/1000)+' mol，除以 '+vol/1000+' L 得 '+c+' M。';
         if(Math.abs(+(g.toFixed(4))-g)>1e-7||Math.abs(+(g*p/100).toFixed(4)-g*p/100)>1e-7)continue;
         add('C01',2,'pure:'+s+':'+p+':'+c,'以含 '+s+' 的試樣配製溶液，雜質不影響測定。'+s+' 莫耳質量為 '+m+' g/mol。'+note+'，求'+labels[j]+'。',fmt(v)+u[j],nums(u[j],...(j===1?[50,60,80,100,40]:[v*2,v/2,v*4,v*10])),'試樣質量 × 純度＝莫耳濃度 × 溶液體積（L）× 莫耳質量。',step,null,true);
       }
     }
     for(const x of [5,10,25])for(const y of [50,100,250]){
       const c=0.4,final=c*x/y*x/100;if(Math.abs(+fmt(final)-final)>1e-10)continue;
       for(const j of [0,1,2]){
         const row=[['原溶液',c,'—','—'],['第一次',fmt(c*x/y),x,y],['第二次',fmt(final),x,100]];
         const [a,b]=[[0,1],[1,3],[2,1]][j],copy=row.map(r=>r.slice());copy[a][b]='？';copy[1][1]='—';
         const value=+row[a][b],u=j===1?' mL':' M';
         add('B03',2,'serial:'+s+x+':'+y,s+' 水溶液分兩次稀釋。每次由上一列取樣，加水至指定體積並混勻。求表中的問號。',fmt(value)+u,nums(u,value*2,value/2,value*5,value/5),'每步的濃度都乘上取樣體積與定容體積的比值。',c+' × '+x+' ÷ '+y+' × '+x+' ÷ 100＝'+fmt(final)+' M。'+(j<2?'由最後濃度反推，問號為 '+fmt(value)+u+'。':''),grid(['溶液','濃度 (M)','取樣 mL','定容 mL'],copy,row),true)
       }
     }
   }
   for(const v of [100,200,250,500])for(const h of [-15,0,15])for(const loss of [false,true]){
     if(loss&&h>0)continue;
     const y=75+h;
     const fig=sol=>path('M115 28 V102 L55 184 Q48 203 68 203 H194 Q213 203 205 184 L145 102 V28',white,2)+path('M117 '+y+' V103 L57 185 Q52 201 68 201 H194 Q209 201 203 185 L143 103 V'+y+' Q130 '+(y+8)+' 117 '+y,blue,1,'','#245f7b')+line(102,79,158,79,gold)+text(242,83,v+' mL 標線',gold,16)+text(253,142,sol?(h>0?'體積偏小':h<0?'體積偏大':'正確定容'):'凹液面最低點',green,14)+arrow(216,127,133,y+4,green);
     const ans=loss||h<0?'偏低':h===0?'不變':'偏高';
     add('C03',loss?2:1,'error:'+v+':'+h+loss,'配製溶液時，'+(loss?'移轉時損失部分溶質':'溶質完全移入定量瓶')+'。液面如圖，混勻後的莫耳濃度與預定值相比如何？',ans,['偏低','偏高','不變','無法判斷'],'莫耳濃度等於溶質莫耳數除以溶液體積。','溶質'+(loss?'減少':'不變')+'，凹液面最低點'+(h>0?'低於標線，體積較小':h<0?'高於標線，體積較大':'對齊標線，體積正確')+'，所以濃度'+ans+'。',[fig(false),'定量瓶的標線與液面',fig(true)]);
   }
 },['percent','molar','dilute','volumeLab']);
})(CoreChem);