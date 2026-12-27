// 選修物理：每一筆題目由同一組條件建立圖、選項和解題步驟。
window.CalibrationPhysics=(()=>{
  const labels={
    phG01:'加速度與角速度', phG02:'行星速率比較', phG03:'掃掠面積與時間',
    phG04:'軌道速率與公轉週期', phG05:'離地高度與重力加速度', phG06:'圓軌道上的衛星',
    phG07:'萬有引力的合成', phG08:'合引力為零的位置',
    phB01:'萬有引力的倍率', phB02:'星球表面的重力加速度', phB03:'克卜勒第三定律', phB04:'衛星的軌道速率'
  };
  const keys=Object.keys(labels);
  const groups={
    phOrbit:['行星運動與速率',['phG01','phG02']],
    phPeriod:['軌道與公轉週期',['phG04','phB03']],
    phGravity:['重力與高度',['phG05','phB02']],
    phSat:['人造衛星',['phG06','phB04']],
    phNet:['引力合成與平衡',['phG07','phG08']]
  };
  const sections=[['克卜勒行星運動定律',['phOrbit','phG03','phPeriod']],['萬有引力與人造衛星',['phB01','phGravity','phSat','phNet']]];
  const ink='#f6f4ec',blue='#7ad6fa',gold='#ffca76',water='#24465a',gray='#a4b7bc';
  const text=(x,y,s,n=16)=>`<text x="${x}" y="${y}" font-size="${n}" fill="#fff" font-weight="600" text-anchor="middle">${s}</text>`;
  const circle=(x,y,r,f=gold,c='none')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${c}" stroke-width="2"/>`;
  const line=(x,y,u,v,dash='')=>`<path d="M${x} ${y}L${u} ${v}" fill="none" stroke="${gray}" stroke-width="1.5" stroke-dasharray="${dash||'none'}"/>`;
  const dim=(x,u,y,s)=>line(x,y,u,y)+line(x,y-5,x,y+5)+line(u,y-5,u,y+5)+text((x+u)/2,y-9,s);
  const ellipse=(x,y,a,b)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="none" stroke="${blue}" stroke-width="2.5"/>`;
  const fig=(alt,body,motion)=>({alt,motion,physics:true,body:'<rect width="360" height="230" fill="#1d2123"/>'+body});
  const gcd=(a,b)=>b?gcd(b,a%b):a;
  function frac(a,b=1,s=''){
    const g=gcd(a,b); a/=g;b/=g;
    return (s&&a===1?'':a)+s+(b===1?'':'/'+b);
  }
  const ratio=(a,b)=>[a/gcd(a,b),b/gcd(a,b)].join('：');
  const coef=n=>n===1?'':n;
  const kepler='兩天體繞同一中心天體運行，且質量相較於中心天體可忽略時，公轉週期的平方與軌道半長軸的三次方成正比。';
  const field='忽略自轉時，球對稱星球表面及外部的重力加速度大小與星球質量成正比，與到球心距離的平方成反比。';
  const inverse='兩質點間的萬有引力大小與兩質量的乘積成正比，與距離的平方成反比。';
  function builder(labels){
    const pools=Object.fromEntries(Object.keys(labels).map(k=>[k,[]]));
    function add(id,mode,question,answer,options,basis,steps,diagram,tip,calculation=true){
      const key='ph'+id;
      const wrong=[...new Set(options)].filter(x=>x!==answer).slice(0,3);
      if(wrong.length!==3)throw Error(id+' 選項不足 '+question);
      const conclusion=answer;
      pools[key].push({question,answer,type:labels[key],_templateId:key+mode,displayMode:'text',
        forcedOpts:[answer,...wrong],calculation,diagram,figureId:diagram?.alt,showExplanation:true,
        explanation:{basis,steps,conclusion,labels:['原理','推理','答案']},correctReason:basis+steps,
        optionRationales:Object.fromEntries(wrong.map(x=>[x,typeof tip==='function'?tip(x):tip]))});
    }
    return {pools,add};
  }
  function satelliteCases(add,letters){
    // T₀ 是恆星日。同步只限制週期，地球靜止軌道另有三項條件。
    for(const fixed of [true,false])for(const k of [2,3])for(const angle of [20,45])for(let offset=0;offset<4;offset++){
      const rows=fixed?[
        ['T₀','圓形','赤道面','順行'],['T₀','圓形','赤道面','逆行'],
        ['T₀',angle===20?'橢圓形':'圓形',angle===20?'赤道面':angle+'°','順行'],
        [k+'T₀','圓形','赤道面','順行']
      ]:[
        ['T₀','橢圓形',angle+'°','順行'],['T₀','圓形','赤道面','順行'],
        ['T₀/'+k,'圓形',angle+'°','順行'],[(k+1)+'T₀','橢圓形','赤道面','逆行']
      ];
      const order=letters.map((_,i)=>(i*(k===2?1:3)+offset)%4);
      let body=text(180,22,'T₀ 為地球自轉週期',16);
      const table=[['衛星','週期','軌道','軌道面','方向'],...order.map((n,i)=>[letters[i],...rows[n]])];
      table.forEach((row,j)=>{
        body+=line(9,60+33*j,351,60+33*j);
        row.forEach((s,i)=>body+=text([32,92,157,237,319][i],50+33*j,s,15));
      });
      body+=text(180,216,'角度表示軌道面與赤道面的夾角',14);
      const pic=fig('T₀ 為地球自轉週期，角度為軌道面與赤道面的夾角。'+table.map(row=>row.join('、')).join('。'),body);
      const key=letters[order.indexOf(0)];
      const basis=fixed?'地球靜止衛星須在赤道面上沿圓軌道順行，公轉週期等於地球自轉週期。':'地球同步衛星的公轉週期等於地球自轉週期，不一定相對地面靜止。';
      add('G06',fixed?'stationary':'sync',fixed?'圖中哪顆衛星能一直位於地球赤道上同一地點的正上方？':'哪顆衛星與地球自轉同步，卻無法固定在同一地點上空？',
        key,letters,basis,fixed?`${key}的週期為 T₀，且沿赤道面上的圓軌道向東運行，因此能與地面保持相對靜止。`:
        `${key}的軌道面傾斜 ${angle}°，雖然無法固定在同一地點上空，但公轉週期為 T₀，仍屬同步衛星。`,pic,
        x=>{const [t,shape,plane,dir]=rows[order[letters.indexOf(x)]];
          return t!=='T₀'?`${x}的週期為 ${t}，與地球自轉週期不同`:!fixed?'這顆衛星在赤道面上沿圓軌道順行，恰能相對地面靜止':dir==='逆行'?'逆行衛星與地球自轉方向相反':shape==='橢圓形'?'橢圓軌道上的角速度大小會改變':`軌道面傾斜 ${plane}，衛星會移至赤道南北兩側`;
        },false);
    }
    for(const d of [1,2,3])for(const r of [2,3,4])for(const reverse of [false,true]){
      const value=reverse?frac(1,d*r):String(d*r);
      add('B02','density',`球對稱行星甲的平均密度與半徑分別為行星乙的 ${d} 倍與 ${r} 倍。忽略自轉，${reverse?'乙':'甲'}的表面重力加速度是${reverse?'甲':'乙'}的幾倍？`,
        value+' 倍',[frac(d,r*r),frac(r,d),frac(d,r),String(d*r*r),frac(1,d*r),String(d*r),String(d)].map(v=>v+' 倍'),
        '由 g = GM/R² 與 M = 4πR³ρ/3，可知表面重力加速度與平均密度及半徑的乘積成正比。',
        `甲與乙的表面重力加速度比為 (${d} × ${r})：1 = ${d*r}：1。${reverse?'求乙相對於甲的倍數，須取倒數。':'所以甲為乙的 '+value+' 倍。'}`,
        null,'題目給的是平均密度，求質量時還要乘上體積，並注意比較的順序');
    }
    for(const m of [40,50,60])for(const g of [8,10])for(const a of [1,2]){
      add('B02','weight',`球對稱行星赤道處的引力加速度為 ${g} m/s²，隨地表自轉的向心加速度為 ${a} m/s²。質量 ${m} kg 的人靜立在赤道上，體重計的示數為多少牛頓？`,
        m*(g-a)+' N',[m*g,m*(g+a),m*a].map(v=>v+' N'),'赤道處指向地心的引力減去地面正向力，等於自轉所需的向心力。',
        `引力為 ${m*g} N，向心力為 ${m*a} N。體重計測得的視重量為 ${m*g} − ${m*a} = ${m*(g-a)} N。`,null,'向心力是徑向合力，體重計量到的是人對秤面的作用力大小');
    }
  }
  function build(){
    const {pools,add}=builder(labels);
    const letters=['甲','乙','丙','丁'];
    satelliteCases(add,letters);
    for(const side of [-1,1])for(let i=0;i<4;i++){
      const a=120,e=i%2?.72:.64,b=a*Math.sqrt(1-e*e);
      const names=letters.map((_,j)=>letters[(i+j)%4]);
      const pos=[[-a,0],[0,-b],[a,0],[.6*a,.8*b]];
      let body=ellipse(180,115,a,b)+circle(180+side*a*e,115,8)+text(180+side*a*e,145,'太陽');
      pos.forEach(([x,y],j)=>body+=circle(180+x,115+y,4,ink)+text(180+x+(y?0:Math.sign(x)*19),121+y+(y<0?21:y>0?20:0),names[j]));
      const order=[...(side<0?[0,1,3,2]:[2,3,1,0])].map(j=>names[j]);
      const pic=fig(`太陽位於${side<0?'左':'右'}焦點，左端、上端、右端、右下方依序為${names.join('、')}。`,body,{kind:'orbit',e,side,names});
      for(const far of [false,true]){
        const cmp=far?'最遠':'最近',extreme=far?'最小':'最大';
        for(const angular of [false,true]){
          const what=angular?'行星繞太陽公轉的瞬時角速度大小':'行星的加速度大小';
          const basis=angular
            ?'依克卜勒第二定律，面積速率固定。瞬時面積速率等於日心距離平方乘以角速度大小的一半，因此角速度大小與日心距離的平方成反比。'
            :'行星只受太陽的萬有引力，加速度指向太陽，大小與日心距離的平方成反比。';
          add('G01',what+extreme,`行星僅受太陽引力，沿圖示橢圓軌道運行。在哪一點，${what}${extreme}？`,order[far?3:0],letters,
            basis,`太陽在${side<0?'左':'右'}焦點。四點到太陽的距離由小到大為${order.join('、')}。${order[far?3:0]}離太陽${cmp}，所以${angular?'角速度':'加速度'}大小${extreme}。`,pic,
            x=>angular?`面積速率固定，角速度卻會改變。${x}並非離太陽${cmp}的點`:`應從太陽所在的焦點量距離。${x}並非離太陽${cmp}的點`,false);
        }
        const journey={...pic,motion:{...pic.motion,far}};
        const start=order[far?0:3],end=order[far?3:0],trend=far?'減少':'增加';
        add('G02','change',`行星從${start}沿橢圓軌道首次到達${end}。途中速率和加速度大小依序如何變化？`,
          trend+'、'+trend,['增加、增加','減少、減少','增加、減少','減少、增加'],
          '行星只受太陽引力時，愈靠近太陽，速率愈大。加速度大小與日心距離的平方成反比。',
          `太陽在${side<0?'左':'右'}焦點，從${start}到${end}的日心距離逐漸${far?'增加':'減少'}，因此速率和加速度大小都${trend}。`,journey,
          '加速度指向太陽，大小隨距離改變。速率則由靠近或遠離太陽判斷',false);
        const sorted=far?[...order].reverse():order;
        const opts=[sorted,[...sorted].reverse(),[sorted[0],sorted[2],sorted[1],sorted[3]],[sorted[3],sorted[1],sorted[2],sorted[0]]].map(v=>v.join('、'));
        add('G02',cmp,`同一行星在四點的速率由${far?'小到大':'大到小'}排列，何者正確？`,opts[0],opts,
          '同一行星沿同一橢圓軌道運行時，愈靠近太陽，重力位能愈小，動能愈大，速率愈大。',
          `從太陽量起，由近到遠為${order.join('、')}。題目要求由${far?'小到大，因此要反過來排':'大到小，因此依距離由近到遠排列'}。`,pic,
          '請先比較各點到太陽的距離，再核對題目要求的排列方向',false);
      }
    }
    // 焦點至弧的掃掠面積 = ab(u ± e sin u)，u 為對稱弧的偏近點角半幅。
    for(const [m,n] of [[3,2],[2,3],[1,2],[2,1],[1,3],[3,1]]){
      const e=.72,a=130,b=a*Math.sqrt(1-e*e),f=180-a*e;
      let body=ellipse(180,101,a,b);
      for(const [s,k,L,c] of [[-1,m,'AB',blue],[1,n,'CD',gold]]){
        let lo=0,hi=Math.PI;
        for(let j=0;j<50;j++){
          const u=(lo+hi)/2;
          if(u+s*e*Math.sin(u)<.24*k)lo=u;else hi=u;
        }
        const x=180+s*a*Math.cos(lo),h=b*Math.sin(lo);
        body+=`<path d="M${f} 101 L${x} ${101-h} A${a} ${b} 0 0 ${s>0?1:0} ${x} ${101+h} Z" stroke="${c}" stroke-width="2" fill="${s<0?water:'#51412d'}"/>`;
        for(const j of [-1,1])body+=circle(x,101+j*h,4,ink)+text(x+15,106+j*(h-(s<0?13:0)),L[(j+1)/2]);
        body+=text(180+s*81,218,`${L} 掃掠面積 ${coef(k)}S`,15);
      }
      const sweepBody=body+circle(f,101,8)+text(f-20,106,'日');
      const pic=fig(`太陽位於左焦點，AB、CD兩弧對應的掃掠面積為${coef(m)}S、${coef(n)}S。`,sweepBody);
      for(const unit of [4,7,10]){
        const ab=m*unit,cd=n*unit;
        const timePic=fig(`AB 弧需 ${ab} 天，CD 弧需 ${cd} 天。`,
          sweepBody.replace('AB 掃掠面積 '+coef(m)+'S','AB 弧 '+ab+' 天').replace('CD 掃掠面積 '+coef(n)+'S','CD 弧 '+cd+' 天'),{kind:'sweep',m,n,unit,e});
        add('G03','area','圖中標示行星通過兩段弧的時間。太陽與行星的連線在 AB、CD 兩段掃過的面積比為何？',
          ratio(ab,cd),[ratio(cd,ab),'1：1',ratio(ab*ab,cd*cd)],'依克卜勒第二定律，掃掠面積與經過時間成正比。',
          `AB 段需 ${ab} 天，CD 段需 ${cd} 天，面積比為 ${ab}：${cd} = ${ratio(ab,cd)}。`,timePic,'應比較時間，不可直接拿弧長或速率當面積比');
      }
      for(const rev of [false,true])for(const unit of [3,5,8,12]){
        const [p,q,A,B]=rev?[n,m,'CD','AB']:[m,n,'AB','CD'];
        const days=x=>x+' 天';
        add('G03',A,`行星通過圖中陰影所對的${A}弧需${days(p*unit)}，通過${B}弧需幾天？`,days(q*unit),
          [p*unit,(p+q)*unit,Math.abs(p-q)*unit,2*(p+q)*unit].map(days),'依克卜勒第二定律，行星與太陽的連線掃過的面積與所需時間成正比。',
          `${A}弧對應${coef(p)}S，每掃過面積 S 需 ${p*unit} ÷ ${p} = ${unit} 天。${B}弧對應${coef(q)}S，需 ${unit} × ${q} = ${q*unit} 天。`,{...pic,motion:{kind:'sweep',m,n,unit,e}},
          x=>x===days(p*unit)?'兩段掃掠面積不同，所需時間也不同':x===days((p+q)*unit)?'這是兩段時間的總和，題目只問其中一段':'應以已知時間乘上所求面積與已知面積的比值');
      }
    }
    for(const k of [2,3,4])for(const near of [1,2,3])for(const flip of [false,true]){
      const a=k*k,far=2*a-near,e=1-near/a;
      const l=flip?far:near,r=flip?near:far;
      if(near/a<0.16||near/a>0.65)continue;
      const X=180+(flip?1:-1)*98*e;
      let body=ellipse(180,94,98,98*Math.sqrt(1-e*e))+circle(X,94,6);
      body+=text(X+(flip?-17:17),78,'太陽');
      for(const x of [82,X,278]){
        if(x!==X)body+=circle(x,94,4,ink);
        body+=line(x,101,x,191,'4 4');
      }
      body+=dim(82,X,191,'')+dim(X,278,191,'');
      body+=text((82+X)/2,216,l+' AU')+text((278+X)/2,216,r+' AU');
      const pic=fig(`太陽至長軸左、右兩端的距離分別為 ${l} AU、${r} AU。`,body,{kind:'orbit',e,side:flip?1:-1,l,r});
      const steps=`長軸長為 ${l} + ${r} = ${2*a} AU，半長軸為 ${a} AU。`;
      add('G04','speed','行星只受太陽引力。圖中長軸左端與右端的行星速率比（左：右）為何？',
        ratio(r,l),[ratio(l,r),ratio(r*r,l*l),'1：1'],
        '在長軸兩端，速度都垂直於日心連線。由克卜勒第二定律，這兩點的日心距離與速率的乘積相等。',
        `左、右兩端的日心距離分別為 ${l} AU、${r} AU。兩端速率比為距離比的倒數，即 ${r}：${l}，較靠近太陽的${flip?'右':'左'}端速率較大。`,pic,
        x=>x==='1：1'?'相同的是面積速率，行星本身的速率會改變':x===ratio(l,r)?'近日點的速率較大，兩端速率比應取距離比的倒數':'平方反比適用於引力大小，兩端速率與距離成反比');
      add('G04','period','忽略行星質量，地球軌道半長軸為 1 AU，公轉週期為 1 年。圖中行星繞太陽一周需幾年？',k**3+' 年',[a,2*a,a*a,a**3].map(v=>v+' 年'),
        kepler,steps+`週期平方為地球的 ${a}³ 倍，週期為 √${a**3} = ${k**3} 年。`,pic,'先由兩端距離求半長軸，再對半長軸比的三次方開平方');
    }

    for(const k of [1,2,3,4,5])for(const rev of [false,true]){
      const R=260/(k+2),x=47+R,d=k+1;
      let body=circle(x,98,R,water,blue)+line(x,98,307,98,'5 5');
      for(const u of [x,x+R,307])body+=line(u,103,u,200,'4 4');
      body+=circle(x,98,4)+circle(307,98,4)+text(x,81,'O')+text(307,81,'P');
      body+=dim(x,x+R,200,'R')+dim(x+R,307,200,coef(k)+'R');
      const pic=fig(`行星球心 O，半徑 R，P 距表面 ${coef(k)}R。`,body);
      const premise=`由圖可知 OP = R + ${coef(k)}R = ${d}R。`;
      if(!rev)for(const mass of [2,3]){
        const force=frac(mass,d*d,'F');
        add('G05','force',`質量為 m 的物體在球對稱行星表面所受的萬有引力大小為 F。質量為 ${mass}m 的另一物體在 P 點所受的萬有引力大小為何？`,
          force,[frac(1,d*d,'F'),frac(mass,d,'F'),frac(mass,k*k,'F'),mass+'F','F'],inverse,
          premise+`計算球面及球外的引力時，可將行星質量視為集中在球心。物體質量變為 ${mass} 倍，球心距離變為 ${d} 倍，引力為 (${mass} ÷ ${d}²) × F = ${force}。`,pic,
          x=>x===frac(1,d*d,'F')?'兩物體的質量不同，還須乘以質量比':x===frac(mass,d,'F')?'要把球心距離比平方':'離地高度不是球心距離，應先加上行星半徑');
      }
      if(!rev)add('G05','height',`球對稱行星的半徑為 R。忽略自轉，重力加速度為表面 1/${d*d} 的球外位置，距表面多高？`,
        coef(k)+'R',[d+'R',(d*d-1)+'R',d*d+'R'],field,
        `重力加速度為表面的 1/${d*d}，球心距離為 √${d*d} × R = ${d}R。扣除半徑後，高度為 ${d}R − R = ${coef(k)}R。`,
        null,'由平方反比先求球心距離，再扣除行星半徑');
      const val=v=>v===1?'g':rev?v+'g':'g/'+v;
      add('G05',rev?'surface':'above',`球對稱行星自轉可忽略。若${rev?'P 點':'行星表面'}的重力加速度大小為 g，則${rev?'行星表面':'P 點'}的重力加速度大小為何？`,
        val(d*d),[d,k*k,d**3,2*d+1].map(val).concat(['g']),
        field,premise+`P 點與行星表面的重力加速度大小比為 1：${d*d}。${rev?'由 P 點回推表面，將 g 乘以':'由表面求 P 點，將 g 除以'} ${d}²。`,pic,
        v=>v===val(d)?'重力加速度與距離的平方成反比，不能漏掉平方':'先確認半徑與高度之和，再確認所求位置');
    }

    const quantities=[
      ['向心加速度',-4,'萬有引力提供向心力，向心加速度大小與軌道半徑的平方成反比。'],
      ['軌道速率',-1,'由萬有引力提供向心力可得 v² = GM/r，因此速率與軌道半徑的平方根成反比。'],
      ['公轉週期',3,'圓軌道的半長軸等於軌道半徑。依克卜勒第三定律，週期平方與半徑三次方成正比。'],
      ['角速度大小',-3,'角速度大小與週期成反比，而週期平方與軌道半徑的三次方成正比。']
    ];
    for(const [a,b] of [[1,2],[1,3],[1,4],[1,9],[1,16],[4,9],[4,25],[9,16]])for(const flip of [false,true]){
      const [i,o]=flip?['乙','甲']:['甲','乙'];
      const r=88*a/b,small=coef(a)+'r',big=b+'r';
      let body=circle(180,99,88,'none',blue)+circle(180,99,r,'none',blue)+circle(180,99,Math.min(9,r*.30),water,blue);
      for(const [u,L] of [[180-r,i],[268,o]]){
        body+=line(180,99,u,99,'4 4')+circle(u,99,u<180?Math.min(5,r*.38):5)+text(u+(u<180?-18:18),105,L);
      }
      body+=text(91,215,i+' 軌道半徑 '+small,15)+text(266,215,o+' 軌道半徑 '+big,15);
      const pic=fig(`${i}、${o}的圓軌道半徑分別為 ${small}、${big}。`,body);
      if(b<=9)for(const [u,v] of [[0,2],[2,1],[1,3],[3,2]]){
        const [x,y]=[quantities[u],quantities[v]];
        const trend=p=>(p>0)!==flip?'增加':'減少';
        const opts=['增加','減少'].flatMap(a=>['增加','減少'].map(b=>a+'、'+b));
        add('G06','trend',`同一衛星繞行同一行星，在甲、乙兩圓軌道上均僅受引力作用。與甲相比，在乙的${x[0]}和${y[0]}依序如何變化？`,
          trend(x[1])+'、'+trend(y[1]),opts,x[2]+y[2],
          `軌道半徑從 ${flip?big:small} 變為 ${flip?small:big}，所以${x[0]}${trend(x[1])}，${y[0]}${trend(y[1])}。`,pic,
          s=>`半徑${flip?'減少':'增加'}時，${s.split('、')[0]===trend(x[1])?y[0]+'應'+trend(y[1]):x[0]+'應'+trend(x[1])}`,false);
      }
      for(const [name,p,basis] of quantities){
        const lead='甲、乙兩衛星僅受同一行星的引力，分別做等速率圓周運動。';
        const larger=p>0?o:i;
        if(a===1&&b<=4)add('G06',name+'比較',lead+`哪一顆的${name.replace("大小","")}較大？`,larger,['甲','乙','兩者相等','須知道衛星質量'],basis,
          `${o}的軌道半徑較大。軌道半徑愈大，${name.replace("大小","")}愈${p>0?'大':'小'}，所以${larger}較大。`,pic,'衛星質量可約去，須看該物理量隨軌道半徑如何改變',false);
        if(p!==-4&&!Number.isInteger(Math.sqrt(b)))continue;
        const power=x=>p===-4?x*x:Math.sqrt(x)**Math.abs(p);
        const [l,h]=larger==='甲'?[b,a]:[a,b];
        const value=ratio(power(l),power(h)),rev=ratio(power(h),power(l));
        const calc=x=>p===-4?x+'²':p===-1?'√'+x:'√('+x+'³)';
        add('G06',name,lead+`甲與乙的${name}之比為何？`,value,[rev,ratio(a,b),ratio(b,a)],basis,
          `甲、乙的軌道半徑比為 ${flip?ratio(b,a):ratio(a,b)}。${p>0?'依原順序':'先倒轉比值'}，得${name}比 ${calc(l)}：${calc(h)} = ${value}。`,pic,
          v=>v===rev?'甲與乙的順序顛倒了':'軌道半徑比不能直接當成所求的物理量比');
      }
    }
    for(const m of [1,2,3,4])for(const s of [-1,1])for(const swap of [false,true]){
      const x=180+s*102,a=swap?4:3,b=7-a;
      const diagram=fig(`甲在 P 的${s>0?'右':'左'}方，乙在正上方，對 P 的引力分別為 ${a*m} N、${b*m} N。`,
        line(180,158,x,158)+line(180,158,180,56)+line(180+14*s,158,180+14*s,144)+line(180+14*s,144,180,144)+circle(180,158,6)+circle(x,158,6,blue)+circle(180,56,6,blue)+
        text(x,185,'甲')+text(180,185,'P')+text(180,34,'乙')+text((x+180)/2,146,a*m+' N')+text(180-36*s,103,b*m+' N'));
      add('G07','rightAngle','圖中標示甲、乙對 P 的萬有引力大小。兩力的合力大小為何？',5*m+' N',
        [7*m+' N',m+' N',4*m+' N'],'兩個引力分別指向甲與乙。兩力互相垂直，合力大小可用畢氏定理求得。',
        `兩力大小為 ${a*m} N 和 ${b*m} N，合力大小為 √(${a*m}² + ${b*m}²) = ${5*m} N。`,diagram,'只有同一直線上的兩力才能直接把大小相加或相減');
    }
    for(const k of [2,3])for(const m of [1,2,3,5,6,8,10,12])for(const flip of [false,true]){
      const u=42+276*(flip?k:1)/(1+k),N=flip?318:42,D=360-N;
      const L=flip?'右':'左',R=flip?'左':'右';
      let body=line(42,100,318,100,'4 4');
      for(const [x,l,w] of [[N,'甲','M'],[D,'乙',coef(m)+'M'],[u,'P','m']])
        body+=line(x,110,x,174,'4 4')+circle(x,100,6,l==='P'?gold:blue)+text(x,80,l)+text(x,47,w);
      body+=dim(42,u,174,flip?k+'r':'r')+dim(u,318,174,flip?'r':k+'r');
      const pic=fig(`P 左邊是${flip?'乙':'甲'}，右邊是${flip?'甲':'乙'}。甲、乙質量為 M、${coef(m)}M，距 P 分別為 r、${k}r。`,body);
      const sum=frac(k*k+m,k*k,'F'),diff=frac(Math.abs(k*k-m),k*k,'F'),dir=m>k*k?R:L;
      add('G07',dir,'三質點共線。甲對 P 的引力大小為 F，甲、乙對 P 的合引力為何？',diff+'，向'+dir,
        [sum,diff].flatMap(t=>[t+'，向左',t+'，向右']),inverse,
        `甲向${L}拉 P。乙向${R}拉 P，大小為 (${m} ÷ ${k}²) × F = ${frac(m,k*k,'F')}。兩力反向，較大的力減去較小的力，得${m>k*k?frac(m,k*k,'F')+' − F':'F − '+frac(m,k*k,'F')} = ${diff}，方向朝引力較大的${m>k*k?'乙':'甲'}。`,
        pic,v=>v.startsWith(sum+'，')?'兩個引力方向相反，不能把大小直接相加':'合力朝引力較大的一側，須同時考慮質量與距離');
    }

    for(const k of [2,3,4,5])for(const flip of [false,true])for(const unit of [1,2,3]){
      const a=flip?k:1,b=flip?1:k;
      let body=line(32,112,328,112)+circle(32,112,9,blue)+circle(328,112,9,blue);
      body+=text(32,81,coef(a*a)+'M')+text(328,81,coef(b*b)+'M')+dim(32,328,185,(k+1)*unit+' m');
      for(let j=1;j<=k;j++)body+=circle(32+296*j/(k+1),112,4,ink);
      const pic=fig(`左右質點質量為${coef(a*a)}M、${coef(b*b)}M，相距${(k+1)*unit} m，線段分為${k+1}等分。`,body);
      for(const left of [true,false]){
        const side=left?'左':'右',t=left?a:b;
        add('G08',side,`兩質點連線上以白點等分。若在兩者之間放入一個小質點，使其受到的合引力為零，應距${side}側質點多遠？`,t*unit+' m',
          [unit,k*unit,(k+1)*unit/2,(k+1)*unit].map(x=>x+' m'),
          '合引力為零時，兩個引力大小相等、方向相反。由平方反比可知，兩段距離比等於兩側質量比的平方根。',
          `左距：右距 = √${a*a}：√${b*b} = ${a}：${b}。全長${(k+1)*unit} m 分成${k+1}份，每份${unit} m。從${side}側量${t}份，距離為 ${t} × ${unit} = ${t*unit} m。`,
          pic,x=>x===(k+1)*unit/2+' m'?'只有兩質量相等時，合引力才會在中點為零':'平衡位置靠近質量較小的一側，請確認從哪一端量起');
      }
    }
    for(const a of [1,2,3,4,5])for(const b of [1,2,3,4])for(const k of [2,3,4]){
      const surface=b===1;
      const stem=surface?`球對稱行星的質量是地球的${a}倍，半徑是地球的${k}倍。忽略兩者自轉，該行星表面的重力加速度是地球表面的幾倍？`:
        `${a===1?"甲的質量不變":"甲的質量變為原來的"+a+"倍"}，乙的質量變為原來的${b}倍，兩質點間的距離變為原來的${k}倍。萬有引力大小變為原來的幾倍？`;
      const v=a*b;
      add(surface?'B02':'B01',v===k*k?'不變':v>k*k?'增':'減',stem,frac(v,k*k)+' 倍',
        [frac(v,k),frac(k*k,v),String(v),frac(1,k*k),frac(k,v),String(v*k*k)].map(x=>x+' 倍'),surface?field:inverse,
        `${surface?'質量比為 '+a:'質量乘積變為原來的 '+a+' × '+b+' = '+v+' 倍'}，${surface?'半徑':'距離'}平方比為 ${k}² = ${k*k}。相除得 ${v} ÷ ${k*k} = ${frac(v,k*k)}。`,
        null,x=>x===frac(v,k)+' 倍'?'分母要用距離比的平方':x===frac(k*k,v)+' 倍'?'題目問的是新值除以原值，請檢查比值方向':'除了質量改變，還須把距離比的平方放在分母');
    }
    for(const k of [2,3,4,5])for(const reverse of [true,false])for(const flip of [true,false]){
      const pair=v=>flip?ratio(1,v):ratio(v,1);
      const a=k*k,t=k**3;
      const ratios=[k,a,t,k**4].flatMap(n=>[pair(n),flip?ratio(n,1):ratio(1,n)]);
      const unit=reverse?'公轉週期':'軌道半長軸',goal=reverse?'軌道半長軸':'公轉週期';
      add('B03',goal,`甲、乙兩行星繞同一恆星運行，行星質量可忽略。甲、乙的${unit}比為${pair(reverse?t:a)}，${goal}比為何？`,
        pair(reverse?a:t),[pair(reverse?t:a),pair(k),flip?ratio(reverse?a:t,1):ratio(1,reverse?a:t),...ratios],kepler,
        `${flip?'乙':'甲'}的${unit}較大。${reverse?'較長週期除以較短週期，先平方再開立方根，∛('+t+'²) = '+a:'較長的半長軸除以較短的半長軸，先取三次方再開平方根，√('+a+'³) = '+t}。${goal}也以${flip?'乙':'甲'}較大。`,
        null,'半長軸愈大，週期愈長。兩者的比值要依平方與三次方的關係換算');
      const r=pair(a),v=flip?ratio(k,1):ratio(1,k);
      add('B04',reverse?'半徑':'速率',`兩衛星僅受同一行星引力，做等速率圓周運動。甲、乙的${reverse?'速率':'軌道半徑'}比為${reverse?v:r}，${reverse?'軌道半徑':'速率'}比為何？`,
        reverse?r:v,[pair(k),flip?ratio(a,1):ratio(1,a),reverse?v:r],
        '由萬有引力提供向心力可得 v² = GM/r，速率平方與軌道半徑成反比。',
        `${flip?'乙':'甲'}的軌道半徑較大，速率較小。${reverse?'將速率比倒轉再平方，軌道半徑比為 '+r:'半徑比為 '+r+'，將比值倒轉再開平方根，得 '+v}。`,
        null,'先將比值倒轉，再依所求物理量決定要平方或開平方根');
    }
    return pools;
  }
  return {labels,groups,sections,build,calculation:keys.slice(2),tools:{builder,ink,blue,gold,water,gray,text,circle,line,dim,ellipse,fig,frac,ratio,coef}};
})();



