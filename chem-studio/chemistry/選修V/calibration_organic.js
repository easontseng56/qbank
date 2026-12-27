// 選修 V。樣品與觀察結果由教師審查工具逐筆對照 lab_organic.html 的 samples 和 describe。
window.CalibrationOrganic=(()=>{
  const chapters={
    'V-1':[['1-1 烴類結構與組成',['hcClass','hcFormula','hcIsomer','hcName','hcRing']],['1-2 不飽和鍵與鑑定',['hcBond','hcBr','hcMn','hcEnd']],['1-3 反應與計量',['hcBurn','hcAdd']]],
    'V-2':[['2-1 官能基與結構',['ogClass','ogAlcohol','ogEster','ogOx']],['2-2 有機實驗室・單一試驗',['ogNa','ogFe','ogAcid','ogSilver','ogCu','ogCr']],['2-3 未知物鑑定・分取新樣',['ogDistinguish','ogEvidence','ogBoth','ogNext']],['延伸練習（預設關閉）',['ogLucas','ogSide']]],
    'V-3':[['3-1 聚合物',['polyType','polyUnit','polyMass']],['3-2 醣類與未知物',['bioSugar','bioIodine','bioRed','bioBoth']],['3-3 蛋白質、油脂與核酸',['bioLink','bioCount','bioFat']]],
    'V-4':[['4-1 材料與應用',['techSolid','techSemi','techNano']],['4-2 能源與永續',['techPower','techGreen','techEconomy']]]
  };
  const labels={hcClass:'烴類辨識',hcName:'烴類命名與位置',hcRing:'苯環與鄰間對位',hcFormula:'開鏈烴通式',hcIsomer:'同分異構物',hcBond:'雙鍵、三鍵與 π 鍵',hcBr:'溴液褪色',hcMn:'冷稀過錳酸鉀',hcEnd:'末端炔鑑定',hcBurn:'完全燃燒',hcAdd:'完全加成',
    ogClass:'結構簡式與類別',ogAlcohol:'一、二、三級醇',ogEster:'酯化與水解',ogOx:'醇的氧化產物',ogNa:'金屬鈉與活性氫',ogFe:'氯化鐵顯色',ogAcid:'碳酸氫鈉與羧酸',ogSilver:'銀鏡反應',ogCu:'斐林試驗',ogCr:'酸性重鉻酸鉀',ogDistinguish:'試驗能否區分兩物',ogBoth:'兩項觀察反推未知物',ogEvidence:'證據是否足夠',ogNext:'選擇下一項試驗',ogLucas:'延伸・路卡斯試驗',ogSide:'延伸・芳香烴側鏈氧化',
    polyType:'加成與縮合聚合',polyUnit:'重複單元反推單體',polyMass:'鏈長與式量',bioSugar:'單醣、雙醣與多醣',bioIodine:'碘液顯色',bioRed:'還原糖檢驗',bioBoth:'醣類未知物雙試驗',bioLink:'組成與鍵結',bioCount:'直鏈肽與脫水',bioFat:'油脂與皂化',techSolid:'材料特性與用途',techSemi:'矽半導體與載子',techNano:'尺寸與表面積',techPower:'能源轉換與效率',techGreen:'綠色化學原則',techEconomy:'原子經濟性'};
  const calculation=['hcFormula','hcBurn','hcAdd','polyMass','bioCount','bioFat','techNano','techPower','techEconomy'];
  const rules=[];
  function test(k,lab,title,yes,no,plus,minus,why){
    const outcomes={};
    for(const [names,result] of [[yes,plus],[no,minus]])for(const s of names.split(' '))outcomes[s]=result;
    rules.push({k,lab,title,outcomes,plus,why});
  }
  const unsat='乙烯 丙烯 1-丁烯 2-丁烯 2-甲基丙烯 環己烯 乙炔',sat='乙烷 丙烷 正丁烷 環己烷';
  const alcohols='甲醇 乙醇 1-丙醇 2-丙醇 1-丁醇 2-丁醇 2-甲基-1-丙醇';
  const aldehydes='乙醛 丙醛 丁醛',other='丙酮 丁酮 乙醇 2-丙醇 乙酸 乙酸乙酯';
  test('hcBr','br2','溴的四氯化碳溶液（常溫、避光、無催化劑）',unsat+' 丙炔 1-丁炔 2-丁炔',sat+' 苯 甲苯 乙苯','紅棕色褪去','保留紅棕色','這組烴中，烯、炔可與溴加成。苯環在此條件下不使溴液褪色。');
  test('hcMn','kmno4','冷的稀過錳酸鉀水溶液（中性）',unsat,sat,'紫色褪去，析出棕黑色沉澱','紫色不變','這組烴中，碳碳雙鍵或三鍵可被氧化，生成棕黑色 MnO₂。');
  test('hcEnd','alkyne','末端炔試驗（氨性銀溶液）','乙炔 丙炔 1-丁炔 1-戊炔','乙烷 乙烯 丙烯 1-丁烯 2-丁炔 2-戊炔','析出淺色沉澱','未見沉澱','只有具有末端炔氫的烴才會形成炔化銀沉澱。');
  test('ogNa','na','金屬鈉（無水試樣）','乙酸 丙酸 乙醇 甲醇 1-丙醇 2-丙醇 1-丁醇 2-丁醇','乙醚 環己烷','放出氫氣','未見氣泡','這組樣品中，醇與羧酸有 O–H 鍵，可與鈉反應放出氫氣。');
  test('ogFe','fecl3','稀氯化鐵溶液（新鮮樣品、未水解）','苯酚 柳酸 柳酸甲酯','阿斯匹靈 乙醇 甲醇 2-丙醇 乙二醇 甘油 乙酸乙酯','溶液呈紫色','僅見試劑的淡黃色','檢查有無游離酚羥基。柳酸甲酯保留酚羥基，阿斯匹靈的酚羥基已酯化。');
  test('ogAcid','nahco3','碳酸氫鈉水溶液（未水解）','甲酸 乙酸 丙酸 丁酸 乳酸 草酸 苯甲酸 柳酸 阿斯匹靈','乙醇 乙酸乙酯 苯酚 柳酸甲酯 丙酮 甘油','放出二氧化碳','未見氣泡','游離羧基可使碳酸氫根放出 CO₂。苯酚的酸性不足以明顯起泡。');
  const silver='銀鏡反應（多侖試劑、溫水浴）',copper='斐林試驗（鹼性、水浴加熱）';
  const mirror=['析出金屬銀（銀鏡或黑色銀）','未析出金屬銀'],brick=['生成磚紅色沉澱','維持藍色，未見沉澱'];
  test('ogSilver','tollens',silver,aldehydes+' 苯甲醛 甲酸',other,...mirror,'醛及甲酸能還原銀離子。這組普通酮、醇、乙酸及乙酸乙酯不會還原銀離子。');
  test('ogCu','fehling',copper,aldehydes,other+' 苯甲醛',...brick,'這組脂肪醛可還原銅(II) 形成 Cu₂O。苯甲醛在此試驗中通常不呈陽性。');
  test('ogCr','k2cr2o7','酸性重鉻酸鉀（加熱）',alcohols+' '+aldehydes+' 苯甲醛','2-甲基-2-丙醇 丙酮 丁酮 乙酸 丙酸','橙色轉為綠色','橙色不變','這組一級醇、二級醇與醛易被氧化，使鉻(VI) 還原為綠色的鉻(III)。');
  test('ogLucas','lucas','路卡斯試劑（室溫，觀察數分鐘）','2-甲基-2-丙醇','甲醇 乙醇 1-丙醇 1-丁醇 2-甲基-1-丙醇','迅速混濁，靜置後分層','未見新生混濁','在模擬觀察時間內，三級醇迅速混濁，二級醇較慢，一級醇未見新生混濁。');
  Object.assign(rules.at(-1).outcomes,{'2-丙醇':'數分鐘後混濁','2-丁醇':'數分鐘後混濁'});
  test('ogSide','k2cr2o7','酸性重鉻酸鉀（長時間加熱，觀察顏色）','甲苯 乙苯 鄰二甲苯 間二甲苯 對二甲苯 異丙苯','苯 三級丁基苯','橙色轉為綠色','橙色不變','苯環旁的碳有氫時，側鏈可在強氧化條件下轉成羧基。');
  const sugars='葡萄糖 果糖 半乳糖 麥芽糖 乳糖';
  test('bioIodine','iodine','碘液試驗（加熱後再冷卻）','澱粉',sugars+' 蔗糖 纖維素','冷卻後恢復藍黑色','未呈藍黑色','一般澱粉含直鏈澱粉，冷卻後能與多碘離子重新形成藍黑色錯合物。');
  for(const [lab,t,res] of [['tollens',silver,mirror],['fehling',copper,brick]])
    test('bioRed',lab,t,sugars,'蔗糖 澱粉',...res,'未水解時，葡萄糖、果糖、半乳糖、麥芽糖、乳糖呈陽性。果糖在鹼性中能異構化，蔗糖與一般澱粉在模擬條件下呈陰性。');
// 每種試驗使用適合該試劑的動詞。未知樣品不用名稱推測物態。
function operation(lab,x,k){
  const gas='乙烷 乙烯 乙炔 丙烷 丙烯 丙炔 正丁烷 1-丁烯 2-丁烯 2-甲基丙烯 1-丁炔'.split(' ').includes(x);
  const unknown=x==='未知物';
  const contact=solution=>unknown?'讓未知物與'+solution+'充分接觸':gas?'將足量的'+x+'通入少量'+solution+'中':'將足量的'+x+'加入少量'+solution+'中並振盪';
  switch(lab){
    case 'kmno4':return '在低溫下，'+contact('中性的稀過錳酸鉀水溶液');
    case 'br2':return '在常溫、避光且無催化劑的條件下，'+contact('溴的四氯化碳溶液');
    case 'alkyne':return '以氨性銀溶液檢驗'+x;
    case 'na':return '將少量金屬鈉加入無水的'+x+'中';
    case 'fecl3':return '以稀氯化鐵溶液檢驗新鮮且未水解的'+x;
    case 'nahco3':return '將未水解的'+x+'加入碳酸氫鈉水溶液中';
    case 'tollens':return '在潔淨試管中以新鮮多侖試劑檢驗'+x+'，並以溫水浴加熱';
    case 'fehling':return '將'+x+'加入斐林試劑中，以水浴加熱';
    case 'k2cr2o7':return '將'+x+'與酸性重鉻酸鉀溶液混合，'+(k==='ogSide'?'長時間':'')+'加熱';
    case 'lucas':return '在室溫下將少量'+x+'與路卡斯試劑混合，排除試樣本身溶解度造成的混濁，觀察數分鐘';
    case 'iodine':return '以碘液檢驗'+x+'，加熱後再冷卻';
    default:throw Error('未指定試驗方式 '+lab);
  }
}
  function experiments(pools,{put,pairs}){
    for(const r of rules){
      const {k,lab,title,outcomes,why}=r,names=Object.keys(outcomes);
      if(!pools[k])continue;
      const results=[...new Set(Object.values(outcomes))];
      const notes=Object.fromEntries(names.map(x=>[x,x+' 會呈現「'+outcomes[x]+'」。'+why]));
      for(const x of names){
        const v=outcomes[x],other=names.filter(y=>outcomes[y]!==v);
        const base={pair:lab+x,experiment:{lab,k,x}};
        put(k,lab+'現象',operation(lab,x,k)+'，可觀察到什麼現象？',v,results,notes[x],base);
        for(const size of [1,2,3])if(other.length>=size)
          put(k,lab+'未知物',operation(lab,'未知物',k)+'，觀察到「'+v+'」。未知物可能是下列何者？',x,other,notes[x],{...base,size,notes,experiment:{lab,k,x,v}});
      }
    }
    const base=rules.filter(r=>!['ogLucas','ogSide'].includes(r.k));
    const common=(a,b)=>Object.keys(a.outcomes).filter(x=>x in b.outcomes);
    const diff=(r,x,y)=>r.outcomes[x]!==r.outcomes[y];
    if(pools.ogDistinguish||pools.ogNext||pools.ogEvidence){
      const fields=base.filter(r=>!r.k.startsWith('bio'));
      const names=[...new Set(fields.flatMap(r=>Object.keys(r.outcomes)))];
      pairs(names,(x,y)=>{
        const available=fields.filter(r=>x in r.outcomes&&y in r.outcomes);
        const good=available.filter(r=>diff(r,x,y)),bad=available.filter(r=>!diff(r,x,y));
        const pair=x+'、'+y;
        for(const r of available){
          const yes=good.includes(r),why=x+' 為「'+r.outcomes[x]+'」，'+y+' 為「'+r.outcomes[y]+'」。';
          put('ogDistinguish',r.lab+'區分','只比較'+r.title+'的定性反應結果，不計反應快慢與顏色深淺，能否區分'+x+'與'+y+'？',yes?'能':'不能',['能','不能'],why,{pair,experiment:{lab:r.lab,x,y}});
          const results=[...new Set([r.outcomes[x],r.outcomes[y]])];
          for(const seen of results){
            const answer=yes?(r.outcomes[x]===seen?x:y):'兩者都可能';
            put('ogEvidence',r.lab+'證據','未知物為'+x+'或'+y+'。'+operation(r.lab,'未知物',r.k)+'，觀察到「'+seen+'」。依此結果，能保留的全部可能性為何？',
              answer,[x,y,'兩者都可能'],why+(yes?'可由不同結果辨別。':'兩者結果相同，需其他證據。'),
              {pair,experiment:{lab:r.lab,x,y,seen}});
          }
          if(!yes||!bad.length)continue;
          for(const prev of bad){
            const others=bad.filter(t=>t!==prev).map(t=>t.title);
            const start='未知物為'+x+'或'+y+'。'+operation(prev.lab,'未知物',prev.k)+'，觀察到「'+prev.outcomes[x]+'」。';
            if(!others.length){
              for(const sample of [x,y]){
                const other=sample===x?y:x;
                put('ogNext','續試判讀',start+'另取新樣品，'+operation(r.lab,'未知物',r.k)+'，觀察到「'+r.outcomes[sample]+'」。未知物為何？',
                  sample,[other],why+'兩者的原試驗結果相同。',{pair,experiment:{lab:r.lab,x:sample,y:other,prev:prev.lab,identify:true}});
              }
              continue;
            }
            put('ogNext','續試',start+'另取新樣品，應選用哪一項試驗來區分這兩種物質？',r.title,others,why+'兩者的原試驗結果相同。',{pair,experiment:{lab:r.lab,x,y,prev:prev.lab}});
          }
        }
      });
    }
    pairs(base,(a,b)=>{
      const k=a.k.startsWith('bio')?'bioBoth':'ogBoth';
      if(!pools[k]||a.lab===b.lab)return;
      const names=common(a,b);
      for(const x of names){
        const p=names.filter(y=>!diff(a,x,y)&&diff(b,x,y));
        const q=names.filter(y=>diff(a,x,y)&&!diff(b,x,y));
        for(const y of p)for(const z of q){
          const why=x+' 同時符合兩項。'+y+' 的第二項應為「'+b.outcomes[y]+'」，'+z+' 的第一項應為「'+a.outcomes[z]+'」。';
          const rows=[['試驗','觀察'],[a.title,a.outcomes[x]],[b.title,b.outcomes[x]]];
          put(k,a.lab+'＋'+b.lab,'將同一純物質分成兩份分別試驗。依表中結果，下列選項中哪一種物質符合？',x,[y,z],why,
            {rows,pair:a.lab+b.lab,experiment:{lab:a.lab,second:b.lab,x,y,z}});
        }
      }
    });
  }
  const sub=n=>n===1?'':String(n).replace(/\d/g,d=>'₀₁₂₃₄₅₆₇₈₉'[d]);
  function build(required){
    const pools=Object.fromEntries(Object.keys(labels).filter(k=>!required||required.has(k)).map(k=>[k,[]]));
    const api=CalibrationDrills.toolkit(pools,labels),{put,number,classify,pairs}=api;
    experiments(pools,api);
    const hc=[
      ['乙烷','CH₃CH₃','烷烴',2,6,0],['丙烷','CH₃CH₂CH₃','烷烴',3,8,0],['正丁烷','CH₃CH₂CH₂CH₃','烷烴',4,10,0],['異丁烷','(CH₃)₃CH','烷烴',4,10,0],
      ['乙烯','CH₂＝CH₂','烯烴',2,4,1],['丙烯','CH₂＝CHCH₃','烯烴',3,6,1],['1-丁烯','CH₂＝CHCH₂CH₃','烯烴',4,8,1],['2-丁烯','CH₃CH＝CHCH₃','烯烴',4,8,1],['2-甲基丙烯','CH₂＝C(CH₃)₂','烯烴',4,8,1],
      ['乙炔','HC≡CH','炔烴',2,2,2],['丙炔','HC≡CCH₃','炔烴',3,4,2],['1-丁炔','HC≡CCH₂CH₃','炔烴',4,6,2],['2-丁炔','CH₃C≡CCH₃','炔烴',4,6,2]
    ];
    classify('hcName','名稱',hc.map(([x,f,g,c,h,p])=>[f,x,f+' 是'+x+'。先找含多重鍵的最長碳鏈，再讓多重鍵的位置號碼最小。']),f=>f+' 的名稱為何？',x=>x+' 的結構簡式為何？');
    for(const [group,g] of [['甲基','二甲苯'],['氯原子','二氯苯'],['溴原子','二溴苯']]){
      for(const [pos,word] of [[2,'鄰'],[3,'間'],[4,'對']]){
        const why='將第一個取代位置編為 1，依最小位號，1,2 為鄰、1,3 為間、1,4 為對。';
        put('hcRing','位置','苯環第 1、'+pos+' 位各接一個'+group+'，屬於哪種排列？',word+'位',['鄰位','間位','對位'],why);
        put('hcRing','反查位置',word+g+' 的取代位置用最小位號表示，應是哪一組？','1,'+pos,['1,2','1,3','1,4'],why);
      }
    }
    const formula=(c,h)=>'C'+sub(c)+'H'+sub(h);
    classify('hcClass','烴',hc.map(([x,f,g,c,h,p])=>[f,g,x+' 的碳碳鍵'+['均為單鍵','含雙鍵','含三鍵'][p]+'。']),x=>x+' 屬於哪種烴？',g=>'何者為'+g+'？');
    for(const [name,f,g,c,h,p] of hc){
      put('hcBond','π數',f+' 有幾個 π 鍵？',String(p),['0','1','2','3'],'每個碳碳雙鍵有 1 個 π 鍵，三鍵有 2 個。');
      for(const n of [1,2,3,4]){
        for(const [prod,r] of [['CO₂',c],['H₂O',h/2],['O₂',c+h/4]]){
          const action=prod==='O₂'?'消耗':'生成';
          const why='依 '+formula(c,h)+' 配平，每 mol 烴'+action+' '+r+' mol '+prod+'。';
          number('hcBurn',prod,n+' mol '+name+'（'+f+'）完全燃燒，'+action+'幾 mol '+prod+'？',n*r,' mol',why,[r,n*c,n*h,n*h/2,n*(c+h/2)]);
        }
        if(p)for(const gas of ['H₂','Br₂']){
          const why='完全加成時，每 mol 雙鍵消耗 1 mol，三鍵消耗 2 mol '+gas+'。';
          number('hcAdd','用量',n+' mol '+f+' 完全加成需多少 mol '+gas+'？',n*p,' mol',why,[n,2*n,3*n,4*n]);
          number('hcAdd','烴量',additionPrompt(f,gas,n*p),n,' mol',why,[n*p,2*n*p,n*p/2]);
        }
      }
    }
    function additionPrompt(f,gas,m){return '多少 mol '+f+' 完全加成恰消耗 '+m+' mol '+gas+'？'}
    pairs(hc,([a,f,g,c,h],[b,t,u,d,j])=>{
      put('hcIsomer','異構',f+' 與 '+t+' 是否互為結構異構物？',c===d&&h===j?'是':'否',['是','否'],
        '兩者分子式依序為 '+formula(c,h)+'、'+formula(d,j)+'。分子式相同、原子連接方式不同才符合。');
    });
    for(const c of [2,3,4,5,6,7,8,9,10])for(const [g,d] of [['烷烴',2],['單烯烴',0],['單炔烴',-2]]){
      const h=2*c+d,why='開鏈'+g+'的氫數為碳數的兩倍'+(d===0?'。':d>0?'再加 2。':'再減 2。');
      number('hcFormula','氫數','開鏈'+g+'有 '+c+' 個碳，氫原子有幾個？',h,'',why,[h+2,h+4,h-2,2*c+1,c].filter(x=>x>0));
      number('hcFormula','碳數','開鏈'+g+'有 '+h+' 個氫，碳原子有幾個？',c,'',why,[c+1,c+2,c-1,2*c].filter(x=>x>0));
    }
    const classes=[['醇','醇羥基','CH₃OH','CH₃CH₂OH'],['酚','直接接在苯環的羥基','C₆H₅OH'],['醚','兩烴基間的氧','CH₃OCH₃','C₂H₅OC₂H₅'],['醛','末端醛基','CH₃CHO','CH₃CH₂CHO'],['酮','羰基碳兩側各接一個烴基','CH₃COCH₃','CH₃COCH₂CH₃'],['羧酸','羧基','CH₃COOH','HCOOH'],['酯','酯基','CH₃COOCH₃','HCOOCH₂CH₃'],['胺','與烴基相連的胺基','CH₃NH₂'],['醯胺','羰基碳直接接氮','CH₃CONH₂']];
    classify('ogClass','分類',classes.flatMap(([g,r,...xs])=>xs.map(x=>[x,g,x+' 有'+r+'。'])),x=>x+' 屬於哪一類？',g=>'何者屬於'+g+'？');
    const alc=[['CH₃CH₂OH',1,'乙醛'],['CH₃CH₂CH₂OH',1,'丙醛'],['CH₃CH₂CH₂CH₂OH',1,'丁醛'],['(CH₃)₂CHOH',2,'丙酮'],['CH₃CH(OH)CH₂CH₃',2,'丁酮'],['(CH₃)₃COH',3,'不易氧化']];
    classify('ogAlcohol','分級',alc.map(([x,n])=>[x,n+' 級醇','帶羥基的碳連接 '+n+' 個其他碳。']),x=>x+' 是幾級醇？',g=>'何者為 '+g+'？');
    classify('ogOx','氧化',alc.map(([x,n,y])=>[x,y,['','一級醇先生成醛。','二級醇生成酮。','三級醇的羥基碳上沒有氫。'][n]]),x=>'在溫和的氧化條件下，'+x+'最初的反應結果為何？',y=>y==='不易氧化'?'哪種醇在溫和條件下不易氧化？':'哪種醇第一步氧化生成'+y+'？');
    const ac=['H','CH₃','CH₃CH₂'],al=['CH₃','CH₂CH₃','CH₂CH₂CH₃'];
    for(const x of ac)for(const y of al){
      const ester=x+'COO'+y,acid=x+'COOH',alcohol=['CH₃OH','CH₃CH₂OH','CH₃CH₂CH₂OH'][al.indexOf(y)];
      const why='羰基這側來自 '+acid+'，單鍵氧另一側的烴基來自 '+alcohol+'。';
      put('ogEster','水解酸',ester+' 酸催化水解，產生哪一種羧酸？',acid,ac.map(t=>t+'COOH'),why);
      put('ogEster','水解醇',ester+' 酸催化水解，產生哪一種醇？',alcohol,['CH₃OH','CH₃CH₂OH','CH₃CH₂CH₂OH'],why);
      put('ogEster','酯化',acid+' 與 '+alcohol+' 酯化生成何種酯？',ester,ac.flatMap(t=>al.map(u=>t+'COO'+u)),why);
    }
    const polymers=[['聚乙烯','CH₂＝CH₂','–CH₂–CH₂–',28],['聚丙烯','CH₂＝CHCH₃','–CH₂–CH(CH₃)–',42],['聚氯乙烯','CH₂＝CHCl','–CH₂–CHCl–',62.5],['聚苯乙烯','CH₂＝CHC₆H₅','–CH₂–CH(C₆H₅)–',104],['聚四氟乙烯','CF₂＝CF₂','–CF₂–CF₂–',100]];
    classify('polyUnit','單體',polymers.map(([x,m,r])=>[r,m,x+' 的主鏈兩碳還原成雙鍵，側基保留。']),r=>'重複單元為 '+r+'，原單體為何？',m=>m+' 加成聚合，重複單元為何？');
    for(const q of pools.polyUnit||[]){
      const [,m,r]=polymers.find(x=>x[2]===q.pair);
      q.solutionArt=['polymer',m,r];
    }
    classify('polyType','聚合',[...polymers.map(([x])=>[x,'加成聚合','單體的碳碳雙鍵打開並相連。']),...['尼龍 6,6（由二酸、二胺）','PET（由二酸、二醇）','多肽（由胺基酸直接脫水）'].map(x=>[x,'縮合聚合','形成新鍵時脫去水等小分子。'])],x=>'製備'+x+'所用的聚合方式為何？',g=>'下列哪一種聚合物可由'+g+'製得？');
    for(const [x,m,r,w] of polymers)for(const n of [50,100,250,500,800]){
      const why='忽略端基，相對分子質量約等於重複單元式量乘以個數。';
      number('polyMass','反推式量',x+' 有 '+n+' 個重複單元，相對分子質量約 '+n*w+'。忽略端基，單元式量為何？',w,'',why,[2*w,w/2,w+14,w-14]);
      number('polyMass','單元數','重複單元 '+r+' 式量 '+w+'，相對分子質量約 '+n*w+'。忽略端基，聚合度為何？',n,'',why);
    }
    classify('bioSugar','醣類',[['單醣','葡萄糖 果糖 半乳糖','不能水解成更簡單的醣'],['雙醣','麥芽糖 蔗糖 乳糖','水解為兩個單醣分子'],['多醣','澱粉 纖維素 肝醣','由許多單醣單元連結']].flatMap(([g,xs,r])=>xs.split(' ').map(x=>[x,g,x+r+'。'])),x=>x+' 屬於哪一類醣？',g=>'何者是'+g+'？');
    classify('bioLink','鍵結',[['蛋白質','肽鍵','胺基酸以肽鍵相連。'],['三酸甘油酯','脂肪酸酯鍵','甘油和脂肪酸以酯鍵連結。'],['DNA','磷酸二酯鍵','相鄰核苷酸由磷酸二酯鍵連結。'],['RNA','磷酸二酯鍵','相鄰核苷酸由磷酸二酯鍵連結。'],...['澱粉','纖維素','肝醣'].map(x=>[x,'糖苷鍵','葡萄糖單元由糖苷鍵連接。'])],x=>x+' 中連接基本單元的鍵為何？',g=>'哪種物質以'+g+'連接基本單元？');
    for(const n of [2,3,4,5,6,8,10,12,20,50]){
      const why='單一直鏈有兩端，n 個胺基酸殘基之間共有 n − 1 個肽鍵。';
      number('bioCount','肽鍵',n+' 個胺基酸連成一條無環直鏈，有幾個肽鍵？',n-1,'',why,[n,n+1,2*n,2*n-1]);
      number('bioCount','水解','一條直鏈肽完全水解消耗 '+(n-1)+' 個水分子，產生幾個胺基酸分子？',n,'',why,[n-1,n+1,2*n,2*n-1]);
      for(const [target,m] of [['甘油',1],['脂肪酸鈉',3]])number('bioFat',target,n+' mol 三酸甘油酯以足量 NaOH 完全皂化，生成多少 mol '+target+'？',n*m,' mol','1 mol 油脂有 3 mol 酯基，皂化得 1 mol 甘油與 3 mol 脂肪酸鈉。',[n,2*n,3*n,4*n]);
    }
    const functionOf=(k,rows)=>classify(k,'用途',rows,x=>k==='techGreen'?'「'+x+'」符合哪一項綠色化學原則？':k==='techPower'?x+'的主要能量轉換方式為何？':'下列哪一項正確描述'+x+'的性質或用途？',g=>'下列何者符合「'+g+'」的描述？');
    functionOf('techSolid',[
      ['矽晶片','可藉摻雜控制導電性的元素半導體','矽摻入微量其他元素可調整載子濃度。'],
      ['石英玻璃','以 SiO₂ 為主的非晶質材料','玻璃缺少長程規則排列。'],
      ['碳纖維強化樹脂','纖維承力、樹脂固定纖維的複合材料','複合材料結合不同材料的特性。'],
      ['不鏽鋼','含鉻、可形成保護膜的鐵合金','含鉻的緻密氧化膜能減緩腐蝕。'],
      ['液晶','可流動且分子排列有方向性','液晶同時具有流動性和部分有序性。'],
      ['石墨','層狀、可導電的碳單質','層內有可移動的離域電子。']]);
    for(const [x,n] of [['硼',3],['鋁',3],['鎵',3],['磷',5],['砷',5],['銻',5]]){
      const why='矽有 4 個價電子，摻入'+x+(n===3?'少 1 個，電洞為多數載子。':'多 1 個，電子為多數載子。');
      const t='矽晶體只摻少量'+x+'（'+n+' 個價電子），室溫下';
      put('techSemi','類型',t+'屬於哪一型？',n===3?'p 型':'n 型',['p 型','n 型'],why);
      put('techSemi','載子',t+'多數載子是什麼？',n===3?'電洞':'電子',['電洞','電子'],why);
    }
    for(const n of [2,3,4,5,10,20,50,100])for(const target of ['總表面積','顆粒數']){
      const result=target==='顆粒數'?n**3:n;
      number('techNano',target,'正方體沿各邊等分成 '+n+' 段，切成相同小立方體並分開。'+target+'變為幾倍？',result,' 倍','顆粒有 '+n+'³ 個，每個表面積為原來的 1／'+n+'²，故總表面積增為 '+n+' 倍。',[1,n,n*n,n**3]);
    }
    functionOf('techPower',[
      ['太陽光電板','光能直接轉為電能','半導體吸收光產生載子。'],['氫氧燃料電池','由外部持續供應反應物，化學能轉為電能','氫與氧的氧化還原反應可供電。'],
      ['電解水製氫','電能轉為化學能','外加電源推動水分解。'],['風力發電機','空氣流動帶動葉片發電','空氣動能經機械能轉成電能。'],
      ['水力發電機','利用水位落差帶動渦輪發電','水的重力位能轉成動能後帶動渦輪。']]);
    functionOf('techGreen',[
      ['改良製程使副產物不再生成','源頭減廢','從反應設計避免廢棄物產生。'],['改用可持續補種的植物原料','使用再生原料','生物質可再生。'],
      ['改用低毒溶劑','降低溶劑危害','依毒性選擇較安全的溶劑。'],['利用餘熱預熱原料','提高能源效率','回收熱能減少額外加熱。'],['改用少量酵素促進反應','使用催化劑','酵素降低活化能。']]);
    for(const t of [50,100,150,200,250,400])for(const p of [20,40,60,75,80,90]){
      const y=t*p/100;
      for(const [k,input,output,u,goal,rule] of [
        ['techPower','輸入能量','有用輸出',' kJ','能量效率','有用輸出能量 ÷ 輸入能量'],
        ['techEconomy','依係數計的反應物總質量','目標產物理論質量',' g','原子經濟性','目標產物理論質量 ÷ 反應物總質量']]){
        const why=rule+' × 100% ＝ '+y+' ÷ '+t+' × 100% ＝ '+p+'%。';
        number(k,'百分比',input+'為 '+t+u+'，'+output+'為 '+y+u+'。'+goal+'為何？',p,'%',why,[100-p,p/2,100,p-5,p+5]);
        number(k,'反算',input+'為 '+t+u+'，'+goal+'為 '+p+'%。'+output+'為何？',y,u,why,[t-y,t,y/2,t+y]);
      }
    }
    return pools;
  }
  return {chapters,labels,calculation,rules,build};
})();
