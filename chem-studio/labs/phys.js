import { $, canvas, loop, slider, chips, read } from '../ui.js';
const css=getComputedStyle;
// ================= 蒸餾 =================
const distill={
  id:'distill', ico:'⚗️', name:'蒸餾與分餾', ch:'必修化學 1-1 物質的分離', desc:'加熱乙醇水溶液，觀察沸點變化與餾出液組成；加上分餾柱看分離效果。',
  mount(root){
    let x0=0.3,col=false,heat=0.6,run=false;
    const cv=canvas(root,420),box=$('div',{class:'ctl'});
    let nPot=2,xPot=x0,dist=0,nDist=0,time=0;const hist=[];
    const rd=read([['沸騰溫度','–'],['餾出液乙醇比例','–'],['燒瓶內乙醇比例','–'],['已收集餾出液','0 mL']]);
    const sX=slider('乙醇莫耳分率',0.05,0.8,0.05,x0,v=>(v*100).toFixed(0)+' %',v=>{x0=v;reset();});
    const sH=slider('加熱強度',0.2,1,0.05,heat,v=>(v*100).toFixed(0)+' %',v=>heat=v);
    const cb=$('input',{type:'checkbox'});cb.onchange=()=>{col=cb.checked;};
    const go=$('button',{class:'pri'},'開始加熱'),rs=$('button',{},'重來');
    go.onclick=()=>{run=!run;go.textContent=run?'停止加熱':'繼續加熱';};rs.onclick=()=>reset();
    function reset(){nPot=2;xPot=x0;dist=0;nDist=0;time=0;hist.length=0;run=false;go.textContent='開始加熱';}
    const Tb=x=>100-21.6*Math.pow(Math.max(0,x),0.6);
    const yEq=x=>{const a=1+3.5*(1-x)+0.0;return a*x/(1+(a-1)*x);};
    const yOut=x=>{let y=yEq(x);if(col){for(let i=0;i<3;i++)y=yEq(y);}return Math.min(.97,y);};
    box.append(sX.row,sH.row,$('div',{class:'row'},[$('label',{},[cb,' 加分餾柱（多次氣液平衡）'])]),$('div',{class:'row'},[go,rs]),rd.el,
      $('div',{class:'note'},'乙醇（78.4℃）沸點低於水（100℃），蒸氣中乙醇比例高於溶液，所以先餾出乙醇較多的液體。分餾柱讓蒸氣反覆冷凝再汽化，每一次都再濃縮一次，分離更好。實際上乙醇水溶液有共沸點（約 95.6 mol% 乙醇），單靠蒸餾無法超過。'));
    root.append(box);
    const stop=loop(dt=>{
      if(run&&nPot>0.25){const dn=heat*0.04*dt;const y=yOut(xPot);const eth=nPot*xPot-dn*y;nPot-=dn;nDist+=dn;dist+=dn*(y*58+(1-y)*18)/0.9;xPot=Math.max(0,eth/nPot);time+=dt;
        hist.push([time,Tb(xPot),y]);}
      const y=yOut(xPot);
      rd.set(0,Tb(xPot).toFixed(1)+' ℃');rd.set(1,(y*100).toFixed(0)+' %');rd.set(2,(xPot*100).toFixed(0)+' %');rd.set(3,dist.toFixed(0)+' mL');
      const {ctx,c}=cv,W=c.W,H=c.H;ctx.clearRect(0,0,W,H);
      const fx=W*.14,fy=H*.45;
      ctx.strokeStyle='#789';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(fx,fy+60,50,0,7);ctx.stroke();ctx.strokeRect(fx-12,fy-40,24,50);
      ctx.fillStyle='rgba(190,225,245,.65)';ctx.beginPath();ctx.arc(fx,fy+60,48,0,3.14);ctx.fill();
      if(run){for(let i=0;i<6;i++){ctx.fillStyle='rgba(120,180,220,.6)';ctx.beginPath();ctx.arc(fx-30+i*12,fy+78-((performance.now()/6+i*30)%40),3,0,7);ctx.fill();}}
      ctx.fillStyle='#f4a04a';ctx.beginPath();ctx.moveTo(fx-16,fy+122);ctx.lineTo(fx,fy+(run?96:112));ctx.lineTo(fx+16,fy+122);ctx.fill();
      if(col){ctx.fillStyle='#dfe6ea';ctx.fillRect(fx-8,fy-130,16,95);for(let i=0;i<8;i++){ctx.strokeStyle='#9ab';ctx.beginPath();ctx.moveTo(fx-8,fy-125+i*11);ctx.lineTo(fx+8,fy-117+i*11);ctx.stroke();}}
      const top=col?fy-130:fy-40;
      // 溫度計
      ctx.strokeStyle='#c44';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(fx+22,top+6);ctx.lineTo(fx+22,top-30);ctx.stroke();ctx.fillStyle='#223';ctx.font='13px sans-serif';ctx.fillText(Tb(xPot).toFixed(1)+'℃',fx+28,top-14);
      // 導管、冷凝管
      ctx.strokeStyle='#789';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(fx,top);ctx.lineTo(fx,top-26);ctx.lineTo(W*.46,top-26);ctx.lineTo(W*.62,fy+10);ctx.stroke();
      ctx.fillStyle=run?'rgba(100,170,230,.35)':'rgba(180,210,230,.25)';ctx.save();ctx.translate(W*.54,fy-8);ctx.rotate(.45);ctx.fillRect(-60,-9,120,18);ctx.restore();
      // 收集
      const cy=fy+30,ch=110,lv=Math.min(ch-6,dist/60*ch);
      ctx.strokeStyle='#789';ctx.lineWidth=2.5;ctx.strokeRect(W*.62,cy,48,ch);ctx.fillStyle=`rgba(${Math.round(190-y*60)},225,245,.8)`;ctx.fillRect(W*.62+2,cy+ch-lv,44,lv);
      ctx.fillStyle='#445';ctx.fillText('餾出液',W*.62-2,cy+ch+16);
      // 溫度曲線
      const gx=W*.7,gy=20,gw=W*.27,gh=H*.5;ctx.strokeStyle='#bbb';ctx.lineWidth=1;ctx.strokeRect(gx,gy,gw,gh);ctx.fillStyle='#667';ctx.font='11px sans-serif';ctx.fillText('沸騰溫度 (℃)',gx,gy-4);ctx.fillText('78',gx-16,gy+gh);ctx.fillText('100',gx-22,gy+8);
      ctx.strokeStyle='#0f8f7e';ctx.lineWidth=2;ctx.beginPath();const tm=Math.max(5,time);hist.forEach((h,i)=>{const X=gx+gw*h[0]/tm,Y=gy+gh*(1-(h[1]-78)/22);i?ctx.lineTo(X,Y):ctx.moveTo(X,Y);});ctx.stroke();
      ctx.strokeStyle='#e0792f';ctx.beginPath();hist.forEach((h,i)=>{const X=gx+gw*h[0]/tm,Y=gy+gh*(1-h[2]);i?ctx.lineTo(X,Y):ctx.moveTo(X,Y);});ctx.stroke();ctx.fillStyle='#e0792f';ctx.fillText('橘：餾出液乙醇比例',gx,gy+gh+14);
    });return ()=>stop();
  }};
