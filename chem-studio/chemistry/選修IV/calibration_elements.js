// IV-3：以同一問法輪換材料。專題是篩選條件，不為每個元素建立獨立題型。
window.CalibrationElements=(()=>{
  const sections=[
    ['3-1 主族金屬',['elMain','elMainRx']],
    ['3-2 過渡金屬與相關金屬',['elMetal','elIon']],
    ['3-3 碳族與類金屬',['elCarbon','elOx']],
    ['3-4 非金屬',['elNon','elFamily']],
    ['3-5 元素與氣體製備',['elPrep','elGas']],
    ['3-6 離子檢驗',['elTest','elUnknown']],
    ['另選練習（預設關閉）',['elLattice']]
  ];
  const labels={elMain:'金屬特性與族內比較',elMainRx:'反應產物與反應量',
    elMetal:'元素特性與用途',elIon:'離子顏色與 d 電子數',
    elCarbon:'結構、性質與用途',elOx:'化合物與氧化數',
    elNon:'單質與化合物特性',elFamily:'鹵素趨勢與特例',
    elPrep:'由產物選製法',elGas:'氣體辨識、集氣與產量',
    elTest:'試劑與現象',elUnknown:'由觀察反推離子',elLattice:'晶格、晶胞與堆積'};
  const calculation=['elMain','elMainRx','elMetal','elIon','elCarbon','elOx','elFamily','elGas','elLattice'];
  const groups=['1A','2A','7A','鈍氣'];
  const elements=ELECTRON_DATA.filter(e=>e.z<=36||[47,50,78,79,82].includes(e.z));
  const topics=[...groups.map(g=>[g,g+'通則']),...elements.map(e=>[e.s,e.s+'　'+e.cn])];
  const names=Object.fromEntries(elements.map(e=>[e.s,e.cn+'（'+e.s+'）']));
  function build(topic=''){
    const {pools,ask,number}=window.CalibrationFoundation.createBuilder('IV3',labels);
    function mark(k,tags,rows,extra={}){
      const q=pools[k].at(-1);
      q.topics=tags.split(' ');
      if(rows){q.diagram={rows};q.figureId=JSON.stringify(rows);}
      Object.assign(q,extra);
    }
    function choice(k,tags,stem,answer,choices,why,variant,rows,extra){
      ask(k,stem,answer,why,choices.map(o=>[o,why]),labels[k],variant);
      mark(k,tags,rows,extra);
    }
    // 每列的特徵在同組中唯一。選單一元素時只用正向題，避免篩選器直接洩題。
    function traits(k,rows){
      for(const [s,clue,why] of rows){
        const noble=x=>['He','Ne','Ar','Kr'].includes(x);
        const others=rows.filter(r=>r[0]!==s&&noble(r[0])===noble(s));
        const reason=names[s]+'：'+why+'。';
        const id='trait-'+s;
        ask(k,names[s]+' 符合哪一項特徵？',clue,reason,
          others.map(([x,c])=>[c,'這項特徵對應'+names[x]+'。'+reason]),labels[k],'property');
        mark(k,s,null,{pair:id});
        ask(k,'哪一元素符合下列特徵？'+clue,names[s],reason,
          others.map(([x,c])=>[names[x],names[x]+'的特徵為「'+c+'」。'+reason]),labels[k],'identify');
        mark(k,'',null,{pair:id});
      }
    }
    traits('elMain',[
      ['Li','最輕的金屬，能與氮氣直接生成氮化物','可與氮形成 Li₃N'],
      ['Na','第三週期鹼金屬，與過量氧燃燒主要生成過氧化物','Na₂O₂ 含過氧根'],
      ['K','第四週期鹼金屬，在過量氧中燃燒主要形成超氧化物','KO₂ 含超氧根'],
      ['Be','第二週期鹼土金屬，氫氧化物具兩性','Be(OH)₂ 能與強酸或強鹼反應'],
      ['Mg','第三週期鹼土金屬，燃燒時發強烈白光','在氧氣中生成 MgO'],
      ['Ca','第四週期鹼土金屬，氧化物俗稱生石灰','CaO 與水生成熟石灰'],
      ['Al','第三週期金屬，表面形成緻密兩性氧化物','Al₂O₃ 薄膜保護內部金屬'],
      ['Ga','第四週期第 13 族金屬，熔點接近 30 °C','純鎵在略高於室溫時就能熔化']
    ]);
    traits('elMetal',[
      ['Sc','常見三價離子為 3d⁰','Sc³⁺ 與 Ar 等電子'],
      ['Ti','常用於人造關節，二氧化物是白色顏料','TiO₂ 常作白色顏料'],
      ['V','最高價氧化物 M₂O₅ 常作接觸法製硫酸的催化劑','V₂O₅ 催化 SO₂ 氧化'],
      ['Cr','不鏽鋼中的關鍵鈍化元素，含氧酸根可呈黃色或橙色','鉻酸根與二鉻酸根可相互轉換'],
      ['Mn','常見紫色含氧酸根中，中心金屬為 +7 價','MnO₄⁻ 呈紫色'],
      ['Fe','鋼的主要成分，常見 +2、+3 價','鐵的氧化態會影響水溶液顏色'],
      ['Co','無水二氯化物為藍色，六水合物為粉紅色','CoCl₂ 的水合狀態影響顏色'],
      ['Ni','第四週期第10族金屬，常用於催化油脂氫化','鎳可作氫化催化劑'],
      ['Cu','紅棕色金屬，與鋅形成黃銅','黃銅主要由銅與鋅組成'],
      ['Zn','常見二價離子為3d¹⁰，鍍在鐵上可作犧牲陽極','鋅比鐵易氧化，可保護鐵'],
      ['Ag','常見一價離子與氯離子生成可溶於稀氨水的白色沉澱','AgCl 可形成二氨合銀離子而溶解'],
      ['Au','黃色貴金屬，延展性極佳，可製成金箔','金不易被空氣氧化'],
      ['Pt','標準氫電極中常用的金屬導體與催化表面','鉑提供導電及氫氣吸附表面']
    ]);
    traits('elCarbon',[
      ['B','三氟化物為平面三角形，中心原子能接受孤電子對','BF₃ 中心原子周圍僅有六個價電子'],
      ['C','同素異形體中有層狀導體與三維網狀絕緣體','石墨能沿層面導電，金剛石通常不導電'],
      ['Si','地殼中含量僅次於氧，二氧化物為石英主要成分','石英是 SiO₂ 的晶型'],
      ['Ge','早期電晶體的半導體材料，位在矽的正下方','鍺與矽同族'],
      ['As','可與鎵形成半導體，也可作矽的施體摻雜元素','砷有五個價電子'],
      ['Sn','馬口鐵表面的鍍層金屬，常見二價離子可作還原劑','Sn²⁺ 可氧化成 Sn⁴⁺'],
      ['Pb','汽車啟動用傳統蓄電池放電時，正極的二氧化物轉為硫酸鹽','PbO₂ 中的鉛由 +4 降到 +2']
    ]);
    traits('elNon',[
      ['H','最輕的元素，在鹼金屬氫化物中為 −1 價','NaH 中氫為 −1，H₂ 中為 0'],
      ['He','最輕的鈍氣，基態只有兩個電子','1s² 已填滿第一層'],
      ['Ne','第二週期鈍氣，低壓放電呈橙紅光','氖常用於發光招牌'],
      ['Ar','乾燥空氣中含量最高的鈍氣','氬約占乾燥空氣體積的 0.93%'],
      ['Kr','基態最外層為 4s²4p⁶','氪的 4p 次殼層全滿'],
      ['N','空氣中最主要的氣體，分子具有三鍵','N₂ 的鍵解離能高'],
      ['P','同素異形體包括白色分子固體和紅色聚合固體','白磷由 P₄ 分子組成，紅磷具有聚合結構'],
      ['O','有雙原子與具強氧化性的三原子氣態單質','O₂ 和 O₃ 為同素異形體'],
      ['S','常溫下常見黃色環狀八原子分子晶體','斜方硫含 S₈ 分子'],
      ['Se','灰色單質具有光導性','硒的導電性可隨光照改變'],
      ['F','電負度最大的元素，在一般化合物中只有 −1 價','F₂ 為單質，氧化數為 0'],
      ['Cl','黃綠色雙原子氣體，與水反應生成鹽酸和次氯酸','Cl₂ 與水發生自身氧化還原'],
      ['Br','25 °C、1 atm 下呈紅棕色液體的非金屬','溴在室溫下為液體']
    ]);
    // 相同提示搭配多組對象及同維度的干擾選項。
    function series(k,id,stem,rows,options){
      for(const [tag,item,ans,why] of rows){
        const m=tag;
        const formulas=['Li','Na','K'].includes(m)
          ? (ans.endsWith('CO₃')?['₂CO₃','HCO₃','OH','₂O']:ans.endsWith('N')?['₃N','N₃','₂N','N']:['₂O','₂O₂','O₂','O'])
          : m==='Al'?['₂O₃','O','O₂','₂O']:ans.endsWith('N₂')?['₃N₂','₂N₃','N','N₂']:['O','(OH)₂','CO₃','O₂'];
        choice(k,tag,stem.replace('@',item),ans,id==='product'?formulas.map(x=>m+x):options||rows.map(r=>r[2]),why,id);
        if(id==='halogenOx')pools[k].at(-1).numeric=true;
      }
    }
    series('elMainRx','product','@，主要生成哪種金屬化合物？',[
      ['Li','鋰與氮氣直接化合','Li₃N','Li⁺ 與 N³⁻ 以 3 比 1 結合。'],
      ['Li','鋰在氧氣中燃燒','Li₂O','鋰主要形成普通氧化物。'],
      ['Na','鈉在過量氧氣中燃燒','Na₂O₂','過氧根為 O₂²⁻。'],
      ['K','鉀在過量氧氣中燃燒','KO₂','超氧根為 O₂⁻。'],
      ['Mg','鎂與高溫水蒸氣反應','MgO','Mg ＋ H₂O(g) → MgO ＋ H₂。'],
      ['Mg','鎂在氮氣中燃燒','Mg₃N₂','Mg²⁺ 與 N³⁻ 以 3 比 2 結合。'],
      ['Ca','生石灰加水','Ca(OH)₂','CaO 加水形成熟石灰。'],
      ['Ca','石灰石充分煅燒','CaO','CaCO₃ → CaO ＋ CO₂。'],
      ['Al','鋁在氧氣中燃燒','Al₂O₃','Al³⁺ 與 O²⁻ 的數量比為 2 比 3。'],
      ['Na','碳酸氫鈉充分受熱分解','Na₂CO₃','2NaHCO₃ → Na₂CO₃ ＋ CO₂ ＋ H₂O。']
    ]);
    series('elMetal','application','@，常用何種金屬？',[
      ['Pt Au Ag','製作標準氫電極時','Pt','鉑可吸附氫並傳導電子。'],
      ['Pt Au Ag','利用室溫導電率最高的純金屬製作接點','Ag','常溫下銀的導電率高於銅。'],
      ['Pt Au Ag','製作延展性極高、呈黃色且耐氧化的金屬箔','Au','金具有極佳的延展性。'],
      ['Pt Au Ag','製作硫酸銅精煉槽的可溶性粗金屬陽極','Cu','粗銅於陽極氧化。']
    ]);
    {
      const k='elNon';
      for(const topic of ['He','Ne','Ar','Kr']){
        const rank=['He','Ne','Ar','Kr'].indexOf(topic);
        for(const [label,idx] of [['沸點由低到高',rank],['同溫同壓下理想氣體密度由大到小',3-rank]]){
          choice(k,topic,'He、Ne、Ar、Kr 依'+label+'排序，'+topic+' 排第幾？',
            String(idx+1),['1','2','3','4'],'由 He 到 Kr，沸點與相同條件下的氣體密度均依序升高。','nobleRank');
        }
      }
    }
    const axes=['增大','減小','不變'];
    for(const [g,k,range] of [['1A','elMain','Li → Na → K'],['2A','elMain','Be → Mg → Ca'],['7A','elFamily','F → Cl → Br → I'],['鈍氣','elNon','Ne → Ar → Kr']]){
      const trends=[['最外層電子數',2],['第一游離能',1]];
      if(g==='7A')trends.push(['單質的常壓沸點',0],['電負度',1],['單質的標準氧化力',1],['鹵離子的標準還原力',0]);
      else if(g==='鈍氣')trends.push(['常壓沸點',0],['同溫同壓的理想氣體密度',0]);
      else trends.push(['金屬原子半徑',0],['常見陽離子的電荷數',2],['金屬性',0]);
      for(const [prop,index] of trends){
        const symbols=range.split(' → ');
        if(index===2)symbols.length=3;
        const answer=index===2?'皆相同':symbols[index===0?symbols.length-1:0];
        const ion=prop==='鹵離子的標準還原力',labels=ion?symbols.map(s=>s+'⁻'):symbols;
        const degree=/性|力/.test(prop)?'最強':/沸點|游離能|電負度/.test(prop)?'最高':prop==='最外層電子數'?'最多':'最大';
        choice(k,g,ion?'標準狀態下，下列哪一種鹵離子的還原力最強？':'下列元素中，何者的'+prop+degree+'？',ion?answer+'⁻':answer,
          labels.length===3?[...labels,'皆相同']:labels,
          range+' 由上往下，'+prop+axes[index]+'。','trend'+g);
      }
      const symbols=range.split(' → ');
      for(const [i,a] of symbols.entries())for(const b of symbols.slice(i+1)){
        for(const [prop,ans] of [['第一游離能較高',a],['原子半徑較大',b]]){
          choice(k,g,'比較'+a+'與'+b+'，哪一種元素的'+prop+'？',ans,[a,b],range+'由上往下，原子半徑增大，第一游離能減小。','compareFamily');
        }
      }
    }
    series('elFamily','halide','@，應選哪一種氫鹵酸？',[
      ['7A F','在稀水溶液中屬弱酸','HF','H−F 鍵很強，HF 在水中只部分解離。'],
      ['7A Cl','其純氫鹵化物的常壓沸點最低','HCl','HF 有氫鍵，HBr 和 HI 的分散力較大。'],
      ['7A Br','對應的鹵離子生成淡黃色、可溶於濃氨水的鹵化銀','HBr','AgBr 可溶於濃氨水。'],
      ['7A','對應鹵離子的還原力最強','HI','I⁻ 在四種鹵離子中最容易被氧化。'],
      ['7A F','純氫鹵化物分子間有顯著氫鍵','HF','氟的電負度高、半徑小。'],
      ['7A F','對應的鹵化銀易溶於水','HF','AgF 可溶，AgCl、AgBr、AgI 難溶。'],
      ['7A Cl','對應的鹵化銀為白色且可溶於稀氨水','HCl','AgCl 可與氨形成可溶性錯離子。']
    ]);
    series('elFamily','halogenOx','@，指定原子的氧化數為何？',[
      ['F','F₂ 中的 F','0','單質中原子的氧化數為 0。'],
      ['F','OF₂ 中的 F','−1','氟在化合物中為 −1，氧為 +2。'],
      ['F','O₂F₂ 中的 O','+1','兩個 F 合計 −2，兩個等價 O 合計 +2。'],
      ['F','OF₂ 中的 O','+2','每個 F 為 −1，故 O 為 +2。'],
      ['Cl','HClO 中的 Cl','+1','氫為 +1，氧為 −2。'],
      ['Cl','ClO₂⁻ 中的 Cl','+3','兩個氧共 −4，總電荷 −1。'],
      ['Cl','ClO₃⁻ 中的 Cl','+5','三個氧共 −6，總電荷 −1。'],
      ['Cl','ClO₄⁻ 中的 Cl','+7','四個氧共 −8，總電荷 −1。']
    ]);
    for(const [a,b] of [['Zn','Fe'],['Zn','Cu'],['Fe','Cu'],['Mg','Fe'],['Cu','Ag'],['Fe','Ag']]){
      for(const reverse of [false,true]){
        const metal=reverse?b:a,ion=reverse?a:b;
        const ionText=ion+(ion==='Ag'?'⁺':'²⁺');
        choice('elMetal',a+' '+b,'依表將金屬片放入對應鹽溶液，忽略鈍化，依一般金屬活動性只考慮金屬置換。何種金屬會新析出？',
          reverse?'無金屬析出':b,[a,b,'兩者均析出','無金屬析出'],
          a+' 比 '+b+' 活潑，'+a+' 能置換出 '+b+'，反向則不行。','displacement',
          [['金屬片','溶液陽離子'],[metal,ionText]]);
      }
    }
    for(const [a,b,c] of [['Cl₂','Br⁻','Br₂'],['Cl₂','I⁻','I₂'],['Br₂','I⁻','I₂']]){
      for(const rev of [false,true]){
        const x=rev?c:a,y=rev?a.slice(0,-1)+'⁻':b;
        choice('elFamily','7A '+(a==='Cl₂'?'Cl':'Br'),x+' 與含 '+y+' 的水溶液混合，依一般鹵素置換規則，生成哪種新鹵素單質？',
          rev?'不置換':c,['Cl₂','Br₂','I₂','不置換'],'氧化力 Cl₂ ＞ Br₂ ＞ I₂。'+a+' 可氧化 '+b+'，逆向不自發。','replace');
      }
    }
    series('elNon','species','@，對應哪個化學式？',[
      ['H','使油脂氫化的雙原子氣體','H₂','氫加成到碳碳雙鍵。'],
      ['N','接觸空氣後氧化成紅棕色氣體的無色氮氧化物','NO','2NO ＋ O₂ → 2NO₂。'],
      ['N','可二聚為 N₂O₄ 的紅棕色氣體','NO₂','2NO₂ ⇌ N₂O₄。'],
      ['N','使濕潤紅色石蕊試紙變藍的氫化物','NH₃','氨接受質子使水溶液呈鹼性。'],
      ['P','白磷的分子式','P₄','四個磷原子排列成四面體。'],
      ['O','能在平流層吸收紫外線的三原子單質','O₃','臭氧為氧的同素異形體。'],
      ['O','氧的氧化數為 −1 的氫氧二元化合物','H₂O₂','過氧化氫含過氧鍵。'],
      ['S','可使酸性高錳酸鉀溶液褪色的硫氧化物','SO₂','硫由 +4 氧化至 +6。'],
      ['S','與水化合直接生成硫酸的硫氧化物','SO₃','SO₃ ＋ H₂O → H₂SO₄。'],
      ['F O','氧為 +2 價的二元化合物','OF₂','兩個 F 各為 −1。'],
      ['Cl','氯水中具漂白作用的弱酸','HClO','次氯酸具有氧化性。'],
      ['Cl','氯為 +7 價的含氧酸','HClO₄','四個氧合計 −8，氫為 +1。']
    ]);
    series('elCarbon','structure','@，對應哪一種材料？',[
      ['C','碳原子呈三維四面體網狀排列','金剛石','每個碳原子與四個碳原子相連。'],
      ['C','由多層六角碳網堆疊，沿層面易導電','石墨','層內有離域電子。'],
      ['C','單層蜂巢狀碳原子薄片','石墨烯','石墨烯是一層碳網。'],
      ['C','由足球狀六十碳分子形成的晶體','C₆₀ 晶體','C₆₀ 分子間以分散力為主。'],
      ['Si','由矽氧四面體共用頂點形成的二氧化矽晶體','石英','每個氧連接兩個矽，矽氧比為 1 比 2。'],
      ['Si B','以三價硼少量摻入純矽，電洞為主要載子','p 型矽','硼比矽少一個價電子。'],
      ['Si As','以五價砷少量摻入純矽，電子為主要載子','n 型矽','砷比矽多一個價電子。'],
      ['C','固態二氧化碳，常壓下升華','乾冰','CO₂ 分子間以分散力為主。']
    ]);
    series('elCarbon','role','@在此反應中扮演何種角色？',[
      ['Sn','Sn²⁺ → Sn⁴⁺。Sn²⁺','還原劑','Sn 由 +2 升至 +4，失去兩個電子。'],
      ['Sn','Sn⁴⁺ → Sn²⁺。Sn⁴⁺','氧化劑','Sn 由 +4 降至 +2，得到兩個電子。'],
      ['Pb','PbO₂ → Pb²⁺。PbO₂','氧化劑','Pb 由 +4 降至 +2。'],
      ['Pb','Pb → PbSO₄。Pb','還原劑','Pb 由 0 升至 +2。'],
      ['C','CO → CO₂。CO','還原劑','碳由 +2 升至 +4。'],
      ['Si','SiO₂ → Si。SiO₂','氧化劑','矽由 +4 降至 0。'],
      ['C','CO₂ ＋ CaO → CaCO₃。CO₂','兩者皆非','反應前後碳均為 +4。']
    ],['氧化劑','還原劑','兼具兩者','兩者皆非']);
    for(const [s,items] of Object.entries({
      C:[['CO',2],['CO₂',4],['CH₄',-4],['HCO₃⁻',4],['C₂O₄²⁻',3]],
      Si:[['SiO₂',4],['SiCl₄',4],['Mg₂Si',-4]],Ge:[['GeO₂',4],['GeCl₂',2]],
      Sn:[['SnO',2],['SnCl₄',4],['SnCl₂',2],['SnO₂',4]],Pb:[['PbO₂',4],['PbS',2],['PbSO₄',2],['PbO',2]],
      B:[['BF₃',3],['B₂O₃',3]],As:[['As₂O₃',3],['As₂O₅',5]]
    }))for(const [f,n] of items){
      const sign=x=>x>0?'+'+x:String(x).replace('-','−');
      choice('elOx',s,f+' 中 '+s+' 的氧化數為何？',sign(n),[n,-n,0,1,2,3,4,5].map(sign),
        '氧化數總和等於粒子電荷。依式中原子個數與其餘元素的氧化數配平，'+s+' 為 '+sign(n)+'。','oxidation');
      pools.elOx.at(-1).numeric=true;
    }
    for(const [s,charge] of [['Sc',3],['Ti',3],['Ti',4],['V',3],['V',2],['Cr',3],['Mn',2],['Fe',2],['Fe',3],['Co',2],['Ni',2],['Cu',1],['Cu',2],['Zn',2]]){
      const z=elements.find(e=>e.s===s).z,n=z-18-charge;
      number('elIon',s+(charge===1?'':'⁰¹²³⁴'[charge])+'⁺ 的基態組態中有幾個 3d 電子？',n,
        '原子序 '+z+'，扣除離子失去的 '+charge+' 個電子及 [Ar] 的 18 個電子，剩 '+n+' 個 3d 電子。','先移除 4s 電子','',[0,2,4,5,6,8,10],'dCount');
      mark('elIon',s);
    }
    series('elIon','colour','@，通常呈什麼顏色？',[
      ['Fe','新鮮稀 Fe²⁺ 水溶液','淡綠色','水合亞鐵離子常呈淡綠色。'],
      ['Fe','Fe(OH)₃ 沉澱','紅褐色','氫氧化鐵呈紅褐色。'],
      ['Cr','CrO₄²⁻ 水溶液','黃色','鉻酸根呈黃色。'],
      ['Cr','Cr₂O₇²⁻ 水溶液','橙色','二鉻酸根呈橙色。'],
      ['Mn','稀 MnO₄⁻ 水溶液','紫色','高錳酸根呈紫色。'],
      ['Mn','強鹼性 MnO₄²⁻ 水溶液','綠色','錳酸根呈綠色。'],
      ['Cu','稀 CuSO₄ 水溶液','藍色','水合銅離子呈藍色。'],
      ['Cu','Cu²⁺ 加過量氨水所得溶液','深藍色','銅氨錯離子呈深藍色。'],
      ['Co','CoCl₂·6H₂O 晶體','粉紅色','六水合氯化鈷呈粉紅色。'],
      ['Co','無水 CoCl₂ 固體','藍色','無水氯化鈷呈藍色。']
    ],['淡綠色','紅褐色','黃色','橙色','紫色','綠色','藍色','深藍色','粉紅色']);
    const gases=[
      ['N','N₂','氯化銨與亞硝酸鈉的水溶液在適當溫度下反應','NH₄⁺ ＋ NO₂⁻ → N₂ ＋ 2H₂O'],
      ['N','NH₃','氯化銨與氫氧化鈉溶液共熱','NH₄⁺ ＋ OH⁻ → NH₃ ＋ H₂O'],
      ['O','O₂','過氧化氫經二氧化錳催化分解','2H₂O₂ → 2H₂O ＋ O₂'],
      ['H Zn','H₂','鋅與稀鹽酸反應','Zn ＋ 2H⁺ → Zn²⁺ ＋ H₂'],
      ['C Ca','CO₂','碳酸鈣與稀鹽酸反應','CaCO₃ ＋ 2H⁺ → Ca²⁺ ＋ CO₂ ＋ H₂O'],
      ['C','CO','高溫下將二氧化碳通過過量熾熱碳','C ＋ CO₂ → 2CO'],
      ['S','SO₂','硫在空氣中燃燒','S ＋ O₂ → SO₂'],
      ['N Cu','NO','銅與稀硝酸反應，氣體未接觸空氣','3Cu ＋ 8HNO₃ → 3Cu(NO₃)₂ ＋ 2NO ＋ 4H₂O'],
      ['N Cu','NO₂','銅與濃硝酸反應（按單體表示）','Cu ＋ 4HNO₃ → Cu(NO₃)₂ ＋ 2NO₂ ＋ 2H₂O'],
      ['Cl Na','Cl₂','電解熔融 NaCl，取陽極產物','2Cl⁻ → Cl₂ ＋ 2e⁻'],
      ['Cl H','HCl','氫與氯直接化合','H₂ ＋ Cl₂ → 2HCl']
    ];
    const recipes=[
      ['NaNO₂ ＋ NH₄Cl','NaNO₃ ＋ NH₄Cl','NaNO₂ ＋ NaCl','NaOH ＋ NH₄Cl'],
      ['NH₄Cl ＋ NaOH','NH₄Cl ＋ NaNO₂','NH₄Cl ＋ NaNO₃','NaCl ＋ NaOH'],
      ['H₂O₂ ＋ MnO₂','H₂O ＋ MnO₂','H₂O₂ ＋ Na₂SO₃（過量）','H₂O ＋ Na₂SO₃'],
      ['Zn ＋ 稀鹽酸','Cu ＋ 稀鹽酸','ZnO ＋ 稀鹽酸','ZnCO₃ ＋ 稀鹽酸'],
      ['CaCO₃ ＋ 稀鹽酸','CaSO₃ ＋ 稀鹽酸','CaO ＋ 稀鹽酸','Ca ＋ 稀鹽酸'],
      ['CO₂ 通過過量熾熱碳','CO₂ 通過過量石灰水','CO 通過過量灼熱 CuO','CO 在過量氧中燃燒'],
      ['Na₂SO₃ ＋ 稀鹽酸','Na₂SO₄ ＋ 稀鹽酸','Na₂S ＋ 稀鹽酸','Na₂CO₃ ＋ 稀鹽酸'],
      ['Cu ＋ 稀硝酸','Cu ＋ 濃硝酸','CuO ＋ 稀硝酸','CuCO₃ ＋ 稀硝酸'],
      ['Cu ＋ 濃硝酸','Cu ＋ 稀硝酸','CuO ＋ 濃硝酸','CuCO₃ ＋ 濃硝酸'],
      ['熔融 NaCl 陽極','熔融 NaCl 陰極','濃食鹽水陰極','硫酸鈉水溶液陽極'],
      ['H₂ 與 Cl₂ 化合','Cl₂ 與 NaOH 溶液反應','H₂ 與 O₂ 化合','Na 與 Cl₂ 化合']
    ];
    for(const [i,[tags,g,rx,eq]] of gases.entries()){
      const context=['水溶液適度加熱','水溶液加熱','常溫混合','常溫反應','常溫反應','依所列條件反應','常溫反應','氣體未接觸空氣','氣體未接觸空氣，按單體表示','惰性電極電解','依所列條件反應'][i];
      const why=i===0?'NH₄⁺ 中的氮為 −3，NO₂⁻ 中為 +3。NO₃⁻ 中為 +5，不能直接替代。':i===6?'SO₃²⁻ ＋ 2H⁺ → SO₂ ＋ H₂O。':eq+'。';
      choice('elPrep',tags,context+'，哪一選項可主要產生 '+g+'？',recipes[i][0],recipes[i],why,'target',null,{pair:g});
      const candidates=tags.startsWith('N')?['N₂','NH₃','NO','NO₂']:tags.startsWith('C')?['CO','CO₂','H₂','O₂']:g==='SO₂'?['SO₂','H₂S','SO₃','O₂']:['H₂','O₂','Cl₂','HCl'];
      choice('elGas',tags,rx+'，主要生成哪種氣體？',g,candidates,eq+'。','gas');
      mark('elGas',tags,null,{pair:g});
    }
    series('elPrep','industry','工業上通常用哪種方法取得@？',[
      ['Na','金屬鈉','電解熔融氯化鈉','水溶液中水優先於鈉離子在陰極還原。'],
      ['Al','金屬鋁','電解溶於熔融冰晶石的氧化鋁','鋁的活性高，工業上採熔鹽電解。'],
      ['Fe','高爐生鐵','以 CO 等還原鐵礦','一氧化碳可還原氧化鐵。'],
      ['N O Ar','大量氮氣、氧氣及氬氣','分餾液態空氣','利用沸點差異分離，不生成新元素。'],
      ['Si','粗矽','高溫下以碳還原石英','SiO₂ ＋ 2C → Si ＋ 2CO。'],
      ['Mg','金屬鎂（氯化物電解法）','電解熔融氯化鎂','Mg²⁺ 在陰極得到兩個電子。']
    ]);
    series('elGas','gasEvidence','候選氣體為 H₂、O₂、CO₂、NH₃。@，是哪種氣體？',[
      ['H','完全燃燒後只生成水','H₂','氫燃燒生成水。'],
      ['O','能使帶火星的木條復燃','O₂','四種氣體中氧氣可助燃。'],
      ['C','少量通入足量澄清石灰水，產生白色沉澱','CO₂','生成碳酸鈣沉澱。'],
      ['N','能使濕潤紅色石蕊試紙變藍','NH₃','氨溶於水生成 OH⁻。']
    ]);
    for(const [s,g,ok,why] of [
      ['N','NH₃','生石灰','氨會被酸性乾燥劑吸收，也會和無水氯化鈣結合。'],
      ['C','CO₂','無水氯化鈣','二氧化碳能與鹼性乾燥劑反應。'],
      ['Cl','HCl','濃硫酸','氯化氫會被鹼性乾燥劑消耗。']
    ]){
      choice('elGas',s,'要移除 '+g+' 中的水蒸氣且保留原氣體，應選哪種乾燥劑？',ok,
        g==='NH₃'?[ok,'濃硫酸','無水氯化鈣','五氧化二磷']:[ok,'生石灰','固體氫氧化鈉','鹼石灰'],why,'drying');
    }
    const methods=['排水集氣','向下排空氣','向上排空氣','以上皆不適合'];
    for(const [s,g,light,wet] of [['H','H₂',true,true],['N','N₂',true,true],['O','O₂',false,true],['Cl','HCl',false,false],['N','NH₃',true,false],['S','SO₂',false,false],['C','CO₂',false,false]]){
      choice('elGas',s,'收集 '+g+'，難溶且不與水反應時優先排水，否則依密度排空氣。應用哪一法？',
        methods[wet?0:light?1:2],methods,wet?g+' 難溶於水，依題意選排水。':g+' 會溶於水或與水反應，密度比空氣'+(light?'小，將空氣向下排。':'大，將空氣向上排。'),'collect');
    }
    for(const [k,tags,material,product,a,b] of [
      ['elMainRx','Li','Li 與過量氮氣','Li₃N',3,1],['elMainRx','Na','Na 與過量水','NaOH',1,1],
      ['elMainRx','K','K 與過量氧氣（只生成超氧化物）','KO₂',1,1],['elMainRx','Al','Al 與過量氧氣','Al₂O₃',2,1],
      ['elMainRx','Ca','CaCO₃ 完全煅燒','CaO',1,1],['elMainRx','Mg','Mg 與過量氮氣','Mg₃N₂',3,1],
      ['elGas','Na H','Na 與過量水','H₂',2,1],['elGas','Al','Al 與過量稀鹽酸','H₂',2,3],
      ['elGas','N Cu','Cu 與過量稀硝酸（氣體未接觸空氣）','NO',3,2],
      ['elGas','O','H₂O₂ 完全分解','O₂',2,1],['elGas','H Zn','Zn 與過量稀鹽酸','H₂',1,1],
      ['elGas','N','NH₄Cl 與過量 NaOH 共熱','NH₃',1,1],['elGas','C Ca','CaCO₃ 與過量鹽酸','CO₂',1,1],
      ['elGas','N','NH₄Cl 與過量 NaNO₂ 溶液反應（忽略副反應）','N₂',1,1]
    ])for(const n of [0.06,0.12,0.3,0.6]){
      number(k,(k==='elGas'?'依表中反應物用量，':n+' mol ')+material+'，求 '+product+' 的理論產量。',n*b/a,
        '反應物與指定產物的係數比為 '+a+' 比 '+b+'。產量＝'+n+' × '+b+' ÷ '+a+' mol。','依係數比換算',' mol',[n,n/2,n*2,n/3,n*3],'amount');
      mark(k,tags,k==='elGas'?[['反應物','起始量 (mol)'],[material.split(' ')[0],n]]:null);
    }
    // 分樣試驗共用一張判讀表。相同線索不放在同一題的其他選項中。
    const tests=[
      ['在空氣中將新鮮待測液分成兩份，分別逐滴加入NaOH水溶液和氨水至過量。', ['NaOH','氨水'],[
        ['Al','Al³⁺','先生成白色沉澱，隨後溶解','白色沉澱不溶解'],['Zn','Zn²⁺','先生成白色沉澱，隨後溶解','先生成白色沉澱，隨後溶解'],
        ['Mg','Mg²⁺','白色沉澱不溶解','白色沉澱不溶解'],['Cu','Cu²⁺','藍色沉澱不溶解','溶液最後呈深藍色'],
        ['Fe','Fe³⁺','紅褐色沉澱','紅褐色沉澱'],['Fe','Fe²⁺','灰綠色沉澱逐漸變為褐色','灰綠色沉澱逐漸變為褐色']]],
      ['以稀硝酸酸化後加 AgNO₃，若有沉澱，洗淨後再試氨水。',['AgNO₃','氨水'],[
        ['Cl Ag','Cl⁻','白色沉澱','稀氨水可溶'],['Br Ag','Br⁻','淡黃色沉澱','濃氨水才溶'],
        ['Ag','I⁻','黃色沉澱','濃氨水不溶'],['F Ag','F⁻','無沉澱','無須再試']]],
      ['先加入 BaCl₂ 溶液，再加入足量稀鹽酸。',['BaCl₂','稀鹽酸'],[
        ['S','SO₄²⁻','白色沉澱','沉澱不溶'],['C','CO₃²⁻','白色沉澱','溶解並冒泡'],
        ['P','PO₄³⁻','白色沉澱','溶解無氣泡'],['N','NO₃⁻','無沉澱','無明顯變化']]]
    ];
    const evidence={
      'Al³⁺':'Al(OH)₃ 具兩性，能溶於過量強鹼生成 [Al(OH)₄]⁻，通常不溶於過量氨水。',
      'Zn²⁺':'Zn(OH)₂ 在過量 NaOH 中形成 [Zn(OH)₄]²⁻，在過量氨水中形成 [Zn(NH₃)₄]²⁺，兩者均使沉澱溶解。',
      'Mg²⁺':'Mg(OH)₂ 在這兩種過量試劑中都不會明顯溶解。',
      'Cu²⁺':'藍色 Cu(OH)₂ 在過量氨水中形成深藍色的銅氨錯離子，在一般過量稀 NaOH 中仍為沉澱。',
      'Fe³⁺':'兩種試劑都提供 OH⁻，使 Fe³⁺ 形成紅褐色的 Fe(OH)₃。',
      'Fe²⁺':'最初生成 Fe(OH)₂，接觸空氣後逐漸被氧化，出現褐色的三價鐵沉澱。',
      'Cl⁻':'AgCl 為白色，氨與 Ag⁺ 形成 [Ag(NH₃)₂]⁺，稀氨水即可使沉澱溶解。',
      'Br⁻':'AgBr 比 AgCl 難溶，需要較高的氨濃度才能使沉澱明顯溶解。',
      'I⁻':'AgI 極難溶，即使加入濃氨水也不會明顯溶解。',
      'F⁻':'AgF 易溶於水，加硝酸銀不會生成難溶的鹵化銀。',
      'SO₄²⁻':'BaSO₄ 難溶於水，也不溶於稀鹽酸。',
      'CO₃²⁻':'BaCO₃ 遇酸溶解，碳酸根與 H⁺ 反應放出 CO₂。',
      'PO₄³⁻':'磷酸鋇遇酸溶解，磷酸根接受 H⁺，不產生氣體。',
      'NO₃⁻':'硝酸鋇易溶於水，沒有生成沉澱。'
    };
    for(const [prompt,headers,data] of tests)for(const [s,ion,x,y] of data){
      const why=ion+'：'+headers[0]+' 試驗為「'+x+'」，'+headers[1]+' 試驗為「'+y+'」。'+evidence[ion];
      const first=headers[0]==='NaOH',silver=headers[0]==='AgNO₃';
      const questions=first?['逐滴加入NaOH水溶液至過量','逐滴加入氨水至過量']:
        silver?['以稀硝酸酸化後加入AgNO₃水溶液','以稀硝酸酸化後加入AgNO₃水溶液，洗淨所得沉澱後以氨水測試其溶解性']:
        ['加入BaCl₂水溶液','加入BaCl₂水溶液後再加入足量稀鹽酸'];
      for(const j of [0,1]){
        if(j&&!first&&x==='無沉澱')continue;
        const choices=[...new Set(data.filter(r=>!j||first||r[2]!=='無沉澱').map(r=>r[j+2]))];
        choice('elTest',s,(ion==='Fe²⁺'?'在空氣中，向新鮮配製、含有':'向含有')+ion+'的待測液中'+questions[j]+'，可觀察到什麼現象？（其他離子不干擾）',j?y:x,
          choices,ion+'在此試驗中的現象為「'+(j?y:x)+'」。'+evidence[ion],'observe'+headers[0],null,{pair:ion});
      }
      ask('elUnknown',prompt+'依表判斷是哪種離子（其他離子不干擾）？',ion,why,
        data.map(r=>[r[1],r[1]+' 應觀察到「'+r[2]+'／'+r[3]+'」。']),labels.elUnknown,'infer'+headers[0]);
      mark('elUnknown','',[headers,[x,y]],{pair:ion});
    }
    for(const [s,ion,color] of [['Li','Li⁺','鮮紅色'],['Na','Na⁺','黃色'],['K','K⁺','淡紫色'],['Ca','Ca²⁺','橙紅色'],['Cu','Cu²⁺','藍綠色']]){
      choice('elTest','',ion+' 的典型焰色為何？',color,['鮮紅色','黃色','淡紫色','橙紅色','藍綠色'],
        '在無其他元素干擾下，'+ion+' 的特徵焰色為'+color+'。','flame',null,{flame:true});
    }
    for(const [type,body,face,coord,packing] of [['簡單立方',0,0,6,52],['體心立方',1,0,8,68],['面心立方',0,6,12,74]]){
      const count=1+body+face/2,rows=[['頂點數','體心原子','面心原子'],[8,body,face]];
      for(const [name,n,unit,why] of [
        ['平均原子數',count,'','8 × 1/8 ＋ '+body+' ＋ '+face+' × 1/2＝'+count],
        ['最近鄰配位數',coord,'','每顆原子有 '+coord+' 個等距最近鄰'],
        ['堆積效率（取最接近整數）',packing,'%','相切硬球所占體積約為 '+packing+'%']
      ]){
        number('elLattice','同種等大硬球組成立方晶胞，最近鄰彼此相切。求此結構的'+name+'。',n,type+'：'+why+'。','先依占位辨識晶胞',unit,unit?[52,68,74,100]:[1,2,4,6,8,12],name);
        mark('elLattice','',rows);
      }
      for(const cells of [2,4,8,27]){
        number('elLattice',cells+' 個'+type+'晶胞平均共分攤多少個原子？',cells*count,'每個晶胞分攤 '+count+' 個原子，再乘 '+cells+'。','共享原子的分攤','',[cells,cells*2,cells*4,cells*8,cells*6],'cells');
        mark('elLattice','');
      }
    }
    return pools;
  }
  // 依各節權重分配；容量不足時由尚有題目的節補足。焰色佔用檢驗名額。
  function capacity(pools){
    const rows=[...pools.values()].flat();
    const n=rows.reduce((sum,q)=>sum+(q.flame?0:q.variantCount||1),0);
    return n+Math.min(rows.filter(q=>q.flame).length,Math.floor(n/99));
  }
  function schedule(pools,total,roundRobin){
    const count=Math.min(total,capacity(pools));
    const flames=calibrationShuffle((pools.get('elTest')||[]).filter(q=>q.flame)).slice(0,Math.floor(count/100));
    const added=[...pools.keys()].filter(k=>window.ChemVisual?.byKey.has(k));
    const buckets=[...sections,['圖解練習與實驗',added]].map(([,keys],i)=>{
      const sub=new Map(keys.filter(k=>pools.has(k)).map(k=>[k,pools.get(k).filter(q=>!q.flame)]));
      const rows=roundRobin(sub,Math.min(count,capacity(sub))).sort((x,y)=>Number(!!x.q.review)-Number(!!y.q.review));
      return {weight:[15,20,15,20,20,10,10,20][i],rows,n:i===5?flames.length:0};
    });
    const deck=flames.map(q=>({key:'elTest',type:58,q})),used=new Set();
    while(deck.length<count){
      const available=buckets.filter(b=>b.rows.length);
      if(!available.length)break;
      const primary=available.filter(b=>b.rows.some(r=>!r.q.review));
      const b=(primary.length?primary:available).sort((a,b)=>(a.n+0.5)/a.weight-(b.n+0.5)/b.weight)[0];
      const idx=b.rows.findIndex(({q})=>!q.pair||!used.has(q.pair));
      const [row]=b.rows.splice(Math.max(0,idx),1);
      if(row.q.pair)used.add(row.q.pair);
      b.n++;
      deck.push(row);
    }
    return calibrationShuffle(deck);
  }
  return {sections,labels,topics,calculation,build,schedule,capacity};
})();
