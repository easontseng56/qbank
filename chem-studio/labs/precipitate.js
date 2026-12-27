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
const PPT={'Ag|Cl':['#f4f4f0','AgCl 白色'],'Ag|I':['#f3e04a','AgI 黃色'],'Ag|OH':['#6b5b3a','Ag₂O 棕黑'],'Ag|CO₃':['#e9e6b8','Ag₂CO₃ 淡黃'],'Ag|SO₄':null,
 'Ba|SO₄':['#fafafa','BaSO₄ 白色'],'Ba|CO₃':['#f4f4ee','BaCO₃ 白色'],
 'Pb|Cl':['#f0f0ea','PbCl₂ 白色'],'Pb|I':['#f4d21e','PbI₂ 金黃色'],'Pb|SO₄':['#f5f5f0','PbSO₄ 白色'],'Pb|OH':['#f2f2ea','Pb(OH)₂ 白色'],'Pb|CO₃':['#f2f2ea','PbCO₃ 白色'],
 'Cu|OH':['#3d8fe0','Cu(OH)₂ 淺藍'],'Cu|CO₃':['#4bb6a0','CuCO₃ 藍綠'],
 'Fe|OH':['#a8481c','Fe(OH)₃ 紅棕'],'Fe|CO₃':['#a8481c','Fe(OH)₃ 紅棕（水解）'],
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
    let A='AgNO3',B='NaCl',settle=0,ppt=null,mixed=false;
    const cv=canvas(root,380),box=$('div',{class:'ctl'});
    const items=Object.keys(SOL).map(k=>[k,SOL[k].f]);
    const cA=chips(items,A,k=>{A=k;reset();}),cB=chips(items,B,k=>{B=k;reset();});
    const go=$('button',{class:'pri'},'倒入混合'),out=$('div',{class:'note'},'選擇兩種溶液後按「倒入混合」。');
    function reset(){mixed=false;settle=0;ppt=null;out.textContent='選擇兩種溶液後按「倒入混合」。';}
    go.onclick=()=>{
      if(A===B){out.textContent='請選擇兩種不同的溶液。';return;}
      const a=SOL[A],b=SOL[B];mixed=true;settle=0;
      const pairs=[[a.cat,b.an],[b.cat,a.an]],found=[];
      for(const [c,an] of pairs){const r=PPT[c[0]+'|'+an[0]];if(r)found.push({r,c,an});}
      ppt=found.length?found[0].r:null;
      let t=`${a.f} + ${b.f}：<br>`;
      if(found.length){t+=found.map(f=>`生成 <b>${f.r[1]}</b> 沉澱。<br>淨離子方程式：${netIonic(f.c,f.an)}`).join('<br>');
        t+='<br>未參與反應的離子（旁觀離子）留在溶液中。';}
      else t+='所有可能的產物（'+a.cat[0]+a.cat[1]+'與'+b.an[0]+b.an[1]+'、'+b.cat[0]+b.cat[1]+'與'+a.an[0]+a.an[1]+'）皆可溶，<b>沒有沉澱</b>，離子只是混在一起。';
      out.innerHTML=t;
    };
    box.append($('div',{},'溶液 A'),cA,$('div',{},'溶液 B'),cB,go,out,
      $('div',{class:'note'},'記憶口訣：硝酸鹽、銨鹽、鈉鉀鹽皆可溶；氯化物除 Ag⁺、Pb²⁺ 外可溶；硫酸鹽除 Ba²⁺、Pb²⁺（及微溶的 Ca²⁺）外可溶；氫氧化物與碳酸鹽多數難溶。'));
    root.append(box);
    const dots=Array.from({length:70},()=>({x:Math.random(),y:Math.random(),v:Math.random()}));
    const stop=loop(dt=>{
      if(mixed)settle=Math.min(1,settle+dt*.35);
      const {ctx,c}=cv,W=c.W,H=c.H;ctx.clearRect(0,0,W,H);
      const drawBk=(x,fill,label)=>{ctx.strokeStyle='#789';ctx.lineWidth=3;ctx.strokeRect(x,H*.35,W*.2,H*.5);ctx.fillStyle=fill;ctx.fillRect(x+2,H*.5,W*.2-4,H*.35-2);ctx.fillStyle='#223';ctx.font='15px sans-serif';ctx.fillText(label,x+W*.1-24,H*.35-8);};
      const tint=k=>k==='CuSO4'?'rgba(70,150,230,.35)':k==='FeCl3'?'rgba(230,170,40,.45)':'rgba(190,225,245,.5)';
      if(!mixed){drawBk(W*.15,tint(A),SOL[A].f);drawBk(W*.65,tint(B),SOL[B].f);}
      else{
        const bx=W*.4,bw=W*.2;ctx.strokeStyle='#789';ctx.lineWidth=3;ctx.strokeRect(bx,H*.2,bw*1.2,H*.65);
        ctx.fillStyle='rgba(190,225,245,.5)';ctx.fillRect(bx+2,H*.4,bw*1.2-4,H*.45-2);
        if(ppt){
          const cl=ppt[0];ctx.fillStyle=cl;ctx.strokeStyle='#0003';
          dots.forEach(d=>{const fall=Math.min(1,settle*(0.6+d.v*.8));const x=bx+10+d.x*(bw*1.2-20),y=H*.4+d.y*(H*.45-20)*(1-fall)+fall*(H*.45-20)*(0.84+d.v*.14);
            ctx.beginPath();ctx.arc(x,y,4+d.v*2,0,7);ctx.fill();ctx.stroke();});
          ctx.fillStyle='#223';ctx.font='14px sans-serif';ctx.fillText(ppt[1],bx+bw*.6-30,H*.12+10);
        }else{ctx.fillStyle='#667';ctx.font='14px sans-serif';ctx.fillText('無沉澱，溶液澄清',bx+8,H*.12+10);}
      }
    });
    return ()=>stop();
  }
};
