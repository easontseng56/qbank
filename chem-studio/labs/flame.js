import { $, canvas, loop, chips } from '../ui.js';
const SALTS = {
  Li:{n:'鋰 Li⁺（LiCl）',col:'#e8213f',cn:'胭脂紅',wl:'約 671 nm',ex:'鋰離子的電子被激發後回到低能階，放出波長約 671 nm 的紅光。'},
  Na:{n:'鈉 Na⁺（NaCl）',col:'#ffb300',cn:'亮黃',wl:'約 589 nm',ex:'鈉的 3p→3s 躍遷發出 589 nm 黃光，非常強烈，常會遮蓋其他顏色。'},
  K :{n:'鉀 K⁺（KCl）',col:'#b56bd6',cn:'淡紫',wl:'約 766、770 nm',ex:'鉀的光多在紅外與深紅，肉眼看到偏淡紫；常用藍色鈷玻璃濾掉鈉的黃光。'},
  Ca:{n:'鈣 Ca²⁺（CaCl₂）',col:'#ff7a2a',cn:'磚紅（橙紅）',wl:'約 622 nm（及 553 nm）',ex:'鈣離子主要的發射在橙紅區，火焰呈磚紅色。'},
  Sr:{n:'鍶 Sr²⁺（SrCl₂）',col:'#e3162b',cn:'深紅',wl:'約 606～680 nm',ex:'鍶鹽用於紅色煙火與緊急信號彈。'},
  Ba:{n:'鋇 Ba²⁺（BaCl₂）',col:'#9ccf3a',cn:'黃綠',wl:'約 514、524 nm',ex:'鋇的發射集中在綠色區域，火焰呈黃綠色。'},
  Cu:{n:'銅 Cu²⁺（CuCl₂）',col:'#22b9a7',cn:'藍綠',wl:'約 510～530 nm（CuCl 分子帶 450 nm）',ex:'含鹵素時會形成 CuCl 分子，發出藍綠色的光。'},
};
export default {
  id:'flame', ico:'🔥', name:'焰色試驗', ch:'必修化學 1-4 原子結構／選修化學 II 1-1', desc:'用鉑絲沾取金屬鹽類放入火焰，觀察特徵顏色。',
  mount(root){
    let cur='Na', mode='free', secret=null;
    const cv=canvas(root,380), box=$('div',{class:'ctl'});
    const info=$('div',{class:'card'}), res=$('div',{class:'note'});
    const pick=chips([...Object.keys(SALTS).map(k=>[k,SALTS[k].n.split('（')[0]])],cur,k=>{cur=k;if(mode==='guess')return;show();});
    const modeBtn=$('button',{class:'pri'},'挑戰：猜猜未知樣品');
    const options=$('div',{class:'chips'});
    function show(){
      const s=SALTS[cur];
      info.innerHTML=`<h2>${s.n}</h2><p>火焰顏色：<b>${s.cn}</b><br>代表波長：${s.wl}</p><p>${s.ex}</p>`;
    }
    function startGuess(){
      mode='guess'; secret=Object.keys(SALTS)[Math.floor(Math.random()*7)]; cur=secret; options.innerHTML='';
      info.innerHTML='<h2>未知樣品</h2><p>觀察火焰顏色，選出這是哪一種金屬離子。</p>';
      res.textContent='請選擇答案。';
      Object.keys(SALTS).forEach(k=>{const b=$('button',{},SALTS[k].n.split('（')[0].split(' ')[0]);
        b.onclick=()=>{ if(k===secret){res.innerHTML='<span class="ok">答對了！</span> 這是 '+SALTS[k].n+'，火焰呈'+SALTS[k].cn+'。';}else{res.innerHTML='<span class="bad">再想想。</span> 它不是 '+SALTS[k].n.split('（')[0]+'。';} };
        options.append(b);});
    }
    modeBtn.onclick=()=>{ if(mode==='free'){startGuess();modeBtn.textContent='回到自由觀察';} else {mode='free';options.innerHTML='';res.textContent='選擇一種離子，觀察火焰顏色。';modeBtn.textContent='挑戰：猜猜未知樣品';show();} };
    res.textContent='選擇一種離子，觀察火焰顏色。';
    box.append(pick,modeBtn,options,info,res,$('div',{class:'note'},'電子吸收熱能被激發到高能階，回到低能階時以光的形式釋出能量。每種元素的能階不同，所以顏色各有特徵。'));
    root.append(box); show();
    const parts=[];
    const stop=loop((dt,t)=>{
      const {ctx,c}=cv,W=c.W,H=c.H; ctx.clearRect(0,0,W,H);
      const bgg=ctx.createRadialGradient(W/2,H-110,10,W/2,H-110,W*.6);bgg.addColorStop(0,'#2e3a44');bgg.addColorStop(1,'#12171b');ctx.fillStyle=bgg;ctx.fillRect(0,0,W,H);
      const cx=W/2,by=H-70, col=SALTS[cur].col;
      // 本生燈
      const gl=ctx.createRadialGradient(cx,by-60,5,cx,by-60,160);gl.addColorStop(0,col+'55');gl.addColorStop(1,col+'00');ctx.fillStyle=gl;ctx.fillRect(cx-170,by-230,340,340);
      let g1=ctx.createLinearGradient(cx-14,0,cx+14,0);g1.addColorStop(0,'#5d6870');g1.addColorStop(.35,'#c7d0d5');g1.addColorStop(1,'#4a545b');
      ctx.fillStyle=g1;ctx.beginPath();ctx.moveTo(cx-12,by-4);ctx.lineTo(cx+12,by-4);ctx.lineTo(cx+12,by+46);ctx.lineTo(cx-12,by+46);ctx.fill();
      ctx.fillStyle='#39434a';ctx.fillRect(cx-14,by-8,28,6);ctx.fillStyle='#9aa6ad';ctx.fillRect(cx-9,by+22,18,8);
      let g2=ctx.createLinearGradient(0,by+46,0,by+60);g2.addColorStop(0,'#6e7a82');g2.addColorStop(1,'#2d363c');ctx.fillStyle=g2;ctx.beginPath();ctx.ellipse(cx,by+54,46,9,0,0,7);ctx.fill();
      // 粒子火焰
      for(let i=0;i<9;i++)parts.push({x:cx+(Math.random()-.5)*20,y:by,vx:(Math.random()-.5)*14,vy:-60-Math.random()*70,life:1,hot:Math.random()});
      ctx.globalCompositeOperation='lighter';
      for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.life-=dt*0.9;p.x+=p.vx*dt+Math.sin(t*6+i)*0.4;p.y+=p.vy*dt;p.vy*=0.995;
        if(p.life<=0){parts.splice(i,1);continue;}
        const h=p.y>by-60; const r=10+22*(1-p.life)*(h?0.6:1);
        const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r);
        const base=h?'#2c6bff':col; g.addColorStop(0,base+'66');g.addColorStop(1,base+'00');
        ctx.fillStyle=g;ctx.beginPath();ctx.arc(p.x,p.y,r,0,7);ctx.fill();}
      ctx.globalCompositeOperation='source-over';
      // 鉑絲
      ctx.fillStyle='#7a5b3a';ctx.fillRect(W*.78-5,H*.12,10,60);ctx.fillStyle='#a47c52';ctx.fillRect(W*.78-5,H*.12,4,60);
      ctx.strokeStyle='#e6eaec';ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(W*.78,H*.12+60);ctx.lineTo(cx+8,by-72);ctx.stroke();
      ctx.strokeStyle='#e6eaec';ctx.beginPath();ctx.arc(cx+8,by-76,5,0,7);ctx.stroke();ctx.fillStyle=col;ctx.globalAlpha=.8;ctx.beginPath();ctx.arc(cx+8,by-76,4,0,7);ctx.fill();ctx.globalAlpha=1;
    });
    return ()=>stop();
  }
};
