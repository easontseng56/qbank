// 選修化學 I 第一章。觀念與計算使用不同子題型，混合練習依子題型輪流出題。
window.CalibrationEnergy=(()=>{
  const labels={
    identify:'物質鑑定與純度',empirical:'實驗式、分子式與組成',formulaMath:'實驗式與分子式計算',
    limiting:'限量試劑與過量試劑',efficiency:'理論產量與產率觀念',yieldMath:'反應量與產率計算',
    heatKind:'反應熱種類與定義',formation:'標準生成焓與參考狀態',heatNature:'吸放熱、能量與物態',
    hessRule:'熱化學方程式與赫斯定律',bondHeat:'斷鍵、成鍵與反應熱',heatMath:'赫斯定律、生成焓與鍵能計算'
  };
  const calculation=['formulaMath','yieldMath','heatMath'];
  // 定義與實例分開，以免同一反應兼有多種意義時出現兩個正解。
  const kinds=[
    ['標準生成焓','以指定溫度下參考狀態的元素生成 1 mol 指定物態的物質','C（石墨）＋2H₂(g) → CH₄(g)','由石墨與氫氣生成 1 mol 甲烷'],
    ['燃燒焓','以 1 mol 指定物質在氧氣中完全燃燒為基準','CH₄(g)＋2O₂(g) → CO₂(g)＋2H₂O(l)','完全燃燒 1 mol 甲烷，並指定水為液態'],
    ['中和焓','以酸與鹼中和生成 1 mol 水為基準','HCl(aq)＋NaOH(aq) → NaCl(aq)＋H₂O(l)','酸鹼中和生成 1 mol 水'],
    ['溶解焓','以 1 mol 溶質溶入指定量溶劑形成指定濃度溶液為基準','NaCl(s) → Na⁺(aq)＋Cl⁻(aq)','1 mol 氯化鈉溶於指定量的水'],
    ['熔化焓','以 1 mol 固體在熔點轉為同種物質的液體為基準','H₂O(s) → H₂O(l)','冰轉為液態水，化學組成不變'],
    ['汽化焓','以 1 mol 液體轉為同種物質的氣體為基準','H₂O(l) → H₂O(g)','液態水轉為水蒸氣'],
    ['昇華焓','以 1 mol 固體直接轉為同種物質的氣體為基準','CO₂(s) → CO₂(g)','乾冰直接轉為氣態二氧化碳']
  ];
  function build(){
    const {ask,match,pools}=window.CalibrationFoundation.createBuilder('I',labels);
    const data=window.CALIBRATION_EXTENSION_DATA;
    for(const [key,ids] of Object.entries({formulaMath:[2,3],yieldMath:[8,9,10],heatMath:[28,29,30]}))
      for(const id of ids)pools[key].push(...window.CalibrationPractice.pool(id));
    const why=r=>r[0]+'的定義'+r[1]+'。例如'+r[3]+'。';
    match('heatKind',kinds,0,1,x=>'描述'+x+'時，應採用哪一項基準？',why,'definition');
    match('heatKind',kinds,1,0,x=>x+'，這是哪一種焓變的定義？',why,'term');
    match('heatKind',kinds,2,0,x=>'各物質均取標準狀態。下列過程對應哪一種焓變？ '+x,why,'equation');
    match('heatKind',kinds,0,2,x=>'下列何式直接對應'+x+'？各物質均取標準狀態。',why,'example');

    // 每個情境有自己的判斷依據和誤解，可換題幹方向與選項。
    function concept(key,stem,correct,reason,wrong,variant){
      ask(key,stem,correct,reason,wrong,labels[key],variant);
    }
    for(const [eq,product,fuel] of [
      ['C（石墨）＋O₂(g) → CO₂(g)','CO₂(g)','石墨'],
      ['H₂(g)＋½O₂(g) → H₂O(l)','H₂O(l)','氫氣']
    ]){
      const both='同時符合兩種定義';
      const reason='由參考狀態的元素生成 1 mol '+product+'，也恰好完全燃燒 1 mol '+fuel+'。';
      concept('heatKind','25 °C、標準狀態下，'+eq+' 的 ΔH° 與產物的標準莫耳生成焓、燃料的標準莫耳燃燒焓有何關係？',both,reason,[
        ['僅符合生成焓','也滿足燃燒 1 mol 燃料的條件。'],['僅符合燃燒焓','起始物也符合元素參考狀態的條件。'],['兩者都不符合',reason]
      ],'both');
    }
    const misconceptions=[
      ['某反應加入催化劑後反應加快','在初態與終態相同時，ΔH 不變','催化劑改變反應途徑和活化能，初、終態焓差不變'],
      ['某燃料點火後才開始持續放熱','放熱反應仍可能需要先克服活化能','啟動反應需要的能量與反應前後的焓差是不同的量'],
      ['某反應的 ΔH 為負','只根據焓變無法推斷反應快慢','反應快慢還與活化能、濃度、溫度等因素有關'],
      ['某反應在定壓下吸熱','若只有體積功，系統焓會增加','定壓且只有體積功時，系統吸收的熱等於焓變'],
      ['比較兩種不同鹽類的溶解焓','必須分別考慮分離粒子與水合的能量變化','溶解可能放熱，也可能吸熱，須比較各步的能量變化'],
      ['比較稀強酸、強鹼的中和焓','每生成 1 mol 水的焓變通常相近','反應核心皆為氫離子與氫氧根離子結合生成水'],
      ['以弱酸取代強酸和強鹼中和','還要考慮弱酸解離所伴隨的焓變','弱酸未完全解離，測得的熱效應也包含解離過程']
    ];
    for(const [scene,answer,why] of misconceptions){
      concept('heatNature',scene+'。下列推論何者正確？',answer,why+'。',[
        ['放熱反應一定比吸熱反應快','焓變的正負無法決定反應速率。'],
        ['加入催化劑一定使反應放出更多熱','催化劑不改變相同初、終態間的焓差。'],
        ['溶解和中和的焓變必定相等','兩者的初、終態與反應過程不同。'],
        ['反應焓只由反應物決定','還必須知道生成物、物態及反應量。']
      ],'interpret');
    }
    const states=[
      ['碳','C（石墨）','C（鑽石）','CO₂(g)','石墨'],
      ['氧','O₂(g)','O₃(g)','H₂O(l)','氧氣'],
      ['氫','H₂(g)','H(g)','H₂O(g)','氫氣'],
      ['氮','N₂(g)','N(g)','NH₃(g)','氮氣'],
      ['溴','Br₂(l)','Br₂(g)','HBr(g)','液態溴'],
      ['碘','I₂(s)','I₂(g)','HI(g)','固態碘'],
      ['氯','Cl₂(g)','Cl(g)','HCl(g)','氯氣'],
      ['硫','S（斜方硫）','S（單斜硫）','SO₂(g)','斜方硫']
    ];
    for(const [element,ref,other,compound,desc] of states){
      const rule='在 25 °C、1 bar 下，'+element+'的參考狀態為'+desc+'，其標準生成焓按定義為零。';
      concept('formation','25 °C、1 bar 下，哪一項的標準生成焓按定義為零？（考慮'+element+'元素）',ref,rule,[
        [other,'雖是元素的單質或原子，卻未採用該元素的參考狀態。'],
        [compound,'化合物的標準生成焓沒有規定為零。'],['以上皆為零','只有參考狀態的元素適用這項約定。']
      ],'zero');
      concept('formation','同學認為「'+other+' 只含一種元素，所以 25 °C 的標準生成焓必為零」。如何判斷？',
        '錯，須以 '+ref+' 為參考狀態',rule,[
          ['對，單質的生成焓一律為零','必須確認元素的參考狀態。'],
          ['對，只要壓力為 1 bar 即可','標準壓力無法取代對物態與同素異形體的要求。'],
          ['錯，所有單質的生成焓都大於零',rule]
        ],'reference');
    }
    for(const [product,reactants,double,indirect] of [
      ['H₂O(l)','H₂(g)＋½O₂(g)','2H₂(g)＋O₂(g)','H₂O(g)'],
      ['CO₂(g)','C（石墨）＋O₂(g)','2C（石墨）＋2O₂(g)','CO(g)＋½O₂(g)'],
      ['NO(g)','½N₂(g)＋½O₂(g)','N₂(g)＋O₂(g)','NO₂(g) → NO(g)＋½O₂(g)'],
      ['HCl(g)','½H₂(g)＋½Cl₂(g)','H₂(g)＋Cl₂(g)','NaCl(s)＋½H₂SO₄(l) → ½Na₂SO₄(s)＋HCl(g)'],
      ['SO₂(g)','S（斜方硫）＋O₂(g)','2S（斜方硫）＋2O₂(g)','SO₃(g) → SO₂(g)＋½O₂(g)']
    ]){
      concept('formation','25 °C 時，各物質取標準狀態。哪條方程式的 ΔH° 直接等於 '+product+' 的標準莫耳生成焓？',
        reactants+' → '+product,'從參考狀態的元素出發，生成恰好 1 mol '+product+'。係數可為分數。',[
          [double+' → 2'+product,'生成 2 mol，焓變需除以 2。'],
          [product+' → '+reactants,'反應方向顛倒，焓變符號相反。'],
          [indirect.includes('→')?indirect:indirect+' → '+product,'起始物含化合物，未從參考狀態的元素出發。']
        ],'formationEquation');
    }
    const thermal=data.thermoFacts.map(r=>[r.process,r.heat==='放熱',r.rule]);
    thermal.push(['乙醇完全燃燒',true,'燃燒時系統放出熱量。'],['水蒸氣凝華成冰',true,'氣體直接轉成固體，向外放熱。'],
      ['碳酸鈣受熱分解成氧化鈣和二氧化碳',false,'這項分解反應需要從環境吸熱。'],['水在凝固點結冰',true,'水凝固時放出熱量。']);
    for(const [process,out,rule] of thermal){
      const stem='定壓下只涉及體積功，以'+process+'的物質為系統。';
      const why=rule+'系統'+(out?'放出熱量，焓降低，ΔH＜0。':'吸收熱量，焓升高，ΔH＞0。');
      const flow=['系統放熱，環境吸熱','系統吸熱，環境放熱','系統和環境同時吸熱','系統和環境同時放熱'];
      concept('heatNature',stem+'只考慮系統與環境間的熱交換，熱量如何傳遞？',flow[out?0:1],why,
        flow.map((x,i)=>[x,i>1?'系統與環境交換的熱量大小相等、符號相反。':why]),'flow');
      const levels=['終態焓較低，ΔH＜0','終態焓較高，ΔH＞0','終態焓較低，ΔH＞0','終態焓較高，ΔH＜0'];
      concept('heatNature',stem+'若畫出焓變化圖，終態和初態相比如何？',levels[out?0:1],why,
        levels.map((x,i)=>[x,i>1?'ΔH 等於終態焓減初態焓，符號與高低關係不符。':why]),'level');
        pools.heatNature.at(-1).solutionArt=['heat',out];
    }
    for(const [j,fuel] of ['氫氣','甲烷','乙醇','丙烷','丁烷','甲醇'].entries()){
        const i=j%2,phase=i?'水蒸氣':'液態水';
        const options=['甲放熱較多，ΔH 更負','乙放熱較多，ΔH 更負','兩者放熱相同','放熱較多者 ΔH 更正'];
        const other=i?'液態水':'水蒸氣';
        const why='水蒸氣凝結還會放熱，生成液態水的反應焓更負。';
        concept('heatNature','同溫、同壓下，等量'+fuel+'完全燃燒，其餘條件相同。甲生成'+phase+'，乙生成'+other+'，何者正確？',
          options[i],why,options.map((x,j)=>[x,(j===2?'焓取決於物態。':j===3?'系統放熱越多，反應焓越負。':'')+why]),'phase');
    }

    const reactions=data.stoichiometry;
    for(const {equation} of reactions){


      const premise='固定溫度及各物質的物態。反應 '+equation+' 的焓變為 ΔH（非零）。';
      const variants=[
        ['把反應方向反轉','−ΔH','反向時初態與終態互換，焓變大小相同、符號相反。'],
        ['所有係數同時加倍','2ΔH','反應量加倍，焓變也加倍。'],
        ['改用另一條反應途徑，到達完全相同的終態','ΔH','焓是狀態函數，只由初、終態決定。'],
        ['改成逆反應，所有係數再減半','−½ΔH','先反向變號，再按反應量減半。']
      ];
      for(const [action,ans,reason] of variants){
        concept('hessRule',premise+action+'，新的焓變為何？',ans,reason,variants.map(([a,v])=>[v,'此值對應「'+a+'」。'+reason]),action);
      }

      for(const [dir,sign] of [['正向',0],['逆向',1]]){
        const options=['右側總和減左側總和','左側總和減右側總和','兩側總和相加','只計右側總和'];
        const why='標準反應焓等於生成物的標準生成焓加權總和減反應物的加權總和。'+dir+'生成物在'+(sign?'左':'右')+'側。';
        concept('hessRule','依 '+equation+'，左右兩側的標準生成焓皆已乘係數再加總。求'+dir+'反應的標準反應焓，通用的運算規則為何？',
          options[sign],why,options.map(x=>[x,why]),'formationMethod');
      }
    }
    for(const [a,b,ab] of [['H','H','H₂'],['Cl','Cl','Cl₂'],['Br','Br','Br₂'],['F','F','F₂'],['H','Cl','HCl'],['H','Br','HBr'],['H','F','HF'],['I','I','I₂']]){
      const atoms=a===b?'2'+a+'(g)':a+'(g)＋'+b+'(g)';
      for(const breaking of [true,false]){
        const eq=breaking?ab+'(g) → '+atoms:atoms+' → '+ab+'(g)';
        const choices=['斷鍵，吸熱','成鍵，放熱','斷鍵，放熱','成鍵，吸熱'];
        const reason=breaking?'將氣態分子拆成分離的氣態原子，需要輸入能量。':'氣態原子結合形成穩定化學鍵，釋放能量。';
        concept('bondHeat','只考慮氣相過程 '+eq+'，此過程的熱效應為何？',choices[breaking?0:1],reason,
          choices.map(x=>[x,reason]),'bondDirection');
      }
    }
    for(const [relation,ans,why] of [['大於','吸熱，ΔH＞0','斷鍵吸收較多'],['小於','放熱，ΔH＜0','成鍵釋放較多'],['等於','ΔH 約為零','兩者大致抵銷']]){
      const opts=['吸熱，ΔH＞0','放熱，ΔH＜0','ΔH 約為零','只要斷鍵就一定放熱'];
      concept('bondHeat','用平均鍵能估算氣相反應。若斷鍵吸收的總能量'+relation+'成鍵釋放的總能量，此反應的熱效應為何？',ans,
        '以斷鍵吸收量減去成鍵釋放量，'+why+'。',opts.map(x=>[x,'斷鍵吸熱、成鍵放熱，須比較兩者的總量。']),'netEnergy');
    }
    const samples=[
      ['熔點','固定壓力下觀察純晶體熔化時的溫度','混入少量可溶雜質通常使熔點下降且熔化範圍變寬'],
      ['沸點','液體蒸氣壓等於外壓時的溫度','比較不同樣品時須固定外壓'],
      ['密度','同溫同壓下比較單位體積的質量','同一均勻物質取樣量不同，密度相同'],
      ['溶解度','一定條件下，每 100 g 溶劑最多能溶解的溶質質量','須指定溫度與溶劑種類'],
      ['層析','比較各成分在固定相與移動相中的移動差異','在相同條件下與已知標準品比較，有助辨認成分'],
      ['焰色試驗','以火焰中受激粒子發出的特徵光辨識金屬元素','不同元素具有不同的電子能階']
    ];
    const explain=r=>r[0]+'的判斷依據為「'+r[1]+'」。'+r[2]+'。';
    match('identify',samples,0,1,x=>'利用'+x+'鑑定物質時，觀察依據是什麼？',explain,'property');
    match('identify',samples,1,0,x=>x+'，這項鑑定依據最符合何者？',explain,'observation');
    for(const x of ['熔點','沸點','密度','溶解度']){
      concept('identify','在相同測定條件下，未知物與標準品的'+x+'相同，可以推論什麼？',
        '與標準品相符，仍須以其他性質交叉確認','不同物質可能具有相同或非常接近的'+x+'，單一數據無法唯一確認身分。',[
          ['已證明兩者是同一種純物質','單一性質相同不足以證明物質相同。'],['兩者的樣品質量一定相同','此性質不決定樣品的總質量。'],['兩者的分子量必定相等','不能只從這一項性質確定分子量。']
        ],'purity');
    }
    const species=[['葡萄糖','C₆H₁₂O₆','CH₂O'],['乙酸','C₂H₄O₂','CH₂O'],['乙烯','C₂H₄','CH₂'],['丙烯','C₃H₆','CH₂'],['過氧化氫','H₂O₂','HO'],['苯','C₆H₆','CH'],['乙炔','C₂H₂','CH'],['乙烷','C₂H₆','CH₃'],['水','H₂O','H₂O'],['氨','NH₃','NH₃']];
    match('empirical',species,1,2,x=>'分子式為 '+x+'，其實驗式為何？',r=>r[0]+'的分子式 '+r[1]+' 將下標約成最簡整數比，即得 '+r[2]+'。','simplify');
    for(const [i,[a,f,emp]] of species.entries())for(const [b,g,other] of species.slice(i+1)){
      const same=emp===other;
      const choices=['相同','不同'];
      const why=a+'的最簡式為 '+emp+'，'+b+'為 '+other+'。最簡式相同才有相同的元素質量百分組成。';
      concept('empirical',a+'（'+f+'）與'+b+'（'+g+'）的實驗式是否相同？',choices[same?0:1],why,choices.map(x=>[x,why]),'sameRatio');
    }
    for(const {terms,equation} of reactions){
      if(equation.split('→')[0].split('＋').length!==2)continue;
      const [[a,x],[b,y]]=terms;
      for(const [used,left] of [[a,b],[b,a]]){
        const reason=used+' 已耗盡，'+left+' 仍有剩餘，故決定產量上限的是 '+used+'。';
        concept('limiting','依 '+equation+'，僅發生此反應，反應完全後仍有 '+left+' 剩餘。哪一項正確？',used+' 為限量試劑',reason,
          [[left+' 為限量試劑','仍有剩餘的反應物是過量試劑。'],['兩者恰好用完','題目已指明有反應物剩餘。'],['兩者都過量','若兩者都有剩餘，仍可繼續反應。']],'limit');
      }
      for(const [limit,other] of [[a,b],[b,a]])for(const [action,index] of [['增加過量試劑 '+other,2],['略減少限量試劑 '+limit,1],['略增加限量試劑 '+limit,0]]){
        const opts=['增加','減少','維持不變','條件不足'];
        const why='限量試劑仍為 '+limit+'，理論產量與其起始量成正比。';
        concept('limiting','依 '+equation+'，已知 '+limit+' 為限量試劑。只'+action+'，且限量試劑種類未變，理論產量如何變化？',
          opts[index],why,opts.map(x=>[x,why]),'excess');
      }
    }
    const cases=[
      ['產物尚未乾燥便稱重','附著水分被計入產物','偏高'],
      ['過濾時部分產物隨濾液流失','收集的產物減少','偏低'],
      ['產物混有未除去的非揮發性雜質','雜質質量被併入產物','偏高'],
      ['轉移產物時有少量留在容器中','稱得的產物少於實際生成量','偏低'],
      ['以含惰性雜質的限量試劑總重當成純品計算','理論產量被高估','偏低'],
      ['計算產物淨重時忘記扣除濾紙質量','把濾紙的質量當作產物','偏高']
    ];
    for(const [event,reason,direction] of cases){
      const steps=reason+'，因此算出的產率'+direction+'。';
      const choices=['偏高','偏低','不變','必定恰為 100%'];
      concept('efficiency',event+'，其他條件相同，算得的產率相對於正確值會如何？',direction,steps,
        choices.map(s=>[s,'產率＝實際產量 ÷ 理論產量 × 100%。'+steps]),'bias');
      for(const [match,why] of cases.filter(t=>t[0]!==event&&t[2]===direction))
        concept('efficiency','下列何者與「'+event+'」造成相同方向的產率誤差？',
        match,steps+'「'+match+'」使'+why+'，產率也會'+direction+'。',
        cases.filter(t=>t[2]!==direction).map(([e,r,d])=>[e,r+'，會使產率'+d+'。']),'compareBias');
    }
    return pools;
  }
  return {labels,calculation,build};
})();
