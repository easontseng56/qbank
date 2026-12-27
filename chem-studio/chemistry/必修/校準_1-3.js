(({unit,ratio,nums,grid,V})=>{
 const {text,line,box,gold,green,white,grey,blue,fmt}=V;
 const data=CALIBRATION_MOLAR_MASS_DATA,mass={...CALIBRATION_ATOMIC_MASSES,...data.extraAtomicMasses};
 unit('1-3',[
  ['平均原子量與同位素豐度','加權平均與反推|豐度與平均值變化'],
  ['原子量、分子量與式量','原子量、式量與莫耳質量互推|碳十二與相對質量'],
  ['莫耳、質量與粒子數','樣品質量、莫耳與粒子數互換|樣品與各元素的量互推'],
  ['等量比較與反推','等量比較與反推用量']
 ],(add,push,old,family)=>{
   const avgRule='用每種同位素的原子個數占比加權，不能直接平均兩個質量。';
   for(const [name,l,h,perc] of [['氯',35,37,75],['硼',10,11,20],['銅',63,65,69],['鋰',6,7,8],['溴',79,81,50],...[12,24,38,64,88,104].flatMap(l=>[1,2,4].map(d=>['假想元素',l,l+d,0]))]){
    for(const p of perc?[perc]:[10,20,25,40,50,60,75,80,90]){
      const q=100-p,mean=(l*p+h*q)/100,tag='iso:'+ [l,h,p],intro=name+'只有兩種同位素，依題給近似值計算。';
      const option=nums('',l,h,(l+h)/2,h+l-mean,mean/2,mean*2);
      const why=l+' × '+p+'% ＋ '+h+' × '+q+'%＝'+fmt(mean)+'。';
      const plot=sol=>{
        let a=text(18,21,'原子個數（%）',white,15,'start')+text(338,222,'相對質量',white,14,'end');
        for(let i=0;i<=100;i+=25)a+=line(47,177-i*1.35,330,177-i*1.35,grey,1,'4 3')+text(38,182-i*1.35,i,grey,13,'end');
        for(const [x,y,t,col] of [[116,p,l,blue],[252,q,h,gold]])a+=box(x-22,177-y*1.35,44,y*1.35,col,col,1)+text(x,170-y*1.35,y+'%',white,14)+text(x,198,t,col,16);
        return a+(sol?text(340,21,'平均 '+fmt(mean),green,15,'end'):'');
      };
      add('A01',1,tag,intro+'由圖求平均原子量。',fmt(mean),option,avgRule,why,[plot(false),'相對質量與豐度為 '+[l,p,h,q],plot(true)],true);
      const [a,b]=ratio(p,q).split('：').map(Number);
      add('A01',1,tag,intro+'相對質量為 '+l+'、'+h+'，原子個數比為 '+a+'：'+b+'。平均原子量為何？',fmt(mean),option,avgRule,'以 '+(a+b)+' 個原子為一組。平均原子量＝（'+l+' × '+a+' ＋ '+h+' × '+b+'）÷ '+(a+b)+'＝'+fmt(mean)+'。',null,true);
      const given=intro+'相對質量為 '+l+'、'+h+'，平均原子量為 '+fmt(mean)+'。';
      const step='較重者占（'+fmt(mean)+' − '+l+'）÷（'+h+' − '+l+'）＝'+q+'%，較輕者占 '+p+'%。';
      for(const light of [true,false]){
        add('A01',2,tag,given+'較'+(light?'輕':'重')+'者的豐度為何？',(light?p:q)+'%',nums('%',p,q,50,25,75,10),avgRule,step,null,true);
        if(!perc)add('A01',2,tag,intro+'平均原子量為 '+fmt(mean)+'，較'+(light?'重':'輕')+'者相對質量為 '+(light?h:l)+'、豐度為 '+(light?q:p)+'%。另一種的相對質量為何？',String(light?l:h),[h,l,h+1,l-1,h+2],avgRule,'另一種占 '+(light?p:q)+'%。以加權平均反推（'+fmt(mean)+' − '+(light?h:l)+' × '+(light?q:p)+'%）÷ '+(light?p:q)+'%＝'+(light?l:h)+'。',null,true);
      }
      add('A01',2,tag,given+'輕、重兩種原子的個數比為何？',ratio(p,q),[ratio(q,p),'1：1','1：3','3：1','2：3'],avgRule,step+'所以輕、重原子的個數比為 '+ratio(p,q)+'。',null,true);
      add('A02',1,tag,given+'兩者的豐度如何比較？',p===q?'兩者相等':p>q?'較輕者較多':'較重者較多',['兩者相等','較輕者較多','較重者較多'],'僅有兩種同位素時，比較平均原子量與兩個相對質量的中點。','中點為 '+fmt((l+h)/2)+'，平均原子量 '+fmt(mean)+(p===q?' 正好在中點，兩者各半。':p>q?' 偏向較輕者，較輕者較多。':' 偏向較重者，較重者較多。'));
      if(!perc)for(const up of [true,false]){
        const limit=up?h:l,dir=up?'上升':'下降';
        add('A02',1,tag,given+'若較重者豐度'+(up?'增加':'減少')+'，且兩者都仍存在，平均原子量如何改變？',dir+'但未達 '+limit,['上升但未達 '+h,'下降但未達 '+l,'不變','等於 '+limit],'兩種同位素都存在時，加權平均介於兩者的相對質量之間。','平均值由 '+fmt(mean)+' 往 '+limit+' 移動，另一種仍有貢獻，不能到達 '+limit+'。');
      }
    }
   }
   for(const l of [16,24,28,48,62,80])for(const d of [1,2])for(const [a,b] of [[70,20],[40,40],[10,30],[20,25],[35,15]]){
     const c=100-a-b,x=l+d,y=x+d,avg=(a*l+b*x+c*y)/100,pair='tri:'+ [l,d,a,b],head=['相對質量','豐度（%）'],rows=[[l,a],[x,b],[y,c]];
     const art=grid(head,rows);
     add('A01',2,pair,'假想元素的三種同位素如表，求平均原子量。',fmt(avg),nums('',x,l,y,l+y-avg,avg+1),avgRule,l+' × '+a+'% ＋ '+x+' × '+b+'% ＋ '+y+' × '+c+'%＝'+fmt(avg)+'。',art,true);
     const total=200+10*l;
     add('A01',2,pair,'假想元素只有表中三種同位素。若 '+total+' 個原子恰按表中比例分布，最重的同位素有幾個？',fmt(total*c/100)+' 個',nums(' 個',total*a/100,total*b/100,total,c,total/2),'所有同位素的豐度合計為 100%。','最重者占 100% − '+a+'% − '+b+'%＝'+c+'%，共 '+total+' × '+c+'%＝'+fmt(total*c/100)+' 個。',grid(head,[rows[0],rows[1],[y,'？']],rows),true);
   }
   const powers=['²⁰','²¹','²²','²³','²⁴'];
   for(const [i,exp] of powers.entries())for(const value of [1,2,3,4,5])for(const constant of [6,6.02,6.022]){
     const n=value*10**(i-3),v=fmt(value*constant),na='取每莫耳粒子數為 '+constant+' × 10²³。';
     add('C01',1,'power:'+ [i,value,constant],'某樣品含 '+v+' × 10'+exp+' 個分子，求分子的莫耳數。'+na,fmt(n)+' mol',nums(' mol',n*10,n*100,n/10,n*1000),
       '粒子數除以每莫耳的粒子數，注意十次方指數的差。',v+' ÷ '+constant+'＝'+value+'，十次方指數相減為 '+(20+i)+' − 23＝'+fmt(i-3)+'，得到 '+fmt(n)+' mol。',null,true);
   }
   const forms=CoreChem.materials(),molecules=forms.filter(r=>r.kind==='分子量');
   const weights=[...Object.entries(data.atoms).map(([s,x])=>[s,x+'原子（'+s+'）',mass[s],x+' 的近似原子量為 '+mass[s]+'。']),...forms.filter(r=>r.kind!=='原子量').map(r=>[r.name,r.name,r.mass,r.name+' 的'+r.kind+'＝'+r.why])];
   for(const [s,label,m,reason] of weights){
     const wrong=[],group='weight:'+s,atom=!!data.atoms[s];
     for(const r of weights.filter(r=>!!data.atoms[r[0]]===atom&&r[2]!==m).sort((a,b)=>Math.abs(a[2]-m)-Math.abs(b[2]-m))){
       if(!wrong.some(t=>t[2]===r[2]))wrong.push(r);
       if(wrong.length===3)break;
     }
     const rule='採用高中常用近似原子量。',why=reason+'每莫耳的質量約為 '+m+' g。';
     for(const isMass of atom?[false,true]:[true]){
       const u=isMass?' g/mol':'',prop=isMass?'莫耳質量':'原子量',what=isMass?label:s;
       add('B01',/[()·]/.test(s)?2:1,group,rule+what+' 的'+prop+'約為多少？',m+u,wrong.map(t=>t[2]+u),rule,why,null,true);
       add('B01',/[()·]/.test(s)?2:1,group,rule+'下列何者的'+prop+'約為 '+m+u+'？',what,wrong.map(t=>t[isMass?1:0]),rule,why+'各選項對應的'+prop+'分別為 '+[[s,label,m],...wrong].map(t=>t[isMass?1:0]+' 約 '+t[2]+u).join('、')+'。');
     }
   }
   const NA='取每莫耳粒子數為 6 × 10²³。',mol=' mol',gram=' g',pcs=' × 10²³ 個';
   const unit=(v,u)=>fmt(v)+u,alts=(v,u,...more)=>nums(u,...more,2*v,v/2,3*v,v*10,v*4);
   for(const [idx,{kind,name,mass:M,counts,info,why,atoms}] of forms.entries()){
     const item=kind==='分子量'?'分子':kind==='式量'?'化學式單位':'原子',entries=Object.entries(counts);
     const group='formula:'+name;
     if(kind!=='原子量'){
       const rule='依化學式逐項將原子量乘以個數，再把各項相加。';
       add('B01',/[()·]/.test(name)?2:1,group,'已知原子量 '+info+'。求 '+name+' 的'+kind+'。',String(M),alts(M,'',M+1,M-1,entries.reduce((v,[s])=>v+mass[s],0)),rule,name+' 的'+kind+'＝'+why,null,true);
       if(entries.length>1)for(const [s,n] of entries){
         const rest=entries.filter(([x])=>x!==s),other=rest.map(([v])=>v+'＝'+mass[v]).join('、'),known=M-n*mass[s];
         add('B01',2,group,name+' 的'+kind+'為 '+M+'。已知原子量 '+other+'，求 '+s+' 的原子量。',String(mass[s]),alts(mass[s],'',M-known,M,known,M/n),rule,'其餘部分的貢獻為 '+rest.map(([v,num])=>mass[v]+' × '+num).join(' ＋ ')+'＝'+known+'。'+s+' 的原子量＝（'+M+' − '+known+'）÷ '+n+'＝'+mass[s]+'。',null,true);
       }
     }
     if(kind==='原子量')for(const k of [1,2,3]){
       const r=M*k/12;
       if(!Number.isInteger(r*4))continue;
       const pair='carbon12:'+name+k,rule='碳十二原子的相對質量定為 12，先比較單一原子的質量。';
       add('B02',k===1?1:2,pair,'假想元素 X 的 '+k+' 個相同原子，總質量是 1 個碳十二原子的 '+fmt(r)+' 倍。每個 X 原子的相對質量是多少？',String(M),alts(M,'',r,r*12,r/k),rule,'這 '+k+' 個 X 原子的相對質量合計 '+fmt(r)+' × 12＝'+M*k+'，每個為 '+M*k+' ÷ '+k+'＝'+M+'。',null,true);
     }
     const intro=name+' 的莫耳質量為 '+M+' g/mol。',scale='莫耳數＝質量 ÷ 莫耳質量，粒子數＝莫耳數 × 每莫耳粒子數。';
     for(const n of [0.25,0.5,1,1.5,2]){
       const g=n*M,pair='mol:'+name+':'+n,amount=n*6;
       const put=(code,level,t,v,u,why,fig=null)=>add(code,level,pair,t,unit(v,u),alts(v,u,n,amount,g,M),scale,why,fig,true);
       put('C01',1,intro+fmt(g)+' g 是幾莫耳？',n,mol,fmt(g)+' ÷ '+M+'＝'+n+' mol。');
       put('C01',1,intro+n+' mol 的質量為何？',g,gram,n+' × '+M+'＝'+fmt(g)+' g。');
       if(n!==1)put('C01',2,'某純物質 '+n+' mol 的質量為 '+fmt(g)+' g，莫耳質量為何？',M,' g/mol',fmt(g)+' ÷ '+n+'＝'+M+' g/mol。');
       put('C01',1,n+' mol '+name+' 含幾個'+item+'？'+NA,amount,pcs,n+' × 6 × 10²³＝'+fmt(amount)+pcs+'。');
       put('C01',1,name+' 的'+item+'數為 '+fmt(amount)+' × 10²³ 個，為幾莫耳？'+NA,n,mol,fmt(amount)+' × 10²³ ÷（6 × 10²³）＝'+n+' mol。');
       const steps=fmt(g)+' g 對應 '+n+' mol，也就是 '+fmt(amount)+pcs+item+'。';
       put('C01',2,intro+fmt(g)+' g 含多少個'+item+'？'+NA,amount,pcs,fmt(g)+' ÷ '+M+'＝'+n+' mol。'+steps);
       put('C01',2,intro+fmt(amount)+pcs+item+'的質量為何？'+NA,g,gram,fmt(amount)+' ÷ 6＝'+n+' mol。'+n+' × '+M+'＝'+fmt(g)+' g。');
       if(n===1&&Number.isInteger(M/6)&&kind!=='式量')put('C01',2,intro+'一個'+item+'平均約重多少？'+NA,M/6,' × 10⁻²³ g',M+' ÷（6 × 10²³）＝'+M/6+' × 10⁻²³ g。');
     }
   }
   // 整份樣品、任一元素與原子總數皆可互為已知、未知。先回到樣品莫耳數。
   const all=new Map(forms.filter(r=>r.kind!=='原子量').map(r=>[r.name,r]));
   const R=CalibrationReactions;
   for(const f of [...R.formulas.map(R.pretty),...CoreChem.second().naming.filter(r=>r._templateId.endsWith('hydrate')).map(r=>r.answer)]){
     if(all.has(f))continue;
     const [base,h]=f.split('·'),counts=R.countAtoms(base);
     if(h){const w=parseInt(h);counts.H=(counts.H||0)+2*w;counts.O=(counts.O||0)+w}
     const molecular=/^(H|N[O₂]|C[HO]|SO|CH)/.test(f)&&!f.startsWith('NH₄')&&!/Na|K|NH₄/.test(f);
     all.set(f,{name:f,counts,kind:molecular?'分子量':'式量',mass:R.mass(counts),atoms:Object.values(counts).reduce((x,y)=>x+y,0)});
   }
   const supers=x=>String(x).replace(/\d/g,n=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[n]);
   const display=(v,u)=>{
     if(u==='g'||u==='mol')return fmt(v)+' '+u;
     const k=Math.floor(Math.log10(v)+1e-10);
     return fmt(v/10**k)+' × 10'+supers(23+k)+' 個';
   };
   const amounts=[0.5,0.25,0.1,1,1.5,2,0.2,0.75];
   for(const {name,kind,counts,mass:M,atoms} of all.values()){
     const item=kind==='分子量'?'分子':'化學式單位';
     const defs=[['樣品',1,M],...Object.entries(counts).map(([e,n])=>[e,n,mass[e]??R.weights[e]]),...(Object.keys(counts).length>1?[['全部',atoms,0]]:[])];
     for(const [from,a,A] of defs)for(const [to,b,B] of defs){
       if(from===to)continue;
       const sample=from==='樣品',dest=to==='樣品';
       const label=x=>x==='樣品'?'樣品':x==='全部'?'全部原子':x+' 原子';
       for(const i of (A?['g','mol','個']:['mol','個'])){
         if(i==='g'&&a*A===M&&!sample)continue;
         const targets=(B?['g','mol','個']:['mol','個']).filter(j=>{
           if(j==='g'&&b*B===M&&!dest)return false;
           if(i===j&&i!=='g'&&(a===b||i==='個'&&(sample||dest)))return false;
           return true;
         });
         if(!targets.length)continue;
         for(const level of [1,2]){
           const modes=targets.filter(j=>((sample||dest)&&(i==='mol'||j==='mol')&&!/[()·]/.test(name)?1:2)===level);
           const pair=['cross',name,from,to,i,level].join(':');
           family('C02',level,pair,modes.length*amounts.length,index=>{
             const j=modes[index%modes.length],n=amounts[Math.floor(index/modes.length)];
             const val=(v,u,m)=>v*(u==='g'?m:u==='mol'?1:6);
             const x=val(n*a,i,A),y=val(n*b,j,B);
             const given=display(x,i),answer=display(y,j);
             const known=sample?(i==='個'?name+' 樣品含 '+given+item:'取 '+given+' '+name):'一份 '+name+' 樣品中，'+label(from)+(i==='g'?'的總質量為 ':'共有 ')+given;
             const what=dest?(j==='個'?'樣品含幾個'+item:j==='g'?'樣品質量為何':'樣品有幾莫耳'):label(to)+(j==='個'?'共有幾個':j==='g'?'的總質量為何':'共有幾莫耳');
             const required=[];
             for(const [key,u,v] of [[from,i,A],[to,j,B]])if(u==='g')required.push(key==='樣品'?name+' 的莫耳質量為 '+v+' g/mol':key+' 的原子量為 '+v);
             const ask=known+'。'+what+'？'+(required.length?required.join('，')+'。':'')+([i,j].includes('個')?NA:'');
             const rule='每 1 mol '+name+' 含 '+[[from,a],[to,b]].filter(([e])=>e!=='樣品').map(([e,r])=>r+' mol '+label(e)).join('、')+'。';
             const steps=[
               i==='mol'?'':label(from)+'為 '+(i==='g'?fmt(x)+' ÷ '+A:given.replace(' 個','')+' ÷（6 × 10²³）')+'＝'+fmt(n*a)+' mol。',
               sample?'':name+' 為 '+fmt(n*a)+' ÷ '+a+'＝'+fmt(n)+' mol。',
               dest?'':label(to)+'為 '+fmt(n)+' × '+b+'＝'+fmt(n*b)+' mol。',
               j==='mol'?'':fmt(n*b)+(j==='g'?' × '+B:' × 6 × 10²³')+'＝'+answer+'。'
             ].join('');
             const wrong=[y*a/b,y*b/a,y/b,y*a,n*atoms*(j==='個'?6:j==='g'?B:1),y/2,y*2,y*10,y/10].map(v=>display(v,j));
             return [ask,answer,wrong,rule,steps,null,true];
           });
         }
       }
     }
   }
   for(const [i,x] of molecules.entries())for(const y of molecules.slice(i+1).filter((_,j)=>j<3||j%13===0)){
     const pair='cmp:'+x.name+':'+y.name;
     const rows=[['甲',x.name,x.mass],['乙',y.name,y.mass]],head=['樣品','分子式','M (g/mol)'];
     const art=[grid(head,rows)[0],rows.map(r=>r.join('、')).join('。'),grid(['樣品','每分子原子數','莫耳質量'],[['甲',x.atoms,x.mass],['乙',y.atoms,y.mass]])[0]];
     const [m,n,a,b]=[x.mass,y.mass,x.atoms,y.atoms];
     for(const [level,ask,u,v,why] of [
       [1,'質量相同，哪份的分子數較多？',n,m,'每克分子莫耳數分別為 1 ÷ '+m+'、1 ÷ '+n+'，莫耳質量越小，分子數越多'],
       [1,'分子數相同，哪份的質量較大？',m,n,'相同分子數即等莫耳數，直接比較 '+m+' 和 '+n+' g/mol'],
       [1,'分子數相同，哪份的原子總數較多？',a,b,'每個分子分別含 '+a+'、'+b+' 個原子，直接比較即可'],
       [2,'原子總數相同，哪份的分子數較多？',b,a,'每個分子分別含 '+a+'、'+b+' 個原子，原子數越少的分子所需個數越多'],
       [2,'質量相同，哪份的原子總數較多？',a*n,b*m,'比較每克所含原子的莫耳數 '+a+' ÷ '+m+' 與 '+b+' ÷ '+n]]){
         const ans=u===v?'兩份相同':u>v?'甲':'乙';
         add('D01',level,pair,'表中 M 為莫耳質量。若兩份樣品'+ask,ans,['甲','乙','兩份相同'],'先固定題目給定的量，再換算成要比較的對象。',why+'。因此選「'+ans+'」。',art);
     }
     for(const e of Object.keys(x.counts).filter(s=>y.counts[s])){
       const u=x.counts[e],v=y.counts[e],q=0.5+(i%4)*0.5;
       add('D01',2,pair,'表中 M 為莫耳質量。兩份樣品質量相同，哪份含較多 '+e+' 原子？',u*n===v*m?'兩份相同':u*n>v*m?'甲':'乙',['甲','乙','兩份相同'],'每克的指定原子莫耳數＝每分子所含指定原子數 ÷ 莫耳質量。','甲、乙每克所含 '+e+' 原子的莫耳數分別為 '+u+' ÷ '+m+'、'+v+' ÷ '+n+'。交叉相乘得 '+u*n+' 與 '+v*m+'。',art);
       const result=q*u;
       add('D01',2,pair,fmt(q*v)+' mol '+x.name+' 和幾莫耳 '+y.name+' 含有相同數目的 '+e+' 原子？',unit(result,mol),alts(result,mol,q*v,q*u*v,q*v*v/u),'兩份樣品中，指定元素的原子莫耳數相等。','每個分子分別含 '+u+'、'+v+' 個 '+e+' 原子。所求為 '+fmt(q*v)+' × '+u+' ÷ '+v+'＝'+fmt(result)+' mol。',null,true);
     }
   }
 });
})(CoreChem);