// 高一 3-2。由一列相容的數據輪流隱去一項，題目與代入式共用同一個欄位。
window.CalibrationConcentration=(()=>{
  const materials=[['NaCl',58.5],['KCl',74.5],['葡萄糖',180],['蔗糖',342],['尿素',60],['NaOH',40],['KOH',56],['KNO₃',101]];
  const fmt=x=>String(+x.toFixed(10));
  const unit=(x,u)=>fmt(x)+(u==='%'?'':' ')+u;
  const massRule='溶液質量 ＝ 溶質質量 ＋ 水的質量';
  const percent='重量百分濃度 ＝ 溶質質量 ÷ 溶液質量 × 100%';
  const ppm='ppm ＝ 溶質質量 ÷ 溶液質量 × 10⁶（質量單位須相同）';
  const molar='莫耳濃度 ＝ 溶質莫耳數 ÷ 溶液體積（L）';
  const mole='莫耳數 ＝ 質量 ÷ 莫耳質量';
  const dilution='原濃度 × 原體積 ＝ 新濃度 × 新體積';
  const mix='甲濃度 × 甲量 ＋ 乙濃度 × 乙量 ＝ 混合濃度 × 總量';
  function build(pools,ask){
    const {shuffle}=CalibrationDrills.examples(3201);
    const seen=new Set();
    function add(key,level,id,question,answer,choices,rule,steps,numeric=true){
      if(seen.has(question))return;
      seen.add(question);
      const text=steps.join('。')+'。'+(numeric?'答案為 '+answer+'。':'');
      ask(key,question,answer,text,choices.map(x=>[x,text]),rule,'b32:'+key+':'+id);
      const q=pools[key].at(-1);
      Object.assign(q,{studyLevel:level,numeric,solution32:{rule,steps}});
    }
    // 每欄依序為名稱、數值、單位。代入式的 x 一律對應題目所問的單位。
    function family(key,level,id,intro,fields,rule,substitute){
      for(const t of Object.keys(fields)){
        const [label,value,u]=fields[t];
        const data=Object.entries(fields).filter(([k])=>k!==t).map(([, [name,n,s]])=>name+' '+unit(n,s)).join('，');
        const question=intro+data+'。'+label+'為多少'+(['%','倍'].includes(u)?'':' '+u)+'？';
        const v=Object.fromEntries(Object.entries(fields).map(([k,[,n]])=>[k,k===t?'x':fmt(n)]));
        const steps=substitute(v);
        const answer=unit(value,u).trim();
        const factors=u==='ppm'||id.includes('ppm')?[0.1,10,1000,0.001,2,0.5]:[0.5,2,0.1,10,1.5,0.25];
        // 先依題目條件篩選，避免四捨五入後與邊界值或答案重合。
        function plausible(y){
          if(!(y>0)||u==='%'&&y>=100||u==='倍'&&y<=1||u==='ppm'&&y>=1e6)return false;
          const {s,h,t:total,a,b,c,d,e,p,q,z}=Object.fromEntries(Object.entries(fields).map(([k,[,n]])=>[k,k===t?y:+fmt(n)]));
          switch(id){
            case '質量分率':return s<total;
            case '溶液與水':return h<total;
            case '加水':return fields.p?p>q:a>c;
            case '蒸發水分':return q>p&&d<total*(1-p/100);
            case '加入溶質':return q>p;
            case '兩液混合':return c<e&&e<d;
            case '等體積':return a<c&&c<b;
            case '定容':return a>c&&b<d;
            case '倍數':case '轉移損失':return a>b;
            case '連續稀釋':return a>z&&b<c&&d<=c&&d<e;
            case '蒸發':return a<c&&d<b;
            case '體積誤差':return (a-c)*(d-b)>0;
            default:return true;
          }
        }
        const errors=u==='g/mL'?[0.98,1,1.01,1.1,1.12]:[...shuffle(factors),0.8,1.2,0.9,1.1,0.95,1.05,0.98,1.02].map(m=>m*value);
        const choices=[...new Set(errors.map(n=>+fmt(n)).filter(plausible).map(x=>unit(x,u).trim()))].filter(x=>x!==answer);
        if(choices.length<3)throw Error('濃度選項不足 '+id+' '+question);
        const difficulty=Array.isArray(level)?level.includes(t)?2:1:level;
        add(key,difficulty,id+'-'+t,question,answer,choices,rule,steps);
      }
    }
    const mass=(label,n)=>[label,n,'g'],vol=(label,n)=>[label,n,'mL'],conc=(label,n)=>[label,n,'M'],pct=(label,n)=>[label,n,'%'];
    const L=x=>x==='x'?'(x ÷ 1000)':fmt(+x/1000);
    const liter=(x,label='體積')=>x==='x'?label+'為 x mL，換成 L 為 x ÷ 1000':x+' mL ＝ '+L(x)+' L';
    const formula=(f,m)=>f+'（莫耳質量 '+m+' g/mol）';
    for(let i=0;i<24;i++){
      const [f,m]=materials[i%materials.length],j=Math.floor(i/8);
      const total=[100,200,250,400,500,1000][i%6],p=[5,10,20][i%3],s=total*p/100,h=total-s;
      const label=f+' 水溶液中，';
      family('percent',1,'質量分率',label,{s:mass('溶質質量',s),t:mass('溶液質量',total),p:pct('重量百分濃度',p)},percent,
        a=>[a.p+' ＝ '+a.s+' ÷ '+a.t+' × 100']);
      family('percent',['s'],'溶質與水',label,{s:mass('溶質質量',s),h:mass('水的質量',h),p:pct('重量百分濃度',p)},massRule+'。'+percent,
        a=>[a.p+' ＝ '+a.s+' ÷ ('+a.s+' ＋ '+a.h+') × 100']);
      family('percent',['t'],'溶液與水',label,{t:mass('溶液質量',total),h:mass('水的質量',h),p:pct('重量百分濃度',p)},massRule+'。'+percent,
        a=>[a.p+' ＝ ('+a.t+' − '+a.h+') ÷ '+a.t+' × 100']);
      // 溶質守恆。加入固體時，分子與分母都增加相同的質量。
      const t=[100,200,300,400][(i+j)%4],low=[5,10][(i+j)%2];
      const factor=[2,3,4][i%3],afterDilution=[5,4,2][j];
      const rich=[10,15,20][j],added=t*[0.05,0.1,0.05][i%3],start=rich-(100-rich)*added/t;
      for(const [action,before,after,d,sign] of [['加水',afterDilution*factor,afterDilution,t*(factor-1),'＋'],['蒸發水分',low,2*low,t/2,'−'],['加入溶質',start,rich,added,'＋']]){
        const solid=action==='加入溶質';
        family('percent',2,action,f+' 水溶液'+action+'後，溶質完全溶解。',{
          t:mass('原溶液質量',t),p:pct('原重量百分濃度',before),d:mass(solid?'加入的'+f+'質量':sign==='＋'?'加水量':'蒸發的水量',d),q:pct('最後重量百分濃度',after)},
          solid?'原溶質質量 ＋ 加入的溶質質量 ＝ 最後溶質質量':'原溶質質量 ＝ 最後溶質質量',
          a=>[a.t+' × '+a.p+'%'+(solid?' ＋ '+a.d:'')+' ＝ ('+a.t+' '+sign+' '+a.d+') × '+a.q+'%']);
      }
      // 兩杯混合共用同一個守恆式，重量百分率配質量，莫耳濃度配體積。
      for(const byMass of [true,false]){
        const amount=byMass?mass:vol,strength=byMass?pct:conc;
        const a=[50,100,150,200][i%4],b=a*[1,3,4][i%3],c=byMass?5+j:0.1*(1+j),d=c+(byMass?10:0.4);
        const name=byMass?'質量':'體積',kind=byMass?'重量百分濃度':'莫耳濃度';
        family(byMass?'percent':'dilute',2,'兩液混合','混合甲、乙兩杯 '+f+' 水溶液，'+(byMass?'':'假設體積可加成，')+'濃度均指'+kind+'。',{
          a:amount('甲'+name,a),c:strength('甲濃度',c),b:amount('乙'+name,b),d:strength('乙濃度',d),e:strength('混合濃度',(a*c+b*d)/(a+b))},
          mix.replaceAll('量',name),x=>[x.c+' × '+x.a+' ＋ '+x.d+' × '+x.b+' ＝ '+x.e+' × ('+x.a+' ＋ '+x.b+')']);
      }
      const grams=[100,200,500,1000,2000,5000][i%6],parts=[2,5,10,20][(i+j)%4];
      for(const [su,tu] of [['g','g'],['mg','kg'],['mg','g'],['g','kg']]){
        const sol=grams*parts/1e6*(su==='mg'?1000:1),all=grams/(tu==='kg'?1000:1);
        family('molar',su===tu||tu==='kg'&&su==='mg'?1:2,'ppm'+su+tu,label+'以質量比表示，',{
          s:['溶質質量',sol,su],t:['溶液質量',all,tu],p:['濃度',parts,'ppm']},ppm,x=>{
          if(su==='mg'&&tu==='kg')return ['1 kg ＝ 10⁶ mg',x.p+' ＝ '+x.s+' ÷ ('+x.t+' × 10⁶) × 10⁶',x.p+' ＝ '+x.s+' ÷ '+x.t];
          const steps=[];
          function asGram(y,factor,u){
            if(factor===1)return y;
            const z=y==='x'?(factor===1000?'(x × 1000)':'(x ÷ 1000)'):fmt(y*factor);
            steps.push(y+' '+u+' ＝ '+z+' g');return z;
          }
          const n=asGram(x.s,su==='mg'?0.001:1,su),den=asGram(x.t,tu==='kg'?1000:1,tu);
          steps.push(x.p+' ＝ '+n+' ÷ '+den+' × 10⁶');
          if(su===tu&&x.s==='x')steps.push('x ＝ '+x.p+' × '+den+' ÷ 10⁶');
          if(su===tu&&x.t==='x')steps.push('x ＝ '+n+' × 10⁶ ÷ '+x.p);
          return steps;
        });
      }
      const V=[100,200,250,500][(i+j)%4],C=[0.1,0.2,0.4][i%3],N=+fmt(C*V/1000);
      family('molar',1,'莫耳濃度',label,{n:['溶質莫耳數',N,'mol'],v:vol('溶液體積',V),c:conc('莫耳濃度',C)},molar,
        a=>[liter(a.v),a.c+' ＝ '+a.n+' ÷ '+L(a.v)]);
      const liters=[0.5,1,2,4][(i+j)%4];
      family('molar',1,'公升與莫耳',label,{n:['溶質莫耳數',C*liters,'mol'],v:['溶液體積',liters,'L'],c:conc('莫耳濃度',C)},molar,
        a=>[a.c+' ＝ '+a.n+' ÷ '+a.v]);
      family('molar',2,'質量與濃度','某溶質完全溶於水，',{g:mass('溶質質量',N*m),m:['莫耳質量',m,'g/mol'],v:vol('溶液體積',V),c:conc('莫耳濃度',C)},mole+'。'+molar,
        a=>[liter(a.v),a.c+' ＝ ('+a.g+' ÷ '+a.m+') ÷ '+L(a.v)]);
      family('molar',2,'ppm百分比',label+'以質量比表示，',{p:pct('重量百分濃度',parts/100),r:['質量比濃度',parts*100,'ppm']},
        '質量分率 ＝ 重量百分濃度的數值 ÷ 100 ＝ ppm 數值 ÷ 10⁶',a=>[a.p+' ÷ 100 ＝ '+a.r+' ÷ 10⁶']);
      const rho=[1.02,1.04,1.05,1.08][i%4],massPct=[4,5,8][i%3],mm=[40,50,80,100][(i+j)%4];
      family('molar',2,'密度換算','某水溶液中，',{p:pct('重量百分濃度',massPct),r:['溶液密度',rho,'g/mL'],m:['溶質莫耳質量',mm,'g/mol'],c:conc('莫耳濃度',10*rho*massPct/mm)},
        '取 1 L 溶液。溶液質量 ＝ 密度 × 體積。'+mole+'。'+molar,
        a=>[a.c+' ＝ (1000 × '+a.r+' × '+a.p+'% ÷ '+a.m+') ÷ 1']);
      const trace=[20,40,50,100][i%4];
      family('molar',2,'ppm轉莫耳','某水樣密度為 1 g/mL，ppm 以質量比表示。',{
        m:['溶質莫耳質量',trace,'g/mol'],p:['質量比濃度',parts,'ppm'],c:conc('莫耳濃度',parts/1000/trace)},
        '取 1 L 水樣，質量為 1000 g。'+ppm+'。'+molar,
        a=>[a.c+' ＝ (1000 × '+a.p+' ÷ 10⁶ ÷ '+a.m+') ÷ 1']);
      const k=[2,4,5,10][(i+j)%4],v0=[10,20,25,50][i%4],v1=v0*k,c0=[0.2,0.4,0.5][i%3],c1=c0/k;
      family('dilute',1,'定容',f+' 水溶液加水稀釋，',{
        a:conc('原濃度',c0),b:vol('原液體積',v0),c:conc('稀釋後濃度',c1),d:vol('定容後體積',v1)},dilution,
        x=>[x.a+' × '+x.b+' ＝ '+x.c+' × '+x.d]);
      family('dilute',1,'倍數',f+' 水溶液加水稀釋，',{a:conc('原濃度',c0),b:conc('稀釋後濃度',c1),k:['稀釋倍數',k,'倍']},
        dilution+'。稀釋倍數 ＝ 新體積 ÷ 原體積',x=>[x.a+' ＝ '+x.b+' × '+x.k]);
      family('dilute',['b'],'加水',f+' 水溶液加水稀釋，假設體積可加成。',{
        a:conc('原濃度',c0),b:vol('原液體積',v0),c:conc('稀釋後濃度',c1),d:vol('加水量',v1-v0)},dilution,
        x=>[x.a+' × '+x.b+' ＝ '+x.c+' × ('+x.b+' ＋ '+x.d+')']);
      family('dilute',1,'等體積','等體積的甲、乙兩杯 '+f+' 水溶液混合，假設體積可加成。',{
        a:conc('甲濃度',C),b:conc('乙濃度',C+0.2),c:conc('混合濃度',C+0.1)},mix.replaceAll('量','體積'),
        x=>['兩杯體積相同，約去共同體積',x.a+' ＋ '+x.b+' ＝ '+x.c+' × 2']);
      const sample=[5,10,20][(i+j)%3],times=[2,5][i%2];
      family('dilute',2,'連續稀釋',f+' 溶液先稀釋一次，混勻後再取樣稀釋。',{
        a:conc('原濃度',c0),b:vol('原液取量',v0),c:vol('第一次定容體積',v1),d:vol('第二次取樣體積',sample),e:vol('第二次定容體積',sample*times),z:conc('最後濃度',c1/times)},
        dilution+'。兩次稀釋沿用同一式。',x=>[x.a+' × '+x.b+' ÷ '+x.c+' × '+x.d+' ＝ '+x.z+' × '+x.e]);
      family('dilute',2,'蒸發','只蒸發 '+f+' 水溶液中的部分水，無溶質析出或損失。',{
        a:conc('原濃度',c1),b:vol('原液體積',v1),c:conc('最後濃度',c0),d:vol('溶液減少的體積',v1-v0)},dilution,
        x=>[x.a+' × '+x.b+' ＝ '+x.c+' × ('+x.b+' − '+x.d+')']);
      // 配製與誤差。給定固體種類時不反問其莫耳質量。
      const prep='prep32',name=formula(f,m);
      family(prep,1,'秤量','取純 '+name+' 加水配製溶液，',{
        g:mass('秤取質量',m*N),c:conc('目標濃度',C),v:vol('定容體積',V)},mole+'。'+molar,
        x=>[liter(x.v),x.c+' ＝ ('+x.g+' ÷ '+m+') ÷ '+L(x.v)]);
      const purity=[50,75,80][i%3],g=[2,4,5,8][i%4],ml=[100,200,250,500][(i+j)%4];
      family(prep,2,'純度','以含惰性雜質的 NaOH 試藥配製溶液，雜質不影響反應，NaOH 莫耳質量為 40 g/mol。',{
        g:mass('試藥質量',g),p:pct('試藥純度',purity),v:vol('定容體積',ml),c:conc('NaOH 濃度',g*purity/100/40*1000/ml)},
        '純物質質量 ＝ 試藥質量 × 純度。'+mole+'。'+molar,x=>[liter(x.v),x.c+' ＝ ('+x.g+' × '+x.p+'% ÷ 40) ÷ '+L(x.v)]);
      const [crystal,salt,wm]=[['CuSO₄·5H₂O','CuSO₄',250],['MgSO₄·7H₂O','MgSO₄',246],['Na₂CO₃·10H₂O','Na₂CO₃',286]][(i+j)%3];
      family(prep,2,'水合物','用 '+formula(crystal,wm)+' 配製 '+salt+' 水溶液，',{
        g:mass('晶體質量',N*wm),c:conc('溶液濃度',C),v:vol('定容體積',V)},'每 1 mol 晶體含 1 mol '+salt+'。'+mole+'。'+molar,
        x=>[liter(x.v),x.c+' ＝ ('+x.g+' ÷ '+wm+') ÷ '+L(x.v)]);
      const loss=[5,10,20][(i+j)%3];
      family(prep,2,'轉移損失','配製 '+f+' 溶液時，轉移過程損失部分溶質，最後仍定容至預定體積。',{
        a:conc('預定濃度',C),b:conc('實際濃度',C*(1-loss/100)),p:pct('溶質損失率',loss)},
        '體積不變，實際濃度 ＝ 預定濃度 × (1 − 損失率)',x=>[x.b+' ＝ '+x.a+' × (1 − '+x.p+'%)']);
      const finalV=i%2?V*0.8:V*1.25;
      family(prep,2,'體積誤差','配製 '+f+' 溶液，定容體積有誤，溶質未損失。',{
        a:conc('預定濃度',C),b:vol('預定體積',V),c:conc('實際濃度',C*V/finalV),d:vol('實際體積',finalV)},
        '預定濃度 × 預定體積 ＝ 實際濃度 × 實際體積',x=>[x.a+' × '+x.b+' ＝ '+x.c+' × '+x.d]);
      const actual=+fmt(C*V/finalV),dir=actual>C?'高':'低';
      add(prep,2,'相對誤差','配製 '+V+' mL、'+C+' M '+f+' 溶液，溶質未損失，實際體積為 '+fmt(finalV)+' mL。實際濃度比預定濃度'+dir+'多少百分比？',
        fmt(Math.abs(actual/C-1)*100)+'%',['5%','10%','20%','25%','40%'],'預定濃度 × 預定體積 ＝ 實際濃度 × 實際體積。偏差百分比 ＝ 濃度差的絕對值 ÷ 預定濃度 × 100%',
        [C+' × '+V+' ＝ 實際濃度 × '+fmt(finalV)+'，實際濃度為 '+actual+' M','x ＝ '+fmt(Math.abs(actual-C))+' ÷ '+C+' × 100']);
      const tools=['定量瓶','滴管','移液管','燒杯'];
      const order=['在燒杯中溶解固體','將溶液移入定量瓶','洗滌燒杯並將洗液移入定量瓶','加水至標線並混勻'];
      const index=(i+j)%3;
      add(prep,1,'操作順序','以純固體配製 '+V+' mL '+f+' 溶液。已完成「'+order[index]+'」，接下來應做哪一步？',
        order[index+1],order,'溶解後先完整轉移溶質，再定容。',[order.join(' → ')],false);
      for(const [idx,action,why] of [
        [0,'最後要準確定容，應使用哪種器材？','定量瓶的標線對應指定體積'],
        [1,'液面接近定量瓶標線，要逐滴補水，應使用哪種器材？','用滴管控制最後幾滴水'],
        [2,'要準確量取 10 mL 原液，應使用哪種器材？','以移液管準確移取固定體積'],
        [3,'要先用玻棒攪拌，使固體溶於少量水中，適合使用哪種容器？','燒杯開口較大，方便攪拌與轉移']
      ])add(prep,1,'量器選擇','配製 '+V+' mL '+f+' 溶液，'+action,tools[idx],tools,'依操作目的選擇器材。',[why],false);
      for(const [action,answer,reason] of [
        ['加水超過標線','偏低','溶質不變，體積偏大'],['凹液面最低點仍在標線下方就停止加水','偏高','溶質不變，體積偏小'],
        ['定量瓶原有少量蒸餾水，最後正確定容','不變','溶質與最後體積都不變'],['轉移時灑出部分溶液，仍定容至標線','偏低','體積不變，溶質減少'],
        ['燒杯內有溶質殘留，未洗入定量瓶就定容','偏低','體積不變，溶質減少'],['從標線上方俯視定容，視線經標線對準凹液面最低點','偏高','實際液面低於標線，體積偏小'],
        ['從標線下方仰視定容，視線經標線對準凹液面最低點','偏低','實際液面高於標線，體積偏大']
      ])add(prep,1,'操作誤差','配製 '+f+' 溶液時，'+action+'，其餘操作正確。所得濃度與預定值相比如何？',answer,['偏高','偏低','不變','無法判斷'],molar,[reason],false);
    }
  }
  return {build};
})();
