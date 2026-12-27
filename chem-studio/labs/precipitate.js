import { $, canvas, loop, chips } from '../ui.js';
// 陽離子：[符號, 電荷, 顯示, 溶液代表, 水溶液顏色]
const CAT=[
 ['Ag',1,'Ag⁺','AgNO₃',null],['Pb',2,'Pb²⁺','Pb(NO₃)₂',null],['Ba',2,'Ba²⁺','Ba(NO₃)₂',null],['Ca',2,'Ca²⁺','Ca(NO₃)₂',null],
 ['Mg',2,'Mg²⁺','Mg(NO₃)₂',null],['Al',3,'Al³⁺','Al(NO₃)₃',null],['Zn',2,'Zn²⁺','Zn(NO₃)₂',null],['Cd',2,'Cd²⁺','Cd(NO₃)₂',null],
 ['Hg',2,'Hg²⁺','Hg(NO₃)₂',null],['Cu',2,'Cu²⁺','CuSO₄',[70,150,235]],['Fe2',2,'Fe²⁺','FeSO₄',[170,215,170]],['Fe3',3,'Fe³⁺','FeCl₃',[225,165,50]],
 ['Mn',2,'Mn²⁺','MnSO₄',[245,215,220]],['Cr',3,'Cr³⁺','Cr(NO₃)₃',[90,170,100]],['Ni',2,'Ni²⁺','Ni(NO₃)₂',[110,200,120]],['Na',1,'Na⁺','NaNO₃',null],['NH4',1,'NH₄⁺','NH₄NO₃',null]];
// 陰離子：[符號, 電荷, 顯示, 溶液代表, 水溶液顏色]
const AN=[
 ['Cl',1,'Cl⁻','NaCl',null],['Br',1,'Br⁻','NaBr',null],['I',1,'I⁻','KI',null],['SO4',2,'SO₄²⁻','Na₂SO₄',null],['CrO4',2,'CrO₄²⁻','K₂CrO₄',[245,215,60]],
 ['OH',1,'OH⁻','NaOH',null],['S',2,'S²⁻','Na₂S',null],['CO3',2,'CO₃²⁻','Na₂CO₃',null],['SO3',2,'SO₃²⁻','Na₂SO₃',null],['PO4',3,'PO₄³⁻','Na₃PO₄',null],
 ['C2O4',2,'C₂O₄²⁻','Na₂C₂O₄',null],['F',1,'F⁻','NaF',null],['NO3',1,'NO₃⁻','NaNO₃',null]];
const W='#f4f4f0',Wd='白色';
// 沉澱表：key 'cat|an' → [顏色, 色名, 沉澱化學式（省略則自動）, 補充]
const P={};
const add=(an,list)=>{for(const [c,col,name,f,note] of list)P[c+'|'+an]=[col,name,f,note];};
add('Cl',[['Ag',W,Wd],['Pb',W,Wd,null,'PbCl₂ 溶於熱水']]);
add('Br',[['Ag','#ecebb0','淡黃色'],['Pb',W,Wd]]);
add('I',[['Ag','#efe27a','淡黃色'],['Pb','#f2c81a','金黃色'],['Hg','#e8482c','橘紅色']]);
add('SO4',[['Ba',W,Wd],['Pb',W,Wd],['Ca',W,Wd,null,'CaSO₄ 微溶']]);
add('CrO4',[['Ba','#f2dd3c','黃色'],['Pb','#f2cf1c','黃色'],['Ag','#b3402a','磚紅色']]);
add('OH',[['Ag','#6a4a2a','棕褐色','Ag₂O','2Ag⁺ + 2OH⁻ → Ag₂O(s) + H₂O'],['Hg','#e2b52a','黃色','HgO','Hg²⁺ + 2OH⁻ → HgO(s) + H₂O'],
 ['Pb',W,Wd,null,'兩性，過量 OH⁻ 會溶解'],['Ca',W,Wd,null,'Ca(OH)₂ 微溶'],['Mg',W,Wd],['Al','#f1f3f2','白色膠狀',null,'兩性，過量 OH⁻ 生成 Al(OH)₄⁻ 而溶解'],
 ['Zn',W,Wd,null,'兩性，過量 OH⁻ 或氨水會溶解'],['Cd',W,Wd],['Cu','#5aa2e6','淺藍色膠狀',null,'加熱脫水變黑色 CuO'],['Fe2','#b9c8b0','灰綠色（易氧化變紅棕）'],
 ['Fe3','#b0501f','紅棕色'],['Mn','#e9e3d9','白色（空氣中漸變棕色）'],['Cr','#7ea07a','灰綠色膠狀',null,'兩性，過量 OH⁻ 會溶解'],['Ni','#8bc98a','淡綠色']]);
