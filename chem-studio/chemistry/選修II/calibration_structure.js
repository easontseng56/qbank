// 選修化學 II。沿用既有光譜、比較題、電子組態及結構圖的資料。
window.CalibrationStructure=(()=>{
  const labels={
    light:'波長、頻率與光子能量',hydrogen:'氫原子光譜與能階躍遷',quantum:'量子數與原子軌域',
    config:'基態電子組態與元素辨識',orbital:'軌域電子數與未成對電子',outer:'主族價電子與週期表位置',
    hFormula:'氫原子光譜公式代入',lineCompare:'兩條譜線的能量、頻率與波長比較',
    lineCount:'放射譜線條數與躍遷次數',seriesEdge:'最長波長、最短波長與系列極限',
    bohr:'波耳軌道半徑與游離能',orbEnergy:'軌域能量比較',ionShell:'離子電子組態',boxRule:'軌域方框圖與填入原則',
    trend:'元素週期性、游離能與電子親和力',isoRadius:'原子與離子半徑',
    lewis:'路易斯結構與孤電子對',sigmaPi:'σ 鍵與 π 鍵',hybridization:'中心原子混成軌域',
    model:'結構圖與指定原子的混成',geometry:'分子形狀與電子域',polarity:'分子極性'
  };
  const calculation=['hFormula','lineCompare','lineCount','seriesEdge','light','hydrogen','bohr','ionShell','quantum','orbital','outer','lewis','sigmaPi','geometry','hybridization'];
  const superscript=n=>String(n).replace(/\d/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
  const formula=s=>s.replace(/\d/g,d=>'₀₁₂₃₄₅₆₇₈₉'[d]);
  const show=config=>config.replace(/([spdf])(\d+)/g,(_,s,n)=>s+superscript(n));
    const valences={H:1,Be:2,B:3,C:4,Si:4,N:5,P:5,O:6,S:6,F:7,Cl:7,Br:7,Xe:8};
  function shapeName(sigma,lp){
    const shape=VSEPR_SHAPES[sigma+'_'+lp];
    return ({'正四面體':'正四面體形','雙三角錐形':'三角雙錐形','平面四邊形':'平面正方形'})[shape]||shape;
  }
  function molecules(){
    const hybrids=['sp','sp²','sp³','sp³d','sp³d²'];
    const names='CH4 SiH4 NH3 H2O BF3 CF4 SiF4 NF3 OF2 BCl3 CCl4 NCl3 OCl2 SCl2 BBr3 CBr4 SiCl4 PCl3 CO2 CS2 BeCl2 SO2 SO3 PCl5 SF6 XeF4 XeF2 SF4 ClF3';
    const rows=[];
    for(const key of names.split(' ')){
      const base=MOLECULE_DB[key];
      const mol=base.atomsRaw.length?base:Object.values(base.variants).find(v=>v.fullKey.split('|')[0]===key);
      const {atomsRaw:atoms,bondsRaw:bonds,center}=mol;
      // 模型頁的顯示註記不屬於題庫的混成符號。

      const atomIdx=atoms.findIndex(a=>a.elem===center);
      const sigma=bonds.length,pi=bonds.filter(b=>b[2]==='double').length;
      const lp=atoms[atomIdx].lpCount??(valences[center]-sigma-pi)/2;
      const domains=sigma+lp,shape=shapeName(sigma,lp);
      const hybrid=hybrids[domains-2];
      if(!shape||!hybrid)throw Error('請核對分子模型 '+key);
      const name=formula(key);
      const total=atoms.reduce((n,a)=>n+valences[a.elem],0);
      const polar=['NH3','H2O','NF3','OF2','NCl3','OCl2','SCl2','PCl3','SO2','SF4','ClF3'].includes(key);
      rows.push({key,atoms,bonds,center,hybrid,atomIdx,sigma,pi,lp,domains,shape,name,total,polar,
        geometry:['直線形','平面三角形','正四面體形','三角雙錐形','正八面體形'][domains-2],
        hydrogenBond:['NH3','H2O'].includes(key)});
    }
    return rows;
  }
  function build(){
    const hybrids=['sp','sp²','sp³','sp³d','sp³d²'];

    const {pools,ask,number,match}=window.CalibrationFoundation.createBuilder('II',labels);
    for(const id of [18,19])pools.light.push(...window.CalibrationPractice.pool(id));
    for(const [key,id] of [['trend','periodicTrend'],['isoRadius','isoelectronicRadius'],['polarity','molecularProperties']]){
      const rows=window.CALIBRATION_EXTENSION_ENGINE.generatePool('compare',{[id]:true});
      for(const q of rows){
        if(!q.id.endsWith(':1'))continue;
        const choices=[...q.options];
        if(q.template==='isoelectronic-radius-order'&&choices.length===3){
          const [first,second,...rest]=q.answer.split(' ＞ ');
          choices.push([second,first,...rest].join(' ＞ '));
        }
        if(new Set(choices).size!==4)continue;
        if(q.template==='molecule-structure-to-properties'){
          const molecule=q.question.split('的')[0];
          const answer=q.answer.includes('非極性')?'非極性分子':'極性分子';
          ask(key,molecule+'屬於哪一類分子？',answer,q.steps,['極性分子','非極性分子'].map(x=>[x,q.steps]),'根據分子形狀判斷鍵偶極能否抵銷。',q.template);
          continue;
        }
        const stem=key==='isoRadius'?'依等電子粒子的電子雲大小趨勢判斷。'+q.question:
          q.question.replace('游離能','第一游離能').replace('金屬性','金屬性（按週期趨勢）');
        ask(key,stem,q.answer,q.steps,choices.filter(x=>x!==q.answer).map(x=>[x,q.optionRationales[x]||q.misconception+' '+q.steps]),q.basis,q.template);
      }
    }
    for(const [low,series,region] of [[1,'萊曼','紫外線'],[2,'巴耳末','可見光'],[3,'帕申','紅外線']]){
      for(let high=low+1;high<=5;high++){
        const transition='氫原子的電子由 n ＝ '+high+' 躍遷至 n ＝ '+low;
        const reason='終態 n ＝ '+low+' 對應'+series+'系。這次躍遷的波長約 '+Math.round(91.18/(1/low**2-1/high**2))+' nm，放出的光子位於'+region+'區。'+(low===2?'巴耳末系的短波端可延伸至紫外區。':'');
        ask('hydrogen',transition+'，放射譜線屬於哪一系列？',series+'系',reason,
          ['萊曼','巴耳末','帕申','布拉克'].map((x,i)=>[x+'系',x+'系的終態為 n ＝ '+(i+1)+'。']),'放射光譜的系列由終態能階決定。','series');
        pools.hydrogen.at(-1).solutionArt=['spectrum',high,low,series];
      }
    }
    for(let n=1;n<=4;n++){
      for(const [l,s] of [...'spdf'].entries()){
        if(l>=n)continue;
        const name=n+s, count=2*l+1;
        const reason=name+' 的角量子數 ℓ ＝ '+l+'，磁量子數從 '+(-l)+' 到 '+l+'，有 '+count+' 個軌域，可容納 '+2*count+' 個電子。';
        if(l>0)number('quantum','n＝'+n+'、ℓ＝'+l+' 的副殼層最多容納幾個電子？',2*count,reason,'每個軌域至多容納兩個電子。',' 個',[count,2*n*n,n*n],'capacity');
        const tuple=(a,b,c,d)=>'（'+[a,b,c,d].join('，')+'）';
        const wrong=[];
        for(const spin of ['+½','−½']){
          wrong.push([tuple(n,l===0?1:l-1,0,spin),name+' 的角量子數必須是 '+l+'。']);
          for(const sign of [-1,1])wrong.push([tuple(n,l,sign*(l+1),spin),'磁量子數的絕對值不能大於 ℓ。']);
        }
        for(let m=-l;m<=l;m++)wrong.push([tuple(n,l,m,0),'電子自旋量子數只能為 ±½。']);
        for(let ml=-l;ml<=l;ml++)for(const ms of ['+½','−½'])
          ask('quantum','下列哪組量子數（n，ℓ，mℓ，ms）可描述 '+name+' 軌域中的電子？',tuple(n,l,ml,ms),reason+'自旋量子數可為 ±½。',wrong,'逐一核對四個量子數的範圍。','allowed');
      }
    }
    const elements=ELECTRON_DATA.filter(e=>e.z>=3&&e.z<=36);
    const configurations=elements.map(e=>[e.s,show(e.c),'中性 '+e.s+' 有 '+e.z+' 個電子，基態組態為 '+show(e.c)+'。']);
    match('config',configurations,0,1,s=>'中性 '+s+' 原子的基態電子組態為何？',r=>r[2],'ground');
    match('config',configurations,1,0,s=>'哪個中性原子的基態電子組態為 '+s+'？',r=>r[2],'element');
    for(const e of elements){
      const parsed=QUIZ_HELPER.parse(e.c),unpaired=QUIZ_HELPER.getUnpaired(parsed);
      const reason=e.s+' 的基態電子組態為 '+show(e.c)+'。';
      number('orbital','基態 '+e.s+' 原子有幾個未成對電子？',unpaired,reason+'依洪德定則分配後，共 '+unpaired+' 個未成對電子。','電子先分別填入能量相同的軌域，再開始配對。',' 個',[0,1,2,3,4,5],'unpaired');
      const spin=pools.orbital.at(-1);
      spin.atomLevel=e.z>20?2:1;
      spin.spinRows=parsed.filter(t=>t.count<2*(2*'spd'.indexOf(t.type)+1));
      if(!spin.spinRows.length)spin.spinRows=[parsed.at(-1)];
      for(const s of ['s','p','d']){
        const sum=QUIZ_HELPER.getOrbitalSum(parsed,s);
        if(!sum||parsed.filter(t=>t.type===s).length<2)continue;
        number('orbital','基態 '+e.s+' 原子中，所有 '+s+' 軌域共有幾個電子？',sum,reason+parsed.filter(t=>t.type===s).map(t=>t.count).join(' ＋ ')+' ＝ '+sum+'。','將不同電子層的同類型軌域中的電子數相加。',' 個',[e.z,e.p,unpaired],'sum');
      }
      if(e.iupac>2&&e.iupac<13)continue;
      const val=QUIZ_HELPER.getValence(parsed,e);
      number('outer','基態 '+e.s+' 原子的最外層有多少個電子？',val,reason+'最外層 n ＝ '+e.p+'，合計 '+val+' 個。','主族元素的價電子位於最外層。',' 個',[e.p,e.z,8-val],'valence');
      for(const [field,label] of [['p','週期'],['iupac','族']]){
        const place=x=>'第'+x[field]+label;
        ask('outer','某主族元素的基態電子組態為'+show(e.c)+'，它位於第幾'+label+'？',place(e),
          reason+'最高主量子數為'+e.p+'，位於第'+e.p+'週期、第'+e.iupac+'族。',
          elements.map(x=>[place(x),'由電子組態可判斷該元素位於'+place(e)+'。']),'依最高主量子數與價電子組態判定。','position');
      }
    }

    const shapeRows=[];
    for(const row of molecules()){
      const {key,atoms,bonds,center,hybrid,atomIdx,sigma,pi,lp,domains,shape,name,total}=row;
      const target=name+'（氣態單分子）的中心原子 '+center;
      const steps=name+' 的中心原子有 '+sigma+' 個鍵結電子域及 '+lp+' 對孤電子，共 '+domains+' 個電子域，分子形狀為'+shape+'。';
      number('lewis','畫出 '+name+' 的路易斯結構時，總共有幾個價電子？',total,
        atoms.map(a=>valences[a.elem]).join(' ＋ ')+' ＝ '+total+'。','將各原子的價電子數加總。',' 個',[total/2,2*sigma,total+2],'electrons');
      number('lewis',target+' 有幾對孤電子？',lp,steps,'依路易斯結構分配價電子，僅計中心原子的非鍵結電子對。',' 對',[sigma,domains,0,1,2,3],'lone');
      if(!['SO2','SO3'].includes(key)){
        const reason='每對相連原子間有一個 σ 鍵，每個雙鍵另含一個 π 鍵。'+name+' 有 '+sigma+' 個 σ 鍵、'+pi+' 個 π 鍵。';
        for(const [bond,value] of [['σ',sigma],['π',pi]]){
          const counts=Array.from({length:Math.max(3,value+1)},(_,j)=>String(j+(bond==='σ'?1:0)));
          ask('sigmaPi','一個'+name+'分子中有幾個'+bond+'鍵？',String(value),reason,
            counts.map(s=>[s,reason]),'從路易斯結構計算鍵數。','bonds');
          pools.sigmaPi.at(-1).numeric=true;
        }
      }
      for(const k of ['hybridization','model']){
        const prompt=k==='model'?'依高中常用混成模型，結構圖中 '+name+' 標示的 '+center+' 原子採何種混成？':target+' 依高中混成模型採何種混成軌域？';
        ask(k,prompt,hybrid,steps+'依高中混成模型對應 '+hybrid+'。',hybrids.map((h,i)=>[h,h+' 對應 '+(i+2)+' 個電子域。'+steps]),'中心原子的 σ 鍵數加上孤電子對數即為電子域數。',k);
        const q=pools[k].at(-1);
        q.displayMode='hybrid';
        if(k==='model')q._mol19={atoms,bonds,atomIdx,elem:center,name,center};
      }
      shapeRows.push([name,shape,steps]);
      number('geometry',target+' 周圍有多少個電子域？',domains,steps,'單鍵、雙鍵或三鍵各計一個電子域，每對孤電子也計一個電子域。',' 個',[sigma,lp,2,3,4,5,6],'domains');
    }
    match('geometry',shapeRows,0,1,x=>x+' 單一分子的形狀為何？',r=>r[2],'shape');
    for(const [name,s,p] of [['H₂',1,0],['O₂',1,1],['N₂',1,2],['H−C≡N',2,2],['H₂C＝CH₂',5,1],['HC≡CH',3,2],['H₃C−CH₃',7,0],['H₃C−C≡N',5,2],['H₂C＝O',3,1]]){
      for(const [type,count] of [['σ',s],['π',p]]){
        number('sigmaPi',name+' 分子中有幾個 '+type+' 鍵？',count,name+' 有 '+s+' 個 σ 鍵、'+p+' 個 π 鍵。','單鍵含一個 σ 鍵，雙鍵另有一個 π 鍵，三鍵另有兩個 π 鍵。',' 個',[0,1,2,s+p],type);
      }
    }
    return pools;
  }
  function expandAtoms(all){
    const {shuffle,pick}=CalibrationDrills.examples(211);
    const atoms=ELECTRON_DATA.filter(e=>e.z<=36);
    const get=s=>atoms.find(e=>e.s===s);
    function move(src,dst,id){
      all[src]=all[src].filter(q=>{
        if(q._templateId!==id)return true;
        all[dst].push(q);return false;
      });
    }
    move('orbital','boxRule','variant:boxes');
    move('config','ionShell','variant:ionConfig');
    function add(k,id,question,answer,choices,why,diagram,numeric=false){
      const opts=shuffle([...new Set(choices.map(String))]);
      if(!opts.includes(String(answer))||opts.length<2)throw Error(question);
      const q={question,answer:String(answer),forcedOpts:opts,atomPair:opts.length===2,
        type:labels[k],_templateId:'atom:'+id,displayMode:'text',numeric,
        correctReason:why,showExplanation:true,optionRationales:Object.fromEntries(opts.filter(x=>x!==String(answer)).map(x=>[x,why])),
        explanation:{basis:labels[k],steps:why,conclusion:String(answer)},diagram,figureId:diagram&&JSON.stringify(diagram)};
      all[k].push(q);return q;
    }
    function num(k,id,prompt,n,why,wrong){
      const alternatives=[...new Set([...wrong,...[1,-1,2,-2,3].map(d=>n+d)])]
        .filter(v=>v>=0&&v!==n&&(id!=='dSpin'||v<=5)&&(id!=='charge'||v>=1)&&(id!=='reversePosition'||v<=6));
      if(id==='binding')alternatives.splice(3);
      return add(k,id,prompt,n,[n,...shuffle(alternatives).slice(0,3)],why,null,true);
    }
    function pairs(xs,fn){
      xs.forEach((x,i)=>xs.slice(i+1).forEach(y=>fn(x,y)));
    }
    function compare(k,id,topic,a,b,larger,why,terms=['小','大']){
      for(const high of [false,true]){const names=[a,b];
      const answer=high?larger:(larger===a?b:a);
      const q=add(k,id,topic+'，'+names.join(' 與 ')+' 何者較'+terms[+high]+'？',answer,names,why);
      q.atomCase=id+':'+a+'|'+b;}
    }
    // 外層以第一游離能估算，內層只比較相同類型、相同主量子數的軌域。
    const energy=(id,a,b,larger,reason,model)=>compare('orbEnergy',id,model,a,b,larger,reason,['低','高']);
    for(const [orb,list] of [['1s','H He'],['2s','Li Be'],['2p','B C N O F Ne'],['3s','Na Mg'],['3p','Al Si P S Cl Ar'],['4s','K Ca']]){
      pairs(list.split(' ').map(get),(x,y)=>{
        const name=e=>e.s+'('+orb+')';
        energy('outerEnergy',name(x),name(y),name(x.ie[0]<y.ie[0]?x:y),
          x.s+'、'+y.s+' 的第一游離能約為 '+Math.round(x.ie[0])+'、'+Math.round(y.ie[0])+' kJ/mol。移除越容易，估計能量越高。',
          '以第一游離能估計最外層軌域的能量');
      });
    }
    for(const [orb,min] of [['1s',1],['2s',5],['2p',11],['3s',13],['3p',19]]){
      pairs(atoms.filter(e=>e.z>=min&&e.z<=20),(x,y)=>{
        if(orb==='1s'&&y.z===2)return;
        const name=e=>e.s+'('+orb+')';
        energy('coreEnergy',name(x),name(y),name(x),y.s+' 的核電荷較大，對 '+orb+' 電子的束縛較強，能量較低。','依同一副殼層的電子受核吸引強弱，估計基態原子的軌域能量');
      });
    }
    for(const e of atoms.filter(e=>e.z>=5&&e.z<=20)){
      const levels=e.c.match(/\d[sp]/g);
      pairs(levels,(a,b)=>energy('withinEnergy',a,b,b,'該原子的軌域能量依序為 '+levels.join(' ＜ ')+'。','基態 '+e.s+' 原子中，若比較軌域能量'));
    }
    for(const q of all.orbEnergy)if(q._templateId.endsWith('withinEnergy'))q.atomCase+=q.question.split('，')[0];

    // IE 使用本機逐階數據；跳過相近或無法單憑組態推斷的比較。
    const main=atoms.filter(e=>e.z>=3&&e.z<=20);
    const ie=['IE₁','IE₂','IE₃'];
    for(const e of main){
      for(const [i,charge] of ['','⁺','²⁺'].entries()){
        const before=e.s+charge+'(g)',after=e.s+['⁺','²⁺','³⁺'][i]+'(g)';
        add('trend','ieProcess',before+' → '+after+' ＋ e⁻ 所需的能量對應何者？',ie[i],ie,'從帶 '+i+' 單位正電荷的粒子再移去一個電子，對應第 '+(i+1)+' 游離能。');
      }
      const val=e.iupac<=2?e.iupac:e.iupac-10;
      if(val<=4&&e.ie.length>=5){
        const vals=e.ie.slice(0,5).map(Math.round);
        if(vals.length<=val)continue;
        const diagram={rows:[['次序',...vals.map((_,i)=>i+1)],['kJ/mol',...vals]]};
        add('trend','ieGroup','已知某第 '+e.p+' 週期主族元素的連續游離能。它是哪個元素？',e.s,main.filter(x=>x.p===e.p&&x.iupac<=14).map(x=>x.s),
          '第 '+(val+1)+' 游離能突增，表示有 '+val+' 個價電子。',diagram);
      }
    }
    pairs(main,(x,y)=>{
      for(let i=0;i<3;i++){
        const a=x.ie[i],b=y.ie[i],core=e=>[2,10,18].includes(e.z-i);
        if(!a||!b||Math.max(a,b)<1.12*Math.min(a,b))continue;
        if(x.iupac===y.iupac&&i>0&&x.z-i<=2)continue;
        if(x.iupac!==y.iupac&&core(x)===core(y)&&!(x.p===y.p&&x.z-i>=3&&Math.floor((x.z-i-3)/8)===Math.floor((y.z-i-3)/8)&&a<b))continue;
        const label=e=>ie[i]+'('+e.s+')';
        const reason=core(x)!==core(y)?(core(x)?x:y).s+' 移除此電子前已具惰性氣體組態。':x.iupac===y.iupac?'同族中，較外層的電子通常較容易移除。':'同層電子受到的有效核電荷通常隨原子序增加而增大。';
        compare('trend','ie'+i,'比較第'+['一','二','三'][i]+'游離能',label(x),label(y),label(a>b?x:y),reason+x.s+'、'+y.s+' 分別約為 '+Math.round(a)+'、'+Math.round(b)+' kJ/mol。');
      }
      if(y.z-x.z<=2){
        const i=y.z-x.z;
        compare('trend','isoIE','比較等電子粒子移除一個電子所需的能量','IE₁('+x.s+')',ie[i]+'('+y.s+')',ie[i]+'('+y.s+')',
          '移除前均有 '+x.z+' 個電子，'+y.s+' 的核電荷較大，束縛較強。');
      }
    });
    // 氣態中性原子得一電子的放熱量，kJ/mol，取近似值。
    const ea={Li:60,Na:53,K:48,C:122,Si:134,O:141,S:200,Se:195,F:328,Cl:349,Br:325,I:295};
    for(const [s,v] of Object.entries(ea)){
      for(const amount of [2,3,4]){
        num('trend','eaReverse',s+' 的第一電子親和力為 '+v+' kJ/mol（放熱為正）。從 '+amount+' mol 氣態 '+s+'⁻ 各移除一個電子，共需吸收多少 kJ？',amount*v,
          '移除電子是原子得電子的逆過程，每莫耳吸收 '+v+' kJ，共吸收 '+amount+' × '+v+' ＝ '+amount*v+' kJ。',[v,amount+v,(amount+1)*v]);
      }
    }
    for(const list of ['Li Be B C N O F','Na Mg Al Si P S Cl','Li Na K Rb Cs','Be Mg Ca Sr Ba','F Cl Br I','O S Se Te']){
      const xs=list.split(' '),period=xs.length===7;
      pairs(xs,(a,b)=>{
        for(const prop of ['原子半徑','電負度','金屬性']){
          if(prop==='電負度'&&!period&&/^(Li|Be)/.test(list))continue;
          const larger=(prop==='電負度')===period?b:a;
          if(prop==='金屬性'&&(!['Li','Na','Be','Mg'].includes(xs[0])||period&&xs.indexOf(b)>2))continue;
          compare('trend',prop,'依週期趨勢比較'+prop,a,b,larger,(period?'同週期由左向右，半徑通常減小，電負度增大，金屬性減弱。':'同族由上向下，半徑通常增大，電負度降低，金屬性增強。'));
        }
      });
    }
    for(const list of ['N³⁻ O²⁻ F⁻ Na⁺ Mg²⁺ Al³⁺','P³⁻ S²⁻ Cl⁻ K⁺ Ca²⁺','Se²⁻ Br⁻ Rb⁺ Sr²⁺','Te²⁻ I⁻ Cs⁺ Ba²⁺']){
      pairs(list.split(' '),(a,b)=>compare('isoRadius','isoPair','在相同配位條件下比較離子半徑',a,b,a,'兩離子的電子數相同，'+a+' 的核電荷較小，半徑較大。'));
    }
    for(const list of ['Na Na⁺','K K⁺','Mg Mg²⁺','Al Al³⁺','Ca Ca²⁺','Fe²⁺ Fe³⁺','Cr²⁺ Cr³⁺','F⁻ F','Cl⁻ Cl','O²⁻ O','S²⁻ S','Br⁻ Br','I⁻ I']){
      const [a,b]=list.split(' ');
      compare('isoRadius','sameZ','依高中模型比較同元素粒子的半徑（離子視為配位條件相同）',a,b,a,'核電荷相同，'+a+' 電子較多，電子間排斥較強，半徑較大。');
    }
    // 由真空波長換算頻率，再求單一光子的能量。
    for(const nm of [150,200,240,250,300,375,400,450,480,500,550,600,625,650,700,750,800,900,1000,1200,1500,1600,1800,2000]){
      const energy=6.63e-34*3e8/(nm*1e-9);
      const sci=x=>{
        const [a,b]=(x*(1+1e-12)).toExponential(2).split('e');
        return a+'×10'+superscript(String(Number(b)).replace('-','⁻'));
      };
      const choices=[energy,energy*10,energy/10,energy*2].map(sci);
      add('light','singleEnergy','真空中波長為 '+nm+' nm 的光，單一光子的能量約為多少 J？（h＝6.63×10⁻³⁴ J·s，c＝3.00×10⁸ m/s）',
        choices[0],choices,'波長為 '+nm+'×10⁻⁹ m。由 E＝hc/λ，代入得 6.63×10⁻³⁴ × 3.00×10⁸ ÷（'+nm+'×10⁻⁹）≈ '+choices[0]+' J。',null,true);
    }
    // 氫原子：題幹、答案及作答後的圖解共用同一組能階。
    const maxN=5;
    const gcd=(a,b)=>b?gcd(b,a%b):a;
    const ratio=(a,b)=>{const g=gcd(a,b);return [a/g,b/g]};
    const gapD=(h,l)=>1/l**2-1/h**2;
    const expr=(h,l)=>'(1/'+l+'² − 1/'+h+'²)';
    const sig=x=>{
      const [a,b]=(x*(1+1e-12)).toExponential(2).split('e');
      return Math.abs(+b)<5?String(Number(a+'e'+b)):a+'×10'+superscript(String(+b).replace('-','⁻'));
    };
    const series=['','萊曼','巴耳末','帕申','布拉克'];
    const measures=[
      ['光子能量','eV',13.6,'E'],['光子能量','J',2.18e-18,'E'],
      ['頻率','Hz',3.29e15,'ν'],['波長','nm',91.18,'λ'],['波數','m⁻¹',1.097e7,'1/λ']
    ];
    const constant=c=>c===91.18?'91.18':c===1.097e7?'1.097×10⁷':sig(c);
    function formulaCard(i,h,l){
      const [,unit,c,symbol]=measures[i];
      const num=x=>'<mn>'+x+'</mn>';
      const frac=(a,b)=>'<mfrac>'+a+b+'</mfrac>';
      const inv=x=>frac(num(1),'<msup>'+x+num(2)+'</msup>');
      const index=k=>'<msub><mi>n</mi><mtext>'+k+'</mtext></msub>';
      const d='<mrow>'+inv(l?num(l):index('低'))+'<mo>−</mo>'+inv(h?num(h):index('高'))+'</mrow>';
      const [a,exp]=c.toExponential().split('e');
      const coefficient=Math.abs(+exp)<4?num(c):'<mrow>'+num(a)+'<mo>×</mo><msup>'+num(10)+num(String(+exp).replace('-','−'))+'</msup></mrow>';
      const lhs=i===4?frac(num(1),'<mi>λ</mi>'):'<mi>'+symbol+'</mi>';
      const rhs=i===3?frac(coefficient,d):coefficient+'<mo>×</mo><mo>(</mo>'+d+'<mo>)</mo>';
      return '<span class="h-law"><b>'+(h?'代入能階':'光譜公式')+'（'+unit+'）</b><math display="block">'+lhs+'<mo>＝</mo>'+rhs+'</math></span>';
    }
    function solved(q,level,basis,art){
      q.atomLevel=level;
      q.chemExplanation=true;
      q.explanation.basis=basis;
      if(art)q.spectrumArt=art;
      return q;
    }
    function spectrumNumber(key,id,prompt,value,unit,wrong,why,level,basis,art){
      const format=x=>sig(x)+' '+unit;
      const opts=[...new Set([value,...wrong,value*10,value/10,value*2].filter(x=>x>0&&isFinite(x)).map(format))].slice(0,4);
      const q=add(key,id,prompt,opts[0],opts,why+' ≈ '+opts[0]+'。',null,true);
      return solved(q,level,basis,art);
    }
    function countQ(h,id,stem,answer,why,level,wrong,l){
      const opts=id==='inverseLines'?[2,3,4,5]:[...new Set([answer,...wrong,answer+1,answer-1,answer+2,answer+3].filter(n=>n>=0))].slice(0,4);
      const q=solved(add('lineCount',id,stem,answer,opts,why,null,true),level,'每個向下的箭頭代表一次躍遷，金色箭頭為本題計入的項目。');
      if(id==='visible')q.questionHtml=stem.split('取 λ')[0]+formulaCard(3);
      const {box,line,text,arrow,bg,grey,gold}=ChemVisual;
      const y=i=>189-(i-1)*143/(h-1);
      let svg=box(0,0,360,230,'none',bg,0)+text(180,23,'氫原子躍遷（間距未按比例）',grey,16);
      for(let n=1;n<=h;n++)svg+=line(67,y(n),340,y(n),grey,1.3)+text(34,y(n)+5,'n＝'+n,grey,15);
      let index=0,total=0;
      for(let a=2;a<=h;a++)for(let b=1;b<a;b++){
        const x=69+268*(++index-.5)/(h*(h-1)/2);
        const included=id==='singlePath'?a===b+1:id==='bounded'?b>=l:id==='visible'?
          91.18/gapD(a,b)>=380&&91.18/gapD(a,b)<=780:l?b===l:true;
        if(included)total++;
        svg+=arrow(x,y(a)+2,x,y(b)-2,included?gold:'#505c63');
      }
      if(total!==(id==='inverseLines'?h*(h-1)/2:answer))throw Error('躍遷計數與圖示不符');
      q.solutionSVG=svg+text(180,217,id==='singlePath'?'逐階下降，最多放出 '+total+' 個光子':'共 '+total+' 條不同譜線',gold,16);

    }
    const many='忽略精細結構，大量氫原子由同一激發態經各種途徑回到基態。';
    const transitions=[];
    for(let h=2;h<=maxN;h++){
      const count=h*(h-1)/2;
      const stem=many+'起始 n＝'+h+'，';
      countQ(h,'lines',stem+'最多能觀察到幾條不同的放射譜線？',count,'任選兩個能階，故有 '+h+' × '+(h-1)+' ÷ 2 ＝ '+count+' 條。',1,[h-1,h,2*count]);
      countQ(h,'inverseLines',many+'最多出現 '+count+' 條不同的放射譜線，起始 n 為何？',h,'由 n(n−1) ÷ 2 ＝ '+count+'，得 n＝'+h+'。',2,[h+1,h-1,2*h]);
      countQ(h,'singlePath','一個氫原子由 n＝'+h+' 回到基態，每次向下躍遷放出一個光子。最多放出幾個光子？',h-1,'逐階下降時次數最多，從 '+h+' 到 1 共走 '+(h-1)+' 步。',1,[h,count,h-2]);
      if(h>=3){
        const visible=Array.from({length:h-2},(_,i)=>i+3).filter(k=>91.18/gapD(k,2)>=380&&91.18/gapD(k,2)<=780);
        countQ(h,'visible',stem+'最多幾條譜線在 380 至 780 nm 內？取 λ＝91.18 nm ÷ (1/終態² − 1/初態²)。',visible.length,
          '只有終態 n＝2 的譜線可能落在此範圍。初態 n＝'+visible.join('、')+' 符合，共 '+visible.length+' 條。',2,[h-2,h-1,count,visible.length-1]);
      }
      for(let l=1;l<h;l++){
        const d=gapD(h,l),term=expr(h,l),name=h+' → '+l;
        transitions.push({h,l,name});
        const energy=k=>Number((-13.6/k**2).toFixed(2));
        for(const [from,to] of [[h,l],[l,h]]){
          const x=energy(from),y=energy(to),gap=Number(Math.abs(x-y).toFixed(2));
          const opt=[...new Set([gap,Math.abs(x),Math.abs(y),Number(Math.abs(x+y).toFixed(2)),gap*2])].slice(0,4);
          const q=add('hydrogen','gap','氫原子由 '+x+' eV 躍遷到 '+y+' eV，依題給值，'+(from>to?'放出':'吸收')+'的光子能量為多少 eV？',gap,opt,
            '兩能階的能量差為 '+energy(h)+' − ('+energy(l)+') ＝ '+gap+' eV。',null,true);
          solved(q,1,'光子能量取能階差的絕對值。',[[from,to]]);
        }
        if(l>1&&h-l>=2){
          const r=h-l+1;
          countQ(h,'bounded',stem+'只計入初、終態均在 n＝'+l+' 至 '+h+' 之間的躍遷，最多有幾條不同譜線？',r*(r-1)/2,
            '共有 '+r+' 個能階，任選兩階，共 '+r+' × '+(r-1)+' ÷ 2 條。',2,[r-1,count,r*(r-1)],l);
        }
        if(l<=4){
          countQ(h,'seriesCount',stem+series[l]+'系（終態 n＝'+l+'）最多有幾條譜線？',h-l,
            '終態固定，初態可從 '+(l+1)+' 到 '+h+'，故有 '+(h-l)+' 條。',1,[count,h,h-l+1],l);
          if(h>l+1)countQ(h,'seriesByName',stem+series[l]+'系最多有幾條譜線？',h-l,
            series[l]+'系的終態是 n＝'+l+'，初態可從 '+(l+1)+' 到 '+h+'，故有 '+(h-l)+' 條。',2,[h,count,h-l+1],l);
        }
        for(const [i,[label,unit,c,symbol]] of measures.entries()){
          const inverse=i===3,base=constant(c),calc=x=>inverse?c/x:c*x;
          const law=symbol+'＝'+base+(inverse?' ÷ D':' × D')+'（'+unit+'）';
          for(const up of [false,true]){
            const from=up?l:h,to=up?h:l;
            const stem='氫原子由 n＝'+from+' 躍遷至 n＝'+to+'，'+(up?'吸收':'放出')+'的光子'+label.replace('光子','')+'約為多少 '+unit+'？';
            const basis='D＝1/低能階主量子數² − 1/高能階主量子數²，'+law;
            const q=spectrumNumber('hFormula','hValue'+i,stem+'（'+basis+'）',calc(d),unit,
              [calc(1/l**2+1/h**2),calc(1/l-1/h),calc(1/h**2),calc(1/l**2)],
              symbol+'＝'+base+(inverse?' ÷ ':' × ')+term,l>=4||up&&l>=2?2:1,basis,[[from,to]]);
            q.questionHtml=stem+formulaCard(i);
            q.explanation.basis='低能階 n＝'+l+'，高能階 n＝'+h+'。先取平方倒數的差。';
            q.explanation.steps=formulaCard(i,h,l)+'計算結果約為 '+q.answer+'。';
          }
        }
        // R_H 為波數常數。以最簡整數比表示各量，避免近似常數造成誤差。
        for(const [i,[label,factor]] of [['光子能量','hcR'],['頻率','cR'],['波長','1/R'],['波數','R']].entries()){
          const inv=i===2;
          const fraction=(a,b)=>{
            const [p,r]=inv?ratio(b,a):ratio(a,b);
            return inv?p+'／('+(r===1?'':r)+'R)':(p===1?'':p)+factor+(r===1?'':'／'+r);
          };
          const x=h*h-l*l,y=h*h*l*l;
          const opts=[...new Set([[x,y],[y,x],[h-l,h*l],[h*h+l*l,y],[x*2,y],[x,y*2]].map(([a,b])=>fraction(a,b)))].slice(0,4);
          const prompt='氫原子由 n＝'+h+' 躍遷至 n＝'+l+'，放出的光子'+label.replace('光子','')+'為何？（R 為氫原子的芮得柏常數，單位 m⁻¹）';
          const q=add('hFormula','symbol'+i,prompt,opts[0],opts,'平方倒數差為 '+expr(h,l)+'＝'+ratio(x,y).join('／')+'，故'+label+'為 '+opts[0]+'。',null,true);
          q.mathOptions=Object.fromEntries(opts.map(o=>[o,symbolFraction(o)]));
          q.questionHtml=prompt.replace('R 為','<math><msub><mi>R</mi><mi mathvariant="normal">H</mi></msub></math> 為');
          solved(q,2,['E＝hcR × D','ν＝cR × D','λ＝1／(R × D)','波數＝R × D'][i]+'，D 為兩能階主量子數的平方倒數差。',[[h,l]]);
          q.explanation.basis=q.explanation.basis.replace('R','R<sub>H</sub>');
          q.explanation.steps='平方倒數差 D＝'+symbolFraction('1／'+l*l)+' − '+symbolFraction('1／'+h*h)+' ＝ '+symbolFraction(ratio(x,y).join('／'))+'。';

        }
        if(l<=3){
          for(const i of [2,3]){
            const [label,unit,c,symbol]=measures[i];
            const given=sig(i===3?c/d:c*d);
            const wrong=shuffle([1,2,3,4,5].filter(v=>v!==h)).slice(0,3);
            const prompt='氫原子放出'+label+'約為 '+given+' '+unit+' 的光，降到 n＝'+l+'。初態的主量子數為何？';
            const q=add('hFormula','findInitial'+i,prompt,h,[h,...wrong],
              '低能階的平方倒數減去 D，即為初態的平方倒數。',null,true);
            q.questionHtml=prompt+formulaCard(i);
            const step=i===3?'91.18 ÷ '+given:given+' ÷ ('+constant(c)+')';
            solved(q,2,'由'+label+'換算平方倒數差 D。',[[h,l]]);
            q.explanation.steps='D＝'+step+' ≈ '+sig(d)+'。初態主量子數的平方倒數約為 1/'+l+'² − D，反推 n ≈ '+h+'。';
          }
        }
        if(l<=4&&h>=l+2){
          const lambda=91.18/d;
          for(const shortest of [true,false]){
            const k=shortest?h:l+1;
            const edge=spectrumNumber('seriesEdge',shortest?'shortest':'longest',stem+series[l]+'系中波長最'+(shortest?'短':'長')+'的譜線約為多少 nm？取 λ＝91.18 nm ÷ (1/終態² − 1/初態²)。',
              91.18/gapD(k,l),'nm',[shortest?91.18/gapD(l+1,l):lambda,91.18*l*l,91.18/(1/l**2+1/k**2)],
              '選 '+k+' → '+l+'，λ＝91.18 ÷ '+expr(k,l),shortest?2:1,'終態相同，能階差越大，波長越短。',[[k,l]]);
            edge.questionHtml=edge.question.split('取 λ')[0]+formulaCard(3);
            edge.explanation.steps='終態為 n＝'+l+'，應選 '+k+' → '+l+'。'+formulaCard(3,k,l)+'波長約為 '+edge.answer+'。';
          }
        }
      }
    }
    for(let l=1;l<=4;l++){
      for(const i of [0,2,3]){
        const [label,unit,c,symbol]=measures[i],inv=i===3;
        const law=symbol+'＝'+constant(c)+(inv?' ÷ D':' × D')+'（'+unit+'）';
        const limitQ=spectrumNumber('seriesEdge','limit'+i,'氫原子'+series[l]+'系終態 n＝'+l+'。初態 n 趨近無限大時，'+label+'的極限約為多少 '+unit+'？取 D＝1/終態² − 1/初態²，'+law+'。',
          inv?c*l*l:c/l**2,unit,[inv?c/gapD(l+1,l):c*gapD(l+1,l),inv?c*(l+1)**2:c/(l+1)**2,c/(l+2)**2],
          '初態的平方倒數趨近 0，D＝1/'+l+'²，'+symbol+'＝'+constant(c)+(inv?' × ':' ÷ ')+l+'²',2,'系列極限對應最大光子能量、最高頻率和最短波長。');
        limitQ.questionHtml=limitQ.question.split('取 D')[0]+formulaCard(i);
      }
    }
    pairs(transitions,(a,b)=>{
      const [p,r]=ratio((a.h**2-a.l**2)*(b.h*b.l)**2,(b.h**2-b.l**2)*(a.h*a.l)**2);
      if(p===r)throw Error('重合譜線');
      for(const [i,quantity] of ['光子能量','頻率','波長'].entries()){
        const inv=i===2,x=inv?r:p,y=inv?p:r;
        const basis='光子能量、頻率與能階差成正比，波長與能階差成反比。';
        const flip=Math.random()<.5;
        const [first,second]=flip?[b,a]:[a,b];
        const [u,v]=flip?[y,x]:[x,y];
        const prompt='氫原子的兩條放射譜線，甲為 n＝'+first.name+'，乙為 n＝'+second.name+'。';
        const figures=[[first.h,first.l],[second.h,second.l]];
        const step='甲、乙的能階差比為 '+expr(first.h,first.l)+'：'+expr(second.h,second.l)+'＝'+(flip?r:p)+'：'+(flip?p:r)+'。';
        const order=['甲較大','乙較大'];
        const basic=add('lineCompare','larger'+i,prompt+'兩者的'+quantity+'何者較大？',order[+(u<v)],order,step+quantity+'比為 '+u+'：'+v+'。');
        const opts=[[u,v],[v,u],[1,1],[u+v,v]].map(t=>t.join('：'));
        const advanced=add('lineCompare','ratio'+i,prompt+'甲、乙的'+quantity+'比為何？',opts[0],opts,step+(inv?'波長比取倒數，':'故')+'甲、乙的'+quantity+'比為 '+opts[0]+'。',null,true);
        basic.linePair=advanced.linePair=a.name+'|'+b.name;
        solved(basic,1,basis,figures);
        solved(advanced,2,basis,figures);
      }
    });

    for(let n=2;n<=maxN;n++){
      for(let m=2;m<n;m++){
        const f=ratio(n*n,m*m).join('：');
        const opts=[f,ratio(m*m,n*n).join('：'),ratio(n,m).join('：'),ratio(m,n).join('：')];
        const q=add('bohr','radiusRatio','依波耳模型，氫原子 n＝'+n+' 與 n＝'+m+' 的軌道半徑比為何？',f,opts,
          '軌道半徑與主量子數平方成正比，因此比值是 '+n+'²：'+m+'²＝'+f+'。',null,true);
        q.atomLevel=2;
      }
      num('bohr','radius','波耳模型中，氫原子 n＝'+n+' 的軌道半徑為基態的幾倍？',n*n,'軌道半徑與 n² 成正比。',[n,2*n,n**3]);
      for(let m=1;m<n;m++){
        const gap=+(13.6*(1/m**2-1/n**2)).toFixed(3);
        for(const up of [true,false]){
          const q=add('hydrogen','reverseN','氫原子由 n＝'+(up?m:n)+(up?' 吸收':' 放出')+'約 '+gap+' eV 的光子後，終態 n 為何？（Eₙ＝−13.6/n² eV）',up?n:m,[up?n:m,...shuffle([1,2,3,4,5].filter(i=>i!==(up?n:m))).slice(0,3)],'能階差為 13.6 × (1/'+m+'² − 1/'+n+'²) eV。',null,true);
          const {text,line,arrow,grey,gold,blue,white,bg,box}=ChemVisual;
          q.chemExplanation=true;
          q.explanation.basis='吸收時把光子能量加到初態，放出時則扣除。';
          q.explanation.steps='初態能量約為 '+(-13.6/(up?m:n)**2).toFixed(3)+' eV，'+(up?'加上':'減去')+gap+' eV，得到終態能量約 '+(-13.6/(up?n:m)**2).toFixed(3)+' eV。由能階公式反推 n＝'+q.answer+'。';
          q.solutionSVG=box(0,0,360,230,'none',bg,0)+text(180,26,'氫原子能階（間距未按比例）',grey,16)+
            [n,m].map((v,i)=>{
              const y=60+110*i;
              return line(70,y,324,y,blue)+text(36,y+6,'n＝'+v,white,16)+text(238,y-9,(-13.6/v**2).toFixed(3)+' eV',white,15);
            }).join('')+arrow(100,up?170:60,100,up?60:170)+
            text(222,116,(up?'吸收 ':'放出 ')+gap+' eV',gold,18)+text(180,211,'終態 n＝'+q.answer,gold,19);
        }
      }
      const ev=x=>Math.round(13600/(x*x))/1000;
      num('bohr','binding','氫原子在 n＝'+n+'，至少需多少 eV 才能游離？（基態游離能為13.6 eV，四捨五入至小數第三位）',ev(n),'游離至能量為零，所需能量為 13.6 ÷ '+n+'² eV。',[ev(n-1),ev(n+1),ev(1)]);
      for(let m=1;m<n;m++){
        if(m+1<n){
          const opts=Array.from({length:n-m},(_,i)=>(m+i+1)+' → '+m);
          for(const long of [true,false])
          add('hydrogen','lambda','下列氫原子的電子躍遷中，何者放出的光波長最'+(long?'長':'短')+'？',long?opts[0]:opts.at(-1),opts.length>4?[opts[0],...shuffle(opts.slice(1,-1)).slice(0,2),opts.at(-1)]:opts,'終態相同，起始 n 越大，能階差越大，波長越短。');
        }
      }
      if(n<=4){
        for(let ml=1-n;ml<n;ml++){
          const t=n-Math.abs(ml);
          for(const spin of [true,false]){
            const q=num('quantum',spin?'spin':'magnetic','n＝'+n+'、mℓ＝'+String(ml).replace('-','−')+(spin?'、ms＝＋½':'')+'，最多有幾個電子？',spin?t:2*t,'ℓ 從 '+Math.abs(ml)+' 到 '+(n-1)+'，每個 ℓ 有一個符合的軌域。'+(spin?'自旋已指定，各容納一個電子。':'各容納兩個電子。'),[n*n,2*n*n,t,2*t]);
            q.chemExplanation=true;
            q.explanation.basis='每個副殼層的磁量子數由 −ℓ 到 ＋ℓ。';
            q.solutionSVG=quantumDiagram(n,ml,spin);
          }
        }
      }
    }
    for(const e of atoms){
      if(e.z<=2)continue;
      const parsed=QUIZ_HELPER.parse(e.c);
      const un=QUIZ_HELPER.getUnpaired(parsed);
      const reason=show(e.c)+'，有 '+un+' 個未成對電子。';
      const paired=(e.z-un)/2;
      for(const [id,label,n] of [['filled','填滿兩個電子',paired],['occupied','至少有一個電子',paired+un]]){
        num('orbital',id,'基態 '+e.s+' 原子中，有幾個軌域'+label+'？',n,reason+'成對電子共占 '+paired+' 個軌域。',[un,paired,paired+un,e.z]);
      }
      const peers=atoms.filter(x=>x.p===e.p&&x.s!==e.s);
      add('config','short','基態 '+e.s+' 原子的簡寫組態為何？',show(e.noble),[e,...shuffle(peers).slice(0,3)].map(x=>show(x.noble)),show(e.c)+'，以惰性氣體符號代替內層。');
      if(e.iupac>12){
        const n=e.iupac-12,orb=e.p+'p';
        const cells=shuffle(Array.from({length:3},(_,i)=>i<n-3?'↑↓':i<n?'↑':'　'));
        const diagram={rows:[[orb,orb,orb],cells]};
        add('boxRule','boxElement','圖為某主族元素基態原子最外層 p 軌域的電子排列。此元素為何？',e.s,[e,...shuffle(atoms.filter(x=>x.p===e.p&&x.iupac>12&&x!==e)).slice(0,3)].map(x=>x.s),'最外層為 '+e.p+'s² '+orb+superscript(n)+'，屬第 '+e.iupac+' 族。',diagram);
        num('outer','reversePosition','第 '+e.p+' 週期、第 '+e.iupac+' 族元素的基態原子中，所有 '+orb+' 軌域共有幾個電子？',n,'最外層有 '+(n+2)+' 個電子，其中兩個在 s 軌域。',[n+2,6-n,2]);
      }
    }
    for(const [s,charges] of Object.entries({Sc:[3],Ti:[2,3,4],V:[2,3,4,5],Cr:[2,3],Mn:[2,3,4],Fe:[2,3],Co:[2,3],Ni:[2],Cu:[1,2],Zn:[2]})){
      const e=get(s);
      for(const c of charges){
        const d=e.z-18-c,ion=s+(c===1?'':superscript(c))+'⁺';
        const conf=i=>'[Ar]'+(i?' 3d'+superscript(i):'');
        const why=show(e.noble)+'，先移除 4s 電子，再視需要移除 3d 電子，得到 '+conf(d)+'。';
        if(d>=2&&d<=8){
          const cells=Array.from({length:5},(_,i)=>i<d-5?'↑↓':i<d?'↑':'　');
          const opposite=[...cells],early=[...cells],first=cells.indexOf('↑');
          opposite[first]='↓';
          early[first]='↑↓';early[first+1]='　';
          const options=shuffle([cells,opposite,early]),names=['甲','乙','丙'];
          const diagram={rows:[['排列','3d','3d','3d','3d','3d'],...options.map((row,i)=>[names[i],...shuffle([...row])])]};
          add('boxRule','dBoxes','氣態 '+ion+' 在基態時，哪一列的 3d 電子排列正確？',names[options.indexOf(cells)],names,
            why+'五個等能軌域應先以平行自旋各占一格，才開始配對。',diagram);
        }
        const alt=shuffle(Array.from({length:11},(_,i)=>i).filter(i=>i!==d&&Math.abs(i-d)<=3));
        add('ionShell','dConfig','氣態 '+ion+' 的基態組態為何？',conf(d),[conf(d),...alt.slice(0,2).map(conf),'[Ar]'+(d>1?' 3d'+superscript(d-1):'')+' 4s¹'],why);
        const spin=num('ionShell','dSpin','氣態離子 '+ion+' 在基態有幾個未成對電子？',Math.min(d,10-d),why+'電子先分別填入能量相同的五個 d 軌域，再開始配對。',[0,1,2,3,4,5]);
        spin.spinRows=[{n:3,type:'d',count:d}];
        num('ionShell','charge','氣態 '+s+' 陽離子的基態組態為 '+conf(d)+'，帶幾個單位正電荷？',c,'原子序 '+e.z+' 減去電子數 '+(18+d)+'。',[1,2,3,4]);
      }
    }
  }
  // 依解題步驟分級。選項組合不同的同一道題沿用同一級。
  const advanced=new Set([
    'atom:singleEnergy','atom:reverseN','atom:lambda','II-1-G01',
    'atom:spin','atom:magnetic',
    'atom:outerEnergy','variant:state','atom:filled','atom:occupied',
    'atom:reversePosition','II-1-G02','atom:dConfig','atom:dSpin','atom:charge','atom:dBoxes',
    'variant:exception','atom:ieGroup','atom:ie1','atom:ie2','atom:isoIE','atom:eaReverse',
    'II:compare-periodic-order-reverse','II:isoelectronic-radius-order','練習:等電子遞增','練習:等電子遞減',
  ]);
  function level(q){
    if(q.atomLevel)return q.atomLevel;
    if(['II:allowed','atom:isoPair','II:element'].includes(q._templateId))return 3;
    if(q._templateId==='atom:short'&&/Cr|Cu/.test(q.question))return 2;
    if(q._templateId==='II-1-G06')return 1;
    if(/^II-1-G0[3-9]$/.test(q._templateId)){
      const index=Number(q.familyId.split('-').at(-1));
      const boundary={'II-1-G04':12,'II-1-G07':3,'II-1-G09':5};
      return index>=(boundary[q._templateId]||6)?2:1;
    }
    return advanced.has(q._templateId)?2:1;
  }
  function symbolFraction(value){
    const parts=value.replace(/[()]/g,'').split('／');
    function row(s){
      const body=s.match(/[0-9]+|[hcR]/g).map(v=>v==='R'?'<msub><mi>R</mi><mi mathvariant="normal">H</mi></msub>':
        /[hc]/.test(v)?'<mi>'+v+'</mi>':'<mn>'+v+'</mn>').join('');
      return '<mrow>'+body+'</mrow>';
    }
    return '<math class="h-symbol">'+(parts.length===1?row(parts[0]):'<mfrac>'+parts.map(row).join('')+'</mfrac>')+'</math>';
  }
  function spectrumDiagram(art){
    const {box,text,line,arrow,blue,gold,white,bg,grey}=ChemVisual;
    const levels=[...new Set(art.flat())].sort((a,b)=>a-b);
    const y=n=>175-levels.indexOf(n)*119/(levels.length-1);
    let svg=box(0,0,360,230,'none',bg,0)+text(180,25,'氫原子能階（間距未按比例）',grey,16);
    for(const n of levels)svg+=line(70,y(n),334,y(n),grey,1.5)+text(35,y(n)+5,'n＝'+n,white,15);
    art.forEach(([from,to],i)=>{
      const x=art.length===1?192:131+i*137,color=i?blue:gold;
      svg+=arrow(x,y(from),x,y(to),color)+text(x,210,(art.length===1?(from>to?'放出':'吸收'):'甲乙'[i])+'　'+from+' → '+to,color,16);
    });
    return svg;
  }
  function quantumDiagram(n,ml,spin){
    const {box,text,grey,gold,blue,white,bg}=ChemVisual;
    let svg=box(0,0,360,230,'none',bg,0)+text(180,25,'n ＝ '+n+'　符合條件的軌域',white,18);
    for(let l=0;l<n;l++){
      const y=38+l*39;
      svg+=text(37,y+22,n+'spdf'[l],grey,16);
      for(let m=-l;m<=l;m++){
        const x=190+39*m,on=m===ml;
        svg+=box(x-18,y,36,32,on?gold:grey,on?'#443321':'none')+
          text(x,y+22,String(m).replace('-','−'),on?gold:grey,16);
      }
    }
    const count=n-Math.abs(ml),per=spin?1:2;
    return svg+text(180,216,'mℓ 符合的 '+count+' 格 × 每格 '+per+' 個 ＝ '+count*per+' 個電子',blue,16);
  }
  function spinDiagram(rows){
    const {box,arrow,text,grey,gold,blue,white,bg}=ChemVisual;
    let total=0,svg=box(0,0,360,230,'none',bg,0);
    rows.forEach(({n,type,count},r)=>{
      const size=2*'spd'.indexOf(type)+1,y=rows.length===1?85:30+r*85;
      svg+=text(180,y-8,n+type+superscript(count),white,19);
      for(let i=0;i<size;i++){
        const x=180+(i-size/2)*56,single=i<count&&i>=count-size;
        if(single)total++;
        svg+=box(x+2,y,52,50,single?gold:grey,single?'#443321':'none');
        if(i<count)svg+=arrow(x+(single?28:18),y+40,x+(single?28:18),y+10,blue);
        if(i<count-size)svg+=arrow(x+38,y+10,x+38,y+40,white);
      }
    });
    return svg+text(180,196,'未成對電子共 '+total+' 個',gold,19)+text(180,219,'未列出的副殼層皆已填滿或全空',grey,15);
  }
  return {labels,calculation,build,molecules,shapeName,expandAtoms,level,spinDiagram,spectrumDiagram};
})();
