// 選修 II-2。以一筆結構資料衍生正問、反問及成對比較。
window.CalibrationBonds=(()=>{
  const labels={solidBond:'化學鍵的種類與形成',solidType:'晶體構造與性質',strength:'鍵級',bondLength:'鍵長',bondEnergy:'鍵能',bondDipole:'鍵的極性與電負度',overlap:'軌域重疊與鍵結',anglesII:'鍵角比較',forcesII:'分子間作用力與沸點'};
  const calculation=['solidBond','strength','bondEnergy','bondDipole','overlap','model'];
  const shuffle=calibrationShuffle;
  function pairs(xs,f){xs.forEach((a,i)=>xs.slice(i+1).forEach(b=>f(a,b)))}
  function structureRows(){
    const base=CalibrationStructure.molecules();
    const rows=[...base];
    for(const [name,sigma,lp,total,shape] of [
      ['NH₄⁺',4,0,8,'正四面體形'],['H₃O⁺',3,1,8,'三角錐形'],['BF₄⁻',4,0,32,'正四面體形'],
      ['BH₄⁻',4,0,8,'正四面體形'],['NO₃⁻',3,0,24,'平面三角形'],['CO₃²⁻',3,0,24,'平面三角形'],
      ['NO₂⁻',2,1,18,'角形'],['NO₂⁺',2,0,16,'直線形'],['I₃⁻',2,3,22,'直線形'],
      ['PF₆⁻',6,0,48,'八面體形'],['SiF₆²⁻',6,0,48,'八面體形'],['ICl₄⁻',4,2,36,'平面正方形']]){
      const domains=sigma+lp,hybrid=['sp','sp²','sp³','sp³d','sp³d²'][domains-2];
      rows.push({ion:true,name,sigma,lp,total,shape,domains,hybrid});
    }
    CalibrationBondBank.extendRows(rows);
    return rows;
  }
  function expand(all,names){
    for(const k of Object.keys(labels))all[k]=[];
    const move=(src,dst,ids)=>{
      all[src]=all[src].filter(q=>{
        if(!ids.includes(q._templateId))return true;
        all[dst].push({...q,type:names[dst]});return false;
      });
    };
    // 舊表格、同類辨識及成對比較改由完整候選集合生成。
    all.sigmaPi=all.sigmaPi.filter(q=>!['II:σ','II:π'].includes(q._templateId)||!['H₂C＝CH₂','HC≡CH','H₃C−CH₃'].some(s=>q.question.startsWith(s)));
    all.geometry=all.geometry.filter(q=>q._templateId!=='variant:angles');
    move('lewis','strength',['variant:resonance']);
    for(const q of all.strength){
      q.numeric=true;
      q.explanation.basis='平均鍵級＝總鍵級除以等價鍵數';
    }
    all.polarity=all.polarity.filter(q=>!['variant:boil','variant:force','II:molecule-properties-to-structure'].includes(q._templateId));
    const replaced=new Set(['B2:compareBond','B2:bond:different','B2:bond:both','B2:structure:same','B2:structure:different','B2:structure:infer','B2:structure:identify','B2:structure:locate','B2:structure:carrierTable']);
    for(const k of ['bond','structure']){
      const dst=k==='bond'?'solidBond':'solidType';
      all[dst]=(all[k]||[]).filter(q=>!replaced.has(q._templateId)).map(q=>({...q,type:names[dst],question:q.question.replace('在固態的固態','在固態').replace('固態的乾冰','乾冰')}));
    }
    function make(k,id,question,answer,choices,why,diagram,numeric=false){
      if(['geometry','anglesII','hybridization','lewis','polarity','overlap'].includes(k)
          && /Be(?:Cl|F|Br|I)₂|PCl₅|BH₃|SO₃/.test([question,...choices].join(' '))&&!question.includes('單一粒子'))
        question='以孤立的單一粒子為準。'+question;
      if(k==='hybridization'&&!question.includes('高中')&&!question.includes('混成模型'))
        question=question.replace(/^(以孤立的單一粒子為準。)?/,'$1依高中混成模型，');
      answer=String(answer);
      const distinct=[...new Set(choices.map(String))];
      const forcedOpts=distinct.length<=4?shuffle(distinct):shuffle([answer,...shuffle(distinct.filter(x=>x!==answer)).slice(0,3)]);
      if(!forcedOpts.includes(answer)||forcedOpts.length<2)throw Error(question);
      const orbital=forcedOpts.every(o=>/^sp(?:²|³(?:d²?)?)?$/.test(o));
      const q={type:names[k],question,answer,forcedOpts,atomPair:forcedOpts.length===2,
        _templateId:'II2:'+id,displayMode:orbital?'hybrid':'text',diagram,figureId:diagram&&JSON.stringify(diagram),numeric,
        optionRationales:Object.fromEntries(forcedOpts.filter(v=>v!==answer).map(v=>[v,why])),
        correctReason:why,showExplanation:true,explanation:{basis:names[k],steps:why,conclusion:answer}};
      return q;
    }
    function ask(k,...args){
      const q=make(k,...args);
      all[k].push(q);return q;
    }
    function num(k,id,t,n,why,wrong=[]){
      const pool=[...new Set([...wrong,n-1,n+1,n+2,n-2,n+3])].filter(x=>x>=0&&x!==n);
      ask(k,id,t,n,[n,...shuffle(pool).slice(0,3)],why,null,true);
    }
    function compare(k,id,topic,a,b,high,why,words=['小','大']){
      const list=[a,b].sort();
      for(const up of [false,true]){
        const answer=up?high:list.find(x=>x!==high);
        const q=ask(k,id,list.join(' 與 ')+'，何者的'+topic+'較'+words[+up]+'？',answer,list,why);
        q.atomCase=id+':'+list.join('|')+':'+up;
      }
    }
    const {choose,family,pairTest,solids:expandSolids}=CalibrationBondBank.create(all,names,make);
    if(all.bond)expandSolids();
    function orbitalOptions(k,id,t,value,options,why,diagram){
      const choices=options.map(name=>({name}));
      const wrong=choices.filter(v=>v.name!==value);
      const {count,subset}=CalibrationBondBank;
      const small=count(wrong.length,2);
      family(k,id,t+(diagram?JSON.stringify(diagram.rows):''),small+count(wrong.length,3),j=>{
        const other=j<small?subset(wrong,2,j):subset(wrong,3,j-small);
        return make(k,id,t,value,[value,...other.map(x=>x.name)],why,diagram);
      },false,!!diagram);
    }
    const rows=structureRows();
    for(const {name,sigma,lp,total,domains,hybrid,extra,ion} of rows){
      if(!ion||extra)continue;
      num('lewis','ionValence',name+' 共有幾個價電子？',total,'各原子的價電子數相加，陰離子加上、陽離子扣除所帶電荷的絕對值，共 '+total+' 個。',[total/2,total+1,total-1]);
      ask('hybridization','ionHybrid',name+' 的中心原子依高中模型採何種混成？',hybrid,['sp','sp²','sp³','sp³d','sp³d²'],'中心原子有 '+sigma+' 個鍵結方向、'+lp+' 對孤電子，共 '+domains+' 個電子域。');
    }

    const ax=x=>'AX'+(x.sigma===1?'':sub(x.sigma))+(x.lp?'E'+(x.lp===1?'':sub(x.lp)):'');
    function sub(n){return '₀₁₂₃₄₅₆'[n]}
    const summary=x=>x.name+' 的中心原子有 '+x.sigma+' 個鍵結方向、'+x.lp+' 對孤電子，為 '+ax(x)+'，呈'+x.shape+'，依高中電子域模型對應 '+x.hybrid+' 混成。';
    for(const x of rows){
      const {name,hybrid,domains,shape,lp,sigma}=x;
      const others=rows.filter(y=>y!==x);
      for(const [field,k,label] of [['hybrid','hybridization','混成方式'],['shape','geometry','空間形狀'],['lp','lewis','孤電子對數']]){
        for(const same of [true,false]){
          const subject=field==='shape'?'':'中心原子的';
          choose(k,field+(same?'Same':'Diff'),'下列何者與 '+name+' 的'+subject+label+(same?'相同':'不同')+'？',others,y=>(x[field]===y[field])===same,y=>summary(x)+summary(y));
        }
      }
      ask('geometry','ax',name+' 屬於哪一種 AXₘEₙ 型式？（E 代表孤電子對）',ax(x),[ax(x),...shuffle([...new Set(others.filter(y=>y.sigma===sigma||y.domains===domains).map(ax))].filter(a=>a!==ax(x))).slice(0,3)],summary(x));
      if(rows.find(y=>y.shape===shape&&y.lp===lp)===x)choose('geometry','inverseShape','下列何者呈'+shape+'，且中心原子有 '+lp+' 對孤電子？',rows,y=>y.shape===shape&&y.lp===lp,summary);
      ask('hybridization','hybridCount',name+' 的中心原子依高中模型形成幾個混成軌域？',domains,[2,3,4,5,6],summary(x),null,true);
      if(domains<=4)ask('overlap','remain',name+' 的中心原子在價電子層中，有幾個 p 軌域未參與混成？',4-domains,[0,1,2],hybrid+' 混成用去 '+(domains-1)+' 個 p 軌域，還有 '+(4-domains)+' 個。',null,true);
      if(x.key&&!['SO2','SO3'].includes(x.key)){
        const n=x.total/2-sigma-x.pi;
        num('lewis','allLone',name+' 分子中，所有原子共有幾對孤電子？',n,'價電子共 '+x.total+' 個，扣除 '+(sigma+x.pi)+' 對共用電子，剩 '+n+' 對孤電子。',[lp,sigma,n*2]);
      }
    }
    // 氣態單一分子或離子。多種鍵角並存者不納入整體大小比較。
    const angles=[];
    for(const [angle,hybrid,list] of [[180,'sp','CO₂ CS₂ BeCl₂ NO₂⁺'],[180,'sp³d','XeF₂ I₃⁻'],[134,'sp²','NO₂'],[120,'sp²','BF₃ BCl₃ BBr₃ SO₃ NO₃⁻ CO₃²⁻'],[115,'sp²','NO₂⁻'],[109.5,'sp³','CH₄ CF₄ CCl₄ SiH₄ SiF₄ NH₄⁺ BF₄⁻'],[107,'sp³','NH₃'],[104.5,'sp³','H₂O']]){
      for(const name of list.split(' '))angles.push({name,angle,hybrid});
    }
    const whyAngle=x=>x.name+' 的鍵角約為 '+x.angle+'°。'+(x.name==='NO₂'?'N 上有一個未成對電子，對鍵結電子對的排斥較弱，O－N－O 鍵角大於 120°。':x.name==='NO₂⁻'?'N 上的一對孤電子使鍵角小於 120°。':['NH₃','H₂O'].includes(x.name)?'中心原子的孤電子對使鍵角小於 109.5°。':'');
    pairs(angles,(x,y)=>{
      const a=x.name,b=y.name,why=whyAngle(x)+whyAngle(y);
      if(x.angle===y.angle){
        ask('anglesII','equalAngle',a+' 與 '+b+' 的鍵角關係為何？','相等',[a+' 較大',b+' 較大','相等'],why);return;
      }
      const id=[a,b].includes('NO₂')?'oddAngle':x.hybrid===y.hybrid?'sameAngle':'diffAngle';
      compare('anglesII',id,'鍵角',a,b,x.angle>y.angle?a:b,why);
    });
    for(const x of angles){
      for(const sign of [1,-1])choose('anglesII','angleReverse'+sign,'下列何者的鍵角比 '+x.name+(sign>0?' 大':' 小')+'？',angles.filter(y=>y!==x),y=>sign*(y.angle-x.angle)>0,y=>whyAngle(x)+whyAngle(y));
      ask('anglesII','angleValue',x.name+' 的鍵角最接近下列何者？',x.angle+'°',[x.angle+'°',...shuffle([...new Set(angles.map(y=>y.angle))].filter(v=>v!==x.angle)).slice(0,3).map(v=>v+'°')],whyAngle(x));
    }
    for(const [label,note] of [['NO₂','N 上有一個未成對電子'],['NO₂⁻','N 上有一對孤電子'],['NO₂⁺','N 上沒有孤電子對或未成對電子']]){
      ask('anglesII','nitrogenReason',label+' 的路易斯結構中，下列何者正確描述氮原子上的非鍵結電子？',note,['N 上有一個未成對電子','N 上有一對孤電子','N 上沒有孤電子對或未成對電子'],note+'。'+whyAngle(angles.find(x=>x.name===label)));
    }
    for(const x of angles.filter(x=>['NO₂','NO₂⁻','NO₂⁺'].includes(x.name))){
      ask('anglesII','nitrogenAngle',x.name+' 的 O－N－O 鍵角與 120° 相比如何？',x.angle>120?'大於':'小於',['大於','等於','小於'],whyAngle(x));
    }
    // 依碳鏈各段鍵級推導氫數、鍵數及指定碳的混成。
    const organic=[];
    for(const chain of CalibrationBondBank.chains()){
      const symmetric=chain===[...chain].reverse().join('');
      const orders=[...chain].map(Number),n=orders.length+1;
      const h=Array.from({length:n},(_,i)=>4-(orders[i-1]||0)-(orders[i]||0));
      const hy=h.map((v,i)=>['','sp³','sp²','sp'][Math.max(orders[i-1]||0,orders[i]||0)]);
      const name=h.map((v,i)=>'C'+(v?'H'+(v===1?'':sub(v)):'')+(['','－','＝','≡'][orders[i]]||'')).join('');
      const pi=orders.reduce((t,v)=>t+v-1,0),sigma=n-1+h.reduce((t,v)=>t+v);
      organic.push({name,sigma,pi});
      const why='碳碳 σ 鍵有 '+(n-1)+' 個，碳氫 σ 鍵有 '+(sigma-n+1)+' 個。雙鍵含一個 π 鍵，參鍵含兩個，共 '+pi+' 個 π 鍵。';
      for(const [s,v] of [['σ',sigma],['π',pi]])num('sigmaPi','chain'+s,name+' 分子共有幾個 '+s+' 鍵？',v,why,[pi,sigma,n-1,sigma+pi]);
      const explain='由左至右，各碳原子的混成依序為 '+hy.join('、')+'。';
      for(const type of ['sp','sp²','sp³']){
        const count=hy.filter(v=>v===type).length;
        const options=[count,...shuffle(Array.from({length:n+1},(_,j)=>j).filter(j=>j!==count)).slice(0,3)];
        ask('hybridization','countCarbon',name+'中有幾個碳原子採'+type+'混成？',count,options,explain,null,true);
      }
      const opts=['sp','sp²','sp³'];
      const chainDiagram={rows:[['碳編號',...hy.map((_,j)=>j+1)],['結構',...h.map((v,j)=>'C'+(v?'H'+(v===1?'':sub(v)):'')+(['','－','＝','≡'][orders[j]]||''))]]};
      for(let i=0;i<n-2;i++){
        if(symmetric&&i>n-3-i)continue;
        const type=opts[(n+i)%3],count=hy.slice(i,i+3).filter(x=>x===type).length;
        ask('model','threeCarbons','圖中編號'+(i+1)+'至'+(i+3)+'的三個碳原子中，有幾個採'+type+'混成？',count,[0,1,2,3],explain,chainDiagram);
      }
      pairs(orders.map((order,i)=>({order,i})),(a,b)=>{
        if(a.order===b.order||symmetric&&a.i+b.i>orders.length-1)return;
        const labels=[a,b].map(x=>'第 '+(x.i+1)+' 個鍵');
        const reason='由左至右，這兩個碳碳鍵的鍵級分別為 '+a.order+'、'+b.order+'。鍵級越大，碳碳鍵通常越短。';
        for(const longer of [true,false])ask('bondLength','inChain','圖中碳碳鍵由左至右編號。比較第 '+(a.i+1)+' 與第 '+(b.i+1)+' 個碳碳鍵，何者較'+(longer?'長':'短')+'？',labels[Number((a.order>b.order)===longer)],labels,reason,chainDiagram);
      });
      hy.forEach((v,i)=>{
        if(symmetric&&i>=Math.ceil(n/2))return;
        if(h[i]&&n>2)orbitalOptions('overlap','siteCH',name+' 由左至右第 '+(i+1)+' 個碳與氫形成 σ 鍵，使用哪兩個軌域？',v+'－1s',opts.map(o=>o+'－1s'),explain+'氫使用 1s 軌域。');
        const diagram={rows:[['位置',...hy.map((_,j)=>j+1)],['結構',...h.map((v,j)=>(i===j?'▸':'')+'C'+(v?'H'+(v===1?'':sub(v)):'')+(['','－','＝','≡'][orders[j]]||''))]]};
        ask('model','markedCarbon','由左至右編號，'+name+' 中第 '+(i+1)+' 個碳原子採何種混成？',v,['sp','sp²','sp³'],explain,diagram);
      });
      orders.forEach((order,i)=>{
        if(symmetric&&i>=Math.ceil(orders.length/2))return;
        const d=chainDiagram;
        const marked='圖中第 '+(i+1)+' 與第 '+(i+2)+' 個碳原子之間';
        ask('strength','markedOrder',marked+'的鍵級為何？',order,[1,2,3],['','單','雙','參'][order]+'鍵的鍵級為 '+order+'。',d);
        ask('model','markedPair',marked+'的σ鍵中，編號'+(i+1)+'的碳原子使用哪一種混成軌域？',hy[i],opts,explain,d);
        ask('model','markedPi',marked+'有幾個 π 鍵？',order-1,[0,1,2],why,d,true);
        const t=name+'中由左至右第'+(i+1)+'與第'+(i+2)+'個碳原子之間的鍵';
        const val=hy[i]+'－'+hy[i+1];
        orbitalOptions('overlap','cc',t+'中，σ鍵由哪一組軌域重疊形成？（依左、右順序）',val,opts.flatMap(x=>opts.map(y=>x+'－'+y)),explain+'這兩個碳各以一個混成軌域沿核間軸重疊，形成 σ 鍵。');
        if(order===2||order===1&&![orders[i-1],orders[i+1]].some(v=>v>1)){
          ask('sigmaPi','rotation',t+'能否自由旋轉？',order===1?'能':'不能',['能','不能'],order===1?'此處是碳碳單鍵，繞鍵軸旋轉時仍能維持 σ 鍵。':'雙鍵中的 π 鍵需要兩個 p 軌域保持平行，繞鍵軸旋轉會破壞這個重疊。');
        }
      });
    }
    for(const [name,orb] of [['乙烷','sp³'],['乙烯','sp²'],['乙炔','sp'],['甲烷','sp³'],['苯','sp²'],['甲醛','sp²'],['氰化氫','sp']]){
      ask('overlap','ch',name+' 的 C－H 鍵由哪兩種軌域重疊形成？',orb+'－1s',['sp－1s','sp²－1s','sp³－1s'],'碳採 '+orb+' 混成，氫使用 1s 軌域。');
    }
    for(const [name,orb] of [['H₂','1s－1s'],['HF','1s－2p'],['HCl','1s－3p'],['F₂','2p－2p'],['Cl₂','3p－3p'],['Br₂','4p－4p']]){
      const [a,b]=orb.split('－');
      const why=a===b?'兩個原子各提供一個含未成對電子的 '+a+' 軌域。':'氫提供 1s 軌域，鹵素原子提供含未成對電子的 '+b+' 軌域。';
      orbitalOptions('overlap','atomic',name+' 的 σ 鍵由哪兩個原子軌域重疊形成？（不考慮混成）',orb,['1s－1s','1s－2p','1s－3p','2p－2p','3p－3p','4p－4p'],why+'這兩個軌域沿核間軸重疊，形成 σ 鍵。');
    }
    for(const [name,v,options] of [['乙烯',6,[3,4,5,6]],['乙炔',4,[3,4]],['苯',12,[6,8,10,12]],['甲醛',4,[3,4]],['甲烷',3,[3,4,5]],['氨',3,[3,4]]]){
      ask('geometry','plane','一個'+name+'分子中，最多有幾個原子位於同一平面上？',v,options,
        ['甲烷','氨'].includes(name)?'分子呈'+(name==='氨'?'三角錐':'正四面體')+'形，任意四個原子不共平面。':'分子呈直線形或平面形，全部'+v+'個原子共平面。',null,true);
    }
    for(const [list,reason] of [['乙炔 乙烯 乙烷','乙炔、乙烯、乙烷的碳碳鍵級依序為 3、2、1。鍵級越大，碳碳鍵越短，鍵能越大。'],['HF HCl HBr HI','同族鹵素原子半徑由上往下增大，與氫形成的鍵越長，鍵能越小。'],['N₂ O₂ F₂','N₂、O₂、F₂ 的鍵級依序為 3、2、1，鍵能依序降低，鍵長依序增加。']]){
      pairs(list.split(' '),(a,b)=>{
        const prefix=list.startsWith('乙')?'碳碳':'';
        compare('bondLength','length',prefix+'鍵長',a,b,b,reason,['短','長']);
        compare('bondEnergy','energy',prefix+'鍵能',a,b,a,reason,['低','高']);

      });
    }
    for(const [x,hx,xx] of [['F',565,159],['Cl',431,243],['Br',366,193],['I',299,151]]){
      const heat=436+xx-2*hx;
      const why='斷鍵吸熱、成鍵放熱，ΔH＝436＋'+xx+'−2×'+hx+'＝'+heat+' kJ。';
      const t='H₂(g)＋'+x+'₂(g) → 2H'+x+'(g)。H－H、'+x+'－'+x+' 的鍵能分別為 436、'+xx+' kJ/mol。';
      ask('bondEnergy','heat',t+'H－'+x+' 的鍵能為 '+hx+' kJ/mol，ΔH 為多少 kJ？',heat,[heat,-heat,heat/2,436+xx-hx],why,null,true);
      num('bondEnergy','reverseHeat',t+'ΔH＝'+heat+' kJ，H－'+x+' 的鍵能為多少 kJ/mol？',hx,'反應生成 2 mol H－'+x+' 鍵，故每莫耳鍵能為（436＋'+xx+'−（'+heat+'））÷ 2＝'+hx+' kJ/mol。',[2*hx,436+xx,Math.abs(heat)]);
    }
    for(const [center,list] of [['H','C N O F'],['C','N O F'],['H','I Br Cl F'],['C','Br Cl F'],['F','H C N O']]){
      pairs(list.split(' '),(a,b)=>{
        const first=center+'－'+a,second=center+'－'+b;
        compare('bondDipole','difference','鍵極性',first,second,center==='F'?first:second,'兩原子的電負度差越大，鍵的極性越大。');
      });
    }
    for(const list of ['H C N O F','H I Br Cl F','Si P S Cl','B C O F']){
      pairs(list.split(' '),(a,b)=>{
        for(const neg of [true,false])ask('bondDipole',neg?'negative':'positive',a+'－'+b+' 中，哪個原子帶部分'+(neg?'負':'正')+'電荷？',neg?b:a,[a,b],b+' 的電負度較大，共用電子對偏向 '+b+'。');
      });
    }
    for(const [list,why] of [['NaF NaCl NaBr NaI','鹵素的電負度由 F 到 I 逐漸減小。'],['LiF NaF KF','鹼金屬的電負度由 Li 到 K 逐漸減小。']]){
      pairs(list.split(' '),(a,b)=>compare('bondDipole','ionic','離子性（依電負度差判斷）',a,b,a.endsWith('F')&&b.endsWith('F')?b:a,why+'電負度差越大，離子性越大。',['低','高']));
    }
    for(const [name,hybrid,n] of [['乙烯','sp²',1],['乙炔','sp',2]]){
      ask('overlap','carbonPi',name+' 中，每個碳碳 π 鍵由哪兩個軌域重疊形成？','2p－2p',['2p－2p','sp－sp','sp²－sp²','sp³－sp³'],name+' 的碳原子採 '+hybrid+' 混成，各保留 '+n+' 個未混成的 2p 軌域。每一對互相平行的 2p 軌域重疊形成一個 π 鍵。');
    }
    const solids=[];
    for(const [kind,list,why] of [
      ['離子晶體','NaF KBr LiCl KI CaF₂ MgO Na₂O CaO CsCl MgCl₂ KF LiF NaCl','離子在固態時位置固定，熔融後可移動而導電。'],
      ['金屬晶體','鋁 銅 銀 鐵 鈉 鎂 鋅 金 鉑 鎳','金屬具有可移動的電子，固態即可導電。'],
      ['分子晶體','冰 乾冰 碘晶體 蔗糖晶體 萘晶體 固態甲烷 固態氨 固態苯','分子間以分子間作用力相吸，熔化時分子內的共價鍵仍保留。'],
      ['共價網狀晶體','鑽石 石英 碳化矽 矽晶體','原子以共價鍵連成網狀結構。']]){
      for(const name of list.split(' '))solids.push({name,kind,why});
    }
    for(const x of solids){
      if(x.kind==='共價網狀晶體'||['乾冰','蔗糖晶體'].includes(x.name))continue;
      const ion=x.kind==='離子晶體',metal=x.kind==='金屬晶體';
      ask('solidBond','melt',x.name+' 熔化時主要克服哪種作用力？',ion?'離子鍵':metal?'金屬鍵':'分子間作用力',['離子鍵','共價鍵','分子間作用力','金屬鍵'],x.why);
      ask('solidType','conduct',x.name+' 從固態變成液態，導電性如何變化？',metal?'均可導電':ion?'由難導電變為可導電':'均難導電',['均難導電','均可導電','由難導電變為可導電'],x.why);
    }
    for(const [list,why] of [['LiF NaF KF RbF','陽離子半徑越小，離子間吸引力越強。'],['NaF NaCl NaBr NaI','陰離子半徑越小，離子間吸引力越強。'],['MgO CaO SrO BaO','陽離子半徑越小，離子間吸引力越強。'],['MgO NaF','Mg²⁺ 與 O²⁻ 的電荷量較大，離子間吸引力較強。']]){
      pairs(list.split(' '),(a,b)=>compare('solidType','lattice','晶格能絕對值',a,b,a,why));
    }
    for(const x of ['NaNO₃','NH₄Cl','K₂SO₄','NaOH','CaCO₃','KNO₃','Mg(OH)₂','Na₂CO₃','NH₄NO₃','NaCl','MgO','KBr','CO₂','H₂O','SiO₂']){
      const ion=['NaCl','MgO','KBr'].includes(x),cov=['CO₂','H₂O','SiO₂'].includes(x);
      ask('solidBond','mixed',x+' 固體中存在哪些化學鍵？',ion?'只有離子鍵':cov?'只有共價鍵':'離子鍵與共價鍵',['只有離子鍵','只有共價鍵','離子鍵與共價鍵'],ion?'陰、陽離子以離子鍵結合。':cov?'原子間以共價鍵結合。':'陰、陽離子間有離子鍵，多原子離子內有共價鍵。');
    }
    for(const [a,b,c] of [['NH₃','H⁺','NH₄⁺'],['H₂O','H⁺','H₃O⁺'],['NH₃','BF₃','H₃N→BF₃'],['F⁻','BF₃','BF₄⁻'],['Cl⁻','AlCl₃','AlCl₄⁻']]){
      for(const give of [true,false])ask('solidBond','donor'+give,a+' 與 '+b+' 形成 '+c+' 時，何者'+(give?'提供':'接受')+'共用電子對？',give?a:b,[a,b],a+' 提供孤電子對給 '+b+'，形成配位共價鍵。');
    }
    ask('solidType','carbon','石墨與鑽石中，何者的碳原子採 sp² 混成？','石墨',['鑽石','石墨'],'石墨層內每個碳與三個碳相連。');
    ask('solidType','carbon','石墨與鑽石中，何者的碳原子採 sp³ 混成？','鑽石',['鑽石','石墨'],'鑽石的每個碳以四個單鍵連接周圍的碳，排列成四面體。');
    const neutral=rows.filter(x=>x.key||x.extra&&!x.ion).concat([['CH₃Cl',1],['CH₂Cl₂',1],['CHCl₃',1],['CH₃F',1],['CH₃Br',1],['CH₃OH',1],['CH₃OCH₃',1],['HCl',1],['HF',1],['N₂',0],['F₂',0],['O₂',0],['H₂',0],['順式-1,2-二氯乙烯',1],['反式-1,2-二氯乙烯',0],['Br₂',0],['Cl₂',0],['I₂',0],['C₂H₆',0],['C₂H₄',0],['C₂H₂',0],['苯',0],['HBr',1],['HI',1],['HCN',1],['HCHO',1],['CH₃CN',1],['CH₃NH₂',1],['CH₃CHO',1],['CH₃COCH₃',1],['C₂H₅OH',1]].map(([name,p])=>({name,polar:!!p})));
    for(const x of neutral){
      const why=(x.shape?'分子呈'+x.shape+'。':'')+x.name+' 的鍵偶極向量和'+(x.polar?'不為零，為極性分子。':'為零，為非極性分子。');
      ask('polarity','polar',x.name+' 屬於哪一類分子？',x.polar?'極性分子':'非極性分子',['極性分子','非極性分子'],why);
      for(const same of [true,false])choose('polarity','polarity'+same,'依極性與非極性分類，何者與 '+x.name+(same?' 同類':' 不同類')+'？',neutral.filter(y=>y!==x),y=>(x.polar===y.polar)===same,y=>why+y.name+' 為'+(y.polar?'極性':'非極性')+'分子。');
    }
    CalibrationBondBank.extend({rows,neutral,ask,num,make,choose,pairTest,family,summary,ax,compare,pairs,angles,organic});
    for(const [list,why] of [['F₂ Cl₂ Br₂ I₂','同族雙原子分子的電子數越多，分散力越強。'],['CH₄ C₂H₆ C₃H₈ 正丁烷 正戊烷 正己烷 正庚烷','直鏈烷類的碳數增加，分散力增強。'],['新戊烷 異戊烷 正戊烷','同分異構的烷類中，支鏈越多，分子間接觸面積通常越小。'],['二甲醚 乙醇','乙醇分子間可形成氫鍵。'],['H₂S H₂Se H₂Te H₂O','除水分子間有氫鍵外，其餘同族氫化物的分散力隨電子數增加而增強。'],['HCl HBr HI HF','HF 分子間有氫鍵，其餘鹵化氫的沸點隨分散力增強而升高。']]){
      pairs(list.split(' '),(a,b)=>compare('forcesII','boiling','沸點（1 atm）',a,b,b,why,['低','高']));
    }
    pairs(['水','乙醇','丙酮','乙醚'],(a,b)=>{
      const p={'水':3.2,'乙醇':7.9,'丙酮':30.8,'乙醚':71.5};
      for(const high of [true,false])ask('forcesII','vapor','25 ℃ 時，'+a+'、'+b+' 的飽和蒸氣壓約為 '+p[a]+'、'+p[b]+' kPa。何者較'+(high?'易':'難')+'揮發？',high?b:a,[a,b],'同溫時，飽和蒸氣壓較高者較易揮發。');
    });
    for(const a of ['甲醇','乙醇','丙酮','乙二醇'])for(const b of ['正己烷','苯','甲苯','四氯化碳'])
      compare('forcesII','soluble','室溫水溶解度',a,b,a,a+' 可與水形成氫鍵，'+b+' 為非極性分子，難溶於水。');
  }
  return {labels,calculation,structureRows,expand,build:()=>({})};
})();
