import { $, canvas, loop, slider, chips, read } from '../ui.js';
const KW=1e-14;
const bis=(f,lo=-1,hi=15)=>{for(let i=0;i<80;i++){const m=(lo+hi)/2;(f(Math.pow(10,-m))>0)?lo=m:hi=m;}return (lo+hi)/2;};
const wl=(w)=>w; 
// ===== 緩衝溶液 =====
const buffer={
  id:'buffer', ico:'🛡️', name:'緩衝溶液', ch:'選修化學 III 3-4 緩衝溶液', desc:'醋酸／醋酸鈉緩衝液與純水，逐滴加入強酸或強鹼，比較 pH 的變化。',
  mount(root){
    let ca=0.1,cb=0.1,addH=0,addOH=0;const Ka=1.8e-5,V0=0.1;
    const cv=canvas(root,380),box=$('div',{class:'ctl'});
    const rd=read([['緩衝液 pH','–'],['純水 pH','–'],['緩衝容量（比值 [A⁻]／[HA]）','–'],['Henderson 估算','–']]);
    const sA=slider('[CH₃COOH]',0.01,0.5,0.01,ca,v=>v.toFixed(2)+' M',v=>{ca=v;});
    const sB=slider('[CH₃COONa]',0.01,0.5,0.01,cb,v=>v.toFixed(2)+' M',v=>{cb=v;});
    const bH=$('button',{},'加入 1 mmol HCl'),bO=$('button',{},'加入 1 mmol NaOH'),bR=$('button',{},'重置');
    bH.onclick=()=>addH++;bO.onclick=()=>addOH++;bR.onclick=()=>{addH=0;addOH=0;};
    box.append(sA.row,sB.row,$('div',{class:'row'},[bH,bO,bR]),rd.el,$('div',{class:'eq'},'pH = pKa + log([A⁻]／[HA])　（pKa = 4.74）'),
      $('div',{class:'note'},'體積 100 mL。加入強酸時 A⁻ 把 H⁺ 吸收變成 HA，加入強鹼時 HA 把 OH⁻ 中和變成 A⁻，兩者比值改變不大，所以 pH 變化很小。純水沒有這種能力，一滴就大幅改變。'));
    root.append(box);
    const phBuf=(h1,o1)=>{const V=V0+(h1+o1)*0.001*0.1;const Ct=(ca+cb)*V0/V,Na=(cb*V0+o1*0.001)/V,Cl=h1*0.001/V;return bis(h=>h+Na-KW/h-Cl-Ct*Ka/(Ka+h));};
    const phW=(h1,o1)=>{const V=V0+(h1+o1)*0.0001;const Na=o1*0.001/V,Cl=h1*0.001/V;return bis(h=>h+Na-KW/h-Cl);};
    const stop=loop(()=>{
      const pb=phBuf(addH,addOH),pw=phW(addH,addOH);
      const ra=(cb*V0+addOH*.001-addH*.001*0)/((ca*V0)+0.0000001);
      rd.set(0,pb.toFixed(2));rd.set(1,pw.toFixed(2));rd.set(2,((cb*V0*1000+addOH-addH)/(ca*V0*1000-addOH+addH)).toFixed(2));rd.set(3,(4.74+Math.log10((cb*V0*1000+addOH-addH)/Math.max(.001,(ca*V0*1000-addOH+addH)))).toFixed(2));
      const {ctx,c}=cv,W=c.W,H=c.H;ctx.clearRect(0,0,W,H);
      const gx=W*.1,gy=20,gw=W*.86,gh=H-70;ctx.strokeStyle='#bbb';ctx.strokeRect(gx,gy,gw,gh);ctx.fillStyle='#667';ctx.font='12px sans-serif';
      for(let k=0;k<=14;k+=2){const y=gy+gh*(1-k/14);ctx.fillText(k,gx-20,y+4);ctx.strokeStyle='#eee';ctx.beginPath();ctx.moveTo(gx,y);ctx.lineTo(gx+gw,y);ctx.stroke();}
      ctx.fillText('加入 HCl（左）／ NaOH（右）的 mmol',gx+gw/2-80,gy+gh+30);
      for(let k=-10;k<=10;k+=5)ctx.fillText(k,gx+gw*(k+10)/20-6,gy+gh+16);
      const line=(f,col)=>{ctx.strokeStyle=col;ctx.lineWidth=2.5;ctx.beginPath();for(let k=-10;k<=10;k+=.25){const X=gx+gw*(k+10)/20,Y=gy+gh*(1-f(k<0?-k:0,k>0?k:0)/14);k===-10?ctx.moveTo(X,Y):ctx.lineTo(X,Y);}ctx.stroke();};
      line(phBuf,'#0f8f7e');line(phW,'#e0792f');
      const cur=addOH-addH;ctx.fillStyle='#0f8f7e';ctx.beginPath();ctx.arc(gx+gw*(Math.max(-10,Math.min(10,cur))+10)/20,gy+gh*(1-pb/14),6,0,7);ctx.fill();
      ctx.fillStyle='#e0792f';ctx.beginPath();ctx.arc(gx+gw*(Math.max(-10,Math.min(10,cur))+10)/20,gy+gh*(1-pw/14),6,0,7);ctx.fill();
      ctx.fillStyle='#0f8f7e';ctx.fillText('緩衝液',gx+10,gy+16);ctx.fillStyle='#e0792f';ctx.fillText('純水',gx+60,gy+16);
    });return ()=>stop();
  }};
