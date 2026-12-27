window.CalibrationChapters = (() => {
  const books = [
    ['必修化學','高一基礎化學',['物質的組成','物質間的反應','溶液與反應','生活中的化學']],
    ['選修化學 I','物質與能量',['物質鑑定與化學反應','氣體','液態與溶液']],
    ['選修化學 II','物質構造與反應速率',['原子構造與元素週期性','化學鍵結與分子構造','反應速率']],
    ['選修化學 III','化學反應與平衡一',['化學平衡','沉澱反應','酸與鹼']],
    ['選修化學 IV','化學反應與平衡二',['氧化還原反應','電化學','非金屬元素與金屬元素']],
    ['選修化學 V','有機化學與應用科技',['有機化合物與烴類','有機化合物的衍生物','聚合物與生物分子','化學與應用科技']]
  ];
  const sections=[
    ['1-1 物質的分類與性質',['classify','properties','measurementB','statesB','phasePT','identifyB']],
    ['1-2 物質的分離',['method']],
    ['1-3 原子構造與週期表',['dalton','modelsB','laws','symbol','position','particles','ion','isotope']],
    ['1-4 原子量與莫耳',['average','abundance','weight','mole','compareB']]
  ];
  const reactions=[
    ['2-1 化學鍵',['bond','structure','unitsB','dotB']],
    ['2-2 化學式',['naming','atomCount','composition','chargeB','notationB']],
    ['2-3 反應式的平衡與化學計量',['balance','ratio','yieldMass','meaningB','excessB']],
    ['2-4 化學反應熱',['reactionHeat','thermoB','energyB']]
  ];
  // 勾選以子項目為單位，出題仍依原題型輪替。
  const electrolyteGroups={
    b33Class:['電解質分類與強弱',['electrolyte','strongWeak']],
    b33Conduct:['導電性與導電度',['conduct','conductionKind','conductCompare']],
    b33Species:['解離與粒子種類',['ionEquation','soluteSpecies']],
    b33Ions:['離子數量與濃度',['ionAmount','ionMolar']]
  };
  const acidGroups={
    b34Class:['酸鹼鹽辨識與元數',['b34Kind','b34Strength','b34Valence']],
    b34Properties:['酸鹼性質與指示劑',['b34Dissolve','b34Property']],
    b34Levels:['pH 與離子濃度',['b34Convert','b34PH','b34Ratio']],
    b34Heat:['水的解離與溫度',['b34Water','b34Temp','b34Nature']],
    b34Reaction:['稀釋與中和',['b34Dilute','b34Mix']],
    b34Experiment:['酸鹼滴定操作與滴定曲線',['b34Lab','b34Curve','b34Point']],
    b34Quant:['滴定定量與中和水量計算',['b34Titrate','b34Yield']]
  };
  const groups={...electrolyteGroups,...acidGroups};
  // 化學選單依觀念分組，圖題保留自己的編號與難度規則。
  const integrated={
    hydrogen:['II-1-G06','II-1-G09'],quantum:['II-1-G07'],boxRule:['II-1-G03'],
    orbital:['II-1-G04'],trend:['II-1-G05'],isoRadius:['II-1-G08'],
    geometry:['II-2-G03'],hybridization:['II-2-G04'],lewis:['II-2-G05','II-2-G06'],
    overlap:['II-2-G07'],polarity:['II-2-G08'],forcesII:['II-2-G09'],bondLength:['II-2-G10'],bondEnergy:['II-2-G10'],
    avgRate:['II-3-G04','II-3-G05','II-3-G10'],lawRate:['II-3-T01'],
    controlRate:['II-3-G08'],barrierRate:['II-3-G12']
  };
  Object.assign(groups,{
    reactionOrders:['各級反應（零、一、二級與半衰期）',['II-3-G03','II-3-G09','II-3-G11','II-3-G15','II-3-G16']],
    collisionRate:['有效碰撞與碰撞方向',['II-3-G06']],
    temperatureRate:['溫度與能量分布',['II-3-G07','II-3-G13']],
    surfaceRate:['接觸面積與產氣速率',['II-3-G14']]
  });
  // 依學習概念配置，G、T 是原圖題與定量題編號，不另外建立圖解專區。
  function attach(id,topics){
    for(const [key,codes] of Object.entries(topics))integrated[key]=codes.split(' ').map(code=>id+'-'+code);
  }
  attach('B1',{classify:'G04 G10 G11 G12 G13',chromaB:'G05 G09',tool:'G06',changes:'G07',product:'G08',sequence:'T01'});
  attach('B2',{excessB:'G03',ratio:'G04 T01',meaningB:'G05'});
  attach('B3',{b33Conduct:'G03',dilute:'G04',b34Reaction:'G05',b34Experiment:'G07'});
  attach('B4',{b4Daily:'G02 G03 G04'});
  attach('I-1',{heatNature:'G03 G04 G05',bondHeat:'G06'});
  attach('I-2',{pressure:'G03',graphsGas:'G04',kinetic:'G05 G06 G07 G09',partial:'G08',wetGas:'G10'});
  attach('I-3',{binaryL:'G08 G09',reverseL:'G10',solMath:'G11',particlesL:'G12'});
  attach('III-1',{dynamicEq:'G03 G04 G09',shiftEq:'G05 G06 G08 T01',directionEq:'G07'});
  attach('III-2',{spIon:'G03',spMass:'G04 G08',spMix:'G05',spCommon:'G06',spDecision:'G07',spStart:'G09'});
  attach('III-3',{abCurve:'G03 G09',abBuffer:'G04',abDegree:'G06',abEndpoint:'G07',abAmount:'G08'});
  attach('IV-1',{rxElectron:'G02',rxTitrate:'G03'});
  attach('IV-2',{ecFlow:'G08 G09',ecChange:'G10 G11',ecMass:'G12 G14 T01',ecGas:'G13'});
  attach('IV-3',{elLattice:'G02',elMetal:'G03',elGas:'G04',elMainRx:'G05'});
  attach('V-1',{hcAdd:'G02 G05',hcBond:'G03',hcIsomer:'G04'});
  attach('V-2',{ogClass:'G03',ogOx:'G06',ogEster:'G07 G08',ogEvidence:'G09'});
  attach('V-3',{polyUnit:'G03',bioLink:'G04 G06',bioSugar:'G05',bioCount:'T01'});
  attach('V-4',{techSemi:'G02',techNano:'G03',techSolid:'G04'});
  Object.assign(groups,{
    classify:['物質分類、微觀粒子與相',['classify','microB']],
    properties:['物理與化學性質、變化',['properties','changes','B1-G07']],
    measurementB:['量筒讀值、排水與密度',['properties']],
    method:['分離實驗與純化',['method','principle','tool','product','sequence','chromaB','B1-G05','B1-G06','B1-G08','B1-G09','B1-T01']],
    excessB:['反應前後粒子數與剩餘量',['excessB','diagramB']],
    volumeLab:['溶液配製、量器操作與誤差',['prep32','B3-G06','B3-T01']],
    calorimetry:['量熱法、能量守恆與散熱誤差',['I-1-G07','I-1-T01']],
    extraction:['溶質分配與分次萃取',['I-3-G13']],
    titrationIndicator:['指示劑選擇與滴定終點',['III-3-G05']],
    haloReaction:['鹵烷的取代與消去反應',['V-2-G04','V-2-G05']]
  });
  const members=k=>[...(groups[k]?.[1]||[k]),...(integrated[k]||[])];
  const solutions=[
    ['3-1 溶液與濃度',['solvent','percent','molar','dilute']],
    ['3-2 溶解度與飽和狀態',['saturated']],
    ['3-3 電解質',Object.keys(electrolyteGroups)],
    ['3-4 酸與鹼',Object.keys(acidGroups)],
    ['3-5 氧化還原',window.CalibrationSolutions.redoxKeys]
  ];
  const life=window.CalibrationLife.sections;
  const atom=[
    ['1-1 氫原子光譜與波耳模型',['light','hydrogen','hFormula','lineCompare','lineCount','seriesEdge','bohr']],
    ['1-2 量子數與原子軌域',['quantum','orbEnergy']],
    ['1-3 電子組態',['config','orbital','outer','ionShell','boxRule']],
    ['1-4 元素週期性',['trend','isoRadius']]
  ];
  const molecule=[
    ['2-1 化學鍵與路易斯結構',['solidBond','solidType','lewis','strength','bondDipole']],
    ['2-2 價鍵理論與混成軌域',['sigmaPi','hybridization','model','overlap']],
    ['2-3 分子形狀與分子間作用力',['geometry','anglesII','bondLength','bondEnergy','polarity','forcesII']]
  ];
  const energyChapter=[
    ['1-1 物質鑑定與化學式',['identify','empirical','formulaMath']],
    ['1-2 反應計量與產率',['limiting','efficiency','yieldMath']],
    ['1-3 反應熱的種類與性質',['heatKind','formation','heatNature']],
    ['1-4 熱化學方程式與反應焓',['hessRule','bondHeat','heatMath']]
  ];
  const gasChapter=[
    ['2-1 氣體壓力與分子運動',['pressure','kinetic']],
    ['2-2 氣體定律與關係圖',['lawsGas','graphsGas','gasMath']],
    ['2-3 理想氣體與真實氣體',['molarGas','realGas','densityGas']],
    ['2-4 混合氣體與排水集氣',['partial','wetGas','partialMath']],
    ['2-5 氣體反應計量',['volumeRatio','volumeMath']]
  ];
  const chapterTitles={'I-3':'選修化學 I ／ 第三章','I-1':'選修化學 I ／ 第一章','I-2':'選修化學 I ／ 第二章',B1:'必修化學 ／ 第一章',B2:'必修化學 ／ 第二章',B3:'必修化學 ／ 第三章',B4:'必修化學 ／ 第四章',
    'II-1':'選修化學 II ／ 第一章','II-2':'選修化學 II ／ 第二章',
    'II-3':'選修化學 II ／ 第三章','III-1':'選修化學 III ／ 第一章',
    'III-3':'選修化學 III ／ 第三章',
    'IV-1':'選修化學 IV ／ 第一章','IV-2':'選修化學 IV ／ 第二章','IV-3':'選修化學 IV ／ 第三章'};
  const organic=window.CalibrationOrganic,precipitate=window.CalibrationPrecipitate;
  chapterTitles['III-2']='選修化學 III ／ 第二章';
  for(const [i,n] of [...'一二三四'].entries())chapterTitles['V-'+(i+1)]='選修化學 V ／ 第'+n+'章';
  const elements=window.CalibrationElements;
  const routes={
    'III-2':[books[3][2][1],precipitate.sections],
    ...Object.fromEntries(Object.entries(organic.chapters).map(([id,sections],i)=>[id,[books[5][2][i],sections]])),
    B1:['物質的組成',sections],
    B2:['物質間的反應',reactions],
    B3:['溶液與反應',solutions],
    B4:['生活中的化學',life],
    'I-1':[books[1][2][0],energyChapter],
    'I-2':[books[1][2][1],gasChapter],
    'I-3':[books[1][2][2],window.CalibrationLiquids.sections],
    liquids:['選修溶液與依數性質',window.CalibrationLiquids.sections],
    gas:['氣體定律、分壓與計量',gasChapter],
    'II-1':[books[2][2][0],atom],
    'II-2':[books[2][2][1],molecule],
    'II-3':[books[2][2][2],window.CalibrationDynamics.rate],
    'III-1':[books[3][2][0],window.CalibrationDynamics.equilibrium],
    'III-3':[books[3][2][2],window.CalibrationAcidSalts.sections],
    'IV-1':[books[4][2][0],window.CalibrationRedoxChapter.sections],
    'IV-2':[books[4][2][1],window.CalibrationCellChapter.sections],
    'IV-3':[books[4][2][2],elements.sections],
    hybrid:['路易斯結構與分子構造',molecule],
    organic:['有機化學與未知物鑑定',[life[0],...Object.values(organic.chapters).slice(0,3).flat()]],
    daily:['生活與環境化學',life.slice(1)],
    electrolytes:['電解質',[solutions[2]]],
    concentration:['溶液、濃度與飽和狀態',solutions.slice(0,2)],
    acidBase:['酸與鹼',[solutions[3]]],
    redox:['必修氧化還原',[solutions.at(-1)]],
    bonding:['化學鍵與物質性質',[reactions[0]]],
    matter:['物質分類與分離',sections.slice(0,2)],
    theory:['原子說與化學基本定律',[['原子說與基本定律',['dalton','modelsB','laws']]]],
    periodic:['同位素與核種關係',[['原子構造',['isotope']]]],
    electron:['同位素、光譜與原子軌域',[['同位素計算',['average','abundance']],...atom]],
    formula:['相對質量、物質鑑定與化學式',[['原子量、分子量與式量',['weight']],reactions[1],energyChapter[0]]],
    mole:['莫耳換算、反應計量與產率',[['質量、莫耳與粒子數',['mole','compareB']],reactions[2],energyChapter[1]]],
    thermo:['反應熱種類、性質與計算',[reactions[3],...energyChapter.slice(2)]]
  };
  // 用課本章節編排章節練習，跨章主題的範圍仍由原本的主題清單決定。
  const outlines={
    B1:[
      ['1-1 物質的分類與分離',[...sections[0][1],...sections[1][1]]],
      ['1-2 道耳頓原子說與化學基本定律',['dalton','laws']],
      ['1-3 原子量與莫耳數',['average','abundance','weight','mole','compareB']],
      ['1-4 原子結構與元素週期表',['modelsB','symbol','particles','ion','isotope','position']]
    ],
    B3:[
      ['3-1 溶液的種類與特性',['solvent',...Object.keys(electrolyteGroups)]],
      ['3-2 水溶液的濃度',['percent','molar','dilute','volumeLab']],
      ['3-3 溶解度',['saturated']],
      ['3-4 水溶液中的酸鹼反應',Object.keys(acidGroups)],
      ['3-5 氧化還原反應',window.CalibrationSolutions.redoxKeys]
    ],
    B4:life,
    'I-1':[
      ['1-1 物質的特性與鑑定',energyChapter[0][1]],
      ['1-2 化學計量與產率',energyChapter[1][1]],
      ['1-3 反應熱的種類與性質',[...energyChapter[2][1],'calorimetry',...energyChapter[3][1]]]
    ],
    'I-2':[
      ['2-1 氣體性質',['pressure','kinetic']],
      ['2-2 氣體定律',['lawsGas','graphsGas','volumeRatio']],
      ['2-3 理想氣體方程式',['gasMath','molarGas','densityGas','realGas','volumeMath']],
      ['2-4 氣體分壓',['partial','wetGas','partialMath']]
    ],
    'I-3':[
      ['3-1 水與溶液的性質',['dispersion','dissolveL','unitsL','changesL','convertL','prepareL','extraction','curveL','henry','solMath']],
      ['3-2 溶液的蒸氣壓與拉午耳定律',['vaporL','binaryL','raoult','distillL']],
      ['3-3 依數性質與滲透壓',['particlesL','factorL','phaseL','combinedL','flowL','reverseL','osmotic']]
    ],
    'III-1':[
      ['1-1 化學平衡',['dynamicEq']],
      ['1-2 平衡常數',['expressionEq','valueEq','convertEq','rewriteEq','quotientEq','directionEq','tableEq','solveEq']],
      ['1-3 勒沙特列原理',['shiftEq','jumpEq']]
    ],
    'III-2':[
      ['2-1 電解質與解離',['spClass','spIon']],
      ['2-2 物質的沉澱反應',['spNet','spMass','spMix']],
      ['2-3 溶解平衡',['spRule','spValue','spSol','spQ','spDecision','spStart','spCommon']]
    ],
    'III-3':[
      ['3-1 酸鹼的定義',['abTransfer','abLewis']],
      ['3-2 酸鹼分類與強弱',['acidNames','abStrength']],
      ['3-3 水的解離與 pH',['abNeutrality','abMix']],
      ['3-4 弱酸與弱鹼的解離',['abDegree','abConstant','abPair','abWeak']],
      ['3-5 鹽類的酸鹼性',['abSalt','abBoth']],
      ['3-6 緩衝溶液',['abBuffer','abBufferPH']],
      ['3-7 酸鹼滴定',['neutral','indicator','titrationIndicator','abAmount','abCurve','abEndpoint']]
    ],
    'IV-1':[
      ['1-1 電子轉移與氧化還原反應',['oxidation','rxState','rxKind','rxAgent','rxSpecial','rxElectron']],
      ['1-2 平衡氧化還原反應式',['rxHalf','rxBalance']],
      ['1-3 氧化還原滴定',['rxEquivalent','rxTitrate','rxPurity']]
    ],
    'IV-2':[
      ['2-1 電池反應',['ecRole','ecFlow','ecChange','ecNotation']],
      ['2-2 電池電壓',['ecCompare','ecVoltage']],
      ['2-3 常見的電池',['cellTypes']],
      ['2-4 電解與電鍍',['ecProduct','ecPlate','ecCharge','ecMass','ecSeries','ecGas','ecThickness','ecValence']]
    ],
    'IV-3':[
      ['3-1 非金屬元素的性質與製備',['elNon','elFamily','elCarbon','elOx','elPrep','elGas']],
      ['3-2 主族金屬與化合物',['elMain','elMainRx']],
      ['3-3 過渡金屬與離子檢驗',['elMetal','elIon','elTest','elUnknown']],
      ['延伸練習（預設關閉）',['elLattice']]
    ],
    'V-1':[
      ['1-1 有機化合物的組成',['hcClass','hcFormula','hcBurn']],
      ['1-2 烷類與碳鏈結構',['hcName','hcIsomer']],
      ['1-3 不飽和烴與加成反應',['hcBond','hcAdd','hcBr','hcMn','hcEnd']],
      ['1-4 芳香烴',['hcRing']]
    ],
    'V-2':[
      ['2-1 有機鹵化物與結構辨識',['ogClass','haloReaction']],
      ['2-2 醇、酚與醚',['ogAlcohol','ogOx','ogNa','ogFe','ogCr']],
      ['2-3 醛與酮',['ogSilver','ogCu']],
      ['2-4 羧酸與酯',['ogAcid','ogEster']],
      ['2-5 胺與醯胺',['amineClass']],
      ['有機物的檢驗與未知物鑑定',['ogDistinguish','ogEvidence','ogBoth','ogNext']],
      ['延伸練習（預設關閉）',['ogLucas','ogSide']]
    ],
    'V-3':[
      ['3-1 聚合物',['polyType','polyUnit','polyMass']],
      ['3-2 塑膠與橡膠',['polymerUse']],
      ['3-3 生物體中的大分子',['bioSugar','bioIodine','bioRed','bioBoth','bioLink','bioCount','bioFat']]
    ],
    'V-4':[
      ['4-1 先進材料',['techSolid','techSemi','techNano']],
      ['4-2 環境檢測',['monitor']],
      ['4-3 能源與化學永續',['techPower','techGreen','techEconomy']]
    ]
  };
  for(const [id,outline] of Object.entries(outlines))routes[id][1]=outline;

  const sources=[window.CalibrationFoundation,window.CalibrationReactions,window.CalibrationSolutions,window.CalibrationLife,window.CalibrationStructure,window.CalibrationEnergy,window.CalibrationGas,window.CalibrationLiquids];
  sources.push(organic,precipitate,window.CalibrationBonds,window.CalibrationDynamics,window.CalibrationAcidSalts,
    window.CalibrationRedoxChapter,window.CalibrationCellChapter,elements);
  const physics=window.CalibrationPhysics;
  const drills=window.PhysicsDrills;
  if(drills)drills.routesInto(routes,chapterTitles);
  else if(physics){
    Object.assign(groups,physics.groups);
    const units=[['天體運動與萬有引力',physics],...(window.CalibrationMotion||[])];
    books.push(['選修物理','力學一',units.map(([title])=>title)]);
    units.forEach(([title,source],i)=>{
      const id='P-'+(i+1);
      chapterTitles[id]='選修物理 ／ 力學一';
      routes[id]=[title,source.sections];
      sources.push(source);
    });
  }
  const labels=Object.assign({},...sources.map(s=>s.labels));
  Object.assign(labels,{forcesII:'分子間作用力、氫鍵與沸點',polarity:'鍵偶極合成與分子極性',quantum:'量子數、原子軌域與節面',lewis:'路易斯結構、孤電子對與形式電荷',hydrogen:'氫原子光譜、系列與能階躍遷'});
  Object.assign(labels,{
    changes:'物態變化與化學變化',tool:'實驗器材與蒸餾裝置',product:'分離與洗滌後的物質去向',
    ratio:'反應係數、莫耳比與氣體體積',meaningB:'反應式與質量守恆',cleaning:'肥皂、界面活性劑與去污',
    heatNature:'吸放熱、能量圖與反應途徑',binaryL:'理想溶液與氣液組成',shiftEq:'溫度、體積、惰性氣體與催化劑',
    spStart:'開始沉澱與分步分離',spMass:'沉澱量、限量離子與濃度',abDegree:'解離度與酸鹼物種分布',abAmount:'滴定操作、當量與濃度',
    rxTitrate:'滴定終點、讀數與待測濃度',elMetal:'金屬特性、冶煉與用途',elMainRx:'金屬活性、產物與反應量',
    ogClass:'官能基分類與手性碳',hcBond:'多重鍵、π 鍵與順反異構',bioLink:'生物分子鍵結與蛋白質變性',techSolid:'材料性質、用途與交聯'
  });
  const progression=window.ChemProgression;
  const expandedChapters=new Set(Object.keys(window.ChemVisual.chapters).filter(id=>!id.startsWith('II-')));
  const expandedKeys=new Set([...expandedChapters].flatMap(id=>routes[id][1].flatMap(s=>s[1])));
  Object.assign(labels,progression.labels);
  const calculation=['measurementB','method','statesB','monitor','acidNames','solvent','cellTypes',...sources.flatMap(s=>s.calculation),'identify','wetGas','limiting','spMix','composition'];
  if(drills){Object.assign(labels,drills.labels);calculation.push(...Object.keys(drills.labels))}
  for(const [key,,,numeric] of window.CalibrationFigureData.groups)if(numeric&&!calculation.includes(key))calculation.push(key);
  for(const [key,[name]] of Object.entries(groups))labels[key]=name;
  Object.assign(labels,window.CalibrationMatter.labels);
  const visual=window.ChemVisual;
  for(const [id,templates] of Object.entries(visual.chapters)){
    const keys=templates.map(t=>t.code);
    for(const t of templates){labels[t.code]=t.title;if(t.numeric)calculation.push(t.code)}
    const included=new Set(routes[id][1].flatMap(([,items])=>items.flatMap(members)));
    const remaining=keys.filter(k=>!included.has(k));
    if(remaining.length)routes[id]=[routes[id][0],[...routes[id][1],['圖解練習與實驗',remaining]]];
  }
  for(const key of [...Object.keys(groups),...Object.keys(integrated)]){
    if(!calculation.includes(key)&&members(key).some(t=>calculation.includes(t)))calculation.push(key);
  }
  const core=window.CoreChem;
  core.install(routes,labels,expandedKeys,calculation);
  const byId=id=>document.getElementById(id);
  let mode='chapter', active=null, panel, home, tabs, library, limit, countHint;
  const saved=new Map();
  const countButtons=()=>[...byId('quiz-setup-area').querySelectorAll('.setup-btns:first-of-type button')];
  // 組合完成後才處理文字，涵蓋題庫、動態選項和解析。保留單位、電子組態與運算式內的間距。
  const compactText=value=>typeof value!=='string'||value.includes('<svg')?value:value.trim()
    .replace(/([\u3400-\u9fff，。、；：！？「（])[ \t]+(?=[\u3400-\u9fffA-Za-z0-9α-ωΑ-Ω⁰¹²³⁴-⁹□ℓ–−「（\[(])/gu,'$1')
    .replace(/([A-Za-z0-9α-ωΑ-Ω₀-₉⁰¹²³⁴-⁹⁺⁻ₐₑₓₚₖₗₛₜₘₙ□ℓ℃–）)\]」%°])[ \t]+(?=[\u3400-\u9fff，。、；：！？）])/gu,'$1')
    .replace(/([，。、；：！？])[ \t]+/g,'$1');
  function prepareQuestion(q){
    const stem=compactText(q.question).replace(/([一-龥]) +-(?=\d)/gu,'$1−');
    const clean={...q,question:stem};
    if(q.answer!==undefined){
      clean.answer=compactText(q.answer);
      clean.forcedOpts=q.forcedOpts.map(compactText);
      clean.correctReason=compactText(q.correctReason);
      if(q.optionRationales)clean.optionRationales=Object.fromEntries(Object.entries(q.optionRationales).map(([k,s])=>[compactText(k),compactText(s)]));
      if(q.explanation){
        clean.explanation={...q.explanation};
        for(const k of ['basis','steps','conclusion'])if(k in q.explanation)clean.explanation[k]=compactText(q.explanation[k]);
      }
      if(q.choices)clean.choices=q.choices.map(compactText);
      if(q._alternatives)clean._alternatives=q._alternatives.map(compactText);
    }
    if(q.spinRows){
      clean.chemExplanation=true;
      clean.solutionSVG=CalibrationStructure.spinDiagram(q.spinRows);
    }
    if(q.atVariant)clean.atVariant=j=>{
      const item=prepareQuestion(q.atVariant(j));
      if(q.solutionArt)item.solutionArt=q.solutionArt;
      return item;
    };
    return clean;
  }
  function poolsFor(keys,onlyCalc=false,filter='',topic='') {
    if(drills?.labels[[...keys][0]])return drills.pools(keys,onlyCalc,filter);
    const selected=new Set(keys), all={}, seen=new Set(), result=new Map();
    const revised=core.collect(selected,poolsFor);
    const required=new Set([...selected].filter(k=>!core.keys[k]).flatMap(members));
    const bonds=molecule.some(([,ks])=>ks.some(k=>selected.has(k)));
    if(bonds){required.add('lewis');if(selected.has('solidBond')||selected.has('solidType'))required.add('bond');}
    for(const source of sources){
      if(Object.keys(source.labels).some(k=>required.has(k)))Object.assign(all,source===elements?source.build(topic):source===organic?source.build(required):source===window.CalibrationSolutions?source.build(['acidNames','neutral','indicator','titrationIndicator','oxidation'].some(k=>required.has(k))):source.build());
    }
    // The elective review still refers to these two original topic IDs.
    // Their question generators now live in the compulsory acid/base unit.
    if(required.has('indicator')&&!all.indicator?.length&&all.b34Property)
      all.indicator=all.b34Property.filter(q=>/:(顏色|反查指示劑|反查溶液|交集|雙色)/.test(q._templateId));
    if(required.has('neutral')&&!all.neutral?.length&&all.b34Titrate)
      all.neutral=all.b34Titrate.filter(q=>/:(酸濃度|鹼濃度|酸用量|鹼用量|酸莫耳數|鹼莫耳數|生成水量)$/.test(q._templateId));
    window.CalibrationVariants.extend(all,labels);
    if(all.balance)window.CalibrationB2.expand(all,labels,bonds);
    if(all.classify)window.CalibrationBasics.expand(all,labels);
    if(all.prepareL)window.CalibrationLiquids.extend(all);
    if(bonds)window.CalibrationBonds.expand(all,labels);
    if(all.orbEnergy&&atom.some(([,ks])=>ks.some(k=>required.has(k))))window.CalibrationStructure.expandAtoms(all);
    for(const k of required)if(progression.labels[k]||window.CalibrationMatter.groups[k])all[k]??=[];
    CalibrationReview.expand(all,labels,new Set([...required].filter(k=>!visual.byKey.has(k))));
    window.CalibrationVariants.addFigures(all,required);
    visual.fill(all,required);
    if([...selected].some(k=>expandedKeys.has(k)))progression.extend(all,selected,labels);
    for(const key of ['II-3-G10','II-3-G11','II-3-G12','II-3-G14','II-3-G15','II-2-G10'])
      (all[key]||[]).forEach((q,i)=>q.numeric=!!(i%2));
    for(const q of all.lawRate||[])if(q._templateId==='dyn:lawRate')q.numeric=true;
    for(const key of selected) {
      const types=members(key);
      if(expandedKeys.has(key)&&all[key]&&!types.includes(key))types.push(key);
      const sourceRows=revised[key]|| (window.CalibrationMatter.groups[key]?window.CalibrationMatter.build(key,all):types.flatMap(type=>all[type]));
      const rows=sourceRows.map(prepareQuestion).filter(q=>{
        if(expandedKeys.has(key)){
          q.studyLevel=progression.level(key,q);
          if(!q.studyLevel)return false;
        }
        // 同一張位能圖，讀平衡距離歸鍵長，算井深比歸鍵能。
        if(q._templateId==='II-2-G10'&&(key==='bondEnergy'||key==='bondLength')&&
           (key==='bondEnergy')!==!!q.numeric)return false;
        if((bondKeys.has(key)||rateKeys.has(key))&&!practiceLevel(key,q))return false;
        if(topic&&!q.topics?.includes(topic))return false;
        const calc=q.numeric||q.calculation;
        if(onlyCalc&&!calc||filter==='concept'&&calc)return false;
        if(filter==='animated'&&visual.motion&&!q.visualFrame)return false;
        if(filter==='figure'&&!(q.diagram||q.panels||q.gasPlot||q.solutionPlot||q._mol19))return false;
        const id=q.familyId||q.drillId||JSON.stringify([q.question,q.answer,q.diagram||q.gasPlot||q.solutionPlot||q._mol19,q.choices||[...(q.forcedOpts||[])].sort(),q.forcedOpts?.length]);
        if(seen.has(id))return false;
        seen.add(id);
        return true;
      });
      if(rows.length&&expandedKeys.has(key)){
        // 同題幹、資料和正解只計一次，保留選項較完整的版本。
        const unique=new Map();
        for(const q of rows){
          const token=JSON.stringify([q.question,q.answer,q.diagram||q.panels||q.gasPlot||q.solutionPlot||q._mol19]);
          if(!unique.has(token)||unique.get(token).forcedOpts.length<q.forcedOpts.length)unique.set(token,q);
        }
        result.set(key,[...unique.values()]);
      }else if(rows.length)result.set(key,rows);
    }
    return result;
  }
  function schedule(pools,total) {
    if(drills?.labels[pools.keys().next().value])return mix(drills.schedule(pools,total));
    if([...pools.keys()].some(k=>core.keys[k]))return mix(roundRobin(pools,total,new Set()));
    const deck=elements.labels[pools.keys().next().value]?elements.schedule(pools,total,roundRobin):roundRobin(pools,total);
    return mix(deck);
  }
  function mix(rows){
    const deck=calibrationShuffle(rows);
    const multiple=new Set(deck.map(r=>r.key)).size>1;
    const diverse=!multiple&&new Set(deck.map(r=>r.q._templateId)).size>1;
    const similar=(a,b)=>diverse&&a._templateId===b._templateId||(a.figureId&&a.figureId===b.figureId)||(a.pair&&a.pair===b.pair)||
      (a.experiment&&b.experiment?a.experiment.x===b.experiment.x:
      (a.question===b.question&&!a.figureId)||
      (a.question.includes('。')&&a.question.split('。')[0]===b.question.split('。')[0]));
    for(let i=1;i<deck.length;i++){
      const clash=(x,y)=>multiple?x.key===y.key||x.q.pair&&x.q.pair===y.q.pair:
        x.q.spectrumArt&&y.q.spectrumArt?x.q.spectrumArt.flat().sort().join()===y.q.spectrumArt.flat().sort().join()||diverse&&x.q._templateId===y.q._templateId:
        x.q._templateId==='II-1-G07'&&y.q._templateId==='II-1-G07'?x.q.answer===y.q.answer:similar(x.q,y.q);
      if(!clash(deck[i-1],deck[i]))continue;
      let j=deck.findIndex((r,n)=>n>i&&!clash(deck[i-1],r));
      if(j<0)j=deck.findIndex((r,n)=>n<i-1&&!clash(deck[i-1],r)&&(!n||!clash(deck[n-1],deck[i]))&&!clash(deck[n+1],deck[i])&&(i+1===deck.length||!clash(r,deck[i+1])));
      if(j>=0)[deck[i],deck[j]]=[deck[j],deck[i]];
    }
    if(deck[0]?.q.studyLevel){
      const near=(a,b)=>a&&b&&(a.q._templateId===b.q._templateId||multiple&&a.key===b.key||a.q.pair&&a.q.pair===b.q.pair);
      for(let i=1;i<deck.length;i++){
        if(!near(deck[i-1],deck[i]))continue;
        const j=deck.findIndex((r,n)=>Math.abs(i-n)>1&&!near(deck[i-1],r)&&!near(r,deck[i+1])&&
          !near(deck[n-1],deck[i])&&!near(deck[i],deck[n+1]));
        if(j>=0)[deck[i],deck[j]]=[deck[j],deck[i]];
      }
    }
    // 盡量錯開相同混成答案，保留原有題目、難度與選項。
    const sameOrbital=(a,b)=>a&&b&&a.q.answer===b.q.answer&&/^sp(?:²|³(?:d²?)?)?$/.test(a.q.answer);
    for(let i=1;i<deck.length;i++){
      if(!sameOrbital(deck[i-1],deck[i]))continue;
      const j=deck.findIndex((r,n)=>n>i&&!sameOrbital(deck[i-1],r)&&
        (n===i+1||!sameOrbital(deck[n-1],deck[i])&&!sameOrbital(r,deck[i+1]))&&!sameOrbital(deck[i],deck[n+1]));
      if(j>=0)[deck[i],deck[j]]=[deck[j],deck[i]];
    }
    return deck;
  }
  function roundRobin(pools,total,usedPairs=null) {
    const queues=new Map(), deck=[];
    const chemistry=[...pools.keys()].some(k=>molecule.some(([,ks])=>ks.includes(k)));
    const liquids=[...pools.keys()].some(k=>window.CalibrationLiquids.labels[k]);
    const second=[...pools.keys()].some(k=>window.CalibrationReactions.labels[k]);
    const basics=second||[...pools.keys()].some(k=>window.CalibrationFoundation.labels[k]);
    const historyKey=second?'cal.b2.history':basics?'cal.b1.history':liquids?'cal.liquid.history':chemistry?'cal.bond.history':'cal.history.'+[...pools.keys()].sort().join('.');
    
    let recent=[];
    try{const saved=JSON.parse(localStorage.getItem(historyKey)||'[]');if(Array.isArray(saved))recent=saved;}catch{}
    const fingerprint=q=>q.linePair?q._templateId+'|'+q.linePair:q.familyId||q.atomCase||q.question+(q.figureId||'')+'|'+q.answer;
    const lastSeen=new Map(recent.map((value,i)=>[value,i]));
    const age=q=>lastSeen.get(fingerprint(q))??-1;
    for(const [key,rows] of pools) {
      const types=new Map();
      for(const q of rows) {
        const id=basics?key+'|'+q._templateId:q._templateId;
        if(!types.has(id))types.set(id,[]);
        types.get(id).push(q.variantCount?{...q,remaining:q.variantCount,swaps:new Map()}:q);
      }
      const buckets=calibrationShuffle([...types.values()].map(xs=>calibrationShuffle(xs)));
      {
        for(const xs of buckets)xs.sort((a,b)=>age(b)-age(a));
        const rank=q=>lastSeen.get(basics?key+'|'+q._templateId:q._templateId)??-1;
        buckets.sort((a,b)=>rank(a[0])-rank(b[0]));
      }
      queues.set(key,buckets);
    }
    const special=xs=>/^(phCforce(cabin|normal|tether)|phSmaxplatform|phB02weight)$/.test(xs[0]._templateId);
    while(queues.size && deck.length<total) {
      for(const key of calibrationShuffle([...queues.keys()])) {
        const variants=queues.get(key);
        // 第二章短題組會先抽完。仍有新題時跳過已做過的組，全部做過後才回到最久未見的題目。
        let next=0;
        if(second&&age(variants[0].at(-1))>=0){
          next=variants.findIndex(xs=>age(xs.at(-1))<0);
          if(next<0)next=variants.reduce((best,xs,i)=>age(xs.at(-1))<age(variants[best].at(-1))?i:best,0);
        }
        // 每個特殊情境題型的權重為基本題型的四分之一，兩類各自沿用輪替順序。
        if(key==='phCforce'||key==='phSmax'||key==='phGravity'){
          const count=variants.filter(special).length;
          if(count && count<variants.length){
            const chooseSpecial=Math.random()*(count+4*(variants.length-count))<count;
            next=variants.findIndex(xs=>special(xs)===chooseSpecial);
          }
        }
        if(core.keys[key]&&usedPairs&&!variants[next].some(q=>!usedPairs.has(q.pair))){
          const fresh=variants.findIndex(xs=>xs.some(q=>!usedPairs.has(q.pair)));
          if(fresh>=0)next=fresh;
        }
        const group=variants.splice(next,1)[0];
        if(usedPairs&&key==='lineCompare'){
          const j=group.findLastIndex(q=>!usedPairs.has(q.linePair));
          if(j>=0)group.push(...group.splice(j,1));
        }
        if(usedPairs&&group.at(-1).studyLevel&&group.at(-1).pair){
          const j=group.findLastIndex(q=>!usedPairs.has(q.pair));
          if(j>=0)group.push(...group.splice(j,1));
          usedPairs.add(group.at(-1).pair);
        }
        const row=group.pop();
        if(row.linePair)usedPairs?.add(row.linePair);
        const q=row.variantCount?CalibrationBondBank.draw(row):row;
        if(row.studyLevel&&q!==row){q.studyLevel=row.studyLevel;q.numeric=row.numeric;q.calculation=row.calculation}
        if(row._templateId==='dyn:lawRate'){q.numeric=true;q.rateLevel=row.rateLevel}
        if(row.remaining&&!usedPairs)group.unshift(row);
        recent.push(basics?key+'|'+q._templateId:q._templateId,fingerprint(row));
        deck.push({key,type:58,q});
        if(group.length)variants.push(group);
        if(!variants.length)queues.delete(key);
        if(deck.length===total)break;
      }
    }
    try{localStorage.setItem(historyKey,JSON.stringify(recent.slice(basics||liquids?-1200:-240)))}catch{}
    return deck;
  }
  function scrollTop(){home.closest('.calibration-scroll').scrollTop=0;}
  let subject='', listTop=0, sectionTop=0;
  function choose(key){
    subject=key;
    const modal=byId('calibration-modal');
    modal.dataset.subject=key;
    const brand=modal.querySelector('.calibration-brand-lockup');
    brand.querySelector('span').textContent=key==='physics'?'PHYSICS LAB':key?'CHEMISTRY LAB':'CHEM STUDIO';
    brand.removeAttribute('aria-label');
    byId('quiz-cancel-btn').style.display=key?'grid':'none';
    switchMode(mode);
  }
  function switchMode(next) {
    mode=next;
    try {localStorage.setItem('calibration.entry',mode);} catch {}
    home.classList.toggle('chapter-mode',subject!=='chemistry'||mode==='chapter');
    library.hidden=!subject||(subject==='chemistry'&&mode!=='chapter');
    for(const b of tabs.children)b.setAttribute('aria-pressed',b.dataset.mode===mode);
    byId('quiz-status-text').textContent='';
    
    scrollTop();
  }
  function init() {
    home=byId('cal-category-area');
    const scroll=home.closest('.calibration-scroll');
    const topButton=document.createElement('button');
    topButton.type='button';
    topButton.className='cal-back-top';
    topButton.setAttribute('aria-label','回到最上方');
    topButton.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l7-7 7 7M12 5v15"/></svg>TOP';
    scroll.after(topButton);
    const updateTop=()=>{topButton.hidden=scroll.scrollTop<12;};
    scroll.addEventListener('scroll',updateTop,{passive:true});
    topButton.onclick=()=>scroll.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    updateTop();
    try {if(localStorage.getItem('calibration.entry')==='topic')mode='topic';} catch {}
    tabs=document.createElement('div');
    tabs.className='cal-tabs';
    tabs.innerHTML='<button data-mode="chapter">章節練習</button><button data-mode="topic">主題練習</button>';
    tabs.onclick=e=>{if(e.target.dataset.mode)switchMode(e.target.dataset.mode);};
    const subjects=document.createElement('div');
    subjects.className='cal-subjects';
    for(const [key,label,en,desc] of [['chemistry','化學','CHEMISTRY','必修化學・選修化學 I–V'],['physics','物理','PHYSICS','選修物理 I–V']]){
      const button=document.createElement('button');
      button.type='button';
      button.dataset.course=key;
      button.innerHTML='<strong>'+label+' <small>'+en+'</small></strong><span>'+desc+'</span>';
      button.onclick=()=>choose(key);
      subjects.append(button);
    }
    home.prepend(subjects,tabs);
    home.addEventListener('click',()=>{listTop=scroll.scrollTop},true);
    library=document.createElement('div');
    library.className='cal-books';
    books.forEach(([title,subtitle,chapters],i)=>{
      const book=document.createElement('details');
      if(i===6)book.className='cal-physics';
      book.open=false;
      book.innerHTML='<summary>'+title+'<small>'+subtitle+'</small></summary>';
      chapters.forEach((label,j)=>{
        const b=document.createElement('button');
        const id=(i===0?'B':['','I','II','III','IV','V','P'][i]+'-')+(j+1);
        b.disabled=!chapterTitles[id];
        b.innerHTML='<span>0'+(j+1)+'</span>'+label+'<small>'+(b.disabled?'規劃中':'開始練習 ›')+'</small>';
        if(!b.disabled){b.dataset.chapter=id;b.onclick=()=>open(id);}
        book.append(b);
      });
      library.append(book);
    });
    drills?.mount(library,open);
    home.append(library);
    for(const [id,desc] of [['matter','物質性質、變化、分離原理與操作'],['theory','原子說、質量守恆、定比與倍比定律'],['bonding','鍵結辨識、晶體分類與導電性'],['electrolytes','電解質分類、解離粒子與導電性'],['daily','肥皂與清潔劑、常見藥物、污染與能源']]) {
      const b=document.createElement('button');
      b.className='diff-card diff-b';
      b.dataset.topic=id;
      b.innerHTML='<span class="diff-info"><span class="diff-title">'+routes[id][0]+'</span><span class="diff-range">'+desc+'</span><span class="diff-tag">選擇子題型</span></span>';
      b.onclick=()=>open(id);
      home.append(b);
    }
    for(const id of ['periodic','electron','formula','mole','gas','thermo','concentration','liquids','acidBase','redox','organic','hybrid']){
      const parent=id==='gas'?'mole':id==='liquids'?'concentration':id;
      const info=home.querySelector('[onclick="selectCalCategory(\''+parent+'\')"] .diff-info');
      const b=document.createElement('button');
      b.className='cal-extra';
      b.dataset.topic=id;
      b.textContent=routes[id][0]+' ›';
      b.onclick=e=>{e.stopPropagation();open(id);};
      info.append(b);
    }
    panel=document.createElement('section');
    panel.className='cal-sections';
    home.after(panel);
    countHint=document.createElement('small');
    countHint.className='cal-capacity';
    byId('quiz-setup-area').querySelector('.setup-btns').after(countHint);
    countHint.previousElementSibling.addEventListener('click',()=>active?.updateCounts?.());
  }
  function reset(){
    if(!home)init();
    if(active){
      if(window.quizState)window.quizState.totalQ=active.lastCount;
      window.calCategory=null;
    }
    active=null;
    panel.hidden=true;
    countHint.hidden=true;
    limit?.remove();
    document.querySelectorAll('.cal-element-count').forEach(b=>b.remove());
    limit=null;
    choose(subject);
    window.updateSetupButtons();
    home.closest('.calibration-scroll').scrollTop=listTop;
  }
  // 同一題型共用一份清單。兩級共用的題目只分派一次，不重複計算選項排列。
  const bondKeys=new Set(molecule.flatMap(s=>s[1]));
  const rateKeys=new Set(CalibrationDynamics.rate.flatMap(s=>s[1]));
  const omit=new Set(['II2:contribute','II2:parts','II2:partp','II2:partd','II2:domainsHybrid',
    'II2:lookup','II2:diffValue','II2:markedOrder','II2:fromPi','II2:layout','練習:焓差方向']);
  const deeperBond=new Set(('both mixed donorfalse donortrue infer identify locate carrierTable lattice carbon ionValence lpDiff allLone inferLP totalLone octetExtra charge byOctet byLone odd resonance checkDiagram sameOrder order polarityRankSortfalse polarityRankSorttrue functionalS functionalP chainσ chainπ rotation ionHybrid hybridDiff countCarbon byHybrid extraHybrid functionalC markedPair threeCarbons functional functionalPi siteCH cc carbonPi shapeDiff inverseShape plane byAX byShape byDomains oddAngle diffAngle nitrogenReason nitrogenAngle angleReverse1 angleReverse-1 sorttrue sortfalse inChain aromaticEnd aromaticSort benzene lengthSorttrue lengthSortfalse heat reverseHeat solve delta multiple endothermic energySorttrue energySortfalse breakMoles makeMoles polarPair byPolartrue byPolarfalse cancel matchShape partnertrue partnerfalse boilingSorttrue boilingSortfalse vapor soluble').split(' '));
  const deeperRate=new Set(['dyn:interval','dyn:stoich','calc32:1','dyn:second','dyn:zero','dyn:orders',
    'dyn:controlK','dyn:profileGap','dyn:catalystGap','calc35:0','calc35:2']);
  // 0 代表停用，1 基礎，2 進階，3 兩級共用。
  function practiceLevel(key,q){
    if(q.studyLevel)return q.studyLevel;
    if(expandedKeys.has(key))return progression.level(key,q);
    const id=q._templateId||'';
    if(visual.byKey.has(id))key=id;
    if(omit.has(id))return 0;
    if(/^II-[23]-[GT]/.test(key)){
      const i=Number(q.familyId.split('-').at(-1));
      if(/^II-3-G1[0-6]$|^II-2-G(09|10)$/.test(key))return i%2+1;
      if(key==='II-2-G03'||key==='II-2-G04')return i>=9||[2,5,7].includes(i)?2:1;
      if(key==='II-2-G06')return [1,4,5,7,10].includes(i)?2:1;
      if(key==='II-2-G08')return 1;
      if(key==='II-3-G03')return 1;
      if(key==='II-3-G04')return 1;
      if(key==='II-3-G05'||key==='II-3-G06')return 3;
      if(key==='II-3-G09')return i>=4?2:1;
      if(key==='II-3-T01')return i%3?2:1;
      return 1;
    }
    if(bondKeys.has(key)){
      if(id==='II2:singleOrder'&&!/苯|共振結構/.test(q.question))return 0;
      if(id==='II2:chainπ'&&q.answer==='0')return 0;
      if(id==='II2:chainσ'||id==='II2:chainπ')return (q.question.match(/[＝≡]/g)||[]).length>=(id==='II2:chainπ'?2:1)?2:1;
      if(id==='variant:resonance')return 1;
      if(id==='II2:order'){
        if((q.question.match(/[＝≡－]/g)||[]).length>=2)return 0;
        return /苯|O₃|NO₂⁻/.test(q.question)?2:1;
      }
      if(['variant:formal','variant:lewisDiagram','B2:structure:carbon'].includes(id))return 2;
      if(id==='II2:singleOrder')return 2;
      if(id==='II-2-G02')return 1;
      return deeperBond.has(id.replace(/^II2:/,'').replace(/(Rank|aromaticEnd)(true|false)$/,'$1'))||
        /Sort(true|false)$|^II2:(more|by|same)(sigma|pi)|^II2:aromaticEnd/.test(id)?2:1;
    }
    if(rateKeys.has(key)){
      if(id==='dyn:lawRate')return q.rateLevel||1;
      if(id==='dyn:peak')return 1;
      if(/^calc31:[02]$/.test(id)&&/經過時間為1 s/.test(q.question))return 0;
      if(id==='calc34:2'&&/k為1 s/.test(q.question))return 0;
      return deeperRate.has(id)?2:1;
    }
    return CalibrationStructure.level(q);
  }
  function levelPools(bank,keys,mask,mode){
    const pools=new Map();
    for(const k of keys){
      const rows=(bank.get(k)||[]).filter(q=>{
        if(!(practiceLevel(k,q)&mask))return false;
        if(mode==='animated')return !!q.visualFrame;
        if(mode==='figure')return !!(q.diagram||q.panels||q.studyLevel&&(q.gasPlot||q.solutionPlot||q._mol19));
        if(mode==='calc')return !!(q.numeric||q.calculation);
        if(mode==='concept')return !(q.numeric||q.calculation);
        return true;
      });
      if(rows.length)pools.set(k,rows);
    }
    return pools;
  }
  function levelPlan(pools,mask,isElements=false){
    const halves=[new Map(),new Map()],sizes=[0,0];
    function assign(k,q,i){
      if(!halves[i].has(k))halves[i].set(k,[]);
      halves[i].get(k).push(q);
      sizes[i]++;
    }
    for(const [k,rows] of pools){
      const shared=[];
      for(const q of rows){
        const level=practiceLevel(k,q)&mask;
        if(level===3)shared.push(q);
        else assign(k,q,level-1);
      }
      for(const q of calibrationShuffle(shared)){
        const [a,b]=halves.map(m=>m.get(k)?.length||0);
        assign(k,q,a>b?1:0);
      }
    }
    if(isElements){
      // 元素專題保留原六節抽題權重及焰色題比例。選項排列不增加分級題量。
      halves.forEach((m,i)=>{
        for(const [k,rows] of m)m.set(k,rows.map(q=>q.variantCount?{...q,variantCount:1,atVariant:()=>q.atVariant(Math.floor(Math.random()*q.variantCount))}:q));
        sizes[i]=elements.capacity(m);
      });
    }
    function split(n){
      const basic=Math.min(sizes[0],Math.max(Math.ceil(n/2),n-sizes[1]));
      return [basic,Math.min(n-basic,sizes[1])];
    }
    function draw(n){
      const usedPairs=new Set();
      const decks=split(n).map((count,i)=>{
        if(!count)return [];
        const drawRows=(p,n)=>roundRobin(p,n,usedPairs);
        return isElements?elements.schedule(halves[i],count,drawRows):drawRows(halves[i],count);
      });
      return mix(decks.flatMap((d,i)=>d.map(row=>{
        const q=row.q;
        const item=q.spectrumArt?{...q,solutionSVG:CalibrationStructure.spectrumDiagram(q.spectrumArt)}:q;
        return {...row,q:item,level:i+1};
      })));
    }
    return {split,draw,capacity:sizes[0]+sizes[1]};
  }
  function open(id,reuseBank) {
    const [title,sections]=routes[id];
    panel.classList.toggle('cal-physics',id.startsWith('P-'));
    const isElements=id==='IV-3';
    const defaults=sections.flatMap(s=>s[1]).filter(k=>!['elLattice','ogLucas','ogSide','abBoth'].includes(k));
    const state=saved.get(id)||{keys:defaults,calc:false};
    saved.set(id,state);
    active={id,title,lastCount:window.quizState?.totalQ||10};
    window.calCategory='chapter';
    home.style.display='none';
    panel.hidden=false;
    byId('quiz-cancel-btn').style.display='block';
    byId('quiz-status-text').textContent=chapterTitles[id]||'主題練習';
    panel.innerHTML='<h2>'+title+'</h2><div class="cal-picks"><button data-select="all">全選</button><button data-select="clear">清除</button></div>';
    const keys=sections.flatMap(s=>s[1]);
    const expanded=expandedChapters.has(id);
    const graded=expanded||['II-1','II-2','II-3'].includes(id);
    if(graded){
      if(!state.levels){
        try{state.levels=Number(localStorage.getItem('cal.'+id+'.levels'))&3}catch{}
        state.levels||=3;
      }
      panel.querySelector('h2').insertAdjacentHTML('afterend',
        '<div class="atom-levels" role="group" aria-label="練習難度，可複選"><b>練習難度<small>可複選</small></b>'+
        '<label><input type="checkbox" value="1">基礎</label><label><input type="checkbox" value="2">進階</label></div>');
      const inputs=[...panel.querySelectorAll('.atom-levels input')];
      const sync=()=>inputs.forEach(b=>b.checked=!!(state.levels&b.value));
      sync();
      for(const b of inputs)b.onchange=e=>{
        e.stopPropagation();
        state.levels=(state.levels^Number(b.value))||state.levels;
        sync();
        try{localStorage.setItem('cal.'+id+'.levels',state.levels)}catch{}
        refresh();
      };
    }
    let bank=expanded?reuseBank:null;
    const eligibleLevels=mode=>levelPools(bank??=poolsFor(keys,false,'',state.topic),keys,state.levels,mode);
    const physical=drills&&id.startsWith('P-');
    if(physical)panel.querySelector('h2').insertAdjacentHTML('beforeend','<small class="ph-summary">'+drills.levelText()+'</small>');
    if(isElements){
      const label=document.createElement('label');
      label.className='cal-element-focus';
      label.innerHTML='<span>專題</span><select><option value="">全部元素與族別</option>'+
        elements.topics.map(([v,t])=>'<option value="'+v+'">'+t+'</option>').join('')+'</select>';
      const select=label.querySelector('select');
      select.value=state.topic||'';
      select.onchange=e=>{
        e.stopPropagation();
        state.topic=select.value;state.animated=false;
        state.calc=state.figure=state.concept=false;
        state.keys=[...poolsFor(defaults,false,'',state.topic).keys()];
        open(id);
      };
      panel.append(label);
    }
    const available=state.topic?(bank??=poolsFor(defaults,false,'',state.topic)):null;
    const unknowns=['ogDistinguish','ogEvidence','ogBoth','ogNext','bioBoth'].filter(k=>keys.includes(k));
    if(unknowns.length)panel.querySelector('.cal-picks').insertAdjacentHTML('beforeend','<button data-select="unknown">未知物鑑定</button>');
    if(!physical&&keys.some(k=>members(k).some(t=>visual.motion.has(t)))&&!state.topic)panel.querySelector('.cal-picks').insertAdjacentHTML('beforeend','<button data-select="animated">動態解析</button>');
    const modes=[['concept','僅觀念'],['calc','僅計算'],['figure','僅圖表']];
    for(const [mode,label] of modes){
      if(physical&&!drills.pools(keys,mode==='calc',mode).size){state[mode]=false;continue}
      // 所有章節均有圖題，元素專題仍依實際題量篩選。
      if(!expanded&&mode==='calc'&&!keys.some(k=>calculation.includes(k)))continue;
      if(state.topic&&!poolsFor(defaults,mode==='calc',mode,state.topic).size)continue;
      if(mode==='figure'&&!chapterTitles[id]&&!['acidBase','gas','liquids','hybrid','electron'].includes(id))continue;
      panel.querySelector('.cal-picks').insertAdjacentHTML('beforeend','<button data-select="'+mode+'">'+label+'</button>');
    }
    for(const [heading,allItems] of sections) {
      const items=allItems.filter(k=>!available||available.has(k));
      if(!items.length)continue;
      const block=document.createElement('details');
      block.open=true;
      block.innerHTML='<summary>'+heading+'</summary><div class="cal-checks"><label><input type="checkbox" class="cal-group">本節全選</label>'+
        items.map(k=>'<label><input type="checkbox" value="'+k+'" '+(state.keys.includes(k)?'checked':'')+'>'+labels[k]+'</label>').join('')+'</div>';
      panel.append(block);
    }
    const start=document.createElement('button');
    start.className='start-cal-btn';
    panel.querySelector('.cal-picks').after(start);
    const checks=node=>[...node.querySelectorAll('.cal-checks input:not(.cal-group)')];
    function refresh(){
      const filter=state.figure?'figure':state.concept?'concept':state.calc?'calc':'';
      if(expanded){
        const modes=new Set();
        bank??=poolsFor(keys,false,'',state.topic);
        for(const rows of bank.values()){
          for(const q of rows){
            if(!(q.studyLevel&state.levels))continue;
            modes.add(q.numeric||q.calculation?'calc':'concept');
            if(q.diagram||q.panels||q.gasPlot||q.solutionPlot||q._mol19)modes.add('figure');
            if(q.visualFrame)modes.add('animated');
            if(modes.size===4)break;
          }
        }
        const unknownButton=panel.querySelector('[data-select=unknown]');
        if(unknownButton)unknownButton.hidden=!unknowns.some(k=>bank.get(k)?.some(q=>q.studyLevel&state.levels));
        for(const name of ['calc','concept','figure','animated']){
          const b=panel.querySelector('[data-select="'+name+'"]');
          if(b)b.hidden=!modes.has(name);
          if(!modes.has(name))state[name]=false;
        }
      }
      if(physical||graded){
        const eligible=graded?eligibleLevels(state.animated?'animated':expanded&&!state[filter]?'':filter):drills.pools(keys,state.calc,filter);
        for(const box of checks(panel)){
          box.disabled=!eligible.has(box.value);
          if(graded){
            if(box.disabled){
              if(box.checked)box.dataset.restore='1';
              box.checked=false;
            }else if(box.dataset.restore){
              box.checked=true;
              delete box.dataset.restore;
            }
          }
        }
      }
      state.keys=checks(panel).filter(b=>b.checked&&!b.disabled).map(b=>b.value);
      for(const box of panel.querySelectorAll('details')){
        const group=box.querySelector('.cal-group'), rows=checks(box).filter(b=>!b.disabled);
        group.disabled=!rows.length;
        group.checked=!!rows.length&&rows.every(b=>b.checked);
        group.indeterminate=!group.checked&&rows.some(b=>b.checked);
      }
      panel.querySelector('[data-select=figure]')?.setAttribute('aria-pressed',state.figure===true);
      panel.querySelector('[data-select=calc]')?.setAttribute('aria-pressed',state.calc);
      panel.querySelector('[data-select=concept]')?.setAttribute('aria-pressed',state.concept===true);
      panel.querySelector('[data-select=unknown]')?.setAttribute('aria-pressed',
        !state.figure&&!state.calc&&!state.concept&&state.keys.length===unknowns.length&&unknowns.every(k=>state.keys.includes(k)));
      panel.querySelector('[data-select=animated]')?.setAttribute('aria-pressed',!!state.animated);
      start.disabled=!state.keys.length;
      start.textContent=start.disabled?'請選擇子題型':'已選 '+state.keys.length+' 項　選擇題數 ›';
    }
    panel.onchange=e=>{
      if(e.target.tagName!=='INPUT')return;

      if(e.target.checked&&!physical&&!graded){
        const mode=state.animated?'animated':state.figure?'figure':state.concept?'concept':state.calc?'calc':'';
        if(mode){
          const eligible=poolsFor(keys,state.calc,mode,state.topic);
          const added=e.target.classList.contains('cal-group')?checks(e.target.closest('details')):[e.target];
          if(added.some(input=>!eligible.has(input.value))){
            state.animated=state.figure=state.calc=state.concept=false;
          }
        }
      }
      if(e.target.classList.contains('cal-group'))checks(e.target.closest('details')).forEach(b=>{if(!graded||!b.disabled)b.checked=e.target.checked});
      refresh();
    };
    panel.querySelector('.cal-picks').onclick=e=>{
      const pick=e.target.dataset.select;
      if(!pick)return;
      if(graded){
        if(expanded&&pick==='unknown'){
          state.animated=state.figure=state.calc=state.concept=false;
          checks(panel).forEach(b=>{delete b.dataset.restore;b.checked=unknowns.includes(b.value)});
          refresh();return;
        }
        const reset=pick==='all'||pick==='clear';
        const enable=!reset&&!state[pick];
        state.animated=state.calc=state.figure=state.concept=false;
        if(enable)state[pick]=true;
        checks(panel).forEach(b=>{delete b.dataset.restore;b.checked=pick!=='clear'});
        refresh();
        return;
      }
      if(physical){
        if(pick==='all'||pick==='clear')checks(panel).forEach(b=>b.checked=pick==='all');
        else{
          const enable=!state[pick];
          state.calc=state.concept=state.figure=false;
          state[pick]=enable;
        }
        refresh();
        return;
      }
      state.animated=pick==='animated';
      state.calc=pick==='calc';
      state.concept=pick==='concept';
      state.figure=pick==='figure';
      const eligible=state.calc||state.figure||state.concept?poolsFor(pick==='figure'&&isElements&&!state.topic?[...defaults,'elLattice']:defaults,state.calc,pick,state.topic):null;
      checks(panel).forEach(b=>b.checked=pick==='animated'?members(b.value).some(t=>visual.motion.has(t)):pick==='all'?defaults.includes(b.value):pick==='unknown'?unknowns.includes(b.value):!!eligible?.has(b.value));
      refresh();
    };
    start.onclick=()=>{if(expanded)active.returnBank=bank;setup(state,graded?bank:null)};
    refresh();
    scrollTop();
  }
  function setup(state,bank){
    const mode=state.animated?'animated':state.figure?'figure':state.concept?'concept':bank&&state.calc?'calc':'';
    const pools=bank?levelPools(bank,state.keys,state.levels,mode):poolsFor(state.keys,state.calc,mode,state.topic);
    const plan=bank?levelPlan(pools,state.levels,active.id==='IV-3'):null;
    const isElements=active.id==='IV-3';
    active.capacity=plan?plan.capacity:isElements?elements.capacity(pools):[...pools.values()].reduce((sum,r)=>sum+r.reduce((n,q)=>n+(q.variantCount||1),0),0);
    if(!active.capacity)return;
    sectionTop=home.closest('.calibration-scroll').scrollTop;
    panel.hidden=true;
    window.startQuiz(null);
    const quiz=window.quizState;
    quiz.pool=[];
    quiz.chapterTitle=active.title;
    quiz.generateTypeDeck=(_,n)=>{
      quiz.practiceDeck=plan?plan.draw(n):schedule(pools,n);
      return quiz.practiceDeck.map(r=>r.type);
    };
    if(chapterTitles[active.id])for(const n of [40,100]){
      if(n>active.capacity)continue;
      const b=document.createElement('button');
      b.className='setup-btn cal-element-count';
      b.textContent=n+' 題';
      b.setAttribute('onclick',"setQuizParam('count', "+n+", this)");
      countButtons()[0].parentElement.append(b);
    }
    if(active.capacity<20&&![10,15].includes(active.capacity)) {
      limit=document.createElement('button');
      limit.className='setup-btn';
      limit.textContent=active.capacity+' 題';
      limit.setAttribute('onclick',"setQuizParam('count', "+active.capacity+", this)");
      countButtons()[0].parentElement.prepend(limit);
    }
    quiz.totalQ=Math.min(active.lastCount,active.capacity);
    countHint.hidden=false;
    countHint.textContent='所選範圍可出 '+active.capacity.toLocaleString('zh-TW')+' 題';
    if(plan||drills&&active.id.startsWith('P-')){
      active.updateCounts=()=>{
        const [b,a]=plan?plan.split(quiz.totalQ):drills.split(pools,quiz.totalQ);
        countHint.textContent='可出 '+active.capacity.toLocaleString('zh-TW')+' 題　'+[b&&'基礎 '+b+' 題',a&&'進階 '+a+' 題'].filter(Boolean).join('、');
      };
      active.updateCounts();
    }
    byId('quiz-status-text').textContent=active.title+' ／ 選擇題數';
    window.updateSetupButtons();
    scrollTop();
  }
  function back(){
    const {id,returnBank}=active, atPanel=!panel.hidden;
    const expanded=[...panel.querySelectorAll('details')].map(d=>d.open);
    if(!atPanel&&[10,15,20].includes(window.quizState.totalQ))active.lastCount=window.quizState.totalQ;
    window.resetToDifficultySelection();
    if(!atPanel){
      open(id,returnBank);
      panel.querySelectorAll('details').forEach((d,i)=>d.open=expanded[i]);
      home.closest('.calibration-scroll').scrollTop=sectionTop;
    }
  }
  return {choose,books,routes,labels,practiceLevel,poolsFor,schedule,reset,back,get active(){return active;}};
})();
