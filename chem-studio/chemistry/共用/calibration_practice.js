// 單步心算。每筆先定義化學關係，再由一組相容的量產生各求解方向。
window.CalibrationPractice = (() => {
    const items=[], cache=new Map();
    const groups=[
        ['formula','組成與化學式','stoichRules'],['mole','粒子與反應計量','stoichRules'],
        ['mole','氣體定律','gasLaws'],['electron','同位素與光譜','hydrogen'],
        ['concentration','依數性質','colligative'],['thermo','熱化學計算','heatRules'],
        ['thermo','反應速率計算','rateRules'],['thermo','平衡計算','equilibriumRules'],
        ['acidBase','酸鹼定量','titration'],['precipitation','溶解平衡與沉澱量','solubilityRules'],
        ['redox','氧化還原定量','electroRules'],['electrochem','電解與電鍍計算','electroRules'],
        ['organic','有機反應計量','organicRules']
    ];
    const seq=(n,start=1)=>Array.from({length:n},(_,i)=>i+start);
    const small=[1,2,3,4,5,6,8,10], tenths=[0.1,0.2,0.25,0.5,0.75,1,1.5,2];
    const fractions=[0.1,0.2,0.25,0.4,0.5,0.6,0.75,0.8,0.9];
    const superscript=n=>String(n).replace(/[-0-9]/g,c=>'⁻⁰¹²³⁴⁵⁶⁷⁸⁹'['-0123456789'.indexOf(c)]);
    const clean=n=>Number(n.toPrecision(10));
    function num(n) {
        n=clean(n);
        if(!n || Math.abs(n)>=0.0001 && Math.abs(n)<100000) return String(n).replace('-','−');
        const [m,e]=n.toExponential().split('e');
        return m.replace('-','−')+'×10'+superscript(Number(e));
    }
    function show(x,unit='') {
        if(unit==='%') return num(x*100)+'%';
        return num(x)+(unit?' '+unit:'');
    }
    function register(id,name,build){
        const index=id<=50?Math.floor((id-1)/5):id<=52?10:id<=55?11:12;
        const [category,section,knowledge]=groups[index];
        items.push({id,key:'calc'+id,category,section,knowledge:id===16||id===17?'stoichRules':knowledge,
            name,required:[1,2,3,4,5,6,7,8,9,16,17,52,56,57].includes(id),build});
    }
    const operations={'×':(a,b)=>a*b,'÷':(a,b)=>a/b,'＋':(a,b)=>a+b,'−':(a,b)=>a-b,
        '^':(a,b)=>Math.log(b)/Math.log(a),'√':a=>Math.sqrt(a),'²':a=>a*a};
    function buildQuestion(item,direction,question,basis,a,op,b,unit='',integer=false) {
        const result=clean(operations[op](a,b));
        if(!Number.isFinite(result)||integer&&!Number.isInteger(result)) return;
        const answer=show(result,unit), wrong=new Map();
        function add(v,why){
            if(!Number.isFinite(v)||integer&&!Number.isInteger(clean(v))||unit==='%'&&(v<0||v>1))return;
            if(result>0 && v<=0 || Math.abs(v)>1e30 || v!==0&&Math.abs(v)<1e-30)return;
            if(Number(v.toPrecision(5))!==clean(v)) return;
            if((item.id===14||item.id===21)&&Number(direction)===1&&(v<=0||v>=1))return;
            const s=show(v,unit);
            if(s!==answer&&!wrong.has(s)) wrong.set(s,why);
        }
        if(op==='×'||op==='÷'){
            add(op==='×'?a/b:a*b,op==='×'?'把兩個量相除，應依公式相乘。':'把兩個量相乘，應依公式相除。');
            if(op==='÷')add(b/a,'分子與分母放反。');
            add(a,'直接使用已知數值，漏算比例或換算因子。');
            add(b,'只取一個因子，漏掉另一項。');
        } else if(op==='＋'||op==='−'){
            add(op==='＋'?a-b:a+b,'把加減方向弄反，請核對變化量的符號。');
            add(a,'只寫第一項，未計入第二項。');
            add(b,'只寫第二項，未計入第一項。');
            add(-result,'結果的正負號相反。');
        } else if(op==='^'){
            add(b/a,'用倍數相除，應比較次方。');
            add(a,'直接填入濃度倍數。');
        } else {
            add(a,'漏做平方或開平方。');
            add(op==='√'?a*a:Math.sqrt(a),'平方與開平方方向相反。');
        }
        for(const k of [10,0.1,2,0.5,100,0.01])add(result*k,k===2?'把結果多乘一次 2。':k===0.5?'將結果多除一次 2。':'小數點或科學記號的位數有誤。');
        for(const offset of [1,-1,2,-2,3,4]) add(result+offset,'代回題目後數值不符，請重新核算。');
        // 選修速率到電化學：先剔除超出題意的量級，再從同類錯算與相鄰量級抽樣。
        if(item.id>=31&&item.id<=55){
            const id=item.id;
            const saved=[...wrong];
            wrong.clear();
            if(integer){
                const values=id===33?[0,1,2,3]:id===55?[1,2,3,4]:[1,2,3,4,5,6];
                for(const v of values)if(v!==result)wrong.set(show(v,unit),'請用係數、電子量或初速倍數驗算。');
            }else{
                const ph=id===44,delta=op==='＋'||op==='−';
                const scale=Math.abs(result);
                const candidates=[];
                const candidate=(v,why)=>{
                    if(!Number.isFinite(v)||unit==='%'&&(v<=0||v>1))return;
                    if(id===40&&v<0)return;
                    if(!delta&&(v<=0||v<scale/12||v>scale*12))return;
                    if(ph&&Math.abs(v-result)>1.5)return;
                    if(id===35&&unit==='kJ/mol'&&!question.includes('求 ΔH')&&v<=0)return;
                    if(clean(v)===Number(v.toPrecision(6))&&clean(v)!==result)candidates.push([clean(v),why]);
                };
                if(delta){
                    const step=ph?0.3:id===35?10:0.1;
                    for(const x of [-2,-1,1,2])candidate(result+x*step,'核對變化量的方向及大小。');
                    candidate(op==='＋'?a-b:a+b,'變化量的符號相反。');
                    candidate(a,'漏計第二項的變化。');
                    if(ph)for(const x of [-1,-0.5,0.5,1])candidate(result+x,'核對酸鹼比及對數符號。');
                }else{
                    for(const f of [0.1,0.2,0.5,2,5,10])candidate(result*f,'核對比例、單位與十進位換算。');
                    if(op==='÷')candidate(b/a,'分子分母顛倒。');
                    if(op==='×')candidate(a/b,'將乘法誤作除法。');
                    if([39,46].includes(id))candidate(a,'漏做平方、開方或倒數。');
                }
                for(const [v,why] of calibrationShuffle(candidates))wrong.set(show(v,unit),why);
            }
            if(wrong.size<3)for(const [v,why] of saved)if(!wrong.has(v))wrong.set(v,why);
        }
        if((item.id===14||item.id===21)&&Number(direction)===1)
            for(const f of fractions)add(f,'以分壓除以總壓，或依拉午耳定律核對壓力比。');
        if(wrong.size<3) return;
        const choices=(item.id>=31&&item.id<=55?calibrationShuffle([...wrong.keys()]):[...wrong.keys()]).slice(0,3);
        const expr=op==='^'?num(a)+superscript(result)+'＝'+num(b):
            (op==='√'?'√('+num(a)+')':op==='²'?'('+num(a)+')²':num(a)+' '+op+' '+(b<0||num(b).includes('×')?'('+num(b)+')':num(b)))+' ＝ '+num(result);
        const explanation={basis,steps:expr+(unit==='%'?' ＝ '+answer:''),conclusion:answer,labels:['公式','代入','答案']};
        return {question,answer,type:'心算｜'+item.name,displayMode:'number',forcedOpts:[answer,...choices],
            _alternatives:[...wrong.keys()],optionRationales:Object.fromEntries(wrong),showExplanation:true,explanation,
            correctReason:[basis,expr,answer].join(' '),_templateId:item.key+':'+direction,
            calculation:{id:item.id,direction,a,op,b,result,unit}};
    }
    function pool(id) {
        if(cache.has(id))return cache.get(id);
        const item=items.find(x=>x.id===id), rows=new Map();
        const emit=(...args)=>{
            const q=buildQuestion(item,...args);
            if(!q)return;
            const {a,op,b}=q.calculation;
            const key=q.question;
            if(!rows.has(key))rows.set(key,q);
        };
        item.build(emit);
        // 同一運算模板，改以係數、稀釋或限量試劑決定代入值。
        if(id===38)for(const k of [0.2,0.4,0.6,1,2,4,6,8])for(const rt of [20,25,40]){
            emit('negative','N₂O₄(g) 由 2NO₂(g) 化合生成，Kc＝'+k+'，RT＝'+rt+' L·atm/mol。求 Kp 的數值？','氣體係數差為 −1，Kp＝Kc/RT。',k,'÷',rt);
        }
        if(id===40)for(const a of [1,2,3,4,5])for(const x of [0.15,0.25,0.35,0.45]){
            emit('ice','2A ⇌ B，起初有 A '+a+' mol，B 淨增加 '+x+' mol。平衡時 A 有多少 mol？','每生成 1 mol B，消耗 2 mol A。',a,'−',2*x,'mol');
        }
        if(id===44)for(const p of [3.2,3.8,4.2,4.6,4.9,5.2,6.2])for(const [ratio,log] of [['2：1',0.3],['1：2',-0.3],['10：1',1],['1：10',-1]]){
            emit('ratio','緩衝液 pKa＝'+p+'，A⁻ 與 HA 的莫耳數比為 '+ratio+'。取 log 2＝0.30，求 pH？','pH ≈ pKa＋log([A⁻]/[HA])。',p,'＋',log);
        }
        if(id>=46&&id<=49)for(const c of [0.01,0.02,0.05,0.1,0.2])for(const x of [1e-4,2e-4,5e-4,1e-5,2e-5,5e-5]){
            if(id===46)for(const salt of ['A₂B','AB₂']){
                const t=x*c*(salt==='A₂B'?1:3);
                emit(salt,salt+' 在純水中完全按化學式解離，莫耳溶解度為 '+num(t)+' M，求 Ksp。','離子濃度為 2s 與 s，Ksp＝4s³。',4*t*t,'×',t);
            }
            if(id===47)emit('mix','含 A⁺ '+num(c)+' M 和含 B⁻ '+num(x)+' M 的兩溶液等體積混合，求沉澱前 AB 的離子積。','兩濃度均減半後相乘。',c/2,'×',x/2);
            if(id===48||id===49)emit('square', 'AB₂ 的 Ksp＝'+num(x*c*c)+'，[B⁻] 維持 '+c+' M，求'+(id===48?'開始沉澱時的 [A²⁺]':'無其他 A²⁺ 來源時的莫耳溶解度')+'（M）。','Ksp＝[A²⁺][B⁻]²。',x*c*c,'÷',c*c,'M');
        }
        if(id===50)for(const a of [1,2,3,4,5,6,7,8])for(const b of [2,4,6,8])if(a!==b){
            emit('limit','Ag⁺ '+a+' mmol 與 Cl⁻ '+b+' mmol 充分反應，忽略溶解，AgCl 為 143.5 g/mol。求沉澱質量（g）。','兩離子以 1：1 反應，取較少的量換算為 mol。',Math.min(a,b)/1000,'×',143.5,'g');
        }
        const questions=[...rows.values()];
        cache.set(id,questions);
        return questions;
    }
    // 三個量分別為 x、y、z，指定 z=x×y 或 z=x+y。未顯示的量為所求。
    function relation(emit,context,basis,fields,x,y,op='×',directions='201'){
        const z=clean(operations[op](x,y));
        const vals=[x,y,z];
        for(const i of directions.split('').map(Number)){
            const j=i===2?0:2,k=i===1?0:1;
            const [name,unit,int]=fields[i];
            const given=[j,k].filter(t=>!fields[t][3]).map(t=>fields[t][0]+(/[A-Za-zα\]]$/.test(fields[t][0])?' 為 ':'為 ')+show(vals[t],fields[t][1])).join('，');
            const action=i===2?op:op==='×'?'÷':'−';
            emit(i,context+'。'+given+'，求'+(/^[A-Za-zΔ\[]/.test(name)?' ':'')+name+(unit?'（'+unit+'）':'')+'？',basis,vals[j],action,vals[k],unit,int);
        }
    }
    function grid(xs,ys,fn){for(const x of xs)for(const y of ys)fn(x,y);}
    function product(id,name,context,basis,fields,xs,ys,dirs){
        register(id,name,emit=>grid(xs,ys,(x,y)=>relation(emit,context,basis,fields,x,y,'×',dirs)));
    }
    function sum(id,name,context,basis,fields,xs,ys,dirs){
        register(id,name,emit=>grid(xs,ys,(x,y)=>relation(emit,context,basis,fields,x,y,'＋',dirs)));
    }

    product(1,'元素質量百分組成','測定某化合物中的元素 X','元素質量＝化合物質量 × 元素質量分率',
        [['化合物質量','g'],['X 的質量百分率','%'],['X 的質量','g']],[10,20,40,50,100,200],fractions);
    register(2,'實驗式最簡整數比',emit=>{
        // 相同 Y 下標改用不同倍率，避免算式去重只保留一組 X 下標。
        const factors=[0.1,0.2,0.5,2,3,4],extra=[0.3,0.4,0.6,0.8,1.5,2.5];
        for(const [p,q,scales=factors] of [[1,2],[2,3],[3,4],[2,5],[5,6],[3,7],[3,8],[4,9],[1,3,extra],[5,2,extra],[4,5,extra]])for(const f of scales){
            emit(p,'元素 X、Y 的莫耳數依序為 '+num(p*f)+'、'+num(q*f)+'。同除以 '+num(f)+' 化為最簡比，Y 的下標為何？',
                '下標比等於莫耳數的最簡整數比。',q*f,'÷',f,'',true);
        }
    });
    product(3,'實驗式與分子式倍率','某分子化合物的分子式為實驗式的整數倍','分子量＝實驗式量 × 倍率',
        [['實驗式量',''],['倍率','',true],['分子量','']],[13,14,15,16,26,30,42,44],[2,3,4,5,6]);
    product(4,'水合數','水合鹽 A·xH₂O 完全脫水，主鹽不分解','結晶水莫耳數＝無水鹽莫耳數 × x',
        [['無水鹽量','mol'],['水合數 x','',true],['結晶水量','mol']],tenths,[1,2,3,4,5,6,7,10]);
    product(5,'結晶水質量百分率','水合物加熱至恆重，只有結晶水逸出','失重＝原水合物質量 × 結晶水質量分率',
        [['水合物原質量','g'],['結晶水質量百分率','%'],['失重','g']],[5,10,20,25,40,50,100],[0.1,0.2,0.25,0.3,0.4,0.5,0.6]);
    register(6,'粒子數反推莫耳數',emit=>{
        for(const n of [.001,.002,.005,.01,.02,.05,.1,.2,.5,1,2,5,10,20,50])for(const k of [6,6.02,6.022]){
            emit(k,'粒子數為 '+num(n*k*1e23)+' 個，取 Nₐ＝'+num(k*1e23)+' mol⁻¹。求莫耳數（mol）？','n＝N/Nₐ',n*k*1e23,'÷',k*1e23,'mol');
        }
    });
    register(7,'指定原子的莫耳數',emit=>{
        for(const [f,s,n] of [['H₂O','H',2],['NH₃','H',3],['CH₄','H',4],['C₆H₁₂O₆','C',6],['P₄O₁₀','O',10],['Al₂(SO₄)₃','S',3]])
            for(const x of tenths)relation(emit,'依 '+f+' 的化學式計算','指定原子莫耳數＝化合物莫耳數 × 原子下標',
                [[f+' 的量','mol'],['原子下標','',true,true],[s+' 原子的量','mol']],x,n,'×','20');
    });
    product(8,'限量試劑與反應進行量','A 為限量試劑，反應完全','最大反應進行量＝A 的量 ÷ A 的反應係數',
        [['最大反應進行量','mol'],['A 的反應係數','',true],['A 的起始量','mol']],tenths,[2,3,4,5,6,8],'012');
    sum(9,'過量試劑剩餘量','過量試劑 A 只參與此反應','起始量＝消耗量＋剩餘量',
        [['剩餘量','mol'],['消耗量','mol'],['起始量','mol']],small,small);
    product(10,'產率與理論產量','以純產物質量計算','實際產量＝理論產量 × 產率',
        [['理論產量','g'],['產率','%'],['實際產量','g']],[10,20,40,50,100,200],fractions);
    product(11,'理想氣體方程式互求','理想氣體使用同一組壓力與體積單位','PV＝nRT',
        [['壓力 P','atm'],['體積 V','L'],['nRT','L·atm']],[0.5,1,1.5,2,3,4,5],small,'01');
    register(12,'氣體溫壓體積比例',emit=>grid([2,3,4,5],small,(r,v)=>{
        const [cond,key]=small.indexOf(v)%2?['定壓，絕對溫度升為原來的','V/T 固定']:['定溫，壓力降為原來的 1/','PV 固定'];
            relation(emit,'定量理想氣體'+cond+(cond.endsWith('/')?'':' ')+r+(cond.endsWith('/')?'':' 倍'),key,[['初體積','L'],['體積倍數','',false,true],['末體積','L']],v,r,'×','20');
    }));
    product(13,'氣體密度與莫耳質量','同一溫壓下的氣體','M＝密度 × 莫耳體積',
        [['密度','g/L'],['莫耳體積','L/mol'],['莫耳質量','g/mol']],[0.5,1,1.5,2,2.5,3],[10,16,20,22,24,28],'20');
    product(14,'分壓與莫耳分率','理想混合氣體','分壓＝總壓 × 莫耳分率',
        [['總壓','atm'],['A 的莫耳分率',''],['A 的分壓','atm']],[1,2,4,5,8,10],fractions);
    sum(15,'排水集氣壓力修正','排水集氣，內外水位相同且水蒸氣已飽和','大氣壓＝乾氣壓＋飽和水蒸氣壓',
        [['乾氣壓','mmHg'],['水蒸氣壓','mmHg'],['大氣壓','mmHg']],[680,700,710,720,730,740,750],[10,15,20,24,30,40],'02');
    sum(16,'同位素平均原子量','元素僅有兩種同位素，已分別算出相對質量乘豐度的值','平均原子量＝各同位素加權貢獻之和',
        [['第一種的貢獻',''],['第二種的貢獻',''],['平均原子量','']],[5,10,15,20,25,30],[2.5,5.5,7.5,10.5,12.5]);
    register(17,'同位素豐度反推',emit=>{
        for(const n of seq(49))for(const reverse of [0,1]){
            const x=reverse?100-n:n;
            emit(reverse,'某元素僅有兩種同位素，輕同位素占 '+x+'%，求重同位素的豐度（%）？','兩種同位素的豐度和為 100%。',1,'−',x/100,'%');
        }
    });
    register(18,'波長與頻率',emit=>{
        for(const k of [1,1.2,1.5,2,2.4,3,4,5,6,7.5])for(const e of [-9,-8,-7,-6,-5]){
            relation(emit,'光在真空中傳播','λν＝c',[['波長','m'],['頻率','Hz'],['光速','m/s']],k*10**e,3e8/(k*10**e),'×','01');
        }
    });
    register(19,'光子能量',emit=>{
        for(const e of [0.1,0.2,0.25,0.4,0.5,0.8,1,1.25,1.6,2,2.5,4,5,8,10,16,20,25,40,50,100,200])
            relation(emit,'計算真空中的光子','Eλ＝hc',[['光子能量','eV'],['波長','nm'],['hc','eV·nm']],e,1240/e,'×','01');
    });
    register(20,'氫原子能階躍遷',emit=>{
        const E=[-13.6,-3.4,-1.51,-0.85,-0.54,-0.38,-0.28,-0.21,-0.17,-0.14];
        for(const [i,x] of E.entries())for(const y of E.slice(i+1)){
            for(const mode of ['吸收','放出']){
                const [from,to]=mode==='吸收'?[x,y]:[y,x];
                emit(mode,'氫原子由 '+num(from)+' eV 躍遷至 '+num(to)+' eV。依題給近似值，'+mode+'的光子能量為多少 eV？','光子能量＝高能階能量 − 低能階能量。',y,'−',x,'eV');
            }
        }
    });

    product(21,'拉午耳定律','定溫，理想二元溶液的溶質不揮發','溶液蒸氣壓＝純溶劑蒸氣壓 × 溶劑莫耳分率',
        [['純溶劑蒸氣壓','kPa'],['溶劑莫耳分率',''],['溶液蒸氣壓','kPa']],[10,20,40,50,80,100],fractions);
    for(const [id,name,symbol] of [[22,'沸點上升','Kb'],[23,'凝固點下降','Kf']]){
        product(id,name,'不揮發、非電解質的理想稀溶液，取 i＝1',name+'量＝'+symbol+' × m',
            [[symbol,'°C·kg/mol'],['重量莫耳濃度','mol/kg'],[name+'量','°C']],
            id===22?[0.512,2.53,1,2,2.5,4]:[1.86,5.12,1,2,2.5,4],[0.01,0.05,0.1,0.2,0.5,1],'201');
    }
    product(24,'滲透壓','非電解質的理想稀溶液，i＝1','Π＝M × RT',
        [['莫耳濃度','mol/L'],['RT','L·atm/mol'],['滲透壓','atm']],[0.001,0.005,0.01,0.02,0.05,0.1],[22,22.4,24,24.6,25,26],'20');
    sum(25,'解離度與粒子因子','AB 解離成兩個離子，忽略粒子間作用','i＝1＋α',
        [['未解離時基準值','',false,true],['解離度 α','%'],['粒子因子 i','']],[1],seq(20).map(n=>n/20),'21');
    product(26,'相變吸熱量','物質在熔點恆溫完全熔化','q＝n × 莫耳熔化熱',
        [['熔化量','mol'],['莫耳熔化熱','kJ/mol'],['吸熱量','kJ']],tenths,[4,5,6,8,10,12,20]);
    register(27,'混合熱平衡',emit=>grid([5,10,15,20,25,30,35,40],[2,4,6,8,10,12,16,20],(t,d)=>{
        const h=t+2*d;
        emit('mean','等質量的水分別為 '+t+' 與 '+h+' °C，絕熱混合且比熱相同。兩溫度相加為 '+(t+h)+'，求平衡溫度（°C）？','等質量、同比熱，平衡溫度為兩溫度的平均。',t+h,'÷',2,'°C');
    }));
    sum(28,'赫斯定律','兩反應依所列方向相加，係數已調整','ΔH總＝ΔH₁＋ΔH₂',
        [['第一步 ΔH','kJ'],['第二步 ΔH','kJ'],['總 ΔH','kJ']],[-200,-150,-100,-80,-50,50,100],[10,20,30,40,60]);
    sum(29,'由生成焓求反應焓','已將各標準生成焓乘上係數再分側加總','反應焓＝生成物總和－反應物總和',
        [['反應焓','kJ'],['反應物總和','kJ'],['生成物總和','kJ']],[-80,-50,-30,10,30,60],[-200,-150,-120,-100,-60],'012');
    sum(30,'平均鍵能與反應焓','氣相反應，各鍵能已按數量加總，釋放量取正值','反應焓 ≈ 斷鍵吸收量－成鍵釋放量',
        [['估算反應焓','kJ'],['成鍵釋放量','kJ'],['斷鍵吸收量','kJ']],[-90,-60,-40,10,30,50,80],[300,400,500,600,800]);
    product(31,'平均消耗速率','定容下計算反應物 A 的消耗速率，減少量取正值','平均消耗速率＝濃度減少量 ÷ 時間',
        [['平均消耗速率','mol/(L·s)'],['經過時間','s'],['濃度減少量','mol/L']],[0.01,0.02,0.05,0.1,0.2,0.3],small);
    product(32,'係數與反應速率','定容反應，B 的係數是 A 的整數倍','B 生成速率＝A 消耗速率 × 係數比',
        [['A 消耗速率','mol/(L·s)'],['係數比 B/A','',true],['B 生成速率','mol/(L·s)']],tenths,[2,3,4,5,6]);
    register(33,'初速法求級數',emit=>grid([2,3,4,5,6,7,8,9,10,20],[0,1,2,3],(r,n)=>{
        emit('order','定溫，只將 [A] 調為 '+r+' 倍，初速變為 '+r**n+' 倍。求對 A 的反應級數？','濃度倍數的 n 次方等於初速倍數。',r,'^',r**n,'',true);
    }));
    product(34,'反推速率常數','反應速率式為 v＝k[A]','k＝v/[A]',
        [['k','s⁻¹'],['[A]','mol/L'],['速率 v','mol/(L·s)']],small,[0.01,0.02,0.05,0.1,0.2,0.5],'02');
    sum(35,'正逆反應活化能','正逆反應經同一過渡態','正反應活化能＝逆反應活化能＋ΔH',
        [['逆反應活化能','kJ/mol'],['ΔH','kJ/mol'],['正反應活化能','kJ/mol']],[50,60,70,80,90,100],[-40,-20,-10,10,20,30]);
    product(36,'平衡濃度求 Kc','A(g) ⇌ B(g) 已平衡','Kc＝[B]/[A]',
        [['Kc',''],['[A]','mol/L'],['[B]','mol/L']],tenths,[0.01,0.02,0.04,0.1,0.2,0.5],'0');
    product(37,'Kc 反推平衡濃度','A(g) ⇌ B(g) 已平衡','[B]＝Kc × [A]',
        [['Kc',''],['[A]','mol/L'],['[B]','mol/L']],small,[0.01,0.02,0.04,0.1,0.2,0.5],'12');
    product(38,'Kp 與 Kc 換算','理想氣體反應的 Δn＝＋1，採 atm、L、mol 制，以數值作答','Kp＝Kc × RT',
        [['Kc',''],['RT','L·atm/mol'],['Kp','']],tenths,[20,22,24,25,30,40],'20');
    register(39,'反應式改變求新 K',emit=>{
        for(const k of [0.01,0.02,0.04,0.05,0.1,0.2,0.25,0.4,0.5,0.8,1.25,2,4,5,8,10,20,25,40,50,100]){
            emit('inverse','定溫，原反應 K＝'+num(k)+'。反應式反向後 K 為何？','反向取倒數。',1,'÷',k);
            emit('square','定溫，原反應 K＝'+num(k)+'。係數全乘以 2 後 K 為何？','倍乘係數時，K 取相應次方。',k,'²',2);
            emit('root','定溫，原反應 K＝'+num(k*k)+'。係數全除以 2 後 K 為何？','係數減半時，K 開平方。',k*k,'√',2);
        }
    });
    sum(40,'平衡表單格計算','反應物 A 在達到平衡前淨消耗','初始量＝平衡量＋消耗量',
        [['平衡量','mol'],['消耗量','mol'],['初始量','mol']],tenths,tenths);

    product(41,'弱酸解離度','單質子弱酸 HA，忽略水的解離','解離濃度＝起始濃度 × 解離度',
        [['起始濃度','mol/L'],['解離度','%'],['解離濃度','mol/L']],[0.01,0.02,0.05,0.1,0.2,0.5],[0.001,0.002,0.005,0.01,0.02,0.05,0.1]);
    register(42,'反推 Ka、Kb',emit=>{
        for(const [ion,kind,k] of [['[H₃O⁺][A⁻]','[HA]','Ka'],['[BH⁺][OH⁻]','[B]','Kb']]){
            grid(k==='Ka'?[1e-5,1e-6,1e-7,1e-8,1e-9,1e-10,1e-11]:[2e-5,2e-6,2e-7,2e-8,2e-9,2e-10,2e-11],[0.01,0.02,0.05,0.1,0.2,0.5],(x,y)=>{
                emit(k,'平衡時 '+ion+'＝'+num(x)+' M²，'+kind+'＝'+num(y)+' M。求 '+k+' 的數值？',k+'＝'+ion+'/'+kind,x,'÷',y);
            });
        }
    });
    product(43,'滴定濃度與體積','一元強酸與一元強鹼在當量點','酸量（mmol）＝鹼液濃度（mol/L）× 鹼液體積（mL）',
        [['鹼液濃度','mol/L'],['鹼液體積','mL'],['酸量','mmol']],[0.05,0.1,0.2,0.25,0.5,1],[5,10,15,20,25,30,40,50],'01');
    sum(44,'緩衝溶液 pH','HA 與 A⁻ 組成的緩衝液，以濃度近似活性','pH ≈ pKa＋log([A⁻]/[HA])',
        [['pKa',''],['log([A⁻]/[HA])',''],['pH','']],[3,3.5,4,4.5,4.8,5,6,7],[-1,-0.5,-0.3,0,0.3,0.5,1]);
    register(45,'共軛酸鹼常數互求',emit=>{
        for(const [from,to] of [['Ka','Kb'],['Kb','Ka']]){
            for(const e of seq(11,2))for(const c of (from==="Ka"?[1,2,5]:[1.25,2.5,4])) {
                const x=c*10**-e;
                emit(from,'25 °C，Kw＝10⁻¹⁴。共軛酸鹼對的 '+from+'＝'+num(x)+'，求 '+to+'？','Ka × Kb＝Kw',1e-14,'÷',x);
            }
        }
    });
    register(46,'溶度積與莫耳溶解度',emit=>{
        for(const e of seq(7,2))for(const c of [1,2,3,5,6]){
            const x=c*10**-e;
            const prefix='AB 在純水中只解離成 A⁺ 與 B⁻，忽略其他反應。';
            emit('s',prefix+'Ksp＝'+num(x*x)+'，求莫耳溶解度（mol/L）？','s＝√Ksp',x*x,'√',2,'mol/L');
            emit('Ksp',prefix+'莫耳溶解度為 '+num(x)+' mol/L，求 Ksp 的數值？','Ksp＝s²',x,'²',2);
        }
    });
    const powers=seq(7).map(n=>10**(-n));
    product(47,'混合後離子積','AB 鹽在混合稀釋後、沉澱前，以 mol/L 代入','Qsp＝[A⁺][B⁻]',
        [['[A⁺]','mol/L'],['[B⁻]','mol/L'],['離子積 Qsp 的數值','']],powers,powers,'2');
    product(48,'開始沉澱的臨界濃度','AB 恰達飽和，濃度以 mol/L 代入','臨界時 [A⁺][B⁻]＝Ksp',
        [['[A⁺] 臨界值','mol/L'],['[B⁻]','mol/L'],['Ksp 的數值','']],powers,powers,'0');
    product(49,'同離子效應與溶解度','AB 加入含大量 B⁻ 的溶液，忽略溶解造成的 [B⁻] 增量','s ≈ Ksp/[B⁻]',
        [['AB 莫耳溶解度','mol/L'],['原 [B⁻]','mol/L'],['Ksp 的數值','']],[1e-6,2e-6,5e-6,1e-7,2e-7,5e-7,1e-8,1e-9],[0.001,0.002,0.005,0.01,0.02,0.05,0.1],'0');
    product(50,'沉澱質量','沉澱已洗淨、乾燥，無損失','沉澱質量＝沉澱莫耳數 × 莫耳質量',
        [['沉澱量','mol'],['沉澱莫耳質量','g/mol'],['乾燥質量','g']],[0.001,0.002,0.005,0.01,0.02,0.05,0.1],[58,80,100,144,200,230],'20');
    product(51,'氧化還原滴定電子當量','滴定恰達當量點，z 為每個氧化劑粒子所得電子數','氧化劑量 × z＝還原劑失去的電子量',
        [['氧化劑量','mmol'],['z','',true],['還原劑失去的電子量','mmol']],tenths,[1,2,3,4,5,6],'02');
    product(52,'滴定結果求純度','雜質不反應，已由滴定換算出有效成分','有效成分質量＝試樣質量 × 純度',
        [['試樣質量','g'],['純度','%'],['有效成分質量','g']],[1,2,4,5,10,20,50],fractions,'12');
    product(53,'電解氣體體積','水電解所得乾燥氫氣，已換算電子當量，採題示溫壓','氣體體積＝氫氣莫耳數 × 莫耳體積',
        [['氫氣量','mol'],['莫耳體積','L/mol'],['氫氣體積','L']],[0.01,0.02,0.05,0.1,0.2,0.5,1],[10,12,20,22.4,24,25],'20');
    product(54,'均勻電鍍厚度與面積','鍍層均勻，忽略邊緣效應','鍍層體積＝總鍍覆面積 × 厚度',
        [['總鍍覆面積','cm²'],['厚度','cm'],['鍍層體積','cm³']],[10,20,40,50,100,200],[0.0001,0.0002,0.0005,0.001,0.002,0.005],'01');
    product(55,'電解反推金屬離子價數','金屬陽離子全部還原為金屬，電流效率 100%','價數＝電子莫耳數 ÷ 金屬莫耳數',
        [['此金屬陽離子的電荷數','',true],['析出金屬量','mmol'],['電子量','mmol']],[1,2,3,4],[0.1,0.2,0.5,1,2,3,4,5,6,8,10,20],'0');
    register(56,'燃燒分析求碳氫含量',emit=>{
        for(const x of [...tenths,3,4,5,6]){
            for(const [prod,el,k] of [['CO₂','C',1],['H₂O','H',2]])
                relation(emit,'烴完全燃燒，計算 '+el+' 原子與 '+prod+' 的關係','每 1 mol '+prod+' 含 '+k+' mol '+el+' 原子。',
                    [[prod+' 的量','mol'],['下標','',false,true],[el+' 原子的量','mol']],x,k,'×','20');
        }
    });
    product(57,'完全燃燒需氧量','烴完全燃燒，耗氧比例已由反應式求出','耗氧量＝烴的量 × 每莫耳耗氧量',
        [['烴的量','mol'],['每莫耳烴耗氧量','mol'],['氧氣總量','mol']],tenths,[2,3,3.5,4.5,5,6.5,8],'20');
    product(58,'不飽和烴完全加氫','烴只含碳碳雙鍵與單鍵，雙鍵完全加氫','氫氣量＝烴的量 × 每分子雙鍵數',
        [['烴的量','mol'],['每分子雙鍵數','',true],['氫氣量','mol']],tenths,[1,2,3,4,5]);
    product(59,'酯化反應產量','單羧酸與過量一元醇反應，只生成一種酯，起始無酯','生成酯量＝起始酸量 × 酸的轉化率',
        [['酸的起始量','mol'],['酸的轉化率','%'],['酯的生成量','mol']],[0.1,0.2,0.5,1,2,5],fractions);
    product(60,'聚合度與平均分子量','加成均聚物，忽略端基','數均分子量＝重複單元式量 × 數均聚合度',
        [['重複單元式量',''],['數均聚合度',''],['數均分子量','']],[28,42,56,60,72,80,100],[10,20,50,100,200,500,1000],'12');
    function selected() {
        const cat=window.calCategory;
        return (cat==='formula'?window.formulaSelectedTypes:cat==='electron'?window.electronSelectedSubtypes:
            cat==='precipitation'?window.precipSelectedSubtypes:window.extensionSelectedSubtypes)||{};
    }
    function capacity(cat,choices) {
        if(cat==='knowledge')return window.KNOWLEDGE_ENGINE.prepare(20).length;
        const drills=items.filter(item=>item.category===cat && choices[item.key]);
        if(drills.length) return drills.reduce((n,d)=>n+pool(d.id).length,0);
        return window.CALIBRATION_EXTENSION_ENGINE.capacity(cat,choices);
    }
    function schedule(cat,total,legacy) {
        const choices=selected(), keys=Object.keys(choices).filter(k=>choices[k]);
        const drills=items.filter(item=>item.category===cat&&choices[item.key]);
        if(!drills.length)return null;
        const slots=[];
        while(slots.length<total)slots.push(...calibrationShuffle(keys).slice(0,total-slots.length));
        const rows=new Array(total);
        for(const key of keys) {
            const positions=slots.flatMap((s,i)=>s===key?[i]:[]);
            if(!positions.length)continue;
            const item=drills.find(x=>x.key===key);
            if(!item){
                const deck=legacy(positions.length,{[key]:true});
                positions.forEach((pos,i)=>rows[pos]={type:deck[i],key,stage:window.quizState.formulaStageDeck?.[i]});
                continue;
            }
            const map=new Map();
            for (const q of calibrationShuffle(pool(item.id))) {
                const dir=q.calculation.direction;
                if(!map.has(dir))map.set(dir,[]);
                map.get(dir).push(q);
            }
            const queues=[...map.values()];
            for(const pos of positions){
                const queue=queues.shift();
                rows[pos]={type:58,key,q:queue.pop()};
                if(queue.length)queues.push(queue);
            }
        }
        if(cat==='formula')window.quizState.formulaStageDeck=rows.map(row=>row.stage || '');
        return rows;
    }
    // 在舊容器中加上分組，原有確認、返回及答題按鈕仍讀取 data-type。
    function mount(category, container, chosen) {
        const drills=items.filter(item=>item.category===category);
        const knowledge=category==='knowledge';
        if(!container || (!knowledge&&!drills.length))return;
        const cards=()=>[...container.querySelectorAll('.hybrid-type-card')];
        function mark(el,on){
            el.classList.toggle('selected',on);
            el.setAttribute('aria-pressed',String(on));
        }
        if(!container.querySelector('.practice-tools')){
            const tools=document.createElement('div');
            tools.className='practice-tools';
            const createGroup=(label,children)=>{
                const box=document.createElement('details');
                box.className='practice-group';
                box.open=true;
                const title=document.createElement('summary');
                title.textContent=label;
                box.append(title,...children);
                container.append(box);
                return box;
            };
            const old=createGroup(knowledge?'常數與基準':'綜合題型',cards());
            container.prepend(tools);
            const groups=new Map();
            const entries=knowledge?Object.entries(window.KNOWLEDGE_ENGINE.groupLabels)
                .filter(([key])=>!old.querySelector('[data-type="'+key+'"]'))
                .map(([key,name])=>({key,name,section:'公式與定量關係'})):drills;
            for(const d of entries){
                if(!groups.has(d.section))groups.set(d.section,createGroup(d.section,[]));
                const b=document.createElement('button');
                b.type='button';
                b.className='hybrid-type-card practice-card';
                b.dataset.type=d.key;
                if(!knowledge)b.dataset.calc='true';
                b.innerHTML='<span class="hybrid-type-check"><span class="hybrid-type-check-mark"><span data-pulso-slot="check"></span></span></span>'+
                    '<span class="hybrid-type-name">'+d.name+'</span>'+
                    (knowledge?'':'<small>'+(d.required?'必修':'選修')+'</small>');
                b.onclick=()=>mark(b,!b.classList.contains('selected'));
                groups.get(d.section).append(b);
            }
            const count=document.createElement('output');
            function refresh(){
                const selected=cards().filter(c=>c.classList.contains('selected'));
                for(const c of cards()) c.setAttribute('aria-pressed',String(selected.includes(c)));
                count.textContent='已選 '+selected.length+' 項';
                for(const box of container.querySelectorAll('details')){
                    const n=box.querySelectorAll('.selected').length;
                    box.querySelector('summary').dataset.count=n+' / '+box.querySelectorAll('.hybrid-type-card').length;
                }
            }
            const actions=[['all','全選'],['clear','清除']];
            if(!knowledge)actions.push(['calc','只選計算題']);
            for(const [key,label] of actions){
                const b=document.createElement('button');
                b.type='button'; b.textContent=label; b.dataset.pick=key;
                b.onclick=()=>{
                    for(const c of cards())mark(c,key==='all'||(key==='calc'&&!!c.dataset.calc));
                    old.open=key==='all'||knowledge;
                    for(const box of groups.values())box.open=true;
                };
                tools.append(b);
            }
            tools.append(count);
            container.addEventListener('click',refresh);
            container.refreshCount=refresh;
        }
        for(const c of cards())mark(c,chosen?!!chosen[c.dataset.type]:true);
        if(chosen)for(const group of container.querySelectorAll('details')) group.open=!!group.querySelector('.selected');
        container.refreshCount();
    }
    return {items,pool,capacity,schedule,mount};
})();

