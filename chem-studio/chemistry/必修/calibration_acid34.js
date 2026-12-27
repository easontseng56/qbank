// 必修 3-4。每個方向由同一筆物質或平衡資料建立，反問時排除其他同樣符合的選項。
window.CalibrationAcid34=(()=>{
  const fmt=x=>String(+x.toFixed(6)), round=x=>+x.toFixed(2);
  const pow=n=>'10'+String(n).replace(/./g,c=>c==='-'?'⁻':'⁰¹²³⁴⁵⁶⁷⁸⁹'[c]);
  const sci=x=>{
    const [a,e]=x.toExponential(2).split('e').map(Number);
    return (a===1?'':a+' × ')+pow(e)+' M';
  };
  const pH=x=>-Math.log10(x);
  const nature=['酸性','中性','鹼性'], colors=['紅色','黃色','藍色','綠色','無色','粉紅色','紫色'];
  const ind=[
    ['甲基橙',3.1,4.4,'紅色','橙色','黃色'],
    ['溴瑞香草酚藍（BTB）',6,7.6,'黃色','綠色','藍色'],
    ['酚酞',8.2,10,'無色','淡粉紅色','粉紅色'],
    ['石蕊',4.5,8.3,'紅色','紫色','藍色']
  ];
  const color=(d,h)=>d[h<d[1]?3:h>d[2]?5:4];
  const range=d=>d[0]+'的變色範圍為 pH '+d[1]+'～'+d[2]+'。';
  const substances=[
    ['HCl','鹽酸','強酸',1],['HNO₃','硝酸','強酸',1],['H₂SO₄','硫酸','強酸',2],
    ['H₂CO₃','碳酸','弱酸',2],['H₃PO₄','磷酸','弱酸',3],['CH₃COOH','醋酸','弱酸',1],
    ['H₂C₂O₄','草酸','弱酸',2],['HCOOH','甲酸','弱酸',1],
    ['NaOH','氫氧化鈉','強鹼',1],['KOH','氫氧化鉀','強鹼',1],['LiOH','氫氧化鋰','強鹼',1],
    ['Ca(OH)₂','氫氧化鈣','強鹼',2],['Ba(OH)₂','氫氧化鋇','強鹼',2],
    ['Fe(OH)₃','氫氧化鐵','鹼',3],['Cu(OH)₂','氫氧化銅','鹼',2],
    ['NaCl','氯化鈉','鹽',0,1],['KNO₃','硝酸鉀','鹽',0,1],['KCl','氯化鉀','鹽',0,1],
    ['NaNO₃','硝酸鈉','鹽',0,1],['NH₄Cl','氯化銨','鹽',0,0],['NH₄NO₃','硝酸銨','鹽',0,0],
    ['Na₂CO₃','碳酸鈉','鹽',0,2],['CH₃COONa','醋酸鈉','鹽',0,2],['NaHCO₃','碳酸氫鈉','鹽',0,2],
    ['K₂CO₃','碳酸鉀','鹽',0,2],['CH₃COOK','醋酸鉀','鹽',0,2]
  ];
  const kind=r=>r[2].slice(-1),arity=r=>'零一二三'[r[3]]+'元'+kind(r);
  const saltWhy=r=>r[0]==='NaHCO₃'?'碳酸氫鈉是鹽，水溶液呈弱鹼性。':
    ['銨鹽中的 NH₄⁺ 可使水溶液呈酸性。','強酸與強鹼形成的這種鹽，水溶液呈中性。',(r[0].includes('COO')?'醋酸根':'碳酸根')+'與水反應產生 OH⁻，溶液呈鹼性。'][r[4]];
  function build(pools,ask){
    function put(key,l,tag,q,a,opts,why,calc=false,diagram){
      const k='b34'+key, wrong=[...new Set(opts.map(String))].filter(o=>o!==String(a));
      if(wrong.length<2)throw Error(q);
      ask(k,q,String(a),why,wrong.map(o=>[o,why]),why.split('|')[0],k+':'+tag);
      const row=pools[k].at(-1),[rule,...steps]=why.split('|');
      row.studyLevel=l;row.numeric=calc;
      row.correctReason=row.explanation.steps=why.replaceAll('|',' ');
      row.solution32={rule,steps};
      if(diagram)row.diagram=diagram;
      return row;
    }
    const salts=substances.filter(r=>!r[3]);
    for(const r of substances)for(const j of [0,1]){
      const [f,n,t,v,s]=r, name=r[j],same=substances.filter(x=>kind(x)===kind(r)),pair=n+'（'+f+'）';
      put('Kind',1,'名稱'+j,name+'的'+(j?'化學式':'中文名稱')+'為何？',r[1-j],same.map(x=>x[1-j]),pair+'屬於'+kind(r)+'類。');
      put('Kind',1,'分類'+j,name+'屬於哪一類化合物？',kind(r),['酸','鹼','鹽'],pair+'屬於'+kind(r)+'類。');
      if(!v){
        put('Kind',1,'鹽性'+j,name+'的水溶液呈何性質？',nature[s],nature,saltWhy(r));
        put('Kind',2,'選鹽'+j,'下列哪種鹽的水溶液呈'+nature[s]+'？',name,salts.filter(x=>x[4]!==s).map(x=>x[j]),pair+'。|'+saltWhy(r));
        put('Property',2,'鹽與pH'+j,'哪種鹽的水溶液'+['pH 小於 7','pH 等於 7','pH 大於 7'][s]+'？（25 °C，各溶液均為 0.1 M）',name,salts.filter(x=>x[4]!==s).map(x=>x[j]),saltWhy(r));
        continue;
      }
      const k=kind(r),why=pair+'完全中和時，每 1 mol 可'+(k==='酸'?'提供':'中和')+' '+v+' mol H⁺。';
      put('Valence',1,'元數'+j,name+'完全中和時為幾元'+k+'？',arity(r),[1,2,3,4].map(i=>'零一二三四'[i]+'元'+k),why);
      put('Valence',1,'選物質'+j,'下列何者為'+arity(r)+'？',name,substances.filter(x=>arity(x)!==arity(r)).map(x=>x[j]),why);
      if(t.length===2){
        put('Strength',1,'強弱'+j,name+'屬於下列何者？',t,['強酸','弱酸','強鹼','弱鹼'],pair+'為'+t+'。');
        put('Strength',2,'強弱元數'+j,'下列何者為'+arity(r).slice(0,2)+t+'？',name,substances.filter(x=>x[2]!==t||x[3]!==v).map(x=>x[j]),why+'|'+n+'屬於'+t+'。');
      }
      for(const m of [.1,.2,.5]){
        const ion=k==='酸'?'OH⁻':'H⁺',rule=why+'|'+m+' × '+v+' ＝ '+fmt(m*v)+' mol。';
        put('Valence',2,'中和能力'+j,m+' mol '+name+'恰可中和多少 mol '+ion+'？',fmt(m*v),[1,2,3,4].map(x=>fmt(x*m)),rule,true);
        put('Valence',2,'反推'+j,m+' mol 某'+k+'恰能中和 '+fmt(m*v)+' mol '+ion+'，可能是哪一種？',name,same.filter(x=>x[3]!==v).map(x=>x[j]),fmt(m*v)+' ÷ '+m+' ＝ '+v+'。|'+why,true);
      }
    }
    for(const [f,n,t,v] of substances.filter(r=>r[2]==='強鹼'||['HCl','HNO₃'].includes(r[0]))){
      const ion=t==='強鹼'?'OH⁻':'H⁺';
      for(const m of [.001,.002,.005,.01]){
        const a=fmt(v*m)+' M',why=n+'（'+f+'）完全解離。|['+ion+'] ＝ '+m+' × '+v+' ＝ '+a;
        put('Dissolve',1,'正算',m+' M '+f+' 水溶液中，['+ion+'] 為何？',a,[.5,1,2,3].map(x=>fmt(x*m)+' M'),why,true);
        put('Dissolve',1,'反算',n+'水溶液的 ['+ion+'] ＝ '+a+'，原溶液的莫耳濃度為何？',m+' M',[.5,1,2,3].map(x=>fmt(x*m)+' M'),n+'完全解離。|'+v+' × x ＝ '+fmt(v*m),true);
      }
    }
    indicators(put);levels(put);heat(put);dilute(put);mix(put);lab(put);
  }
  function indicators(put){
    const samples=[['鹽酸','HCl',2],['硝酸','HNO₃',2],['氯化鈉','NaCl',7],['硝酸鉀','KNO₃',7],['氫氧化鉀','KOH',12],['氫氧化鈉','NaOH',12]];
    for(const d of ind){
      for(const row of samples)for(const j of [0,1]){
        const c=color(d,row[2]),stem='25 °C，0.01 M '+row[j]+' 水溶液',why='pH 約為 '+row[2]+'。|'+d[0]+'呈'+c+'。';
        put('Property',1,'顏色'+j,stem+'加入'+d[0]+'呈何色？',c,colors,why);
        const others=ind.filter(x=>color(x,row[2])!==c);
        if(others.length>=2)put('Property',1,'反查指示劑'+j,stem+'加入哪種指示劑會呈'+c+'？',d[0],others.map(x=>x[0]),why);
        put('Property',1,'反查溶液'+j,'滴入'+d[0]+'呈'+c+'，可能是哪種 0.01 M 溶液？',row[j],samples.filter(x=>color(d,x[2])!==c).map(x=>x[j]),why);
      }
    }
    for(const [i,j] of [[0,1],[1,2],[0,2]]){
      const a=ind[i],b=ind[j];
      for(const h of [2,5,7,8,11,12]){
        const both=x=>color(a,x)+'、'+color(b,x),other=[2,5,7,8,11,12].filter(x=>both(x)!==both(h));
        const obs=a[0]+'呈'+color(a,h)+'、'+b[0]+'呈'+color(b,h);
        const hint=range(a)+range(b);
        put('Property',2,'交集','同一溶液分兩份，分別加入指示劑。'+obs+'，pH 可能為何？'+hint,h,other,hint+'|pH ＝ '+h+' 時，'+obs+'。');
        put('Property',2,'雙色','將 pH ＝ '+h+' 的溶液分兩份，依序分別加入'+a[0]+'與'+b[0]+'，顏色依序為何？'+hint,both(h),other.map(both),hint+'|'+obs+'。');
      }
    }
  }
  const numbers=x=>[x-2,x-1,x-.3,x+.3,x+1,x+2,14-x].filter(n=>n>=0&&n<=14).map(round);
  const amounts=x=>[.1,.5,2,10].map(k=>sci(k*x));
  const logs=x=>'（log '+x+' ≈ '+round(Math.log10(x))+'）';
  const sum='pH ＋ pOH ＝ 14。',product='[H⁺] × [OH⁻] ＝ Kw。';
  function levels(put){
    for(const acid of [true,false]){
      const ion=acid?'[H⁺]':'[OH⁻]',p=acid?'pH':'pOH',other=acid?'pOH':'pH';
      for(const e of [2,3,4,5,6,8,9,10,11,12])for(const k of [1,2,5]){
        const x=k*10**-e,y=round(pH(x)),hint=k===1?'':logs(k);
        const rule=p+' ＝ −log '+ion+'。|'+p+' ＝ '+e+(k===1?'':' − log '+k)+' ≈ '+y;
        put('Convert',1,'對數'+p,'25 °C，'+ion+' ＝ '+sci(x)+'，'+p+' 約為何？'+hint,y,numbers(y),rule,true);
        put('Convert',1,'指數'+p,'25 °C，'+p+' ＝ '+y+'，'+ion+' 約為何？'+hint,sci(x),amounts(x),p+' ＝ −log '+ion+'。|'+ion+' ≈ '+sci(x),true);
        if(k===1||e<=5)put('Convert',k===1?1:2,'交叉'+p,'25 °C，'+ion+' ＝ '+sci(x)+'，'+other+' 約為何？'+hint,round(14-y),numbers(14-y),rule+'|'+other+' ＝ 14 − '+y,true);
        if(k!==1)put('Convert',2,'反推交叉'+p,'25 °C，'+other+' ＝ '+round(14-y)+'，'+ion+' 約為何？'+hint,sci(x),amounts(x),sum+'|'+p+' ＝ '+y+'，'+ion+' ≈ '+sci(x),true);
      }
      for(const f of acid?['HCl','HNO₃','HBr']:['KOH','NaOH','Ba(OH)₂','Ca(OH)₂']){
        const v=f.endsWith('₂')?2:1;
        for(const e of [2,3,4])for(const k of [1,2,4,5]){
          const x=k*10**-e,c=fmt(x/v),y=round(pH(x)),h=acid?y:round(14-y),hint=k===1?'':logs(k);
          if(f==='Ca(OH)₂'&&+c>.01)continue;
          const steps=ion+' ＝ '+v+' × '+c+' ＝ '+sci(x)+'。|'+p+' ＝ '+e+(k===1?'':' − log '+k)+' ≈ '+y+(acid?'':'。|pH ＝ 14 − '+y);
          put('PH',v===2&&k!==1?2:1,'正算'+v,'25 °C，'+c+' M '+f+' 的 pH 約為何？'+hint,h,numbers(h),steps,true);
          put('PH',k===1?1:2,'反算'+v,'25 °C，'+f+' 水溶液的 pH ＝ '+h+'，濃度約為何？'+hint,sci(+c),amounts(+c),(acid?'pH ＝ '+h:'pOH ＝ 14 − '+h+' ＝ '+y)+'。|'+ion+' ≈ '+sci(x)+'，'+v+' × x ＝ '+fmt(x),true);
        }
      }
      for(const h of [2,4,6,8])for(const d of [1,2,3,1.3,2.7,3.3]){
        const b=round(h+d),ratio=10**Math.floor(d)*(Number.isInteger(d)?1:d===2.7?5:2),u=acid?'甲':'乙',v=acid?'乙':'甲';
        const hint=Number.isInteger(d)?'':logs(d===2.7?5:2),l=hint?2:1;
        const why='pH 相差 '+fmt(d)+'。|'+ion+' 的倍數 ＝ 10^('+b+' − '+h+') ≈ '+ratio+'。';
        put('Ratio',l,'比較'+p,'25 °C，甲、乙的 pH 分別為 '+h+'、'+b+'。'+u+'的'+ion+'約為'+v+'的幾倍？'+hint,ratio,[ratio/10,ratio*10,ratio/2,ratio*2],why,true);
        put('Ratio',l,'逆推'+p,'25 °C，甲的 pH 為 '+h+'，'+u+'的'+ion+'為'+v+'的 '+ratio+' 倍。乙的 pH 約為何？'+hint,b,numbers(b),'pH 差 ＝ log '+ratio+' ≈ '+d+'。|乙的 pH ＝ '+h+' ＋ '+d,true);
      }
    }
  }
  function heat(put){
    for(const h of [3,4,5,6,8,9,10,11])for(const k of [1,2,5]){
      const x=k*10**-h,y=1e-14/x;
      for(const [a,b] of [['[H⁺]','[OH⁻]'],['[OH⁻]','[H⁺]']])
        put('Water',1,'求'+b,'25 °C，'+a+' ＝ '+sci(x)+'，'+b+' 為何？',sci(y),amounts(y),product+'|'+sci(x).slice(0,-2)+' × x ＝ 10⁻¹⁴',true);
      for(const e of [12,13,14]){
        const z=10**-e/x;
        put('Water',k===1?1:2,'求Kw','某溫度下，[H⁺] ＝ '+sci(x)+'，[OH⁻] ＝ '+sci(z)+'，Kw 為何？',pow(-e),[11,12,13,14,15].map(t=>pow(-t)),product+'|Kw ＝ ('+sci(x).slice(0,-2)+') × ('+sci(z).slice(0,-2)+')',true);
      }
    }
    for(const [t,w] of [[0,14.94],[10,14.53],[20,14.17],[25,14],[40,13.53],[50,13.26],[60,13.02]]){
      const mid=w/2,rule='中性時 pH ＝ pOH ＝ pKw ÷ 2。',stem=t+' °C，pKw ＝ '+w+'。';
      put('Temp',1,'中性',stem+'純水的 pH 為何？',mid,numbers(mid),'純水中 [H⁺] ＝ [OH⁻]。|pH ＝ '+w+' ÷ 2',true);
      put('Temp',1,'逆推','某溫度下純水 pH ＝ '+mid+'，pKw 為何？',w,[w/2,round(w-1),round(w+1),round(w+.5)],rule+'|pKw ＝ 2 × '+mid,true);
      for(const h of new Set([6.6,6.9,7,7.1,7.3,mid])){
        put('Nature',2,'分類',stem+'某溶液 pH ＝ '+h+'，呈何性質？',nature[1+Math.sign(h-mid)],nature,rule+'|中性 pH ＝ '+mid+'，此溶液 pH '+(h===mid?'等於':h<mid?'低於':'高於')+'中性值。');
        put('Nature',2,'反算',stem+'某溶液 pOH ＝ '+h+'，pH 為何？',round(w-h),numbers(w-h),'pH ＋ pOH ＝ pKw。|pH ＝ '+w+' − '+h,true);
      }
      if(t!==25)for(const ion of ['[H⁺]','[OH⁻]','Kw','pH','pOH','酸鹼性']){
        const up=(t>25)===!ion.startsWith('p'),opts=ion==='酸鹼性'?nature:['上升','下降','不變'];
        put('Temp',1,'升降'+ion,'純水由 25 °C 變為 '+t+' °C，'+ion+(ion==='酸鹼性'?'為何？':'如何變化？'),ion==='酸鹼性'?'中性':opts[up?0:1],opts,'升溫使 Kw 增大，降溫使 Kw 減小。|純水的 [H⁺] 與 [OH⁻] 始終相等，濃度增加時 pH 和 pOH 下降。');
      }
    }
    for(const h of [6,6.5,6.7,7.3])for(const ion of ['[H⁺]','[OH⁻]','Kw']){
      const d=round((7-h)*(ion==='Kw'?2:1)),a=round(10**d);
      put('Temp',2,'倍數'+ion,'純水的 pH 由 7 變成 '+h+'，'+ion+' 約變為原來的幾倍？（可用計算機）',a,[round(1/a),round(a*2),round(a/2),1],'純水中 [H⁺] ＝ [OH⁻]，Kw ＝ [H⁺]²。|倍數 ＝ 10^('+d+') ≈ '+a,true);
    }
  }
  function dilute(put){
    for(const f of ['HCl','HNO₃','NaOH','KOH','Ba(OH)₂','Ca(OH)₂']){
      const acid=f.startsWith('H'),v=f.endsWith('₂')?2:1,p=acid?'pH':'pOH',ion=acid?'[H⁺]':'[OH⁻]';
      for(const m of [.01,.001,.0001])for(const factor of [10,100,1000]){
        if(v*m/factor<1e-5-1e-12)continue;
        for(const V of [10,20,25,50]){
          const W=V*factor,x=v*m/factor,h=round(acid?pH(x):14-pH(x)),hint=v===2?logs(2):'';
          const stem='25 °C，取 '+V+' mL、'+m+' M '+f+' 溶液',rule='M₁V₁ ＝ M₂V₂。',after='稀釋後 pH 約為 '+h+'。';
          const step=ion+' ＝ '+v+' × '+fmt(m)+' ÷ '+factor+' ＝ '+sci(x)+'。|'+p+' ≈ '+round(pH(x))+(acid?'':'，pH ＝ 14 − '+round(pH(x)));
          put('Dilute',v,'末pH',stem+'加水至 '+W+' mL，pH 約為何？'+hint,h,numbers(h),rule+'|'+step,true);
          for(const add of [true,false]){
            const a=add?W-V:W,eq=add?'('+V+' ＋ x)':'x';
            put('Dilute',v,add?'加水':'末體積',stem+'加水'+after+(add?'加了多少水？':'最後體積為何？')+hint,a+' mL',[W-V,W,V,W*2,W/2].map(x=>x+' mL'),rule+'|'+ion+' ≈ '+sci(x)+'。|'+fmt(v*m)+' × '+V+' ＝ '+fmt(x)+' × '+eq,true);
          }
          put('Dilute',2,'原濃度','25 °C，取 '+V+' mL '+f+' 溶液加水至 '+W+' mL，pH 約為 '+h+'。原濃度為何？'+hint,sci(m),amounts(m),rule+'|'+ion+' ≈ '+sci(x)+'。|'+v+' × x × '+V+' ＝ '+fmt(x)+' × '+W,true);
          put('Dilute',2,'原體積','25 °C，將 '+m+' M '+f+' 加水至 '+W+' mL，pH 約為 '+h+'。原體積為何？'+hint,V+' mL',[.5,2,4,5].map(y=>V*y+' mL'),rule+'|'+ion+' ≈ '+sci(x)+'。|'+fmt(v*m)+' × x ＝ '+fmt(x)+' × '+W,true);
        }
      }
      if(v!==1)continue;
      for(const e of [4,5,6])for(const n of [8,9,10]){
        const c=10**-n,x=(c+Math.sqrt(c*c+4e-14))/2,h=round(acid?pH(x):14-pH(x));
        const stem='25 °C，不接觸空氣，將 '+pow(-e)+' M '+f+' 用純水稀釋為原體積的 '+10**(n-e)+' 倍。';
        const why='稀釋後 '+f+' 的濃度為 '+pow(-e)+' ÷ '+10**(n-e)+' ＝ '+sci(c)+'。|水也會解離，'+ion+' 略高於 10⁻⁷ M，溶液仍呈'+(acid?'酸性':'鹼性')+'。';
        put('Dilute',2,'極稀'+p,stem+ion+' 最接近何者？','略高於 10⁻⁷ M',[sci(c),'略低於 10⁻⁷ M','10⁻⁶ M'],why+'|'+ion+' ≈ '+(x*1e7).toFixed(4)+' × 10⁻⁷ M。',true);
        if(n===8)put('Dilute',2,'極稀判斷'+p,stem+'pH 最接近何者？',acid?'略小於 7':'略大於 7',['略小於 7','略大於 7','恰為 7',acid?'8':'6'],why+'|pH ≈ '+h+'。');
        put('Dilute',2,'極稀反問'+p,stem+'哪一項正確描述稀釋後的溶液？',acid?'仍呈酸性，pH 接近 7':'仍呈鹼性，pH 接近 7',['仍呈酸性，pH 接近 7','仍呈鹼性，pH 接近 7','恰為中性，pH ＝ 7',ion+' ＝ '+sci(c)],why);
      }
    }
  }
  function mix(put){
    for(const [a,b,s,v] of [['HCl','KOH','KCl',1],['HNO₃','NaOH','NaNO₃',1],['HBr','LiOH','LiBr',1],['HCl','Ba(OH)₂','BaCl₂',2],['HNO₃','Ca(OH)₂','Ca(NO₃)₂',2]]){
      for(const c of [.01,.02,.04])for(const [V,W] of [[10,30],[20,20],[30,10],[40,10],[10,40],[30,20],[20,30]]){
        if(b==='Ca(OH)₂'&&c>.02)continue;
        const stem='25 °C，混合 '+V+' mL、'+c+' M '+a+' 與 '+W+' mL、'+fmt(c/v)+' M '+b+'，體積可加成。';
        const A=+fmt(c*V),B=+fmt(c*W),diff=+fmt(Math.abs(A-B)),acid=A>B,idx=1+Math.sign(B-A);
        const x=diff/(V+W),ion=acid?'[H⁺]':'[OH⁻]',h=round(acid?pH(x):14-pH(x));
        const state=A===B?'恰好中和。':(acid?a:b)+' 過量。';
        const pre=['以下用量以 mmol 表示。','H⁺ 為 '+c+' × '+V+' ＝ '+A+' mmol，OH⁻ 為 '+fmt(c/v)+' × '+W+' × '+v+' ＝ '+B+' mmol。'];
        const eq=(v===2?'2':'')+a+' ＋ '+b+' → '+s+' ＋ '+(v===2?'2':'')+'H₂O';
        function table(row,end){
          row.waterData={mmol:true,va:1,vb:v,a:A,b:B,steps:pre,end};
          row.explanation.basis=eq;
          delete row.solution32;
        }
        if(v===1)table(put('Mix',1,'酸鹼性',stem+'混合液呈何性質？',nature[idx],nature,pre[1]+'|'+state,true),state+'混合液呈');
        if(!diff)continue;
        const why=state+ion+' ＝ '+diff+' ÷ '+(V+W)+' ＝ '+sci(x)+'。';
        table(put('Mix',v,'餘量',stem+'過量的離子為何？剩下多少 mmol？',ion.slice(1,-1)+'，'+diff+' mmol',['H⁺','OH⁻'].flatMap(i=>[A,B,diff,A+B].map(n=>i+'，'+fmt(n)+' mmol')),pre[1]+'|'+why,true),state+'剩下');
        const k=+x.toExponential(3).split('e')[0],hint=k===1?'':logs(k);
        table(put('Mix',2,'混合pH',stem+'混合後 pH 約為何？'+hint,h,numbers(h),pre[1]+'|'+why,true),why+(acid?'pH ＝ −log [H⁺] ≈ ':'pH ＝ 14 ＋ log [OH⁻] ≈ '));
        table(put('Mix',2,'混合濃度',stem+'混合後的 '+ion+' 為何？',sci(x),amounts(x),pre[1]+'|'+why,true),state+ion+' ＝ '+diff+' ÷ '+(V+W)+' ＝ ');
        for(const findAcid of [true,false]){
          const unknown=findAcid?a:b,known=findAcid?b:a;
          const text='25 °C，將 '+(findAcid?V:W)+' mL '+unknown+' 與 '+(findAcid?W:V)+' mL、'+fmt(findAcid?c/v:c)+' M '+known+' 混合，體積可加成。pH 約為 '+h+'，求原 '+unknown+' 濃度。'+hint;
          const lhs=findAcid?'x × '+V:fmt(c)+' × '+V,rhs=findAcid?fmt(c/v)+' × '+W+' × '+v:'x × '+W+' × '+v;
          const ans=findAcid?c:c/v;
          put('Mix',2,'反推'+(findAcid?'酸':'鹼'),text,sci(ans),amounts(ans),ion+' ≈ '+sci(x)+'，剩 '+fmt(x)+' × '+(V+W)+' ＝ '+diff+' mmol。|'+(acid?lhs+' − '+rhs:rhs+' − '+lhs)+' ＝ '+diff,true);
        }
      }
    }
  }
  function lab(put){
    const gear=[['滴定管','逐滴加入標準液並讀取用量'],['移液管','精確移取固定體積的待測液'],['錐形瓶','盛裝待測液並搖晃混合'],['容量瓶','配製指定體積的標準溶液']];
    for(const [tool,task] of gear){
      const why=tool+'用於'+task+'。';
      put('Lab',1,'器材',task+'，應使用何種器材？',tool,gear.map(x=>x[0]),why);
      put('Lab',1,'用途','滴定實驗中，'+tool+'的主要用途為何？',task,gear.map(x=>x[1]),why);
    }
    const errors=[
      ['滴定管未潤洗，殘水稀釋標準液','偏高','滴達終點需更多標準液。'],
      ['移液管內殘水稀釋待測液','偏低','移入的待測物減少。'],
      ['錐形瓶內殘留少量純水','不變','待測物的莫耳數不變。'],
      ['錐形瓶以待測液潤洗後殘留少量待測液','偏高','待測物增加。'],
      ['滴定管尖端原有氣泡，滴定後消失','偏高','讀值包含填滿尖端的體積。'],
      ['滴過終點才停止','偏高','記錄用量過大。'],['未達終點就停止','偏低','記錄用量過小。'],
      ['搖晃時濺出部分待測液','偏低','瓶中待測物減少。'],['以純水沖洗錐形瓶內壁','不變','待測物的莫耳數不變。']];
    for(const [f,g] of [['HCl','KOH'],['HNO₃','NaOH'],['KOH','HCl'],['NaOH','HNO₃'],['CH₃COOH','KOH']]){
      const stem='以 '+g+' 標準液滴定 '+f+'，按標示濃度計算，其餘操作正確。';
      for(const [e,s,r] of errors){
        const why=e+'，'+r+'|測得濃度與記錄的標準液用量成正比，結果'+s+'。';
        put('Lab',2,'誤差',stem+e+'，測得的 '+f+' 濃度如何？',s,['偏高','偏低','不變'],why);
        put('Lab',2,'逆推誤差',stem+'測得的 '+f+' 濃度'+s+'，可能是哪項操作造成？',e,errors.filter(x=>x[1]!==s).map(x=>x[0]),why);
      }
    }
    for(const [f,g] of [['HCl','KOH'],['HNO₃','NaOH'],['KOH','HCl'],['NaOH','HNO₃'],['CH₃COOH','KOH']]){
      const up=!f.endsWith('OH'),weak=f==='CH₃COOH';
      for(const V of [10,20,30,40])for(const c of [.05,.1]){
        // 解電荷平衡，醋酸的陰離子分率為 Ka/(Ka+[H⁺])。x 為滴入體積與當量體積之比。
        const calc=x=>{
          let lo=0,hi=14;
          for(let i=0;i<54;i++){
            const m=(lo+hi)/2,h=10**-m,alpha=weak?1.8e-5/(1.8e-5+h):1;
            if(h-1e-14/h+(up?1:-1)*c*(x-alpha)/(1+x)>0)lo=m;else hi=m;
          }
          return (lo+hi)/2;
        };
        const xs=[0,.01,.05,.1,.2,.3,.4,.5,.6,.7,.8,.9,.95,.98,.99,.999,.9999,.99999,1,1.00001,1.0001,1.001,1.01,1.02,1.05,1.1,1.2,1.3,1.4,1.5,1.6,1.8,2];
        const X=x=>46+x*143,Y=h=>184-h*11.5;
        const label=(x,y,s,col='#f6f4ec')=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="14" fill="'+col+'">'+s+'</text>';
        const stages=[.5,1,1.5],names=['甲','乙','丙'],hs=stages.map(x=>round(calc(x)));
        const diagram={chem:'B3-G07',alt:'滴定曲線，甲乙丙依序位在 '+stages.map(x=>x*V).join('、')+' mL。',body:
          '<rect width="360" height="230" fill="#1d2123"/><path d="M46 17V184H341" stroke="#f6f4ec" stroke-width="2" fill="none"/>'+
          label(21,16,'pH')+[0,2,4,6,7,8,10,12,14].map(h=>'<path d="M46 '+Y(h)+'H332" stroke="#738389" opacity=".5" stroke-dasharray="3 4"/>'+label(29,Y(h)+4,h)).join('')+
          [0,.5,1,1.5,2].map(x=>label(X(x),202,V*x)).join('')+label(187,222,'加入的滴定液體積（mL）')+
          '<polyline fill="none" stroke="#7ad6fa" stroke-width="3" points="'+xs.map(x=>round(X(x))+','+round(Y(calc(x)))).join(' ')+'"/>'+
          stages.map((x,i)=>'<path stroke="#c2ced2" stroke-dasharray="3 4" d="M'+X(x)+' 184V'+Y(hs[i])+'"/><circle cx="'+X(x)+'" cy="'+Y(hs[i])+'" r="4" fill="#ffca76"/>'+label(X(x)+(i===1?32:0),Y(hs[i])+(i===1?4:hs[i]>7?21:-10),names[i]+(i===1?' '+hs[i]:''),'#ffca76')).join('')};
        const stem='25 °C，以 '+g+' 滴定 '+f+'。',why='曲線陡變區的當量點為乙，pH 約為 '+hs[1]+'。';
        const graph=(l,t,q,a,o,w)=>put('Curve',l,t,stem+q,a,o,w,false,diagram);
        graph(weak?2:1,'讀圖','當量點的滴定液用量為何？',V+' mL',[.5,1,1.5,2].map(x=>V*x+' mL'),why+'|乙點對應 '+V+' mL。');
        graph(weak?2:1,'指示劑範圍','哪個變色範圍涵蓋當量點？',weak?'酚酞（8.2～10.0）':'BTB（6.0～7.6）',['酚酞（8.2～10.0）','BTB（6.0～7.6）','甲基橙（3.1～4.4）','甲基紅（4.4～6.2）'],why);
        if(weak)graph(2,'當量點水解','乙點為何呈鹼性？','醋酸根與水反應產生 OH⁻',['KOH 過量','醋酸過量','K⁺ 與水反應產生 OH⁻'],why+'|CH₃COO⁻ ＋ H₂O ⇌ CH₃COOH ＋ OH⁻。');
        for(const [i,h] of hs.entries()){
          const loc=names[i]+'點的 pH 約為 '+h+'。';
          graph(weak?2:1,'酸鹼性','加入 '+V*stages[i]+' mL 時，溶液呈何性質？',nature[1+Math.sign(h-7)],nature,loc+'|與中性 pH ＝ 7 比較。');
          for(const d of ind.slice(0,3)){
            if(d===ind[2]&&h>8.2&&h<10)continue;
            const a=color(d,h),cols=hs.map(m=>color(d,m)),why=loc+'|'+range(d)+d[0]+'呈'+a+'。';
            graph(weak?2:1,'圖讀顏色',names[i]+'點加入'+d[0]+'呈何色？'+range(d),a,colors,why);
            if(cols.filter(o=>o===a).length===1)graph(2,'顏色找點','在甲、乙、丙三點分別取樣，哪一點加入'+d[0]+'呈'+a+'？'+range(d),names[i],names,why);
          }
          if(weak||i===1)continue;
          const amount=fmt(c*V*.5),total=V*(1+stages[i]),acid=h<7,ion=acid?'[H⁺]':'[OH⁻]';
          const q='25 °C，以 '+c+' M '+g+' 滴定 '+V+' mL、'+c+' M '+f+'。加入 '+V*stages[i]+' mL 後，';
          const w='過量 '+ion.slice(1,-1)+' 為 '+c+' × '+V*.5+' ＝ '+amount+' mmol。|'+ion+' ＝ '+amount+' ÷ '+total+' ≈ '+sci(+amount/total)+'。';
          put('Point',2,'濃度',q+ion+' 約為何？',sci(+amount/total),amounts(+amount/total),w,true);
          put('Point',2,'pH',q+'pH 約為何？（可用計算機）',h,numbers(h),w+'|'+(acid?'pH ＝ −log [H⁺]':'pH ＝ 14 ＋ log [OH⁻]'),true);
        }
      }
    }
  }
  return {build};
})();