// ===== Ksp 與同離子效應 =====
const ksp={
  id:'ksp', ico:'🧊', name:'溶度積與同離子效應', ch:'選修化學 III 2-3 溶解平衡與溶度積', desc:'計算難溶鹽的溶解度，加入共同離子觀察溶解度下降，並用 Q 與 Ksp 判斷是否沉澱。',
  mount(root){
    const S={AgCl:['AgCl',1.8e-10,1,1,'Ag⁺','Cl⁻'],BaSO4:['BaSO₄',1.1e-10,1,1,'Ba²⁺','SO₄²⁻'],PbI2:['PbI₂',8.5e-9,1,2,'Pb²⁺','I⁻'],CaF2:['CaF₂',3.9e-11,1,2,'Ca²⁺','F⁻'],MgOH2:['Mg(OH)₂',5.6e-12,1,2,'Mg²⁺','OH⁻']};
    let k='AgCl',lc=-5,mode='cation';
    const cv=canvas(root,340),box=$('div',{class:'ctl'});
    const rd=read([['Ksp','–'],['純水中溶解度 s','–'],['加入共同離子後 s','–'],['下降倍數','–']]);
    const cK=chips(Object.keys(S).map(x=>[x,S[x][0]]),k,x=>k=x);
    const cM=chips([['cation','共同離子：陽離子'],['anion','共同離子：陰離子']],mode,x=>mode=x);
    const sC=slider('共同離子濃度',-5,0,0.1,lc,v=>'10^'+v.toFixed(1)+' M',v=>lc=v);
    box.append(cK,cM,sC.row,rd.el,$('div',{class:'eq'},'AₐBᵦ(s) ⇌ aA + bB　Ksp = [A]ᵃ[B]ᵇ'),
      $('div',{class:'note'},'溶液中共同離子濃度增加，平衡向左移動，鹽的溶解度下降。Q > Ksp 時產生沉澱，Q = Ksp 時飽和，Q < Ksp 時不飽和。'));root.append(box);
    const solve=(s0,c)=>{const [,K,a,b]=s0;let lo=0,hi=1;for(let i=0;i<200;i++){const s=(lo+hi)/2,A=a*s+(mode==='cation'?c:0),B=b*s+(mode==='anion'?c:0);(Math.pow(A,a)*Math.pow(B,b)>K)?hi=s:lo=s;}return (lo+hi)/2;};
    const fmt=v=>v.toExponential(2);
    const stop=loop(()=>{
      const s0=S[k],c=Math.pow(10,lc),sw=solve(s0,0),sc=solve(s0,c);
      rd.set(0,fmt(s0[1]));rd.set(1,fmt(sw)+' M');rd.set(2,fmt(sc)+' M');rd.set(3,(sw/sc).toFixed(1)+' 倍');
      const {ctx,cc}=[0];const x=cv.ctx,W=cv.c.W,H=cv.c.H;x.clearRect(0,0,W,H);
      const gx=W*.1,gy=20,gw=W*.86,gh=H-70;x.strokeStyle='#bbb';x.strokeRect(gx,gy,gw,gh);x.fillStyle='#667';x.font='12px sans-serif';
      x.fillText('共同離子濃度（log M）',gx+gw/2-50,gy+gh+30);for(let v=-5;v<=0;v++)x.fillText(v,gx+gw*(v+5)/5-5,gy+gh+16);
      const lo=-10,hi=-2;for(let v=lo;v<=hi;v+=2){const y=gy+gh*(1-(v-lo)/(hi-lo));x.fillText('10^'+v,gx-40,y+4);}
      x.strokeStyle='#0f8f7e';x.lineWidth=2.5;x.beginPath();for(let v=-5;v<=0.001;v+=.1){const s=solve(s0,Math.pow(10,v)),X=gx+gw*(v+5)/5,Y=gy+gh*(1-(Math.log10(s)-lo)/(hi-lo));v===-5?x.moveTo(X,Y):x.lineTo(X,Y);}x.stroke();
      x.fillStyle='#e0792f';x.beginPath();x.arc(gx+gw*(lc+5)/5,gy+gh*(1-(Math.log10(sc)-lo)/(hi-lo)),6,0,7);x.fill();x.fillStyle='#223';x.fillText('溶解度 s（M，縱軸為 log）',gx,gy-4);
    });return ()=>stop();
  }};
