// 必修第三章只取基礎水溶液模板。按出題方向篩選，避免引入選修內容。
window.CalibrationSolutions=(()=>{
  const drillLabels={
    electrolyte:'電解質與非電解質',strongWeak:'強、弱電解質',conduct:'物質導電性',
    conductionKind:'電解質與導電性的關係',ionEquation:'解離方程式',soluteSpecies:'水溶液中的粒子種類',
    ionAmount:'解離後的離子數量',ionMolar:'離子莫耳濃度',conductCompare:'導電度比較'
  };
  const list=s=>s.split(' ');
  // 每列依序為化學式、陽離子、陰離子、兩者的係數。
  const salts=[
    ...['Li','Na','K','Rb'].flatMap(m=>['Cl','Br','I','F','NO₃'].map(a=>[m+a,m+'⁺',a+'⁻',1,1])),
    ...['Mg','Ca','Sr','Ba','Zn'].flatMap(m=>[
      [m+'Cl₂',m+'²⁺','Cl⁻',1,2],[m+'Br₂',m+'²⁺','Br⁻',1,2],
      [m+'(NO₃)₂',m+'²⁺','NO₃⁻',1,2]]),
    ...['Na','K','Li'].map(m=>[m+'₂SO₄',m+'⁺','SO₄²⁻',2,1]),
    ['MgSO₄','Mg²⁺','SO₄²⁻',1,1],['CuSO₄','Cu²⁺','SO₄²⁻',1,1],
    ['Al₂(SO₄)₃','Al³⁺','SO₄²⁻',2,3],['Al(NO₃)₃','Al³⁺','NO₃⁻',1,3],
    ['NH₄Cl','NH₄⁺','Cl⁻',1,1],['(NH₄)₂SO₄','NH₄⁺','SO₄²⁻',2,1]
  ];
  const strong=[...salts.map(r=>r[0]),...list('HCl HBr HI HNO₃ HClO₄ NaOH KOH LiOH Ba(OH)₂ Sr(OH)₂')];
  const weak=list('HF HNO₂ HClO HCOOH CH₃COOH C₂H₅COOH C₆H₅COOH NH₃ CH₃NH₂ C₂H₅NH₂ (CH₃)₂NH (CH₃)₃N C₅H₅N HCN H₂S');
  const neutral=list('葡萄糖 果糖 蔗糖 乳糖 麥芽糖 甲醇 乙醇 1-丙醇 2-丙醇 乙二醇 丙三醇 尿素 丙酮 乙腈 山梨醇 木糖醇 核糖 半乳糖 甘露糖 乙醯胺');
  const metals=list('Cu Ag Au Al Fe Zn Sn Pb Ni Mg Na K Pt Li Co');
  const phase=(xs,s)=>xs.map(x=>x+'('+s+')');
  const electronic=[...phase(metals,'s'),...phase([...metals,'Hg'],'l'),'石墨(s)'];
  const molten=phase(list('NaCl KCl LiCl NaBr KBr LiBr CaCl₂ MgCl₂ NaF KF NaI KI BaCl₂'),'l');
  const ionic=[...molten,...phase([...strong,...weak],'aq')];
  const dry=phase(salts.map(r=>r[0]),'s');
  const poor=[...dry,...phase(neutral,'aq'),'金剛石(s)',...list('HCl(g) HBr(g) NH₃(g) O₂(g) CO₂(g) N₂(g) H₂(g) CH₄(g) Cl₂(g) C₂H₅OH(l) CH₃OH(l) C₆H₆(l) Br₂(l)')];
  let pick,random,shuffle;
  const sample=(xs,n)=>shuffle(xs).slice(0,n);
  function drills(pools,ask,number){
    const {put}=CalibrationDrills.toolkit(pools,drillLabels);
    function choose(k,stem,yes,no,why){
      const condition=k==='conduct'||k==='conductionKind'?'水溶液均為 25 °C、0.001 M，固體為常溫乾燥樣品，液態純物質依標示物態判斷。':'';
      for(const x of yes)put(k,k+stem,condition+'下列何者'+stem+'？',x,no,why);
    }
    function binary(k,a,b,positive,negative,why){
      choose(k,positive,a,b,why);
      choose(k,negative,b,a,why);
    }
    binary('electrolyte',[...strong,...weak],neutral,'是電解質','是非電解質','電解質溶於水會產生離子。');
    binary('strongWeak',strong,weak,'是強電解質','是弱電解質','強電解質在稀水溶液中幾乎完全解離，弱電解質僅部分解離。');
    binary('conduct',[...electronic,...molten,...phase(strong,'aq')],poor,'可明顯導電','幾乎不導電','金屬和石墨有可移動電子，熔融鹽和電解質水溶液有可移動離子。');
    binary('conductionKind',dry,electronic,'是電解質，但在此狀態下幾乎不導電','能導電，但不是電解質','固態鹽的離子無法自由移動，金屬與石墨靠電子導電。');
    binary('conductionKind',ionic,electronic,'靠離子移動導電','靠電子移動導電','熔融鹽和電解質水溶液靠離子導電，金屬和石墨靠電子導電。');
    binary('conductCompare',strong,neutral,'在 25 °C、0.001 M 水溶液中導電度最大','在 25 °C、0.001 M 水溶液中導電度最小','只比較強電解質與非電解質。強電解質提供大量可移動離子。');
    for(const [f,c,a,x,y] of salts){
      const term=(n,z)=>(n===1?'':n)+z+'(aq)';
      const rhs=(i,j)=>term(i,c)+' ＋ '+term(j,a);
      const eq=f+'(s) → '+rhs(x,y);
      const wrong=[[1,1],[1,2],[2,1],[2,3],[1,3],[3,1]].filter(([i,j])=>i!==x||j!==y);
      ask('ionEquation',pick([f+'在水中完全解離後，反應式右側應如何表示？','補全下列解離反應式的右側。'+f+'(s) → ？']),rhs(x,y),eq,
        wrong.map(([i,j])=>[rhs(i,j),'原子數與電荷須守恆。']),'原子數與電荷守恆');
      // 圖表模式沿用粒子計數，物質與一般計算題共用同一份資料。
      for(const units of [2,3,4]){
      number('ionAmount','表中每一列代表一個'+f+' 化學式單位。表中所有化學式單位完全解離後，共產生幾個離子？',units*(x+y),
        eq+'，'+units+' × '+(x+y)+' ＝ '+units*(x+y)+' 個。','式單位數 × 離子係數總和',' 個',
        [units,2*units,3*units,4*units,5*units],'ionView');
      pools.ionAmount.at(-1).diagram={rows:Array.from({length:units},()=>[f])};}
      for(const [j,sign,target] of [[1,'陽',c],[2,'陰',a]]){
        const options=[...new Set(salts.map(row=>row[j]))];
        ask('soluteSpecies',f+'在水中完全解離，產生的'+sign+'離子為何？',target,eq,
          options.map(ion=>[ion,eq]));
      }
      for(const n of [.01,.02,.05,.1,.15,.2]){
        const values=[1,2,3,4,5].map(v=>v*n);
        number('ionAmount',n+' mol '+f+' 完全解離，共產生多少 mol 離子？',n*(x+y),
          eq+'，'+n+' × '+(x+y)+' ＝ '+Number((n*(x+y)).toFixed(3))+' mol。','溶質莫耳數 × 離子係數總和',' mol',values);
        if(f==='LiF'&&n>.05)continue;
        for(const [z,t] of [[c,x],[a,y]]){
          number('ionMolar',n+' M '+f+' 完全解離，'+z+' 的濃度為何？',n*t,
            eq+'，'+n+' × '+t+' ＝ '+Number((n*t).toFixed(3))+' M。','溶質莫耳濃度 × 該離子係數',' M',values);
        }
      }
    }
  }
  const acidSections=[
    ['3-4① 酸鹼分類',['b34Kind','b34Strength','b34Valence']],
    ['3-4② 酸鹼性質',['b34Dissolve','b34Property','indicator']],
    ['3-4③ pH 與離子濃度',['b34Convert','b34PH','b34Ratio']],
    ['3-4④ 水的解離與溫度',['b34Water','b34Temp','b34Nature']],
    ['3-4⑤ 稀釋與中和',['b34Dilute','neutral','b34Mix']],
    ['3-4⑥ 酸鹼滴定',['b34Lab','b34Titrate','b34Yield','b34Curve']]
  ];
  const acidNames=list('酸鹼鹽辨識 強弱酸鹼判斷 酸鹼元數 酸鹼解離 酸鹼性綜合判斷 酸鹼指示劑 離子濃度與pH 強酸強鹼pH計算 濃度倍數比較 水的離子積 溫度變化判斷 不同溫度的酸鹼性 酸鹼稀釋 完全中和計算 酸鹼混合計算 滴定實驗操作 滴定定量計算 滴定曲線判讀');
  // 保留既有題型的數字索引。
  const acidKeys=acidSections.flatMap(s=>s[1]).filter(k=>k!=='b34Yield');
  const acidLabels=Object.fromEntries(acidKeys.map((k,i)=>[k,acidNames[i]]));
  acidLabels.b34Yield='中和生成水的莫耳數';
  const acidCalc=[6,7,8,9,12,13,14,16].map(i=>acidKeys[i]).concat('b34Yield');
  // 以 mmol 設定可反應的量，再換算成題目給定的物質量。
  function waterYield(pools,ask){
    const pairs=[
      ['HCl','KOH','KCl'],['HNO₃','LiOH','LiNO₃'],['HBr','NaOH','NaBr'],['HCl','Ba(OH)₂','BaCl₂'],
      ['HNO₃','Ca(OH)₂','Ca(NO₃)₂'],['HBr','Sr(OH)₂','SrBr₂'],['H₂SO₄','KOH','K₂SO₄'],['H₂SO₄','NaOH','Na₂SO₄'],
      ['CH₃COOH','KOH','CH₃COOK'],['HCOOH','LiOH','HCOOLi'],['C₂H₅COOH','NaOH','C₂H₅COONa'],['CH₃COOH','Ba(OH)₂','Ba(CH₃COO)₂'],
      ['HCl','Cu(OH)₂','CuCl₂'],['HNO₃','Cu(OH)₂','Cu(NO₃)₂']
    ];
    const weights={HCl:36.5,'HNO₃':63,HBr:81,'H₂SO₄':98,'CH₃COOH':60,HCOOH:46,'C₂H₅COOH':74,
      KOH:56,LiOH:24,NaOH:40,'Ba(OH)₂':171,'Ca(OH)₂':74,'Sr(OH)₂':122,'Cu(OH)₂':97.5};
    const modes=[['mol','mol'],['g','g'],['M','M'],['M','g'],['g','M']];
    const mol=x=>Number((x/1000).toFixed(6))+' mol';
    for(const [acid,base,salt] of pairs)for(const [acidMode,baseMode] of modes){
      if(base==='Cu(OH)₂'&&baseMode==='M')continue;
      const va=acid==='H₂SO₄'?2:1,vb=base.endsWith('(OH)₂')?2:1;
      const coef=n=>n===1?'':n;
      const equation=coef(vb)+acid+' ＋ '+coef(va)+base+' → '+salt+' ＋ '+coef(va*vb)+'H₂O';
      for(const [ar,br] of [[1,1],[2,1],[1,2],[3,2],[2,3]])for(const scale of [1,2,4]){
        const unit=scale*(acidMode==='M'||baseMode==='M'?2:20),a=ar*unit,b=br*unit;
        function given(f,n,mode){
          if(mode==='mol')return {text:mol(n)+' '+f+(f==='Cu(OH)₂'?' 固體':''),step:''};
          if(mode==='g'){
            const mass=Number((n*weights[f]/1000).toFixed(6));
            const text=f===acid?'含 '+mass+' g '+f+'（分子量 '+weights[f]+'）的水溶液':mass+' g '+f+' 固體（式量 '+weights[f]+'）';
            return {text,
              step:f+'：'+mass+' ÷ '+weights[f]+' ＝ '+mol(n)+'。'};
          }
          const c=f.endsWith('(OH)₂')?0.01:pick([0.05,0.1,0.2]);
          const ml=Math.round(n/c);
          return {text:c+' M '+f+' 溶液 '+ml+' mL',
            step:f+'：'+c+' × '+ml/1000+' ＝ '+mol(n)+'。'};
        }
        const left=given(acid,a/va,acidMode),right=given(base,b/vb,baseMode);
        const stem='將 '+left.text+' 與 '+right.text+' 混合，充分反應後，中和反應共生成多少 mol H₂O？';
        const amount=Math.min(a,b);
        const state=a===b?'酸鹼恰好中和':a>b?base+' 先用完，酸過量':acid+' 先用完，鹼過量';
        const why=left.step+right.step+'由反應式可知，'+mol(amount/va)+' '+acid+' 與 '+
          mol(amount/vb)+' '+base+' 恰可反應。'+state+'，因此生成 '+mol(amount)+' H₂O。';
        const wrong=[Math.abs(a-b),Math.max(a,b),a+b,amount/2,amount*2,amount*1.5];
        ask('b34Yield',stem,mol(amount),why,wrong.map(n=>[mol(n),why]),equation,
          'b34Yield:'+acidMode+'-'+baseMode);
        Object.assign(pools.b34Yield.at(-1),{numeric:true,studyLevel:acidMode==='mol'?1:2,
          waterData:{va,vb,a,b,state,steps:[left.step,right.step].filter(Boolean)}});
      }
    }
  }
  // 每種問法各取 16 題，與基礎的 16 道滴定管圖題等權輪替。
  function titrationDrills(pools,ask){
    const {pick,shuffle}=CalibrationDrills.examples(3406);
    // 酸、鹼、鹽、酸價、鹼價、酸分子量、鹼式量。弱酸只作待測液。
    const pairs=[
      ['HCl','KOH','KCl',1,1,36.5,56],['HNO₃','LiOH','LiNO₃',1,1,63,24],
      ['HBr','NaOH','NaBr',1,1,81,40],['HCl','Ba(OH)₂','BaCl₂',1,2,36.5,171],
      ['HNO₃','Ca(OH)₂','Ca(NO₃)₂',1,2,63,74],['HBr','Sr(OH)₂','SrBr₂',1,2,81,122],
      ['H₂SO₄','KOH','K₂SO₄',2,1,98,56],['H₂SO₄','NaOH','Na₂SO₄',2,1,98,40],
      ['CH₃COOH','KOH','CH₃COOK',1,1,60,56],['HCOOH','LiOH','HCOOLi',1,1,46,24],
      ['C₂H₅COOH','NaOH','C₂H₅COONa',1,1,74,40],['H₂C₂O₄','NaOH','Na₂C₂O₄',2,1,90,40],
      ['C₆H₈O₇','NaOH','Na₃C₆H₅O₇',3,1,192,40]
    ];
    const fmt=x=>String(+x.toFixed(8)),mol=x=>fmt(x/1000)+' mol';
    const counts=new Map(),seen=new Set();
    const sub=['','','₂','₃'],coef=n=>n===1?'':String(n);
    const equation=(acid,base,salt,v,w)=>coef(w)+acid+' ＋ '+coef(v)+base+' → '+salt+' ＋ '+coef(v*w)+'H₂O';
    // 以中和生成的水量（mmol）反推兩端的量，避免四捨五入改變當量點。
    for(let r=0;r<12 && (counts.size<19||[...counts.values()].some(n=>n<16));r++)for(const [acid,base,salt,v,w,ma,mb] of shuffle(pairs)){
      const eq=equation(acid,base,salt,v,w);
      const weak=acid.endsWith('COOH')||acid==='H₂C₂O₄'||v===3;
      const water=pick(w===2?[0.2,0.4,0.6,0.8]:v===3?[1.5,3,4.5,6]:[1,1.5,2,3,4,5,6]);
      const na=water/v,nb=water/w;
      const massA=+fmt(na*ma/1000),massB=+fmt(nb*mb/1000);
      const volume=n=>pick([10,15,20,25,30,40].filter(x=>Math.abs(n/x*1000-Math.round(n/x*1000))<1e-7));
      const va=volume(na),vb=w===2?Math.round(nb*100):volume(nb);
      const ca=fmt(na/va),cb=fmt(nb/vb);
      const acidName=v===3?'檸檬酸（C₆H₈O₇，三元酸）':acid;
      const acidSol=ca+' M '+acidName+' 溶液',baseSol=cb+' M '+base+' 溶液';
      const acidGiven=va+' mL、'+acidSol,baseGiven=vb+' mL、'+baseSol;
      const fromC=(f,c,ml,n)=>f+'：'+c+' × '+fmt(ml/1000)+' ＝ '+mol(n)+'。';
      const fromG=(f,g,m,n)=>f+'：'+g+' ÷ '+m+' ＝ '+mol(n)+'。';
      const aStep=fromC(acid,ca,va,na),bStep=fromC(base,cb,vb,nb);
      const toC=(f,n,ml)=>f+' 濃度為 '+fmt(n/1000)+' ÷ '+fmt(ml/1000)+' ＝ ';
      const toV=(f,n,c)=>f+' 用量為 '+fmt(n/1000)+' ÷ '+c+' × 1000 ＝ ';
      function add(level,id,stem,x,unit,steps,end,formula=eq,wrong=[]){
        const key='b34Titrate',label=y=>unit===" 元"?"零一二三四"[y]+"元"+(stem.includes("幾元酸")?"酸":"鹼"):fmt(y)+unit,answer=label(+x);
        const count=counts.get(id)||0;
        if(count>=16||seen.has(stem))return;
        const opts=[...new Set([...wrong,...shuffle([+x/2,+x*2,+x*1.5,+x/4,+x*3,+x*0.8])]
          .filter(y=>y>0&&(unit!=='%'||y<=100)&&(unit!==' 元'||Number.isInteger(y)&&y<=4))
          .map(label))].filter(s=>s!==answer).slice(0,3);
        if(opts.length<3)return;
        const question=v===3&&!stem.includes('檸檬酸')?stem.replace(acid,acidName):stem;
        seen.add(stem);counts.set(id,count+1);
        const why=steps.join('')+end+answer+'。';
        ask(key,question,answer,why,opts.map(s=>[s,why]),formula,key+':'+id);
        Object.assign(pools[key].at(-1),{numeric:true,studyLevel:level,type:'滴定定量計算｜'+id,pair:acid+'+'+base,
          waterData:{va:v,vb:w,a:water,b:water,steps,end}});
      }
      add(1,'酸濃度','取 '+va+' mL '+acid+' 溶液，以 '+baseSol+' 滴定，完全中和時用去 '+vb+' mL。原酸液的濃度為何？',
        ca,' M',[bStep],toC(acid,na,va),eq,[nb/va,+cb]);
      add(1,'鹼用量','以 '+baseSol+' 滴定 '+acidGiven+'，完全中和需多少 mL 鹼液？',
        vb,' mL',[aStep],toV(base,nb,cb),eq,[na/cb,va]);
      if(!weak){
        add(1,'鹼濃度','取 '+vb+' mL '+base+' 溶液，恰需 '+acidGiven+' 完全中和。原鹼液的濃度為何？',
          cb,' M',[aStep],toC(base,nb,vb),eq,[na/vb,+ca]);
        add(1,'酸用量','以 '+acidSol+' 滴定 '+baseGiven+'，完全中和需多少 mL 酸液？',
          va,' mL',[bStep],toV(acid,na,ca),eq,[nb/ca,vb]);
      }
      add(1,'酸莫耳數','完全中和 '+mol(nb)+' '+base+'，需要多少 mol '+acid+'？',
        na/1000,' mol',[],'所需的 '+acid+' 為 ',eq,[nb/1000,nb/1000*v/w]);
      add(1,'鹼莫耳數','完全中和 '+mol(na)+' '+acid+'，需要多少 mol '+base+'？',
        nb/1000,' mol',[],'所需的 '+base+' 為 ',eq,[na/1000,na/1000*w/v]);
      add(1,'生成水量','以 '+baseSol+' 滴定 '+acid+' 溶液，完全中和時用去 '+vb+' mL 鹼液。反應生成多少 mol 水？',
        water/1000,' mol',[bStep],'反應生成的水為 ',eq,[nb/1000]);
      add(1,'酸質量','以 '+baseSol+' 滴定 '+acid+' 溶液，完全中和時用去 '+vb+' mL。原溶液含多少 g '+acid+'？（分子量 '+ma+'）',
        massA,' g',[bStep],acid+' 質量為 '+fmt(na/1000)+' × '+ma+' ＝ ');
      if(!weak)add(1,'鹼質量','以 '+acidGiven+' 恰好中和一份 '+base+' 溶液。該溶液含多少 g '+base+'？（式量 '+mb+'）',
        massB,' g',[aStep],base+' 質量為 '+fmt(nb/1000)+' × '+mb+' ＝ ');
      const sample='含 '+massA+' g '+acid+'（分子量 '+ma+'）的水溶液';
      const massStep=fromG(acid,massA,ma,na);
      add(2,'質量求體積','以 '+baseSol+' 滴定'+sample+'，完全中和需多少 mL 鹼液？',
        vb,' mL',[massStep],toV(base,nb,cb));
      add(2,'質量互算','完全中和'+sample+'，需要多少 g '+base+'？（式量 '+mb+'）',
        massB,' g',[massStep],base+' 質量為 '+fmt(nb/1000)+' × '+mb+' ＝ ');
      const ms=ma*w+mb*v-18*v*w;
      add(2,'鹽質量','以 '+base+' 溶液滴定 '+acidGiven+' 至完全中和，生成多少 g '+salt+'？（式量 '+ms+'）',
        water/(v*w)*ms/1000,' g',[aStep],salt+' 質量為 '+fmt(water/(v*w*1000))+' × '+ms+' ＝ ');
      const start=pick([0.25,1.35,2.65,3.5,4.15]),finish=+fmt(start+vb);
      add(2,'滴定管讀數','取 '+va+' mL '+acid+' 溶液，以 '+baseSol+' 滴定至完全中和。滴定管讀數由 '+start.toFixed(2)+' mL 變為 '+finish.toFixed(2)+' mL。原酸液的濃度為何？',
        ca,' M',['用去 '+finish.toFixed(2)+' − '+start.toFixed(2)+' ＝ '+vb+' mL。',bStep],toC(acid,na,va),eq,[+ca*finish/vb]);
      if(w===1){
        const alkali=base.slice(0,-2),symbol='H'+sub[v]+'A';
        const unknown=equation(symbol,base,alkali+sub[v]+'A',v,1);
        add(2,'酸分子量','將 '+massA+' g 某'+['','一','二','三'][v]+'元酸溶於水，以 '+baseSol+' 滴定，完全中和時用去 '+vb+' mL。該酸的分子量為何？',
          ma,'',[bStep],'酸的分子量為 '+massA+' ÷ '+fmt(na/1000)+' ＝ ',unknown);
        if(v>1||!weak)add(2,'酸鹼元數','取 '+va+' mL、'+ca+' M 的某酸溶液，以 '+baseSol+' 滴定，完全中和時用去 '+vb+' mL。該酸為幾元酸？',
          v,' 元',[fromC('酸',ca,va,na),bStep,'每 1 mol 酸可中和 '+v+' mol '+base+'。'],'該酸為 ',unknown,[1,2,3,4]);
      }
      if(!weak&&v===1){
        const anion=acid.slice(1),product='M'+(w===2&&anion==='NO₃'?'(NO₃)':anion)+sub[w];
        const unknown=equation(acid,w===1?'MOH':'M(OH)₂',product,1,w);
        add(2,'鹼式量','取 '+massB+' g 某'+(w===1?'一':'二')+'價金屬氫氧化物配成水溶液，恰需 '+acidGiven+' 完全中和。該氫氧化物的式量為何？',
          mb,'',[aStep],'氫氧化物的式量為 '+massB+' ÷ '+fmt(nb/1000)+' ＝ ',unknown);
        add(2,'酸鹼元數','取 '+vb+' mL、'+cb+' M 的某鹼溶液，以 '+acidSol+' 滴定，完全中和時用去 '+va+' mL。該鹼為幾元鹼？',
          w,' 元',[aStep,fromC('鹼',cb,vb,nb),'每 1 mol 鹼可中和 '+w+' mol '+acid+'。'],'該鹼為 ',unknown,[1,2,3,4]);
      }
      if(!weak&&w===1){
        const purity=pick([50,64,75,80,90].filter(p=>Math.abs(massB*1e6/p-Math.round(massB*1e6/p))<1e-6));
        const sampleMass=+fmt(massB*100/purity);
        add(2,'純度','將 '+sampleMass+' g 含雜質的 '+base+' 樣品溶於水，恰需 '+acidGiven+' 完全中和。雜質不參與反應，求 '+base+' 的質量百分率。（式量 '+mb+'）',
          purity,'%',[aStep],base+' 質量為 '+fmt(nb/1000)+' × '+mb+' ＝ '+massB+' g，純度為 '+massB+' ÷ '+sampleMass+' × 100% ＝ ');
      }
      const g=pick([5,10]);
      add(2,'重量百分率','取 '+g+' g '+acid+' 水溶液，以 '+baseSol+' 滴定，完全中和時用去 '+vb+' mL。求原溶液中 '+acid+' 的重量百分率。（分子量 '+ma+'）',
        massA/g*100,'%',[bStep],acid+' 質量為 '+fmt(na/1000)+' × '+ma+' ＝ '+massA+' g，重量百分率為 '+massA+' ÷ '+g+' × 100% ＝ ');
      const factor=pick([5,10,20].filter(k=>k*ca<=3));
      add(2,'稀釋取樣','取 10 mL '+acid+' 原液加水稀釋至 '+10*factor+' mL，再取其中 '+va+' mL，以 '+baseSol+' 滴定，用去 '+vb+' mL 時完全中和。原液濃度為何？',
        ca*factor,' M',[bStep],toC('稀釋後的酸液',na,va)+ca+' M，原液濃度為 '+ca+' × '+factor+' ＝ ',eq,[+ca]);
    }
  }
  function waterExplanation(q){
    const {va,vb,a,b,state,steps}=q.waterData;
    const water=Math.min(a,b),n=x=>String(+(x/(q.waterData.mmol?1:1000)).toFixed(10));
    const initial=[a/va,b/vb,0,0],change=[-water/va,-water/vb,water/(va*vb),water];
    const row=(label,values)=>'<tr><th>'+label+'</th>'+values.map(x=>'<td>'+x+'</td>').join('<td></td>')+'</tr>';
    const header=q.explanation.basis.split(' ').map(x=>'<th>'+x+'</th>').join('');
    const end=state?state+'，生成 ':q.waterData.end.replace(/，/g,'<br>').replace(/ (M|g)，?/g,'&nbsp;$1');
    return '<div class="cal-water'+(state?'':' cal-titration')+'">'+steps.map(s=>'<div>'+s+'</div>').join('')+
      '<div class="water-scroll"><table><tr><th></th>'+header+'</tr>'+
      row('反應前',initial.map(n))+row('變化量',change.map(x=>(x<0?'−':'+')+n(Math.abs(x))))+
      row('反應後',initial.map((x,i)=>n(x+change[i])))+'</table></div>'+
      '<div>'+end+'<strong>'+q.answer+(state?' H₂O':'')+'</strong>。</div></div>';
  }
  const redoxLabels={
    b35Number:'氧化數判斷',b35Change:'氧化與還原判斷',
    b35Kind:'氧化還原反應辨識',b35Agent:'氧化劑與還原劑',b35Use:'氧化劑與還原劑的生活應用',b35Metal:'金屬活性與置換反應'
  };
  const labels={
    prep32:'溶液配製、量器操作與誤差',solvent:'溶質、溶劑與溶液',percent:'重量百分濃度',molar:'ppm 與莫耳濃度',
    dilute:'稀釋與混合',saturated:'溶解度與飽和狀態',
    ...drillLabels,
    ...acidLabels,b34Point:'滴定過程的離子濃度與 pH',...redoxLabels,oxidation:'氧化數與氧化還原'
  };
  const calculation=['prep32','ionAmount','ionMolar','percent','molar','dilute','saturated',...acidCalc,'b34Point','b35Number','b35Change','b35Metal','oxidation'];
  // 3-1 溶質與溶劑
  const substances=[
    ['氯化鈉','NaCl'],
    ['氯化鉀','KCl'],
    ['硝酸鉀','KNO₃'],
    ['氯化鈣','CaCl₂'],
    ['氯化鎂','MgCl₂'],
    ['硫酸鈉','Na₂SO₄'],
    ['醋酸','CH₃COOH'],
    ['氨','NH₃'],
    ['蔗糖','C₁₂H₂₂O₁₁'],
    ['葡萄糖','C₆H₁₂O₆'],
    ['乙醇','C₂H₅OH'],
    ['尿素','CO(NH₂)₂']
  ];
  function build(elective=false){
    ({pick,random,shuffle}=CalibrationDrills.examples(300));
    const {pools,ask,number}=window.CalibrationFoundation.createBuilder('B3',elective?{...labels,b35Compare:'Legacy'}:labels);
    const get=(cat,id)=>window.CALIBRATION_EXTENSION_ENGINE.generatePool(cat,{[id]:true});
    const used=new Set();
    function reuse(k,q,numeric=true){
      if(q.options.length!==4||new Set(q.options).size!==4||!q.options.includes(q.answer))return;
      const identity=k+':'+q.id.replace(/:\d+$/,'');
      if(used.has(identity))return;
      used.add(identity);
      const wrong=q.options.filter(o=>o!==q.answer).map(o=>[o,q.optionRationales?.[o]||q.misconception+' '+q.steps]);
      ask(k,q.question,q.answer,q.steps,wrong,q.basis,q.template);
      pools[k].at(-1).numeric=numeric;
    }
    drills(pools,ask,number);
    for(const [name,f] of substances){
      const intro='將少量'+name+'（'+f+'）完全溶於大量水中。';
      const roles=['溶質','溶劑','溶液','未溶固體'];
      for(const [i,target] of [name,'水','所得的均勻混合物'].entries()){
        const steps=name+'為溶質，水為溶劑，兩者形成的均勻混合物為溶液。';
        ask('solvent',intro+target+'在此對應哪個名稱？',roles[i],steps,roles.map(x=>[x,steps]),'依溶解角色及整體組成判斷。','role');
      }
    }
    CalibrationConcentration.build(pools,ask);
    CalibrationSolubility.build(pools,ask);
    CalibrationAcid34.build(pools,ask);
    waterYield(pools,ask);
    titrationDrills(pools,ask);
    CalibrationRedox35.build(pools,ask);
    const allowed=new Set('H2O H2O2 NH3 NH4+ NO NO2 NO3- CO CO2 CH4 CO32- SO2 SO3 H2S SO42- H2SO4 FeO Fe2O3 Cu2O CuO'.split(' '));
    for(const q of get('redox','oxidationState')){
      const f=q.question.replace(/<[^>]*>/g,'').split(' 中')[0];
      if(q.template!=='redox-oxidation-number-direct'||!allowed.has(f))continue;
      const choices=['−3','−2','−1','0','+1','+2','+3','+4','+5','+6'].filter(x=>Number(x.replace('−','-'))!==Number(q.answer.replace('−','-')));
      ask('oxidation',q.question,q.answer,q.steps,choices.map(x=>[x,'代入 '+x+' 後氧化數總和不符合粒子電荷。'+q.steps]),q.basis,'oxidationNumber');
      pools.oxidation.at(-1).numeric=true;
    }
    for(const q of get('redox','oxidationReduction')){
      if(q.template==='redox-change-direction'&&q.id.endsWith(':1'))reuse('oxidation',q,false);
      if(q.template==='redox-change-electron'&&q.id.endsWith(':1'))reuse('oxidation',q);
    }
    return pools;
  }
  return {salts,strong,weak,neutral,electronic,molten,dry,labels,calculation,build,waterExplanation,redoxKeys:Object.keys(redoxLabels),acidSections,drillKeys:Object.keys(drillLabels)};
})();
