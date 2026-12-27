import { $, canvas, loop, slider, chips, read } from '../ui.js';
import { tube, flask, beaker, bubble, shadow, axes, line, dot, panel } from '../kit.js';
const rgbOf=(l)=>{let r=0,g=0,b=0;if(l>=380&&l<440){r=-(l-440)/60;b=1}else if(l<490){g=(l-440)/50;b=1}else if(l<510){g=1;b=-(l-510)/20}else if(l<580){r=(l-510)/70;g=1}else if(l<645){r=1;g=-(l-645)/65}else if(l<=780){r=1}
  const f=l<420?.3+.7*(l-380)/40:l>700?.3+.7*(780-l)/80:1;return [r,g,b].map(v=>Math.round(255*Math.pow(v*f,.8)));};
const rg=(c,a=1)=>`rgba(${c[0]},${c[1]},${c[2]},${a})`;
// ───────── 量子點與奈米硫 ─────────
const QD=[[2,480],[3,530],[4,575],[5,610],[6,630],[8,650]];
const lamOf=d=>{for(let i=1;i<QD.length;i++)if(d<=QD[i][0]){const [d0,l0]=QD[i-1],[d1,l1]=QD[i];return l0+(l1-l0)*(d-d0)/(d1-d0);}return 650;};
const quantum={id:'qdot',ico:'✨',name:'量子點與奈米硫',ch:'必修化學 4-4 化學的現代應用／選修化學 I 3-4 膠體溶液',desc:'量子點的粒徑越小，發光越偏藍；奈米硫的生成可用濁度計時。',
 mount(root){
  let mode='qd',d=4,conc=.1,T=25,t=0,run=false,tdone=0;
  const cv=canvas(root,420,{bench:.88}),box=$('div',{class:'ctl'});
  const rd=read([['量子點粒徑','4.0 nm'],['發光波長','575 nm'],['光子能量','2.16 eV'],['發光顏色','橙黃']]);
  const sD=slider('粒徑',2,8,.1,d,x=>x.toFixed(1)+' nm',x=>d=x);
  const sC=slider('Na₂S₂O₃ 濃度',.05,.4,.01,conc,x=>x.toFixed(2)+' M',x=>{conc=x;reset();});
  const sT=slider('溫度',15,60,1,T,x=>x+' ℃',x=>{T=x;reset();});
  const go=$('button',{class:'pri'},'加入 HCl 開始計時'),note=$('div',{class:'note'}),eq=$('div',{class:'eq'});
  const rd2=read([['變渾濁所需時間','–'],['反應速率（相對）','–']]);
  const tN=()=>40*(.1/conc)*Math.pow(2,-(T-25)/10);
  function reset(){run=false;t=0;tdone=0;}
  go.onclick=()=>{t=0;run=true;};
  const mc=chips([['qd','量子點（粒徑與發光）'],['ns','奈米硫（濁度計時）']],mode,k=>{mode=k;show();});
  function show(){const q=mode==='qd';[sD.row,rd.el].forEach(e=>e.style.display=q?'':'none');[sC.row,sT.row,go,rd2.el].forEach(e=>e.style.display=q?'none':'');
    eq.textContent=q?'ΔE ≈ Eg(塊材) + h²／(8 d²)·(1/mₑ* + 1/mₕ*)　粒徑 d 越小，能隙越大，光越藍':'S₂O₃²⁻ + 2H⁺ → S↓ + SO₂ + H₂O';
    note.innerHTML=q?'量子點是只有幾奈米的半導體晶體。電子被限制在很小的空間，能階被「撐開」：粒徑越小，能隙越大，發出的光波長越短（偏藍）；粒徑越大，越偏紅。同一種材料只要改變粒徑，就能調出不同顏色。（此處以 CdSe 量子點的粒徑—波長關係示意。）':
      '硫代硫酸鈉與酸反應，析出的單質硫先形成奈米級的膠體粒子，溶液漸漸變成乳白色混濁。濃度越大、溫度越高，反應越快，變渾濁的時間越短（碰撞學說）。用杯底的「X」記號被遮住所需的時間，可以比較反應速率。';}
  box.append(mc,eq,sD.row,sC.row,sT.row,go,rd.el,rd2.el,note);root.append(box);show();
  const stop=loop((dt,tt)=>{
    const {ctx,c}=cv,W=c.W,H=c.H;ctx.clearRect(0,0,W,H);const by=H*.88;
    if(mode==='qd'){
      const lam=lamOf(d),col=rgbOf(lam);rd.set(0,d.toFixed(1)+' nm');rd.set(1,Math.round(lam)+' nm');rd.set(2,(1240/lam).toFixed(2)+' eV');rd.set(3,lam<490?'藍綠':lam<560?'綠':lam<590?'黃':lam<620?'橙':'紅');
      // 紫外燈
      const ug=ctx.createRadialGradient(W*.5,40,5,W*.5,40,W*.5);ug.addColorStop(0,'rgba(140,80,255,.35)');ug.addColorStop(1,'rgba(140,80,255,0)');ctx.fillStyle=ug;ctx.fillRect(0,0,W,by);
      ctx.fillStyle='#4d3a7a';ctx.fillRect(W*.3,14,W*.4,22);ctx.fillStyle='#b9a2ff';ctx.fillRect(W*.32,32,W*.36,5);ctx.fillStyle='#fff';ctx.font='12px sans-serif';ctx.textAlign='center';ctx.fillText('紫外光 365 nm',W*.5,29);
      // 五支標準樣品 + 一支可調
      const sizes=[2,3,4,5,6];const tw=44,gap=(W*.7-5*tw)/4,x0=W*.04;
      sizes.forEach((s,i)=>{const lc=rgbOf(lamOf(s)),x=x0+i*(tw+gap);
        tube(ctx,x,by-190,tw,180,{liq:rg(lc),level:.6,alpha:.62,inside:(ctx,xx,ly,w,hh)=>{const g=ctx.createRadialGradient(xx+w/2,ly+hh/2,2,xx+w/2,ly+hh/2,w);g.addColorStop(0,rg(lc,.6));g.addColorStop(1,rg(lc,0));ctx.globalCompositeOperation='lighter';ctx.fillStyle=g;ctx.fillRect(xx-10,ly,w+20,hh);ctx.globalCompositeOperation='source-over';},label:s+' nm'});});
      const bx=W*.76,bw=70;tube(ctx,bx,by-230,bw,220,{liq:rg(col),level:.62,alpha:.7,label:'可調（'+d.toFixed(1)+' nm）',inside:(ctx,xx,ly,w,hh)=>{const g=ctx.createRadialGradient(xx+w/2,ly+hh/2,3,xx+w/2,ly+hh/2,w*1.2);g.addColorStop(0,rg(col,.8));g.addColorStop(1,rg(col,0));ctx.globalCompositeOperation='lighter';ctx.fillStyle=g;ctx.fillRect(xx-20,ly,w+40,hh);ctx.globalCompositeOperation='source-over';}});
      // 粒子大小示意
      const px=bx+bw/2,py=by-250;ctx.strokeStyle='rgba(60,70,80,.4)';ctx.lineWidth=1;ctx.beginPath();ctx.arc(px,py-22,d*4.2+1,0,7);ctx.fillStyle=rg(col,.9);ctx.fill();ctx.stroke();
    }else{
      const k=1/tN();if(run){t+=dt;if(t>=tN()*1.4)run=false;if(!tdone&&t>=tN())tdone=t;}
      const prog=t?Math.min(1,t/(tN()*1.3)):0;rd2.set(0,tdone?tdone.toFixed(1)+' s':run?t.toFixed(1)+' s…':'按下計時');rd2.set(1,(k/ (1/40)).toFixed(2)+' 倍');
      const cx=W*.4,fy=by-210;
      // 杯底 X 記號紙
      ctx.fillStyle='#fff';ctx.fillRect(cx-90,by-2,180,2);ctx.fillStyle='#fff';ctx.fillRect(cx-80,by-30,160,28);
      ctx.restore&&0;
      flask(ctx,cx,fy,150,200,{liq:'rgba(255,248,205,1)',level:.55,alpha:.35+.55*prog,label:'Na₂S₂O₃ + HCl',inside:(ctx,x,ly,w,hh)=>{ctx.fillStyle=`rgba(255,240,150,${.65*prog})`;ctx.fillRect(x,ly,w,hh);
        for(let i=0;i<30;i++){const px=x+((i*73)%100)/100*w,py=ly+((i*37+tt*20*(1+i%3))%100)/100*hh;ctx.fillStyle=`rgba(255,250,200,${.5*prog})`;ctx.beginPath();ctx.arc(px,py,2+(i%3),0,7);ctx.fill();}}});
      // X 隨濁度消失
      ctx.save();ctx.globalAlpha=Math.max(0,1-prog*1.6);ctx.strokeStyle='#222';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(cx-18,by-22);ctx.lineTo(cx+18,by-6);ctx.moveTo(cx+18,by-22);ctx.lineTo(cx-18,by-6);ctx.stroke();ctx.restore();
      // 計時圖：1/t vs 濃度
      const gx=W*.66,gy=40,gw=W*.28,gh=H*.5;const A=axes(ctx,gx,gy,gw,gh,{x0:.05,x1:.4,y0:0,y1:200,xs:.05,ys:50,fx:v=>v.toFixed(2),xl:'濃度 (M)',yl:'變濁時間 (s)'});
      line(ctx,Array.from({length:36},(_,i)=>{const cc=.05+i*.01;return [A.X(cc),A.Y(Math.min(200,40*(.1/cc)*Math.pow(2,-(T-25)/10)))];}),'#0f8f7e');dot(ctx,A.X(conc),A.Y(Math.min(200,tN())),'#e0792f');
    }
  });
  return ()=>stop();}};
