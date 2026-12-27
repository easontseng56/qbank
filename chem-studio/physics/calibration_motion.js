// 章節選單只列概念子項目。每個子項目用不同 mode 輪替出題，參數變體共用 mode。
window.CalibrationMotion=(()=>{
  const {builder,ink,blue,gold,water,gray,text,circle,line,dim,ellipse,fig,frac,ratio,coef}=window.CalibrationPhysics.tools;
  const {PI,sin,cos,atan2}=Math;
  function unit(title,groups,generate){
    const labels={},sections=groups.map(([name,items])=>[name,Object.entries(items).map(([id,label])=>{
      labels['ph'+id]=label;
      return 'ph'+id;
    })]);
    function build(){
      const {add,pools}=builder(labels);
      // 以同一單位建立數值選項。錯誤值優先採用該題常見的錯誤代入。
      function number(id,mode,q,value,u,other,basis,steps,pic,tip){
        const fmt=n=>Number(n.toFixed(5))+' '+u;
        add(id,mode,q,fmt(value),[...other,value*2,value/2,value*4].map(fmt),basis,steps,pic,tip);
      }
      generate(add,number);
      return pools;
    }
    return [title,{labels,sections,calculation:Object.keys(labels),build}];
  }
  const path=(d,color=ink,width=2,fill='none')=>`<path d="${d}" stroke="${color}" stroke-width="${width}" fill="${fill}"/>`;
  function arrow(x,y,u,v,color=ink){
    const t=atan2(v-y,u-x),a=8*cos(t),b=8*sin(t);
    return path(`M${x} ${y}L${u} ${v}M${u-a+b*.55} ${v-b-a*.55}L${u} ${v}L${u-a-b*.55} ${v-b+a*.55}`,color,2.6);
  }
  const dir=s=>s>0?'向右':'向左';
  const change=s=>s>0?'增加':'減少';
  const pair=(a,b)=>a+'、'+b;
  const directions=['向右','向右下','向下','向左下','向左','向左上','向上','向右上'];
  const spin=s=>s>0?'順時針':'逆時針';
  const eq='等速率圓周運動中，速度沿軌道切線，向心加速度與合力都指向圓心。';
  const force='做等速率圓周運動時，向心力是指向圓心的合力，大小等於質量乘以速率平方再除以半徑。';
  const restoring='簡諧運動的加速度與位移方向相反，大小與位移量值成正比。';
  const pend='理想單擺在小角度擺動時，週期與擺長的平方根成正比，與重力加速度的平方根成反比，與擺錘質量無關。';
  const spring='理想彈簧振子的週期與質量的平方根成正比，與彈力常數的平方根成反比，與振幅無關。';
  const ratios=k=>['1：1',ratio(k,1),ratio(1,k),ratio(k*k,1),ratio(1,k*k)];
  const rate='頻率是每秒轉動的圈數，週期是頻率的倒數。每一圈對應 2π 弧度。';
  // 螢幕的 y 軸向下，因此正角表示順時針。
  const xy=(x,y,r,t)=>[x+r*cos(t),y+r*sin(t)];
  function arc(x,y,r,t,s){
    const [a,b]=xy(x,y,r,t-.34*s),[u,v]=xy(x,y,r,t+.34*s);
    return path(`M${a} ${b} A${r} ${r} 0 0 ${s>0?1:0} ${u} ${v}`,ink,3)+arrow(...xy(x,y,r,t+.18*s),u,v);
  }

  function circular(add,number){
    for(let j=0;j<8;j++)for(const s of [-1,1]){
      const t=j*PI/4,[x,y]=xy(180,115,78,t),[u,v]=xy(180,115,99,t);
      const vel=directions[(j+2*s+8)%8],acc=directions[(j+4)%8];
      const options=directions.filter((_,i)=>i%2===j%2);
      const pic=fig(`P 在圓心的${directions[j].slice(1)}方，小球${spin(s)}轉動。`,
        circle(180,115,78,'none',blue)+arc(180,115,78,t+PI,s)+line(180,115,x,y,'4 4')+
        circle(180,115,3,ink)+text(180+(j===7?-18:18),104,'O')+circle(x,y,6)+text(u,v+5,'P'),{kind:'circle',t,s});
      const step=`依${spin(s)}方向，P 點的切線速度${vel}。從 P 指向 O 的方向為${acc}。`;
      add('Cdir','vectors','小球做等速率圓周運動。通過 P 點時，速度與加速度的方向依序為何？',pair(vel,acc),
        [pair(vel,directions[j]),pair(acc,vel),pair(directions[(j-2*s+8)%8],acc)],eq,step,pic,
        x=>x.startsWith(vel)?'加速度朝向圓心，並非朝外':'先依轉向判斷切線速度，再找向心方向',false);
      add('Cdir','release','俯視光滑水平桌面。小球通過 P 點時細繩突然斷裂，此後小球沿哪個方向運動？',
        vel,options,'細繩斷裂後，重力與桌面的正向力互相抵銷，合力為零。',step+'小球會保持繩斷瞬間的速度做等速度直線運動。',pic,
        x=>x===acc?'這是繩斷前的向心加速度方向':'斷繩時沒有額外衝量，速度方向不會突變',false);
    }
    for(const f of [2,3,4,5,6])for(const sec of [5,10,15]){
      const stem=`轉輪以固定角速度在 ${sec} s 內轉了 ${f*sec} 圈，`;
      const steps=`頻率為 ${f*sec} ÷ ${sec} = ${f} Hz。`;
      add('Crate','period',stem+'週期為何？',frac(1,f)+' s',[f+' s',frac(1,f*sec)+' s',frac(1,2*f)+' s'],rate,
        steps+`每轉一圈需 ${frac(1,f)} s。`,null,'週期是總時間除以圈數');
      const rad=n=>coef(n)+'π rad/s';
      add('Crate','omega',stem+'角速度大小為何？',rad(2*f),[f+' rad/s',rad(f),rad(f*sec*2)],rate,steps+`每秒轉過 2π × ${f} = ${2*f}π 弧度。`,null,'每圈為 2π 弧度，還要除以總時間');
      const r=sec/5;
      number('Crate','linear',`小球以角速度 ${f} rad/s 繞半徑 ${r} m 的圓周運動，速率為何？`,f*r,'m/s',
        [f*f*r,2*f*r,f+r],'切線速率為角速度大小乘以半徑。',`v = ${f} × ${r} = ${f*r} m/s。`,null,'角速度已用 rad/s 表示，不必再乘以 2π');
    }
    for(const rpm of [30,60,90,120,150,180,240,300]){
      const f=rpm/60;
      const omega=n=>coef(n)+'π rad/s';
      add('Crate','rpm',`馬達以每分鐘 ${rpm} 轉的固定轉速運轉，角速度大小為何？`,omega(2*f),
        [f+' rad/s',omega(2*rpm),omega(f)],rate,
        `每秒轉 ${rpm} ÷ 60 = ${f} 圈，因此角速度大小為 2π × ${f} = ${omega(2*f)}。`,null,
        x=>x===omega(2*rpm)?'須先把每分鐘的轉數換算成每秒的轉數':'頻率還要乘上每圈的弧度數 2π');
    }
    for(const k of [2,3,4])for(const flip of [false,true]){
      const [i,o]=flip?['乙','甲']:['甲','乙'];
      const pic=fig(`同一轉盤上，${i}、${o}距軸分別為 r、${k}r。`,
        circle(180,110,98,water,blue)+arc(180,110,98,-PI/2,1)+circle(180,110,4,ink)+text(180,96,'O')+
        [ [180-84/k,i,150,'r'],[264,o,173,k+'r'] ].map(([x,n,y,l])=>
          circle(x,110,5)+text(x,94,n)+line(x,118,x,y,'4 4')+dim(Math.min(180,x),Math.max(180,x),y,l)).join('')+line(180,116,180,173,'4 4'));
      for(const name of ['角速度大小','週期','切線速率','向心加速度大小']){
        const same=['角速度大小','週期'].includes(name);
        const value=same?'1：1':flip?ratio(k,1):ratio(1,k);
        const law=same?'固定於同一剛性轉盤上的兩點，在同一時間內轉過相同的角度，週期也相同。':
          name==='切線速率'?'角速度相同時，切線速率與半徑成正比。':'向心加速度大小等於角速度平方乘以半徑。兩點角速度相同。';
        add('Cdisc',name,`甲、乙固定在同一水平轉盤上，轉盤以固定角速度轉動。甲、乙的${name}比為何？`,value,
          ['1：1',ratio(k,1),ratio(1,k),flip?ratio(k*k,1):ratio(1,k*k)],law,
          `${o}到轉軸的距離是${i}的${k}倍。`+(same?'兩點同時轉完一圈，所求比值與半徑無關。':`${o}的${name}是${i}的${k}倍，依甲、乙順序得${value}。`),pic,
          same?'半徑不同會影響走過的弧長，兩點仍同步轉動':'同一轉盤上相同的是角速度，切線速率隨半徑改變',!same);
      }
      // 皮帶的上下兩段為兩圓的公外切線。
      const a=flip?66:66/k,b=flip?66/k:66,d=180,nx=(a-b)/d,ny=Math.sqrt(1-nx*nx);
      let belt='';
      for(const s of [-1,1])belt+=line(90+a*nx,113+s*a*ny,270+b*nx,113+s*b*ny);
      for(const [x,r,n] of [[90,a,'甲'],[270,b,'乙']])
        belt+=circle(x,113,r,water,blue)+circle(x,113,3,ink)+line(x,113,x+r,113)+text(x,22,n)+text(x,205,r===66?k+'r':'r');
      const wheels=fig(`開口皮帶連接甲、乙輪，半徑分別為${flip?k:''}r、${flip?'':k}r。`,belt);
      for(const period of [false,true]){
        const name=period?'週期':'角速度大小',value=period===flip?ratio(k,1):ratio(1,k);
        add('Cdisc','belt'+name,`兩輪由不打滑的皮帶帶動，穩定轉動。甲、乙兩輪的${name}比為何？`,value,ratios(k),
          '皮帶不打滑，因此兩輪邊緣的切線速率相等。',`${o}輪半徑是${i}輪的${k}倍，轉一圈的路程是${k}倍，所以週期是${k}倍，角速度大小是小輪的 1/${k}。`,wheels,
          '兩輪邊緣速率相同，半徑較大的輪子轉一圈需要較久');
      }
    }
    for(const k of [2,3,4,5])for(const m of [1,2,3]){
      const v=m+1;
      for(const time of [true,false]){
        const mult=time?ratio(1,k*k):ratio(k*k,1);
        const word=time?'週期':'速率';
        add('Cforce',word,`質量為 ${m} kg 的小球做等速率圓周運動。保持半徑不變，將${word}調為原來的${k}倍，調整後與調整前的向心力大小比為何？`,
          mult,[ratio(1,k),ratio(k,1),time?ratio(k*k,1):ratio(1,k*k)],force,
          `質量 ${m} kg 和半徑均不變。`+(time?`週期變為${k}倍，同一圈所需時間變長，速率變為原來的 1/${k}，向心力為原來的 1/${k*k}。`:`速率變為${k}倍，向心力變為 ${k}² = ${k*k} 倍。`),null,
          '固定半徑時，速率與週期成反比，向心力大小與速率平方成正比');
      }
      number('Cforce','cabin',`半徑 ${k*k*10} m 的太空艙以固定角速度旋轉。忽略其他引力，艙壁使人產生 ${v*v/10} m/s² 的向心加速度，艙壁的切線速率為何？`,
        k*v,'m/s',[(k*v)**2,k*k*v,v*v*k],'向心加速度大小為速率平方除以半徑。',
        `速率平方為 ${v*v/10} × ${k*k*10} = ${(v*k)**2} m²/s²，開平方得 ${v*k} m/s。`,null,'半徑乘以向心加速度得到的是速率平方');
    }
    const g='（g = 10 m/s²）';
    for(let j=0;j<8;j++){
      const t=j*PI/4,[x,y]=xy(180,115,76,t);
      const pic=fig(`旋轉太空艙的橫截面，太空人 P 位於艙壁${directions[j].slice(1)}方，轉軸通過 O。`,
        circle(180,115,91,'none',gray)+circle(180,115,84,'none',blue)+circle(180,115,3,ink)+text(180,97,'O')+
        circle(x,y,7)+text(...xy(180,120,54,t),'P'));
      add('Cforce','normal','旋轉太空艙以固定角速度繞 O 轉動，忽略引力。太空人 P 緊貼內壁並隨艙轉動，艙壁施於 P 的正向力指向何方？',
        directions[(j+4)%8],directions.filter((_,i)=>i%2===j%2),'艙壁的正向力垂直於接觸面，提供太空人做圓周運動所需的向心力。',
        `P 在圓心${directions[j].slice(1)}方，沿半徑朝 O 的方向為${directions[(j+4)%8]}。`,pic,'要判斷的是艙壁對人的作用力，人體對艙壁的作用力才是向外的',false);
    }
    for(const m of [2,3,4])for(const k of [2,3])for(const r of [2,3,4]){
      const f=m*k*k;
      add('Cforce','scaling',`甲、乙各做等速率圓周運動，甲的質量、速率及軌道半徑依序為乙的${m}倍、${k}倍及${r}倍。甲所需的向心力是乙的幾倍？`,
        frac(f,r)+' 倍',[frac(m*k,r),frac(k*k,r),String(f*r),frac(m,k*r),String(f)].map(x=>x+' 倍'),force,
        `質量比為 ${m}：1，速率平方比為 ${k*k}：1，半徑比為 ${r}：1。甲所需的向心力為乙的 ${m} × ${k}² ÷ ${r} = ${frac(f,r)} 倍。`,null,
        x=>x===frac(m*k,r)+' 倍'?'速率比須先平方':'檢查質量比是否乘入，以及半徑比是否放在分母');
    }
    for(const r of [1,2,4])for(const m of [1,2,4])for(const v of [2,4,6]){
      const M=m*v*v/(10*r),F=10*M,x=105+49*r;
      const base='光滑水平桌面上的小球做等速率圓周運動，輕繩穿過光滑小孔，懸掛的砝碼靜止。'+g;
      for(const askSpeed of [true,false]){
        const label=askSpeed?M+' kg':'未知質量',top=askSpeed?m+' kg':m+' kg，'+v+' m/s';
        const pic=fig(`桌上小球${top}，半徑 ${r} m，懸掛砝碼${label}。`,
          line(25,97,99,97)+line(111,97,335,97)+path(`M105 151V91Q105 85 111 85H${x}`)+circle(x,85,11,gold)+
          text(Math.min(x+12,286),27,top)+dim(105,x,61,r+' m')+path('M82 151H128V189H82Z',blue,2,water)+text(105,212,label));
        const law='砝碼靜止，繩張力等於砝碼的重量。桌面上小球的向心力由同一條繩的張力提供。';
        if(askSpeed)number('Cforce','tether',base+'小球的速率為何？',v,'m/s',[v*v,F,F*r],law,
          `張力為 ${M} × 10 = ${F} N。速率平方為 ${F} × ${r} ÷ ${m} = ${v*v} m²/s²，故速率為 ${v} m/s。`,pic,'先由砝碼求張力，再用小球的質量求速率');
        else number('Cforce','tether',base+'砝碼的質量為何？',M,'kg',[F,m*v/(10*r),M*r*r],law,
          `所需張力為 ${m} × ${v}² ÷ ${r} = ${F} N。砝碼質量為 ${F} ÷ 10 = ${M} kg。`,pic,'繩張力的單位是牛頓，還要除以重力加速度才能求得質量');
      }
    }
    for(const [angle,h,w] of [[37,4,3],[53,3,4]]){
      const trig=`（sin ${angle}° ≈ 0.${w*2}，cos ${angle}° ≈ 0.${h*2}，g = 10 m/s²）`;
      for(const factor of [1,2,3]){
        const m=h*factor/2,Y=24+32*h,X=161+32*w;
        const pic=fig(`錐動擺的繩與鉛垂線夾角為 ${angle}°，擺錘質量 ${m} kg。`,
          line(100,24,222,24)+line(161,24,161,Y,'5 4')+ellipse(161,Y,32*w,20)+line(161,Y,X,Y,'4 3')+
          path(`M161 24L${X} ${Y}`)+circle(161,24,4,ink)+circle(X,Y,8)+
          path(`M161 63 A39 39 0 0 0 ${161+39*w/5} ${24+39*h/5}`,gold)+text(186,89,angle+'°')+text(X,Y+44,m+' kg'));
        const T=25*factor,F=5*w*factor;
        for(const tension of [true,false]){
          const target=tension?'繩張力':'向心力';
          number('Ccone',target,`圖中為錐動擺，擺錘做水平等速率圓周運動。${target}大小約為多少？${trig}`,
            tension?T:F,'N',[tension?F:T,m*10,m*10*h/5,m*10*w/5],
            '繩張力的鉛直分力平衡重力，水平分力提供向心力。',
            `重力為 ${10*m} N，張力為 ${10*m} ÷ 0.${2*h} = ${T} N。`+(tension?'':`水平分力為 ${T} × 0.${2*w} = ${F} N。`),pic,
            '夾角從鉛垂線量起，鉛直分力用餘弦，水平分力用正弦');
        }
        if(factor===1)for(const larger of [false,true]){
          const to=larger?angle+10:angle-10;
          const trend=larger?'增加':'減少',opposite=larger?'減少':'增加';
          add('Ccone','angle',`同一錐動擺保持繩長不變，從圖示狀態調整至繩與鉛垂線夾角為 ${to}° 的另一穩定狀態。繩張力與運動週期依序如何改變？`,
            pair(trend,opposite),['增加','減少'].flatMap(a=>['增加','減少'].map(b=>pair(a,b))),
            '張力的鉛直分力等於重力。錐動擺的週期平方與懸點到軌道平面的鉛直距離成正比。',
            `夾角由 ${angle}° 變為 ${to}°，餘弦值${opposite}。重力不變，張力須${trend}。鉛直距離為繩長乘以夾角的餘弦值，因此週期${opposite}。`,pic,
            '繩長固定時，繩與鉛垂線的夾角愈大，張力愈大，但懸點至軌道平面的距離愈小',false);
        }
        const R=10*w*h*factor**2,speed=10*w*factor;
        const x=178,y=116,dx=22*h,dy=22*w;
        const bank=fig(`彎道橫截面向右升高，傾角 ${angle}°，轉彎半徑 ${R} m。`,
          line(x-dx,y+dy,x+dx+10,y+dy,'5 4')+path(`M${x-dx} ${y+dy}L${x+dx} ${y-dy}`,blue,4)+
          circle(x-2*w,y-2*h,10)+text(x-dx+63,y+dy-10,angle+'°')+text(88,36,'R = '+R+' m')+text(72,92,'內側')+text(302,58,'外側'));
        number('Cbend','bank','汽車在圖示傾斜彎道上轉彎，不需摩擦力即可維持等速率圓周運動。車速約為多少？'+trig,
          speed,'m/s',[10*h*factor,speed**2,10*factor],'正向力的鉛直分力平衡重力，水平分力提供向心力。兩式相除得速率平方等於轉彎半徑乘以 g 與傾角的正切值。',
          `速率平方為 ${R} × 10 × ${w} ÷ ${h} = ${speed**2} m²/s²，開平方得 ${speed} m/s。`,bank,'要用水平分力與鉛直分力的比值，最後再開平方');
      }
      if(angle===37)for(const s of [-1,1]){
        const r=95,c=180-s*r;
        const plan=fig(`水平彎道俯視圖，車在圓心 O 的${s>0?'右':'左'}方，車頭朝上。`,
          [r-28,r+28].map(R=>path(`M${c+s*R*.5} ${115-R*.866} A${R} ${R} 0 0 ${s>0?1:0} ${c+s*R*.5} ${115+R*.866}`,blue)).join('')+
          line(c,115,180,115,'5 4')+circle(c,115,4,ink)+text(c,98,'O')+path('M166 92H194V138H166Z',ink,2,water)+arrow(180,123,180,99,gold)+text(180,69,'車頭'));
        add('Cbend','friction','汽車在水平彎道上做等速率圓周運動，輪胎沒有打滑。忽略空氣阻力，路面對輪胎的合靜摩擦力指向何方？',dir(-s),
          ['向左','向右','向上','向下'],'重力與正向力互相抵銷。水平面上由靜摩擦力提供向心力。',
          `俯視圖中圓心 O 在車的${s>0?'左':'右'}側，合靜摩擦力${dir(-s)}，與速度垂直。`,plan,'靜摩擦力阻止相對滑動，並不一定與車速方向相反',false);
      }
    }
    for(const mu of [2,4,5,8])for(const n of [2,3,4,5]){
      const r=n*n*mu;
      number('Cbend','limit',`汽車在半徑 ${r} m 的水平彎道上做等速率圓周運動，輪胎與路面的靜摩擦係數為 0.${mu}。忽略空氣阻力，不打滑的最大速率為何？${g}`,
        n*mu,'m/s',[r,n*n*mu*mu,n],'臨界狀態下，所需向心力等於最大靜摩擦力。兩邊約去車的質量。',
        `最大速率的平方為 0.${mu} × 10 × ${r} = ${r*mu} m²/s²，故最大速率為 ${n*mu} m/s。`,null,'最大靜摩擦力限制的是向心力，求車速要開平方');
    }
  }
  const signs=['向右','向左'].flatMap(a=>['向右','向左'].map(b=>pair(a,b)));
  const motion=['向右','向左'].flatMap(a=>['增加','減少'].map(b=>pair(a,b)));
  function waveGraphs(add){
    // 四分之一週期為一格。速度超前位移一格，加速度與位移反相。
    const starts=['由零上升','由正向極值下降','由零下降','由負向極值上升'];
    const names=['甲','乙','丙','丁'];
    for(const T of [4,8,12,16])for(let phase=0;phase<4;phase++){
      const A=[3,5,6,8][T/4-1],dt=T/4;
      for(const shift of [1,2]){
        const symbol=shift===1?'v':'a',quantity=shift===1?'速度':'加速度';
        const order=[0,1,2,3].map(j=>(j*(T%8?3:1)+T/4+2*phase+shift)%4);
        const result=(phase+shift)%4,key=names[order.indexOf(result)];
        let body='';
        for(let j=0;j<=4;j++){
          const x=68+j*64;
          body+=line(x,23,x,224,j?'3 4':'')+text(x,16,j*dt,14);
        }
        body+=text(28,16,'t (s)',14)+text(28,45,'x (cm)',14);
        for(const [i,p] of [phase,...order].entries()){
          const y=42+i*41;
          body+=line(68,y,329,y);
          if(i)body+=text(29,y+5,names[i-1]+'  '+symbol,16);
          else body+=text(54,32,A,13)+text(52,62,'−'+A,13);
          const d=Array.from({length:97},(_,j)=>(j?'L':'M')+(68+j*256/96).toFixed(2)+' '+(y-15*sin(2*PI*j/96+p*PI/2)).toFixed(2)).join('');
          body+=path(d,i?blue:gold,2.5);
        }
        const pic=fig(`共用時間刻度，每格 ${dt} s。位移振幅 ${A} cm，${starts[phase]}。`+order.map((p,i)=>names[i]+starts[p]).join('，')+'。',body,{kind:'wave',T,A,phase:phase*PI/2,shift,key});
        const basis=shift===1?'速度是位移對時間關係圖的切線斜率。通過平衡位置時速率最大，到達端點時速度為零。':'簡諧運動滿足 a = −ω²x，加速度與位移反相。';
        const reason=shift===1?['起初位移為零且增加，速度為正的最大值','起初位於正向端點，速度為零，隨後變負','起初位移為零且減少，速度為負且速率最大','起初位於負向端點，速度為零，隨後變正'][phase]:`位移${starts[phase]}，所以加速度${starts[result]}`;
        const step=`${reason}。在 t = ${dt} s 時，${quantity}為${['零','正的最大值','零','負的最小值'][(result+1)%4]}，符合圖${key}。`;
        add('Swave','graph'+symbol,`第一列為簡諧運動的位移－時間圖。下方哪一圖表示同一段時間的${quantity}變化？`,key,names,basis,step,pic,
          x=>`圖${x}${starts[order[names.indexOf(x)]]}，但${quantity}應${starts[result]}`,false);
      }
    }
    for(const A of [3,5,8])for(const k of [1,2,3,4])for(const fn of ['sin','cos']){
      const period=frac(2,k),w=coef(k)+'π';
      add('Swave','equation',`簡諧運動的位移為 x = ${A} ${fn}(${w}t)，x 以公分、t 以秒為單位。振幅與週期依序為何？`,
        pair(A+' cm',period+' s'),[pair(2*A+' cm',period+' s'),pair(A+' cm',frac(1,k)+' s'),pair(A+' cm',frac(4,k)+' s')],
        '振幅是正弦或餘弦函數前係數的絕對值。相位增加 2π 時，物體完成一次振動。',
        `振幅為 ${A} cm，角頻率為 ${w} rad/s，週期為 2π ÷ (${w}) = ${period} s。`,null,
        x=>x.startsWith(2*A+' ')?'兩端點的距離是振幅的兩倍':'一個週期對應的相位變化為 2π');
    }
  }
  function harmonic(add,number){
    waveGraphs(add);
    // 一個刻度是四分之一週期。觀察點位於兩刻度中間，避開速度或加速度為零的瞬間。
    for(const k of [1,2,3])for(const s of [-1,1])for(const A of [4,6,8]){
      const T=4*k,H=A*8;
      let graph=text(58,21,'位移 x（cm）',15)+text(291,219,'時間 t（s）',15);
      for(let i=0;i<=8;i++){
        const x=43+i*35;
        graph+=line(x,40,x,177,'3 6')+text(x,195,k*i+'',14);
      }
      for(const sign of [-1,1])graph+=line(43,109+sign*H,323,109+sign*H,'4 4')+text(23,114+sign*H,(sign>0?'−':'')+A,15);
      graph+=arrow(43,177,43,31)+arrow(43,109,343,109)+path(Array.from({length:201},(_,i)=>
        (i?'L':'M')+(43+i*1.4).toFixed(1)+' '+(109-s*H*sin(i*PI/50)).toFixed(1)).join(''),blue,3);
      const alt=`曲線從零開始，先往${s>0?'正':'負'}方向。極值為正負 ${A} cm，前兩個極值在 ${k} s、${3*k} s。`;
      const pic=fig(alt,graph,{kind:'wave',T,A,phase:s>0?0:PI,cycles:2});
      const read=`相鄰兩個波峰相隔 ${T} s，振幅為 ${A} cm。`;
      number('Swave','distance','物體做簡諧運動。由圖中起始時刻算起，物體在前兩個完整週期內通過的總路程是多少？',8*A,'cm',
        [0,2*A,4*A],'每一週期走過四倍振幅。位移圖的斜率是物體的速度，端點斜率為零，通過平衡位置時速率最大。',read+`兩週期共走 2 × 4 × ${A} = ${8*A} cm。`,pic,'回到原位時位移為零，路程仍須累加');
      add('Swave','frequency','物體的簡諧運動如圖，振動頻率為何？',frac(1,T)+' Hz',[T+' Hz',frac(1,2*k)+' Hz',frac(1,8*k)+' Hz'],
        '振動頻率是週期的倒數。',read+`所以頻率為 1 ÷ ${T} = ${frac(1,T)} Hz。`,pic,'從波峰到相鄰波谷只有半個週期');
      for(let j=0;j<4;j++){
        const t=(j+.5)*k,phase=2*PI*t/T,x=43+35*t/k,y=109-s*H*sin(phase);
        const dx=Math.sign(s*sin(phase)),v=Math.sign(s*cos(phase)),a=-dx;
        const marked=fig(alt+`P 在 ${t} s。`,graph+line(x,y,x,109,'4 4')+circle(x,y,5)+text(x+15,y-16*dx+4,'P'),{kind:'wave',T,A,phase:s>0?0:PI,cycles:t/T});
        const step=`P 處曲線斜率為${v>0?'正':'負'}，速度${dir(v)}。位移為${dx>0?'正':'負'}，加速度${dir(a)}。`;
        add('Swave','sign','物體做簡諧運動，以向右為正方向。圖中 P 點所對應的時刻，物體的速度與加速度方向依序為何？',pair(dir(v),dir(a)),signs,
          '位移對時間的曲線斜率代表速度。'+restoring,step,marked,
          o=>o.startsWith(dir(v))?'加速度與位移反向，不能只看斜率':'速度方向看曲線斜率的正負，不看位移的正負',false);
        add('Swave','trend','物體做簡諧運動，以向右為正方向。在 P 點所對應的時刻，回復力方向與速率變化依序為何？',
          pair(dir(a),change(v*a)),motion,'回復力指向平衡位置。速度與加速度同向時速率增加，反向時速率減少。',
          step+`因此回復力${dir(a)}，速率${change(v*a)}。`,marked,'曲線向上不一定表示速率增加，還要判斷物體是否正在靠近平衡位置',false);
      }
    }

    // 由極值或半振幅起振。時間使用半週期的整數分割，避免從圖估讀。
    for(const A of [4,6,8])for(const k of [1,2,3])for(const sign of [-1,1])for(const half of [false,true]){
      const T=k*4,N=half?6:8,initial=half?PI/6:PI/2;
      const value=j=>sign*A*sin(initial+PI*j/2);
      const X=j=>46+276*j/N,Y=j=>107-6.5*value(j);
      let graph=text(60,21,'位移 x（cm）',15)+text(292,219,'時間 t（s）',15);
      for(let j=0;j<=N;j++)graph+=line(X(j),38,X(j),175,'3 6')+text(X(j),194,k*j,14);
      for(const t of (half?[-1,-.5,.5,1]:[-1,1])){
        const y=107-6.5*t*A;
        graph+=line(46,y,322,y,'4 4')+text(24,y+5,String(t*A).replace('-','−'),14);
      }
      graph+=arrow(46,176,46,29)+arrow(46,107,344,107)+path(Array.from({length:N*36+1},(_,i)=>
        (i?'L':'M')+X(i/36).toFixed(1)+' '+Y(i/36).toFixed(1)).join(''),blue,3);
      const alt=`振幅 ${A} cm，起始位移 ${Math.round(value(0))} cm，週期 ${T} s。`;
      const mark=(j,label)=>{
        const onAxis=Math.abs(value(j))<1e-6;
        const dx=j===0?16:onAxis?14:0;
        const dy=onAxis?Math.sign(value(j+1))*17:(j===0&&half?-1:1)*Math.sign(value(j))*-17;
        return circle(X(j),Y(j),5)+text(X(j)+dx,Y(j)+dy+5,label).replace('<text ', '<text stroke="#1d2123" stroke-width="3" paint-order="stroke" ');
      };
      for(const end of [2,4]){
        const dt=k*end,startX=Math.round(value(0)),endX=Math.round(value(end)),dx=endX-startX;
        const speed=v=>(v<0?'−':'')+frac(Math.abs(v),dt)+' cm/s';
        const pic=fig(alt+`甲在 0 s，乙在 ${dt} s。`,graph+mark(0,'甲')+mark(end,'乙'),{kind:'wave',T,A,phase:initial+(sign<0?PI:0),cycles:dt/T});
        add('Swave','mean',`物體從甲到乙（0 至 ${dt} s）的平均速度為何？`,speed(dx),
          [speed(-dx),speed(4*A),speed(-4*A),speed(A),speed(-A),speed(0)],
          '平均速度是位置變化量除以經過時間，方向由位移的正負決定。',
          `初位置為 ${startX} cm，末位置為 ${endX} cm。平均速度為 [${endX} − (${startX})] ÷ ${dt} = ${speed(dx)}。`.replace(/-/g,'−'),
          pic,'要用末位置減去初位置，不能用總路程代替位移');
      }
      const j=sign>0?1:2,l=half?j+2:j+1;
      const a=Math.abs(value(j)),b=Math.abs(value(l)),key=Math.abs(a-b)<1e-7?'兩者相等':a<b?'甲':'乙';
      const pic=fig(alt+`甲在 ${k*j} s，乙在 ${k*l} s。`,graph+mark(j,'甲')+mark(l,'乙'),{kind:'wave',T,A,phase:initial+(sign<0?PI:0),cycles:l/4,marks:[j,l]});
      add('Swave','compare','比較圖中甲、乙兩時刻，何者的瞬時速率較大？',key,['甲','乙','兩者相等','無法判斷'],
        '同一簡諧運動中，離平衡位置愈近，速率愈大。也可以比較兩處切線斜率的絕對值。',
        key==='兩者相等'?'甲、乙相隔半個週期，位移大小相同，速度方向相反，速率相同。':
          `${key}在平衡位置，速率最大。另一點在端點，瞬時速率為零。`,pic,
        '速率只看速度的大小，位移最大時速率反而為零',false);
    }
    for(const a of [1,2,3])for(const b of [2,3,4])for(const sign of [-1,1]){
      if(a===b)continue;
      const body=path('M38 110H322',blue,3)+line(180,70,180,166,'4 4')+text(180,53,'平衡位置')+
        [[180-sign*a*32,'甲',a],[180+sign*b*32,'乙',b]].map(([x,n,d])=>
          circle(x,110,6)+text(x,92,n)+line(x,119,x,166,'4 4')+dim(Math.min(x,180),Math.max(x,180),166,'')+text((x+180)/2,191,d+' cm')).join('');
      add('Sspring','forceRatio','同一水平彈簧振子分別通過甲、乙時，回復力大小比（甲：乙）為何？',
        ratio(a,b),[ratio(b,a),ratio(a*a,b*b),'1：1'],'依虎克定律，同一振子的回復力大小與位移的絕對值成正比。',
        `甲、乙到平衡位置的距離分別為 ${a} cm、${b} cm，兩力方向相反，大小比為 ${ratio(a,b)}。`,
        fig(`甲、乙在平衡位置兩側，距離分別為 ${a} cm、${b} cm。`,body,{kind:'spring',a,b,sign}),'比較的是力的大小，應取兩點到平衡位置的距離比');
    }
    for(const A of [2,4,6,8])for(const w of [2,3,5,6]){
      const v=A*w;
      for(const acc of [true,false])number('Smax',acc?'inverseA':'inverseW',
        `簡諧運動的振幅為 ${A} cm，最大速率為 ${v} cm/s。${acc?'最大加速度量值':'角頻率'}為何？`,
        acc?v*w:w,acc?'cm/s²':'rad/s',[acc?w:v,acc?v:w*w,v*A,v*v],
        '最大速率等於振幅乘以角頻率。'+(acc?'最大加速度量值等於最大速率乘以角頻率。':''),
        `角頻率為 ${v} ÷ ${A} = ${w} rad/s。`+(acc?`最大加速度量值為 ${v} × ${w} = ${v*w} cm/s²。`:''),null,
        '先用最大速率除以振幅，求出角頻率');
    }
    for(const vertical of [false,true])for(let i=0;i<4;i++){
      const names=['甲','乙','丙','丁'].map((_,j)=>'甲乙丙丁'[(j+i)%4]);
      const body=circle(165,110,70,'none',blue)+circle(165,110,3,ink)+text(181,100,'O')+
        (vertical?arrow(284,196,284,24)+line(165,110,284,110,'4 4')+text(305,116,'0'):
          arrow(67,216,270,216)+line(165,110,165,187,'4 4')+text(194,202,'0'))+
        names.map((n,j)=>circle(...xy(165,110,70,j*PI/2),5)+text(...xy(165,115,90,j*PI/2),n)).join('');
      const horizontal=pair(names[0],names[2]),upright=pair(names[1],names[3]);
      for(const fast of [true,false]){
        const value=vertical===fast?horizontal:upright;
        add('Sproject',fast?'zeroAccel':'turning',`P 做等速率圓周運動。P 通過哪兩點時，${vertical?'鉛直':'水平'}軸上的投影點${fast?'速率最大':'加速度大小最大'}？`,
          value,[horizontal,upright,pair(names[0],names[1]),pair(names[2],names[3])],
          '圓周運動的投影做簡諧運動。在平衡位置速率最大、加速度為零，在端點速率為零、加速度大小最大。',
          `${value}的投影落在${fast?'平衡位置':'兩端點'}，符合題意。`,
          fig(`圓上右、下、左、上依序為${names.join('、')}，投影軸為${vertical?'鉛直':'水平'}方向。`,body,{kind:'project',vertical,names,t:0,s:1}),
          '先把四點投影到指定軸，再分辨平衡位置和端點',false);
      }
    }
    for(const s of [-1,1])for(const v of [-1,1])for(const cm of [2,4,6]){
      const x=190+s*cm*16;
      let body=line(20,45,20,144)+line(20,144,333,144);
      for(let y=50;y<140;y+=10)body+=line(10,y+6,20,y);
      const turns=Array.from({length:19},(_,i)=>`L${30+(x-60)*(i+1)/20} ${123+(i%2?9:-9)}`).join('');
      body+=path(`M20 123H30${turns} L${x-30} 123H${x-21}`,blue)+path(`M${x-21} 103h42v40h-42Z`,blue,2,water)+circle(x,123,4);
      body+=line(190,54,190,182,'4 4')+text(190,35,'平衡位置')+text(190,208,'O')+line(x,148,x,182,'4 4')+dim(Math.min(190,x),Math.max(190,x),182,cm+' cm');
      body+=arrow(x-21*v,81,x+21*v,81,gold)+text(x,68,'v');
      const pic=fig(`木塊位於平衡位置${s>0?'右':'左'}方 ${cm} cm，速度${dir(v)}。`,body,{kind:'spring',cm,s,v});
      const stem='木塊連接理想彈簧，在光滑水平面做簡諧運動。';
      const step=`木塊在 O 的${s>0?'右':'左'}方，回復力與加速度都${dir(-s)}。速度${dir(v)}，`;
      add('Sspring','sense',stem+'此刻加速度的方向與速率的變化依序為何？',pair(dir(-s),change(-s*v)),motion,restoring,
        step+`因此速率${change(-s*v)}。`,pic,o=>o.startsWith(dir(-s))?'速度與加速度同向時速率才增加':'回復力指向平衡位置，不一定與速度反向',false);
      for(const K of [50,100,150]){
        const F=K*cm/100;
        const forceOpts=[F,F*100].flatMap(n=>['向左','向右'].map(d=>n+' N，'+d));
        add('Sspring','hooke',stem+`彈力常數為 ${K} N/m，圖示瞬間的彈力為何？`,F+' N，'+dir(-s),forceOpts,
          '依虎克定律，彈力大小等於彈力常數乘以形變量，方向指向平衡位置。',
          `位移大小為 ${cm} cm，即 ${cm/100} m。彈力大小為 ${K} × ${cm/100} = ${F} N，方向${dir(-s)}。`,{...pic,motion:{...pic.motion,K}},
          o=>o.startsWith(F+' ')?'木塊所受的彈力指向 O':'彈力常數以 N/m 表示，形變量要先換成公尺');
      }
    }

    for(const s of [-1,1])for(const j of [1,3,5,7]){
      const theta=j*PI/4,[x,y]=xy(180,88,68,theta);
      const a=Math.sign(180-x),v=Math.sign(-s*sin(theta));
      const base=circle(180,88,68,'none',blue)+arc(180,88,68,0,s)+text(298,93,spin(s))+
        circle(180,88,3,ink)+text(180,77,'O')+arrow(87,190,275,190)+text(288,196,'x')+line(180,96,180,190,'4 4')+text(180,214,'0');
      const foot=line(x,y,x,190,'4 4')+circle(x,190,5)+text(x,214,'Q');
      const pic=fig(`P 在圓心${directions[j].slice(1)}方，${spin(s)}轉動，Q 是水平投影。`,
        base+foot+line(180,88,x,y)+circle(x,y,5)+text(x-a*20,y+5,'P'),{kind:'project',t:theta,s});
      const law='投影點的速度與加速度，分別是圓周運動的切線速度與向心加速度在水平軸上的分量。';
      const stem='P 做等速率圓周運動，Q 是 P 在水平軸上的正投影。';
      add('Sproject','forward',stem+'此刻 Q 的速度與加速度方向依序為何？',pair(dir(v),dir(a)),signs,law,
        `P 在圓心${directions[j].slice(1)}方，沿${spin(s)}方向運動，切線速度的水平分量${dir(v)}。指向 O 的加速度有${dir(a)}的水平分量。`,pic,
        o=>o.startsWith(dir(v))?'把向心加速度投影到水平軸上，方向應指向原點':'先依旋轉方向畫出切線速度，再判斷它的水平分量',false);
      // 改投影到鉛直軸。螢幕 y 座標增加表示向下。
      const U=x-40,V=y+27;
      const vertical=fig(`P 在圓心${directions[j].slice(1)}方，${spin(s)}轉動，Q 是鉛直投影。`,
        circle(140,115,68,'none',blue)+arc(140,115,68,PI,s)+text(140,23,spin(s))+
        line(140,115,U,V)+circle(140,115,3,ink)+text(140,103,'O')+
        arrow(269,205,269,24)+text(290,32,'y')+line(140,115,269,115,'4 4')+text(287,121,'0')+
        line(U,V,269,V,'4 4')+circle(U,V,5)+text(U,V+(V>115?22:-12),'P')+circle(269,V,5)+text(289,V+5,'Q'),{kind:'project',t:theta,s,vertical:true});
      const up=sign=>sign>0?'向上':'向下';
      const vy=up(s*a),ay=up(Math.sign(V-115));
      add('Sproject','vertical','P 做等速率圓周運動，Q 是 P 在鉛直軸上的正投影。此刻 Q 的速度與加速度方向依序為何？',
        pair(vy,ay),['向上','向下'].flatMap(d=>['向上','向下'].map(e=>pair(d,e))),
        '將切線速度及向心加速度分別投影到鉛直軸上。',
        `P 在圓心${directions[j].slice(1)}方，沿${spin(s)}方向運動，切線速度的鉛直分量${vy}。Q 的加速度指向平衡位置，因此${ay}。`,vertical,
        o=>o.startsWith(vy)?'投影點的加速度指向平衡位置':'取切線速度的鉛直分量，不能取水平分量',false);
      const dots=[1,3,5,7].map(n=>{
        const [u,w]=xy(180,88,68,n*PI/4);
        return circle(u,w,4,ink)+text(u+Math.sign(u-180)*26,w+5,directions[n].slice(1));
      }).join('');
      const inv=fig(`圓上四個斜向位置，轉向為${spin(s)}。Q 在原點${a>0?'左':'右'}方，箭頭${dir(v)}。`,
        base+dots+circle(x,190,5)+text(x,214,'Q')+arrow(x-16*v,174,x+16*v,174,gold),{kind:'project',t:theta,s});
      add('Sproject','inverse',stem+'金色箭頭表示 Q 的速度，此刻 P 在圓心的哪一方？',directions[j].slice(1),[1,3,5,7].map(n=>directions[n].slice(1)),
        law,`Q 位於原點${a>0?'左':'右'}側，P 也在同一側。沿${spin(s)}方向轉動，只有${directions[j].slice(1)}方符合水平速度${dir(v)}。`,inv,
        '位置決定左右半圓，水平速度與轉向共同決定上下半圓',false);
    }

    // 作鉛直簡諧運動的平台。最大向下加速度小於 g，物塊全程貼著平台。
    for(const m of [1,2,3])for(const w of [2,4])for(const A of [0.25,0.5])for(const s of [-1,1]){
      const acc=A*w*w,y=116-s*A*144;
      const platform=fig(`平台位於平衡位置的${s>0?'上':'下'}方 ${A} m，物塊質量 ${m} kg。`,
        line(41,116,222,116,'5 4')+text(276,119,'平衡位置',14)+
        path(`M66 ${y}h133`,blue,5)+path(`M104 ${y-32}h57v30h-57Z`,ink,2,water)+text(132,y-11,m+' kg')+
        line(201,y,221,y)+line(219,116,219,y)+text(266,(116+y)/2+5-s*4,A+' m',15));
      number('Smax','platform',`載有物塊的平台沿鉛直方向做簡諧運動，角頻率為 ${w} rad/s。物塊始終緊貼平台，在圖示${s>0?'最高':'最低'}點所受正向力大小為何？（g = 10 m/s²）`,
        m*(10-s*acc),'N',[10*m,m*(10+s*acc),m*acc,0],
        '端點的瞬時速度為零，加速度指向平衡位置，大小等於振幅乘以角頻率的平方。',
        `加速度向${s>0?'下':'上'}，大小為 ${A} × ${w}² = ${acc} m/s²。依牛頓第二運動定律，正向力為 ${m} × (10 ${s>0?'−':'+'} ${acc}) = ${m*(10-s*acc)} N。`,platform,
        '端點加速度不為零，正向力與重力的合力才是質量乘以加速度');
    }

    // 相位單位為 30°，由右端開始，x = A cos θ。用下一次抵達目標的相位差計時。
    const ticks=[0,2,3,4,6,8,9,10];
    const pos=n=>Math.round(2*cos(n*PI/6));
    const mark=['−A','−A/2','0','A/2','A'];
    for(const T of [6,12,24])for(const start of ticks)for(const end of [-2,-1,0,1,2]){
      const from=pos(start);
      if(from===end)continue;
      const delta=ticks.map(t=>(t-start+12)%12).sort((a,b)=>a-b).find(n=>pos(start+n)===end);
      const t=delta*T/12,sgn=start<6?-1:1,x=180+67*from,y=180+67*end;
      let body=text(180,31,'週期 T = '+T+' s')+path('M46 117H314',blue,3)+text(180,201,'平衡位置在 x = 0',15);
      mark.forEach((l,i)=>body+=line(46+i*67,108,46+i*67,126)+text(46+i*67,152,l));
      body+=circle(x,117,6)+circle(y,117,6,'#1d2123',gold)+text(x,64,'甲')+text(y,64,'乙')+(Math.abs(from)===2?text(180,90,'由靜止釋放',15):arrow(x,83,x+42*sgn,83,gold));
      const pic=fig(`週期 ${T} s，甲在 ${mark[from+2]}，${Math.abs(from)===2?'由靜止釋放':'起初'+dir(sgn)+'運動'}，乙在 ${mark[end+2]}。`,body,{kind:'travel',start,delta,T,from,end});
      const turn=from===0&&sgn*end<0;
      const angle=delta*30;
      const explain=Math.abs(from)===1?
        `由右端點開始計算相位，位移為振幅乘以相位角的餘弦值。甲點${dir(sgn)}運動，起始相位為 ${start*30}°，首次到乙點時相位為 ${start*30+angle}°。`:from!==0?
        `從端點出發，位移與初始位移之比等於轉角的餘弦值。到達乙點時，此比值為 ${end/from}，首次轉過 ${angle}° 即到達。`:
        `由平衡位置先${dir(sgn)}運動。`+(turn?'先到端點再回到平衡位置，已轉過 180°。':'')+
        (Math.abs(end)===1?'由平衡位置到半振幅處，正弦值為 0.5，需轉過 30°。':'從平衡位置到端點需轉過 90°。');
      number('Stime','first',`物體做簡諧運動，${Math.abs(from)===2?'在甲點由靜止釋放':'從甲點開始依箭頭方向運動'}，第一次到達乙點需要多久？`,t,'s',
        [T/4,T/2,T/8,T/6,T/12],'把簡諧運動視為等速率圓周運動的投影，轉過 360° 對應一個週期。',
        explain+`所需時間為 ${T} × ${angle} ÷ 360 = ${t} s。`,pic,
        turn?'先到另一側的端點再折返，不能略過這半個週期':'簡諧運動的速率會改變，不可直接依路程比例分配時間');
    }
    for(const A of [4,6,8,10])for(const n of [1,2,3,5,6,7]){
      const T=2*A,t=n*T/4;
      number('Stime','path',`物體做簡諧運動，振幅 ${A} cm，週期 ${T} s。從右端點出發，經過 ${t} s，通過的總路程是多少？`,
        A*n,'cm',[Math.abs(1-Math.round(cos(n*PI/2)))*A,2*A,4*A,8*A,0],
        '從端點出發，每四分之一週期在平衡位置與端點之間走過一個振幅。',
        `四分之一週期為 ${T/4} s。${t} s 共包含 ${n} 個四分之一週期，路程為 ${n} × ${A} = ${n*A} cm。`,null,'折返後的路程仍要累加，不能只算首末位置之差');
    }
    for(const k of [2,3])for(const scale of [12,16,18])for(const flip of [false,true])for(const mass of [2,3]){
      const lengths=flip?[k*k*scale,scale]:[scale,k*k*scale];
      let body='';
      lengths.forEach((L,j)=>{
        const x=93+167*j,y=24+L*cos(PI/24),u=x+L*sin(PI/24);
        body+=path(`M${x-28} 24h56`,ink,3)+line(x,24,x,24+L,'4 4')+path(`M${x} 24L${u} ${y}`,blue)+
          circle(x,24,3,ink)+circle(u,y,5)+text(x-36,36+L/2,L+' cm',15)+text(u+26,y+7,(j?'':mass)+'m')+text(x,216,j?'乙':'甲');
      });
      const pic=fig(`甲、乙擺長依序為 ${lengths.join('、')} cm，擺錘質量依序為 ${mass}m、m。`,body);
      for(const freq of [true,false]){
        const ask=freq?'頻率':'週期',value=flip!==freq?ratio(k,1):ratio(1,k);
        add('Spend',ask,`甲、乙兩理想單擺在同一地點做小角度擺動。甲、乙的${ask}比為何？`,
          value,[ratio(1,k),ratio(k,1),'1：1',ratio(...lengths)],pend,
          `擺長比為 ${lengths.join('：')} = ${ratio(...lengths)}。開平方根，週期比為 ${flip?ratio(k,1):ratio(1,k)}。`+(freq?`頻率與週期互為倒數，所以頻率比為 ${value}。`:''),
          pic,o=>o==='1：1'?'質量不影響週期，但擺長不同':'先對擺長比開平方根求週期比，頻率比則是其倒數');
      }
    }
    for(const k of [2,3,4])for(const n of [1,2,3]){
      for(const isPend of [true,false]){
        const subject=isPend?'做小角度擺動的理想單擺':'理想彈簧振子';
        const [up,down]=isPend?['擺長','重力加速度']:['物體質量','彈力常數'];
        const key=isPend?'Spend':'Sspring';
        add(key,'period',`${subject}的${up}變為原來的 ${k*k} 倍，${down}${n===1?"維持不變":"變為原來的 "+n*n+" 倍"}。新週期與原週期之比為何？`,
          ratio(k,n),[ratio(n,k),ratio(k*k,n*n),ratio(k*n,1),ratio(1,k*n),ratio(1,k),ratio(k,1),'1：1'],
          isPend?pend:spring,`週期比的平方為 ${k*k}：${n*n}，兩項分別開平方根並化簡，得 ${ratio(k,n)}。`,null,'分子與分母的物理量都要考慮，最後要開平方根');
        add(key,'reverse',`${subject}的${down}維持不變。若週期由 ${n} s 變為 ${n*k} s，${up}變為原來的幾倍？`,k*k+' 倍',
          [k+' 倍','1/'+k+' 倍','1/'+(k*k)+' 倍'],isPend?pend:spring,
          `週期變為 ${n*k} ÷ ${n} = ${k} 倍。${up}與週期平方成正比，因此變為 ${k}² = ${k*k} 倍。`,null,'由週期回推時要平方，不能再開平方根');
      }
      const labels=['變長','不變','變短'];
      const opts=[pair('變長','不變'),pair('變短','不變'),pair('不變','不變'),pair('變長','變長'),pair('變短','變短')];
      if(n!==2){
        const word=labels[n-1];
        add('Spend','planet',`將小角度單擺及水平彈簧振子移到重力加速度為原來 ${n===1?'1/'+k:k} 倍的星球，其他條件不變。兩者的週期依序如何變化？`,
          pair(word,'不變'),opts,pend,`重力加速度變${n===1?'小':'大'}，所以單擺週期${word}。水平彈簧振子的週期只與質量及彈力常數有關，保持不變。`,null,
          '重力是單擺回復力的來源，水平彈簧振子的回復力來自彈簧',false);
      }
      const A=n*2;
      for(const accel of [true,false]){
        const name=accel?'最大加速度量值':'最大速率',u=accel?'cm/s²':'cm/s',val=A*(accel?k*k:k);
        number('Smax',name,`簡諧運動的振幅為 ${A} cm，角頻率為 ${k} rad/s，${name}為何？`,
          val,u,[accel?A*k:A*k*k,2*val,A],'最大速率等於振幅乘以角頻率，最大加速度量值等於振幅乘以角頻率的平方。',
          `在${accel?'兩端點':'平衡位置'}達到${name}，代入 ${A} × ${k}${accel?'²':''} = ${val} ${u}。`,null,'先辨認所求物理量，再決定角頻率是否需要平方');
      }
      add('Smax','amplitude',`同一理想彈簧振子的振幅從 ${A} cm 變為 ${A*k} cm。週期和最大速率依序變為原來的幾倍？`,
        pair('1 倍',k+' 倍'),[pair(k+' 倍','1 倍'),pair('1 倍','1 倍'),pair(k+' 倍',k+' 倍')],spring,
        `週期不變，角頻率也不變。最大速率與振幅成正比，故變為 ${A*k} ÷ ${A} = ${k} 倍。`,null,'振幅改變不影響週期，但會改變最大速率',false);
    }
  }
  return [
    unit('圓周運動',[
      ['等速率圓周運動',{Cdir:'速度與加速度方向',Crate:'週期、頻率與角速度',Cdisc:'轉盤與皮帶傳動'}],
      ['向心力及其應用',{Cforce:'向心力與向心加速度',Ccone:'錐動擺',Cbend:'車輛轉彎'}]
    ],circular),
    unit('簡諧運動',[
      ['簡諧運動的描述',{Swave:'位移、速度與加速度圖像',Sproject:'圓周運動的投影',Stime:'振動時間與路程'}],
      ['回復力與週期',{Sspring:'彈簧振子',Spend:'單擺',Smax:'振幅與運動極值'}]
    ],harmonic)
  ];
})();