// ================= 凝固點下降／沸點上升 =================
const colligative={
  id:'colligative', ico:'❄️', name:'凝固點下降與沸點上升', ch:'選修化學 I 3-3 溶液的依數性質', desc:'比較純水與不同溶質溶液的冷卻曲線，量測凝固點下降並計算莫耳質量。',
  mount(root){
    const SOL={none:['純水',0,1],nacl:['NaCl',1,2],glu:['葡萄糖',1,1],cacl2:['CaCl₂',1,3],urea:['尿素',1,1]};
    let sol='nacl',m=1,mode='f',t=0,running=true;
    const cv=canvas(root,400),box=$('div',{class:'ctl'});
    const rd=read([['理論 ΔT','–'],['凝固點／沸點','–'],['凡特何夫因子 i','–'],['目前溫度','–']]);
    const sM=slider('溶質濃度',0.2,3,0.1,m,v=>v.toFixed(1)+' m',v=>{m=v;rs();});
    const cS=chips(Object.keys(SOL).map(k=>[k,SOL[k][0]]),sol,k=>{sol=k;rs();});
    const cM=chips([['f','凝固點下降（冷卻）'],['b','沸點上升（加熱）']],mode,k=>{mode=k;rs();});
    const rb=$('button',{},'重做');rb.onclick=()=>rs();function rs(){t=0;}
    box.append(cM,cS,sM.row,rd.el,rb,$('div',{class:'eq'},'ΔTf = Kf · m · i　ΔTb = Kb · m · i'),
      $('div',{class:'note'},'水的 Kf = 1.86 ℃·kg/mol，Kb = 0.512 ℃·kg/mol。依數性質只和溶質粒子數有關，與種類無關；電解質會解離，粒子數增加，所以 i > 1。'));
    root.append(box);
    function curve(tt,mm,i,Tpure,rate,freeze){ // 溫度函數：freeze=true 冷卻到凝固點，持平（純）或緩降（溶液）
      const dT=(freeze?1.86:0.512)*mm*i,Tphase=freeze?Tpure-dT:Tpure+dT;
      if(freeze){const t1=(20-Tphase)/rate;if(tt<t1)return 20-rate*tt;const tp=tt-t1;return mm*i===0?Tphase:Tphase-0.18*Math.min(tp,60)*(mm*i>0?1:0)*0.5+0;}
      const t1=(Tphase-20)/rate;return tt<t1?20+rate*tt:Tphase+0.001*(tt-t1);}
    const stop=loop(dt=>{
      t+=dt*6;const s=SOL[sol],mm=sol==='none'?0:m,i=s[2];
      const fr=mode==='f',dT=(fr?1.86:0.512)*mm*i,Tf=fr?-dT:100+dT;
      rd.set(0,dT.toFixed(2)+' ℃');rd.set(1,Tf.toFixed(2)+' ℃');rd.set(2,i);
      const T=curve(t,mm,i,fr?0:100,fr?0.5:0.9,fr);rd.set(3,T.toFixed(1)+' ℃');
      const {ctx,c}=cv,W=c.W,H=c.H;ctx.clearRect(0,0,W,H);
      const gx=W*.12,gy=20,gw=W*.84,gh=H-60;ctx.strokeStyle='#bbb';ctx.strokeRect(gx,gy,gw,gh);
      const lo=fr?-8:20,hi=fr?22:112;ctx.fillStyle='#667';ctx.font='12px sans-serif';
      for(let k=lo;k<=hi;k+=fr?5:20){const y=gy+gh*(1-(k-lo)/(hi-lo));ctx.fillText(k,gx-26,y+4);ctx.strokeStyle='#eee';ctx.beginPath();ctx.moveTo(gx,y);ctx.lineTo(gx+gw,y);ctx.stroke();}
      ctx.fillText('時間 →',gx+gw/2-16,gy+gh+24);
      const tmax=fr?90:110,draw=(mm2,i2,col,w)=>{ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();let first=true;for(let tt=0;tt<=Math.min(t,tmax);tt+=.5){const v=curve(tt,mm2,i2,fr?0:100,fr?0.5:0.9,fr),X=gx+gw*tt/tmax,Y=gy+gh*(1-(Math.max(lo,Math.min(hi,v))-lo)/(hi-lo));first?ctx.moveTo(X,Y):ctx.lineTo(X,Y);first=false;}ctx.stroke();};
      draw(0,1,'#3b82f6',2);if(sol!=='none')draw(mm,i,'#e0792f',2.5);
      ctx.fillStyle='#3b82f6';ctx.fillText('純水',gx+8,gy+14);ctx.fillStyle='#e0792f';ctx.fillText(s[0]+'溶液',gx+50,gy+14);
      ctx.setLineDash([4,4]);ctx.strokeStyle='#e0792f';const yf=gy+gh*(1-(Tf-lo)/(hi-lo));ctx.beginPath();ctx.moveTo(gx,yf);ctx.lineTo(gx+gw,yf);ctx.stroke();ctx.setLineDash([]);
    });return ()=>stop();
  }};
