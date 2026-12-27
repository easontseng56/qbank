// 校準新增章節採「概念資料 × 共用模板」；此檔不儲存完整題幹或固定選項。
window.CALIBRATION_EXTENSION_CATEGORIES = {
    concentration: {
        label:'濃度與溶解度', difficulty:9,
        subtypes:[
            {id:'expressions',label:'濃度表示、計算與換算',description:'公式、單位與各種濃度的正反向換算',required:true},
            {id:'influence',label:'濃度受哪些因素影響',description:'溫度、體積、加水與溶質變動',required:true},
            {id:'atomicStandard',label:'原子量標準改變',description:'莫耳質量縮放及濃度數值反向換算',required:true},
            {id:'dilution',label:'稀釋與配製',description:'原液、目標濃度、體積與加水量互求',required:true},
            {id:'mixing',label:'同溶質溶液混合',description:'混合濃度、用量與比例互求',required:true},
            {id:'changes',label:'蒸發、加水與增減溶質',description:'溶液質量與質量百分濃度變化',required:true},
            {id:'solubility',label:'溶解度與飽和溶液',description:'溶解度、水量與飽和溶液濃度互求',required:true},
            {id:'saturation',label:'飽和狀態與溫度變化',description:'飽和狀態、冷卻析晶及反向計算',required:true}
        ]
    },
    acidBase: {
        label: '酸鹼與鹽類', difficulty: 8,
        subtypes: [
            { id: 'strength', label: '常見強弱酸鹼', description: '比較等濃度溶液、解離程度與強弱排序；辨認題僅少量穿插', required: true },
            { id: 'conjugate', label: '共軛酸鹼對', description: '從質子轉移反應判角色、共軛粒子與電荷守恆', required: false },
            { id: 'salt', label: '離子水解與鹽類酸鹼性', description: '追蹤離子來源、水解方向與 Ka／Kb 對溶液酸鹼性的影響', required: true },
            { id: 'pH', label: 'pH 與中和計算', description: '互換 [H₃O⁺]、[OH⁻]、pH、pOH，計算過量中和與混合後 pH', required: true },
            { id: 'acidNature', label: '酸鹼性判斷與中性基準', description: '依 Kw／pKw 判斷中性點，交叉運用 [H⁺]、[OH⁻]、pH 與 pOH（含非 25°C）', required: true },
            { id: 'indicator', label: '指示劑與變色', description: '綜合多種指示劑觀察結果，推定 pH 範圍並排除不可能值', required: true }
        ]
    },
    mole: {
        label: '莫耳、溶液與氣體', difficulty: 9,
        subtypes: [
            { id: 'mole', label: '質量、莫耳與粒子數', description: '依莫耳質量及亞佛加厥常數進行正反向換算', required: true },
            { id: 'particles', label: '亞佛加厥常數與粒子數', description: '分子、原子與化學式單位的莫耳數正反向換算', required: false },
            { id: 'stoich', label: '反應係數與莫耳比', description: '由平衡反應式選取反應物或生成物配對計算', required: true },
            { id: 'solution', label: '濃度與稀釋', description: '莫耳濃度、溶質莫耳數與稀釋計算', required: true },
            { id: 'gas', label: '氣體體積關係', description: '明確溫壓條件下的莫耳體積與體積比', required: false },
            { id: 'solubility', label: '溶解度與結晶量', description: '依給定溶解度及溫度計算溶解或析出量', required: false }
        ]
    },
    thermo: {
        label: '熱化學、速率與平衡', difficulty: 10,
        subtypes: [
            { id: 'thermo', label: '熱化學與反應熱', description: '吸放熱符號、量熱關係與熱化學方程式', required: true },
            { id: 'rate', label: '反應速率與活化能', description: '速率級數、濃度倍數及催化前後的能障判讀', required: true },
            { id: 'equilibrium', label: '平衡常數與平衡移動', description: 'Kc 式、濃度／壓力／溫度變動與平衡方向', required: true }
        ]
    },
    organic: {
        label: '有機化學', difficulty: 11,
        subtypes: [
            { id: 'functional', label: '官能基與物質分類', description: '由名稱或結構辨認高中常見官能基', required: true },
            { id: 'name', label: '名稱、結構與簡單異構', description: '常見小分子名稱、分子式與結構特徵', required: true },
            { id: 'reaction', label: '常見反應與產物', description: '只在反應物與必要條件明確時判斷代表性產物', required: false },
            { id: 'polymer', label: '單體與聚合物', description: '辨認加成聚合的單體、重複單元與聚合物', required: false }
        ]
    },
    compare: {
        label: '化學性質比較', difficulty: 13,
        subtypes: [
            { id: 'periodicTrend', label: '週期趨勢比較', description: '比較原子半徑、電負度、游離能與金屬性，含正向與反向排序', required: true },
            { id: 'isoelectronicRadius', label: '等電子粒子半徑', description: '依質子數與電子數比較常見原子、離子半徑', required: true },
            { id: 'molecularProperties', label: '分子形狀、極性與分子間作用力', description: '由分子結構辨認形狀、極性與主要分子間作用力，並可反向判斷分子', required: true },
            { id: 'redoxStrength', label: '氧化力與還原力比較', description: '依金屬活動性與常見氧化還原序列比較氧化劑、還原劑', required: true },
            { id: 'acidStrengthTrend', label: '酸性強弱趨勢', description: '比較常見氫化物與含氧酸的酸性，從趨勢反推物質', required: true },
            { id: 'qualitativeIonTest', label: '離子檢驗與現象判斷', description: '依常見試劑、沉澱顏色與氣體現象辨認離子，並可由離子反推現象', required: true },
            { id: 'organicProperties', label: '有機物性質比較', description: '依碳鏈長度與分子間作用力，比較常見同系列物質的沸點趨勢', required: false }
        ]
    }
};

