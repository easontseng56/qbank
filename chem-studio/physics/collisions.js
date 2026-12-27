(()=>{
  'use strict';
  const {R,N,W,B,G,M,D,K,F,P,pi,sin,cos,sq,seq,step,T,L,H,C,X,A,dim,curve,scene,table,graph,bars,trend,lr,ud,io,direction,scale}=window.PhysicsFigures;

  // 俯視圖，物理座標 y 向上，僅在投影到 SVG 時反號。
  const screen=([x,y],origin,k)=>[origin[0]+x*k,origin[1]-y*k];
  const mul=([x,y],k)=>[x*k,y*k];
  const plus=([x,y],[u,v])=>[x+u,y+v];
  const size=v=>Math.hypot(...v);
  const dot=([x,y],[u,v])=>x*u+y*v;
  const sub=(a,b)=>plus(a,mul(b,-1));
  const arrow=(a,b,c,w)=>A(...a,...b,c,w);
  const dotAt=(a,c,r=6)=>C(...a,r,c,K);
  const axes=(x,y)=>A(x,y,x+33,y,W,1.6)+A(x,y,x,y-29,W,1.6)+T(x+44,y+5,'x')+T(x,y-36,'y');
  function stick(m,n,v,w){
    const p=plus(mul(v,m),mul(w,n)),after=mul(p,1/(m+n));
    const lost=m*size(v)**2/2+n*size(w)**2/2-(m+n)*size(after)**2/2;
    return {p,after,lost};
  }
  function sticky(m,n,v,w){
    const {after}=stick(m,n,v,w),o=[153,115],k=76/Math.max(size(v),size(w));
    const at=(vel,t)=>screen(mul(vel,t),o,k);
    return scene(`水平面上甲 ${m} kg 向右 ${v[0]} m/s，乙 ${n} kg 向${w[1]>0?'上':'下'} ${Math.abs(w[1])} m/s，碰後黏合`,u=>{
      const t=u==null?-1:2*u-1;
      const end=at(after,1),turn=[end[0],o[1]];
      return T(180,21,'水平面俯視　碰後黏合')+axes(26,191)+
        T(73,74,'甲 '+m+' kg',B)+T(73,95,v[0]+' m/s',B)+
        T(243,55,'乙 '+n+' kg',G)+T(243,76,Math.abs(w[1])+' m/s',G)+
        arrow(at(v,-1),o,B)+arrow(at(w,-1),o,G)+
        (t<0?dotAt(at(v,t),B)+dotAt(at(w,t),G):
          arrow(o,turn,B,1.8)+arrow(turn,end,G,1.8)+arrow(o,at(after,t),M)+
          dotAt(at(after,t),M,8)+T(267,131,'碰後速度',M)+T(267,155,'x　'+N(after[0])+' m/s',B)+T(267,178,'y　'+N(after[1])+' m/s',G))+
        T(180,220,'忽略外力衝量　向右、向上為正');
    },'以質點表示兩車。先看甲的水平動量和乙的鉛直動量，碰後各除以總質量。藍、黃分量相加得到綠色速度。');
  }
  R(63,(p,a,b,i,q)=>{
    const s=i%2?1:-1,v=[3*a,0],w=[0,s*4*a];
    const m=b,n=b,{p:total,after,lost}=stick(m,n,v,w),view=sticky(m,n,v,w);
    q(view,'分軸動量','外力衝量可忽略，碰前、碰後總動量的 x 和 y 分量分別守恆。',
      ['碰撞前系統的 x 方向動量為何？',total[0],'kg·m/s',`乙沒有水平速度。甲的水平動量為 ${m} × ${3*a}。`,[total[1],size(total)]],
      ['碰後共同速度的 y 分量為何？',after[1],'m/s',`乙提供 y 動量 ${N(total[1])} kg·m/s，除以合計 ${m+n} kg。`,[w[1],-after[1],after[0]]]);
    q(view,'直角黏合','碰後質量為兩者之和，總動量的大小由兩個垂直分量平方和開根號求得。',
      ['碰後兩車一起往哪個方向移動？',s>0?'右上':'右下',['右上','右下','左上','左下'],'水平動量向右，另一分量與乙的原運動方向相同。'],
      ['兩車黏合後的共同速率為何？',size(after),'m/s',`總動量大小 ${N(size(total))} kg·m/s，除以總質量 ${m+n} kg。`,[(3*a+4*a)/2,5*a,after[0]]]);
    q(view,'二維碰撞耗能','動能是純量，先分別算碰前兩車動能再相加。碰後用合速度的大小算動能。',
      ['碰前系統總動能為何？',m*25*a*a/2,'J',`${m} × (${3*a}²＋${4*a}²) ÷ 2。`,[m*49*a*a/2,m*9*a*a/2]],
      ['兩車黏合時損失的動能為何？',lost,'J',`碰前合計 ${N(m*25*a*a/2)} J，碰後速率 ${N(size(after))} m/s，用總質量計得末動能 ${N((m+n)*size(after)**2/2)} J，再相減。`,[m*25*a*a/2,0]]);
    const u=[3*b,0],z=[0,4*a*s],case2=stick(a,b,u,z);
    if(a!==b)q(sticky(a,b,u,z),'不等質量斜碰','不同質量的車碰後黏合，先做動量向量和，再除以兩車總質量。',
      ['碰前系統的 y 方向動量為何？',case2.p[1],'kg·m/s',`乙的質量 ${b} kg 乘速度分量 ${N(z[1])} m/s。`,[-case2.p[1],case2.p[0]]],
      ['碰後的共同速率為何？',size(case2.after),'m/s',`動量兩分量為 ${3*a*b}、${N(4*a*b*s)} kg·m/s，合動量大小 ${5*a*b} kg·m/s，除以 ${a+b} kg。`,[7*a*b/(a+b),Math.hypot(3*b,4*a)/2]]);
  },30);

  // 等質量光滑球，乙靜止。沿碰撞法線的分量交給乙，切向分量由甲保留。
  function elastic(v,n){
    const second=mul(n,dot(v,n));
    return {first:sub(v,second),second};
  }
  R(63,(p,a,b,i,q)=>{
    const s=i%2?1:-1,n=[.8,-.6*s],v=[5*a,0],{first,second}=elastic(v,n);
    const origin=[152,115],target=screen(n,origin,20),k=111/size(v);
    const view=scene(`等質量光滑球各 ${b} kg，甲向右 ${5*a} m/s，乙靜止。完全彈碰後甲向右${s>0?'上':'下'}方，速率 ${3*a} m/s`,u=>{
      const t=u==null?-1:2*u-1;
      const x=screen(t<0?v:first,origin,t*k),y=screen(second,target,Math.max(t,0)*k);
      const post=screen(first,origin,k),other=screen(second,target,k);
      return T(180,23,`等質量完全彈碰　各 ${b} kg`)+axes(28,197)+
        T(81,74,'甲 '+5*a+' m/s',B)+T(280,113,'乙原靜止',G)+
        T(180,220,'碰後甲 '+3*a+' m/s　虛線為甲去向',B)+
        arrow([41,115],origin,B)+H(...origin,...post)+
        (t>=0?arrow(origin,post,B)+arrow(target,other,G)+H(post[0],post[1],post[0],115)+H(other[0],other[1],other[0],target[1]):'')+
        dotAt(x,B,10)+dotAt(y,G,10);
    },'甲的入射速度沿兩球連心線與切線分解。等質量完全彈碰且乙原先靜止，兩球都在運動時，碰後速度互相垂直。');
    q(view,'等質量彈碰','乙原先靜止，兩球等質量且完全彈性碰撞。由動能守恆，兩末速率平方和等於初速率平方。',
      ['兩球碰後都在運動，兩個速度向量夾角為何？',90,'°','動量向量相加且滿足畢氏定理，故兩速度垂直。',[0,45,180]],
      ['乙球碰後速率為何？',size(second),'m/s',`由能量守恆，√(${5*a}²−${3*a}²)。`,[2*a,3*a,8*a]]);
    q(view,'斜碰反推','y 方向初動量為零，兩球的 y 動量必須等大反向。x 方向分量和維持原值。',
      ['碰後乙的 y 速度分量朝哪裡？',direction(ud,s>0),ud,'甲的 y 分量由圖中虛線判斷，乙要往相反方向。'],
      [`若碰後甲的 x 分量為 ${N(first[0])} m/s，乙的 x 分量為何？`,second[0],'m/s',`兩球質量相同，以 ${5*a} 減去 ${N(first[0])}。`,[size(second),2*a,first[0]]]);
    q(view,'斜碰衝量','衝量等於動量變化量。兩球間的衝量等大反向，乙碰前靜止。',
      ['碰撞時兩球互給的衝量大小如何比較？','相等',['甲較大','乙較大','相等'],'碰撞時間相同，交互作用力等大反向。'],
      ['碰撞中甲所受衝量的大小為何？',b*size(second),'N·s',`先由能量守恆求乙末速 ${4*a} m/s。乙動量由零變為 ${4*a*b} kg·m/s，甲的衝量大小相同。`,[2*a*b,5*a*b]]);
  },30);

  R(63,(p,a,b,i,q)=>{
    const sign=i%2?1:-1;
    const v=scene(`質量 ${b} kg，速度分量向右 ${2*a} m/s、向${sign>0?'上':'下'} ${a} m/s，碰光滑固定直牆`,u=>{
      const t=u==null?-1:2*u-1;
      const at=t=>[235+(t<0?2: -1)*68*t,116-68*sign*t];
      return T(180,24,`光滑固定牆　質量 ${b} kg`)+X(244,37,15,162,F,W)+axes(28,176)+
        arrow(at(-1),at(0),B)+(t>=0?arrow(at(0),at(1),G):'')+dotAt(at(t),t>=0?G:B,9)+
        T(89,77,'初速分量')+T(91,99,'x　'+2*a+' m/s',B)+T(91,121,'y　'+N(sign*a)+' m/s',B)+T(180,219,'反彈後法向速率為原來一半');
    },'光滑牆只給水平衝量。反彈後水平速度反號並減半，平行牆面的速度不變。');
    q(v,'斜撞牆','忽略其他外力衝量，牆面光滑，碰撞不改變沿牆的速度分量。',
      ['碰後 y 方向的速度分量為何？',sign*a,'m/s','垂直牆面的方向是 x，沿 y 的分量保持不變。',[-sign*a,0,2*a]],
      ['碰後速率為何？',Math.hypot(a,a),'m/s',`水平分量 −${a} m/s，另一分量 ${N(sign*a)} m/s，取平方和開根號。`,[2*a,a,Math.hypot(2*a,a)]]);
    q(v,'法向衝量','向右為正，反彈後水平速度為負。沿牆速度不變，牆只提供法向衝量。',
      ['碰後 x 方向的速度分量為何？',-a,'m/s',`向右 ${2*a} m/s 改為向左 ${a} m/s。`,[a,-2*a]],
      ['牆對物體的 x 方向衝量為何？',-3*a*b,'N·s',`${b} × (−${a}−${2*a})。`,[-a*b,3*a*b]]);
  },30);
  window.PhysicsDrills.collisionModels={stick,elastic};

})();