add('S',[['Ag','#232323','黑色','Ag₂S'],['Pb','#262626','黑色'],['Hg','#242424','黑色'],['Cu','#222','黑色'],['Cd','#f0c818','黃色'],['Zn','#f4f4ee',Wd],
 ['Fe2','#252525','黑色'],['Ni','#242424','黑色'],['Mn','#e6b9a8','肉色（粉紅）'],['Al','#f1f3f2','白色膠狀 Al(OH)₃（S²⁻ 水解）','Al(OH)₃','2Al³⁺ + 3S²⁻ + 6H₂O → 2Al(OH)₃(s) + 3H₂S(g)'],
 ['Cr','#7ea07a','灰綠色 Cr(OH)₃（S²⁻ 水解）','Cr(OH)₃','2Cr³⁺ + 3S²⁻ + 6H₂O → 2Cr(OH)₃(s) + 3H₂S(g)'],['Fe3','#e8d84a','淡黃色（S 與 Fe²⁺）','S','2Fe³⁺ + S²⁻ → 2Fe²⁺ + S(s)']]);
add('CO3',[['Ba',W,Wd],['Ca',W,Wd],['Mg',W,Wd],['Pb',W,Wd],['Zn',W,Wd],['Cd',W,Wd],['Mn','#eadfd6','淡粉白色'],['Ag','#e9e6b8','淡黃色'],
 ['Cu','#4bb6a0','藍綠色'],['Fe2','#d6d6cc','灰白色'],['Ni','#8bc98a','淡綠色'],
 ['Al','#f1f3f2','白色膠狀 Al(OH)₃ ＋氣泡','Al(OH)₃','2Al³⁺ + 3CO₃²⁻ + 3H₂O → 2Al(OH)₃(s) + 3CO₂(g)'],
 ['Fe3','#b0501f','紅棕色 Fe(OH)₃ ＋氣泡','Fe(OH)₃','2Fe³⁺ + 3CO₃²⁻ + 3H₂O → 2Fe(OH)₃(s) + 3CO₂(g)'],
 ['Cr','#7ea07a','灰綠色 Cr(OH)₃ ＋氣泡','Cr(OH)₃','2Cr³⁺ + 3CO₃²⁻ + 3H₂O → 2Cr(OH)₃(s) + 3CO₂(g)']]);
add('SO3',[['Ba',W,Wd],['Ca',W,Wd],['Ag',W,Wd],['Pb',W,Wd]]);
add('PO4',[['Ca',W,Wd],['Ba',W,Wd],['Mg',W,Wd],['Zn',W,Wd],['Pb',W,Wd],['Al',W,Wd],['Ag','#f0d83a','黃色'],['Fe3','#e9e2b4','淡黃白色'],['Cu','#4fa0e0','藍色']]);
add('C2O4',[['Ca',W,Wd,null,'腎結石的主成分'],['Ba',W,Wd],['Mg',W,Wd],['Pb',W,Wd],['Ag',W,Wd],['Zn',W,Wd],['Mn',W,Wd],['Fe2','#e6cf4a','黃色']]);
add('F',[['Ca',W,Wd],['Ba',W,Wd],['Mg',W,Wd],['Pb',W,Wd]]);
const gcd=(a,b)=>b?gcd(b,a%b):a;
const SUB='₀₁₂₃₄₅₆₇₈₉';const fn=n=>n>1?String(n).replace(/\d/g,d=>SUB[d]):'';
const find=(L,k)=>L.find(x=>x[0]===k);
const catSym=c=>c[2].replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]/g,'');
const anSym=a=>a[2].replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]/g,'');
function formula(c,a){const g=gcd(c[1],a[1]),nc=a[1]/g,na=c[1]/g;const as=anSym(a);const poly=/[₂₃₄]|OH/.test(as)&&as.length>1&&na>1;
  return {f:catSym(c)+fn(nc)+(poly?'('+as+')':as)+fn(na),nc,na};}
