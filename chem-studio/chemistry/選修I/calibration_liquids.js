// 選修化學 I 第三章；兩個入口共用相同的資料與模板。
window.CalibrationLiquids=(()=>{
  const labels={
    dispersion:'溶液、膠體與懸浮液',unitsL:'濃度定義與單位',changesL:'溫度、稀釋與濃度變化',convertL:'濃度換算',prepareL:'配製、混合與稀釋',dissolveL:'溶解原理與溶解熱',distillL:'蒸氣壓圖表與蒸餾',combinedL:'依數性質綜合推導',
    curveL:'溶解度曲線與飽和狀態',henry:'氣體溶解度與亨利定律',solMath:'溶解度與析晶計算',
    vaporL:'蒸氣壓與沸騰條件',binaryL:'理想溶液與氣液組成',raoult:'拉午耳定律計算',
    particlesL:'有效粒子數與依數性質',factorL:'解離度與粒子因子計算',phaseL:'沸點上升與凝固點下降計算',
    flowL:'半透膜與滲透方向',reverseL:'滲透平衡與逆滲透',osmotic:'滲透壓與莫耳質量計算'
  };
  const calculation=['prepareL','dissolveL','combinedL','henry','curveL','binaryL','particlesL','convertL','solMath','raoult','factorL','phaseL','osmotic'];
  const sections=[
    ['3-1 溶液的性質與濃度',['dispersion','unitsL','changesL','convertL','prepareL']],
    ['3-2 溶解度與結晶',['curveL','henry','solMath','dissolveL']],
    ['3-3 蒸氣壓與拉午耳定律',['vaporL','binaryL','raoult','distillL']],
    ['3-4 依數性質與解離',['particlesL','factorL','phaseL','combinedL']],
    ['3-5 滲透與逆滲透',['flowL','reverseL','osmotic']]
  ];
  
  const round=x=>+x.toFixed(6);
  // 名稱、完全解離後粒子數、題用莫耳質量。僅供稀水溶液模型使用。
  const substances=[
    ['葡萄糖',1,180],['果糖',1,180],['蔗糖',1,342],['尿素',1,60],['甘油',1,92],['乙二醇',1,62],['麥芽糖',1,342],
    ['NaCl',2,58.5],['KCl',2,74.5],['KBr',2,119],['NaBr',2,103],['NaNO₃',2,85],['KNO₃',2,101],['LiCl',2,42.5],
    ['CaCl₂',3,111],['MgCl₂',3,95],['Na₂SO₄',3,142],['K₂SO₄',3,174],['Ca(NO₃)₂',3,164],['Mg(NO₃)₂',3,148],
    ['AlCl₃',4,133.5],['Al(NO₃)₃',4,213],['Al₂(SO₄)₃',5,342]
  ];
  function extend(pools){
    const {pick,shuffle,random}=CalibrationDrills.examples(130);
    const ideal='理想稀水溶液，溶質不揮發，鹽類完全解離，忽略水解。';
    function add(k,id,t,a,opts,why,numeric=false,rows){
      a=String(a);
      const distinct=[...new Set(opts.map(String))];
      const choices=distinct.length<=4?shuffle(distinct):shuffle([a,...shuffle(distinct.filter(x=>x!==a)).slice(0,3)]);
      if(choices.length<2||!choices.includes(a))throw Error(t);
      const q={question:t,answer:a,type:labels[k],forcedOpts:choices,atomPair:choices.length===2,
        _templateId:'L:'+id,numeric,displayMode:'text',showExplanation:true,correctReason:why,
        explanation:{basis:labels[k],steps:why,conclusion:a},
        optionRationales:Object.fromEntries(choices.filter(v=>v!==a).map(v=>[v,why]))};
      if(rows){q.diagram={rows};q.figureId=JSON.stringify(rows)}
      pools[k].push(q);
      return q;
    }
    function calc(k,id,t,v,unit,why,wrong=[],rows){
      const fmt=x=>round(x)+unit;
      const distractors=[...new Set([...wrong,v/2,v*2,v*1.5,v*4,v/4].filter(x=>(!wrong.length||!['mix','actualB','reverseX','density','ice','reverseTemp'].includes(id)||wrong.includes(x))&&Number.isFinite(x)&&x*v>0)
        .filter(x=>unit!=='%'||x<=100).map(fmt))].filter(x=>x!==fmt(v));
      const q=add(k,id,t,fmt(v),[fmt(v),...distractors.slice(0,3)],why,true,rows);q._alternatives=distractors;return q;
    }
    const move=(src,dst,re)=>{
      pools[src]=pools[src].filter(q=>{
        if(!re.test(q._templateId))return true;
        pools[dst].push({...q,type:labels[dst]});return false;
      });
    };

    move('binaryL','distillL',/vaporPlot/);
    move('vaporL','combinedL',/cooling/);
    for(const [name,i,mass] of substances){
      const other=pick(substances.filter(x=>x[0]!==name));
      const [b,j,mb]=other;
      const water=pick([100,200,250,500]),m=pick([0.01,0.02,0.03,0.04,0.05]),v=pick([100,200,250,500]);
      const c=pick([0.05,0.1,0.15,0.2]),r=pick([2,4,5]),s=pick([2,4,5]);
      const stock=c+' M '+name+' 水溶液';
      
      const why='每莫耳甲、乙溶質分別形成 '+i+'、'+j+' mol 粒子。';
      calc('prepareL','serial',stock+' 先稀釋至原體積的 '+r+' 倍，再稀釋至前一步的 '+s+' 倍。求最後濃度。',c/r/s,' M',c+' ÷ '+r+' ÷ '+s+' ＝ '+round(c/r/s)+' M。',[c/r,c/s,c/(r+s)]);
      calc('prepareL','replace','從 '+v+' mL '+stock+' 取出 '+v/r+' mL，再加水至原體積。求濃度。',c*(1-1/r),' M','剩餘溶質占原來的 '+(r-1)+'/'+r+'，濃度也變為原來的 '+(r-1)+'/'+r+'。',[c/r,c,c*r]);
      calc('prepareL','stockV','以 '+stock+' 配製 '+v+' mL '+round(c/r)+' M 溶液，需原液多少 mL？',v/r,' mL','稀釋前後溶質莫耳數相同，原液體積為 '+v+' ÷ '+r+' mL。',[v-v/r,v*r,v]);
      calc('prepareL','addWater',v+' mL '+stock+' 稀釋至 '+round(c/r)+' M。體積可相加，需加多少水？',v*(r-1),' mL','定容至 '+v*r+' mL，扣除原液 '+v+' mL。',[v*r,v/r,v]);
      calc('prepareL','dilution',v+' mL '+stock+' 加水至 '+v*r+' mL。求濃度。',c/r,' M','體積增為 '+r+' 倍，濃度除以 '+r+'。',[c*r,c,c/(r+1)]);
      const v2=pick([v/2,v,2*v]),c2=round(c+pick([0.15,0.3,0.45])),mix=round((c*v+c2*v2)/(v+v2));
      const balance='溶質總莫耳數不變，'+c+' × '+v+' ＋ '+c2+' × '+v2+' ＝ '+mix+' × '+(v+v2)+'。';
      calc('prepareL','mix',v+' mL '+stock+' 與 '+v2+' mL '+c2+' M 同種溶液混合，體積可相加。求莫耳濃度。',mix,' M',balance,[round(c+(c2-c)/4),round(c+3*(c2-c)/4),round(c+(c2-c)/2),round(c+2*(c2-c)/3)]);
      calc('prepareL','mixReverse',v+' mL '+stock+' 需加入多少 mL '+c2+' M 同種溶液，才能配成 '+mix+' M？體積可相加。',v2,' mL',balance,[v+v2,v,v*2]);
      const grams=round(mass*c*v/1000);
      calc('convertL','inverseMass',grams+' g 未知溶質配成 '+v+' mL、'+c+' M 溶液。求溶質莫耳質量。',mass,' g/mol','溶質為 '+round(c*v/1000)+' mol，以質量除以莫耳數。',[mass*10,mass/10]);
      const pct=pick([1,2,3,4]),density=round(1+pct*pick([0.003,0.004,0.005]));
      calc('convertL','density','某水溶液的重量百分濃度為 '+pct+'%，每 '+v+' mL 含溶質 '+round(v*density*pct/100)+' g。求密度。',density,' g/mL','溶液質量為 '+round(v*density)+' g，再除以 '+v+' mL。',[1,2-density,density+0.01]);
      const error=pick([['定容時水加過刻度','偏低','溶液體積過大'],['定容時液面未達刻度','偏高','溶液體積過小'],['轉移時損失部分溶質，再定容','偏低','溶質莫耳數減少'],['容量瓶內原有少量蒸餾水，仍定容至刻度','不變','溶質莫耳數與最後體積均不變']]);
      add('prepareL','error','配製 '+stock+' 時，'+error[0]+'。實際莫耳濃度如何？',error[1],['偏高','偏低','不變'],error[2]+'。');
      const unit=pick(['重量百分濃度','莫耳濃度','重量莫耳濃度','溶質莫耳分率']);
      add('changesL','sample','從均勻的 '+name+' 水溶液取出 '+pick([10,20,25,50])+'%。剩餘溶液的'+unit+'如何變化？','不變',['增加','減少','不變'],'取出均勻溶液時，分子與分母同比例減少。');
      const reverse=random()<.5;
      add('changesL','operation','定溫下，'+name+' 水溶液的重量百分濃度'+(reverse?'降低':'升高')+'。哪個操作符合？',reverse?'加水':'蒸發部分水，未析晶',['加水','蒸發部分水，未析晶','取出半杯均勻溶液'],'溶質質量固定時，加水使濃度降低，蒸發水使濃度升高。');
      const d=round(1.86*i*m),dt=round(0.512*i*m);
      const info=name+' 稀水溶液（i＝'+i+'），';
      calc('phaseL','actualF',info+'重量莫耳濃度 '+m+' m。純水凝固點 0 °C，Kf＝1.86 °C/m。求凝固點。',-d,' °C','凝固點＝0 − '+i+' × 1.86 × '+m+'＝−'+d+' °C。',[-1.86*m,-d*i]);
      calc('phaseL','actualB',info+'重量莫耳濃度 '+m+' m。純水沸點 100 °C，Kb＝0.512 °C/m。求沸點。',100+dt,' °C','沸點＝100 ＋ '+i+' × 0.512 × '+m+' °C。',[100-dt,100+2*dt,100+dt/2,100+0.512*m]);
      calc('phaseL','massF',info+'含水 '+water+' g，凝固點下降 '+d+' °C。Kf＝1.86 °C/m，溶質莫耳質量 '+mass+' g/mol。求溶質質量。',m*water*mass/1000,' g','重量莫耳濃度為 '+d+' ÷ 1.86 ÷ '+i+'＝'+m+' m，再乘水的公斤數及莫耳質量。');
      calc('combinedL','cross'+reverse,name+' 稀水溶液的'+(reverse?'凝固點下降 '+d+' °C，求沸點上升量。':'沸點上升 '+dt+' °C，求凝固點下降量。')+'Kb＝0.512、Kf＝1.86（°C/m），i 不變。',reverse?dt:d,' °C','ΔTb/Kb＝ΔTf/Kf＝i × m＝'+round(i*m)+'。',[reverse?d:dt]);
      const f=pick([2,4,5]);
      calc('combinedL','ice',name+' 稀水溶液有 1/'+f+' 的水結成純冰，溶質未析出且 i 不變。凝固點下降量變為原來的幾倍？',f/(f-1),' 倍','剩餘水量為原來的 '+(f-1)+'/'+f+'，重量莫耳濃度與水量成反比。',[(f-1)/f,f,1/f]);
      const bM=pick([0.01,0.02,0.03,0.04,0.05]);
      const cmp=['甲較高','乙較高','相同'];
      for(const [prop,sign] of [['沸點',1],['凝固點',-1],['蒸氣壓',-1]]){
        const cond=prop==='蒸氣壓'?'同溫、溶質不揮發':'同外壓';
        const diff=(Math.round(m*100)*i-Math.round(bM*100)*j)*sign;
        add('particlesL','compare'+prop,'甲 '+m+' m '+name+'、乙 '+bM+' m '+b+'，比較'+prop+'。'+ideal+'（'+cond+'）',cmp[diff>0?0:diff<0?1:2],cmp,why+'i × m 分別為 '+round(i*m)+'、'+round(j*bM)+'，數值越大，'+prop+'越'+(sign>0?'高':'低')+'。');
      }
      const eq=pick([0.005,0.01,0.015]);
      for(const osm of [true,false]){
        const u=osm?' M':' m',goal=osm?'滲透壓':'凝固點';
        calc(osm?'osmotic':'particlesL','same'+goal,ideal+'與 '+round(j*eq)+u+' '+name+' 的'+goal+'相同，'+b+' 的'+(osm?'莫耳濃度':'重量莫耳濃度')+'為何？（'+(osm?'同溫':'同壓')+'）',i*eq,u,why+'兩側有效粒子濃度相等，故 '+round(j*eq)+' × '+i+' ÷ '+j+'＝'+round(i*eq)+u+'。',[j*eq,j*j*eq/i]);
      }
      const sign=i*mb-j*mass;
      add('particlesL','samePercent',ideal+'甲 '+name+'（'+mass+' g/mol）、乙 '+b+'（'+mb+' g/mol），重量百分濃度均為 '+pick([0.1,0.2,0.5])+'%。同壓下比較凝固點。',cmp[sign>0?1:sign<0?0:2],cmp,'取等質量溶液，水與溶質的質量各自相等。比較 '+i+'/'+mass+' 與 '+j+'/'+mb+'，比值越大，凝固點越低。');
      calc('osmotic','pressureDiff',ideal+'甲為 '+round(j*eq)+' M '+name+'，乙為 '+round(2*i*eq)+' M '+b+'。同溫，RT＝24 L·atm/mol。兩者滲透壓相差多少？',24*i*j*eq,' atm',why+'滲透壓差＝24 × |'+round(i*j*eq)+' − '+round(2*i*j*eq)+'| atm。',[48*i*j*eq,72*i*j*eq]);
      add('particlesL','weight',ideal+'甲 '+name+'（'+mass+' g/mol）、乙 '+b+'（'+mb+' g/mol）各取 '+pick([0.1,0.2,0.5])+' g，分別溶於等量水。同壓下比較沸點。',cmp[sign>0?0:sign<0?1:2],cmp,'等質量溶質比較 i 除以莫耳質量，即 '+i+'/'+mass+' 與 '+j+'/'+mb+'，比值越大，沸點越高。');
      const T=pick([275,300,325,350]),rt=round(0.082*T);
      calc('osmotic','kelvin',info+'濃度 '+m+' M，溫度 '+(T-273)+' °C。取 T＝攝氏溫度＋273，R＝0.082 L·atm/(mol·K)。求滲透壓。',i*m*rt,' atm','π＝iMRT＝'+i+' × '+m+' × 0.082 × '+T+'。',[m*rt,i*m*0.082*(T-273)]);
      const lo=pick([1,2,3]),hi=lo+pick([1,2,3]),p=pick([hi-lo,hi-lo+1,(hi-lo)/2]);
      const arr=['甲往乙','乙往甲','無淨移動'];
      add('reverseL','net',name+' 水溶液以只透水的膜隔開。甲、乙滲透壓為 '+lo+'、'+hi+' atm。乙側液壓高出 '+p+' atm，水的淨流向為何？',arr[p===hi-lo?2:p<hi-lo?0:1],arr,'抵銷滲透所需壓差為 '+hi+' − '+lo+'＝'+(hi-lo)+' atm。');
    }
    for(const [name,mass] of substances.filter(x=>x[1]===1).map(([name,,mass])=>[name,mass])){
      for(const m of [0.01,0.02,0.05,0.1]){
        const water=pick([100,200,500]),g=round(m*mass*water/1000),d=round(1.86*m);
        calc('phaseL','inverseF',g+' g 非電解質溶於 '+water+' g 水，凝固點下降 '+d+' °C。Kf＝1.86 °C/m，i＝1。求莫耳質量。',mass,' g/mol','重量莫耳濃度為 '+m+' m，溶質有 '+round(m*water/1000)+' mol。');
        const n=pick([1,2,3,4]),p=pick([20,40,60,80]);
        calc('raoult','lower',name+' 與水形成理想溶液，視溶質為不揮發。溶質莫耳分率 '+m+'，純水蒸氣壓 '+p+' kPa。蒸氣壓下降多少？',p*m,' kPa','下降量＝純水蒸氣壓 × 溶質莫耳分率。',[p*(1-m),p]);
        calc('raoult','inverseMass','不揮發的非電解質 '+round(n*mass/100)+' g 與 '+round(18*n*0.99)+' g 水形成理想溶液。蒸氣壓比純水低 1%，水的莫耳質量為 18 g/mol。求溶質莫耳質量。',mass,' g/mol','溶質莫耳分率為 0.01，溶質與水莫耳數比為 1：99，溶質有 '+round(n/100)+' mol。');
      }
    }
    for(const [formula,n] of [['AB',2],['A₂B',3],['AB₂',3],['AB₃',4],['A₃B',4],['A₂B₃',5],['A₃B₂',5]]){
      for(const a of [10,20,25,40,50,60,75,80,90,100]){
        const i=round(1+(n-1)*a/100);
        const why='完全解離產生 '+n+' 個離子，i＝1＋('+n+'−1)α＝'+i+'。';
        const t=formula+' 在水中解離成單原子離子，忽略粒子間作用。';
        const opts=shuffle([1,1.1,1.2,1.4,1.5,1.6,1.8,2,2.5,3,4,5].filter(x=>x<=n&&x!==i));
        add('factorL','fromAlpha',t+'解離度 '+a+'%，求 i。',i,[i,...opts.slice(0,3)],why,true);
        add('factorL','fromI',t+'i＝'+i+'，求解離度。',a+'%',[a,...shuffle([10,20,25,40,50,60,75,80,90,100].filter(v=>v!==a)).slice(0,3)].map(v=>v+'%'),why,true);
        const m=pick([0.01,0.02,0.05]),d=round(1.86*m*i);
        add('combinedL','measured',formula+' 的 '+m+' m 稀水溶液凝固點下降 '+d+' °C。Kf＝1.86 °C/m，僅考慮解離成單原子離子，求解離度。',a+'%',[a,...shuffle([10,20,25,40,50,60,75,80,90,100].filter(v=>v!==a)).slice(0,3)].map(v=>v+'%'),'i＝'+d+' ÷ 1.86 ÷ '+m+'＝'+i+'。'+why,true);
        add('factorL','formula','電解質解離度 '+a+'%，i＝'+i+'。若只解離成單原子離子，可能的化學式為何？',['AB','AB₂','AB₃','A₂B₃'][n-2],['AB','AB₂','AB₃','A₂B₃'],why,true);
      }
    }
    for(const [name,M,salt] of [['CuSO₄·5H₂O',250,160],['Na₂CO₃·10H₂O',286,106],['MgSO₄·7H₂O',246,120],['CaCl₂·2H₂O',147,111]]){
      for(const mol of [0.01,0.02,0.04,0.05]){
        const v=pick([250,500,1000]);
        const t=name+' 的莫耳質量為 '+M+' g/mol，水為18 g/mol。';
        calc('prepareL','hydrate',t+'配製 '+v+' mL、'+round(mol*1000/v)+' M 的 '+name.split('·')[0]+' 水溶液，需稱取多少水合物？',mol*M,' g','每莫耳水合物含一莫耳溶質，需 '+mol+' × '+M+' g。',[mol*salt,mol*(M-salt)]);
        calc('solMath','bound',t+'析出 '+round(mol*M)+' g 此晶體，溶液中的水減少多少？（水未蒸發）',mol*(M-salt),' g','每莫耳結晶水合物含 '+(M-salt)+' g 水，析出 '+mol+' mol。',[mol*salt,mol*M]);
      }
    }
    for(const sol of [10,20,25,30,40])for(const water of [100,150,200,250]){
      const evap=pick([20,40,60,80]),extra=pick([5,10,20]),high=sol+pick([10,20,30]);
      const stem='某固體溶解度為 '+sol+' g／100 g 水。';
      calc('solMath','evap',stem+'含水 '+water+' g 的飽和溶液定溫蒸發 '+evap+' g 水，平衡後析出多少無水晶體？',evap*sol/100,' g','每蒸發 100 g 水析出 '+sol+' g，故析出 '+evap+' × '+sol+' ÷ 100 g。',[water*sol/100,(water-evap)*sol/100]);
      calc('solMath','minWater',stem+water+' g 水中加入 '+(water*sol/100+extra)+' g 固體，定溫下至少再加多少水才能全溶？',100*extra/sol,' g','尚有 '+extra+' g 未溶，需再加 '+extra+' × 100 ÷ '+sol+' g 水。',[extra,water]);
      calc('solMath','coolEvap','某飽和溶液含水 '+water+' g。蒸發 '+evap+' g 水後降溫，溶解度由 '+high+' 降至 '+sol+' g／100 g 水。共析出多少無水晶體？',water*high/100-(water-evap)*sol/100,' g','初始溶質 '+water*high/100+' g，平衡後溶解 '+(water-evap)*sol/100+' g。',[water*(high-sol)/100,evap*sol/100]);
        pools.solMath.at(-1).solutionArt=['crystal',water,evap,high,sol];
      const table=[['溫度（°C）',20,60],['溶解度（g／100 g 水）',sol,high]];
      const T=pick([30,40,50]);
      calc('curveL','reverseTemp','表中溶解度隨溫度呈直線變化。100 g 水最多溶解 '+(sol+(high-sol)*(T-20)/40)+' g 時，溫度為何？',T,' °C','依溶解度增加的比例內插，溫度為 '+T+' °C。',[20,30,40,50,60],table);
    }
    for(const gas of ['氧氣','氮氣','氬氣','氦氣','氖氣','氫氣']){
      for(const f of [0.1,0.2,0.25,0.4,0.5]){
        const P=pick([2,3,4,5]),C=pick([4,8,12,16,20]);
        const t='某氣體符合亨利定律。定溫下分壓 1 atm 時，溶解度為 '+C+' mg/L。';
        const why='分壓＝總壓 × 莫耳分率＝'+round(P*f)+' atm，溶解度＝'+C+' × '+round(P*f)+' mg/L。';
        calc('henry','partialC',t+'總壓 '+P+' atm，該氣體占 '+round(100*f)+' mol%，求溶解度。',C*P*f,' mg/L',why,[C*P,C*f,C]);
        calc('henry','partialP',t+'若溶解度為 '+round(C*P*f)+' mg/L，該氣體占 '+round(100*f)+' mol%，求總壓。',P,' atm',why,[P*f,P/f]);
        const ratio=pick([2,3,4]);
        add('henry','gasVolume','定溫下，忽略水蒸氣，固定量的水與純'+gas+'平衡，該氣體分壓變為 '+ratio+' 倍。符合亨利定律，溶入氣體換算為各自平衡溫度與該氣體分壓下的理想氣體體積，如何改變？','不變',['增加','減少','不變'],'溶入莫耳數與壓力同比例增加，V＝nRT/P 不變。');
      }
    }
    for(const [x,ans,why] of [
      ['膠體粒子受周圍分子不均勻碰撞而不規則移動','布朗運動','膠體粒子受到各方向不均勻的碰撞。'],
      ['光束通過膠體時，從側面看見光的路徑','廷得耳效應','膠體粒子使光散射。'],
      ['以半透膜除去膠體中的小離子','透析','小離子可通過膜，膠體粒子被保留。'],
      ['加入乳化劑，使油滴穩定分散在水中','乳化','乳化劑有助於維持油滴的分散狀態。']
    ])add('dispersion','phenomenon',x+'，稱為何者？',ans,['布朗運動','廷得耳效應','透析','乳化'],why);
    for(const [name,end] of [['硝酸鉀',true],['氯化銨',true],['硝酸銨',true],['氫氧化鈉',false],['無水氯化鈣',false]]){
      for(const dt of [2,3,5,8]){
        const t=pick([20,22,25,28]);
        add('dissolveL','heat',name+' 溶於水，溫度由 '+t+' °C 變為 '+(end?t-dt:t+dt)+' °C。忽略與外界的熱交換，溶解過程如何？',end?'吸熱':'放熱',['吸熱','放熱'],'溶液溫度'+(end?'下降，溶解吸熱。':'上升，溶解放熱。'));
      }
    }
    for(const a of [600,700,800,900])for(const d of [-40,-20,10,30]){
      add('dissolveL','hydration','拆散 1 mol 離子晶體需 '+a+' kJ，離子水合放出 '+(a-d)+' kJ。溶解熱 ΔH 為多少 kJ/mol？',d,[d,-d,2*a-d,-2*a+d],'ΔH＝'+a+' − '+(a-d)+'＝'+d+' kJ/mol。',true);
    }
    for(const [list,water] of [['葡萄糖 尿素 甘油 甲醇 蔗糖 NaCl',true],['碘 萘 油脂 苯',false]]){
      for(const x of list.split(' '))add('dissolveL','like','室溫下，'+x+' 較易溶於哪種溶劑？',water?'水':'正己烷',['水','正己烷'],water?'水可與溶質形成氫鍵或產生離子與偶極間的吸引力。':'溶質與正己烷都以非極性部分為主。');
    }
    for(const a of [20,30,40,50])for(const b of [60,70,80,90])for(const x of [0.2,0.4,0.5,0.6,0.8]){
      for(const swap of [true,false]){ const A=swap?a:b,B=swap?b:a;
      const p=round(A*x+B*(1-x)),y=A*x/p;
      const stem='定溫下甲、乙形成理想溶液，純液體蒸氣壓分別為 '+A+'、'+B+' kPa。';
      const why='總壓＝'+A+' × '+x+' ＋ '+B+' × '+round(1-x)+'＝'+p+' kPa。';
      calc('raoult','reverseX',stem+'總蒸氣壓 '+p+' kPa，求液相中甲的莫耳分率。',x,'','甲的液相莫耳分率＝（'+p+' − '+B+'）÷（'+A+' − '+B+'）＝'+x+'。',[1-x,x/2,0.5,0.3,0.7]);
      calc('raoult','pure','甲、乙形成理想溶液，甲的液相莫耳分率為 '+x+'。同溫下總蒸氣壓 '+p+' kPa，純乙蒸氣壓 '+B+' kPa，求純甲蒸氣壓。',A,' kPa','先扣除乙的分壓，再除以甲的液相莫耳分率。（'+p+' − '+B+' × '+round(1-x)+'）÷ '+x+'＝'+A+' kPa。',[p,B,A*x]);
      add('binaryL','gasX',stem+'液相中甲的莫耳分率為 '+x+'。求氣相中甲的莫耳分率（取至小數第三位）。',+y.toFixed(3),[+y.toFixed(3),x,+(1-y).toFixed(3),round(1-x),+(A/(A+B)).toFixed(3)],why+'氣相中甲的莫耳分率＝'+round(A*x)+' ÷ '+p+' ≈ '+(+y.toFixed(3))+'。',true);
      for(const first of [true,false])
      add('distillL','distill',stem+'在此溫度進行簡單蒸餾。與原液相比，'+(first?'最初餾出液':'蒸出少量後的殘液')+'中哪一成分的莫耳分率升高？',first===(A>B)?'甲':'乙',['甲','乙'],'純液體蒸氣壓較高的'+(A>B?'甲':'乙')+'較易揮發，餾出液中比例較高，殘液中比例較低。');}
    }
    for(const P of [40,60,80,100])for(const t of [40,50,60,70,80]){
      for(const gap of [5,10,15]){const rows=[['溫度（°C）',t-gap,t,t+gap],['甲蒸氣壓（kPa）',P,P+20,P+50],['乙蒸氣壓（kPa）',P-20,P,P+20]];
      for(const x of ['甲','乙'])add('distillL','boilTable','外壓為 '+P+' kPa，純液體'+x+'的沸點為何？',(x==='甲'?t-gap:t)+' °C',rows[0].slice(1).map(v=>v+' °C'),'蒸氣壓等於外壓時，液體沸騰。',false,rows);
      add('distillL','pressureTable','純液體乙在 '+t+' °C 沸騰，外壓為何？',P+' kPa',rows[2].slice(1).map(v=>v+' kPa'),'沸騰時，外壓等於乙的蒸氣壓。',false,rows);}
    }
    for(const x of ['水','乙醇','丙酮','苯','乙醚','正己烷']){
      for(const [op,ans,why] of [['加入不溶的惰性氣體，氣液仍共存','不變','理想氣體近似下，純液體的飽和蒸氣壓只與溫度有關。'],['體積擴大至液體恰好完全汽化後，再繼續擴大','降低','液體耗盡後，蒸氣莫耳數不變，體積增加使分壓降低。'],['使液面面積變大，氣液仍共存','不變','液面面積影響蒸發速率，不改變飽和蒸氣壓。']]){
        add('vaporL','vaporChange','密閉容器中'+x+'與其蒸氣達平衡。定溫下'+op+'。重新平衡後，'+x+'蒸氣的分壓如何改變？',ans,['升高','降低','不變'],why);
      }
    }
    for(const x of ['葡萄糖','蔗糖','尿素','果糖','麥芽糖']){
      for(const a of [1,2,3,4])for(const b of [1,2,3,4]){
        const u=pick([1,2,3,4,5]),opts=['甲往乙','乙往甲','無淨移動'];
        add('flowL','selective','同溫同壓，膜只允許水與 KCl 通過。甲含 '+a+' mM '+x+' 及 '+u+' mM KCl，乙含 '+b+' mM '+x+'。忽略可透膜溶質的滲透效應，水的淨流向為何？',opts[a<b?0:a>b?1:2],opts,'只比較不能通過膜的'+x+'濃度。水淨流向濃度較高的一側，濃度相同則無淨移動。');
      }
    }
    for(const [x,medium] of [['霧','氣體'],['煙','氣體'],['牛奶','液體'],['美乃滋','液體'],['肥皂泡沫','液體']]){
      add('dispersion','medium',x+' 的分散媒屬於哪種狀態？',medium,['固體','液體','氣體'],'分散媒是連續分布的介質，'+x+' 的分散媒是'+medium+'。');
    }
    for(const x of ['澱粉膠體','蛋白質膠體','明膠膠體']){
      for(const y of ['NaCl','KCl','葡萄糖','尿素']){
        add('dispersion','dialysis',x+' 混有少量'+y+'。以只允許水、小分子及小離子通過的膜透析，何者留在袋內而無法通過膜？',x,[x,y],'膠體粒子較大，無法通過透析膜。');
        add('dispersion','light','以光束照射'+x+'與'+y+'真溶液，何者較易觀察到光束路徑？',x,[x,y],'膠體粒子散射光線，產生廷得耳效應。');
      }
    }
  }
  function build(){
    const solutes=substances;
    const {pools,ask,number}=window.CalibrationFoundation.createBuilder('I-3',labels);
    function choice(key,id,text,opts,i,reason,hints=[]){
      ask(key,text,opts[i],reason,opts.map((o,j)=>[o,(hints[j]||'')+reason]),labels[key],id);
    }
    const change=['增加','減少','不變'];
    const cmp=['甲較大','乙較大','兩者相等'];
    const used=new Set();
    for(const id of ['expressions','solubility']){
      for(const q of window.CALIBRATION_EXTENSION_ENGINE.generatePool('concentration',{[id]:true})){
        
        if(new Set(q.options).size!==4||!q.options.includes(q.answer))continue;
        // 舊題庫的末碼表示措辭版本，同一次只保留一種。
        const identity=q.id.replace(/:\d+$/,'');
        if(used.has(identity)||q.question.includes('無單位'))continue;
        used.add(identity);
        const concept=/名稱|公式|單位/.test(q.template);
        const key=concept?'unitsL':id==='solubility'?'solMath':'convertL';
        ask(key,q.question,q.answer,q.steps,q.options.map(x=>[x,q.optionRationales?.[x]||q.steps]),q.basis,q.template);
        pools[key].at(-1).numeric=!concept;
      }
    }
    for(const [key,ids] of [['raoult',[21]],['phaseL',[22,23]],['osmotic',[24]],['factorL',[25]]])
      for(const id of ids)pools[key].push(...window.CalibrationPractice.pool(id));

    const systems=[
      ['真溶液',['稀食鹽水','澄清蔗糖水','稀乙醇水溶液'],'溶質以分子或離子尺度均勻分散','一般觀察不到明顯的廷得耳效應'],
      ['膠體',['牛奶','霧','煙'],'分散粒子介於真溶液與粗分散系之間','能散射可見光而顯出光束路徑'],
      ['懸浮液',['粗砂與水攪拌後的混合物','粗粉筆粉與水的混合物','含粗泥沙的河水'],'粗大固體粒子分散在液體中','粗粒子靜置可沉降，也能用一般濾紙分離']
    ];
    for(const [i,[kind,names,why,feature]] of systems.entries())for(const name of names){
      choice('dispersion','kind',name+'通常屬於下列哪一類？',[...systems.map(s=>s[0]),'純物質'],i,why+'，屬於'+kind+'。');
      choice('dispersion','feature',name+'作為'+kind+'的例子，何者符合其特徵？',
        ['溶質粒子以分子或離子尺度均勻分散','有典型廷得耳效應，分散粒子尺度介於真溶液與粗分散系之間','粗大固體粒子可用一般濾紙截留','只含一種純物質'],i,why+'，'+feature+'。');
    }
    for(const [unit,base] of [['莫耳濃度','溶液體積'],['重量莫耳濃度','溶劑質量'],['重量百分濃度','溶液質量'],['溶質莫耳分率','總莫耳數']]){
      for(const [action,trend] of [['升溫使體積膨脹',1],['降溫使體積縮小',0],['加水稀釋，使體積增加',1],['移去部分水，使體積減少',0]]){
        const thermal=/溫/.test(action);
        const dir=thermal&&unit!=='莫耳濃度'?2:trend;
        for(const [solute] of solutes)choice('changesL',thermal?'temperature':'water',solute+' 水溶液'+action+'，溶質量不變，未析晶'+(thermal?'，水量不變':'')+'。'+unit+'如何改變？',
          change,dir,'溶質的質量與莫耳數不變，分母為'+base+'，此時'+base+change[[1,0,2][dir]]+'，所以'+unit+change[dir]+'。');
      }
    }
    // 以每 100 g 水為基準。曲線與析晶量由同一組溶解度生成。
    for(const low of [10,20,30])for(const high of [40,50,60]){
      // 每個讀值只問一次，另一端點的改變不構成新題。
      if(high-low===30)for(const t of [20,60])for(const delta of [-5,0,5]){
        const limit=t===20?low:high, mass=limit+delta;
        choice('curveL','point','假想固體的溶解度如圖。'+t+' °C 時，100 g 水中已溶解 '+mass+' g，沒有固體殘留。當下溶液屬於哪一種狀態？',
          ['未飽和','飽和','過飽和','必定有固體沉在底部'],Math.sign(delta)+1,
          '圖中 '+t+' °C 的飽和值為 '+limit+' g／100 g 水。已溶量'+(delta<0?'低於':delta?'高於':'等於')+'此值。'+(delta>0?'過飽和溶液可暫時存在，受擾動可能析晶。':''),
          ['未飽和須低於曲線。','飽和須位於曲線上。','過飽和須已溶量高於曲線。','題幹已指明無固體殘留。']);
        pools.curveL.at(-1).solutionPlot={low,high};
      }
      for(const water of [50,100,200]){
        const amount=(high-low)*water/100;
        number('solMath','某固體在 60、20 °C 的溶解度分別為 '+high+'、'+low+' g／100 g 水。含 '+water+' g 水的 60 °C 飽和溶液冷卻至 20 °C 達平衡，水不散失，析出多少無水晶體？',
          amount,'('+high+' − '+low+') × '+water+' ÷ 100 ＝ '+amount+' g。','析晶量為冷卻前後可溶質量之差。',' g',[high*water/100,low*water/100,high-low],'crystal');
      }
    }
    for(const gas of ['氧氣','氮氣','氬氣','氦氣','氫氣','氖氣']){
      const base='定溫下，'+gas+'在水中符合亨利定律。';
      for(const [action,i,why] of [
        ['使其分壓加倍',0,'分壓加倍，平衡濃度也加倍'],
        ['使其分壓減半',1,'分壓減半，平衡濃度也減半'],
        ['只增加其他惰性氣體的分壓，維持其分壓不變',2,'總壓雖增加，此氣體的分壓不變'],
        ['總壓加倍，該氣體莫耳分率減半',2,'總壓與莫耳分率的乘積不變']
      ])choice('henry','partial',base+action+'，'+gas+'的平衡溶解濃度如何變化？',change,i,'溶解濃度正比於該氣體分壓。'+why+'。');
    }
    for(const c of [4,8,12])for(const p of [0.25,0.5,2,3]){
      number('henry','定溫下，某氣體分壓 1 atm 時在水中的平衡濃度為 '+c+' mg/L。符合亨利定律時，分壓 '+p+' atm 的平衡濃度為何？',
        c*p,c+' × '+p+' ÷ 1 ＝ '+c*p+' mg/L。','定溫下平衡濃度與分壓成正比。',' mg/L',[c,c/p,2*c*p],'henry');
    }
    for(const liquid of ['水','乙醇','丙酮']){
      for(const [action,index,why] of [
        ['定溫下增加液面面積',2,'液面面積影響達到平衡的速率，不改變平衡蒸氣壓。'],
        ['定溫下縮小蒸氣所占體積',2,'部分蒸氣凝結，最後回到同溫的飽和蒸氣壓。'],
        ['定溫下增加液體量',2,'氣液共存時，純液體的飽和蒸氣壓由溫度決定。'],
        ['適度升溫',0,'溫度升高，更多粒子能克服液體分子間引力，飽和蒸氣壓上升。'],
        ['適度降溫',1,'降溫使部分蒸氣凝結，新平衡的飽和蒸氣壓較低。']
      ])choice('vaporL','equilibrium','密閉容器中只有純'+liquid+'及其蒸氣。'+action+'，前後均氣液共存，重新平衡後蒸氣壓如何改變？',change,index,why);
      for(const [action,index] of [['提高',0],['降低',1]]){
        choice('vaporL','boiling','在仍可正常沸騰的範圍內，'+action+'外壓，純'+liquid+'的沸點如何改變？',change,index,
          '沸騰時飽和蒸氣壓等於外壓。'+action+'外壓使沸騰所需的蒸氣壓'+change[index]+'，所以沸點'+change[index]+'。');
      }
    }
    for(const name of ['蔗糖','葡萄糖','尿素']){
      const stem='不揮發的'+name+'形成理想稀水溶液。';
      for(const [action,i] of [['加水稀釋',0],['再溶入少量'+name,1]]){
        for(const [target,dir,reason] of [
          ['同溫下的蒸氣壓',i,'水的莫耳分率'+change[i]+'，水蒸氣壓隨之'+change[i]],
          ['同外壓下的沸點',1-i,'同溫蒸氣壓'+change[i]+'，達到外壓所需的溫度隨之'+change[1-i]],
          ['同外壓下的凝固點',i,'溶質重量莫耳濃度'+change[1-i]+'，凝固點下降量也'+change[1-i]]
        ])choice('vaporL',target,stem+action+'後，'+target+'如何改變？',change,dir,reason+'。');
      }
    }
    for(const a of [20,60,80])for(const b of [30,50,70])for(const x of [0.2,0.5,0.8]){
      const stem='定溫下，甲、乙形成理想溶液，兩者純液體蒸氣壓依序為 '+a+'、'+b+' kPa。液相中甲的莫耳分率為 '+x+'。';
      const pa=round(a*x),pb=round(b*(1-x)),total=round(pa+pb);
      const why='甲、乙分壓依序為 '+a+' × '+x+' ＝ '+pa+' kPa、'+b+' × '+round(1-x)+' ＝ '+pb+' kPa。';
      choice('binaryL','rich',stem+'達氣液平衡時，哪個成分在氣相的莫耳分率高於它在液相的莫耳分率？',
        ['僅甲','僅乙','兩者皆是','兩者皆否'],a>b?0:1,'純液體蒸氣壓較大的'+(a>b?'甲':'乙')+'較易揮發，因此在氣相中占比比液相高。');
      choice('binaryL','contribution',stem+'平衡時比較兩者的分壓。',cmp,pa>pb?0:pa<pb?1:2,why);
      number('raoult',stem+'平衡時總蒸氣壓為何？',total,why+'相加得 '+total+' kPa。','各分壓為液相莫耳分率乘純液體蒸氣壓。',' kPa',[pa,pb,a+b,(a+b)/2],'binary');
    }
    const ideal='鹽類完全解離，忽略水解，視為理想稀溶液。';
    for(const [j,[a,i]] of solutes.entries())for(const [b,k] of solutes.slice(j+1)){
      const pair='甲為 '+a+'、乙為 '+b+' 的理想稀水溶液。鹽類完全解離，忽略水解。';
      const why='每莫耳溶質分別形成 '+i+'、'+k+' mol 粒子。';
      for(const [prop,sign] of [['沸點',1],['凝固點',-1],['蒸氣壓',-1],['凝固點下降量',1]]){
        choice('particlesL',prop,pair+'溶質不揮發，重量莫耳濃度相同。在相同'+(prop==='蒸氣壓'?'溫度':'外壓')+'下，比較兩者的'+prop+'。',
          cmp,i===k?2:(i-k)*sign>0?0:1,why+'每公斤水的溶質粒子越多，'+prop+'越'+(sign===1?'大':'小')+'。');
      }
      for(const ratio of [1,2,3]){
        const left=ratio*i;
        choice('flowL','flow',pair+'兩側同溫同壓，僅水可通過半透膜。甲為 '+ratio+' mmol/L，乙為 1 mmol/L，起初水的淨移動方向為何？',
          ['甲往乙','乙往甲','無淨移動'],left<k?0:left>k?1:2,why+'有效粒子濃度依序為 '+left+'、'+k+' mmol/L。'+(left===k?'等滲，水雙向通過速率相同。':'水淨流向有效粒子濃度較高的一側。'));
      }
    }
    for(const [name,i] of solutes){
      for(const [rel,idx] of [['小於',0],['等於',1],['大於',2]]){
        choice('reverseL','pressure','純水與'+name+'稀水溶液以只透水的膜隔開。溶液側壓力比純水側高，壓差'+rel+'溶液滲透壓。此時水的淨流向為何？',
          ['純水側往溶液側','沒有淨流動','溶液側往純水側'],idx,
          '外加壓差'+rel+'滲透壓，'+['仍發生正向滲透。','達動態平衡，水分子仍雙向移動。','發生逆滲透。'][idx]);
      }
      for(const m of [0.01,0.02,0.05]){
        const stem=name+'稀水溶液，重量莫耳濃度 '+m+' mol/kg。'+ideal;
        const d=round(i*m*1.86);
        number('phaseL',stem+'純水凝固點為 0 °C，凝固點下降常數為 1.86 °C·kg/mol。凝固點下降多少？',d,
          i+' × 1.86 × '+m+' ＝ '+d+' °C。','下降量 ＝ i × Kf × m。',' °C',[m*1.86,2*d,d/2],'freeze');
        const pi=round(i*m*24);
        number('osmotic',name+'稀水溶液濃度為 '+m+' mol/L。'+ideal+'取 RT ＝ 24 L·atm/mol，求滲透壓。',pi,
          i+' × '+m+' × 24 ＝ '+pi+' atm。','滲透壓 ＝ i × M × RT。',' atm',[m*24,pi/2,pi*2],'pi');
      }
    }
    for(const mass of [1,2,4])for(const v of [0.5,1])for(const pi of [0.024,0.048,0.12]){
      const M=round(mass*24/v/pi);
      number('osmotic',mass+' g 非電解質配成 '+v+' L 理想稀溶液，滲透壓 '+pi+' atm，RT ＝ 24 L·atm/mol。無聚合或解離，求溶質莫耳質量。',
        M,mass+' × 24 ÷ ('+pi+' × '+v+') ＝ '+M+' g/mol。','先由滲透壓求莫耳數，再以質量除以莫耳數。',' g/mol',[M*v,M/2,M*2],'mass');
    }
    return pools;
  }
  function renderPlot(el,{low,high}){
    const y=v=>156-2*v;
    el.insertAdjacentHTML('beforeend',`<svg class="cal-solution-plot" viewBox="0 0 320 192" style="width:min(100%,340px);display:block;margin:8px auto" role="img" aria-label="20 °C 時溶解度 ${low}，60 °C 時 ${high}，單位為每 100 g 水可溶的克數" fill="currentColor" font-size="15">
      <text x="2" y="16">溶解度（g／100 g 水）</text>
      <path d="M40 25V156H307" fill="none" stroke="currentColor"/>
      ${[[20,low],[60,high]].map(([t,v])=>`<path d="M40 ${y(v)} H${40+4*t}V156" stroke="currentColor" stroke-dasharray="4 4" fill="none"/>
        <text x="12" y="${y(v)+5}">${v}</text><text x="${30+4*t}" y="175">${t}</text>`).join('')}
      <path d="M120 ${y(low)}L280 ${y(high)}" stroke="#f2bd75" stroke-width="3"/>
      <text x="136" y="183">溫度（°C）</text></svg>`);
  }
  return {labels,calculation,sections,build,renderPlot,extend};
})();
