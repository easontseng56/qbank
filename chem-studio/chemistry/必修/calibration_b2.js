// 必修二。係數、元素組成、粒子圖與計量答案使用同一份反應資料。
window.CalibrationB2=(()=>{
 const R=window.CalibrationReactions,{groups,countAtoms,mass,pretty,weights}=R;
 const sum=a=>a.reduce((x,y)=>x+y,0);
 const fmt=x=>String(+x.toFixed(5)),gcd=(a,b)=>b?gcd(b,a%b):a,ratio=(a,b)=>a/gcd(a,b)+'：'+b/gcd(a,b);
 const grid=(...rows)=>({rows});
 const extra=(
 '2CO+O2=2CO2 H2+Cl2=2HCl 2H2O=2H2+O2 2H2O2=2H2O+O2 2NO+O2=2NO2 N2+O2=2NO 2SO2+O2=2SO3 2N2O=2N2+O2 2NH3=N2+3H2 '+
 'C+CO2=2CO C+H2O=CO+H2 CO+H2O=CO2+H2 2C2H6+7O2=4CO2+6H2O C3H8+5O2=3CO2+4H2O 2C4H10+13O2=8CO2+10H2O C2H4+3O2=2CO2+2H2O 2C2H2+5O2=4CO2+2H2O C2H5OH+3O2=2CO2+3H2O 2CH3OH+3O2=2CO2+4H2O C6H12O6+6O2=6CO2+6H2O '+
 '2Cu+O2=2CuO 2Zn+O2=2ZnO 2Ca+O2=2CaO 3Fe+2O2=Fe3O4 2Na+Cl2=2NaCl 2K+Cl2=2KCl Mg+Cl2=MgCl2 2Al+3Cl2=2AlCl3 2Fe+3Cl2=2FeCl3 CaO+H2O=Ca(OH)2 MgO+H2O=Mg(OH)2 CO2+Ca(OH)2=CaCO3+H2O '+
 '2NaHCO3=Na2CO3+CO2+H2O MgCO3=MgO+CO2 ZnCO3=ZnO+CO2 Cu(OH)2=CuO+H2O Ca(OH)2=CaO+H2O 2Ag2O=4Ag+O2 2KNO3=2KNO2+O2 '+
 'Zn+CuSO4=ZnSO4+Cu Fe+CuSO4=FeSO4+Cu Cu+2AgNO3=Cu(NO3)2+2Ag CuO+H2=Cu+H2O CuO+CO=Cu+CO2 Fe2O3+3H2=2Fe+3H2O '+
 'AgNO3+NaCl=AgCl+NaNO3 AgNO3+KBr=AgBr+KNO3 BaCl2+Na2SO4=BaSO4+2NaCl CaCl2+Na2CO3=CaCO3+2NaCl CuSO4+2NaOH=Cu(OH)2+Na2SO4 FeCl3+3NaOH=Fe(OH)3+3NaCl MgCl2+2KOH=Mg(OH)2+2KCl '+
 'HCl+NaOH=NaCl+H2O HNO3+KOH=KNO3+H2O H2SO4+2NaOH=Na2SO4+2H2O 2HCl+Ca(OH)2=CaCl2+2H2O MgO+2HCl=MgCl2+H2O CaCO3+2HCl=CaCl2+CO2+H2O NaHCO3+HCl=NaCl+CO2+H2O MgCO3+2HCl=MgCl2+CO2+H2O'
 ).split(' ').map(raw=>{
   const terms=raw.split(/[+=]/).map(t=>[pretty(t.replace(/^\d+/,'')),parseInt(t)||1]);
   return {terms,equation:raw.split('=').map(side=>side.split('+').map(t=>(parseInt(t)||'')+pretty(t.replace(/^\d+/,''))).join('＋')).join('→')};
 });
 const reactions=base=>base.concat(extra);
 function expand(P,labels,bondsOnly=false){
  const {shuffle,pick}=CalibrationDrills.examples(201);
  const opts=(a,w,n=2)=>{
    const all=[...new Set(w.map(String))].filter(x=>x!==String(a));
    return Object.assign([a,...all.slice(0,n)],{all});
  };
  function put(k,id,t,a,o,why,d,numeric=false){
    const forcedOpts=shuffle([...new Set(o.map(String))]);a=String(a);
    if(!forcedOpts.includes(a)||forcedOpts.length<2||/undefined|Infinity|\bNaN\b/.test(t+a+why))throw Error(t+' '+a);
    const q={question:t,type:labels[k],answer:a,forcedOpts,numeric,atomPair:forcedOpts.length===2,_templateId:'B2:'+k+':'+id,displayMode:'text',
      correctReason:why,showExplanation:true,explanation:{basis:labels[k],steps:why,conclusion:a},optionRationales:Object.fromEntries(forcedOpts.filter(x=>x!==a).map(x=>[x,why]))};
    if(o.all)q._alternatives=o.all;
    if(d){q.diagram=d;q.figureId=d.alt||JSON.stringify(d.rows)}
    P[k].push(q);
  }
  function num(k,id,t,v,u,why,w=[],d){
    const allowZero=['remaining','remain','lone','center','pairs','diff'].includes(id);
    const str=x=>(fmt(x)+u).trim(), a=str(v),wrong=[...shuffle(w),...shuffle([v*2,v/2,v+1,v-1,v+2,v+3])].filter(x=>Number.isFinite(x)&&(x>0||allowZero&&x===0)&&(u||Number.isInteger(x))).map(str);
    put(k,id,t,a,opts(a,wrong,3),why,d,true);
  }
  const yes=(k,id,t,b,why,d)=>put(k,id,t,b?'是':'否',['是','否'],why,d);
  const transfer=(key,dst,ids)=>P[key]=P[key].filter(q=>{
    if(!ids.includes(q._templateId))return true;
    P[dst].push({...q,type:labels[dst]});return false;
  });
  transfer('balance','diagramB',['variant:conserve']);
  transfer('reactionHeat','energyB',['B2:heatAmount','B2:heatMoles']);
  const particles=['陽離子與陰離子','金屬陽離子與可自由移動的電子','獨立分子','以共價鍵連成網狀的原子'];
  const samples=[['NaCl','不易','良好','易溶'],['KCl','不易','良好','易溶'],['NaBr','不易','良好','易溶'],['KI','不易','良好','易溶']];
  const solids=[['銅','良好','良好','難溶'],['銀','良好','良好','難溶'],['金','良好','良好','難溶']];
  const simple=[['碘','不易','不易','微溶'],['萘','不易','不易','難溶'],['硫（S₈）','不易','不易','難溶']];
  for(const salt of samples)for(const metal of solids)for(const mol of simple){
    const rows=shuffle([salt,metal,mol]),names=shuffle(rows.map(x=>x[0])),ids=['甲','乙','丙'];
    const table=grid(['樣品','固態導電','熔融導電','水中溶解性'],...rows.map((r,i)=>[ids[i],...r.slice(1)]));
    const t='甲、乙、丙為'+names.join('、')+'各一種。依表判斷，';
    const why=metal[0]+'有可移動電子，'+salt[0]+'熔融後離子可移動，'+mol[0]+'屬分子晶體。';
    for(const j of [0,1,2]){
    put('structure','identify',t+ids[j]+'為何者？',rows[j][0],names,why,table);
    put('structure','locate',t+rows[j][0]+'是哪個樣品？',ids[j],ids,why,table);
    }for(const a of [salt,metal])
    put('structure','carrierTable',t+'熔融時以'+(a===salt?'離子':'電子')+'導電的是哪個樣品？',ids[rows.indexOf(a)],ids,why,table);
  }
  const data=groups.flatMap(([type,bond,why,prop,list],i)=>list.map(x=>({x,type,bond,why,prop,i})));
  for(const r of data){
    const {x,type,bond,why,prop,i}=r,reason=x+'屬於'+type+'，'+prop+'。';
    const other=data.filter(y=>y.i!==i),same=data.filter(y=>y!==r&&y.i===i);
    put('unitsB','unit',x+'的晶體結構以何者描述最合適？',particles[i],particles,reason);
    put('unitsB','reverse','下列固體中，何者由'+particles[i]+'構成？',x,opts(x,other.map(y=>y.x)),reason);
    yes('unitsB','molecule',x+'的晶體中是否有獨立的分子？',i===2,reason);
    if(!bondsOnly)for(const y of data.slice(data.indexOf(r)+1))
    yes('unitsB','compare',x+'與'+y.x+'的晶體類型是否相同？',i===y.i,reason+y.x+'屬於'+y.type+'。');
    for(const equal of [true,false]){
      if(!bondsOnly)for(const a of (equal?same:other))
      put('structure',equal?'same':'different','哪種固體與'+x+'的晶體類型'+(equal?'相同':'不同')+'？',a.x,opts(a.x,(equal?other:same).map(v=>v.x)),reason+a.x+'屬於'+a.type+'。');
    }
    put('structure','infer','哪種固體符合「'+prop+'」？',x,opts(x,other.map(y=>y.x)),reason);
    const sameBond=data.filter(y=>y.bond===bond&&y!==r),diff=data.filter(y=>y.bond!==bond);
    const focus=i===2?x+'分子內':x+'晶體骨架中';
    if(!bondsOnly)for(const a of diff)
    put('bond','different',focus+'的主要化學鍵與何者不同？（分子晶體只比分子內）',a.x,opts(a.x,sameBond.map(y=>y.x)),x+'為'+bond+'，'+a.x+'為'+a.bond+'。');
    put('bond','mechanism',focus+'的主要化學鍵如何形成？',why,opts(why,groups.filter(g=>g[1]!==bond).map(g=>g[2])),why+'，形成'+bond+'。');
    if((i===0||i===1)&&x!=='碘化銀'){
      const conduct=['主要由離子導電','主要由電子導電','不易導電'];
      for(const melt of [true,false])put('structure',melt?'melt':'solid',x+'在'+(melt?'熔融':'25 °C 的固體')+'狀態下，下列哪一項最符合其導電情形？',conduct[i===1?1:melt?0:2],conduct,i===0&&!melt?x+'在 25 °C 時，晶格中的離子不易自由移動，故不易導電。':reason);
    }
    if(i>=2){
      put('unitsB','network',x+'中的共價鍵形成哪一種結構？',i===2?'單一分子內':'延伸成網狀結構',['單一分子內','延伸成網狀結構'],reason);
      if(i===2)put('structure','melting',x+'若熔化而未分解，主要克服何種作用力？','分子間作用力',['分子間作用力','分子內共價鍵'],reason);
    }
  }
  for(const [test,idx,ex] of [['能沿層面導電',0,'石墨層內有可移動的電子'],['硬度較大',1,'鑽石具有三維共價網狀構造'],['層與層易滑動',0,'石墨層間作用力較弱'],['每個碳與四個碳直接相連',1,'鑽石中每個碳都與四個碳相連']])
    put('structure','carbon','石墨與鑽石中，何者'+test+'？',['石墨','鑽石'][idx],['石墨','鑽石'],ex+'。');
  const mixed='NH₄Cl NaOH KOH Ca(OH)₂ Na₂SO₄ KNO₃ CaCO₃ Mg(NO₃)₂ NaHCO₃ (NH₄)₂SO₄ NH₄NO₃ Na₂CO₃ K₂SO₄'.split(' ');
  const binary='NaCl KBr MgO CaF₂ LiCl KI MgCl₂ CaO NaF'.split(' ');
  for(const x of mixed){
    const a=pick(binary),w=pick(['CO₂','H₂O','NH₃','CH₄','HCl']);
    put('bond','both','哪種物質同時含有離子鍵與共價鍵？',x,[x,a,w],x+' 的離子間有離子鍵，多原子離子內有共價鍵。');
    put('bond','inside',x+' 中多原子離子內部的原子以何種鍵相連？','共價鍵',['共價鍵','離子鍵','金屬鍵'],'原子間共用電子對形成共價鍵。');
    put('bond','outside',x+' 晶體的陽離子與陰離子間以何種鍵相連？','離子鍵',['共價鍵','離子鍵','金屬鍵'],'陰、陽離子間的靜電吸引形成離子鍵。');
  }
  const atoms=['Li Na K','Be Mg Ca','B Al','C Si','N P','O S','F Cl Br I','Ne Ar'].flatMap((g,i)=>g.split(' ').map(s=>[s,i+1]));
  for(const [s,n] of atoms){
    const why=s+' 的價電子數為 '+n+'，電子點式先在四側各放一點，再配對。';
    num('dotB','dots',s+' 原子的電子點式有幾個點？',n,'',why,[8-n,Math.abs(n-4)]);
    num('dotB','pairs',s+' 原子的電子點式有幾對成對的點？',Math.max(0,n-4),'',why,[Math.min(n,8-n),4]);
    put('dotB','element','哪個原子的電子點式有 '+n+' 個點？',s,opts(s,atoms.filter(x=>x[1]!==n).map(x=>x[0])),why);
    const body='<text x="160" y="55" font-size="24" text-anchor="middle">X</text>'+Array.from({length:n},(_,j)=>{
      const k=j%4,d=j>=4?5:k+4<n?-5:0;
      return '<circle cx="'+(160+[d,27,d,-27][k])+'" cy="'+(47+[-23,d,23,d][k])+'" r="3"/>';
    }).join('');
    put('dotB','diagram','圖為主族元素 X 的電子點式，X 可能是何者？',s,opts(s,atoms.filter(x=>x[1]!==n).map(x=>x[0])),why,{alt:'X 周圍有 '+n+' 個點',body,height:90});
    if([1,2,6,7].includes(n)&&s!=='Be'){
      const act=n<4?'失去':'得到',v=Math.min(n,8-n);
      put('dotB','transfer',s+' 原子形成常見單原子離子時，電子如何轉移？',act+v+'個',['得到1個','失去1個','得到2個','失去2個'],s+' 有 '+n+' 個價電子，'+act+v+' 個電子後達到惰性氣體的電子排列。');
    }
  }
  for(const [f,central,bonds,lone] of [['CH₄','C',4,0],['H₂O','O',2,2],['NH₃','N',3,1],['CO₂','C',4,0],['CCl₄','C',4,0],['SiH₄','Si',4,0],['H₂S','S',2,2],['PCl₃','P',3,1],['BF₃','B',3,0],['BeCl₂（氣態單體）','Be',2,0]]){
    const t=f+' 的電子點式中，中心原子 '+central,why='中心原子有 '+bonds+' 對共用電子、'+lone+' 對孤電子，周圍共 '+2*(bonds+lone)+' 個電子。';
    num('dotB','center',t+' 有幾對孤電子？',lone,'',why,[0,1,2,3]);
    num('dotB','around',t+' 周圍有幾個電子（含共用電子）？',2*(bonds+lone),'',why,[2*bonds,4,6,8]);
    yes('dotB','octet',t+' 是否符合八隅體規則？',bonds+lone===4,why);
  }
  const lewis=[['H₂',1,0],['O₂',2,4],['N₂',3,2],['Cl₂',1,6],['F₂',1,6],['Br₂',1,6],['I₂',1,6],['HF',1,3],['HCl',1,3],['HBr',1,3],['CO₂',4,4],['H₂O',2,2],['NH₃',3,1],['CH₄',4,0],['C₂H₄',6,0],['C₂H₂',5,0],['C₂H₆',7,0],['H₂O₂',3,4],['CCl₄',4,12],['HCN',4,1]];
  for(const [f,b,l] of lewis){
    const why=f+' 有 '+b+' 對共用電子和 '+l+' 對孤電子，合計 '+2*(b+l)+' 個價電子。';
    for(const [id,t,v] of [['shared','共用電子對',b],['lone','孤電子對',l],['electron','參與共價鍵的電子',2*b],['valence','價電子',2*(b+l)]]){
      num('dotB',id,'一個'+f+'分子中，'+t+'共有多少'+(t.endsWith('對')?'對':'個')+'？',v,'',why,[b,l,2*b,b+l]);
      put('dotB','find'+id,'某分子中，'+t+'的總數為'+v+'，可能是何者？',f,opts(f,lewis.filter(([,x,y])=>({shared:x,lone:y,electron:2*x,valence:2*(x+y)})[id]!==v).map(x=>x[0])),why);
    }
    if(['H₂','N₂','O₂','F₂','Cl₂','Br₂','I₂','HF','HCl','HBr'].includes(f))
      put('dotB','order',f+' 分子中的兩原子以何種鍵相連？',['單鍵','雙鍵','參鍵'][b-1],['單鍵','雙鍵','參鍵'],why);
  }
  // 只取資料庫內確有記載的鹽，先約分再處理原子團括號。
  const pos={Li:1,Na:1,K:1,Ag:1,NH4:1,Mg:2,Ca:2,Ba:2,Zn:2,Al:3,Sr:2};
  const neg={Cl:1,F:1,Br:1,I:1,O:2,S:2,OH:1,NO3:1,NO2:1,SO4:2,SO3:2,CO3:2,HCO3:1,PO4:3};
  const ion=(f,n,sign)=>pretty(f)+['','','²','³'][n]+sign;
  const part=(s,n)=>n===1?s:(/[0-9]|[A-Z].*[A-Z]/.test(s)?'('+s+')':s)+n;
  const combine=(a,b,u,v)=>pretty(part(a,v/gcd(u,v))+part(b,u/gcd(u,v)));
  const names=new Map(R.formulas.map(f=>[f,R.formulaName(f)]));
  const known=new Set(R.formulas.map(pretty));
  const common=[['小蘇打','NaHCO₃'],['純鹼','Na₂CO₃'],['生石灰','CaO'],['熟石灰','Ca(OH)₂'],['燒鹼','NaOH'],['乾冰','CO₂'],['膽礬','CuSO₄·5H₂O'],['石膏','CaSO₄·2H₂O']];
  for(const [name,f] of common){
    const why=name+' 的化學式為 '+f+'。';
    put('naming','common',name+' 的化學式為何？',f,opts(f,common.map(r=>r[1]),3),why);
    put('naming','commonName','哪個俗名對應 '+f+'？',name,opts(name,common.map(r=>r[0]),3),why);
  }
  for(const [a,u] of Object.entries(pos))for(const [b,v] of Object.entries(neg)){
    const f=combine(a,b,u,v);
    if(!known.has(f))continue;
    // 這裡考化學式的電荷配平，避免將形式電荷比例當成無水晶體中的實際粒子。
    const formal='依離子電荷配平，';
    const i=ion(a,u,'⁺'),j=ion(b,v,'⁻'),x=v/gcd(u,v),y=u/gcd(u,v);
    const why=x+' 個 '+i+' 和 '+y+' 個 '+j+' 的總電荷為零，化學式為 '+f+'。';
    const forms=[1,2,3].flatMap(m=>[1,2,3].map(n=>pretty(part(a,m)+part(b,n))));
    put('chargeB','combine',i+' 與 '+j+' 以最簡整數比結合，化學式為何？',f,opts(f,forms,3),why);
    for(const c of [true,false]){
      const sign=c?'⁺':'⁻',s=c?a:b;
      put('chargeB',c?'positive':'negative',formal+f+' 的一種離子為 '+(c?j:i)+'，另一種離子的符號為何？',c?i:j,[1,2,3].map(n=>ion(s,n,sign)),why);
      const r=c?ratio(x,y):ratio(y,x);
      put('chargeB',c?'ratio':'reverse',formal+f+' 中'+(c?'陽、陰':'陰、陽')+'離子的個數比為何？',r,opts(r,['1：1','1：2','2：1','2：3','3：2','1：3','3：1']),why,null,true);
      const m=pick([2,3,4,5,6]);
      num('chargeB',c?'cat':'an',formal+f+' 每 '+m*(c?y:x)+' 個 '+(c?j:i)+' 對應幾個 '+(c?i:j)+'？',m*(c?x:y),'',why,[x*m,y*m,x+y]);
    }
    const wrong=pick(forms.filter(z=>z!==f));
    const pair=shuffle([f,wrong]);
    put('naming','correct',names.get(R.formulas.find(s=>pretty(s)===f))+'的化學式，哪個寫法正確？',f,pair,why);
    if(a==='NH4'||b.length>2||b==='OH'){
      const g=a==='NH4'?i:j,k=a==='NH4'?x:y;
      num('atomCount','group','依 '+f+' 的化學式，含幾個 '+g+'？',k,'',why,[x+y,2*k]);
    }
  }
  for(const u of [1,2,3])for(const [b,v] of Object.entries(neg)){
    if(b==='O')continue;
    const oxide=combine('X','O',u,2),f=combine('X',b,u,v);
    put('chargeB','oxide','X 在 '+oxide+' 中與 O²⁻ 結合。若 X 的電荷不變，與 '+ion(b,v,'⁻')+' 形成何種化合物？',f,[1,2,3].map(z=>combine('X',b,z,v)),'由氧化物電中性得 X 離子帶 '+u+' 個正電荷，再配平總電荷。');
  }
  const formulas=R.formulas.map(f=>({f,s:pretty(f),n:names.get(f),c:countAtoms(f),w:mass(countAtoms(f))}));
  for(const row of formulas){
    const {s,n,c,w}=row,el=Object.keys(c).length===2?Object.keys(c):shuffle(Object.keys(c)),[a,b]=el,x=c[a],y=c[b],m=pick([2,3,4,5,6]),detail=Object.entries(c).map(([e,v])=>e+' × '+v).join('、');
    const other=pick(formulas.filter(r=>r!==row&&r.c[a]));
    const why=s+' 中各元素的原子數為 '+detail+'。';
    const alt=shuffle(formulas.filter(r=>r!==row&&Object.keys(r.c).some(e=>e in c))).slice(0,3);
    for(const correct of [true,false]){
      const pair=r=>r.n+'（'+r.s+'）',wrong=(r,t)=>r.n+'（'+t.s+'）';
      const ans=correct?pair(row):wrong(row,alt[0]);
      put('naming',correct?'match':'error','哪一組名稱與化學式配對'+(correct?'正確':'錯誤')+'？',ans,correct?[ans,wrong(alt[0],alt[1]),wrong(alt[1],alt[0])]:[ans,pair(alt[1]),pair(alt[2])],n+' 的化學式為 '+s+'。');
    }
    num('atomCount','coef','□'+s+' 中共有 '+m*x+' 個 '+a+' 原子，□ 內的係數為何？',m,'',why+m*x+' ÷ '+x+'＝'+m+'。',[m*x,m*y,x]);
    num('atomCount','kinds',m+s+' 中含幾種元素？',el.length,'',why+'係數不影響元素種類。',[sum(Object.values(c)),m]);
    const r=ratio(x,y);
    put('atomCount','ratio',s+' 中 '+a+' 與 '+b+' 的原子個數最簡比為何？',r,opts(r,[ratio(y,x),'1：1','1：2','2：1','1：3','3：1','2：3']),why,null,true);
    const fraction=x*weights[a],info=Object.keys(c).map(e=>e+'＝'+weights[e]).join('、');
    const expl='每 '+w+' g '+s+' 含 '+fraction+' g '+a+'。';
    const factor=pick([0.25,0.5,1,1.5,2,3]);
    num('composition','sample',w*factor+' g '+s+' 中含幾克 '+a+'？（原子量 '+info+'）',fraction*factor,' g',expl,[fraction,w*factor,weights[a]*factor]);
    num('composition','source','按化學式計算，含有 '+fraction*factor+' g '+a+' 的 '+s+' 質量為多少克？（原子量 '+info+'）',w*factor,' g',expl,[w,fraction*factor,w*factor*x]);
    const mr=ratio(2*fraction,2*weights[b]*y);
    put('composition','massRatio',s+' 中 '+a+' 與 '+b+' 的質量最簡比為何？（原子量 '+info+'）',mr,opts(mr,[r,ratio(2*weights[b]*y,2*fraction),ratio(2*weights[a],2*weights[b]),'1：1','1：2','2：1']),a+' 與 '+b+' 的質量比為 '+fraction+'：'+weights[b]*y+'。',null,true);
    if(other){
      const v=other.c[a],diff=x*other.w-v*w;
      const reason='每克所含 '+a+' 的莫耳數分別為 '+x+'/'+w+'、'+v+'/'+other.w+'。';
      for(const high of [true,false]){
        const o=[s,other.s,'一樣高'];
        put('composition',high?'higher':'lower','等質量的 '+s+' 和 '+other.s+'，何者的 '+a+' 質量百分率較'+(high?'高':'低')+'？（相對質量分別為 '+w+'、'+other.w+'）',diff===0?o[2]:o[(diff>0)===high?0:1],o,reason,null,true);
      }
    }
    if(el.length===2){
      num('composition','unknown','假想化合物 '+pretty(part('X',x)+part(b,y))+' 的式量為 '+w+'，'+b+' 的原子量為 '+weights[b]+'。X 的原子量為何？',weights[a],' ','('+w+' − '+y+' × '+weights[b]+') ÷ '+x+'＝'+weights[a]+'。',[fraction,w-weights[b]]);
      num('atomCount','subscript','某化合物寫成 '+pretty(part(a,x)+b)+'ₙ，'+a+' 與 '+b+' 原子個數比為 '+r+'。n 為何？',y,'',why,[x,x+y]);
    }
  }
  for(const {f,n} of window.CHEM_FORMULA_DATA.filter(r=>r.f.includes('·'))){
    const [salt,h]=f.split('·'),water=parseInt(h),s=pretty(salt)+'·'+water+'H₂O',base=countAtoms(salt),w=mass(base);
    const why='每份化學式含 '+water+' 個水分子，結晶水共含 '+2*water+' 個氫和 '+water+' 個氧。';
    for(const e of ['H','O']){
      const v=(base[e]||0)+water*(e==='H'?2:1);
      num('atomCount','hydrate'+e,s+' 的化學式中共有幾個 '+e+' 原子？',v,'',why+'另計無水鹽的 '+(base[e]||0)+' 個 '+e+'。',[water,2*water,base[e]||0]);
    }
    const factor=pick([0.1,0.2,0.5,1]);
    num('composition','hydrate',pretty(salt)+'·xH₂O 完全脫去結晶水，得無水鹽 '+fmt(w*factor)+' g 和水 '+fmt(18*water*factor)+' g。兩者莫耳質量為 '+w+'、18 g/mol，求 x。',water,'','水與無水鹽的莫耳數比為 '+fmt(water*factor)+'：'+factor+'＝'+water+'：1。',[water*2,water+1]);
    put('naming','hydrate',n+' 的化學式為何？',s,[s,pretty(salt),pretty(salt)+'·'+(water+2)+'H₂O'],why);
  }
  for(const [f,structure] of [['H₂','H—H'],['Cl₂','Cl—Cl'],['O₂','O＝O'],['N₂','N≡N'],['H₂O','H—O—H'],['H₂O₂','H—O—O—H'],['CO₂','O＝C＝O'],['C₂H₂','H—C≡C—H'],['HCN','H—C≡N']]){
    for(const show of [true,false])put('notationB',show?'structural':'molecularNotation',f+' 的兩種表示法中，何者是'+(show?'結構式':'分子式')+'？',show?structure:f,[structure,f],'結構式用線段表示原子間的鍵結，分子式以符號和下標表示組成。');
  }
  const molecular='H2O H2O2 NH3 CO CO2 NO NO2 N2O4 N2O HCl H2S SO2 SO3 CH4 C2H6 C2H4 C2H2 C3H6 C4H8 C6H6 C6H12O6 C2H4O2 CH2O C2H6O C4H10'.split(' ').map(raw=>{
    const c=countAtoms(raw),k=Object.values(c).reduce(gcd);
    return [pretty(raw),pretty(Object.entries(c).map(([e,v])=>part(e,v/k)).join('')),k];
  });
  for(const [s,f,k] of molecular){
    const why='所有下標同除以 '+k+'，得實驗式 '+f+'。';
    put('notationB','simplify',s+' 的實驗式為何？',f,opts(f,[s,...molecular.map(r=>r[1])]),why);
    put('notationB','reverse','何者的實驗式為 '+f+'？',s,opts(s,molecular.filter(r=>r[1]!==f).map(r=>r[0])),why);
    yes('notationB','same',s+' 的分子式與實驗式是否相同？',k===1,why);
    const w=mass(countAtoms(f));
    num('notationB','factor','某分子的實驗式為 '+f+'（式量 '+w+'），分子量為 '+w*k+'。實驗式下標應乘幾倍？',k,'',w*k+' ÷ '+w+'＝'+k+'。',[2*k,3*k]);
    const candidates=[1,2,3,4,6].map(m=>pretty(Object.entries(countAtoms(f)).map(([e,v])=>part(e,v*m)).join('')));
    put('notationB','molecular','實驗式為 '+f+'，式量 '+w+'，分子量 '+w*k+'。分子式為何？',s,opts(s,candidates),why+'分子量為實驗式式量的 '+k+' 倍。',null,true);
  }
  for(const [name,f,g] of [['乙醇','C₂H₆O','C₂H₅OH'],['醋酸','C₂H₄O₂','CH₃COOH'],['甲醇','CH₄O','CH₃OH'],['甲酸','CH₂O₂','HCOOH'],['乙醛','C₂H₄O','CH₃CHO']]){
    for(const show of [true,false])put('notationB',show?'condensed':'formula',name+'的下列寫法中，何者'+(show?'可直接看出官能基':'只表示分子中各元素的原子數')+'？',show?g:f,[f,g],f+' 是分子式，'+g+' 是示性式。');
  }
  const gas=new Set('H₂ O₂ N₂ CO CO₂ NH₃ NO NO₂ SO₂ SO₃ HCl Cl₂ H₂O CH₄ C₂H₆ C₂H₂ C₂H₄ C₃H₈ C₄H₁₀ N₂O'.split(' '));
  const allRx=reactions(window.CALIBRATION_EXTENSION_DATA.stoichiometry);
  for(const {equation:eq,terms} of allRx){
    const split=eq.split('→')[0].split('＋').length;
    const rows=terms.map(([f,c],i)=>({f,c,w:mass(countAtoms(f)),verb:i<split?'消耗':'生成'}));
    const left=rows.slice(0,split),right=rows.slice(split),[a,b]=left,[p]=right;
    const n=pick([1,2,3,4,5]),skeleton=eq.replace(/\d+/g,''),cs=rows.map(r=>r.c);
    const L=sum(cs.slice(0,split)),U=sum(cs.slice(split)),why='配平後為 '+eq+'，係數為 '+cs.join('、')+'。';
    const c=pick(rows),d=pick(rows.filter(v=>v!==c));
    const stem=skeleton+'。以最簡正整數配平，';
    for(const [id,q,v] of [['left','反應物係數和',L],['right','生成物係數和',U],['diff','兩側係數和相差多少',Math.abs(L-U)],['max','最大的係數',Math.max(...cs)]])
      num('balance',id,stem+q+(id==='diff'?'？':'為何？'),v,'',why,[L,U,L+U]);
    num('balance','scaled',skeleton+'。若 '+c.f+' 係數為 '+c.c*n+'，'+d.f+' 的係數應為何？',d.c*n,'',why+'各係數再乘 '+n+'。',[d.c,c.c*n]);
    const ordered=cs.join('、');
    put('balance','set',stem+'由左至右的係數為何？',ordered,opts(ordered,cs.map((v,i)=>cs.map((z,j)=>i===j?z+1:z).join('、')).concat(cs.map(z=>z*2).join('、'))),why,null,true);
    const missing=pick(rows),alter=shuffle(rows.filter(y=>y!==missing)).map(y=>y.f);
    put('balance','formula',eq.replace(new RegExp('(^|＋|→)(\\d*)'+missing.f.replace(/[()]/g,'\\$&')+'(?=＋|→|$)'),'$1$2□')+'。依原子守恆，□ 為何？',missing.f,opts(missing.f,alter),why);
    const t=eq+'。',k=pick([0.25,0.5,0.75,1,1.5,2,3,4]);
    const pair=(x,y)=>x.f+' 與 '+y.f+' 的反應莫耳數比為 '+x.c+'：'+y.c+'。';
    const problem=(x,y)=>t+x.verb+' '+x.c*k+' mol '+x.f+'，'+y.verb+'幾 mol '+y.f+'？';
    num('ratio','back',problem(p,a),a.c*k,' mol',pair(p,a),[p.c*k,a.c]);
    for(const side of [left,right]){
      if(side.length<2)continue;
      const [x,y]=shuffle(side);
      num('ratio',side===left?'inputs':'outputs',problem(x,y),y.c*k,' mol',pair(x,y),[x.c*k,y.c]);
    }
    const start=t+c.verb+' ',w=c.c*k*c.w,v=d.c*k*d.w;
    num('yieldMass','gramMol',start+w+' g '+c.f+'（'+c.w+' g/mol），'+d.verb+'幾 mol '+d.f+'？',d.c*k,' mol',w+' ÷ '+c.w+' × '+d.c+' ÷ '+c.c+'＝'+d.c*k+' mol。',[k*c.c,w,d.c]);
    num('yieldMass','molGram',start+c.c*k+' mol '+c.f+'，'+d.verb+'幾克 '+d.f+'（'+d.w+' g/mol）？',v,' g',pair(c,d)+d.c*k+' × '+d.w+'＝'+v+' g。',[w,d.w*k*c.c,d.c*k]);
    const per=ratio(c.c*c.w*2,d.c*d.w*2);
    const names={'H₂':'氫氣','O₂':'氧氣','N₂':'氮氣','CO₂':'二氧化碳','NH₃':'氨','H₂O':'水'};
    const firstName=names[c.f]||c.f,secondName=names[d.f]||d.f;
    const massPair=c.verb+'的'+firstName+'與'+(c.verb===d.verb?'':d.verb+'的')+secondName;
    put('yieldMass','massRatio',t+'反應過程中，'+massPair+'的質量比為何？（'+c.f+'與'+d.f+'的莫耳質量分別為'+c.w+'、'+d.w+' g/mol）',
      per,opts(per,[ratio(c.c,d.c),ratio(2*c.w,2*d.w),ratio(2*d.w*d.c,2*c.w*c.c),ratio(d.c,c.c),'1：1','1：2','2：1']),
      '質量比為（'+c.c+' × '+c.w+'）：（'+d.c+' × '+d.w+'）＝'+per+'。',null,true);
    const table=grid(['物質',...rows.map(r=>r.f)],['反應前（g）',...rows.map(r=>r.verb==='消耗'?r.w*r.c*k:0)],['反應後（g）',...rows.map(r=>r.verb==='消耗'?0:r===p?'？':r.w*r.c*k)]);
    num('yieldMass','inventory',t+'密閉容器內只有表中各物質。表中「？」代表的質量為多少克？',p.c*p.w*k,' g','反應前總質量減去其他生成物質量，即為 '+p.c*p.w*k+' g。',[],table);
    const options=['反應物','生成物'];
    put('meaningB','side',t+c.f+' 在此反應中是何者？',options[+right.includes(c)],options,'箭號左方為反應物，右方為生成物。');
    yes('meaningB','moles',t+'反應物消耗的總莫耳數與生成物生成的總莫耳數是否相同？',L===U,'兩側係數和為 '+L+'、'+U+'。');
    // 水溶液中的鹽酸、反應生成的液態水，不能直接套用氣體體積比。
    const aqueous=left.some(x=>['HCl','H₂O₂','Ca(OH)₂','NaOH'].includes(x.f));
    const molecules=rows.filter(x=>gas.has(x.f)&&!(aqueous&&['HCl','H₂O'].includes(x.f)));
    if(molecules.length>=2){
      const [x,y]=shuffle(molecules);
      const why=pair(x,y)+'同溫同壓下，氣體體積比等於莫耳數比。';
      num('ratio','volume','同溫同壓，'+t+'各氣體視為理想氣體，分別量測且不凝結。'+x.verb+' '+x.c*n+' L '+x.f+'(g)，對應'+y.verb+'幾公升 '+y.f+'(g)？',y.c*n,' L',why,[x.c*n,y.c]);
      num('ratio','molecules',t+x.verb+' '+x.c*n+' 個 '+x.f+' 分子，對應'+y.verb+'幾個 '+y.f+' 分子？',y.c*n,'',pair(x,y),[x.c*n,y.c]);
      num('yieldMass','particles',t+x.verb+' '+x.c*k*x.w+' g '+x.f+'（'+x.w+' g/mol），'+y.verb+'幾個 '+y.f+' 分子？（Nₐ 取 6 × 10²³ mol⁻¹）',y.c*k*6,' × 10²³ 個',pair(x,y)+y.c*k+' mol 乘以亞佛加厥常數。',[x.c*k*6,y.c*k]);
    }
    if(!b)continue;
    const u=pick([0,1,2]),m=pick([1,2,3]),A=a.c*(n+(u===1?m:0)),B=b.c*(n+(u===2?m:0));
    const desc=t+'取 '+A+' mol '+a.f+' 和 '+B+' mol '+b.f+'，只按上式反應至完全。';
    const explain=A+' ÷ '+a.c+'＝'+A/a.c+'，'+B+' ÷ '+b.c+'＝'+B/b.c+'，取較小值 '+n+' 乘各係數。';
    const choices=[a.f,b.f,'兩者恰好用完'];
    put('excessB','left',desc+'哪種反應物有剩餘？',choices[u===0?2:u-1],choices,explain,null,true);
    put('excessB','first',desc+'哪種反應物先耗盡？',choices[u===0?2:2-u],choices,explain,null,true);
    const z=pick(right);
    num('excessB','max',desc+'生成幾 mol '+z.f+'？',z.c*n,' mol',explain,[A,B,z.c*(n+m)]);
    for(const x of left){
      const before=x===a?A:B,after=before-x.c*n;
      num('excessB','remaining',desc+x.f+' 剩幾 mol？',after,' mol',explain+before+' − '+x.c*n+'＝'+after+'。',[0,before,x.c*n]);
      num('excessB','initial',t+'起初沒有生成物，反應後生成 '+z.c*n+' mol '+z.f+'，剩 '+after+' mol '+x.f+'。原有幾 mol '+x.f+'？',before,' mol','原有量＝消耗量＋剩餘量＝'+n*x.c+'＋'+after+'。',[n*x.c,after,z.c*n]);
    }
    const delta=pick([1,2,3])*b.c;
    num('excessB','add',t+'現有 '+a.c*n+' mol '+a.f+'、'+(b.c*n+delta)+' mol '+b.f+'，需再加幾 mol '+a.f+' 才恰好完全反應？',delta*a.c/b.c,' mol','多出的 '+delta+' mol '+b.f+' 需 '+delta+' × '+a.c+' ÷ '+b.c+' mol '+a.f+'。',[delta,delta*b.c/a.c].filter(Number.isInteger));
  }
  for(const [obs,idx] of [['總質量',0],['各元素原子數',0],['原子總數',0],['分子總數',1],['物質種類',1],['氣體總體積',1],['反應物與生成物的總莫耳數',1]]){
    const choices=['一定守恆','不一定守恆'];
    put('meaningB','conserve','密閉系統發生一般化學反應，'+obs+'是否一定守恆？',choices[idx],choices,'各元素原子只是重新排列，原子數與總質量守恆，分子數與體積可能改變。');
  }
  for(const [code,name] of [['s','固態'],['l','液態'],['g','氣態'],['aq','水溶液']]){
    put('meaningB','symbol','反應式中 ('+code+') 表示何者？',name,['固態','液態','氣態','水溶液'],'('+code+') 表示'+name+'。');
    put('meaningB','state','反應式中，'+name+'如何標示？',code,['s','l','g','aq'],name+' 標成 ('+code+')。');
  }
  for(const [a,b,p,x,y,z] of [['H₂','O₂','H₂O',2,1,2],['N₂','H₂','NH₃',1,3,2],['H₂','Cl₂','HCl',1,1,2],['CO','O₂','CO₂',2,1,2],['SO₂','O₂','SO₃',2,1,2],['NO','O₂','NO₂',2,1,2],['N₂','O₂','NO',1,1,2]]){
    for(const scale of [1,2,3])for(const extra of [0,1,2]){
      const A=x*scale+(extra===1?1:0),B=y*scale+(extra===2?1:0),Z=z*scale;
      const eq=[x===1?'':x,a,'＋',y===1?'':y,b,'→',z===1?'':z,p].join('');
      const t=eq+'。每個圓點代表該欄的一個分子，反應至至少一種反應物用完。';
      const dot=n=>'●'.repeat(n)||'無',why='每 '+x+' 個 '+a+' 和 '+y+' 個 '+b+' 生成 '+z+' 個 '+p+'，可反應 '+scale+' 組。';
      const before=grid(['反應前',a,b,p],['分子',dot(A),dot(B),'無']);
      const after=grid(['反應後',a,b,p],['分子',dot(A-x*scale),dot(B-y*scale),dot(Z)]);
      for(const [id,label,v] of [['product','生成幾個 '+p+' 分子',Z],['remain','剩幾個反應物分子',+!!extra],['total','反應後共有幾個分子',Z+(+!!extra)]])
        num('diagramB',id,t+label+'？',v,'',why,[Z,A+B,A,B],before);
      for(const [f,v] of [[a,A],[b,B]])num('diagramB','before',t+'若原先只有兩種反應物，起初有幾個 '+f+' 分子？',v,'',why+'原有量須加回剩餘分子。',[Z,x*scale,y*scale],after);
      const o=[a,b,'兩者均用完'];
      put('diagramB','excess',t+'哪一種反應物有剩餘？',o[extra?extra-1:2],o,why,before);
      const changes=grid(['物質',a,b,p],['減少或增加的分子數','−'+x*scale,'−'+y*scale,'＋'+Z]);
      const ans=[x,y,z].join('：');
      put('diagramB','derive','依表中分子數的變化，按欄位順序寫出最簡係數比。',ans,opts(ans,['1：1：1','1：2：1','2：1：2','1：3：2','1：1：2']),why,changes,true);
    }
  }
  // 題設採約值，反應焓對應所列整條式子，水的狀態分開處理。
  const heats=[
    ['2H2(g)+O2(g)=2H2O(l)',-572],['2H2(g)+O2(g)=2H2O(g)',-484],
    ['C(石墨)+O2(g)=CO2(g)',-394],['2C(石墨)+O2(g)=2CO(g)',-221],
    ['2CO(g)+O2(g)=2CO2(g)',-566],['CH4(g)+2O2(g)=CO2(g)+2H2O(l)',-890],
    ['C2H5OH(l)+3O2(g)=2CO2(g)+3H2O(l)',-1367],['C3H8(g)+5O2(g)=3CO2(g)+4H2O(l)',-2220],
    ['2Mg(s)+O2(g)=2MgO(s)',-1204],['2Ca(s)+O2(g)=2CaO(s)',-1270],
    ['4Al(s)+3O2(g)=2Al2O3(s)',-3352],['2Na(s)+Cl2(g)=2NaCl(s)',-822],
    ['H2(g)+Cl2(g)=2HCl(g)',-185],['N2(g)+3H2(g)=2NH3(g)',-92],
    ['2SO2(g)+O2(g)=2SO3(g)',-198],['CaO(s)+H2O(l)=Ca(OH)2(s)',-65],
    ['CaCO3(s)=CaO(s)+CO2(g)',178],['N2(g)+O2(g)=2NO(g)',181],
    ['C(石墨)+CO2(g)=2CO(g)',173],['2NH3(g)=N2(g)+3H2(g)',92],
    ['2H2O(l)=2H2(g)+O2(g)',572],['2NO2(g)=2NO(g)+O2(g)',114]
  ];
  const signed=(t,h,why)=>put('thermoB',t[0],t[1],h+' kJ',opts(h+' kJ',[-h,h*2,h/2,-2*h].map(x=>x+' kJ')),why,null,true);
  for(const [raw,h] of heats){
    const sides=raw.split('=').map(side=>side.split('+').map(t=>{
      const f=t.replace(/^\d+/,'').replace(/\((s|l|g|石墨)\)$/,'');
      return {f:pretty(f),c:parseInt(t)||1,w:mass(countAtoms(f)),s:pretty(t.replace(/^\d+/,''))};
    }));
    const equation=(scale,rev)=>(rev?[...sides].reverse():sides).map(side=>side.map(r=>(r.c*scale===1?'':r.c*scale)+r.s).join('＋')).join('→');
    const t=equation(1,false)+'，ΔH＝'+h+' kJ。',release=h<0,H=Math.abs(h);
    const why='ΔH＝生成物總焓－反應物總焓，故'+(release?'放熱，生成物總焓較低。':'吸熱，生成物總焓較高。');
    const action=release?'放出':'吸收',s=pick([2,3,4]);
    for(const [id,label,u,v] of [['sign','正反應是吸熱還是放熱反應','放熱','吸熱'],['reverse','逆反應是吸熱還是放熱反應','吸熱','放熱'],['env','定壓下，外界的熱量交換情形為何','從系統吸熱','向系統放熱'],['level','哪一側的總焓較高','反應物','生成物']]){
      put('reactionHeat',id,t+label+'？',release?u:v,[u,v],why+(id==='reverse'?'逆反應的熱效應相反。':''));
    }
    for(const [id,k,rev] of [['flip',1,true],['multiply',s,false],['flipScale',s,true],['half',0.5,false]]){
      const val=k*h*(rev?-1:1);
      signed([id,t+equation(k,rev)+' 的 ΔH 為何？'],val,(rev?'逆反應須變號。':'')+'係數變成原來的 '+k+' 倍，ΔH＝'+val+' kJ。');
    }
    const target=pick([true,false]),ans=equation(s,target);
    put('thermoB','select',t+'哪一式的 ΔH 為 '+(target?-s:s)*h+' kJ？',ans,[ans,equation(s,!target),equation(1,!target)],'係數須乘 '+s+'，方向與原式'+(target?'相反':'相同')+'。');
    const n=pick([0.125,0.25,0.5,0.75,1,1.5,2,3]);
    for(const i of [0,1]){
      const r=pick(sides[i]),verb=i?'生成':'消耗',v=r.c*n,g=v*r.w;
      const explain='每'+verb+' '+r.c+' mol '+r.f+' '+action+' '+H+' kJ，按比例換算。';
      const info='（'+r.f+' 為 '+r.w+' g/mol）';
      num('energyB','massHeat'+i,t+verb+' '+g+' g '+r.f+' 時'+action+'多少熱量？'+info,H*n,' kJ',explain+g+' ÷ '+r.w+' ÷ '+r.c+' × '+H+'＝'+H*n+' kJ。',[H,v*H,H/n]);
      num('energyB','heatMass'+i,t+action+' '+H*n+' kJ 時'+verb+'幾克 '+r.f+'？'+info,g,' g',explain+H*n+' ÷ '+H+' × '+r.c+' × '+r.w+'＝'+g+' g。',[r.w,n*r.w,v]);
      num('energyB','heatMol'+i,t+action+' '+H*n+' kJ 時'+verb+'幾 mol '+r.f+'？',v,' mol',explain,[n,r.c,n/r.c]);
      num('energyB','molHeat'+i,t+verb+' '+v+' mol '+r.f+' 時'+action+'多少熱量？',H*n,' kJ',explain,[H,v*H,H/n]);
    }
  }
  const fuels=[['H₂',286],['CH₄',890],['C₂H₆',1560],['C₃H₈',2220],['C₄H₁₀',2877],['CH₃OH',726],['C₂H₅OH',1367],['CO',283],['C',394]];
  for(const [s,e] of fuels){
    for(const [f,h] of fuels.filter(r=>r[0]!==s)){
      const m=mass(countAtoms(s)),w=mass(countAtoms(f)),table=grid(['燃料','莫耳質量（g/mol）','每莫耳放熱（kJ）'],[s,m,e],[f,w,h]);
      for(const [id,question,v] of [['gram','等質量時，何者放熱較多',e*w>h*m],['mol','等莫耳數時，何者放熱較多',e>h],['need','放出相同熱量時，何者所需質量較少',e*w>h*m]]){
        put('energyB',id,'同條件下完全燃燒，'+question+'？',v?s:f,[s,f],id==='mol'?'直接比較每莫耳放熱量。':'每克放熱量分別為 '+e+'/'+m+' 和 '+h+'/'+w+' kJ。',table,true);
      }
    }
  }
  for(const h of [32,48,60,74,96,122,150,185,213,256]){
    const start=pick([300,350,400]),end=start+(pick([true,false])?h:-h);
    const diagram=grid(['物質','總焓（kJ）'],['反應物',start],['生成物',end]);
    const why='ΔH＝'+end+' − '+start+'＝'+(end-start)+' kJ。';
    for(const rev of [true,false])put('reactionHeat',rev?'backTable':'table','依表計算'+(rev?'逆':'正')+'反應的 ΔH。',(rev?start-end:end-start)+' kJ',[h,-h,start+end,-start-end].map(z=>z+' kJ'),why+(rev?'逆反應須變號。':''),diagram,true);
    num('reactionHeat','final','反應物總焓為 '+start+' kJ，ΔH＝'+(end-start)+' kJ。生成物總焓為何？',end,' kJ',why,[2*start-end,h]);
    num('reactionHeat','initial','生成物總焓為 '+end+' kJ，ΔH＝'+(end-start)+' kJ。反應物總焓為何？',start,' kJ',why,[2*end-start,h]);
  }
  for(const n of [1,2,3,4,5]){
    const t='生成 1 mol 水時，若產物為液態水比水蒸氣多放熱 44 kJ。';
    num('thermoB','phase',t+'生成 '+n+' mol 水時放熱量相差多少？',44*n,' kJ','水蒸氣凝結放熱，差值為 '+n+' × 44 kJ。');
  }
 }
 return {expand,reactions};
})();
