// 選修 IV。必修複習沿用 B3；兩章各自建立題池。
(()=>{
  const redox=[
    ['必修複習',['oxidation']],
    ['1-1 氧化數與電子轉移',['rxState','rxKind','rxAgent','rxSpecial']],
    ['1-2 氧化還原反應式的平衡',['rxHalf','rxBalance','rxElectron']],
    ['1-3 氧化還原滴定',['rxEquivalent','rxTitrate','rxPurity']]
  ];
  const electro=[
    ['2-1 原電池與電極反應',['ecRole','ecFlow','ecChange','ecNotation']],
    ['2-2 標準還原電位',['ecCompare','ecVoltage']],
    ['2-3 電解與電鍍',['ecProduct','ecPlate','ecCharge','ecMass']],
    ['2-4 法拉第定律的應用',['ecSeries','ecGas','ecThickness','ecValence']]
  ];
  const redLabels={rxState:'由氧化數反查粒子',rxKind:'氧化還原反應辨識',rxAgent:'氧化劑與還原劑',
    rxSpecial:'自身氧化還原反應',rxHalf:'半反應與電子方向',rxBalance:'配平與最簡係數',
    rxElectron:'氧化數變化與電子量',rxEquivalent:'滴定電子當量',rxTitrate:'滴定讀數與待測濃度',rxPurity:'滴定與試樣純度'};
  const cellLabels={ecRole:'陽極、陰極與正負極',ecFlow:'電子、電流與鹽橋',ecChange:'電極質量與離子變化',ecNotation:'電池表示法',
    ecCompare:'氧化力、還原力與自發方向',ecVoltage:'標準電池電位',ecProduct:'熔融鹽與水溶液電解',
    ecPlate:'電鍍裝置與電極材料',ecCharge:'電流、時間與電量',ecMass:'電流效率與析出質量',
    ecSeries:'串聯電解的產量比',ecGas:'電解氣體體積',ecThickness:'均勻鍍層厚度',ecValence:'析出量反推離子價數'};
  const fmt=n=>String(+n.toFixed(6));
  function builder(id,labels,practice){
    const {pools,ask,number}=window.CalibrationFoundation.createBuilder(id,labels);
    for(const [k,n] of Object.entries(practice))pools[k].push(...window.CalibrationPractice.pool(n));
    function attach(key,d){
      Object.assign(pools[key].at(-1),{diagram:d,figureId:d.alt||JSON.stringify(d.rows)});
    }
    function pick(key,q,options,i,why,diagram,variant=key){
      ask(key,q,options[i],why,options.map(o=>[o,'「'+o+'」不符合題設。'+why]),labels[key],variant);
      if(diagram)attach(key,diagram);
    }
    return {ask,pools,number,attach,pick};
  }
  function buildRedox(){
    const {ask,pools,number,attach,pick}=builder('IV1',redLabels,{rxEquivalent:51});
    const reuse={
      'redox-oxidation-number-reverse':'rxState','redox-identify-reaction':'rxKind',
      'redox-identify-nonredox':'rxKind','redox-oxidant':'rxAgent','redox-reductant':'rxAgent',
      'redox-full-reaction-coefficient-ratio':'rxBalance','redox-disproportionation-kind':'rxSpecial','redox-half-electrons':'rxHalf'
    };
    const bank=window.CALIBRATION_REDCHEM_ENGINE.generatePool('redox',{
      oxidationState:true,oxidationReduction:true,agents:true,disproportionation:true,halfReaction:true});
    for(const q of bank){
      const key=reuse[q.template];
      if(!key||!q.id.endsWith(':1')||new Set(q.options).size!==q.options.length)continue;
      if(!['rxState','rxBalance','rxSpecial'].includes(key))continue;
      ask(key,q.question,q.answer,q.steps,q.options.map(o=>[o,q.optionRationales[o]||q.misconception+' '+q.steps]),q.basis,q.template);
      if(key==='rxBalance')pools[key].at(-1).numeric=true;
    }
    for(const q of bank){
      if(!q.id.endsWith(':1'))continue;
      const type=reuse[q.template];
      if(type==='rxKind')pick('rxKind',q.question,['是','否'],q.answer==='是'?0:1,q.steps);
      if(type==='rxSpecial')pick('rxKind',q.question.replace('自身氧化還原','氧化還原'),['是','否'],0,q.steps);
    }
    for(const q of bank.filter(q=>q.template==='redox-oxidant'&&q.id.endsWith(':1'))){
      const rx=q.question.split(' 中的')[0],other=bank.find(t=>t.template==='redox-reductant'&&t.question.startsWith(rx+' 中的'));
      if(!other)continue;
      for(const item of [q,other]){
        const target=item.answer;
        pick('rxAgent',rx+'。在此反應中，'+target+'扮演什麼角色？',
          ['氧化劑','還原劑'],Number(item===other),item.steps);
      }
    }
    // 每列記錄酸性或鹼性介質中已配平的半反應，電子量以整條半反應為基準。
    const halves=[
      ['酸性','MnO₄⁻','Mn²⁺',1,8,5,1,4],
      ['酸性','Cr₂O₇²⁻','Cr³⁺',1,14,6,2,7],
      ['酸性','NO₃⁻','NO',1,4,3,1,2],
      ['酸性','NO₃⁻','NO₂',1,2,1,1,1],
      ['酸性','H₂O₂','H₂O',1,2,2,2,0],
      ['酸性','IO₃⁻','I⁻',1,6,6,1,3],
      ['鹼性','MnO₄⁻','MnO₂',1,2,3,1,4],
      ['鹼性','ClO⁻','Cl⁻',1,1,2,1,2],
      ['鹼性','O₂','OH⁻',1,2,4,4,0],
      ['鹼性','CrO₄²⁻','Cr(OH)₃',1,4,3,1,5]
    ];
    const term=(n,s)=>(n===1?'':n)+s;
    for(const [medium,a,b,na,h,z,nb,w] of halves){
      const left=medium==='酸性'?'H⁺':'H₂O',right=medium==='酸性'?'H₂O':'OH⁻';
      const eq=term(na,a)+' ＋ '+term(h,left)+' ＋ '+term(z,'e⁻')+' → '+term(nb,b)+(w?' ＋ '+term(w,right):'');
      for(const reverse of [true,false]){
        const sides=eq.replace(' ＋ '+term(z,'e⁻'),'').split(' → ');
        const skeleton=(reverse?sides.reverse():sides).join(' → ');
        pick('rxHalf',skeleton+'。原子已配平，如何補入電子以平衡電荷？',
          ['左方加入 '+z+' e⁻','右方加入 '+z+' e⁻','左方加入 '+(z===1?2:z-1)+' e⁻','右方加入 '+(z===1?2:z-1)+' e⁻'],+reverse,
          (reverse?'右':'左')+'方總電荷比另一方多 '+z+' 個正電荷，須在該側補入 '+z+' 個電子。',null,'chargeSide');
      }
      for(const [species,n] of [['e⁻',z],[left,h],[w?right:b,w||nb]]){
        number('rxBalance',medium+'水溶液中，將半反應 '+a+' → '+b+' 配平為最簡整數比。'+species+' 的係數是多少？',n,
          '先平衡原子，再用電子平衡電荷。'+eq+'。','原子數與總電荷守恆','',[z,h,nb,w,n*2,1,2,3].filter(x=>x>0),'coef'+species);
      }
      for(const n of [0.1,0.2,0.25,0.5,1]){
        number('rxElectron',medium+'中，依 '+b+' → '+a+' 的形式氧化半反應，生成 '+n+' mol '+a+' 時放出多少 mol 電子？',
          n*z/na,'反向使用 '+eq+'，生成 '+na+' mol 對應 '+z+' mol 電子。','半反應反向',' mol',[n*z/2,n*z*2,n/z,n*nb,n*3],'reverse');
        number('rxElectron',medium+'條件下，'+n+' mol '+a+' 完全還原為 '+b+'，須接受多少 mol 電子？',
          n*z/na,eq+'。每 '+na+' mol '+a+' 接受 '+z+' mol 電子，故電子量為 '+n+' × '+z+' ÷ '+na+' mol。',
          '由半反應的電子係數換算',' mol',[n,n*z*2,n*z/2,n/z,n*nb]);
      }
    }
    const pairs=[
      ['MnO₄⁻','Mn²⁺',5,'Fe²⁺','Fe³⁺',1],['Cr₂O₇²⁻','2Cr³⁺',6,'Fe²⁺','Fe³⁺',1],
      ['MnO₄⁻','Mn²⁺',5,'H₂O₂','O₂',2],['MnO₄⁻','Mn²⁺',5,'C₂O₄²⁻','2CO₂',2],
      ['I₂','2I⁻',2,'2S₂O₃²⁻','S₄O₆²⁻',2]
    ];
    for(const [a,b,z,c,d,u] of pairs){
      const iodine=a==='I₂',target=iodine?'S₂O₃²⁻':c,ratio=iodine?2:z/u;
      const info=(iodine?'碘量滴定':'酸性滴定')+'中，'+a+' → '+b+'，'+c+' → '+d+'。';
      const why='每 mol '+a+' 接受 '+z+' mol 電子，每 mol '+target+' 放出 '+(iodine?1:u)+' mol 電子。';
      for(const [start,v] of [[0.35,10],[1.2,15],[2.15,20],[0.8,25]])for(const sample of [20,25]){
        for(const conc of [0.01,0.02,0.04]){
        const answer=conc*v*ratio/sample;
        number('rxTitrate',info+'以 '+a+' 溶液滴定 '+sample+' mL '+target+' 試液至當量點，依紀錄求試液濃度。',
          answer,why+'滴定液用量為 '+fmt(start+v)+' − '+start+'＝'+v+' mL，待測濃度為 '+conc+' × '+v+' × '+ratio+' ÷ '+sample+' M。',
          '得失電子量相等',' M',[answer/ratio,answer/2,answer*2,answer/ratio**2,answer*1.5,answer*0.75]);
        attach('rxTitrate',{rows:[['滴定液 (M)','初讀 (mL)','末讀 (mL)'],[conc.toFixed(3),start.toFixed(2),(start+v).toFixed(2)]]});}
      }
      for(const n of [1,2,3,4]){
        number('rxBalance',info+'若恰消耗 '+n+' mmol '+a+'，則消耗多少 mmol '+target+'？',n*ratio,
          why+'反應量比為 '+ratio+'，所以消耗 '+n+' × '+ratio+' mmol。','得失電子量相等',' mmol',[n,n/ratio,n*z,2*n*ratio],'ratio');
      }
    }
    for(const v of [10,15,20,25])for(const mass of [0.2,0.25,0.3]){
      const percent=0.02*v*5*56/1000/mass*100;
      number('rxPurity','將 '+mass+' g 試樣中的鐵全轉為 Fe²⁺，酸性下用 0.020 M MnO₄⁻ 滴定至當量，耗用 '+v+' mL。MnO₄⁻ 還原成 Mn²⁺，Fe²⁺ 氧化成 Fe³⁺。雜質不反應，Fe＝56，求鐵的質量百分率（四捨五入至小數第一位）。',
        +percent.toFixed(1),'MnO₄⁻ 與 Fe²⁺ 反應量比為 1 比 5。鐵質量為 0.020 × '+v+' × 5 × 56 ÷ 1000 g，除以試樣質量再乘 100%。',
        '先由電子守恆求鐵含量','%',[percent/5,percent/2,100-percent,percent*2].map(x=>+x.toFixed(1)),'iron');
    }
    return pools;
  }
  function cellDiagram(left,right){
    const label=(x,y,t)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="14">'+t+'</text>';
    return {height:186,alt:'KNO₃ 鹽橋，左 '+left.name+' '+left.E+' V，右 '+right.name+' '+right.E+' V',
      body:'<path d="M55 74 V18 H265 V74" fill="none" stroke="currentColor" stroke-width="2"/>'+
        '<rect x="140" y="5" width="40" height="26" rx="6" fill="#36627e"/><text x="160" y="23" fill="white" text-anchor="middle">R</text>'+
        '<path d="M100 103 V62 H220 V103" fill="none" stroke="#9b94d8" stroke-width="10"/>'+label(160,51,'KNO₃ 鹽橋')+
        [left,right].map(({name,E},i)=>{
          const x=16+i*176,bar=i?257:47,[ion,m]=name.split('/');
          return '<path d="M'+x+' 76 v54 h112 v-54" fill="none" stroke="currentColor" stroke-width="2"/>'+
            '<rect x="'+x+'" y="89" width="112" height="41" fill="#429ac9" opacity=".2"/>'+
            '<rect x="'+bar+'" y="53" width="16" height="59" fill="#8c9cae"/>'+
            label(bar+(i?30:-14),48,m)+label(x+56,149,ion+' / '+m)+label(x+56,170,'E° = '+E.toFixed(2)+' V');
        }).join('')};
  }
  function buildCells(){
    const {pools,number,pick,attach}=builder('IV2',cellLabels,{ecValence:55});
    for(const n of [0.01,0.02,0.05,0.1,0.2,0.4])for(const v of [22.4,24,25]){
      for(const [gas,z] of [['H₂',2],['O₂',4]]){
        const a=n*v/z;
        number('ecGas','電解水轉移 '+n+' mol 電子，效率 100%，氣體莫耳體積 '+v+' L/mol。求乾燥 '+gas+' 體積。',a,
          '每 mol '+gas+' 對應 '+z+' mol 電子。','先除以電子係數，再乘莫耳體積',' L',[a/2,2*a,4*a,a/4,1.5*a]);
      }
      for(const sides of [1,2])for(const area of [10,20,50]){
        const h=n*10000/(sides*area);
        number('ecThickness','忽略側邊，待鍍平板每面 '+area+' cm²，均勻鍍 '+sides+' 面。鍍層總體積 '+n+' cm³，求厚度（μm）。',h,
          '體積除以總面積，再乘 10000。','1 cm＝10000 μm',' μm',[h/2,2*h,h/10,h*10,h/4,4*h]);
      }
    }
    const electrodes=window.CALIBRATION_REDCHEM_ENGINE.standardPotentialTable().filter(r=>!r.name.includes('H⁺'));
    for(const [i,hi] of electrodes.entries())for(const lo of electrodes.slice(i+1)){
      const [ionH,mH]=hi.name.split('/'),[ionL,mL]=lo.name.split('/');
      const volts=+(hi.E-lo.E).toFixed(2);
      const pair=calibrationShuffle([hi,lo]);
      const table={rows:[['電對','E°還原 (V)'],...pair.map(t=>[t.name,t.E.toFixed(2)])]};
      const reason=hi.E+' V 大於 '+lo.E+' V，'+ionH+' 在陰極還原，'+mL+' 在陽極氧化。';
      number('ecVoltage','依表將兩半電池組成自發放電的原電池，求標準電池電位。',volts,
        reason+'E°＝('+hi.E+') − ('+lo.E+')＝'+volts+' V。半反應倍乘時電位不變。','陰極還原電位減陽極還原電位',' V',
        [Math.abs(hi.E+lo.E),2*volts,volts/2,Math.abs(lo.E)]);
      attach('ecVoltage',table);
        pools.ecVoltage.at(-1).solutionArt=['cell',pair];
      for(const ox of [true,false]){
        const tail=electrodes.slice(electrodes.indexOf(lo)+1);
        for(let j=0;j<CalibrationBondBank.count(tail.length,2);j++){
        const cs=calibrationShuffle([hi,lo,...CalibrationBondBank.subset(tail,2,j)]);
        const winner=cs.reduce((a,b)=>(ox?a.E>b.E:a.E<b.E)?a:b);
        pick('ecCompare','依表找出標準狀態下最強的'+(ox?'氧化劑':'還原劑')+'。',cs.map(t=>t.name.split('/')[ox?0:1]),
          cs.indexOf(winner),'選還原電位最'+(ox?'高的陽離子':'低的電對所對應的金屬')+'，即 '+winner.name+'。',{rows:[['電對','E°還原 (V)'],...cs.map(t=>[t.name,t.E.toFixed(2)])]},ox?'oxidant':'reductant');}
      }
      if(/Al|Mg/.test(mH+mL))continue;
      const notation=mL+'｜'+ionL+' ‖ '+ionH+'｜'+mH;
      pick('ecNotation','依表選出標準狀態下自發放電的電池表示式，依慣例將陽極置於左側。',
        [notation,mH+'｜'+ionH+' ‖ '+ionL+'｜'+mL,mL+'｜'+ionH+' ‖ '+ionL+'｜'+mH,mH+'｜'+ionL+' ‖ '+ionH+'｜'+mL],
        0,reason+'同一半電池的金屬與其離子須相鄰。',table);
      for(const [subject,up] of [[mL+'電極的質量',false],[mH+'電極的質量',true],['溶液中'+ionL+'的莫耳數',true],['溶液中'+ionH+'的莫耳數',false]]){
        pick('ecChange','原電池'+notation+'從標準狀態開始放電，只考慮所示電對。'+subject+'如何變化？',
          ['增加','減少','不變'],Number(!up),
          mL+'溶解使陽極變輕，'+ionL+'增加。'+ionH+'還原析出使陰極變重，溶液中該離子減少。');
      }
      for(const [l,r] of [[hi,lo],[lo,hi]]){
        const fig=cellDiagram(l,r);
        for(const [j,subject] of ['外電路中的電子','外電路中的傳統電流','鹽橋中的K⁺','鹽橋中的NO₃⁻'].entries()){
          const right=(r===hi)===(j%2===0);
          pick('ecFlow','圖中的原電池由標準狀態開始放電，'+subject+(j<2?'流向哪一極？':'移向哪一側的溶液？'),
            j<2?['左側電極','右側電極']:['左側溶液','右側溶液'],Number(right),
            reason+'電子流向陰極，傳統電流方向相反。鹽橋中的陽離子移向陰極槽，陰離子移向陽極槽。',fig,'flow'+[false,false,true,true][j]+[false,true,false,true][j]);
        }
      }
    }
    for(const [cell,galv] of [['原電池放電',true],['電解池通電',false]]){
      for(const [reaction,anode] of [['氧化',true],['還原',false]]){
        const why='陽極發生氧化反應，陰極發生還原反應。'+(galv?'原電池放電時陽極為負極，陰極為正極。':'電解池的陽極接電源正極，陰極接電源負極。');
        pick('ecRole',cell+'時，發生'+reaction+'反應的電極稱為什麼？',['陽極','陰極'],Number(!anode),why);
        pick('ecRole',cell+'時，發生'+reaction+'反應的電極'+(galv?'是哪一極？':'接直流電源的哪一極？'),
          ['正極','負極'],Number(galv===anode),why);
      }
    }
    for(const [state,cath,an] of [['熔融NaCl','Na','Cl₂'],['熔融MgCl₂','Mg','Cl₂'],['熔融KBr','K','Br₂'],
      ['Na₂SO₄水溶液','H₂','O₂'],['CuSO₄水溶液','Cu','O₂'],['AgNO₃水溶液','Ag','O₂'],['NaOH水溶液','H₂','O₂']]){
      const molten=state.startsWith('熔融'),metal=state.match(/Na|Mg|K|Ag|Cu/)[0];
      for(const negative of [true,false]){
        const product=negative?cath:an;
        const options=molten?[cath,an]:[metal,'H₂','O₂'];
        pick('ecProduct','以惰性電極電解'+state+'，忽略副反應，通電初期'+(negative?'陰極':'陽極')+'的主要產物為何？',
          options,options.indexOf(product),(molten?'熔融鹽中沒有水。':'水溶液中也須考慮水的氧化或還原。')+'陰極生成'+cath+'，陽極生成'+an+'。',null,negative?'cathode':'anode');
      }
    }
    const metals=[['Ag','Ag⁺',1,108],['Cu','Cu²⁺',2,63.5],['Ni','Ni²⁺',2,59],['Zn','Zn²⁺',2,65]];
    for(const [m,ion,z,M] of metals){
      for(const work of [true,false])for(const order of [true,false]){
        const subject=work?'待鍍物':m+' 片';
        pick('ecPlate','以含'+ion+'的鍍液及可溶性'+m+'片電鍍。'+subject+(order?'應接直流電源的哪一極？':'表面發生哪一種反應？'),
          order?['正極','負極']:['氧化反應','還原反應'],Number(work),
          '待鍍物接負極，'+ion+' 還原。金屬片接正極，氧化補充離子。');
      }
      for(const amps of [1,2,5])for(const t of [965,1930,3860])for(const eff of [60,80,100]){
        const ideal=amps*t*M/(96500*z),mass=ideal*eff/100;
        number('ecMass','由 '+ion+' 電鍍 '+m+'，莫耳質量 '+M+' g/mol。依紀錄求析出質量（F＝96500 C/mol）。',mass,
          '通過 '+amps*t+' C。析出金屬量為 '+amps*t+' ÷ 96500 × '+eff+'% ÷ '+z+' mol，再乘 '+M+' g/mol。',
          '質量＝電量 × 電流效率 × 莫耳質量 ÷ (zF)',' g',[ideal,2*mass,mass/2,ideal*100/eff,mass*z]);
        attach('ecMass',{rows:[['電流 (A)','時間 (s)','電流效率'],[amps,t,eff+'%']]});
      }
      for(const [other,,u,N] of metals){
        if(m===other)continue;
        for(const n of [0.01,0.02,0.05]){
          number('ecSeries','兩電解槽串聯，電流效率皆為 100%。依表，第一槽析出 '+fmt(n*M)+' g '+m+'，第二槽析出多少克 '+other+'？',
            n*z*N/u,'兩槽通過相同電量。第一槽消耗 '+n+' × '+z+' mol 電子，第二槽質量為 '+n+' × '+z+' ÷ '+u+' × '+N+' g。',
            '串聯時兩槽電子量相等',' g',[n*M,n*N,n*N*u/z,n*z*N/u*2,n*z*N/u/2,n*M*z/u,n*N*N/M,n*M*M/N]);
          attach('ecSeries',{rows:[['金屬','價數','M (g/mol)'],[m,z,M],[other,u,N]]});
        }
      }
    }
    for(const I of [0.5,1,1.5,2,3])for(const min of [5,10,15,20,30,40]){
      const Q=60*I*min;
      number('ecCharge','通過 '+Q+' C，電流 '+I+' A，需幾分鐘？',min,'時間＝電量÷電流，再除以 60。','Q＝It',' 分鐘',[min/2,min*2,min/3,min*3,min*60],'minutes');
      number('ecCharge','通過 '+Q+' C，歷時 '+min+' 分鐘，電流多少？',I,'電流＝電量÷秒數。','Q＝It',' A',[I/2,I*2,I/3,I*3,I*60],'amps');
      number('ecCharge','以 '+I+' A 恆電流通電 '+min+' 分鐘，通過的電量為何？',Q,
        '時間換算成 '+60*min+' s，電量＝'+I+' × '+60*min+' C。','Q＝It',' C',[Q/60,Q/2,2*Q,Q/3,3*Q]);
    }
    return pools;
  }
  window.CalibrationRedoxChapter={sections:redox,labels:redLabels,build:buildRedox,
    calculation:['rxBalance','rxElectron','rxEquivalent','rxTitrate','rxPurity']};
  window.CalibrationCellChapter={sections:electro,labels:cellLabels,build:buildCells,
    calculation:['ecVoltage','ecCharge','ecMass','ecSeries','ecGas','ecThickness','ecValence']};
})();