// ================= 格雷姆擴散 =================
const diffusion={
  id:'graham', ico:'💨', name:'氣體擴散（格雷姆定律）', ch:'選修化學 I 2-3 氣體的擴散', desc:'長管兩端同時放入兩種氣體，白煙出現的位置驗證擴散速率與莫耳質量的關係。',
  mount(root){
    const B={NH3:['NH₃',17],MA:['CH₃NH₂',31]},A={HCl:['HCl',36.5],HBr:['HBr',80.9],HI:['HI',127.9]};
    let b='NH3',a='HCl',t=0;
    const cv=canvas(root,300),box=$('div',{class:'ctl'});
    const rd=read([['A 氣體擴散距離','–'],['B 氣體擴散距離','–'],['白煙位置（距左端）','–'],['速率比 rA／rB','–']]);
    const cB=chips(Object.keys(B).map(k=>[k,B[k][0]+'（左）']),b,k=>{b=k;t=0;});
    const cA=chips(Object.keys(A).map(k=>[k,A[k][0]+'（右）']),a,k=>{a=k;t=0;});
    const rb=$('button',{class:'pri'},'重新擴散');rb.onclick=()=>t=0;
    box.append(cB,cA,rb,rd.el,$('div',{class:'eq'},'r₁／r₂ = √(M₂／M₁)'),$('div',{class:'note'},'兩氣體相遇處生成 NH₄Cl 白煙（或對應的鹽）。較輕的氣體走得更遠，所以白煙出現在靠近較重氣體的一端。'));
    root.append(box);
    const stop=loop(dt=>{
      t+=dt;const M1=B[b][1],M2=A[a][1],L=100;const f=Math.sqrt(M2)/(Math.sqrt(M1)+Math.sqrt(M2)); // 左氣體走距離比例
      const dMeet=L*f,tMeet=4,p=Math.min(1,t/tMeet);
      rd.set(0,(dMeet*p).toFixed(1)+' cm');rd.set(1,((L-dMeet)*p).toFixed(1)+' cm');rd.set(2,dMeet.toFixed(1)+' cm');rd.set(3,Math.sqrt(M2/M1).toFixed(2));
      const {ctx,c}=cv,W=c.W,H=c.H;ctx.clearRect(0,0,W,H);const x0=W*.06,w=W*.88,y=H*.4,h=60;
      ctx.fillStyle='#f3f8fb';ctx.fillRect(x0,y,w,h);ctx.strokeStyle='#789';ctx.lineWidth=3;ctx.strokeRect(x0,y,w,h);
      ctx.fillStyle='#e0792f';ctx.fillRect(x0-14,y+8,14,h-16);ctx.fillStyle='#2a8fbd';ctx.fillRect(x0+w,y+8,14,h-16);
      const xm=x0+w*f*p;ctx.fillStyle='rgba(224,121,47,.28)';ctx.fillRect(x0,y,w*f*p,h);ctx.fillStyle='rgba(42,143,189,.28)';ctx.fillRect(x0+w-w*(1-f)*p,y,w*(1-f)*p,h);
      if(p>=1){ctx.fillStyle='rgba(255,255,255,.95)';ctx.fillRect(x0+w*f-7,y+2,14,h-4);ctx.strokeStyle='#999';ctx.lineWidth=1;ctx.strokeRect(x0+w*f-7,y+2,14,h-4);ctx.fillStyle='#223';ctx.font='13px sans-serif';ctx.fillText('白煙',x0+w*f-12,y-8);}
      ctx.fillStyle='#223';ctx.font='13px sans-serif';ctx.fillText(B[b][0]+'（M='+B[b][1]+'）',x0,y+h+24);ctx.fillText(A[a][0]+'（M='+A[a][1]+'）',x0+w-120,y+h+24);
      for(let i=0;i<=10;i++){ctx.fillStyle='#667';ctx.font='10px sans-serif';ctx.fillText(i*10,x0+w*i/10-6,y-24);ctx.fillRect(x0+w*i/10,y-20,1,6);}
    });return ()=>stop();
  }};
