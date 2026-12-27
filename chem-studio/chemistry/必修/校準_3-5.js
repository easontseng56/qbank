(({unit,grid,nums,ratio,V})=>{
 const {fmt}=V;
 const oldKeys=['b35Number','b35Change','b35Kind','b35Agent','b35Use','b35Metal'];
 unit('3-5',[
  ['氧化數','電荷守恆與氧化數'],
  ['氧化還原與電子轉移','辨認反應與變化方向|氧化劑、還原劑與應用|電子守恆與反應量'],
  ['金屬活性與置換','活性順序與證據|金屬片的質量變化']
 ],(add,push,old,family)=>{
   const map={Number:'A01',Kind:'B01',Change:'B01',Agent:'B02',Use:'B02',Metal:'C01'};
   for(const rows of old.values())for(const q of rows){
     const [,type,tag]=q._templateId.split(':'),id=type.slice(3);
     if(id==='Kind'&&/計數|組合|配對/.test(tag))continue;
     const code=id==='Metal'&&/增減|質量差|溶解量/.test(tag)?'C02':map[id];
     push(code,{...q,pair:q.figureId||q.question+'|'+q.answer});
   }
   const ox=[['KMnO₄','Mn',1,7,'Mn²⁺',2],['K₂Cr₂O₇','Cr',2,6,'Cr³⁺',3],['Cl₂','Cl',2,0,'Cl⁻',-1],['O₂','O',2,0,'H₂O',-2],['Fe³⁺','Fe',1,3,'Fe²⁺',2],['Ag⁺','Ag',1,1,'Ag',0],['Cu²⁺','Cu',1,2,'Cu',0],['H₂O₂','O',2,-1,'H₂O',-2],['MnO₂','Mn',1,4,'Mn²⁺',2],['Br₂','Br',2,0,'Br⁻',-1]];
   const red=[['Zn','Zn',1,0,'Zn²⁺',2],['Mg','Mg',1,0,'Mg²⁺',2],['Al','Al',1,0,'Al³⁺',3],['Fe²⁺','Fe',1,2,'Fe³⁺',3],['I⁻','I',1,-1,'I₂',0],['H₂O₂','O',2,-1,'O₂',0],['SO₂','S',1,4,'SO₄²⁻',6],['C₂O₄²⁻','C',2,3,'CO₂',4],['Cu','Cu',1,0,'Cu²⁺',2]];
   const sign=x=>x>0?'＋'+x:fmt(x),pool=[...ox,...red];
   for(const [name,s,n,known] of [['K₂Cr₂O₇','Cr',2,2-14],['Na₂Cr₂O₇','Cr',2,2-14],['K₂CrO₄','Cr',1,2-8],['KMnO₄','Mn',1,1-8],['K₂MnO₄','Mn',1,2-8],['NaClO','Cl',1,1-2],['NaClO₂','Cl',1,1-4],['KClO₃','Cl',1,1-6],['KClO₄','Cl',1,1-8],['NaNO₂','N',1,1-4],['KNO₃','N',1,1-6]]){
     const v=-known/n;
     const why='Na、K 在這些化合物中為 ＋1，O 為 −2。其他元素的氧化數合計為 '+fmt(known)+'，所以 '+n+' × x ＋（'+fmt(known)+'）＝0，x＝'+sign(v)+'。';
     add('A01',2,'oxid:'+name+':'+v,name+' 中 '+s+' 的氧化數為何？',sign(v),[1,3,4,5,6,7,-1,-2].map(sign),'中性化合物內各原子的氧化數總和為零。',why,null,true);
   }
   for(const [s,e,a,b,h] of [['NO₂','N',1,2,1],['NO₃','N',1,3,1],['Cr₂O₇','Cr',2,7,2],['CrO₄','Cr',1,4,2],['MnO₄','Mn',1,4,1],['MnO₄','Mn',1,4,2],['PO₄','P',1,4,3],['CO₃','C',1,3,2],['SO₄','S',1,4,2],['SO₃','S',1,3,2],['ClO₂','Cl',1,2,1],['ClO₃','Cl',1,3,1],['ClO₄','Cl',1,4,1],['BrO₃','Br',1,3,1],['IO₃','I',1,3,1]]){
     const v=(2*b-h)/a,ion=s+['','⁻','²⁻','³⁻'][h],rule='離子中各原子的氧化數總和等於離子電荷數。';
     for(const j of [0,1,2]){
       const stem=[ion+' 中 '+e+' 的氧化數為何？',s+'ⁿ⁻ 中 '+e+' 的氧化數為 '+sign(v)+'，求 n。',ion.replace(/O[₂₃₄₇]/,'Oₓ')+' 中 '+e+' 的氧化數為 '+sign(v)+'，求 x。'][j];
       const steps=[a+' × '+e+' 的氧化數 − '+2*b+'＝−'+h+'，故 '+e+' 為 '+sign(v)+'。',a+' × '+v+' − '+2*b+'＝−'+h+'，所以 n＝'+h+'。',a+' × '+v+' − 2x＝−'+h+'，所以 x＝'+b+'。'][j];
       add('A01',j?2:1,'oxy:'+s+':'+a+':'+b+':'+h+':'+j,stem+'（O 的氧化數為 −2）',j?String(j===1?h:b):sign(v),j?[1,2,3,4,5,6,7].map(String):[v-1,v+1,-v,2,4,5].map(sign),rule,steps,null,true);
     }
   }
   for(const [i,[s,e,a,b,t,c]] of pool.entries()){
     const r=a*Math.abs(c-b),step='每個 '+e+' 的氧化數由 '+sign(b)+' 變為 '+sign(c)+'。每莫耳 '+s+' 含 '+a+' mol '+e+' 原子，故轉移 '+a+' × '+Math.abs(c-b)+'＝'+r+' mol 電子。';
     for(const rev of [true,false])for(const n of [0.01,0.02,0.05,0.1,0.2,0.5]){
       const v=rev?n:r*n;
       add('B03',2,'electron:'+i+':'+r+':'+n+':'+Number(rev),'反應中 '+s+' 的 '+e+' 全部轉變為 '+t+' 中的 '+e+'。'+(rev?'若'+(b<c?'失去':'得到')+' '+fmt(n*r)+' mol 電子，消耗幾莫耳 '+s+'？':'消耗 '+n+' mol '+s+'，共轉移幾莫耳電子？'),fmt(v)+' mol',nums(' mol',n,r*n,n*a,n*Math.abs(c-b),v/2,v*2,v*3,v*10),'轉移的電子莫耳數＝變價原子的莫耳數 × 氧化數變化量的絕對值。',step+(rev?fmt(n*r)+' ÷ '+r:n+' × '+r)+'＝'+fmt(v)+' mol。',null,true);
     }
   }
   for(const [x,y] of [[0,3],[0,5],[0,7],[1,3],[1,4],[1,7],[2,4],[2,3],[4,4],[5,8],[6,0],[6,1],[9,4]]){
     const a=ox[x],b=red[y],delta=r=>r[2]*Math.abs(r[5]-r[3]),m=delta(a),n=delta(b);
     const fig=grid(['反應物','變價元素','反應前','反應後'],[a,b].map(r=>[r[0],r[1],sign(r[3]),sign(r[5])]));
     for(const rev of [0,1]){
       const first=rev?b:a,last=rev?a:b,key='exchange:'+x+':'+y,why='每莫耳 '+a[0]+' 得 '+m+' mol 電子，每莫耳 '+b[0]+' 失 '+n+' mol 電子。';
       const t='只考慮表中的氧化數變化，'+first[0]+' 與 '+last[0]+' 恰好反應。';
       add('B03',2,key,t+'兩者消耗的莫耳數最簡比依序為何？',ratio(delta(last),delta(first)),[ratio(delta(first),delta(last)),'1：1','2：1','1：2','3：1'],'得到和失去的電子莫耳數相等。',why+'兩者消耗的莫耳數比為 '+ratio(delta(last),delta(first))+'。',fig,true);
     }
   }
   const data=[['Mg',24,2],['Zn',65,2],['Fe',56,2],['Cu',63.5,2],['Ag',108,1]];
   for(const [i,[x,m,a]] of data.entries())for(const [y,n,b] of data.slice(i+1)){
     const H=a/b,change=n*H-m,ion=y+(b===1?'⁺':'²⁺');
     for(const z of [0.01,0.02,0.05,0.1])for(const j of [0,1,2]){
       const vals=[m*z,n*H*z,Math.abs(change*z)],v=vals[j],labels=[x+' 溶解的質量',y+' 析出的質量','金屬片'+(change>0?'增加':'減少')+'的質量'];
       const ask='將 '+x+' 片浸入含 '+ion+' 的溶液，溶解的 '+x+' 只形成二價陽離子，析出物全部附著且無其他反應。原子量 '+x+'＝'+m+'、'+y+'＝'+n+'。';
       for(const start of vals.keys())if(j!==start){
         const why='每溶解 '+m+' g '+x+'，轉移 2 mol 電子，可析出 '+H+' mol '+y+'，質量為 '+fmt(n*H)+' g。故三者比為 '+m+'：'+fmt(n*H)+'：'+fmt(Math.abs(change))+'。';
         add('C02',2,'plate:'+m+':'+n+':'+H+':'+z+':'+j+':'+start,ask+labels[start]+'為 '+fmt(vals[start])+' g，求'+labels[j]+'。',fmt(v)+' g',nums(' g',...vals,v*2,v/2,v*3),'金屬片的質量變化＝析出質量 − 溶解質量。',why+'本題按 '+z+' 倍計，所求為 '+fmt(v)+' g。',null,true);
       }
     }
   }
   for(const [x,y,z] of [['甲','乙','丙'],['乙','丙','甲'],['丙','甲','乙']])for(const rank of [0,1,2,3]){
     const one=rank<2,two=rank%2===0;
     const r=one===two?one?x+'＞'+y+'＞'+z:z+'＞'+y+'＞'+x:'資訊不足';
     const rows=[[x,y,one?'有':'無'],[y,z,two?'有':'無']];
     const why=(one?x+'＞'+y:x+'＜'+y)+'，'+(two?y+'＞'+z:y+'＜'+z)+'。'+(one===two?'可串成 '+r+'。':'無法比較 '+x+' 與 '+z+' 的活性。');
     add('C01',2,'order:'+x+rank,'三種金屬活性不同，只考慮置換，無氧化膜干擾。依表判斷活性順序。',r,[x+'＞'+y+'＞'+z,z+'＞'+y+'＞'+x,'資訊不足',y+'＞'+x+'＞'+z],'有金屬析出時，金屬片的活性較大。',why,grid(['金屬片','鹽中金屬','金屬析出'],rows));
   }
 },oldKeys);
})(CoreChem);