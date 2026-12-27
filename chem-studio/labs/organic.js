import { $, canvas, loop, slider, chips, read } from '../ui.js';
// ===== 紙層析 =====
const chroma={
  id:'chroma', ico:'🖍️', name:'紙層析法', ch:'必修化學 1-1 物質的分離', desc:'讓色素在濾紙上隨展開液移動，依 Rf 值鑑定成分。',
  mount(root){
    const S={ink:['黑色墨水',[['藍',.15,'#2a5fd0'],['紅',.38,'#d83a3a'],['黃',.62,'#f2c81d']]],leaf:['綠葉色素',[['葉綠素 b（黃綠）',.42,'#a6c04a'],['葉綠素 a（藍綠）',.55,'#2f8f6b'],['葉黃素（黃）',.72,'#e9c93a'],['胡蘿蔔素（橙）',.95,'#f08a1f']]],food:['食用色素混合',[['藍 1 號',.2,'#2d79d8'],['紅 40 號',.45,'#e0343a'],['黃 5 號',.7,'#f3c020']]]};
    let k='leaf',pol=1,prog=0;
    const cv=canvas(root,420),box=$('div',{class:'ctl'}),tbl=$('table');
    const cs=chips(Object.keys(S).map(x=>[x,S[x][0]]),k,x=>{k=x;prog=0;});
    const sP=slider('展開液極性',0.6,1.2,0.05,pol,v=>v<.85?'偏非極性':v>1.05?'偏極性':'中等',v=>{pol=v;});
    const go=$('button',{class:'pri'},'重新展開');go.onclick=()=>prog=0;
    box.append(cs,sP.row,go,tbl,$('div',{class:'eq'},'Rf = 色素移動距離／溶劑前緣移動距離'),$('div',{class:'note'},'各色素對濾紙（極性固定相）的吸附力與在展開液中的溶解度不同，所以移動速度不同。Rf 值在固定條件下是物質的特徵，可用來鑑定。起始線要用鉛筆畫，且點樣不可浸入展開液。'));root.append(box);
    const stop=loop(dt=>{prog=Math.min(1,prog+dt*.12);
      tbl.innerHTML='<tr><th>色素</th><th>Rf</th></tr>'+S[k][1].map(c=>`<tr><td>${c[0]}</td><td>${Math.min(.99,c[1]*pol).toFixed(2)}</td></tr>`).join('');
      const {ctx,c}=cv,W=c.W,H=c.H;ctx.clearRect(0,0,W,H);const px=W*.3,pw=W*.28,py=30,ph=H-80;
      ctx.fillStyle='#fffdf5';ctx.fillRect(px,py,pw,ph);ctx.strokeStyle='#bbb';ctx.strokeRect(px,py,pw,ph);
      ctx.fillStyle='rgba(190,225,245,.55)';ctx.fillRect(px-30,py+ph*.88,pw+60,ph*.14+20);ctx.strokeStyle='#789';ctx.lineWidth=3;ctx.strokeRect(px-30,py+ph*.88,pw+60,ph*.14+20);
      const base=py+ph*.82,front=ph*.78*prog;ctx.strokeStyle='#777';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(px,base);ctx.lineTo(px+pw,base);ctx.stroke();ctx.fillStyle='#667';ctx.font='12px sans-serif';ctx.fillText('起始線',px+pw+6,base+4);
      ctx.fillStyle='rgba(120,180,220,.28)';ctx.fillRect(px,base-front,pw,front);ctx.strokeStyle='#4a90c0';ctx.beginPath();ctx.moveTo(px,base-front);ctx.lineTo(px+pw,base-front);ctx.stroke();ctx.fillStyle='#4a90c0';ctx.fillText('溶劑前緣',px+pw+6,base-front+4);
      S[k][1].forEach(([n,rf,col])=>{const d=front*Math.min(.99,rf*pol);ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(px+pw/2,base-d,12,7+prog*3,0,0,7);ctx.fill();});
      const lx=W*.66;S[k][1].forEach(([n,rf,col],i)=>{ctx.fillStyle=col;ctx.fillRect(lx,50+i*24,14,14);ctx.fillStyle='#223';ctx.fillText(n,lx+20,62+i*24);});
    });return ()=>stop();
  }};
