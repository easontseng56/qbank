// 選修 II 沿用原分級。其他各章依解題動作分級，0 停用，1 基礎，2 進階，3 兩級共用。
window.ChemProgression=(()=>{
  const set=s=>new Set(s.trim().split(/\s+/));
  const removed=set(`
    B1:symbol B1:reverse B1:position B1x:symbol:ordered B1x:weight:原子量
    B1x:modelsB:modelWho B1x:modelsB:modelWhat B1x:modelsB:modelLink B1x:modelsB:modelResult
    B1x:modelsB:experimentWho B1x:modelsB:experimentWhat B1x:particles:total
    B1x:microB:atoms B1x:microB:molecules B1x:microB:A B1x:microB:single B1x:microB:variety
    B2:meaningB:side B2:meaningB:symbol B2:meaningB:state B2:meaningB:conserve
    B2:atomCount:subscript B2:atomCount:kinds B2:dotB:around B2:dotB:octet B2:diagramB:before
    B3:role B4:materialForward B4:materialReverse B4:monomerForward B4:monomerReverse
    練習:數碳 variant:recycle B4-G01 B1-G02 B1-G05 I-1-G01 B3-G03 B3:b34Curve B1x:properties:binary B1x:changes:binary I:definition I:term variant:twoCurves
    I-3:濃度名稱→單位 I-3:單位→濃度名稱 IV-3-G02 V-2-G02 V-4-G02
    練習:甘油 練習:總表面積 練習:顆粒數 III-1-G01 III-2-G01
  `);
  const advancedFigures=set(`
    B1-G03 B1-T01 B2-G02 B2-G04 B2-T01 B3-G05 B3-G07 B3-T01 B4-G03 B4-G04
    I-1-G02 I-1-G06 I-1-G07 I-1-T01 I-2-G04 I-2-G07 I-2-G08 I-2-G09 I-2-G10
    I-3-G04 I-3-G08 I-3-G11 I-3-G12 I-3-G13
    III-1-G03 III-1-G04 III-1-G05 III-1-G06 III-1-G07 III-1-G09
    III-2-G02 III-2-G04 III-2-G05 III-2-G07 III-2-G08 III-2-G09
    III-3-G01 III-3-G02 III-3-G03 III-3-G08 III-3-G09
    IV-1-G01 IV-1-G02 IV-2-G04 IV-2-G05 IV-2-G09 IV-2-G10 IV-2-G11 IV-2-G12 IV-2-G14 IV-2-T01
    IV-3-G03 IV-3-G05 V-1-G04 V-2-G01 V-2-G08 V-2-G09 V-3-G02 V-3-T01 V-4-G03
  `);
  const commonFigures=set('B1-G06 B2-G03 B3-G04 I-1-G03 I-2-G05 I-3-G10 III-3-G04 IV-2-G08 V-1-G03 V-3-G06');
  const advancedKeys=set(`compareB b34Quant combinedL solveEq spQ spStart abMix abBoth abBufferPH
    rxPurity ecSeries ecThickness ecValence ogBoth ogNext bioBoth`);
  const deeper={
    properties:'displaced different',changes:'evidence',
    identifyB:'flamePair filter unknown limit testSample testSubstance',method:'error partition',tool:'improper inlet outlet',
    product:'extract layer',sequence:'missing workflow',chromaB:'spot front ranktrue rankfalse',laws:'ratioCheck multipleReverse normalize oxygen',
    average:'three ratioMean',abundance:'inverse count ratio',mole:'toParticles toGrams one specified',
    ion:'reverseZ isoElec',position:'map',isotope:'compare',
    bond:'both inside outside',structure:'carrierTable infer locate carbon',unitsB:'compare network',
    dotB:'findshared findlone findelectron findvalence lone',naming:'hydrate error',atomCount:'hydrateH hydrateO coef',
    composition:'sample source massRatio higher lower unknown hydrate',chargeB:'reverse oxide',notationB:'same factor molecular',
    balance:'debug diff scaled formula',ratio:'back inputs outputs',yieldMass:'product reactant inventory particles',
    excessB:'remaining initial add derive',reactionHeat:'backTable initial',thermoB:'flipScale select phase',
    energyB:'massHeat0 heatMass0 massHeat1 heatMass1 gram need',
    b33Ions:'ionMolar',percent:'water',saturated:'飽和重量百分率→溶解度',dilute:'混合濃度→體積 稀釋→加水量',
    b34Levels:'倍數 排列',b34Experiment:'誤差',
    cleaning:'hardness foam',energy:'saving 反推功率',plastics:'units',biomolecule:'label',
    identify:'purity',empirical:'sameRatio',formulaMath:'burn hydrate',limiting:'excess',efficiency:'compareBias',
    heatKind:'both',heatNature:'calorimeter thermalError',hessRule:'改成逆反應，所有係數再減半',
    heatMath:'hessCombine',kinetic:'effuse distribution',graphsGas:'celsius readPlot',gasMath:'combined',
    molarGas:'equalMass',densityGas:'effusionRatio',realGas:'Z',volumeMath:'consumed',partial:'original',wetGas:'error',
    partialMath:'column mercury',dispersion:'dialysis',convertL:'inverseMass density',prepareL:'serial replace mixReverse hydrate',
    curveL:'interpolate reverseTemp',henry:'partialP gasVolume',solMath:'crystal bound evap minWater coolEvap',
    binaryL:'deviation gasX',raoult:'binary inverseMass reverseX',distillL:'vaporPlot distill',
    particlesL:'samePercent weight same凝固點',factorL:'fromI formula',phaseL:'massF inverseF',flowL:'selective',
    reverseL:'net',osmotic:'mass pressureDiff kelvin',valueEq:'square',convertEq:'negative delta',
    rewriteEq:'root',tableEq:'ice',shiftEq:'定溫定總壓加入氦氣 定壓升溫Kp 定壓降溫Kp',jumpEq:'jumpEq',
    spMix:'剩餘量',abBuffer:'partial',abAmount:'equivalents',rxElectron:'reverse',rxBalance:'ratio',
    ecFlow:'flowtruefalse flowtruetrue',ecNotation:'ecNotation',ecCharge:'amps',elGas:'amount gasEvidence',
    elMainRx:'amount',elMetal:'displacement',elIon:'dCount',elLattice:'cells',
    hcFormula:'碳數',hcBurn:'O₂',hcAdd:'烴量',ogOx:'氧化反查',polyMass:'反推式量',bioCount:'水解',
    techEconomy:'反算',techPower:'反算'
  };
  const deep=Object.fromEntries(Object.entries(deeper).map(([k,v])=>[k,set(v)]));
  // 同一個勾選項內，依題幹條件、反推方向與所需換算分級。
  const harderTag={
    spClass:/反查/,spCommon:/G06/,abTransfer:/role[23]/,abDegree:/^(1|G06|III-3-G06)$/,abSalt:/反查$/,
    pressure:/反推液面|G03/,lawsGas:/law/,volumeRatio:/condition/,dissolveL:/hydration/,changesL:/sample|operation/,
    vaporL:/vaporChange|凝固點/,formation:/formationEquation/,ecRole:/反推/,ecCompare:/reductant/,
    ecPlate:/G03/,ecGas:/ecGas/,hcClass:/反查/,hcName:/反查/,ogClass:/反查|G03/,haloReaction:/G05/,ogAlcohol:/反查/,
    dalton:/modern/,modelsB:/Link|Result/,b33Class:/strongWeak/,b33Species:/soluteSpecies/,b34Class:/強|弱|Valence/,
    b34Properties:/b34Property/,b34Heat:/酸鹼度|Temp/,b35Change:/direction/,dailyOrganic:/Reverse/,functional:/同類/,
    medicine:/Reverse/,atmosphere:/Reverse/,oxidation:/electron/,elCarbon:/role|structure/,elPrep:/industry/,
    elTest:/NaOH/,polyType:/反查/,polyUnit:/反查|G03/,bioSugar:/反查|G05/,techSolid:/G04|反查/,
    techSemi:/載子/,techGreen:/反查/
  };
  const easierTag={solveEq:/^1$/,abBufferPH:/^[012]$/,combinedL:/cooling|ice/,calorimetry:/G07/,ecSeries:/G04/,
    ogEvidence:/br2|na證據|nahco3/,ogBoth:/br2|fecl3|nahco3/,ogNext:/^續試$/,compareB:/equalMass|equalN/};
  const harderStem={
    expressionEq:/\(s\)|\(l\)/,spIon:/Ba|Ca|Pb/,spNet:/Ba|Ca|Pb/,abLewis:/接受者.*提供者/,
    abNeutrality:/⁻¹[³⁵]/,neutral:/濃度/,ecProduct:/水溶液/,ecThickness:/2面|兩面/,
    weight:/[（(]/,particles:/[⁺⁻]|質量數為何/,b35Agent:/Mn|Cr|H₂O₂/,rxKind:/Mn|Cr|H₂O₂|NO₂/,
    rxSpecial:/Cl₂|NO₂/,rxState:/[＋+−-][4567]/,elOx:/[₃₄]|OH/
  };
  const common=set('jumpEq titrationIndicator ecNotation rxPurity');
  function level(k,q){
    if(q.studyLevel)return q.studyLevel;
    const t=q._templateId||'',tag=t.split(':').at(-1),s=q.question;
    if(t==='IV-1-G03'&&s.includes('短暫出現'))return 0;
    if(removed.has(t)||/^calc(2|9):/.test(t))return 0;
    if(k==='b34Properties'&&tag==='b34Dissolve'&&!/\(OH\)₂/.test(s))return 0;
    if(k==='indicator'&&/石蕊/.test(s))return 0;
    if(k==='indicator')return /酚酞/.test(s)?1:2;
    if(k==='abWeak')return /弱酸/.test(s)?1:2;
    if(k==='abMix'){
      const rows=q.diagram.rows;
      return +q.answer===7||rows[1][2]===rows[2][2]?1:2;
    }
    if(k==='abBoth')return Number.isInteger(+q.answer)?1:2;
    if(k==='spRule'&&q.answer==='4s³')return 3;
    if(k==='quotientEq'||k==='spQ')return 1;

    if(k==='extraction')return /萃取1次/.test(s)?1:2;
    if(k==='ecValence')return 1;
    if(common.has(k))return 2;
    if(k==='abPair'||k==='abConstant')return tag==='Ka'?1:2;
    if(k==='elUnknown')return tag==='inferNaOH'?2:1;
    if(k==='ogDistinguish')return /br2|na區分|nahco3|fecl3/.test(tag)?1:2;
    if(harderTag[k])return harderTag[k].test(tag)?2:1;
    if(easierTag[k])return easierTag[k].test(tag)?1:2;
    if(harderStem[k])return harderStem[k].test(s)?2:1;
    if(/^(B[1-4]|I{1,3}-\d|IV-\d|V-\d)-[GT]\d+$/.test(t))
      return advancedFigures.has(t)?2:commonFigures.has(t)?3:1;
    if(k==='atomCount'&&tag==='group'&&!/[()（）]/.test(s))return 0;
    if(k==='ecVoltage'&&tag==='反推陰極'||k==='rxAgent'&&/MnO₄|Cr₂O₇|H₂O₂/.test(s))return 2;
    if(k==='b34Experiment'&&tag.startsWith('b34Point'))return 2;
    if(k==='b35Number'&&/⁻|⁺|O₄|O₇/.test(s))return 2;
    if(k==='rxHalf'&&tag==='chargeSide')return 3;

    if(k==='spStart')return 3;
    if(k==='hcIsomer'&&tag==='異構'&&s.includes('CH₃CH₃'))return 0;
    if(k==='mole'&&/莫耳質量為1\s*g/.test(s))return 0;
    if(k==='particles'&&t==='B1:電子'&&!/[⁺⁻]/.test(s))return 0;
    if(k==='weight'&&/。([A-Z][a-z]?)[₂₃₄]的分子量/.test(s))return 0;
    if(k==='atomCount'&&t==='B2:total'&&!/[()（）]/.test(s))return 0;
    if(k==='symbol'&&tag==='matched')return 0;
    if(k==='hcBond'&&tag==='π數'&&/^0/.test(q.answer))return 0;
    if(k==='ecRole'&&s.includes('稱為什麼'))return 0;
    if(k==='hcBurn'&&tag==='CO₂'&&s.startsWith('1 mol'))return 0;
    if(k==='hcAdd'&&tag==='用量'&&s.startsWith('1 mol')&&q.answer==='1 mol')return 0;

    if(k==='b34Reaction'&&/b34Mix|稀釋後酸鹼度/.test(t))return 2;
    if(k==='b33Conduct'&&/conductCompare/.test(t))return 2;
    if(k==='b34Levels'&&/\[H⁺\]→pOH|\[OH⁻\]→pH|pH→\[OH⁻\]|pOH→\[H⁺\]/.test(t))return 2;
    if(k==='convertL'&&/重量百分率→(?:重量)?莫耳濃度|莫耳濃度→重量|重量莫耳濃度→莫耳|莫耳分率→重量/.test(t))return 2;
    if(k==='spMass')return /AgCl|BaSO₄/.test(s)?1:2;
    if(k==='spSol'||k==='spValue'||k==='spRule')return /[AB][₂₃]|A2|B2/.test(s)?2:1;
    if(k==='bioBoth')return 3;

    if(k==='abEndpoint')return 3;

    if(/未知物$/.test(t)&&/^(og|hc|bio)/.test(k))return 3;
    if(/遞增|遞減/.test(tag))return 2;
    if(/^calc(47|48):/.test(t)||t==='calc10:0'||t==='calc38:negative')return 2;
    return advancedKeys.has(k)||deep[k]?.has(tag)?2:1;
  }
  const labels={
    solvent:'溶劑質量與溶液配製',symbol:'元素符號與離子電荷',unitsL:'濃度定義與換算基準',
    acidNames:'酸鹼的命名與可解離質子',cellTypes:'常見電池與放電反應',amineClass:'胺、醯胺與氮的鍵結',
    polymerUse:'塑膠、橡膠與交聯',monitor:'環境檢測與濃度校正'
  };
  const fmt=x=>String(+x.toFixed(6)).replace('-','−');
  function extend(all,selected,names){
    function put(k,t,l,s,opt,why,rows=null,numeric=false,topics){
      if(!selected.has(k))return;
      const forcedOpts=[...new Set(opt.map(String))].slice(0,4),answer=forcedOpts[0];
      if(forcedOpts.length<(k==='rxKind'?2:3))throw Error(t+' 選項不足 '+s);
      const title=names[k],diagram=rows?{rows}:null;
      (all[k]??=[]).push({type:title,_templateId:'step:'+t,question:s,answer,forcedOpts,displayMode:'text',
        studyLevel:l,atomPair:forcedOpts.length===2,showExplanation:true,chemExplanation:true,numeric,diagram,topics,
        correctReason:why,explanation:{basis:title,steps:why,conclusion:answer}});
    }
    function num(k,t,l,s,x,u,why,errors,rows,topics){
      const format=t==="ammoniaQ"?n=>n.toFixed(5):fmt;
      const choices=[x,...errors,x*2,x/2,x*3,x*4,x/4].filter(n=>n>=0&&Number.isFinite(n)).map(n=>format(n)+(u?' '+u:''));
      put(k,t,l,s,choices,why,rows,true,topics);
    }
    for(const a of [2,3,4,5]){
      for(const n of [2,3,4]){
        num('ecValence','chargeMass',2,'電解金屬鹽溶液，通過 '+fmt(a*n*96.5)+' C 電量，析出 '+fmt(a*0.06)+' g 金屬。金屬莫耳質量為 60 g/mol，電流效率 100%，F＝96500 C/mol。陽離子的電荷數為何？',n,'',
          '析出金屬 '+a+' mmol，電子量為 '+a*n+' mmol。兩者相除得 '+n+'。',[1,2,3,4]);
        num('bioFat','soap',2,'三酸甘油酯與足量 NaOH 反應。脂肪酸鈉的實際產量為 '+fmt(3*a*n/5)+' mol，產率為 '+20*n+'%。原用三酸甘油酯多少 mol？',a,'mol',
          '理論產量為 '+3*a+' mol。每莫耳三酸甘油酯可產生 3 mol 脂肪酸鈉，故需 '+a+' mol。',[a*n/5,3*a,3*a*n/5]);
        num('extraction','singleExtract',1,'水層含溶質 '+(a*(1+n))+' mmol，以等體積、互不相溶的純有機溶劑萃取一次。平衡時有機層濃度為水層的 '+n+' 倍。水層剩多少溶質？',a,'mmol',
          '兩層體積相等，溶質量比為 '+n+'：1，水層占總量的 1/'+(1+n)+'。',[a*n,a*(1+n),a*(1+n)/n]);
      }
    }
    for(let i=1;i<=6;i++)for(let j=i+1;j<=6;j++){
      const d=Math.min(j-i,6-j+i);
      put('hcRing','ringDistance',2,'沿苯環依序將六個碳暫編為 1 至 6 號。若第 '+i+'、'+j+' 號各接一個甲基，兩者的相對位置為何？',
        [['鄰位','間位','對位'][d-1],'鄰位','間位','對位'],'沿較短路徑相隔 '+d+' 個碳碳鍵。相隔 1、2、3 鍵依序為鄰、間、對位。');
    }
    for(const a of [1,2,3,4])for(const b of [1,2,3,5]){
      const x=a/10,y=b/10;
      num('quotientEq','ammoniaQ',2,'N₂(g)＋3H₂(g) ⇌ 2NH₃(g)。依表求此刻的 Qc，取至小數第五位。',y*y/(0.2*x**3),'',
        'Qc＝[NH₃]² ÷ ([N₂][H₂]³)＝'+y+'² ÷ (0.2 × '+x+'³) ≈ '+(y*y/(0.2*x**3)).toFixed(5)+'。',[y/(0.2*x),y*y/(0.2*x),0.2*x**3/(y*y)],
        [['物質','N₂','H₂','NH₃'],['濃度 (M)',0.2,x,y]]);
      const q=a*b*b;
      put('spQ','ionProduct',2,'等體積混合 '+2*a+' mM 的 A²⁺ 溶液及 '+2*b+' mM 的 B⁻ 溶液。體積可加成，僅 AB₂ 難溶。尚未沉澱時，AB₂ 的離子積 Q 為何？（1 mM＝10⁻³ M）',
        [q,8*q,2*q,4*q].map(n=>n+' × 10⁻⁹'),'兩者濃度均減半。Q＝[A²⁺][B⁻]²＝'+a+' × '+b+'² × 10⁻⁹＝'+q+' × 10⁻⁹。',null,true);
    }
    for(const [salt,c,d] of [['AgCl','Ag⁺','Cl⁻'],['BaSO₄','Ba²⁺','SO₄²⁻'],['AgBr','Ag⁺','Br⁻'],['CaCO₃','Ca²⁺','CO₃²⁻']]){
      put('spRule','saltRule',1,'只考慮 '+salt+' 在純水中的溶解平衡，忽略水解、錯合及活度修正。若莫耳溶解度為 s，Ksp 為何？',
        ['s²','2s','4s³','s³'],'每溶解一個化學式單位產生一個 '+c+' 和一個 '+d+'，故 Ksp＝s × s＝s²。');
    }
    const sugars=[['澱粉','藍黑色','無紅色沉澱'],['葡萄糖','未變藍黑色','有紅色沉澱'],['蔗糖','未變藍黑色','無紅色沉澱']];
    for(const order of [[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]){
      const samples=order.map(i=>sugars[i]);
      for(const i of [1,2]){
        put('bioBoth','sugarTable',i===1?1:2,'甲、乙、丙為澱粉、葡萄糖與蔗糖，順序未知。各取兩份分別試驗，未事先水解。哪一份是'+sugars[i][0]+'？',
          ['甲乙丙'[order.indexOf(i)],'甲','乙','丙'],i===1?'葡萄糖有還原性，與斐林試液加熱會產生紅色沉澱。':'蔗糖遇碘液不變藍黑色，可排除澱粉。水解前無還原性，與斐林試液加熱也不產生紅色沉澱。',
          [['樣品','加碘液','加斐林試液加熱'],...samples.map((r,j)=>['甲乙丙'[j],r[1],r[2]])]);
      }
    }
    for(const x of [2,3,4,5])for(const y of [1,2,3]){
      num('rxPurity','ironRatio',1,'將 '+fmt(x/10)+' g 試樣中的鐵全轉為 Fe²⁺，在酸性下滴定，消耗 '+fmt(y/5)+' mmol 過錳酸根。每 1 mol 過錳酸根可氧化 5 mol Fe²⁺，雜質不反應。鐵的莫耳質量為 56 g/mol，試樣含鐵的質量百分率為何？',56*y/x,'%',
        '鐵有 '+y+' mmol，質量為 '+56*y+' mg。除以試樣質量 '+x*100+' mg，再乘 100% 得 '+fmt(56*y/x)+'%。',[56*y/x/5,28*y/x,100-56*y/x]);
    }
    const metals=[['Zn','Zn²⁺'],['Fe','Fe²⁺'],['Cu','Cu²⁺'],['Ag','Ag⁺']];
    for(const [i,[a,x]] of metals.entries())for(const [b,y] of metals.slice(i+1)){
      put('ecNotation','givenAnode',1,'原電池放電時，'+a+' 氧化成 '+x+'，'+y+' 還原為 '+b+'。依陽極在左的慣例，正確電池表示式為何？',
        [a+'｜'+x+' ‖ '+y+'｜'+b,b+'｜'+y+' ‖ '+x+'｜'+a,a+'｜'+x+' ‖ '+b+'｜'+y,x+'｜'+a+' ‖ '+y+'｜'+b],
        '左端為陽極 '+a+'，右端為陰極 '+b+'。兩種離子寫在鹽橋符號兩側。');
    }
    for(const [lo,hi] of [[3,5],[3.5,6.5],[5.5,8],[5,7.8],[8,10.5],[7.5,10.2]]){
      const ranges=[['甲基橙',3.1,4.4],['甲基紅',4.4,6.2],['溴瑞香草酚藍',6,7.6],['酚酞',8.2,10]];
      const [name,l,h]=ranges.find(([,l,h])=>l>=lo&&h<=hi);
      put('titrationIndicator','jumpRange',1,'滴定時 pH 急變區為 '+lo+' 至 '+hi+'。哪一種指示劑的變色範圍完全落在此區間？',
        [name,...ranges.map(r=>r[0])],name+' 的變色下限 '+l+' 及上限 '+h+' 都在急變區內。',
        [['指示劑','變色範圍（pH）'],...ranges.map(([n,l,h])=>[n,l+' 至 '+h])]);
    }
    for(const a of [1,2,3])for(const b of [1,2,3,4])if(a!==b){
      const t=a>b?'增加':'減少';
      put('jumpEq','jumpRatio',1,'定溫下 A(g) ⇌ B(g) 已達平衡，Kc＝1。操作後瞬間 [A]＝'+a+' M、[B]＝'+b+' M，接著保持定溫定容。從這一刻到新平衡，[B] 如何變化？',
        [t,'增加','減少','不變'],'Qc＝[B]/[A]＝'+b+'/'+a+(a>b?'，小於 1，反應向右。':'，大於 1，反應向左。')+'因此 [B] '+t+'。');
    }
    // 同一難度也要混合不同結論，避免看到題型就能猜出答案。
    for(const [eq,why] of [
      ['MnO＋2HCl → MnCl₂＋H₂O','Mn 維持 +2，為酸與鹼性氧化物的反應。'],
      ['Cr(OH)₃＋3HCl → CrCl₃＋3H₂O','Cr 維持 +3，僅發生中和。'],
      ['2AgNO₃＋K₂CrO₄ → Ag₂CrO₄＋2KNO₃','Ag 維持 +1，Cr 維持 +6，僅生成沉澱。'],
      ['Cr₂O₇²⁻＋2OH⁻ → 2CrO₄²⁻＋H₂O','兩種含鉻離子中，Cr 都是 +6。'],
      ['MnCO₃＋2HCl → MnCl₂＋CO₂＋H₂O','Mn 維持 +2，C 維持 +4。']
    ])put('rxKind','noRedox',2,eq+' 是氧化還原反應嗎？',['否','是'],why+'各元素氧化數均不變。');
    for(const [sub,eq] of [['CO₂(g)','C（石墨）＋O₂(g)'],['H₂O(l)','H₂(g)＋½O₂(g)'],['CH₄(g)','C（石墨）＋2H₂(g)'],['NH₃(g)','½N₂(g)＋3/2 H₂(g)']]){
      for(const rev of [true,false]){
        const rx=rev?sub+' → '+eq:eq+' → '+sub;
        put('heatKind','enthalpyScale',2,'25 °C、標準狀態下，將反應「'+rx+'」所有係數乘以 2。新反應的焓變是 '+sub+' 標準莫耳生成焓的幾倍？',
          [rev?'−2':'2','2','−2','−0.5','0.5'],'從參考狀態元素生成 1 mol '+sub+' 為生成焓。'+(rev?'逆反應變號，':'反應方向相同，')+'係數加倍後為 '+(rev?'−2':'2')+' 倍。');
      }
    }
    for(const [i,name] of ['甲','乙','丙'].entries())for(const dv of [2,3,4]){
      const density=[0.8,1.2,1.6],mass=fmt(density[i]*dv);
      put('identify','sampleDensity',2,'未知純液體為表中一種。空瓶 12 g，注入 '+dv+' mL 後總質量為 '+fmt(12+density[i]*dv)+' g。測量溫度相同，未知液體為何？',
        [name,'甲','乙','丙','無法判斷'],'扣掉空瓶後液體為 '+mass+' g，除以 '+dv+' mL 得 '+density[i]+' g/mL，對應 '+name+'。',
        [['液體','甲','乙','丙'],['密度 (g/mL)',...density]],true);
    }
    // 必修。反推粒子數、化學計量、配製與日常溶液。
    for(const [z,sym,c] of [[8,'O',-2],[9,'F',-1],[11,'Na',1],[12,'Mg',2],[13,'Al',3],[16,'S',-2],[17,'Cl',-1],[19,'K',1],[20,'Ca',2]]){
      const charge=n=>'³⁻ ²⁻ ⁻ 中性 ⁺ ²⁺ ³⁺'.split(' ')[n+3];
      for(const delta of [0,1,2]){
        const mass=2*z+delta;
        put('symbol','ionSymbol',delta?2:1,(delta?'某單原子離子的質量數為 '+mass+'，含 '+(mass-z)+' 個中子':'某單原子離子含 '+z+' 個質子')+'，有 '+(z-c)+' 個電子。正確的元素與電荷符號為何？',
          [c,-c,...[1,-1,2,-2,3,-3]].map(n=>sym+charge(n)),'原子序為 '+z+'，是 '+sym+'。電荷數＝質子數 − 電子數＝'+z+' − '+(z-c)+'＝'+fmt(c)+'。');
      }
    }
    for(const a of [2,3,4,5,6])for(const b of [2,3,4]){
      const water=10*a*b;
      num('solvent','byDifference',1,'以水和 '+a+' g 食鹽配成 '+(a+water)+' g 溶液，需水多少？',water,'g',
        '溶液質量扣除食鹽質量，得 '+(a+water)+' − '+a+'＝'+water+' g。',[water-a,water-2*a,a]);
      num('solvent','targetWater',2,'配製 '+(50*a)+' g、重量百分濃度 '+(b*4)+'% 的蔗糖水，需水多少？',50*a-2*a*b,'g',
        '蔗糖為 '+(50*a)+' × '+(b*4)+'%＝'+2*a*b+' g。從總質量扣除蔗糖即可。',[2*a*b,50*a-a*b,50*a-4*a*b]);
      const loss=a*b/4,initial=200+10*a,finalMass=initial+5*b-loss;
      num('meaningB','openMass',2,'在開口容器中，將含惰性雜質的碳酸鈣試樣加入過量稀鹽酸中，充分反應。假設只有 CO₂ 逸出，依表求其逸出質量。',loss,'g',
        '反應前後都包含同一個容器。質量減少量為 '+(initial+5*b)+' − '+finalMass+'＝'+loss+' g。',[loss/2,loss*1.2,loss*0.8],
        [['秤量項目','質量 (g)'],['容器與稀鹽酸',initial],['加入的試樣',5*b],['反應後總質量',finalMass]]);
      num('cleaning','hardWater',2,'硬水中含 '+a+' mmol Ca²⁺ 與 '+b+' mmol Mg²⁺，兩者都與 RCOO⁻ 完全沉澱。至少需多少 RCOO⁻？',2*(a+b),'mmol',
        '每個二價離子結合兩個一價陰離子，共需 2 × ('+a+' ＋ '+b+')＝'+2*(a+b)+' mmol。',[a+b,2*a,2*b,a*b]);
      num('air','particleDensity',2,'採氣器每小時抽入 '+a+' m³ 空氣。依表計算 PM₂.₅ 平均質量濃度，假設完全捕集且已扣除水分。',5*b,'μg/m³',
        '濾紙增重 '+a*b*10+' μg，採氣體積為 '+a+' × 2 m³。',[a*b*10,10*a,10*b+a,5*b],
        [['採樣時間 (h)','濾紙初重 (μg)','末重 (μg)'],[2,5000,5000+10*a*b]]);
    }
    // 選修 I。燃燒分析、混合氣體及濃度基準。
    for(const c of [2,3,4,5])for(const h of [2*c,2*c+2])for(const mol of [2,3,4]){
      num('formulaMath','burnHydrogen',2,'取 '+mol+' mmol 某烴完全燃燒，得 '+(mol*c)+' mmol CO₂ 和 '+(mol*h/2)+' mmol H₂O。每個烴分子有幾個氫原子？',h,'',
        '氫原子皆進入水。每分子氫數＝2 × '+(mol*h/2)+' ÷ '+mol+'＝'+h+'。',[h/2,c,mol*h,h+2]);
      num('hcBurn','oxygen',2,'完全燃燒 '+mol+' mol 含 '+c+' 個碳的開鏈'+(h===2*c?'單烯烴':'烷烴')+'，需要多少 O₂？',mol*(c+h/4),'mol',
        '每分子含 '+h+' 個氫。碳生成 CO₂、氫生成水，每莫耳烴需要 '+c+' ＋ '+h+' ÷ 4 mol O₂。',[mol*c,mol*(c+h/2),mol*h/4]);
    }
    for(const n of [2,3,4,5])for(const m of [2,3,4]){
      const water=50*m,x=n/10;
      num('unitsL','molality',1,'將 '+x+' mol 葡萄糖溶於 '+water+' g 水，重量莫耳濃度為何？',x*1000/water,'mol/kg',
        '以溶劑的公斤數為分母，'+x+' ÷ '+water/1000+' ≈ '+fmt(x*1000/water)+' mol/kg。',[x*100/water,x,water/(1000*x)]);
      num('unitsL','basis',2,'某葡萄糖水溶液共 '+(water+18*n)+' g，含 '+18*n+' g 葡萄糖（莫耳質量 180 g/mol）。重量莫耳濃度為何？',x*1000/water,'mol/kg',
        '溶質有 '+x+' mol，溶劑為 '+water+' g。用 '+x+' 除以 '+water/1000+' kg。',[x*1000/(water+18*n),x,1000/180]);
      num('partial','wetMix',2,'同溫下以排水法收集理想混合氣體。水面等高，乾氣中 O₂ 的莫耳分率為 '+x+'。依表求 O₂ 分壓。',x*200*m,'mmHg',
        '扣除水蒸氣，乾氣總壓為 '+200*m+' mmHg，再乘以 '+x+'。',[x*(200*m+24),200*m,200*m*(1-x),24],
        [['大氣壓 (mmHg)','水蒸氣壓 (mmHg)'],[200*m+24,24]]);
      if(m===2)num('rewriteEq','bothDirections',2,'定溫下 A(g) ⇌ 2B(g) 的 Kc 為 '+n+'。若改寫為 4B(g) ⇌ 2A(g)，新 Kc 為何？',1/n**2,'',
        '反向取倒數，再將係數加倍，得 (1 ÷ '+n+')²。',[n**2,n,1/n]);
    }
    // 選修 III。解離、沉澱臨界值與滴定前後物種。
    for(const [name,formula,z] of [['鹽酸','HCl',1],['硝酸','HNO₃',1],['硫酸','H₂SO₄',2],['碳酸','H₂CO₃',2],['磷酸','H₃PO₄',3],['醋酸','CH₃COOH',1],['草酸','H₂C₂O₄',2]]){
      put('acidNames','acid',1,'依化學式判斷，'+name+'（'+formula+'）為幾元酸？',[z,1,2,3,4],
        name+'為'+['','一','二','三'][z]+'元酸。'+(formula.includes('CH₃')?'只有羧基的氫可解離。':'元數以可解離的質子數判斷，與強弱不同。'));
      for(const n of [2,3,4,5])num('acidNames','acidEq',2,'依完全中和的化學計量，將 '+n+' mmol '+formula+' 轉為正鹽，至少需多少 Ca(OH)₂？',n*z/2,'mmol',
        name+'為'+z+'元酸，需 '+n*z+' mmol OH⁻。每莫耳 Ca(OH)₂ 可提供 2 mol OH⁻。',[n*z,n*2,n/2,n*z*2,n/4]);
    }
    for(const v of [10,20,30,40])for(const f of [2,3,4]){
      const c=f*2;
      num('spMix','excessIon',2,'混合表中兩液，僅生成 BaSO₄ 沉澱。忽略殘餘溶解度，體積可加成。混合後 [Ba²⁺] 為何？',c/2,'mM',
        '混合前兩液等體積，Ba²⁺ 與 SO₄²⁻ 以 1：1 反應。濃度差再除以 2，得 '+c/2+' mM。',[c,c*2,c*1.5],
        [['溶液','體積 (mL)','濃度 (mM)'],['BaCl₂',v,3*c],['Na₂SO₄',v,2*c]]);
      if(v===10)num('directionEq','qChange',2,'A(g) ⇌ 2B(g) 原已平衡。定溫將體積壓縮至原體積的 1/'+f+'，反應尚未進行時 Qc 是 Kc 的幾倍？',f,'倍',
        '瞬間兩者濃度均變為 '+f+' 倍。Qc＝[B]² ÷ [A]，倍率為 '+f+'² ÷ '+f+'。',[1,f*f,1/f]);
      const acid=f*v;
      num('abEndpoint','halfEq',2,'取 '+v+' mL '+fmt(f/10)+' M 一元弱酸，以 0.10 M NaOH 滴定。依緩衝溶液近似式計算，pH ≈ pKa 時約已加入多少 NaOH 溶液？',acid/2,'mL',
        '弱酸與共軛鹼等量時，pH ≈ pKa。當量體積為 '+acid+' mL，半當量時加入 '+acid/2+' mL。',[acid,2*acid,v,acid/4]);
    }
    // 選修 IV。電子當量、電池與元素檢驗。
    for(const c of [2,3,4,5,6])for(const v of [15,20,25]){
      num('rxEquivalent','oxidant',2,'酸性下，過錳酸根還原為 Mn²⁺，草酸根氧化為 CO₂。若恰消耗 '+v+' mL '+c+' mM KMnO₄，原有多少 μmol 草酸根？',
        v*c*5/2,'μmol','Mn 由 ＋7 降至 ＋2，每個 MnO₄⁻ 接受 5 個電子。每個 C₂O₄²⁻ 失去 2 個電子，故需 '+v*c+' × 5 ÷ 2 μmol。',[v*c,v*c*2/5,v*c*5]);
    }
    const redox=[['MnO₄⁻','Mn²⁺',5,'Mn 由 ＋7 降至 ＋2'],['Cr₂O₇²⁻','Cr³⁺',6,'兩個 Cr 各由 ＋6 降至 ＋3'],['H₂O₂','H₂O',2,'兩個 O 各由 −1 降至 −2'],['NO₃⁻','NO',3,'N 由 ＋5 降至 ＋2']];
    for(const [ox,red,z,note] of redox)for(const n of [2,3,4,5,6]){
      num('rxElectron','reduce',1,'酸性溶液中，'+n+' mmol '+ox+' 完全還原為 '+red+'。共接受多少電子？',n*z,'mmol',
        note+'，每一式量單位接受 '+z+' 個電子，共 '+n*z+' mmol。',[n,z,n+z,n*(z-1)]);
      if(z>=5)num('rxTitrate','back',2,'酸性下以 '+ox+' 氧化 Fe²⁺ 成 Fe³⁺，還原產物為 '+red+'。恰達當量點時共用去 '+n+' mL、0.10 M 的氧化劑，原有多少 Fe²⁺？',n*z/10,'mmol',
        note+'。消耗 '+n/10+' mmol 氧化劑，每個 Fe²⁺ 失去 1 個電子，故原有 '+n*z/10+' mmol。',[n/10,n*z,n/(10*z)]);
    }
    for(const [a,b,e] of [['Pb','PbO₂',2],['H₂','O₂',2],['Zn','Ag₂O',2]]){
      const lead=a==='Pb',fuel=a==='H₂',name=lead?'鉛蓄電池':fuel?'氫氧燃料電池':'鋅氧化銀電池';
      const detail=lead?'Pb 與 PbO₂ 均生成 PbSO₄':fuel?'氫氣和氧氣反應生成水':'鋅轉為氧化鋅，氧化銀轉為銀';
      for(const positive of [false,true]){
        put('cellTypes','polarity',1,name+'放電時，'+detail+'。哪一種物質在'+(positive?'正':'負')+'極被消耗？',
          [positive?b:a,a,b,lead?'PbSO₄':fuel?'H₂O':'Ag','兩極均不消耗物質'],
          '放電時負極氧化，正極還原。'+a+' 被氧化，'+b+' 被還原。');
      }
      for(const m of [2,3,4,5,6]){
        num('cellTypes','discharge',2,name+'放電，'+detail+'。若外電路通過 '+m+' mol 電子，理論上消耗多少 '+a+'？',m/e,'mol',
          a+' 每莫耳失去 '+e+' mol 電子，消耗量為 '+m+' ÷ '+e+' mol。',[m,m*2,m/4]);
      }
    }
    for(const [oxide,metal,count,ratio] of [['Fe₂O₃','Fe',2,3],['Fe₃O₄','Fe',3,4],['CuO','Cu',1,1],['Cu₂O','Cu',2,1]]){
      if(count!==ratio)for(const n of [2,3,4,5])num('elMetal','oxide',2,'以 CO 完全還原 '+oxide+'，碳只生成 CO₂。若得到 '+count*n+' mol '+metal+'，消耗多少 CO？',ratio*n,'mol',
        '每 '+count+' mol 金屬對應 '+ratio+' mol 氧原子。每個 CO 帶走一個氧原子，故需 '+ratio*n+' mol。',[count*n,2*ratio*n,n,ratio],null,[metal]);
    }
    // 選修 V。區分官能基、聚合物結構及檢測數據。
    const groups=['CH₃','C₂H₅','C₃H₇','C₄H₉'];
    for(const r of groups)for(const [i,tail] of ['NH₂','NHCH₃','N(CH₃)₂'].entries()){
      const degree=['一級','二級','三級'][i];
      for(const amide of [false,true]){
        const molecule=r+(amide?'CO':'')+tail;
        put('amineClass','class',1,molecule+' 屬於哪一類化合物？',[amide?'醯胺':'胺','胺','醯胺','酯','腈'],
          amide?'氮直接與羰基碳相連，形成醯胺。':'氮直接與烷基相連，沒有相鄰的羰基，屬於胺。');
        if(!amide)put('amineClass','degree',1,molecule+' 是幾級胺？',[degree,'一級','二級','三級','四級銨鹽'],
          '氮直接接有 '+(i+1)+' 個烴基，所以是'+degree+'胺。');
        else put('amineClass','hydrolysis',2,molecule+' 以足量 NaOH 水溶液加熱完全水解，含氮產物為何？',
          [['NH₃','CH₃NH₂','(CH₃)₂NH'][i],'NH₃','CH₃NH₂','(CH₃)₂NH','(CH₃)₃N'],
          '斷開羰基碳與氮之間的鍵，氮保留 '+i+' 個甲基並補上氫。');
      }
    }
    const polymers=[
      ['聚乙烯','PE','–CH₂–CH₂–','乙烯'],['聚丙烯','PP','–CH₂–CH(CH₃)–','丙烯'],
      ['聚氯乙烯','PVC','–CH₂–CHCl–','氯乙烯'],['聚苯乙烯','PS','–CH₂–CH(C₆H₅)–','苯乙烯']
    ];
    for(const [name,code,unit,monomer] of polymers){
      put('plastics','identify',1,'某塑膠的重複單元為 '+unit+'，應標示何種材質代碼？',[code,...polymers.map(x=>x[1])],
        '還原主鏈的雙鍵可得到'+monomer+'，對應'+name+'（'+code+'）。');
    }
    for(const edge of [12,18,24,30])for(const n of [2,3,6]){
      num('techNano','surface',2,'邊長 '+edge+' nm 的實心正方體，沿三軸等分為邊長 '+edge/n+' nm 的小立方體並分開。總表面積增加多少平方奈米？',
        6*edge**2*(n-1),'nm²','每邊切成 '+n+' 段，總表面積變為原來的 '+n+' 倍。增加量＝6 × '+edge+'² × '+(n-1)+' nm²。',
        [6*edge**2*n,edge**2*(n-1),6*edge**2*n*n]);
    }
    for(const ppm of [2,4,6,8])for(const hours of [2,3,5]){
      const final=ppm*hours;
      num('monitor','oxygen',2,'用不含可分解有機物的水將原樣稀釋為原體積的 '+hours+' 倍。培養前後溶氧如表，求原水樣的五日生化需氧量。忽略稀釋水耗氧。',final,'mg/L',
        '稀釋液每公升耗氧 '+ppm+' mg。原水樣只佔體積的 1/'+hours+'，故乘回 '+hours+' 倍。',[ppm,ppm/hours,(9-ppm)*hours,9*hours],
        [['培養時間','溶氧 (mg/L)'],['第 0 天',9],['第 5 天',9-ppm]]);
    }
    const materials=['熱塑性塑膠','熱固性塑膠','硫化橡膠'];
    const evidence=[['無永久交聯','加熱可反覆塑形','冷卻後保持新形狀'],['高度交聯','加熱不能再熔融','堅硬，強熱時分解'],['少量交聯','無法像熱塑性材料熔融重塑','室溫下伸長後能恢復']];
    for(const [i,info] of evidence.entries()){
      for(const j of [0,1,2]){
        put('polymerUse','structure',1,'在高中常見材料模型中，試片'+info[j]+'，且'+info[(j+1)%3]+'。最符合哪種材料？',
          [materials[i],...materials],info.join('，')+'，符合'+materials[i]+'。');
      }
      for(let j=0;j<3;j++){
        const ids=[j,(j+1)%3,(j+2)%3];
        put('polymerUse','infer',2,'三件試片分別為一般熱塑性塑膠、熱固性塑膠與硫化橡膠。哪件最符合「'+info[0]+'」？',
          ['甲乙丙'[ids.indexOf(i)],'甲','乙','丙','無法判斷'],info[1]+'，且'+info[2]+'，表示'+info[0]+'。',
          [['試片','受熱或受力的表現'],...ids.map((k,m)=>['甲乙丙'[m],evidence[k][2]])]);
      }
    }
    for(const blank of [2,4,6])for(const ref of [4,6,8])for(const f of [2,3,5]){
      const signal=6*(1+((blank/2+ref/2)%3)),value=ref*signal/24;
      const rows=[['試樣','濃度 (mg/L)','儀器讀值'],['空白',0,blank],['標準液',ref,blank+24],['待測液','未知',blank+signal]];
      if(f===2)num('monitor','calibration',1,'儀器讀值與濃度呈直線關係。依表求待測液的濃度。',value,'mg/L',
        '扣除空白後，待測液和標準液的訊號比為 '+signal+'：24。待測濃度為 '+ref+' × '+signal+' ÷ 24＝'+value+' mg/L。',[ref,ref*2,ref*(blank+signal)/(blank+24)],rows);
      num('monitor','diluted',2,'將原水樣稀釋為原體積的 '+f+' 倍後得到待測液。儀器讀值與濃度呈直線關係。原水樣濃度為何？',value*f,'mg/L',
        '扣除空白後，訊號比為 '+signal+' ÷ 24，待測液為 '+value+' mg/L。乘回稀釋倍數 '+f+' 得原水樣濃度。',[value,value/f,ref*f],rows);
    }
  }
  return {labels,level,extend};
})();

