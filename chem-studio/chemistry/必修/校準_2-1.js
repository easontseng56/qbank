(({unit,second,grid,V})=>{
 const {text,line,dot,join,white,gold,green,blue,grey}=V;
 unit('2-1',[
  ['鍵結與晶體構造','構成粒子與晶體分類|鍵結位置與作用力'],
  ['構造與性質','導電性與粒子移動|碳的構造與性質'],
  ['電子點式與成鍵','原子的電子點式|分子的電子對與鍵數']
 ],(add,push)=>{
   const P=second(),groups=CalibrationReactions.groups,{shuffle}=CalibrationDrills.examples(21);
   const types=groups.map(g=>g[0]),bonds=['離子鍵','金屬鍵','共價鍵','分子間作用力'];
   for(const [i,[type,b,why,prop,list]] of groups.entries())for(const x of list){
     const reason=x+' 屬於'+type+'，'+prop+'。',group='crystal:'+x;
     add('A01',1,group,x+' 在固態下的晶體類型為何？',type,types,'由組成粒子及粒子間的作用力判斷。',reason);
     const others=shuffle(groups.filter(g=>g[0]!==type).flatMap(g=>g[4])),same=shuffle(list.filter(t=>t!==x));
     for(const yes of [true,false]){
       const a=(yes?same:others)[0],t=groups.find(g=>g[4].includes(a));
       add('A01',2,group,'哪種固體和'+x+'的晶體類型'+(yes?'相同':'不同')+'？',a,yes?others:same,'分別找出組成兩者的粒子。',reason+a+' 為'+t[0]+'，'+t[3]+'。');
     }
     const focus=i===2?'分子內的原子間':'晶體骨架中';
     add('A02',1,group,x+focus+'的主要化學鍵為何？',b,bonds,'先辨認題目所問的粒子。',x+' 中，'+why+'，形成'+b+'。');
     if(i===2)add('A02',1,group,x+' 中相鄰分子間主要靠什麼維繫？',bonds[3],bonds,'分清分子內與分子間。',reason+'分子內才是共價鍵。');
   }
   for(const k of ['unitsB','structure','bond','dotB'])for(const q of P[k]){
     const id=q._templateId.split(':').pop(),a=q.answer,why=q.correctReason;
     let code=k==='unitsB'?'A01':k==='bond'?'A02':k==='structure'?(id==='carbon'?'B02':id==='melting'?'A02':id==='infer'?'A01':'B01'):
       ['dots','pairs','element','diagram','transfer'].includes(id)?'C01':'C02';
     let pair=q.question,fig=null;
     if(q.diagram?.rows){
       const [head,...rows]=q.diagram.rows;
       const names=why.split('有可移動')[0],salt=why.split('，')[1].split('熔融')[0],mol=why.split('，')[2].split('屬分子')[0];
       const sol=rows.map(([x,y,z])=>[x,y,z,y==='良好'?names:z==='良好'?salt:mol]);
       pair='state:'+sol.map(r=>r[3]).join(',');
       fig=grid(['樣品','固態導電','熔融導電'],rows.map(r=>r.slice(0,3)));
       fig[2]=grid(['樣品','固態導電','熔融導電','物質'],sol)[0];
     }else if(id==='diagram'){
       const n=Number(q.diagram.alt.match(/\d+/)[0]),draw=s=>text(180,122,s,white,31)+join(n,j=>{
         const k=j%4,shift=j>3?7:k+4<n?-7:0;
         return dot(180+[shift,39,shift,-39][k],111+[-33,shift,33,shift][k],5,j>3?green:gold)
       });
       fig=[draw('X'),q.diagram.alt,draw(a)+text(180,204,n+' 個價電子',blue)];
     }
     if(code==='C02')pair='lewis:'+why.split(' ')[0]+':'+id.replace('find','');
     const basis={A01:'看構成晶體的粒子和排列方式。',A02:'確認所問的是哪些粒子間的作用力。',B01:'只有能自由移動的帶電粒子才能傳遞電流。',B02:'比較每個碳原子直接相連的原子數及成鍵方式。',C01:'點代表價電子，先分散到四側再配對。',C02:'單鍵共用一對電子，雙鍵兩對，參鍵三對。每一對都只計一次。'}[code];
     const level=/^find|inside|outside|both|identify|locate|carrierTable|infer|around|octet|center|lone/.test(id)?2:1;
     const opt=q._alternatives?shuffle(q._alternatives):q.forcedOpts;
     add(code,level,pair,q.question,a,opt,basis,why,fig,q.numeric);
   }
   const carbon=[['每個碳原子直接連接幾個碳原子？','3 個','4 個','石墨每個碳連接 3 個碳，鑽石每個碳連接 4 個碳。'],['碳原子形成哪種構造？','平面層狀','立體網狀','石墨形成平面層狀構造，鑽石具有立體網狀構造。'],['一般情況下的導電性如何？','沿層面可以導電','不易導電','石墨有可沿層面移動的電子。鑽石中電子受共價鍵束縛。'],['何者最能說明其硬度？','層間容易滑動','三維共價鍵結不易破壞','石墨的層間作用力較弱，鑽石中碳原子以共價鍵連成立體網狀。']];
   for(const [t,x,y,rule] of carbon)for(const name of ['石墨','鑽石'])add('B02',1,name+t,'在'+name+'中，'+t,name==='石墨'?x:y,[x,y],'由碳原子的排列與成鍵判斷。',rule);
   const simple=[['H','H',1,0,0],['F','F',1,3,3],['N','N',3,1,1],['O','O',2,2,2],['Cl','Cl',1,3,3],['H','Cl',1,0,3],['H','F',1,0,3],['H','Br',1,0,3]];
   for(const [x,y,b,l,r] of simple){
     const f=x===y?x+'₂':x+y;
     const draw=sol=>[x,y].map((s,j)=>{
       const u=110+140*j;
       return text(u,124,s,white,30)+join(j?r:l,i=>join(2,k=>dot(u+[0,j?36:-36,0][i]+(i===1?0:13*k-6.5),113+[-35,13*k-6.5,35][i],4,blue)));
     }).join('')+join(b,i=>join(2,j=>dot(172+j*16,113+(i-(b-1)/2)*18,5,gold)))+(sol?text(180,201,'共用 '+b+' 對，未共用 '+(l+r)+' 對',green):'');
     for(const [ask,v] of [['共用電子有幾個',b*2],['孤電子對共有幾對',l+r],['價電子共有幾個',2*(l+r+b)]]){
       add('C02',1,'dots:'+f,'依 '+f+' 的電子點式，'+ask+'？',v,[b,l+r,2*b,b+l+r,2*(b+l+r),2,4,6],'原子間的點為共用電子，外側的點未共用。','共用 '+b+' 對、孤電子對 '+(l+r)+' 對，共 '+2*(b+l+r)+' 個價電子。'+'所求為 '+v+(ask.endsWith('對')?' 對。':' 個。'),[draw(false),f+' 的電子點式',draw(true)],true)
     }
   }
 });
})(CoreChem);