// ===== 酯化反應 =====
const ester={
  id:'ester', ico:'🍏', name:'酯化反應與平衡', ch:'選修化學 V 2-4 羧酸與酯', desc:'乙酸與乙醇酯化，改變用量、催化劑與移除水，看產率與平衡。',
  mount(root){
    let a=1,b=1,cat=true,rm=false,t=0;const K=4;
    const cv=canvas(root,380),box=$('div',{class:'ctl'});
    const rd=read([['乙酸乙酯 (mol)','–'],['對乙酸產率','–'],['平衡時理論產率','–'],['反應時間','–']]);
    const sA=slider('乙酸',0.2,3,0.1,a,v=>v.toFixed(1)+' mol',v=>{a=v;t=0;});
    const sB=slider('乙醇',0.2,3,0.1,b,v=>v.toFixed(1)+' mol',v=>{b=v;t=0;});
    const cb=$('input',{type:'checkbox',checked:true}),cr=$('input',{type:'checkbox'});cb.onchange=()=>{cat=cb.checked;};cr.onchange=()=>{rm=cr.checked;t=0;};
    box.append($('div',{class:'eq'},'CH₃COOH + C₂H₅OH ⇌ CH₃COOC₂H₅ + H₂O　（濃 H₂SO₄，加熱）'),sA.row,sB.row,
      $('div',{class:'row'},[$('label',{},[cb,' 加濃硫酸催化']),$('label',{},[cr,' 持續移除生成的水（吸水劑或蒸餾）'])]),rd.el,
      $('div',{class:'note'},'Kc ≈ 4，酯化反應可逆，不加移除措施時，等莫耳反應物只能達約 67% 產率。增加一種反應物用量，或移除水，都能使平衡右移而提高產率。濃硫酸催化並吸水，但不改變平衡常數。'));root.append(box);
    const eqx=(A,B)=>{const qa=K-1,qb=-K*(A+B),qc=K*A*B;return (-qb-Math.sqrt(qb*qb-4*qa*qc))/(2*qa);};
    const hist=[];let x=0;
    const stop=loop(dt=>{t+=dt;const xe=eqx(a,b),k=cat?.9:.06;
      if(rm){x=Math.min(Math.min(a,b),x+dt*k*(Math.min(a,b)-x)*1.2);}else{x+=(xe-x)*Math.min(1,dt*k);}
      hist.push([t,x]);if(hist.length>1600)hist.shift();
      rd.set(0,x.toFixed(3));rd.set(1,(x/a*100).toFixed(0)+' %');rd.set(2,(rm?Math.min(a,b)/a*100:xe/a*100).toFixed(0)+' %');rd.set(3,t.toFixed(0)+' s');
      const {ctx,c}=cv,W=c.W,H=c.H;ctx.clearRect(0,0,W,H);
      const gx=W*.45,gy=20,gw=W*.5,gh=H-60;ctx.strokeStyle='#bbb';ctx.strokeRect(gx,gy,gw,gh);ctx.fillStyle='#667';ctx.font='12px sans-serif';
      const ymax=Math.max(1,Math.min(a,b));for(let v=0;v<=ymax+.01;v+=ymax>2?1:.5){const y=gy+gh*(1-v/ymax);ctx.fillText(v.toFixed(1),gx-26,y+4);}ctx.fillText('酯的莫耳數',gx,gy-4);ctx.fillText('時間 →',gx+gw/2-16,gy+gh+20);
      ctx.strokeStyle='#0f8f7e';ctx.lineWidth=2.5;ctx.beginPath();const tm=Math.max(10,t);hist.forEach((h,i)=>{const X=gx+gw*h[0]/tm,Y=gy+gh*(1-h[1]/ymax);i?ctx.lineTo(X,Y):ctx.moveTo(X,Y);});ctx.stroke();
      ctx.setLineDash([4,4]);ctx.strokeStyle='#e0792f';const ye=rm?Math.min(a,b):xe;ctx.beginPath();ctx.moveTo(gx,gy+gh*(1-ye/ymax));ctx.lineTo(gx+gw,gy+gh*(1-ye/ymax));ctx.stroke();ctx.setLineDash([]);
      const bx=W*.08,by=H*.25,bw=W*.28,bh=H*.55;ctx.strokeStyle='#789';ctx.lineWidth=3;ctx.strokeRect(bx,by,bw,bh);const f=x/Math.max(a,b,1);
      ctx.fillStyle='rgba(200,230,245,.55)';ctx.fillRect(bx+2,by+bh*.45,bw-4,bh*.55-2);ctx.fillStyle=`rgba(250,210,90,${.15+Math.min(.5,x*.4)})`;ctx.fillRect(bx+2,by+bh*.3,bw-4,bh*.15);
      ctx.fillStyle='#223';ctx.fillText('上層：酯（水果香）',bx,by+bh*.3-6);if(cat){ctx.fillStyle='#8a5a1a';ctx.fillText('+ 濃 H₂SO₄',bx+bw*.2,by+bh+18);}
    });return ()=>stop();
  }};
