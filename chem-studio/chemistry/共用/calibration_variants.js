// 題目、圖表與解析從同一筆資料生成。diagram 僅包含內部產生的圖形與文字。
window.CalibrationVariants=(()=>{
  const cmp=['甲較大','乙較大','兩者相等','條件不足'];
  const compare=(x,y)=>x===y?2:x>y?0:1;
  const grid=(...rows)=>({rows});
  const svg=(alt,body,height=155)=>({alt,body,height});
  const line=(x,y,u,v,color='currentColor',w=2)=>`<path d="M${x} ${y}L${u} ${v}" stroke="${color}" stroke-width="${w}"/>`;
  const txt=(x,y,t,size=16)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}">${t}</text>`;
  // 每次抽題保留一筆圖、題目及解答的完整對應，僅在顯示時展開 SVG。
  const figureRows=new Map();
  const figureGroups=window.CalibrationFigureData.groups;
  function addFigures(all,required){
    for(const [key,code,title,numeric,variants] of figureGroups){
      if(!required.has(key))continue;
      const pool=all[key]??=[];
      variants.forEach(([question,options,index,reason,parts],i)=>{
        const figureId=code+'-'+i;
        figureRows.set(figureId,parts);
        const answer=options[index];
        pool.push({type:title,_templateId:code,question,answer,forcedOpts:[...options],
          atomPair:options.length===2,displayMode:'text',numeric,figureId,diagram:{figureId},
          showExplanation:true,correctReason:reason,
          explanation:{basis:title,steps:reason,conclusion:answer,labels:['考點','判斷','答案']},
          optionRationales:Object.fromEntries(options.filter(o=>o!==answer).map(o=>[o,reason]))});
      });
    }
  }
  function render(el,d){
    const box=document.createElement('div');
    box.className='cal-figure';
    if(d.physics||d.chem){
      box.classList.add('cal-vector');
      box.innerHTML='<svg viewBox="0 0 360 230" role="img" stroke-linecap="round" stroke-linejoin="round">'+d.body+'</svg>';
      box.firstChild.setAttribute('aria-label',d.alt);
      if(d.chem)box.dataset.figure=d.chem;
    }else if(d.figureId && figureRows.has(d.figureId)){
      box.classList.add('cal-vector');
      box.dataset.figure=d.figureId;
      box.innerHTML=figureRows.get(d.figureId).map(i=>window.CalibrationFigureData.parts[i]).join('');
    }else if(d.rows){
      const table=document.createElement('table');
      for(const row of d.rows){
        const tr=table.insertRow();
        for(const value of row)tr.insertCell().textContent=value;
      }
      box.append(table);
    }else{
      box.innerHTML=`<svg viewBox="0 0 320 ${d.height}" role="img" fill="currentColor" aria-label="${d.alt}">${d.body}</svg>`;
    }
    el.append(box);
  }
  function extend(all,labels){
    const {shuffle:calibrationShuffle}=CalibrationDrills.examples(312);
    const {ask,pools,number}=window.CalibrationFoundation.createBuilder('variant',labels);
    function add(k,id,question,opts,index,reason,diagram,hints=[]){
      const guide=opts===cmp?['甲較大須甲的比較值高於乙。','乙較大須乙的比較值高於甲。','相等須兩者的比較值完全一致。','題設已提供比較所需條件。']:[];
      const wrong=opts.map((o,i)=>[o,(hints[i]||guide[i]||'')+reason]);
      ask(k,question,opts[index],reason,wrong,labels[k],id);
      const q=pools[k].at(-1);
      if(diagram){q.diagram=diagram;q.figureId=diagram.rows?JSON.stringify(diagram.rows):diagram.alt;}
      return q;
    }
    if(all.classify){
      for(const salt of window.CalibrationFoundationData.salts||['氯化鈉','硝酸鉀'])for(const solid of ['石英砂','玻璃珠']){
        const opts=['加水 → 過濾 → 蒸發濾液至乾','加水 → 過濾 → 蒸餾濾液','加水 → 過濾 → 洗滌並乾燥濾渣','加水 → 過濾 → 收集濾液'];
        const goals=['讓水逸散並取得乾鹽','取得蒸餾水','取得乾淨的不溶物','取得不含固體顆粒的鹽水'];
        goals.forEach((g,i)=>add('sequence','target',salt+'與'+solid+'混合。水足以溶解全部鹽，若要'+g+'，應選哪個完整流程？',opts,i,
          '過濾後'+solid+'留在濾紙，鹽進入濾液。目標是'+g+'。',null,goals.map(t=>'此步驟適合'+t+'。')));
      }
      const experiments=[['湯姆森','陰極射線中的負粒子性質不隨電極材料改變','原子內含共通的負電粒子'],['拉塞福','少數 α 粒子穿過金箔時大角度偏折','正電荷集中在小而重的原子核'],['查兌克','鈹受 α 粒子撞擊後放出的中性輻射能擊出石蠟中的質子','原子核內有質量近似質子的中子'],['密立坎','油滴所帶電量是某一電量的整數倍','電荷具有基本單位']];
      experiments.forEach(([who,obs,why],i)=>add('dalton','experiment',obs+'。何者是此觀察最直接支持的結論？',experiments.map(x=>x[2]),i,who+'的實驗支持「'+why+'」。',null,experiments.map(x=>'此結論對應'+x[0]+'的實驗。')));
    }
    if(all.method){
      const devices=[
        ['過濾','漏斗與濾紙','去除水中不溶的砂粒','M100 20H220L168 76V117H152V76Z M119 32H201L160 73Z'],
        ['分液','分液漏斗','分別取得已分層的油與水','M145 10H175V25Q236 70 165 98V133H155V98Q84 70 145 25Z M142 108H178 M119 67H201'],
        ['蒸發','蒸發皿','讓食鹽水中的水散失，留下乾鹽','M65 50Q160 173 255 50Z M87 72H233 M110 35l8 -18 M160 35l8 -18 M210 35l8 -18'],
        ['層析','層析紙與展開槽','比較墨水所含色素的移動距離','M95 10V133H225V10 M95 111H225 M126 16H194V123H126Z M126 98H194 M143 55h12 M163 80h14 M136 39h14']
      ];
      devices.forEach(([method,tool,goal,path],i)=>{
        const diagram=svg(tool,'<path fill="none" stroke="currentColor" stroke-width="2.6" d="'+path+'"/>');
        add('tool','apparatus','依圖中主要器材的構造，最適合完成哪個指定目標？',devices.map(r=>r[2]),i,
          '圖為'+tool+'，對應'+method+'。',diagram,devices.map(r=>'這項操作通常使用'+r[1]+'。'));
      });
    }
    if(all.balance){
      for(const [eq,product,wrong] of [['H₂＋O₂ → H₂O','2H₂＋O₂ → 2H₂O','H₂＋O₂ → H₂O₂'],['N₂＋H₂ → NH₃','N₂＋3H₂ → 2NH₃','N₂＋2H₂ → N₂H₄'],['CO＋O₂ → CO₂','2CO＋O₂ → 2CO₂','CO＋O₂ → CO₃']]){
        for(const [i,trial] of [eq,product,wrong].entries()){
          add('balance','debug','欲配平的骨架式為'+eq+'。某生寫成'+trial+'，下列評語何者正確？',
            ['物質正確，原子數未守恆','物質正確，已最簡配平','改變了指定的化學式','已配平但非最簡係數'],i,
            '配平只能更改係數，須逐元素檢查。正確結果是 '+product+'。');
        }
      }

      for(const [eq,a,b,c] of [['2H₂＋O₂ → 2H₂O',2,1,2],['N₂＋3H₂ → 2NH₃',1,3,2],['2CO＋O₂ → 2CO₂',2,1,2]]){
        for(const n of [1,2,3])for(const extra of [-1,0,1]){
          const product=n*c+extra;
          add('balance','conserve',eq+'。各格依反應式順序記錄分子數，反應物完全消耗，依原子守恆判斷，圖中生成物的分子數與正確數量相比如何？',
            ['少一個','剛好','多一個','多兩個'],extra+1,'反應係數同乘 '+n+'，應生成 '+n*c+' 個分子。守恆的是各元素的原子數。',
            grid(['反應物一','反應物二','生成物'],['●'.repeat(n*a),'●'.repeat(n*b),'●'.repeat(product)]));
        }
        for(const sign of [-1,1]){
          const heat=sign*([40,60,80][a===1?0:eq.includes("CO")?1:2]);
          add('reactionHeat','levels','假想反應的焓階圖如圖（相對焓單位 kJ）。反應物為 100，生成物為 '+(100+heat)+'，何者正確？',
            ['吸熱，ΔH＞0','放熱，ΔH＜0','吸熱，ΔH＜0','放熱，ΔH＞0'],sign>0?0:1,'生成物的焓減反應物的焓為 '+heat+' kJ。',
            svg('起點 100，終點 '+(100+heat),line(28,140,28,10)+line(28,140,310,140)+line(37,78,133,78,'#eaba70',4)+line(178,78-heat*.55,290,78-heat*.55,'#83cfe7',4)+txt(85,68,'反應物')+txt(235,68-heat*.55,'生成物')));
        }
      }
      for(const [name,kind] of [['NaCl',0],['MgO',0],['銅',1],['鋁',1],['蔗糖',2],['碘',2],['石墨',3]]){
        add('structure','carrier',name+'在室溫下為固態，下列哪一項最符合其載流粒子的情形？',
          ['可移動的離子','可移動的電子','缺乏可自由移動的帶電粒子'],[2,1,2,1][kind],
          name+'屬於'+['離子晶體，熔融後離子才能自由移動','金屬晶體，導電時移動的是電子','分子晶體，沒有大量自由電荷','層狀共價結構，層內可傳導電流'][kind]+'。');
      }
    }
    if(all.cleaning){
      for(const ion of ['Ca²⁺','Mg²⁺'])for(const reversed of [false,true]){
        const results=reversed?[2,9]:[9,2];
        add('cleaning','foam','取等體積的甲、乙兩份水樣，只有'+ion+'的濃度影響兩者的硬度差異。使用相同容器，加入等量同種肥皂液，同溫下以相同方式搖晃，靜置相同時間後量泡沫高度。哪份水樣的硬度較高？',
          ['甲','乙'],+!reversed,ion+'會與肥皂形成難溶鹽，可起泡的肥皂減少。',grid(['水樣','甲','乙'],['泡沫 cm',...results]));
      }
      for(const [group,pos] of [['長碳鏈',0],['羧酸根',1],['磺酸根',1],['烴基',0]]){
        add('cleaning','micelle','清潔劑在水中包覆油滴時，'+group+'較靠近哪一側？',
          ['油滴內側','外側水相','完全脫離清潔劑','必與水形成共價鍵'],pos,'非極性碳鏈親油，帶電的親水端朝向水相。');
      }
      for(const g of [2,4,6])for(const portions of [1,2,3]){
        const kcal=4*g+9*2;
        add('biomolecule','label','飲品每瓶 '+portions+' 份，每份醣類 '+g+' g、脂質 2 g。只比較醣類與脂質提供的熱量，何者較多？',
          ['醣類','脂質','相同','需知道每瓶容量'],g*4>18?0:1,'每份總計 '+kcal+' kcal，其中醣類 '+4*g+' kcal、脂質 18 kcal。份數不改變相對大小。',
          grid(['每克熱量','醣類','脂質'],['kcal',4,9]));
      }
      for(const [code,poly] of [[1,'PET'],[2,'HDPE'],[3,'PVC'],[4,'LDPE'],[5,'PP'],[6,'PS']])
        add('plastics','recycle','容器上的塑膠材質識別碼為 '+code+'，對應哪一種材料？',['PET','HDPE','PVC','LDPE','PP','PS'],['PET','HDPE','PVC','LDPE','PP','PS'].indexOf(poly),'識別碼 '+code+' 代表 '+poly+'，不保證當地一定回收。');
      for(const [v,a,w,b] of [[2,20,2,45],[2,60,1,30],[4,35,2,35],[2,40,5,50],[3,45,2,40],[5,60,3,36]])add('air','dust','相同取樣時間，兩地 PM₂.₅ 採樣結果如表。兩地單位體積的微粒質量如何比較？',cmp,compare(a/v,b/w),'每立方公尺的微粒質量等於採得質量除以取樣體積。甲為 '+a+' ÷ '+v+' ＝ '+a/v+' μg/m³，乙為 '+b+' ÷ '+w+' ＝ '+b/w+' μg/m³。',grid(['測站','體積 m³','質量 μg'],['甲',v,a],['乙',w,b]));
    }

    if(all.heatNature){
      for(const t of [18,24,30])for(const d of [-6,-3,3,6]){
        const out=d>0;
        add('heatNature','calorimeter','在定壓且隔熱的量熱杯中進行反應，溫度變化如表。此反應的焓變如何？',
          ['ΔH＜0','ΔH＞0','ΔH＝0'],out?0:1,'絕熱指整杯不與外界交換熱量。溶液'+(out?'升溫，反應放熱。':'降溫，反應吸熱。'),
          grid(['時間（秒）',0,30,60],['溫度 °C',t,t+d/2,t+d]));
        for(const bias of [-1,1]){
          const reading=d+bias;
          add('heatNature','thermalError','以溶液溫差估算反應熱。真實溫差為 '+d+' °C，儀器記錄為 '+reading+' °C，其餘量無誤。估計的反應熱絕對值與真值相比如何？',
            ['偏高','偏低','相同','需要反應係數才能判斷'],Math.abs(reading)>Math.abs(d)?0:1,'熱量大小與溫差絕對值成正比，須比較 '+Math.abs(reading)+' 和 '+Math.abs(d)+'。');
        }
      }
      for(const a of [-120,-80,80])for(const b of [-30,40])for(const n of [1,2]){
        const d=n*(a-b);
        number('heatMath','假想同分異構物在相同條件下，甲→丙的 ΔH 為 '+a+' kJ，乙→丙為 '+b+' kJ。求 '+(n===1?'甲→乙':'2甲→2乙')+' 的 ΔH。',d,
          '第二式反向再相加，丙抵消。'+n+' × ('+a+' − ('+b+')) ＝ '+d+' kJ。','反向變號，係數成倍調整。',' kJ',[-d,n*(a+b),a-b],'hessCombine');
      }
      for(const x of [1,2,3,4])for(const y of [1,2,3,4]){
        const idx=['1/4','1/2','1/1','2/3','3/2','3/4','3/8'].findIndex(pair=>{
          const [c,h]=pair.split('/').map(Number);
          return x*h===2*y*c;
        });
        if(idx<0)continue;
        const formulas=['CH₄','CH₂','CH','C₂H₃','C₃H₂','C₃H₄','C₃H₈'];
        add('formulaMath','burn','純烴完全燃燒得到 '+x+' mol CO₂ 及 '+y+' mol H₂O。實驗式為何？',formulas,idx,'碳與氫原子莫耳比為 '+x+'：'+2*y+'，化為最簡整數比。').numeric=true;
      }
      for(const a of [2,4,6])for(const b of [1,2,3]){
        add('yieldMath','left','依 2H₂＋O₂→2H₂O，起始 '+a+' mol H₂、'+b+' mol O₂，反應完全後哪一種反應物有剩餘？',
          ['僅 H₂','僅 O₂','均無剩餘','兩者皆剩餘'],compare(a,2*b),'完全消耗氧氣需 '+2*b+' mol 氫氣，實際有 '+a+' mol。').numeric=true;
      }
      for(const dry of [1,2,3,4])for(const water of [1,2,3,4]){
        add('formulaMath','hydrate','某水合物加熱至恆重只失去水，殘餘無水鹽 '+dry+' mol，失去水 '+dry*water*18+' g（水 18 g/mol）。每 mol 鹽含幾 mol 結晶水？',
          ['1','2','3','4'],water-1,'水為 '+dry*water+' mol，須除以無水鹽莫耳數。').numeric=true;
      }
    }
    if(all.kinetic){
      // 同一格式交叉改變溫度、分子量、壓力及體積。
      for(const [a,m,b,M] of [['He',4,'CH₄',16],['O₂',32,'N₂',28],['Ne',20,'Ar',40],['H₂',2,'O₂',32]]){
        for(const t of [150,200,300,600,1200]){
          const s='甲為 300 K 的 '+a+'，乙為 '+t+' K 的 '+b+'，莫耳質量依序為 '+m+'、'+M+' g/mol。視為理想氣體，';
          add('kinetic','energyCompare',s+'比較每粒子的平均平移動能。',cmp,compare(300,t),'平均平移動能只與絕對溫度成正比，比較 300 與 '+t+'。',null,['甲較大需甲溫度較高。','乙較大需乙溫度較高。','相等需同溫。','已知溫度就足夠。']);
          add('kinetic','speedCompare',s+'比較方均根速率。',cmp,compare(300*M,t*m),'方均根速率的平方正比於 T／M，比較 300／'+m+' 與 '+t+'／'+M+'。');
        }
      }
      for(const p of [1,2,3])for(const v of [1,2,3,4]){
        add('molarGas','particlesCompare','同溫理想氣體，甲為 2 atm、2 L，乙為 '+p+' atm、'+v+' L。比較粒子總數。',cmp,compare(4,p*v),'同溫下粒子數正比於 PV，甲為 4，乙為 '+p*v+'（L·atm）。');
      }
      for(const closed of [true,false])for(const delta of [-60,-30,30,60]){
        if(closed&&delta<0)continue;
        const gasY=81+delta/2,refY=81-delta/2;
        const draw='<path d="M68 29V140H252V29M92 29V116H228V29" fill="none" stroke="currentColor" stroke-width="2"/>'+
          (closed?line(228,29,252,29):'')+line(80,gasY,80,137,'#8ed4db',18)+line(80,128,240,128,'#8ed4db',18)+line(240,137,240,refY,'#8ed4db',18)+
          '<path d="M92 '+gasY+'H220M100 '+refY+'H228" stroke="currentColor" stroke-dasharray="4 4" fill="none"/>'+
          txt(80,19,'待測氣體')+txt(240,19,closed?'真空':'大氣')+txt(160,86,Math.abs(delta)+' mm');
        const why=closed?'真空端壓力為零，氣壓直接等於水銀柱高度差。':'接氣端液面較'+(delta>0?'低，氣壓較高。':'高，氣壓較低。');
        const q=add('partialMath','mercury','水銀壓力計如圖。'+(closed?'封閉端為真空':'外壓 760 mmHg')+'，兩液面相差 '+Math.abs(delta)+' mm，待測端液面較'+(delta>0?'低':'高')+'。氣壓為何？',
          [760+Math.abs(delta),760-Math.abs(delta),Math.abs(delta),760].map(x=>x+' mmHg'),closed?2:delta>0?0:1,why,svg('接氣端在左',draw));
        q.numeric=true;
      }
      for(const high of [true,false])for(const T of [300,400,500]){
        const ta=high?T*2:T,tb=high?T:T*2;
        const body=[ta,tb].map((temp,j)=>{
          const scale=Math.sqrt(temp/T);
          const points=Array.from({length:141},(_,i)=>{const u=i/42/scale;return (20+2*i)+','+(139-105*u*u*Math.exp(1-u*u)/scale)});
          return '<polyline fill="none" stroke="'+['#edbe79','#85d9ea'][j]+'" stroke-width="2.5" points="'+points.join(' ')+'"/>'+txt(20+84*scale,130-105/scale,j?'乙':'甲');
        }).join('');
        add('kinetic','distribution','等量同種氣體的速率分布，兩個溫度為 '+T+'、'+T*2+' K。哪一條曲線對應 '+(T===400?T:T*2)+' K？',
          ['甲','乙','兩條皆可','須知莫耳質量'],high!==(T===400)?0:1,'同種氣體溫度越高，峰值越低，最概然速率越大。',svg('甲與乙的速率分布',body+line(20,139,312,139)+line(20,139,20,10)+txt(276,157,'速率')+txt(249,18,'機率密度 ↑',13),162));
      }
      for(const z of [0.8,1,1.2])add('realGas','Z','定溫測得某氣體在指定壓力下 PV／nRT ＝ '+z+'。與同溫、同壓、等莫耳理想氣體比，實際體積如何？',
        ['較大','較小','相同','無法判斷'],compare(z,1),'此比值也等於實際體積除以理想體積。');
    }
    if(all.curveL){
      for(const left of [10,20,30])for(const right of [40,50,60])for(const t of [20,40,60]){
        const mid=(left+right)/2,y=n=>145-1.8*n;
        const diagram=svg('甲在 20 和 60 度分別為 '+left+' 和 '+right+'，乙為 '+mid,
          line(38,12,38,145)+line(38,145,300,145)+line(64,y(left),254,y(right),'#edbd71',3)+line(64,y(mid),254,y(mid),'#8bdcec',3)+
          txt(280,y(right)-3,'甲')+txt(280,y(mid)+12,'乙')+txt(22,y(mid)+4,mid,12)+txt(150,14,'溶解度（g／100 g 水）',13)+
          [20,40,60].map((v,i)=>txt(64+95*i,163,v,13)).join('')+txt(290,166,'°C',13),175);
        add('curveL','twoCurves','比較圖中甲、乙在 '+t+' °C 的溶解度。',cmp,compare(t,40),'兩線在 40 °C 相交，甲隨溫度上升，乙固定。',diagram);
      }
      for(const delta of [-8,0,8])for(const x of [25,50,75]){
        const ideal=20+x*.4;
        const path=Array.from({length:21},(_,i)=>[40+i*12,148-1.9*(20+i*2+delta*i*(20-i)/100)]).map(a=>a.join(',')).join(' ');
        const diagram=svg('藍線實測，虛線為理想總壓',line(40,22,40,148)+line(40,148,290,148)+
          '<path d="M40 110L280 34" stroke="#f5c176" stroke-dasharray="5 3" stroke-width="4"/><polyline fill="none" stroke="#75ddee" stroke-width="2" points="'+path+'"/>'+
          txt(73,14,'總壓 kPa',13)+txt(22,114,20)+txt(22,38,60)+
          [0,25,50,75,100].map(n=>line(40+n*2.4,148,40+n*2.4,152)+txt(40+n*2.4,168,n,14)).join('')+txt(160,189,'液相中甲的 mol%',14),198);
        add('binaryL','vaporPlot','定溫下甲、乙組成溶液，藍線是實測總壓，虛線是理想預測。甲占 '+x+' mol% 時，實測總壓與理想值相比如何？',
          ['偏低','相等','偏高','無法由圖判斷'],Math.sign(delta)+1,'此處理想總壓為 '+ideal+' kPa。觀察同一橫座標下實測線與理想線的高低。',diagram);
      }

      for(const l of [10,20,30])for(const h of [40,50,60]){
        const mid=(l+h)/2;
        const q=add('curveL','interpolate','假想固體在 20 到 60 °C 間溶解度呈直線變化，端點為 '+l+'、'+h+' g／100 g 水。40 °C 時在 100 g 水中加入 40 g 固體，平衡後情況為何？',
          ['飽和且有固體','恰好飽和且無固體','未飽和','一定過飽和'],mid<40?0:mid===40?1:2,'中點溶解度為 '+mid+' g／100 g 水，超出部分不溶。');
        q.solutionPlot={low:l,high:h};
      }
      for(const deviation of [-1,0,1])for(const x of [20,40,60]){
        const ideal=20+x/2,actual=ideal+deviation*4;
        add('binaryL','deviation','同溫下甲乙純液蒸氣壓為 70、20 kPa，液相甲占 '+x+' mol%，測得總壓 '+actual+' kPa。此組成的偏差如何？',
          ['負偏差','符合拉午耳定律預測','正偏差','須知道兩者質量'],deviation+1,'理想總壓為 20 ＋ 50 × '+x+'% ＝ '+ideal+' kPa，與實測值比較。',
          grid(['甲 mol%',0,x,100],['總壓 kPa',20,actual,70]));
      }
      for(const v of [97,100,102])add('changesL','volume','同溫同壓下，兩液體各 50 mL 混合後量得 '+v+' mL，無物質散失。何者正確？',
        ['體積收縮，質量不變','體積膨脹，質量不變','體積相加，質量不變','體積相加，質量減少'],compare(100,v),'質量守恆，混合體積未必等於各液體體積之和。');
      for(const t of [-2,0,3])for(const d of [2,4]){
        add('vaporL','cooling','假想純液體冷卻時先降至 '+(t-d)+' °C 才開始結晶，回溫至 '+t+' °C 後維持恆溫。平衡凝固點為何？',
          [t,t-d,t+d,t-d/2].map(x=>x+' °C'),0,'過冷低點不是平衡凝固點。結晶放熱使溫度回到共存平台。',
          grid(['時間 min',0,1,2,3],['溫度 °C',t+5,t-d,t,t]));
      }
      for(const t of [0,2,6,8])for(const rev of [0,1])add('dispersion','water','常壓下，固定質量純水從 '+(rev?4:t)+' °C 調至 '+(rev?t:4)+' °C，液態水的體積如何改變？',
        ['減少','增加','不變','無法判斷'],rev,'常壓下水在約 4 °C 密度最大，等質量時體積最小。');
      for(const [a,b] of [[1,2],[2,1],[2,2]])add('reverseL','membrane','同溫等高的稀蔗糖溶液，中間以只透水的膜相隔，兩側開口。甲 '+a+'、乙 '+b+' mmol/L，起初哪側液面上升？',
        ['甲側','乙側','皆不上升','兩側同時上升'],compare(a,b),'水淨流向溶質粒子濃度較高處，等滲時無淨移動。',grid(['甲','半透膜','乙'],[a+' mmol/L','│',b+' mmol/L']));
    }
if(all.quantum){
      // 每一列的電子數相同，僅一列為基態。左右等價的排列不另列為錯項。
      for(const [atom,n,patterns] of [
        ['碳',2,[['↑','↑',''],['↑↓','',''],['↑','↓',''],['↑↑','','']]],
        ['氮',3,[['↑','↑','↑'],['↑↓','↑',''],['↑','↓','↑'],['↑↑','↑','']]],
        ['氧',4,[['↑↓','↑','↑'],['↑↓','↑↓',''],['↑↓','↑','↓'],['↑↑','↑','↑']]],
        ['氟',5,[['↑↓','↑↓','↑'],['↑↑','↑↓','↑'],['↑↓','↓↓','↑']]]
      ]){
        const order=calibrationShuffle(patterns.map((_,i)=>i)),names=['甲','乙','丙','丁'].slice(0,patterns.length);
        const rows=order.map((id,j)=>[names[j],...calibrationShuffle([...patterns[id]]).map(s=>'['+(s||'　')+']')]);
        add('orbital','boxes','下表中，哪一列正確表示基態'+atom+'原子的2p電子排列？',names,order.indexOf(0),
          atom+'原子的2p軌域共有'+n+'個電子。電子先以相同自旋方向分占不同軌域，同一軌域中的兩個電子自旋方向相反。',
          grid(['排列','2p','2p','2p'],...rows));
      }
      for(const [ion,z,charge] of [['Na⁺',11,1],['O²⁻',8,-2],['Cl⁻',17,-1],['Ca²⁺',20,2],['K⁺',19,1],['Al³⁺',13,3],['Li⁺',3,1],['Br⁻',35,-1]]){
        add('config','ionConfig',ion+' 的基態電子組態與哪一個中性原子相同？',['He','Ne','Ar','Kr'],[2,10,18,36].indexOf(z-charge),'原子序 '+z+'，電子數為 '+z+' − ('+charge+') ＝ '+(z-charge)+'。');
      }
      for(const [el,conf] of [['Li','1s² 2s¹'],['Be','1s² 2s²'],['B','1s² 2s² 2p¹']]){
        for(const [i,shown] of [conf,['1s² 2p¹','1s² 2s¹ 2p¹','1s² 2s¹ 2p²'][['Li','Be','B'].indexOf(el)],conf.replace('1s²','1s³').replace('2s¹','').replace('2s²','2s¹')].entries()){
          add('config','state','中性 '+el+' 的組態 '+shown+' 屬於哪一類？',['基態','激發態','同一軌域超過兩個電子','電子總數不符'],i,'基態為 '+conf+'。每個 s 軌域最多容納兩個電子，電子上移到較高能階可形成激發態。');
        }
      }
      for(const k of [1,2,3,4])for(const step of [80,120,160]){
        const data=Array.from({length:5},(_,j)=>400+j*step+(j>=k?3000:0));
        add('trend','jump','假想主族元素連續游離能如表，第一個明顯跳升前移除幾個價電子？',
          ['1 個','2 個','3 個','4 個'],k-1,'第 '+k+' 與第 '+(k+1)+' 游離能之間大幅上升，代表下一個電子屬於內層。',grid(['次序',1,2,3,4,5],['kJ/mol',...data]));
      }
      for(const [a,b,why] of [['Be','B','B 移除的是較高能的 2p 電子'],['N','O','O 的 2p 軌域有配對電子，排斥使其較易移除'],['Mg','Al','Al 移除的是較高能的 3p 電子'],['P','S','S 的 3p 軌域出現電子配對']]){
        const pair=calibrationShuffle([a,b]);
        add('trend','exception','比較氣態原子甲 '+pair[0]+' 與乙 '+pair[1]+' 的第一游離能。',cmp,pair.indexOf(a),why+'，所以 '+a+' 的第一游離能較大。');
      }
      for(const n of [1,2,3])for(const m of [4,5])for(const up of [0,1]){
        const start=up?n:m,end=up?m:n;
        const pos=x=>150-23*(x-1);
        const levels=[1,2,3,4,5].map(x=>line(55,pos(x),262,pos(x),'#a99a84',1)+txt(34,pos(x)+4,x,11)).join('');
        add('hydrogen','series','圖示氫原子由 n＝'+start+' 躍遷至 n＝'+end+'（間距未按比例）。對應光子的波段為何？',
          ['紫外線','可見光','紅外線','微波'],n-1,
          '低能階為 n＝'+n+'，對應'+['萊曼','巴耳末','帕申'][n-1]+'系。本次波長約 '+Math.round(91.18/(1/n**2-1/m**2))+' nm，'+(up?'往高能階躍遷須吸收光子。':'往低能階躍遷會放出光子。'),
          svg('氫原子能階與躍遷',txt(34,32,'n')+levels+line(160,pos(start),160,pos(end),'#efbb72',3)+txt(160,pos(end)+(up?10:0),up?'▲':'▼'),170));
      }
    }
    if(all.lewis){
      const rows=window.CalibrationStructure.molecules();
      for(const r of rows){
        const {name,key,geometry,polar,hydrogenBond,domains,sigma,lp,center,shape,atoms,atomIdx,pi}=r;
        const shapes=['直線形','平面三角形','正四面體形','三角雙錐形','正八面體形'];
        add('geometry','electronShape',name+' 的中心原子周圍，包含孤電子對的電子域排列為何？',shapes,domains-2,
          sigma+' 個鍵結方向和 '+lp+' 對孤電子形成 '+domains+' 個電子域。分子形狀只看原子位置，為'+shape+'。');
        add('polarity','dipole',name+'分子中，各鍵偶極的向量和是否為零？',
          ['是','否'],+polar,
          '分子為'+shape+'，各鍵偶極向量和'+(polar?'非零，分子有極性。':'為零，分子無永久偶極。'));
        if(['CH4','NH3','H2O','CF4','NF3','CO2','OF2','CCl4'].includes(key))
          add('polarity','force',name+' 的純物質中，分子間可有哪些作用力？（以高中常見分類判斷）',
            ['只有分散力','分散力與永久偶極間作用力','分散力、永久偶極間作用力與氫鍵','只有氫鍵'],hydrogenBond?2:polar?1:0,
            '所有分子均有分散力。'+(polar?'分子有永久偶極。':'分子沒有永久偶極。')+(hydrogenBond?'分子含 N－H 或 O－H，可互成氫鍵。':'缺少形成分子間氫鍵所需的 X－H。'));
        if(['SO2','SO3'].includes(key))continue;
        const electrons=2*(sigma+pi+lp);
        add('lewis','octet',name+' 依常見中性路易斯結構，中心原子周圍的電子數（含共用電子）與8相比如何？',
          ['不足八個','剛好八個','超過八個'],Math.sign(electrons-8)+1,
          '共用電子對與孤電子對均計入，中心原子周圍有 '+electrons+' 個電子。');
        // 平面電子點式只表達連接及電子對，並非立體構型。
        if(sigma>4||domains>4)continue;
        const ends=atoms.filter((_,j)=>j!==atomIdx);
        const multiple=['CO2','CS2'].includes(key);
        const dots=(x,y,a)=>[1,-1].map(j=>`<circle cx="${x+4*j*Math.sin(a)}" cy="${y+4*j*Math.cos(a)}" r="2.25"/>`).join('');
        let body=txt(160,99,center,21);
        for(let j=0;j<sigma+lp;j++){
          const t=(sigma===2&&lp===0?j*2:j)*Math.PI/2,c=Math.cos(t),s=Math.sin(t);
          if(j>=sigma){body+=dots(160+23*c,92+23*s,t);continue;}
          const elem=ends[j].elem,ex=160+64*c,ey=92+64*s;
          body+=txt(ex,ey+6,elem,18);
          for(const delta of multiple?[-3,3]:[0])body+=line(160+17*c+delta*s,92+17*s+delta*c,160+47*c+delta*s,92+47*s+delta*c);
          if(elem!=='H')for(const offset of multiple?[-1,1]:[-1,0,1]){
            const a=t+offset*Math.PI/2;
            body+=dots(ex+19*Math.cos(a),ey+19*Math.sin(a),a);
          }
        }
        const diagram=svg(name+' 電子點式，中心標示 '+lp+' 對孤電子',body,185);
        add('lewis','lewisDiagram','圖為'+name+'的電子點式。中心原子有幾對孤電子？',
          ['0','1','2','3','4'],lp,
          '每條線為一對共用電子，每兩個非鍵結電子是一對孤電子。中心有 '+(sigma+pi)+' 對鍵結電子及 '+lp+' 對孤電子。',diagram);
      }
      for(const [species,atom,v,l,b] of [['NH₄⁺','N',5,0,4],['H₃O⁺','O',6,1,3],['OH⁻','O',6,3,1],['NH₃','N',5,1,3],['H₂O','O',6,2,2],['NO₃⁻','N',5,0,4],['CO₃²⁻','C',4,0,4]]){
        add('lewis','formal',species+' 的 '+atom+' 有 '+l+' 對孤電子、'+b+' 對鍵結電子，形式電荷為何？',
          ['−2','−1','0','＋1','＋2'],v-2*l-b+2,'形式電荷＝價電子數－非鍵結電子數－鍵結電子對數＝'+v+' − '+2*l+' − '+b+'。');
      }
      for(const [name,n] of [['O₃',2],['NO₂⁻',2],['NO₃⁻',3],['CO₃²⁻',3]]){
        add('lewis','resonance',name+' 的主要等價共振式各含一個雙鍵，其餘為單鍵。'+n+' 條等價鍵的平均鍵級為何？',
          ['1','4/3','3/2','2'],n===2?2:1,'共振不改變原子位置，總鍵級 '+(n+1)+' 分配至 '+n+' 條等價鍵。');
      }
      for(const [a,b,why] of [['CH₄','NH₃','孤對排斥使 NH₃ 的鍵角縮小'],['NH₃','H₂O','水有兩對孤電子，鍵角更小'],['BF₃','CH₄','平面三角形為 120°，正四面體約 109.5°'],['CO₂','BF₃','直線形為 180°，平面三角形為 120°']]){
        const pair=calibrationShuffle([a,b]);
        add('geometry','angles','比較甲 '+pair[0]+'、乙 '+pair[1]+' 的中心鍵角。',cmp,pair.indexOf(a),why+'。');
      }
    }
    if(all.polarity){
      for(const [a,b,reason] of [['H₂O','H₂S','水分子間能形成氫鍵'],['HF','HCl','HF 分子間能形成氫鍵'],['I₂','Br₂','I₂ 電子雲較易極化，分散力較強'],['正戊烷','新戊烷','直鏈分子接觸面積較大，分散力較強']]){
        const pair=calibrationShuffle([a,b]);
        add('polarity','boil','在 1 atm 下比較甲 '+pair[0]+' 與乙 '+pair[1]+' 的沸點。',cmp,pair.indexOf(a),reason+'，所以 '+a+' 沸點較高。');
      }
      for(const [name,sigma,pi,hybrid] of [['乙烷',7,0,'sp³'],['乙烯',5,1,'sp²'],['乙炔',3,2,'sp'],['甲醛',3,1,'sp²']]){
        const opts=['sp','sp²','sp³'];
        add('sigmaPi','combined',name+'分子中的碳原子採哪一種混成方式？',opts,opts.indexOf(hybrid),
          '碳原子周圍有'+({'sp':2,'sp²':3,'sp³':4})[hybrid]+'個電子域，因此採'+hybrid+'混成。');
      }
    }
    for(const k of Object.keys(all)){
      if(pools[k])all[k].push(...pools[k]);
    }
  }
  return {extend,render,addFigures};
})();