// 模板登錄表。模板 ID 由引擎執行，不為每筆概念資料撰寫專屬題目程式。
window.CALIBRATION_EXTENSION_TEMPLATES = {
    acidBase: {
        strength: ['equal-concentration-acid-base-comparison', 'weak-acid-equilibrium-ph', 'weak-base-equilibrium-ph', 'condition-to-strength-class'],
        conjugate: ['acid-to-conjugate-base-from-reactants', 'base-to-conjugate-acid-from-reactants'],
        salt: ['ion-origin-to-solution-ph', 'hydrolysis-to-major-ion', 'salt-water-reactive-ion'],
        pH: ['[H3O+]-to-pH-and-reverse', '[OH-]-to-[H3O+]-or-pH', 'pH-to-[OH-]', 'pOH-to-pH', 'strong-acid-base-mixture'],
        acidNature: ['[H+]-vs-sqrtKw', '[OH-]-vs-sqrtKw', 'pH-vs-pKw/2', 'pH-vs-Kw-derived-neutral-pH', 'pOH-vs-pKw/2', 'pH+pOH=pKw', 'ion-product-and-acidity'],
        indicator: ['two-indicator-interval-intersection']
    },
    mole: {
        mole: ['mass-to-moles', 'moles-to-mass'],
        particles: ['moles-to-particles', 'particles-to-moles'],
        stoich: ['coefficient-ratio', 'reactant-to-product', 'product-to-reactant'],
        solution: ['molarity', 'solute-moles', 'dilution-final-concentration', 'dilution-volume'],
        gas: ['molar-volume', 'gas-volume-ratio'],
        solubility: ['solubility-at-temperature', 'crystallization-amount']
    },
    thermo: {
        thermo: ['heat-sign', 'calorimetry-q', 'reverse-heat-sign'],
        rate: ['rate-law-factor', 'identify-order', 'catalyst-energy-effect'],
        equilibrium: ['kc-expression', 'concentration-shift', 'pressure-shift', 'temperature-shift']
    },
    organic: {
        functional: ['structure-to-functional-group', 'functional-group-to-family'],
        name: ['name-to-formula', 'formula-to-name', 'bond-type-classification'],
        reaction: ['conditioned-product', 'reaction-type'],
        polymer: ['monomer-to-polymer', 'polymer-to-monomer', 'repeat-unit']
    },
    compare: {
        periodicTrend: ['property-to-greatest-element', 'property-to-descending-order', 'pairwise-trend-reversal'],
        isoelectronicRadius: ['isoelectronic-to-largest-radius', 'isoelectronic-to-smallest-radius', 'species-to-radius-order'],
        molecularProperties: ['formula-to-shape-polarity-force', 'shape-polarity-force-to-formula'],
        redoxStrength: ['sequence-to-strongest-agent', 'agent-set-to-strength-order'],
        acidStrengthTrend: ['acid-family-to-strongest', 'acid-trend-to-order', 'order-to-acid-family'],
        qualitativeIonTest: ['ion-to-test-observation', 'test-observation-to-ion'],
        organicProperties: ['homologous-series-to-highest-boiling-point', 'boiling-point-order-to-series']
    }
};