// ───────── 油膜法估 Nₐ ─────────
const oil={id:'oilfilm',ico:'💧',name:'油膜法估計亞佛加厥數',ch:'必修化學 1-3 原子量與莫耳數',desc:'硬脂酸溶液滴在水面形成單分子膜，由膜的面積推算分子大小與 Nₐ。',
 mount(root){
  let cc=.2,N=40,state=0,r=0,Dm=0,res=null;
  const M=284.5,rho=.94,a0=.21,L=2.5; // 硬脂酸：分子截面積 0.21 nm²，膜厚約 2.5 nm（模擬的「真值」）
  const cv=canvas(root,420),box=$('div',{class:'ctl'});
  const sC=slider('硬脂酸濃度',.1,.5,.05,cc,x=>x.toFixed(2)+' g/L（正己烷溶液）',x=>{cc=x;reset();});
  const sN=slider('每 1 mL 的滴數',25,50,1,N,x=>x+' 滴',x=>{N=x;reset();});
  const go=$('button',{class:'pri'},'滴 1 滴在水面'),calc=$('button',{},'計算 Nₐ'),out=$('div',{class:'note'});
  const rd=read([['每滴溶質質量','–'],['膜的直徑 D','–'],['膜厚 d','–'],['估得 Nₐ','–']]);
  function trueD(){const m=cc*(1/N)/1000;const n=m/M*6.022e23;const A=n*a0*1e-14;return 2*Math.sqrt(A/Math.PI);}
  function reset(){state=0;r=0;res=null;out.textContent='選擇濃度與滴數，滴一滴在撒有石松子粉的水面，量出油膜直徑。';rd.set(0,'–');rd.set(1,'–');rd.set(2,'–');rd.set(3,'–');}
  go.onclick=()=>{state=1;r=0;Dm=trueD()*(1+(Math.random()-.5)*.06);res=null;};
  calc.onclick=()=>{if(!Dm||state<2){out.textContent='請先滴一滴並等油膜擴散完成。';return;}
    const m=cc/N/1000,V=m/rho,A=Math.PI*Dm*Dm/4,d=V/A,Na=M/(rho*d*d*d);
    rd.set(0,(m*1e6).toFixed(2)+' μg');rd.set(1,Dm.toFixed(2)+' cm');rd.set(2,(d*1e7).toFixed(2)+' nm');rd.set(3,Na.toExponential(2));
    out.innerHTML=`① 每滴含硬脂酸 m = ${cc} g/L × (1/${N}) mL = ${(m*1e6).toFixed(2)} μg<br>② 油膜體積 V = m／ρ = ${(V*1e9*1e3/1e3).toExponential(2)} cm³（ρ = 0.94 g/cm³）<br>③ 面積 A = πD²／4 = ${A.toFixed(2)} cm²，膜厚 d = V／A = ${(d*1e7).toFixed(2)} nm<br>④ 假設分子為邊長 d 的小立方體：Nₐ ≈ M／(ρ·d³) = <b>${Na.toExponential(2)}</b><br><span class="note-s">真值 6.02×10²³。偏小的主因：硬脂酸分子是長條形（長約 2.5 nm、截面積只有約 0.21 nm²），不是立方體，所以 d³ 比分子體積大很多；實驗另有滴數計數、溶劑未完全揮發、膜不是完整單層等誤差。</span>`;};
  box.append($('div',{class:'eq'},'d = V／A，　Nₐ ≈ M／(ρ·d³)'),sC.row,sN.row,$('div',{class:'row'},[go,calc]),rd.el,out,$('div',{class:'note'},'重點：單分子層的厚度視為分子大小；水面先撒石松子粉，油膜推開粉末才看得出邊界；溶劑要選易揮發且不溶於水的正己烷。'));
  root.append(box);reset();
  const stop=loop(dt=>{
    if(state===1){const R=Dm/2;r=Math.min(R,r+dt*R*1.2);if(r>=R)state=2;}
    const {ctx,c}=cv,W=c.W,H=c.H;ctx.clearRect(0,0,W,H);
    // 俯視水盤
    const cx=W*.5,cy=H*.52,R0=Math.min(W,H)*.42;const sc=R0*.9/ (trueD()*.62||1);
    shadow(ctx,cx,cy+R0+8,R0*2.1);
    const g=ctx.createRadialGradient(cx-R0*.3,cy-R0*.3,R0*.1,cx,cy,R0);g.addColorStop(0,'#eaf6fb');g.addColorStop(1,'#b9dcea');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,R0,0,7);ctx.fill();ctx.strokeStyle='rgba(95,125,140,.9)';ctx.lineWidth=6;ctx.stroke();ctx.strokeStyle='rgba(255,255,255,.6)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(cx,cy,R0-6,Math.PI*1.1,Math.PI*1.6);ctx.stroke();
    // 石松子粉（被推開形成空洞）
    const rr=r*sc/ (1);ctx.save();ctx.beginPath();ctx.arc(cx,cy,R0-4,0,7);ctx.clip();
    for(let i=0;i<900;i++){const a=i*2.399,rad=Math.sqrt(i/900)*(R0-8);if(rad<rr)continue;ctx.fillStyle=`rgba(235,${200+i%40},90,.85)`;ctx.fillRect(cx+Math.cos(a)*rad,cy+Math.sin(a)*rad,2.4,2.4);}
    if(rr>0){ctx.strokeStyle='rgba(120,90,20,.5)';ctx.lineWidth=1.5;ctx.setLineDash([4,3]);ctx.beginPath();ctx.arc(cx,cy,rr,0,7);ctx.stroke();ctx.setLineDash([]);}
    ctx.restore();
    // 直尺
    if(state>=2){const D=rr*2;ctx.strokeStyle='#d9532b';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx-rr,cy+rr*.25+18);ctx.lineTo(cx+rr,cy+rr*.25+18);ctx.moveTo(cx-rr,cy+rr*.25+12);ctx.lineTo(cx-rr,cy+rr*.25+24);ctx.moveTo(cx+rr,cy+rr*.25+12);ctx.lineTo(cx+rr,cy+rr*.25+24);ctx.stroke();ctx.fillStyle='#d9532b';ctx.font='bold 14px sans-serif';ctx.textAlign='center';ctx.fillText('D = '+Dm.toFixed(2)+' cm',cx,cy+rr*.25+42);ctx.textAlign='left';}
    // 滴管
    if(state===0){ctx.fillStyle='#8aa';ctx.fillRect(cx-4,12,8,40);ctx.fillStyle='rgba(255,255,255,.8)';ctx.beginPath();ctx.arc(cx,60+(performance.now()/400%1)*8,3,0,7);ctx.fill();}
    ctx.fillStyle='#667';ctx.font='12px sans-serif';ctx.fillText('水面撒石松子粉（俯視）',12,H-12);
  });
  return ()=>stop();}};
