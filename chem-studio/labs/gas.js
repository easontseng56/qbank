import { $, canvas, loop, slider, read } from '../ui.js';
const R=0.0821;
export default {
  id:'gas', ico:'🎈', name:'氣體定律', ch:'選修化學 I 2-1、2-2 氣體定律與理想氣體方程式', desc:'調整溫度、體積，看壓力變化，並記錄數據驗證波以耳與查理定律。',
  mount(root){
    let T=300,Vl=2,n=0.1; const rec=[];
    const cv=canvas(root,400),box=$('div',{class:'ctl'});
    const rd=read([['壓力 P','–'],['PV','–'],['V／T','–'],['分子數 n','0.100 mol']]);
    const sT=slider('溫度 T',200,600,5,T,x=>x+' K',x=>T=x);
    const sV=slider('體積 V',0.5,4,0.05,Vl,x=>x.toFixed(2)+' L',x=>Vl=x);
    const sN=slider('氣體量 n',0.02,0.3,0.01,n,x=>x.toFixed(2)+' mol',x=>{n=x;adj();});
    const table=$('table',{html:'<tr><th>T (K)</th><th>V (L)</th><th>P (atm)</th><th>PV</th><th>V/T</th></tr>'});
    const rb=$('button',{class:'pri'},'記錄這一筆'),cb=$('button',{},'清除');
    const P=()=>n*R*T/Vl;
    rb.onclick=()=>{const p=P();rec.push({T,V:Vl,P:p});table.append($('tr',{html:`<td>${T}</td><td>${Vl.toFixed(2)}</td><td>${p.toFixed(2)}</td><td>${(p*Vl).toFixed(2)}</td><td>${(Vl/T).toFixed(4)}</td>`}));};
    cb.onclick=()=>{rec.length=0;table.innerHTML='<tr><th>T (K)</th><th>V (L)</th><th>P (atm)</th><th>PV</th><th>V/T</th></tr>';};
    function adj(){}
    box.append(sT.row,sV.row,sN.row,rd.el,$('div',{class:'row'},[rb,cb]),
      $('div',{class:'note'},'做法：固定 T，只改 V，記錄多筆，看 PV 是否不變（波以耳）；固定 V，改 T，看 P／T（給－呂薩克）；固定 P 很難直接控制，但可以看 V／T 的變化趨勢（查理）。'),table);
    root.append(box);
    const N=60,ps=Array.from({length:N},()=>({x:Math.random(),y:Math.random(),a:Math.random()*6.28}));
    const stop=loop(dt=>{
      const p=P();rd.set(0,p.toFixed(2)+' atm');rd.set(1,(p*Vl).toFixed(3));rd.set(2,(Vl/T).toFixed(4));rd.set(3,n.toFixed(3)+' mol');
      const {ctx,c}=cv,W=c.W,H=c.H;ctx.clearRect(0,0,W,H);
      const cw=W*.5,left=W*.08,top=30,ch=H-60,hh=ch*Vl/4;
      ctx.strokeStyle='#789';ctx.lineWidth=3;ctx.strokeRect(left,top,cw,ch);
      ctx.fillStyle='#f3f8fb';ctx.fillRect(left,top+ch-hh,cw,hh);
      // 活塞
      ctx.fillStyle='#8c969c';ctx.fillRect(left-4,top+ch-hh-12,cw+8,12);ctx.fillRect(left+cw/2-4,top-10,8,ch-hh-2);
      ctx.fillStyle='#667';ctx.font='13px sans-serif';
      // 溫度顏色
      ctx.fillStyle=`rgba(${Math.round((T-200)/400*255)},80,${Math.round(255-(T-200)/400*255)},.18)`;ctx.fillRect(left,top+ch-hh,cw,hh);
      const speed=Math.sqrt(T)*0.012*(1+0.0*n), cnt=Math.round(n/0.3*N);
      ctx.fillStyle='#0f8f7e';
      for(let i=0;i<cnt;i++){const q=ps[i];q.x+=Math.cos(q.a)*speed*dt*60/ (cw/200);q.y+=Math.sin(q.a)*speed*dt*60/(hh/200);
        if(q.x<0||q.x>1){q.a=Math.PI-q.a;q.x=Math.max(0,Math.min(1,q.x));} if(q.y<0||q.y>1){q.a=-q.a;q.y=Math.max(0,Math.min(1,q.y));}
        ctx.beginPath();ctx.arc(left+6+q.x*(cw-12),top+ch-hh+6+q.y*(hh-12),4,0,7);ctx.fill();}
      // 壓力計
      const gx=W*.74,gy=H/2;ctx.strokeStyle='#999';ctx.lineWidth=2;ctx.beginPath();ctx.arc(gx,gy,70,0,7);ctx.stroke();
      ctx.fillStyle='#445';ctx.font='12px sans-serif';for(let k=0;k<=10;k++){const a=Math.PI*.75+k/10*Math.PI*1.5;ctx.fillText(k*3,gx+Math.cos(a)*55-5,gy+Math.sin(a)*55+4);}
      const a=Math.PI*.75+Math.min(p,30)/30*Math.PI*1.5;ctx.strokeStyle='#e0792f';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(gx,gy);ctx.lineTo(gx+Math.cos(a)*62,gy+Math.sin(a)*62);ctx.stroke();
      ctx.fillStyle='#223';ctx.font='bold 15px sans-serif';ctx.fillText(p.toFixed(2)+' atm',gx-30,gy+100);
    });
    return ()=>stop();
  }
};
