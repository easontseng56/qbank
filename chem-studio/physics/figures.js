// 360 × 230。靜態題圖與詳解共用模型。u=null 為作答前，0…1 為詳解進度。
window.PhysicsFigures=(()=>{
  const {register:R,num:N}=window.PhysicsDrills;
  const W='#f6f4ec',B='#7ad6fa',G='#ffca76',M='#86e2bc',D='#738389',K='#1d2123',F='#24465a',P='#bcaff3';
  const pi=Math.PI,cos=Math.cos,sin=Math.sin,sq=Math.sqrt;
  const seq=(n,fn)=>Array.from({length:n},(_,j)=>fn(j)).join('');
  const step=(u,start=0,end=1)=>Math.min(1,Math.max(0,(u-start)/(end-start)));
  const T=(x,y,s,c=W,n=16,align='middle')=>`<text x="${x}" y="${y}" style="--fs:${n}px;font-size:${n}px" fill="${c}" font-weight="600" text-anchor="${align}">${(typeof s==='number'?N(s):String(s)).replaceAll('&','&amp;').replaceAll('<','&lt;')}</text>`;
  const L=(x,y,a,b,c=W,w=2,dash='')=>`<path d="M${x} ${y}L${a} ${b}" fill="none" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash||'none'}"/>`;
  const H=(x,y,a,b)=>L(x,y,a,b,D,1.5,'5 5');
  const C=(x,y,r=5,c=G,stroke='none')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${stroke}" stroke-width="2"/>`;
  const X=(x,y,w,h,c=F,stroke=B,r=4)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${stroke}" stroke-width="2"/>`;
  function A(x,y,a,b,c=G,w=2.6){
    const d=Math.hypot(a-x,b-y);
    if(d<0.1)return '';
    const f=Math.min(9,d*0.45)/d,h=(a-x)*f,k=(b-y)*f;
    return L(x,y,a,b,c,w)+L(a,b,a-h+k/2,b-k-h/2,c,w)+L(a,b,a-h-k/2,b-k+h/2,c,w);
  }
  function dim(x,a,y,s,c=W){
    return L(x,y,a,y,c,1.4)+L(x,y-5,x,y+5,c)+L(a,y-5,a,y+5,c)+T((x+a)/2,y-9,s,c);
  }
  const curve=(fn,c=B,u=1,n=100,w=2.6)=>`<polyline points="${seq(n+1,i=>fn(u*i/n).join(',')+' ')}" stroke="${c}" fill="none" stroke-width="${w}"/>`;
  function scene(alt,draw,note){
    return {diagram:{physics:true,alt,body:X(0,0,360,230,K,'none',0)+draw(null),motion:{kind:'drill',draw,note}}};
  }
  // 只播放題目指定的時間區間，保留原始題圖。
  function interval(view,end,note){
    const {diagram}=view,{draw}=diagram.motion;
    return {diagram:{...diagram,motion:{kind:'drill',note,draw:u=>draw(u*end)}}};
  }
  // u 以題目時間線性推進。傳播速率和定點位移對時間的導數使用不同單位。
  function waveSpeeds(view,speed,velocity){
    const {diagram}=view,{draw}=diagram.motion;
    return {diagram:{...diagram,motion:{...diagram.motion,quarters:diagram.motion.quarters||4,draw:u=>draw(u)+
      T(180,225,`波速 ≈ ${N(speed)} m/s　質點速度 ≈ ${N(velocity(u))} cm/s`,M,15)}}};
  }
  // 題圖只保留初態，詳解可用同一個模型重算改變條件後的結果。
  function change(view,after,condition,note,split=.35){
    const first=view.diagram.motion,last=after.diagram.motion;
    return {diagram:{...view.diagram,motion:{
      kind:'drill',note:note||last.note,caption:u=>u<split?'原始條件':condition,
      draw:u=>u<split?first.draw(u/split):last.draw(step(u,split))
    }}};
  }
  // 實測數據逐欄對照。最後一列可為另一組讀數，第一欄為量名。
  function table(title,rows,note='逐欄配對同一組讀值，再依題意運算。'){
    const n=rows[0].length,h=Math.min(48,166/rows.length),w=332/n;
    return scene(title+'。'+rows.map(r=>r.join('、')).join('。'),u=>{
      const col=u==null?-1:(n===2?Math.min(1,Math.floor(u*2)):1+Math.min(n-2,Math.floor(u*(n-1))));
      return T(180,30,title,G,17)+rows.map((r,i)=>r.map((s,j)=>{
        const active=j===col;
        return X(14+j*w,48+i*h,w,h,active?'#443420':j===0?F:K,active?G:D,0)+
          T(14+(j+.5)*w,54+(i+.5)*h,s,active?G:W,n>4?14:16);
      }).join('')).join('');
    },note);
  }
  // 直線資料圖。依縱軸真實範圍設定零點，負面積在水平軸下。
  function graph(xlabel,ylabel,x,y0,y1,mode='slope'){
    const low=Math.min(0,y0,y1),high=Math.max(0,y0,y1);
    const Y=y=>166-116*(y-low)/(high-low||1),zero=Y(0);
    return scene(ylabel+' 對 '+xlabel+'，由 (0, '+N(y0)+') 連到 ('+N(x)+', '+N(y1)+')',u=>{
      const f=u||0,px=65+225*f,py=Y(y0+(y1-y0)*f);
      const marks=[...new Set([0,y0,y1])].map(y=>T(54,Y(y)+5,N(y),W,15,'end')).join('');
      return (mode==='area'&&u!=null?`<polygon points="65,${zero} 65,${Y(y0)} ${px},${py} ${px},${zero}" fill="${F}"/>`:'')+
        A(65,180,65,33,W,1.8)+A(65,zero,330,zero,W,1.8)+T(65,22,ylabel,B)+T(306,216,xlabel,W)+
        marks+H(65,Y(y1),290,Y(y1))+H(290,zero,290,Y(y1))+T(290,zero+21,N(x))+
        L(65,Y(y0),290,Y(y1),B,3)+C(290,Y(y1),4,B)+
        (u==null?'':L(65,mode==='slope'?Y(y0):zero,px,mode==='slope'?Y(y0):zero,G)+L(px,mode==='slope'?Y(y0):zero,px,py,G)+C(px,py));
    },mode==='area'?'沿橫軸累積面積，軸下的部分取負值。':'沿直線追蹤讀值。比較縱向變化量與橫向變化量。');
  }
  // 相同比例尺的量值比較
  function bars(title,labels,vals,unit,note='從同一個零點比較長度，再取差值或比值。'){
    const mx=Math.max(...vals);
    return scene(title+'。'+labels.map((s,i)=>s+' '+N(vals[i])+' '+unit).join('，'),u=>
      T(180,29,title,G,17)+vals.map((v,i)=>{
        const y=70+105*i/(vals.length-1),w=171*v/mx;
        return T(38,y+6,labels[i])+X(74,y-11,w,22,i?F:'#443420',i?B:G)+T(255+w-171,y+5,N(v)+' '+unit,W,15,'start')+
          (u==null?'':L(74,y+20,74+w*u,y+20,M,3));
      }).join('')+(u==null?'':H(74+171*u,45,74+171*u,203)),note);
  }
  const trend=['增加','減少','不變'],lr=['向左','向右'],ud=['向上','向下'],io=['垂直紙面向外','垂直紙面向內'];
  const direction=(list,b)=>list[b?1:0];
  function charge(x,y,s,r=15){
    return C(x,y,r,s>0?'#4b3625':F,s>0?G:B)+T(x,y+6,s>0?'＋':'−',W,18);
  }
  function scale(p,id,subject,x,y,target,ex,ey,basis,a,b){
    const factor=(v,e)=>e===0?'1':e===1?String(v):e===2?v+'²':e===3?v+'³':e===.5?'√'+v:'('+v+')^('+String(e).replace('-','−')+')';
    const fx=a**ex,fy=b**ey;
    p(id,null,
      [subject+'，僅將'+x+'調為原來的 '+a+' 倍，'+target+'變為幾倍？',fx,'倍',basis,'其餘條件固定，倍率為 '+factor(a,ex)+'。',[a,1/a,a*a,1]],
      [subject+'，'+x+'調為 '+a+' 倍、'+y+'調為 '+b+' 倍，其他條件固定。'+target+'變為幾倍？',fx*fy,'倍',basis,'兩個倍率相乘，得到 '+factor(a,ex)+' × '+factor(b,ey)+'。',[fx,fy,fx/fy,1]]);
  }
  return {R,N,W,B,G,M,D,K,F,P,pi,sin,cos,sq,seq,step,T,L,H,C,X,A,dim,curve,scene,interval,waveSpeeds,change,table,graph,bars,trend,lr,ud,io,direction,scale,charge};
})();
