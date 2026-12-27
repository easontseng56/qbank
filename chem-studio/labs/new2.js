import { $, canvas, loop, slider, chips, read } from '../ui.js';
import { tube, flask, beaker, bubble, shadow, axes, line, dot, panel, drop, stand, clamp, cylinder } from '../kit.js';
const rg=(c,a=1)=>`rgba(${c[0]},${c[1]},${c[2]},${a})`;
// ───────── 過濾與減壓過濾 ─────────
const filt={id:'filtration',ico:'🧫',name:'過濾與減壓過濾',ch:'必修化學 1-1 物質的分類與分離',desc:'比較一般過濾與減壓過濾的裝置、速度與常見操作錯誤。',
 mount(root){
  let mode='gravity',poured=0,t=0,over=false,badEnd=false,done=false;
  const cv=canvas(root,430,{bench:.9}),box=$('div',{class:'ctl'});
  const rd=read([['方式','一般過濾'],['已濾出','0 mL'],['所需時間','–'],['濾餅／濾液','–']]);
  const mc=chips([['gravity','一般過濾'],['vac','減壓過濾（布氏漏斗）']],mode,k=>{mode=k;reset();});
  const go=$('button',{class:'pri'},'倒入 CaCO₃ 懸浮液'),rs=$('button',{},'重做');
  const o1=$('label',{class:'chk'},[$('input',{type:'checkbox'}),' 錯誤示範：液面高過濾紙邊緣']),o2=$('label',{class:'chk'},[$('input',{type:'checkbox'}),' 錯誤示範：結束時先關水龍頭（減壓時）']);
  o1.firstChild.onchange=e=>{over=e.target.checked;reset();};o2.firstChild.onchange=e=>{badEnd=e.target.checked;};
  const note=$('div',{class:'note'});
  function txt(){note.innerHTML=mode==='gravity'?'<b>一般過濾</b>：濾紙摺好貼緊漏斗壁（先用水濕潤）；液面要低於濾紙邊緣，否則固體會從濾紙與漏斗之間漏過去；漏斗下端緊靠燒杯內壁，濾液才不會噴濺；用玻棒引流。':'<b>減壓過濾</b>：布氏漏斗＋抽濾瓶＋抽氣裝置，速度快、濾餅較乾；濾紙要略小於漏斗內徑並蓋住所有小孔；中間的安全瓶可防止水倒吸；結束時<b>先拔開橡皮管，再關抽氣</b>。';}
  function reset(){poured=0;t=0;done=false;rd.set(0,mode==='gravity'?'一般過濾':'減壓過濾');rd.set(1,'0 mL');rd.set(2,'–');rd.set(3,'–');txt();}
  go.onclick=()=>{if(!poured){poured=1;t=0;done=false;}};rs.onclick=reset;
  box.append(mc,go,o1,o2,rd.el,note);root.append(box);reset();
  const dur=()=>mode==='gravity'?22:5;
  const stop=loop((dt,tt)=>{
    if(poured&&!done){t+=dt;if(t>=dur()){t=dur();done=true;rd.set(2,(mode==='gravity'?'約 8 分鐘':'約 1 分鐘')+'（動畫加速）');rd.set(3,over?'濾液混濁（固體漏過）':'濾液澄清，濾餅'+(mode==='gravity'?'較濕':'較乾'));}}
    const f=poured?Math.min(1,t/dur()):0;rd.set(1,(f*100).toFixed(0)+' mL');
    const {ctx,c}=cv,W=c.W,H=c.H;ctx.clearRect(0,0,W,H);const by=H*.9;
    const cx=mode==='gravity'?W*.36:W*.3;
    const clean=!(over&&poured);const cloud=over&&f>.1;
    if(mode==='gravity'){
      stand(ctx,cx-110,60,by-10,110);clamp(ctx,cx-110,150,60);
      // 漏斗
      ctx.save();ctx.beginPath();ctx.moveTo(cx-70,90);ctx.lineTo(cx+70,90);ctx.lineTo(cx+8,200);ctx.lineTo(cx+8,236);ctx.lineTo(cx+2,236);ctx.lineTo(cx+2,204);ctx.lineTo(cx-2,204);ctx.lineTo(cx-2,236);ctx.lineTo(cx-8,236);ctx.lineTo(cx-8,200);ctx.closePath();
      ctx.fillStyle='rgba(225,240,248,.4)';ctx.fill();ctx.clip();
      // 濾紙（圓錐）
      ctx.fillStyle='rgba(255,252,240,.95)';ctx.beginPath();ctx.moveTo(cx-62,98);ctx.lineTo(cx+62,98);ctx.lineTo(cx,196);ctx.closePath();ctx.fill();
      // 液體與濾餅
      const lv=(over?1:.6)*(1-f)*(poured?1:0)*(poured&&f<1?1:0);
      if(poured){const top=98+ (1-(over?.95:.55)*(1-f)) *60;ctx.fillStyle='rgba(235,235,225,.9)';ctx.beginPath();ctx.moveTo(cx-62+ (top-98)*.63,top);ctx.lineTo(cx+62-(top-98)*.63,top);ctx.lineTo(cx,196);ctx.closePath();ctx.fill();}
      if(f>.02){ctx.fillStyle='#e9e4d4';ctx.beginPath();ctx.moveTo(cx-18,176);ctx.lineTo(cx+18,176);ctx.lineTo(cx,196);ctx.closePath();ctx.fill();}
      ctx.restore();ctx.strokeStyle='rgba(95,125,140,.9)';ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(cx-70,90);ctx.lineTo(cx-8,200);ctx.lineTo(cx-8,236);ctx.moveTo(cx+70,90);ctx.lineTo(cx+8,200);ctx.lineTo(cx+8,236);ctx.stroke();
      // 液面標線（濾紙邊緣）
      ctx.setLineDash([4,3]);ctx.strokeStyle='#d9532b';ctx.beginPath();ctx.moveTo(cx-78,98);ctx.lineTo(cx+78,98);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='#d9532b';ctx.font='11px sans-serif';ctx.fillText('濾紙邊緣',cx+80,102);
      // 接收燒杯
      beaker(ctx,cx-60,by-130,120,128,{liq:cloud?'rgba(235,235,225,1)':'rgba(205,230,245,1)',level:.12+f*.5,alpha:cloud?.8:.55,label:'濾液'});
      if(poured&&!done){drop(ctx,cx+(Math.random()-.5),240+((tt*3)%1)*60,'rgba(150,200,230,.9)');}
    }else{
      // 布氏漏斗＋抽濾瓶＋安全瓶＋抽氣
      const fx=cx,top=130;
      // 抽濾瓶
      flask(ctx,fx,by-190,150,186,{liq:cloud?'rgba(235,235,225,1)':'rgba(205,230,245,1)',level:.1+f*.45,alpha:.6,label:'抽濾瓶'});
      // 布氏漏斗（瓷質）
      ctx.fillStyle='#f4f1ea';ctx.strokeStyle='rgba(120,120,110,.9)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(fx-62,by-250);ctx.lineTo(fx+62,by-250);ctx.lineTo(fx+62,by-214);ctx.lineTo(fx+12,by-190);ctx.lineTo(fx+12,by-170);ctx.lineTo(fx-12,by-170);ctx.lineTo(fx-12,by-190);ctx.lineTo(fx-62,by-214);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.fillStyle='#fff';ctx.fillRect(fx-56,by-225,112,5);
      if(poured){const lh=(1-f)*(over?30:20);ctx.fillStyle='rgba(235,235,225,.95)';ctx.fillRect(fx-56,by-225-lh,112,lh);if(f>.05){ctx.fillStyle='#ece7d7';ctx.fillRect(fx-56,by-229,112,Math.min(9,f*12));}}
      // 橡皮管 → 安全瓶 → 抽氣
      const sx=W*.62;ctx.strokeStyle='#5b6670';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(fx+60,by-150);ctx.lineTo(sx-30,by-150);ctx.stroke();
      flask(ctx,sx,by-150,90,130,{liq:'rgba(205,230,245,1)',level:badEnd&&done?.5:.04,alpha:.5,label:'安全瓶'});
      ctx.beginPath();ctx.moveTo(sx+10,by-150);ctx.lineTo(sx+10,by-190);ctx.lineTo(W*.86,by-190);ctx.stroke();
      ctx.fillStyle='#8a97a0';ctx.fillRect(W*.86-6,by-210,12,40);ctx.fillStyle='#41555c';ctx.font='12px sans-serif';ctx.fillText('抽氣（水流抽氣機）',W*.86-70,by-215);
      // 氣流箭頭
      if(poured&&!done){ctx.strokeStyle='#e0792f';ctx.lineWidth=2;ctx.setLineDash([6,5]);ctx.lineDashOffset=-tt*30;ctx.beginPath();ctx.moveTo(fx+66,by-160);ctx.lineTo(sx-34,by-160);ctx.stroke();ctx.setLineDash([]);}
      if(badEnd&&done){ctx.fillStyle='#c9473a';ctx.font='bold 13px sans-serif';ctx.fillText('⚠ 先關抽氣會使水倒吸入抽濾瓶，污染濾液',W*.3,by-262);}
    }
  });
  return ()=>stop();}};
