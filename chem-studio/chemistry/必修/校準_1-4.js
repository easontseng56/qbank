(({unit,grid,nums,V})=>{
 const {box,text,line,path,dot,arrow,white,blue,gold,grey,green,bg,fmt}=V;
 const sup=n=>String(n).replace(/\d/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
 const sign=q=>!q?'':(Math.abs(q)>1?sup(Math.abs(q)):'')+(q>0?'⁺':'⁻');
 const charge=q=>q>0?'＋'+q:fmt(q);
 const D=CalibrationFoundationData,{shuffle}=CalibrationDrills.examples(114);
 const pick=(rows,fn)=>shuffle(rows.filter(fn)).slice(0,3);
 unit('1-4',[
   ['原子模型與實驗','實驗與發現|實驗圖與推論'],
   ['元素符號、原子與離子','元素名稱、符號與原子序|核種符號與粒子數|離子電荷與得失電子'],
   ['核種與粒子比較','同位素與同一核種|等電子與等中子'],
   ['週期表與電子排列','週期、族與元素位置|電子層與價電子|元素家族、分類與常溫狀態']
 ],add=>{
   const findings=[
     ['湯木生','陰極射線實驗','測出電子的荷質比','改變電極材料，陰極射線粒子的荷質比仍相同'],
     ['密立坎','油滴實驗','測得基本電荷量','帶電油滴的電量為某一數值的整數倍'],
     ['拉塞福','α 粒子散射實驗','提出原子核模型','多數 α 粒子穿過金箔，少數大幅偏折'],
     ['查兌克','以 α 粒子撞擊鈹','發現中子','放出的中性粒子能從石蠟撞出質子']
   ];
   for(const r of findings){
     const [who,exp,result,why]=r;
     for(const [i,j] of [[0,1],[1,2],[2,0],[2,1],[3,2],[3,1]]){
       add('A01',i===3?2:1,'history'+who,'「'+r[i]+'」對應的'+['科學家','實驗','研究成果'][j]+'為何？',r[j],findings.map(o=>o[j]),'分清實驗中觀察到的現象與據此提出的結論。',who+'透過「'+exp+'」'+result+'。實驗線索是'+why+'。');
     }
   }
   const effects=['原子內部大多是空間','正電荷集中於很小的區域','正電荷均勻布滿原子','電子集中在原子核內'];
   for(const top of [true,false])for(const near of [true,false]){
     const y=near?101:54,dir=top?1:-1,base=dir>0?y:230-y;
     const draw=sol=>box(139,23,57,184,grey,'#403923')+text(168,17,'金箔',gold,14)+
       [43,85,146,188].map(h=>arrow(16,h,330,h,'#75828a')).join('')+
       line(12,base,155,base,gold,3)+arrow(155,base,near?74:333,near?base-69*dir:base,gold)+
       text(70,base+22*dir,'α 粒子',white,14)+(sol?text(234,221,near?'少數大角度偏折':'多數近乎直行',green,14):'');
     add('A02',2,'path'+top+near,'圖中橙線表示帶正電的 α 粒子通過金箔時，'+(near?'極少數':'絕大多數')+'粒子的路徑。最直接支持哪項推論？',effects[+near],effects,'散射時要同時考慮偏折角度與出現的比例。',near?'大角度偏折需要很強的斥力，且僅少數粒子遇到，表示正電荷集中在很小的區域。':'多數粒子幾乎直線穿過，顯示原子內部大部分是空間。',[draw(false),near?'橙線明顯折返。':'橙線直行。',draw(true)]);
     const positive=top?'甲':'乙',negative=top?'乙':'甲',ans=near?positive:negative;
     const beam=sol=>box(10,15,340,193,grey,'#20282d',15)+box(102,42,151,11,white,'#56666d')+box(102,167,151,11,white,'#56666d')+
       text(177,34,'甲板',white,14)+text(177,197,'乙板',white,14)+text(39,91,'陰極',grey,14)+line(26,100,26,132,white,4)+
       line(29,115,322,115,grey,1,'5 3')+path('M29 115H100 Q190 115 253 '+(top?82:148),blue,3)+arrow(253,top?82:148,314,top?52:178,blue)+
       (sol?text(273,50,top?'＋':'−',gold,16)+text(273,178,top?'−':'＋',gold,16):'');
     add('A02',1,'ray'+top+near,'兩平行金屬板間只有電場。由陰極射線的偏轉方向，判斷哪一板帶'+(near?'正':'負')+'電？',ans,['甲','乙','兩板同電位'],'電子帶負電，受正極吸引。','射線往'+positive+'板偏轉，故'+positive+'板帶正電、'+negative+'板帶負電。',[beam(false),'陰極射線偏向'+positive+'板。',beam(true)]);
   }
   const elements=ELECTRON_DATA.filter(e=>e.z<=20||D.extraSymbols.includes(e.s)||['Br','Hg'].includes(e.s)),el=z=>ELECTRON_DATA.find(e=>e.z===z);
   for(const e of elements){
     const fields=['cn','s','z'],labels={cn:'中文名稱',s:'元素符號',z:'原子序',type:'元素分類',state:'常溫下的狀態',pos:'週期與族',ab:'週期與 A 族族別'};
     const main=e.z<=20;
     const val=(v,k)=>k==='pos'||k==='ab'?'第 '+v.p+' 週期、第 '+(k==='pos'?v.iupac:v.g)+' 族':String(v[k]);
     for(const i of fields)for(const j of [...fields,'type','state',...(main?['pos','ab']:[])]){
       if(i===j)continue;
       for(const rev of fields.includes(j)?[false]:[false,true]){
         const [x,y]=rev?[j,i]:[i,j],many=j==='type'||j==='state',pos=j==='pos'||j==='ab';
         const pool=shuffle(elements.filter(r=>(!pos||r.z<=20)&&val(r,x)!==val(e,x)&&val(r,y)!==val(e,y)));
         const choices=[...new Set(pool.map(v=>val(v,y)))].slice(0,3);
         const cond=x==='z'?'原子序為 '+e.z+' 的元素':x==='type'?'屬於'+e.type+'的元素':x==='state'?'常溫常壓下單質為'+e.state+'的元素':x==='cn'||x==='s'?e[x]:'位於'+val(e,x)+'的元素';
         const prompt=rev&&many?'下列哪個'+labels[y]+'對應的元素'+(j==='type'?'屬於'+e.type:'在常溫常壓下的單質為'+e.state)+'？':cond+(cond.endsWith('元素')?'，':'的')+labels[y]+'為何？';
         const line=e.cn+'（'+e.s+'）的原子序為 '+e.z+(many?'，屬於'+e.type+'，常溫常壓下的單質為'+e.state:pos?'，位於'+val(e,'pos')+'（'+e.g+' 族）':'')+'。';
         add(many?'D03':pos?'D01':'B01',1,'lookup:'+e.z+':'+x+':'+y,prompt,val(e,y),choices,pos?'週期看橫列，族看直欄。':many?'由元素辨認單質的分類與狀態。':'原子序等於原子核內的質子數。',line);
       }
     }
     const other=pick(elements,x=>x!==e);
     for(const right of [true,false]){
       const list=[e,...other],opts=list.map((v,i)=>v.cn+'（'+list[right?(i===0?0:i%3+1):(i===0?2:i)].s+'）');
       add('B01',1,'name'+e.z,'下列元素名稱與符號的配對何者'+(right?'正確':'錯誤')+'？',opts[0],opts,'元素符號第一個字母大寫，第二個字母小寫。',list.map(z=>z.cn+'為 '+z.s).join('，')+'。');
     }
   }
   const rows=[],seen=new Set();
   for(const [z,a,c] of [...D.nuclei,[1,1,1],[2,3,0],[3,6,1],[8,17,0],[18,36,0],[20,42,2]])for(const q of new Set([0,c])){
     const s=el(z).s,key=[z,a,q].join(',');if(seen.has(key))continue;seen.add(key);
     const n=a-z,e=z-q,sym=sup(a)+s+sign(q),ion=s+sign(q),pair='p:'+key;
     const why='質子數＝'+z+'。中子數＝'+a+' − '+z+'＝'+n+'。電子數＝'+z+' −（'+charge(q)+'）＝'+e+'。';
     rows.push({z,a,q,n,e,s,sym,ion});
     const labels=['質量數','原子序','電荷數','質子數','中子數','電子數'],vals=[a,z,q,z,n,e];
     const draw=(sol,hidden)=>box(31,24,298,182,grey,'#243239')+
       text(169,135,s,white,54)+text(130,96,hidden===0&&!sol?'？':a,gold,23,'end')+text(130,157,hidden===1&&!sol?'？':z,blue,23,'end')+
       text(205,96,q?(Math.abs(q)>1?Math.abs(q):'')+(q>0?'＋':'−'):'',gold,23,'start')+
       text(180,56,sol?'核種符號':q?'單原子離子':'中性原子',grey,15)+
       (sol?text(180,190,'質子 '+z+'　中子 '+n+'　電子 '+e,green,15):'');
     for(const i of [0,1,3,4,5,6]){
       const value=i===6?a+e:vals[i];
       const t=i<2?'此粒子含 '+n+' 個中子。圖中問號的數值是多少？':i===6?'此粒子的質子、中子與電子合計有幾個？':'此粒子有幾個'+labels[i].slice(0,2)+'？';
       add('B02',i===6||q&&i===5?2:1,pair,t,String(value),nums('',...[a,z,n,e,a+e,a+z,z+1,z+2,z+3]),'左上為質量數，左下為原子序，右上表示電荷。質量數＝質子數＋中子數。',(i===0?'質量數＝'+z+' ＋ '+n+'＝'+a+'。':i===1?'原子序＝'+a+' − '+n+'＝'+z+'。':'')+why+(i===6?'三者合計 '+(a+e)+' 個。':''),[draw(false,i),s+'，'+(i===0?'質量數未知':i===1?'原子序未知':'質量數 '+a+'，原子序 '+z)+'，電荷數 '+q,draw(true,i)],true);
     }
     const rule='電荷數＝質子數 − 電子數。得失電子不改變原子序。';
     const id='charge:'+z+','+q;
     add('B03',1,id,'某粒子有 '+z+' 個質子、'+e+' 個電子。電荷數為何？',charge(q),[0,1,-1,2,-2,3,-3].map(charge),rule,z+' − '+e+'＝'+charge(q)+'，為'+(q>0?'陽離子':q?'陰離子':'中性原子')+'。',null,true);
     if(!q)continue;
     add('B03',2,id,'單原子離子 X'+sign(q)+' 含 '+e+' 個電子，X 的原子序為何？',String(z),nums('',e,e-q,z+1,z+2,z+3),rule,'質子數＝電子數＋電荷數＝'+e+' ＋（'+charge(q)+'）＝'+z+'。',null,true);
     add('B03',2,id,'單原子離子 X'+sign(q)+' 含 '+e+' 個電子，X 的元素符號為何？',s,pick(elements,v=>v.s!==s).map(v=>v.s),rule,'原子序＝'+e+' ＋（'+charge(q)+'）＝'+z+'，對應'+el(z).cn+'（'+s+'）。');
     add('B03',1,id,'某單原子離子含 '+z+' 個質子、'+e+' 個電子。離子符號為何？',ion,[s+sign(-q),s,s+sign(q>0?4:-4)],rule,'原子序 '+z+' 對應 '+s+'，電荷數＝'+z+' − '+e+'＝'+charge(q)+'。');
     for(const rev of [true,false]){
       const gain=rev?q>0:q<0,v=Math.abs(q),ans=(gain?'得到':'失去')+v+' 個';
       add('B03',1,id,(rev?ion+' 變成 '+s+' 原子':s+' 原子變成 '+ion)+'，電子數如何變化？',ans,['得到'+v+' 個','失去'+v+' 個','不變'],rule,'電子數由 '+(rev?e:z)+' 變為 '+(rev?z:e)+'，'+ans+'電子。');
     }
   }
   const related=['同一核種','同元素的不同核種','不同元素但質量數相同','不同元素且質量數不同'];
   for(const [i,f] of rows.entries()){
     for(const test of [r=>f.z===r.z&&f.a===r.a,r=>f.z===r.z&&f.a!==r.a,r=>f.z!==r.z&&f.a===r.a,r=>f.z!==r.z&&f.a!==r.a]){
       for(const r of pick(rows,r=>r!==f&&test(r)).slice(0,2)){
         const which=f.z===r.z?(f.a===r.a?0:1):f.a===r.a?2:3;
         const header=['粒子','質子數','中子數','電子數'],data=[['甲',f.z,f.n,f.e],['乙',r.z,r.n,r.e]];
         const basis='質子數決定元素，質子數和中子數一起決定核種。';
         const step='甲、乙的質子數分別為 '+f.z+'、'+r.z+'，質量數分別為 '+f.a+'、'+r.a+'。'+(which===0?'只改變電子數，核種不變。':which===1?'中子數不同，互為同位素。':related[which]+'。');
         add('C01',which===0||which===2?2:1,'pair:'+ [f.sym,r.sym].sort(),'表中甲、乙兩粒子的關係為何？',related[which],related,basis,step,grid(header,data));
       }
     }
     for(const prop of ['e','n']){
       const candidates=rows.filter(r=>r.z!==f.z);
       const found=pick(candidates,r=>r[prop]===f[prop]);
       if(!found.length)continue;
       const set=shuffle([found[0],...pick(candidates,r=>r[prop]!==f[prop])]);
       const label=prop==='e'?'電子':'中子',calc=prop==='e'?'原子序減去電荷數':'質量數減去原子序';
       const table=[[f,...set].map(v=>v.sym),[f,...set].map(v=>v.z)];
       add('C02',2,'compare:'+f.sym,'表中第二列為原子序。何者與最左側的 '+f.sym+' 有相同的'+label+'數？',found[0].sym,set.map(r=>r.sym),label+'數＝'+calc+'。',[f,...set].map(v=>v.sym+' 有 '+v[prop]+' 個'+label).join('，')+'。',grid(['參考','甲','乙','丙','丁'],table,[...table,[f,...set].map(v=>v[prop])]));
     }
   }
   const main=ELECTRON_DATA.filter(r=>r.z<=20),grp=r=>'第 '+r.p+' 週期、第 '+r.iupac+' 族';
   for(const t of main){
     const pair='element:'+t.z,s=t.s,p=t.p,g=t.iupac;
     for(const key of ['p','iupac']){
       const tag=key==='p'?'週期':'族',same=pick(ELECTRON_DATA,r=>r.z<=54&&r!==t&&r[key]===t[key])[0];
       if(same)add('D01',1,pair,'何者與 '+s+' 同'+tag+'？',same.s,pick(main,v=>v[key]!==t[key]).map(v=>v.s),'同週期位於同一橫列，同族位於同一直欄。',s+' 位於'+grp(t)+'，'+same.s+' 位於'+grp(same)+'，兩者同'+tag+'。');
     }
     const layers=[Math.min(2,t.z),Math.min(8,t.z-2),Math.min(8,t.z-10),t.z-18].filter(x=>x>0);
     const last=layers.at(-1);
     const render=sol=>{
       let svg=dot(114,115,16,gold)+text(114,120,sol?s:'？',bg,13);
       layers.forEach((count,j)=>{
         const radius=30+21*j;
         svg+=dot(114,115,radius,'none',grey);
         for(let i=0;i<count;i++){
           const angle=2*Math.PI*i/count+(j%2?0:Math.PI/2);
           svg+=dot(114+radius*Math.cos(angle),115+radius*Math.sin(angle),5,j===p-1?gold:blue,bg);
         }
         svg+=text(280,59+j*35,'第 '+(j+1)+' 層　'+count,white,15);
       });
       return svg+text(280,208,'電子數',grey,14);
     };
     const fig=[render(false),'電子依序分布為 '+layers.join('、'),render(true)];
     const steps='由內而外的電子數為 '+layers.join('、')+'，共 '+t.z+' 個電子。'+s+' 在'+grp(t)+'。'+(s==='He'?'氦只有第一層，2 個電子就滿層，屬第 18 族。':'');
     add('D02',1,pair,'圖示為前 20 號元素中某中性原子的電子排列。它是哪一個元素？',s,pick(main,v=>v!==t).map(v=>v.s),'中性原子的電子總數等於原子序。',steps,fig);
     add('D02',2,pair,'前 20 號元素中，圖示中性原子位於週期表何處？',grp(t),pick(main,v=>v!==t).map(grp),'電子層數對應週期。主族元素可由最外層電子數判斷族別，氦須特別注意。',steps,fig);
     if(t.z!==2)add('D02',1,pair,'某主族元素在'+grp(t)+'。中性原子的最外層電子數為何？',String(last),nums('',1,2,8,7,6),'主族中，第一、二族分別有 1、2 個價電子。第 13～18 族通常以族數減去 10，氦除外。',steps+'最外層電子數為 '+last+'。');
   }
   for(const start of [3,5,6,7,8,9])for(const pos of [0,1,2,3]){
     const set=[start,start+1,start+8,start+9].map(el),ref=set[3-pos],ans=set[pos];
     const cells=set.map((v,j)=>v===ans?'？':v===ref?v.s:'□'),header=['週期','左欄','右欄'];
     add('D01',2,'map:'+start+pos,'表中左右兩欄是相鄰兩族，依週期表順序排列。問號代表哪一元素？',ans.s,pick(main,v=>v!==ans&&v!==ref&&v.p===ans.p).map(v=>v.s),'同一欄是同族，同行由左向右原子序遞增。',ref.s+' 位於'+grp(ref)+'。問號在'+grp(ans)+'，是 '+ans.s+'。',grid(header,[[2,...cells.slice(0,2)],[3,...cells.slice(2)]],[[2,set[0].s,set[1].s],[3,set[2].s,set[3].s]]));
   }
   const families=[['鹼金屬',1,'Li Na K Rb Cs'],['鹼土金屬',2,'Be Mg Ca Sr Ba'],['鹵素',17,'F Cl Br I'],['惰性氣體',18,'He Ne Ar Kr Xe']];
   for(const [name,g,list] of families)for(const s of list.split(' ')){
     const reason=s+' 位於第 '+g+' 族，屬於'+name+'。'+(g===1?'氫也在第一族，但不是鹼金屬。':'');
     add('D03',1,'family:'+s,s+' 屬於哪類元素？',name,families.map(f=>f[0]),'由元素在週期表中的族別判斷。',reason);
     add('D03',1,'family:'+s,'下列何者屬於'+name+'？',s,families.filter(f=>f[0]!==name).map(f=>shuffle(f[2].split(' '))[0]),'由元素在週期表中的族別判斷。',reason);
   }
 });
})(CoreChem);