// ───────── 酸鹼指示劑 ─────────
const IND=[
 {k:'pp',n:'酚酞',lo:8.2,hi:10,a:[255,255,255],b:[236,50,140],t:'無色 → 粉紅'},
 {k:'mo',n:'甲基橙',lo:3.1,hi:4.4,a:[235,60,40],b:[250,200,40],t:'紅 → 橙黃'},
 {k:'mr',n:'甲基紅',lo:4.4,hi:6.2,a:[225,50,50],b:[250,215,60],t:'紅 → 黃'},
 {k:'btb',n:'溴瑞香草酚藍',lo:6,hi:7.6,a:[245,215,40],b:[40,110,230],t:'黃 → 藍'},
 {k:'lit',n:'石蕊',lo:5,hi:8,a:[225,60,70],b:[70,100,225],t:'紅 → 藍'},
 {k:'cab',n:'紫甘藍汁（多段變色）',stops:[[1,[225,40,60]],[3,[235,70,110]],[5,[170,70,200]],[7,[110,90,200]],[9,[60,130,210]],[10.5,[60,185,150]],[12,[225,220,70]],[14,[240,215,60]]],t:'紅 → 紫 → 藍 → 綠 → 黃'},
];
const mixc=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t));
const indCol=(I,pH)=>{if(I.stops){const s=I.stops;if(pH<=s[0][0])return s[0][1];for(let i=1;i<s.length;i++)if(pH<=s[i][0]){const [p0,c0]=s[i-1],[p1,c1]=s[i];return mixc(c0,c1,(pH-p0)/(p1-p0));}return s[s.length-1][1];}
  const t=Math.max(0,Math.min(1,(pH-I.lo)/(I.hi-I.lo)));return mixc(I.a,I.b,t*t*(3-2*t));};
