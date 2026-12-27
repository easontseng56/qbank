import { $, canvas, loop, slider, read } from '../ui.js';
const M={ // E°(V)，離子電荷，原子量
  Mg:{E:-2.37,z:2,w:24.3,c:'#b8c2c8'},Zn:{E:-0.76,z:2,w:65.4,c:'#9aa3ab'},Fe:{E:-0.44,z:2,w:55.8,c:'#7d838a'},
  Ni:{E:-0.25,z:2,w:58.7,c:'#a9afb4'},Pb:{E:-0.13,z:2,w:207.2,c:'#6e757c'},Cu:{E:0.34,z:2,w:63.5,c:'#c9753d'},Ag:{E:0.80,z:1,w:107.9,c:'#d8dde0'},
};
const sup=z=>z===1?'⁺':z===2?'²⁺':'³⁺';
const gcd=(a,b)=>b?gcd(b,a%b):a;
export default {
  id:'electro', ico:'🔋', name:'電化學電池', ch:'選修化學 IV 2-1 電池反應與電池電壓', desc:'選兩種金屬組成伏打電池，看電子流向、電壓與電極質量變化，並用能士特方程式調整濃度。',
  mount(root){
    let L='Zn',Rr='Cu',cL=1,cR=1,time=0;
    const cv=canvas(root,400),box=$('div',{class:'ctl'});
    const keys=Object.keys(M);
    const selL=$('select',{},keys.map(k=>$('option',{value:k},k+sup(M[k].z)+'｜'+k))),selR=$('select',{},keys.map(k=>$('option',{value:k},k+sup(M[k].z)+'｜'+k)));
    selL.value=L;selR.value=Rr;selL.onchange=()=>{L=selL.value;time=0;};selR.onchange=()=>{Rr=selR.value;time=0;};
    const sL=slider('左槽濃度',0.01,2,0.01,cL,x=>x.toFixed(2)+' M',x=>cL=x);
    const sR=slider('右槽濃度',0.01,2,0.01,cR,x=>x.toFixed(2)+' M',x=>cR=x);
    const rd=read([['標準電池電壓 E°cell','–'],['實際電壓 Ecell','–'],['陽極（氧化）','–'],['陰極（還原）','–']]);
    const eq=$('div',{class:'eq'}),inf=$('div',{class:'note'});
    box.append($('div',{class:'row'},[$('label',{},'左電極'),selL,$('label',{},'右電極'),selR]),sL.row,sR.row,eq,rd.el,inf,
      $('div',{class:'note'},'電位較低（較負）的金屬是陽極，失去電子被氧化；電位較高的是陰極，離子得到電子被還原。鹽橋讓離子移動，維持兩槽電中性。'));
    root.append(box);
    const stop=loop(dt=>{
      time+=dt;
      const a=M[L].E<M[Rr].E?L:Rr,k=a===L?Rr:L; // a 陽極, k 陰極
      const ca=a===L?cL:cR,ck=a===L?cR:cL,A=M[a],K=M[k];
      let ok=true;
      if(L===Rr){ok=false;}
      const n=A.z*K.z/gcd(A.z,K.z),E0=K.E-A.E,Q=Math.pow(ca,n/A.z)/Math.pow(ck,n/K.z),E=E0-0.0592/n*Math.log10(Q);
      rd.set(0,ok?E0.toFixed(2)+' V':'0 V');rd.set(1,ok?E.toFixed(3)+' V':'0 V');rd.set(2,ok?a:'–');rd.set(3,ok?k:'–');
      eq.innerHTML=ok?`${n/A.z>1?n/A.z:''}${a} + ${n/K.z>1?n/K.z:''}${k}${sup(K.z)} → ${n/A.z>1?n/A.z:''}${a}${sup(A.z)} + ${n/K.z>1?n/K.z:''}${k}`:'請選擇兩種不同的金屬。';
      const mole=ok?0.5*(time*60)/96500*Math.max(0,E)/Math.max(0.05,E0):0; // 假設 0.5 A，動畫 1 秒 = 1 分鐘
      const dm=mole*A.w/A.z,dp=mole*K.w/K.z;
      inf.innerHTML=ok?`能士特方程式：E = E° − (0.0592／${n}) log Q，Q = ${(Q).toExponential(2)}。<br>以電流 0.5 A（動畫 1 秒＝1 分鐘）估算：通過電子 ${(mole*1000).toFixed(2)} mmol，陽極 ${a} 減少約 ${dm.toFixed(3)} g，陰極 ${k} 析出約 ${dp.toFixed(3)} g。`:'';
      const {ctx,c}=cv,W=c.W,H=c.H;ctx.clearRect(0,0,W,H);
      const bw=W*.3,by=H*.5,bh=H*.4,lx=W*.06,rx=W*.64;
      const beaker=(x,m,conc,isA)=>{
        ctx.strokeStyle='#789';ctx.lineWidth=3;ctx.strokeRect(x,by,bw,bh);
        const tint=m==='Cu'?'70,150,230':m==='Ni'?'110,200,120':m==='Fe'?'210,190,80':'190,225,245';
        ctx.fillStyle=`rgba(${tint},${.15+Math.min(.5,conc*.25)})`;ctx.fillRect(x+2,by+20,bw-4,bh-22);
        const ew=14,eh=bh*.9-(ok&&isA?Math.min(30,dm*60):0)*1,ex=x+bw/2-ew/2;
        ctx.fillStyle=M[m].c;ctx.fillRect(ex,by-70,ew,70+Math.max(20,eh*.75)+(ok&&!isA?Math.min(18,dp*40):0));
        ctx.fillStyle='#223';ctx.font='14px sans-serif';ctx.fillText(m+sup(M[m].z)+' '+conc.toFixed(2)+' M',x+8,by+bh+22);
        return ex+ew/2;};
      const xl=beaker(lx,L,cL,a===L&&ok),xr=beaker(rx,Rr,cR,a===Rr&&ok);
      // 鹽橋
      ctx.strokeStyle='#d9b673';ctx.lineWidth=14;ctx.beginPath();ctx.moveTo(lx+bw*.8,by+24);ctx.lineTo(lx+bw*.8,by-20);ctx.lineTo(rx+bw*.2,by-20);ctx.lineTo(rx+bw*.2,by+24);ctx.stroke();ctx.lineWidth=1;
      ctx.fillStyle='#8a6a2a';ctx.font='12px sans-serif';ctx.fillText('鹽橋',W/2-14,by-26);
      // 導線與伏特計
      ctx.strokeStyle='#445';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(xl,by-70);ctx.lineTo(xl,40);ctx.lineTo(xr,40);ctx.lineTo(xr,by-70);ctx.stroke();
      ctx.fillStyle='#fff';ctx.strokeStyle='#445';ctx.beginPath();ctx.arc(W/2,40,24,0,7);ctx.fill();ctx.stroke();
      ctx.fillStyle='#223';ctx.font='bold 13px sans-serif';ctx.fillText(ok?E.toFixed(2)+'V':'0',W/2-17,45);
      if(ok){ // 電子流向：陽極 → 陰極
        const x0=a===L?xl:xr,x1=a===L?xr:xl;
        for(let i=0;i<7;i++){const f=((time*.35+i/7)%1);let x,y;
          if(f<.2){x=x0;y=by-70-(f/.2)*(by-110);}else if(f<.8){x=x0+(x1-x0)*((f-.2)/.6);y=40;}else{x=x1;y=40+((f-.8)/.2)*(by-110);}
          ctx.fillStyle='#e0792f';ctx.beginPath();ctx.arc(x,y,4,0,7);ctx.fill();}
        ctx.fillStyle='#e0792f';ctx.font='12px sans-serif';ctx.fillText('e⁻ →',W/2+(x1>x0?-34:10),28);
        ctx.fillStyle='#c9473a';ctx.fillText('陽極 (−)',x0-24,by-78);ctx.fillStyle='#2f7ad0';ctx.fillText('陰極 (+)',x1-24,by-78);
      }
    });
    return ()=>stop();
  }
};