function equation(c,a,p){
  if(p[3]&&p[3].includes('→'))return p[3];
  const F=formula(c,a);const ci=c[2],ai=a[2];
  return `${F.nc>1?F.nc:''}${ci} + ${F.na>1?F.na:''}${ai} → ${F.f}(s)`;
}
const FOR={'Ag|OH':'Ag₂O','Hg|OH':'HgO'};
export default {
  id:'precip', ico:'🌫️', name:'沉澱反應與離子鑑定', ch:'必修化學 3-3 溶解度／選修化學 III 2-2 沉澱反應', desc:'17 種陽離子與 13 種陰離子兩兩混合，觀察沉澱顏色，並對照溶解度規則表。',
  mount(root){
    let A='Ag',B='Cl',settle=0,pour=0,ppt=null,mixed=false,res=null;
    const cv=canvas(root,380),box=$('div',{class:'ctl'});
    const cA=chips(CAT.map(c=>[c[0],c[2]]),A,k=>{A=k;reset();}),cB=chips(AN.map(a=>[a[0],a[2]]),B,k=>{B=k;reset();});
    const go=$('button',{class:'pri'},'倒入混合'),out=$('div',{class:'note'},'選擇陽離子與陰離子溶液後按「倒入混合」。');
    const tbl=$('div',{class:'ppt-table'});
    function reset(){mixed=false;settle=0;pour=0;ppt=null;res=null;out.textContent='選擇陽離子與陰離子溶液後按「倒入混合」。';hl();}
    function hl(){tbl.querySelectorAll('td').forEach(td=>td.classList.toggle('cur',td.dataset.k===A+'|'+B));}
    go.onclick=()=>{
      const c=find(CAT,A),a=find(AN,B);mixed=true;settle=0;pour=0;
      const p=P[A+'|'+B];ppt=p||null;res={c,a,p};
      let t=`<b>${c[3]}</b>（${c[2]}）＋ <b>${a[3]}</b>（${a[2]}）：<br>`;
      if(p){const f=p[2]||formula(c,a).f;
        t+=`生成 <b>${f}</b> 沉澱，${p[1]}。<br>淨離子方程式：${equation(c,a,p)}`;
        if(p[3]&&!p[3].includes('→'))t+=`<br>補充：${p[3]}`;
        t+='<br>旁觀離子（如 Na⁺、NO₃⁻）留在溶液中。';}
      else t+=`${c[2]} 與 ${a[2]} 所有組合皆可溶，<b>沒有沉澱</b>，離子只是混在一起。`;
      out.innerHTML=t;hl();
    };
    // 溶解度總表
    const th=$('tr',{},[$('th',{}),...AN.map(a=>$('th',{},a[2]))]);
    const rows=CAT.map(c=>$('tr',{},[$('th',{},c[2]),...AN.map(a=>{const p=P[c[0]+'|'+a[0]];
      const td=$('td',{title:p?`${c[2]}＋${a[2]}：${p[1]}`:`${c[2]}＋${a[2]}：可溶`},p?'':'溶');td.dataset.k=c[0]+'|'+a[0];
      if(p){const sw=$('span',{class:'sw'});sw.style.background=p[0];td.append(sw);}td.onclick=()=>{A=c[0];B=a[0];box.querySelectorAll('.chips').forEach((ch,i)=>ch.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.textContent===(i?a[2]:c[2]))));go.click();};return td;})]));
    tbl.append($('table',{},[th,...rows]));
    box.append($('div',{},'陽離子溶液 A'),cA,$('div',{},'陰離子溶液 B'),cB,go,out,
      $('div',{class:'note'},'口訣：硝酸鹽、銨鹽、鈉鉀鹽永遠可溶；Cl⁻、Br⁻、I⁻ 遇 Ag⁺、Pb²⁺ 沉澱；SO₄²⁻ 遇 Ba²⁺、Pb²⁺、Ca²⁺ 沉澱；OH⁻、S²⁻、CO₃²⁻、PO₄³⁻ 多數沉澱（鹼金屬、NH₄⁺ 例外）。'));
    const hh=$('h3',{},'沉澱顏色總表（點格子可直接混合；色塊＝沉澱顏色，「溶」＝可溶）');hh.style.gridColumn=tbl.style.gridColumn='1/-1';root.append(box,hh,tbl);hl();
    const dots=Array.from({length:260},()=>({x:Math.random(),y:Math.random(),v:Math.random(),r:1.5+Math.random()*3.5}));
    const rgba=(c,a)=>`rgba(${c[0]},${c[1]},${c[2]},${a})`;
    const hex=h=>h.length===4?[1,2,3].map(i=>parseInt(h[i]+h[i],16)):[1,3,5].map(i=>parseInt(h.substr(i,2),16));
    const CLEAR=[200,228,245];
    const liqOf=(L,k)=>find(L,k)[4]||CLEAR;
    function beaker(ctx,x,y,w,h,liq,level,lab,cloud){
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
      if(mixed){pour=Math.min(1,pour+dt*1.2);if(pour>=1)settle=Math.min(1,settle+dt*.22);}
      const {ctx,c}=cv,W=c.W,H=c.H;ctx.clearRect(0,0,W,H);
      const tg=ctx.createLinearGradient(0,H*.88,0,H);tg.addColorStop(0,'#d9d2c4');tg.addColorStop(1,'#c4bba9');ctx.fillStyle=tg;ctx.fillRect(0,H*.88,W,H*.12);
      const cA_=find(CAT,A),aB_=find(AN,B);
      if(!mixed){
        beaker(ctx,W*.12,H*.3,W*.24,H*.55,liqOf(CAT,A),.55,cA_[3]);beaker(ctx,W*.64,H*.3,W*.24,H*.55,liqOf(AN,B),.55,aB_[3]);
        ctx.fillStyle='#667';ctx.font='20px sans-serif';ctx.textAlign='center';ctx.fillText('＋',W*.5,H*.62);ctx.textAlign='left';
      }else{
        // 混合後溶液顏色：沉澱掉的有色離子不再留在溶液
        const parts=[];
        if(cA_[4]&&!ppt)parts.push(cA_[4]);if(aB_[4]&&!ppt)parts.push(aB_[4]);
        if(ppt){if(aB_[4]&&!/Cr|Ba|Pb|Ag/.test(A))parts.push(aB_[4]);}
        let base=CLEAR;if(parts.length){base=[0,1,2].map(i=>Math.round(parts.reduce((s,p)=>s+p[i],0)/parts.length));base=base.map(v=>Math.round(v*.7+255*.3));}
        const pc=ppt?hex(ppt[0]):null;
        const bx=W*.3,bw=W*.4,by=H*.16,bh=H*.69;
        beaker(ctx,bx,by,bw,bh,base,.62*Math.min(1,.3+pour*.7),'混合後',(ctx,x,ly,w,hh)=>{
          if(!pc)return;
          const sus=Math.max(0,1-settle*1.1);
          ctx.fillStyle=rgba(pc,.3*sus);ctx.fillRect(x,ly,w,hh);
          dots.forEach(d=>{const fall=Math.min(1,settle*(.5+d.v*.8));
            const py=ly+(d.y*(1-fall)+fall)*(hh-6);
            ctx.fillStyle=rgba(pc,.85);ctx.beginPath();ctx.arc(x+d.x*w,Math.min(py,ly+hh-4-d.v*8*settle),d.r,0,7);ctx.fill();});
          const th=hh*.22*settle;const gg=ctx.createLinearGradient(0,ly+hh-th,0,ly+hh);gg.addColorStop(0,rgba(pc,.8));gg.addColorStop(1,rgba(pc.map(v=>v*.85),1));
          ctx.fillStyle=gg;ctx.fillRect(x,ly+hh-th,w,th+10);
        });
        ctx.fillStyle='#223';ctx.font='14px sans-serif';ctx.textAlign='center';
        ctx.fillText(ppt?ppt[1]+'沉澱（靜置後沉於杯底）':'無沉澱，溶液澄清',W*.5,H*.04);ctx.textAlign='left';
      }
    });
    return ()=>stop();
  }
};
