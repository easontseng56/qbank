import { $, canvas, loop, slider, read } from '../ui.js';
import { panel } from '../kit.js';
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
      const cw=W*.5,left=W*.08,top=56,ch=H-96,hh=ch*Vl/4,gy0=top+ch-hh;
      // 氣缸外殼
      const gC=ctx.createLinearGradient(left,0,left+cw,0);gC.addColorStop(0,'rgba(210,225,232,.55)');gC.addColorStop(.12,'rgba(255,255,255,.6)');gC.addColorStop(1,'rgba(180,200,210,.5)');
      ctx.fillStyle=gC;ctx.fillRect(left,top,cw,ch);
      // 氣體（隨溫度變色）
      const tt=(T-200)/400;ctx.fillStyle=`rgba(${Math.round(70+tt*185)},${Math.round(150-tt*70)},${Math.round(235-tt*185)},.20)`;ctx.fillRect(left,gy0,cw,hh);
      // 活塞與活塞桿
      const pg=ctx.createLinearGradient(0,gy0-16,0,gy0);pg.addColorStop(0,'#aab4ba');pg.addColorStop(1,'#6a757c');ctx.fillStyle=pg;ctx.fillRect(left-2,gy0-16,cw+4,16);
      ctx.fillStyle='#7d888f';ctx.fillRect(left+cw/2-5,top-16,10,gy0-top);ctx.fillStyle='#4e585e';ctx.fillRect(left+cw/2-24,top-22,48,8);
      // 砝碼（代表外壓）
      ctx.fillStyle='#5b6670';for(let k=0;k<2;k++)ctx.fillRect(left+cw/2-22+k*2,top-34-k*10,44-k*4,10);
      // 缸壁
      ctx.strokeStyle='rgba(95,125,140,.9)';ctx.lineWidth=3;ctx.strokeRect(left,top,cw,ch);
      ctx.fillStyle='rgba(60,80,90,.7)';ctx.font='10px sans-serif';for(let k=0;k<=4;k++){const yy=top+ch*(1-k/4);ctx.beginPath();ctx.moveTo(left+cw,yy);ctx.lineTo(left+cw-9,yy);ctx.stroke();ctx.fillText(k+' L',left+cw+4,yy+3);}
      const speed=Math.sqrt(T)*0.012*(1+0.0*n), cnt=Math.round(n/0.3*N);
      for(let i=0;i<cnt;i++){const q=ps[i];q.x+=Math.cos(q.a)*speed*dt*60/ (cw/200);q.y+=Math.sin(q.a)*speed*dt*60/(hh/200);
        if(q.x<0||q.x>1){q.a=Math.PI-q.a;q.x=Math.max(0,Math.min(1,q.x));} if(q.y<0||q.y>1){q.a=-q.a;q.y=Math.max(0,Math.min(1,q.y));}
        const px=left+8+q.x*(cw-16),py=gy0+8+q.y*(hh-16);const rg=ctx.createRadialGradient(px-1.5,py-1.5,.5,px,py,5);rg.addColorStop(0,'#7fe8d6');rg.addColorStop(1,'#0f8f7e');ctx.fillStyle=rg;ctx.beginPath();ctx.arc(px,py,4.6,0,7);ctx.fill();}
      // 壓力計
      const gx=W*.76,gy=H/2-6,R=82;panel(ctx,gx-R-14,gy-R-14,2*R+28,2*R+60);
      const fg=ctx.createRadialGradient(gx,gy,10,gx,gy,R);fg.addColorStop(0,'#fff');fg.addColorStop(1,'#eef3f5');ctx.fillStyle=fg;ctx.beginPath();ctx.arc(gx,gy,R,0,7);ctx.fill();
      ctx.strokeStyle='#4f5b63';ctx.lineWidth=5;ctx.stroke();
      for(let k=0;k<=30;k++){const a=Math.PI*.75+k/30*Math.PI*1.5;const L=k%5?6:12;ctx.strokeStyle=k%5?'#9aa':'#344';ctx.lineWidth=k%5?1:2;ctx.beginPath();ctx.moveTo(gx+Math.cos(a)*(R-6),gy+Math.sin(a)*(R-6));ctx.lineTo(gx+Math.cos(a)*(R-6-L),gy+Math.sin(a)*(R-6-L));ctx.stroke();}
      ctx.fillStyle='#344';ctx.font='12px sans-serif';ctx.textAlign='center';for(let k=0;k<=6;k++){const a=Math.PI*.75+k/6*Math.PI*1.5;ctx.fillText(k*5,gx+Math.cos(a)*(R-30),gy+Math.sin(a)*(R-30)+4);}
      const a=Math.PI*.75+Math.min(p,30)/30*Math.PI*1.5;ctx.strokeStyle='#d9532b';ctx.lineWidth=3;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(gx-Math.cos(a)*12,gy-Math.sin(a)*12);ctx.lineTo(gx+Math.cos(a)*(R-14),gy+Math.sin(a)*(R-14));ctx.stroke();ctx.lineCap='butt';
      ctx.fillStyle='#344';ctx.beginPath();ctx.arc(gx,gy,6,0,7);ctx.fill();
      ctx.fillStyle='#223';ctx.font='bold 15px sans-serif';ctx.fillText(p.toFixed(2)+' atm',gx,gy+R+30);ctx.textAlign='left';
    });
    return ()=>stop();
  }
};