// ───────── 溶液配製 ─────────
const SO=[{k:'NaCl',n:'NaCl',M:58.44,col:[200,228,245]},{k:'NaOH',n:'NaOH',M:40,col:[200,228,245]},{k:'CuSO4',n:'CuSO₄·5H₂O',M:249.7,col:[70,150,235]},{k:'KNO3',n:'KNO₃',M:101.1,col:[200,228,245]},{k:'Na2CO3',n:'Na₂CO₃',M:106,col:[200,228,245]}];
const prep={id:'prep',ico:'⚖️',name:'標準溶液的配製',ch:'必修化學 3-2 水溶液的濃度',desc:'稱量、溶解、轉移、定容到刻度，配出指定莫耳濃度的溶液。',
 mount(root){
  let sk='NaCl',Vf=250,Ct=.1,m=0,step=0,vol=0;
  const cv=canvas(root,430,{bench:.9}),box=$('div',{class:'ctl'});
  const S=()=>SO.find(x=>x.k===sk),need=()=>Ct*Vf/1000*S().M;
  const sc=chips(SO.map(s=>[s.k,s.n]),sk,k=>{sk=k;reset();});
  const vc=chips([[100,'100 mL'],[250,'250 mL'],[500,'500 mL']],Vf,v=>{Vf=v;reset();});
  const sCt=slider('目標濃度',.05,1,.05,Ct,x=>x.toFixed(2)+' M',x=>{Ct=x;reset();});
  const sM=slider('稱取質量',0,40,.01,0,x=>x.toFixed(2)+' g',x=>{m=x;});
  const sV=slider('加水至（容量瓶）',.5,1.05,.001,.5,x=>(x*Vf).toFixed(1)+' mL',x=>{vol=x;});
  const b1=$('button',{class:'pri'},'① 稱量並溶解'),b2=$('button',{},'② 轉移至容量瓶'),b3=$('button',{},'③ 定容並搖勻');
  const out=$('div',{class:'note'}),rd=read([['應稱質量','–'],['實際濃度','–'],['濃度誤差','–'],['瓶中水量','–']]);
  function reset(){step=0;m=0;vol=0;sM.set(0);sV.set(.5);out.innerHTML=`目標：${Ct.toFixed(2)} M × ${Vf} mL。先算出需要稱 <b>${need().toFixed(2)} g</b>（${S().n}，M = ${S().M}），再用滑桿稱量。`;rd.set(0,need().toFixed(3)+' g');rd.set(1,'–');rd.set(2,'–');rd.set(3,'–');}
  b1.onclick=()=>{if(m<=0){out.textContent='請先稱量。';return;}step=1;out.innerHTML=`已稱 ${m.toFixed(2)} g，在燒杯中用少量蒸餾水溶解（不要直接在容量瓶溶解；NaOH 溶解會放熱，要冷卻後再轉移）。`;};
  b2.onclick=()=>{if(step<1){out.textContent='先完成第 ① 步。';return;}step=2;vol=Math.max(vol,.5);sV.set(Math.max(.5,vol));out.innerHTML='用玻棒引流轉移，燒杯與玻棒用蒸餾水沖洗 2～3 次，洗液一併倒入容量瓶，然後加水到接近刻度。';};
  b3.onclick=()=>{if(step<2){out.textContent='先完成第 ② 步。';return;}step=3;const Vact=vol*Vf/1000,C=m/S().M/Vact,err=(C/Ct-1)*100;rd.set(1,C.toFixed(4)+' M');rd.set(2,(err>=0?'+':'')+err.toFixed(1)+' %');rd.set(3,(vol*Vf).toFixed(1)+' mL');
    out.innerHTML=`實際濃度 C = n／V = (${m.toFixed(2)}／${S().M}) ／ ${Vact.toFixed(4)} L = <b>${C.toFixed(4)} M</b>。<br>${Math.abs(err)<1?'<span class="ok">誤差在 1% 內，配製成功。</span>':'<span class="bad">誤差偏大：</span>'+(m<need()?'稱量不足，濃度偏低。':m>need()?'稱量過多，濃度偏高。':'')+(vol>1.001?'水加過刻度，體積偏大 → 濃度偏低（過頭了只能重配）。':vol<.999?'水未加到刻度，體積偏小 → 濃度偏高。':'')}<br>定容時視線要與刻度線平視，最後蓋緊倒轉搖勻。`;};
  box.append(sc,$('div',{},'容量瓶體積'),vc,sCt.row,sM.row,$('div',{class:'row'},[b1,b2,b3]),sV.row,rd.el,out);root.append(box);reset();
  const stop=loop((dt,tt)=>{
    const {ctx,c}=cv,W=c.W,H=c.H;ctx.clearRect(0,0,W,H);const by=H*.9,col=S().col;
    // 電子天平
    const bx=W*.04,bw=150;shadow(ctx,bx+bw/2,by,bw*1.1);ctx.fillStyle='#d8dde0';ctx.beginPath();ctx.moveTo(bx,by);ctx.lineTo(bx+bw,by);ctx.lineTo(bx+bw-8,by-52);ctx.lineTo(bx+8,by-52);ctx.fill();ctx.fillStyle='#aeb7bc';ctx.fillRect(bx+10,by-62,bw-20,10);
    ctx.fillStyle='#10201c';ctx.fillRect(bx+bw*.6,by-44,bw*.34,28);ctx.fillStyle='#46f0a8';ctx.font='bold 17px monospace';ctx.fillText(m.toFixed(2),bx+bw*.62,by-24);
    if(step===0&&m>0){ctx.fillStyle='#fff';ctx.fillRect(bx+bw*.28,by-70-Math.min(14,m),52,8+Math.min(14,m)*.4);ctx.fillStyle='rgba(240,240,240,.95)';ctx.beginPath();ctx.arc(bx+bw*.28+26,by-72,Math.min(18,6+m*.7),Math.PI,0);ctx.fill();}
    ctx.fillStyle='#41555c';ctx.font='12px sans-serif';ctx.fillText('電子天平',bx+bw*.3,by+16);
    // 燒杯
    const kx=W*.34;beaker(ctx,kx,by-110,84,108,{liq:rg(col),level:step===1?.45:step>=2?.04:0,alpha:.6,ticks:false,label:'燒杯'});
    // 容量瓶
    const fx=W*.7,fy=by-300;const V=Math.max(0,step>=2?vol:0),lvl=V;
    const bulbR=64,bcy=by-bulbR-6,neckW=22,neckTop=fy,markY=fy+60;
    const path=()=>{ctx.beginPath();ctx.moveTo(fx-neckW/2-3,neckTop);ctx.lineTo(fx-neckW/2,neckTop+3);ctx.lineTo(fx-neckW/2,bcy-bulbR*.82);ctx.arc(fx,bcy,bulbR,-Math.PI/2-.55,Math.PI*1.5+.55-0.0001);ctx.lineTo(fx+neckW/2,bcy-bulbR*.82);ctx.lineTo(fx+neckW/2,neckTop+3);ctx.lineTo(fx+neckW/2+3,neckTop);};
    shadow(ctx,fx,by,bulbR*2.2);
    ctx.save();path();ctx.fillStyle='rgba(225,240,248,.32)';ctx.fill();ctx.clip();
    const liqTop=by-6-(by-6-markY)*((lvl-.5)/.5)*.78-(by-6-markY)*.22*0 ;
    // 液面位置：0.5→瓶身中段、1.0→刻度線
    const yHalf=bcy+bulbR*.2,yMark=markY;const yL=yHalf+(yMark-yHalf)*Math.min(1.15,(lvl-.5)/.5);
    if(step>=2){ctx.fillStyle=rg(col,.55+.25*0);ctx.globalAlpha=.8;ctx.fillRect(fx-bulbR-4,yL,bulbR*2+8,by);ctx.globalAlpha=1;ctx.fillStyle='rgba(255,255,255,.6)';ctx.fillRect(fx-bulbR-4,yL,bulbR*2+8,2);}
    ctx.restore();path();ctx.strokeStyle='rgba(95,125,140,.9)';ctx.lineWidth=2.2;ctx.stroke();
    ctx.strokeStyle='#d9532b';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(fx-neckW/2-4,markY);ctx.lineTo(fx+neckW/2+4,markY);ctx.stroke();ctx.fillStyle='#d9532b';ctx.font='11px sans-serif';ctx.fillText(Vf+' mL 刻度',fx+neckW/2+8,markY+4);
    ctx.fillStyle='#fff';ctx.strokeStyle='rgba(120,120,110,.7)';ctx.fillRect(fx-neckW/2-2,neckTop-12,neckW+4,10);
    ctx.fillStyle='#2a3a40';ctx.font='bold 13px sans-serif';ctx.textAlign='center';ctx.fillText('容量瓶',fx,by+18);ctx.textAlign='left';
  });
  return ()=>stop();}};
