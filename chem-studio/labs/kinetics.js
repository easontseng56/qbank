import { $, canvas, loop, slider, read } from '../ui.js';
import { panel, axes } from '../kit.js';
export default {
  id:'kinetics', ico:'⏱️', name:'反應速率與活化能', ch:'選修化學 II 3-1～3-3 反應速率', desc:'調整濃度、溫度與催化劑，看碰撞、速率常數與反應物濃度隨時間的變化。',
  mount(root){
    let T=300,A0=1,B0=1,cat=false;
    const A=1e9,R=8.314; let a=A0,b=B0,p=0,time=0;
    const Ea=()=>cat?48000:60000;
    const k=()=>A*Math.exp(-Ea()/(R*T))*1;
    const cv=canvas(root,420),box=$('div',{class:'ctl'});
    const rd=read([['速率常數 k','–'],['活化能 Ea',''],['此刻速率','–'],['半生期（約）','–']]);
    const sT=slider('溫度',280,380,1,T,x=>(x-273)+' ℃',x=>{T=x;});
    const sA=slider('[A]₀',0.2,2,0.1,A0,x=>x.toFixed(1)+' M',x=>{A0=x;rst();});
    const sB=slider('[B]₀',0.2,2,0.1,B0,x=>x.toFixed(1)+' M',x=>{B0=x;rst();});
    const cb=$('input',{type:'checkbox'}),cl=$('label',{},[cb,' 加入催化劑（降低活化能）']);
    cb.onchange=()=>{cat=cb.checked;};
    const rb=$('button',{},'重新開始');
    function rst(){a=A0;b=B0;p=0;time=0;hist.length=0;}
    const hist=[];
    rb.onclick=rst;
    box.append($('div',{class:'eq'},'A + B → C　速率 = k [A][B]'),sT.row,sA.row,sB.row,$('div',{class:'row'},[cl,rb]),rd.el,
      $('div',{class:'note'},'溫度升高，活化能不變，但有足夠能量的碰撞比例增加（阿瑞尼斯：k = A·e^(−Ea/RT)）；催化劑提供活化能較低的新途徑，不改變反應熱。'));
    root.append(box);
    const SC=900; // 時間加速
    const parts=Array.from({length:80},(_,i)=>({x:Math.random(),y:Math.random(),a:Math.random()*6.28,t:i%2?'A':'B',alive:true}));
    const stop=loop(dt=>{
      const kk=k()*0.5; // 動畫尺度
      const sub=4;for(let i=0;i<sub;i++){const r=kk*a*b*dt/sub;a=Math.max(0,a-r);b=Math.max(0,b-r);p+=r;}
      time+=dt;hist.push([time,a,b,p]);if(hist.length>1500)hist.shift();
      rd.set(0,kk.toExponential(2)+' M⁻¹s⁻¹');rd.set(1,(Ea()/1000).toFixed(0)+' kJ/mol');rd.set(2,(kk*a*b).toExponential(2)+' M/s');rd.set(3,(1/(kk*Math.max(A0,.001))).toFixed(1)+' s');
      const {ctx,c}=cv,W=c.W,H=c.H;ctx.clearRect(0,0,W,H);
      // 粒子箱
      const bw=W*.38,bh=H*.42;panel(ctx,10,10,bw,bh);
      const sp=Math.sqrt(T/300)*.35;
      parts.forEach((q,i)=>{const frac=i/parts.length*2; // 數量隨濃度
        const show=q.t==='A'?(i/2<a/A0*40*(A0/2)+0):(i/2<b/B0*40*(B0/2));
        if(!show)return;q.x+=Math.cos(q.a)*sp*dt;q.y+=Math.sin(q.a)*sp*dt;
        if(q.x<0||q.x>1){q.a=Math.PI-q.a;q.x=Math.max(0,Math.min(1,q.x));}if(q.y<0||q.y>1){q.a=-q.a;q.y=Math.max(0,Math.min(1,q.y));}
        const px=18+q.x*(bw-16),py=18+q.y*(bh-16),cl=q.t==='A'?'#2a8fbd':'#e0792f';const rg=ctx.createRadialGradient(px-1.5,py-1.5,.5,px,py,6);rg.addColorStop(0,'#fff');rg.addColorStop(.25,cl);rg.addColorStop(1,cl);ctx.fillStyle=rg;ctx.beginPath();ctx.arc(px,py,5.5,0,7);ctx.fill();});
      // 位能圖
      const ex=10,ey=H*.52,ew=bw,eh=H*.42;panel(ctx,ex,ey,ew,eh);
      const top=ey+eh*(cat?.4:.14),base=ey+eh*.7,end=ey+eh*.82;
      ctx.strokeStyle='#0f8f7e';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(ex+8,base);ctx.bezierCurveTo(ex+ew*.3,base,ex+ew*.3,top,ex+ew*.5,top);ctx.bezierCurveTo(ex+ew*.7,top,ex+ew*.7,end,ex+ew-8,end);ctx.stroke();
      ctx.fillStyle='#667';ctx.font='12px sans-serif';ctx.fillText('反應物 A+B',ex+8,base-6);ctx.fillText('產物 C',ex+ew-52,end-6);ctx.fillText('Ea = '+(Ea()/1000)+' kJ',ex+ew*.5-26,top-6);ctx.fillText('反應進行 →',ex+ew/2-26,ey+eh-4);
      // 濃度－時間圖
      const gx=W*.55,gy=26,gw=W*.41,gh=H-86;
      const tmax=Math.max(10,time),cm=Math.max(A0,B0)*1.05;
      axes(ctx,gx,gy,gw,gh,{x0:0,x1:tmax,y0:0,y1:cm,xs:tmax/4,ys:cm/4,fx:v=>v.toFixed(0),fy:v=>v.toFixed(2),xl:'時間 (s)',yl:'濃度 (M)'});
      const line=(idx,col)=>{ctx.strokeStyle=col;ctx.lineWidth=2.2;ctx.beginPath();hist.forEach((h,i)=>{const X=gx+gw*h[0]/tmax,Y=gy+gh*(1-h[idx]/cm);i?ctx.lineTo(X,Y):ctx.moveTo(X,Y);});ctx.stroke();};
      line(1,'#2a8fbd');line(2,'#e0792f');line(3,'#2f9a55');
      ctx.fillStyle='#2a8fbd';ctx.fillText('[A]',gx+8,gy+16);ctx.fillStyle='#e0792f';ctx.fillText('[B]',gx+38,gy+16);ctx.fillStyle='#2f9a55';ctx.fillText('[C]',gx+68,gy+16);
      
    });
    return ()=>stop();
  }
};