// ================= 量熱：中和熱 =================
const calorimetry={
  id:'calorimetry', ico:'🌡️', name:'中和熱量熱實驗', ch:'選修化學 I 1-3 反應熱', desc:'杯式量熱計混合酸鹼，由溫度變化計算中和熱，並看熱損失的影響。',
  mount(root){
    const PAIR={ss:['HCl + NaOH（強酸強鹼）',-57.1],ws:['CH₃COOH + NaOH（弱酸強鹼）',-52.4],wb:['HCl + NH₃（強酸弱鹼）',-52.2]};
    let pr='ss',c=1,V=50,loss=3,t=-10;
    const cv=canvas(root,380),box=$('div',{class:'ctl'});
    const rd=read([['反應物質的量','–'],['最高溫度 ΔT','–'],['量得 ΔH','–'],['標準值 ΔH','–']]);
    const cP=chips(Object.keys(PAIR).map(k=>[k,PAIR[k][0]]),pr,k=>{pr=k;t=-10;});
    const sC=slider('酸、鹼濃度',0.2,2,0.1,c,v=>v.toFixed(1)+' M',v=>{c=v;t=-10;});
    const sV=slider('各取體積',25,100,5,V,v=>v+' mL',v=>{V=v;t=-10;});
    const sL=slider('熱損失',0,15,1,loss,v=>v+' %',v=>{loss=v;t=-10;});
    const mix=$('button',{class:'pri'},'混合並記錄');mix.onclick=()=>{t=0;};
    box.append(cP,sC.row,sV.row,sL.row,mix,rd.el,$('div',{class:'eq'},'q = m·c·ΔT　ΔH = −q／n'),
      $('div',{class:'note'},'假設溶液比熱 4.18 J/g·℃、密度 1 g/mL。杯式量熱計不是完全絕熱，熱損失使 ΔT 偏小，量得的放熱量低於真實值；弱酸或弱鹼在中和時還要消耗熱量使其解離，所以放熱比 −57.1 kJ/mol 少。'));
    root.append(box);
    const stop=loop(dt=>{if(t>=0)t+=dt*3;
      const n=c*V/1000,mass=2*V,dH=PAIR[pr][1],qTrue=-dH*1000*n,dT=qTrue*(1-loss/100)/(mass*4.18);
      const T=tt=>tt<0?25:25+dT*(1-Math.exp(-tt/2))*Math.exp(-tt/150);
      const tmax=60,pk=Math.max(...Array.from({length:61},(_,i)=>T(i))),dTm=pk-25;
      rd.set(0,(n*1000).toFixed(0)+' mmol');rd.set(1,t<0?'–':dTm.toFixed(2)+' ℃');rd.set(2,t<0?'–':(-(mass*4.18*dTm)/n/1000).toFixed(1)+' kJ/mol');rd.set(3,dH+' kJ/mol');
      const {ctx,c2}=[0];const cc=cv.c,x=cv.ctx,W=cc.W,H=cc.H;x.clearRect(0,0,W,H);
      const gx=W*.45,gy=20,gw=W*.5,gh=H-70;x.strokeStyle='#bbb';x.strokeRect(gx,gy,gw,gh);x.fillStyle='#667';x.font='12px sans-serif';
      const lo=22,hi=Math.max(32,pk+2);for(let k=lo;k<=hi;k+=2){const y=gy+gh*(1-(k-lo)/(hi-lo));x.fillText(k,gx-22,y+4);}
      x.fillText('時間 (min)',gx+gw/2-24,gy+gh+30);
      x.strokeStyle='#e0792f';x.lineWidth=2.5;x.beginPath();for(let tt=-10;tt<=Math.max(-10,Math.min(tmax,t));tt+=.5){const X=gx+gw*(tt+10)/(tmax+10),Y=gy+gh*(1-(T(tt)-lo)/(hi-lo));tt===-10?x.moveTo(X,Y):x.lineTo(X,Y);}x.stroke();
      // 杯子
      const bx=W*.12,by=H*.35;x.strokeStyle='#789';x.lineWidth=3;x.strokeRect(bx,by,120,130);x.fillStyle='rgba(190,225,245,.55)';x.fillRect(bx+2,by+30,116,98);
      x.fillStyle='#c44';x.fillRect(bx+60,by-60,5,120);const cur=t<0?25:T(t);x.fillStyle='#223';x.fillText(cur.toFixed(1)+' ℃',bx+70,by-30);
      x.fillStyle='#667';x.fillText('杯式量熱計',bx+20,by+155);
    });return ()=>stop();
  }};
