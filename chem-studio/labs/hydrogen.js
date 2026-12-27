import { $, canvas, loop, slider, read } from '../ui.js';
export default {
  id:'hydrogen', ico:'🫧', name:'氫氣製備與排水集氣', ch:'必修化學 2-3 化學計量／選修化學 I 2-2', desc:'鋅粒與鹽酸反應，用排水集氣法收集氫氣，驗證限量試劑與產量。',
  mount(root){
    let mZn=0.65,cHCl=1.0,running=false,t=0,tot=0,coll=0;
    const cv=canvas(root,420),box=$('div',{class:'ctl'});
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
      // 水槽
      const tx=W*.38,tw=W*.55,ty=H*.55,th=H*.4;
      ctx.fillStyle='#d4ecf7';ctx.fillRect(tx,ty,tw,th);ctx.strokeStyle='#789';ctx.lineWidth=3;ctx.strokeRect(tx,ty,tw,th);
      // 量筒（倒置）
      const cx=tx+tw*.55,cy=ty-120,cw=50,chh=240;
      const gasH=Math.min(1,coll/Math.max(1,1000))*chh*0.9; // 以 1000 mL 為滿刻度
      ctx.fillStyle='#e9f4fa';ctx.fillRect(cx-cw/2,cy,cw,chh);
      ctx.fillStyle='#fff';ctx.fillRect(cx-cw/2+2,cy,cw-4,Math.max(gasH,0));
      ctx.strokeStyle='#789';ctx.strokeRect(cx-cw/2,cy,cw,chh);
      ctx.fillStyle='#667';ctx.font='11px sans-serif';for(let k=0;k<=10;k++){const y=cy+chh*.9*k/10;ctx.fillRect(cx+cw/2-8,y,8,1);if(k%2==0)ctx.fillText(k*100,cx+cw/2+3,y+4);}
      // 反應瓶
      const bx=W*.14,by=H*.42;
      ctx.strokeStyle='#789';ctx.beginPath();ctx.moveTo(bx-14,by-40);ctx.lineTo(bx-14,by);ctx.lineTo(bx-60,by+120);ctx.lineTo(bx+60,by+120);ctx.lineTo(bx+14,by);ctx.lineTo(bx+14,by-40);ctx.stroke();
      ctx.save();ctx.beginPath();ctx.moveTo(bx-14,by);ctx.lineTo(bx-60,by+120);ctx.lineTo(bx+60,by+120);ctx.lineTo(bx+14,by);ctx.closePath();ctx.clip();
      ctx.fillStyle='rgba(180,210,235,.7)';ctx.fillRect(bx-70,by+35,140,100);
      const zr=Math.max(0,1-(running?t/Math.max(5,40*(1+0)):(coll>0?1:0))*(c0.nZ*2<=c0.nH?1:.0));
      ctx.fillStyle='#8f9aa2';const zs=Math.max(2,6*zr+2);for(let i=0;i<6;i++){ctx.beginPath();ctx.arc(bx-24+i*10,by+112,zs,0,7);ctx.fill();}
      ctx.restore();
      // 導管
      ctx.strokeStyle='#789';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(bx+8,by-40);ctx.lineTo(bx+8,by-70);ctx.lineTo(cx,by-70);ctx.lineTo(cx,ty+th-25);ctx.lineTo(cx,cy+chh*.55);ctx.stroke();ctx.lineWidth=1;
      // 氣泡
      for(let i=bub.length-1;i>=0;i--){const b=bub[i];b.life-=dt*0.9;if(b.life<=0){bub.splice(i,1);continue;}
        const k=1-b.life;ctx.fillStyle='rgba(255,255,255,.9)';ctx.strokeStyle='#7ab';
        if(k<.5){ctx.beginPath();ctx.arc(bx-30+b.k*60,by+110-k*160,3+b.k*2,0,7);ctx.fill();ctx.stroke();}
        else{ctx.beginPath();ctx.arc(cx+(b.k-.5)*20,ty+th-25-(k-.5)*2*(th-30),3,0,7);ctx.fill();ctx.stroke();}}
    });
    return ()=>stop();
  }
};