// ===== 皂化 =====
const soap={
  id:'soap', ico:'🧼', name:'皂化反應與鹽析', ch:'選修化學 V 2-4 羧酸與酯／必修化學 4-2 界面活性劑', desc:'油脂與氫氧化鈉加熱皂化，加食鹽析出肥皂，計算產量。',
  mount(root){
    let fat=10,naoh=2,time=0,stage=0,t=0;const Mf=890,Mna=40;
    const cv=canvas(root,380),box=$('div',{class:'ctl'});
    const rd=read([['油脂轉化率','–'],['理論肥皂產量','–'],['限量試劑','–'],['目前步驟','①加熱皂化']]);
    const sF=slider('油脂（三硬脂酸甘油酯）',2,20,1,fat,v=>v+' g',v=>{fat=v;});
    const sN=slider('NaOH',0.5,5,0.1,naoh,v=>v.toFixed(1)+' g',v=>{naoh=v;});
    const b1=$('button',{class:'pri'},'① 加熱回流'),b2=$('button',{},'② 加飽和食鹽水'),b3=$('button',{},'③ 過濾取肥皂'),b0=$('button',{},'重做');
    b1.onclick=()=>{stage=1;t=0;};b2.onclick=()=>{if(stage>=1)stage=2;};b3.onclick=()=>{if(stage>=2)stage=3;};b0.onclick=()=>{stage=0;t=0;};
    box.append($('div',{class:'eq'},'(C₁₇H₃₅COO)₃C₃H₅ + 3NaOH → 3C₁₇H₃₅COONa + C₃H₅(OH)₃'),sF.row,sN.row,$('div',{class:'row'},[b1,b2,b3,b0]),rd.el,
      $('div',{class:'note'},'皂化是酯的鹼性水解。生成的肥皂（高級脂肪酸鈉）和甘油都溶在水中，加入飽和食鹽水使肥皂的溶解度降低，肥皂浮到液面，這個步驟叫鹽析。肥皂的疏水尾巴溶於油汙、親水頭部朝向水，所以有清潔作用。'));root.append(box);
    const stop=loop(dt=>{if(stage===1)t+=dt;
      const conv=stage>=1?1-Math.exp(-t/5):0,nF=fat/Mf,nN=naoh/Mna,rxn=Math.min(nF,nN/3),lim=nF<nN/3?'油脂':'NaOH',soapG=rxn*3*306;
      rd.set(0,(conv*100).toFixed(0)+' %');rd.set(1,soapG.toFixed(2)+' g');rd.set(2,lim);rd.set(3,['待開始','①加熱皂化','②鹽析','③過濾'][stage]);
      const {ctx,c}=cv,W=c.W,H=c.H;ctx.clearRect(0,0,W,H);const bx=W*.2,by=H*.18,bw=W*.5,bh=H*.68;
      ctx.strokeStyle='#789';ctx.lineWidth=3;ctx.strokeRect(bx,by,bw,bh);
      const lvl=by+bh*.35;ctx.fillStyle='rgba(205,230,245,.55)';ctx.fillRect(bx+2,lvl,bw-4,bh*.65-2);
      if(conv<1)ctx.fillStyle=`rgba(250,225,110,${.65*(1-conv)})`,ctx.fillRect(bx+2,lvl,bw-4,bh*.16);
      if(stage>=1){ctx.fillStyle='#f4a04a';ctx.fillRect(bx+bw*.3,by+bh+6,bw*.4,8);if(stage===1)for(let i=0;i<8;i++){ctx.fillStyle='rgba(255,255,255,.8)';ctx.beginPath();ctx.arc(bx+20+((i*43+performance.now()/10)%(bw-40)),by+bh-20-((performance.now()/9+i*30)%(bh*.6)),3,0,7);ctx.fill();}}
      if(stage>=2){const h=Math.min(1,conv)*soapG*5;ctx.fillStyle='#fffaf0';ctx.fillRect(bx+2,lvl-6-Math.min(40,h),bw-4,Math.min(40,h)+8);ctx.fillStyle='#889';ctx.font='13px sans-serif';ctx.fillText('肥皂浮起（鹽析）',bx+bw+8,lvl-10);}
      if(stage>=3){ctx.fillStyle='#fffaf0';ctx.strokeStyle='#bbb';ctx.fillRect(W*.78,H*.2,70,40);ctx.strokeRect(W*.78,H*.2,70,40);ctx.fillStyle='#223';ctx.fillText('肥皂 '+(soapG*conv).toFixed(2)+' g',W*.75,H*.2+60);}
      ctx.fillStyle='#667';ctx.font='12px sans-serif';ctx.fillText(stage<2?'油脂＋NaOH 水溶液＋乙醇（助溶）':'肥皂＋甘油水溶液',bx,by+bh+34);
    });return ()=>stop();
  }};
