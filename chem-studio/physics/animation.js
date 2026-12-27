// 同一組題目參數控制作答圖與詳解。u 是播放進度，物理時間依題目單位換算。
window.PhysicsAnimation=(()=>{
  const {sin,cos,PI,abs,sqrt}=Math,tau=2*PI;
  const blue='#7ad6fa',gold='#ffca76',mint='#86e2bc',red='#ff9385',white='#fff',dim='#94a9b2';
  const fmt=n=>String(+n.toFixed(2)).replace('-','−');
  const point=(x,y,r=5,c=gold)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const ring=(x,y,a,b=a)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="none" stroke="${blue}" stroke-width="2"/>`;
  const txt=(x,y,s,c=white,k=15)=>`<text text-anchor="middle" x="${x}" y="${y}" fill="${c}" font-size="${k}">${s}</text>`;
  const path=(d,c=dim,w=1.4,fill='none')=>`<path d="${d}" fill="${fill}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`;
  const line=(x,y,a,b,c,w)=>path(`M${x} ${y}L${a} ${b}`,c,w);
  function arrow(x,y,dx,dy,c){
    const r=Math.hypot(dx,dy);
    if(r<1)return '';
    const f=Math.min(.45,8/r),a=x+dx,b=y+dy;
    return line(x,y,a,b,c,2.6)+path(`M${a} ${b} l${f*(-dx+dy*.54)} ${f*(-dy-dx*.54)} l${-dy*f*1.08} ${dx*f*1.08}Z`,c,1,c);
  }
  const trace=(fn,n=80)=>Array.from({length:n+1},(_,i)=>(i?'L':'M')+fn(i/n).map(x=>x.toFixed(2)).join(' ')).join('');
  const legend=(force=false)=>txt(95,22,'速度 v',mint)+txt(265,22,force?'回復力 F':'加速度 a',red);
  function circle({t,s},u,q){
    const cut=q._templateId==='phCdirrelease';
    // 斷繩瞬間的位置與速度連續，之後不再有水平合力。
    const angle=cut?(u-.6)*1.5:tau*(u-1),h=t+s*(cut?Math.min(0,angle):angle);
    const dx=-s*sin(h),dy=s*cos(h),r=65,X=180+r*cos(h),Y=116+r*sin(h);
    const free=cut&&u>=.6,travel=free?r*angle:0,x=X+travel*dx,y=Y+travel*dy;
    let b=legend()+ring(180,116,r)+point(180,116,3,white)+txt(180,106,'O');
    b+=txt(180+82*cos(t),121+82*sin(t),'P')+point(180+r*cos(t),116+r*sin(t),3,white);
    if(!free)b+=line(180,116,x,y)+arrow(x,y,-39*cos(h),-39*sin(h),red);
    else b+=line(X,Y,x,y,blue,2);
    return b+arrow(x,y,dx*34,dy*34,mint)+point(x,y)+txt(180,225,cut?(free?'斷繩後，沿切線做等速度運動':'到達 P 點時斷繩'):'速度沿切線，加速度指向圓心');
  }
  function project({vertical,t,s,names},u){
    const h=t+s*tau*u,X=vertical?127:180,Y=vertical?116:107,r=52;
    const x=X+r*cos(h),y=Y+r*sin(h),a=vertical?262:x,b=vertical?y:198;
    let out=legend()+ring(X,Y,r)+point(X,Y,3,white)+line(X,Y,x,y)+line(x,y,a,b);
    if(names)names.forEach((n,i)=>out+=txt(X+68*cos(i*PI/2),Y+5+68*sin(i*PI/2),n));
    out+=vertical?line(a,38,a,196)+point(a,Y,3,white):line(95,b,265,b)+point(X,b,3,white);
    const v=vertical?s*cos(h):-s*sin(h),acc=vertical?-sin(h):-cos(h);
    out+=vertical?arrow(a-9,b,0,40*v,mint)+arrow(a+9,b,0,40*acc,red):
      arrow(a,b-8,40*v,0,mint)+arrow(a,b+8,40*acc,0,red);
    const label=abs(v)<.001?'端點，速度為零':abs(acc)<.001?'平衡位置，速率最大':v*acc>0?'往平衡位置，速率增加':'遠離平衡位置，速率減少';
    return out+point(x,y)+point(a,b)+txt(a+(vertical?31:18),b+(vertical?5:5),'Q')+
      txt(vertical?155:180,vertical?224:231,label,white,14);
  }
  function wave({A,T,phase,cycles=1,marks,shift,key},u){
    const h=phase+tau*cycles*u,x=48+274*u;
    const rows=[['x',blue],['v',mint],['a',red]];
    let out=marks?'':txt(180,18,`振幅 ${A} cm　週期 ${T} s`,white,16);
    rows.forEach(([symbol,c],i)=>{
      const y=56+60*i,fn=z=>[48+274*z,y-23*sin(phase+tau*cycles*z+i*PI/2)];
      out+=txt(23,y+5,symbol,c,18)+line(48,y,327,y)+line(48,y-25,48,y+25);
      out+=path(trace(fn,120),c+'60',1.6)+path(trace(z=>fn(z*u),100),c,2.6);
      if(marks)marks.forEach((j,k)=>{const p=j/(4*cycles);out+=point(...fn(p),3,white);if(!i)out+=txt(48+274*p,19,k?'乙':'甲',white,14)});
      if(i===shift)out+=txt(343,y+5,key,c);
      out+=point(...fn(u),4,gold);
    });
    return out+line(x,29,x,204,'#ffca7680')+txt(180,223,`t=${+(T*cycles*u).toFixed(4)} s　x≈${fmt(A*sin(h))} cm　v≈${fmt(A*tau/T*cos(h))} cm/s`,gold,15);
  }
  function travel({start,delta,T,from,end},u){
    const angle=start*PI/6,phase=angle+delta*PI*u/6,x=180+129*cos(phase);
    let b=txt(180,23,`週期 ${T} s`)+line(51,118,309,118,blue,2);
    ['−A','−A/2','0','A/2','A'].forEach((s,i)=>b+=txt(51+i*64.5,151,s)+line(51+i*64.5,110,51+i*64.5,126));
    return b+txt(180+64.5*from,65,'甲')+txt(180+64.5*end,65,'乙')+
      arrow(x,91,-50*sin(phase),0,mint)+point(x,118,7)+txt(180,199,`經過 ${fmt(u*delta*T/12)} s`,gold);
  }
  function spring({cm,K,s,v,a,b,sign},u){
    // 未給振幅與質量，以同一個示意振幅連接題中位置，不推算實際週期。
    const A=cm?cm*1.5:Math.max(a,b)+1;
    const start=cm?Math.atan2(-v*sqrt(A*A-cm*cm),s*cm):Math.acos(-sign*a/A)*-sign;
    const end=cm?start+tau:Math.acos(sign*b/A)*-sign;
    const h=start+(end-start)*u,d=A*cos(h),x=180+100*cos(h);
    let out=legend(true)+line(28,78,28,155,white,3)+line(28,144,325,144)+line(180,52,180,166);
    out+=path(trace(p=>[28+(x-46)*p,123+(p===0||p===1?0:9*(Math.round(p*24)%2?1:-1))],24),blue,2);
    out+=`<rect x="${x-18}" y="102" width="36" height="40" rx="4" fill="${gold}"/>`;
    out+=arrow(x,61,-51*sin(h),0,mint)+arrow(x,86,-55*cos(h),0,red)+txt(180,182,'平衡位置',dim,13);
    if(!cm)out+=txt(180-100*sign*a/A,46,'甲')+txt(180+100*sign*b/A,46,'乙');
    return out+txt(180,216,`x ≈ ${fmt(d)} cm`+(K?`　F ≈ ${fmt(-K*d/100)} N`:''),gold);
  }
  // 平均近點角與時間成正比。求解克卜勒方程，避免橢圓等角速率的錯誤。
  function anomaly(M,e){
    let E=M;
    for(let i=0;i<10;i++)E-=(E-e*sin(E)-M)/(1-e*cos(E));
    return E;
  }
  function orbit({side,e,names,far,l,r},u){
    const a=120,b=a*sqrt(1-e*e),f=180+side*e*a;
    const M=far===undefined?tau*u:PI*(u+(far?0:1));
    const E=anomaly(M,e),x=180+side*a*cos(E),y=109-b*sin(E);
    let out=ring(180,109,a,b)+line(f,109,x,y)+point(f,109,7)+txt(f,136,'日',gold);
    if(names)[[-1,0],[0,-1],[1,0],[.6,.8]].forEach(([dx,dy],i)=>{
      const X=180+a*dx,Y=109+b*dy;
      out+=point(X,Y,3,white)+txt(X+(dy?0:20*dx),Y+5+(dy<0?21:dy>0?18:0),names[i]);
    });
    if(l)out+=txt(40,79,l+' AU')+txt(320,79,r+' AU');
    return out+point(x,y,6,mint)+txt(180,224,cos(E)>=0?'靠近太陽的一側，速率較大':'遠離太陽的一側，速率較小');
  }
  function sweep({m,n,unit,e},u){
    const a=125,b=a*sqrt(1-e*e),f=180-a*e,time=Math.max(m,n)*u;
    let out=ring(180,105,a,b);
    // 同時比較兩段等時標的運動，軌道方向一致，依序由 A 到 B、D 到 C。
    for(const [k,M,c,x,left] of [[m,0,blue,90,true],[n,PI,gold,270,false]]){
      const pos=z=>{const E=anomaly(M+.48*(z-k/2),e);return [180-a*cos(E),105+b*sin(E)]};
      const dt=Math.min(k,time);
      out+=path(`M${f} 105`+trace(p=>pos(dt*p),45).replace('M','L')+'Z',c,1.8,c+'40');
      for(const z of [0,k]){
        const [X,Y]=pos(z);
        out+=txt(X+(left?12:17),Y+5+(left?(z?-10:10):0),left?(z?'B':'A'):(z?'C':'D'),white,14);
      }
      out+=point(...pos(dt),5,c)+txt(x,221,`${left?'AB':'CD'}　${fmt(dt*unit)} 天`,c);
    }
    return out+point(f,105,6)+txt(f-18,110,'日');
  }
  const draws={orbit,sweep,project,travel,spring,wave,circle,drill:(model,u)=>model.draw(u)};
  const notes={
    drill:'物理動態解析',
    orbit:'觀察行星與太陽的距離，以及同一段時間內移動的弧長。',
    sweep:'將兩段運動同步計時，比較相同時間內掃過的面積。',
    project:'金色圓點表示 P 和投影點 Q。箭頭表示 Q 的速度與加速度。',
    travel:'綠色箭頭表示速度。觀察第一次到達乙點所需的時間。',
    spring:'向右為正。振幅與播放快慢僅供示意，箭頭長度各自按比例繪製。',
    wave:'三圖依序為同一物體的位移 x、振動速度 v、加速度 a，共用時間軸，縱軸各自縮放。v 表示位移曲線的斜率，與波形傳播的速度不同。平衡位置速率最大，端點速度為零，加速度大小最大。',
    circle:'觀察 P 點的速度與加速度。兩種箭頭各自按比例繪製。'
  };
  let cancel;
  function stop(){cancel?.();cancel=null}
  function mount(host,q){
    stop();
    const model=q.visualFrame?{kind:'chem'}:q.diagram?.motion;
    if(!model||(!q.visualFrame&&!draws[model.kind]))return;
    const root=document.createElement('section');
    root.className='ph-anim';
    root.setAttribute('aria-label','動態解析');
    root.innerHTML=`<div><b>動態解析</b><button type="button">播放</button><button type="button">重播</button><button type="button" aria-label="播放速度">1×</button></div>
      <svg viewBox="0 0 360 238" role="img" aria-label="${notes[model.kind]}"></svg>
      <input aria-label="動畫進度" type="range" min="0" max="1000" value="0">
      <small></small>`;
    const [toggle,replay,rate]=root.querySelectorAll('button'),svg=root.querySelector('svg'),bar=root.querySelector('input');
    const heading=root.querySelector('b');
    root.querySelector('small').textContent=notes[model.kind];
    if(model.kind==='drill'){
      root.classList.add('ph-drill');
      svg.setAttribute('aria-label',q.diagram.alt);
      root.querySelector('small').textContent=model.note;
    }
    if(q.visualFrame){
      root.classList.add('chem-anim');
      svg.setAttribute('aria-label',q.type);
      root.querySelector('small').textContent=q.visualNote;
    }
    const draw=q.visualFrame?(_,u)=>q.visualFrame(u):draws[model.kind],duration=model.kind==='wave'&&model.cycles===2?10000:6500;
    let u=0,speed=1,last=0,frame=0;
    function render(at=u){
      bar.value=Math.round(at*1000);
      const progress=model.kind==='wave'||model.quarters?bar.valueAsNumber/1000:at;
      if(model.caption)heading.textContent=model.caption(progress);
      svg.innerHTML=draw(model,progress,q);

    }
    function pause(){
      cancelAnimationFrame(frame);
      frame=0;
      toggle.textContent='播放';
    }
    function tick(now){
      if(!root.isConnected||!root.getClientRects().length||document.hidden){pause();return}
      const previous=u;
      u=Math.min(1,u+Math.min(80,Math.max(0,now-last))*speed/duration);
      last=now;
      // 補繪跨過的四分之一週期，保留原始播放時間。
      const divisions=model.quarters||(model.kind==='wave'&&Number.isInteger(model.cycles??1)?4*(model.cycles??1):0);
      const boundary=divisions?(Math.floor(previous*divisions)+1)/divisions:1;
      render(u>=boundary?boundary:u);
      if(u>=1)pause();
      else frame=requestAnimationFrame(tick);
    }
    function play(){
      pause();
      if(u===1)u=0;
      last=performance.now();toggle.textContent='暫停';
      frame=requestAnimationFrame(tick);
    }
    toggle.onclick=()=>frame?pause():play();
    replay.onclick=()=>{u=0;render();play()};
    rate.onclick=()=>{speed=speed===1 ? 0.5 : 1;rate.textContent=speed+'×'};
    bar.oninput=()=>{pause();u=bar.valueAsNumber/1000;render()};
    render();
    host.prepend(root);
    cancel=pause;
  }
  return {mount,stop};
})();