// ===== 氧化還原滴定（KMnO₄ 滴定 Fe²⁺） =====
const redox={
  id:'redox', ico:'🟣', name:'氧化還原滴定（過錳酸鉀）', ch:'選修化學 IV 1-3 氧化還原滴定', desc:'用 KMnO₄ 滴定 Fe²⁺，自身為指示劑，觀察終點的紫紅色與電位曲線。',
  mount(root){
    let v=0,drip=false;const cFe=0.1,cMn=0.02,Va=25,Veq=cFe*Va/(5*cMn);
    const cv=canvas(root,420),box=$('div',{class:'ctl'});
    const rd=read([['加入 KMnO₄','0.0 mL'],['當量點','25.0 mL'],['溶液電位 E','–'],['錐形瓶顏色','–']]);
    const sV=slider('加入體積',0,40,0.1,0,x=>x.toFixed(1)+' mL',x=>v=x);
    const dB=$('button',{class:'pri'},'連續滴入'),rB=$('button',{},'重來');dB.onclick=()=>{drip=!drip;dB.textContent=drip?'暫停':'連續滴入';};rB.onclick=()=>{v=0;sV.set(0);drip=false;dB.textContent='連續滴入';};
    box.append($('div',{class:'eq'},'MnO₄⁻ + 5Fe²⁺ + 8H⁺ → Mn²⁺ + 5Fe³⁺ + 4H₂O'),sV.row,$('div',{class:'row'},[dB,rB]),rd.el,
      $('div',{class:'note'},'燒瓶中放 25.0 mL 0.100 M FeSO₄（用稀硫酸酸化），滴定液 0.0200 M KMnO₄。MnO₄⁻ 呈紫紅色，被還原成幾乎無色的 Mn²⁺；當量點後多出的 MnO₄⁻ 使溶液持續呈淡紫紅色，所以不用另外加指示劑。滴定時不用鹽酸酸化，因為 Cl⁻ 也會被 MnO₄⁻ 氧化。'));root.append(box);
    const E=x=>{if(x<=0)return .6;if(x<Veq){const r=(Veq-x)/x*1;return .77-.0592*Math.log10(r)+0;}if(Math.abs(x-Veq)<1e-9)return 1.39;const r=(x-Veq)/Veq*5/(5);return 1.51+(.0592/5)*Math.log10((x-Veq)/(5*Veq*0+Veq));};
    const Ex=x=>{if(x<=0.05)return .62;const f=x/Veq;if(f<1-1e-4){return .77+.0592*Math.log10(f/(1-f));}if(f>1+1e-4){return 1.51+(.0592/5)*Math.log10((f-1)*5/ (1)*0.2)}return 1.39;};
    const stop=loop(dt=>{
      if(drip&&v<40){v=Math.min(40,v+dt*3);sV.set(v);}
      const e=Ex(v),ex=v>Veq?Math.min(1,(v-Veq)/2):0;
      rd.set(0,v.toFixed(1)+' mL');rd.set(1,Veq.toFixed(1)+' mL');rd.set(2,e.toFixed(2)+' V');rd.set(3,v<Veq?(v<Veq*.15?'淡綠（Fe²⁺）':'淡黃（Fe³⁺ 增加）'):ex<.15?'接近終點（暫時紫紅）':'淡紫紅（終點）');
      const {ctx,c}=cv,W=c.W,H=c.H;ctx.clearRect(0,0,W,H);const bx=W*.18;
      ctx.strokeStyle='#8aa';ctx.lineWidth=2;ctx.strokeRect(bx-9,20,18,170);ctx.fillStyle='#b25ad6';ctx.fillRect(bx-8,20+170*(v/40*0.8),16,170*(1-v/40*0.8));ctx.beginPath();ctx.moveTo(bx-9,190);ctx.lineTo(bx-2,205);ctx.lineTo(bx+2,205);ctx.lineTo(bx+9,190);ctx.stroke();
      ctx.beginPath();ctx.moveTo(bx-18,270);ctx.lineTo(bx-18,300);ctx.lineTo(bx-62,390);ctx.lineTo(bx+62,390);ctx.lineTo(bx+18,300);ctx.lineTo(bx+18,270);ctx.strokeStyle='#789';ctx.stroke();
      ctx.save();ctx.beginPath();ctx.moveTo(bx-18,300);ctx.lineTo(bx-62,390);ctx.lineTo(bx+62,390);ctx.lineTo(bx+18,300);ctx.closePath();ctx.clip();
      const col=v<Veq?`rgba(${210-Math.round(v/Veq*30)},${225},${170-Math.round(v/Veq*40)},.55)`:`rgba(${210+ex*20},${60+(1-ex)*140},${200},${.5+ex*.35})`;ctx.fillStyle=col;ctx.fillRect(bx-70,318,140,80);ctx.restore();
      if(drip&&v<40){ctx.fillStyle='#b25ad6';ctx.beginPath();ctx.arc(bx,208+((performance.now()/300)%1)*60,3,0,7);ctx.fill();}
      const gx=W*.4,gy=20,gw=W*.56,gh=H-70;ctx.strokeStyle='#bbb';ctx.lineWidth=1;ctx.strokeRect(gx,gy,gw,gh);ctx.fillStyle='#667';ctx.font='12px sans-serif';
      for(let k=.5;k<=1.6;k+=.2){const y=gy+gh*(1-(k-.5)/1.2);ctx.fillText(k.toFixed(1),gx-26,y+4);}ctx.fillText('電位 E (V)',gx,gy-4);ctx.fillText('加入 KMnO₄ (mL)',gx+gw/2-40,gy+gh+30);for(let k=0;k<=40;k+=10)ctx.fillText(k,gx+gw*k/40-6,gy+gh+16);
      ctx.strokeStyle='#0f8f7e';ctx.lineWidth=2.5;ctx.beginPath();for(let x=0;x<=40;x+=.2){const X=gx+gw*x/40,Y=gy+gh*(1-(Ex(x)-.5)/1.2);x?ctx.lineTo(X,Y):ctx.moveTo(X,Y);}ctx.stroke();
      ctx.setLineDash([4,4]);ctx.strokeStyle='#e0792f';ctx.beginPath();ctx.moveTo(gx+gw*Veq/40,gy);ctx.lineTo(gx+gw*Veq/40,gy+gh);ctx.stroke();ctx.setLineDash([]);
      ctx.fillStyle='#e0792f';ctx.beginPath();ctx.arc(gx+gw*v/40,gy+gh*(1-(e-.5)/1.2),6,0,7);ctx.fill();
    });return ()=>stop();
  }};