// ───────── 實驗式測定（鎂的燃燒） ─────────
const emp={id:'empirical',ico:'🔥',name:'實驗式測定（鎂的燃燒）',ch:'必修化學 2-2 化學式',desc:'稱量鎂燃燒前後的質量，求出氧化鎂的原子數比，並討論誤差。',
 mount(root){
  let mg=.24,unr=0,nit=0,state=0,t=0,flash=0,wb=0;const cr=20.00;
  const cv=canvas(root,420,{bench:.9}),box=$('div',{class:'ctl'});
  const sM=slider('鎂帶質量',.1,.4,.01,mg,x=>x.toFixed(2)+' g',x=>{mg=x;reset();});
  const sU=slider('未燃燒完全的鎂',0,30,1,unr,x=>x+' %',x=>{unr=x;reset();});
  const sN=slider('生成 Mg₃N₂ 的鎂',0,20,1,nit,x=>x+' %',x=>{nit=x;reset();});
  const go=$('button',{class:'pri'},'加熱'),out=$('div',{class:'note'}),rd=read([['坩堝＋鎂（燃燒前）','–'],['坩堝＋產物（燃燒後）','–'],['氧的質量','–'],['Mg : O 莫耳比','–']]);
  function final(){const a=mg*(1-unr/100);const x=a*(nit/100),y=a-x;return cr+mg*unr/100+y*(1+16/24.305)+x*(1+(14*2/3)/24.305);}
  function reset(){state=0;t=0;wb=0;rd.set(0,(cr+mg).toFixed(3)+' g');rd.set(1,'–');rd.set(2,'–');rd.set(3,'–');out.innerHTML='稱量：先稱空坩堝（'+cr.toFixed(2)+' g）加鎂帶，再加熱到鎂完全燃燒，冷卻後再稱量。';}
  go.onclick=()=>{if(state===0){state=1;t=0;flash=0;}};
  const calc=$('button',{},'計算實驗式');calc.onclick=()=>{if(state<2){out.textContent='請先加熱完成。';return;}
    const f=final(),mO=f-cr-mg,r=(mg/24.305)/(mO/16.0);rd.set(1,f.toFixed(3)+' g');rd.set(2,mO.toFixed(3)+' g');rd.set(3,'1 : '+(1/r).toFixed(2));
    out.innerHTML=`氧的質量 = ${f.toFixed(3)} − ${(cr+mg).toFixed(3)} = <b>${mO.toFixed(3)} g</b><br>n(Mg) = ${mg.toFixed(2)}／24.3 = ${(mg/24.305*1000).toFixed(2)} mmol；n(O) = ${mO.toFixed(3)}／16.0 = ${(mO/16*1000).toFixed(2)} mmol<br>Mg : O ≈ 1 : ${(1/r).toFixed(2)} → ${Math.abs(1/r-1)<.06?'實驗式 <b>MgO</b>':'與 1:1 有偏差'}。<br>${unr>0?'鎂未燃燒完全 → 氧質量偏小，O 的比例偏低。':''}${nit>0?'部分鎂與空氣中的 N₂ 生成 Mg₃N₂，每個 Mg 增加的質量比 MgO 少，氧的質量被低估；可滴幾滴水使 Mg₃N₂ 水解（Mg₃N₂ + 6H₂O → 3Mg(OH)₂ + 2NH₃），再加熱轉為 MgO 來修正。':''}`;};
  box.append($('div',{class:'eq'},'2Mg + O₂ → 2MgO　（實驗式：各原子最簡單整數比）'),sM.row,sU.row,sN.row,$('div',{class:'row'},[go,calc]),rd.el,out,$('div',{class:'note'},'操作重點：坩堝蓋要留縫讓空氣進入；加熱後移開蓋子觀察；要冷卻到室溫才稱量（熱氣流會使讀數偏低）；重複加熱稱量到質量不再變化（恆重）。'));root.append(box);reset();
  const stop=loop((dt,tt)=>{
    if(state===1){t+=dt;flash=Math.min(1,t/2);if(t>6)state=2;}
    const {ctx,c}=cv,W=c.W,H=c.H;ctx.clearRect(0,0,W,H);const by=H*.9,cx=W*.42;
    // 鐵三腳架 + 泥三角 + 坩堝
    ctx.strokeStyle='#4a545b';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(cx-70,by-170);ctx.lineTo(cx-90,by);ctx.moveTo(cx+70,by-170);ctx.lineTo(cx+90,by);ctx.moveTo(cx-70,by-170);ctx.lineTo(cx+70,by-170);ctx.stroke();
    ctx.strokeStyle='#d8cfc0';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(cx-48,by-176);ctx.lineTo(cx+48,by-176);ctx.stroke();
    // 本生燈
    ctx.fillStyle='#8c9aa0';ctx.fillRect(cx-9,by-80,18,76);ctx.fillStyle='#5a666d';ctx.beginPath();ctx.ellipse(cx,by-4,36,6,0,0,7);ctx.fill();
    if(state===1||wb>0){const k=state===1?1:0;const fg=ctx.createLinearGradient(0,by-80,0,by-170);fg.addColorStop(0,'rgba(60,110,255,.95)');fg.addColorStop(.5,'rgba(120,170,255,.7)');fg.addColorStop(1,'rgba(255,200,120,0)');ctx.fillStyle=fg;ctx.beginPath();ctx.moveTo(cx-12,by-80);ctx.quadraticCurveTo(cx-18,by-130,cx,by-172);ctx.quadraticCurveTo(cx+18,by-130,cx+12,by-80);ctx.fill();}
    // 坩堝
    const cy=by-246;ctx.fillStyle='#e8e2d4';ctx.strokeStyle='#9a8f78';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx-34,cy);ctx.lineTo(cx+34,cy);ctx.lineTo(cx+22,cy+66);ctx.lineTo(cx-22,cy+66);ctx.closePath();ctx.fill();ctx.stroke();
    const ash=state>=2?1:flash;
    if(state===1&&t>1.2){const g=ctx.createRadialGradient(cx,cy+30,4,cx,cy+30,110);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.3,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');ctx.globalCompositeOperation='lighter';ctx.fillStyle=g;ctx.fillRect(cx-130,cy-80,260,220);ctx.globalCompositeOperation='source-over';}
    ctx.fillStyle=state>=2?'#f4f2ee':'#9aa3a8';ctx.beginPath();ctx.ellipse(cx,cy+58,17,7,0,0,7);ctx.fill();if(state<2){ctx.strokeStyle='#cfd6da';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(cx-12,cy+58);ctx.quadraticCurveTo(cx,cy+40,cx+12,cy+58);ctx.stroke();}
    ctx.fillStyle='#41555c';ctx.font='13px sans-serif';ctx.textAlign='center';ctx.fillText(state===0?'坩堝＋鎂帶':state===1?'加熱中：發出強烈白光':'白色粉末（MgO）',cx,cy-12);ctx.textAlign='left';
    // 天平讀數
    const px=W*.74,py=70;panel(ctx,px-20,py-30,W*.24,110);ctx.fillStyle='#41555c';ctx.font='12px sans-serif';ctx.fillText('電子天平讀數',px-4,py-10);ctx.fillStyle='#10201c';ctx.fillRect(px-6,py,W*.18,44);ctx.fillStyle='#46f0a8';ctx.font='bold 22px monospace';ctx.fillText((state>=2?final():cr+mg).toFixed(3)+' g',px,py+30);
  });
  return ()=>stop();}};
