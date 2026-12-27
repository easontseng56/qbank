// 各章補入由同一批材料反查、比較及排序的題型。
window.CalibrationReview=(()=>{
  function expand(all,labels,required){
    const pools=Object.fromEntries([...required].map(k=>[k,all[k]]));
    const {put,classify,rank,number,pairs}=CalibrationDrills.toolkit(pools,labels);
    if(pools.particles||pools.ion){
      for(const [x,z,q] of [['Li',3,1],['O',8,-2],['F',9,-1],['Na',11,1],['Mg',12,2],['Al',13,3],['S',16,-2],['Cl',17,-1],['K',19,1],['Ca',20,2]]){
        const e=z-q;
        for(const a of [z*2,z*2+1,z*2+2]){
          number('particles','反推質量數','某 '+x+' 原子有 '+z+' 個質子、'+(a-z)+' 個中子。質量數為何？',a,'','質量數等於質子數加中子數。',[z,a-z,a+1,a-1]);
        }
        put('ion','帶電反查',x+' 粒子有 '+z+' 個質子、'+e+' 個電子。電荷數為何？',q>0?'+'+q:'−'+(-q),['−3','−2','−1','0','+1','+2','+3'],'用質子數減去電子數，得 '+q+'。');
      }
    }
    if(pools.atomCount||pools.composition){
      const salts=[['Na₂SO₄',4,7],['KNO₃',3,5],['Mg(OH)₂',2,5],['Ca(NO₃)₂',6,9],['Al₂(SO₄)₃',12,17],['NaHCO₃',3,6],['CaCO₃',3,5]];
      rank('atomCount','氧數',salts,()=> '每個式單位中，','氧原子數',r=>r.map(([f,n])=>f+' 有 '+n+' 個氧').join('，')+'。');
      for(const [x,n,t] of salts)for(const m of [2,3,4,5]){
        number('composition','指定氧量','含 '+n*m+' mol 氧原子的 '+x+' 共有幾 mol 原子？',t*m,' mol','每 '+n+' mol 氧原子對應 '+t+' mol 原子。',[n*m,t,m,t*n*m]);
      }
    }
    if(pools.identify)for(const x of [0.8,1,1.2,1.5,2,2.5,3])for(const v of [5,10,20,40]){
      number('identify','密度讀表','同溫下，依表求樣品密度。',x,' g/mL','質量除以體積，'+x*v+' ÷ '+v+' ＝ '+x+'。',[v,x*v,x*2,1/x],{rows:[['質量 (g)','體積 (mL)'],[x*v,v]]});
    }
    if(pools.limiting)for(const [eq,x,a,y,b] of [['2H₂＋O₂ → 2H₂O','H₂',2,'O₂',1],['N₂＋3H₂ → 2NH₃','N₂',1,'H₂',3],['2CO＋O₂ → 2CO₂','CO',2,'O₂',1],['CH₄＋2O₂ → CO₂＋2H₂O','CH₄',1,'O₂',2]])for(const m of [1,2,3,4])for(const n of [1,2,3,4]){
      put('limiting','比較反應量',eq+'。起始 '+m*a+' mol '+x+' 和 '+n*b+' mol '+y+'，完全反應後誰過量？',m===n?'皆用完':m>n?x:y,[x,y,'皆用完'],'各自莫耳數除以係數為 '+m+'、'+n+(m===n?'，兩者恰好用完。':'，較大者過量。'),{numeric:true});
    }
    if(pools.bondHeat)for(const a of [100,200,300,400,500])for(const b of [100,200,300,400,500]){
      put('bondHeat','能量收支','氣相反應斷鍵吸收 '+a+' kJ，成鍵釋放 '+b+' kJ。依此估計熱效應。',a===b?'無淨熱效應':a>b?'吸熱':'放熱',['吸熱','放熱','無淨熱效應'],'斷鍵吸收量減成鍵釋放量為 '+(a-b)+' kJ。');
    }
    const gases=[['He',4],['CH₄',16],['Ne',20],['N₂',28],['O₂',32],['Ar',40],['CO₂',44]];
    const intro=r=>'理想氣體同溫同壓，'+r.slice().sort().map(([x,m])=>x+' 為 '+m).join('、')+' g/mol。';
    rank('molarGas','密度',gases,intro,'密度',()=> '同溫同壓下，密度與莫耳質量成正比。');
    rank('kinetic','速率',gases.map(([x,m])=>[x,-m]),r=>intro(r.map(([x,m])=>[x,-m])),'方均根速率',()=> '同溫下，莫耳質量越小，方均根速率越大。');
    if(pools.pressure)for(const p of [720,740,760,780])for(const d of [-50,-30,-10,10,30,50]){
      put('pressure','反推液面','水銀壓力計外壓 '+p+' mmHg，氣體壓力 '+(p+d)+' mmHg。接氣端液面相對於開口端如何？',d>0?'較低':'較高',['較高','較低','等高'],'壓力大的一側把液面壓低。');
    }
    if(pools.wetGas)for(const g of ['H₂','O₂','N₂'])for(const p of [730,740,750,760,770])for(const d of [12,18,24,30]){
      number('wetGas','反推水氣','排水集 '+g+'，水位等高，外壓 '+p+' mmHg，乾氣分壓 '+(p-d)+' mmHg。水蒸氣分壓為何？',d,' mmHg','總壓扣除乾氣分壓即為水蒸氣分壓。',[p,p-d,p+d,d*2]);
    }
    const solutes=[['葡萄糖',1],['NaCl',2],['CaCl₂',3],['AlCl₃',4]];
    for(const [k,prop,sign] of [['phaseL','凝固點',-1],['phaseL','沸點',1],['particlesL','溶質粒子總數',1]]){
      rank(k,prop,solutes.map(([x,n])=>[x,n*sign]),r=>'將'+r.map(x=>x[0]).sort().join('、')+'分別溶於等質量的水，配成重量莫耳濃度相同的理想稀溶液。假設溶質不揮發，鹽完全解離且不水解。在相同壓力下，',''+prop,
        r=>r.map(([x,n])=>x+' 的 i＝'+Math.abs(n)).join('，')+'。粒子越多，沸點越高、凝固點越低。');
    }
    for(const list of ['N³⁻ O²⁻ F⁻ Na⁺ Mg²⁺ Al³⁺','P³⁻ S²⁻ Cl⁻ K⁺ Ca²⁺'])
      rank('isoRadius','等電子',list.split(' ').map((x,i)=>[x,-i]),()=> '下列等電子離子中，','半徑',()=> '電子數相同，核電荷越大，半徑越小。');
    if(pools.profileRate||pools.barrierRate){
      for(const a of [10,20,30,40])for(const b of [10,20,30,40])for(const peak of [60,80,100]){
        const rows=[['相對焓 (kJ/mol)','起點','峰頂','終點'],['單一步驟',a,peak,b]];
        put('profileRate','焓差方向','由起點到終點，依表判斷 ΔH 的正負。',b>a?'正':b<a?'負':'零',['正','負','零'],'只比較終點與起點，峰頂不影響焓差。',{rows});
        number('barrierRate','反推峰頂','反應物相對焓 '+a+' kJ/mol，正反應活化能 '+(peak-a)+' kJ/mol。峰頂相對焓為何？',peak,' kJ/mol','峰頂相對焓＝起點相對焓＋正反應活化能。',[peak-a,a,peak+a,2*peak]);
      }
    }
    if(pools.directionEq)for(const k of [0.1,0.5,1,2,4,10])for(const q of [0.1,0.5,1,2,4,10]){
      put('directionEq','直接判讀','同溫同一反應，Q＝'+q+'，K＝'+k+'。淨反應方向為何？',q===k?'已平衡':q<k?'正向':'逆向',['正向','逆向','已平衡'],'比較 Q 與 K。Q 小於 K 時正向，大於 K 時逆向，相等時達平衡。');
    }
    if(pools.shiftEq)for(const [eq,a,b] of [['N₂O₄(g) ⇌ 2NO₂(g)','N₂O₄','NO₂'],['N₂(g)＋3H₂(g) ⇌ 2NH₃(g)','H₂','NH₃'],['H₂(g)＋I₂(g) ⇌ 2HI(g)','I₂','HI'],['2SO₂(g)＋O₂(g) ⇌ 2SO₃(g)','O₂','SO₃']])for(const x of [a,b])for(const add of [true,false]){
      const right=add===(x===a);
      put('shiftEq','增減氣體',eq+' 已平衡。定溫定容'+(add?'加入':'移去少量')+x+'，平衡向哪側移動？',right?'向右':'向左',['向右','向左','不移動'],'依理想氣體模型，平衡朝消耗加入物或補充移去物的方向移動。');
    }
    if(pools.abStrength)for(const [id,prop,sign] of [['酸','酸性',-1],['鹼','鹼性',1]]){
      for(const a of [3,4,5])for(const b of [a+1,a+2])for(const c of [b+1,b+2]){
        const vals=[a,b,c],j=(a+b+c)%3;
        vals.push(...vals.splice(0,j));
        rank('abStrength',id,(id==='鹼'?['A⁻','B⁻','C⁻']:['HA','HB','HC']).map((x,i)=>[x,sign*vals[i]]),()=> '同溫下 HA、HB、HC 的 pKa 依序為 '+vals.join('、')+'。',''+prop,()=> 'pKa 越小，酸性越強，共軛鹼越弱。');
      }
    }
    if(pools.abSalt){
      classify('abSalt','水解反查',[['酸性','NH₄Cl NH₄NO₃ CH₃NH₃Cl','陽離子為弱鹼的共軛酸。'],['中性','NaCl KCl NaNO₃ KNO₃','兩離子皆無明顯水解。'],['鹼性','CH₃COONa KF NaF HCOOK Na₂CO₃','陰離子為弱酸的共軛鹼。']].flatMap(([g,xs,r])=>xs.split(' ').map(x=>[x,g,r])),x=>'25 °C，0.10 M '+x+' 水溶液呈何性？',g=>'25 °C，哪一種鹽的 0.10 M 水溶液呈'+g+'？');
    }
    if(pools.rxHalf||pools.ecRole){
      for(const [m,ion,z] of [['Ag','Ag⁺',1],['Cu','Cu²⁺',2],['Zn','Zn²⁺',2],['Fe','Fe²⁺',2],['Al','Al³⁺',3],['Mg','Mg²⁺',2]])for(const loss of [true,false]){
        const e=(z===1?'':z)+'e⁻',eq=loss?m+' → '+ion+' ＋ '+e:ion+' ＋ '+e+' → '+m;
        const why=loss?'電子在右側，失去電子是氧化，發生於陽極。':'電子在左側，得到電子是還原，發生於陰極。';
        put('rxHalf','得失電子',eq+' 屬何種反應？',loss?'氧化':'還原',['氧化','還原'],why);
        put('ecRole','反推電極',eq+' 發生於哪一極？',loss?'陽極':'陰極',['陽極','陰極'],why);
      }
    }
    if(pools.rxElectron)for(const n of [0.01,0.02,0.05,0.1,0.2,0.4])for(const [x,y,z] of [['Fe²⁺','Fe³⁺',1],['MnO₄⁻','Mn²⁺',5],['Cr₂O₇²⁻','2Cr³⁺',6],['I₂','2I⁻',2]]){
      number('rxElectron','反推粒子','酸性下 '+x+' → '+y+'，共轉移 '+ +(n*z).toFixed(4)+' mol 電子。消耗多少 mol '+x+'？',n,' mol','每 mol '+x+' 轉移 '+z+' mol 電子，總電子量除以 '+z+'。',[n*z,n*z*z,n*2,n/2]);
    }
    if(pools.ecVoltage){
      for(const a of [-0.76,-0.44,0,0.34])for(const b of [0.5,0.8,1,1.2]){
        const e=+(b-a).toFixed(2);
        number('ecVoltage','反推陰極','標準原電池電位 '+e+' V，陽極標準還原電位 '+a+' V。陰極標準還原電位為何？',b,' V','陰極還原電位＝電池電位＋陽極還原電位。',[e-a,-b,e,b*2]);
      }
    }
    if(pools.elMain||pools.elFamily||pools.elNon){
      for(const [k,g,list,prop] of [['elMain','1A','Li Na K Rb','原子半徑'],['elMain','2A','Be Mg Ca Sr','原子半徑'],['elFamily','7A','F₂ Cl₂ Br₂ I₂','常壓沸點'],['elNon','鈍氣','He Ne Ar Kr','常壓沸點']]){
        rank(k,g+prop,list.split(' ').map((x,i)=>[x,i]),()=> '同族比較，',prop,()=>prop==='原子半徑'?'同族往下，電子層數增加。':'同族往下，分散力增強。',{topics:[g]});
      }
    }
    for(const k of required){
      // 由質量數或電荷反推質子數時，同一已知條件可能來自多筆核種資料。
      if(k==='particles'||k==='ion'){
        const entries=new Map();
        all[k]=all[k].filter(q=>{
          if(!['B1:質子','B1x:ion:reverseZ'].includes(q._templateId))return true;
          const key=q.question;
          if(!entries.has(key)){entries.set(key,q);return true;}
          const first=entries.get(key);
          first._alternatives=[...new Set([...first._alternatives,...q._alternatives])];
          return false;
        });
      }
      all[k]=all[k].map(q=>{
        if(q.variantCount)return q;
        if(q.flame){delete q._alternatives;return q;}
        const {_alternatives,...base}=q;
        if(!_alternatives||_alternatives.length<=q.forcedOpts.length-1)return base;
        return CalibrationDrills.variants(base,_alternatives,q.forcedOpts.length-1);
      });
    }
  }
  return {expand};
})();