const SOLS=[['0.1 M HCl',1],['檸檬汁',2.3],['醋',2.9],['汽水',3.5],['純水',7],['小蘇打水',8.3],['肥皂水',10],['氨水',11.1],['0.1 M NaOH',13]];
const indicator={id:'indicator',ico:'🌈',name:'酸鹼指示劑',ch:'選修化學 III 3-1 酸與鹼的命名和分類／必修化學 3-4',desc:'同一份溶液加入不同指示劑，看顏色隨 pH 變化，找出變色範圍。',
 mount(root){
  let k='pp',pH=7;
  const cv=canvas(root,400,{bench:.9}),box=$('div',{class:'ctl'});
  const rd=read([['指示劑','酚酞'],['變色範圍','pH 8.2～10'],['這杯 pH','7.0'],['顏色','無色']]);
  const sP=slider('待測溶液 pH',0,14,.1,pH,x=>x.toFixed(1),x=>pH=x);
  const ic=chips(IND.map(i=>[i.k,i.n]),k,x=>k=x);
  const sc=chips(SOLS.map(s=>[s[1],s[0]]),null,x=>{pH=x;sP.set(x);});
  const note=$('div',{class:'note'},'指示劑本身是弱酸或弱鹼，酸式與鹼式的顏色不同。pH 在 pKa ±1 的範圍內顏色逐漸轉換，這就是變色範圍；滴定時要選變色範圍涵蓋當量點 pH 的指示劑。');
  box.append($('div',{},'指示劑'),ic,$('div',{},'快速選擇溶液'),sc,sP.row,rd.el,note);root.append(box);
  const stop=loop(()=>{
    const I=IND.find(x=>x.k===k),{ctx,c}=cv,W=c.W,H=c.H;ctx.clearRect(0,0,W,H);const by=H*.9;
    const cur=indCol(I,pH);rd.set(0,I.n);rd.set(1,I.stops?I.t:'pH '+I.lo+'～'+I.hi);rd.set(2,pH.toFixed(1));rd.set(3,(()=>{const a=I.t.split(' → ');return a[Math.max(0,Math.min(a.length-1,Math.round(((pH-(I.lo||0))/((I.hi||14)-(I.lo||0)))*(a.length-1))))];})());
    // 試管架
    const rackY=by-52;const N=14,gap=W/ (N+1);
    ctx.fillStyle='#b99a6b';ctx.fillRect(W*.03,rackY,W*.94,10);ctx.fillStyle='#a58557';ctx.fillRect(W*.03,rackY+10,W*.94,6);
    for(let i=0;i<N;i++){const p=i+1,x=gap*(i+1)-13;tube(ctx,x,rackY-122,26,130,{liq:rg(indCol(I,p)),level:.6,alpha:.85});ctx.fillStyle='#3a4a50';ctx.font='11px sans-serif';ctx.textAlign='center';ctx.fillText('pH '+p,x+13,rackY+30);}
    ctx.textAlign='left';
    // 標示當前 pH 的位置與大管
    const gx=W*.5-70;tube(ctx,W*.5-24,8,48,118,{liq:rg(cur),level:.65,alpha:.9,label:'pH '+pH.toFixed(1)});
    // 色帶
    const bx=W*.06,bw=W*.88,bY=148,bh=20;for(let i=0;i<bw;i++){ctx.fillStyle=rg(indCol(I,i/bw*14));ctx.fillRect(bx+i,bY,1.5,bh);}
    ctx.strokeStyle='#8f9aa0';ctx.lineWidth=1;ctx.strokeRect(bx,bY,bw,bh);ctx.fillStyle='#41555c';ctx.font='11px sans-serif';for(let p=0;p<=14;p+=2)ctx.fillText(p,bx+bw*p/14-3,bY+bh+14);
    const mx=bx+bw*pH/14;ctx.fillStyle='#222';ctx.beginPath();ctx.moveTo(mx,bY-2);ctx.lineTo(mx-6,bY-12);ctx.lineTo(mx+6,bY-12);ctx.fill();
    if(!I.stops){ctx.fillStyle='rgba(224,121,47,.22)';ctx.fillRect(bx+bw*I.lo/14,bY-4,bw*(I.hi-I.lo)/14,bh+8);}
  });
  return ()=>stop();}};
