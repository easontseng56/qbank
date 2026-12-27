(({unit,grid,nums,V})=>{
 const {text,line,dot,path,join,white,grey,gold,green,blue,fmt}=V;
 unit('3-3',[
  ['飽和條件','溶解度與溶液組成|飽和界線與加料'],
  ['溫度與結晶','溶解度曲線與析晶|水合晶體的質量平衡'],
  ['氣體的溶解度','溫度與氣體分壓']
 ],(add,push,old)=>{
   for(const q of old.get('saturated')){
     const id=q._templateId.split(':')[2],code=/水合晶體/.test(id)?'B02':/降溫|定溫蒸發|兩溫度/.test(id)?'B01':/加水|加溶質|蒸發至飽和|判斷/.test(id)?'A02':'A01';
     const d=q.solution33,r=d.row;
     const crystal=r.c||0,solute=r.r?r.w*r.r/100:r.a??(r.t-r.w);
     const w=r.w??(r.t-r.a),salt=crystal*(r.m?r.m/(r.m+18*r.n):1);
     const left=w+(r.d||0)-(r.e||0)-(crystal-salt);
     const steps='p' in r?'每 100 g 水溶入 '+r.s+' g，飽和溶液為 '+(100+r.s)+' g。':d.relation?d.note:
       (r.n?'析出晶體帶走 '+fmt(salt)+' g 無水鹽和 '+fmt(crystal-salt)+' g 水。':'')+
       '最後水量 '+fmt(left)+' g，溶質 '+fmt(solute+(r.b||0)-salt)+' g。換算每 100 g 水溶入 '+r.s+' g。';
     push(code,{...q,solution33:{...d,note:steps},explanation:{...q.explanation,steps:q.explanation.steps+steps}});
   }
   for(const h of [20,30,40])for(const delta of [10,20])for(const w of [50,100,150,200]){
     const cool=h,hot=h+2*delta,top=100;
     const axis=(sol,z,points=null)=>{
       const xx=t=>52+(t-10)*4.4,yy=y=>192-1.5*y;
       let body=text(164,19,'溶解度（g／100 g 水）',white,15)+line(52,32,52,192)+line(52,192,325,192);
       for(let i=0;i<=top;i+=10)body+=line(52,yy(i),320,yy(i),grey,0.6,'3 5')+text(36,yy(i)+4,i,white,12);
       for(const t of [20,30,40,50,60])body+=line(xx(t),192,xx(t),38,grey,0.6,'3 5')+text(xx(t),210,t,white,13);
       body+=text(318,222,'T (°C)',white,13);
       const vals=[cool,cool+delta/2,cool+delta,hot-delta/2,hot];
       for(const [j,xs] of [vals,vals.slice().reverse()].entries()){
         const c=j?gold:blue;
         body+=path(xs.map((s,i)=>(i?'L':'M')+xx(20+i*10)+' '+yy(s)).join(' '),c,3)+text(294,yy(xs[4])+5,j?'乙':'甲',c);
         if(sol&&j===z)for(const t of (points||(sol===2?[40]:[20,60])))body+=dot(xx(t),yy(xs[(t-20)/10]),5,green);
       }
       return body;
     };
     for(const z of [0,1])for(const rev of [true,false]){
       const name=z?'乙':'甲',from=rev?60:20,to=rev?20:60,first=z===Number(rev)?cool:hot,last=first===cool?hot:cool;
       const y=Math.max(0,(first-last)*w/100),more=Math.max(0,(last-first)*w/100);
       const pair='curve:'+first+':'+last+':'+w+':'+z,rule='先以水量換算兩溫度可溶的最大質量。原有溶質超過新上限才析晶。';
       const ask='圖為兩種假想固體的溶解度曲線。以 '+w+' g 水在 '+from+' °C 配成 '+name+' 的飽和溶液，無剩餘固體。改至 '+to+' °C，不蒸發水，達平衡後';
       const why='溶解度由 '+first+' 變為 '+last+'。原有 '+fmt(first*w/100)+' g，最後最多可溶 '+fmt(last*w/100)+' g，'+(y?'析出 '+y+' g。':'沒有析晶，還能再溶 '+more+' g。');
       const fig=[axis(false,z),'甲隨溫度上升而增加，乙相反。',axis(true,z)];
       for(const [topic,v] of [['析出多少克無水晶體',y],['仍有幾克溶質溶在水中',Math.min(first,last)*w/100],['還能再溶解幾克同種固體',more]])
         add('B01',2,pair,ask+topic+'？',v+' g',nums(' g',0,first*w/100,last*w/100,y+more,2*v,2*(y+more),w),rule,why,fig,true);
       const cap=(h+delta)*w/100;
       for(const temp of [30,40,50]){
         const g=(h+delta*(z?60-temp:temp-20)/20)*w/100;
         const unknown='圖中 '+name+' 的飽和溶液 '+fmt(g+w)+' g，將水蒸乾後得無水固體 '+fmt(g)+' g。原溶液溫度是多少？';
         const txt='原有水 '+fmt(g+w)+' − '+fmt(g)+'＝'+w+' g，故每 100 g 水溶入 '+fmt(g*100/w)+' g。沿 '+name+' 曲線回查為 '+temp+' °C。';
         add('B01',2,'inverse:'+h+':'+delta+':'+z+':'+w+':'+temp,unknown,temp+' °C',nums(' °C',20,30,40,50,60),'以水而非整份溶液的質量作為溶解度的換算基準。',txt,[fig[0],fig[1],axis(1,z,[temp])],true);
       }
       const t1=z?60:20,t2=z?20:60,next=z?'甲':'乙',solid=delta*w/100;
       for(const loss of [0,0.2]){
         const removed=w*loss,left=w-removed,second=cap-h*left/100;
         const stem='40 °C 時 '+w+' g 水中，甲、乙都恰飽和，兩者溶解度互不影響。先改至 '+t1+' °C，濾去晶體。再改至 '+t2+' °C'+(removed?' 並蒸發 '+removed+' g 水':'')+'。每步達平衡，僅析出無水晶體，無其他損失。';
         const rule='每次只扣除已濾去的晶體，分別用該溫度下的溶解度和當時水量計算。';
         const why='起初各有 '+cap+' g。第一步析出 '+name+' '+solid+' g，濾去後 '+next+' 仍有 '+cap+' g。第二步剩水 '+left+' g，最多可溶 '+next+' '+fmt(h*left/100)+' g，故再析出 '+fmt(second)+' g。'+name+' 可全部留在溶液中。';
         const ar=[fig[0],fig[1],axis(1,1-z,[40,t2])];
         const key='stages:'+h+':'+delta+':'+z+':'+w+':'+loss;
         add('B01',2,key,stem+'兩次依序析出何物？',name+'、'+next,['甲、甲','乙、乙','甲、乙','乙、甲'],rule,why,ar);
         for(const [ask,v] of [['第二次析出幾克晶體',second],['兩次合計析出幾克晶體',solid+second],['第二次濾去晶體後，剩下幾克溶液',left+2*cap-solid-second]]){
           add('B01',2,key,stem+ask+'？',fmt(v)+' g',nums(' g',solid,second,cap,solid+second,2*cap,v*2,v/2,v+left),rule,why+'所求為 '+fmt(v)+' g。',ar,true)
         }
       }
       for(const shift of [-5,0,5]){
         const g=cap+shift;
         add('A02',2,'critical:'+h+':'+delta+':'+w+':'+shift+':'+z,'40 °C 時將 '+g+' g '+name+' 加入 '+w+' g 水中，充分攪拌到平衡。情形為何？',shift<0?'未飽和':shift===0?'恰好飽和，沒有固體剩餘':'飽和且有固體剩餘',['未飽和','恰好飽和，沒有固體剩餘','飽和且有固體剩餘'],'曲線交點只代表此溫度下溶解度相同。','40 °C 時每 100 g 水可溶 '+(h+delta)+' g，故上限為 '+cap+' g。投入 '+g+' g，'+(shift>0?'剩下 5 g 固體。':shift<0?'還可再溶 5 g。':'全部溶解且達到飽和。'),[fig[0],fig[1],axis(2,z)]);
       }
     }
   }
   for(const P of [1,2,4,5])for(const x of [10,20,25,50,80])for(const L of [0.5,1,2,4])for(const rate of [4,8,10]){
     const mass=rate*P*x/100*L,vals=[P,x,L,rate,mass],units=[' atm','%',' L',' mg',' mg'],labels=['總壓','X 體積百分率','水量','基準溶解量','實際溶解量'];
     for(const j of vals.keys()){
       const v=vals[j],row=vals.map((v,i)=>fmt(v)+units[i]),r=row.map((x,i)=>i===j?'？':x);
       const table=a=>[['氣體總壓',a[0]],['X 體積百分率',a[1]],['水量',a[2]],['基準溶解量',a[3]],['實際溶解量',a[4]]];
       const art=grid(['條件','數值'],table(r),table(row));
       const rule='X 的分壓＝總壓 × 體積分率。實際溶解量再按分壓和水量成比例換算。';
       const why='X 分壓為 '+P+' × '+x+'%＝'+fmt(P*x/100)+' atm，實際溶解量＝'+rate+' × '+fmt(P*x/100)+' × '+L+'＝'+fmt(mass)+' mg。'+labels[j]+'為 '+row[j]+'。';
       add('C01',2,'partial:'+vals.join(':')+':'+j,'定溫下，氣體 X 不與水反應，溶解量與分壓、水量各成正比。基準溶解量指分壓 1 atm 時，1 L 水可溶的質量。依表求'+labels[j]+'。',row[j],nums(units[j],...(j===1?[10,20,25,50,80,100]:[v*2,v/2,v*4,v/4,v*10])),rule,why,art,true);
     }
   }
   for(const gas of ['O₂','N₂','He','Ar','H₂','Ne'])for(const p of [1,2,3])for(const q of [1,2,4]){
     const key='gas:'+gas+':'+p+':'+q,change=['減少','不變','增加'];
     const rule='定溫且稀溶液中，不和水反應的氣體在水中的平衡濃度與該氣體分壓成正比。';
     const items=[['甲',2*p,'50%'],['乙',4*q,'25%']];
     const fig=grid(['容器','總壓 (atm)','目標氣體占比'],items);
     add('C01',2,key,'同溫、等水量下，兩容器的混合氣體均含 '+gas+'，各成分都不與水反應。體積百分率如表。從甲至乙，'+gas+' 的平衡溶解量如何改變？',change[1+Math.sign(q-p)],change,rule,'甲的分壓為 '+2*p+' × 50%＝'+p+' atm，乙為 '+4*q+' × 25%＝'+q+' atm。'+(q===p?'分壓相同。':'乙的分壓較'+(q>p?'高。':'低。')),fig);
     for(const rev of [true,false]){
       const factor={'O₂':2,'N₂':3,He:4,Ar:5,'H₂':6,Ne:8}[gas],g=factor*p,z=factor*q;
       const stem='某不與水反應的氣體在 '+p+' atm 分壓下，每公升水溶入 '+g+' mg。同溫且溶解量與分壓成正比，';
       if(p!==q)add('C01',1,key,stem+(rev?'若每公升溶入 '+z+' mg，分壓為何？':'分壓為 '+q+' atm 時，每公升溶入多少毫克？'),rev?q+' atm':z+' mg',nums(rev?' atm':' mg',p,q,g,z,1,3,4,8,10),rule,'每增加 1 atm 分壓，每公升水的平衡溶解量增加 '+g+' ÷ '+p+'＝'+factor+' mg。'+q+' atm 時為 '+z+' mg。',null,true);
     }
     if(q===1)for(const warm of [true,false]){
       add('C01',1,key,'在 '+gas+' 分壓維持 '+p+' atm 下，水溫由 '+(warm?'15 °C 升到 35 °C':'35 °C 降到 15 °C')+'，達到新平衡後，溶解度通常如何變化？',change[warm?0:2],change,'分壓不變且接近室溫時，多數氣體在水中的溶解度隨升溫而減小。',gas+' 分壓固定，'+(warm?'升溫使氣體較容易逸出，溶解度下降。':'降溫使水能溶入更多氣體。'));
     }
   }
 },['saturated']);
})(CoreChem);