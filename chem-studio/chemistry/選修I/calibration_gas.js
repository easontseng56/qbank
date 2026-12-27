// 選修化學 I 第二章。以固定條件、氣體種類與觀察量產生概念題。
window.CalibrationGas=(()=>{
  const labels={
    pressure:'氣體壓力與液柱判讀',kinetic:'氣體動力論、速率與逸散',
    lawsGas:'氣體定律與控制變因',graphsGas:'氣體關係圖與絕對溫度',gasMath:'溫壓體積與理想氣體計算',
    molarGas:'莫耳體積、密度與粒子數',realGas:'理想氣體與真實氣體',densityGas:'密度、莫耳質量與逸散計算',
    partial:'道耳頓分壓定律',wetGas:'排水集氣與水蒸氣壓',partialMath:'液柱壓差、分壓與集氣計算',
    volumeRatio:'氣體反應體積比',volumeMath:'氣體反應計量'
  };
  const calculation=['gasMath','densityGas','partialMath','volumeMath'];
  const gases=[['He',4],['Ne',20],['N₂',28],['O₂',32],['Ar',40],['CO₂',44]];
  // 固定條件、變動量、觀測量、比例、定律
  const laws=[
    ['莫耳數與溫度','體積 V','壓力 P',-1,'波以耳定律'],
    ['莫耳數與壓力','絕對溫度 T','體積 V',1,'查理定律'],
    ['莫耳數與體積','絕對溫度 T','壓力 P',1,'定容壓力定律'],
    ['溫度與壓力','莫耳數 n','體積 V',1,'亞佛加厥定律'],
    ['溫度與體積','莫耳數 n','壓力 P',1,'理想氣體方程式'],
    ['壓力與體積','絕對溫度 T','莫耳數 n',-1,'理想氣體方程式']
  ];
  function build(){
    const {ask,number,pools,match}=window.CalibrationFoundation.createBuilder('I-2',labels);
    const choices=(key,variant,stem,answer,why,options,basis=labels[key])=>{
      ask(key,stem,answer,why,options.map(x=>Array.isArray(x)?x:[x,why]),basis,variant);
    };
    const change=['增加','減少','不變','條件不足，無法判斷'];
    const compare=['前者較大','後者較大','兩者相同','無法由已知條件判斷'];
    for(const [key,ids] of [['gasMath',[11,12]],['densityGas',[13]],['partialMath',[14,15]]])
      for(const id of ids)pools[key].push(...window.CalibrationPractice.pool(id));
    for(const q of window.CALIBRATION_EXTENSION_ENGINE.generatePool('mole',{gas:true})){
      choices('gasMath',q.template,q.question,q.answer,q.steps,q.options.map(x=>[x,q.optionRationales?.[x]||q.steps]),q.basis);
      pools.gasMath.at(-1).numeric=true;
    }
    for(const n of [0.5,1,2])for(const T of [250,300,400])for(const P of [1,2]){
      const V=Number((n*0.082*T/P).toFixed(4));
      const intro='理想氣體，取 R ＝ 0.082 L·atm／(mol·K)。';
      const basis='PV ＝ nRT，溫度須用 K。';
      number('gasMath',intro+n+' mol 氣體在 '+T+' K、'+P+' atm 下體積為何？',V,
        n+' × 0.082 × '+T+' ÷ '+P+' ＝ '+V+' L。',basis,' L',[V/2,2*V,V*P*P],'idealVolume');
      number('gasMath',intro+'在 '+T+' K、'+P+' atm 下體積為 '+V+' L，氣體有幾 mol？',n,
        P+' × '+V+' ÷ (0.082 × '+T+') ＝ '+n+' mol。',basis,' mol',[n/2,2*n,1/n],'idealMoles');
    }
    for(const v of [2,4,6,8])for(const t of [150,450,600])for(const p of [0.5,2]){
      const end=v*t/(300*p);
      number('gasMath','密閉定量理想氣體起初為 300 K、1 atm、'+v+' L。調整到 '+t+' K、'+p+' atm 後，體積為何？',end,
        v+' × ('+t+' ÷ 300) × (1 ÷ '+p+') ＝ '+end+' L。','定量氣體的 PV／T 保持不變。',' L',[v*t/300,v/p,v*p*t/300],'combined');
    }
    for(const [fixed,x,y,sign,law] of laws){
      const context='理想氣體的'+fixed+'保持不變，';
      const why='由 PV ＝ nRT，固定'+fixed+'時，'+x+' 與'+y+' 成'+(sign>0?'正':'反')+'比。';
      for(const [a,b] of [[x,y],[y,x]]){
        for(const d of [1,-1]){
          const ans=d*sign>0?'增加':'減少';
          choices('lawsGas','trend',context+a+(d>0?' 增加':' 減少')+'，則'+b+' 如何變化？',ans,why,change,law);
        }
        const axes=['正斜率直線，延長後通過原點','隨橫軸增大而下降的反比例曲線','水平直線','斜率為負的直線'];
        choices('graphsGas','plot',context+'以'+a+' 為橫軸、'+b+' 為縱軸，圖形為何？',axes[sign>0?0:1],why,axes);
        const A=a.at(-1),B=b.at(-1);
        const opts=[A+' × '+B,A+' ÷ '+B,A+'² × '+B,A+' ÷ '+B+'²'];
        choices('graphsGas','constant',context+'改變'+a+' 和'+b+'，哪個量保持固定？',opts[sign>0?1:0],why,opts);
      }
      if(!law.startsWith('理想'))choices('lawsGas','law',context+'研究'+x+' 與'+y+' 的關係，對應哪一定律？',law,why,laws.slice(0,4).map(r=>[r[4],'此定律固定'+r[0]+'，比較'+r[1]+'和'+r[2]+'。']));
    }
    for(const [fixed,quantity] of [['壓力','體積'],['體積','壓力']]){
      for(const t of [10,20,30])for(const [i,end] of [2*t,273+2*t,t-10,t].entries()){
        const answers=['大於 1 倍但小於 2 倍','剛好 2 倍','小於 1 倍','維持原值'];
        choices('graphsGas','celsius','定量理想氣體維持'+fixed+'不變，初溫 '+t+' °C、末溫 '+end+' °C，以 0 °C＝273 K 計，'+quantity+'變成原來的幾倍？',
          answers[i],quantity+'與絕對溫度成正比。應比較 '+(end+273)+' K 與 '+(t+273)+' K。',answers);
      }
    }
    for(const [x,y,fixed,target,factor,inverse] of [
      ['T (K)','P','莫耳數','體積','nR／V',true],
      ['T (K)','V','莫耳數','壓力','nR／P',true],
      ['T (K)','P','體積','莫耳數','nR／V',false],
      ['T (K)','V','壓力','莫耳數','nR／P',false],
      ['V','P','莫耳數','絕對溫度','nRT',false],
      ['V','P','絕對溫度','莫耳數','nRT',false],
      ['n','V','絕對溫度','壓力','RT／P',true],
      ['n','P','絕對溫度','體積','RT／V',true]
    ]){
      for(const upper of ['甲','乙']){
        const curve=x==='V';
        const bigger=(upper==='甲')!==inverse?'甲':'乙';
        choices('graphsGas','readPlot','圖中橫軸為 '+x+'、縱軸為 '+y+'。甲、乙兩組理想氣體的'+fixed+'相同，各組的'+target+'各自固定。哪一組的'+target+'較大？',
          bigger+' 較大','由 PV ＝ nRT，'+(curve?'同一 V 下，P 較大者的 PV 也較大，故 ':'斜率為 '+factor+'，故 ')+upper+' 的 '+factor+' 較大，推得 '+bigger+' 的'+target+'較大。',
          ['甲 較大','乙 較大','兩者相等','無法判斷']);
        pools.graphsGas.at(-1).gasPlot={x,y,upper,curve};
      }
    }
    for(const p of [740,760,780])for(const h of [15,30,50])for(const high of [true,false]){
      const result=high?p-h:p+h;
      number('partialMath','開口 U 形水銀壓力計接氣端液面比大氣端'+(high?'高':'低')+' '+h+' mm，大氣壓為 '+p+' mmHg。氣體壓力為何？',result,
        '接氣端液面較'+(high?'高，壓力較小':'低，壓力較大')+'，故 '+p+(high?' − ':' ＋ ')+h+' ＝ '+result+' mmHg。','靜止連通水銀同一高度的壓力相等。',' mmHg',[p,2*p-result,h],'column');
    }
    for(const [a,m,b,M] of [['He',4,'CH₄',16],['H₂',2,'O₂',32],['He',4,'SO₂',64],['CH₄',16,'SO₂',64]]){
      for(const reverse of [true,false]){
        const ratio=Math.sqrt(reverse?m/M:M/m);
        const pair=reverse?b+' 與 '+a:a+' 與 '+b;
        const setup='同溫同壓下，'+pair+' 分別經相同微孔逸散至真空，莫耳質量依序為 '+(reverse?M+'、'+m:m+'、'+M)+' g/mol。';
        const rule='依格拉漢定律，逸散莫耳速率與莫耳質量的平方根成反比。';
        choices('kinetic','effuse',setup+'比較初始逸散莫耳速率。',compare[reverse?1:0],rule+a+' 較輕，逸散較快。',compare);
        number('densityGas',setup+'前者的初始逸散莫耳速率為後者的幾倍？',ratio,'√('+(reverse?m+'／'+M:M+'／'+m)+') ＝ '+ratio+'。',rule,' 倍',[1/ratio,ratio*ratio,1],'effusionRatio');
      }
    }
    for(const [gas,liquid,side] of [['He','水','左'],['Ne','水銀','右']]){
        for(const h of ['高於','低於','等於']){
          const answers=['高於大氣壓','低於大氣壓','等於大氣壓','必為零'];
          const idx=h==='高於'?1:h==='低於'?0:2;
          choices('pressure','manometer','開口 U 形管裝有'+liquid+'，'+side+'臂接 '+gas+'，另一臂通大氣。靜止時接氣端液面'+h+'開口端，氣體壓力如何？',
            answers[idx],h==='等於'?'兩液面等高，兩端壓力相等。':'壓力較大的一側將液面壓低，故接氣端壓力'+answers[idx]+'。',answers);
        pools.pressure.at(-1).solutionArt=['pressure',gas,side==='左',h];
        }
      }
    for(const [i,[gas,m]] of gases.entries()){
      for(const [j,[other,M]] of gases.entries()){
        if(m===M)continue;
        const pair=gas+' 與 '+other;
        const fast=m<M?0:1;
        const speed='同溫時平均平移動能相等，方均根速率與莫耳質量的平方根成反比。'+(fast?other:gas)+' 較輕，速率較大。';
        const first=m<M?gas:other,second=m<M?other:gas;
        // 每對粒子只問一次，交替題目中的前後順序。
        const swap=(i+j)%2===0;
        if((m<M)===swap)continue;
        choices('kinetic','speed','同溫下比較 '+pair+' 的方均根速率。兩者莫耳質量分別為 '+m+'、'+M+' g/mol。',compare[fast],speed,compare);
        choices('molarGas','density','同溫同壓下，理想氣體 '+pair+' 的密度如何比較？（莫耳質量依序為 '+m+'、'+M+' g/mol）',compare[1-fast],
          '密度 ＝ PM／RT，'+second+' 的莫耳質量大於 '+first+'，密度較大。',compare);
        choices('molarGas','equalMass','等質量的 '+pair+' 在相同溫壓下視為理想氣體，體積如何比較？（莫耳質量依序為 '+m+'、'+M+' g/mol）',compare[fast],
          '同質量下，'+first+' 的莫耳質量較小，因此粒子數較多，體積較大。',compare);
      }
    }

    for(const [v,u,h] of [['活塞向內壓縮','體積減少','增加'],['活塞向外拉伸','體積增加','減少']]){
      choices('pressure','collision','定量理想氣體保持溫度不變，'+v+'。單位時間內撞擊單位面積器壁的次數如何變化？',h,
        '同溫時分子平均速率不變，'+u+'使單位體積的粒子數'+h+'。',change);
    }
    for(const [p,t] of [['升高','增加'],['降低','減少']]){
      for(const container of ['定容密閉容器','定壓且活塞可自由移動的密閉容器']){
        const fixed=container.startsWith('定容');
        choices('pressure','heat','使'+container+'中的理想氣體溫度'+p+'，平衡後壓力如何改變？',fixed?t:'不變',
          fixed?'定量定容時壓力與絕對溫度成正比。':'活塞能移動，氣體體積隨溫度調整以維持壓力。',change);
      }
    }
    for(const [action,direction,why] of [
      ['定溫壓縮，使壓力升高','較不合理','氣體變得密集，分子本身占有的體積較難忽略'],
      ['定溫膨脹，使壓力降低','較合理','分子距離增加，分子間作用力和粒子體積的影響通常減弱'],
      ['定壓加熱，使溫度升高','較合理','分子動能增加，吸引力的相對影響降低，氣體也變得較稀疏'],
      ['定壓降溫，使溫度接近液化條件','較不合理','接近液化時，分子間吸引力的影響不能忽略']
    ]){
      for(const gas of ['氮氣','二氧化碳','氬氣']){
        choices('realGas','model','以'+gas+'為例，在維持氣態的前提下，'+action+'，一般而言使用理想氣體近似會如何？',direction,why+'。',
          ['較合理','較不合理','任何條件下皆完全理想','偏差只與氣體總質量有關']);
      }
    }
    const assumptions=[
      ['粒子的體積','相對於容器體積可忽略','模型將粒子視為質點'],
      ['分子間作用力','除碰撞瞬間外，不考慮分子間引力與斥力','理想模型忽略分子間的位能作用'],
      ['完全彈性碰撞','碰撞前後參與碰撞的粒子總動能守恆','個別粒子可以交換動能'],
      ['容器壁所受壓力','來自分子撞擊器壁傳遞動量','大量碰撞造成平均作用力'],
      ['絕對溫度','決定每個粒子的平均平移動能','同溫下不同氣體的平均平移動能相同']
    ];
    match('realGas',assumptions,0,1,x=>'理想氣體動力論對「'+x+'」的描述為何？',r=>r[2]+'。','assumption');
    for(const [i,[a]] of gases.entries()){
      const b=gases[(i+1)%gases.length][0];
      for(const [action,index] of [['加入純 '+a,0],['只加入純 '+b,1],['加入相同比例的混合氣體',2]]){
        choices('partial','fraction','原有等莫耳的 '+a+' 和 '+b+'，均為理想氣體。定溫定容下'+action+'，'+a+' 的莫耳分率如何改變？',change[index],
          '初始莫耳分率為 1/2。新加入氣體中 '+a+' 的比例'+['高於','低於','等於'][index]+' 1/2。',change);
      }
      for(const fixedVolume of [true,false]){
        const setup='定溫下向含有 '+a+' 的'+(fixedVolume?'定容容器':'定壓可動活塞容器')+'加入 '+b+'，兩者皆為理想氣體且不反應。';
        const reason=fixedVolume?'原氣體的莫耳數、溫度和體積固定，故其分壓不變。新增氣體使總壓增加。':'總壓固定，加入氣體後體積增加，原氣體的莫耳分率下降，故其分壓降低。';
        for(const [target,ans] of [[a+' 的分壓',fixedVolume?'不變':'減少'],['總壓',fixedVolume?'增加':'不變']]){
          choices('partial',target==='總壓'?'total':'original',setup+target+' 如何改變？',ans,
            reason,change);
        }
      }
    }
    for(const gas of ['氫氣','氧氣','氮氣']){
      const intro='用排水法收集'+gas+'，氣體中含飽和水蒸氣，忽略氣體在水中的溶解。';
      for(const [level,sign] of [['高於','小於'],['低於','大於'],['等於','等於']]){
        const opts=['大於大氣壓','小於大氣壓','等於大氣壓','等於零'];
        choices('wetGas','waterLevel',intro+'集氣管內水面'+level+'外側水面，靜止時管內總壓如何？',sign+'大氣壓',
          '靜止時同一連通液體在同一高度的壓力相同。管內水面'+level+'外側，故總壓'+sign+'大氣壓。',opts);
        pools.wetGas.at(-1).solutionArt=['pressure',gas,true,level,true];
      }
      choices('wetGas','dry',intro+'內外水位相同時，如何求乾燥'+gas+'的分壓？','大氣壓減去飽和水蒸氣壓',
        '水位相同，管內總壓等於大氣壓。依分壓定律扣除水蒸氣的貢獻。',['大氣壓減去飽和水蒸氣壓','大氣壓加上飽和水蒸氣壓','直接使用大氣壓','只取飽和水蒸氣壓']);
      choices('wetGas','error',intro+'內外水位相同，若直接以大氣壓代入 PV＝nRT 計算乾燥'+gas+'的莫耳數，結果如何？','高估',
        '大氣壓包含水蒸氣分壓，使用的壓力偏高，計得的莫耳數也偏高。',['高估','低估','不受影響','必定算成零']);
      choices('wetGas','vapor',intro+'管中仍有液態水，溫度不變，緩慢壓縮氣體後重新達到平衡。水蒸氣分壓如何變化？','不變',
        '液態水與水蒸氣共存時，壓縮使部分水蒸氣凝結，同溫下飽和水蒸氣壓不變。',change);
    }
    // 方程式中的物質皆為氣體，體積於相同溫壓下比較。
    const reactions=[
      ['2H₂(g) ＋ O₂(g) → 2H₂O(g)','H₂',2,'O₂',1,'H₂O(g)',2],
      ['N₂(g) ＋ 3H₂(g) → 2NH₃(g)','N₂',1,'H₂',3,'NH₃',2],
      ['2CO(g) ＋ O₂(g) → 2CO₂(g)','CO',2,'O₂',1,'CO₂',2],
      ['CH₄(g) ＋ 2O₂(g) → CO₂(g) ＋ 2H₂O(g)','CH₄',1,'O₂',2,'CO₂',1],
      ['2SO₂(g) ＋ O₂(g) → 2SO₃(g)','SO₂',2,'O₂',1,'SO₃',2],
      ['2NO(g) ＋ O₂(g) → 2NO₂(g)','NO',2,'O₂',1,'NO₂',2]
    ];
    for(const [eq,a,x,b,y,c,z] of reactions){
      const premise='依 '+eq+'，各氣體視為理想氣體，體積在相同溫壓下比較。';
      const rule='同溫同壓下，參與反應的氣體體積比等於莫耳數比，也等於反應係數比。';
      for(const [source,coef] of [[a,x],[b,y]]){
        const opts=['生成體積較大','生成體積較小','兩體積相同','無法比較'];
        choices('volumeRatio','compare',premise+'生成的 '+c+' 與消耗的 '+source+' 相比，何者正確？',opts[z>coef?0:z<coef?1:2],
          rule+'兩者係數依序為 '+z+'、'+coef+'。',opts);
        for(const n of [0.5,1,2,3,5]){
          for(const reverse of [false,true]){
            const from=reverse?z:coef,to=reverse?coef:z;
            const text=reverse?'生成 '+n*z+' L '+c+'，需消耗多少 L '+source:'消耗 '+n*coef+' L '+source+'，生成多少 L '+c;
            number('volumeMath',premise+text+'？',n*to,n*from+' × '+to+' ÷ '+from+' ＝ '+n*to+' L。',rule,' L',[n*from,n*from*from/to,n*to*2],reverse?'consumed':'formed');
          }
        }
      }
      for(const [i,conditions] of ['同溫同壓','同溫但壓力不同','同壓但溫度不同'].entries()){
        const opts=['可以直接套用係數比','要再乘壓力反比','要再乘絕對溫度比','要再乘莫耳質量比'];
        choices('volumeRatio','condition','依 '+eq+'，兩反應物均視為理想氣體，體積在'+conditions+'下量測。由消耗莫耳數比換成體積比應如何處理？',opts[i],
          '依 V＝nRT／P，體積比等於莫耳數比乘絕對溫度比及壓力反比。',opts);
      }
    }
    return pools;
  }
  function renderPlot(el,{x,y,upper,curve}){
    const lines=['甲','乙'].map((id,i)=>{
      const high=id===upper, color=i?'#8dd9ee':'#f2bd75';
      const path=curve?Array.from({length:101},(_,j)=>{
        const u=40+2*j;
        return (j?'L':'M')+(34+u)+' '+(150-(high?4800:2000)/u);
      }).join(' '):'M34 150 L274 '+(high?30:95);
      return `<path d="${path}" stroke="${color}" fill="none" stroke-width="2.6"/>
        <text fill="${color}" x="${curve?116:279}" y="${curve?(high?78:119):(high?35:100)}">${id}</text>`;
    }).join('');
    el.insertAdjacentHTML('beforeend',`<svg class="cal-gas-plot" style="display:block;width:min(100%,320px);margin:8px auto" viewBox="0 0 320 180" role="img" aria-label="橫軸 ${x}，縱軸 ${y}，${upper} 的${curve?'曲線':'直線'}在上方" font-size="17" fill="currentColor">
      <path d="M34 12V150H304" fill="none" stroke="currentColor"/>
      <text x="9" y="25">${y}</text><text x="15" y="165">0</text><text x="296" y="173" text-anchor="end">${x}</text>${lines}</svg>`);
  }
  return {labels,calculation,build,renderPlot};
})();
