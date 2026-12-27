import { $, canvas, loop, slider, read } from '../ui.js';
import { beaker, flask, cylinder, bubble, stand, shadow } from '../kit.js';
export default {
  id:'hydrogen', ico:'🫧', name:'氫氣製備與排水集氣', ch:'必修化學 2-3 化學計量／選修化學 I 2-2', desc:'鋅粒與鹽酸反應，用排水集氣法收集氫氣，驗證限量試劑與產量。',
  mount(root){
    let mZn=0.65,cHCl=1.0,running=false,t=0,tot=0,coll=0;
    const cv=canvas(root,420,{bench:.9}),box=$('div',{class:'ctl'});
    const rd=read([['理論產量 H₂','–'],['限量試劑','–'],['已收集','0 mL'],['反應時間','0 s']]);
    const sZ=slider('鋅粒質量',0.1,2,0.05,mZn,x=>x.toFixed(2)+' g',x=>mZn=x);
    const sC=slider('鹽酸濃度',0.2,3,0.1,cHCl,x=>x.toFixed(1)+' M（20 mL）',x=>cHCl=x);
    const go=$('button',{class:'pri'},'開始反應'),rs=$('button',{},'重做');
    const info=$('div',{class:'note'});
    function calc(){const nZ=mZn/65.4,nH=cHCl*0.02;const lim=nZ<nH/2?'Zn（鋅）':'HCl（鹽酸）';const nH2=Math.min(nZ,nH/2);return {nZ,nH,lim,nH2,v:nH2*24.5*1000};}
    go.onclick=()=>{if(!running&&coll<=0.0001){running=true;t=0;tot=calc().v;}};
    rs.onclick=()=>{running=false;coll=0;t=0;};
    box.append($('div',{class:'eq'},'Zn + 2HCl → ZnCl₂ + H₂↑'),sZ.row,sC.row,$('div',{class:'row'},[go,rs]),rd.el,info,
      $('div',{class:'note'},'假設在 25℃、1 atm，1 mol 氣體約 24.5 L。排水集氣法適用於不溶於水的氣體；氫氣難溶於水，所以可以用這個方法收集。'));
    root.append(box);
    const bub=[];
    const stop=loop(dt=>{
      const c0=calc();
      if(running){t+=dt;const rate=c0.v*(0.25*(0.5+cHCl/3));coll=Math.min(c0.v,coll+rate*dt*(1-coll/c0.v*0.7));if(coll>=c0.v-0.5){coll=c0.v;running=false;}
        if(Math.random()<.7)bub.push({x:0,y:0,life:1,k:Math.random()});}
      rd.set(0,c0.v.toFixed(0)+' mL');rd.set(1,c0.lim);rd.set(2,coll.toFixed(0)+' mL');rd.set(3,t.toFixed(0)+' s');
      info.innerHTML=`n(Zn) = ${mZn.toFixed(2)}／65.4 = ${(c0.nZ*1000).toFixed(2)} mmol；n(HCl) = ${(c0.nH*1000).toFixed(0)} mmol（需要 ${(c0.nZ*2000).toFixed(1)} mmol）。限量試劑：<b>${c0.lim}</b>，H₂ ≈ ${(c0.nH2*1000).toFixed(2)} mmol。`;
      const {ctx,c}=cv,W=c.W,H=c.H;ctx.clearRect(0,0,W,H);
      const bY=H*.9;
      // 水槽
      const tx=W*.40,tw=W*.55,th=H*.34,ty=bY-th;
      beaker(ctx,tx,ty,tw,th,{liq:'#bfe4f4',level:.82,alpha:.55,ticks:false});
      // 倒置量筒（集氣）
      const cx=tx+tw*.55,cw=52,chh=250,cy=ty-chh*.62;
      const gasH=Math.min(1,coll/1000)*chh*.9;
      cylinder(ctx,cx-cw/2,cy,cw,chh,{liq:'#cfe9f6',level:1,alpha:.35,scale:10,scaleText:(k)=>k*100,inside:(ctx,x,ly,w)=>{
        const wl=cy+gasH;ctx.fillStyle='rgba(255,255,255,.9)';ctx.fillRect(x,cy,w,gasH);ctx.fillStyle='rgba(150,205,230,.45)';ctx.fillRect(x,cy+gasH,w,chh-gasH);ctx.fillStyle='rgba(255,255,255,.7)';ctx.fillRect(x,cy+gasH-1,w,2);}});
      // 反應瓶（錐形瓶 + 鋅粒 + 酸）
      const bx=W*.17,bh=150,btop=bY-bh-6;
      stand(ctx,bx-72,btop-30,bY-10,90);
      const zr=Math.max(0,1-(running?t/Math.max(5,40):(coll>0?1:0))*(c0.nZ*2<=c0.nH?1:0));
      flask(ctx,bx,btop,140,bh,{liq:'rgba(200,225,240,1)',level:.38,alpha:.55,label:'Zn + HCl',inside:(ctx,x,ly,w,hh)=>{
        ctx.fillStyle='#8c969e';const zs=Math.max(2,6*zr+2);for(let i=0;i<7;i++){ctx.beginPath();ctx.arc(x+w*.22+i*9,ly+hh-zs-2-(i%2)*3,zs,0,7);ctx.fill();}
        ctx.fillStyle='rgba(255,255,255,.35)';for(let i=0;i<7;i++){ctx.beginPath();ctx.arc(x+w*.22+i*9-1,ly+hh-zs-4,zs*.35,0,7);ctx.fill();}}});
      // 橡皮塞與導管
      ctx.fillStyle='#b5683a';ctx.fillRect(bx-17,btop-8,34,12);
      ctx.strokeStyle='rgba(90,120,135,.9)';ctx.lineWidth=4;ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(bx+8,btop+4);ctx.lineTo(bx+8,btop-44);ctx.lineTo(cx,btop-44);ctx.lineTo(cx,bY-26);ctx.lineTo(cx,cy+chh*.6);ctx.stroke();ctx.lineWidth=1;
      // 氣泡
      for(let i=bub.length-1;i>=0;i--){const b=bub[i];b.life-=dt*0.9;if(b.life<=0){bub.splice(i,1);continue;}
        const k=1-b.life;
        if(k<.5)bubble(ctx,bx-30+b.k*60,btop+bh-14-k*bh*.5,3+b.k*2);
        else bubble(ctx,cx+(b.k-.5)*14,bY-28-(k-.5)*2*(bY-28-(cy+gasH)),3);}
    });
    return ()=>stop();
  }
};
