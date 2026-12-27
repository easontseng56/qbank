// 3-3 以結晶後的飽和溶液回推初始組成，式中所有質量都用 g。
window.CalibrationSolubility=(()=>{
  const fmt=x=>String(+x.toFixed(6));
  const frac=(a,b)=>'<mfrac><mrow>'+a+'</mrow><mrow>'+b+'</mrow></mfrac>';
  const expr=s=>(String(s).match(/\d+(?:\.\d+)?|./g)||[]).map(t=>
    t==='x'?'<mi>x</mi>':/^\d/.test(t)?'<mn>'+t+'</mn>':'<mo lspace="0.08em" rspace="0.08em">'+t+'</mo>').join('');
  const names={a:'原有溶質質量',w:'原有水量',t:'原溶液質量',s:'最後的溶解度',p:'飽和溶液的重量百分濃度',
    b:'加入的溶質質量',d:'加入的水量',e:'蒸發的水量',c:'析出的晶體質量',r:'原溫度的溶解度',n:'結晶水數',m:'無水鹽的式量'};
  const unit=k=>k==='s'||k==='r'?' g／100 g 水':k==='p'?'%':k==='n'||k==='m'?'':' g';
  const value=(x,k)=>fmt(x)+unit(k);
  const basis='溶質質量與溶液質量的比值，等於最後飽和溶液的質量分率。';
  // 左側保留「原有量 ± 變化量」，右側固定用每 100 g 水的飽和組成。
  function equation(data){
    const {row,unknown,relation}=data;
    const x=k=>k===unknown?'x':fmt(row[k]);
    let a,t;
    if('p' in row){
      a=expr(x('p'));t=expr(100);
    }else if('t' in row){
      t=expr(x('t'));
      a='a' in row?expr(x('a')):expr(x('t')+'−'+x('w'));
    }else if('r' in row){
      a=expr(x('w')+'×')+frac(expr(x('r')),expr(100));
      t=expr('('+x('w')+'＋')+a+expr(')');
    }else{
      a=expr(x('a'));t=expr('('+x('a')+'＋'+x('w')+')');
    }
    if('b' in row){a+=expr('＋'+x('b'));t+=expr('＋'+x('b'));}
    if('d' in row)t+=expr('＋'+x('d'));
    if('e' in row)t+=expr('−'+x('e'));
    if('c' in row){
      a+=expr('−'+x('c'));t+=expr('−'+x('c'));
      if('n' in row){
        const mass=unknown==='n'?row.m+'＋18x':unknown==='m'?'x＋'+18*row.n:row.m+18*row.n;
        a+=expr('×')+frac(expr(x('m')),expr(mass));
      }
    }
    const right=frac(expr(x('s')),expr(unknown==='s'?'100＋x':100+row.s));
    const compact=('r' in row||'e' in row||'n' in row)&&!relation;
    return '<math display="block" class="'+(compact?'sol33-long':'sol33-short')+'">'+frac(a,t)+'<mo>'+(relation||'=')+'</mo>'+right+'</math>';
  }
  function explain(q){
    const d=q.solution33;
    return '<div class="cal-sol33"><div>'+d.setup+'</div><div class="sol33-math">'+equation(d)+'</div>'+
      (d.note?'<div>'+d.note+'</div>':'')+'<div class="sol33-result"><strong>答案　'+q.answer+'</strong></div></div>';
  }
  function build(pools,ask){
    const {shuffle}=CalibrationDrills.examples(3303);
    const seen=new Set();
    function emit(id,level,question,answer,options,data){
      if(seen.has(question))return;
      seen.add(question);
      const explanation=[data.setup,data.note,'答案為 '+answer+'。'].filter(Boolean).join('');
      ask('saturated',question,answer,explanation,options.map(opt=>[opt,explanation]),basis,'b33Sol:'+id);
      Object.assign(pools.saturated.at(-1),{numeric:true,studyLevel:level,solution33:data,pair:data.family});
    }
    function family(id,level,row,intro,opts={}){
      const {salt,labels={},fixed=[]}=opts;
      const title=k=>labels[k]||names[k];
      const identity=id+JSON.stringify(row);
      for(const key of Object.keys(row)){
        if(fixed.includes(key))continue;
        let lead=intro,note=opts.note||'';
        if(salt){
          const name=key==='m'?'A':salt;
          const hydrate=name+'·'+(key==='n'?'n':row.n)+'H₂O';
          lead='熱溶液中的溶質為 '+name+'，'+(row.e?'蒸發部分水再降溫':'降溫且水不蒸發')+'，只析出 '+hydrate+'，溶液達飽和。'+
            (key==='m'?'':'無水鹽式量 '+row.m+'，')+'H₂O 分子量 18。';
          note=key==='n'||key==='m'?'晶體式量 ＝ 無水鹽式量 ＋ 18 × 結晶水數。':
            '每 '+(row.m+18*row.n)+' g 晶體含 '+row.m+' g 無水鹽。';
          if(row.e)note+='蒸發量只扣在分母。';
        }
        const known=Object.keys(row).filter(k=>k!==key&&k!=='m'&&k!=='n').map(k=>title(k)+' '+value(row[k],k));
        const question=lead+known.join('，')+'。'+(key==='n'?'結晶水數 n 為多少？':title(key)+'為多少'+(key==='p'?'':unit(key))+'？');
        const target=row[key],answer=value(target,key);
        const setup=key==='n'?'設 n ＝ x。':key==='m'?'設 A 的式量為 x。':
          key==='s'||key==='r'?'設'+(key==='r'?'原溫度下':'最後')+'每 100 g 水可溶解 x g 溶質。':
          '設'+title(key)+'為 x'+unit(key)+'。';
        const wrong=key==='n'?[1,2,3,4,5,6,7,8,10]:[target/2,target*2,target*1.5,target*0.8,target*0.75,target*1.25];
        if(key==='c'&&salt)wrong.push(target*row.m/(row.m+18*row.n));
        if(key==='e'&&salt)wrong.push(target+row.c*18*row.n/(row.m+18*row.n));
        const choices=[...new Set(shuffle(wrong).filter(y=>y>0&&(key!=='p'||y<100)).map(y=>value(y,key)))].filter(s=>s!==answer).slice(0,3);
        emit(id+':'+key,level,question,answer,choices,{row,unknown:key,setup,note,family:identity});
      }
    }
    const labels={s:'溶解度',a:'溶質質量',w:'水的質量',t:'飽和溶液質量'};
    for(const s of [10,20,30,40,50])for(const w of [50,100,150,200]){
      const a=s*w/100,t=a+w;
      family('飽和組成',1,{a,w,s},'定溫下，某固體的水溶液恰好飽和。',{labels});
      family('溶液與溶質',1,{a,t,s},'某飽和水溶液中，',{labels});
      family('溶液與水',1,{w,t,s},'某飽和水溶液中，',{labels});
      for(const extra of [-2,0,2]){
        const states=['未飽和，固體全溶','恰好飽和，沒有固體剩餘','飽和，有固體剩餘'];
        const relation=extra<0?'&lt;':extra>0?'&gt;':'=';
        emit('飽和判斷',1,'定溫下，溶解度為 '+value(s,'s')+'。將 '+(a+extra)+' g 固體加入 '+w+' g 水，達平衡後的情形為何？',
          states[1+extra/2],states.concat('未飽和，有固體剩餘'),{row:{a:a+extra,w,s},relation,setup:'假設固體全溶，與飽和時的比例比較。',note:'此水量最多溶解 '+a+' g 固體。'});
      }
      for(const delta of [5,10,15]){
        if(delta<a)family('加溶質',1,{a:a-delta,w,b:delta,s},'在未飽和溶液中加入同種溶質，恰好全溶並達飽和。');
        family('降溫',1,{a:a+delta,w,c:delta,s},'熱溶液降溫後析出無水晶體，溶液飽和，水未蒸發。');
        family('加水',1,{a,w:w-delta,d:delta,s},'固體與水混合後仍有固體剩餘。再加水使固體恰好全溶，溶液達飽和。',{labels:{a:'原投入的固體總質量'}});
        const e=delta*2;
        family('蒸發至飽和',2,{a,w:w+e,e,s},'定溫蒸發部分水，溶液剛好飽和，尚未析晶。',{note:'蒸發的水只扣在分母。'});
        const c=e*s/100;
        family('定溫蒸發',2,{a:a+c,w:w+e,e,c,s},'蒸發部分水後析出無水晶體，溶液飽和。',{note:'蒸發只減少水量，析晶同時減少溶質和溶液質量。'});
        family('蒸發降溫',2,{a:a+delta+5,w:w+e,e,c:delta+5,s},'熱溶液蒸發部分水再降溫，析出無水晶體，溶液飽和。',{note:'蒸發的水只扣在分母。'});
        family('兩溫度',2,{r:s+delta,w,c:delta*w/100,s},'飽和溶液降溫後析出無水晶體，水未蒸發。',{note:'原溶質質量 ＝ 原有水量 × 原溶解度 ÷ 100。'});
      }
    }
    for(const s of [25,60,100,150,300,400]){
      family('重量百分濃度',1,{p:100*s/(100+s),s},'某飽和水溶液中，',{labels,note:'以 100 g 飽和溶液為基準。'});
    }
    // 先取溶液中剩餘的水與鹽，再加回晶體中兩者的質量。蒸發量只加回水。
    for(const [salt,m,n,s] of [['CuSO₄',160,5,20],['MgSO₄',120,7,30],['Na₂CO₃',106,10,20]]){
      for(const water of [50,80,100,150])for(const count of [0.05,0.1,0.15])for(const e of [0,10,20]){
        const a=water*s/100+count*m,w=water+count*18*n+e,c=count*(m+18*n);
        if(a/w>0.45)continue;
        const row={a,w,...(e?{e}:{}),c,s,m,n};
        family(e?'蒸發與水合晶體':'水合晶體',2,row,'',{salt});
      }
    }
  }
  return {build,explain};
})();