// ===== 有機官能基鑑定 =====
const ORG={
 comp:{ald:['乙醛 CH₃CHO'],ket:['丙酮 CH₃COCH₃'],eth:['乙醇 C₂H₅OH'],aa:['乙酸 CH₃COOH'],ph:['苯酚 C₆H₅OH'],ene:['1-戊烯 C₅H₁₀'],fa:['甲酸 HCOOH'],glu:['葡萄糖']},
 reag:{tollens:['多倫試劑 Ag(NH₃)₂⁺（水浴）'],fehling:['斐林試液（加熱）'],br2:['溴水 Br₂'],kmno4:['KMnO₄／H⁺'],fecl3:['FeCl₃ 溶液'],na:['金屬鈉'],nahco3:['NaHCO₃ 溶液'],iodo:['I₂／NaOH（碘仿）']},
 res:{
  ald:{tollens:[1,'管壁出現銀鏡','醛基被氧化成羧酸，Ag⁺ 被還原成 Ag'],fehling:[1,'生成磚紅色 Cu₂O 沉澱','醛基還原 Cu²⁺'],br2:[1,'溴水褪色','醛被溴水氧化'],kmno4:[1,'紫色褪去','醛被氧化'],fecl3:[0,'無變化',''],na:[0,'無氣泡',''],nahco3:[0,'無氣泡',''],iodo:[1,'產生黃色碘仿 CHI₃ 沉澱','含 CH₃CO– 結構']},
  ket:{tollens:[0,'無銀鏡','酮不易被氧化'],fehling:[0,'無沉澱',''],br2:[0,'顏色不變',''],kmno4:[0,'不褪色',''],fecl3:[0,'無變化',''],na:[0,'無氣泡',''],nahco3:[0,'無氣泡',''],iodo:[1,'產生黃色碘仿沉澱','含 CH₃CO– 結構']},
  eth:{tollens:[0,'無銀鏡',''],fehling:[0,'無沉澱',''],br2:[0,'顏色不變',''],kmno4:[1,'紫色逐漸褪去（加熱）','一級醇被氧化'],fecl3:[0,'無變化',''],na:[1,'冒氣泡（H₂）','醇的 –OH 與 Na 反應'],nahco3:[0,'無氣泡','醇不是酸'],iodo:[1,'產生黃色碘仿沉澱','含 CH₃CH(OH)– 結構']},
  aa:{tollens:[0,'無銀鏡',''],fehling:[0,'無沉澱',''],br2:[0,'顏色不變',''],kmno4:[0,'不褪色',''],fecl3:[0,'無變化',''],na:[1,'劇烈冒氣泡（H₂）','羧酸 –COOH 與 Na 反應'],nahco3:[1,'冒氣泡（CO₂）','酸性比碳酸強'],iodo:[0,'無黃色沉澱','']},
  ph:{tollens:[0,'無銀鏡',''],fehling:[0,'無沉澱',''],br2:[1,'生成白色 2,4,6-三溴苯酚沉澱','苯環被 –OH 活化，容易取代'],kmno4:[1,'紫色褪去','酚易被氧化'],fecl3:[1,'呈紫色','酚類與 Fe³⁺ 形成有色錯離子'],na:[1,'冒氣泡（H₂）','酚的 –OH 與 Na 反應'],nahco3:[0,'無氣泡','酚的酸性比碳酸弱'],iodo:[0,'無黃色沉澱','']},
  ene:{tollens:[0,'無銀鏡',''],fehling:[0,'無沉澱',''],br2:[1,'溴水褪色（加成）','C=C 與 Br₂ 發生加成反應'],kmno4:[1,'紫色褪去（氧化 C=C）','烯烴被氧化'],fecl3:[0,'無變化',''],na:[0,'無氣泡',''],nahco3:[0,'無氣泡',''],iodo:[0,'無黃色沉澱','']},
  fa:{tollens:[1,'出現銀鏡','甲酸含醛基結構，有還原性'],fehling:[1,'生成磚紅色沉澱','甲酸含醛基結構'],br2:[1,'溴水褪色','甲酸被氧化成 CO₂'],kmno4:[1,'紫色褪去','甲酸被氧化'],fecl3:[0,'無變化',''],na:[1,'冒氣泡（H₂）','羧酸與 Na 反應'],nahco3:[1,'冒氣泡（CO₂）','酸性比碳酸強'],iodo:[0,'無黃色沉澱','']},
  glu:{tollens:[1,'出現銀鏡','開鏈式含醛基'],fehling:[1,'生成磚紅色沉澱','醛基還原 Cu²⁺'],br2:[1,'溴水褪色','醛基被氧化成羧酸'],kmno4:[1,'紫色褪去','還原糖被氧化'],fecl3:[0,'無變化',''],na:[0,'水溶液中不用金屬鈉',''],nahco3:[0,'無氣泡',''],iodo:[0,'無黃色沉澱','']}},
 col:{tollens:['#e8eef2','#c8cdd2'],fehling:['#3b7fd8','#c8431c'],br2:['#e08a2a','#f2f2ea'],kmno4:['#8e2fb5','#f1ece8'],fecl3:['#d6c26a','#7a3fb0'],na:['#e6eef3','#e6eef3'],nahco3:['#e6eef3','#e6eef3'],iodo:['#8a5a2a','#f2dc3a']}
};
const orgTest={
  id:'orgtest', ico:'🧴', name:'有機官能基鑑定', ch:'選修化學 V 有機化合物（官能基反應）', desc:'用多倫、斐林、溴水、KMnO₄、FeCl₃、金屬鈉、碘仿等試劑鑑別醛、酮、醇、酸、酚、烯與糖。',
  mount(root){
    let cp='ald',rg='tollens',t=-1;
    const cv=canvas(root,320),box=$('div',{class:'ctl'}),out=$('div',{class:'note'},'選一個樣品與一種試劑，按「滴入試劑」。');
    const cC=chips(Object.keys(ORG.comp).map(k=>[k,ORG.comp[k][0]]),cp,k=>{cp=k;t=-1;out.textContent='按「滴入試劑」。';});
    const cR=chips(Object.keys(ORG.reag).map(k=>[k,ORG.reag[k][0]]),rg,k=>{rg=k;t=-1;out.textContent='按「滴入試劑」。';});
    const go=$('button',{class:'pri'},'滴入試劑');go.onclick=()=>{t=0;const r=ORG.res[cp][rg];out.innerHTML=`<b class="${r[0]?'ok':'bad'}">${r[0]?'正反應：':'無反應：'}</b>${r[1]}${r[2]?'<br>原因：'+r[2]:''}`;};
    box.append($('div',{},'樣品'),cC,$('div',{},'試劑'),cR,go,out,$('div',{class:'note'},'整理：醛（含甲酸、還原糖）使多倫、斐林呈正反應；甲基酮與乙醇、乙醛可做碘仿反應；FeCl₃ 專驗酚；溴水與 KMnO₄ 可驗不飽和鍵；金屬鈉驗含活性氫的 –OH、–COOH；NaHCO₃ 驗羧酸。'));root.append(box);
    const stop=loop(dt=>{if(t>=0)t=Math.min(1,t+dt*.4);
      const {ctx,c}=cv,W=c.W,H=c.H;ctx.clearRect(0,0,W,H);const r=ORG.res[cp][rg],pos=r[0],[c0,c1]=ORG.col[rg];
      const tx=W*.38,ty=H*.14,tw=70,th=H*.7;ctx.strokeStyle='#789';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(tx,ty);ctx.lineTo(tx,ty+th-30);ctx.arc(tx+tw/2,ty+th-30,tw/2,Math.PI,0,true);ctx.lineTo(tx+tw,ty);ctx.stroke();
      const f=t<0?0:t;const col=pos&&f>.3?c1:c0;ctx.fillStyle=col;ctx.globalAlpha=.55;ctx.beginPath();ctx.moveTo(tx+2,ty+th*.4);ctx.lineTo(tx+2,ty+th-30);ctx.arc(tx+tw/2,ty+th-30,tw/2-2,Math.PI,0,true);ctx.lineTo(tx+tw-2,ty+th*.4);ctx.fill();ctx.globalAlpha=1;
      if(t>=0&&pos&&(rg==='na'||rg==='nahco3'))for(let i=0;i<10;i++){ctx.fillStyle='rgba(255,255,255,.9)';ctx.strokeStyle='#7ab';ctx.beginPath();ctx.arc(tx+14+((i*13)%42),ty+th-40-((performance.now()/6+i*45)%(th*.6)),3,0,7);ctx.fill();ctx.stroke();}
      if(t>=0&&pos&&rg==='tollens'){ctx.strokeStyle='#d6d9dc';ctx.lineWidth=5;ctx.globalAlpha=f;ctx.beginPath();ctx.arc(tx+tw/2,ty+th-30,tw/2-3,Math.PI*.05,Math.PI*.95);ctx.stroke();ctx.globalAlpha=1;}
      if(t>=0&&pos&&(rg==='fehling'||rg==='iodo')){ctx.fillStyle=rg==='fehling'?'#b5381a':'#f0d230';for(let i=0;i<30*f;i++){ctx.beginPath();ctx.arc(tx+8+((i*17)%54),ty+th-24+((i*7)%8)-8,2.5,0,7);ctx.fill();}}
      if(t>=0&&pos&&rg==='br2'&&cp==='ph'){ctx.fillStyle='#fff';for(let i=0;i<40*f;i++){ctx.beginPath();ctx.arc(tx+8+((i*13)%54),ty+th*.45+((i*29)%(th*.4)),2.2,0,7);ctx.fill();}}
      ctx.fillStyle='#223';ctx.font='13px sans-serif';ctx.fillText(ORG.comp[cp][0]+' ＋ '+ORG.reag[rg][0].split(' ')[0],W*.2,H-6);
      if(t>=0&&t<.5){ctx.fillStyle=c0;ctx.beginPath();ctx.arc(tx+tw/2,ty-10+t*90,5,0,7);ctx.fill();}
    });return ()=>stop();
  }};