// 概念資料：每筆保存化學事實、條件、誘答依據與詳解規則，不保存題目選項。
window.CALIBRATION_EXTENSION_DATA = {
    acidStrength: [
        { id:'acid-hcl', formula:'HCl', name:'氫氯酸', kind:'acid', strength:'strong', rule:'高中常見強酸在水中近乎完全解離。' },
        { id:'acid-hbr', formula:'HBr', name:'氫溴酸', kind:'acid', strength:'strong', rule:'高中常見強酸在水中近乎完全解離。' },
        { id:'acid-hi', formula:'HI', name:'氫碘酸', kind:'acid', strength:'strong', rule:'高中常見強酸在水中近乎完全解離。' },
        { id:'acid-hno3', formula:'HNO₃', name:'硝酸', kind:'acid', strength:'strong', rule:'硝酸是高中常見強酸。' },
        { id:'acid-hclo4', formula:'HClO₄', name:'過氯酸', kind:'acid', strength:'strong', rule:'過氯酸列為常見強酸；此題只考定性分類。' },
        { id:'acid-h2so4', formula:'H₂SO₄', name:'硫酸', kind:'acid', strength:'strong', rule:'硫酸第一階段解離視為完全解離；題目不延伸第二階段平衡。' },
        { id:'acid-hf', formula:'HF', name:'氫氟酸', kind:'acid', strength:'weak', rule:'HF 在水中只部分解離，屬弱酸。' },
        { id:'acid-acetic', formula:'CH₃COOH', name:'醋酸', kind:'acid', strength:'weak', Ka:1.8e-5, rule:'醋酸在水中只部分解離，屬弱酸。' },
        { id:'acid-sulfurous', formula:'H₂SO₃', name:'亞硫酸', kind:'acid', strength:'weak', Ka:1.5e-2, rule:'亞硫酸第一階段在水中部分解離；本題採用 Ka₁ 近似計算。' },
        { id:'acid-carbonic', formula:'H₂CO₃', name:'碳酸', kind:'acid', strength:'weak', rule:'碳酸在水中只部分解離，屬弱酸。' },
        { id:'acid-phosphoric', formula:'H₃PO₄', name:'磷酸', kind:'acid', strength:'weak', rule:'磷酸屬弱酸；多元解離不在此模板中計算。' },
        { id:'acid-nitrous', formula:'HNO₂', name:'亞硝酸', kind:'acid', strength:'weak', Ka:4.5e-4, rule:'亞硝酸在水中部分解離，屬弱酸。' },
        { id:'acid-hclo', formula:'HClO', name:'次氯酸', kind:'acid', strength:'weak', Ka:3.0e-8, rule:'次氯酸在水中部分解離，屬弱酸。' }
    ],
    baseStrength: [
        { id:'base-naoh', formula:'NaOH', name:'氫氧化鈉', strength:'strong', rule:'可溶性 IA 族氫氧化物屬常見強鹼。' },
        { id:'base-koh', formula:'KOH', name:'氫氧化鉀', strength:'strong', rule:'可溶性 IA 族氫氧化物屬常見強鹼。' },
        { id:'base-lioh', formula:'LiOH', name:'氫氧化鋰', strength:'strong', rule:'可溶性 IA 族氫氧化物屬常見強鹼。' },
        { id:'base-baoh', formula:'Ba(OH)₂', name:'氫氧化鋇', strength:'strong', rule:'氫氧化鋇為高中常見強鹼。' },
        { id:'base-caoh', formula:'Ca(OH)₂', name:'氫氧化鈣', strength:'strong', rule:'溶解部分解離出的氫氧根視為強鹼性來源。' },
        { id:'base-nh3', formula:'NH₃', name:'氨', strength:'weak', Kb:1.8e-5, rule:'氨與水建立平衡，僅部分生成 OH⁻，屬弱鹼。' },
        { id:'base-methylamine', formula:'CH₃NH₂', name:'甲胺', strength:'weak', Kb:4.4e-4, rule:'胺類可接受質子，但在水中通常只部分反應，屬弱鹼。' },
        { id:'base-pyridine', formula:'C₅H₅N', name:'吡啶', strength:'weak', Kb:1.7e-9, rule:'吡啶的氮原子可接受質子，在水中呈弱鹼性。' }
    ],
    conjugates: [
        { id:'conj-hcl', acid:'HCl', base:'Cl⁻', note:'失去一個質子形成共軛鹼。' },
        { id:'conj-hf', acid:'HF', base:'F⁻', note:'失去一個質子形成共軛鹼。' },
        { id:'conj-acetic', acid:'CH₃COOH', base:'CH₃COO⁻', note:'醋酸失去一個質子形成醋酸根。' },
        { id:'conj-sulfurous-1', acid:'H₂SO₃', base:'HSO₃⁻', note:'亞硫酸失去一個質子形成亞硫酸氫根。' },
        { id:'conj-sulfurous-2', acid:'HSO₃⁻', base:'SO₃²⁻', note:'亞硫酸氫根再失去一個質子形成亞硫酸根。' },
        { id:'conj-carbonic-1', acid:'H₂CO₃', base:'HCO₃⁻', note:'碳酸失去一個質子形成碳酸氫根。' },
        { id:'conj-carbonic-2', acid:'HCO₃⁻', base:'CO₃²⁻', note:'碳酸氫根再失去一個質子形成碳酸根。' },
        { id:'conj-phosphate-1', acid:'H₃PO₄', base:'H₂PO₄⁻', note:'磷酸失去一個質子形成磷酸二氫根。' },
        { id:'conj-phosphate-2', acid:'H₂PO₄⁻', base:'HPO₄²⁻', note:'磷酸二氫根失去一個質子形成磷酸氫根。' },
        { id:'conj-phosphate-3', acid:'HPO₄²⁻', base:'PO₄³⁻', note:'磷酸氫根失去一個質子形成磷酸根。' },
        { id:'conj-ammonium', acid:'NH₄⁺', base:'NH₃', note:'銨離子失去一個質子形成氨。' },
        { id:'conj-hydronium', acid:'H₃O⁺', base:'H₂O', note:'水合氫離子失去一個質子形成水。' },
        { id:'conj-water', acid:'H₂O', base:'OH⁻', note:'水失去一個質子形成氫氧根。' }
    ],
    salts: [
        { id:'salt-nh4cl', formula:'NH₄Cl', cation:'NH₄⁺', anion:'Cl⁻', behavior:'酸性', activeIon:'NH₄⁺', product:'H₃O⁺', rule:'NH₄⁺是弱鹼 NH₃ 的共軛酸，會與水作用；Cl⁻來自強酸，通常不水解。' },
        { id:'salt-nh4no3', formula:'NH₄NO₃', cation:'NH₄⁺', anion:'NO₃⁻', behavior:'酸性', activeIon:'NH₄⁺', product:'H₃O⁺', rule:'NH₄⁺水解增加 H₃O⁺；NO₃⁻來自強酸，通常不水解。' },
        { id:'salt-ch3coona', formula:'CH₃COONa', cation:'Na⁺', anion:'CH₃COO⁻', behavior:'鹼性', activeIon:'CH₃COO⁻', product:'OH⁻', rule:'CH₃COO⁻是弱酸的共軛鹼，與水作用可生成 OH⁻。' },
        { id:'salt-na2co3', formula:'Na₂CO₃', cation:'Na⁺', anion:'CO₃²⁻', behavior:'鹼性', activeIon:'CO₃²⁻', product:'OH⁻', rule:'CO₃²⁻是弱酸的共軛鹼，水解後溶液呈鹼性。' },
        { id:'salt-k2co3', formula:'K₂CO₃', cation:'K⁺', anion:'CO₃²⁻', behavior:'鹼性', activeIon:'CO₃²⁻', product:'OH⁻', rule:'K⁺來自強鹼、通常不水解；CO₃²⁻是弱酸的共軛鹼，水解後溶液呈鹼性。' },
        { id:'salt-naf', formula:'NaF', cation:'Na⁺', anion:'F⁻', behavior:'鹼性', activeIon:'F⁻', product:'OH⁻', rule:'F⁻是弱酸 HF 的共軛鹼，水解後溶液呈鹼性。' },
        { id:'salt-nacl', formula:'NaCl', cation:'Na⁺', anion:'Cl⁻', behavior:'中性', activeIon:'無', product:'無', rule:'Na⁺與 Cl⁻分別來自強鹼與強酸，常見高中近似下不顯著水解。' },
        { id:'salt-kno3', formula:'KNO₃', cation:'K⁺', anion:'NO₃⁻', behavior:'中性', activeIon:'無', product:'無', rule:'K⁺與 NO₃⁻分別來自強鹼與強酸，常見高中近似下不顯著水解。' },
        { id:'salt-nahco3', formula:'NaHCO₃', cation:'Na⁺', anion:'HCO₃⁻', behavior:'弱鹼性', activeIon:'HCO₃⁻', product:'OH⁻', rule:'HCO₃⁻為兩性粒子，但水溶液中鹼性作用略占優勢。' },
        { id:'salt-nahso4', formula:'NaHSO₄', cation:'Na⁺', anion:'HSO₄⁻', behavior:'酸性', activeIon:'HSO₄⁻', product:'H₃O⁺', rule:'HSO₄⁻仍可解離出 H⁺，水溶液呈酸性。' },
        { id:'salt-nh4acetate', formula:'NH₄CH₃COO', cation:'NH₄⁺', anion:'CH₃COO⁻', behavior:'中性', activeIon:'NH₄⁺、CH₃COO⁻', product:'無', Ka:5.6e-10, Kb:5.6e-10, rule:'NH₄⁺與 CH₃COO⁻都會水解；25 °C附近 Ka(NH₄⁺)≈Kb(CH₃COO⁻)，兩者影響近似抵銷，溶液近似中性。' }
    ],
    indicators: [
        { id:'indicator-litmus', name:'石蕊', acid:'紅色', neutral:'紫色', base:'藍色', range:'定性' },
        { id:'indicator-phenolphthalein', name:'酚酞', acid:'無色', neutral:'無色', base:'粉紅色', range:'約 pH 8.2 以下無色，約 pH 8.2–10.0 逐漸變粉紅，較高 pH 呈粉紅' },
        { id:'indicator-methyl-orange', name:'甲基橙', acid:'紅色', neutral:'黃色', base:'黃色', range:'約 pH 3.1 以下紅色，約 pH 3.1–4.4 橙色過渡，約 pH 4.4 以上黃色' },
        { id:'indicator-btb', name:'溴瑞香草酚藍（BTB）', acid:'黃色', neutral:'綠色', base:'藍色', range:'約 pH 6.0 以下黃色，約 pH 6.0–7.6 綠色過渡，約 pH 7.6 以上藍色' }
    ],
    neutralizations: [
        { id:'neut-hcl-naoh', acid:'HCl', acidName:'鹽酸', base:'NaOH', baseName:'氫氧化鈉', equation:'HCl＋NaOH→NaCl＋H₂O', salt:'NaCl', ratio:'1:1', condition:'完全中和' },
        { id:'neut-hno3-koh', acid:'HNO₃', acidName:'硝酸', base:'KOH', baseName:'氫氧化鉀', equation:'HNO₃＋KOH→KNO₃＋H₂O', salt:'KNO₃', ratio:'1:1', condition:'完全中和' },
        { id:'neut-h2so4-naoh', acid:'H₂SO₄', acidName:'硫酸', base:'NaOH', baseName:'氫氧化鈉', equation:'H₂SO₄＋2NaOH→Na₂SO₄＋2H₂O', salt:'Na₂SO₄', ratio:'1:2', condition:'完全中和' },
        { id:'neut-h2so4-koh', acid:'H₂SO₄', acidName:'硫酸', base:'KOH', baseName:'氫氧化鉀', equation:'H₂SO₄＋2KOH→K₂SO₄＋2H₂O', salt:'K₂SO₄', ratio:'1:2', condition:'完全中和' },
        { id:'neut-h3po4-naoh', acid:'H₃PO₄', acidName:'磷酸', base:'NaOH', baseName:'氫氧化鈉', equation:'H₃PO₄＋3NaOH→Na₃PO₄＋3H₂O', salt:'Na₃PO₄', ratio:'1:3', condition:'三個可解離質子皆完全中和' },
        { id:'neut-hcl-caoh', acid:'HCl', acidName:'鹽酸', base:'Ca(OH)₂', baseName:'氫氧化鈣', equation:'2HCl＋Ca(OH)₂→CaCl₂＋2H₂O', salt:'CaCl₂', ratio:'2:1', condition:'完全中和' },
        { id:'neut-hno3-baoh', acid:'HNO₃', acidName:'硝酸', base:'Ba(OH)₂', baseName:'氫氧化鋇', equation:'2HNO₃＋Ba(OH)₂→Ba(NO₃)₂＋2H₂O', salt:'Ba(NO₃)₂', ratio:'2:1', condition:'完全中和' }
    ],
    strongPH: [
        { id:'ph-hcl-1e3', formula:'HCl', concentration:0.001, pH:3, condition:'25 °C、強酸完全解離、單元酸' },
        { id:'ph-hno3-1e2', formula:'HNO₃', concentration:0.01, pH:2, condition:'25 °C、強酸完全解離、單元酸' },
        { id:'ph-naoh-1e3', formula:'NaOH', concentration:0.001, pH:11, condition:'25 °C、強鹼完全解離' },
        { id:'ph-koh-1e2', formula:'KOH', concentration:0.01, pH:12, condition:'25 °C、強鹼完全解離' }
    ],
    acidNatureConditions: [
        { id:'water-25c', temperature:25, kw:1.0e-14, kwText:'1.0×10⁻¹⁴', pKw:14, pKwText:'14.00' },
        { id:'water-50c', temperature:50, kw:5.5e-14, kwText:'5.5×10⁻¹⁴', pKw:-Math.log10(5.5e-14), pKwText:'13.26' }
    ],
    moleSpecies: [
        { id:'sp-water', formula:'H₂O', name:'水', molarMass:18, particle:'分子' },
        { id:'sp-carbon-dioxide', formula:'CO₂', name:'二氧化碳', molarMass:44, particle:'分子' },
        { id:'sp-oxygen', formula:'O₂', name:'氧氣', molarMass:32, particle:'分子' },
        { id:'sp-nitrogen', formula:'N₂', name:'氮氣', molarMass:28, particle:'分子' },
        { id:'sp-carbon-monoxide', formula:'CO', name:'一氧化碳', molarMass:28, particle:'分子' },
        { id:'sp-ammonia', formula:'NH₃', name:'氨', molarMass:17, particle:'分子' },
        { id:'sp-methane', formula:'CH₄', name:'甲烷', molarMass:16, particle:'分子' },
        { id:'sp-sodium-chloride', formula:'NaCl', name:'氯化鈉', molarMass:58.5, particle:'化學式單位' },
        { id:'sp-calcium-carbonate', formula:'CaCO₃', name:'碳酸鈣', molarMass:100, particle:'化學式單位' },
        { id:'sp-sodium-carbonate', formula:'Na₂CO₃', name:'碳酸鈉', molarMass:106, particle:'化學式單位' },
        { id:'sp-sulfuric-acid', formula:'H₂SO₄', name:'硫酸', molarMass:98, particle:'分子' },
        { id:'sp-hydrogen-chloride', formula:'HCl', name:'氯化氫', molarMass:36.5, particle:'分子' }
    ],
    stoichiometry: [
        { id:'rx-water', equation:'2H₂＋O₂→2H₂O', terms:[['H₂',2],['O₂',1],['H₂O',2]] },
        { id:'rx-ammonia', equation:'N₂＋3H₂→2NH₃', terms:[['N₂',1],['H₂',3],['NH₃',2]] },
        { id:'rx-carbon', equation:'C＋O₂→CO₂', terms:[['C',1],['O₂',1],['CO₂',1]] },
        { id:'rx-methane', equation:'CH₄＋2O₂→CO₂＋2H₂O', terms:[['CH₄',1],['O₂',2],['CO₂',1],['H₂O',2]] },
        { id:'rx-magnesium', equation:'2Mg＋O₂→2MgO', terms:[['Mg',2],['O₂',1],['MgO',2]] },
        { id:'rx-aluminum', equation:'4Al＋3O₂→2Al₂O₃', terms:[['Al',4],['O₂',3],['Al₂O₃',2]] },
        { id:'rx-calcium-carbonate', equation:'CaCO₃→CaO＋CO₂', terms:[['CaCO₃',1],['CaO',1],['CO₂',1]] },
        { id:'rx-potassium-chlorate', equation:'2KClO₃→2KCl＋3O₂', terms:[['KClO₃',2],['KCl',2],['O₂',3]] },
        { id:'rx-iron-oxide', equation:'Fe₂O₃＋3CO→2Fe＋3CO₂', terms:[['Fe₂O₃',1],['CO',3],['Fe',2],['CO₂',3]] },
        { id:'rx-sodium-carbonate', equation:'Na₂CO₃＋2HCl→2NaCl＋H₂O＋CO₂', terms:[['Na₂CO₃',1],['HCl',2],['NaCl',2],['H₂O',1],['CO₂',1]] }
    ],
    concentrationCases: [
        { id:'conc-1', n:0.1, volume:0.5 }, { id:'conc-2', n:0.2, volume:1 },
        { id:'conc-3', n:0.5, volume:0.25 }, { id:'conc-4', n:0.4, volume:2 },
        { id:'conc-5', n:0.3, volume:0.15 }, { id:'conc-6', n:1, volume:0.5 },
        { id:'conc-7', n:0.25, volume:0.5 }, { id:'conc-8', n:0.6, volume:0.3 }
    ],
    dilutionCases: [
        { id:'dil-1', initial:1, v1:100, v2:500 }, { id:'dil-2', initial:2, v1:50, v2:200 },
        { id:'dil-3', initial:0.8, v1:250, v2:1000 }, { id:'dil-4', initial:1.5, v1:100, v2:300 },
        { id:'dil-5', initial:0.5, v1:200, v2:500 }, { id:'dil-6', initial:3, v1:25, v2:150 },
        { id:'dil-7', initial:1.2, v1:250, v2:600 }, { id:'dil-8', initial:2.4, v1:50, v2:400 }
    ],
    gasFacts: [
        { id:'gas-0c-1atm', temp:'0 °C', pressure:'1 atm', molarVolume:22.4 },
        { id:'gas-25c-1atm', temp:'25 °C', pressure:'1 atm', molarVolume:24.5 },
        { id:'gas-27c-1atm', temp:'27 °C', pressure:'1 atm', molarVolume:24.6 },
        { id:'gas-0c-1bar', temp:'0 °C', pressure:'1 bar', molarVolume:22.71 },
        { id:'gas-25c-1bar', temp:'25 °C', pressure:'1 bar', molarVolume:24.79 }
    ],
    solubilities: [
        { id:'sol-kno3', name:'KNO₃', hot:110, cold:32, unit:'g/100 g 水', hotTemp:60, coldTemp:20 },
        { id:'sol-kcl', name:'KCl', hot:45, cold:34, unit:'g/100 g 水', hotTemp:60, coldTemp:20 },
        { id:'sol-nacl', name:'NaCl', hot:37, cold:36, unit:'g/100 g 水', hotTemp:60, coldTemp:20 },
        { id:'sol-nh4cl', name:'NH₄Cl', hot:55, cold:37, unit:'g/100 g 水', hotTemp:60, coldTemp:20 }
    ],
    thermoFacts: [
        { id:'th-fuel', process:'甲烷完全燃燒', heat:'放熱', deltaH:'負值', rule:'系統將熱傳給環境，系統焓降低。' },
        { id:'th-ice', process:'冰融化', heat:'吸熱', deltaH:'正值', rule:'系統吸收熱量克服粒子間作用力。' },
        { id:'th-water-vapor', process:'液態水汽化', heat:'吸熱', deltaH:'正值', rule:'汽化需由環境吸收熱量。' },
        { id:'th-neutralization', process:'強酸與強鹼中和', heat:'放熱', deltaH:'負值', rule:'形成水的中和過程通常放出熱量。' },
        { id:'th-condensation', process:'水蒸氣凝結', heat:'放熱', deltaH:'負值', rule:'凝結時系統向外放出熱量。' },
        { id:'th-sublimation', process:'乾冰昇華', heat:'吸熱', deltaH:'正值', rule:'固體直接轉為氣體需吸收熱量。' },
        { id:'th-dissolve-naoh', process:'NaOH 固體溶於水', heat:'放熱', deltaH:'負值', rule:'此常見溶解過程放熱；題目採稀溶液條件。' },
        { id:'th-dissolve-nh4no3', process:'NH₄NO₃ 固體溶於水', heat:'吸熱', deltaH:'正值', rule:'此常見溶解過程吸熱；題目採稀溶液條件。' }
    ],
    rateLaws: [
        { id:'rate-a0', rate:'v=k[A]', order:1, variable:'[A]', power:1 },
        { id:'rate-a1', rate:'v=k[A]²', order:2, variable:'[A]', power:2 },
        { id:'rate-b0', rate:'v=k[B]', order:1, variable:'[B]', power:1 },
        { id:'rate-a-b', rate:'v=k[A][B]', order:2, variable:'[A]', power:1 },
        { id:'rate-b2', rate:'v=k[B]²', order:2, variable:'[B]', power:2 },
        { id:'rate-zero-a', rate:'v=k[A]⁰', order:0, variable:'[A]', power:0 },
        { id:'rate-a2b', rate:'v=k[A]²[B]', order:3, variable:'[A]', power:2 },
        { id:'rate-ab2', rate:'v=k[A][B]²', order:3, variable:'[B]', power:2 }
    ],
    equilibria: [
        { id:'eq-ammonia', equation:'N₂(g)＋3H₂(g)⇌2NH₃(g)', reactants:4, products:2, endothermic:false, kc:'[NH₃]²/([N₂][H₂]³)' },
        { id:'eq-iodine', equation:'H₂(g)＋I₂(g)⇌2HI(g)', reactants:2, products:2, endothermic:false, kc:'[HI]²/([H₂][I₂])' },
        { id:'eq-n2o4', equation:'N₂O₄(g)⇌2NO₂(g)', reactants:1, products:2, endothermic:true, kc:'[NO₂]²/[N₂O₄]' },
        { id:'eq-so2', equation:'2SO₂(g)＋O₂(g)⇌2SO₃(g)', reactants:3, products:2, endothermic:false, kc:'[SO₃]²/([SO₂]²[O₂])' },
        { id:'eq-haber', equation:'CO(g)＋2H₂(g)⇌CH₃OH(g)', reactants:3, products:1, endothermic:false, kc:'[CH₃OH]/([CO][H₂]²)' },
        { id:'eq-watergas', equation:'C(s)＋H₂O(g)⇌CO(g)＋H₂(g)', reactants:1, products:2, endothermic:true, kc:'[CO][H₂]/[H₂O]' },
        { id:'eq-hcl', equation:'H₂(g)＋Cl₂(g)⇌2HCl(g)', reactants:2, products:2, endothermic:false, kc:'[HCl]²/([H₂][Cl₂])' },
        { id:'eq-pcl', equation:'PCl₅(g)⇌PCl₃(g)＋Cl₂(g)', reactants:1, products:2, endothermic:true, kc:'[PCl₃][Cl₂]/[PCl₅]' }
    ],
    organicCompounds: [
        { id:'org-ethanol', name:'乙醇', formula:'CH₃CH₂OH', family:'醇', functional:'羥基（−OH）', bond:'單鍵' },
        { id:'org-methanol', name:'甲醇', formula:'CH₃OH', family:'醇', functional:'羥基（−OH）', bond:'單鍵' },
        { id:'org-acetic', name:'乙酸', formula:'CH₃COOH', family:'羧酸', functional:'羧基（−COOH）', bond:'單鍵' },
        { id:'org-ethyl-acetate', name:'乙酸乙酯', formula:'CH₃COOCH₂CH₃', family:'酯', functional:'酯基（−COO−）', bond:'單鍵' },
        { id:'org-acetone', name:'丙酮', formula:'CH₃COCH₃', family:'酮', functional:'羰基碳兩側各接一個烴基（R−CO−R′）', bond:'單鍵' },
        { id:'org-ethanal', name:'乙醛', formula:'CH₃CHO', family:'醛', functional:'醛基（−CHO）', bond:'單鍵' },
        { id:'org-dimethyl-ether', name:'二甲醚', formula:'CH₃OCH₃', family:'醚', functional:'醚鍵（−O−）', bond:'單鍵' },
        { id:'org-methylamine', name:'甲胺', formula:'CH₃NH₂', family:'胺', functional:'胺基（−NH₂）', bond:'單鍵' },
        { id:'org-ethene', name:'乙烯', formula:'C₂H₄', structure:'CH₂=CH₂', family:'烯', functional:'碳碳雙鍵（C=C）', bond:'雙鍵' },
        { id:'org-propene', name:'丙烯', formula:'C₃H₆', structure:'CH₂=CHCH₃', family:'烯', functional:'碳碳雙鍵（C=C）', bond:'雙鍵' },
        { id:'org-ethyne', name:'乙炔', formula:'C₂H₂', structure:'HC≡CH', family:'炔', functional:'碳碳三鍵（C≡C）', bond:'三鍵' },
        { id:'org-benzene', name:'苯', formula:'C₆H₆', structure:'C₆H₆（六元共軛環）', family:'芳香烴', functional:'芳香環', bond:'共軛環狀結構' },
        { id:'org-ethane', name:'乙烷', formula:'C₂H₆', structure:'CH₃CH₃', family:'烷', functional:'無特定官能基', bond:'單鍵' },
        { id:'org-methane', name:'甲烷', formula:'CH₄', family:'烷', functional:'無特定官能基', bond:'單鍵' },
        { id:'org-formic', name:'甲酸', formula:'HCOOH', family:'羧酸', functional:'羧基（−COOH）', bond:'單鍵' }
    ],
    organicReactions: [
        { id:'org-add-bromine', reactant:'乙烯', formula:'C₂H₄', condition:'Br₂（適當條件）', product:'1,2-二溴乙烷', type:'加成反應', rule:'溴加到碳碳雙鍵兩端。' },
        { id:'org-hydrogenation', reactant:'乙烯', formula:'C₂H₄', condition:'H₂、Ni 催化', product:'乙烷', type:'加成反應', rule:'氫加到碳碳雙鍵兩端，使不飽和鍵轉為單鍵。' },
        { id:'org-esterification', reactant:'乙酸與乙醇', formula:'CH₃COOH＋CH₃CH₂OH', condition:'濃硫酸催化、加熱', product:'乙酸乙酯與水', type:'酯化反應', rule:'羧酸與醇在酸催化下形成酯與水。' },
        { id:'org-ethanol-combustion', reactant:'乙醇', formula:'C₂H₅OH', condition:'氧氣充足、完全燃燒', product:'二氧化碳與水', type:'完全燃燒', rule:'含碳、氫有機物完全燃燒生成 CO₂ 與 H₂O。' },
        { id:'org-methane-combustion', reactant:'甲烷', formula:'CH₄', condition:'氧氣充足、完全燃燒', product:'二氧化碳與水', type:'完全燃燒', rule:'烴完全燃燒生成 CO₂ 與 H₂O。' },
        { id:'org-ethene-polymer', reactant:'乙烯', formula:'C₂H₄', condition:'適當催化與聚合條件', product:'聚乙烯', type:'加成聚合', rule:'乙烯雙鍵開啟後連接成聚合物重複單元。' },
        { id:'org-propene-polymer', reactant:'丙烯', formula:'C₃H₆', condition:'適當催化與聚合條件', product:'聚丙烯', type:'加成聚合', rule:'丙烯雙鍵開啟後連接成聚合物重複單元。' }
    ],
    polymers: [
        { id:'poly-ethylene', monomer:'乙烯', monomerFormula:'CH₂=CH₂', polymer:'聚乙烯', repeatUnit:'−CH₂−CH₂−' },
        { id:'poly-propylene', monomer:'丙烯', monomerFormula:'CH₂=CHCH₃', polymer:'聚丙烯', repeatUnit:'−CH₂−CH(CH₃)−' },
        { id:'poly-vinyl-chloride', monomer:'氯乙烯', monomerFormula:'CH₂=CHCl', polymer:'聚氯乙烯', repeatUnit:'−CH₂−CHCl−' },
        { id:'poly-styrene', monomer:'苯乙烯', monomerFormula:'CH₂=CHC₆H₅', polymer:'聚苯乙烯', repeatUnit:'−CH₂−CH(C₆H₅)−' },
        { id:'poly-tetrafluoroethylene', monomer:'四氟乙烯', monomerFormula:'CF₂=CF₂', polymer:'聚四氟乙烯', repeatUnit:'−CF₂−CF₂−' },
        { id:'poly-acrylonitrile', monomer:'丙烯腈', monomerFormula:'CH₂=CHCN', polymer:'聚丙烯腈', repeatUnit:'−CH₂−CH(CN)−' },
        { id:'poly-methyl-methacrylate', monomer:'甲基丙烯酸甲酯', monomerFormula:'CH₂=C(CH₃)COOCH₃', polymer:'聚甲基丙烯酸甲酯', repeatUnit:'−CH₂−C(CH₃)(COOCH₃)−' }
    ]
};
