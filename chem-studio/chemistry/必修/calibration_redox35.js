// 必修 3-5。題目、可選答案與短解共用物質、事件和反應資料。
window.CalibrationRedox35=(()=>{
  const sign=n=>n>0?'+'+n:String(n).replace('-','−');
  const sub=n=>n===1?'':'₀₁₂₃₄₅₆₇₈₉'[n];
  const names=['甲','乙','丙','丁','戊'];
  const shuffle=a=>calibrationShuffle([...a]), take=(a,n)=>shuffle(a).slice(0,n);
  const perms=a=>a.length?a.flatMap(x=>perms(a.filter(y=>y!==x)).map(p=>[x,...p])):[[]];
  const total='氧化數總和等於粒子電荷。',rule='氧化數上升為氧化，下降為還原。';
  function build(pools,ask){
    function put(k,l,id,q,a,opts,why,calc=false,diagram){
      k='b35'+k;
      const wrong=[...new Set(opts.map(String))].filter(x=>x!==String(a));
      if(wrong.length<3)throw Error('選項不足 '+q+' '+wrong);
      const [basis,...steps]=why.split('|'),text=[basis,...steps].join(' ');
      ask(k,q,String(a),text,wrong.map(x=>[x,text]),basis,k+':'+id);
      const row=pools[k].at(-1);
      Object.assign(row,{studyLevel:l,numeric:calc,solution32:{rule:basis,steps}});
      if(diagram)row.diagram=diagram;
    }
    oxidation(put,!!pools.b35Compare);reactions(put);applications(put);metals(put);
  }
  function oxidation(put,elective){
    const facts=window.CALIBRATION_OXIDATION_FACTS.filter(r=>!['OF2','O2F2'].includes(r.formula)).map(({formula,element,count,known,charge,rule})=>{
      const [body,ion='']=formula.split(' ');
      const f=body.replace(/\d/g,n=>'₀₁₂₃₄₅₆₇₈₉'[n])+ion.replace(/./g,c=>c==='+'?'⁺':c==='-'?'⁻':'⁰¹²³⁴⁵⁶⁷⁸⁹'[c]);
      const n=(charge-known)/count;
      return {f,e:element,n,l:charge||['NaH','CaH2','H2O2'].includes(body)?2:1,why:rule+'。|'+(count===1?'':count)+'x '+(known<0?'−':'＋')+' '+Math.abs(known)+' ＝ '+sign(charge)+'，x ＝ '+sign(n)+'。'};
    });
    for(const f of ['H₂','O₂','N₂','Cl₂','Fe','Cu','S₈','P₄'])facts.push({f,e:f.replace(/[₂₈₄]/g,''),n:0,l:1,why:'單質中元素的氧化數為 0。'});
    for(const [e,n,f] of [['Na',1,'Na⁺'],['Ag',1,'Ag⁺'],['Mg',2,'Mg²⁺'],['Fe',3,'Fe³⁺'],['Cl',-1,'Cl⁻'],['S',-2,'S²⁻'],['Cu',2,'Cu²⁺']])
      facts.push({e,n,f,l:1,why:'單原子離子的氧化數等於其電荷。'});
    const label=r=>r.f+' 中的 '+r.e,show=r=>label(r)+' 為 '+sign(r.n);
    
    for(const r of facts){
      put('Number',r.l,'求氧化數',label(r)+' 的氧化數為何？',sign(r.n),[r.n-1,r.n+1,-r.n,0,1,2,-1,-2].filter(n=>n>=-4&&n<=7).map(sign),r.why,true);
      if(!elective)continue; // 保留選修共用題庫原本的抽題順序。
      for(const l of [1,2]){
        const pool=facts.filter(x=>x.l<=l&&x.n!==r.n),same=facts.filter(x=>x.l<=l&&x.n===r.n&&x!==r);
        if(l!==r.l)continue;
        put('Number',l,'選粒子','下列指定元素中，何者的氧化數為 '+sign(r.n)+'？',label(r),pool.map(label),show(r)+'。|'+r.why);
        for(const s of take(same,3))put('Compare',l,'相同','何者的氧化數與'+label(r)+'相同？',label(s),pool.map(label),show(r)+'。|'+show(s)+'。');
        for(let j=0;j<4;j++){
          const a=[r];
          for(const s of shuffle(pool))if(!a.some(x=>x.n===s.n)&&a.length<4)a.push(s);
          a.sort((x,y)=>y.n-x.n);
          const desc=a.map(show).join('，')+'。';
          const high=j%2===0;
          put('Compare',l,high?'最高':'最低','下列指定元素中，何者的氧化數最'+(high?'高':'低')+'？',label(a[high?0:3]),a.map(label),desc);
          if(l===2){
            const set=take(a,3),seq=names.slice(0,3),sep=high?'＞':'＜';
            const order=seq.slice().sort((x,y)=>(high?1:-1)*(set[seq.indexOf(y)].n-set[seq.indexOf(x)].n));
            put('Compare',2,'排序',set.map((x,i)=>seq[i]+'為'+label(x)).join('，')+'。氧化數由'+(high?'大到小':'小到大')+'如何排列？',order.join(sep),perms(seq).map(p=>p.join(sep)),set.map((x,i)=>seq[i]+'為 '+sign(x.n)).join('，')+'。');
          }
        }
      }
      for(const s of facts.filter(x=>x.e===r.e&&x.n!==r.n)){
        const d=Math.abs(r.n-s.n);
        put('Compare',2,'差值',r.f+' 與 '+s.f+' 中，'+r.e+' 的氧化數相差多少？',d,[1,2,3,4,5,6,7,8],show(r)+'，'+show(s)+'。|兩者相差 '+d+'。',true);
        const other=facts.filter(x=>x.e===r.e&&x.n!==s.n&&x!==r);
        if(other.length>=3)put('Compare',2,'逆推','哪種粒子中 '+r.e+' 的氧化數比 '+r.f+' 中的 '+r.e+(s.n>r.n?' 高 ':' 低 ')+d+'？',s.f,other.map(x=>x.f),show(r)+'。|'+sign(r.n)+(s.n>r.n?' ＋ ':' − ')+d+' ＝ '+sign(s.n)+'。',true);
      }
    }
    for(const [a,b,n] of [[1,1,2],[1,2,4],[1,3,6],[2,1,1],[2,3,3],[2,5,5],[2,7,7]]){
      const eq=a+' × (+'+n+') ＋ x × (−2) ＝ 0';
      put('Number',2,'下標','氧化物 X'+sub(a)+'Oₓ 中，X 為 +'+n+'，O 為 −2。求 x。',b,[1,2,3,4,5,6,7],total+'|'+eq,true);
      put('Number',2,'化學式','X 的氧化數為 +'+n+'，O 為 −2。氧化物的最簡式為何？','X'+sub(a)+'O'+sub(b),['X₂O','XO','X₂O₃','XO₂','X₂O₅','XO₃','X₂O₇'],total+'|X 與 O 的最簡個數比為 '+a+'：'+b+'。',true);
    }
    for(const [a,b,n] of [[1,2,3],[1,3,4],[1,3,5],[1,4,5],[1,4,6],[1,4,7],[2,7,6],[1,1,1]]){
      const charge=a*n-2*b;
      put('Number',2,'電荷','某離子含 '+a+' 個 X 與 '+b+' 個 O。X 為 +'+n+'，O 為 −2，離子電荷為何？',sign(charge),['−1','−2','−3','+1','+2'],total+'|'+a+' × (+'+n+') ＋ '+b+' × (−2) ＝ '+sign(charge),true);
    }
    for(const [f,e,n,w] of [['Fe₃O₄','Fe','+8/3','3x − 8 ＝ 0'],['C₂H₅OH','C','−2','2x ＋ 6 − 2 ＝ 0'],['C₃H₈','C','−8/3','3x ＋ 8 ＝ 0'],['C₆H₁₂O₆','C','0','6x ＋ 12 − 12 ＝ 0']])
      put('Number',2,'平均',f+' 中 '+e+' 的平均氧化數為何？',n,['+8/3','−8/3','+2','−2','0','+3'],total+'|'+w,true);
  }
  // 中文情境僅描述所問的變化，將常見的相似現象分開。
  const lifeYes=[
    ['蘋果切面逐漸變褐','多酚被氧化'],['鐵釘在潮濕空氣中生鏽','鐵被氧化'],['銀飾在空氣中硫化變黑','銀由 0 變為 +1'],['銅器表面生成銅綠','銅由 0 變為 +2'],
    ['木炭燃燒','碳被氧化'],['瓦斯燃燒','燃料中的碳被氧化'],['細胞進行有氧呼吸','葡萄糖被氧化'],['綠色植物行光合作用','二氧化碳中的碳被還原'],
    ['油脂接觸空氣後產生油耗味','油脂被氧化'],['漂白水使色素褪色','色素被氧化'],['雙氧水分解放出氧氣','部分氧由 −1 變為 0'],['鎂帶在空氣中燃燒','鎂由 0 變為 +2'],
    ['鋅與稀鹽酸反應放出氫氣','鋅被氧化'],['鐵粉暖暖包發熱','鐵被氧化'],['乾電池放電','電極發生氧化與還原'],['食品脫氧包中的鐵粉吸收氧氣','鐵被氧化'],
    ['鐵釘在硫酸銅溶液中析出銅','銅離子被還原'],['電解水產生氫氣和氧氣','氫與氧的氧化數皆改變'],['金屬表面電鍍銀','銀離子被還原'],['高爐用一氧化碳煉鐵','鐵離子被還原'],
    ['酒精燃燒','碳被氧化'],['銅片在空氣中加熱變黑','銅被氧化'],['氫氣和氧氣反應生成水','氫被氧化'],['鍍鋅鐵皮上的鋅層腐蝕','鋅被氧化']
  ];
  const lifeNo=[
    ['酸雨中的酸溶蝕大理石','碳酸鈣與酸反應，碳仍為 +4'],['白醋與小蘇打混合冒泡','碳酸氫根中的碳仍為 +4'],['石灰水通入少量二氧化碳變混濁','生成碳酸鈣沉澱'],['鹽酸與氫氧化鈉中和','酸鹼中和'],
    ['碳酸鈣受熱分解','碳仍為 +4'],['小蘇打受熱分解','碳仍為 +4'],['食鹽溶於水','離子分散於水中'],['蔗糖溶於水','蔗糖分子未改變'],
    ['海水蒸發析出食鹽','蒸發結晶'],['水結冰','只改變狀態'],['碘受熱昇華','碘仍為單質'],['硝酸銀與食鹽水混合產生白色沉澱','銀仍為 +1'],
    ['含氫氧化鎂的胃藥中和胃酸','酸鹼中和'],['生石灰加水生成熟石灰','鈣仍為 +2'],['二氧化碳與水反應形成碳酸','碳仍為 +4'],['乾冰昇華','只改變狀態'],
    ['食醋溶解除去碳酸鈣水垢','碳酸鈣與酸反應'],['水蒸氣凝結成露珠','只改變狀態'],['打開汽水瓶冒出二氧化碳','溶解的氣體逸出'],['氯化鈣溶於水放熱','鈣仍為 +2'],
    ['硫酸鈉與氯化鋇溶液混合生成沉澱','生成硫酸鋇'],['硫酸銅溶液蒸發析出藍色晶體','銅仍為 +2'],['碳酸鈉與鹽酸反應放出氣體','碳仍為 +4'],['蠟燭受熱熔化','只改變狀態']
  ];
  function reactions(put){
    // 反應式、氧化劑、還原劑、還原產物、氧化產物，以及兩個元素的前後氧化數。
    const rows=[
      ['CuO ＋ H₂ → Cu ＋ H₂O','CuO','H₂','Cu','H₂O','Cu',2,0,'H',0,1,'氫氣與氧化銅反應生成銅和水'],
      ['Fe₂O₃ ＋ 3CO → 2Fe ＋ 3CO₂','Fe₂O₃','CO','Fe','CO₂','Fe',3,0,'C',2,4,'一氧化碳與氧化鐵反應生成鐵和二氧化碳'],
      ['2Al ＋ Fe₂O₃ → Al₂O₃ ＋ 2Fe','Fe₂O₃','Al','Fe','Al₂O₃','Fe',3,0,'Al',0,3,'鋁粉與氧化鐵反應生成鐵和氧化鋁'],
      ['2CuO ＋ C → 2Cu ＋ CO₂','CuO','C','Cu','CO₂','Cu',2,0,'C',0,4,'碳與氧化銅反應生成銅和二氧化碳'],
      ['Cl₂ ＋ 2Br⁻ → 2Cl⁻ ＋ Br₂','Cl₂','Br⁻','Cl⁻','Br₂','Cl',0,-1,'Br',-1,0],
      ['Br₂ ＋ 2I⁻ → 2Br⁻ ＋ I₂','Br₂','I⁻','Br⁻','I₂','Br',0,-1,'I',-1,0],
      ['2Fe³⁺ ＋ 2I⁻ → 2Fe²⁺ ＋ I₂','Fe³⁺','I⁻','Fe²⁺','I₂','Fe',3,2,'I',-1,0],
      ['2Mg ＋ CO₂ → 2MgO ＋ C','CO₂','Mg','C','MgO','C',4,0,'Mg',0,2,'鎂在二氧化碳中燃燒生成氧化鎂和碳'],
      ['CuO ＋ CO → Cu ＋ CO₂','CuO','CO','Cu','CO₂','Cu',2,0,'C',2,4,'氧化銅與一氧化碳反應生成銅和二氧化碳']
    ];
    const m=['Mg','Zn','Fe','Cu'];
    for(const [i,a] of m.entries()){
      for(const b of m.slice(i+1))rows.push([a+' ＋ '+b+'²⁺ → '+a+'²⁺ ＋ '+b,b+'²⁺',a,b,a+'²⁺',b,2,0,a,0,2]);
      if(a!=='Fe')rows.push([a+' ＋ 2Ag⁺ → '+a+'²⁺ ＋ 2Ag','Ag⁺',a,'Ag',a+'²⁺','Ag',1,0,a,0,2]);
      if(a!=='Cu')rows.push([a+' ＋ 2H⁺ → '+a+'²⁺ ＋ H₂','H⁺',a,'H₂',a+'²⁺','H',1,0,a,0,2]);
    }
    const yes=[],no=[
      ['HCl ＋ NaOH → NaCl ＋ H₂O','酸鹼中和'],['Ag⁺ ＋ Cl⁻ → AgCl','銀仍為 +1'],['CaCO₃ → CaO ＋ CO₂','碳仍為 +4'],['2NaHCO₃ → Na₂CO₃ ＋ CO₂ ＋ H₂O','碳仍為 +4'],
      ['CaO ＋ H₂O → Ca(OH)₂','鈣仍為 +2'],['CO₂ ＋ H₂O → H₂CO₃','碳仍為 +4'],['Ba²⁺ ＋ SO₄²⁻ → BaSO₄','生成沉澱'],['CaCO₃ ＋ 2H⁺ → Ca²⁺ ＋ CO₂ ＋ H₂O','碳仍為 +4'],
      ['Ca(OH)₂ ＋ CO₂ → CaCO₃ ＋ H₂O','碳仍為 +4'],['H⁺ ＋ OH⁻ → H₂O','酸鹼中和'],['Cu²⁺ ＋ 2OH⁻ → Cu(OH)₂','銅仍為 +2'],['SO₃ ＋ H₂O → H₂SO₄','硫仍為 +6']
    ];
    const describe=(e,x,y)=>e+'：'+sign(x)+' → '+sign(y);
    const roles=['氧化劑','還原劑','還原產物','氧化產物'];
    for(const [eq,o,r,p,q,a,b,c,d,e,f,words] of rows){
      const down=describe(a,b,c),up=describe(d,e,f),why=down+'，'+up+'。',opts=[o,r,p,q];
      yes.push([eq,why.slice(0,-1)]);
      for(const stem of [eq,words].filter(Boolean)){
        const start=stem+'。';
        for(const [i,x] of opts.entries()){
          const reduction=i%2===0,reason=(reduction?down:up)+'。|'+(reduction?o+' 被還原成 '+p:r+' 被氧化成 '+q)+'。';
          put('Agent',i<2?1:2,'角色'+i,start+roles[i]+'為何？',x,opts,reason);
          put('Agent',i<2?1:2,'反問'+i,start+x+' 的角色為何？',roles[i],roles,reason);
          if(i>=2)put('Agent',2,'產物逆推',start+'生成 '+x+' 的'+(reduction?'氧化劑':'還原劑')+'為何？',opts[i-2],opts,reason);
        }
        for(const [el,x,y,src,dest] of [[a,b,c,o,p],[d,e,f,r,q]]){
          const loss=y>x,act=loss?'失去':'得到',dir=loss?'氧化':'還原',n=Math.abs(y-x);
          const w=describe(el,x,y)+'。|每個 '+el+' 原子'+act+' '+n+' 個電子，被'+dir+'。';
          put('Change',1,'反問'+dir,start+'哪個反應物被'+dir+'？',src,opts,w);
          put('Change',1,'判斷',start+src+' 中的 '+el+' 如何變化？',act+'電子，被'+dir,['得到電子，被氧化','失去電子，被氧化','得到電子，被還原','失去電子，被還原'],w);
          put('Change',2,'變化量',start+src+' 轉變為 '+dest+' 時，每個 '+el+' 原子'+act+'幾個電子？',n,[1,2,3,4,5,6],w,true);
        }
      }
    }
    for(const [from,to,x,y] of [['Fe²⁺','Fe³⁺',2,3],['Cu','Cu²⁺',0,2],['Al','Al³⁺',0,3],['Zn','Zn²⁺',0,2],['Ag','Ag⁺',0,1],['Mg','Mg²⁺',0,2]]){
      for(const rev of [false,true]){
        const [a,b,n,m]=rev?[to,from,y,x]:[from,to,x,y],act=rev?'得到':'失去',v=y-x;
        const reason=sign(n)+' → '+sign(m)+'，'+act+' '+v+' 個電子。';
        put('Change',1,'粒子',a+' → '+b+'，每個粒子如何變化？',act+' '+v+' 個電子',['得到','失去'].flatMap(t=>[1,2,3].map(z=>t+' '+z+' 個電子')),reason);
        for(const start of [true,false]){
          const given=start?'原氧化數為 '+sign(n):'最後氧化數為 '+sign(m);
          put('Change',2,start?'終值':'初值','某原子'+act+' '+v+' 個電子，'+given+'。求'+(start?'最後':'原來')+'的氧化數。',sign(start?m:n),[-3,-2,-1,0,1,2,3,4,5].map(sign),rule+'|'+sign(n)+(rev?' − ':' ＋ ')+v+' ＝ '+sign(m),true);
        }
      }
    }
    const oxygen=[['Cu','CuO'],['Fe','Fe₂O₃'],['CO','CO₂'],['Mg','MgO'],['H₂','H₂O'],['C','CO₂']];
    for(const rev of [true,false]){
      const path=([a,b])=>rev?b+' → '+a:a+' → '+b;
      for(const pair of oxygen)put('Change',1,'得失氧','依氧的得失，何者發生'+(rev?'還原':'氧化')+'？',path(pair),oxygen.map(([a,b])=>path([b,a])),path(pair)+(rev?'，失去氧。':'，得到氧。'));
    }
    const self=[['2H₂O₂ → 2H₂O ＋ O₂','O 由 −1 分別變為 −2 和 0','H₂O₂'],['Cl₂ ＋ 2NaOH → NaCl ＋ NaClO ＋ H₂O','Cl 由 0 分別變為 −1 和 +1','Cl₂'],['2NO₂ ＋ H₂O → HNO₃ ＋ HNO₂','N 由 +4 分別變為 +5 和 +3','NO₂']];
    for(const [eq,why,f] of self){
      put('Kind',2,'自身','下列何者有同一元素從相同氧化數同時升高與降低？',eq,yes.map(x=>x[0]),why+'。');
      put('Agent',2,'雙重角色',eq+'。'+f+' 在此反應中扮演何種角色？','兼為氧化劑與還原劑',['只作氧化劑','只作還原劑','催化劑'],why+'。|同時發生氧化與還原。');
    }
    yes.push(...self,['2KClO₃ → 2KCl ＋ 3O₂','Cl 由 +5 降至 −1，O 由 −2 升至 0'],['2Mg ＋ O₂ → 2MgO','Mg 由 0 升至 +2'],['C ＋ O₂ → CO₂','C 由 0 升至 +4'],['2H₂ ＋ O₂ → 2H₂O','H 由 0 升至 +1']);
    for(const [tag,Y,N] of [['生活',lifeYes,lifeNo],['方程式',yes,no],['混合',lifeYes.concat(yes),lifeNo.concat(no)]]){
      for(const positive of [true,false]){
        const [right,wrong]=positive?[Y,N]:[N,Y],verb=positive?'屬於':'不屬於';
        for(const [a,w] of right){
          const distract=tag==='混合'?take(wrong.filter(x=>x[0].includes('→')!==a.includes('→')),2).concat(take(wrong.filter(x=>x[0].includes('→')===a.includes('→')),1)):wrong;
          put('Kind',tag==='混合'?2:1,tag+verb,'下列何者'+verb+'氧化還原反應？',a,distract.map(x=>x[0]),a+'。|'+w+(positive?'，氧化數改變。':'，各元素氧化數不變。'));
        }
        if(tag==='生活')for(let j=0;j<16;j++){
          const [a,b,c,d]=take(right,4),[f,g,h,k]=take(wrong,4);
          const pair=(x,y)=>shuffle([x[0],y[0]]).join('、');
          put('Kind',2,'配對'+verb,'何組現象皆'+verb+'氧化還原反應？',pair(a,b),[pair(c,f),pair(d,g),pair(h,k)],a[0]+'：'+a[1]+'。|'+b[0]+'：'+b[1]+'。');
        }
        for(let i=0;i<24;i++){
          const count=i%4+1;
          const pickMix=(arr,k)=>tag!=='混合'||k<2?take(arr,k):[...take(arr.filter(x=>x[0].includes('→')),1),...take(arr.filter(x=>!x[0].includes('→')),k-1)];
          const group=shuffle([...pickMix(right,count),...pickMix(wrong,5-count)]);
          const correct=group.flatMap((x,j)=>right.includes(x)?[names[j]]:[]);
          const desc='<br>'+group.map(([x],j)=>names[j]+'、'+x).join('<br>');
          const why='看元素的氧化數有沒有改變。|'+group.map((x,j)=>names[j]+'：'+x[1]+'。').join('|');
          const countMode=i%3===0;
          const combos=Array.from({length:31},(_,k)=>names.filter((_,j)=>(k+1)&(1<<j))).filter(x=>x.length===count).map(x=>x.join('、'));
          put('Kind',2,tag+(countMode?'計數':'組合')+verb,'下列'+(countMode?'有幾項':'哪些項目')+verb+'氧化還原反應？'+desc,countMode?count+' 項':correct.join('、'),countMode?[1,2,3,4].map(x=>x+' 項'):combos,why+'|'+correct.join('、')+verb+'氧化還原反應。');
        }
      }
    }
  }
  // 角色依用途判定，不能只看物質名稱。
  const oxidants=[
    ['次氯酸鈉','含氯漂白水使衣物色素褪色','色素被氧化'],
    ['過氧化氫','雙氧水漂白紙漿','紙漿中的色素被氧化'],
    ['臭氧','臭氧處理飲用水','氧化微生物的成分'],
    ['氯氣','自來水加氯消毒','產生的次氯酸能氧化微生物的成分'],
    ['氧氣','氧氣助燃使木炭生成二氧化碳','碳被氧化'],
    ['氧氣','食品脫氧包中的氧氣與鐵粉反應','鐵粉被氧化'],
    ['氧氣','暖暖包中使鐵粉生鏽的氣體','鐵粉被氧化'],
    ['過錳酸鉀','過錳酸鉀去除水中的還原性污染物','污染物被氧化'],
    ['氧化鐵','高爐中氧化鐵與一氧化碳反應','鐵由 +3 降為 0'],
    ['氧化銅','氧化銅與氫氣反應製銅','銅由 +2 降為 0'],
    ['氧化鐵','鋁熱焊接中提供鐵的氧化物','鐵由 +3 降為 0'],
    ['銅離子','電鍍銅時在鍍件上析出銅的離子','Cu²⁺ 得到電子變成銅'],
    ['銀離子','電鍍銀時在鍍件上析出銀的離子','Ag⁺ 得到電子變成銀'],
    ['過氧化氫','過氧化氫使髮色變淡','頭髮中的色素被氧化'],
    ['氧氣','細胞有氧呼吸中生成水的氧氣','氧由 0 降為 −2']
  ];
  const reductants=[
    ['維生素 C','用維生素 C 延緩蘋果切面褐變','維生素 C 優先被氧化'],
    ['維生素 E','維生素 E 延緩油脂氧化','維生素 E 優先被氧化'],
    ['鐵粉','食品脫氧包中的鐵粉消耗氧氣','鐵粉被氧化'],
    ['鐵粉','鐵粉暖暖包中被消耗的金屬','鐵粉被氧化並放熱'],
    ['亞硫酸鈉','亞硫酸鈉作為抗氧化劑','亞硫酸根被氧化'],
    ['二氧化硫','用二氧化硫還原漂白羊毛','二氧化硫使色素被還原'],
    ['一氧化碳','高爐中將氧化鐵還原成鐵的含碳氣體','碳由 +2 升為 +4'],
    ['氫氣','氫氣與氧化銅反應製銅','氫由 0 升為 +1'],
    ['鋁粉','鋁熱焊接中與氧化鐵反應的金屬粉末','鋁由 0 升為 +3'],
    ['鋅','鍍鋅鐵皮刮傷時優先腐蝕的鍍層金屬','鋅比鐵容易失去電子'],
    ['鎂','以鎂塊保護地下鐵管','鎂先失去電子，減少鐵的腐蝕'],
    ['鋅','船身加裝鋅塊防鏽','鋅先失去電子，保護鐵製船身'],
    ['碳','用木炭將氧化銅還原成銅','碳被氧化成二氧化碳'],
    ['氫氣','氫燃料電池中消耗的氫氣','氫由 0 升為 +1'],
    ['葡萄糖','有氧呼吸消耗的葡萄糖','葡萄糖被氧化成二氧化碳和水']
  ];
  function applications(put){
    const all=[...oxidants,...reductants],role=x=>oxidants.includes(x)?'氧化劑':'還原劑';
    const label=x=>x[1]+'（'+x[0]+'）';
    const action=['得到電子，被還原','失去電子，被氧化','得到電子，被氧化','失去電子，被還原'];
    for(const x of all){
      const [s,use,w]=x,ox=oxidants.includes(x),r=role(x),other=ox?reductants:oxidants;
      const why=w+'。|'+s+' 在此作為'+r+'。';
      put('Use',1,'角色',use+'。其中的'+s+'扮演何種角色？',r,['氧化劑','還原劑','催化劑','中和劑'],why);
      put('Use',1,'找應用','下列情境中，括號內的物質何者作為'+r+'？',label(x),other.map(label),why);
      put('Use',2,'電子方向',use+'。其中的'+s+'整體如何變化？',action[ox?0:1],action,why+'|'+r+(ox?'得到電子。':'失去電子。'));
      for(const same of [true,false]){
        const pool=all.filter(y=>y[0]!==s&&y[1]!==use);
        const good=pool.filter(y=>(role(y)===r)===same);
        for(const y of take(good,2))put('Use',2,same?'相同':'相反',use+'。哪項括號內的物質與'+s+'的角色'+(same?'相同':'相反')+'？',label(y),pool.filter(z=>!good.includes(z)).map(label),why+'|'+y[2]+'，'+y[0]+'為'+role(y)+'。');
      }
    }
    // 反問用途時，各選項分別指向不同線索，避免同種物質有多種合法用途。
    const pairs=[
      ['鐵粉','食品脫氧包中會生鏽的金屬粉末'],['鋅','鍍鋅鐵皮刮傷時優先腐蝕的鍍層金屬'],['一氧化碳','高爐煉鐵用的還原性碳氧化物'],
      ['次氯酸鈉','家用含氯漂白水中常見的鈉鹽'],['過氧化氫','雙氧水中能漂白紙漿的溶質'],['臭氧','可用於水處理、分子由三個氧原子組成的氣體'],
      ['鋁粉','鋁熱反應中使氧化鐵還原的金屬粉末'],['二氧化硫','可還原漂白的硫氧化物'],['維生素 C','能延緩水果褐變的水溶性維生素'],
      ['維生素 E','能延緩油脂氧化的脂溶性維生素'],['氧氣','空氣中供鐵粉暖暖包反應的主要助燃氣體'],['氫氣','將氧化銅還原成銅並生成水的單質氣體']
    ];
    for(const [s,u] of pairs){
      const why=u+'是'+s+'。';
      put('Use',1,'用途找物質',u+'為何？',s,pairs.map(x=>x[0]),why);
      put('Use',1,'物質找用途','哪個敘述符合'+s+'？',u,pairs.map(x=>x[1]),why);
    }
    const bleach=['次氯酸鈉','過氧化氫','二氧化硫','亞硫酸鈉'];
    for(const a of bleach)for(const b of bleach.filter(x=>x!==a)){
      const how=x=>bleach.indexOf(x)<2?'氧化':'還原';
      put('Use',2,'漂白',a+'與'+b+'使色素褪色，漂白原理依序為何？',how(a)+'、'+how(b),['氧化、氧化','氧化、還原','還原、氧化','還原、還原'],a+'使色素被'+how(a)+'。|'+b+'使色素被'+how(b)+'。');
    }
  }
  function metals(put){
    const rank=['Mg','Al','Zn','Fe','H','Cu','Ag','Au'],active=rank.slice(0,4),inactive=rank.slice(5);
    const metals=active.concat(inactive);
    for(const m of metals){
      const yes=active.includes(m);
      put('Metal',1,'鹽酸','去除氧化膜後，何者'+(yes?'能':'不能')+'與稀鹽酸反應放出氫氣？',m,yes?inactive:active,m+' 的活性比氫'+(yes?'高':'低')+'。');
      for(let j=0;j<6;j++){
        const set=[m,...take(metals.filter(x=>x!==m),3)].sort((x,y)=>rank.indexOf(x)-rank.indexOf(y));
        put('Metal',1,'極值','下列金屬中何者活性最'+(j%2?'大':'小')+'？',set[j%2?0:3],set,'活性由大到小為 '+set.join(' ＞ ')+'。');
      }
    }
    const series=['Mg','Zn','Fe','Cu','Ag'],ions=['Mg²⁺','Zn²⁺','Fe²⁺','Cu²⁺','Ag⁺'];
    for(const j of [1,2,3]){
      const a=series[j],ion=ions[j];
      const before=series.slice(0,j),after=series.slice(j+1);
      for(const yes of [true,false]){
        const ask=yes?'能':'不能',good=yes?before:after,bad=yes?after:before;
        if(!yes&&j===1)continue;
        for(const x of good){
          const why='活性較大的金屬可置換出活性較小的金屬。|'+(yes?x+' ＞ '+a:a+' ＞ '+x)+'。';
          const choices=yes?[...bad,'Au','Pt']:[...bad,'Al'];
          put('Metal',1,'金屬'+ask,'哪種金屬'+ask+'從含 '+ion+' 的水溶液中置換出 '+a+'？',x,choices,why);
        }
      }
    }
    for(const i of [0,1,2,3,4]){
      const a=series[i],other=ions.filter((_,j)=>j!==i);
      if(i===1||i===3){
        const j=i===1?0:4,can=i===3;
        put('Metal',1,'選溶液',a+' 放入下列哪種離子的水溶液中，'+(can?'能':'不能')+'置換出對應金屬？',ions[j],other,'活性順序為 '+series.join(' ＞ ')+'。');
      }
    }
    const masses={Zn:65,Fe:56,Cu:64,Mg:24,Ag:108};
    for(const [i,j] of [[0,1],[0,2],[0,3],[1,2],[1,3],[2,3],[3,4],[1,4]]){
      const a=series[i],b=series[j],k=j===4?2:1,delta=k*masses[b]-masses[a];
      const eq=a+' ＋ '+(k===2?'2':'')+ions[j]+' → '+ions[i]+' ＋ '+(k===2?'2':'')+b;
      const stem='將 '+a+' 片放入含 '+ions[j]+' 的水溶液，析出的金屬全部附著，無其他反應。';
      const hint='（原子量 '+a+'＝'+masses[a]+'，'+b+'＝'+masses[b]+'）';
      const w=eq+'。|每溶解 '+masses[a]+' g '+a+'，析出 '+k*masses[b]+' g '+b+'。';
      put('Metal',2,'增減',stem+'金屬片質量如何變化？'+hint,delta>0?'增加':'減少',['增加','減少','不變','資料不足'],w);
      for(const z of [.01,.05,.1]){
        const g=n=>+n.toFixed(3)+' g',d=Math.abs(delta)*z;
        for(const inv of [false,true])put('Metal',2,inv?'溶解量':'質量差',stem+(inv?'金屬片質量'+(delta>0?'增加':'減少')+g(d)+'，溶解多少 '+a+'？':'若溶解 '+g(masses[a]*z)+' 的 '+a+'，金屬片前後質量相差多少？')+hint,g(inv?masses[a]*z:d),[.5,2,3,4].map(y=>g((inv?masses[a]*z:d)*y)),w+'|溶解量：質量差 ＝ '+masses[a]+'：'+Math.abs(delta)+'。',true);
      }
    }
    const seq=names.slice(0,4),orders=perms(seq);
    for(const order of orders){
      const rankText=order.join('＞');
      const i=orders.indexOf(order);
      const tests=shuffle(order.slice(1).map((b,j)=>((i+j)%2?[order[j],b,true]:[b,order[j],false])));
      const why=tests.map(([a,b,y])=>y?a+'＞'+b:b+'＞'+a).join('，')+'。';
      const fig=metalFigure(tests);
      put('Metal',2,'圖推排序','四種不同金屬只考慮置換反應。依圖判斷活性由大到小的順序。',rankText,orders.map(x=>x.join('＞')),'有析出表示金屬片的活性較大。|'+why,false,fig);
      for(const yes of [true,false]){
        const pairs=seq.flatMap(x=>seq.filter(y=>x!==y).map(y=>[x,y]));
        const ok=([x,y])=>(order.indexOf(x)<order.indexOf(y))===yes;
        const label=([x,y])=>x+' 片放入 '+y+' 的鹽溶液';
        const chosen=take(pairs.filter(ok),1)[0];
        put('Metal',2,'排序推實驗','活性 '+rankText+'，只考慮置換。何者'+(yes?'會':'不會')+'析出金屬？',label(chosen),pairs.filter(x=>!ok(x)).map(label),'活性較大者可置換出活性較小者。|'+chosen.join(yes?' ＞ ':' ＜ ')+'。');
      }
      put('Metal',2,'未知金屬','活性 '+rankText+'。某金屬能置換出 '+order[2]+'，活性又小於 '+order[0]+'，它是何者？',order[1],seq,order[0]+' ＞ 未知金屬 ＞ '+order[2]+'。');
    }
  }
  function metalFigure(tests){
    const label=(x,y,s,c='#f6f4ec')=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+c+'" font-size="15">'+s+'</text>';
    const panel=([a,b,yes],i)=>{
      const layer=yes?Array.from({length:5},(_,j)=>'<circle cx="'+(j%2?69:47)+'" cy="'+(90+10*j)+'" r="4" fill="#ffca76" stroke="#1d2123"/>').join(''):'';
      return '<g transform="translate('+(2+i*119)+' 0)">'+label(58,27,a+' 金屬片')+
        '<path d="M13 81H103V152H13Z" fill="#24465a"/><path d="M12 58V154H104V58" fill="none" stroke="#f6f4ec" stroke-width="2"/>'+
        '<path d="M14 81H102" stroke="#7ad6fa" stroke-width="2"/><rect x="48" y="39" width="20" height="100" rx="2" fill="#738389" stroke="#f6f4ec" stroke-width="2"/>'+layer+
        label(58,178,b+' 的鹽溶液','#c2ced2')+label(58,209,yes?'有金屬析出':'無金屬析出',yes?'#ffca76':'#f6f4ec')+'</g>';
    };
    return {chem:'B3-G08',alt:tests.map(([a,b,y])=>a+'片放入'+b+'的鹽溶液，'+(y?'有':'無')+'金屬析出').join('。'),body:'<rect width="360" height="230" fill="#1d2123"/>'+tests.map(panel).join('')};
  }
  return {build};
})();
