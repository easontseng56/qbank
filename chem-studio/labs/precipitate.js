import { $, canvas, loop, chips } from '../ui.js';
const SOL={
  AgNO3:{f:'AgNO₃',cat:['Ag','⁺',1],an:['NO₃','⁻',1]},BaCl2:{f:'BaCl₂',cat:['Ba','²⁺',2],an:['Cl','⁻',1]},
  PbNO32:{f:'Pb(NO₃)₂',cat:['Pb','²⁺',2],an:['NO₃','⁻',1]},CuSO4:{f:'CuSO₄',cat:['Cu','²⁺',2],an:['SO₄','²⁻',2]},
  FeCl3:{f:'FeCl₃',cat:['Fe','³⁺',3],an:['Cl','⁻',1]},CaCl2:{f:'CaCl₂',cat:['Ca','²⁺',2],an:['Cl','⁻',1]},
  NaCl:{f:'NaCl',cat:['Na','⁺',1],an:['Cl','⁻',1]},KI:{f:'KI',cat:['K','⁺',1],an:['I','⁻',1]},
  Na2SO4:{f:'Na₂SO₄',cat:['Na','⁺',1],an:['SO₄','²⁻',2]},NaOH:{f:'NaOH',cat:['Na','⁺',1],an:['OH','⁻',1]},
  Na2CO3:{f:'Na₂CO₃',cat:['Na','⁺',1],an:['CO₃','²⁻',2]},
};
// 難溶物：[顏色, 名稱]
const PPT={'Ag|Cl':['#f1f1ec','AgCl 白色'],'Ag|I':['#efe27a','AgI 淡黃色'],'Ag|OH':['#6b5b3a','Ag₂O 棕黑'],'Ag|CO₃':['#e9e6b8','Ag₂CO₃ 淡黃'],'Ag|SO₄':null,
 'Ba|SO₄':['#fafafa','BaSO₄ 白色'],'Ba|CO₃':['#f4f4ee','BaCO₃ 白色'],
 'Pb|Cl':['#f0f0ea','PbCl₂ 白色'],'Pb|I':['#f4d21e','PbI₂ 金黃色'],'Pb|SO₄':['#f5f5f0','PbSO₄ 白色'],'Pb|OH':['#f2f2ea','Pb(OH)₂ 白色'],'Pb|CO₃':['#f2f2ea','PbCO₃ 白色'],
 'Cu|OH':['#5aa2e6','Cu(OH)₂ 淺藍色膠狀'],'Cu|CO₃':['#4bb6a0','CuCO₃ 藍綠'],
 'Fe|OH':['#b0501f','Fe(OH)₃ 紅棕'],'Fe|CO₃':['#a8481c','Fe(OH)₃ 紅棕（水解）'],
 'Ca|CO₃':['#f6f6f2','CaCO₃ 白色'],'Ca|SO₄':['#f6f6f2','CaSO₄ 微溶，白色'],'Ca|OH':['#f6f6f2','Ca(OH)₂ 微溶，白色']};
