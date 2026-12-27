(({unit,second,grid,ratio,nums,gcd,sub,V})=>{
 const {fmt}=V,R=CalibrationReactions,{countAtoms,weights,pretty}=R;
 unit('2-2',[
  ['名稱與化學式','名稱與化學式互查|電荷平衡與離子比|化學式的表示法'],
  ['下標與質量組成','下標與原子數比|元素的質量比與百分率'],
  ['實驗式與分子式','最簡比與分子式|結晶水數目與秤量']
 ],add=>{
   const {shuffle}=CalibrationDrills.examples(222),P=second();
   const salts=P.naming.filter(q=>q._templateId.endsWith('hydrate'));
   const names=R.formulas.map(f=>[pretty(f),R.formulaName(f)]).concat(salts.map(r=>[r.answer,r.question.split('的化學式')[0].trim()]));
   const samples=[];
   for(const [f,name] of names){
     const [base,h]=f.split('·'),w=h?parseInt(h):0,c=countAtoms(base);
     if(w){c.O=(c.O||0)+w;c.H=(c.H||0)+2*w}
     const e=Object.keys(c),M=e.reduce((m,x)=>m+weights[x]*c[x],0),total=Object.values(c).reduce((a,b)=>a+b,0);
     samples.push({f,c,M});
     const detail=e.map(x=>x+' × '+c[x]).join('、'),info=e.map(x=>x+'＝'+weights[x]).join('、');
     const alt=shuffle(names.filter(([a,b])=>a!==f&&b!==name)).sort((a,b)=>Number(b[0][0]===f[0])-Number(a[0][0]===f[0])).slice(0,3);
     const level=/[()·]/.test(f)?2:1;
     for(const j of [0,1])add('A01',level,'name:'+f,j?f+' 的名稱為何？':name+' 的化學式為何？',[f,name][j],alt.map(r=>r[j]),'化學式中的下標表示各元素原子的相對個數。',name+' 寫成 '+f+'，每份含 '+detail+'。');
     if(!w){
       const pieces=[...f.matchAll(/(\([^)]+\)|[A-Z][a-z]?)([₀-₉]*)/g)];
       for(const [token,part,idx] of pieces){
         if(pieces.filter(r=>r[1]===part).length>1||f.indexOf(token)!==pieces.find(r=>r[1]===part).index)continue;
         if(!idx&&pieces.length>2&&part.length<3)continue;
         const count=idx?Number(idx.replace(/[₀-₉]/g,d=>'₀₁₂₃₄₅₆₇₈₉'.indexOf(d))):1;
         const m=R.mass(countAtoms(part)),other=M-count*m;
         const target=f.replace(token,part+'ₓ');
         const basis='先扣除下標已知部分的質量，再除以一份 '+part+' 的相對質量。';
         const per=Object.entries(countAtoms(part)).map(([e,n])=>n+' × '+weights[e]).join(' ＋ ');
         const calc='一份 '+part+' 為 '+per+'＝'+m+'。其餘部分合計 '+other+'，x＝（'+M+' − '+other+'）÷ '+m+'＝'+count+'。';
         add('B01',part.startsWith('(')?2:1,'index:'+f+':'+part+':'+count,'某化合物的化學式為 '+target+'，莫耳質量為 '+M+' g/mol。原子量取 '+info+'，求 x。',count,nums('',1,2,3,4,5,6,7),basis,calc,null,true);
       }
     }
     for(const x of e){
       const n=c[x];
       const mass=weights[x]*n,p=+(100*mass/M).toFixed(1),basis='元素質量百分率＝該元素的質量 ÷ 總質量 × 100%。';
       const calc=f+' 的相對質量為 '+M+'，'+x+' 貢獻 '+n+' × '+weights[x]+'＝'+mass+'，占 '+mass+' ÷ '+M+' × 100% ≈ '+p+'%。';
       const pct=[...new Set([100-p,100*n/total,100*weights[x]/M,p/2,p/3,p/4].map(y=>+y.toFixed(1)).filter(y=>y>0&&y<100))];
       add('B02',level,'percent:'+f+':'+x,'原子量取 '+info+'。'+f+' 中 '+x+' 的質量百分率約為何？（取至小數第一位）',p+'%',nums('%',...pct),basis,calc,null,true);
       const others=e.filter(y=>+(100*weights[y]*c[y]/M).toFixed(1)!==p);
       if(others.length)add('B02',2,'percent:'+f+':'+x,'原子量取 '+info+'。'+f+' 中哪個元素的質量百分率約為 '+p+'%？（取至小數第一位）',x,others,basis,calc,null,true);
       for(const y of e.filter(y=>x!==y)){
         const z=c[y]*weights[y],r=ratio(2*mass,2*z);
         add('B02',level,'ratio:'+f+':'+x+':'+y,'原子量取 '+info+'。'+f+' 中 '+x+' 與 '+y+' 的質量最簡比為何？',r,[ratio(2*z,2*mass),ratio(n,c[y]),'1：1','1：2','2：1','1：3'],'原子個數各乘相應的原子量，再把質量比約分。',x+' 與 '+y+' 的質量比＝'+mass+'：'+z+'＝'+r+'。',null,true);
       }
     }
     if(w){
       const m=M-18*w;
       for(const n of [0.05,0.1,0.2]){
         const a=fmt(n*M),b=fmt(n*m),d=fmt(n*18*w),pair='water:'+base+':'+w+':'+n;
         const head=['加熱前 (g)','無水鹽 (g)','減少 (g)'],row=[a,b,d],why='減少的質量 '+a+' − '+b+'＝'+d+' g。水與無水鹽的莫耳數比為（'+d+' ÷ 18）：（'+b+' ÷ '+m+'）＝'+w+'：1。';
         for(const i of [0,1,2,3]){
           const v=i===3?w:+row[i],u=i===3?'':' g';
           const hidden=i===0?[0,2]:i===3?[2]:[1,2];
           const fig=grid(head,[row.map((x,j)=>hidden.includes(j)?'？':x)],[row]);
           const reason=i===3?why:(i===0?'無水鹽為 '+b+' ÷ '+m+'＝'+n+' mol。':'水合物為 '+a+' ÷ '+M+'＝'+n+' mol。')+'無水鹽為 '+n+' × '+m+'＝'+b+' g，結晶水為 '+n+' × '+w+' × 18＝'+d+' g，合計 '+a+' g。';
           add('C02',2,pair,(i===3?base+'·xH₂O':f)+' 加熱只失去全部結晶水。無水鹽和水的莫耳質量分別為 '+m+'、18 g/mol。求'+['加熱前的質量','無水鹽質量','失去的水量','x'][i]+'。',v+u,nums(u,...(i===3?[w+1,w+2,w-1,2,3]:[+a,+b,+d,v*2,v/2])),'結晶水的係數等於每莫耳無水鹽所對應的水的莫耳數。',reason,fig,true);
         }
       }
     }
   }
   for(const m of [10,25,40,50,80,100,120,150,200])for(const p of [5,10,20,25,35,40,50,60,80,90]){
     const y=m*p/100;
     for(const i of [0,1,2]){
       const vals=[m,p,y],labels=['樣品質量','X 的質量百分率','X 的質量'],u=[' g','%',' g'],v=vals[i];
       const t=labels.map((x,j)=>x+'為 '+vals[j]+u[j]).filter((_,j)=>j!==i).join('，');
       add('B02',i===0?2:1,'part:'+m+':'+p,'某化合物中，'+t+'。求'+labels[i]+'。',v+u[i],nums(u[i],...(i===1?[100-p,p/2,p/4,p/5]:[m,y,m-y,v*2,v/2,v*3])),'質量百分率＝元素質量 ÷ 樣品質量 × 100%。',[y+' ÷ '+p+'%＝'+m+' g。',y+' ÷ '+m+' × 100%＝'+p+'%。',m+' × '+p+'%＝'+y+' g。'][i],null,true);
     }
   }
   for(const k of ['naming','atomCount','chargeB','notationB','composition'])for(const q of P[k]){
     const id=q._templateId.split(':').pop(),code=k==='naming'?(['common','commonName','match','error'].includes(id)?'A01':null):
       k==='atomCount'?(id==='ratio'&&q.question.includes('(')?'B01':null):k==='chargeB'?'A02':
       k==='notationB'?(['structural','molecularNotation','condensed','formula'].includes(id)?'A03':'C01'):['higher','lower'].includes(id)?'B02':null;
     if(!code)continue;
     const rule={A01:'核對名稱、元素符號與下標。',A02:'陽、陰離子的總電荷互相抵銷，個數取最簡整數比。',A03:'分子式記錄組成，結構式呈現鍵結。',B01:'展開括號後合計，再約為最簡比。',B02:'比較指定元素的質量占比。',C01:'實驗式取原子數最簡整數比，分子式按實際倍數還原。'}[code];
     const why=q.correctReason+(['cat','an'].includes(id)?'依此比例放大，所求為 '+q.answer+' 個。':'');
     add(code,/oxide|factor|molecular$|higher|lower|error|cat|^an$/.test(id)?2:1,id+q.question,q.question,q.answer,q._alternatives?shuffle(q._alternatives):q.forcedOpts,rule,why,null,q.numeric);
   }
   for(const r of CoreChem.materials().filter(r=>r.kind==='分子量'&&Object.keys(r.counts).length>1)){
     const e=Object.keys(r.counts),g=Object.values(r.counts).reduce(gcd),u=e.map(x=>x+sub(r.counts[x]/g)).join('');
     for(const n of [1,2,3]){
       const m=e.map(x=>weights[x]*r.counts[x]*n),h=['元素','質量 (g)','原子量'],rows=e.map((x,i)=>[x,m[i],weights[x]]);
       const why='各質量除以原子量，莫耳數比為 '+e.map(x=>r.counts[x]*n).join('：')+'，約成 '+e.map(x=>r.counts[x]/g).join('：')+'，得 '+u+'。';
       const distract=[];
       for(const x of e)for(const j of [-1,1,2,3]){
         const v=e.map(y=>r.counts[y]/g+(x===y?j:0));
         if(Math.min(...v)>0&&v.reduce(gcd)===1)distract.push(e.map((y,i)=>y+sub(v[i])).join(''));
       }
       add('C01',2,'emp:'+r.name+':'+n,'某純化合物僅含表中元素，實驗式為何？',u,shuffle(distract),'先由質量求原子莫耳數，再約成最簡整數比。',why,grid(h,rows),true);
     }
   }
 });
})(CoreChem);