// ===== 金屬活性（置換反應） =====
const activity={
  id:'activity', ico:'🪙', name:'金屬活性與置換反應', ch:'必修化學 3-5 氧化還原反應', desc:'把金屬放入不同金屬離子溶液，依電極電位判斷會不會反應，建立活性順序。',
  mount(root){
    const M={Mg:[-2.37,'Mg²⁺',2],Zn:[-0.76,'Zn²⁺',2],Fe:[-0.44,'Fe²⁺',2],Pb:[-0.13,'Pb²⁺',2],Cu:[.34,'Cu²⁺',2],Ag:[.80,'Ag⁺',1]};
    const COL={Mg:'#b8c2c8',Zn:'#9aa3ab',Fe:'#7d838a',Pb:'#6e757c',Cu:'#c9753d',Ag:'#dfe3e6'};
    let me='Zn',io='Cu',t=0,done=false;
    const cv=canvas(root,340),box=$('div',{class:'ctl'}),out=$('div',{class:'note'});
    const cM=chips(Object.keys(M).map(k=>[k,k]),me,k=>{me=k;t=0;rs();}),cI=chips([...Object.keys(M).map(k=>[k,M[k][1]+' 溶液']),['H','H⁺（稀鹽酸）']],io,k=>{io=k;t=0;rs();});
    const tbl=$('table',{html:'<tr><th>金屬</th><th>E°(Mⁿ⁺/M)</th></tr>'+Object.keys(M).map(k=>`<tr><td>${k}</td><td>${M[k][0]} V</td></tr>`).join('')+'<tr><td>H₂</td><td>0.00 V</td></tr>'});
    function rs(){t=0;const Ei=io==='H'?0:M[io][0],Em=M[me][0];const rx=Em<Ei&&me!==io;
      out.innerHTML=me===io?'同種金屬與其離子，不發生反應。':rx?`<b class="ok">會反應。</b>${me} 的 E° (${Em} V) 低於 ${io==='H'?'H⁺':M[io][1]} (${Ei} V)，${me} 被氧化、離子被還原。<br>${me} + ${io==='H'?'2H⁺ → '+M[me][1]+' + H₂↑':M[io][1]+' → '+M[me][1]+' + '+io}${io!=='H'&&M[me][2]!==M[io][2]?'（係數請自行平衡）':''}`:`<b class="bad">不反應。</b>${me} 的 E° (${Em} V) 高於 ${io==='H'?'H⁺':M[io][1]} (${Ei} V)，反應不會自發進行。`;}
    rs();box.append($('div',{},'金屬片'),cM,$('div',{},'溶液'),cI,out,tbl,$('div',{class:'note'},'活性順序：Mg > Zn > Fe > Pb > H > Cu > Ag。活性較大的金屬可以把活性較小的金屬離子還原出來；位於氫之前的金屬還能與稀酸反應放出氫氣。'));root.append(box);
    const stop=loop(dt=>{t+=dt;const rx=me!==io&&M[me][0]<(io==='H'?0:M[io][0]),p=rx?Math.min(1,t/6):0;
      const {ctx,c}=cv,W=c.W,H=c.H;ctx.clearRect(0,0,W,H);const bx=W*.3,by=H*.2,bw=W*.4,bh=H*.65;
      ctx.strokeStyle='#789';ctx.lineWidth=3;ctx.strokeRect(bx,by,bw,bh);
      const tint=io==='Cu'?'70,150,230':io==='Fe'?'210,190,80':io==='Ag'?'220,230,240':io==='H'?'220,235,245':'205,230,245';
      const fade=io==='Cu'?(1-p*.9):1;ctx.fillStyle=`rgba(${tint},${.45*fade+.05})`;ctx.fillRect(bx+2,by+20,bw-4,bh-22);
      const mw=18;ctx.fillStyle=COL[me];ctx.fillRect(bx+bw/2-mw/2,by-30,mw,bh*.8);
      if(rx&&io!=='H'){ctx.fillStyle=COL[io];for(let i=0;i<60*p;i++){const y=by+30+((i*29)%(bh*.65)),s=(i%2?-1:1);ctx.fillRect(bx+bw/2+s*(mw/2+((i*7)%6)),y,2+((i*3)%3),2+((i*5)%3));}}
      if(rx&&io==='H'){ctx.fillStyle='rgba(255,255,255,.9)';ctx.strokeStyle='#7ab';for(let i=0;i<14;i++){const y=by+bh-((performance.now()/8+i*40)%(bh-30));ctx.beginPath();ctx.arc(bx+bw/2+((i*17)%30)-15,y,3,0,7);ctx.fill();ctx.stroke();}}
      ctx.fillStyle='#223';ctx.font='13px sans-serif';ctx.fillText(me+' 片',bx+bw/2-12,by-36);ctx.fillText(io==='H'?'稀鹽酸':M[io][1]+' 溶液',bx+bw/2-30,by+bh+22);
    });return ()=>stop();
  }};
