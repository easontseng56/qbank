// 四個新增章節的資料×模板引擎。題幹、正解、誘答與詳解在出題時組合。
window.CALIBRATION_EXTENSION_ENGINE = (() => {
    const DATA = () => window.CALIBRATION_EXTENSION_DATA || {};
    const CATEGORIES = () => window.CALIBRATION_EXTENSION_CATEGORIES || {};
    const shuffle = values => {
        const out = [...values];
        for (let i = out.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [out[i], out[j]] = [out[j], out[i]];
        }
        return out;
    };
    const unique = values => [...new Set(values.filter(v => v != null && String(v).trim() !== ''))];
    const key = value => calibrationOptionKey(value);
    const num = value => String(Number(Number(value).toPrecision(4)));
    const superscript = value => String(value).replace(/[0-9+-]/g, char => ({ '0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹','-':'⁻','+':'⁺' })[char]);
    const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
    const ratio = (a, b) => { const g = gcd(a, b) || 1; return `${a / g}:${b / g}`; };

    function itemCandidates(correct, pool, minimum = 3) {
        const answerKey = key(correct);
        const values = shuffle(unique(pool).filter(value => key(value) !== answerKey));
        return values.slice(0, minimum);
    }

    function calculationErrors(unit, ...errors) {
        return errors.filter(([value]) => Number.isFinite(value)).map(([value, reason]) => ({
            value: unit ? `${num(value)} ${unit}` : num(value), reason
        }));
    }

    function chemDistractors(pool, answer) {
        return itemCandidates(answer, pool, 3);
    }

    function appendQuestion(out, cfg) {
        const optionRationales = { ...cfg.optionRationales };
        const seen = new Set([key(cfg.answer)]);
        const wrongOptions = [];
        for (const option of shuffle(cfg.distractors || [])) {
            const value = typeof option === 'object' ? option.value : option;
            const normalized = key(value);
            if (!normalized || seen.has(normalized)) continue;
            seen.add(normalized);
            wrongOptions.push(String(value));
            if (option.reason) optionRationales[normalized] = option.reason;
            if (wrongOptions.length === 3) break;
        }
        const options = [String(cfg.answer), ...wrongOptions];
        if (options.length < 3 || options.length > 4) return;
        out.push({
            id: `${cfg.template}:${cfg.factId}:${cfg.variant || 'a'}`,
            template: cfg.template,
            question: cfg.question,
            answer: String(cfg.answer),
            options: shuffle(options),
            displayMode: cfg.displayMode || 'text',
            basis: cfg.basis,
            steps: cfg.steps,
            conclusion: cfg.conclusion,
            misconception: cfg.misconception || '先辨認題目指定的條件，再依同一章節規則比較選項。',
            optionRationales,
            syllabus: cfg.required === false ? '加深加廣選修' : '必修',
            type: cfg.type
        });
    }

    function addStyled(out, cfg, stems) {
        stems.forEach((stem, index) => appendQuestion(out, { ...cfg, question: stem, variant: String(index + 1) }));
    }

    function buildAcidStrength(subtype) {
        const out = [];
        const acid = DATA().acidStrength || [];
        const base = DATA().baseStrength || [];
        if (subtype !== 'strength') return out;
        const classPools = [
            { group: acid, label: '酸', weak: 'weak', distract: acid.filter(x => x.strength === 'weak') },
            { group: base, label: '鹼', weak: 'weak', distract: base.filter(x => x.strength === 'weak') }
        ];
        classPools.forEach(({ group, label, distract }) => group.filter(x => x.strength === 'strong').forEach((item, index) => {
            const weakChoice = distract[index % distract.length];
            const options = [item, ...distract.filter(x => x.id !== weakChoice.id).slice(0, 3)];
            const names = options.map(x => x.formula);
            addStyled(out, {
                template: `equal-concentration-${label}-strength`, factId: item.id, answer: item.formula,
                distractors: names, type: `強弱酸鹼｜等濃度${label}溶液比較`, displayMode: 'formula',
                basis: `各溶液的分析濃度相同，且溫度相同；強${label}在水中解離程度較高。`,
                steps: `先排除只部分反應的弱${label}，再依題目所問的主要離子濃度或酸鹼程度比較。${item.formula}屬強${label}，在本題假設下反應近乎完全。`,
                conclusion: label === '酸' ? `${item.formula}的 [H₃O⁺] 較高，因此同濃度下 pH 較低。` : `${item.formula}提供的 [OH⁻] 較高，因此同濃度下 pH 較高。`,
                misconception: label === '酸' ? '比較 pH 時方向相反： [H₃O⁺] 越大，pH 越小；多元酸的可解離氫數不能直接當作解離程度。' : '強弱描述解離程度；溶液濃度相同才可直接比較生成的 OH⁻。'
            }, label === '酸' ? [
                `四種酸溶液的分析濃度相同，哪一杯的 pH 最低？`,
                `若各酸均配成相同濃度，哪一種溶液能建立最高的 [H₃O⁺]？`,
                `在相同溫度與分析濃度下，哪種酸的解離最接近完全？`
            ] : [
                `四種鹼溶液的分析濃度相同，哪一杯的 pH 最高？`,
                `若各鹼均配成相同濃度，哪一種溶液能建立最高的 [OH⁻]？`,
                `在相同溫度與分析濃度下，哪種鹼與水反應最完全？`
            ]);
        }));
        const weakSpecies = [
            ...acid.filter(x => x.strength === 'weak' && x.Ka).map(x => ({ ...x, constant:x.Ka, kind:'acid' })),
            ...base.filter(x => x.strength === 'weak' && x.Kb).map(x => ({ ...x, constant:x.Kb, kind:'base' }))
        ];
        weakSpecies.forEach(item => [0.10, 0.050].forEach((concentration, index) => {
            const k = item.constant;
            const ion = (-k + Math.sqrt(k * k + 4 * k * concentration)) / 2;
            const pH = item.kind === 'acid' ? -Math.log10(ion) : 14 + Math.log10(ion);
            const answer = Number(pH.toFixed(2)).toString();
            const [kMantissa, kExponent] = Number(k).toExponential(2).split('e');
            const hText = `${kMantissa}×10${superscript(Number(kExponent))}`;
            const cText = concentration.toFixed(3).replace(/0+$/, '').replace(/\.$/, '');
            const parameterId = `${item.id}-c${index}`;
            const kindLabel = item.kind === 'acid' ? '酸' : '鹼';
            addStyled(out, {
                template: `weak-${item.kind}-equilibrium-ph`, factId:parameterId, answer,
                distractors: [
                    { value:(14-pH).toFixed(2), reason:'混淆 pH 和 pOH，取了正解的互補值。' },
                    { value:(item.kind === 'acid' ? -Math.log10(concentration) : 14 + Math.log10(concentration)).toFixed(2), reason:'以完全解離計算，直接把分析濃度當作離子濃度。' },
                    { value:(item.kind === 'acid' ? -Math.log10(k) : 14 + Math.log10(k)).toFixed(2), reason:'將平衡常數當作平衡離子濃度。' }
                ].map(option => ({ ...option, value: String(Number(option.value)) })),
                type:`強弱酸鹼｜弱${kindLabel}平衡計算`, displayMode:'number',
                basis:`${item.formula} 為弱${kindLabel}，在水中部分反應；25 °C 且濃度為 ${cText} M。`,
                steps: item.kind === 'acid'
                    ? `設平衡時 [H₃O⁺]=x。Kₐ=x²/(${cText}−x)=${hText}；解 x²+Kₐx−Kₐ(${cText})=0，得 x=${ion.toPrecision(3)} M，pH=−log x=${answer}。`
                    : `設平衡時 [OH⁻]=x。Kᵦ=x²/(${cText}−x)=${hText}；解 x²+Kᵦx−Kᵦ(${cText})=0，得 x=${ion.toPrecision(3)} M，pOH=−log x；pH=14−pOH=${answer}。`,
                conclusion:`該溶液的 pH 約為 ${answer}。`,
                misconception:'弱酸／弱鹼不能把分析濃度直接當成 [H₃O⁺]／[OH⁻]；先用平衡常數求反應量，再取對數。'
            }, [
                `${item.formula} 溶液濃度為 ${cText} M，${item.kind === 'acid' ? 'Kₐ' : 'Kᵦ'}=${hText}，求 25 °C 下 pH。`,
                `25 °C 時，${item.formula} 溶液的分析濃度為 ${cText} M，${item.kind === 'acid' ? 'Kₐ' : 'Kᵦ'}=${hText}。pH 約多少？`,
                `估算 25 °C 下 ${cText} M 的 ${item.formula} 水溶液 pH（${item.kind === 'acid' ? 'Kₐ' : 'Kᵦ'}=${hText}）。`
            ]);
        }));
        // 少量反向分類題保留基本辨識；同一物種仍以共用資料與模板生成。
        [...acid, ...base].forEach(item => {
            const label = item.kind === 'acid' || acid.some(x => x.id === item.id) ? '酸' : '鹼';
            const answer = `${item.strength === 'strong' ? '強' : '弱'}${label}`;
            appendQuestion(out, {
                template: 'strength-classification-reverse', factId: item.id, answer,
                question: `${item.formula} 的水溶液在相同分析濃度下呈現近乎完全解離／反應。此分類最適合哪一項？`,
                distractors: ['強酸', '弱酸', '強鹼', '弱鹼'], type: '強弱酸鹼｜條件反推分類',
                basis: `${item.formula}為${answer}；本題用解離程度定義強弱。`,
                steps: `先依物種接受或提供質子的性質判斷屬${label}，再把近乎完全解離／反應對應到「強」。`,
                conclusion: `分類為${answer}。`, misconception: '「強」指反應／解離程度，不等於濃度大；酸鹼類別與強弱是兩個判斷步驟。'
            });
        });
        return out;
    }

    function buildConjugates() {
        const out = [];
        const facts = DATA().conjugates || [];
        const acids = facts.map(x => x.acid);
        const bases = facts.map(x => x.base);
        facts.forEach(item => {
            const reactants = `${item.acid} 與 H₂O`;
            addStyled(out, {
                template: 'reaction-acid-role-conjugate-base', factId: item.id, answer: item.base,
                distractors: bases, type: '共軛酸鹼｜反應式辨認共軛鹼', displayMode: 'ion',
                basis: `反應中 ${item.acid} 將質子轉移給水，成為共軛鹼。`,
                steps: `比較反應物與生成物：${item.acid} 少一個 H⁺，電荷也減少 1；所以對應生成粒子為 ${item.base}。`,
                conclusion: `${item.acid} 的共軛鹼是 ${item.base}。`, misconception: '共軛粒子只差一個質子；寫出粒子後仍要檢查原子數與總電荷。'
            }, [
                `在 ${reactants} 的質子轉移反應中，${item.acid} 失去一個質子後形成哪種粒子？`,
                `只考慮 ${reactants} 互相傳遞一個 H⁺，指出 ${item.acid} 所對應的共軛鹼。`,
                `${item.acid} 與水作用時，哪一粒子是它失去 H⁺ 後的共軛對象？`
            ]);
            addStyled(out, {
                template: 'reaction-base-role-conjugate-acid', factId: item.id, answer: item.acid,
                distractors: acids, type: '共軛酸鹼｜反應式辨認共軛酸', displayMode: 'ion',
                basis: `${item.base} 接受一個 H⁺ 後形成 ${item.acid}；兩者只差一個質子。`,
                steps: `在反應式中比較 ${item.acid} 和 ${item.base}：兩者只差一個 H⁺。逐項核對氫原子數及電荷，排除多／少兩個質子或電荷不符的選項。`,
                conclusion: `${item.base} 的共軛酸是 ${item.acid}。`, misconception: '鹼的共軛酸需加上一個 H⁺，電荷增加 1；不可以只補氫而漏改電荷。'
            }, [
                `若 ${item.base} 參與質子轉移，接受一個 H⁺ 後會形成哪種共軛酸？`,
                `考慮 ${item.base} 與 H₃O⁺ 的質子轉移，哪種粒子是 ${item.base} 接受一個質子後的產物？`,
                `若 ${item.base} 反向接受 H⁺，生成物的化學式應是哪一項？`
            ]);
        });
        return out;
    }

    function buildSalts(subtype) {
        const out = [];
        const facts = (DATA().salts || []).filter(x => !x.excludedFromUniquePH);
        const behaviors = ['酸性', '中性', '鹼性'];
        const ions = unique(facts.flatMap(x => [x.cation, x.anion, x.activeIon]).filter(x => x && x !== '無'));
        facts.forEach(item => {
            if (subtype === 'salt') {
                const active = item.activeIon !== '無';
                const answerProduct = item.product === 'H₃O⁺' ? 'H₃O⁺' : item.product === 'OH⁻' ? 'OH⁻' : active ? '酸鹼影響近似抵銷' : '無顯著增加';
                const distractProduct = ['H₃O⁺', 'OH⁻', 'Na⁺', 'Cl⁻', '無顯著增加', '酸鹼影響近似抵銷'];
                appendQuestion(out, {
                    template: 'salt-source-to-ph', factId: item.id, answer: item.behavior,
                    question: `某鹽由 ${item.cation} 與 ${item.anion} 組成。依其離子來源判斷，稀水溶液的主要酸鹼性為何？`,
                    distractors: behaviors, type: '離子水解｜來源推論酸鹼性', displayMode: 'text',
                    basis: `先分別判斷陽、陰離子是否為強酸／強鹼的共軛粒子，再判斷哪些離子與水反應。`,
                    steps: `${item.rule} ${active ? `本例主要水解粒子為 ${item.activeIon}，其反應使溶液偏向${item.behavior}。` : '兩離子均不顯著水解，水的自解離仍是主要酸鹼來源。'}`,
                    conclusion: `溶液主要呈${item.behavior}。`,
                    misconception: '鹽的酸鹼性取決於離子在水中的反應；不能看到金屬陽離子就一律判中性，也不能只看鹽的名稱。'
                });
                appendQuestion(out, {
                    template: 'salt-hydrolysis-effect', factId: item.id, answer: answerProduct,
                    question: active ? item.product === '無'
                        ? `由 ${item.cation}、${item.anion} 組成的鹽溶於水後，兩種離子的水解對酸鹼性的影響如何？`
                        : `由 ${item.cation}、${item.anion} 組成的鹽溶於水後，水解作用主要使哪種粒子增加？`
                        : `由 ${item.cation}、${item.anion} 組成的鹽溶於水後，哪一項描述最恰當？`,
                    distractors: distractProduct, type: '離子水解｜粒子變化推論', displayMode: 'ion',
                    basis: active ? `${item.activeIon} 是此鹽中主要與水作用的離子。` : `${item.cation}與${item.anion}在高中常見近似下都不顯著水解。`,
                    steps: active ? item.product === '無'
                        ? `${item.rule} 比較兩種離子的水解程度後，判斷其影響是否互相抵銷。`
                        : `${item.rule} 若水解產生 H₃O⁺，酸性增強；若產生 OH⁻，鹼性增強。`
                        : '兩離子來源分別為強鹼與強酸，水溶液近似中性，沒有單一水解產物顯著增加。',
                    conclusion: active ? item.product === '無'
                        ? `兩種離子的水解影響近似抵銷，溶液呈${item.behavior}。`
                        : `主要增加 ${answerProduct}，故溶液呈${item.behavior}。`
                        : '不會由鹽離子水解顯著增加 H₃O⁺ 或 OH⁻。',
                    misconception: '區分水解產物與原本存在的旁觀離子；酸性水解增加 H₃O⁺，鹼性水解增加 OH⁻。'
                });
                const correctIon = active ? item.activeIon : '無顯著水解離子';
                const ionOptions = [...new Set([item.cation, item.anion, '兩者皆會水解', '無顯著水解離子'])];
                addStyled(out, {
                    template: 'salt-active-ion', factId: item.id, answer: correctIon,
                    distractors: ionOptions, type: '離子水解｜判別反應粒子', displayMode: 'ion',
                    basis: active ? `${item.activeIon} 是此鹽中主要與水作用的離子。` : '由強酸與強鹼形成的離子通常不顯著水解。',
                    steps: `${item.rule} 逐一檢查陽、陰離子的共軛酸鹼強度，再排除旁觀離子。`,
                    conclusion: active ? `主要反應粒子為 ${correctIon}。` : '沒有單一離子顯著水解。',
                    misconception: '弱酸的共軛鹼或弱鹼的共軛酸才會明顯水解；另一離子可能只是旁觀離子。'
                }, [
                    `由 ${item.cation}、${item.anion} 組成的鹽進入水中，哪個離子主要參與水解？`,
                    `${item.cation} 與 ${item.anion} 組成的鹽溶於水。哪個離子會顯著水解？`,
                    `檢查 ${item.cation} 與 ${item.anion}，何者是此溶液中主要的水解粒子？`
                ]);
            }
        });
        return out;
    }

    function buildPH(subtype) {
        const out = [];
        if (subtype !== 'pH') return out;
        const powers = [-2, -3, -4, -5];
        const coefficients = [1, 2, 5];
        const log10 = c => -Math.log10(c);
        const sci = c => {
            const exp = Math.floor(Math.log10(c));
            const mantissa = Number((c / Math.pow(10, exp)).toPrecision(3));
            return `${mantissa}×10${superscript(exp)}`;
        };
        const fmtPH = value => Number(value.toFixed(2)).toString();
        const choices = (givenSpecies, given, target, unit) => {
            const input = Number(given.replace(/×10([⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+)/, (_, exponent) =>
                'e' + exponent.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, digit => String('⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(digit))).replace('⁻', '-').replace('⁺', '+')));
            let errors;
            if (unit === 'M') {
                errors = givenSpecies === '[OH⁻]' ? [
                    [input, '把氫氧根濃度直接當作水合氫離子濃度。'],
                    [1e-14 * input, '將 K_w 與氫氧根濃度相乘，應以 K_w 除以氫氧根濃度。'],
                    [1e-7, '把中性水的離子濃度套用到所有溶液。']
                ] : [
                    [10 ** (target === '[OH⁻]' ? -input : input - 14), '反算了另一種離子的濃度，混淆 pH 和 pOH。'],
                    [10 ** (target === '[OH⁻]' ? 14 - input : input), '反求濃度時漏掉指數的負號。'],
                    [1e-7, '把中性水的離子濃度套用到所有溶液。']
                ];
            } else if (givenSpecies === 'pOH') {
                errors = [[input, '把 pOH 直接當成 pH。'], [7, '套用中性水的 pH。'], [14 + input, '把 pK_w 與 pOH 相加，應取兩者之差。']];
            } else {
                const negativeLog = log10(input);
                errors = [
                    [givenSpecies === '[OH⁻]' ? negativeLog : 14 - negativeLog, '混淆 pH 與 pOH。'],
                    [givenSpecies === '[OH⁻]' ? 14 + negativeLog : -negativeLog, '漏掉濃度取對數時的負號。'],
                    [7, '套用中性水的 pH。']
                ];
            }
            return errors.map(([value, reason]) => ({ value: unit ? `${sci(value)} M` : fmtPH(value), reason }));
        };
        const addConversion = (id, givenSpecies, given, target, answer, steps, explainError, stems, unit = 'M') => {
            const answerText = unit ? `${answer} ${unit}` : answer;
            const needsKw = givenSpecies === '[OH⁻]' || givenSpecies === 'pOH' || target === '[OH⁻]';
            addStyled(out, {
                template: `acidbase-convert-${givenSpecies}-to-${target}`, factId: id,
                answer: answerText, distractors: choices(givenSpecies, given, target, unit),
                type: `pH 計算｜${givenSpecies} 轉 ${target}`, displayMode: 'number',
                basis: `25 °C 時使用 pH＋pOH＝14、K_w＝1.0×10⁻¹⁴；強酸強鹼假設完全解離。`,
                steps, conclusion: `所求 ${target} 為 ${answerText}。`, misconception: explainError
            }, stems.map(stem => needsKw && !stem.includes('25 °C') ? `25 °C 下，${stem}` : stem));
        };
        powers.forEach((power, pIndex) => coefficients.forEach((coef, cIndex) => {
            const concentration = coef * Math.pow(10, power);
            const h = concentration;
            const oh = 1e-14 / h;
            const pH = log10(h);
            const pOH = 14 - pH;
            const hText = sci(h), ohText = sci(oh);
            const ident = `calculated-${power}-${coef}`;
            const phText = String(Number(pH.toFixed(4))), pohText = String(Number(pOH.toFixed(4)));
            addConversion(ident, '[H₃O⁺]', hText, 'pH', phText,
                `[H₃O⁺]=${hText} M；pH=−log[H₃O⁺]=−log(${coef}×10^(${power}))=${phText}。`,
                '先確認科學記號的指數與係數；pH 是負對數，濃度增加時 pH 應降低。',
                [`已知 [H₃O⁺]=${hText} M，求 pH。`, `一份溶液的氫氧鎓離子濃度為 ${hText} M；其 pH 為多少？`, `若 [H⁺]=${hText} M，這份溶液的 pH 約是多少？`], '');
            addConversion(ident, 'pH', phText, '[H₃O⁺]', hText,
                `[H₃O⁺]=10^(−pH)=10^(−${phText})=${hText} M。`,
                '由 pH 反推濃度要取 10^(−pH)，不能把 pH 數字直接當濃度或指數。',
                [`某水溶液 pH=${phText}，求 [H₃O⁺]。`, `量得 pH 為 ${phText}，氫氧鎓離子濃度約為多少？`, `若 pH=${phText}，對應的 [H⁺] 是多少 M？`]);
            addConversion(ident, '[OH⁻]', ohText, '[H₃O⁺]', hText,
                `[H₃O⁺][OH⁻]=K_w；[H₃O⁺]=(1.0×10⁻¹⁴)/(${ohText})=${hText} M。`,
                '酸、鹼離子濃度互換應使用 K_w 的乘積關係；不能把兩者濃度直接相減。',
                [`25 °C 下 [OH⁻]=${ohText} M，求 [H₃O⁺]。`, `已知氫氧根濃度為 ${ohText} M，溶液中的 [H⁺] 約為何？`, `若 [OH⁻]=${ohText} M，水合氫離子濃度是多少？`]);
            addConversion(ident, '[OH⁻]', ohText, 'pH', phText,
                `[OH⁻]=${ohText} M；pOH=−log[OH⁻]=${pohText}，故 pH=14−${pohText}=${phText}。`,
                '先求 pOH 再以 14 相減；把 pOH 當成 pH 會得到互補的錯誤值。',
                [`25 °C 時 [OH⁻]=${ohText} M，求此溶液的 pH。`, `氫氧根濃度為 ${ohText} M，pH 約為何？`, `若 [OH⁻]=${ohText} M，請反推 pH。`], '');
            addConversion(ident, 'pH', phText, '[OH⁻]', ohText,
                `pOH=14−${phText}=${pohText}；[OH⁻]=10^(−${pohText})=${ohText} M。`,
                '已知 pH 時，先用 pOH=14−pH；直接計算 10^(−pH) 會得到 [H₃O⁺] 而非 [OH⁻]。',
                [`pH=${phText}，求 [OH⁻]。`, `某水溶液 pH 為 ${phText}，其氫氧根濃度約多少？`, `已知 pH=${phText}，反求 [OH⁻]。`]);
            addConversion(ident, 'pOH', pohText, 'pH', phText,
                `pH＋pOH=14；pH=14−${pohText}=${phText}。`,
                '25 °C 下 pH 與 pOH 相加為 14；要以 14 減去已知值。',
                [`25 °C 時 pOH=${pohText}，求 pH。`, `溶液的 pOH 為 ${pohText}，其 pH 是多少？`, `已知 pOH=${pohText}，反算氫離子指數。`], '');
        }));

        // 反應物只列酸、鹼與測量資料；不把平衡式或產物寫進題幹。
        const mixCases = [
            { id:'mix-acid-excess-a', ca:0.020, va:25, cb:0.010, vb:20, excess:'acid' },
            { id:'mix-base-excess-b', ca:0.010, va:20, cb:0.020, vb:25, excess:'base' },
            { id:'mix-acid-excess-c', ca:0.050, va:10, cb:0.020, vb:20, excess:'acid' },
            { id:'mix-base-excess-d', ca:0.020, va:20, cb:0.050, vb:10, excess:'base' }
        ];
        mixCases.forEach(item => {
            const acidEq = item.ca * item.va / 1000;
            const baseEq = item.cb * item.vb / 1000;
            const residual = Math.abs(acidEq - baseEq) / ((item.va + item.vb) / 1000);
            const pH = item.excess === 'acid' ? -Math.log10(residual) : 14 + Math.log10(residual);
            const answer = fmtPH(pH);
            const acidExcess = item.excess === 'acid';
            const toPH = c => acidExcess ? -Math.log10(c) : 14 + Math.log10(c);
            const excessMoles = Math.abs(acidEq - baseEq);
            const wrong = [
                [14 - pH, '混淆剩下的是酸或鹼，得到了互補的 pH。'],
                [toPH(excessMoles / ((acidExcess ? item.va : item.vb) / 1000)), '把剩餘莫耳數除以原液體積，漏算混合後加入的體積。'],
                [toPH((acidExcess ? acidEq : baseEq) / ((item.va + item.vb) / 1000)), '只算稀釋，漏扣中和反應消耗的莫耳數。']
            ].map(([value, reason]) => ({ value: fmtPH(value), reason }));
            addStyled(out, {
                template: 'strong-acid-base-mix-ph', factId: item.id, answer,
                distractors: wrong, type: '中和計算｜過量反應物與混合後 pH', displayMode: 'number',
                basis: '假設 HCl、NaOH 完全解離，體積可加成；先比較 H₃O⁺、OH⁻ 莫耳數，過量者除以混合總體積。',
                steps: `n(H₃O⁺)=${item.ca}×${item.va}/1000=${acidEq.toPrecision(3)} mol；n(OH⁻)=${item.cb}×${item.vb}/1000=${baseEq.toPrecision(3)} mol。${item.excess === 'acid' ? `酸過量，剩餘濃度=${residual.toPrecision(3)} M，pH=−log(${residual.toPrecision(3)})=${answer}。` : `鹼過量，剩餘濃度=${residual.toPrecision(3)} M，pOH=−log(${residual.toPrecision(3)})，pH=14−pOH=${answer}。`}`,
                conclusion: `混合液 pH 約為 ${answer}。`,
                misconception: '不可直接平均兩杯溶液的 pH；先用莫耳數做中和，再除以總體積，並辨認最後剩下的是酸或鹼。'
            }, [
                `將 ${item.va} mL、${item.ca} M HCl 與 ${item.vb} mL、${item.cb} M NaOH 混合，反應後 pH 約為何？`,
                `取 ${item.ca} M 鹽酸 ${item.va} mL，加入 ${item.cb} M 氫氧化鈉 ${item.vb} mL；假設體積可加，求混合液 pH。`,
                `一份 ${item.va} mL 的 ${item.ca} M 強酸，與 ${item.vb} mL 的 ${item.cb} M 強鹼混合。完全反應後 pH 約多少？`
            ].map(stem => `25 °C，假設體積可加成。${stem.replace('假設體積可加，', '')}`));
        });
        return out;
    }

    function buildAcidNature() {
        const out = [];
        const conditions = DATA().acidNatureConditions || [];
        const classes = ['酸性', '中性', '鹼性'];
        const fmtPH = value => Number(value.toFixed(2)).toString();
        const fmtSci = value => {
            const exponent = Math.floor(Math.log10(value));
            const mantissa = Number((value / Math.pow(10, exponent)).toPrecision(3));
            return `${mantissa}×10${superscript(exponent)}`;
        };
        const classifyH = (h, threshold) => Math.abs(h - threshold) / threshold < 1e-10 ? '中性' : h > threshold ? '酸性' : '鹼性';
        const classifyOH = (oh, threshold) => Math.abs(oh - threshold) / threshold < 1e-10 ? '中性' : oh > threshold ? '鹼性' : '酸性';
        const classWrong = answer => classes.filter(value => value !== answer).concat(['資料不足']);
        const questionSet = (cfg, stems) => addStyled(out, cfg, stems);

        conditions.forEach(condition => {
            const threshold = Math.sqrt(condition.kw);
            const neutralPH = condition.pKw / 2;
            const temperature = `${condition.temperature} °C`;
            const kwContext = `${temperature}，K_w=${condition.kwText}`;
            const pKwContext = `${temperature}，pK_w=${condition.pKwText}`;
            const factors = [0.05, 0.5, 1, 2, 4];

            factors.forEach((factor, index) => {
                const h = threshold * factor;
                const hText = fmtSci(h);
                const hClass = classifyH(h, threshold);
                questionSet({
                    template:'acidity-h-concentration-threshold', factId:`${condition.id}-h-${index}`,
                    answer:hClass, distractors:classWrong(hClass), type:'酸鹼性判斷｜[H⁺] 與 √Kw 比較',
                    basis:`中性時 [H⁺]=[OH⁻]=√K_w=√(${condition.kwText})=${fmtSci(threshold)} M。`,
                    steps:`比較題給的 [H⁺]=${hText} M 與中性基準 ${fmtSci(threshold)} M。${hClass === '酸性' ? '[H⁺] 較大，故溶液偏酸。' : hClass === '鹼性' ? '[H⁺] 較小，故溶液偏鹼。' : '[H⁺] 正好等於中性基準。'}`,
                    conclusion:`此溶液為${hClass}。`, misconception:'非 25°C 時不能固定使用 1.0×10⁻⁷ M；應以題目溫度下的 √Kw 為比較基準。'
                }, [
                    `在 ${kwContext} 下，某溶液 [H⁺]=${hText} M。判斷溶液酸鹼性。`,
                    `已知 ${kwContext}，量得 [H⁺] 為 ${hText} M；此溶液屬於哪一類？`,
                    `在 ${temperature} 下，水的 K_w 為 ${condition.kwText}。若 [H⁺]=${hText} M，溶液呈何性？`
                ]);

                const oh = threshold * factor;
                const ohText = fmtSci(oh);
                const ohClass = classifyOH(oh, threshold);
                questionSet({
                    template:'acidity-oh-concentration-threshold', factId:`${condition.id}-oh-${index}`,
                    answer:ohClass, distractors:classWrong(ohClass), type:'酸鹼性判斷｜[OH⁻] 與 √Kw 比較',
                    basis:`中性時 [OH⁻]=√K_w=√(${condition.kwText})=${fmtSci(threshold)} M。`,
                    steps:`比較 [OH⁻]=${ohText} M 與中性基準 ${fmtSci(threshold)} M。${ohClass === '酸性' ? '[OH⁻] 較小，故 [H⁺] 相對較大，溶液偏酸。' : ohClass === '鹼性' ? '[OH⁻] 較大，故溶液偏鹼。' : '[OH⁻] 正好等於中性基準。'}`,
                    conclusion:`此溶液為${ohClass}。`, misconception:'用 [OH⁻] 判斷時方向與 [H⁺] 相反；[OH⁻] 大於 √Kw 才是鹼性。'
                }, [
                    `在 ${kwContext} 下，某溶液 [OH⁻]=${ohText} M。判斷其酸鹼性。`,
                    `在 ${temperature} 下，一份溶液的氫氧根濃度為 ${ohText} M。其水溶液呈何性？`,
                    `某水溶液在 ${temperature} 時的 K_w=${condition.kwText}，且 [OH⁻]=${ohText} M。它是酸性、中性還是鹼性？`
                ]);

                const hPair = threshold * factor;
                const ohPair = condition.kw / hPair;
                const pairClass = classifyH(hPair, threshold);
                questionSet({
                    template:'acidity-ion-product-and-classification', factId:`${condition.id}-ion-pair-${index}`,
                    answer:pairClass, distractors:classWrong(pairClass), type:'酸鹼性判斷｜Kw、[H⁺] 與 [OH⁻] 綜合',
                    basis:`同一溫度下 [H⁺][OH⁻]=K_w；中性時兩者相等，皆為 √K_w。`,
                    steps:`檢查乘積：(${fmtSci(hPair)})(${fmtSci(ohPair)})=${condition.kwText}。再比較 [H⁺]=${fmtSci(hPair)} M 與 [OH⁻]=${fmtSci(ohPair)} M；${pairClass === '酸性' ? '[H⁺] 較大' : pairClass === '鹼性' ? '[OH⁻] 較大' : '兩者相等'}。`,
                    conclusion:`符合 K_w 的條件，溶液為${pairClass}。`, misconception:'先用乘積檢查離子濃度是否與 K_w 相符，再以 [H⁺] 和 [OH⁻] 的大小關係判斷酸鹼性。'
                }, [
                    `在 ${kwContext} 下，某溶液 [H⁺]=${fmtSci(hPair)} M、[OH⁻]=${fmtSci(ohPair)} M。依離子乘積與濃度大小判斷其酸鹼性。`,
                    `一份溶液在 ${temperature} 時測得 [H⁺]=${fmtSci(hPair)} M、[OH⁻]=${fmtSci(ohPair)} M。若該溫度 K_w=${condition.kwText}，此結果代表何種酸鹼性？`,
                    `某水溶液在 ${temperature} 的兩種離子濃度分別為 [H⁺]=${fmtSci(hPair)} M 與 [OH⁻]=${fmtSci(ohPair)} M。已知 K_w=${condition.kwText}，判斷溶液性質。`
                ]);
            });

            [-0.8, -0.3, 0, 0.35, 0.9].forEach((offset, index) => {
                const pH = Number((neutralPH + offset).toFixed(2));
                const pHClass = pH < neutralPH - 0.001 ? '酸性' : pH > neutralPH + 0.001 ? '鹼性' : '中性';
                questionSet({
                    template:'acidity-ph-vs-pkw-half', factId:`${condition.id}-ph-${index}`,
                    answer:pHClass, distractors:classWrong(pHClass), type:'酸鹼性判斷｜pH 與 pKw/2 比較',
                    basis:`pH+pOH=pK_w；中性時 pH=pOH，因此中性 pH=pK_w/2=${fmtPH(neutralPH)}。`,
                    steps:`將 pH=${fmtPH(pH)} 與中性基準 pK_w/2=${fmtPH(neutralPH)} 比較。${pHClass === '酸性' ? 'pH 較小，溶液偏酸。' : pHClass === '鹼性' ? 'pH 較大，溶液偏鹼。' : 'pH 等於中性基準。'}`,
                    conclusion:`此溶液為${pHClass}。`, misconception:'只有在 25°C 且 pKw=14 時中性 pH 才是 7；其他溫度要比較 pH 與 pKw/2。'
                }, [
                    `在 ${pKwContext} 下，某溶液 pH=${fmtPH(pH)}。判斷其酸鹼性。`,
                    `某水溶液在 ${temperature} 的 pH 為 ${fmtPH(pH)}，且該溫度 pK_w=${condition.pKwText}。它呈何性？`,
                    `已知 ${temperature} 下 pK_w=${condition.pKwText}。一份溶液的 pH=${fmtPH(pH)}，請判斷酸鹼性。`
                ]);

                questionSet({
                    template:'acidity-ph-from-kw-derived-neutral-point', factId:`${condition.id}-kw-ph-${index}`,
                    answer:pHClass, distractors:classWrong(pHClass), type:'酸鹼性判斷｜由 Kw 推得 pKw 與中性 pH',
                    basis:`先由 pK_w=−log K_w 求出 pK_w，再用中性時 pH=pK_w/2。`,
                    steps:`pK_w=−log(${condition.kwText})≈${condition.pKwText}；中性 pH≈${condition.pKwText}/2=${fmtPH(neutralPH)}。題給 pH=${fmtPH(pH)}，${pHClass === '酸性' ? '低於' : pHClass === '鹼性' ? '高於' : '等於'}中性 pH，因此判為${pHClass}。`,
                    conclusion:`該溶液呈${pHClass}。`, misconception:'不要只背中性 pH=7；先由當下溫度的 Kw 求 pKw，再除以 2 得中性點。'
                }, [
                    `${temperature} 時 K_w=${condition.kwText}。某溶液 pH=${fmtPH(pH)}，不預設 pK_w，判斷其酸鹼性。`,
                    `已知 ${temperature} 時 K_w=${condition.kwText}，一份溶液的 pH 為 ${fmtPH(pH)}。先由 K_w 找出中性 pH，再判斷溶液性質。`,
                    `某溫度下水的離子積為 ${condition.kwText}，溶液 pH=${fmtPH(pH)}。此溶液為酸性、中性或鹼性？`
                ]);

                const pOH = Number((condition.pKw - pH).toFixed(2));
                const pOHClass = pOH > neutralPH + 0.001 ? '酸性' : pOH < neutralPH - 0.001 ? '鹼性' : '中性';
                questionSet({
                    template:'acidity-poh-vs-pkw-half', factId:`${condition.id}-poh-${index}`,
                    answer:pOHClass, distractors:classWrong(pOHClass), type:'酸鹼性判斷｜pOH 與 pKw/2 比較',
                    basis:`中性時 pOH=pK_w/2=${fmtPH(neutralPH)}；pOH 高於此值代表 [OH⁻] 較低。`,
                    steps:`比較 pOH=${fmtPH(pOH)} 與 pK_w/2=${fmtPH(neutralPH)}。${pOHClass === '酸性' ? 'pOH 較大，[OH⁻] 較小，因此偏酸。' : pOHClass === '鹼性' ? 'pOH 較小，[OH⁻] 較大，因此偏鹼。' : 'pOH 等於中性基準。'}`,
                    conclusion:`此溶液為${pOHClass}。`, misconception:'pOH 的判斷方向與 pH 相反：pOH 大於 pKw/2 為酸性，小於 pKw/2 為鹼性。'
                }, [
                    `在 ${pKwContext} 下，某溶液 pOH=${fmtPH(pOH)}。判斷溶液酸鹼性。`,
                    `一份溶液在 ${temperature} 時 pOH 為 ${fmtPH(pOH)}，且 pK_w=${condition.pKwText}。此溶液呈何性？`,
                    `已知 ${temperature} 下 pK_w=${condition.pKwText}；若 pOH=${fmtPH(pOH)}，溶液屬於哪一類？`
                ]);

                const comboAnswer = `pOH ${fmtPH(pOH)}，${pOHClass}`;
                const comboWrong = unique([
                    `pOH ${fmtPH(pH)}，${pOHClass}`,
                    `pOH ${fmtPH(pOH)}，${pOHClass === '酸性' ? '鹼性' : pOHClass === '鹼性' ? '酸性' : '酸性'}`,
                    `pOH ${fmtPH(pOH + 1)}，${pOHClass}`,
                    `pOH ${fmtPH(pOH - 1)}，${pOHClass === '中性' ? '鹼性' : '中性'}`
                ]);
                questionSet({
                    template:'acidity-pH-pOH-pKw-conversion', factId:`${condition.id}-convert-${index}`,
                    answer:comboAnswer, distractors:comboWrong, type:'酸鹼性判斷｜pH、pOH 與 pKw 互換',
                    basis:`任一溫度下 pH+pOH=pK_w=${condition.pKwText}；中性點為 pK_w/2=${fmtPH(neutralPH)}。`,
                    steps:`pOH=pK_w−pH=${condition.pKwText}−${fmtPH(pH)}=${fmtPH(pOH)}。再比較 pOH 與 pK_w/2=${fmtPH(neutralPH)}，判定為${pOHClass}。`,
                    conclusion:`pOH 約為 ${fmtPH(pOH)}，溶液呈${pOHClass}。`, misconception:'非 25°C 時 pH+pOH=pKw，不一定等於 14；先求 pOH，再與 pKw/2 比較。'
                }, [
                    `${temperature} 時某溶液 pH=${fmtPH(pH)}，已知 pK_w=${condition.pKwText}。先求 pOH，再判斷酸鹼性。`,
                    `在 pK_w=${condition.pKwText} 的溫度下，若 pH=${fmtPH(pH)}，下列哪組 pOH 與酸鹼性判斷正確？`,
                    `某溫度的 pK_w=${condition.pKwText}。一份溶液 pH=${fmtPH(pH)}，求其 pOH 及溶液性質。`
                ]);
            });
        });
        return out;
    }

    function buildIndicators() {
        const out = [];
        if (!((DATA().indicators || []).length)) return out;
        const indicators = DATA().indicators;
        const methyl = indicators.find(x => x.id === 'indicator-methyl-orange');
        const btb = indicators.find(x => x.id === 'indicator-btb');
        const phenol = indicators.find(x => x.id === 'indicator-phenolphthalein');
        if (!methyl || !btb || !phenol) return out;
        const bounds = ['3.1', '4.4', '6.0', '7.6', '8.2', '10.0'];
        const ranges = [2.5, 3.7, 5.2, 6.8, 7.9, 9.0, 11];
        const interval = (first, last) =>
            [bounds[first - 1], 'pH', bounds[last]].filter(Boolean).join('＜');
        const color = (item, pH) => {
            if (item === methyl) return pH < 3.1 ? '紅色' : pH < 4.4 ? '橙色' : '黃色';
            if (item === btb) return pH < 6 ? '黃色' : pH < 7.6 ? '綠色' : '藍色';
            if (item === phenol) return pH < 8.2 ? '無色' : pH < 10 ? '淡粉紅色' : '粉紅色';
            return '未知';
        };
        const triplets = [[methyl, btb], [methyl, phenol], [btb, phenol]];
        triplets.forEach((pair, pairIndex) => {
            const signatures = new Map();
            ranges.forEach((midpoint, index) => {
                const signature = pair.map(indicator => `${indicator.name}：${color(indicator, midpoint)}`).join('；');
                if (!signatures.has(signature)) signatures.set(signature, []);
                signatures.get(signature).push(index);
            });
            [...signatures.entries()].forEach(([signature, matches], sigIndex) => {
                const first = matches[0], last = matches[matches.length - 1];
                if (last - first + 1 !== matches.length) return;
                const answer = interval(first, last);
                const distractors = [
                    ...[first - 1, last + 1].filter(index => index >= 0 && index < ranges.length).map(index => ({
                        value:interval(index, index),
                        reason:`在這個區間，${pair.filter(indicator => color(indicator, ranges[index]) !== color(indicator, ranges[first]))
                            .map(indicator => `${indicator.name} 會呈${color(indicator, ranges[index])}`).join('、')}，與觀察不符。`
                    })),
                    { value:interval(Math.max(0, first - 1), Math.min(ranges.length - 1, last + 1)),
                        reason:'此範圍太寬，有一部分的 pH 無法同時符合兩個顏色條件。' }
                ];
                const stems = [
                    `取同一溶液的兩份試樣，分別加指示劑，結果為 ${signature}。哪個選項是完整的 pH 範圍？`,
                    `指示劑觀察：${signature}。求同時符合兩項觀察的完整 pH 範圍。`,
                    `${pair[0].range}；${pair[1].range}。若觀察到 ${signature}，求 pH 的完整範圍。`
                ];
                addStyled(out, {
                    template:'combined-indicator-interval', factId:`ind-combo-${pairIndex}-${sigIndex}`,
                    answer, distractors, type:'指示劑｜多觀察條件交集', displayMode:'text',
                    basis:`每一種指示劑只提供 pH 的區間限制；要取兩項觀察所允許範圍的交集。`,
                    steps:`依變色範圍逐一對照 ${signature}，兩項限制的交集為 ${answer}。以區間近似判讀，略去變色端點。`,
                    conclusion:`符合觀察的範圍為 ${answer}。`,
                    misconception:'單一指示劑的顏色通常只限制 pH 區間；不要把顏色直接等同於酸性、中性或鹼性的唯一值。'
                }, stems);
            });
        });
        return out;
    }

    function buildConcentration(subtype) {
        const out = [];
        const emit = (template, id, stems, answer, wrong, basis, steps, mistake) => {
            const values = unique(wrong.map(String).filter(v => key(v) !== key(String(answer))));
            if (values.length < 2) return;
            const reasons = Object.fromEntries(values.map(v => [key(v), `選擇 ${v} 與題目條件不符。${mistake} ${steps}`]));
            addStyled(out, {template, factId:id, answer:String(answer), distractors:values, type:`濃度與溶解度｜${template}`, basis, steps, conclusion:`答案為 ${answer}。`, misconception:mistake, optionRationales:reasons}, stems);
        };
        const calc = (template, id, stems, answer, unit, steps, mistake, ...errors) => {
            const display = `${num(answer)}${unit}`;
            addStyled(out, {
                template, factId:id, answer:display, distractors:calculationErrors(unit.trim(), ...errors).map(option => ({
                    ...option, value:unit.startsWith(' ') ? option.value : option.value.replace(' ', '')
                })),
                type:`濃度與溶解度｜${template}`, basis:'依題目要求辨認溶質、溶劑與溶液。',
                steps, conclusion:`答案為 ${display}。`, misconception:mistake
            }, stems);
        };
        if (subtype==='expressions') {
            const formulas=[
                {id:'molarity',name:'莫耳濃度', formula:'溶質莫耳數／溶液體積（L）',unit:'mol/L 溶液'},
                {id:'molality',name:'重量莫耳濃度',formula:'溶質莫耳數／溶劑質量（kg）',unit:'mol/kg 溶劑'},
                {id:'masspercent',name:'重量百分濃度',formula:'溶質質量／溶液質量×100%',unit:'g 溶質／100 g 溶液'},
                {id:'volumepercent',name:'體積百分濃度',formula:'溶質體積／溶液體積×100%',unit:'mL 溶質／100 mL 溶液'},
                {id:'massvolume',name:'質量體積百分濃度',formula:'溶質質量（g）／溶液體積（mL）×100%',unit:'g 溶質／100 mL 溶液'},
                {id:'massconcentration',name:'質量濃度',formula:'溶質質量（g）／溶液體積（L）',unit:'g 溶質／L 溶液'},
                {id:'fraction',name:'溶質莫耳分率',formula:'溶質莫耳數／總莫耳數',unit:'無單位'},
                {id:'ppm',name:'質量 ppm',formula:'溶質質量／溶液質量×10⁶',unit:'mg 溶質／kg 溶液'}
            ];
            formulas.forEach(f=>{
                emit('濃度名稱→公式',f.id,[`${f.name}的公式為何？`,`哪個式子表示${f.name}？`],f.formula,formulas.map(x=>x.formula),'先辨識分子及分母。',`${f.name}＝${f.formula}。`,'溶液與溶劑不同，莫耳數與質量也不可混用。');
                emit('公式→濃度名稱',f.id,[`${f.formula}，代表何種濃度？`,`哪種濃度可用「${f.formula}」表示？`],f.name,formulas.map(x=>x.name),'由公式的分子、分母與倍率辨認。',`${f.formula} 定義的是${f.name}。`,'注意是每公斤溶劑還是每公升溶液。');
                emit('濃度名稱→單位',f.id,[`${f.name}可使用哪個單位？`,`下列何者是${f.name}的表示方式？`],f.unit,formulas.map(x=>x.unit),'單位反映公式的分子與分母。',`${f.name}可表示為 ${f.unit}。`,'莫耳分率無單位，溶液體積與溶劑質量不能互換。');
                emit('單位→濃度名稱',f.id,[`「${f.unit}」可表示哪一種濃度？`,`下列何種濃度使用 ${f.unit}？`],f.name,formulas.map(x=>x.name),'逐一比對單位與定義。',`${f.unit} 對應${f.name}。`,'先核對單位中的溶質、溶劑及溶液。');
            });
            const solutes=[{id:'NaCl',name:'食鹽',formula:'NaCl',mw:58.5},{id:'NaOH',name:'氫氧化鈉',formula:'NaOH',mw:40},{id:'glucose',name:'葡萄糖',formula:'C₆H₁₂O₆',mw:180}];
            solutes.forEach(s=>[0.07,0.12,0.18,0.36,0.48].forEach((n,i)=>[0.25,0.4,0.5,0.8].forEach((v,j)=>{
                const m=n*s.mw, c=n/v, id=`${s.id}-${i}-${j}`, label=(i+j)%2?s.name:s.formula;
                calc('質量與體積→莫耳濃度',id,[`${num(m)} g ${label}配成 ${num(v*1000)} mL 溶液，濃度為何？（莫耳質量 ${s.mw} g/mol）`,`溶解 ${num(m)} g ${label}並定容至 ${num(v*1000)} mL，求莫耳濃度。（莫耳質量 ${s.mw} g/mol）`],c,' M',`n=${num(m)}÷${s.mw}=${num(n)} mol；C=${num(n)}÷${v}=${num(c)} M。`,'mL 須換成 L，且應用溶液的最終體積。', [n/(v*1000),'把 mL 當作 L。'],[m/v,'用質量直接除體積，漏換算莫耳數。'],[v/n,'顛倒莫耳數與體積。']);
                calc('莫耳濃度→溶質質量',id,[`配製 ${num(v*1000)} mL、${num(c)} M ${label}溶液需幾克？（莫耳質量 ${s.mw} g/mol）`,`要配製 ${num(v*1000)} mL 的 ${num(c)} M ${label}，應稱取多少克？（莫耳質量 ${s.mw} g/mol）`],m,' g',`n=CV=${num(c)}×${v}=${num(n)} mol；質量=${num(n)}×${s.mw}=${num(m)} g。`,'先由濃度乘以公升數求莫耳數，再乘莫耳質量。', [m*1000,'直接代入 mL。'],[n,'算到莫耳數便當成質量。'],[n/s.mw,'把莫耳數除以莫耳質量。']);
                calc('質量與莫耳濃度→體積',id,[`${num(m)} g ${label}配成 ${num(c)} M，需定容至幾 mL？（莫耳質量 ${s.mw} g/mol）`,`將 ${num(m)} g ${label}配為 ${num(c)} M，溶液體積是多少 mL？（莫耳質量 ${s.mw} g/mol）`],v*1000,' mL',`n=${num(m)}÷${s.mw}=${num(n)} mol；V=n/C=${num(n)}÷${num(c)}=${v} L=${v*1000} mL。`,'先以質量除莫耳質量，再以莫耳數除濃度。', [v,'漏把 L 換成 mL。'],[m/c*1000,'把溶質質量當莫耳數。'],[c/n*1000,'顛倒莫耳數與濃度。']);
            })));
            [0.07,0.12,0.18,0.27].forEach((w,i)=>[200,350,600,850].forEach((total,j)=>{
                const sol=total*w, kg=(total-sol)/1000, id=`${i}-${j}`;
                calc('質量→重量百分率',id,[`${num(sol)} g 溶質溶於 ${num(kg*1000)} g 水，重量百分濃度為何？`,`將 ${num(sol)} g 溶質加入 ${num(kg*1000)} g 水，求重量百分濃度。`],w*100,'%',`溶液質量=${num(sol)}+${num(kg*1000)}=${num(total)} g；百分濃度=${num(sol)}÷${num(total)}×100%=${num(w*100)}%。`,'重量百分濃度的分母是溶液總質量。', [sol/(kg*1000)*100,'用溶劑質量作分母。'],[w,'漏乘 100。'],[(1-w)*100,'算成溶劑的質量百分率。']);
                calc('重量百分率→溶質質量',id,[`${num(total)} g、${num(w*100)}%（w/w）溶液含幾克溶質？`,`重量濃度 ${num(w*100)}% 的溶液 ${num(total)} g，溶質多少克？`],sol,' g',`溶質質量=${num(total)}×${num(w)}=${num(sol)} g。`,'百分比須以溶液總質量為基準。', [total*(1-w),'算的是溶劑質量。'],[total*w*100,'直接乘百分率的數字，漏除 100。'],[total/(w*100),'誤將百分濃度的數字放在分母。']);
            }));
            [12,17.5,28,35].forEach((percent,i)=>[125,240,375,650].forEach((vol,j)=>{
                const amount=percent*vol/100,id=`${i}-${j}`;
                for(const [kind,u] of [['體積百分濃度','mL'],['質量體積百分濃度','g']]){
                    calc(`${kind}→溶質量`,id,[`${vol} mL 的 ${percent}% ${kind}溶液，含溶質多少 ${u}？`,`要配製 ${vol} mL、${percent}% 的${kind}溶液，需溶質多少 ${u}？`],amount,` ${u}`,`${percent}% 表示每 100 mL 溶液含 ${percent} ${u} 溶質；${vol} mL 含 ${num(amount)} ${u}。`,'百分濃度的分母是最終溶液體積。', [percent,'沿用每 100 mL 的溶質量，漏依總體積調整。'],[percent*100/vol,'把實際體積與 100 mL 的比例顛倒。'],[percent*vol/1000,'由百分比換算時多除了一次10。']);
                    calc(`溶質量→${kind}`,id,[`${amount} ${u} 溶質配成 ${vol} mL 溶液，其${kind}為何？`,`將 ${amount} ${u} 溶質配製成 ${vol} mL，求${kind}。`],percent,'%',`${amount}÷${vol}×100%=${percent}%。`,'先確認質量或體積的表示基準。', [amount/vol,'求出比值後漏乘 100。'],[percent/10,'換算百分比時少乘了10。'],[100-percent,'誤算成100%減去所求濃度。']);
                }
            }));
            [0.07,0.12,0.18,0.35,0.48].forEach((n,i)=>[0.24,0.35,0.6,0.85].forEach((kg,j)=>{
                // 反問須從題面數值回算，避免把隱藏的小數位帶入答案。
                const molality=+num(n/kg), x=+num(n/(n+kg*1000/18));
                const fractionFromM=molality/(molality+1000/18),mFromX=x/((1-x)*.018);
                const id=`${i}-${j}`;
                calc('莫耳數與溶劑→重量莫耳濃度',id,[`${num(n)} mol 溶質溶於 ${kg*1000} g 水，重量莫耳濃度為何？`,`將 ${num(n)} mol 溶質加入 ${kg*1000} g 水，求重量莫耳濃度。`],molality,' mol/kg',`${kg*1000} g=${kg} kg；m=${num(n)}÷${kg}=${num(molality)} mol/kg。`,'重量莫耳濃度用溶劑質量且單位為 kg。', [n/(kg*1000),'將 g 當作 kg。'],[n*kg,'把除以溶劑質量寫成乘法。'],[kg/n,'顛倒莫耳數與溶劑公斤數。']);
                calc('重量莫耳濃度→溶質莫耳數',id,[`${kg*1000} g 水配成 ${num(molality)} mol/kg 溶液，含溶質幾 mol？`,`溶劑為 ${kg*1000} g 水、重量莫耳濃度 ${num(molality)} mol/kg，求溶質莫耳數。`],molality*kg,' mol',`溶質莫耳數＝${num(molality)} × ${kg} ≈ ${num(molality*kg)} mol。`,'重量莫耳濃度需乘溶劑的公斤數。', [molality*kg*1000,'將 g 當成 kg 直接相乘。'],[molality/kg,'將濃度除以溶劑公斤數。'],[molality,'沿用每 1 kg 溶劑的莫耳數。']);
                calc('重量莫耳濃度→莫耳分率',id,[`水溶液重量莫耳濃度為 ${num(molality)} mol/kg，溶質莫耳分率約為何？（水 18 g/mol）`,`某水溶液為 ${num(molality)} mol/kg，求溶質莫耳分率。（水 18 g/mol）`],fractionFromM,'',`取 1 kg 水，水為 1000 ÷ 18 mol。溶質莫耳分率＝${molality} ÷（${molality} ＋ 1000 ÷ 18）≈ ${num(fractionFromM)}。`,'莫耳分率分母須包含全部成分的莫耳數。', [1-x,'算出溶劑的莫耳分率。'],[n/(kg*1000/18),'分母只算溶劑莫耳數。'],[n/(n+kg),'把溶劑公斤數當成莫耳數。']);
                calc('莫耳分率→重量莫耳濃度',id,[`水溶液溶質莫耳分率約 ${num(x)}，重量莫耳濃度約為何？（水 18 g/mol）`,`溶質莫耳分率約 ${num(x)} 的水溶液，重量莫耳濃度約為多少？（水 18 g/mol）`],mFromX,' mol/kg',`設溶液總量為 1 mol，水為 1−${num(x)} mol；m≈${num(x)}÷[(1−${num(x)})×0.018]≈${num(mFromX)} mol/kg。`,'由分率先還原溶質與溶劑莫耳比，再換算溶劑公斤數。', [x/.018,'以 1 mol 水作分母，漏扣溶質占的比例。'],[molality/1000,'算成 mol/g。'],[(1-x)/(x*.018),'對調溶質和溶劑的分率。']);
            }));
            [0.08,0.17,0.28,0.43].forEach((x,i)=>[0.75,1.4,2.5,3.2].forEach((total,j)=>{
                const n=x*total,id=`${i}-${j}`;
                calc('莫耳數→莫耳分率',id,[`溶液含 ${num(n)} mol 溶質及 ${num(total-n)} mol 溶劑，溶質莫耳分率為何？`,`溶質 ${num(n)} mol、溶劑 ${num(total-n)} mol，求溶質莫耳分率。`],x,'',`x=${num(n)}÷(${num(n)}+${num(total-n)})=${num(x)}。`,'分母是溶質與溶劑的莫耳數總和。', [1-x,'求出溶劑的莫耳分率。'],[n/(total-n),'分母只算溶劑。'],[n/(total+n),'計算總莫耳數時重複計入溶質。']);
                calc('莫耳分率→溶質莫耳數',id,[`溶質莫耳分率 ${x}，總莫耳數 ${total} mol；溶質有幾 mol？`,`混合液共 ${total} mol，溶質分率 ${x}，溶質為多少 mol？`],n,' mol',`溶質莫耳數=${x}×${total}=${num(n)} mol。`,'莫耳分率要乘總莫耳數。', [(1-x)*total,'算的是溶劑莫耳數。'],[x,'把莫耳分率直接當莫耳數。'],[total/x,'把乘上莫耳分率寫成除法。']);
            }));
            [3,12,35,120].forEach((ppm,i)=>[0.75,2.4,3.5].forEach((kg,j)=>{
                const mg=ppm*kg,id=`${i}-${j}`;
                calc('質量→ppm',id,[`${kg} kg 溶液含 ${num(mg)} mg 溶質，為幾 ppm（質量比）？`,`溶液 ${kg} kg 含溶質 ${num(mg)} mg，求質量 ppm。`],ppm,' ppm',`${num(mg)} mg÷${kg} kg=${ppm} mg/kg=${ppm} ppm。`,'質量 ppm 以溶液的總質量為分母。', [mg/(kg*1000),'以 g 為分母後把 mg/g 當作 ppm。'],[kg/mg,'顛倒溶質與溶液。'],[mg,'把溶質毫克數直接當成 ppm。']);
                calc('ppm→溶質質量',id,[`${kg} kg 溶液為 ${ppm} ppm（質量比），含溶質多少 mg？`,`質量比為 ${ppm} ppm 的 ${kg} kg 溶液中，溶質為幾 mg？`],mg,' mg',`${ppm} mg/kg×${kg} kg=${num(mg)} mg。`,'1 ppm（質量比）等於 1 mg/kg 溶液。', [ppm/kg,'將 ppm 除以溶液質量。'],[ppm*kg*1000,'把溶液克數當作公斤數。'],[ppm,'只報每公斤的毫克數。']);
            }));
            [0.12,0.18,0.25,0.32].forEach((w,i)=>[1.03,1.12,1.18,1.25].forEach((density,j)=>{
                const mw=40, molarity=+num(w*density*1000/mw), molality=+num(w*1000/(mw*(1-w)));
                const mFromC=molarity*1000/(density*1000-molarity*mw),pctFromC=molarity*mw/(density*10);
                const CfromM=molality*density*1000/(1000+molality*mw),pctFromM=100*molality*mw/(1000+molality*mw);
                const id=`${i}-${j}`;
                calc('重量百分率→莫耳濃度',id,[`某溶液 ${w*100}%（w/w），密度 ${density} g/mL。求莫耳濃度。（莫耳質量 40 g/mol）`,`某水溶液 ${w*100}%（w/w）、密度 ${density} g/mL，求莫耳濃度。（莫耳質量 40 g/mol）`],molarity,' M',`取 1 L 溶液，質量=${density}×1000 g；溶質=${num(w*density*1000)} g；C=${num(w*density*1000)}÷40=${num(molarity)} M。`,'百分率以溶液質量為分母；轉莫耳濃度需使用密度。', [w*1000/40,'代入 1 g/mL，漏用題給密度。'],[w*density*1000,'算出 g/L 後漏除莫耳質量。'],[w*density/40,'算的是 mol/mL。']);
                calc('莫耳濃度→重量百分率',id,[`某水溶液 ${num(molarity)} M、密度 ${density} g/mL，重量百分濃度為何？（莫耳質量 40 g/mol）`,`某水溶液 ${num(molarity)} M、密度 ${density} g/mL，求重量百分率。（莫耳質量 40 g/mol）`],pctFromC,'%',`1 L 溶液含 ${num(molarity)} mol，即 ${num(molarity*40)} g；溶液質量 ${density*1000} g，百分率=${num(pctFromC)}%。`,'質量百分率必須用溶液總質量作分母。', [molarity*40/10,'以 1 g/mL 代替題給密度。'],[100*molarity*40/(density*1000-molarity*40),'以溶劑質量作分母。'],[w,'漏乘 100。']);
                calc('莫耳濃度→重量莫耳濃度',id,[`某水溶液 ${num(molarity)} M、密度 ${density} g/mL，重量莫耳濃度約為何？（莫耳質量 40 g/mol）`,`某水溶液 ${num(molarity)} M、密度 ${density} g/mL，求重量莫耳濃度。（莫耳質量 40 g/mol）`],mFromC,' mol/kg',`取 1 L 溶液，溶質 ${num(molarity)} mol，其質量 ${num(molarity*40)} g；水質量=${density*1000}−${num(molarity*40)} g，故 m≈${num(mFromC)} mol/kg。`,'先用密度求溶液質量，再減去溶質質量以求溶劑公斤數。', [molarity/density,'把溶液公斤數當成溶劑公斤數。'],[molality/1000,'把克數直接當成公斤數。'],[molarity,'混淆 mol/L 和 mol/kg。']);
                calc('重量莫耳濃度→莫耳濃度',id,[`某水溶液 ${num(molality)} mol/kg、密度 ${density} g/mL，莫耳濃度約為何？（莫耳質量 40 g/mol）`,`某水溶液 ${num(molality)} mol/kg、密度 ${density} g/mL，求莫耳濃度。（莫耳質量 40 g/mol）`],CfromM,' M',`取 1 kg 水，溶質 ${num(molality)} mol，總質量≈${num(1000+molality*40)} g；除以密度得溶液體積，故 C≈${num(CfromM)} M。`,'重量莫耳濃度的分母是溶劑質量，計算莫耳濃度前須用密度轉為溶液體積。', [molality*density,'以溶劑質量當溶液總質量。'],[molarity/1000,'算的是 mol/mL。'],[molality,'混淆兩種濃度。']);
                calc('重量百分率→重量莫耳濃度',id,[`NaOH 水溶液 ${w*100}%（w/w），重量莫耳濃度為何？（NaOH：40 g/mol）`,`氫氧化鈉溶液重量百分濃度 ${w*100}%，求重量莫耳濃度。（莫耳質量 40 g/mol）`],molality,' mol/kg',`取 100 g 溶液，溶質 ${w*100} g，水 ${num((1-w)*100)} g；m=(${w*100}÷40)÷${num((1-w)/10)}=${num(molality)} mol/kg。`,'重量莫耳濃度的分母是溶劑質量，不是溶液質量。', [w*1000/40,'用溶液質量當分母。'],[molality/1000,'把溶劑克數當成公斤數。'],[w*100/40,'只算取 100 g 溶液時的溶質莫耳數。']);
                calc('重量莫耳濃度→重量百分率',id,[`NaOH 水溶液 ${num(molality)} mol/kg，重量百分濃度約為何？（NaOH：40 g/mol）`,`氫氧化鈉溶液 ${num(molality)} mol/kg，求重量百分率。（莫耳質量 40 g/mol）`],pctFromM,'%',`取 1 kg 水，溶質質量約 ${num(molality)}×40=${num(molality*40)} g；溶質除以溶液總質量，百分率≈${num(pctFromM)}%。`,'重量百分濃度要除以溶劑和溶質的總質量。', [molality*40/10,'分母用溶劑質量。'],[100*(1-w),'算了溶劑質量百分率。'],[w,'漏乘 100。']);
            }));
        }
        if (subtype==='influence') {
            const facts=[
                {id:'heat',condition:'密閉溶液加熱，體積增加且液相組成不變',changed:'莫耳濃度',stable:['重量百分濃度','重量莫耳濃度','莫耳分率'],rule:'溶液體積增加而溶質莫耳數不變，因此莫耳濃度下降；質量、莫耳數及其比值不變。'},
                {id:'water',condition:'向未飽和水溶液加水',changed:'重量百分濃度',stable:['溶質質量','溶質莫耳數','溶質粒子數'],rule:'加水使溶液總質量增加、溶質質量不變，重量百分濃度下降。'},
                {id:'evaporate',condition:'未飽和溶液僅蒸發部分水',changed:'重量百分濃度',stable:['溶質質量','溶質莫耳數','溶質粒子數'],rule:'水減少而溶質質量不變，溶液質量下降，重量百分濃度增加。'},
                {id:'dilute',condition:'溶液加水稀釋且無物質流失',changed:'溶質莫耳分率',stable:['溶質質量','溶質莫耳數','溶質粒子數'],rule:'加水增加溶劑莫耳數，溶質莫耳數不變，因此溶質莫耳分率下降。'}
            ];
            facts.forEach(f=>{
                if (f.id !== 'heat') f.condition += '（溶質不揮發、不解離且維持全溶）';
                emit('條件→改變',f.id,[`${f.condition}，下列何者改變？`,`${f.condition}時，哪個量會變化？`],f.changed,f.stable,'將改變前後的溶質量與分母逐一比較。',f.rule,'分清增加的是溶劑、溶液體積還是溶質。');
                f.stable.forEach((s,i)=>emit('條件→不變',`${f.id}-${i}`,[`${f.condition}，下列何者不變？`,`${f.condition}時，哪個量維持不變？`],s,[f.changed, f.id==='heat'?'質量濃度':'溶液總質量',f.id==='heat'?'溶液體積':'溶劑質量'],'依指定變化比較各量。',`${f.rule} ${s}在此條件下保持不變。`,'需依題目條件判斷，不可只依濃度名稱猜測。'));
            });
        }
        if(subtype==='atomicStandard'){
            const shifts=[{old:12,next:24},{old:12,next:18},{old:12,next:36},{old:12,next:30}];
            shifts.forEach(({old,next},i)=>{
                const ratio=next/old;
                emit('原子量標準改變→濃度數值',`affected-${i}`,
                    [`假設莫耳質量按新舊標準比縮放，樣品質量固定。原子量標準由 ${old} 改為 ${next}；哪種濃度數值會改變？`,`假設莫耳質量按 ${old}→${next} 的標準比同比縮放，同一溶液的質量百分率、重量莫耳濃度、質量 ppm，何者數值改變？`],
                    '重量莫耳濃度',['重量百分率','質量 ppm','質量體積百分率'],
                    '相對原子量標準改變會按比例改變莫耳質量；質量基準濃度不依賴莫耳數。',
                    `標準值放大 ${num(ratio)} 倍時，同一溶質質量所代表的莫耳數按反比改變；重量莫耳濃度因此改變。質量百分率與質量 ppm 只由質量比決定。`,
                    '分清以莫耳數為基準的濃度與以質量比為基準的濃度。');
            });
            [{old:12,next:24,m:3},{old:12,next:18,m:2.7},{old:12,next:36,m:4.5},{old:12,next:30,m:3.6}].forEach(({old,next,m},i)=>{
                const result=m*old/next,id=`molality-${i}`;
                calc('原子量標準改變→重量莫耳濃度',id,
                    [`假設莫耳質量按 ¹²C 標準 ${old}→${next} 同比縮放，樣品質量不變。原重量莫耳濃度 ${num(m)} m。新數值為何？`,`樣品質量固定，假設莫耳質量隨 ¹²C 標準 ${old}→${next} 同比縮放。原為 ${num(m)} m，新重量莫耳濃度為何？`],
                    result,' m',`莫耳質量按標準倍率 ${num(next/old)} 改變；固定溶質質量下，莫耳數反比改變。新 m=${num(m)}×${old}/${next}=${num(result)} m。`,
                    '在此假設下，莫耳數和重量莫耳濃度都與莫耳質量成反比。',
                    [m*next/old,'誤用正比，應依莫耳質量的倍率取反比。'],
                    [m,'仍用原本的重量莫耳濃度，未換算莫耳數。'],
                    [m/next,'只除以新標準值，漏用舊標準值求比例。']);
            });
        }
        if(subtype==='dilution'){
            const cases=[
                {c:1.8,v:20,v2:50},{c:1.25,v:48,v2:125},{c:2.4,v:36,v2:90},
                {c:1.6,v:75,v2:240},{c:0.85,v:120,v2:300},{c:2.75,v:35,v2:140},
                {c:3.2,v:45,v2:180},{c:0.72,v:85,v2:250},{c:1.35,v:64,v2:160},
                {c:2.1,v:23,v2:115},{c:0.95,v:147,v2:420},{c:1.45,v:63,v2:210}
            ];
            cases.forEach(({c,v,v2:finalV},i)=>{
                const c2=c*v/finalV,id=`${i}`;
                calc('稀釋→濃度',id,[`${v} mL、${c} M 原液定容至 ${finalV} mL，濃度為何？`,`將 ${v} mL ${c} M 溶液稀釋至 ${finalV} mL，求濃度。`],c2,' M',`溶質莫耳數不變；C₂=C₁V₁/V₂=${c}×${v}/${finalV}=${num(c2)} M。`,'定容體積是最終體積，並非加水量。', [c*finalV/v,'顛倒原液與定容體積。'],[c*v/(v+finalV),'把定容體積誤認成加水量。'],[c,'沿用原液濃度。']);
                calc('目標濃度→原液體積',id,[`配製 ${finalV} mL、${num(c2)} M 溶液，需取 ${c} M 原液多少 mL？（取至整數）`,`用 ${c} M 原液配成 ${finalV} mL、${num(c2)} M，取原液幾 mL？（取至整數）`],v,' mL',`V₁=C₂V₂/C₁=${num(c2)}×${finalV}/${c}=${v} mL。`,'使用稀釋前後溶質莫耳數相等。', [c*finalV/c2,'顛倒濃度比。'],[finalV-v,'算了加水量。'],[finalV,'把配製體積當成原液用量。']);
                calc('稀釋→加水量',id,[`${v} mL ${c} M 原液稀釋為 ${num(c2)} M，體積可加，需加水多少 mL？`,`將 ${v} mL、${c} M 溶液稀釋至 ${num(c2)} M，體積可加，需加水多少？`],finalV-v,' mL',`V₂=${v}×${c}/${num(c2)}=${finalV} mL；加水量=${finalV}−${v}=${finalV-v} mL。`,'加水量等於最終體積減原液體積。', [finalV,'求出總體積後漏減原液。'],[finalV+v,'求完總體積後又加上原液。'],[v,'將原液體積誤作加水量。']);
            });
        }
        if(subtype==='mixing'){
            const cases=[
                {c1:.8,v1:75,c2:1.4,v2:125},{c1:1.25,v1:120,c2:.65,v2:80},
                {c1:2.4,v1:36,c2:.9,v2:164},{c1:.72,v1:240,c2:1.85,v2:60},
                {c1:1.6,v1:86,c2:2.3,v2:114},{c1:.95,v1:140,c2:1.55,v2:100},
                {c1:2.75,v1:48,c2:.8,v2:152},{c1:1.15,v1:240,c2:2.4,v2:60}
            ];
            cases.forEach(({c1,v1,c2,v2},i)=>{
                const final=(c1*v1+c2*v2)/(v1+v2),id=`${i}`;
                calc('混合→莫耳濃度',id,[`${v1} mL、${c1} M NaCl 與 ${v2} mL、${c2} M NaCl 混合，體積可加，濃度為何？`,`食鹽水 ${c1} M ${v1} mL 與 ${c2} M ${v2} mL 混合，體積可加，求濃度。`],final,' M',`C=(${c1}×${v1}+${c2}×${v2})/(${v1}+${v2})=${num(final)} M。`,'先加總溶質莫耳數，再除以總體積。', [(c1+c2)/2,'直接平均兩杯濃度，漏依體積加權。'],[(c1*v1+c2*v2)/v1,'分母只算第一杯體積。'],[(c1*v1+c2*v2)/v2,'分母只算第二杯體積。']);
                calc('混合濃度→體積',id,[`${v1} mL、${c1} M NaCl 與 ${c2} M NaCl 混合後濃度為${num(final)} M。假設體積可加成，需加入多少mL的${c2} M NaCl溶液？（取至整數）`,`食鹽水 ${c1} M ${v1} mL 加入 ${c2} M 溶液後為 ${num(final)} M，體積可加，後者幾 mL？（取至整數）`],v2,' mL',`由 ${c1}×${v1}+${c2}V=${num(final)}(${v1}+V)，解得 V≈${v2} mL。`,'需考慮兩溶液體積與溶質莫耳數。', [v1,'把兩杯假設成等體積。'],[v1+v2,'答成混合後的總體積。'],[v1*c1/c2,'誤以為兩杯溶液中溶質的莫耳數相同。']);
            });
        }
        if(subtype==='changes'){
            const cases=[
                {total:180,w:.12,water:25},{total:275,w:.18,water:45},{total:420,w:.25,water:80},
                {total:350,w:.14,water:62},{total:240,w:.22,water:36},{total:525,w:.16,water:95},
                {total:165,w:.28,water:24},{total:460,w:.11,water:72},{total:315,w:.24,water:55}
            ];
            cases.forEach(({total,w,water},i)=>{
                const sol=total*w, id=`${i}`;
                calc('蒸發→濃度',id,[`${total} g、${w*100}% 水溶液蒸發 ${water} g 水，全部原溶質仍溶解，濃度為何？`,`將 ${total} g、${w*100}% 水溶液蒸發 ${water} g 水，無固體析出；求重量百分率。`],sol/(total-water)*100,'%',`溶質=${total}×${w}=${sol} g；溶液剩 ${total-water} g，濃度=${sol}/${total-water}×100%=${num(sol/(total-water)*100)}%。`,'蒸發後分母要扣除水，溶質質量不變。', [100*w,'沒有扣除蒸發的水。'],[sol/(total+water)*100,'把減少的水誤作加水。'],[sol/(total-sol-water)*100,'分母只剩溶劑質量。']);
                const target=sol/(total+water)*100;
                calc('加水→濃度',id,[`${total} g、${w*100}% 水溶液加 ${water} g 水，濃度為何？`,`重量濃度 ${w*100}% 的 ${total} g 水溶液，加入 ${water} g 水後為多少％？`],target,'%',`溶質 ${sol} g 不變，溶液質量=${total}+${water}=${total+water} g；濃度=${num(target)}%。`,'加水後溶質不變，溶液總質量增加。', [100*w,'沿用原本的濃度。'],[sol/(total-water)*100,'加入水卻減少分母。'],[sol/(total-sol+water)*100,'分母用加水後的溶劑質量。']);
                calc('目標濃度→加水量',id,[`${total} g、${w*100}% 水溶液稀釋至 ${num(target)}%，需加水多少克？`,`將 ${total} g、${w*100}% 水溶液調為 ${num(target)}%，應加水幾克？`],water,' g',`溶質 ${sol} g；最終溶液約 ${sol}/(${num(target)}/100)=${total+water} g，故加水約 ${water} g。`,'先固定溶質質量，再反求最終溶液質量。', [total+water,'把最終溶液質量當加水量。'],[total-sol+water,'算的是最後的總水量。'],[sol,'把固定的溶質質量當作加水量。']);
                calc('加入溶質→濃度',id,[`${total} g、${w*100}% 水溶液加入 ${water} g 原溶質並全部溶解，重量百分濃度約為何？`,`向 ${total} g、${w*100}% 水溶液加入 ${water} g 原溶質並完全溶解，求重量百分率。`],(sol+water)/(total+water)*100,'%',`溶質由 ${sol} g 增至 ${sol+water} g，溶液質量增至 ${total+water} g；濃度≈${num((sol+water)/(total+water)*100)}%。`,'加入溶質時分子與分母都增加。', [(sol+water)/total*100,'增加溶質後分母未加上溶質質量。'],[sol/(total+water)*100,'把加入溶質誤當加水。'],[(sol+water)/(total-sol)*100,'分母使用溶劑質量。']);
            });
        }
        if(subtype==='solubility'||subtype==='saturation'){
            const cases=[
                {cold:23,difference:7,water:85},{cold:37,difference:13,water:125},
                {cold:46,difference:18,water:180},{cold:58,difference:27,water:240},
                {cold:31,difference:16,water:135},{cold:64,difference:11,water:275},
                {cold:42,difference:23,water:95},{cold:75,difference:19,water:160},
                {cold:28,difference:9,water:225},{cold:53,difference:32,water:115}
            ];
            cases.forEach(({cold,difference,water},i)=>{
                const hot=cold+difference, dissolved=cold*water/100, crystal=difference*water/100,id=`${i}`;
                if(subtype==='solubility'){
                    calc('溶解度→飽和溶質量',id,[`某固體溶解度為 ${cold} g／100 g 水。${water} g 水最多溶解多少克？`,`溶解度 ${cold} g／100 g 水，${water} g 水可溶多少克至飽和？`],dissolved,' g',`最大溶解量=${cold}×${water}/100=${num(dissolved)} g。`,'溶解度的分母是水，不是飽和溶液。', [cold,'直接報每 100 g 水的可溶量。'],[cold*100/water,'顛倒實際水量和 100 g 的比例。'],[cold*water/(100+cold),'把水量當飽和溶液質量。']);
                    calc('飽和溶質量→水量',id,[`某固體溶解度 ${cold} g／100 g 水，溶解 ${num(dissolved)} g 至少需多少克水？`,`溶解 ${num(dissolved)} g 固體，溶解度 ${cold} g／100 g 水；至少需多少克水？`],water,' g',`水量=${num(dissolved)}×100/${cold}=${water} g。`,'用溶質量與溶解度反求水量。', [water+dissolved,'算的是飽和溶液質量。'],[dissolved*cold/100,'顛倒水和溶質的比例。'],[100,'沿用溶解度的 100 g 水基準。']);
                    calc('溶解度→飽和重量百分率',id,[`固體溶解度 ${cold} g／100 g 水，飽和溶液重量百分濃度約為何？`,`溶解度 ${cold} g／100 g 水，求飽和溶液的重量百分率。`],cold/(100+cold)*100,'%',`取 100 g 水與 ${cold} g 溶質；濃度=${cold}/(${cold}+100)×100%≈${num(cold/(100+cold)*100)}%。`,'飽和溶液質量包含水及已溶解溶質。', [cold,'分母只用水的質量。'],[10000/(100+cold),'算成水的質量百分率。'],[cold/(100+cold),'求比值後漏乘 100。']);
                    calc('飽和重量百分率→溶解度',id,[`飽和溶液為 ${num(cold/(100+cold)*100)}%（w/w），溶解度約為多少 g／100 g 水？`,`飽和水溶液濃度 ${num(cold/(100+cold)*100)}%，溶解度約為多少 g／100 g 水？`],cold,' g',`取 100 g 溶液，溶質 ${num(cold/(100+cold)*100)} g，其餘為水；溶質/水×100≈${cold} g／100 g 水。`,'溶解度分母為溶劑，不能直接取百分率數值。', [cold/(100+cold)*100,'把質量百分率直接當作溶解度。'],[10000/cold,'顛倒溶質和水的比值。'],[cold/100,'寫成每 1 g 水的溶質量。']);
                }else{
                    calc('冷卻飽和溶液→析晶量',id,[`溶解度由 ${hot} 降至 ${cold} g／100 g 水；${water} g 水的熱飽和溶液冷卻後析出幾克？`,`熱、冷溶解度分別為 ${hot}、${cold} g／100 g 水；${water} g 水的熱飽和溶液冷卻析出多少克？`],crystal,' g',`析出量=(${hot}−${cold})×${water}/100=${num(crystal)} g；假設水不蒸發。`,'應用溶解度差，而非直接使用冷卻後溶解度。', [hot*water/100,'算的是高溫下已溶解的量。'],[cold*water/100,'算的是冷卻後仍溶解的量。'],[hot-cold,'漏按實際水量調整。']);
                    calc('析晶量→水量',id,[`熱、冷溶解度為 ${hot}、${cold} g／100 g 水。熱飽和溶液冷卻析出 ${num(crystal)} g，水有幾克？`,`飽和溶液冷卻析出 ${num(crystal)} g，溶解度由 ${hot} 降至 ${cold} g／100 g 水，原含水幾克？`],water,' g',`水量=${num(crystal)}×100/(${hot}−${cold})=${water} g；假設水不蒸發。`,'先求每 100 g 水的溶解度差，再反求水量。', [100*crystal/hot,'以高溫的溶解度代替溶解度差。'],[100*crystal/cold,'以低溫的溶解度代替溶解度差。'],[water+crystal,'誤把析出的溶質質量計入水量。']);
                    const factor=[.35,.7,1,1.18,1.42,.82,1.08,.55,1.3,.92][i], added=dissolved*factor;
                    const state=factor<1?'未飽和，固體全溶':factor===1?'恰為飽和，無固體剩餘':'飽和，有固體剩餘';
                    const otherStates=['未飽和，固體全溶','恰為飽和，無固體剩餘','飽和，有固體剩餘'].filter(s=>s!==state);
                    emit('溶解度→飽和狀態',id,[`溶解度 ${cold} g／100 g 水。${water} g 水中加入 ${num(added)} g 溶質，充分攪拌後為何？`,`溶解度 ${cold} g／100 g 水，${water} g 水加入 ${num(added)} g 固體，狀態為何？`],state,otherStates,'先依溶解度換算該水量可溶上限，再與加入量比較。',`最多溶解 ${cold}×${water}/100=${num(dissolved)} g；加入 ${num(added)} g，${factor<1?'低於上限，全部溶解且未飽和。':factor===1?'恰等於上限，溶液飽和且無固體剩餘。':'高於上限，溶液飽和並有固體剩餘。'}`,'比較實際加入量與對應水量的最大溶解量。');
                }
            });
        }
        return out;
    }

    function buildMoles(subtype) {
        const out = [];
        const species = DATA().moleSpecies || [];
        const NA = 6.02e23;
        species.forEach(item => [0.25, 0.5, 1, 2].forEach((n, index) => {
            if (subtype === 'mole') {
                const mass = num(item.molarMass * n);
                appendQuestion(out, {
                    template: 'moles-to-mass', factId: item.id, variant: String(index),
                    question: `${n} mol ${item.formula} 的質量約為多少 g？`, answer: mass + " g",
                    distractors: calculationErrors('g', [item.molarMass + n, '將莫耳質量與莫耳數相加。'], [n * item.molarMass * 10, '小數點多移一位。'], [n / item.molarMass, '將莫耳數除以莫耳質量，應用乘法。'], [item.molarMass / n, '將莫耳質量除以莫耳數。'], [item.molarMass, '直接使用 1 mol 的質量，漏乘題目莫耳數。']), type: '莫耳計算｜莫耳轉質量', displayMode: 'number',
                    basis: `${item.formula} 的莫耳質量為 ${item.molarMass} g·mol⁻¹。`,
                    steps: `m=nM=${n} mol×${item.molarMass} g·mol⁻¹=${mass} g。`, conclusion: `質量為 ${mass} g。`,
                    misconception: '質量要用莫耳數乘以莫耳質量，不是相除。'
                });
                const massInput = item.molarMass * n;
                appendQuestion(out, {
                    template: 'mass-to-moles', factId: item.id, variant: String(index),
                    question: `${massInput} g ${item.formula} 約為幾 mol？`, answer: num(n) + " mol",
                    distractors: calculationErrors('mol', [n * 10, '小數點多移一位。'], [massInput * item.molarMass, '質量乘了莫耳質量，應改用除法。'], [item.molarMass / massInput, '顛倒質量與莫耳質量的分子分母。'], [massInput, '把質量數值直接當成莫耳數。']), type: '莫耳計算｜質量轉莫耳', displayMode: 'number',
                    basis: `${item.formula} 的莫耳質量為 ${item.molarMass} g·mol⁻¹。`,
                    steps: `n=m/M=${massInput} g÷${item.molarMass} g·mol⁻¹=${num(n)} mol。`, conclusion: `物質的量為 ${num(n)} mol。`,
                    misconception: '質量轉莫耳數要以質量除以莫耳質量。'
                });
            } else if (subtype === 'particles') {
                const particleCount = n * NA;
                const scientific = Number(particleCount).toExponential(2).split('e');
                const answer = `${Number(scientific[0])}×10${superscript(Number(scientific[1]))}`;
                const wrongs = [
                    [n / NA, '把莫耳數除以亞佛加厥常數，方向相反。'],
                    [NA / n, '顛倒乘法為除法，將亞佛加厥常數除以題給莫耳數。'],
                    [n * 6.02e22, '把亞佛加厥常數的指數 23 寫成 22。'],
                    [NA, '直接報 1 mol 的粒子數，未乘以題目莫耳數。']
                ].map(([value, reason]) => {
                    const parts = Number(value).toExponential(2).split('e');
                    return { value:`${Number(parts[0])}×10${superscript(Number(parts[1]))}`, reason };
                });
                appendQuestion(out, {
                    template: 'moles-to-particles', factId: item.id, variant: String(index),
                    question: `${n} mol ${item.formula} 約含有多少個${item.particle}？`, answer,
                    distractors: wrongs, type: '莫耳計算｜莫耳轉粒子數', displayMode: 'text',
                    basis: '一莫耳含有約 6.02×10²³ 個指定粒子。',
                    steps: `N=nNₐ=${n}×6.02×10²³=${answer}。`, conclusion: `約有 ${answer} 個${item.particle}。`,
                    misconception: '需先辨認題目問的是分子、原子或化學式單位。'
                });
            }
        }));
        return out;
    }

    function buildStoich() {
        const out = [];
        (DATA().stoichiometry || []).forEach(reaction => {
            reaction.terms.forEach(([a, ca], i) => reaction.terms.slice(i + 1).forEach(([b, cb], j) => {
                const correct = ratio(ca, cb);
                const coefficientRatios = reaction.terms.map(([, c]) => c);
                const distractors = unique(['1:1', '1:2', '2:1', '2:3', '3:2', '3:4', ...coefficientRatios.flatMap(x => [`${x}:1`, `1:${x}`])]);
                appendQuestion(out, {
                    template: 'stoich-coefficient-ratio', factId: reaction.id, variant: `${i}-${j}`,
                    question: `依平衡反應式 ${reaction.equation}，${a} 與 ${b} 的莫耳比為何？`, answer: correct,
                    distractors, type: '反應化學計量｜係數比',
                    basis: '平衡反應式係數代表各物種的反應莫耳比。',
                    steps: `${a} 與 ${b} 的係數分別為 ${ca}、${cb}；取最簡整數比為 ${correct}。`,
                    conclusion: `莫耳比 ${a}:${b}=${correct}。`,
                    misconception: '配對順序依題目物種順序，最後將係數比約成最簡整數比。'
                });
                const given = ca * 1.25;
                const converted = given * cb / ca;
                if (ca !== cb) appendQuestion(out, {
                    template: 'stoich-reverse-ratio', factId: reaction.id, variant: `${i}-${j}`,
                    question: `依 ${reaction.equation}，若有 ${given} mol ${a} 參與反應，對應多少 mol ${b}？`,
                    answer: num(converted), distractors: calculationErrors('', [given, '假設兩者的莫耳比為 1：1。'], [given * ca / cb, '把反應係數比顛倒。'], [given * cb, '只乘所求物質的係數，漏除已知物質的係數。']),
                    type: '反應化學計量｜莫耳量推算', displayMode: 'number',
                    basis: `${a} 與 ${b} 的係數比為 ${ca}:${cb}。`,
                    steps: `${given} × ${cb} ÷ ${ca}＝${num(converted)} mol。`,
                    conclusion: `對應 ${num(converted)} mol ${b}。`, misconception: '反應係數比是物質的量比，不是質量比。'
                });
            }));
        });
        return out;
    }

    function buildSolutions(subtype) {
        const out = [];
        if (subtype === 'solution') {
            (DATA().concentrationCases || []).forEach(item => {
                const M = item.n / item.volume;
                appendQuestion(out, {
                    template: 'molarity-calc', factId: item.id,
                    question: `${item.n} mol 溶質配成 ${num(item.volume * 1000)} mL 溶液，莫耳濃度為何？`, answer: `${num(M)} M`,
                    distractors: calculationErrors('M', [item.volume / item.n, '顛倒溶質莫耳數與溶液體積。'], [item.n * item.volume, '用莫耳數乘以體積，應用除法。'], [item.n / (1000 * item.volume), '把 mL 當作 L 直接代入。']), type: '溶液計算｜莫耳濃度', displayMode: 'number',
                    basis: '莫耳濃度定義為溶質莫耳數除以溶液體積。',
                    steps: `M=n/V=${item.n} mol÷${item.volume} L=${num(M)} mol·L⁻¹。`, conclusion: `濃度為 ${num(M)} M。`,
                    misconception: '體積須使用溶液體積，並以 L 作為單位。'
                });
                appendQuestion(out, {
                    template: 'molarity-solute-moles', factId: item.id,
                    question: `${num(M)} M 溶液取 ${num(item.volume * 1000)} mL，含有幾 mol 溶質？`, answer: `${num(item.n)} mol`,
                    distractors: calculationErrors('mol', [M / item.volume, '以濃度除以體積，應使用乘法。'], [item.volume / M, '誤用體積除以莫耳濃度。'], [M * item.volume * 1000, '將 mL 數值直接代入，應以 L 計算。']), type: '溶液計算｜濃度反推莫耳數', displayMode: 'number',
                    basis: '由 M=n/V 可得 n=MV。', steps: `n=MV=${num(M)} mol·L⁻¹×${item.volume} L=${num(item.n)} mol。`,
                    conclusion: `溶質物質的量為 ${num(item.n)} mol。`, misconception: '濃度乘以溶液體積才得到莫耳數。'
                });
            });
            (DATA().dilutionCases || []).forEach(item => {
                const finalM = item.initial * item.v1 / item.v2;
                appendQuestion(out, {
                    template: 'dilution-final-concentration', factId: item.id,
                    question: `取 ${item.initial} M 溶液 ${item.v1} mL，稀釋至 ${item.v2} mL，最後濃度為何？`, answer: `${num(finalM)} M`,
                    distractors: calculationErrors('M', [item.initial * item.v2 / item.v1, '把移取體積與定容體積的比值顛倒。'], [item.initial * item.v1 / (item.v2 + item.v1), '把定容體積誤讀為加水量，又加了一次原液體積。'], [item.initial, '沿用原液濃度，漏算稀釋。']), type: '溶液計算｜稀釋濃度', displayMode: 'number',
                    basis: '稀釋前後溶質莫耳數不變。',
                    steps: `M₁V₁=M₂V₂；M₂=${item.initial}×${item.v1}/${item.v2}=${num(finalM)} M。`,
                    conclusion: `稀釋後濃度為 ${num(finalM)} M。`, misconception: '稀釋時體積增加、濃度降低，不能把體積比顛倒。'
                });
                appendQuestion(out, {
                    template: 'dilution-final-volume', factId: item.id,
                    question: `取 ${item.initial} M 溶液 ${item.v1} mL，稀釋後為 ${num(finalM)} M。最終體積為何？`,
                    answer: `${num(item.v2)} mL`, distractors: calculationErrors('mL', [item.v2 - item.v1, '算的是體積增加量，題目問最終體積。'], [item.v1 * finalM / item.initial, '顛倒原液和稀釋後濃度的比值。'], [item.v2 + item.v1, '把最終體積當成增加量，又加了一次原液體積。']),
                    type: '溶液計算｜稀釋體積反推', displayMode: 'number',
                    basis: '稀釋前後溶質莫耳數不變。',
                    steps: `V₂=M₁V₁/M₂=${item.initial}×${item.v1}/${num(finalM)}=${num(item.v2)} mL。`,
                    conclusion: `最終體積為 ${num(item.v2)} mL。`, misconception: '先列 M₁V₁=M₂V₂，再解出要求的體積。'
                });
            });
        }
        return out;
    }

    function buildGas() {
        const out = [];
        (DATA().gasFacts || []).forEach(fact => [0.5, 1, 2, 3].forEach((n, index) => {
            const hundredths = Math.round(100 * fact.molarVolume) * n;
            const volume = Math.round(hundredths) / 100;
            appendQuestion(out, {
                template: 'gas-molar-volume', factId: fact.id, variant: String(index),
                question: `${fact.pressure}、${fact.temp} 下有 ${n} mol 理想氣體，體積約為多少 L？（莫耳體積取至小數第${fact.pressure.includes("bar")?"二":"一"}位，體積必要時四捨五入至小數第二位。）`,
                answer: `${num(volume)} L`, distractors: calculationErrors('L', [fact.molarVolume / n, '把莫耳體積除以莫耳數。'], [fact.molarVolume, '只報 1 mol 的體積，漏乘題目莫耳數。'], ...DATA().gasFacts.filter(other => other.id !== fact.id).map(other => [n * other.molarVolume, `誤用 ${other.temp}、${other.pressure} 的莫耳體積。`])),
                type: '氣體計算｜莫耳體積', displayMode: 'number',
                basis: `指定條件下莫耳體積為 ${fact.molarVolume} L·mol⁻¹。`,
                steps: `V=nVₘ=${n} mol×${fact.molarVolume} L·mol⁻¹${Number.isInteger(hundredths) ? "=" : "="+(hundredths / 100)+" ≈ "}${num(volume)} L。`,
                conclusion: `氣體體積約為 ${num(volume)} L。`, misconception: '莫耳體積只在題目指定的溫度與壓力條件下使用。'
            });
        }));
        return out;
    }

    function buildSolubility() {
        const out = [];
        (DATA().solubilities || []).forEach(fact => [25, 50, 100, 150, 200, 250].forEach((water, index) => {
            const crystallized = (fact.hot - fact.cold) * water / 100;
            appendQuestion(out, {
                template: 'solubility-crystallization', factId: fact.id, variant: String(index),
                question: `${fact.name} 在 ${fact.hotTemp} °C 的溶解度為 ${fact.hot} ${fact.unit}，降至 ${fact.coldTemp} °C 後為 ${fact.cold} ${fact.unit}。若有 ${water} g 水且熱溶液原已飽和，冷卻析出多少 g 溶質？`,
                answer: `${num(crystallized)} g`, distractors: calculationErrors('g', [fact.hot * water / 100, '把冷卻前的溶質量當成析出量。'], [fact.cold * water / 100, '算的是冷卻後仍溶解的量。'], [fact.hot - fact.cold, '漏依實際水量調整每 100 g 水的溶解度差。']),
                type: '溶解度｜結晶量計算', displayMode: 'number',
                basis: '冷卻析出量等於高溫與低溫溶解度差，乘以實際水量比例。',
                steps: `ΔS=${fact.hot}−${fact.cold}=${fact.hot - fact.cold} g/100 g 水；析出量=${fact.hot - fact.cold}×${water}/100=${num(crystallized)} g。`,
                conclusion: `冷卻後析出 ${num(crystallized)} g。`, misconception: '要用溶解度差乘上水量比例；水量不是溶液總質量。'
            });
        }));
        return out;
    }

    function buildThermo() {
        const out = [];
        (DATA().thermoFacts || []).forEach(item => {
            appendQuestion(out, {
                template: 'thermo-sign', factId: item.id,
                question: `以系統為範圍，${item.process}屬於吸熱或放熱？`, answer: item.heat,
                distractors: ['吸熱', '放熱', '不交換熱量', '僅由催化劑決定'], type: '熱化學｜吸放熱辨識',
                basis: item.rule, steps: `${item.process}的熱量流向決定系統焓變號誌。`,
                conclusion: `${item.heat}過程對應 ΔH ${item.deltaH}。`, misconception: '判斷 ΔH 正負時要先指定系統，吸熱為正、放熱為負。'
            });
            appendQuestion(out, {
                template: 'thermo-delta-h', factId: item.id,
                question: `以系統為範圍，${item.process}的 ΔH 符號為何？`, answer: item.deltaH,
                distractors: ['正值', '負值', '必為零', '只由反應速率決定'], type: '熱化學｜反應熱符號',
                basis: item.rule, steps: `${item.heat}時系統焓${item.deltaH === '正值' ? '增加' : '降低'}。`,
                conclusion: `ΔH 為${item.deltaH}。`, misconception: '吸熱與放熱的符號以系統能量變化為準。'
            });
        });
        const heatCases = [
            { m:100, c:4.18, dt:10 }, { m:200, c:4.18, dt:5 }, { m:50, c:4.18, dt:20 }, { m:150, c:4.18, dt:4 },
            { m:100, c:4.18, dt:25 }, { m:250, c:4.18, dt:8 }, { m:80, c:4.18, dt:15 }, { m:120, c:4.18, dt:10 }
        ];
        heatCases.forEach((x, i) => {
            const q = x.m * x.c * x.dt / 1000;
            appendQuestion(out, {
                template: 'calorimetry-heat', factId: `water-heat-${i}`,
                question: `${x.m} g 水的比熱取 4.18 J·g⁻¹·°C⁻¹，溫度上升 ${x.dt} °C，吸收熱量約多少 kJ？`,
                answer: `${num(q)} kJ`, distractors: calculationErrors('kJ', [q * 1000, '算出 J 後未換算成 kJ。'], [x.m * x.c / 1000, '漏乘溫度變化。'], [x.m * x.dt / 1000, '漏乘水的比熱。']), type: '熱化學｜量熱計算', displayMode: 'number',
                basis: '定壓比熱計算使用 q=mcΔT。',
                steps: `q=mcΔT=${x.m}×4.18×${x.dt}=${num(q * 1000)} J=${num(q)} kJ。`,
                conclusion: `水吸收約 ${num(q)} kJ。`, misconception: '先以 J 計算，再確認是否需要換算成 kJ。'
            });
        });
        return out;
    }

    function buildRate() {
        const out = [];
        (DATA().rateLaws || []).forEach(item => {
            appendQuestion(out, {
                template: 'rate-total-order', factId: item.id,
                question: `速率式為 ${item.rate}，反應總級數為何？`, answer: String(item.order),
                distractors: ['0', '1', '2', '3', '4'], type: '反應速率｜總級數', displayMode: 'number',
                basis: '總級數為速率式中所有反應物濃度指數的總和。',
                steps: `由 ${item.rate} 讀取各濃度指數並相加，得到總級數 ${item.order}。`,
                conclusion: `此反應為 ${item.order} 級反應。`, misconception: '只看單一反應物指數不一定等於總級數。'
            });
            [2, 3, 0.5].forEach((factor, index) => {
                const speedFactor = Math.pow(factor, item.power);
                appendQuestion(out, {
                    template: 'rate-concentration-factor', factId: item.id, variant: String(index),
                    question: `反應速率式為 ${item.rate}。其他條件不變時，${item.variable}變為原來的 ${factor} 倍，速率變為幾倍？`,
                    answer: `${num(speedFactor)} 倍`, distractors: calculationErrors('倍', [factor, '一律套用一級反應的倍數。'], [factor ** item.order, '使用總級數，而非改變的反應物級數。'], [1, '認為速率不變，等同使用零級。'], [1 / speedFactor, '顛倒舊速率與新速率的比值。'], [factor ** 2, '一律套用二級反應的倍數。']),
                    type: '反應速率｜濃度倍數', displayMode: 'number',
                    basis: `${item.variable}在速率式中的級數為 ${item.power}。`,
                    steps: `速率倍數=${factor}^${item.power}=${num(speedFactor)}。`,
                    conclusion: `反應速率變為 ${num(speedFactor)} 倍。`, misconception: '濃度倍數需取該物種的速率級數次方。'
                });
            });
            appendQuestion(out, {
                template: 'rate-catalyst', factId: item.id,
                question: `對速率式 ${item.rate} 所代表的反應加入適當催化劑，活化能與平衡常數如何改變？`,
                answer: '活化能降低，平衡常數不變',
                distractors: ['活化能降低，平衡常數增加', '活化能增加，平衡常數不變', '活化能不變，平衡常數降低'],
                type: '反應速率｜催化劑作用',
                basis: '催化劑提供較低活化能的反應途徑，但不改變反應物與生成物的能量差。',
                steps: '正、逆反應速率都會加快；固定溫度下的平衡位置與平衡常數不因此改變。',
                conclusion: '活化能降低，平衡常數不變。', misconception: '催化劑不能改變反應焓或平衡常數。'
            });
        });
        return out;
    }

    function buildEquilibrium() {
        const out = [];
        const shifts = ['向左移動', '向右移動', '不移動'];
        (DATA().equilibria || []).forEach(item => {
            appendQuestion(out, {
                template: 'equilibrium-kc', factId: item.id,
                question: `反應 ${item.equation} 的 Kc 表示式為何？`, answer: item.kc,
                distractors: (DATA().equilibria || []).map(x => x.kc), type: '化學平衡｜Kc 表示式', displayMode: 'text',
                basis: 'Kc 以生成物濃度列於分子、反應物濃度列於分母，指數取平衡係數。',
                steps: `依 ${item.equation} 列式；純固體不寫入 Kc。`, conclusion: `Kc=${item.kc}。`,
                misconception: '不要把反應物與生成物位置顛倒，也不要將純固體寫入 Kc。'
            });
            appendQuestion(out, {
                template: 'equilibrium-pressure', factId: item.id,
                question: `定溫下縮小容器體積，使 ${item.equation} 的平衡氣體受壓。平衡如何移動？`,
                answer: item.products < item.reactants ? '向右移動' : item.products > item.reactants ? '向左移動' : '不移動',
                distractors: [...shifts, '須比較氣體莫耳質量'], type: '化學平衡｜壓力影響',
                basis: '定溫增壓時，平衡傾向移向氣體總莫耳數較少的一側。',
                steps: `左側氣體係數總和為 ${item.reactants}，右側為 ${item.products}。`,
                conclusion: `因此平衡${item.products < item.reactants ? '向生成物側' : item.products > item.reactants ? '向反應物側' : '不因壓力改變而'}移動。`,
                misconception: '比較的是氣體係數總和；純固體不計入氣體莫耳數。'
            });
            appendQuestion(out, {
                template: 'equilibrium-temperature', factId: item.id,
                question: `反應 ${item.equation} 正向${item.endothermic ? '吸熱' : '放熱'}。升高溫度時，平衡如何移動？`,
                answer: item.endothermic ? '向右移動' : '向左移動', distractors: shifts,
                type: '化學平衡｜溫度影響',
                basis: '升溫相當於加入熱；平衡向吸收熱量的方向移動。',
                steps: `正向反應${item.endothermic ? '吸熱' : '放熱'}，所以${item.endothermic ? '正向' : '逆向'}是吸熱方向。`,
                conclusion: `平衡${item.endothermic ? '向右' : '向左'}移動。`,
                misconception: '溫度改變會影響平衡常數；不要套用只適用於濃度與壓力改變的判斷。'
            });
            appendQuestion(out, {
                template: 'equilibrium-concentration', factId: item.id,
                question: `在平衡 ${item.equation} 中，增加反應物濃度後，系統初始反應商 Q 與 Kc 比較為何？`,
                answer: 'Q＜Kc', distractors: ['Q＞Kc', 'Q＝Kc', 'Q與Kc必同時改變'],
                type: '化學平衡｜反應商與移動',
                basis: '定溫增加反應物濃度會使反應商 Q 暫時變小，Kc 不變。',
                steps: '系統接著朝正向反應消耗新增反應物，直到 Q 再次等於 Kc。',
                conclusion: '改變後立即有 Q＜Kc，平衡向右移動。',
                misconception: '定溫改變濃度不改變 Kc；要比較的是 Q 與 Kc。'
            });
        });
        return out;
    }

    function buildOrganic(subtype) {
        const out = [];
        const compounds = DATA().organicCompounds || [];
        compounds.forEach(item => {
            if (subtype === 'functional') {
                addStyled(out, {
                    template: 'organic-structure-to-functional', factId: item.id,
                    answer: item.functional,
                    distractors: compounds.map(x => x.functional), type: '有機化學｜官能基辨識', displayMode: 'text',
                    basis: `${item.name}屬於${item.family}。`, steps: `由結構 ${item.formula} 辨認特徵基團 ${item.functional}。`,
                    conclusion: `此物質的分類為${item.family}。`, misconception: '先找出特徵基團，再判斷有機物類別。'
                }, [`${item.name}的代表性官能基或鍵結特徵為何？`, `結構 ${item.structure || item.formula} 中，最具代表性的官能基或鍵結特徵為何？`]);
                appendQuestion(out, {
                    template: 'organic-functional-to-family', factId: item.id,
                    question: `依高中常用分類，${item.structure || item.formula} 屬於哪一類？`,
                    answer: item.family,
                    distractors: compounds.map(x => x.family), type: '有機化學｜官能基與分類',
                    basis: item.family === '烷' ? '烷是開鏈的飽和烴。' : `注意 ${item.functional} 及其相鄰鍵結。`,
                    steps: `以 ${item.structure || item.formula} 為例，依碳骨架及鍵結可歸為${item.family}。`,
                    conclusion: `分類為${item.family}。`, misconception: '分子中含氧不代表一定是醇；要看氧所處的鍵結環境。'
                });
            }
            if (subtype === 'name') {
                appendQuestion(out, {
                    template: 'organic-name-to-formula', factId: item.id,
                    question: `「${item.name}」的分子式或簡式為何？`, answer: item.formula,
                    distractors: compounds.map(x => x.formula), type: '有機化學｜名稱轉結構', displayMode: 'formula',
                    basis: `${item.name}對應結構表示為 ${item.formula}。`, steps: `核對碳骨架、官能基與不飽和鍵後得到 ${item.formula}。`,
                    conclusion: `正確表示為 ${item.formula}。`, misconception: '同分異構物可能分子式相同，名稱題須核對結構而非只看分子式。'
                });
                appendQuestion(out, {
                    template: 'organic-formula-to-name', factId: item.id,
                    question: `結構簡式 ${item.structure || item.formula} 對應的高中常見物質名稱為何？`, answer: item.name,
                    distractors: compounds.map(x => x.name), type: '有機化學｜結構轉名稱', displayMode: 'formula',
                    basis: `${item.structure || item.formula}的特徵骨架與官能基對應${item.name}。`, steps: `辨認 ${item.functional}，再核對碳數與連接方式。`,
                    conclusion: `名稱為${item.name}。`, misconception: '相同分子式可能有不同結構，需依題目給出的連接方式辨認。'
                });
            }
        });
        if (subtype === 'reaction') (DATA().organicReactions || []).forEach(item => {
            addStyled(out, {
                template: 'organic-reaction-product', factId: item.id,
                answer: item.product, distractors: (DATA().organicReactions || []).map(x => x.product), type: '有機化學｜條件式產物',
                basis: `題目已提供反應物與必要條件：${item.condition}。`,
                steps: item.rule, conclusion: `主要產物為${item.product}。`,
                misconception: '反應條件不足以唯一決定產物時不出題；本題條件已限定反應路徑。'
            }, [
                `${item.reactant}在「${item.condition}」下反應，主要產物為何？`,
                `依反應物 ${item.formula} 與條件「${item.condition}」，判斷主要產物。`
            ]);
            addStyled(out, {
                template: 'organic-reaction-type', factId: item.id,
                answer: item.type, distractors: ['加成反應', '取代反應', '酯化反應', '加成聚合', '完全燃燒'], type: '有機化學｜反應類型',
                basis: `${item.rule}`, steps: `依反應物與「${item.condition}」條件判斷鍵結如何改變，再確認反應分類。`,
                conclusion: `此反應屬於${item.type}。`, misconception: '需看鍵結與產物變化，不能只看反應物名稱。'
            }, [
                `${item.reactant}在「${item.condition}」下反應，屬於哪一類反應？`,
                `依反應物 ${item.formula} 與條件「${item.condition}」，此反應應如何分類？`
            ]);
        });
        if (subtype === 'polymer') (DATA().polymers || []).forEach(item => {
            for (const direction of ['monomer-to-polymer', 'polymer-to-monomer', 'repeat-unit']) {
                const map = {
                    'monomer-to-polymer': { question:`${item.monomer}進行加成聚合後，形成何種聚合物？`, answer:item.polymer, distractors:(DATA().polymers||[]).map(x=>x.polymer), basis:`${item.monomer}的雙鍵開啟後形成${item.polymer}。`, steps:`單體 ${item.monomerFormula} 的雙鍵開啟並重複連接，形成重複單元 ${item.repeatUnit}。`, conclusion:`聚合物為${item.polymer}。` },
                    'polymer-to-monomer': { question:`${item.polymer}的加成聚合單體為何？`, answer:item.monomer, distractors:(DATA().polymers||[]).map(x=>x.monomer), basis:`${item.polymer}由${item.monomer}加成聚合形成。`, steps:`由重複單元 ${item.repeatUnit} 還原雙鍵，得到單體 ${item.monomerFormula}。`, conclusion:`單體為${item.monomer}。` },
                    'repeat-unit': { question:`${item.polymer}的重複單元為何？`, answer:item.repeatUnit, distractors:(DATA().polymers||[]).map(x=>x.repeatUnit), basis:`${item.monomer}聚合時碳碳雙鍵開啟。`, steps:`保留單體取代基並將雙鍵轉為主鏈單鍵，得到 ${item.repeatUnit}。`, conclusion:`重複單元為 ${item.repeatUnit}。` }
                }[direction];
                appendQuestion(out, { ...map, template:`polymer-${direction}`, factId:item.id, type:'有機化學｜聚合物與單體', displayMode:'text', misconception:'辨認單體雙鍵開啟後形成的主鏈，並保留取代基位置。' });
            }
        });
        return out;
    }

    function addComparison(out, cfg, stems) {
        stems.forEach((question, index) => appendQuestion(out, {
            ...cfg, question, variant: String(index + 1), displayMode: cfg.displayMode || 'text'
        }));
    }

    function buildChemistryComparisons(subtype) {
        const out = [];
        const trendFacts = [
            {id:'period2-radius',property:'原子半徑',order:['Li','Be','B','C','N','O','F'],rule:'第二週期由左至右，原子半徑大致減小。'},
            {id:'period3-radius',property:'原子半徑',order:['Na','Mg','Al','Si','P','S','Cl'],rule:'第三週期由左至右，原子半徑大致減小。'},
            {id:'alkali-radius',property:'原子半徑',order:['Rb','K','Na','Li'],rule:'同族由上而下，電子層增加，原子半徑增大。'},
            {id:'halogen-radius',property:'原子半徑',order:['I','Br','Cl','F'],rule:'同族由上而下，原子半徑增大。'},
            {id:'halogen-en',property:'電負度',order:['F','Cl','Br','I'],rule:'同族由上而下，原子核對共用電子的吸引能力大致減弱。'},
            {id:'alkali-ie',property:'游離能',order:['Li','Na','K','Rb'],rule:'同族由上而下，最外層電子較容易移除，第一游離能大致降低。'},
            {id:'period2-metal',property:'金屬性',order:['Li','Be','B','C','N','O','F'],rule:'同週期由左至右，失去電子的傾向大致減弱，金屬性降低。'},
            {id:'period3-en',property:'電負度',order:['Cl','S','P','Si','Al','Mg','Na'],rule:'第三週期由左至右，電負度大致增加。'}
        ];
        if (subtype === 'periodicTrend') trendFacts.forEach(fact => {
            const items = fact.order;
            const wrongOrders = [items.slice().reverse(), [...items.slice(1), items[0]], [...items.slice(0, -1).reverse(), items.at(-1)]]
                .map(order => order.join(' ＞ '));
            addComparison(out, {
                template:'compare-periodic-greatest', factId:fact.id, answer:items[0], distractors:items.slice(1),
                type:`週期趨勢｜${fact.property}比較`, basis:fact.rule,
                steps:`依同一週期或同一族的變化方向比較${fact.property}；本組由大至小的順序為 ${items.join(' ＞ ')}。`,
                conclusion:`${items[0]} 的${fact.property}最大。`, misconception:'比較時先確認元素位於同一週期或同一族，再沿正確方向判斷。'
            }, [`下列元素中，${fact.property}最大的是哪一個？（${shuffle(items).join('、')}）`, `比較 ${shuffle(items).join('、')} 的${fact.property}，何者最大？`, `依週期趨勢判斷，${shuffle(items).join('、')}之中哪個元素的${fact.property}最高？`]);
            addComparison(out, {
                template:'compare-periodic-order-reverse', factId:fact.id, answer:items.join(' ＞ '), distractors:wrongOrders,
                type:`週期趨勢｜反向排序`, basis:fact.rule,
                steps:`把同一組元素依${fact.property}由大至小排列，得到 ${items.join(' ＞ ')}。`,
                conclusion:`正確順序為 ${items.join(' ＞ ')}。`, misconception:'不可把同族由上而下的變化方向，誤套到同週期由左至右。'
            }, [`依${fact.property}由大至小排列：${shuffle(items).join('、')}。`, `若比較${shuffle(items).join('、')}的${fact.property}，由高至低的順序為何？`, `將 ${shuffle(items).join('、')} 按${fact.property}遞減排列。`]);
        });

        const isoelectronic = [
            {id:'iso-10e-main',species:['N³⁻','O²⁻','F⁻','Ne','Na⁺','Mg²⁺','Al³⁺'],rule:'此列粒子皆有 10 個電子；質子數越多，電子雲受到的吸引越強，半徑越小。'},
            {id:'iso-18e-main',species:['S²⁻','Cl⁻','Ar','K⁺','Ca²⁺'],rule:'此列粒子皆有 18 個電子；在等電子粒子中，核電荷越大，半徑越小。'},
            {id:'iso-10e-short',species:['O²⁻','F⁻','Na⁺','Mg²⁺'],rule:'四種粒子皆有 10 個電子；依質子數增加，半徑遞減。'},
            {id:'iso-18e-short',species:['S²⁻','Cl⁻','K⁺','Ca²⁺'],rule:'四種粒子皆有 18 個電子；依質子數增加，半徑遞減。'},
            {id:'iso-2e',species:['H⁻','He','Li⁺'],rule:'三種粒子皆有 2 個電子；核電荷越大，半徑越小。'}
        ];
        if (subtype === 'isoelectronicRadius') isoelectronic.forEach(fact => {
            const largeToSmall = fact.species.slice();
            addComparison(out, {
                template:'isoelectronic-largest-radius', factId:fact.id, answer:fact.species[0], distractors:fact.species.slice(1),
                type:'等電子粒子｜半徑比較', basis:fact.rule,
                steps:`確認粒子電子數相同後，比較核電荷；核電荷最小的 ${fact.species[0]} 對電子雲吸引較弱，半徑最大。`,
                conclusion:`半徑最大的是 ${fact.species[0]}。`, misconception:'等電子粒子不能只看電子數；需比較質子數（核電荷）。'
            }, [`下列等電子粒子中，半徑最大的是哪一個？（${shuffle(fact.species).join('、')}）`, `比較 ${shuffle(fact.species).join('、')} 的粒子半徑，何者最大？`, `哪一個粒子對最外層電子的核吸引較弱、半徑較大？${shuffle(fact.species).join('、')}`]);
            addComparison(out, {
                template:'isoelectronic-smallest-radius', factId:fact.id, answer:fact.species.at(-1), distractors:fact.species.slice(0, -1),
                type:'等電子粒子｜反向判斷半徑', basis:fact.rule,
                steps:`等電子粒子中，質子數最多的 ${fact.species.at(-1)} 對電子雲吸引最強，因此半徑最小。`,
                conclusion:`半徑最小的是 ${fact.species.at(-1)}。`, misconception:'電子數相同時，質子數較多者半徑較小。'
            }, [`${shuffle(fact.species).join('、')}中，半徑最小的是哪一個？`, `同為等電子粒子時，哪個粒子的核電荷最大、半徑最小？`, `比較 ${shuffle(largeToSmall).join('、')}，何者半徑最小？`]);
            addComparison(out, {
                template:'isoelectronic-radius-order', factId:fact.id, answer:largeToSmall.join(' ＞ '),
                distractors:[[largeToSmall[1],largeToSmall[0],...largeToSmall.slice(2)].join(' ＞ '), [...largeToSmall.slice(1), largeToSmall[0]].join(' ＞ '), [...largeToSmall].reverse().join(' ＞ ')],
                type:'等電子粒子｜半徑排序', basis:fact.rule,
                steps:`依核電荷由小到大排列，半徑由大到小為 ${largeToSmall.join(' ＞ ')}。`,
                conclusion:`半徑由大至小：${largeToSmall.join(' ＞ ')}。`, misconception:'注意粒子所帶電荷的正負與大小，先求質子數，再比較核電荷。'
            }, [`將 ${shuffle(fact.species).join('、')} 依半徑由大至小排列。`, `這組等電子粒子的半徑順序何者正確？`, `由大至小排列粒子半徑：${shuffle(fact.species).join('、')}。`]);
        });

        const molecules = [
            {id:'co2',formula:'CO₂',shape:'直線形',polarity:'非極性',force:'分散力',descriptor:'直線形、非極性分子，分子間主要為分散力'},
            {id:'ch4',formula:'CH₄',shape:'正四面體形',polarity:'非極性',force:'分散力',descriptor:'正四面體形、非極性分子，分子間主要為分散力'},
            {id:'bf3',formula:'BF₃',shape:'平面三角形',polarity:'非極性',force:'分散力',descriptor:'平面三角形、非極性分子，分子間主要為分散力'},
            {id:'h2o',formula:'H₂O',shape:'折線形',polarity:'極性',force:'氫鍵',descriptor:'折線形、極性分子，分子間可形成氫鍵'},
            {id:'nh3',formula:'NH₃',shape:'三角錐形',polarity:'極性',force:'氫鍵',descriptor:'三角錐形、極性分子，分子間可形成氫鍵'},
            {id:'hf',formula:'HF',shape:'直線形',polarity:'極性',force:'氫鍵',descriptor:'直線形、極性分子，分子間可形成氫鍵'},
            {id:'hcl',formula:'HCl',shape:'直線形',polarity:'極性',force:'偶極－偶極力',descriptor:'直線形、極性分子，分子間有永久偶極－偶極力，無氫鍵'},
            {id:'so2',formula:'SO₂',shape:'折線形',polarity:'極性',force:'偶極－偶極力',descriptor:'折線形、極性分子，分子間有永久偶極－偶極力，無氫鍵'},
            {id:'ch3cl',formula:'CH₃Cl',shape:'四面體形',polarity:'極性',force:'偶極－偶極力',descriptor:'四面體形、極性分子，分子間有永久偶極－偶極力，無氫鍵'},
        ];
        if (subtype === 'molecularProperties') molecules.forEach((item, index) => {
            const alternatives = molecules.filter(x => x.id !== item.id);
            addComparison(out, {
                template:'molecule-structure-to-properties', factId:item.id, answer:item.descriptor,
                distractors:alternatives.map(x => x.descriptor), type:'分子性質｜結構、極性與作用力',
                basis:`${item.formula}的分子形狀為${item.shape}；鍵極性與空間對稱性共同決定分子極性，${item.formula} 為${item.polarity}分子，分子間具有${item.force}。`,
                steps:`先判斷${item.formula}的形狀為${item.shape}，再看鍵偶極是否互相抵銷；其分子間具有${item.force}。`,
                conclusion:`${item.formula}：${item.descriptor}。`, misconception:'鍵有極性不代表整個分子必有極性；須考慮分子形狀與偶極是否抵銷。'
            }, [`${item.formula}的分子形狀、極性與分子間作用力，何者配對正確？`, `關於 ${item.formula}，下列哪一項描述正確？`, `${item.formula} 分子呈${item.shape}。下列哪一組形狀、極性與分子間作用力符合此分子？`]);
            addComparison(out, {
                template:'molecule-properties-to-structure', factId:item.id, answer:item.formula,
                distractors:alternatives.map(x => x.formula), type:'分子性質｜由性質反推分子',
                basis:`${item.descriptor}；符合這組形狀、極性與作用力特徵的分子為 ${item.formula}。`,
                steps:`先由${item.polarity}判斷分子整體偶極，再用${item.shape}確認對稱性，最後核對${item.force}。`,
                conclusion:`符合描述的分子是 ${item.formula}。`, misconception:'只看中心原子周圍的鍵角可能忽略孤電子對，造成形狀或極性判斷錯誤。'
            }, [`哪一個分子為${item.descriptor}？`, `若某分子呈${item.shape}、屬${item.polarity}分子，且${item.force==='偶極－偶極力'?'分子間有永久偶極－偶極力但無氫鍵':'主要分子間作用力為'+item.force}，它最可能是何者？`, `由「${item.descriptor}」反推分子，答案為何？`]);
        });

        const redoxSeries = [
            {id:'metal-series-common',kind:'還原劑（金屬）',property:'還原力',order:['Mg','Zn','Fe','Pb','H₂','Cu','Ag'],rule:'金屬活動性由強至弱可排列為 Mg、Zn、Fe、Pb、H₂、Cu、Ag；金屬越容易失去電子，還原力越強。'},
            {id:'ion-series-common',kind:'氧化劑（離子）',property:'氧化力',order:['Ag⁺','Cu²⁺','H⁺','Pb²⁺','Fe²⁺','Zn²⁺','Mg²⁺'],rule:'對應的氧化劑強弱與金屬還原力方向相反；越容易得到電子者，氧化力越強。'}
        ];
        if (subtype === 'redoxStrength') redoxSeries.forEach(fact => {
            const reverse = fact.order.slice().reverse();
            addComparison(out, {
                template:'redox-agent-strongest', factId:fact.id, answer:fact.order[0], distractors:fact.order.slice(1),
                type:`氧化還原能力｜${fact.property}比較`, basis:fact.rule,
                steps:`依${fact.kind}序列比較：${fact.order.join(' ＞ ')}。序列最前者${fact.property}最強。`,
                conclusion:`${fact.order[0]}的${fact.property}最強。`, misconception:'還原劑越容易失去電子越強；氧化劑越容易得到電子越強，兩種序列方向相反。'
            }, [`下列物種中，${fact.property}最強的是哪一個？（${fact.order.join('、')}）`, `比較${fact.kind}能力，哪一個最強？`, `依常見氧化還原序列，何者最容易${fact.kind.includes('還原') ? '失去' : '得到'}電子？`]);
            addComparison(out, {
                template:'redox-agent-order-reverse', factId:fact.id, answer:fact.order.join(' ＞ '),
                distractors:[reverse.join(' ＞ '), [...fact.order.slice(1),fact.order[0]].join(' ＞ '), [...fact.order.slice(0,3),...fact.order.slice(3).reverse()].join(' ＞ ')],
                type:`氧化還原能力｜反向排序`, basis:fact.rule,
                steps:`由${fact.property}強至弱依序為 ${fact.order.join(' ＞ ')}。`,
                conclusion:`正確順序：${fact.order.join(' ＞ ')}。`, misconception:'氧化劑與還原劑的強弱方向相反，勿把金屬活動性序列直接套給金屬離子。'
            }, [`將 ${fact.order.join('、')} 依${fact.property}由強至弱排列。`, `下列哪個順序正確表示${fact.kind}能力由強至弱？`, `依常見氧化還原序列排列：${fact.order.join('、')}。`]);
        });

        const acidTrends = [
            {id:'hydrogen-halides',family:'氫鹵酸',weakToStrong:['HF','HCl','HBr','HI'],note:'依 H－X 鍵強度比較，從 HF 到 HI 鍵逐漸變弱，酸性增強。HCl、HBr、HI 在稀水溶液中皆近乎完全解離，不能用等濃度稀溶液的 pH 區分。'},
            {id:'chlorine-oxoacids',family:'氯的含氧酸',weakToStrong:['HClO','HClO₂','HClO₃','HClO₄'],note:'同一中心原子的含氧酸中，氧原子數較多者通常酸性較強。'},
            {id:'bromine-oxoacids',family:'溴的含氧酸',weakToStrong:['HBrO','HBrO₂','HBrO₃','HBrO₄'],note:'同一中心原子的含氧酸中，氧原子數增加通常使共軛鹼較穩定、酸性增強。'}
        ];
        if (subtype === 'acidStrengthTrend') acidTrends.forEach(fact => {
            const context=fact.id==='hydrogen-halides'?'忽略水的拉平效應，依氫鹵酸的酸性趨勢判斷。':'';
            const strongToWeak = fact.weakToStrong.slice().reverse();
            addComparison(out, {
                template:'acid-strength-strongest', factId:fact.id, answer:strongToWeak[0], distractors:strongToWeak.slice(1),
                type:'酸鹼性質｜酸性強弱比較', basis:fact.note,
                steps:`依${fact.family}的結構趨勢，酸性由弱至強為 ${fact.weakToStrong.join(' ＜ ')}。`,
                conclusion:`酸性最強的是 ${strongToWeak[0]}。`, misconception:'比較含氧酸時須固定中心原子；比較氫鹵酸時不可把 HF 的鍵能與水中酸性趨勢混淆。'
            }, [`${context}下列${fact.family}中，酸性最強的是哪一種？`, `${context}比較 ${fact.weakToStrong.join('、')} 的酸性，何者最強？`, `${context}依${fact.family}的酸性趨勢，哪一種最容易提供質子？`]);
            addComparison(out, {
                template:'acid-strength-order-reverse', factId:fact.id, answer:fact.weakToStrong.join(' ＜ '),
                distractors:[strongToWeak.join(' ＜ '), [...fact.weakToStrong.slice(1),fact.weakToStrong[0]].join(' ＜ '), [...fact.weakToStrong.slice(0,2).reverse(),...fact.weakToStrong.slice(2)].join(' ＜ ')],
                type:'酸鹼性質｜反向排列酸性', basis:fact.note,
                steps:`由弱至強排列為 ${fact.weakToStrong.join(' ＜ ')}；反向由強至弱則為 ${strongToWeak.join(' ＞ ')}。`,
                conclusion:`正確的弱至強順序為 ${fact.weakToStrong.join(' ＜ ')}。`, misconception:'題目若要求由弱至強，不能把由強至弱的答案直接照抄。'
            }, [`${context}將 ${fact.weakToStrong.join('、')} 依酸性由弱至強排列。`, `${context}下列哪個順序正確表示${fact.family}酸性逐漸增強？`, `${context}若酸性由弱排到強，${fact.weakToStrong.join('、')}的順序為何？`]);
        });

        const ionTests = [
            {id:'chloride-test',group:'silver-halide',ion:'Cl⁻',reagent:'加入 AgNO₃(aq)，再加稀氨水',observation:'生成白色 AgCl 沉澱，之後可溶於稀氨水。',clue:'AgNO₃ 先產生白色沉澱，加入稀氨水後沉澱溶解。'},
            {id:'bromide-test',group:'silver-halide',ion:'Br⁻',reagent:'加入 AgNO₃(aq)，再加濃氨水',observation:'生成淡黃色 AgBr 沉澱，僅可溶於濃氨水。',clue:'AgNO₃ 產生淡黃色沉澱，稀氨水中不溶、濃氨水中可溶。'},
            {id:'iodide-test',group:'silver-halide',ion:'I⁻',reagent:'加入 AgNO₃(aq)，再加氨水',observation:'生成黃色 AgI 沉澱，加入氨水後仍不溶。',clue:'AgNO₃ 產生黃色沉澱，加入氨水後仍不溶。'},
            {id:'fluoride-test',group:'silver-halide',ion:'F⁻',reagent:'加入 AgNO₃(aq)',observation:'不生成 AgF 沉澱；AgF 可溶於水。',clue:'加入 AgNO₃(aq) 後沒有沉澱。'},
            {id:'sulfate-test',group:'barium',ion:'SO₄²⁻',reagent:'先酸化，再加入 BaCl₂(aq)',observation:'生成白色 BaSO₄ 沉澱，加入稀酸後仍不溶。',clue:'酸化後加 BaCl₂ 出現白色沉澱，之後加入稀酸仍不溶。'},
            {id:'carbonate-barium-test',group:'barium',ion:'CO₃²⁻',reagent:'加入 BaCl₂(aq)，再加稀酸',observation:'先生成白色 BaCO₃ 沉澱，加入稀酸後溶解並放出 CO₂。',clue:'加 BaCl₂ 生成白色沉澱，加稀酸後沉澱溶解，逸出的氣體不能使酸性 KMnO₄ 溶液褪色。'},
            {id:'sulfite-barium-test',group:'barium',ion:'SO₃²⁻',reagent:'加入 BaCl₂(aq)，再加稀酸',observation:'先生成白色 BaSO₃ 沉澱，加入稀酸後溶解並放出 SO₂。',clue:'加 BaCl₂ 出現白色沉澱；加稀酸後溶解，逸出氣體可使酸性 KMnO₄ 褪色。'},
            {id:'carbonate-gas-test',group:'acid-gas',ion:'CO₃²⁻',reagent:'加入稀酸，再將氣體通入澄清石灰水',observation:'產生 CO₂，使澄清石灰水混濁。',clue:'加稀酸產生氣體，分別檢驗，少量氣體可使澄清石灰水混濁，但不能使酸性 KMnO₄ 溶液褪色。'},
            {id:'sulfite-gas-test',group:'acid-gas',ion:'SO₃²⁻',reagent:'加入稀酸，再將氣體通入酸性 KMnO₄',observation:'產生 SO₂，使紫色酸性 KMnO₄ 溶液褪色。',clue:'加稀酸產生氣體，可使酸性 KMnO₄ 溶液褪色，且不使濕潤醋酸鉛試紙變黑。'},
            {id:'sulfide-gas-test',group:'acid-gas',ion:'S²⁻',reagent:'加入稀酸，並以醋酸鉛試紙檢驗氣體',observation:'產生 H₂S，使白色醋酸鉛試紙變黑。',clue:'加稀酸產生氣體，白色醋酸鉛試紙變黑。'},
            {id:'copper-test',group:'hydroxide',ion:'Cu²⁺',reagent:'加入 NaOH(aq)',observation:'生成藍色 Cu(OH)₂ 沉澱。',clue:'加入 NaOH(aq) 後生成藍色沉澱。'},
            {id:'iron3-test',group:'hydroxide',ion:'Fe³⁺',reagent:'加入 NaOH(aq)',observation:'生成紅褐色 Fe(OH)₃ 沉澱。',clue:'加入 NaOH(aq) 後生成紅褐色沉澱。'},
            {id:'iron2-test',group:'hydroxide',ion:'Fe²⁺',reagent:'加入 NaOH(aq)',observation:'生成灰綠色 Fe(OH)₂ 沉澱，久置後逐漸轉為紅褐色。',clue:'加入 NaOH(aq) 先出現灰綠色沉澱，久置逐漸轉褐。'},
            {id:'magnesium-test',group:'hydroxide',ion:'Mg²⁺',reagent:'加入過量 NaOH(aq)',observation:'生成白色 Mg(OH)₂ 沉澱，過量 NaOH 中不溶。',clue:'加入 NaOH(aq) 產生白色沉澱，加入過量 NaOH 後仍不溶。'},
            {id:'aluminum-test',group:'hydroxide',ion:'Al³⁺',reagent:'分成兩份，分別滴加 NaOH(aq) 與氨水至過量',observation:'生成白色 Al(OH)₃ 沉澱；可溶於過量 NaOH，但不溶於過量氨水。',clue:'分兩份分別加 NaOH 與氨水，白色沉澱可溶於過量 NaOH，卻不溶於過量氨水。'},
            {id:'zinc-test',group:'hydroxide',ion:'Zn²⁺',reagent:'分成兩份，分別滴加 NaOH(aq) 與氨水至過量',observation:'生成白色 Zn(OH)₂ 沉澱；可溶於過量 NaOH，也可溶於過量氨水。',clue:'分兩份分別加 NaOH 與氨水，白色沉澱可溶於過量 NaOH，也可溶於過量氨水。'},
            {id:'ammonium-test',group:'hydroxide',ion:'NH₄⁺',reagent:'加入 NaOH(aq) 並微熱',observation:'產生 NH₃，使濕潤紅色石蕊試紙變藍。',clue:'加 NaOH 微熱後，產生的氣體使濕潤紅色石蕊試紙變藍。'}
        ];
        if (subtype === 'qualitativeIonTest') ionTests.forEach(item => {
            const alternatives = ionTests.filter(x => x.group === item.group && x.id !== item.id);
            addComparison(out, {
                template:'ion-to-observation', factId:item.id, answer:item.observation,
                distractors:alternatives.map(x => x.observation), type:'離子檢驗｜由離子判讀現象',
                basis:`${item.ion}的常見檢驗方式為：${item.reagent}；${item.observation}`,
                steps:`依試劑與反應特徵判斷：${item.reagent}可使${item.ion}呈現題述現象。`,
                conclusion:`${item.ion}的觀察結果為：${item.observation}`, misconception:'沉澱顏色及是否溶於稀酸、氨水等條件要一起核對，不能只憑「有沉澱」判斷。'
            }, [`檢驗 ${item.ion} 時，${item.reagent}，最可能觀察到什麼？`, `已知溶液含 ${item.ion}，${item.reagent}，會出現哪一種現象？`, `對含 ${item.ion} 的溶液${item.reagent}，下列何者符合實驗結果？`]);
            addComparison(out, {
                template:'observation-to-ion', factId:item.id, answer:item.ion,
                distractors:alternatives.map(x => x.ion), type:'離子檢驗｜由現象反推離子',
                basis:`${item.clue}這組特徵對應 ${item.ion}。`,
                steps:`先辨認試劑與現象，再核對${item.ion}的特徵反應：${item.observation}`, conclusion:`可能含有的離子為 ${item.ion}。`,
                misconception:'單一顏色可能不足以判斷；優先使用題目給出的試劑、沉澱溶解性與氣體檢驗等完整線索。'
            }, [`某溶液出現以下現象：${item.clue}最可能含有哪一種離子？`, `檢驗結果如下。${item.clue}哪一種離子符合這些現象？`, `待測液僅含選項中的一種離子。${item.clue}可推知是哪一種離子？`]);
        });

        const organicSeries = [
            {id:'alkane-boiling',series:'直鏈烷類',property:'沸點',order:['CH₄','C₂H₆','C₃H₈','C₄H₁₀','C₅H₁₂'],rule:'同系列直鏈烷類中，碳鏈越長、分子量越大，分散力通常越強，沸點越高。'},
            {id:'alcohol-boiling',series:'直鏈一元醇',property:'沸點',order:['CH₃OH','C₂H₅OH','C₃H₇OH','C₄H₉OH'],rule:'同系列直鏈一元醇均可形成氫鍵；碳鏈增加時分散力增強，沸點整體上升。'}
        ];
        if (subtype === 'organicProperties') organicSeries.forEach(fact => {
            const highToLow = fact.order.slice().reverse();
            addComparison(out, {
                template:'organic-property-highest', factId:fact.id, answer:highToLow[0], distractors:highToLow.slice(1),
                type:`有機物性質｜${fact.property}比較`, basis:fact.rule,
                steps:`同系列、相近結構下，碳鏈較長者分子間分散力通常較強，因此${fact.property}較高。`,
                conclusion:`本組${fact.property}最高的是 ${highToLow[0]}。`, misconception:'比較物性時應控制官能基與分子型態；此趨勢只用於同系列物質的定性比較。'
            }, [`下列${fact.series}中，${fact.property}最高的是哪一個？`, `比較 ${fact.order.join('、')} 的${fact.property}，何者最高？`, `依同系列物性趨勢，哪個分子的碳鏈最長、${fact.property}最高？`]);
            addComparison(out, {
                template:'organic-property-order-reverse', factId:fact.id, answer:fact.order.join(' ＜ '),
                distractors:[highToLow.join(' ＜ '), [...fact.order.slice(1),fact.order[0]].join(' ＜ '), [...fact.order.slice(0,-1).reverse(),fact.order.at(-1)].join(' ＜ ')],
                type:`有機物性質｜反向排列${fact.property}`, basis:fact.rule,
                steps:`依${fact.property}由低至高排列，碳鏈依序增長：${fact.order.join(' ＜ ')}。`,
                conclusion:`正確順序為 ${fact.order.join(' ＜ ')}。`, misconception:'先確認是同一同系列，再依碳鏈長度與分子間作用力比較。'
            }, [`將 ${fact.order.join('、')} 依${fact.property}由低至高排列。`, `哪個順序符合${fact.series}的${fact.property}由低到高變化？`, `依${fact.property}遞增排列：${fact.order.join('、')}。`]);
        });
        return out;
    }

    function generatePool(category, selected) {
        const out = [];
        const subtypes = Object.keys(selected || {}).filter(k => selected[k]);
        subtypes.forEach(subtype => {
            let generated = [];
            if (category === 'compare') generated = buildChemistryComparisons(subtype);
            else if (category === 'acidBase') {
                if (subtype === 'strength') generated = buildAcidStrength(subtype);
                if (subtype === 'conjugate') generated = buildConjugates();
                if (subtype === 'salt') generated = buildSalts(subtype);
                if (subtype === 'pH') generated = buildPH(subtype);
                if (subtype === 'acidNature') generated = buildAcidNature();
                if (subtype === 'indicator') generated = buildIndicators();
            } else if (category === 'concentration') generated = buildConcentration(subtype).map(q => ({...q, subtype}));
            else if (category === 'mole') {
                if (subtype === 'mole' || subtype === 'particles') generated = buildMoles(subtype);
                if (subtype === 'stoich') generated = buildStoich();
                if (subtype === 'solution') generated = buildSolutions(subtype);
                if (subtype === 'gas') generated = buildGas();
                if (subtype === 'solubility') generated = buildSolubility();
            } else if (category === 'thermo') {
                if (subtype === 'thermo') generated = buildThermo();
                if (subtype === 'rate') generated = buildRate();
                if (subtype === 'equilibrium') generated = buildEquilibrium();
            } else if (category === 'organic') generated = buildOrganic(subtype);
        out.push(...generated.filter(q => q && q.options.length >= 3 && q.options.length <= 4 && q.options.filter(v => key(v) === key(q.answer)).length === 1));
        });
        return out;
    }

    function capacity(category, selected) {
        return generatePool(category, selected).length;
    }

    function explanationStyle(question) {
        const modes = ['guided', 'worked', 'diagnostic'];
        const mode = modes[Math.floor(Math.random() * modes.length)];
        if (mode === 'worked') return {
            basis: question.basis,
            steps: question.steps,
            conclusion: question.conclusion,
            labels: ['已知與所求', '推導過程', '答案檢核']
        };
        if (mode === 'diagnostic') return {
            basis: question.basis,
            steps: `${question.steps} 常見錯誤：${question.misconception}`,
            conclusion: question.conclusion,
            labels: ['核心概念', '判斷與易錯點', '結論']
        };
        return {
            basis: question.basis,
            steps: question.steps,
            conclusion: question.conclusion,
            labels: ['核心規則', '逐步判斷', '結論']
        };
    }

    function generate(quizData, selectedSubtypes = window.extensionSelectedSubtypes) {
        const category = window.extensionCategory;
        const cfg = CATEGORIES()[category];
        if (!cfg) return false;
        const pool = generatePool(category, selectedSubtypes || {});
        const used = window.quizState._extensionAskedIds || (window.quizState._extensionAskedIds = new Set());
        let candidates = pool.filter(item => !used.has(item.id));
        if (category === 'concentration' && candidates.length) {
            const enabled = Object.keys(selectedSubtypes || {}).filter(id => selectedSubtypes[id]);
            const counts = window.quizState._concentrationSubtypeCounts || (window.quizState._concentrationSubtypeCounts = {});
            const available = enabled.filter(id => candidates.some(item => item.subtype === id));
            const least = Math.min(...available.map(id => counts[id] || 0));
            const chosen = shuffle(available.filter(id => (counts[id] || 0) === least))[0];
            candidates = candidates.filter(item => item.subtype === chosen);
            const recent = window.quizState._concentrationRecentFacts || (window.quizState._concentrationRecentFacts = []);
            const fresh = candidates.filter(item => !recent.includes(`${item.subtype}:${item.id.split(':')[1]}`));
            if (fresh.length) candidates = fresh;
            const templateCounts = window.quizState._concentrationTemplateCounts || (window.quizState._concentrationTemplateCounts = {});
            const templates = unique(candidates.map(item => item.template));
            const minimum = Math.min(...templates.map(id => templateCounts[`${chosen}:${id}`] || 0));
            const template = shuffle(templates.filter(id => (templateCounts[`${chosen}:${id}`] || 0) === minimum))[0];
            candidates = candidates.filter(item => item.template === template);
            templateCounts[`${chosen}:${template}`] = (templateCounts[`${chosen}:${template}`] || 0) + 1;
            counts[chosen] = (counts[chosen] || 0) + 1;
        }
        if (!candidates.length) return false;
        const item = candidates[Math.floor(Math.random() * candidates.length)];
        if (category === 'concentration') {
            const recent = window.quizState._concentrationRecentFacts;
            recent.push(`${item.subtype}:${item.id.split(':')[1]}`);
            if (recent.length > 12) recent.shift();
        }
        const explanations = explanationStyle(item);
        used.add(item.id);
        quizData._templateId = `extension:${item.id}`;
        quizData._extensionRecord = item;
        quizData.type = `${cfg.label}｜${item.type}`;
        quizData.question = item.question;
        quizData.answer = item.answer;
        quizData.forcedOpts = item.options;
        quizData.displayMode = item.displayMode || 'text';
        quizData.showExplanation = true;
        quizData.explanation = explanations;
        quizData.correctReason = [explanations.basis, explanations.steps, explanations.conclusion].join(' ');
        quizData.optionRationales = Object.fromEntries(item.options.filter(v => key(v) !== key(item.answer)).map((v, index) => {
            const specific = item.optionRationales && (item.optionRationales[key(v)] || item.optionRationales[v]);
            return [key(v), specific || `${item.misconception}（選項 ${v} 未符合上述轉換／條件。）`];
        }));
        return true;
    }

    return { generate, capacity, generatePool };
})();