// ===== 氣體製備 =====
const GAS={
  o2:['O₂','2H₂O₂ —(MnO₂)→ 2H₂O + O₂↑','過氧化氫＋二氧化錳（不需加熱）','排水集氣法（難溶於水）','帶火星的木條重新燃燒',1,'#e2483c'],
  co2:['CO₂','CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂↑','大理石＋稀鹽酸（不需加熱）','向上排氣法（比空氣重）','通入澄清石灰水，變混濁',2,'#4b5059'],
  nh3:['NH₃','2NH₄Cl + Ca(OH)₂ →(加熱) CaCl₂ + 2NH₃↑ + 2H₂O','氯化銨＋氫氧化鈣（加熱，試管口略向下）','向下排氣法（比空氣輕，極易溶於水）','濕潤的紅色石蕊試紙變藍',3,'#3f6fd8'],
  cl2:['Cl₂','MnO₂ + 4HCl →(加熱) MnCl₂ + Cl₂↑ + 2H₂O','二氧化錳＋濃鹽酸（加熱）','向上排氣法（比空氣重，可溶於水），尾氣用 NaOH 吸收','濕潤的碘化鉀澱粉試紙變藍；氣體黃綠色、有刺激性毒氣',2,'#9cc83a'],
  h2:['H₂','Zn + 2HCl → ZnCl₂ + H₂↑','鋅粒＋稀鹽酸（不需加熱）','排水集氣法或向下排氣法','靠近火焰有爆鳴聲',1,'#7ab'],
};
const gasprep={
  id:'gasprep', ico:'🧯', name:'常見氣體的製備與檢驗', ch:'選修化學 IV 3-1 非金屬元素的性質與製備／必修化學 2-3', desc:'選擇氣體，看反應物、裝置、收集方式與檢驗方法。',
  mount(root){
    let g='o2',tested=false,t=0;
    const cv=canvas(root,360),box=$('div',{class:'ctl'}),info=$('div',{class:'note'});
    const cg=chips(Object.keys(GAS).map(k=>[k,GAS[k][0]]),g,k=>{g=k;tested=false;t=0;upd();});
    const tb=$('button',{class:'pri'},'進行檢驗');tb.onclick=()=>{tested=true;};
    function upd(){const s=GAS[g];info.innerHTML=`<b>${s[0]} 的製備</b><br>反應式：${s[1]}<br>藥品：${s[2]}<br>收集：${s[3]}<br>檢驗：${s[4]}`;}upd();
    box.append(cg,info,tb,$('div',{class:'note'},'選擇收集方法看兩件事：氣體是否溶於水（決定能否排水集氣）、密度與空氣（平均莫耳質量約 29 g/mol）相比（決定向上或向下排氣）。'));root.append(box);
    const stop=loop(dt=>{t+=dt;const s=GAS[g],{ctx,c}=cv,W=c.W,H=c.H;ctx.clearRect(0,0,W,H);const heat=g==='nh3'||g==='cl2';
      const fx=W*.14,fy=H*.5;ctx.strokeStyle='#789';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(fx-14,fy-50);ctx.lineTo(fx-14,fy);ctx.lineTo(fx-52,fy+78);ctx.lineTo(fx+52,fy+78);ctx.lineTo(fx+14,fy);ctx.lineTo(fx+14,fy-50);ctx.stroke();
      ctx.fillStyle='rgba(190,220,240,.6)';ctx.beginPath();ctx.moveTo(fx-12,fy+22);ctx.lineTo(fx-50,fy+76);ctx.lineTo(fx+50,fy+76);ctx.lineTo(fx+12,fy+22);ctx.fill();
      if(heat){ctx.fillStyle='#f4a04a';ctx.beginPath();ctx.moveTo(fx-16,fy+100);ctx.lineTo(fx,fy+82+Math.sin(t*10)*3);ctx.lineTo(fx+16,fy+100);ctx.fill();}
      for(let i=0;i<5;i++){ctx.fillStyle='rgba(255,255,255,.9)';ctx.beginPath();ctx.arc(fx-20+i*10,fy+60-((t*40+i*17)%38),3,0,7);ctx.fill();}
      ctx.strokeStyle='#789';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(fx+4,fy-50);ctx.lineTo(fx+4,fy-70);ctx.lineTo(W*.52,fy-70);
      const m=s[5];
      if(m===1){ctx.lineTo(W*.52,fy+60);ctx.stroke();ctx.fillStyle='rgba(190,225,245,.6)';ctx.fillRect(W*.44,fy+40,W*.3,60);ctx.strokeStyle='#789';ctx.lineWidth=2;ctx.strokeRect(W*.44,fy+40,W*.3,60);ctx.strokeRect(W*.54,fy-30,34,110);ctx.fillStyle=s[6]+'55';ctx.fillRect(W*.54+1,fy-29,32,70);}
      if(m===2){ctx.lineTo(W*.52,fy+60);ctx.stroke();ctx.strokeStyle='#789';ctx.lineWidth=2;ctx.strokeRect(W*.46,fy-20,50,110);ctx.fillStyle=s[6]+'55';ctx.fillRect(W*.46+1,fy+30,48,59);}
      if(m===3){ctx.lineTo(W*.52,fy-30);ctx.stroke();ctx.strokeStyle='#789';ctx.lineWidth=2;ctx.strokeRect(W*.46,fy-30,50,110);ctx.fillStyle=s[6]+'55';ctx.fillRect(W*.46+1,fy-29,48,50);}
      ctx.fillStyle='#223';ctx.font='13px sans-serif';ctx.fillText(s[0]+'（'+(m===1?'排水':m===2?'向上排氣':'向下排氣')+'）',W*.46,fy+120);
      if(tested){ctx.fillStyle='#e0792f';ctx.font='bold 14px sans-serif';ctx.fillText('檢驗結果：'+s[4].split('；')[0],W*.1,H-12);}
    });return ()=>stop();
  }};
export default [chroma,ester,soap,orgTest,gasprep];
