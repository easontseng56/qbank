// 必修第一章。資料與題幹分離，反查題只從不符合條件的列抽取誘答。
window.CalibrationBasics=(()=>{
  const D=window.CalibrationFoundationData;

  const fmt=x=>String(+x.toFixed(6)), sub=x=>String(x).replace(/\d/g,d=>'₀₁₂₃₄₅₆₇₈₉'[d]);
  const sup=x=>String(x).replace(/\d/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
  const charge=q=>q?(Math.abs(q)>1?sup(Math.abs(q)):'')+(q>0?'⁺':'⁻'):'';
  const grid=(...rows)=>({rows});
  const svg=(alt,body,height=175)=>({alt,body,height});
  const text=(x,y,s,size=14)=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" text-anchor="middle">'+s+'</text>';
  const line=(x,y,u,v)=>'<path d="M'+x+' '+y+'L'+u+' '+v+'" stroke="currentColor" stroke-width="1.5"/>';
  function formulas(){
    const out=[];
    for(const [kind,list] of [['原子量',D.simple],['分子量',D.molecular],['式量',D.ionic]]){
      for(const raw of list.split(' ')){
        const counts={};
        // 資料表允許單層括號與水合物。中點後的係數不是下標。
        function read(s,m){
          const re=/([A-Z][a-z]?|\([A-Za-z0-9]+\))(\d*)/gy;
          for(let pos=0;pos<s.length;){
            const part=re.exec(s);
            if(!part)throw Error(raw);
            pos=re.lastIndex;
            const [,atom,n]=part,factor=m*Number(n||1);
            if(atom[0]==='(')read(atom.slice(1,-1),factor);
            else counts[atom]=(counts[atom]||0)+factor;
          }
        }
        const name=raw.split('·').map(part=>{
          const [,mult,s]=part.match(/^(\d*)(.+)$/);
          read(s,Number(mult||1));
          return mult+sub(s);
        }).join('·');
        const entries=Object.entries(counts),mass=entries.reduce((sum,[a,n])=>sum+D.weightsB1[a]*n,0);
        if(!Number.isFinite(mass))throw Error(raw);
        const info=entries.map(([a])=>a+'＝'+D.weightsB1[a]).join('、');
        const why=entries.map(([a,n])=>D.weightsB1[a]+' × '+n).join(' ＋ ')+' ＝ '+mass+'。';
        out.push({kind,name,counts,mass,info,why,atoms:entries.reduce((v,[,n])=>v+n,0)});
      }
    }
    return out;
  }
  function expand(pools,labels){
    const {shuffle,pick}=CalibrationDrills.examples(101);
    function move(src,dst,id){
      pools[src]=pools[src].filter(q=>{
        if(q._templateId!==id)return true;
        pools[dst].push({...q,type:labels[dst]});return false;
      });
    }
    move('dalton','modelsB','variant:experiment');
    move('isotope','abundance','B1:near');
    move('isotope','average','B1:trend');
    function put(k,id,t,a,options,why,diagram,numeric=false){
      a=String(a);
      const forcedOpts=shuffle([...new Set(options.map(String))]);
      if(forcedOpts.length<2||!forcedOpts.includes(a))throw Error(t);
      const q={type:labels[k],question:t,answer:a,forcedOpts,atomPair:forcedOpts.length===2,
        _templateId:'B1x:'+k+':'+id,displayMode:'text',numeric,correctReason:why,
        showExplanation:true,explanation:{basis:labels[k],steps:why,conclusion:a},
        optionRationales:Object.fromEntries(forcedOpts.filter(x=>x!==a).map(x=>[x,why]))};
      if(options.all)q._alternatives=options.all;
      if(diagram){q.diagram=diagram;q.figureId=diagram.alt||JSON.stringify(diagram.rows)}
      pools[k].push(q);return q;
    }
    const options=(a,values,n=3)=>{
      const all=[...new Set(values.map(String))].filter(x=>x!==String(a));
      return Object.assign([a,...all.slice(0,n)],{all});
    };
    function num(k,id,t,v,why,unit='',alts=[],diagram){
      const n=(fmt(v)+unit).trim();
      const wrong=[...shuffle(alts),...shuffle([v*2,v/2,v+1,v-1,v+2])].filter(x=>x>=0&&Number.isFinite(x)&&(!unit.includes('%')||x<=100))
        .filter(x=>unit||Number.isInteger(x)).map(x=>(fmt(x)+unit).trim()).filter(x=>x!==n);
      return put(k,id,t,n,options(n,wrong),why,diagram,true);
    }
    function match(k,id,rows,from,to,stem,reason){
      for(const r of rows){
        const wrong=rows.filter(y=>y[from]!==r[from]&&y[to]!==r[to]).map(y=>y[to]);
        put(k,id,stem(r[from]),r[to],options(r[to],wrong),reason(r));
      }
    }
    const yn=(k,id,t,v,why,diagram)=>put(k,id,t,v?'是':'否',['是','否'],why,diagram);
    // 1-1 同一判準以敘述、具體樣品、實驗結果及粒子圖交互檢核。
    for(const [key,label] of [['properties','性質'],['changes','變化']]){
      const rows=D[key];
      for(const [i,[name,why]] of rows.entries()){
        const phys=i<rows.length/2,tag=(phys?'物理':'化學')+label;
        put(key,'binary','「'+name+'」屬於哪一類？',tag,['物理'+label,'化學'+label],why+'。');
        for(const same of [true,false]){const group=rows.filter((r,j)=>r!==rows[i]&&(j<rows.length/2)===phys);
        const diff=rows.filter((_,j)=>(j<rows.length/2)!==phys);
        for(const [a,w] of (same?group:diff))
        put(key,same?'same':'different','下列何者與「'+name+'」的'+label+'分類'+(same?'相同':'不同')+'？',a,
          options(a,(same?diff:group).map(r=>r[0]),2),'前者屬於'+tag+'。'+a+'，'+w+'。');}
      }
    }
    for(const [feature,physical,chemical,p,c] of [
      ['出現氣泡',['水沸騰','汽水開瓶','加熱水使溶解的空氣逸出'],['鋅與稀鹽酸反應','雙氧水分解','小蘇打與白醋反應'],'氣體原本就存在或由液體汽化','反應產生新的氣體'],
      ['出現固體',['水凝固','食鹽水蒸發析晶','碘蒸氣凝華'],['鐵釘表面生成鐵鏽','鎂帶燃燒留下白色粉末','石灰水通入少量二氧化碳而混濁'],'原物質改變狀態或析出','反應產生新的固體'],
      ['顏色改變',['紅墨水加水稀釋後變淡','藍色硫酸銅溶液加水後變淡'],['銅在空氣中加熱變黑','銀飾硫化變黑','蘋果切面氧化變褐'],'加水稀釋使顏色變淡','反應產生不同物質'],
      ['吸熱',['冰熔化','乾冰昇華','液態水汽化'],['碳酸鈣受熱分解','碳酸氫鈉受熱分解'],'相變時仍為原物質','分解產生新物質']
    ])for(const a of physical)for(const b of chemical){
      const pair=shuffle([a,b]);for(const askNew of [true,false])
      put('changes','evidence','「'+pair.join('」與「')+'」都會'+feature+'。哪一項'+(askNew?'有':'沒有')+'生成新物質？',askNew?b:a,pair,a+'時，'+p+'。'+b+'時，'+c+'。');
    }
    for(const [material,d] of [['鋁',2.7],['鐵',7.9],['銅',8.9],['銀',10.5],['金',19.3],['鉛',11.3],['鋅',7.1]]){
      for(const v of [2,4,5,10]){
        const V=pick([20,30,40,50]),g=fmt(d*v),why='排水量為 '+v+' mL，密度＝'+g+' ÷ '+v+'＝'+d+' g/cm³。';
        const t='質量 '+g+' g 的實心金屬完全浸入水中，量筒讀數由 '+V+' mL 增至 '+(V+v)+' mL。';
        num('properties','density',t+'求金屬密度。',d,why,' g/cm³',[d/2,d*2,d+1]);
        num('properties','displaced','實心'+material+'塊重 '+g+' g，密度 '+d+' g/cm³。完全浸入 '+V+' mL 水後，量筒讀數為何？',V+v,'金屬體積＝'+g+' ÷ '+d+'＝'+v+' cm³，讀數增加 '+v+' mL。',' mL',[v,V,V+2*v]);
      }
    }
    const states=[
      ['水',0,100],['乙醇',-114,78],['汞',-39,357],['溴',-7,59],['氧',-219,-183],['氮',-210,-196],['氯',-101,-34],['苯',6,80],['碘',114,184],['乙酸',17,118]];
    for(const [x,mp,bp] of states){
      const t='1 atm 下，'+x+'的熔點、沸點約為 '+mp+'、'+bp+' °C。';
      const ts=[mp-pick([5,10,15]),Math.floor((mp+bp)/2),bp+pick([5,10,15])],ph=['固態','液態','氣態'];
      ts.forEach((v,i)=>{
        const reason='低於熔點為固態，熔點與沸點之間為液態，高於沸點為氣態。';
        put('properties','state',t+v+' °C 時為何種狀態？',ph[i],ph,reason);
        put('properties','temp',t+'哪個溫度下為'+ph[i]+'？',v+' °C',ts.map(n=>n+' °C'),reason);
      });
    }
    // 只以不同色系作為誘答，避免要求用肉眼區分相近的紅色。
    const flames=[['鋰','LiCl','深紅色','紅'],['鈉','NaCl','黃色','黃'],['鉀','KCl','淡紫色','紫'],['鈣','CaCl₂','橙紅色','紅'],['鍶','SrCl₂','紅色','紅'],['鋇','BaCl₂','黃綠色','綠'],['銅','CuCl₂','藍綠色','綠']];
    for(const r of flames){
      const [metal,salt,color,group]=r,other=flames.filter(y=>y[3]!==group);
      const why=salt+' 的典型焰色為'+color+'，可用來辨識'+metal+'。';
      for(const [id,t,col] of [['color',salt+' 的典型焰色為何？',2],['salt','下列氯化物中，何者的典型焰色為'+color+'？',1],['metal','某純氯化物的焰色為'+color+'。下列哪種金屬最符合？',0]]){
        put('identifyB',id,t,r[col],options(r[col],other.map(x=>x[col]),pick([2,3])),why);
      }
      const y=pick(other),pair=shuffle([salt,y[1]]);
      put('identifyB','flamePair','甲為 '+pair[0]+'，乙為 '+pair[1]+'。哪個樣品的典型焰色為'+color+'？',pair[0]===salt?'甲':'乙',['甲','乙'],why+y[1]+' 呈'+y[2]+'。');
    }
    for(const [a,b] of [['NaCl','KCl'],['NaNO₃','KNO₃'],['Na₂CO₃','K₂CO₃']]){
      put('identifyB','filter',a+' 和 '+b+' 混合，透過鈷玻璃觀察焰色，主要為減弱哪種光？','鈉的黃光',['鈉的黃光','鉀的紫光'],'鈉的黃光很強，鈷玻璃可減弱黃光，較容易看見鉀的紫光。');
    }
    const conductivity=[['食鹽','NaCl'],['氯化鉀','KCl'],['硝酸鉀','KNO₃'],['硫酸鈉','Na₂SO₄'],['硝酸鈉','NaNO₃'],['氯化鈣','CaCl₂'],['碳酸氫鈉','NaHCO₃']];
    const none=['蔗糖','葡萄糖','尿素','果糖','麥芽糖'];
    for(const [salt] of conductivity)for(const sugar of none){
      const pair=shuffle([salt,sugar]),stem=pair.join('與')+'各自溶於純水，配成 0.1 M 溶液。';
      const why=salt+' 溶於水產生可移動的離子，'+sugar+' 以中性分子分散。';
      const high=pick([true,false]);
      put('identifyB','conduct',stem+'同溫下，哪一杯導電性較'+(high?'好':'差')+'？',high?salt:sugar,pair,why);
      const first=pick([true,false]);
      put('identifyB','unknown','甲、乙兩杯中，一杯是'+pair[0]+'水溶液，另一杯是'+pair[1]+'水溶液。同溫、等濃度下，甲導電性明顯較強。'+(first?'甲':'乙')+'的溶質為何？',first?salt:sugar,pair,why);
      put('identifyB','method','要區分'+pair.join('與')+'兩種白色晶體，哪種方法最合適？','分別溶於純水後測導電性',['分別溶於純水後測導電性','只觀察固體顏色','只測乾燥固體的導電性'],why);
    }
    for(const [salt,sym] of conductivity){
      put('identifyB','solid','乾燥的 '+sym+' 晶體與其水溶液，何者較易導電？','水溶液',['晶體','水溶液'],'固態時離子位置固定，溶於水後離子可移動。');
      yn('identifyB','limit','極稀的'+salt+'水溶液未使燈泡發亮，是否足以證明溶液中沒有離子？',false,'電流可能太小，未達燈泡發亮的程度。');
      yn('identifyB','limit','極稀的'+salt+'水溶液未使燈泡發亮，仍可能有電流通過嗎？',true,'電流太小時，燈泡可能不發亮。');
    }
    // 同一組實驗結果可由未知樣品推物質，或由物質反查樣品。
    for(const r of flames.filter(x=>x[0]!=='銅'))for(const s of flames.filter(x=>x[0]!=='銅'&&x[3]!==r[3])){
      const sugar=pick(none),names=['甲','乙','丙'];
      const rows=shuffle([[r[1],'良好',r[2]],[s[1],'良好',s[2]],[sugar,'極弱','未測']]);
      const diagram=grid(['樣品','水溶液導電性','焰色'],...rows.map((x,i)=>[names[i],x[1],x[2]]));
      const t=shuffle(rows.map(x=>x[0])).join('、')+'各配成 0.1 M 水溶液。依表判斷，';
      const why=sugar+'溶於水後幾乎不導電。'+r[1]+' 呈'+r[2]+'，'+s[1]+' 呈'+s[2]+'。';
      const i=pick([0,1,2]);
      put('identifyB','testSample',t+names[i]+'的溶質為何？',rows[i][0],rows.map(x=>x[0]),why,diagram);
      put('identifyB','testSubstance',t+'哪杯含 '+rows[i][0]+'？',names[i],names,why,diagram);
    }
    for(const [salt,symbol] of conductivity){
      const sugar=pick(none);
      for(const positive of [true,false]){
        const pair=shuffle([salt,sugar]);
        put('identifyB','electrolyte',pair.join('與')+'均可溶於水，何者是'+(positive?'電解質':'非電解質')+'？',positive?salt:sugar,pair,symbol+' 溶於水產生離子，'+sugar+' 溶於水仍以分子存在。');
      }
    }
    // 1-2 實驗目的、器材、觀察位置與分離結果。
    const ops=[
      ['過濾','漏斗頸下端靠著燒杯內壁','讓濾液沿杯壁流下，減少飛濺','漏斗頸懸在杯口上方','濾液落差過大而容易飛濺'],
      ['過濾','沿玻棒將混合液引入漏斗','減少液體濺出','用玻棒用力攪刮濾紙','濾紙可能破裂'],
      ['蒸餾','冷卻水由下方入口流入','讓冷凝管外套充滿水','冷卻水由上方入口流入','外套不易充滿水'],
      ['蒸餾','感溫球頂端與蒸餾頭支管下緣齊平','量測進入冷凝管的蒸氣溫度','把感溫球浸在蒸餾瓶液體中量蒸氣溫度','量到的是液體溫度'],
      ['蒸餾','加熱前放入沸石','提供氣泡成核位置，降低暴沸風險','液體已過熱才投入沸石','氣泡可能瞬間大量形成，造成液體噴濺'],
      ['分液','放出下層前先移開上塞','讓空氣進入，液體能順利流出','兩層尚未分清就放液','兩液層可能混在一起'],
      ['再結晶','用少量冷溶劑洗滌冷時溶解度低的晶體','減少晶體溶解造成的損失','以大量熱溶劑洗滌易溶於熱溶劑的晶體','會溶掉較多晶體'],
      ['紙上層析','用鉛筆畫起始線','石墨通常不隨展開液移動','用可溶於展開液的墨水畫起始線','墨水展開會干擾判讀'],
      ['紙上層析','起始點高於展開液液面','樣品可隨上升的展開液移動','讓樣品點浸在展開液中','樣品可能溶入槽內的展開液'],
      ['紙上層析','取出濾紙後立即標記溶劑前緣','避免溶劑揮發後無法定位','等濾紙全乾才找溶劑前緣','溶劑揮發後難以判定前緣'],
      ['離心','相對位置放置等質量的離心管組','使旋轉時維持平衡','未核對質量，只看兩管液面等高','兩管質量可能不同，使轉子失衡'],
      ['蒸餾','接收端保留通氣口','使常壓蒸餾裝置與大氣相通','加熱時封死唯一通氣口','蒸氣無法逸出，裝置內壓力可能升高'],
      ['過濾','待濾液面始終低於濾紙上緣','使混合液先穿過濾紙','待濾液面超過濾紙上緣','不溶顆粒可能繞過濾紙進入濾液'],
      ['滴定','讀取初讀數前先排除滴定管尖端氣泡','使讀數差等於實際滴出的體積','初讀時尖端有氣泡，末讀時已消失','讀數差大於進入錐形瓶的液體體積'],
      ['定容','接近刻度時改用滴管逐滴加水','便於控制凹液面最低點與刻度相切','加水超過刻度後混勻再吸至刻度','也吸走溶質，使濃度偏低']
    ];
    // 每個干擾項須對應同一實驗的具體誤解，不能抽到其他實驗的後果。
    const purposeDistractors=[
      ['提高濾紙截留微粒的能力','使濾液中的溶質沉降'],
      ['讓細小顆粒黏在玻棒上','藉攪拌加快濾液流出'],
      ['讓冷卻水與蒸氣同向流動','利用水壓降低蒸餾瓶內的沸點'],
      ['量測蒸餾瓶中剩餘液體的溫度','量測冷凝後餾出液的溫度'],
      ['吸附低沸點雜質','降低液體在常壓下的沸點'],
      ['使上層液體的密度降低','加大兩液層的互溶程度'],
      ['使晶體內部的雜質全部溶出','使晶體在洗滌時重新熔化'],
      ['利用石墨吸附展開液','用石墨限制樣品移動的高度'],
      ['使各色素的移動距離相同','使樣品先溶入槽內的溶劑'],
      ['使斑點不再向外擴散','使各色素固定在起始線上'],
      ['讓兩管內的顆粒沉降速率相同','使兩管的液面高度一致'],
      ['讓蒸餾瓶內形成低壓','阻止空氣進入接收瓶'],
      ['提高濾紙對溶解離子的截留率','使濾紙上的固體更快溶解'],
      ['避免標準液濃度因空氣而降低','校正滴定管的零刻度位置'],
      ['使容量瓶內溶質的莫耳數減少','補償混合時溶質的損失']
    ];
    const mistakes=[
      ['溶質完全留在濾紙上','濾液完全無法流出'],
      ['濾紙孔隙會全部縮小','已溶解的鹽會被截留'],
      ['蒸氣改由夾套流入','蒸餾瓶中液體的沸點因此上升'],
      ['量到冷卻水入口的溫度','量到餾出液進入接收瓶的溫度'],
      ['沸點永久降低','液體不再產生氣泡'],
      ['兩種液體的密度對調','下層液體完全無法流出'],
      ['晶體的溶解度因此變為零','洗滌後晶體的回收率必然提高'],
      ['墨水的色素全部留在起點','溶劑前緣無法移動'],
      ['樣品必定移到溶劑前緣','所有成分的 Rf 都變成零'],
      ['各斑點的 Rf 一定增加','各斑點的 Rf 一定減少'],
      ['密度較大的液體必定蒸發','兩管內的溶液密度會變得相同'],
      ['蒸氣溫度恆等於室溫','餾出液一定更純'],
      ['水分子被濾紙完全截留','鹽類的溶解度下降'],
      ['讀數差小於實際滴出量','讀數差仍等於實際滴出量'],
      ['吸出的只有水，濃度恢復原值','留下全部溶質，濃度偏高']
    ];
    for(const [index,[m,good,why,bad,problem]] of ops.entries()){
      const k=m==='紙上層析'?'chromaB':'tool';
      const reason=good+'，'+why+'。若'+bad+'，'+problem+'。';
      put(k,'proper',m+'時，哪項操作適當？',good,[good,bad],reason);
      put(k,'improper',m+'時，若「'+bad+'」，最可能產生什麼問題？',problem,[problem,...mistakes[index]],reason);
      put(k,'purpose',m+'時，「'+good+'」的主要目的為何？',why,[why,...purposeDistractors[index]],reason);
    }
    for(const [upper,lower] of [['甲','乙'],['乙','甲']]){
      const body='<g stroke="currentColor" fill="none" stroke-width="2" stroke-linejoin="round" transform="translate(62 52) rotate(18)"><path d="M-34 -5H236 M-34 5H236"/><path d="M0 -5V-17H20V-38M30 -38V-17H186V-5 M186 5V17H166V38M156 38V17H0V5"/><path d="M5 -11H181M5 11H181" stroke="#79c9f4" stroke-width="5"/></g>';
      const diagram=svg('冷凝管上端接'+upper+'，下端接'+lower,body+text(99,14,upper)+text(200,168,lower)+text(38,24,'蒸氣')+text(280,151,'餾液'),178);
      for(const inlet of [true,false]){
        put('tool',inlet?'inlet':'outlet','蒸餾時，冷卻水應由哪一端'+(inlet?'流入':'流出')+'？',inlet?lower:upper,['甲','乙'],'冷卻水從下端（'+lower+'）流入、上端（'+upper+'）流出，讓外套充滿水。',diagram);
      }
    }
    for(const [x,d] of [['正己烷',0.66],['環己烷',0.78],['甲苯',0.87],['二氯甲烷',1.33],['氯仿',1.48],['四氯化碳',1.59]]){
      const offset=pools.product.length;
      const top=d<1?'上層':'下層',bottom=d<1?'下層':'上層';
      const t=x+'（密度 '+d+' g/mL）與水（1.00 g/mL）分層。';
      const why='密度小的液體在上層，'+x+' 在'+top+'，水在'+bottom+'。';
      for(const water of [true,false])put('product','layer',t+(water?'水':x)+'在哪一層？',water?bottom:top,['上層','下層'],why);
      put('product','tap',t+'移開上塞並打開分液漏斗活栓，何者先流出？',d<1?'水':x,[x,'水'],why+'下層由活栓放出，關閉活栓後由上口倒出上層，減少兩層交叉污染。');
      for(const dye of ['色素甲','色素乙','碘']){
        const organic=dye==='碘'||pick([true,false]);
        const stem=x+'（'+d+' g/mL）與水（1.00 g/mL）分層，平衡時兩層等體積，忽略溶質對密度的影響。';
        put('product','extract',stem+'平衡後，'+dye+'在'+(organic?x:'水')+'中的濃度較高。哪層含較多'+dye+'？',organic?top:bottom,['上層','下層'],why+'等體積時濃度較高的一層含較多溶質。');
        put('principle','partition',stem+'平衡後，'+(organic?top:bottom)+'的'+dye+'濃度較高。'+dye+'較易溶於何者？',organic?x:'水',[x,'水'],why+'依平衡時的濃度判斷。');
      }
      for(const q of pools.product.slice(offset))q.solutionArt=['layers',x,d];
      for(const q of pools.principle.slice(-3))q.solutionArt=['layers',x,d];
    }
    for(const salt of D.salts)for(const dust of ['石英砂','玻璃珠','銅屑']){
      const stem='將'+salt+'與'+dust+'加入足量水，攪拌後過濾。';
      put('product','filtrate',stem+'濾液的主要成分為何？',salt+'與水',[salt+'與水',dust+'與水','只有水',salt+'與'+dust],salt+'溶於水而通過濾紙，'+dust+'留在濾紙上。');
      for(const target of ['水','鹽']){
        const water=target==='水';
        put('sequence','missing','從'+dust+'與'+salt+'的混合物中'+(water?'回收所加的水':'取得乾鹽，讓水逸散')+'。圖中「？」應填入哪一項操作？',water?'蒸餾':'蒸發至乾',['蒸餾','蒸發至乾','分液'],water?'蒸餾可將水蒸氣冷凝後收集。':'蒸發濾液中的水，留下鹽。',grid(['第一步','第二步','處理濾液'],['加足量水','過濾','？']));
      }
    }
    for(const [sample,order,why] of [
      ['含砂的食用油與水，先除去砂粒，再分開兩液層',['過濾','分液'],'先截留砂粒，再分開互不相溶的液體'],
      ['含砂的粗硝酸鉀，先除砂再冷卻析晶',['加熱水溶解','趁熱過濾','冷卻結晶'],'趁熱去除不溶物，降溫後讓硝酸鉀析出'],
      ['含色素的水，先把色素轉入不互溶的有機溶劑，再分開兩層',['萃取','分液'],'先使色素轉移，再分開兩液層'],
      ['含細砂的鹽水，先讓砂粒快速沉降，再倒出上清液',['離心','傾析'],'離心加速沉降，再傾倒上清液']
    ]){
      const ans=order.join(' → ');
      put('sequence','workflow',sample+'。操作順序為何？',ans,[ans,[...order].reverse().join(' → ')],why+'。');
    }
    // 圖上位置、數據與解答共用同一個距離比。
    for(const front of [4,5,6,8,10,12,15])for(const ratio of [0.2,0.25,0.4,0.5,0.6,0.75,0.8]){
      const dist=+(ratio*front).toFixed(3),why='Rf＝斑點移動距離 ÷ 溶劑前緣移動距離＝'+dist+' ÷ '+front+'＝'+ratio+'。';
      const coords=grid(['起始線','斑點中心','溶劑前緣'],['0 cm',dist+' cm',front+' cm']);
      put('chromaB','rf','紙上層析的測量結果如下，求 Rf 值。',ratio,options(ratio,[0.2,0.25,0.4,0.5,0.6,0.75,0.8]),why,coords,true);
      num('chromaB','spot','溶劑前緣自起點移動 '+front+' cm，Rf＝'+ratio+'。斑點移動幾公分？',dist,why,' cm',[front-dist,front,dist/2]);
      num('chromaB','front','斑點自起點移動 '+dist+' cm，Rf＝'+ratio+'。溶劑前緣移動幾公分？',front,why,' cm',[dist/ratio+dist,front*2,front+1]);
    }
    for(let i=0;i<30;i++){
      const levels=shuffle([0.15,0.3,0.45,0.6,0.75,0.9]).slice(0,3);
      const xs=[48,110,172,254],ids=['甲','乙','丙'],mixed=shuffle([0,1,2]).slice(0,2).sort();
      const spot=(x,r)=>'<ellipse cx="'+x+'" cy="'+(146-r*120)+'" rx="8" ry="5" fill="#f3ba69"/>';
      const body=line(18,26,298,26)+line(18,146,298,146)+text(160,17,'溶劑前緣',12)+xs.map((x,j)=>text(x,165,ids[j]||'未知樣品',13)).join('')+
        levels.map((r,j)=>spot(xs[j],r)+(mixed.includes(j)?spot(xs[3],r):'')).join('');
      const diagram=svg('甲、乙、丙距起始線分別為 '+levels.map(r=>Math.round(r*120)).join('、')+' 格，未知樣品兩斑點為 '+mixed.map(j=>Math.round(levels[j]*120)).join('、')+' 格。',body);
      for(const high of [true,false]){
        const idx=mixed.reduce((i,j)=>(levels[i]>levels[j])===high?i:j);
        put('chromaB','standard','未知樣品中位置較'+(high?'高':'低')+'的斑點，與哪一個標準品的Rf相同？',ids[idx],ids,
          '同一張層析紙上，起始線相同，移動距離相同則Rf相同。僅憑此不能證明物質相同。',diagram);
      }
      for(const high of [true,false]){
        const ans=ids[levels.indexOf((high?Math.max:Math.min)(...levels))];
        put('chromaB','rank'+high,'甲、乙、丙中何者的 Rf 最'+(high?'大':'小')+'？',ans,ids,'從下方起始線量起，移動越遠，Rf 越大。',diagram);
      }
    }
    // 1-3 原子模型與證據、質量關係、週期表、核種。
    const history=[
      ['道耳頓','實心球模型','原子是不可再分的實心小球'],
      ['湯姆森','葡萄乾布丁模型','電子分散在帶正電的球體內'],
      ['拉塞福','原子核模型','原子的正電荷集中在極小的原子核'],
      ['波耳','氫原子定態軌道模型','氫原子的電子只能處於某些特定能量的軌道']];
    const experiments=[
      ['湯姆森','陰極射線實驗','測出電子的荷質比'],
      ['密立坎','油滴實驗','測得基本電荷量'],
      ['拉塞福','α 粒子散射實驗','提出原子核模型'],
      ['查兌克','以 α 粒子撞擊鈹的實驗','發現中子']];
    for(const [id,rows] of [['model',history],['experiment',experiments]]){
      const why=([a,b,c])=>a+'：'+b+'，'+c+'。';
      match('modelsB',id+'Who',rows,1,0,x=>x+'與哪位科學家最直接相關？',why);
      match('modelsB',id+'What',rows,0,1,x=>x+'與下列何者最直接相關？',why);
      match('modelsB',id+'Link',rows,2,1,x=>'「'+x+'」對應何者？',why);
      match('modelsB',id+'Result',rows,1,2,x=>x+'對應何者？',why);
    }
    const scatter=[['大多數 α 粒子幾乎直線穿過金箔','原子內大部分是空間'],['極少數 α 粒子大角度偏折或反彈','正電荷與大部分質量集中在極小區域']];
    for(const [obs,why] of scatter)put('modelsB','scatter',obs+'。最直接支持哪個結論？',why,[...scatter.map(x=>x[1]),'原子的正電荷均勻分布'],obs+'，支持「'+why+'」。');
    for(const [t,ok,why] of [
      ['同一元素的原子必有相同質量',false,'同位素的中子數不同。'],['原子不可再分',false,'原子內有電子和原子核。'],['一般化學反應只是原子的重新排列',true,'一般化學反應不改變原子核。'],['一般化學反應可使某元素的原子消失',false,'反應前後各元素的原子數不變。'],['不同元素的原子具有不同質子數',true,'元素由質子數決定。']]){
      yn('dalton','modern','依現代原子觀點，「'+t+'」是否正確？',ok,why);
    }
    for(const [name,x,y,a,b] of [['水','氫','氧',1,8],['二氧化碳','碳','氧',3,8],['一氧化碳','碳','氧',3,4],['氨','氮','氫',14,3],['甲烷','碳','氫',3,1],['氧化鎂','鎂','氧',3,2],['二氧化硫','硫','氧',1,1],['過氧化氫','氫','氧',1,16],['硫化鐵（FeS）','鐵','硫',7,4]]){
      for(const scale of [0.5,1,1.5,2,3,4,5,6]){
        const t=name+'中'+x+'與'+y+'的質量比為 '+a+'：'+b+'。';
        for(const rev of [false,true]){
          const n=(rev?b:a)*scale,v=(rev?a:b)*scale;
          num('laws','fixed'+rev,t+'若含 '+n+' g '+(rev?y:x)+'，則含多少'+(rev?x:y)+'？',v,'定比定律：'+n+' × '+(rev?a:b)+' ÷ '+(rev?b:a)+'＝'+v+' g。',' g',[n,n+v]);
        }
        const w=scale+pick([1,2,3]),yes=pick([true,false]);
        const table=grid(['樣品',x+'（g）',y+'（g）'],['甲',scale*a,scale*b],['乙',w*a,w*b+(yes?0:1)]);
        yn('laws','ratioCheck','兩份樣品均只含表中的兩種元素。兩種元素在兩份樣品中的質量比是否相同？',yes,yes?'兩列質量比都等於 '+a+'：'+b+'。':'兩列質量比不同，不符合相同組成。',table);
      }
    }
    for(const [x,y,u,v,r,s] of [['碳','氧','CO','CO₂',1,2],['硫','氧','SO₂','SO₃',2,3],['氮','氧','NO','NO₂',1,2],['鐵','氧','FeO','Fe₂O₃',2,3],['銅','氧','Cu₂O','CuO',1,2],['氮','氧','N₂O₃','N₂O₅',3,5]]){
      for(const m of [1,2,3,4]){
        const n=pick([2,3,4,5]),t=u+' 與 '+v+' 中，相同質量的'+x+'所結合的'+y+'質量比為 '+r+'：'+s+'。';
        num('laws','multipleForward',t+'取含等量'+x+'的兩份樣品。前者含 '+r*m+' g '+y+'，後者含多少'+y+'？',s*m,m*r+' × '+s+' ÷ '+r+'＝'+s*m+' g。',' g',[m*r,(r+s)*m]);
        num('laws','multipleReverse',t+'取含等量'+x+'的兩份樣品。後者含 '+s*n+' g '+y+'，前者含多少'+y+'？',r*n,s*n+' × '+r+' ÷ '+s+'＝'+r*n+' g。',' g',[s*n,n]);
        const base={CO:12,'SO₂':32,NO:14,FeO:56,'Cu₂O':127,'N₂O₃':28}[u],o=u==='FeO'?8:16;
        const factor=pick([2,3]),rev=pick([true,false]),ans=rev?s+'：'+r:r+'：'+s;
        const table=grid(['樣品',x+'（g）','氧（g）'],['甲',base*m,o*r*m],['乙',base*m*factor,o*s*m*factor]);
        put('laws','normalize','兩種氧化物的組成如下。改取含等質量'+x+'的樣品，'+(rev?'乙與甲':'甲與乙')+'所含氧的質量比為何？',ans,options(ans,[r+'：'+s,s+'：'+r,'1：1',rev?s*factor+'：'+r:r+'：'+s*factor]),'乙的'+x+'質量是甲的 '+factor+' 倍。乙取原量的 1/'+factor+'，甲、乙的氧質量分別為 '+o*r*m+'、'+o*s*m+' g。',table,true);
      }
    }
    for(let i=1;i<=18;i++){
      const initial=pick([50,100,150])+i,loss=pick([0.5,1,2,3,4]);
      num('laws','open','燒杯和內容物由 '+initial+' g 減至 '+(initial-loss)+' g，只有氣體逸出。逸出的氣體有多重？',loss,'系統減少的質量即逸出氣體的質量。',' g');
      const [metal,mass,oxygen]=pick([['鎂',24,16],['鋁',54,48],['銅',63.5,16],['鋅',65,16]]);
      const g=mass*i/10,delta=oxygen*i/10,total=fmt(g+delta);
      num('laws','oxygen',metal+'在氧氣中氧化，質量由 '+g+' g 增至 '+total+' g。若無物質散失，結合多少氧？',delta,'增加的質量來自氧，'+total+' − '+g+'＝'+delta+' g。',' g',[g,g+delta]);
    }
    const families=[['鹼金屬','Li Na K Rb Cs'],['鹼土金屬','Be Mg Ca Sr Ba'],['鹵素','F Cl Br I'],['惰性氣體','He Ne Ar Kr Xe']];
    const familyRows=families.flatMap(([label,xs])=>xs.split(' ').map(s=>[s,label]));
    match('position','family',familyRows,0,1,s=>s+' 屬於哪一類元素？',r=>r[0]+' 屬於'+r[1]+'。');
    match('position','familyReverse',familyRows,1,0,s=>'下列何者屬於'+s+'？',r=>r[0]+' 屬於'+r[1]+'。');
    const elements=ELECTRON_DATA.filter(e=>e.z<=20||D.extraSymbols.includes(e.s));
    for(const e of elements){
      const others=shuffle(elements.filter(x=>x!==e));
      const group=[e,...others.slice(0,2)];
      const reason=group.map(x=>x.cn+'的元素符號為'+x.s).join('，')+'。';
      put('symbol','ordered','原子序為'+e.z+'的元素，其元素符號為何？',e.s,group.map(x=>x.s),e.cn+'的原子序為'+e.z+'，符號為'+e.s+'。');
      const opts=group.map((x,i)=>x.cn+'（'+(i===0?others[2].s:x.s)+'）');
      put('symbol','mismatch','哪一組元素名稱與符號配對錯誤？',opts[0],opts,e.cn+'的符號為 '+e.s+'，'+others[2].s+' 是'+others[2].cn+'。');
      const pairs=group.map((x,i)=>x.cn+'（'+group[i===0?0:3-i].s+'）');
      put('symbol','matched','哪一組元素名稱與符號配對正確？',pairs[0],pairs,reason);
      for(const [prop,label] of [['p','週期'],['iupac','族']]){
        const others=elements.filter(x=>x!==e),same=others.filter(x=>x[prop]===e[prop]);
        if(!same.length)continue;
        const y=pick(same);
        put('position',prop,'下列何者與 '+e.s+' 同'+label+'？',y.s,options(y.s,others.filter(x=>!same.includes(x)).map(x=>x.s)),e.s+' 與 '+y.s+' 皆位於第 '+e[prop]+' '+label+'。');
      }
    }
    for(const start of [3,5,6,7,8])for(const i of [0,1,2,3]){
      const group=[start,start+1,start+8,start+9].map(z=>ELECTRON_DATA.find(e=>e.z===z));
      const vals=group.map((x,j)=>i===j?'？':j===3-i?x.s:'□');
      const table=grid(['週期','左欄','右欄'],['2',...vals.slice(0,2)],['3',...vals.slice(2)]);
      put('position','map','表中左右兩欄為週期表相鄰兩族，順序與週期表相同。方格為省略的符號。「？」代表哪個元素？',group[i].s,options(group[i].s,elements.filter(x=>x.p===group[i].p&&!group.includes(x)).map(x=>x.s)),group[3-i].s+'位於第'+group[3-i].iupac+'族，所求元素在其'+(i%2?'右':'左')+'側相鄰的族。'+group[i].cn+' 位於第 '+group[i].p+' 週期、第 '+group[i].iupac+' 族。',table);
    }
    const ions=[];
    for(const [z,a,q] of D.nuclei){
      const el=elements.find(e=>e.z===z),s=el.s,c=charge(q),e=z-q,n=a-z;
      const name=sup(a)+s+c;
      const why='質子數 '+z+'，中子數 '+n+'，電子數 '+e+'。';
      num('particles','total',name+' 的原子序為 '+z+'。質子、中子與電子合計幾個？',a+e,why+'質量數加電子數為 '+(a+e)+'。','',[a,a+z,a+n]);
      num('particles','massNumber','某粒子有 '+z+' 個質子、'+n+' 個中子、'+e+' 個電子，質量數為何？',a,'質量數只計質子與中子，'+z+'＋'+n+'＝'+a+'。','',[a+e,e+n]);
      if(q){
        if(!ions.some(row=>row[0]===s+c))ions.push([s+c,e,z]);
        num('ion','reverseZ','X'+c+' 有 '+e+' 個電子，X 的原子序為何？',z,'質子數＝電子數＋電荷數＝'+e+'＋('+q+')。','',[e,e-q,a]);
        put('ion','element','X'+c+' 有 '+e+' 個電子，X 是何種元素？',s,options(s,elements.filter(x=>Math.abs(x.z-z)<=20).map(x=>x.s)),'質子數＝'+e+'＋('+q+')＝'+z+'，對應 '+s+'。');
        const gain=q<0?'得到 ':'失去 ';
        put('ion','gain',s+' 原子變成 '+s+c+'，電子數如何改變？',gain+Math.abs(q)+' 個',options(gain+Math.abs(q)+' 個',['失去 1','得到 1','失去 2','得到 2','失去 3','得到 3'].map(x=>x+' 個')),'質子數不變，'+gain+Math.abs(q)+' 個電子。');
      }
    }
    for(const [name,e] of ions){
      const same=ions.filter(([s,v])=>s!==name&&v===e);
      if(!same.length)continue;
      for(const [other] of same)
      put('ion','isoElec','下列何者與 '+name+' 的電子數相同？',other,options(other,ions.filter(x=>x[1]!==e).map(x=>x[0])),name+' 和 '+other+' 都有 '+e+' 個電子。');
    }
    for(const [s,z,ns,q] of [['H',1,[1,2,3],1],['C',6,[12,13,14],0],['O',8,[16,17,18],-2],['Mg',12,[24,25,26],2],['Cl',17,[35,37],-1],['K',19,[39,41],1],['Br',35,[79,81],-1],['Cu',29,[63,65],2]]){
      for(const a of ns)for(const b of ns)for(const c of new Set([0,q])){
        if(a>=b&&c===0)continue;
        const t=sup(a)+s+' 與 '+sup(b)+s+charge(c);
        const why='質子數皆為 '+z+'，中子數分別為 '+(a-z)+'、'+(b-z)+'，電子數分別為 '+z+'、'+(z-c)+'。';
        yn('isotope','nuclide',t+' 的原子核是否屬於同一核種？',a===b,why);
        for(const [particle,same] of [['中子',a===b],['電子',c===0]])
          yn('isotope','compare',t+'的'+particle+'數是否相同？',same,why);
      }
    }
    // 1-4 以題示相對質量計算，不把質量數當作精確原子量。
    for(const lo of [12,16,20,24,28,32,36,40,48,54,64,70])for(const step of [1,2]){
      const mid=lo+step,hi=mid+step;
      for(const p of [10,15,20,25,30,35])for(const r of [10,15,20,25,30,35]){
      if(p===r)continue;
      const q=100-p-r,mean=(lo*p+mid*q+hi*r)/100;
      const table=grid(['相對質量',lo,mid,hi],['豐度',p+'%',q+'%',r+'%']);
      const why=lo+' × '+p+'% ＋ '+mid+' × '+q+'% ＋ '+hi+' × '+r+'%＝'+fmt(mean)+'。';
      put('average','three','某元素只有表中三種同位素。平均原子量為何？',fmt(mean),[fmt(mean),mid,fmt(lo+hi-mean),fmt((lo+mid)/2)],why,table,true);
      for(const count of [100,200,400,500])
      num('abundance','count','某元素只有表中三種同位素。'+count+' 個原子若恰依表中比例分布，最重者有幾個？',count*r/100,'最重者占 '+r+'%，以總個數乘其豐度。','',[count*p/100,count*q/100,count],table);}
      const t='假想元素只有兩種同位素，相對質量為 '+lo+'、'+hi+'。';
      for(const x of [1,2,3,4]){const y=5-x,avg=(lo*x+hi*y)/5;
      num('abundance','lighter',t+'平均原子量為 '+fmt(avg)+'，較輕者的豐度為何？',x*20,'較輕者占 ('+hi+' − '+fmt(avg)+') ÷ '+(hi-lo)+'＝'+x*20+'%。','%',[y*20,50,10]);
      put('abundance','ratio',t+'平均原子量為 '+fmt(avg)+'，輕、重原子個數比為何？',x+'：'+y,['1：4','2：3','3：2','4：1'],'所占比例與距平均值的差成反比，輕者占 '+x*20+'%。',null,true);
      num('average','ratioMean',t+'輕、重原子個數比為 '+x+'：'+y+'，平均原子量為何？',avg,'('+lo+' × '+x+' ＋ '+hi+' × '+y+') ÷ 5＝'+fmt(avg)+'。',' ',[mid,lo+hi-avg,lo+step/2]);}
    }
    for(const [element,l,h,p] of [['氯',35,37,75],['銅',63,65,69],['硼',10,11,20],['溴',79,81,50],['鋰',6,7,8]]){
      const mean=(l*p+h*(100-p))/100;
      num('average','approx',element+' 的兩種同位素相對質量取 '+l+'、'+h+'，豐度取 '+p+'%、'+(100-p)+'%。估算平均原子量。',mean,l+' × '+p+'% ＋ '+h+' × '+(100-p)+'%＝'+fmt(mean)+'。',' ',[l,h,(l+h)/2,h+l-mean]);
    }
    const all=formulas(),molecules=all.filter(f=>f.kind==='分子量');
    const na='（取Nₐ＝6 × 10²³ mol⁻¹）';
    for(const f of all){
      const {name,kind,mass,info,why,counts,atoms}=f;
      const entity=kind==='原子量'?'原子':kind==='式量'?'化學式單位':'分子';
      const intro=kind==='原子量'?'取常用近似值，':'原子量：'+info+'。';
      if(name==='Ca(OH)₂')put('weight',kind,intro+'氫氧化鈣的化學式為Ca(OH)₂，其式量為何？',mass,[57,58,73,mass],why,null,true);
      else num('weight',kind,intro+name+'的'+kind+'為何？',mass,why,' ',[mass*2,mass/2,mass+1]);
      const n=pick([0.1,0.2,0.25,0.5,1,1.5,2]),g=mass*n;
      num('mole','forward',n+' mol '+name+' 含多少個'+entity+'？'+na,n*6,'粒子數＝'+n+' × 6 × 10²³。',' × 10²³ 個',[6/n,n,12*n]);
      const unit=name+' 的莫耳質量為 '+mass+' g/mol。';
      num('mole','toMass',unit+n+' mol 的質量為何？',g,n+' × '+mass+'＝'+fmt(g)+' g。',' g',[mass/n,mass,2*g]);
      num('mole','toMoles',unit+fmt(g)+' g 為幾莫耳？',n,fmt(g)+' ÷ '+mass+'＝'+n+' mol。',' mol',[1/n,2*n,n/10]);
      num('mole','toParticles',unit+fmt(g)+' g 含多少個'+entity+'？'+na,n*6,'先除以莫耳質量得 '+n+' mol，再乘亞佛加厥常數。',' × 10²³ 個',[n,6/n,6*n*atoms]);
      num('mole','toGrams',unit+fmt(n*6)+' × 10²³ 個'+entity+'的質量為何？'+na,g,'粒子數除以亞佛加厥常數得 '+n+' mol，再乘莫耳質量。',' g',[g*6,mass,6*n]);
      if(kind==='式量')continue;
      if(Number.isInteger(mass/6)){
        num('mole','one',unit+'一個'+entity+'約重多少？'+na,mass/6,'一個'+entity+'的質量＝'+mass+' ÷ (6 × 10²³) g。',' × 10⁻²³ g',[mass,mass*6,mass/12]);
      }
      if(kind!=='分子量')continue;
      const sym=pick(Object.keys(counts));
      num('mole','specified',n+' mol '+name+' 含幾莫耳 '+sym+' 原子？',n*counts[sym],'一個分子含 '+counts[sym]+' 個 '+sym+' 原子，故乘以 '+counts[sym]+'。',' mol',[n*atoms,n,n/counts[sym]]);
      const other=pick(molecules.filter(x=>x!==f));
      const desc='甲 '+name+'、乙 '+other.name+'，莫耳質量分別為 '+mass+'、'+other.mass+' g/mol。';
      const cmp=['甲較多','乙較多','一樣多'];
      for(const [id,what,u,v,rule] of [
        ['equalMass','等質量時，哪一份的分子數較多？',other.mass,mass,'等質量下，莫耳質量越小，分子數越多。'],
        ['equalN','分子數相同時，哪一份的原子總數較多？',atoms,other.atoms,'每個分子分別含 '+atoms+'、'+other.atoms+' 個原子。'],
        ['allAtoms','等質量時，哪一份的原子總數較多？',atoms*other.mass,other.atoms*mass,'每克所含原子莫耳數分別為 '+atoms+'/'+mass+'、'+other.atoms+'/'+other.mass+'。'],
        ['equalAtoms','原子總數相同時，哪一份的分子數較多？',other.atoms,atoms,'每個分子分別含 '+atoms+'、'+other.atoms+' 個原子，每個分子含的原子越少，所需分子越多。']]){
        put('compareB',id,desc+what,cmp[u>v?0:u<v?1:2],cmp,rule);
      }
      const more=pick([true,false]),opts=['甲','乙','相同'];
      put('compareB','mass',desc+'取等莫耳數，何者質量較'+(more?'大':'小')+'？',mass===other.mass?'相同':(mass>other.mass)===more?'甲':'乙',opts,'質量＝莫耳數 × 莫耳質量。');
      const target=pick(Object.keys(counts).filter(a=>molecules.some(y=>y!==f&&y.counts[a])));
      if(!target)continue;
      const second=pick(molecules.filter(y=>y!==f&&y.counts[target]));
      const a=counts[target],b=second.counts[target],diff=a*second.mass-b*mass;
      put('compareB','target','等質量的甲 '+name+'（'+mass+' g/mol）與乙 '+second.name+'（'+second.mass+' g/mol），何者含較多 '+target+' 原子？',cmp[diff>0?0:diff<0?1:2],cmp,'每克含 '+target+' 原子的莫耳數分別為 '+a+'/'+mass+'、'+b+'/'+second.mass+'。');
      num('compareB','inverse',fmt(n*b)+' mol '+name+' 與幾 mol '+second.name+' 含有相同數目的 '+target+' 原子？',n*a,'兩邊 '+target+' 原子莫耳數相等，'+fmt(n*b)+' × '+a+' ÷ '+b+'＝'+fmt(n*a)+'。',' mol',[n*b,n*b*a,n*b*b/a]);
    }
  }
  return {expand,formulas};
})();
