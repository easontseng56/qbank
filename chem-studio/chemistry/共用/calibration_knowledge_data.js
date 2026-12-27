// 知識校準：常數題庫。
// 所有數值皆以高中課堂可使用的近似值呈現；條件欄位是答案的一部分，避免
// 例如 1 atm／1 bar、0 °C／25 °C 或不同溫度下汽化熱混淆。
(function () {
    const facts = [];
    const add = (id, group, tier, title, value, unit, options, condition, note, extra = {}) => {
        facts.push({
            id, group, tier, kind: extra.kind || 'value', title, value, unit: unit || '',
            options: Array.isArray(options) ? options : [], condition: condition || '',
            note: note || '', explanation: extra.explanation || note || '',
            modes: extra.modes || ['value', 'meaning'],
            questionModes: extra.questionModes || extra.modes || ['value', 'meaning'],
            distractorGroup: extra.distractorGroup || `${group}:${id}`,
            semanticGroup: extra.semanticGroup || `${group}:${unit || 'concept'}`,
            unitOptions: extra.unitOptions || null, reverseTitle: extra.reverseTitle || title,
            ...extra
        });
    };
    const custom = (id, group, tier, question, answer, options, note) => {
        facts.push({ id, group, tier, kind: 'custom', question, answer, options, note: note || '',
            explanation: note || '', modes: ['custom'], questionModes: ['custom'], distractorGroup: `${group}:${id}`,
            semanticGroup: `${group}:relation` });
    };

    // 1. 粒子與莫耳 ---------------------------------------------------------
    add('p-na', 'particles', 'common', '亞佛加厥常數', '6.022×10²³', 'mol⁻¹',
        ['6.022×10²³', '6.022×10²²', '9.6485×10⁴', '1.602×10⁻¹⁹'], '', '一莫耳含有的基本粒子數。');
    add('p-e-charge', 'particles', 'common', '基本電荷量的量值', '1.602×10⁻¹⁹', 'C',
        ['1.602×10⁻¹⁹', '9.109×10⁻³¹', '6.022×10²³', '9.6485×10⁴'], '', '電子帶負號，正電子與質子帶正號。');
    add('p-e-mass', 'particles', 'common', '電子質量', '9.109×10⁻³¹', 'kg',
        ['9.109×10⁻³¹', '1.673×10⁻²⁷', '1.675×10⁻²⁷', '1.661×10⁻²⁷'], '', '電子質量遠小於核子。');
    add('p-p-mass', 'particles', 'common', '質子質量', '1.673×10⁻²⁷', 'kg',
        ['1.673×10⁻²⁷', '9.109×10⁻³¹', '1.675×10⁻²⁷', '6.645×10⁻²⁷'], '', '質子帶一個正基本電荷。');
    add('p-n-mass', 'particles', 'common', '中子質量', '1.675×10⁻²⁷', 'kg',
        ['1.675×10⁻²⁷', '1.673×10⁻²⁷', '9.109×10⁻³¹', '1.661×10⁻²⁷'], '', '中子電量為零。');
    add('p-u', 'particles', 'common', '統一原子質量單位', '1.661×10⁻²⁷', 'kg',
        ['1.661×10⁻²⁷', '9.109×10⁻³¹', '1.673×10⁻²⁷', '6.022×10²³'], '', '1 u 定義為碳-12原子質量的十二分之一。');
    add('p-faraday', 'particles', 'common', '法拉第常數', '9.6485×10⁴', 'C·mol⁻¹ e⁻',
        ['9.6485×10⁴', '8.314', '6.022×10²³', '1.602×10⁻¹⁹'], '', '一莫耳電子的電量量值。');
    add('p-e-qm', 'particles', 'common', '電子荷質比', '−1.759×10¹¹', 'C·kg⁻¹',
        ['−1.759×10¹¹', '9.58×10⁷', '−9.58×10⁷', '1.759×10⁹'], '', '電子電荷為負，常考量值與正負號。');
    add('p-mass-ratio', 'particles', 'common', '質子與電子的質量比', '1836', '倍',
        ['1836', '183.6', '18.36', '1.836×10⁵'], '', '質子約為電子的1836倍。');
    add('p-proton-qm', 'particles', 'deep', '質子荷質比', '+9.58×10⁷', 'C·kg⁻¹',
        ['+9.58×10⁷', '−1.759×10¹¹', '+4.82×10⁷', '9.58×10⁵'], '', '質子帶一個正基本電荷。');
    add('p-alpha-mass', 'particles', 'deep', 'α粒子質量', '6.645×10⁻²⁷', 'kg',
        ['6.645×10⁻²⁷', '1.673×10⁻²⁷', '3.344×10⁻²⁷', '9.109×10⁻³¹'], '', '可視為氦-4原子核。');
    add('p-alpha-charge', 'particles', 'deep', 'α粒子電量', '+3.204×10⁻¹⁹', 'C',
        ['+3.204×10⁻¹⁹', '+1.602×10⁻¹⁹', '−3.204×10⁻¹⁹', '0'], '', 'α粒子含兩個質子。');
    add('p-alpha-qm', 'particles', 'deep', 'α粒子荷質比', '+4.82×10⁷', 'C·kg⁻¹',
        ['+4.82×10⁷', '+9.58×10⁷', '−1.759×10¹¹', '+4.82×10⁹'], '', '荷質比為電量除以質量。');
    add('p-deuteron-mass', 'particles', 'deep', '氘核質量', '3.344×10⁻²⁷', 'kg',
        ['3.344×10⁻²⁷', '6.645×10⁻²⁷', '1.673×10⁻²⁷', '3.344×10⁻²⁹'], '', '氘核含一個質子與一個中子。');
    add('p-e-u', 'particles', 'deep', '電子質量（以u表示）', '5.486×10⁻⁴', 'u',
        ['5.486×10⁻⁴', '1.0073', '1.0087', '0.05486'], '', '電子質量以u表示時遠小於1。');
    add('p-p-u', 'particles', 'deep', '質子質量（以u表示）', '1.0073', 'u',
        ['1.0073', '1.0087', '0.0005486', '6.022'], '', '自由質子質量的近似值。');
    add('p-n-u', 'particles', 'deep', '中子質量（以u表示）', '1.0087', 'u',
        ['1.0087', '1.0073', '0.0005486', '2.0174'], '', '自由中子質量的近似值。');
    add('p-e-molar-mass', 'particles', 'deep', '一莫耳電子的質量', '5.49×10⁻⁴', 'g',
        ['5.49×10⁻⁴', '5.49×10⁻¹', '9.65×10⁴', '1.007'], '', '電子雖有一莫耳，總質量仍只有約0.000549 g。');
    add('p-p-molar-mass', 'particles', 'deep', '一莫耳質子的質量', '1.007', 'g',
        ['1.007', '0.000549', '1.675×10⁻²⁷', '1836'], '', '以自由質子質量近似。');
    add('p-n-molar-mass', 'particles', 'deep', '一莫耳中子的質量', '1.009', 'g',
        ['1.009', '1.007', '0.000549', '1.675×10⁻²⁷'], '', '以自由中子質量近似。');
    custom('p-f-relation', 'particles', 'deep', '下列哪個關係可用來由基本電荷量與亞佛加厥常數得到法拉第常數？', 'F=N_Ae',
        ['F=N_Ae', 'F=N_A/e', 'F=e/N_A', 'F=R/N_A'], '法拉第常數等於一莫耳所含電子數乘上單一電子電量的量值。');

    add('p-charge-electron','particles','common','單一電子的電量','−1.602×10⁻¹⁹','C',
        ['−1.602×10⁻¹⁹','+1.602×10⁻¹⁹','0','−3.204×10⁻¹⁹'],'含正負號','電子帶一個負基本電荷。');
    add('p-neutral','particles','common','單一中子的淨電量','0','C',
        ['0','−1.602×10⁻¹⁹','+1.602×10⁻¹⁹','+3.204×10⁻¹⁹'],'自由中子','中子呈電中性。');
    // 2. 氣體基準 -----------------------------------------------------------
    const gasTemps = [
        ['g-0k', '0 °C換算的絕對溫度', '273', 'K', ['273', '298', '300', '373'], '攝氏溫度加273。'],
        ['g-25k', '25 °C換算的絕對溫度', '298', 'K', ['298', '273', '300', '325'], '高中常用近似值。'],
        ['g-27k', '27 °C換算的絕對溫度', '300', 'K', ['300', '273', '298', '400'], '27 °C常用來形成整數絕對溫度。'],
        ['g-100k', '100 °C換算的絕對溫度', '373', 'K', ['373', '273', '298', '400'], '高中常用近似值。'],
        ['g-127k', '127 °C換算的絕對溫度', '400', 'K', ['400', '300', '373', '500'], '127 °C常用來形成400 K。'],
        ['g-227k', '227 °C換算的絕對溫度', '500', 'K', ['500', '400', '473', '546'], '227 °C常用來形成500 K。'],
        ['g-273k', '273 °C換算的絕對溫度', '546', 'K', ['546', '500', '573', '273'], '273 °C約為546 K。']
    ];
    gasTemps.forEach(x => add(x[0], 'gas', 'common', x[1], x[2], x[3], x[4], '', x[5]));
    add('g-vm0', 'gas', 'common', '1 atm、0 °C下理想氣體莫耳體積', '22.4', 'L·mol⁻¹',
        ['22.4', '24.5', '24.6', '32.8'], '1 atm、0 °C', '高中標準狀況的常用近似值。');
    add('g-vm25', 'gas', 'common', '1 atm、25 °C下理想氣體莫耳體積', '24.5', 'L·mol⁻¹',
        ['24.5', '22.4', '24.6', '30.6'], '1 atm、25 °C', '室溫附近的常用近似值。');
    add('g-vm27', 'gas', 'common', '1 atm、27 °C下理想氣體莫耳體積', '24.6', 'L·mol⁻¹',
        ['24.6', '22.4', '24.5', '32.8'], '1 atm、27 °C', '由莫耳體積與絕對溫度成正比得到。');
    add('g-vm100', 'gas', 'common', '1 atm、100 °C下理想氣體莫耳體積', '30.6', 'L·mol⁻¹',
        ['30.6', '22.4', '24.5', '32.8'], '1 atm、100 °C', '由理想氣體關係估算。');
    add('g-vm127', 'gas', 'common', '1 atm、127 °C下理想氣體莫耳體積', '32.8', 'L·mol⁻¹',
        ['32.8', '24.6', '30.6', '41.0'], '1 atm、127 °C', '400 K下的理想氣體莫耳體積。');
    add('g-vm227', 'gas', 'common', '1 atm、227 °C下理想氣體莫耳體積', '41.0', 'L·mol⁻¹',
        ['41.0', '32.8', '44.8', '24.5'], '1 atm、227 °C', '500 K下的理想氣體莫耳體積。');
    add('g-vm273', 'gas', 'common', '1 atm、273 °C下理想氣體莫耳體積', '44.8', 'L·mol⁻¹',
        ['44.8', '41.0', '32.8', '22.4'], '1 atm、273 °C', '約為0 °C時的兩倍。');
    add('g-r-si', 'gas', 'common', '氣體常數R的SI形式', '8.314', 'J·mol⁻¹·K⁻¹',
        ['8.314', '0.08206', '62.36', '1.987'], '', '與能量單位J搭配。');
    add('g-r-atm', 'gas', 'common', '氣體常數R的L·atm形式', '0.08206', 'L·atm·mol⁻¹·K⁻¹',
        ['0.08206', '8.314', '62.36', '101.325'], '', '與壓力atm、體積L搭配。');
    add('g-r-kpa', 'gas', 'deep', '氣體常數R的L·kPa形式', '8.314', 'L·kPa·mol⁻¹·K⁻¹',
        ['8.314', '0.08206', '62.36', '1.987'], '', '因為1 kPa·L=1 J。');
    add('g-r-torr', 'gas', 'deep', '氣體常數R的L·torr形式', '62.36', 'L·torr·mol⁻¹·K⁻¹',
        ['62.36', '8.314', '0.08206', '760'], '', '壓力以torr或mmHg表示時使用。');
    add('g-r-cal', 'gas', 'deep', '氣體常數R的cal形式', '1.987', 'cal·mol⁻¹·K⁻¹',
        ['1.987', '8.314', '0.08206', '4.184'], '', '與卡路里能量單位搭配。');
    add('g-atm', 'gas', 'deep', '1 atm的壓力值', '101.325', 'kPa',
        ['101.325', '100.000', '760', '8.314'], '壓力單位換算', '1 atm=101.325 kPa=760 torr。');
    add('g-bar', 'gas', 'deep', '1 bar的壓力值', '100', 'kPa',
        ['100', '101.325', '760', '1.01325'], '壓力單位換算', '1 bar=100 kPa，與1 atm不同。');
    add('g-vm0bar', 'gas', 'deep', '1 bar、0 °C下理想氣體莫耳體積', '22.71', 'L·mol⁻¹',
        ['22.71', '22.40', '24.79', '24.50'], '1 bar、0 °C', '採1 bar而非1 atm。');
    add('g-vm25bar', 'gas', 'deep', '1 bar、25 °C下理想氣體莫耳體積', '24.79', 'L·mol⁻¹',
        ['24.79', '24.50', '22.71', '25.00'], '1 bar、25 °C', '採1 bar而非1 atm。');
    add('g-r-j-deep', 'gas', 'deep', '氣體常數R的SI形式', '8.314', 'J·mol⁻¹·K⁻¹',
        ['8.314', '0.08206', '62.36', '1.987'], '', '與L·kPa形式數值相同，但單位不同。');
    add('g-atm-torr', 'gas', 'deep', '一標準大氣壓的torr表示', '760', 'torr',
        ['760', '101.325', '100', '7.60'], '1 atm', '1 atm=760 torr。');
    add('g-bar-pa', 'gas', 'deep', '一bar的帕斯卡表示', '1.00×10⁵', 'Pa',
        ['1.00×10⁵', '1.01325×10⁵', '100', '760'], '1 bar', '1 bar=100 kPa。');

    // 3. 物性與相變 ---------------------------------------------------------
    const phase = (id, title, value, unit, opts, condition, note, tier = 'common') =>
        add(id, 'phase', tier, title, value, unit, opts, condition, note, { modes: ['value', 'meaning'] });
    phase('ph-water-mp', '水的熔點', '0', '°C', ['0', '−78.5', '16.6', '100'], '1 atm', '冰與液態水的相變溫度。');
    phase('ph-water-bp', '水的沸點', '100', '°C', ['100', '0', '78.4', '56.1'], '1 atm', '液態水與水蒸氣的相變溫度。');
    phase('ph-methanol-bp', '甲醇的正常沸點', '64.7', '°C', ['64.7', '78.4', '56.1', '118.1'], '1 atm', '常見有機溶劑物性。');
    phase('ph-ethanol-mp', '乙醇的熔點', '−114.1', '°C', ['−114.1', '−97.6', '−78.5', '−38.8'], '1 atm', '乙醇在室溫下為液體。');
    phase('ph-ethanol-bp', '乙醇的正常沸點', '78.4', '°C', ['78.4', '64.7', '56.1', '100'], '1 atm', '常見酒精的主要物性。');
    phase('ph-acetone-bp', '丙酮的正常沸點', '56.1', '°C', ['56.1', '64.7', '78.4', '118.1'], '1 atm', '丙酮比乙醇更易揮發。');
    phase('ph-acetic-mp', '醋酸的熔點', '16.6', '°C', ['16.6', '0', '−16.6', '78.4'], '1 atm', '純醋酸在低於此溫度時凝固。');
    phase('ph-acetic-bp', '醋酸的正常沸點', '118.1', '°C', ['118.1', '100', '78.4', '56.1'], '1 atm', '醋酸沸點高於水。');
    phase('ph-bromine-bp', '溴的正常沸點', '58.8', '°C', ['58.8', '−7.2', '78.4', '184.3'], '1 atm', '溴在室溫下為液體。');
    phase('ph-bromine-mp', '溴的熔點', '−7.2', '°C', ['−7.2', '−38.8', '5.5', '16.6'], '1 atm', '常溫下溴不為固體。');
    phase('ph-iodine-mp', '碘的熔點', '113.7', '°C', ['113.7', '184.3', '80.2', '78.4'], '1 atm', '碘在常溫下為固體。');
    phase('ph-iodine-bp', '碘的正常沸點', '184.3', '°C', ['184.3', '113.7', '100', '218'], '1 atm', '可與昇華現象辨析。');
    phase('ph-mercury-mp', '汞的熔點', '−38.8', '°C', ['−38.8', '−7.2', '−114.1', '0'], '1 atm', '汞在室溫下為液體金屬。');
    phase('ph-mercury-bp', '汞的沸點', '356.7', '°C', ['356.7', '100', '184.3', '444.7'], '1 atm', '常見液態金屬物性。');
    phase('ph-dryice', '乾冰在1 atm下的昇華溫度', '−78.5', '°C', ['−78.5', '0', '−196', '−183'], '1 atm', '1 atm下不經液態直接昇華。');
    phase('ph-n2-bp', '液態氮的正常沸點', '−196', '°C', ['−196', '−183', '−253', '−78.5'], '1 atm', '低溫液體的常見基準。');
    phase('ph-o2-bp', '液態氧的正常沸點', '−183', '°C', ['−183', '−196', '−253', '−78.5'], '1 atm', '低溫液體的常見基準。');
    add('ph-water-fusion-mol', 'phase', 'common', '水的莫耳熔化熱', '6.01', 'kJ·mol⁻¹',
        ['6.01', '40.7', '44.0', '333'], '0 °C附近', '熔化一莫耳冰所需熱量。');
    add('ph-water-fusion-mass', 'phase', 'common', '水的質量熔化熱', '333', 'J·g⁻¹',
        ['333', '2257', '4.18', '40.7'], '0 °C附近', '與6.01 kJ/mol互相換算。');
    add('ph-water-vap-mol', 'phase', 'common', '水在100 °C的莫耳汽化熱', '40.7', 'kJ·mol⁻¹',
        ['40.7', '6.01', '44.0', '2257'], '100 °C、1 atm', '沸點汽化熱。');
    add('ph-water-vap-mass', 'phase', 'common', '水在100 °C的質量汽化熱', '2257', 'J·g⁻¹',
        ['2257', '333', '4.18', '40.7'], '100 °C、1 atm', '與40.7 kJ/mol互相換算。');
    add('ph-water-cp', 'phase', 'common', '液態水的比熱', '4.18', 'J·g⁻¹·K⁻¹',
        ['4.18', '2.09', '2.01', '333'], '室溫附近', '常用於q=mcΔT。');
    add('ph-water-density', 'phase', 'common', '水的密度', '1.00', 'g·mL⁻¹',
        ['1.00', '0.100', '4.18', '18.0'], '室溫附近，採高中常用近似值', '近似換算mL與g。');
    phase('ph-ice-cp', '冰的比熱', '2.09', 'J·g⁻¹·K⁻¹', ['2.09', '4.18', '2.01', '333'], '0 °C附近', '深度相變題會用到。', 'deep');
    phase('ph-steam-cp', '水蒸氣的比熱', '2.01', 'J·g⁻¹·K⁻¹', ['2.01', '2.09', '4.18', '2257'], '100 °C附近', '深度相變題會用到。', 'deep');
    phase('ph-water-vap25', '水在25 °C的莫耳汽化熱', '44.0', 'kJ·mol⁻¹', ['44.0', '40.7', '6.01', '2257'], '25 °C附近', '汽化熱會隨溫度改變。', 'deep');
    phase('ph-triple-t', '水的三相點溫度', '273.16', 'K', ['273.16', '273.15', '373.15', '647.10'], '三相點', '固、液、氣三相共存。', 'deep');
    phase('ph-triple-p', '水的三相點壓力', '611', 'Pa', ['611', '101325', '2206000', '0.0061'], '三相點', '約611 Pa。', 'deep');
    phase('ph-critical-t', '水的臨界溫度', '647', 'K', ['647', '373', '273', '400'], '臨界點', '高於此溫度無法只靠加壓液化。', 'deep');
    phase('ph-critical-p', '水的臨界壓力', '22.06', 'MPa', ['22.06', '0.611', '101.325', '220.6'], '臨界點', '約22.06 MPa。', 'deep');
    phase('ph-benzene-mp', '苯的熔點', '5.5', '°C', ['5.5', '80.1', '16.6', '−5.5'], '1 atm', '深度物性辨識。', 'deep');
    phase('ph-benzene-bp', '苯的正常沸點', '80.1', '°C', ['80.1', '78.4', '56.1', '100'], '1 atm', '深度物性辨識。', 'deep');
    phase('ph-naphthalene-mp', '萘的熔點', '80.2', '°C', ['80.2', '5.5', '113.7', '218'], '1 atm', '常見有機固體物性。', 'deep');
    phase('ph-nacl-mp', '氯化鈉的熔點', '801', '°C', ['801', '100', '444.7', '1465'], '1 atm', '離子晶體物性。', 'deep');
    phase('ph-sulfur-mp', '硫的熔點', '115', '°C', ['115', '113.7', '80.2', '444.7'], '1 atm', '常見非金屬物性。', 'deep');

    // 常用數據沿用光譜與物性原資料，並新增溶液依數性質與生理情境。
    add('cd-balmer-beta', 'commonData', 'common', '巴耳末系第二條波長', '486.1', 'nm', ['486.1','656.3','434.0','410.2'], 'n=4→2', 'Hβ，可見藍綠光。', { semanticGroup: 'commonData:hydrogen-line-wavelength' });
    add('cd-balmer-gamma', 'commonData', 'common', '巴耳末系第三條波長', '434.0', 'nm', ['434.0','486.1','656.3','410.2'], 'n=5→2', 'Hγ，可見光。', { semanticGroup: 'commonData:hydrogen-line-wavelength' });
    add('cd-balmer-delta', 'commonData', 'common', '巴耳末系第四條波長', '410.2', 'nm', ['410.2','434.0','486.1','656.3'], 'n=6→2', 'Hδ，可見紫光。', { semanticGroup: 'commonData:hydrogen-line-wavelength' });
    add('cd-vapor-25', 'commonData', 'common', '純水在25 °C的飽和蒸氣壓', '3.17', 'kPa', ['3.17','2.34','5.62','12.3'], '純水、25 °C', '約23.8 mmHg；題目固定以kPa表示。', { semanticGroup: 'commonData:vapor-kpa' });
    add('cd-vapor-20', 'commonData', 'common', '純水在20 °C的飽和蒸氣壓', '2.34', 'kPa', ['2.34','3.17','5.62','12.3'], '純水、20 °C', '水的蒸氣壓會隨溫度上升而增加。', { semanticGroup: 'commonData:vapor-kpa' });
    add('cd-vapor-35', 'commonData', 'common', '純水在35 °C的飽和蒸氣壓', '5.62', 'kPa', ['5.62','2.34','3.17','12.3'], '純水、35 °C', '水的蒸氣壓會隨溫度上升而增加。', { semanticGroup: 'commonData:vapor-kpa' });
    add('cd-vapor-50', 'commonData', 'common', '純水在50 °C的飽和蒸氣壓', '12.3', 'kPa', ['12.3','5.62','3.17','2.34'], '純水、50 °C', '水的蒸氣壓會隨溫度上升而增加。', { semanticGroup: 'commonData:vapor-kpa' });
    add('cd-kf-water', 'commonData', 'common', '水的凝固點下降常數 Kf', '1.86', '°C·kg·mol⁻¹', ['1.86','0.512','5.12','2.53'], '溶劑為水', 'ΔTf=Kf·m；不含溶質粒子因子。', { semanticGroup: 'commonData:colligative-constants' });
    add('cd-kb-water', 'commonData', 'common', '水的沸點上升常數 Kb', '0.512', '°C·kg·mol⁻¹', ['0.512','1.86','5.12','2.53'], '溶劑為水', 'ΔTb=Kb·m；不含溶質粒子因子。', { semanticGroup: 'commonData:colligative-constants' });
    add('cd-kf-benzene', 'commonData', 'common', '苯的凝固點下降常數 Kf', '5.12', '°C·kg·mol⁻¹', ['5.12','1.86','2.53','0.512'], '溶劑為苯', 'ΔTf=Kf·m；不含溶質粒子因子。', { semanticGroup: 'commonData:colligative-constants' });
    add('cd-kb-benzene', 'commonData', 'common', '苯的沸點上升常數 Kb', '2.53', '°C·kg·mol⁻¹', ['2.53','0.512','5.12','1.86'], '溶劑為苯', 'ΔTb=Kb·m；不含溶質粒子因子。', { semanticGroup: 'commonData:colligative-constants' });
    add('cd-blood-osmotic', 'commonData', 'common', '血液平均滲透壓', '7.7', 'atm', ['7.7','2.54','5.09','7.63'], '人體、37 °C附近；高中課堂近似值', '生理情境近似數據，非所有實測條件通用。', { semanticGroup: 'commonData:osmotic-atm' });
    add('cd-glucose-01-osmotic', 'commonData', 'common', '0.10 mol/L葡萄糖水溶液的滲透壓', '2.54', 'atm', ['2.54','5.09','7.63','7.7'], '理想稀溶液、37 °C 取 310 K；葡萄糖不解離', '依Π=MRT估算，R=0.08206 L·atm·mol⁻¹·K⁻¹。', { semanticGroup: 'commonData:osmotic-atm' });
    add('cd-glucose-02-osmotic', 'commonData', 'common', '0.20 mol/L葡萄糖水溶液的滲透壓', '5.09', 'atm', ['5.09','2.54','7.63','7.7'], '理想稀溶液、37 °C 取 310 K；葡萄糖不解離', '依Π=MRT估算，R=0.08206 L·atm·mol⁻¹·K⁻¹。', { semanticGroup: 'commonData:osmotic-atm' });
    add('cd-glucose-03-osmotic', 'commonData', 'common', '0.30 mol/L葡萄糖水溶液的滲透壓', '7.63', 'atm', ['7.63','5.09','2.54','7.7'], '理想稀溶液、37 °C 取 310 K；葡萄糖不解離', '依Π=MRT估算，R=0.08206 L·atm·mol⁻¹·K⁻¹。', { semanticGroup: 'commonData:osmotic-atm' });
    add('cd-saline', 'commonData', 'common', '0.9%生理食鹽水的NaCl含量', '0.9', 'g/100 mL', ['0.9','0.45','3.0','5.0'], '質量／體積百分濃度', '每100 mL溶液含0.9 g NaCl。', { semanticGroup: 'commonData:saline-percent' });
    add('cd-saline-half', 'commonData', 'common', '0.45%半張生理食鹽水的NaCl含量', '0.45', 'g/100 mL', ['0.45','0.9','3.0','5.0'], '質量／體積百分濃度', '每100 mL溶液含0.45 g NaCl。', { semanticGroup: 'commonData:saline-percent' });
    add('cd-saline-3', 'commonData', 'common', '3.0%高張食鹽水的NaCl含量', '3.0', 'g/100 mL', ['3.0','0.9','0.45','5.0'], '質量／體積百分濃度', '每100 mL溶液含3.0 g NaCl。', { semanticGroup: 'commonData:saline-percent' });
    add('cd-saline-5', 'commonData', 'common', '5.0%食鹽水的NaCl含量', '5.0', 'g/100 mL', ['5.0','3.0','0.9','0.45'], '質量／體積百分濃度', '每100 mL溶液含5.0 g NaCl。', { semanticGroup: 'commonData:saline-percent' });
    add('cd-vapor-deep', 'commonData', 'deep', '水在25 °C的飽和蒸氣壓', '23.8', 'mmHg', ['23.8','17.5','42.2','92.5'], '純水、25 °C', '與3.17 kPa為同一數值，深度題固定使用mmHg。', { semanticGroup: 'commonData:vapor-mmhg' });
    add('cd-vapor-20-deep', 'commonData', 'deep', '水在20 °C的飽和蒸氣壓', '17.5', 'mmHg', ['17.5','23.8','42.2','92.5'], '純水、20 °C', '水的蒸氣壓會隨溫度上升而增加。', { semanticGroup: 'commonData:vapor-mmhg' });
    add('cd-vapor-35-deep', 'commonData', 'deep', '水在35 °C的飽和蒸氣壓', '42.2', 'mmHg', ['42.2','17.5','23.8','92.5'], '純水、35 °C', '水的蒸氣壓會隨溫度上升而增加。', { semanticGroup: 'commonData:vapor-mmhg' });
    add('cd-vapor-50-deep', 'commonData', 'deep', '水在50 °C的飽和蒸氣壓', '92.5', 'mmHg', ['92.5','42.2','23.8','17.5'], '純水、50 °C', '水的蒸氣壓會隨溫度上升而增加。', { semanticGroup: 'commonData:vapor-mmhg' });
    custom('cd-osmotic-deep','commonData','deep','理想稀溶液以溶質配製濃度 M 與有效粒子因子 i 計算滲透壓，何式正確？','Π=iMRT',['Π=iMRT','Π=MRT/i','Π=iRT/M','Π=RT/(iM)'],'T 用絕對溫度，i 為有效粒子數因子。');
    add('cd-water-kf-deep', 'commonData', 'deep', '水的凝固點下降常數', '1.86', '°C·kg·mol⁻¹', ['1.86','0.512','5.12','2.53'], '溶劑為水；稀溶液', '凝固點下降與重量莫耳濃度成正比。', { semanticGroup: 'commonData:colligative-deep' });
    add('cd-water-kb-deep', 'commonData', 'deep', '水的沸點上升常數', '0.512', '°C·kg·mol⁻¹', ['0.512','1.86','5.12','2.53'], '溶劑為水；稀溶液', '沸點上升與重量莫耳濃度成正比。', { semanticGroup: 'commonData:colligative-deep' });
    add('cd-benzene-kf-deep', 'commonData', 'deep', '苯的凝固點下降常數', '5.12', '°C·kg·mol⁻¹', ['5.12','1.86','2.53','0.512'], '溶劑為苯；稀溶液', '凝固點下降與重量莫耳濃度成正比。', { semanticGroup: 'commonData:colligative-deep' });
    add('cd-benzene-kb-deep', 'commonData', 'deep', '苯的沸點上升常數', '2.53', '°C·kg·mol⁻¹', ['2.53','0.512','5.12','1.86'], '溶劑為苯；稀溶液', '沸點上升與重量莫耳濃度成正比。', { semanticGroup: 'commonData:colligative-deep' });
    add('cd-blood-osmotic-deep', 'commonData', 'deep', '血液平均滲透壓', '7.7', 'atm', ['7.7','2.54','5.09','3.82'], '人體、37 °C附近；高中課堂近似值', '生理情境近似數據，非所有實測條件通用。', { semanticGroup: 'commonData:osmotic-deep' });
    add('cd-glucose-01-osmotic-deep', 'commonData', 'deep', '0.10 mol/L葡萄糖水溶液的滲透壓', '2.54', 'atm', ['2.54','5.09','7.7','3.82'], '理想稀溶液、37 °C 取 310 K；葡萄糖不解離', '依Π=MRT估算，R=0.08206 L·atm·mol⁻¹·K⁻¹。', { semanticGroup: 'commonData:osmotic-deep' });
    add('cd-glucose-02-osmotic-deep', 'commonData', 'deep', '0.20 mol/L葡萄糖水溶液的滲透壓', '5.09', 'atm', ['5.09','2.54','7.7','3.82'], '理想稀溶液、37 °C 取 310 K；葡萄糖不解離', '依Π=MRT估算，R=0.08206 L·atm·mol⁻¹·K⁻¹。', { semanticGroup: 'commonData:osmotic-deep' });
    add('cd-cacl2-osmotic-deep', 'commonData', 'deep', '0.05 mol/L氯化鈣理想溶液的滲透壓', '3.82', 'atm', ['3.82','2.54','5.09','7.7'], '理想稀溶液、37 °C 取 310 K；CaCl₂完全解離，i=3', '依Π=iMRT估算，R=0.08206 L·atm·mol⁻¹·K⁻¹。', { semanticGroup: 'commonData:osmotic-deep' });

    // 4. 單位與量綱 ---------------------------------------------------------
    const unit = (id, tier, title, answer, options, note, extra = {}) => add(id, 'units', tier, title, answer, '', options, '', note, {
        kind: 'unit', modes: ['unit', 'unit-context'], unitOptions: options, ...extra
    });
    unit('u-specific-heat', 'common', '比熱的常用單位', 'J·g⁻¹·K⁻¹', ['J·g⁻¹·K⁻¹', 'J·mol⁻¹·K⁻¹', 'kJ·mol⁻¹', 'mol·L⁻¹'], 'q=mcΔT中的c。');
    unit('u-molar-heat', 'common', '莫耳熱容量的常用單位', 'J·mol⁻¹·K⁻¹', ['J·mol⁻¹·K⁻¹', 'J·g⁻¹·K⁻¹', 'kJ·mol⁻¹', 'mol·kg⁻¹'], '以一莫耳物質為基準。');
    unit('u-enthalpy', 'common', '莫耳反應熱的常用單位', 'kJ·mol⁻¹', ['kJ·mol⁻¹', 'J·g⁻¹·K⁻¹', 'mol·L⁻¹', 'J·mol⁻¹·K⁻¹'], '反應熱常以每莫耳反應表示。');
    unit('u-molarity', 'common', '莫耳濃度的常用單位', 'mol·L⁻¹', ['mol·L⁻¹', 'mol·kg⁻¹', 'g·mL⁻¹', 'L·mol⁻¹'], '溶質莫耳數除以溶液體積。');
    unit('u-molality', 'common', '重量莫耳濃度的常用單位', 'mol·kg⁻¹', ['mol·kg⁻¹', 'mol·L⁻¹', 'g·mL⁻¹', 'kg·mol⁻¹'], '溶質莫耳數除以溶劑質量。');
    unit('u-density', 'common', '密度的常用化學單位', 'g·mL⁻¹', ['g·mL⁻¹', 'mol·L⁻¹', 'J·g⁻¹·K⁻¹', 'g·mol⁻¹'], '也常見kg·L⁻¹。');
    unit('u-rate', 'common', '溶液反應速率的常用單位', 'mol·L⁻¹·s⁻¹', ['mol·L⁻¹·s⁻¹', 'mol·kg⁻¹', 'L·mol⁻¹·s⁻¹', 'kJ·mol⁻¹'], '濃度變化除以時間。');
    unit('u-cal-j', 'common', '卡與焦耳的換算', '1 cal=4.184 J', ['1 cal=4.184 J', '1 cal=0.4184 J', '1 cal=41.84 J', '1 cal=101.325 J'], 'cal與J都是能量單位；熱化學中使用1 cal=4.184 J。', { semanticGroup: 'units:energy-conversion' });
    unit('u-kpal', 'common', '壓力、體積與能量的換算', '1 kPa·L=1 J', ['1 kPa·L=1 J', '1 kPa·L=0.001 J', '1 kPa·L=101.325 J', '1 kPa·L=1 cal'], '由Pa·m³=J得到。');
    unit('u-latm', 'common', 'L·atm與焦耳的換算', '1 L·atm=101.325 J', ['1 L·atm=101.325 J', '1 L·atm=1 J', '1 L·atm=760 J', '1 L·atm=4.184 J'], '理想氣體與熱力學常見換算。');
    unit('u-pa', 'common', '帕斯卡的等效單位', 'N·m⁻²', ['N·m⁻²', 'J·s⁻¹', 'C·s⁻¹', 'J·C⁻¹'], 'Pa=N/m²。');
    unit('u-coulomb', 'common', '庫侖的基本單位', 'A·s', ['A·s', 'J·C⁻¹', 'N·m⁻²', 'J·s⁻¹'], 'C=A·s。');
    unit('u-watt', 'common', '瓦特的基本關係', 'J·s⁻¹', ['J·s⁻¹', 'N·m⁻²', 'C·s⁻¹', 'J·C⁻¹'], 'W=J/s。');
    unit('u-volt', 'common', '伏特的基本關係', 'J·C⁻¹', ['J·C⁻¹', 'J·s⁻¹', 'A·s', 'N·m⁻²'], 'V=J/C。');
    unit('u-ev', 'deep', '電子伏特的能量換算', '1.602×10⁻¹⁹ J', ['1.602×10⁻¹⁹ J', '9.6485×10⁴ J', '1.602×10⁻¹⁹ C', '6.626×10⁻³⁴ J'], '一個電子伏特是單一基本電荷通過1 V的能量。');
    unit('u-ev-mol', 'deep', '電子伏特與莫耳能量的換算', '1 eV/粒子≈96.485 kJ·mol⁻¹', ['1 eV/粒子≈96.485 kJ·mol⁻¹', '1 eV/粒子≈9.6485 kJ·mol⁻¹', '1 eV/粒子≈1.602 kJ·mol⁻¹', '1 eV/粒子≈1312 kJ·mol⁻¹'], '用亞佛加厥常數換算。');
    unit('u-angstrom', 'deep', '埃的長度換算', '1 Å=10⁻¹⁰ m', ['1 Å=10⁻¹⁰ m', '1 Å=10⁻⁹ m', '1 Å=10⁻¹² m', '1 Å=10⁻⁸ m'], '原子與鍵長常見單位。');
    unit('u-nm-a', 'deep', '奈米與埃的換算', '1 nm=10 Å', ['1 nm=10 Å', '1 nm=100 Å', '1 nm=0.1 Å', '1 nm=10⁻¹⁰ Å'], '光譜波長與原子尺度常見換算。');
    unit('u-wavenumber', 'deep', '光譜波數的常用單位', 'cm⁻¹', ['cm⁻¹', 'nm⁻¹', 's⁻¹', 'J·mol⁻¹'], '紅外光譜常以波數表示。');
    unit('u-dipole', 'deep', '偶極矩的常用非SI單位', 'D（Debye）', ['D（Debye）', 'Pa', 'Wb', 'mol·L⁻¹'], '分子極性常見單位。');
    unit('u-capacitance', 'deep', '電容的SI單位', 'F（farad）', ['F（farad）', 'C·mol⁻¹', 'S（siemens）', 'Ω（ohm）'], 'F=C/V，與法拉第常數的符號需辨析。');
    unit('u-conductance', 'deep', '電導的SI單位', 'S（siemens）', ['S（siemens）', 'F（farad）', 'Ω（ohm）', 'V（volt）'], 'S=Ω⁻¹。');
    unit('u-hc', 'deep', '光子常數hc的常用形式', '1240 eV·nm', ['1240 eV·nm', '96.485 kJ·mol⁻¹', '8.314 L·kPa·mol⁻¹·K⁻¹', '22.4 L·mol⁻¹'], '方便由波長直接估算光子能量。');
    unit('u-molar-volume', 'deep', '氣體莫耳體積的單位', 'L·mol⁻¹', ['L·mol⁻¹', 'mol·L⁻¹', 'L·atm', 'L·kPa·mol⁻¹·K⁻¹'], '理想氣體題常以每莫耳體積表示。');
    unit('u-charge-mass', 'deep', '荷質比的單位', 'C·kg⁻¹', ['C·kg⁻¹', 'C·mol⁻¹', 'kg·C⁻¹', 'J·C⁻¹'], '電荷除以質量的量綱。');

    // 5. 酸鹼常數 -----------------------------------------------------------
    const acid = (id, tier, title, value, opts, note) => add(id, 'acidBase', tier, title, value, '', opts, '25 °C附近', note, {
        modes: ['value', 'meaning'], unitOptions: ['Ka', 'Kb', 'pKa', 'pKb']
    });
    acid('a-kw', 'common', '水的離子積 Kw', '1.0×10⁻¹⁴', ['1.0×10⁻¹⁴', '1.0×10⁻⁷', '1.0×10⁻¹⁰', '1.0×10⁻²'], '25 °C時。');
    acid('a-acetic-ka', 'common', '醋酸的 Ka', '1.8×10⁻⁵', ['1.8×10⁻⁵', '5.6×10⁻¹⁰', '6.8×10⁻⁴', '1.8×10⁻⁴'], '弱酸常用基準。');
    acid('a-ammonia-kb', 'common', '氨的 Kb', '1.8×10⁻⁵', ['1.8×10⁻⁵', '5.6×10⁻¹⁰', '1.8×10⁻⁴', '6.8×10⁻⁴'], '弱鹼常用基準。');
    acid('a-ammonium-ka', 'common', '銨根的 Ka', '5.6×10⁻¹⁰', ['5.6×10⁻¹⁰', '1.8×10⁻⁵', '1.0×10⁻¹⁴', '5.6×10⁻⁵'], '與氨的Kb互為共軛關係。');
    acid('a-hf-ka', 'common', '氫氟酸的 Ka', '6.8×10⁻⁴', ['6.8×10⁻⁴', '1.8×10⁻⁵', '4.3×10⁻⁷', '5.0×10⁻¹⁰'], '弱酸但比醋酸強。');
    acid('a-hcn-ka', 'common', '氫氰酸的 Ka', '5.0×10⁻¹⁰', ['5.0×10⁻¹⁰', '5.6×10⁻¹⁰', '6.8×10⁻⁴', '4.3×10⁻⁷'], '弱酸數值辨析。');
    acid('a-hclo-ka', 'common', '次氯酸的 Ka', '3.0×10⁻⁸', ['3.0×10⁻⁸', '3.0×10⁻⁴', '1.8×10⁻⁵', '5.0×10⁻¹⁰'], '含氧酸常用弱酸。');
    acid('a-carbonic-1', 'common', '碳酸第一階 Ka', '4.3×10⁻⁷', ['4.3×10⁻⁷', '4.7×10⁻¹¹', '7.1×10⁻³', '6.3×10⁻⁸'], '碳酸的第一階解離。');
    acid('a-carbonic-2', 'common', '碳酸第二階 Ka', '4.7×10⁻¹¹', ['4.7×10⁻¹¹', '4.3×10⁻⁷', '4.2×10⁻¹³', '5.0×10⁻¹⁰'], '碳酸的第二階解離。');
    acid('a-phosphoric-1', 'common', '磷酸第一階 Ka', '7.1×10⁻³', ['7.1×10⁻³', '6.3×10⁻⁸', '4.2×10⁻¹³', '4.3×10⁻⁷'], '磷酸第一階解離。');
    acid('a-phosphoric-2', 'common', '磷酸第二階 Ka', '6.3×10⁻⁸', ['6.3×10⁻⁸', '7.1×10⁻³', '4.2×10⁻¹³', '4.7×10⁻¹¹'], '磷酸第二階解離。');
    acid('a-phosphoric-3', 'common', '磷酸第三階 Ka', '4.2×10⁻¹³', ['4.2×10⁻¹³', '6.3×10⁻⁸', '7.1×10⁻³', '5.0×10⁻¹⁰'], '磷酸第三階解離。');
    custom('a-kakb', 'acidBase', 'common', '對共軛酸鹼對而言，下列哪個關係正確？', 'KₐKᵦ=K𝑤',
        ['KₐKᵦ=K𝑤', 'Kₐ+Kᵦ=K𝑤', 'Kₐ/Kᵦ=K𝑤', 'KₐKᵦ=1/K𝑤'], '共軛常數與 Kw 需取相同溫度。');
    acid('a-formic-ka', 'deep', '甲酸的 Ka', '1.8×10⁻⁴', ['1.8×10⁻⁴', '1.8×10⁻⁵', '6.3×10⁻⁵', '1.3×10⁻⁵'], '比醋酸強一個數量級。');
    acid('a-propionic-ka', 'deep', '丙酸的 Ka', '1.3×10⁻⁵', ['1.3×10⁻⁵', '1.8×10⁻⁴', '6.3×10⁻⁵', '4.0×10⁻⁴'], '羧酸強度比較。');
    acid('a-benzoic-ka', 'deep', '苯甲酸的 Ka', '6.3×10⁻⁵', ['6.3×10⁻⁵', '1.8×10⁻⁴', '1.3×10⁻⁵', '1.0×10⁻¹⁰'], '芳香族弱酸基準。');
    acid('a-nitrous-ka', 'deep', '亞硝酸的 Ka', '4.0×10⁻⁴', ['4.0×10⁻⁴', '3.0×10⁻⁸', '6.3×10⁻⁵', '4.2×10⁻¹³'], '含氧酸強度比較。');
    acid('a-oxalic-1', 'deep', '草酸第一階 Ka', '5.9×10⁻²', ['5.9×10⁻²', '6.4×10⁻⁵', '7.4×10⁻⁴', '1.8×10⁻⁴'], '二元酸第一階解離。');
    acid('a-oxalic-2', 'deep', '草酸第二階 Ka', '6.4×10⁻⁵', ['6.4×10⁻⁵', '5.9×10⁻²', '6.3×10⁻⁵', '4.2×10⁻¹³'], '二元酸第二階解離。');
    acid('a-phenol-ka', 'deep', '苯酚的 Ka', '1.0×10⁻¹⁰', ['1.0×10⁻¹⁰', '6.3×10⁻⁵', '3.0×10⁻⁸', '1.8×10⁻⁵'], '弱酸強度辨析。');
    acid('a-h2o2-ka', 'deep', '過氧化氫的 Ka', '2.4×10⁻¹²', ['2.4×10⁻¹²', '2.4×10⁻⁷', '1.0×10⁻¹⁰', '4.7×10⁻¹¹'], '過氧化氫的酸性很弱。');
    acid('a-methylamine-kb', 'deep', '甲胺的 Kb', '4.4×10⁻⁴', ['4.4×10⁻⁴', '1.8×10⁻⁵', '1.7×10⁻⁹', '5.6×10⁻¹⁰'], '弱鹼數值比較。');
    acid('a-pyridine-kb', 'deep', '吡啶的 Kb', '1.7×10⁻⁹', ['1.7×10⁻⁹', '4.4×10⁻⁴', '1.8×10⁻⁵', '1.0×10⁻¹⁰'], '有機弱鹼數值。');

    // 6. 氫原子光譜 ---------------------------------------------------------
    const spectrum = (id, tier, title, value, unit, opts, condition, note) =>
        add(id, 'hydrogen', tier, title, value, unit, opts, condition, note, { modes: ['value', 'meaning'] });
    spectrum('h-c', 'common', '真空中光速', '2.998×10⁸', 'm·s⁻¹', ['2.998×10⁸', '3.00×10⁶', '6.626×10⁻³⁴', '1.097×10⁷'], '', '光子關係式中的c。');
    spectrum('h-planck', 'common', '普朗克常數', '6.626×10⁻³⁴', 'J·s', ['6.626×10⁻³⁴', '2.998×10⁸', '1.602×10⁻¹⁹', '1.097×10⁷'], '', 'E=hν。');
    spectrum('h-rydberg', 'common', '里德伯常數', '1.097×10⁷', 'm⁻¹', ['1.097×10⁷', '1.097×10⁵', '2.998×10⁸', '6.626×10⁻³⁴'], '', '氫原子光譜波長公式中的常數。');
    spectrum('h-ground-energy', 'common', '氫原子基態能量', '−13.6', 'eV', ['−13.6', '−3.40', '−1.51', '+13.6'], 'n=1', '波耳能階公式。');
    spectrum('h-n2-energy', 'common', '氫原子第二能階能量', '−3.40', 'eV', ['−3.40', '−13.6', '−1.51', '−0.850'], 'n=2', '波耳能階公式。');
    spectrum('h-n3-energy', 'common', '氫原子第三能階能量', '−1.51', 'eV', ['−1.51', '−3.40', '−13.6', '−0.850'], 'n=3', '波耳能階公式。');
    spectrum('h-n4-energy', 'common', '氫原子第四能階能量', '−0.850', 'eV', ['−0.850', '−1.51', '−3.40', '−13.6'], 'n=4', '波耳能階公式。');
    spectrum('h-ionization-ev', 'common', '單個氫原子的基態游離能', '13.6', 'eV·atom⁻¹', ['13.6', '10.2', '1.89', '3.40'], 'n=1→∞', '由基態移至游離狀態。');
    spectrum('h-ionization-mol', 'common', '氫原子的莫耳基態游離能', '1312', 'kJ·mol⁻¹', ['1312', '96.485', '10.2', '218'], 'n=1→∞', '13.6 eV/atom的莫耳形式。');
    spectrum('h-lyman-alpha-e', 'common', '來曼系第一條能量差', '10.2', 'eV', ['10.2', '1.89', '12.1', '3.40'], 'n=2→1', '紫外光。');
    spectrum('h-lyman-alpha-l', 'common', '來曼系第一條波長', '121.6', 'nm', ['121.6', '656.3', '486.1', '91.2'], 'n=2→1', '紫外光。');
    spectrum('h-lyman-alpha-f', 'common', '來曼系第一條頻率', '2.47×10¹⁵', 'Hz', ['2.47×10¹⁵', '4.57×10¹⁴', '2.47×10¹³', '1.10×10⁷'], 'n=2→1', '由E=hν得到。');
    spectrum('h-balmer-alpha-e', 'common', '巴耳末系第一條能量差', '1.89', 'eV', ['1.89', '10.2', '3.40', '0.661'], 'n=3→2', '可見光。');
    spectrum('h-balmer-alpha-l', 'common', '巴耳末系第一條波長', '656.3', 'nm', ['656.3', '121.6', '486.1', '1875'], 'n=3→2', 'Hα，可見紅光。');
    spectrum('h-balmer-alpha-f', 'common', '巴耳末系第一條頻率', '4.57×10¹⁴', 'Hz', ['4.57×10¹⁴', '2.47×10¹⁵', '4.57×10¹²', '1.10×10⁷'], 'n=3→2', '由E=hν得到。');
    custom('h-bohr-formula', 'hydrogen', 'common', '下列哪個是氫原子波耳能階的正確表示式？', 'Eₙ=−13.6/n² eV',
        ['Eₙ=−13.6/n² eV', 'Eₙ=−13.6n² eV', 'Eₙ=+13.6/n² eV', 'Eₙ=−13.6/n eV'], 'n越大，能量越接近0。');
    spectrum('h-lyman-limit', 'deep', '來曼系極限波長', '91.2', 'nm', ['91.2', '121.6', '364.6', '820.4'], 'n=∞→1', '氫原子系列極限。');
    spectrum('h-balmer-limit', 'deep', '巴耳末系極限波長', '364.6', 'nm', ['364.6', '91.2', '656.3', '1875'], 'n=∞→2', '氫原子系列極限。');
    spectrum('h-paschen-alpha', 'deep', '帕申系第一條波長', '1875', 'nm', ['1875', '656.3', '121.6', '486.1'], 'n=4→3', '紅外光。');
    spectrum('h-lyman-beta', 'deep', '來曼系第二條波長', '102.6', 'nm', ['102.6', '121.6', '97.3', '486.1'], 'n=3→1', '紫外光。');
    spectrum('h-balmer-beta', 'deep', '巴耳末系第二條波長', '486.1', 'nm', ['486.1', '656.3', '434.0', '364.6'], 'n=4→2', 'Hβ，可見藍綠光。');
    spectrum('h-balmer-gamma', 'deep', '巴耳末系第三條波長', '434.0', 'nm', ['434.0', '486.1', '410.2', '656.3'], 'n=5→2', 'Hγ，可見光。');
    spectrum('h-balmer-delta', 'deep', '巴耳末系第四條波長', '410.2', 'nm', ['410.2', '434.0', '486.1', '364.6'], 'n=6→2', 'Hδ，可見紫光。');
    spectrum('h-paschen-beta', 'deep', '帕申系第二條波長', '1282', 'nm', ['1282', '1875', '1094', '102.6'], 'n=5→3', '近紅外光。');
    spectrum('h-bohr-radius', 'deep', '波耳半徑', '5.29×10⁻¹¹', 'm', ['5.29×10⁻¹¹', '1.097×10⁷', '2.998×10⁸', '6.626×10⁻³⁴'], '氫原子基態', '原子尺度長度基準。');
    spectrum('h-hc', 'deep', '光子常數hc', '1.240×10³', 'eV·nm', ['1.240×10³', '96.485', '8.314', '22.4'], '', '常用近似為1240 eV·nm。');
    spectrum('h-rydberg-energy', 'deep', '里德伯能量', '13.6', 'eV', ['13.6', '1.89', '10.2', '27.2'], '氫原子', '等於基態游離能的近似值。');

    for(const f of facts) {
        if (f.id==='a-ammonia-kb') f.condition='25 °C 附近，求鹼的游離常數';
        if (f.id==='a-acetic-ka') f.condition='25 °C 附近，求酸的游離常數';
    }
    // 光譜與物性資料都建立後再納入常用數據，避免因宣告順序漏掉既有光譜項目。
    facts.filter(f => f.group === 'hydrogen' || f.group === 'phase').forEach(f => facts.push({...f, group:'commonData'}));
    facts.filter(f => f.group === 'commonData' && f.unit === 'nm' && /^h-(?:balmer|lyman|paschen)-/.test(f.id))
        .forEach(f => { f.semanticGroup = 'commonData:hydrogen-line-wavelength'; });

    // 單步計算使用的常數、公式與適用條件
    custom('unit-mmol','units','common','濃度用 mol/L、體積用 mL，兩者相乘的數值應配哪個單位？','mmol',['mmol','mol','μmol','mol/L'],'1 mol/L＝1 mmol/mL。');
    custom('unit-kg','units','common','將以 g 表示的質量換算成 kg，數值如何改變？','除以 1000',['除以 1000','乘以 1000','乘以 100','不變'],'1 kg＝1000 g。');
    custom('unit-area','units','deep','用 cm³ 除以 cm²，所得長度單位為何？','cm',['cm','mm','m','μm'],'同底數相除，指數相減。');
    custom('h-wave','hydrogen','common','真空中光子的波長 λ、頻率 ν 與光速 c 符合何式？','λν＝c',['λν＝c','λ/ν＝c','λ＝cν','ν＝cλ'],'波長與頻率成反比。');
    custom('h-photon','hydrogen','common','光子能量 E 與頻率 ν 有何關係？','E＝hν',['E＝hν','E＝h/ν','E＝ν/h','E＝hν²'],'h 是普朗克常數。');
    custom('h-lambda','hydrogen','deep','光子的真空波長 λ 以 nm 計，能量 E 以 eV 計，何式正確？','E ≈ 1240/λ',['E ≈ 1240/λ','E ≈ 1240λ','E ≈ λ/1240','E ≈ 1240/λ²'],'hc 約為 1240 eV·nm。');
    custom('h-gap','hydrogen','deep','氫原子在高、低兩能階之間躍遷，單一光子的能量為何？','高能階減低能階',['高能階減低能階','低能階減高能階','兩能階相加','兩能階相乘'],'吸收與放出的光子能量都取正值。');
    custom('gas-wet','gas','common','氣體以排水法收集，水蒸氣已飽和。要求乾氣壓力應從總壓扣掉哪一項？','同溫下水的飽和蒸氣壓',['同溫下水的飽和蒸氣壓','標準大氣壓','乾氣分壓','水的臨界壓力'],'總壓為各成分分壓的和。');
    custom('gas-kelvin','gas','deep','攝氏溫度 t 換算為絕對溫度 T 的精確數值關係為何？','T＝t＋273.15',['T＝t＋273.15','T＝t－273.15','T＝273.15t','T＝t/273.15'],'計算氣體溫度比時須用絕對溫度。');
    custom('phase-mean','phase','common','兩份水絕熱混合，何時可直接用兩個初溫的算術平均求末溫？','質量相同且視為等比熱，忽略容器吸熱',['質量相同且視為等比熱，忽略容器吸熱','只有初溫相差 10 °C','質量比為 2：1 且等比熱','只要容器密閉即可'],'兩份水熱容量相等，吸放熱量大小相同，且無相變。');
    custom('phase-constant','phase','deep','定壓下純物質在熔點持續吸熱且固液共存，溫度如何變化？','維持在熔點',['維持在熔點','持續上升','持續降低','先下降再上升'],'吸收的熱用於相變。');

    // 每列一組可雙向練習的概念配對；前十列常用，後十列深度。
    const labels = window.KNOWLEDGE_ENGINE.groupLabels;
    const rules = (group, label, tip, source) => {
        labels[group]=label;
        const pairs=source.trim().split('\n').map(line=>line.trim().split('|'));
        pairs.forEach(([name,formula],index)=>{
            const tier=index<10?'common':'deep';
            for(const reverse of [false,true]) {
                const given=reverse?formula:name, answer=reverse?name:formula;
                // 相同限制條件可同時滿足一般式與特例，互不作為干擾選項。
                const conflict=[4,5,9];
                const other=pairs.flatMap((p,i)=>{
                    if(i===index || (i<10)!==(index<10))return [];
                    if(group==='gasLaws' && index<10 && (i<=5||i===9) && (index<=5||index===9)
                        && (conflict.includes(index)||conflict.includes(i)))return [];
                    return [p[reverse?0:1]];
                });
                const id=group+'-'+index+'-'+Number(reverse);
                const question=reverse?'「'+given+'」對應下列哪個定義或條件？':'「'+given+'」應配對下列哪一項？';
                const note=name+' 對應 '+formula+'。'+tip;
                custom(id,group,tier,question,answer,[answer,...other],note);
                const f=facts.at(-1);
                f.direction=reverse?'meaning':'rule';
                f.explanation={basis:name,steps:formula,conclusion:tip};
            }
        });
    };
    rules('stoichRules','化學計量','先把各物質換成莫耳數，再用係數比。',`
質量 m 與莫耳質量 M 求莫耳數|n＝m/M
莫耳數 n 求粒子數|N＝nNₐ
平均原子量|各同位素質量乘豐度後加總
單一同位素的豐度|該同位素個數／總原子數
元素質量百分率|元素質量／化合物質量 × 100%
實驗式下標比|元素莫耳數的最簡整數比
分子式為實驗式的幾倍|分子量／實驗式量
水合物中的水合數|結晶水莫耳數／無水鹽莫耳數
化合物中某元素的原子莫耳數|化合物莫耳數 × 該元素下標
化學式單位|離子化合物的最簡組成單位
限制反應進行量的試劑|反應物 n／係數 最小者
理論產量|限量試劑完全反應時的最大產量
產率|實際產量／理論產量 × 100%
試樣純度|純物質質量／試樣質量 × 100%
過量試劑殘量|投料量－消耗量
水合物失水質量（只失去水）|加熱前質量－恆重後質量
反應消耗量之莫耳比|平衡反應式中反應物的係數比
非整數莫耳比化為整數比|所有項同乘適當整數後約分
結晶水質量百分率|水的質量／水合物質量 × 100%
連續兩步的總產率|兩步產率以小數相乘`);
    rules('gasLaws','氣體定律','氣體體積以絕對溫度及絕對壓力計算，R 的單位須一致。',`
定量氣體恆溫|P₁V₁＝P₂V₂
定量氣體恆壓|V₁/T₁＝V₂/T₂
定量氣體恆容|P₁/T₁＝P₂/T₂
同溫同壓比較兩份理想氣體的體積與莫耳數|V₁/n₁＝V₂/n₂
理想氣體狀態方程式|PV＝nRT
定量氣體綜合定律|P₁V₁/T₁＝P₂V₂/T₂
氣體定律的溫度單位|K
混合理想氣體總壓|各成分分壓之和
氣體莫耳分率|該氣體莫耳數／總莫耳數
定量氣體恆溫壓力加倍時的體積變化|體積變為一半
理想氣體密度|PM/RT
混合理想氣體的分壓|莫耳分率 × 總壓
排水集氣的乾氣壓力（已飽和）|濕氣總壓－水蒸氣壓
理想氣體莫耳質量|dRT/P
同溫氣體逸散速率比 r₁/r₂|√(M₂/M₁)
同溫同壓氣體的密度比 d₁/d₂|M₁/M₂
同溫下氣體分子的平均平動動能|各氣體皆相同
理想氣體莫耳體積|RT/P
同溫下的方均根速率|與莫耳質量平方根成反比
不反應氣體混合物的平均莫耳質量|各成分莫耳質量乘莫耳分率後加總`);
    rules('colligative','溶液與依數性質','m 以溶劑公斤數為分母，M 以溶液公升數為分母。',`
理想溶液中溶劑的分壓|溶劑莫耳分率 × 純溶劑蒸氣壓
理想二元溶液的相對蒸氣壓下降（溶質不揮發）|溶質莫耳分率
稀溶液沸點上升量|ΔTb＝iKb m
稀溶液凝固點下降量|ΔTf＝iKf m
稀溶液滲透壓|Π＝iMRT
重量莫耳濃度的分母|溶劑質量（kg）
莫耳濃度的分母|溶液體積（L）
溶液的新沸點|純溶劑沸點＋ΔTb
溶液的新凝固點|純溶劑凝固點－ΔTf
理想稀溶液中不解離也不聚合的溶質|i＝1
每式量解離為 ν 個粒子、解離度 α|i＝1＋(ν−1)α
NaCl 理想完全解離|i＝2
CaCl₂ 理想完全解離|i＝3
AlCl₃ 理想完全解離|i＝4
Al₂(SO₄)₃ 理想完全解離|i＝5
亨利定律（定溫稀溶液，不發生反應）|氣體溶解濃度與其分壓成正比
同溫下兩理想稀溶液等滲|i₁M₁＝i₂M₂
只容許溶劑通過的膜|半透膜
逆滲透所需的外加壓差|大於兩側的滲透壓差
由實測凝固點下降量求 i|ΔTf/(Kf m)`);
    rules('heatRules','熱化學','以系統為準，吸熱取正，放熱取負。',`
無相變的顯熱|q＝mcΔT
物體熱容量|C＝mc
溫度變化量|末溫－初溫
完全熔化吸收的熱|n × 莫耳熔化熱
完全汽化吸收的熱|n × 莫耳汽化熱
絕熱混合且無其他能量交換|各物體熱量代數和為零
比熱的常用單位|J/(g·K)
熱容量的常用單位|J/K
定壓放熱反應的焓變|ΔH＜0
定壓吸熱反應的焓變|ΔH＞0
赫斯定律|各步反應焓變相加
反應式反向的焓變|原焓變變號
反應式係數全部加倍的焓變|原焓變乘以 2
標準生成焓法求反應焓|生成物生成焓總和減反應物生成焓總和
氣相平均鍵能法估算反應焓|斷鍵所需能量減成鍵釋放能量
元素參考態的標準生成焓|定義為零
莫耳燃燒焓|1 mol 物質完全燃燒的焓變
標準莫耳生成焓|由參考態元素生成 1 mol 物質的標準焓變
汽化與凝結的莫耳焓變（同溫同壓）|大小相等，符號相反
熱化學方程式的係數|決定所列反應熱對應的物質量`);
    rules('rateRules','化學反應速率','比較初速時每次只改變一種反應物濃度。',`
A 的平均消耗速率|−Δ[A]/Δt
B 的平均生成速率|Δ[B]/Δt
aA → bB 的反應速率|A 消耗速率除以 a
aA → bB 中 B 生成速率與 A 消耗速率的比|b/a
濃度表示的速率單位|mol·L⁻¹·s⁻¹
速率式 k[A]ᵐ[B]ⁿ 中 A 的級數|m
速率式 k[A]ᵐ[B]ⁿ 的總級數|m＋n
零級反應濃度加倍|速率不變
一級反應濃度加倍|速率變為 2 倍
二級反應濃度加倍（單一反應物）|速率變為 4 倍
零級反應 k 的單位|M/s
一級反應 k 的單位|s⁻¹
二級反應 k 的單位|M⁻¹·s⁻¹
三級反應 k 的單位|M⁻²·s⁻¹
正反應活化能|過渡態能量減反應物能量
逆反應活化能|過渡態能量減生成物能量
由活化能求 ΔH|正反應活化能減逆反應活化能
單一反應物初速法求級數|濃度倍數的幾次方等於速率倍數
速率式 k[A]² 求 k|速率除以 [A]²
催化劑的作用|提供活化能較低的途徑`);
    rules('equilibriumRules','化學平衡','定溫下平衡常數固定，純固體與純液體不列入濃度式。',`
平衡常數 Kc 的濃度|平衡時的莫耳濃度
反應商 Q 的濃度|指定當下的莫耳濃度
Q＜K|淨反應朝生成物
Q＞K|淨反應朝反應物
Q＝K|正逆反應速率相等
平衡表的末量|初始量加帶符號的變化量
A ⇌ B 的 Kc|[B]/[A]
2A ⇌ B 的 Kc|[B]/[A]²
A ⇌ 2B 的 Kc|[B]²/[A]
A＋B ⇌ C 的 Kc|[C]/([A][B])
反應反向的新平衡常數|1/K
係數加倍的新平衡常數|K²
係數減半的新平衡常數|√K
兩反應相加的平衡常數|K₁K₂
反應一減反應二的平衡常數|K₁/K₂
理想氣體 Kp 與 Kc 的換算|Kp＝Kc(RT)^(Δn)
Δn 的計算|生成氣體係數和減反應氣體係數和
氣體總係數不變|Kp＝Kc
Kp 的代入量|各氣體的平衡分壓
平衡式中省略純固體的理由|其活性視為 1`);
    rules('titration','酸鹼定量','使用相同溫度的常數，稀溶液以濃度近似活性。',`
由 Ka 求 pKa|−log Ka
由 Kb 求 pKb|−log Kb
單質子弱酸的解離度|解離量／起始量
一元強酸與一元強鹼恰好中和|酸鹼的莫耳數相等
HA 的酸解離常數|[H₃O⁺][A⁻]/[HA]
B 的鹼解離常數|[BH⁺][OH⁻]/[B]
分析濃度 C 與解離度 α 求弱酸解離的濃度|Cα
當量點|加入量與待測物恰符反應係數比
滴定終點|觀察到指示劑變色等訊號的位置
酸鹼滴定取用的溶質莫耳數|莫耳濃度乘取用體積（L）
共軛酸鹼對的 Kb|Kw/Ka
共軛酸鹼對的 pKa 與 pKb 之和|pKw
弱酸及共軛鹼緩衝液的近似 pH|pKa＋log([A⁻]/[HA])
等濃度弱酸與共軛鹼緩衝液|pH 約為 pKa
弱鹼及共軛酸緩衝液的近似 pOH|pKb＋log([BH⁺]/[B])
酸性緩衝對中消耗外加強酸的粒子|A⁻
酸性緩衝對中消耗外加強鹼的粒子|HA
單質子弱酸忽略水的解離，以 α 表示 Ka|Cα²/(1−α)
25 °C 時由 pKa 求共軛鹼 pKb|14−pKa
二元酸完全中和一元強鹼的酸鹼莫耳比|1：2`);
    rules('solubilityRules','溶解平衡','先按鹽的化學式列出解離係數，再用離子濃度計算。',`
莫耳溶解度 s|每升飽和溶液中溶解的溶質莫耳數
AB 的溶度積式|[A⁺][B⁻]
AB₂ 的溶度積式|[A²⁺][B⁻]²
A₂B 的溶度積式|[A⁺]²[B²⁻]
AB 在純水中的 Ksp（無副反應）|s²
AB₂ 在純水中的 Ksp（無副反應）|4s³
離子積小於 Ksp|未飽和
離子積等於 Ksp|恰達飽和
離子積大於 Ksp|過飽和，熱力學上有沉澱傾向
混合後求離子積所用的濃度|混合稀釋後、反應前的濃度
AB 的 A⁺ 臨界濃度|Ksp/[B⁻]
AB₂ 的 A²⁺ 臨界濃度|Ksp/[B⁻]²
AB₂ 的 B⁻ 臨界濃度|√(Ksp/[A²⁺])
AB₃ 在純水中的 Ksp（無副反應）|27s⁴
A₂B₃ 在純水中的 Ksp（無副反應）|108s⁵
AB₂ 完全解離產生的 B⁻ 濃度|2s
AB₃ 完全解離產生的 B⁻ 濃度|3s
加入大量共同離子且無副反應|莫耳溶解度下降
沉澱質量|沉澱莫耳數乘莫耳質量
分離離子時優先開始沉澱者|所需沉澱劑臨界濃度較低者`);
    rules('electroRules','氧化還原與電化學定量','先由半反應確認每莫耳物質轉移的電子莫耳數 z。',`
電量|Q＝It
電子莫耳數|Q/F
1 mol 電子的電量大小|約 96500 C
電流的 SI 單位|A
電量的 SI 單位|C
法拉第常數的單位|C/mol
由電量及時間求電流|I＝Q/t
由電量及電流求時間|t＝Q/I
氧化與還原的電子守恆|失電子總數等於得電子總數
每莫耳金屬需 z mol 電子時的析出莫耳數|n(e⁻)/z
電流效率|實際產量／理論產量
均勻鍍層的厚度|鍍層體積／總鍍覆面積
鍍層體積|鍍層質量／密度
電解生成 1 mol H₂ 所需電子|2 mol
電解水生成 1 mol O₂ 所釋電子|4 mol
酸性高錳酸根還原成 Mn²⁺ 每莫耳需電子|5 mol
酸性重鉻酸根還原成 Cr³⁺ 每莫耳需電子|6 mol
氧化還原滴定當量點|氧化劑與還原劑的 n × z 相等
由電子量反推金屬陽離子價數|n(e⁻)/n(金屬)
等效率串聯電解析出質量比|各金屬 M/z 的比值`);
    rules('organicRules','有機化學定量','依指定反應及官能基計數，燃燒題假設完全燃燒。',`
鏈狀烷類|CₙH₂ₙ₊₂
鏈狀單烯類|CₙH₂ₙ
鏈狀單炔類|CₙH₂ₙ₋₂
飽和鏈狀一元醇|CₙH₂ₙ₊₂O
飽和鏈狀一元羧酸|CₙH₂ₙO₂
由 CO₂ 求碳的莫耳數|n(CO₂)
由 H₂O 求氫原子莫耳數|2n(H₂O)
一個碳碳雙鍵完全加氫|每莫耳雙鍵用 1 mol H₂
一個碳碳三鍵完全加氫|每莫耳三鍵用 2 mol H₂
單羧酸和一元醇生成酯與水的莫耳比|酯：水＝1：1
每莫耳 CₓHᵧ 完全燃燒耗氧莫耳數|x＋y/4
每莫耳 CₓHᵧO𝓏 完全燃燒耗氧莫耳數|x＋y/4−z/2
每莫耳 CₓHᵧ 完全燃燒生成水的莫耳數|y/2
每莫耳 CₓHᵧ 完全燃燒生成二氧化碳的莫耳數|x
只含碳氫氧試樣中的氧質量|試樣質量減去碳與氫的總質量
忽略端基時的數均聚合度|數均分子量／重複單元式量
加成均聚物重複單元的式量|與單體分子量相等
縮合聚合計算重複單元式量|須扣除生成的小分子質量
飽和鏈狀單醛或單酮的分子式|CₙH₂ₙO
烷類相鄰同系物的分子量差（C＝12，H＝1）|14`);
    // 教學取值沿用課堂近似值。source 是查考依據，衍生量另保留條件與算式。
    const references = {
        constants:'https://physics.nist.gov/cuu/Constants/',
        solutions:'https://openstax.org/books/chemistry-2e/pages/11-4-colligative-properties',
        acid:'https://openstax.org/books/chemistry-2e/pages/14-3-relative-strengths-of-acids-and-bases',
        equilibrium:'https://openstax.org/books/chemistry-2e/pages/15-summary',
        course:'https://guidelines.ms.cshs.tc.edu.tw/108/nature/content5Ca'
    };
    for(const f of facts) {
        const source = /^(p-|h-|g-r-)/.test(f.id)?'constants':
            ['colligative'].includes(f.group)||/^cd-(?:kf|kb|water|benzene|glucose|cacl2|osmotic)/.test(f.id)?'solutions':
            ['acidBase','titration'].includes(f.group)?'acid':
            f.group==='solubilityRules'?'equilibrium':'course';
        f.reference=references[source];
        f.source=f.direction?'依課程整理':f.id.startsWith('cd-glucose')||f.id.startsWith('cd-cacl2')?'依題示常數推算':'課堂題庫';
    }
    window.CHEM_KNOWLEDGE_CONSTANT_DATA = Object.freeze(facts);
})();