// ================= 溶解度與再結晶 =================
const solubility={
  id:'solubility', ico:'💎', name:'溶解度曲線與再結晶', ch:'必修化學 3-3 溶解度', desc:'用溶解度曲線判斷飽和、過飽和，降溫時能析出多少晶體。',
  mount(root){
    const DAT={KNO3:['KNO₃',[13.3,31.6,63.9,110,169,246]],NaCl:['NaCl',[35.7,35.9,36.4,37.1,38,39.2]],KCl:['KCl',[28,34,40,45.5,51.1,56.7]],K2Cr2O7:['K₂Cr₂O₇',[4.7,12.3,26.3,45.6,73,102]]};
    const TS=[0,20,40,60,80,100];let salt='KNO3',m=60,T=80;
    const S=(s,t)=>{const a=DAT[s][1],i=Math.min(4,Math.floor(t/20)),f=(t-TS[i])/20;return a[i]+(a[i+1]-a[i])*f;};
    const cv=canvas(root,400),box=$('div',{class:'ctl'});
    const rd=read([['此溫度溶解度（g/100g 水）','–'],['溶解','–'],['析出晶體','–'],['狀態','–']]);
    const cs=chips(Object.keys(DAT).map(k=>[k,DAT[k][0]]),salt,k=>salt=k);
    const sM=slider('加入質量（100 g 水）',10,200,5,m,v=>v+' g',v=>m=v);
    const sT=slider('溫度',0,100,1,T,v=>v+' ℃',v=>T=v);
    box.append(cs,sM.row,sT.row,rd.el,$('div',{class:'note'},'做法：先在高溫把鹽完全溶解，再降溫，曲線以下代表不飽和，曲線上為飽和，降到曲線下方時多餘的量會結晶析出。KNO₃ 隨溫度變化大，適合再結晶；NaCl 變化小，只能靠蒸發水分。'));
    root.append(box);
    const stop=loop(()=>{
      const s=S(salt,T),dis=Math.min(m,s),ppt=Math.max(0,m-s);
      rd.set(0,s.toFixed(1));rd.set(1,dis.toFixed(1)+' g');rd.set(2,ppt.toFixed(1)+' g');rd.set(3,ppt>0.05?'飽和（有晶體）':m>s-0.5?'剛好飽和':'不飽和');
      const {ctx,c}=cv,W=c.W,H=c.H;ctx.clearRect(0,0,W,H);
      const gx=W*.42,gy=20,gw=W*.54,gh=H-70,mx=Math.max(120,...DAT[salt][1])*1;ctx.strokeStyle='#bbb';ctx.strokeRect(gx,gy,gw,gh);ctx.fillStyle='#667';ctx.font='12px sans-serif';
      const ym=Math.max(120,m*1.2);for(let k=0;k<=ym;k+=ym>150?50:20){const y=gy+gh*(1-k/ym);ctx.fillText(k,gx-28,y+4);ctx.strokeStyle='#eee';ctx.beginPath();ctx.moveTo(gx,y);ctx.lineTo(gx+gw,y);ctx.stroke();}
      for(let k=0;k<=100;k+=20)ctx.fillText(k,gx+gw*k/100-6,gy+gh+16);ctx.fillText('溫度 ℃',gx+gw/2-16,gy+gh+34);ctx.fillText('g／100 g 水',gx,gy-4);
      ctx.strokeStyle='#0f8f7e';ctx.lineWidth=2.5;ctx.beginPath();for(let t=0;t<=100;t+=2){const X=gx+gw*t/100,Y=gy+gh*(1-S(salt,t)/ym);t?ctx.lineTo(X,Y):ctx.moveTo(X,Y);}ctx.stroke();
      ctx.fillStyle='#e0792f';ctx.beginPath();ctx.arc(gx+gw*T/100,gy+gh*(1-m/ym),6,0,7);ctx.fill();
      const bx=W*.08,by=H*.3,bw=W*.24;ctx.strokeStyle='#789';ctx.lineWidth=3;ctx.strokeRect(bx,by,bw,150);ctx.fillStyle=`rgba(${Math.round(190-T*.4)},225,245,.5)`;ctx.fillRect(bx+2,by+30,bw-4,118);
      ctx.fillStyle='#f4f6f8';ctx.strokeStyle='#9ab';ctx.lineWidth=1;const nx=Math.min(40,Math.round(ppt/4));for(let i=0;i<nx;i++){const x=bx+8+((i*37)%(bw-24)),y=by+138-((i*13)%12);ctx.beginPath();ctx.rect(x,y,7,7);ctx.fill();ctx.stroke();}
      ctx.fillStyle='#223';ctx.font='13px sans-serif';ctx.fillText(DAT[salt][0]+' '+m+' g ＋ 水 100 g　'+T+' ℃',bx-4,by+180);
    });return ()=>stop();
  }};
