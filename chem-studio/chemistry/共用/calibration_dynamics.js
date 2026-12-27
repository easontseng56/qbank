// 選修 II-3、III-1。表格與解析共用同一組實驗數據。
window.CalibrationDynamics=(()=>{
  const rate=[
    ['3-1 反應速率定律式',['avgRate','ratioRate','lawRate','constantRate','reactionOrders','controlRate','orderRate']],
    ['3-2 碰撞學說與反應能量圖',['collisionRate','profileRate','barrierRate']],
    ['3-3 影響反應速率的因素',['temperatureRate','surfaceRate','catalystRate']]
  ];
  const equilibrium=[
    ['1-1 平衡常數',['dynamicEq','expressionEq','valueEq','convertEq','rewriteEq']],
    ['1-2 反應商',['directionEq','quotientEq']],
    ['1-3 平衡移動',['shiftEq','jumpEq']],
    ['1-4 平衡濃度',['tableEq','solveEq']]
  ];
  const labels={
    avgRate:'平均速率與瞬時速率',ratioRate:'係數與生成、消耗速率',
    lawRate:'速率式與濃度效應',constantRate:'速率常數計算',
    controlRate:'初速法與控制變因',orderRate:'初速法求反應級數',
    profileRate:'能量圖與吸放熱',barrierRate:'正逆反應活化能計算',catalystRate:'催化路徑與平衡',
    dynamicEq:'動態平衡與正逆速率',expressionEq:'平衡常數式與物態',valueEq:'平衡濃度求 Kc',
    convertEq:'Kp 與 Kc 換算',rewriteEq:'反應式改寫與 K',
    directionEq:'比較 Q 與 K 判斷方向',quotientEq:'由濃度計算 Qc',
    shiftEq:'溫度、體積與惰性氣體',jumpEq:'瞬間變化與再平衡',
    tableEq:'初始量、變化量與平衡量',solveEq:'反推平衡濃度'
  };
  const practice={avgRate:31,ratioRate:32,orderRate:33,constantRate:34,barrierRate:35,
    valueEq:36,solveEq:37,convertEq:38,rewriteEq:39,tableEq:40};
  const calculation=[...Object.keys(practice),'quotientEq','dynamicEq'];
  function build(){
    const {shuffle:calibrationShuffle}=CalibrationDrills.examples(231);
    const {pools,ask,number}=window.CalibrationFoundation.createBuilder('dyn',labels);
    for(const [key,id] of Object.entries(practice))pools[key].push(...window.CalibrationPractice.pool(id));
    function figure(key,diagram){
      Object.assign(pools[key].at(-1),{diagram,figureId:diagram.alt||JSON.stringify(diagram.rows)});
    }
    function choice(key,q,opts,i,why,diagram,variant=key){
      ask(key,q,opts[i],why,opts.map(o=>[o,'「'+o+'」與題設不符。'+why]),labels[key],variant);
      if(diagram)figure(key,diagram);
    }
    const fmt=n=>String(+n.toFixed(5));
    for(const t of [5,10,20,25])for(const d of [0.1,0.2,0.3,0.4]){
      for(const multiple of [1,2,3]){
      const dt=t*multiple,end=t+dt,start=+(1+d/2).toFixed(2);
      number('avgRate','定容下，求第 '+t+' 秒至第 '+end+' 秒間 A 的平均消耗速率。',
        d/dt,'濃度減少 '+d+' M，經過 '+dt+' s，取減少量除以經過時間。','濃度差 ÷ 時間差',' M/s',
        [d/t,d/end,(1.5-start)/t,(1.5-start+d)/end,d/dt/2,2*d/dt,3*d/dt],'interval');
      figure('avgRate',{rows:[['時間 (s)',0,t,end],['[A] (M)',1.5,start,fmt(start-d)]]});}
    }
    for(const [a,b] of [[2,3],[3,2],[2,5],[5,2]])for(const v of [0.06,0.12,0.3,0.6]){
      number('ratioRate','定容下，反應 '+(a===1?'':a)+'A → '+(b===1?'':b)+'B，A 消耗速率 '+v+' M/s，B 生成速率為何？',v*b/a,
        '生成速率為 '+v+' × '+b+' ÷ '+a+'。','依係數比',' M/s',[v*a/b,v/a,v*b,v,2*v,v/2,3*v],'stoich');
    }
    for(const conc of [0.1,0.2,0.5])for(const v of [0.01,0.02,0.05,0.1]){
      number('constantRate','v＝k[A]²，[A]＝'+conc+' M，v＝'+v+' M/s，求 k。',v/conc**2,
        'k＝'+v+' ÷ '+conc+'²。','二級速率式',' M⁻¹s⁻¹',[v/conc,v,v/conc**2*2,v/conc**2/2],'second');
      number('constantRate','定容下，A 的消耗速率 v＝k，為零級反應。起始濃度 '+v+' M，恰在 '+conc*100+' s 時耗盡，求 k。',v/(conc*100),
        '零級消耗速率固定，濃度差除以時間。','零級消耗速率',' M/s',[v/conc/10,v/conc/200,v/conc/50,v/conc/400],'zero');
    }
    const power=['','','²'];
    for(const m of [0,1,2])for(const n of [0,1,2]){
      if(!m&&!n)continue;
      const law='v＝k'+(m?'[A]'+power[m]:'')+(n?'[B]'+power[n]:'');
      for(const f of [2,3,4]){
        for(const [u,w] of [[1,-1],[1,1],[-1,1],[0,1],[1,0],[-1,0],[0,-1]]){
        if(!m*u&&!n*w)continue;
        const factor=p=>p<0?'1/'+f**(-p):String(f**p);
        const p=m*u+n*w;
        const choices=[p,m*u,n*w,m*u-n*w,-p,0,1,-1,2,-2].map(x=>factor(x)+' 倍');
        ask('lawRate','定溫，'+law+'。[A]、[B] 分別調為原來的 '+factor(u)+'、'+factor(w)+' 倍。速率變為幾倍？',
          choices[0],'速率比為 '+f+' 的 ('+m+' × '+u+' ＋ '+n+' × '+w+') 次方。',choices.map(x=>[x,'分別代入各濃度倍數與級數，再相乘。']));
        pools.lawRate.at(-1).rateLevel=m*u&&n*w?2:1;}
      }
      for(const f of [2,3]){
        const data=[[1,1],[f,1],[f,f]];data.push(...data.splice(0,(m+n+f)%3));
        const rows=[['組別','[A] (M)','[B] (M)','相對初速'],...data.map(([a,b],i)=>['甲乙丙'[i],fmt(a/10),fmt(b/10),a**m*b**n])];
        for(const [x,y,i,p] of [['A','B',0,m],['B','A',1,n]]){
          const pairs=[[0,1],[1,2],[0,2]],opts=['甲與乙','乙與丙','甲與丙','沒有符合的組合'];
          const j=pairs.findIndex(([a,b])=>data[a][1-i]===data[b][1-i]);
          const why='比較'+opts[j]+'，固定 ['+y+']，較大的 ['+x+'] 是另一組的 '+f+' 倍，初速比為 '+f**p+'。';
          choice('controlRate','同溫測定對 '+x+' 的級數。用控制變因法，只改變 ['+x+']，應比較哪兩組？',opts,j,why,{rows});
          number('orderRate','定溫，v＝k[A]ᵐ[B]ⁿ。依表求對 '+x+' 的級數。',p,why+'級數為 '+p+'。','固定另一反應物的濃度','',[0,1,2,3],'orders');
          figure('orderRate',{rows});
        }
      }
    }
    for(const f of [2,3,4,5])for(const x of ['A','B']){
      const rows=[['組別','[A] (M)','[B] (M)','相對初速'],...calibrationShuffle([1,f,f+1]).map((a,i)=>['甲乙丙'[i],fmt(a/10),fmt((a+1)/10),a*(a+1)])];
      choice('controlRate','同溫測定對 '+x+' 的級數。用控制變因法，只改變 ['+x+']，應比較哪兩組？',['甲與乙','乙與丙','甲與丙','沒有符合的組合'],3,'沒有兩列能固定另一物種濃度。',{rows});
    }
    for(const a of [20,40,60,80])for(const b of [20,40,60,80]){
      if(a===b)continue;
      const path=(h,color)=>'<path d="M35 '+(155-a)+' H72 C120 '+(155-a)+' 115 '+(155-h)+' 160 '+(155-h)+' S200 '+(155-b)+' 248 '+(155-b)+' H285" fill="none" stroke="'+color+'" stroke-width="3"/>';
      const high=(a+b)%40?'甲':'乙',low=high==='甲'?'乙':'甲';
      const colors=calibrationShuffle(['#e39542','#479bde']);
      const diagram={height:192,alt:'焓圖，反應物 '+a+'，生成物 '+b+'，'+high+'峰 120，'+low+'峰 100',
        body:'<text x="8" y="19" font-size="14" text-anchor="start">焓 (kJ/mol)</text><path d="M30 20 V156 H300" fill="none" stroke="currentColor"/>'+
        path(120,colors[0])+path(100,colors[1])+
        '<text x="135" y="29">'+high+' 120</text><text x="135" y="74">'+low+' 100</text><text x="42" y="'+(149-a)+'">'+a+'</text><text x="260" y="'+(149-b)+'">'+b+'</text><text x="86" y="180">反應進程 →</text>'};
      choice('profileRate','由左往右進行的反應屬於哪一類熱效應？',['吸熱','放熱'],Number(b<a),
        'ΔH＝'+b+' − '+a+'＝'+(b-a)+' kJ/mol。',diagram,'profileHeat');
      number('catalystRate','圖中兩條路徑的起點和終點相同。加入催化劑後，正反應活化能為多少？',100-a,
        '催化劑提供峰較低的'+low+'路徑，由反應物量至峰頂，得 100 − '+a+'＝'+(100-a)+' kJ/mol。','催化後的活化能',' kJ/mol',[120-a,100-b,120-b,100,120],'catForward');
      figure('catalystRate',diagram);
      for(const [peak,name] of [[100,low],[120,high]])for(const reverse of [true,false]){
        const start=reverse?b:a;
        number('barrierRate','求圖中'+name+'路徑的'+(reverse?'逆':'正')+'反應活化能。',peak-start,
          (reverse?'逆反應由右端出發':'正反應由左端出發')+'，活化能為 '+peak+' − '+start+'＝'+(peak-start)+' kJ/mol。','峰值減起始焓',' kJ/mol',[peak,peak-(reverse?a:b),220-peak-start,Math.abs(a-b),peak-start+10,peak-start+20],'peak');
        figure('barrierRate',diagram);
        pools.barrierRate.at(-1).solutionArt=['barrier',a,b,peak,reverse];
      }
    }
    for(const t of [10,20,30])for(const gap of [-20,-10,10,20]){
      const start=t,end=t+gap,peak=120,lower=peak-10-t;
      const rows=[['路徑','起點','峰頂','終點'],['甲',start,peak,end],['乙',start,lower,end]];
      number('profileRate','表中相對焓單位為 kJ/mol。若反應方向反轉，反應焓變是多少？',-gap,
        '逆反應焓變為 '+start+' − '+end+'＝'+(-gap)+' kJ/mol。','反向時起點與終點互換',' kJ/mol',[gap,peak-end,lower-start,-peak],'profileGap');
      figure('profileRate',{rows});
      const forward=peak-start,drop=peak-lower;
      number('catalystRate','正反應活化能原為 '+forward+' kJ/mol，反應焓變為 '+gap+' kJ/mol。加入催化劑後正反應活化能降低 '+drop+' kJ/mol，此時逆反應活化能是多少？',lower-end,
        '催化後正反應活化能為 '+(lower-start)+' kJ/mol。反應焓變不變，逆反應活化能為 '+(lower-start)+' − ('+gap+')＝'+(lower-end)+' kJ/mol。','由正反應活化能扣除反應焓變',' kJ/mol',[peak-end,lower-start,lower-start+gap,forward,peak],'catalystGap');
    }
    for(const a of [1,2,3])for(const f of [2,3])for(const target of ['A','B']){
      const data=calibrationShuffle([[a,1,25],[a*f,1,25],[a,2,25],[a*f,2,35]]);
      const rows=[['組別','[A] (mM)','[B] (mM)','溫度 (°C)'],...data.map((v,i)=>['甲乙丙丁'[i],...v])];
      const fixed=target==='A'?1:0,opts=[];
      let ans;
      data.forEach((v,i)=>data.slice(i+1).forEach((w,j)=>{
        const name='甲乙丙丁'[i]+'與'+'甲乙丙丁'[i+j+1];
        if(v[fixed]===w[fixed]&&v[2]===w[2])ans=name;else opts.push(name);
      }));
      choice('controlRate','其餘條件相同。要用初速法求對 '+target+' 的級數，應比較哪兩組實驗？',
        [ans,...calibrationShuffle(opts).slice(0,3)],0,ans+' 的溫度與 ['+(fixed?'B':'A')+'] 都相同，只改變 ['+target+']。',{rows},'controlK');
    }
    const systems=[
      ['N₂(g)＋3H₂(g) ⇌ 2NH₃(g)','[NH₃]² / ([N₂][H₂]³)','[NH₃] / ([N₂][H₂])',-2,-1],
      ['2SO₂(g)＋O₂(g) ⇌ 2SO₃(g)','[SO₃]² / ([SO₂]²[O₂])','[SO₃] / ([SO₂][O₂])',-1,-1],
      ['N₂O₄(g) ⇌ 2NO₂(g)','[NO₂]² / [N₂O₄]','[NO₂] / [N₂O₄]',1,1],
      ['H₂(g)＋I₂(g) ⇌ 2HI(g)','[HI]² / ([H₂][I₂])','[HI] / ([H₂][I₂])',0,-1],
      ['CaCO₃(s) ⇌ CaO(s)＋CO₂(g)','[CO₂]','[CaO][CO₂] / [CaCO₃]',1,1],
      ['C(s)＋CO₂(g) ⇌ 2CO(g)','[CO]² / [CO₂]','[CO]² / ([C][CO₂])',1,1]
    ];
    const directions=['向右移動','向左移動','平衡不移動','資料不足'];
    for(const [rx,k,bad,dn,heat] of systems){
      for(const reverse of [false,true]){
        const inv=x=>x.includes(' / ')?x.split(' / ').reverse().join(' / '):'1 / '+x;
        const eq=reverse?rx.split(' ⇌ ').reverse().join(' ⇌ '):rx;
        choice('expressionEq',eq+' 的平衡常數式 Kc 為何？',[k,inv(k),bad,inv(bad)],+reverse,
          '以生成物濃度乘積除以反應物濃度乘積，係數作為次方，純固體略去。依題示方向得 '+(reverse?inv(k):k)+'。');
      }
      for(const [action,sign,reason] of [
        ['定溫縮小容器體積',-dn,'壓縮有利於氣體係數總和較小的一側，右側減左側為 '+dn+'。'],
        ['定溫擴大容器體積',dn,'膨脹有利於氣體係數總和較大的一側，右側減左側為 '+dn+'。'],
        ['定溫定容加入氦氣',0,'各反應氣體的分壓均不變，Q 仍等於 K。'],
        ['定溫定總壓加入氦氣',dn,'容器膨脹，各反應氣體分壓按相同比例下降，有利氣體係數總和較大的一側。兩側相同則不移動。'],
        ['定壓升溫',heat,'升溫有利吸熱方向。'],['定壓降溫',-heat,'降溫有利放熱方向。']
      ]){
        const temp=action.includes('溫')&&!action.startsWith('定溫');
        const dir=directions[sign>0?0:sign<0?1:2],change=temp?(sign>0?'增大':'減小'):'不變';
        if(rx.startsWith('CaCO₃')&&(temp||action==='定溫定總壓加入氦氣'))continue;
        const start=rx+(temp?'，正反應'+(heat>0?'吸熱':'放熱'):'')+'。系統已達平衡，氣體視為理想氣體。'+(rx.includes('(s)')?'各固體均有足量。':'')+action+'後，';
        choice('shiftEq',start+'平衡如何移動？',directions.slice(0,3),directions.indexOf(dir),reason,null,action);
        if(temp)choice('shiftEq',start+'平衡常數Kp如何改變？',['增大','減小','不變'],Number(sign<0),reason+'Kp'+change+'。',null,action+'Kp');
      }
      for(const action of ['加入催化劑','移除催化劑']){
        for(const side of ['正','逆'])choice('catalystRate',rx+'已達平衡。在定溫定容下'+action+'，'+side+'反應速率如何改變？',
          ['增大','減小','不變'],action==='加入催化劑'?0:1,
          '催化劑同時加速正逆反應，移除後兩者均變慢。原平衡組成不變，兩速率仍相等。',null,'catalystSpeed');
      }
    }
    for(const a of [1,2,3,4])for(const b of [1,2,3,4]){
      const rows=[['速率 (mM/s)','正反應','逆反應'],['同一時刻',a,b]];
      number('dynamicEq','密閉定溫定容 A ⇌ B。B 的淨變化速率大小為何？',Math.abs(a-b),'淨速率大小為 |'+a+' − '+b+'|。','正逆速率相減取絕對值',' mM/s',[a+b,a,b,0,1,2,3]);
      figure('dynamicEq',{rows});
      const qs=calibrationShuffle([[a,b+4],[a,a],[a+4,b],[b+9,b+1]]);
      choice('dynamicEq','A ⇌ B。哪組已達動態平衡？',['甲','乙','丙','丁'],qs.findIndex(([x,y])=>x===y),'正逆反應速率相等且不為零。',{rows:[['組別','正速率','逆速率'],...qs.map((r,i)=>['甲乙丙丁'[i],...r])]},'dynamic');
    }
    for(const a of [0.1,0.2,0.4,0.5])for(const b of [0.1,0.2,0.3,0.4,0.6])for(const rev of [true,false]){
      const q=rev?a/b**2:b*b/a,rows=[['當下濃度','N₂O₄','NO₂'],['mol/L',a,b]];
      const rx=rev?'2NO₂(g) ⇌ N₂O₄(g)':'N₂O₄(g) ⇌ 2NO₂(g)',rule=rev?'[N₂O₄]/[NO₂]²':'[NO₂]²/[N₂O₄]';
      const rounded=+fmt(q);
      number('quotientEq',rx+'。依表求 Qc，必要時取至小數第五位。',rounded,'Qc＝'+rule+' ≈ '+rounded+'。',rule,'',[b/a,1/q,b*b,a/b,2*q,q/2].map(x=>+fmt(x)),'qc');
      figure('quotientEq',{rows});
      if(Math.abs(q-rounded)>1e-8)continue;
      for(const f of [0.5,1,2]){
        const k=+fmt(q*f),dir=f>1?'正向':f<1?'逆向':'平衡';
        const opts=['正向','逆向','平衡'];
        ask('directionEq',rx+'，Kc＝'+k+'。依表判斷反應的進行方向。',dir,'Qc＝'+rule+'＝'+rounded+'。與Kc比較可知為'+dir+'。',opts.map(o=>[o,'先算Qc，再與Kc比較。']));
        figure('directionEq',{rows});
        pools.directionEq.at(-1).solutionArt=['equilibrium',rounded,k];
      }
    }
    for(const a of [1,2,3,4])for(const b of [1,2,3]){
      for(const initial of [0,1,2]){
        const rows=[['濃度 (M)','A','B'],['初始',a+b,initial],['平衡',a,'？']];
        number('solveEq','定容下 A(g) ⇌ 2B(g)。依表求平衡時 [B]。',initial+2*b,
          'A 減少 '+b+' M，B 增加 '+2*b+' M，另加原有 '+initial+' M。','B 的增加量是 A 減少量的兩倍',' M',[b,b/2,a+b,2*b,initial+b,initial+3*b],'ice');
        figure('solveEq',{rows});
        const B=+fmt(b+initial/10),K=+fmt(B*B/a);
        number('valueEq','A(g) ⇌ 2B(g)，平衡時 [A]＝'+a+' M、[B]＝'+B+' M。求 Kc，必要時取至小數第五位。',K,'Kc＝[B]²/[A]＝'+B+'² ÷ '+a+' ≈ '+K+'。','平衡常數式','',[B/a,a/B,B*B,1/K,K/2,2*K,3*K].map(x=>+fmt(x)),'square');
      }
      for(const [x,y] of [[a+1,b],[a,b+1],[a/2,b],[a,b/2],[2*a,2*b],[a/2,b/2]]){
        const sign=Math.sign(b*b*x-y*y*a);
        for(const target of ['A','B'])choice('jumpEq','A(g) ⇌ 2B(g)已達平衡。定溫操作後固定體積，從操作瞬間到新平衡，['+target+']如何改變？',
          ['下降','上升','不變'],Number((sign>0)!==(target==='A')),
          'Kc＝'+fmt(b*b/a)+'，瞬間 Qc＝'+fmt(y*y/x)+'。'+(sign>0?'正向消耗 A。':'逆向消耗 B。'),
          {rows:[['濃度 (M)','A','B'],['原平衡',a,b],['操作瞬間',x,y]]});
      }
    }
    for(const dn of [-1,0,1])for(const k of [0.5,1,2,4])for(const rt of [20,25]){
      const rx=['2A(g) ⇌ B(g)','A(g) ⇌ B(g)','A(g) ⇌ 2B(g)'][dn+1];
      number('convertEq',rx+'，Kc＝'+k+'，RT＝'+rt+' L·atm/mol。求 Kp 數值。',k*rt**dn,'氣體係數差為 '+dn+'，Kp＝Kc(RT)⁽Δⁿ⁾。','氣體係數差','',[k,k/rt,k*rt,2*k,k/2],'delta');
    }
    return pools;
  }
  return {rate,equilibrium,labels,calculation,build};
})();
