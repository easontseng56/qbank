import { $, canvas, loop, slider, read } from '../ui.js';
import { panel } from '../kit.js';
export default {
  id:'equilibrium', ico:'⚖️', name:'化學平衡與勒沙特列原理', ch:'選修化學 III 1-3 勒沙特列原理', desc:'N₂O₄ ⇌ 2NO₂：改變溫度、體積、濃度，看顏色與平衡移動。',
  mount(root){
    let T=298,V=1.0,a=0.10,b=0.0,ta=0,tb=0;
    const K=T=>0.0059*Math.exp(-57000/8.314*(1/T-1/298)); // Kc (mol/L)，ΔH = +57 kJ
    function target(){ // 解 b²/(aV)=K，x ∈ (-b/2, a)
      const k=K(T);let lo=-b/2+1e-12,hi=a-1e-12;
      for(let i=0;i<60;i++){const x=(lo+hi)/2,f=(b+2*x)**2/((a-x)*V)-k;f>0?hi=x:lo=x;}
      return (lo+hi)/2;}
    const cv=canvas(root,400),box=$('div',{class:'ctl'});
    const rd=read([['[N₂O₄]','–'],['[NO₂]','–'],['Q（反應商）','–'],['Kc（此溫度）','–']]);
    const sT=slider('溫度',273,373,1,T,x=>(x-273)+' ℃',x=>T=x);
    const sV=slider('容器體積',0.4,2,0.05,V,x=>x.toFixed(2)+' L',x=>V=x);
    const msg=$('div',{class:'note'},'調整任一條件，系統會自動往減弱這個改變的方向移動。');
    const bN=$('button',{},'注入 NO₂（+0.02 mol）'),bD=$('button',{},'注入 N₂O₄（+0.02 mol）'),bR=$('button',{},'重置');
    bN.onclick=()=>{b+=0.02;};bD.onclick=()=>{a+=0.02;};bR.onclick=()=>{a=0.1;b=0;T=298;V=1;sT.set(298);sV.set(1);};
    box.append($('div',{class:'eq'},'N₂O₄(g，無色) ⇌ 2NO₂(g，紅棕色)　ΔH > 0'),sT.row,sV.row,$('div',{class:'row'},[bN,bD,bR]),rd.el,msg);
    root.append(box);
    let lastDir='';
    const stop=loop(dt=>{
      const x=target(),step=Math.sign(x)*Math.min(Math.abs(x),Math.max(Math.abs(x)*dt*2.2,0.00002));
      if(Math.abs(x)>1e-6){a-=step;b+=2*step;}
      const Q=(b/V)**2/Math.max(1e-9,a/V),k=K(T);
      rd.set(0,(a/V).toFixed(3)+' M');rd.set(1,(b/V).toFixed(3)+' M');rd.set(2,Q.toFixed(4));rd.set(3,k.toFixed(4));
      const dir=Math.abs(Q-k)/k<0.02?'已達平衡':(Q<k?'Q < K → 平衡向右（正向）進行':'Q > K → 平衡向左（逆向）進行');
      if(dir!==lastDir){msg.textContent=dir+(Math.abs(Q-k)/k<0.02?'：正逆反應速率相等，各濃度不再改變。':'。');lastDir=dir;}
      const {ctx,c}=cv,W=c.W,H=c.H;ctx.clearRect(0,0,W,H);
      const w=W*.5,h=Vl2h(V,H),left=W*.06,top=40;
      function Vl2h(v,H){return (H-100)*v/2;}
      const cc=b/V; const col=`rgba(${Math.round(190+40*Math.min(1,cc/0.15))},${Math.round(150-110*Math.min(1,cc/0.15))},${Math.round(60-40*Math.min(1,cc/0.15))},${Math.min(.95,.04+cc*5)})`;
      const ch=H-100,gh=Vl2h(V,H),gy=top+ch-gh;
      const gC=ctx.createLinearGradient(left,0,left+w,0);gC.addColorStop(0,'rgba(210,225,232,.55)');gC.addColorStop(.12,'rgba(255,255,255,.6)');gC.addColorStop(1,'rgba(180,200,210,.5)');ctx.fillStyle=gC;ctx.fillRect(left,top,w,ch);
      ctx.fillStyle='#fdfbf7';ctx.fillRect(left,gy,w,gh);ctx.fillStyle=col;ctx.fillRect(left,gy,w,gh);
      const pg=ctx.createLinearGradient(0,gy-12,0,gy);pg.addColorStop(0,'#aab4ba');pg.addColorStop(1,'#6a757c');ctx.fillStyle=pg;ctx.fillRect(left-2,gy-12,w+4,12);ctx.fillStyle='#7d888f';ctx.fillRect(left+w/2-5,top-18,10,gy-top+8);ctx.fillStyle='#4e585e';ctx.fillRect(left+w/2-22,top-24,44,8);
      ctx.strokeStyle='rgba(95,125,140,.9)';ctx.lineWidth=3;ctx.strokeRect(left,top,w,ch);
      // 加熱／冷卻板
      const hot=Math.max(0,Math.min(1,(T-273)/100));const hp=ctx.createLinearGradient(0,top+ch,0,top+ch+22);hp.addColorStop(0,`rgb(${Math.round(60+hot*190)},${Math.round(110-hot*50)},${Math.round(220-hot*190)})`);hp.addColorStop(1,'#333b41');ctx.fillStyle=hp;ctx.fillRect(left-8,top+ch+2,w+16,22);
      ctx.fillStyle='#fff';ctx.font='bold 13px sans-serif';ctx.fillText((T-273)+' ℃',left+w/2-16,top+ch+18);
      // 莫耳數長條
      const bx=W*.66,bw=40,mh=H-140;panel(ctx,bx-24,10,2*(bw+28)+8,H-24);ctx.fillStyle='#667';ctx.font='12px sans-serif';ctx.fillText('莫耳數 (mol)',bx-14,32);
      [['N₂O₄',a,'#2a8fbd'],['NO₂',b,'#c76a2b']].forEach(([n,m,cl],i)=>{const x=bx+i*(bw+28),hh=Math.max(2,Math.min(1,m/0.25)*mh);const g=ctx.createLinearGradient(x,0,x+bw,0);g.addColorStop(0,cl);g.addColorStop(.5,cl+'cc');g.addColorStop(1,cl);ctx.fillStyle=g;ctx.fillRect(x,top+mh-hh+20,bw,hh);ctx.fillStyle='#223';ctx.font='13px sans-serif';ctx.fillText(n,x+2,top+mh+40);ctx.fillText(m.toFixed(3),x+2,top+mh-hh+14);});
    });
    return ()=>stop();
  }
};
