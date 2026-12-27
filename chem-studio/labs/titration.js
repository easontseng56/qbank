import { $, canvas, loop, slider, chips, read } from '../ui.js';
const KW=1e-14;
const SYS={
  sasb:{n:'強酸 HCl ＋ 強鹼 NaOH',acid:true,pK:null,eq:'HCl + NaOH → NaCl + H₂O',ana:'0.100 M HCl 25.0 mL',tit:'0.100 M NaOH'},
  wasb:{n:'弱酸 CH₃COOH ＋ 強鹼 NaOH',acid:true,pK:4.74,eq:'CH₃COOH + NaOH → CH₃COONa + H₂O',ana:'0.100 M CH₃COOH 25.0 mL',tit:'0.100 M NaOH'},
  sawb:{n:'強鹼 NaOH ＋ 強酸 HCl',acid:false,pK:null,eq:'NaOH + HCl → NaCl + H₂O',ana:'0.100 M NaOH 25.0 mL',tit:'0.100 M HCl'},
  wbsa:{n:'弱鹼 NH₃ ＋ 強酸 HCl',acid:false,pK:9.25,eq:'NH₃ + HCl → NH₄Cl',ana:'0.100 M NH₃ 25.0 mL',tit:'0.100 M HCl'},
};
const IND={
  phph:{n:'酚酞',lo:8.2,hi:10,a:'#fff',b:'#ff2d8a',desc:'無色→粉紅'},
  mo:{n:'甲基橙',lo:3.1,hi:4.4,a:'#ff4a2b',b:'#ffd400',desc:'紅→黃'},
  btb:{n:'溴瑞香草酚藍',lo:6,hi:7.6,a:'#f2d516',b:'#2b7fff',desc:'黃→藍'},
};
function pH(sys,v){ // v: mL 滴定液
  const s=SYS[sys],C=0.1,Va=25,V=(Va+v)/1000,na=C*Va/1000,nt=C*v/1000;
  const Kx=s.pK==null?1e12:Math.pow(10,-s.pK); // 弱酸 Ka（酸為分析物）或弱鹼共軛酸 Ka
  const f=h=>{ // 電荷平衡
    const oh=KW/h;
    if(s.acid){ const A=(na/V)*Kx/(Kx+h); return h+nt/V-oh-A; }
    else { const Ka=s.pK==null?1e-30:KW/Math.pow(10,-(14-s.pK)); // 弱鹼 pKb = 14-pKa(共軛酸)
      const BH=(na/V)*(s.pK==null?1:h/(h+Math.pow(10,-s.pK))); return h+BH-oh-nt/V; }
  };
  let lo=-1,hi=15; // pH 範圍
  for(let i=0;i<80;i++){const m=(lo+hi)/2; (f(Math.pow(10,-m))>0)?lo=m:hi=m;}
  return (lo+hi)/2;
}
function mix(a,b,t){const p=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16));const A=p(a),B=p(b);return '#'+A.map((x,i)=>Math.round(x+(B[i]-x)*t).toString(16).padStart(2,'0')).join('');}
export default {
  id:'titration', ico:'🧪', name:'酸鹼滴定', ch:'選修化學 III 3-5 酸鹼滴定', desc:'操作滴定管，即時看 pH、指示劑變色與滴定曲線。',
  mount(root){
    let sys='sasb', ind='phph', v=0, drip=false;
    const cv=canvas(root,420), box=$('div',{class:'ctl'});
    const rd=read([['已加入體積','0.00 mL'],['溶液 pH','–'],['當量點體積','25.0 mL'],['指示劑顏色','–']]);
    const eq=$('div',{class:'eq'}), res=$('div',{class:'note'});
    const volS=slider('加入體積',0,50,0.1,0,x=>x.toFixed(1)+' mL',x=>{v=x;});
    const sysC=chips(Object.keys(SYS).map(k=>[k,SYS[k].n]),sys,k=>{sys=k;v=0;volS.set(0);upd();});
    const indC=chips(Object.keys(IND).map(k=>[k,IND[k].n]),ind,k=>{ind=k;upd();});
    const dripB=$('button',{class:'pri'},'連續滴入'), addB=$('button',{},'滴 0.1 mL');
    dripB.onclick=()=>{drip=!drip;dripB.textContent=drip?'暫停':'連續滴入';};
    addB.onclick=()=>{v=Math.min(50,v+0.1);volS.set(v);};
    const rstB=$('button',{},'重來');rstB.onclick=()=>{v=0;volS.set(0);drip=false;dripB.textContent='連續滴入';};
    function upd(){eq.textContent=SYS[sys].eq;res.innerHTML=`燒杯：${SYS[sys].ana}　滴定管：${SYS[sys].tit}<br>指示劑變色範圍 pH ${IND[ind].lo}～${IND[ind].hi}（${IND[ind].desc}）。選擇指示劑時，變色範圍要落在滴定曲線的陡升段內。`;}
    upd();
    box.append($('div',{},['系統']),sysC,$('div',{},['指示劑']),indC,eq,volS.row,$('div',{class:'row'},[addB,dripB,rstB]),rd.el,res);
    root.append(box);
    const curve=[];for(let x=0;x<=50.01;x+=0.25)curve.push(x);
    const stop=loop((dt)=>{
      if(drip&&v<50){v=Math.min(50,v+dt*4);volS.set(v);}
      const p=pH(sys,v), I=IND[ind];
      const t=Math.max(0,Math.min(1,(p-I.lo)/(I.hi-I.lo)));
      const col=mix(I.a,I.b,t);
      rd.set(0,v.toFixed(2)+' mL');rd.set(1,p.toFixed(2));rd.set(2,'25.0 mL');rd.set(3,t<.1?I.desc.split('→')[0]:t>.9?I.desc.split('→')[1]:'過渡色');
      const {ctx,c}=cv,W=c.W,H=c.H;ctx.clearRect(0,0,W,H);
      // 左：滴定管與燒瓶
      const bx=W*.2;
      ctx.strokeStyle='#8aa';ctx.lineWidth=2;ctx.strokeRect(bx-9,20,18,170);
      const lvl=170*(1-v/50*.9)-0; ctx.fillStyle='#bfe3f5';ctx.fillRect(bx-8,20+(170-(170*(1-v/50))),16,170*(1-v/50));
      ctx.beginPath();ctx.moveTo(bx-9,190);ctx.lineTo(bx-2,205);ctx.lineTo(bx+2,205);ctx.lineTo(bx+9,190);ctx.stroke();
      if(drip||true){const ph=(performance.now()/300)%1;if(drip&&v<50){ctx.fillStyle='#8cc6e6';ctx.beginPath();ctx.arc(bx,208+ph*60,3,0,7);ctx.fill();}}
      // 錐形瓶
      ctx.beginPath();ctx.moveTo(bx-18,270);ctx.lineTo(bx-18,300);ctx.lineTo(bx-62,390);ctx.lineTo(bx+62,390);ctx.lineTo(bx+18,300);ctx.lineTo(bx+18,270);ctx.strokeStyle='#789';ctx.stroke();
      ctx.save();ctx.beginPath();ctx.moveTo(bx-18,300);ctx.lineTo(bx-62,390);ctx.lineTo(bx+62,390);ctx.lineTo(bx+18,300);ctx.closePath();ctx.clip();
      ctx.fillStyle=col;ctx.globalAlpha=.75;ctx.fillRect(bx-70,318,140,80);ctx.restore();ctx.globalAlpha=1;
      // 右：滴定曲線
      const gx=W*.42,gy=20,gw=W*.54,gh=H-70;
      ctx.strokeStyle='#bbb';ctx.lineWidth=1;ctx.strokeRect(gx,gy,gw,gh);
      ctx.fillStyle='#667';ctx.font='12px sans-serif';
      for(let k=0;k<=14;k+=2){const y=gy+gh*(1-k/14);ctx.fillText(k,gx-18,y+4);ctx.strokeStyle='#eee';ctx.beginPath();ctx.moveTo(gx,y);ctx.lineTo(gx+gw,y);ctx.stroke();}
      for(let k=0;k<=50;k+=10){const x=gx+gw*k/50;ctx.fillText(k,x-6,gy+gh+16);}
      ctx.fillText('加入體積 (mL)',gx+gw/2-30,gy+gh+34);ctx.fillText('pH',gx-4,gy-6);
      ctx.fillStyle='rgba(224,121,47,.15)';ctx.fillRect(gx,gy+gh*(1-I.hi/14),gw,gh*(I.hi-I.lo)/14);
      ctx.strokeStyle='#0f8f7e';ctx.lineWidth=2.5;ctx.beginPath();
      curve.forEach((x,i)=>{const X=gx+gw*x/50,Y=gy+gh*(1-pH(sys,x)/14);i?ctx.lineTo(X,Y):ctx.moveTo(X,Y);});ctx.stroke();
      ctx.setLineDash([4,4]);ctx.strokeStyle='#e0792f';ctx.beginPath();ctx.moveTo(gx+gw/2,gy);ctx.lineTo(gx+gw/2,gy+gh);ctx.stroke();ctx.setLineDash([]);
      ctx.fillStyle='#e0792f';ctx.beginPath();ctx.arc(gx+gw*v/50,gy+gh*(1-p/14),6,0,7);ctx.fill();
    });
    return ()=>stop();
  }
};
