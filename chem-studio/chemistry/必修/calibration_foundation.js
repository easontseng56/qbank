window.CalibrationFoundation = (() => {
  const D = window.CalibrationFoundationData;
  const shuffle = xs => calibrationShuffle([...xs]);
  const labels = {
    identifyB:'物質鑑別、導電性與焰色',microB:'微觀粒子圖',chromaB:'色層分析',modelsB:'原子模型與重要實驗',compareB:'粒子數與質量比較',
    classify:'物質分類', properties:'物理與化學性質', changes:'物理與化學變化',
    method:'分離方法判斷', principle:'分離原理', tool:'實驗器材', product:'分離結果', sequence:'多步驟分離',
    dalton:'道耳頓原子說', laws:'化學基本定律', symbol:'元素名稱與符號', position:'原子序與週期表位置',
    particles:'質子、中子、電子數', ion:'原子與離子', isotope:'同位素與核種辨識',
    average:'平均原子量', abundance:'同位素豐度', weight:'原子量、分子量與式量', mole:'質量、莫耳與粒子數'
  };
  const calculation = ['properties','microB','chromaB','laws','compareB','particles','ion','average','abundance','weight','mole'];
  const fmt = n => String(+n.toFixed(6));
  function createBuilder(chapter,labels) {
    const pools = Object.fromEntries(Object.keys(labels).map(k=>[k,[]]));
    function ask(key, question, answer, reason, distractors, basis=labels[key], variant=key) {
      const wrong = new Map(shuffle(distractors));
      wrong.delete(answer);
      const binary=wrong.size===1;
      const entries = [...wrong].slice(0,3);
      if(!binary && entries.length<2) throw Error('缺少干擾選項 '+question);
      pools[key].push({question,answer,type:labels[key],forcedOpts:shuffle([answer,...entries.map(([s])=>s)]),
        _alternatives:[...wrong.keys()],optionRationales:Object.fromEntries(wrong), correctReason:reason,showExplanation:true,
        explanation:{basis,steps:reason,conclusion:answer,labels:['依據','判斷','答案']},
        ...(binary?{atomPair:true}:{}),displayMode:'text',_templateId:chapter+':'+variant});
    }
    function number(k,q,n,steps,basis,unit='',alternatives=[],variant=k) {
      const value=x=>fmt(x)+unit;
      if(['dyn','III3','IV1','IV2','IV3'].includes(chapter)&&n>0&&unit&&unit!=='%'&&unit!==' 種'&&!/電子|原子數|配位數/.test(unit)){
        alternatives=[...alternatives.filter(x=>x>=n/12&&x<=n*12),...[0.5,2,1.5,0.25,4].map(f=>n*f)]
          .filter(x=>!Number.isInteger(n)||Number.isInteger(x));
      }
      const wrong=[...new Set([...alternatives,n+1,n-1,n+2,n+3,n+4,n-2,n-3])].filter(x=>(k==='ion'||k==='heatMath'||x>=0) && (unit!=='%'||x<=100) && (unit!==' 種'||x<=6)&&(!/^(個|對|種|條|顆)$/.test(unit.trim())||Number.isInteger(x)));
      ask(k,q,value(n),steps,wrong.filter(x=>value(x)!==value(n)).filter((x,i,a)=>a.findIndex(y=>value(y)===value(x))===i).slice(0,Math.max(3,alternatives.length)).map(x=>[value(x),value(x)+' 不符合「'+basis+'」的計算結果。'+steps]),basis,variant);
      pools[k].at(-1).numeric=true;
    }
    // 每筆關係可從不同欄位反查；排除同組也正確的選項。
    function match(k,rows,from,to,prompt,why,variant=k) {
      for(const r of rows) {
        const wrong=rows.filter(t=>t[from]!==r[from] && t[to]!==r[to]).map(t=>[t[to],why(t)]);
        ask(k,prompt(r[from]),r[to],why(r),wrong,labels[k],variant);
      }
    }
    return {pools,ask,number,match};
  }
  // A01、A02、A04。A03 的彩色模型由 B1-G04 同步生成題圖、選項和詳解。
  function fillClassification(bank,shuffle){
    function add(id,level,stem,options,answer,basis,steps,pair){
      bank.push({_templateId:'B1:'+id,type:id+'　'+{A01:'物質分類',A02:'物質間的關係',A04:'分類依據'}[id],
        studyLevel:level,question:stem,forcedOpts:shuffle(options.slice()),answer,displayMode:'text',
        atomPair:options.length===2,showExplanation:true,chemExplanation:true,correctReason:steps,
        pair,explanation:{basis,steps,conclusion:answer}});
    }
    const rows=D.classification, classes=['元素（單質）','化合物','混合物'];
    const rule='先看有幾種物質。只有一種時，再看含幾種元素。';
    const explain=([n,c,reason])=>{
      if(c===2)return reason+'。樣品中有兩種以上的物質，因此是混合物。';
      const info={
        '五水合硫酸銅晶體':'結晶水的比例固定，化學式為 CuSO₄·5H₂O',
        '七水合硫酸鎂':'結晶水的比例固定，化學式為 MgSO₄·7H₂O',
        '冰與純水共存':'固態和液態都是 H₂O',
        '食鹽':'食鹽指氯化鈉（NaCl），鈉和氯以固定比例結合',
        '鐵水':'本題的鐵水指熔化的鐵（Fe），熔化只改變物態'
      };
      const fact=info[n]||'這份樣品是'+n+'（'+reason+'）';
      return fact+'。樣品中只有一種物質，'+(c?'含不同元素，屬於化合物。':'只含一種元素，屬於單質。');
    };
    const groups=classes.map((_,i)=>rows.filter(r=>r[1]===i));
    for(const row of rows){
      const [n,c]=row, pair='material:'+n;
      add('A01',1,'「'+n+'」屬於哪一類物質？',classes,classes[c],rule,explain(row),pair);
      const others=groups.filter((_,j)=>j!==c).map(xs=>shuffle(xs)[0]);
      const otherReason=others.map(([name,j])=>name+'是'+(j===0?'單質':classes[j])).join('，')+'。';
      add('A01',1,'下列哪一項是'+classes[c]+'？',[row,...others].map(x=>x[0]),n,
        rule,explain(row)+otherReason,pair);
    }
    // 同一物質可以有不同物態，同一元素也能形成不同物質。
    const purity=['純物質','混合物'];
    const cases=[
      ['冰浮在純水中','H₂O','冰與水只是物態不同'],
      ['密閉瓶內只有水與水蒸氣','H₂O','氣態和液態都是水'],
      ['乾冰與它昇華產生的氣體共存','CO₂','乾冰和產生的氣體都是二氧化碳'],
      ['鐵塊部分熔化形成鐵水','Fe','固態鐵和鐵水是同一種物質'],
      ['液態氧與氧氣共存','O₂','液態氧汽化後，分子仍是氧分子'],
      ['液態氮與氮氣共存','N₂','兩種物態都由氮分子組成'],
      ['同一塊金屬銅部分熔化','Cu','固態銅和液態銅只是排列方式不同'],
      ['純乙醇與它的蒸氣共存','C₂H₅OH','乙醇汽化後分子種類不變'],
      ['食鹽晶體磨成粗粒和細粉後放在一起','NaCl','顆粒大小不影響化學組成'],
      ['純蔗糖晶體與磨碎的純蔗糖粉放在一起','C₁₂H₂₂O₁₁','磨碎只改變顆粒大小'],
      ['氧氣與臭氧混合','','氧分子 O₂ 與臭氧分子 O₃ 都只含氧元素，卻是兩種物質'],
      ['石墨與鑽石混合','','兩者都只含碳，但碳原子的排列不同，是兩種單質'],
      ['紅磷與白磷混合','','兩者都是磷的單質，結構不同，屬於兩種物質'],
      ['冰塊浮在食鹽水中','','除了水，還有溶解的氯化鈉'],
      ['食鹽完全溶入水中','','看不到鹽粒，水和氯化鈉仍都存在'],
      ['無色的氧氣和氮氣混勻','','氣體雖然混合均勻，仍有 O₂ 和 N₂ 兩種分子'],
      ['糖水中的水分蒸發一半，糖尚未析出','','濃度增加後，溶液裡仍有糖和水'],
      ['銅和鋅製成外觀均一的黃銅','','黃銅含銅和鋅，外觀均一不代表只有一種物質'],
      ['同一瓶純水加入少量純乙醇後混勻','','乙醇與水能互溶，仍是兩種物質'],
      ['乾燥的空氣經過濾除塵','','過濾只能去除顆粒，氮氣和氧氣等氣體仍然共存']
    ];
    for(const [stem,f,reason] of cases){
      add('A01',2,stem+'。這份樣品是純物質還是混合物？',purity,purity[f?0:1],
        '判斷純物質要看物質種類，不能只看外觀或相數。',
        reason+(f?'，只有一種物質（'+f+'）。':'，所以是混合物。'),'material:'+stem);
    }

    const relations=['同素異形體','同分異構物','同一種物質','分子式不同的兩種化合物'];
    const principles=[
      '同一元素形成的不同單質，互為同素異形體。',
      '分子式相同，原子連接方式不同，兩者互為同分異構物。',
      '物態、俗名或書寫方向改變，物質不一定改變。',
      '同分異構物的分子式必須相同。'
    ];
    const relationCases=[
      [0,'氧氣（O₂）','臭氧（O₃）','兩者都只含氧元素，每個分子分別含 2 個和 3 個氧原子'],
      [0,'鑽石','石墨','兩者都由碳組成，鑽石有立體網狀結構，石墨有層狀結構'],
      [0,'紅磷','白磷','兩者都是磷元素形成的單質，磷原子的連接方式不同'],
      [0,'石墨','富勒烯（C₆₀）','石墨由碳原子形成層狀結構，C₆₀ 則由碳原子組成籠狀分子'],
      [0,'鑽石','富勒烯（C₆₀）','兩者都只含碳，分別形成網狀和籠狀結構'],
      [1,'乙醇（CH₃CH₂OH）','二甲醚（CH₃OCH₃）','分子式都是 C₂H₆O。乙醇有 O–H 鍵，二甲醚的氧連接兩個碳'],
      [1,'正丁烷（CH₃CH₂CH₂CH₃）','異丁烷（CH₃CH(CH₃)CH₃）','分子式都是 C₄H₁₀。前者的碳鏈沒有支鏈，後者有支鏈'],
      [1,'1-丙醇（CH₃CH₂CH₂OH）','2-丙醇（CH₃CH(OH)CH₃）','分子式都是 C₃H₈O。羥基分別接在末端和中間的碳原子上'],
      [1,'乙酸（CH₃COOH）','甲酸甲酯（HCOOCH₃）','分子式都是 C₂H₄O₂。前者有 O–H 鍵，後者沒有'],
      [1,'丙醛（CH₃CH₂CHO）','丙酮（CH₃COCH₃）','分子式都是 C₃H₆O。與氧形成雙鍵的碳分別在碳鏈末端與中間'],
      [2,'冰','水蒸氣','兩者都是 H₂O，差別在於物態'],
      [2,'乾冰','二氧化碳氣體','兩者都是 CO₂，一個是固態，一個是氣態'],
      [2,'鐵塊','鐵水','兩者都是鐵，只是物態不同'],
      [2,'食鹽','氯化鈉','食鹽是氯化鈉（NaCl）的俗名'],
      [2,'CH₃CH₂OH','HOCH₂CH₃','由另一端讀，原子連接方式完全相同，兩者都是乙醇'],
      [3,'一氧化碳（CO）','二氧化碳（CO₂）','每個分子含的氧原子數不同，兩者都是碳和氧形成的化合物'],
      [3,'水（H₂O）','過氧化氫（H₂O₂）','兩種分子中的氧原子數不同，不能只看含有的元素種類'],
      [3,'甲烷（CH₄）','乙烷（C₂H₆）','兩者都含碳和氫，碳、氫原子數卻都不同'],
      [3,'二氧化硫（SO₂）','三氧化硫（SO₃）','兩者都含硫和氧，但氧原子數不同'],
      [3,'乙烯（C₂H₄）','乙炔（C₂H₂）','碳原子數相同，氫原子數不同']
    ];
    for(const [i,a,b,why] of relationCases)
      add('A02',1,a+'與'+b+'有何關係？',relations,relations[i],principles[i],why+'。','relation:'+a+'|'+b);

    // 同一判準正問能否斷定，反問找反例。每個替換材料連同其證據一起選取。
    const claims=[
      ['只含一種元素','純物質',['氧氣','鑽石','蒸餾水'],[
        ['氧氣與臭氧混合','兩者都只含氧元素，但 O₂ 與 O₃ 是兩種物質'],
        ['鑽石與石墨混合','兩者都只含碳元素，但原子的排列不同，是兩種物質'],
        ['紅磷與白磷混合','兩者都只含磷元素，卻是兩種不同的單質']]],
      ['含兩種元素','化合物',['純水','二氧化碳','氧氣'],[
        ['氫氣和氧氣混合但未反應','含氫、氧兩種元素，兩種氣體仍各自存在'],
        ['硫粉與鐵粉混合但未反應','硫和鐵是兩種元素，混合後仍可分辨兩種單質'],
        ['銅屑和鋁屑混合','含銅和鋁兩種元素，兩種金屬仍各自存在']]],
      ['只有一相','純物質',['純水','分層的油水','氧氣'],[
        ['澄清食鹽水','食鹽水只有一個液相，卻含有氯化鈉和水'],
        ['乾燥潔淨的空氣','只有一個氣相，卻含氮氣和氧氣等多種物質'],
        ['澄清糖水','只有一個液相，卻含糖和水']]],
      ['有兩相','混合物',['油和水分層','砂與水混合','純水蒸氣'],[
        ['冰與純水共存','冰和純水分屬固、液兩相，卻都是 H₂O'],
        ['乾冰與二氧化碳氣體共存','固態和氣態是兩相，卻都是 CO₂'],
        ['液態氧與氧氣共存','液態和氣態是兩相，卻都是 O₂']]],
      ['是無色透明的液體','純物質',['純水','純乙醇','油水分層'],[
        ['澄清糖水','糖水無色透明，仍含有糖和水'],
        ['澄清食鹽水','食鹽水無色透明，仍含有鹽和水']]],
      ['含有兩種物質','化合物',['二氧化碳','氯化鈉','氧化鎂'],[
        ['氦氣和氧氣混合','氦氣和氧氣各自存在，整體是混合物'],
        ['糖和食鹽混合','兩種化合物混在一起，整體是混合物']]],
      ['只含一種分子','單質',['氧氣','氮氣','氫氣'],[
        ['二氧化碳','只有 CO₂ 分子，每個分子含碳和氧兩種元素'],
        ['甲烷','只有 CH₄ 分子，每個分子含碳和氫兩種元素']]],
      ['每個分子都由兩個原子組成','單質',['氧氣（O₂）','氫氣（H₂）','水（H₂O）'],[
        ['一氧化碳（CO）','每個分子有碳和氧兩個原子，屬於化合物'],
        ['氯化氫（HCl）','每個分子有氫和氯兩個原子，屬於化合物']]]
    ];
    const sufficient=[
      ['只含一種物質','純物質','純物質的判準就是只含一種物質'],
      ['是只含一種元素的純物質','單質','一種元素組成的純物質就是單質'],
      ['是含兩種元素的純物質','化合物','已知只有一種物質，且有兩種元素化合在一起'],
      ['由兩種不同的單質混合而成，且未反應','混合物','兩種單質都還存在，樣品中有兩種物質'],
      ['含有兩種不同的化合物','混合物','每一種化合物都是一種物質，兩者共存就有至少兩種物質'],
      ['只由同一種單原子粒子組成','單質','粒子全相同且每個只有一個原子，例如氦氣'],
      ['只含一種分子，每個分子含兩種元素','化合物','一種分子代表一種物質，每個分子又含兩種元素'],
      ['含有兩種結構不同的同素異形體','混合物','同素異形體雖由同一元素組成，仍是不同的單質']
    ];
    function infer(given,target,yes,why){
      add('A04',1,'已知某樣品'+given+'。能否確定它是'+target+'？',['能','不能'],yes?'能':'不能',
        yes?'這些條件足以判斷物質的類別。':'只要有一個反例，就不能確定。',why+'。','evidence:'+given);
    }
    for(const [condition,target,why] of sufficient)infer(condition,target,true,why);
    for(const [given,target,other,examples] of claims){
      const [name,reason]=shuffle(examples)[0];
      infer(given,target,false,'例如「'+name+'」，'+reason);
      for(const [ans,why] of examples)
        add('A04',2,'有人說「'+given+'，就一定是'+target+'」。哪個例子能推翻這個說法？',
          [ans,...other],ans,'反例要符合前面的條件，卻不符合後面的結論。',why+'。','evidence:'+given);
    }
  }
  function build() {
    const {shuffle}=CalibrationDrills.examples(100);
    const {pools,ask,number,match}=createBuilder('B1',labels);
    const {methods}=D;
    fillClassification(pools.classify,shuffle);
    for(const [k,kind] of [['properties','性質'],['changes','變化']]) {
      const rows=D[k];
      for(const [i,[name,why]] of rows.entries()) {
        const physical=i<rows.length/2, tag=(physical?'物理':'化學')+kind;
        const alt=rows.filter((_,j)=>(j<rows.length/2)!==physical);
        ask(k,'下列何者屬於'+tag+'？',name,why+'，屬於'+tag+'。',alt.map(([x,y])=>[x,y+'，屬於'+(physical?'化學':'物理')+kind+'。']),'判斷是否涉及生成新物質');
        const opposite=(physical?'化學':'物理')+kind;
        ask(k,'「'+name+'」屬於哪一種'+kind+'？',tag,why+'，屬於'+tag+'。',
          [[opposite,'應考慮是否涉及新物質的生成。'+why+'。']],'判斷是否涉及生成新物質','reason');
      }
    }
    const relation=r=>r[0]+'利用的原理為「'+r[1]+'」。';
    const byMethod=new Map(methods.map(r=>[r[0],r]));
    for(const [mix,goal,answer,wrong] of D.goals){
      ask('method','欲從「'+mix+'」進行分離，目標是'+goal+'。下列何者最適合？',
          answer,relation(byMethod.get(answer)),wrong.map(x=>[x,relation(byMethod.get(x))]),'由回收目標選擇方法','goal');
    }
    // 再結晶可能包含熱過濾及冷卻結晶，分液也常是萃取的一個步驟。
    // 避開把彼此包含的步驟與完整流程放入同一選項集。
    function methodMatch(key,rows,from,to,stem,why,id){
      const overlaps=[['過濾','減壓抽濾'],['減壓抽濾','再結晶'],['冷卻結晶','再結晶'],['過濾','再結晶'],['液液萃取','分液']];
      for(const row of rows){
        const candidates=rows.filter(x=>x!==row&&!overlaps.some(pair=>pair.includes(row[0])&&pair.includes(x[0])));
        ask(key,stem(row[from]),row[to],why(row),candidates.map(x=>[x[to],why(x)]),labels[key],id||key);
      }
    }
    methodMatch('method',methods,3,0,x=>'處理'+x+'。對應哪種方法？',relation);
    methodMatch('method',methods,0,3,x=>'哪個操作情境最符合「'+x+'」？',relation,'reverse');
    methodMatch('principle',methods,0,1,x=>x+'的主要原理為何？',relation);
    methodMatch('principle',methods,1,0,x=>'「'+x+'」對應哪一種方法？',relation,'reverse');
    methodMatch('tool',methods,2,0,x=>'「'+x+'」整體描述哪一種分離方法？',r=>r[2]+'，對應'+r[0]+'。');
    methodMatch('tool',methods,0,2,x=>'下列哪組器材與完整操作最符合'+x+'？',r=>r[2]+'，對應'+r[0]+'。','reverse');
    const alternatives={
      過濾:['水','濾液'],蒸發:['水','原濃度的食鹽水'],簡單蒸餾:['氯化鈉','原濃度的食鹽水'],
      分餾:['較不易揮發的成分','兩成分比例與原液相同'],冷卻結晶:['水','硝酸鉀水溶液'],
      液液萃取:['油','水'],分液:['食用油','油水等量混合液'],
      層析:['在此條件下移動最慢的色素','最易留在起點的色素'],
      昇華:['砂粒','碘與砂粒等量混合物'],磁選:['石英砂','石英砂與鐵粉等量混合物'],
      離心:['澄清的水','與原液濃度相同的懸浮液'],傾析:['清水','水蒸氣'],
      再結晶:['不溶雜質','溶液'],減壓抽濾:['濾液','溶於濾液中的雜質']
    };
    for(const [m,p,,s,place,result] of methods) {
      ask('product',s+'。'+place+(place.endsWith('為')||place.endsWith('代表')?'何者？':'主要收集到什麼？'),
        result,m+'的原理為「'+p+'」，此處得到'+result+'。',alternatives[m].map(x=>[x,p+'，故此處得到'+result+'。']));
    }
    for(const salt of D.salts) {
      ask('method','為何一般濾紙無法從澄清的'+salt+'水溶液中分離出已溶解的鹽？','水合離子可隨水通過濾紙','溶解後的離子遠小於一般濾紙孔隙。',[
        ['鹽已完全蒸發','鹽仍溶在水中。'],['離子比濾紙孔隙大','這樣反而會被截留。'],['水分子不能通過濾紙','濾液中含有水。']
      ],'過濾與粒徑','error');
      for(const solid of D.residues) {
        const mix=salt+'、'+solid+'與足量水充分混合，鹽完全溶解且各物質不反應。';
        const reason=solid+'不溶，留在濾紙上，'+salt+'溶於水，隨濾液通過。';
        ask('product',mix+'用一般濾紙過濾，濾渣為何？',solid,reason,[[salt,'鹽已溶解。'],['水','水會通過濾紙。'],[salt+'水溶液','這是濾液。']]);
        for(const recover of [false,true]) {
          const end=recover?'簡單蒸餾':'蒸發至乾';
          const intro='鐵粉、'+salt+'與'+solid+'混合。先乾式取出鐵粉，再分離其餘固體，最後'+(recover?'回收純水':'讓水逸散只留下乾鹽')+'。應依何順序操作？';
          ask('sequence',intro,'磁選 → 加水 → 過濾 → '+end,reason+'最後以'+end+'達成目標。',[
            ['磁選 → 過濾 → 加水 → '+end,'過濾前須加水溶解鹽。'],
            ['加水 → 磁選 → 過濾 → '+end,'題設要求先處理乾混合物。'],
            ['磁選 → 加水 → 過濾 → '+(recover?'蒸發至乾':'簡單蒸餾'),recover?'未冷凝收集水。':'題設要求讓水直接逸散。']
          ]);
        }
      }
    }

    const theory=r=>r[2]+'。';
    match('dalton',D.dalton,0,1,x=>'檢視「'+x+'」這項主張，哪一項最直接提供修正或支持的依據？',theory);
    match('dalton',D.dalton,1,0,x=>'「'+x+'」最直接用來檢驗哪個原子說命題？',theory,'reverse');
    const lawRows=[
      ['密閉容器中反應前後總質量相等','質量守恆定律','比較封閉系統的反應前後總質量'],
      ['不同來源的純水中氫氧質量比固定','定比定律','比較同一化合物的元素質量比'],
      ['固定碳質量後，CO 和 CO₂ 中氧質量比為 1 比 2','倍比定律','比較同兩元素形成不同化合物時的質量關係'],
      ['同溫同壓下，反應氣體的體積比為簡單整數比','氣體化合體積定律','比較氣體反應的體積比']
    ];
    for(const [fact,law,why] of lawRows.slice(0,3)) ask('laws',fact+'，直接說明哪個定律？',law,why+'。',lawRows.map(([,l,w])=>[l,w+'。']));
    for(let n=1;n<=16;n++) {
      const a=shuffle([3,4,5,6,7,8,9])[0]*n,b=shuffle([2,3,5,7])[0]*n;
      number('laws','密閉容器中，'+(a+b)+' g 反應物完全轉化為兩種產物。一種重 '+a+' g，另一種重多少？',b,(a+b)+' − '+a+' ＝ '+b+' g','質量守恆',' g',[a,a+b,a+2*b],'conserve');
    }
    const elements=ELECTRON_DATA.filter(e=>e.z<=20||D.extraSymbols.includes(e.s));
    const table=elements.map(e=>[e.cn,e.s,String(e.z),'第 '+e.p+' 週期、第 '+e.iupac+' 族']);
    const loc=r=>r[0]+'（'+r[1]+'）原子序為 '+r[2]+'，位於'+r[3]+'。';
    match('symbol',table,0,1,x=>x+'的元素符號為何？',loc);
    match('symbol',table,1,0,x=>'符號 '+x+' 代表哪個元素？',loc,'reverse');
    match('position',table.filter((_,i)=>elements[i].z<=20),1,2,x=>x+' 的原子序為何？',loc);
    for(const [field,label] of [['p','週期'],['iupac','族']]){
      const positions=elements.filter(e=>e.z<=20).map(e=>[e.z,'第'+e[field]+label,e.cn]);
      match('position',positions,0,1,x=>'原子序為'+x+'的元素位於第幾'+label+'？',r=>r[2]+'位於'+r[1]+'。','location');
    }
    match('position',table.filter((_,i)=>elements[i].z<=20),3,1,x=>x+'的元素符號為何？',loc,'reverse');
    for(const [z,a,q] of D.nuclei) {
      const el=elements.find(e=>e.z===z);
      for(const charge of new Set([0,q])) {
        const atom=periodicMakeParticle(el,charge,a);
        const text=periodicParticleLabel(atom)+'（原子序 '+z+'、質量數 '+a+'）';
        const steps='質子數 '+z+'，中子數 '+a+' − '+z+' ＝ '+atom.n+'，電子數 '+z+' − ('+charge+') ＝ '+atom.e+'。';
        for(const [k,v] of [['質子',z],['中子',atom.n],['電子',atom.e]])
          number('particles',(k==='質子'?'質量數為 '+a+'、中子數為 '+atom.n+' 的粒子':text)+'有幾個'+k+'？',v,steps,'質子數＝質量數−中子數，電子數＝質子數−電荷數','',[z,a,atom.n,atom.e,z+charge],k);
        number('ion','某粒子有 '+z+' 個質子和 '+atom.e+' 個電子，電荷數是多少？',charge,
          z+' − '+atom.e+' ＝ '+charge,'電荷數＝質子數−電子數','',[-charge,0,1,-1,2,-2,3,-3],'charge');
      }
      const pair='原子序 '+z+'、質量數 '+a+' 的原子';
      const describe=(x,y)=>'原子序 '+x+'、質量數 '+y;
      ask('isotope','下列假想核種中，何者與'+pair+'互為同位素？',describe(z,a+1),'質子數同為 '+z+'，中子數相差 1。',[
        [describe(z+1,a),'原子序不同。'],[describe(z+2,a+2),'中子數相同，但原子序不同。'],[describe(z,a),'這是同一核種。']
      ],'同位素的原子序相同，質量數不同');
    }
    for(const lo of [10,12,16,20,24,28,32,35,40,54,60,72,79,90])for(const gap of [1,2,4]) {
      const hi=lo+gap, intro='假想元素僅有兩種同位素，相對質量為 '+lo+' 與 '+hi+'。';
      for(const p of [10,20,25,40,60,75,80,90]) {
        const avg=lo+gap*p/100, light=100-p;
        const basis='平均原子量＝各同位素相對質量乘豐度後相加';
        const expr=lo+' × '+light+'% ＋ '+hi+' × '+p+'% ＝ '+fmt(avg);
        number('average',intro+'較重者占 '+p+'%，平均原子量為何？',avg,expr,basis,'',[lo,hi,lo+gap/2,hi-gap*p/100],'mean');
        number('average','假想元素只有兩種同位素，較輕者相對質量為 '+lo+'、占 '+light+'%，平均原子量為 '+fmt(avg)+'。較重者相對質量為何？',hi,
          '('+fmt(avg)+' − '+lo+' × '+light+'%) ÷ '+p+'% ＝ '+hi,basis,'',[avg,lo,lo+gap/2],'mass');
        number('abundance',intro+'平均原子量為 '+fmt(avg)+'。較重者豐度為何？',p,
          '('+fmt(avg)+' − '+lo+') ÷ ('+hi+' − '+lo+') ＝ '+p+'%','較重者豐度＝平均值與輕者之差除以兩者質量差','%',[light,50,100-p/2],'inverse');
        const nearer=p>50?'較重者':'較輕者';
        ask('isotope',intro+'平均原子量為 '+fmt(avg)+'，哪一種同位素的豐度較高？',nearer,'平均值較接近'+nearer+'，因此其豐度較大。',[
          [p>50?'較輕者':'較重者','平均值離它較遠。'],['兩者相同','若相同，平均應為 '+(lo+gap/2)+'。'],['無法判斷','已知只有兩種，可由加權平均判斷。']
        ],'豐度與加權平均','near');
      }
      ask('isotope',intro+'較重者比例提高但未達 100%，平均原子量如何變化？','上升但小於 '+hi,'平均值向較重者靠近，兩者仍有正豐度。',[
        ['下降','較重者權重增加使平均上升。'],['不變','兩者質量不同，改變權重會影響平均。'],['大於 '+hi,'加權平均無法超過較重者。']
      ],'加權平均的範圍','trend');
    }
    pools.mole.push(...window.CalibrationPractice.pool(6));
    return pools;
  }
  return {build,labels,calculation,createBuilder};
})();
