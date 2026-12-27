// 選修 III-3。複習區沿用必修 B3 的鍵，交由章節引擎載入與去重。
window.CalibrationAcidSalts=(()=>{
  const sections=[
    ['必修複習',['indicator','neutral']],
    ['3-1 酸鹼理論',['abTransfer','abLewis']],
    ['3-2 水的解離與 pH',['abNeutrality','abMix']],
    ['3-3 酸鹼強度與 Ka、Kb',['abStrength','abDegree','abConstant','abPair','abWeak']],
    ['3-4 鹽類水解',['abSalt','abBoth']],
    ['3-5 緩衝溶液',['abBuffer','abBufferPH']],
    ['3-6 酸鹼滴定',['abAmount','abCurve','abEndpoint']]
  ];
  const labels={
    abTransfer:'質子轉移與共軛酸鹼對',abLewis:'路易斯酸鹼與電子對',
    abNeutrality:'不同溫度的中性基準',abMix:'強酸強鹼混合後的 pH',
    abStrength:'酸性與共軛鹼強弱',abDegree:'弱酸解離度',abConstant:'由平衡濃度求 Ka、Kb',
    abPair:'共軛酸鹼常數互求',abWeak:'弱酸、弱鹼的 pH',
    abSalt:'鹽的酸鹼性與水解離子',abBoth:'延伸・弱酸弱鹼鹽的水解比較',
    abBuffer:'緩衝組成與抗酸鹼作用',abBufferPH:'緩衝液 pH 與添加酸鹼',
    abAmount:'滴定當量與濃度',abCurve:'滴定曲線與當量點',abEndpoint:'半當量點與當量點的性質'
  };
  const reuse={abDegree:41,abConstant:42,abPair:45,abBufferPH:44,abAmount:43};
  const calculation=[...Object.keys(reuse),'abMix','abWeak','abBoth'];
  function build(){
    const {ask,number,pools}=window.CalibrationFoundation.createBuilder('III3',labels);
    for(const [key,id] of Object.entries(reuse))pools[key].push(...window.CalibrationPractice.pool(id));
    function attach(key,diagram){
      Object.assign(pools[key].at(-1),{diagram,figureId:diagram.alt||JSON.stringify(diagram.rows)});
    }
    function pick(key,q,opts,index,why,diagram,variant=key){
      ask(key,q,opts[index],why,opts.map(o=>[o,'「'+o+'」不符合題意。'+why]),labels[key],variant);
      if(diagram)attach(key,diagram);
    }
    const fmt=x=>String(+x.toFixed(5));
    const pow=n=>'10⁻'+String(n).split('').map(x=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[x]).join('');
    const nature=['酸性','中性','鹼性','條件不足'];
    for(const [a,b,c,d] of [
      ['CH₃COOH','H₂O','CH₃COO⁻','H₃O⁺'],['NH₄⁺','H₂O','NH₃','H₃O⁺'],
      ['H₂O','NH₃','OH⁻','NH₄⁺'],['H₂O','CO₃²⁻','OH⁻','HCO₃⁻'],
      ['HCO₃⁻','H₂O','CO₃²⁻','H₃O⁺'],['H₂O','HCO₃⁻','OH⁻','H₂CO₃'],
      ['H₂PO₄⁻','H₂O','HPO₄²⁻','H₃O⁺'],['H₂O','H₂PO₄⁻','OH⁻','H₃PO₄'],
      ['HF','H₂O','F⁻','H₃O⁺'],['H₂O','CH₃COO⁻','OH⁻','CH₃COOH']
    ]){
      const j=pools.abTransfer.length/4;
      const rx=(j%2?[b,a]:[a,b]).join(' ＋ ')+' ⇌ '+(j%4<2?[d,c]:[c,d]).join(' ＋ ');
      ['提供質子的反應物','接受質子的反應物',a+' 的共軛鹼',b+' 的共軛酸'].forEach((role,i)=>
        pick('abTransfer',rx+'。依正反應方向，何者為'+role+'？',[a,b,c,d],i,
          a+' 失去一個 H⁺ 成為 '+c+'，'+b+' 接受一個 H⁺ 成為 '+d+'。',null,'role'+i));
    }
    for(const [acid,base,product] of [
      ['BF₃','NH₃','F₃B←NH₃'],['H⁺','H₂O','H₃O⁺'],['H⁺','NH₃','NH₄⁺'],
      ['AlCl₃','Cl⁻','AlCl₄⁻'],['BF₃','F⁻','BF₄⁻'],['H⁺','OH⁻','H₂O']
    ])for(const i of [0,1]){
      const rx=(pools.abLewis.length%4<2?[acid,base]:[base,acid]).join(' ＋ ')+' → '+product.replace('←','');
      const opts=[acid+' → '+base,base+' → '+acid,acid+' → '+product,base+' → '+product];
      pick('abLewis',rx+'。選出'+(i?'電子對接受者 → 提供者':'電子對提供者 → 接受者')+'。',opts,i?0:1,
        base+' 提供孤電子對，為路易斯鹼。'+acid+' 接受電子對，為路易斯酸。');
    }
    for(const p of [12,13,14,15])for(const offset of [-1,-0.5,0,0.5,1]){
      const ph=p/2+offset;
      const opts=nature.slice(0,3),ans=opts[1+Math.sign(offset)];
      const why='中性 pH＝'+p+' ÷ 2＝'+p/2+'，再與 '+ph+' 比較。';
      ask('abNeutrality','Kw＝'+pow(p)+'，某液 pH＝'+ph+'。此溶液呈何性？',ans,why,opts.map(o=>[o,why]));
    }
    for(const v of [10,20,25,50])for(const e of [2,3,4])for(const acid of [true,false,null]){
      const u=v*(v===20?1:2),diff=acid===null?0:(v+u)*10**-e*(acid?1:-1);
      const hi=fmt((u*0.05+diff)/v),ph=acid===null?7:acid?e:14-e;
      const rows=[['溶液','濃度 (M)','體積 (mL)'],['HCl',+hi,v],['NaOH',0.05,u]];
      number('abMix','25 °C，依表混合，體積可加成。求混合後的 pH（以濃度近似活度）。',ph,
        '酸減鹼為 '+hi+' × '+v+' − 0.05 × '+u+'＝'+fmt(diff)+' mmol。'+(diff===0?'恰中和，pH＝7。':'除以總體積 '+(u+v)+' mL，過量'+(acid?'酸':'鹼')+'濃度為 '+pow(e)+' M。'),
        '先中和，再除以總體積','',[14-ph,7,ph+1,ph-1,6,8,3,11]);
      attach('abMix',{rows});
    }
    for(const x of [3,4,5,6])for(const y of [3,4,5,6]){
      const rows=[['一元弱酸','HA','HB'],['Ka',pow(x),pow(y)]];
      for(const acid of [true,false])pick('abStrength',acid?'依表比較HA與HB的酸性。':'依表比較共軛鹼A⁻與B⁻的鹼性。',
        acid?['HA較強','HB較強','兩者相同']:['A⁻較強','B⁻較強','兩者相同'],x===y?2:Number((x>y)===acid),
        'Ka較大的酸較強，其共軛鹼的Kb較小。',{rows});
      const ph=7+(x-y)/2;
      const options=[ph,14-ph,7,ph+0.5,ph-0.5,6,8].map(String);
      const why='兩離子水解互相影響。pH ≈ 7 ＋ (pKa − pKb)/2＝'+ph+'。';
      ask('abBoth','25 °C，0.10 M 弱酸弱鹼鹽 BH⁺A⁻，依表估算 pH。',String(ph),why,options.map(o=>[o,why]));
      pools.abBoth.at(-1).numeric=true;
      attach('abBoth',{rows:[['粒子','BH⁺','A⁻'],['水解常數','Ka＝'+pow(x),'Kb＝'+pow(y)]]});
    }
    for(const c of [1,2,3])for(const e of [5,6,7,8])for(const acid of [true,false]){
      if(e-c<3)continue;
      const p=(c+e)/2,ph=acid?p:14-p;
      number('abWeak','25 °C，'+pow(c)+' M 的'+(acid?'一元弱酸 HA，Ka':'一元弱鹼 B，Kb')+'＝'+pow(e)+'。忽略水的自解離及解離造成的原濃度減少，估算 pH。',
        ph,(acid?'[H₃O⁺]':'[OH⁻]')+' ≈ √('+pow(c)+' × '+pow(e)+') M，'+(acid?'pH':'pOH')+' ≈ ('+c+' ＋ '+e+') / 2＝'+p+'。'+(acid?'':'pH ≈ 14 − '+p+'＝'+ph+'。'),
        '弱電解質的平方根近似','',[14-ph,ph-1,ph+1,ph-0.5,ph+0.5]);
    }
    for(const [salt,pos,neg,i] of [
      ['NH₄Cl','NH₄⁺','Cl⁻',0],['NH₄NO₃','NH₄⁺','NO₃⁻',0],['CH₃NH₃Cl','CH₃NH₃⁺','Cl⁻',0],
      ['NaCl','Na⁺','Cl⁻',1],['KNO₃','K⁺','NO₃⁻',1],['KCl','K⁺','Cl⁻',1],['NaNO₃','Na⁺','NO₃⁻',1],
      ['CH₃COONa','Na⁺','CH₃COO⁻',2],['KF','K⁺','F⁻',2],['NaF','Na⁺','F⁻',2],
      ['HCOOK','K⁺','HCOO⁻',2],['Na₂CO₃','Na⁺','CO₃²⁻',2]
    ]){
      const why=[pos+' 是弱鹼的共軛酸，水解產生 H₃O⁺。',pos+' 與 '+neg+' 均不明顯水解。',neg+' 是弱酸的共軛鹼，水解產生 OH⁻。'][i];
      const opts=[pos,'兩者均無明顯水解',neg];
      ask('abSalt','25 °C時，0.10 M '+salt+'水溶液中的離子何者會明顯水解？',opts[i],why,opts.map(o=>[o,why]));
    }
    for(const [acid,base] of [['CH₃COOH','CH₃COO⁻'],['NH₄⁺','NH₃'],['HF','F⁻'],['HCOOH','HCOO⁻'],['H₂PO₄⁻','HPO₄²⁻'],['H₂CO₃','HCO₃⁻']]){
      for(const addAcid of [true,false]){
        pick('abBuffer','在'+acid+'／'+base+'緩衝溶液中加入少量'+(addAcid?'HCl':'NaOH')+'，主要消耗哪一種緩衝成分？',
          [acid,base],Number(addAcid),addAcid?base+'接受質子。':acid+'與氫氧根離子反應。');
      }
    }
    for(const a of [2,4,6,8])for(const b of [0,a/2,a,2*a]){
      const i=b===0?0:b<a?1:b===a?2:3;
      pick('abBuffer','將表中物質混合至 100 mL。HA 為一元弱酸（Ka＝10⁻⁵），先計算中和量，判斷所得溶液的主要酸鹼組成。',
        ['主要是 HA','HA 與 A⁻ 形成緩衝液','恰達當量，主要是 A⁻','強鹼過量'],i,
        'HA 與 OH⁻ 以 1 比 1 反應，反應後 HA 剩 '+Math.max(a-b,0)+' mmol，形成 A⁻ '+Math.min(a,b)+' mmol，強鹼剩 '+Math.max(b-a,0)+' mmol。',
        {rows:[['物質','HA','NaOH'],['混合前 (mmol)',a,b]]},'partial');
    }
    for(const p of [4,4.5,5,5.5,6])for(const n of [3,6,9])for(const acid of [true,false]){
      for(const delta of [n/3,n/3+1]){
        const sign=acid?-1:1, a=n+sign*delta,b=(acid?n/2:2*n)-sign*delta;
        if(b<=0)continue;
        const ph=p+sign*0.3;
        number('abBufferPH','忽略稀釋對活度係數的影響，反應後可用緩衝近似式。HA 的 pKa＝'+p+'。依表加入強酸或強鹼，求反應後的近似 pH（log 2 ≈ 0.30）。',
          ph,'中和 '+delta+' mmol 後，A⁻ 剩 '+fmt(b+sign*delta)+' mmol，HA 剩 '+fmt(a-sign*delta)+' mmol。A⁻ 與 HA 的量比為 '+(acid?'1 / 2':'2 / 1')+'，pH ≈ '+fmt(ph)+'。',
          'pH ≈ pKa ＋ log([A⁻]/[HA])','',[p,2*p-ph,p-0.6,p+0.6,p+1,p-1],'bufferChange');
        attach('abBufferPH',{rows:[['物質','HA','A⁻',acid?'HCl':'NaOH'],['量 (mmol)',a,b,delta]]});
      }
      number('abAmount','以 0.10 M NaOH 滴定濃度 '+fmt(p/100)+' M 的 '+(acid?'H₂SO₄':'HCl')+' 試液 '+n*10+' mL，完全中和需多少體積？',
        p*n*(acid?2:1),'酸量乘可中和的質子數，再除以鹼液濃度。','酸鹼當量',' mL',[p*n,p*n*2,p*n/2,p*n*4,n*10],'equivalents');
    }
    for(const v of [10,15,20,25,30,40])for(const acid of [true,false]){
      const titrant=acid?'NaOH':'HCl',sample=acid?'HCl':'NaOH';
      // 兩液皆為 0.10 M。以電荷平衡計入水的自解離，曲線越過當量點時連續。
      const pts=[];
      for(let j=0;j<=400;j++){
        const r=j/200,excess=0.1*Math.abs(1-r)/(1+r);
        const p=-Math.log10((excess+Math.sqrt(excess**2+4e-14))/2);
        const ph=(r<=1)===acid?p:14-p;
        pts.push(fmt(32+126*r)+','+fmt(158-10*ph));
      }
      const diagram={height:207,alt:'滴定曲線由 pH '+(acid?'1 上升':'13 下降')+'，加入 '+v+' mL 時通過 pH 7',
        body:'<path d="M32 18 V158 H294 M32 88 H158 V158" stroke="currentColor" stroke-dasharray="4 2" fill="none"/>'+
          '<polyline fill="none" stroke="#399cce" stroke-width="2.6" points="'+pts.join(' ')+'"/>'+
          '<text x="1" y="14">pH</text><text x="4" y="32">13</text><text x="10" y="93">7</text><text x="10" y="153">1</text>'+
          [0,v/2,v,1.5*v,2*v].map((t,i)=>'<text x="'+(32+63*i)+'" y="176" text-anchor="middle">'+t+'</text>').join('')+
          '<text x="160" y="199" text-anchor="middle">加入滴定液體積 (mL)</text>'};
      const intro='25 °C時，以鹽酸和氫氧化鈉溶液進行酸鹼滴定。';
      pick('abCurve',intro+'依圖判斷原先裝在燒杯中的溶液為何？',[sample,titrant],0,
        '起始pH'+(acid?'小於':'大於')+'7，原液為'+(acid?'酸':'鹼')+'。',diagram);
      pick('abCurve',intro+'由圖判斷，達到當量點時已加入多少滴定液？',
        [v/2,v,1.5*v,2*v].map(x=>x+' mL'),1,'陡變區通過pH 7時，橫軸讀值為'+v+' mL。',diagram);
      for(const frac of [0,0.5,1,1.5]){
        for(const p of [4,5,6]){
        const why=['尚未加入滴定液。','半當量時 pH ≈ '+(acid?p:14-p)+'。','當量時由鹽的水解決定酸鹼性。','強酸或強鹼過量。'][frac*2];
        const opts=[(acid?'弱酸':'弱鹼')+' 原液','緩衝，pH 約 '+(acid?p:14-p),'當量，呈'+(acid?'鹼':'酸')+'性',titrant+' 過量'];
        const answer=opts[frac*2];
        opts.push('緩衝，pH 約 '+(acid?14-p:p),'當量，呈'+(acid?'酸':'鹼')+'性');
        ask('abEndpoint','25 °C，以 '+titrant+' 滴定 0.10 M '+(acid?'一元弱酸（pKa':'一元弱鹼（pKb')+'＝'+p+'），當量體積 '+v+' mL。'+(frac?'加入'+v*frac+' mL滴定液後，':'尚未加入滴定液時，')+'下列敘述何者正確？',answer,why,opts.map(o=>[o,why]));}
      }
    }
    return pools;
  }
  return {sections,labels,calculation,build};
})();
