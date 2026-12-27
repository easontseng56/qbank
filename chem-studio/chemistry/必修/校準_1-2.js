// 同一元素的質量先固定，定比限同一化合物，倍比限兩種不同化合物。
(({unit,ratio,sub,nums,table,grid,V})=>{
 const {text,box,dot,line,arrow,path,join,white,blue,gold,green,grey,bg,fmt}=V;
 const pairs=[['水','氫','氧',1,8],['二氧化碳','碳','氧',3,8],['一氧化碳','碳','氧',3,4],['氧化鎂','鎂','氧',3,2],['氧化鋁','鋁','氧',9,8],['二氧化硫','硫','氧',1,1],['氨','氮','氫',14,3],['甲烷','碳','氫',3,1],['氧化鈣','鈣','氧',5,2],['硫化亞鐵','鐵','硫',7,4]];
 const multiple=[['碳','CO','CO₂',3,4,8],['氮','NO','NO₂',7,8,16],['硫','SO₂','SO₃',2,2,3],['鐵','FeO','Fe₂O₃',21,6,9],['銅','Cu₂O','CuO',8,1,2],['氫','H₂O','H₂O₂',1,8,16],['氮','N₂O','N₂O₃',7,4,12],['氮','N₂O₃','N₂O₅',7,12,20]];
 const grams=n=>fmt(n)+' g';
 unit('1-2',[
   ['定比定律','組成質量換算|比較樣品組成|化合物與剩餘物'],
   ['倍比定律','等質量換算|由倍比推化學式'],
   ['道耳頓原子說','原子說與實驗證據|原子重排與守恆'],
   ['氣體反應體積定律','體積比與粒子數|反應體積互推|由體積推分子式']
 ],add=>{
   const fix='同一純化合物中，組成元素的質量比固定。';
   for(const [name,x,y,a,b] of pairs)for(const k of [1,2,3,5,8]){
     const m=a*k,n=b*k,total=m+n,key='fix'+name+k;
     const parts=[x,y,name],masses=[m,n,total],weights=[a,b,a+b];
     for(const [i,j] of [[0,1],[1,0],[2,0],[2,1],[0,2],[1,2]]){
       const input=i===2?'取 '+grams(total)+name:'一份'+name+'含'+parts[i]+' '+grams(masses[i]);
       const ask=j===2?'這份'+name+'的質量是多少？':'含'+parts[j]+'多少克？';
       const value=masses[j];
       add('A01',i===2||j===2?2:1,key,name+'中'+x+'與'+y+'的質量比為 '+ratio(a,b)+'。'+input+'，'+ask,grams(value),
         nums(' g',masses[i]*weights[i]/weights[j],m,n,total,masses[i]+value,value*2,value/2),fix,
         x+'、'+y+'與整份'+name+'的質量依序占 '+a+'、'+b+'、'+(a+b)+' 份。'+parts[j]+'為 '+masses[i]+' × '+weights[j]+' ÷ '+weights[i]+'＝'+grams(value)+'。',null,true);
     }
     for(const factor of [0,1,-1]){
       const r=k+2,v=a*r,w=b*r+factor;
       const head=['樣品',x+'（g）','總質量（g）'],rows=[['甲',m,total],['乙',v,v+w]];
       const same=ratio(m,n)===ratio(v,w);
       add('A02',2,'match'+name+k+factor,'兩份樣品只含'+x+'和'+y+'。若測量無誤，依定比定律能否排除兩者為同一純化合物？',same?'不能排除':'可以排除',['不能排除','可以排除','可確定為同一純化合物'],fix,
         '甲含'+y+' '+total+' − '+m+'＝'+grams(n)+'，乙含'+y+' '+(v+w)+' − '+v+'＝'+grams(w)+'。質量比分別為 '+ratio(m,n)+'、'+ratio(v,w)+'，'+(same?'比例相同，只能說組成相符，不能據此確認物質身分。':'比例不同，可以排除。'),
         [table(head,rows),rows.map(r=>r.join('、')).join('。'),table(['樣品',x+'（g）',y+'（g）','質量比'],[['甲',m,n,ratio(m,n)],['乙',v,w,ratio(v,w)]])],true);
     }
     for(const extra of [0,1,2]){
       const u=m+(extra===1?a:0),v=n+(extra===2?b:0),left=extra===1?x+'剩 '+grams(a):extra===2?y+'剩 '+grams(b):'皆無剩餘';
       const base='假設'+x+'與'+y+'只生成'+name+'，結合質量比為 '+ratio(a,b)+'。取'+x+' '+grams(u)+'與'+y+' '+grams(v)+'充分反應。';
       const rule='先比較兩元素各能提供幾份，再依較少的份數計算。';
       const why=x+'可供 '+u+' ÷ '+a+'＝'+u/a+' 份，'+y+'可供 '+v+' ÷ '+b+'＝'+v/b+' 份。實際結合 '+k+' 份，生成 '+m+' ＋ '+n+'＝'+grams(total)+'，'+left+'。';
       const pair='left'+name+k+extra;
       add('A03',2,pair,base+'反應物剩餘情形為何？',left,[x+'剩 '+grams(a),y+'剩 '+grams(b),'皆無剩餘'],rule,why,null,true);
       add('A03',2,pair,base+'最多生成多少克'+name+'？',grams(total),nums(' g',u+v,m,n,total+a,total+b,total*2),rule,why,null,true);
     }
   }
   for(const [x,f,g,a,b,c] of multiple)for(const [r,s] of [[1,1],[1,2],[3,2],[2,3],[3,5],[4,3]])for(const rev of [false,true]){
     const values=[[f,a*r,b*r],[g,a*s,c*s]];if(rev)values.reverse();
     const pair='multi'+f+g+r+s;
     for(const inv of [false,true]){
       const [[p,u,v],[q,w,z]]=values.map(([n,h,o])=>inv?[n,o,h]:[n,h,o]);
       const base=inv?'氧':x,target=inv?x:'氧',ans=ratio(v*w,z*u);
       const head=['化合物',x+'（g）','氧（g）'];
       add('B01',r===s?1:2,pair,'兩種氧化物的組成如下，以表中數據為準。改取含等質量'+base+'的樣品，依表列順序，'+target+'的質量比為何？',ans,[ratio(z*u,v*w),ratio(v,z),ratio(u,w),'1：1','2：3','3：2'],
         '同兩種元素形成不同化合物時，要先固定其中一種元素的質量。',
         '將'+p+'放大 '+w+' 倍、'+q+'放大 '+u+' 倍，兩份都含'+base+' '+grams(u*w)+'。'+target+'的質量比為 '+v*w+'：'+z*u+'＝'+ans+'。',
         [table(head,values),values.map(r=>r.join('、')).join('。'),table(['化合物',base+'（g）',target+'（g）'],[[p,u*w,v*w],[q,u*w,z*u]])],true);
     }
   }
   for(const x of ['X','M','R'])for(const y of ['Y','Z'])for(const [m,n] of [[1,2],[2,3],[3,4],[1,3],[2,5],[3,5]])for(const rev of [false,true])for(const i of [1,2]){
     const [u,v]=rev?[n,m]:[m,n],F=j=>x+sub(i)+y+sub(j),pair='form'+x+y+m+n+i;
     add('B02',i===1?1:2,pair,'甲的分子式為 '+F(u)+'。取含等質量 '+x+' 的甲、乙兩種化合物，所含 '+y+' 的質量比為 '+u+'：'+v+'。已知乙每個分子含 '+i+' 個 '+x+' 原子，乙的分子式為何？',F(v),[F(u),F(u+v),F(v+1),F(v+2)],
       '每個分子含相同數目的 '+x+' 原子，等質量的 '+x+' 對應相同的分子數。','兩份樣品的分子數相同，'+y+' 的質量比就是每個分子所含 '+y+' 的原子數比。乙含 '+u+' × '+v+' ÷ '+u+'＝'+v+' 個 '+y+'，分子式為 '+F(v)+'。');
   }
   const laws=['定比定律','倍比定律','質量守恆定律'];
   const claim=['同元素原子的質量都相同','原子沒有內部構造','化學反應只重排原子','同元素原子的質子數相同'];
   for(const [x,a,b] of [['氯',35,37],['碳',12,13],['氫',1,2],['氧',16,18],['鎂',24,26],['硼',10,11],['氖',20,22],['銅',63,65]]){
     const info='測得'+x+'有質量數為 '+a+' 和 '+b+' 的同位素。';
     const why='兩者都是'+x+'，質子數相同，中子數相差 '+(b-a)+'，原子質量不同。';
     add('C01',1,'iso'+x,info+'哪項早期主張需因此修正？',claim[0],claim,'同位素屬於同一元素，但中子數不同。',why+'因此不能說同元素的原子質量都相同。');
     add('C01',2,'iso'+x,info+'依現代原子觀點，哪一項仍能作為辨認元素的依據？',claim[3],claim,'決定元素種類的是原子序。',why+'據此仍可用質子數辨認元素。');
   }
   for(const [name,x,y,a,b] of pairs){
     const why=name+'每一組成單位的'+x+'、'+y+'原子個數比固定，兩種元素的質量比也固定。';
     add('C01',1,'law'+name,'不同來源的純'+name+'，'+x+'與'+y+'的質量比都為 '+ratio(a,b)+'。這項結果直接支持哪一定律？',laws[0],laws,'先分辨比較的是一種或兩種化合物。',why);
     add('C01',2,'law'+name,'依道耳頓原子說，何者解釋純'+name+'的組成質量比固定？','組成原子的個數比固定',['兩種原子的質量相同','反應前後分子數相同','每份樣品的原子總數相同'], '用組成單位的原子個數和各元素的原子質量解釋。',why);
   }
   for(const [x,f,g,a,b,c] of multiple)add('C01',1,'law'+f+g,'固定'+x+'的質量，'+f+'與'+g+'結合的氧質量比為 '+ratio(b,c)+'。這是何種規律？',laws[1],laws,'比較同兩元素形成的不同化合物。',f+'與'+g+'組成不同，固定'+x+'的質量後，結合的氧質量呈簡單整數比，符合倍比定律。');
   for(const [tool,obs] of [['陰極射線實驗','發現帶負電的電子'],['金箔散射實驗','發現體積很小的原子核']]){
     for(const ask of [true,false])add('C01',1,'history'+tool,tool+'的重要發現是'+obs.slice(2)+'。'+(ask?'這項證據直接修正哪項早期主張？':'下列何者仍適用於一般化學反應？'),claim[ask?1:2],ask?claim:claim.slice(0,3),'區分原子的內部構造與一般化學反應。',obs+'，表示原子有內部構造。一般化學反應中，各元素原子只重新組合。');
   }
   for(const [x,y] of [['X','Y'],['A','B'],['M','Z']])for(const n of [1,2])for(const k of [1,2,3])for(const fault of [0,1,2,3]){
     // k X₂ + nk Y₂ → 2k XYₙ，圖內以相同小球標記同元素。
     const c=2*k+(fault===1?-1:0),after=c+(fault===3?2:0),rest=fault===2?1:0,tag='atoms'+x+y+n+k+fault;
     const ball=(a,b,i)=>dot(a,b,8,i?gold:blue,white)+text(a,b+4,i?y:x,bg,11);
     const draw=sol=>{
       const points=(N,x0,y0,f)=>join(N,i=>f(x0+46*(i%3),y0+42*Math.floor(i/3)));
       return text(82,24,'反應前',blue)+text(274,24,'反應後',gold)+box(7,35,150,153,grey)+box(203,35,150,153,grey)+arrow(164,110,196,110)+
         points(k,28,60,(a,b)=>ball(a,b,0)+ball(a+16,b,0))+points(k*n,28,105,(a,b)=>ball(a,b,1)+ball(a+16,b,1))+
         points(c,233,65,(a,b)=>ball(a,b,0)+ball(n===2?a+11:a+16,n===2?b+12:b,1)+(n===2?ball(a-11,b+12,1):''))+
         (fault===3?ball(260,157,0)+ball(276,157,0):'')+(rest?ball(259,157,1)+ball(275,157,1):'')+
         (sol?text(83,215,x+' '+2*k+'，'+y+' '+2*k*n,green,15)+text(276,215,x+' '+after+'，'+y+' '+(c*n+2*rest),green,15):text(180,215,'同色同字母代表同種原子',grey,14));
     };
     const opts=['兩種原子數皆守恆','只有 '+x+' 原子數不符','只有 '+y+' 原子數不符','兩種原子數都不符'];
     add('C02',n,'atoms:'+tag,'密閉容器內只發生化學反應。圖中畫出所有粒子，哪一項判斷正確？',opts[[0,3,2,1][fault]],opts,'逐一清點每種原子，分子總數可以改變。',x+' 原子反應前後分別有 '+2*k+'、'+after+' 個，'+y+' 原子分別有 '+2*k*n+'、'+(c*n+2*rest)+' 個。'+(fault?'圖示不符合原子守恆。':'反應前後各種原子數相同。'),[draw(false),'反應前後粒子圖，'+x+'為藍色，'+y+'為橙色。',draw(true)]);
   }
   for(const [s,what] of [['水電解','水分解為氫氣與氧氣'],['氫氣燃燒','氫氣與氧氣生成水'],['鐵氧化','鐵與氧氣化合'],['沉澱反應','兩種溶液混合生成沉澱'],['酸與碳酸鹽反應','混合後有二氧化碳生成']]){
     add('C01',1,'closed'+s,'密閉容器中，'+what+'。整個裝置在反應前後的秤量相同，直接支持哪項定律？',laws[2],laws,'先確認秤量的範圍。',what+'，原子重新組合。各種原子都留在容器內，裝置總質量不變，符合質量守恆定律。');
   }
   const gasRule='同溫同壓下，氣體體積比等於分子數比。';
   const gases=[['氧氣',2],['氮氣',2],['二氧化碳',3],['氨氣',4],['甲烷',5],['乙烷',8],['氫氣',2],['氦氣',1]];
   for(const [i,[x,m]] of gases.entries())for(const [y,n] of gases.slice(i+1))for(const [u,v] of [[1,1],[2,1],[2,3],[3,2],[1,4],[4,3]])for(const atom of [false,true]){
     if(!atom&&(m===1||n===1))continue;
     const r=ratio(u,v),a=ratio(u*m,v*n),pair='gas'+x+y+u+v;
     const f=(sol)=>[u,v].map((h,j)=>{
       const X=42+j*164,Y=178-h*34;
       return box(X,30,106,148,white,'none',1)+box(X+2,Y,102,h*34-2,'none',j?'#664427':'#244860',0)+line(X-3,Y,X+109,Y,white,5)+text(X+53,20,j?y:x,white,15)+text(X+53,Y+25,h+' L',white,15)+text(X+53,208,sol&&atom?h+' × '+(j?n:m):'每粒子 '+(j?n:m)+' 個原子',j?gold:blue,14);
     }).join('');
     add('D01',atom?2:1,pair,'兩筒氣體同溫同壓。左、右兩筒的'+(atom?'原子總數':'分子數')+'比為何？',atom?a:r,[r,a,ratio(v,u),ratio(n,m),ratio(m,n),'1：1','2：1','3：2','1：3'],
       atom?'同溫同壓時，先比較氣體粒子數，再乘每個粒子所含的原子數。':gasRule,
       '體積比為 '+r+'，氣體粒子數比也為 '+r+'。'+(atom?'原子總數比為（'+u+' × '+m+'）：（'+v+' × '+n+'）＝'+a+'。':'分子大小不影響此比例。'),[f(false),x+' '+u+' L、'+y+' '+v+' L。',f(true)],true);
   }
   const rx=[
     [['氫氣','氧氣','水蒸氣'],[2,1,2]], [['氮氣','氫氣','氨氣'],[1,3,2]],
     [['氫氣','氯氣','氯化氫'],[1,1,2]], [['一氧化碳','氧氣','二氧化碳'],[2,1,2]],
     [['二氧化硫','氧氣','三氧化硫'],[2,1,2]],[['一氧化氮','氧氣','二氧化氮'],[2,1,2]],
     [['乙烯','氫氣','乙烷'],[1,1,1]],[['乙炔','氫氣','乙烷'],[1,2,1]]
   ];
   for(const [names,r] of rx)for(const scale of [5,8,10,15,20,25])for(const [i,j] of [[0,1],[1,0],[0,2],[1,2],[2,0],[2,1]]){
     const vol=r.map(v=>v*scale),base=vol[i],a=vol[j],op=k=>k===2?'生成':'消耗',ml=n=>fmt(n)+' mL';
     const lead=names[0]+'和'+names[1]+'反應生成'+names[2]+'。同溫同壓測量，物質皆為氣態。';
     const head=['反應',...names],rows=[['實驗一',...r.map(n=>n*12)],['實驗二',...vol.map((n,k)=>k===j?'？':k===i?n:'—')]];
     if(base===12*r[i])continue;
     add('D02',i===2?2:1,'vol'+names+scale,lead+'表列消耗或生成的體積（mL），「—」表示未列出。實驗二'+op(j)+names[j]+'多少？',ml(a),nums(' mL',base*r[i]/r[j],base,base+a,a*2,a/2,base+12),
       '同溫同壓下，同一反應消耗或生成的各氣體體積比固定。','實驗一中，'+names[i]+'與'+names[j]+'的體積比為 '+ratio(r[i],r[j])+'。實驗二'+op(j)+names[j]+' '+base+' × '+r[j]+' ÷ '+r[i]+'＝'+ml(a)+'。',
       [table(head,rows),rows.map(r=>r.join('、')).join('。'),table(head,[rows[0],['實驗二',...vol]],1)],true);
   }
   for(const [x,y] of [['X','Y'],['A','B'],['M','Z']])for(const [a,b] of [[1,1],[2,1],[1,2],[1,3],[3,1],[2,3],[1,4]])for(const k of [5,10,15,20]){
     const F=(m,n)=>x+sub(m)+y+sub(n),prod=F(a,b),pair='molecule'+x+a+b+k;
     const basis=gasRule+'每種元素反應前後的原子總數不變。';
     const stem='同溫同壓下，'+a*k+' mL '+x+'₂ 與 '+b*k+' mL '+y+'₂ 恰好完全反應，只生成 '+2*k+' mL 一種氣體。';
     add('D03',2,pair,stem+'生成物的分子式為何？',prod,[F(2*a,2*b),F(b,a),F(a+1,b),F(a,b+1),F(a+1,b+1)],basis,
       '取 '+a+' 個 '+x+'₂ 和 '+b+' 個 '+y+'₂ 可生成 2 個分子。每個分子含 '+2*a+' ÷ 2＝'+a+' 個 '+x+'、'+2*b+' ÷ 2＝'+b+' 個 '+y+'，所以是 '+prod+'。');
     const count=[1,2,3,4][k/5-1],portion=12*a/count;
     add('D03',2,pair,'同溫同壓下，'+portion+' mL '+x+' 的單質氣體與 '+6*b+' mL '+y+'₂ 恰好生成 '+12+' mL '+prod+'，沒有其他產物。每個 '+x+' 單質粒子含幾個原子？',count+' 個',['1 個','2 個','3 個','4 個'],basis,
       '取 '+portion+' 個未知粒子恰可生成 12 個 '+prod+'，其中共有 '+12*a+' 個 '+x+' 原子，每粒子含 '+12*a+' ÷ '+portion+'＝'+count+' 個。');
   }
 });
})(CoreChem);