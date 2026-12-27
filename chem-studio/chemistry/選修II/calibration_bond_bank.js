// 每個題族只保存候選集合。以組合序號取題，選項順序不另計。
window.CalibrationBondBank=(()=>{
  function count(n,k){
    if(k<0||n<k)return 0;
    let c=1;
    for(let i=1;i<=k;i++)c=c*(n-i+1)/i;
    return c;
  }
  function subset(xs,k,index){
    const out=[];
    for(let i=0;k>0&&i<xs.length;i++){
      const block=count(xs.length-i-1,k-1);
      if(index<block){out.push(xs[i]);k--;}else index-=block;
    }
    if(k||index)throw Error('組合序號超出範圍');
    return out;
  }
  // 稀疏 Fisher–Yates，不重複抽取，空間只與已抽題數有關。
  function draw(row){
    const i=Math.floor(Math.random()*row.remaining),last=--row.remaining;
    const j=row.swaps.get(i)??i;
    row.swaps.set(i,row.swaps.get(last)??last);
    row.swaps.delete(last);
    return row.atVariant(j);
  }
  function create(all,names,make){
    function family(k,id,t,n,build,numeric=false,figure=false){
      if(!n)return;
      if(!Number.isSafeInteger(n)||n<0)throw Error(t);
      const familyId=[k,id,t].join('|');
      all[k].push({_templateId:'II2:'+id,type:names[k],question:t,familyId,variantCount:n,numeric,
        diagram:figure,atVariant(j){
          if(!Number.isInteger(j)||j<0||j>=n)throw Error(familyId);
          const q=build(j);
          q.bondCase=familyId+'|'+j;
          q.numeric=numeric;
          return q;
        }});
    }
    function choose(k,id,t,rows,test,why){
      const yes=rows.filter(test),no=rows.filter(x=>!test(x));
      const two=count(no.length,2),each=two+count(no.length,3);
      family(k,id,t,yes.length*each,j=>{
        const x=yes[Math.floor(j/each)],r=j%each;
        const wrong=r<two?subset(no,2,r):subset(no,3,r-two);
        return make(k,id,t,x.name,[x,...wrong].map(v=>v.name),why(x));
      });
    }
    function pairTest(k,id,rows,property,label,explain){
      family(k,id,label,count(rows.length,2),j=>{
        const [a,b]=subset(rows,2,j),same=property(a)===property(b);
        return make(k,id,a.name+' 與 '+b.name+' 的'+label+'是否相同？',same?'相同':'不同',['相同','不同'],explain(a)+explain(b));
      });
    }
    function solids(){
      const data=CalibrationReactions.groups.flatMap(([type,bond,why,prop,list])=>list.map(name=>({type,bond,why,prop,name})));
      const desc=x=>x.name+' 屬於'+x.type+'，'+x.prop+'。';
      const bondDesc=x=>x.name+(x.type==='分子晶體'?' 分子內':' 晶體中')+'的主要化學鍵為'+x.bond+'。';
      pairTest('solidType','crystalPair',data,x=>x.type,'晶體類型',desc);
      pairTest('solidBond','bondPair',data,x=>x.bond,'主要化學鍵（分子晶體只看分子內）',bondDesc);
      for(const a of data){
        const rest=data.filter(x=>x!==a);
        for(const same of [true,false]){
          const word=same?'相同':'不同';
          choose('solidType','crystal'+same,'何者與'+a.name+'的晶體類型'+word+'？',rest,x=>(x.type===a.type)===same,x=>desc(a)+desc(x));
          choose('solidBond','bond'+same,'何者與'+a.name+'的主要化學鍵'+word+'？（分子晶體只看分子內）',rest,x=>(x.bond===a.bond)===same,x=>bondDesc(a)+bondDesc(x));
        }
      }
      for(const prop of new Set(data.map(x=>x.prop)))
        choose('solidType','infer','哪種固體符合「'+prop+'」？',data,x=>x.prop===prop,desc);
      const mixed=all.solidBond.filter(q=>q._templateId==='B2:bond:inside').map(q=>q.question.split(' ')[0]);
      const single='NaCl KBr MgO CaF₂ LiCl KI MgCl₂ CaO NaF CO₂ H₂O NH₃ CH₄ HCl'.split(' ');
      choose('solidBond','both','哪種純物質在固態同時含有離子鍵與共價鍵？',[...mixed,...single].map(name=>({name})),x=>mixed.includes(x.name),x=>x.name+' 的離子間有離子鍵，多原子離子內有共價鍵。');
      for(const x of data){
        const mol=x.type==='分子晶體';
        all.solidType.push(make('solidType','independent',x.name+' 的晶體中是否有獨立分子？',mol?'有':'沒有',['有','沒有'],desc(x)));
      }
      for(const salt of ['NaCl','KCl','NaBr','KI'])for(const metal of ['銅','銀','金'])for(const mol of ['碘','萘','硫（S₈）']){
        const items=[salt,metal,mol],ids=['甲','乙','丙'];
        const why=salt+' 熔融後才有可移動的離子，'+metal+' 固態已有可移動電子，'+mol+' 為分子晶體。';
        for(const [id,n] of [['identify',3],['locate',3],['carrierTable',2]]){
          family('solidType',id,items.join('、'),n,j=>{
            const order=calibrationShuffle(items),pos=ids[order.indexOf(items[j])];
            const diagram={rows:[['樣品','固態導電','熔融導電'],...order.map((x,i)=>[ids[i],x===metal?'良好':'不易',x===mol?'不易':'良好'])]};
            const t='甲、乙、丙各為'+calibrationShuffle(items).join('、')+'之一。依表判斷，';
            if(id==='identify')return make('solidType',id,t+pos+'為何者？',items[j],items,why,diagram);
            return make('solidType',id,t+(id==='locate'?items[j]:'熔融時以'+(j?'電子':'離子')+'導電的物質')+'是哪個樣品？',pos,ids,why,diagram);
          },false,true);
        }
      }
    }
    return {choose,family,pairTest,solids};
  }
  // 孤立粒子的高中 VSEPR 模型。額外資料均為單鍵，避免由共振式推算孤對數。
  function extendRows(rows){
    for(const [sigma,lp,list] of [
      [2,0,'BeF₂ BeBr₂ BeI₂'],[3,0,'BI₃ BH₃'],[4,0,'SiBr₄ SiI₄ GeH₄ GeF₄ GeCl₄ GeBr₄ GeI₄ CI₄'],
      [3,1,'PF₃ PBr₃ PI₃ PH₃ AsH₃ AsF₃ AsCl₃ AsBr₃'],[2,2,'H₂S H₂Se H₂Te'],
      [5,0,'PF₅ AsF₅'],[6,0,'SeF₆ TeF₆'],[4,1,'SeF₄'],[3,2,'BrF₃'],[2,3,'KrF₂'],
      [4,0,'AlCl₄⁻ AlF₄⁻'],[6,0,'AlF₆³⁻'],[4,2,'BrF₄⁻'],[2,3,'ICl₂⁻']
    ])for(const name of list.split(' ')){
      const domains=sigma+lp,ion=/[⁻⁺]$/.test(name),hydride=/H[₂₃₄]|^H₂/.test(name);
      rows.push({name,extra:true,ion,sigma,lp,domains,pi:0,total:2*domains+(hydride?0:6*sigma),
        shape:CalibrationStructure.shapeName(sigma,lp),
        hybrid:['sp','sp²','sp³','sp³d','sp³d²'][domains-2],polar:lp>0&&!(sigma===2&&lp===3)&&!(sigma===4&&lp===2)});
    }
  }
  function chains(){
    const out=[];
    function visit(s){
      if(s&&s<=[...s].reverse().join(''))out.push(s);
      if(s.length===5)return;
      for(const digit of '123'){
        if(digit!=='1'&&(s&&s.at(-1)!=='1'||s.replaceAll('1','').length>=2))continue;
        visit(s+digit);
      }
    }
    visit('');
    return out;
  }
  function extend({rows,neutral,ask,num,make,choose,pairTest,family,summary,ax,compare,pairs,angles,organic}){
    const hybrids=['sp','sp²','sp³','sp³d','sp³d²'];
    const shapes=[...new Set(rows.map(x=>x.shape))];
    const layouts=['直線形','平面三角形','正四面體形','三角雙錐形','正八面體形'];
    const unique=(xs,key)=>[...new Map(xs.map(x=>[key(x),x])).values()];
    const opts=(a,list)=>[a,...calibrationShuffle(list.filter(v=>v!==a)).slice(0,3)];
    for(const [k,key,label] of [['geometry','shape','形狀'],['geometry','domains','電子域數'],['hybridization','hybrid','混成方式'],['lewis','lp','孤電子對數']]){
      pairTest(k,key+'Pair',rows,x=>x[key],key==='shape'?label:'中心原子的'+label,summary);
    }
    for(const x of unique(rows,ax)){
      const t=ax(x)+' 型粒子（X 表示與中心原子相連的原子，E 表示中心原子的孤電子對）';
      const count=ax(x)+' 有 '+x.sigma+' 個鍵結方向、'+x.lp+' 對孤電子，共 '+x.domains+' 個電子域。';
      ask('geometry','axShape',t+'的形狀為何？',x.shape,opts(x.shape,shapes),count+'電子域呈'+layouts[x.domains-2]+'排列，僅看原子的位置，粒子呈'+x.shape+'。');
      ask('hybridization','axHybrid',t+'的中心原子依高中模型採何種混成？',x.hybrid,hybrids,count+'依高中常用混成模型，'+x.domains+' 個電子域對應 '+x.hybrid+' 混成。');
      ask('geometry','axes','中心原子有 '+x.domains+' 個電子域和 '+x.lp+' 對孤電子，與幾個原子相連？',x.sigma,[1,2,3,4,5,6].filter(n=>n<=x.domains+1),'每個鍵結方向占一個電子域，與中心原子相連的原子數為 '+x.domains+' − '+x.lp+' ＝ '+x.sigma+'。',null,true);
      ask('lewis','inferLP','中心原子有 '+x.domains+' 個電子域，並與 '+x.sigma+' 個原子鍵結。孤電子對數為何？',x.lp,[0,1,2,3],'每個鍵結方向占一個電子域，孤電子對數為 '+x.domains+' − '+x.sigma+' ＝ '+x.lp+'。',null,true);
      choose('geometry','byAX','下列何者屬於 '+ax(x)+' 型？',rows,y=>ax(y)===ax(x),summary);
    }
    for(const shape of shapes)choose('geometry','byShape','下列何者呈'+shape+'？',rows,x=>x.shape===shape,summary);
    for(const [i,h] of hybrids.entries()){
      choose('hybridization','byHybrid','依高中模型，下列何者的中心原子採 '+h+' 混成？',rows,x=>x.hybrid===h,summary);
      const why=h+' 對應 '+(i+2)+' 個電子域，電子域排列為'+layouts[i]+'。';
      ask('geometry','layout',h+' 混成對應的理想電子域排列為何？',layouts[i],layouts,why);
      ask('hybridization','domainsHybrid','中心原子有 '+(i+2)+' 個電子域，依高中模型採何種混成？',h,hybrids,why);
      for(const [orb,n] of [['s',1],['p',Math.min(3,i+1)],['d',Math.max(0,i-2)]])
        ask('overlap','part'+orb,'依高中模型，'+h+' 混成使用幾個 '+orb+' 軌域？',n,orb==='s'?[0,1]:orb==='p'?[0,1,2,3]:[0,1,2],'由混成符號可知，'+orb+' 軌域參與數為 '+n+'。',null,true);
    }
    for(const x of rows){
      const why=summary(x),t=x.name+' 的中心原子';
      if(!x.key){
        num('lewis','centerLone',t+'有幾對孤電子？',x.lp,why);
        num('geometry','domains',t+'周圍共有幾個電子域？',x.domains,why);
        ask('geometry','shape',x.name+' 的形狀為何？',x.shape,opts(x.shape,shapes),why);
        ask('geometry','domainLayout',t+'周圍的電子域排列為何？',layouts[x.domains-2],layouts,why);
      }
      if(x.extra){
        num('lewis','total',x.name+' 的價電子總數為何？',x.total,why+'全部價電子共 '+x.total+' 個。');
        ask('hybridization','extraHybrid',t+'依高中模型採何種混成？',x.hybrid,hybrids,why);
      }
      if(['SO₂','SO₃'].includes(x.name))continue;
      const pi=x.pi??(['NO₃⁻','CO₃²⁻','NO₂⁻'].includes(x.name)?1:x.name==='NO₂⁺'?2:0);
      const bp=x.sigma+pi,lone=x.total/2-bp;
      const reason='以一個主要路易斯結構計，'+x.sigma+' 對 σ 鍵及 '+pi+' 對 π 鍵共用 '+(2*bp)+' 個電子。總價電子數為 '+x.total+'，剩餘 '+lone+' 對孤電子。';
      num('lewis','bondingPairs',x.name+' 的一個主要路易斯結構中共有幾對鍵結電子？',bp,reason);
      num('lewis','nonbonding',x.name+' 中共有幾個非鍵結電子？',2*lone,reason);
      if(!x.key){
        num('lewis','totalLone',x.name+' 中所有原子共有幾對孤電子？',lone,reason);
        const around=2*(bp+x.lp);
        ask('lewis','octetExtra',t+'周圍有多少電子（含共用電子）？',around,opts(around,[4,6,8,10,12]),why+'每一對電子計兩個，共 '+around+' 個。',null,true);
      }

    }

    for(const [species,element,v,l,b] of [['BF₄⁻','B',3,0,4],['BH₄⁻','B',3,0,4],['NO₂⁺','N',5,0,4],['NO₂⁻','N',5,1,3],['O₃','中央 O',6,1,3],['CO','C',4,1,3],['CO','O',6,1,3],['CN⁻','C',4,1,3],['CN⁻','N',5,1,3],['H₂O₂','每個 O',6,2,2]]){
      const fc=v-2*l-b,show=n=>['−2','−1','0','＋1','＋2'][n+2];
      ask('lewis','charge',species+' 中的 '+element+' 有 '+l+' 對孤電子、'+b+' 對鍵結電子，形式電荷為何？',show(fc),opts(show(fc),[-2,-1,0,1,2].map(show)),'形式電荷＝'+v+' − 2 × '+l+' − '+b+'＝'+show(fc)+'。',null,true);
    }
    const main=rows.filter(x=>x.key&&!['SO₂','SO₃'].includes(x.name));
    const shell=x=>2*(x.sigma+x.pi+x.lp);
    for(const [label,test] of [['不足',n=>n<8],['剛好',n=>n===8],['超過',n=>n>8]])
      choose('lewis','byOctet','依常見中性路易斯結構，何者中心原子周圍的電子數'+label+'八個？',main,x=>test(shell(x)),x=>summary(x)+'計入鍵結電子後，中心周圍有 '+shell(x)+' 個電子。');
    for(const x of unique(rows,y=>y.lp))
      choose('lewis','byLone','何者的中心原子有 '+x.lp+' 對孤電子？',rows,y=>y.lp===x.lp,summary);
    for(const x of unique(rows,y=>y.domains))
      choose('geometry','byDomains','何者的中心原子有 '+x.domains+' 個電子域？',rows,y=>y.domains===x.domains,summary);
    const radicals='NO NO₂ ClO₂'.split(' ');
    const closed='H₂O CO₂ NH₃ BF₃ CH₄ N₂ F₂ HCl H₂ SO₂ SO₃ HCN'.split(' ');
    choose('lewis','odd','哪個中性分子的價電子總數為奇數，必有未成對電子？',[...radicals,...closed].map(name=>({name})),x=>radicals.includes(x.name),x=>x.name+' 的價電子總數為 '+[11,17,19][radicals.indexOf(x.name)]+'，無法全部成對。');
    const resonance='O₃ NO₂⁻ NO₃⁻ CO₃²⁻ 苯'.split(' ');
    choose('lewis','resonance','何者有兩個以上等價的主要路易斯共振式？',[...resonance,...'H₂O NH₃ CH₄ HCl CCl₄ H₂ N₂ F₂ CH₃OH C₂H₆'.split(' ')].map(name=>({name})),x=>resonance.includes(x.name),x=>x.name+' 可維持原子連接方式不變，改變雙鍵位置得到等價的主要共振式。');
    for(const [mol,bond,lp] of [['H₂',1,0],['F₂',1,3],['Cl₂',1,3],['Br₂',1,3],['I₂',1,3],['N₂',3,1],['O₂',2,2]]){
      const symbol=mol.slice(0,-1);
      for(const error of [0,1]){
        const lines=Array.from({length:bond+error},(_,i)=>'<line x1="122" x2="198" y1="'+(50+8*i-4*(bond+error-1))+'" y2="'+(50+8*i-4*(bond+error-1))+'" stroke="currentColor" stroke-width="2"/>').join('');
        let body=lines;
        for(const x of [100,220]){
          body+='<text x="'+x+'" y="58" font-size="24" text-anchor="middle">'+symbol+'</text>';
          for(let i=0;i<lp;i++)for(const shift of [-4,4]){
            const cx=i?x+shift:x+(x<160?-26:26),cy=i?(i===1?26:74):50+shift;
            body+='<circle cx="'+cx+'" cy="'+cy+'" r="2.4"/>';
          }
        }
        const d={body,height:100,alt:mol+' 路易斯圖 '+(bond+error)+' 條鍵線'};
        const why=mol+' 的常見路易斯結構含 '+bond+' 對共用電子，每個原子有 '+lp+' 對孤電子。';
        ask('lewis','checkDiagram','圖中的 '+mol+' 路易斯結構是否正確？',error?'否':'是',['是','否'],why,d);
        if(!error)num('solidBond','contribute',mol+' 形成共價鍵時，每個原子提供幾個電子參與共用？',bond,why);
      }
    }
    // 結構簡式、重原子間的 σ 鍵數、氫數、π 鍵數、各碳的混成。
    for(const [name,heavy,h,p,types] of [
      ['CH₃OH',1,4,0,'3'],['CH₃CH₂OH',2,6,0,'33'],['CH₃OCH₃',2,6,0,'33'],['CH₃NH₂',1,5,0,'3'],['CH₃CH₂NH₂',2,7,0,'33'],
      ['H₂C＝O',1,2,1,'2'],['CH₃CH＝O',2,4,1,'32'],['CH₃C(＝O)CH₃',3,6,1,'323'],['HC(＝O)OH',2,2,1,'2'],
      ['CH₃C(＝O)OH',3,4,1,'32'],['CH₃C(＝O)OCH₂CH₃',5,8,1,'3233'],['HC≡N',1,1,2,'1'],['CH₃C≡N',2,3,2,'31'],
      ['CH₂＝CHCl',2,3,1,'22'],['CH₂＝CHCH₂OH',3,6,1,'223'],['CH₂＝CHC≡N',3,3,3,'221'],['CH₃CH(CH₃)CH₃',3,10,0,'3333'],
      ['環丙烷',3,6,0,'333'],['環己烷',6,12,0,'333333'],['苯',6,6,3,'222222'],['甲苯',7,8,3,'2222223'],
      ['CH₃Cl',1,3,0,'3'],['CH₂Cl₂',2,2,0,'3'],['CHCl₃',3,1,0,'3'],['CH₃CH₂Cl',2,5,0,'33'],['CH₃CH₂CH₂OH',3,8,0,'333']
    ]){
      const s=heavy+h,why='非氫原子之間有 '+heavy+' 個 σ 鍵，連接氫的 σ 鍵有 '+h+' 個，共 '+s+' 個。依一個路易斯結構計有 '+p+' 個 π 鍵。';
      organic.push({name,sigma:s,pi:p});
      if(!['H₂C＝O','HC≡N','CH₃C≡N'].includes(name)){
        num('sigmaPi','functionalS',name+' 有幾個 σ 鍵？',s,why);
        num('sigmaPi','functionalP',name+' 有幾個 π 鍵？',p,why);
      }
      for(const [i,type] of hybrids.slice(0,3).entries()){
        const n=types.split(String(i+1)).length-1;
        const options=[n,...calibrationShuffle(Array.from({length:types.length+1},(_,j)=>j).filter(j=>j!==n)).slice(0,3)];
        ask('hybridization','functionalC',name+'中有幾個碳原子採'+type+'混成？',n,options,
          '依高中模型，碳形成四、三、兩個σ鍵時分別採sp³、sp²、sp混成。採'+type+'混成的碳原子共有'+n+'個。',null,true);
      }
    }
    for(const [key,letter] of [['sigma','σ'],['pi','π']]){
      const desc=x=>x.name+' 有 '+x[key]+' 個 '+letter+' 鍵。';
      pairTest('sigmaPi','pair'+key,organic,x=>x[key],letter+' 鍵總數',desc);
      for(const a of organic){
        const rest=organic.filter(b=>b!==a);
        choose('sigmaPi','same'+key,'何者與 '+a.name+' 的 '+letter+' 鍵數相同？',rest,x=>x[key]===a[key],x=>desc(a)+desc(x));
        for(const n of [-1,1])choose('sigmaPi','more'+key+n,'何者的 '+letter+' 鍵數比 '+a.name+(n>0?' 多':' 少')+'？',rest,x=>(x[key]-a[key])*n>0,x=>desc(a)+desc(x));
      }
      for(const n of new Set(organic.map(x=>x[key])))choose('sigmaPi','by'+key,'何者含有 '+n+' 個 '+letter+' 鍵？',organic,x=>x[key]===n,desc);
    }
    for(const [mol,bond,a,b] of [['甲醇','C－O','sp³','sp³'],['甲醇','O－H','sp³','1s'],['乙醇','C－O','sp³','sp³'],['乙醇','O－H','sp³','1s'],['甲胺','C－N','sp³','sp³'],['甲胺','N－H','sp³','1s'],['甲醛','C＝O','sp²','sp²'],['丙酮','C＝O','sp²','sp²'],['氰化氫','C≡N','sp','sp'],['乙腈','C≡N','sp','sp'],['乙腈','C－C','sp³','sp'],['二甲醚','C－O','sp³','sp³']]){
      const target=bond==='C－C'?'甲基上的碳':({C:'碳',N:'氮',O:'氧'})[bond[0]];
      ask('overlap','functional',mol+'分子的'+bond+'鍵中，'+target+'原子以哪一種混成軌域形成σ鍵？',
        a,['sp','sp²','sp³'],'依高中混成模型，'+target+'原子使用'+a+'軌域，與另一原子的'+b+'軌域沿核間軸重疊。');
    }
    for(const name of ['甲醛的 C＝O','乙醛的 C＝O','氰化氫的 C≡N','乙腈的 C≡N','丙酮的 C＝O'])
      ask('overlap','functionalPi',name+' 中，每個 π 鍵由哪些軌域形成？','2p－2p',['2p－2p','sp－sp','sp²－sp²','sp³－sp³'],'兩端的原子都在第二週期，各提供一個未混成的 2p 軌域形成一個 π 鍵。');
    const orderRows=[
      ['乙烷的 C－C',1],['乙烯的 C＝C',2],['乙炔的 C≡C',3],['苯的碳碳鍵',1.5],['N₂',3],['O₂',2],['F₂',1],['Cl₂',1],['H₂',1],
      ['O₃ 的氧氧鍵',1.5],['NO₂⁻ 的氮氧鍵',1.5],['NO₃⁻ 的氮氧鍵',4/3],['CO₃²⁻ 的碳氧鍵',4/3],['CO₂ 的碳氧鍵',2],['HCN 的碳氮鍵',3],['H₂O₂ 的氧氧鍵',1],['CO',3]
    ].map(([name,v])=>({name,v}));
    const show=v=>v===1.5?'3/2':v===4/3?'4/3':String(v);
    const orderWhy=x=>x.name+' 的鍵級為 '+show(x.v)+'。'+(x.v===1.5?'等價鍵平均分配單鍵與雙鍵的鍵級。':x.v===4/3?'三條等價鍵共分配 4 個鍵級單位。':'單、雙、參鍵的鍵級分別為 1、2、3。');
    for(const a of orderRows){
      const rest=orderRows.filter(x=>x!==a);
      if(![1.5,4/3].includes(a.v)||a.name.startsWith('苯'))ask('strength','singleOrder',a.name+' 的鍵級為何？（共振時取平均）',show(a.v),opts(show(a.v),['1','4/3','3/2','2','3']),orderWhy(a));
      choose('strength','sameOrder','何者與 '+a.name+' 的鍵級相同？（共振時取平均）',rest,x=>x.v===a.v,x=>orderWhy(a)+orderWhy(x));
    }
    pairs(orderRows,(a,b)=>{
      if(a.v===b.v)return;
      compare('strength','order','鍵級（共振時取平均）',a.name,b.name,a.v>b.v?a.name:b.name,orderWhy(a)+orderWhy(b));
    });
    for(const n of [0,1,2])num('strength','fromPi','兩原子間有 1 個 σ 鍵和 '+n+' 個 π 鍵，鍵級是多少？',n+1,'每一個局域化的 σ 或 π 鍵各貢獻 1。');

    // 各序列由小到大。只跨已知趨勢清楚的同系列物質比較。
    function series(k,id,topic,list,why,words,addPairs=true){
      const xs=list.split(' ');
      why=topic+'由'+words[0]+'到'+words[1]+'為 '+xs.join('、')+'。'+why;
      if(addPairs)pairs(xs,(a,b)=>compare(k,id,topic,a,b,b,why,words));
      for(const n of [3,4]){
        for(const high of [false,true])family(k,id+'Extreme'+high,list+topic+n,count(xs.length,n),j=>{
          const values=subset(xs,n,j);
          return make(k,id+'Extreme'+high,'下列何者的'+topic+'最'+words[+high]+'？',values.at(high?-1:0),values,why);
        });
      }
      for(const high of [false,true])family(k,id+'Sort'+high,list+topic,count(xs.length,3),j=>{
        const [a,b,c]=subset(high?[...xs].reverse():xs,3,j);
        const values=[[a,b,c],[b,a,c],[a,c,b],[c,b,a]].map(v=>v.join('、'));
        return make(k,id+'Sort'+high,topic+'由'+words[+high]+'到'+words[+!high]+'的順序為何？',values[0],values,why);
      });
    }
    for(const [list,topic,why,add] of [
      ['乙炔 乙烯 乙烷','碳碳','碳碳鍵級越大，鍵長越短。',false],
      ['HF HCl HBr HI','','鹵素的原子半徑依序增大。',false],['N₂ O₂ F₂','','此組的鍵級依序為 3、2、1，鍵長依序增加。',false],
      ['F₂ Cl₂ Br₂ I₂','','同族鹵素原子半徑由上往下增大。',true],
      ['CH₃F CH₃Cl CH₃Br CH₃I','碳鹵','同族鹵素原子半徑由上往下增大。',true],
      ['CO HCHO CH₃OH','碳氧','碳氧鍵依序為參鍵、雙鍵、單鍵。',true],
      ['N₂ N₂H₂ N₂H₄','氮氮','氮氮鍵依序為參鍵、雙鍵、單鍵。',true],
      ['O₂ O₃ H₂O₂','氧氧','氧氧鍵的平均鍵級依序為 2、1.5、1。',true]
    ])series('bondLength','length',topic+'鍵長',list,why,['短','長'],add);
    for(const xs of [['乙炔','苯','乙烷'],['乙炔','乙烯','苯'],['乙烯','苯','乙烷'],['乙炔','乙烯','苯','乙烷']]){
      const why='碳碳平均鍵級依乙炔、乙烯、苯、乙烷遞減，鍵長依序增加。';
      for(const high of [true,false]){
        family('bondLength','aromaticEnd',xs.join('、')+high,1,()=>make('bondLength','aromaticEnd','下列何者的碳碳鍵最'+(high?'長':'短')+'？',xs.at(high?-1:0),xs,why));
        if(xs.length===3){
          const [a,b,c]=high?[...xs].reverse():xs;
          ask('bondLength','aromaticSort','碳碳鍵長由'+(high?'長到短':'短到長')+'的順序為何？',[a,b,c].join('、'),[[a,b,c],[b,c,a],[c,a,b],[c,b,a]].map(v=>v.join('、')),why);
        }
      }
    }
    for(const x of ['乙烷','乙烯','乙炔'])compare('bondLength','benzene','碳碳鍵長','苯',x,x==='乙烷'?x:'苯','苯的碳碳鍵平均鍵級為 1.5，鍵長介於單鍵和雙鍵之間。',['短','長']);
    for(const [list,topic,why,add] of [
      ['乙烷 乙烯 乙炔','碳碳','碳碳鍵級越大，鍵能越大。',false],['HI HBr HCl HF','','鹵素原子越小，與氫形成的鍵越短、越強。',false],
      ['F₂ O₂ N₂','','此組鍵能由 F₂、O₂ 到 N₂ 依序增加。',false],
      ['C－O C＝O C≡O','','同一對元素的典型鍵能隨鍵級增加。',true],
      ['N－N N＝N N≡N','','氮氮鍵的典型鍵能隨鍵級增加。',true],
      ['C－I C－Br C－Cl C－F','','鹵素原子半徑越小，典型碳鹵單鍵越強。',true]
    ])series('bondEnergy','energy',topic+'鍵能',list,why,['低','高'],add);
    for(const [list,topic] of [['H－I H－Br H－Cl H－F','鍵極性'],['C－Br C－Cl C－F','鍵極性'],['NaI NaBr NaCl NaF','離子性']])
      series('bondDipole','polarityRank',topic,list,'與相同原子成鍵時，電負度差越大，'+topic+'越大。',['小','大'],false);
    for(const [list,why] of [['RbF KF NaF LiF','陰離子相同且電荷數相同，陽離子越小吸引力越強。'],['NaI NaBr NaCl NaF','陽離子相同且電荷數相同，陰離子越小吸引力越強。'],['BaO SrO CaO MgO','氧化物中陽離子電荷相同，半徑越小吸引力越強。']])
      series('solidType','latticeRank','晶格能絕對值',list,why,['小','大'],false);
    const en={H:2.20,C:2.55,N:3.04,O:3.44,F:3.98,Cl:3.16,Br:2.96,I:2.66,Si:1.90,P:2.19,S:2.58};
    const bonds=['H F','H Cl','H Br','H I','H O','H N','H C','C O','C N','C F','C Cl','C Br','Si O','Si F','P Cl','S O','S F','N F','O F','Cl F','Br F','I F','N O','P O','Si Cl'];
    for(const bond of bonds){
      const [a,b]=bond.split(' '),v=Math.round(Math.abs(en[a]-en[b])*100);
      const given=a+'、'+b+' 的電負度依序為 '+en[a].toFixed(2)+'、'+en[b].toFixed(2)+'。';
      ask('bondDipole','diffValue',given+a+'－'+b+' 的電負度差為何？',(v/100).toFixed(2),[v,v+10,v+20,v-10].map(n=>(n/100).toFixed(2)),given+'兩值相減取絕對值。',null,true);
      ask('bondDipole','arrow',given+'若鍵偶極箭頭指向部分負電端，箭頭指向何者？',en[a]>en[b]?a:b,[a,b],'共用電子偏向電負度較大的原子。');
    }
    // OpenStax Chemistry 2e §8.1，表內為平均值，題目一律附表。
    for(const [element,lengths,energies] of [['C',[150.6,133.5,120.8],[347,614,839]],['N',[142.1,130,116.1],[305,615,891]],['O',[140.1,119.7,113.7],[358,745,1072]]]){
      const bonds=['－','＝','≡'].map(s=>'C'+s+element);
      for(const [k,prop,unit,values] of [['bondLength','鍵長','pm',lengths],['bondEnergy','鍵能','kJ/mol',energies]]){
        const d={rows:[['鍵','典型'+prop+'（'+unit+'）'],...bonds.map((name,i)=>[name,values[i]])]};
        for(const [i,v] of values.entries()){
          ask(k,'lookup','依表判斷，C 與 '+element+' 原子間的'+prop+'約為 '+v+' '+unit+' 時，最符合哪種鍵？',bonds[i],bonds,'依表，'+v+' '+unit+' 對應 '+bonds[i]+'。',d);
          for(const amount of [0.5,2,3]){
            if(k!=='bondEnergy')continue;
            for(const breakBond of [false,true]){
              const energy=v*amount;
              ask(k,breakBond?'breakMoles':'makeMoles','依表估算，'+(breakBond?'斷裂':'形成')+' '+amount+' mol 的 '+bonds[i]+' 需吸收或放出多少能量？（kJ）',
                (breakBond?'吸收':'放出')+energy,['吸收','放出'].flatMap(word=>[word+energy,word+v]),
                '斷鍵吸熱，成鍵放熱。能量大小為 '+amount+' × '+v+'＝'+energy+' kJ。',d,true);
            }
          }
        }
        if(k==='bondEnergy')ask(k,'multiple','依表判斷，'+bonds[1]+' 的典型鍵能與 '+bonds[0]+' 鍵能的兩倍相比如何？',energies[1]>2*energies[0]?'較大':'較小',['較大','相等','較小'],'雙鍵由一個 σ 鍵與一個 π 鍵組成。表中雙鍵鍵能為 '+energies[1]+'，單鍵鍵能的兩倍為 '+(2*energies[0])+' kJ/mol。',d,true);
      }
    }
    for(const [eq,broken,formed] of [
      ['2H₂＋O₂ → 2H₂O',[['H－H',436,2],['O＝O',498,1]],[['O－H',463,4]]],
      ['CH₄＋2O₂ → CO₂＋2H₂O',[['C－H',413,4],['O＝O',498,2]],[['CO₂ 中 C＝O',799,2],['O－H',463,4]]],
      ['N₂＋3H₂ → 2NH₃',[['N≡N',945,1],['H－H',436,3]],[['N－H',391,6]]],
      ['CH₂＝CH₂＋H₂ → CH₃CH₃',[['C＝C',614,1],['H－H',436,1]],[['C－C',347,1],['C－H',413,2]]],
      ['HC≡CH＋2H₂ → CH₃CH₃',[['C≡C',839,1],['H－H',436,2]],[['C－C',347,1],['C－H',413,4]]],
      ['CH₂＝CH₂＋Cl₂ → CH₂ClCH₂Cl',[['C＝C',614,1],['Cl－Cl',243,1]],[['C－C',347,1],['C－Cl',339,2]]],
      ...[['F',159,565],['Cl',243,431],['Br',193,366],['I',151,299]].map(([x,xx,hx])=>['2H'+x+' → H₂＋'+x+'₂',[['H－'+x,hx,2]],[['H－H',436,1],[x+'－'+x,xx,1]]])
    ]){
      const sum=xs=>xs.reduce((s,[,e,n])=>s+e*n,0),expression=xs=>xs.map(([,e,n])=>n+'×'+e).join('＋');
      const a=sum(broken),b=sum(formed),v=a-b,data=[...broken,...formed];
      const t=eq+'（均為氣態，依式中係數取莫耳數，先抵消未改變的鍵）。';
      const why='斷鍵吸收 '+expression(broken)+'＝'+a+' kJ，成鍵放出 '+expression(formed)+'＝'+b+' kJ。ΔH＝'+a+' − '+b+'＝'+v+' kJ。';
      const table=omit=>({rows:[['鍵','鍵能（kJ/mol）'],...data.map(([name,e],i)=>[name,i===omit?'？':e])]});
      for(const [id,label,val] of [['break','斷鍵吸收多少熱量',a],['form','成鍵放出多少熱量',b],['delta','估算 ΔH 為多少',v]]){
        ask('bondEnergy',id,t+label+'（kJ）？',val,opts(val,[a,b,v,-v,a+b,Math.abs(v),a*2].filter((x,i,l)=>l.indexOf(x)===i&&(id==='delta'||x>0))),why,table(),true);
      }
      data.forEach(([name,e,n],i)=>ask('bondEnergy','solve',t+'依表中鍵能計得 ΔH＝'+v+' kJ。'+name+' 的鍵能是多少 kJ/mol？',e,[e,e+30,e-30,n>1?e*n:e+60],why,table(i),true));
      ask('bondEnergy','endothermic',t+'依表估算，此反應是否吸熱？',v>0?'是':'否',['是','否'],why,table(),true);
    }

    const polarDesc=x=>x.name+' 的鍵偶極向量和'+(x.polar?'不為零，具極性。':'為零，不具極性。');
    pairTest('polarity','polarPair',neutral,x=>x.polar,'極性分類（極性或非極性）',polarDesc);
    for(const b of [true,false])choose('polarity','byPolar'+b,'下列何者為'+(b?'極性':'非極性')+'分子？',neutral,x=>x.polar===b,polarDesc);
    const polarBonds='CO₂ BF₃ BCl₃ CCl₄ CF₄ SiF₄ SO₃ SF₆ XeF₂ XeF₄ PCl₅ BeF₂ PF₅ AsF₅'.split(' ');
    const others='H₂ N₂ Cl₂ F₂ Br₂ I₂ O₂ NH₃ H₂O SO₂ HCl CH₃Cl HBr HF'.split(' ');
    choose('polarity','cancel','何者含有極性鍵，但分子本身為非極性？',[...polarBonds,...others].map(name=>({name})),x=>polarBonds.includes(x.name),x=>x.name+' 的鍵偶極因對稱排列而互相抵銷。');
    for(const x of rows.filter(x=>x.key)){
      const d={rows:[['中心原子','鍵結方向數','孤電子對數'],[x.center,x.sigma,x.lp]]};
      ask('polarity','matchShape',x.name+'的周圍原子種類相同。依表判斷此分子是否具有極性。',x.polar?'極性分子':'非極性分子',['極性分子','非極性分子'],summary(x)+polarDesc(x),d);
    }
    const hb=[];
    for(const [kind,list] of [
      [2,'H₂O NH₃ HF CH₃OH C₂H₅OH CH₃NH₂ (CH₃)₂NH 乙二醇 甘油 正丙醇 異丙醇 正丁醇 乙胺 二乙胺 甲酸 乙酸 苯酚'],
      [1,'CH₃OCH₃ CH₃COCH₃ HCHO CH₃CHO (CH₃)₃N CH₃COOCH₃ 乙醚 乙酸乙酯 甲酸甲酯 丙醛 丁酮 乙腈'],
      [0,'CH₄ C₂H₆ CCl₄ H₂ Cl₂ Br₂ I₂ 丙烷 正丁烷 正戊烷 正己烷 環己烷']
    ])for(const name of list.split(' '))hb.push({name,kind});
    const desc=x=>x.name+[' 缺少典型氫鍵所需的 N、O 或 F。',' 有可接受氫鍵的孤電子對，但沒有與 N、O 或 F 相連的氫。',' 可提供與 N、O 或 F 相連的氫，也有可接受氫鍵的孤電子對。'][x.kind];
    for(const x of hb){
      for(const [id,t,b] of [['self','分子彼此能否形成氫鍵？',x.kind===2],['water','分子與水分子能否形成氫鍵？',x.kind>0],['donate','分子能否作為氫鍵提供者？',x.kind===2],['accept','分子能否作為氫鍵接受者？',x.kind>0]]){
        if(id==='water'&&x.name==='H₂O')continue;
        ask('forcesII',id,'依高中常用判準，'+x.name+' '+t,b?'能':'不能',['能','不能'],desc(x));
      }
    }
    const compatible=(x,y)=>x.kind+y.kind>=3;
    const dry=hb.filter(x=>x.name!=='H₂O');
    family('forcesII','hydrogenPair','兩種分子間的氫鍵',count(dry.length,2),j=>{
      const [x,y]=subset(dry,2,j);
      return make('forcesII','hydrogenPair','只考慮中性分子，'+x.name+' 與 '+y.name+' 之間能否形成典型氫鍵？',compatible(x,y)?'能':'不能',['能','不能'],desc(x)+desc(y));
    });
    for(const x of hb.filter(x=>x.kind))for(const positive of [true,false])
      choose('forcesII','partner'+positive,'只考慮中性分子，何者'+(positive?'能':'不能')+'與 '+x.name+' 形成典型氫鍵？',hb.filter(y=>y!==x),y=>compatible(x,y)===positive,y=>desc(x)+desc(y));
    for(const x of neutral.filter(x=>!x.extra&&(!x.key||x.domains<=4))){
      const forces=['只有分散力','分散力、永久偶極間作用力','分散力、永久偶極間作用力及氫鍵','只有氫鍵'];
      const donor=hb.some(y=>y.name===x.name&&y.kind===2);
      ask('forcesII','forces','依高中常見分類，純 '+x.name+' 的分子之間有哪些作用力？',forces[donor?2:x.polar?1:0],forces,'分子間均有分散力。'+polarDesc(x)+(donor?'分子彼此還可形成氫鍵。':'分子彼此不形成典型氫鍵。'));
    }
    for(const [list,why,add] of [
      ['F₂ Cl₂ Br₂ I₂','鹵素分子的電子數增加，分散力增強。',false],
      ['CH₄ C₂H₆ C₃H₈ 正丁烷 正戊烷 正己烷 正庚烷','直鏈烷類的碳數增加，分散力增強。',false],
      ['新戊烷 異戊烷 正戊烷','同分異構烷類中，支鏈越多，分子間接觸面積通常越小。',false],
      ['HCl HBr HI HF','HCl、HBr、HI 的分散力依序增強，HF 分子間有氫鍵。',false],
      ['H₂S H₂Se H₂Te H₂O','H₂S、H₂Se、H₂Te 的分散力依序增強，水分子間有氫鍵。',false],
      ['甲醇 乙醇 正丙醇 正丁醇 正戊醇','直鏈一級醇均能形成氫鍵，碳數增加時分散力增強。',true]
    ])series('forcesII','boiling','沸點（1 atm）',list,why,['低','高'],add);
    const ideal=angles.filter(x=>[180,120,109.5,107,104.5].includes(x.angle));
    for(const n of [3,4]){
      const sets=[];
      for(let j=0;j<count(ideal.length,n);j++){
        const xs=subset(ideal,n,j);
        if(new Set(xs.map(x=>x.angle)).size===n)sets.push(xs.sort((a,b)=>a.angle-b.angle));
      }
      for(const high of [false,true])family('anglesII','extreme'+high,'鍵角極值'+n,sets.length,j=>{
        const xs=sets[j];
        return make('anglesII','extreme'+high,'下列何者的中心鍵角最'+(high?'大':'小')+'？',xs.at(high?-1:0).name,xs.map(x=>x.name),xs.map(x=>x.name+' 約 '+x.angle+'°').join('、')+'。');
      });
      if(n===3)for(const high of [false,true])family('anglesII','sort'+high,'鍵角排序',sets.length,j=>{
        const xs=high?[...sets[j]].reverse():sets[j],[a,b,c]=xs.map(x=>x.name);
        const choices=[[a,b,c],[b,a,c],[a,c,b],[c,b,a]].map(v=>v.join('、'));
        return make('anglesII','sort'+high,'中心鍵角由'+(high?'大到小':'小到大')+'的順序為何？',choices[0],choices,xs.map(x=>x.name+' 約 '+x.angle+'°').join('、')+'。');
      });
    }
    for(const [name,points] of [['PCl₅',[[0,-66],[0,66],[-86,0],[66,-24],[45,29]]],['SF₆',[[0,-66],[0,66],[-86,0],[86,0],[-46,30],[46,-30]]],['XeF₄',[[-78,0],[78,0],[0,64],[0,-64]]]]){
      const seen=new Set();
      pairs(points,(p,q)=>{
        const i=points.indexOf(p),j=points.indexOf(q);
        const angle=name==='PCl₅'?(j<2?180:i<2?90:120):Math.floor(i/2)===Math.floor(j/2)?180:90;
        if(seen.has(angle))return;
        seen.add(angle);
        const body=points.map(([x,y],a)=>'<line x1="160" y1="90" x2="'+(160+x)+'" y2="'+(90+y)+'" stroke="'+([i,j].includes(a)?'#f7b954':'#938777')+'" stroke-width="3"/><text x="'+(160+x*1.22)+'" y="'+(96+y*1.22)+'" text-anchor="middle">'+(a===i?'A':a===j?'B':name==='PCl₅'?'Cl':'F')+'</text>').join('')+'<circle cx="160" cy="90" r="16" fill="#211d19"/><text x="160" y="96" text-anchor="middle">X</text>';
        const why=name==='PCl₅'?'三角雙錐的兩軸向鍵夾角為 180°，赤道面內為 120°，軸向與赤道鍵之間為 90°。':'相對的鍵夾角為 180°，相鄰的鍵互相垂直。';
        ask('anglesII','markedAngle',name+' 圖中 X 為中心原子，A、B 為兩個配位原子。∠AXB 的理想鍵角為何？'+(name==='PCl₅'?'（上下為軸向）':'')+'圖為投影。',angle+'°',['90°','109.5°','120°','180°'],why,{body,height:185,alt:name+' 標示位置 '+i+'、'+j});
      });
    }
  }
  return {count,subset,draw,create,extendRows,chains,extend};
})();