// ================= 丁達爾效應 =================
const tyndall={
  id:'tyndall', ico:'🔦', name:'膠體與丁達爾效應', ch:'選修化學 I 3-4 膠體溶液', desc:'用雷射光照射不同分散系，比較光束是否可見，並觀察粒子大小與布朗運動。',
  mount(root){
    const S={nacl:['食鹽水（溶液）',0.5,false,'離子或小分子，直徑 < 1 nm，不散射可見光'],starch:['澱粉溶液（膠體）',20,true,'膠體粒子 1～100 nm，散射可見光，光束清楚可見'],sol:['氫氧化鐵溶膠',50,true,'帶正電的膠體，丁達爾效應明顯，加電解質會凝聚'],milk:['牛奶（乳濁液/膠體）',80,true,'脂肪粒子較大，散射強'],mud:['泥水（懸浮液）',2000,true,'粒子 > 100 nm，不穩定，靜置會沉澱，光束散射且混濁']};
    let k='starch';
    const cv=canvas(root,340),box=$('div',{class:'ctl'}),info=$('div',{class:'note'});
    const cs=chips(Object.keys(S).map(x=>[x,S[x][0]]),k,x=>{k=x;upd();});
    function upd(){const s=S[k];info.innerHTML=`<b>${s[0]}</b>：粒子直徑約 ${s[1]<1?'< 1':s[1]} nm。${s[3]}。${s[2]?'<br>有<b>丁達爾效應</b>。':'<br><b>沒有</b>丁達爾效應。'}`;}upd();
    box.append(cs,info,$('div',{class:'note'},'丁達爾效應只能區分溶液與膠體／懸浮液，不能用來區分膠體與懸浮液；後者要看是否穩定、能否通過濾紙（膠體可通過，懸浮粒子不行）。'));root.append(box);
    const ps=Array.from({length:120},()=>({x:Math.random(),y:Math.random(),a:Math.random()*6}));
    const stop=loop((dt,t)=>{
      const s=S[k],{ctx,c}=cv,W=c.W,H=c.H;ctx.clearRect(0,0,W,H);
      const bx=W*.3,by=H*.28,bw=W*.5,bh=H*.55;
      ctx.fillStyle='#223';ctx.fillRect(W*.04,by+bh*.45,50,24);ctx.fillStyle='#e22';ctx.fillRect(W*.04+50,by+bh*.45+9,6,6);
      ctx.strokeStyle='#789';ctx.lineWidth=3;ctx.strokeRect(bx,by,bw,bh);ctx.fillStyle=k==='sol'?'rgba(220,150,90,.35)':k==='mud'?'rgba(150,110,70,.55)':k==='milk'?'rgba(250,250,250,.8)':'rgba(205,230,245,.45)';ctx.fillRect(bx+2,by+20,bw-4,bh-22);
      // 光束
      const bright=s[2]?(k==='mud'?.8:1):0;ctx.strokeStyle='rgba(255,40,40,.9)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(W*.04+56,by+bh*.45+12);ctx.lineTo(bx,by+bh*.45+12);ctx.stroke();
      ctx.strokeStyle=`rgba(255,60,60,${.85*bright+.12*(1-bright)*0})`;ctx.lineWidth=bright?9:2;ctx.globalAlpha=bright?.55:.0;ctx.beginPath();ctx.moveTo(bx,by+bh*.45+12);ctx.lineTo(bx+bw,by+bh*.45+12);ctx.stroke();ctx.globalAlpha=1;
      if(!bright){ctx.strokeStyle='rgba(255,40,40,.12)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(bx,by+bh*.45+12);ctx.lineTo(bx+bw,by+bh*.45+12);ctx.stroke();}
      // 粒子（布朗運動）
      const sz=Math.max(1,Math.min(7,Math.log10(s[1]*20)*2));ctx.fillStyle=k==='mud'?'#7a5a35':'#4a6a85';
      ps.forEach((p,i)=>{if(k==='nacl'&&i>40)return;p.x+=(Math.random()-.5)*.012;p.y+=(Math.random()-.5)*.012;p.x=Math.max(0,Math.min(1,p.x));p.y=Math.max(0,Math.min(1,p.y));
        ctx.beginPath();ctx.arc(bx+8+p.x*(bw-16),by+28+p.y*(bh-36),k==='nacl'?1.2:sz*.7,0,7);ctx.fill();});
      ctx.fillStyle='#667';ctx.font='12px sans-serif';ctx.fillText('雷射筆',W*.04,by+bh*.45+46);ctx.fillText(s[0],bx,by+bh+20);
    });return ()=>stop();
  }};
// ================= 氫原子光譜 =================
const spectrum={
  id:'spectrum', ico:'🌈', name:'氫原子光譜（波耳模型）', ch:'選修化學 II 1-1 氫原子光譜與波耳模型', desc:'選擇電子躍遷的能階，計算光子能量與波長，對照巴耳麥系的可見光譜線。',
  mount(root){
    let nu=3,nl=2;const R=1.097e7;
    const cv=canvas(root,400),box=$('div',{class:'ctl'});
    const rd=read([['光子能量 ΔE','–'],['波長 λ','–'],['光譜系','–'],['區域','–']]);
    const sU=slider('高能階 nᵢ',2,7,1,nu,v=>'n = '+v,v=>{nu=v;if(nl>=nu){nl=nu-1;sL.set(nl);}});
    const sL=slider('低能階 n_f',1,6,1,nl,v=>'n = '+v,v=>{nl=v;if(nu<=nl){nu=nl+1;sU.set(nu);}});
    box.append(sU.row,sL.row,rd.el,$('div',{class:'eq'},'1／λ = R(1／n_f² − 1／nᵢ²)　E = −13.6／n² eV'),
      $('div',{class:'note'},'電子從高能階躍遷到低能階時放出光子。n_f = 1 為來曼系（紫外）、n_f = 2 為巴耳麥系（有 4 條可見光）、n_f = 3 為帕申系（紅外）。能階是量子化的，所以光譜是不連續的線。'));
    root.append(box);
    const wl2rgb=w=>{let r=0,g=0,b=0;if(w>=380&&w<440){r=-(w-440)/60;b=1}else if(w<490){g=(w-440)/50;b=1}else if(w<510){g=1;b=-(w-510)/20}else if(w<580){r=(w-510)/70;g=1}else if(w<645){r=1;g=-(w-645)/65}else if(w<=780){r=1}
      const f=w<420?.3+.7*(w-380)/40:w>700?.3+.7*(780-w)/80:1;return `rgb(${Math.round(255*r*f)},${Math.round(255*g*f)},${Math.round(255*b*f)})`;};
    const stop=loop((dt,t)=>{
      const inv=R*(1/(nl*nl)-1/(nu*nu)),lam=1e9/inv,E=13.6*(1/(nl*nl)-1/(nu*nu));
      rd.set(0,E.toFixed(2)+' eV');rd.set(1,lam.toFixed(0)+' nm');rd.set(2,nl===1?'來曼系':nl===2?'巴耳麥系':nl===3?'帕申系':'更長波長系');rd.set(3,lam<380?'紫外線':lam>780?'紅外線':'可見光');
      const {ctx,c}=cv,W=c.W,H=c.H;ctx.clearRect(0,0,W,H);
      const ex=W*.08,ew=W*.4,ey=24,eh=H*.55;ctx.fillStyle='#667';ctx.font='12px sans-serif';
      for(let n=1;n<=7;n++){const E2=-13.6/(n*n),y=ey+eh*(E2/-13.6)*0+ey+eh*(1-(1-1/(n*n)))*0;const yy=ey+eh*(1-(1-1/(n*n))/(1))*1;
        const Y=ey+eh*(1/(n*n)>0?(1-(1-1/(n*n))):0);ctx.strokeStyle=(n===nu||n===nl)?'#0f8f7e':'#bbb';ctx.lineWidth=(n===nu||n===nl)?3:1.5;ctx.beginPath();ctx.moveTo(ex,ey+eh-(eh*(1-1/(n*n))));ctx.lineTo(ex+ew,ey+eh-(eh*(1-1/(n*n))));ctx.stroke();ctx.fillText('n='+n+'  '+(-13.6/(n*n)).toFixed(2)+' eV',ex+ew+6,ey+eh-(eh*(1-1/(n*n)))+4);}
      const yU=ey+eh-(eh*(1-1/(nu*nu))),yL=ey+eh-(eh*(1-1/(nl*nl))),xm=ex+ew/2;
      ctx.strokeStyle=lam>=380&&lam<=780?wl2rgb(lam):'#666';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(xm,yU);ctx.lineTo(xm,yL);ctx.stroke();ctx.beginPath();ctx.moveTo(xm,yL);ctx.lineTo(xm-7,yL-10);ctx.lineTo(xm+7,yL-10);ctx.closePath();ctx.fillStyle=ctx.strokeStyle;ctx.fill();
      const ph=((t*1.2)%1);ctx.fillStyle=ctx.strokeStyle;ctx.beginPath();ctx.arc(xm+10+ph*60,yL+(yU-yL)/2*(1-ph)*0+ (yL+yU)/2,4,0,7);ctx.fill();
      // 光譜帶
      const sx=W*.08,sy=H*.78,sw=W*.84,sh=50,lo=380,hi=780;ctx.fillStyle='#111';ctx.fillRect(sx,sy,sw,sh);
      for(const [nn,w] of [[3,656],[4,486],[5,434],[6,410]]){const x=sx+sw*(w-lo)/(hi-lo);ctx.fillStyle=wl2rgb(w);ctx.fillRect(x-1.5,sy,3,sh);ctx.fillStyle='#667';ctx.font='11px sans-serif';ctx.fillText(w+'',x-10,sy+sh+14);}
      if(lam>=lo&&lam<=hi){const x=sx+sw*(lam-lo)/(hi-lo);ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.strokeRect(x-4,sy-6,8,sh+12);}
      ctx.fillStyle='#223';ctx.font='12px sans-serif';ctx.fillText('可見光區的巴耳麥線（nm）',sx,sy-12);
    });return ()=>stop();
  }};
export default [distill,colligative,diffusion,calorimetry,solubility,tyndall,spectrum];