const gcd=(a,b)=>b?gcd(b,a%b):a;
const sub=s=>s;
const OVR={'Ag|OH':'2Ag⁺ + 2OH⁻ → Ag₂O(s) + H₂O','Fe|CO₃':'2Fe³⁺ + 3CO₃²⁻ + 3H₂O → 2Fe(OH)₃(s) + 3CO₂(g)'};
function netIonic(c,an){
  if(OVR[c[0]+'|'+an[0]])return OVR[c[0]+'|'+an[0]]; // 例如 Cu²⁺ + 2OH⁻ → Cu(OH)₂(s)
  const g=gcd(c[2],an[2]),nc=an[2]/g,na=c[2]/g;
  const poly=/[₂₃₄]|OH/.test(an[0])&&an[0].length>1&&na>1;
  const fn=(n)=>n>1?String(n).replace(/\d/g,d=>'₀₁₂₃₄₅₆₇₈₉'[d]):'';
  const salt=c[0]+fn(nc===1?1:nc)+(poly?'('+an[0]+')':an[0])+fn(na);
  return `${nc>1?nc:''}${c[0]}${c[1]} + ${na>1?na:''}${an[0]}${an[1]} → ${c[0]}${fn(nc)}${poly?'('+an[0]+')':an[0]}${fn(na)}(s)`.replace(/ +/g,' ');
}
export default {
  id:'precip', ico:'🌫️', name:'沉澱反應與離子鑑定', ch:'必修化學 3-3 溶解度／選修化學 III 2-2 沉澱反應', desc:'混合兩種溶液，依溶解度規則判斷是否產生沉澱，並寫出淨離子方程式。',
  mount(root){
    let A='AgNO3',B='NaCl',settle=0,ppt=null,mixed=false,found0=null;
    const cv=canvas(root,380),box=$('div',{class:'ctl'});
    const items=Object.keys(SOL).map(k=>[k,SOL[k].f]);
    const cA=chips(items,A,k=>{A=k;reset();}),cB=chips(items,B,k=>{B=k;reset();});
    const go=$('button',{class:'pri'},'倒入混合'),out=$('div',{class:'note'},'選擇兩種溶液後按「倒入混合」。');
    function reset(){mixed=false;pour=0;settle=0;ppt=null;out.textContent='選擇兩種溶液後按「倒入混合」。';}
    go.onclick=()=>{
      if(A===B){out.textContent='請選擇兩種不同的溶液。';return;}
      const a=SOL[A],b=SOL[B];mixed=true;settle=0;
      const pairs=[[a.cat,b.an],[b.cat,a.an]],found=[];
      for(const [c,an] of pairs){const r=PPT[c[0]+'|'+an[0]];if(r)found.push({r,c,an});}
      ppt=found.length?found[0].r:null;found0=found.length?found[0].c[0]:null;
      let t=`${a.f} + ${b.f}：<br>`;
      if(found.length){t+=found.map(f=>`生成 <b>${f.r[1]}</b> 沉澱。<br>淨離子方程式：${netIonic(f.c,f.an)}`).join('<br>');
        t+='<br>未參與反應的離子（旁觀離子）留在溶液中。';}
      else t+='所有可能的產物（'+a.cat[0]+a.cat[1]+'與'+b.an[0]+b.an[1]+'、'+b.cat[0]+b.cat[1]+'與'+a.an[0]+a.an[1]+'）皆可溶，<b>沒有沉澱</b>，離子只是混在一起。';
      out.innerHTML=t;
    };
    box.append($('div',{},'溶液 A'),cA,$('div',{},'溶液 B'),cB,go,out,
      $('div',{class:'note'},'記憶口訣：硝酸鹽、銨鹽、鈉鉀鹽皆可溶；氯化物除 Ag⁺、Pb²⁺ 外可溶；硫酸鹽除 Ba²⁺、Pb²⁺（及微溶的 Ca²⁺）外可溶；氫氧化物與碳酸鹽多數難溶。'));
    root.append(box);
    const dots=Array.from({length:260},()=>({x:Math.random(),y:Math.random(),v:Math.random(),r:1.5+Math.random()*3.5}));
    const LIQ={Cu:[70,150,235],Fe:[225,165,50],Ni:[110,200,120],Co:[240,120,150]};
    const liqOf=(k)=>{const c=LIQ[SOL[k].cat[0]];return c?c:[200,228,245];};
    const rgba=(c,a)=>`rgba(${c[0]},${c[1]},${c[2]},${a})`;
    const hex=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));
    let pour=0;
    function beaker(ctx,x,y,w,h,liq,level,lab,cloud){
      // 玻璃杯身
      ctx.save();ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+w*.03,y+h);ctx.quadraticCurveTo(x+w/2,y+h+10,x+w*.97,y+h);ctx.lineTo(x+w,y);ctx.closePath();
      ctx.fillStyle='rgba(235,245,250,.35)';ctx.fill();ctx.clip();
      const ly=y+h*(1-level);
      const g=ctx.createLinearGradient(x,0,x+w,0);g.addColorStop(0,rgba(liq,.55));g.addColorStop(.35,rgba(liq,.85));g.addColorStop(1,rgba(liq.map(v=>v*.8),.8));
      ctx.fillStyle=g;ctx.fillRect(x,ly,w,y+h-ly+12);
      ctx.fillStyle='rgba(255,255,255,.35)';ctx.fillRect(x,ly,w,3);
      if(cloud)cloud(ctx,x,ly,w,y+h-ly);
      ctx.restore();
      ctx.strokeStyle='#8aa';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+w*.03,y+h);ctx.quadraticCurveTo(x+w/2,y+h+10,x+w*.97,y+h);ctx.lineTo(x+w,y);ctx.stroke();
      ctx.fillStyle='rgba(255,255,255,.55)';ctx.fillRect(x+w*.1,y+10,5,h-30);
      ctx.strokeStyle='#9ab';ctx.lineWidth=1;for(let k=1;k<5;k++){const yy=y+h*k/5;ctx.beginPath();ctx.moveTo(x+w*.82,yy);ctx.lineTo(x+w*.96,yy);ctx.stroke();}
      ctx.fillStyle='#223';ctx.font='bold 15px sans-serif';ctx.textAlign='center';ctx.fillText(lab,x+w/2,y-10);ctx.textAlign='left';
    }
    const stop=loop(dt=>{
      if(mixed){pour=Math.min(1,pour+dt*1.2);if(pour>=1)settle=Math.min(1,settle+dt*.22);}else{pour=0;}
      const {ctx,c}=cv,W=c.W,H=c.H;ctx.clearRect(0,0,W,H);
      // 桌面
      const tg=ctx.createLinearGradient(0,H*.88,0,H);tg.addColorStop(0,'#d9d2c4');tg.addColorStop(1,'#c4bba9');ctx.fillStyle=tg;ctx.fillRect(0,H*.88,W,H*.12);
      if(!mixed){
        beaker(ctx,W*.12,H*.3,W*.24,H*.55,liqOf(A),.55,SOL[A].f);beaker(ctx,W*.64,H*.3,W*.24,H*.55,liqOf(B),.55,SOL[B].f);
        ctx.fillStyle='#667';ctx.font='13px sans-serif';ctx.textAlign='center';ctx.fillText('＋',W*.5,H*.62);ctx.textAlign='left';
      }else{
        const a=liqOf(A),b=liqOf(B);const mix=[0,1,2].map(i=>Math.round((a[i]+b[i])/2));
        // 反應後溶液顏色：沉澱帶走有色離子則變淡
        const has=k=>LIQ[SOL[k].cat[0]];
        let base=mix;if(ppt){
          const fe=found0;if(fe&&LIQ[fe])base=[210,232,245];}
        const pc=ppt?hex(ppt[0]):null;
        const bx=W*.3,bw=W*.4,by=H*.16,bh=H*.69;
        beaker(ctx,bx,by,bw,bh,base,.62*Math.min(1,.3+pour*.7),'混合後',(ctx,x,ly,w,hh)=>{
          if(!pc)return;
          const sus=Math.max(0,1-settle*1.1);
          // 懸浮（渾濁）
          ctx.fillStyle=rgba(pc,.28*sus);ctx.fillRect(x,ly,w,hh);
          dots.forEach(d=>{const fall=Math.min(1,settle*(.5+d.v*.8));
            const px=x+d.x*w,py=ly+(d.y*(1-fall)+fall)*(hh-6)*(fall<1?1:1)-d.v*fall*10*(fall>.99?1:0);
            ctx.fillStyle=rgba(pc,.85);ctx.beginPath();ctx.arc(px,Math.min(py,ly+hh-4-d.v*8*settle),d.r*(.6+.4*(1-fall*.3)),0,7);ctx.fill();});
          // 底部沉積層
          const th=hh*.22*settle;const gg=ctx.createLinearGradient(0,ly+hh-th,0,ly+hh);gg.addColorStop(0,rgba(pc,.8));gg.addColorStop(1,rgba(pc.map(v=>v*.85),1));
          ctx.fillStyle=gg;ctx.fillRect(x,ly+hh-th,w,th+10);
        });
        ctx.fillStyle='#223';ctx.font='14px sans-serif';ctx.textAlign='center';
        ctx.fillText(ppt?ppt[1]+'（靜置後沉於杯底）':'無沉澱，溶液澄清',W*.5,H*.04);ctx.textAlign='left';
      }
    });
    return ()=>stop();
  }
};