// ───────── 界面活性劑 ─────────
const surf={id:'surfactant',ico:'🫧',name:'界面活性劑與乳化',ch:'必修化學 4-2 藥物與界面活性劑',desc:'親水端與親油端的分子讓油水混合；濃度超過臨界微胞濃度就形成微胞。',
 mount(root){
  let c=0,shake=0,t=0;
  const cv=canvas(root,430,{bench:.9}),box=$('div',{class:'ctl'});
  const CMC=8;
  const sC=slider('界面活性劑濃度',0,20,.5,c,x=>x<=0?'0（純水＋油）':x.toFixed(1)+' mmol/L',x=>{c=x;});
  const sh=$('button',{class:'pri'},'劇烈振盪');sh.onclick=()=>{shake=2.5;};
  const rd=read([['表面張力','72 mN/m'],['狀態','油水分層'],['靜置後','迅速分層'],['微胞','無']]);
  box.append($('div',{class:'eq'},'肥皂／洗潔劑：親水端（極性頭）＋親油端（長碳鏈尾）'),sC.row,sh,rd.el,$('div',{class:'note'},'界面活性劑會降低水的表面張力，並吸附在油水界面，把油包成小油滴（乳化）。濃度超過 CMC（臨界微胞濃度）後，多餘的分子聚成微胞：親油端向內包住油汙，親水端向外，所以能洗掉油汙。'));root.append(box);
  const drops=Array.from({length:70},(_,i)=>({x:Math.random(),y:Math.random(),r:3+Math.random()*7,v:Math.random()}));
  const tens=x=>x<CMC?72-(72-32)*x/CMC:32;
  const stop=loop(dt=>{
    t+=dt;shake=Math.max(0,shake-dt);const em=Math.min(1,c/4)*(shake>0?1:.0);
    if(c>0&&shake>0)emul=Math.min(1,(emul||0)+dt*.9);else emul=Math.max(c>=4?.55:0,(emul||0)-dt*(c>0?.08:.5));
    const e=Math.min(emul||0,Math.min(1,c/3));
    const T=tens(c);rd.set(0,T.toFixed(0)+' mN/m');rd.set(1,e>.6?'乳濁液':e>.15?'部分乳化':'油水分層');rd.set(2,c<=0?'迅速分層':c<4?'較快分層':'長時間穩定');rd.set(3,c>=CMC?'已形成':'未形成');
    const {ctx,c:cc}=cv,W=cc.W,H=cc.H;ctx.clearRect(0,0,W,H);const by=H*.9;
    // 左：試管（含振盪晃動）
    const tx=W*.04,tw=70,th=270,ty=by-th-8,sx=shake>0?Math.sin(t*40)*4:0;
    ctx.save();ctx.translate(sx,0);
    tube(ctx,tx,ty,tw,th,{liq:'rgba(200,230,245,1)',level:.72,alpha:.55,label:c>0?'水＋油＋界面活性劑':'水＋油',inside:(ctx,x,ly,w,hh)=>{
      const lh=hh*.3;// 油層
      ctx.fillStyle=`rgba(245,215,90,${.8*(1-e)})`;ctx.fillRect(x,ly,w,lh*(1-e*.6));
      drops.forEach(d=>{const yy=ly+hh*(.05+.9*(e>.3?d.y:Math.min(d.y,.3*(1-e))));ctx.fillStyle=`rgba(250,225,110,${.15+.75*e})`;ctx.beginPath();ctx.arc(x+d.x*w,ly+d.y*hh*(e>.15?1:.3),d.r*(.35+.65*e),0,7);ctx.fill();});
      ctx.fillStyle=`rgba(255,250,235,${.5*e})`;ctx.fillRect(x,ly,w,hh);}});
    ctx.restore();
    // 中：油滴放大圖
    const ox=W*.4,oy=H*.34,R=70;panel(ctx,ox-96,oy-116,192,236);
    ctx.fillStyle='rgba(200,230,245,.8)';ctx.fillRect(ox-88,oy-108,176,220);
    const og=ctx.createRadialGradient(ox-R*.3,oy-R*.3,5,ox,oy,R);og.addColorStop(0,'#fbe99a');og.addColorStop(1,'#e8b73a');ctx.fillStyle=og;ctx.beginPath();ctx.arc(ox,oy,R*(c>0?.62:.9),0,7);ctx.fill();
    const rad=R*(c>0?.62:.9);
    if(c>0){const n=Math.round(10+Math.min(c,CMC)*3.2);for(let i=0;i<n;i++){const a=i/n*Math.PI*2+t*.05,x=ox+Math.cos(a)*(rad+14),y=oy+Math.sin(a)*(rad+14);ctx.strokeStyle='#e0792f';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(ox+Math.cos(a)*rad,oy+Math.sin(a)*rad);ctx.lineTo(x,y);ctx.stroke();ctx.fillStyle='#2f7ad0';ctx.beginPath();ctx.arc(ox+Math.cos(a)*(rad+19),oy+Math.sin(a)*(rad+19),4.5,0,7);ctx.fill();}}
    ctx.fillStyle='#41555c';ctx.font='12px sans-serif';ctx.textAlign='center';ctx.fillText(c>0?'油滴被界面活性劑包住':'油自成一團（互不相溶）',ox,oy+R+24);ctx.textAlign='left';
    ctx.fillStyle='#2f7ad0';ctx.beginPath();ctx.arc(ox-86,oy+100,5,0,7);ctx.fill();ctx.fillStyle='#41555c';ctx.fillText('親水端',ox-78,oy+104);ctx.strokeStyle='#e0792f';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(ox-24,oy+100);ctx.lineTo(ox-8,oy+100);ctx.stroke();ctx.fillText('親油端',ox-4,oy+104);
    // 右：表面張力曲線
    const gx=W*.64,gy=34,gw=W*.31,gh=H*.52;const A=axes(ctx,gx,gy,gw,gh,{x0:0,x1:20,y0:20,y1:80,xs:5,ys:20,xl:'濃度 (mmol/L)',yl:'表面張力 (mN/m)'});
    line(ctx,Array.from({length:41},(_,i)=>[A.X(i/2),A.Y(tens(i/2))]),'#0f8f7e');
    ctx.setLineDash([4,4]);ctx.strokeStyle='#e0792f';ctx.beginPath();ctx.moveTo(A.X(CMC),gy);ctx.lineTo(A.X(CMC),gy+gh);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='#e0792f';ctx.font='12px sans-serif';ctx.fillText('CMC',A.X(CMC)+4,gy+14);
    dot(ctx,A.X(c),A.Y(T),'#e0792f');
  });
  let emul=0;
  return ()=>stop();}};
export default [quantum,oil,indicator,surf];