// ───────── 莫耳溶解熱 ─────────
const SOL=[{k:'NaOH',n:'NaOH',M:40,H:-44.5},{k:'CaCl2',n:'CaCl₂',M:111,H:-82.8},{k:'NaCl',n:'NaCl',M:58.44,H:3.9},{k:'KCl',n:'KCl',M:74.55,H:17.2},{k:'NH4NO3',n:'NH₄NO₃',M:80.04,H:25.7},{k:'KNO3',n:'KNO₃',M:101.1,H:34.9}];
const dissol={id:'dissolveheat',ico:'🧊',name:'莫耳溶解熱',ch:'選修化學 I 1-3 反應熱的種類與性質',desc:'把固體溶於水，記錄溫度變化，求溶解熱；有的溶解放熱、有的吸熱。',
 mount(root){
  let sk='NaOH',m=4,loss=3,state=0,t=0,hist=[],res=null;
  const cv=canvas(root,420,{bench:.9}),box=$('div',{class:'ctl'});
  const S=()=>SOL.find(x=>x.k===sk);
  const sc=chips(SOL.map(s=>[s.k,s.n]),sk,k=>{sk=k;reset();});
  const sM=slider('固體質量',1,12,.5,m,x=>x.toFixed(1)+' g',x=>{m=x;reset();});
  const sL=slider('熱損失',0,15,1,loss,x=>x+' %',x=>{loss=x;reset();});
  const go=$('button',{class:'pri'},'溶解並記錄溫度'),out=$('div',{class:'note'}),rd=read([['初溫','25.0 ℃'],['最高／最低溫','–'],['ΔT','–'],['求得 ΔH_sol','–']]);
  const dT=()=>{const s=S(),n=m/s.M,q=-s.H*1000*n*(1-loss/100),mt=100+m;return q/(mt*4.18);};
  function reset(){state=0;t=0;hist=[];res=null;rd.set(1,'–');rd.set(2,'–');rd.set(3,'–');out.innerHTML='杯式量熱器裝 100 mL 水（25.0 ℃），先記錄 2 分鐘，加入固體攪拌後繼續記錄。';}
  go.onclick=()=>{if(state===0){state=1;t=0;hist=[];}};
  const cal=$('button',{},'由數據計算 ΔH');cal.onclick=()=>{if(state<2){out.textContent='請先完成溫度記錄。';return;}const s=S(),d=dT(),mt=100+m,q=mt*4.18*d,n=m/s.M,H=-q/n/1000;res=H;rd.set(3,H.toFixed(1)+' kJ/mol');
    out.innerHTML=`q = m·s·ΔT = ${mt.toFixed(0)} g × 4.18 × (${d.toFixed(2)}) = ${q.toFixed(0)} J<br>n = ${m}／${s.M} = ${n.toFixed(4)} mol<br>ΔH = −q／n = <b>${H.toFixed(1)} kJ/mol</b>（文獻值 ${s.H>0?'+':''}${s.H} kJ/mol）<br>${s.H<0?'溫度上升 → 放熱（ΔH < 0）':'溫度下降 → 吸熱（ΔH > 0）'}；熱損失與杯子吸熱使結果偏小。`;};
  box.append($('div',{class:'eq'},'ΔH_sol = −m·s·ΔT／n　（s = 4.18 J／g·℃，水溶液密度視為 1）'),sc,sM.row,sL.row,$('div',{class:'row'},[go,cal]),rd.el,out);root.append(box);reset();
  const stop=loop(dt=>{
    if(state===1){t+=dt;if(t>10){state=2;}}
    const T0=25,tt=state?Math.min(t,10):0;const frac=tt<4?0:1-Math.exp(-(tt-4)*1.2),d=dT();let Tn=T0+d*frac;if(tt>6)Tn-=(tt-6)*.012*d*Math.sign(1);
    if(state&&(!hist.length||tt-hist[hist.length-1][0]>.08))hist.push([tt,Tn]);
    if(state===2){const ex=hist.map(h=>h[1]);rd.set(1,(d>0?Math.max(...ex):Math.min(...ex)).toFixed(1)+' ℃');rd.set(2,(d>=0?'+':'')+d.toFixed(2)+' ℃');}
    const {ctx,c}=cv,W=c.W,H=c.H;ctx.clearRect(0,0,W,H);const by=H*.9;
    // 杯式量熱器（保麗龍杯）+ 溫度計
    const bx=W*.08,bw=120;ctx.fillStyle='#f3f1ec';ctx.strokeStyle='#bdb7aa';ctx.lineWidth=2;shadow(ctx,bx+bw/2,by,bw*1.2);ctx.beginPath();ctx.moveTo(bx-6,by-150);ctx.lineTo(bx+bw+6,by-150);ctx.lineTo(bx+bw-8,by);ctx.lineTo(bx+8,by);ctx.closePath();ctx.fill();ctx.stroke();
    const wl=by-110;const col=d>0?`rgb(${Math.round(190+Math.min(60,d*5)*frac)},${Math.round(225-Math.min(60,d*5)*frac)},${Math.round(245-Math.min(150,d*10)*frac)})`:`rgb(${Math.round(190-Math.min(60,-d*4)*frac)},${Math.round(225)},245)`;ctx.fillStyle=col;ctx.globalAlpha=.75;ctx.fillRect(bx+2,wl,bw-4,by-wl-2);ctx.globalAlpha=1;
    ctx.fillStyle='#d2cfc4';ctx.fillRect(bx-10,by-156,bw+20,8);
    if(state===1&&tt>=4&&tt<5){for(let i=0;i<10;i++)bubble(ctx,bx+20+i*9,wl+8+((tt*60+i*13)%40),2+(i%3));}
    // 溫度計
    const mx=bx+bw*.7;ctx.fillStyle='rgba(235,245,250,.8)';ctx.strokeStyle='rgba(95,125,140,.9)';ctx.lineWidth=2;ctx.fillRect(mx-4,by-210,8,150);ctx.strokeRect(mx-4,by-210,8,150);ctx.beginPath();ctx.arc(mx,by-52,8,0,7);ctx.fill();ctx.stroke();
    const th=Math.max(0,Math.min(1,(Tn-5)/50));ctx.fillStyle='#d9322b';ctx.fillRect(mx-2,by-210+150*(1-th),4,150*th);ctx.beginPath();ctx.arc(mx,by-52,6,0,7);ctx.fill();
    ctx.fillStyle='#223';ctx.font='bold 15px monospace';ctx.fillText(Tn.toFixed(1)+' ℃',bx+8,by-160-14);
    // 圖
    const gx=W*.44,gy=34,gw=W*.5,gh=H*.6;const lo=Math.min(5,25-Math.abs(d)*1.2-3),hi=Math.max(45,25+Math.abs(d)*1.2+3);const y0=Math.floor(Math.min(25,25+Math.min(0,d)-3)/5)*5,y1=Math.ceil(Math.max(25,25+Math.max(0,d)+3)/5)*5;
    const A=axes(ctx,gx,gy,gw,gh,{x0:0,x1:10,y0,y1:Math.max(y1,y0+10),xs:2,ys:Math.max(2,Math.ceil((Math.max(y1,y0+10)-y0)/5)),xl:'時間（分鐘，動畫加速）',yl:'溫度 (℃)',fy:v=>v.toFixed(0)});
    ctx.setLineDash([4,4]);ctx.strokeStyle='#e0792f';ctx.beginPath();ctx.moveTo(A.X(4),gy);ctx.lineTo(A.X(4),gy+gh);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='#e0792f';ctx.font='11px sans-serif';ctx.fillText('加入固體',A.X(4)+4,gy+12);
    if(hist.length>1)line(ctx,hist.map(h=>[A.X(h[0]),A.Y(h[1])]),'#0f8f7e');if(hist.length)dot(ctx,A.X(hist[hist.length-1][0]),A.Y(hist[hist.length-1][1]),'#e0792f');
  });
  return ()=>stop();}};
export default [filt,prep,emp,dissol];