// ===== 電解 =====
const electrolysis={
  id:'electrolysis', ico:'⚡', name:'電解與電鍍（法拉第定律）', ch:'選修化學 IV 2-3 電解與電鍍／2-4 法拉第電解定律', desc:'電解水觀察氫氧 2：1，或在硫酸銅溶液中電鍍，計算析出量。',
  mount(root){
    let mode='water',I=1,t=0,run=false;const F=96500;
    const cv=canvas(root,400),box=$('div',{class:'ctl'});
    const rd=read([['通過電子','–'],['陰極產物','–'],['陽極產物','–'],['時間','0 s']]);
    const cm=chips([['water','電解水（Na₂SO₄ 溶液，惰性電極）'],['cu','電鍍銅（CuSO₄，Cu 電極）']],mode,k=>{mode=k;t=0;});
    const sI=slider('電流',0.2,5,0.1,I,v=>v.toFixed(1)+' A',v=>I=v);
    const go=$('button',{class:'pri'},'通電'),rs=$('button',{},'重置');go.onclick=()=>{run=!run;go.textContent=run?'斷電':'通電';};rs.onclick=()=>{t=0;run=false;go.textContent='通電';};
    box.append(cm,sI.row,$('div',{class:'row'},[go,rs]),rd.el,$('div',{class:'eq',id:'eqx'}),$('div',{class:'note'},'n(e⁻) = I·t／F（F = 96500 C/mol）。電解水：陰極 2H₂O + 2e⁻ → H₂ + 2OH⁻；陽極 2H₂O → O₂ + 4H⁺ + 4e⁻，所以 H₂：O₂ = 2：1（體積比）。電鍍銅：陰極 Cu²⁺ + 2e⁻ → Cu，陽極 Cu → Cu²⁺ + 2e⁻。'));
    root.append(box);
    const stop=loop(dt=>{if(run)t+=dt*20;const ne=I*t/F;
      const eq=box.querySelector('#eqx');eq.textContent=mode==='water'?'2H₂O → 2H₂ + O₂':'陰極增重 ＝ I·t·M／(n·F)';
      if(mode==='water'){rd.set(1,(ne/2*24500).toFixed(1)+' mL H₂');rd.set(2,(ne/4*24500).toFixed(1)+' mL O₂');}else{rd.set(1,(ne/2*63.5).toFixed(3)+' g Cu 析出');rd.set(2,(ne/2*63.5).toFixed(3)+' g Cu 溶解');}
      rd.set(0,(ne*1000).toFixed(2)+' mmol');rd.set(3,t.toFixed(0)+' s');
      const {ctx,c}=cv,W=c.W,H=c.H;ctx.clearRect(0,0,W,H);const bx=W*.12,by=H*.3,bw=W*.56,bh=H*.6;
      ctx.strokeStyle='#789';ctx.lineWidth=3;ctx.strokeRect(bx,by,bw,bh);ctx.fillStyle=mode==='cu'?'rgba(70,150,230,.35)':'rgba(205,230,245,.5)';ctx.fillRect(bx+2,by+24,bw-4,bh-26);
      const ex=[bx+bw*.25,bx+bw*.75];
      ctx.fillStyle='#333';ctx.fillRect(W*.04,20,W*.5,10);ctx.fillStyle='#223';ctx.font='13px sans-serif';ctx.fillText(run?'電源 ON '+I.toFixed(1)+' A':'電源 OFF',W*.56,30);
      ctx.strokeStyle='#445';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(ex[0],by-40);ctx.lineTo(ex[0],25);ctx.moveTo(ex[1],by-40);ctx.lineTo(ex[1],25);ctx.stroke();
      const cathodeX=ex[0],anodeX=ex[1];
      ctx.fillStyle=mode==='cu'?'#c9753d':'#555';ctx.fillRect(cathodeX-8,by-40,16,bh*.7+Math.min(14,ne*30*(mode==='cu'?1:0)));ctx.fillRect(anodeX-8,by-40,16,bh*.7-Math.min(14,ne*30*(mode==='cu'?1:0)));
      ctx.fillStyle='#e0452f';ctx.font='12px sans-serif';ctx.fillText('陰極（−）',cathodeX-26,by-48);ctx.fillStyle='#2f6fd0';ctx.fillText('陽極（+）',anodeX-26,by-48);
      if(mode==='water'){
        for(const [xx,vol,col] of [[cathodeX,ne/2*24500,'H₂'],[anodeX,ne/4*24500,'O₂']]){const th=Math.min(130,vol/80*130);ctx.strokeStyle='#789';ctx.lineWidth=2;ctx.strokeRect(xx-22,by-70,44,170);ctx.fillStyle='#f6fbff';ctx.fillRect(xx-21,by-69,42,th);ctx.fillStyle='#223';ctx.fillText(col,xx-8,by-76);}
        if(run){ctx.fillStyle='rgba(255,255,255,.9)';ctx.strokeStyle='#7ab';for(let i=0;i<10;i++){const k=i<5?cathodeX:anodeX,y=by+bh-30-((performance.now()/8+i*37)%(bh-60));ctx.beginPath();ctx.arc(k+((i*11)%12)-6,y,2.5,0,7);ctx.fill();ctx.stroke();}}
      }
      // 長條圖
      const gx=W*.76,gy=40,gh=H-90;ctx.fillStyle='#667';ctx.font='12px sans-serif';ctx.fillText(mode==='water'?'體積 (mL)':'質量 (g)',gx,gy-8);
      const vals=mode==='water'?[ne/2*24500,ne/4*24500]:[ne/2*63.5];const mx=mode==='water'?80:2;const lab=mode==='water'?['H₂','O₂']:['Cu'];
      vals.forEach((v,i)=>{const h=Math.min(gh,v/mx*gh);ctx.fillStyle=i?'#c76a2b':'#2a8fbd';ctx.fillRect(gx+i*50,gy+gh-h,34,h);ctx.fillStyle='#223';ctx.fillText(lab[i],gx+i*50+8,gy+gh+16);ctx.fillText(v.toFixed(mode==='water'?1:2),gx+i*50,gy+gh-h-4);});
    });return ()=>stop();
  }};
export default [buffer,ksp,redox,activity,electrolysis];
