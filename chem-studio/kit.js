// 共用繪圖：實驗桌、玻璃器材、液體、圖表座標
const rr=(ctx,x,y,w,h,r)=>{ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();};
export function bg(ctx,W,H,bench){
  const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#fbf9f3');g.addColorStop(1,'#f1ebdf');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  if(bench){const y=H*bench,t=ctx.createLinearGradient(0,y,0,H);t.addColorStop(0,'#e3d9c3');t.addColorStop(.08,'#d7cbb0');t.addColorStop(1,'#bfb092');ctx.fillStyle=t;ctx.fillRect(0,y,W,H-y);
    ctx.fillStyle='rgba(255,255,255,.55)';ctx.fillRect(0,y,W,2);ctx.strokeStyle='rgba(120,100,70,.12)';ctx.lineWidth=1;for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(0,y+8+i*(H-y)/5);ctx.lineTo(W,y+8+i*(H-y)/5);ctx.stroke();}}
}
export function shadow(ctx,cx,y,w){const g=ctx.createRadialGradient(cx,y,1,cx,y,w/2);g.addColorStop(0,'rgba(60,50,30,.28)');g.addColorStop(1,'rgba(60,50,30,0)');ctx.save();ctx.scale(1,.18);ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,y/.18,w/2,0,7);ctx.fill();ctx.restore();}
// 以路徑 pathFn 為容器輪廓，在 [yTop,yBot] 範圍畫液體與玻璃質感
function vessel(ctx,pathFn,x,y,w,h,o){
  const lv=Math.max(0,Math.min(1,o.level==null?.5:o.level));
  ctx.save();pathFn();ctx.fillStyle='rgba(225,240,248,.30)';ctx.fill();ctx.clip();
  if(lv>0&&o.liq){const ly=y+h*(1-lv);
    ctx.globalAlpha=o.alpha==null?.82:o.alpha;ctx.fillStyle=o.liq;ctx.fillRect(x-4,ly,w+8,y+h-ly+6);ctx.globalAlpha=1;
    const sh=ctx.createLinearGradient(x,0,x+w,0);sh.addColorStop(0,'rgba(255,255,255,.35)');sh.addColorStop(.3,'rgba(255,255,255,0)');sh.addColorStop(.75,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(0,0,0,.20)');
    ctx.fillStyle=sh;ctx.fillRect(x-4,ly,w+8,y+h-ly+6);
    ctx.fillStyle='rgba(255,255,255,.55)';ctx.fillRect(x-4,ly,w+8,2.5);
    if(o.inside)o.inside(ctx,x,ly,w,y+h-ly);}
  else if(o.inside)o.inside(ctx,x,y+h,w,0);
  ctx.restore();
  ctx.save();pathFn();ctx.strokeStyle='rgba(95,125,140,.85)';ctx.lineWidth=2.2;ctx.stroke();ctx.restore();
  ctx.fillStyle='rgba(255,255,255,.6)';rr(ctx,x+w*.12,y+h*.08,Math.max(3,w*.045),h*.62,3);ctx.fill();
}
export function beaker(ctx,x,y,w,h,o={}){
  const p=()=>{ctx.beginPath();ctx.moveTo(x-3,y);ctx.lineTo(x,y+h*.04);ctx.lineTo(x+w*.03,y+h-8);ctx.quadraticCurveTo(x+w*.03,y+h,x+w*.1,y+h);ctx.lineTo(x+w*.9,y+h);ctx.quadraticCurveTo(x+w*.97,y+h,x+w*.97,y+h-8);ctx.lineTo(x+w,y+h*.04);ctx.lineTo(x+w+3,y);};
  shadow(ctx,x+w/2,y+h+2,w*1.2);vessel(ctx,p,x,y,w,h,o);
  ctx.strokeStyle='rgba(95,125,140,.55)';ctx.fillStyle='rgba(60,80,90,.7)';ctx.lineWidth=1;ctx.font='10px sans-serif';
  if(o.ticks!==false)for(let k=1;k<5;k++){const yy=y+h*k/5;ctx.beginPath();ctx.moveTo(x+w*.78,yy);ctx.lineTo(x+w*(k%2?.9:.94),yy);ctx.stroke();}
  if(o.label){ctx.fillStyle='#2a3a40';ctx.font='bold 14px sans-serif';ctx.textAlign='center';ctx.fillText(o.label,x+w/2,y+h+24);ctx.textAlign='left';}
}
export function flask(ctx,cx,top,bodyW,h,o={}){ // 錐形瓶
  const nw=bodyW*.26,nh=h*.32,x=cx-bodyW/2,bot=top+h;
  const p=()=>{ctx.beginPath();ctx.moveTo(cx-nw/2-3,top);ctx.lineTo(cx-nw/2,top+3);ctx.lineTo(cx-nw/2,top+nh);ctx.lineTo(x+4,bot-8);ctx.quadraticCurveTo(x,bot,x+14,bot);ctx.lineTo(x+bodyW-14,bot);ctx.quadraticCurveTo(x+bodyW,bot,x+bodyW-4,bot-8);ctx.lineTo(cx+nw/2,top+nh);ctx.lineTo(cx+nw/2,top+3);ctx.lineTo(cx+nw/2+3,top);};
  shadow(ctx,cx,bot+2,bodyW*1.15);vessel(ctx,p,x,top,bodyW,h,{...o,level:o.level});
  if(o.label){ctx.fillStyle='#2a3a40';ctx.font='bold 14px sans-serif';ctx.textAlign='center';ctx.fillText(o.label,cx,bot+22);ctx.textAlign='left';}
}
export function tube(ctx,x,y,w,h,o={}){ // 試管（圓底）
  const r=w/2;const p=()=>{ctx.beginPath();ctx.moveTo(x-2,y);ctx.lineTo(x,y+2);ctx.lineTo(x,y+h-r);ctx.arc(x+r,y+h-r,r,Math.PI,0,true);ctx.lineTo(x+w,y+2);ctx.lineTo(x+w+2,y);};
  vessel(ctx,p,x,y,w,h,o);
  if(o.label){ctx.fillStyle='#2a3a40';ctx.font='bold 13px sans-serif';ctx.textAlign='center';ctx.fillText(o.label,x+w/2,y+h+20);ctx.textAlign='left';}
}
export function cylinder(ctx,x,y,w,h,o={}){ // 量筒／集氣瓶
  const p=()=>{ctx.beginPath();ctx.moveTo(x-3,y);ctx.lineTo(x,y+2);ctx.lineTo(x,y+h);ctx.lineTo(x+w,y+h);ctx.lineTo(x+w,y+2);ctx.lineTo(x+w+3,y);};
  vessel(ctx,p,x,y,w,h,o);
  if(o.scale){ctx.strokeStyle='rgba(60,80,90,.7)';ctx.fillStyle='#3a4a50';ctx.font='10px sans-serif';const n=o.scale;for(let k=0;k<=n;k++){const yy=y+h*(.04+.9*k/n);ctx.beginPath();ctx.moveTo(x+w,yy);ctx.lineTo(x+w-(k%2?5:9),yy);ctx.stroke();if(o.scaleText&&k%2===0)ctx.fillText(o.scaleText(k,n),x+w+5,yy+3);}}
}
export function burette(ctx,cx,y,h,o={}){ // 滴定管；level 0..1 為液面占比
  const w=16,x=cx-w/2;
  const p=()=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y+h);ctx.lineTo(x+w,y+h);ctx.lineTo(x+w,y);};
  vessel(ctx,p,x,y,w,h,{...o,alpha:.9});
  ctx.strokeStyle='rgba(60,80,90,.7)';ctx.lineWidth=1;for(let k=0;k<=25;k++){const yy=y+8+(h-16)*k/25;ctx.beginPath();ctx.moveTo(x+w,yy);ctx.lineTo(x+w-(k%5?4:8),yy);ctx.stroke();}
  // 活栓與尖嘴
  ctx.fillStyle='#8a97a0';rr(ctx,cx-14,y+h+2,28,7,3);ctx.fill();ctx.fillStyle='#d9a441';ctx.fillRect(cx+12,y+h+3,14,5);
  ctx.strokeStyle='rgba(95,125,140,.85)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x+2,y+h+9);ctx.lineTo(cx-1.5,y+h+26);ctx.lineTo(cx+1.5,y+h+26);ctx.lineTo(x+w-2,y+h+9);ctx.stroke();
}
export function drop(ctx,x,y,c){ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x,y-5);ctx.quadraticCurveTo(x+4,y+1,x,y+4);ctx.quadraticCurveTo(x-4,y+1,x,y-5);ctx.fill();}
export function stand(ctx,x,y0,y1,base){ // 鐵架立柱與底座
  ctx.fillStyle='#6b7780';rr(ctx,x-4,y0,8,y1-y0,3);ctx.fill();const g=ctx.createLinearGradient(0,y1,0,y1+10);g.addColorStop(0,'#59646c');g.addColorStop(1,'#3d474e');ctx.fillStyle=g;rr(ctx,x-base/2,y1,base,10,4);ctx.fill();}
export function clamp(ctx,x,y,len){ctx.fillStyle='#7d8a93';rr(ctx,x,y-3,len,6,3);ctx.fill();ctx.fillStyle='#4f5b63';ctx.beginPath();ctx.arc(x,y,5,0,7);ctx.fill();}
export function bubble(ctx,x,y,r){const g=ctx.createRadialGradient(x-r*.3,y-r*.3,r*.1,x,y,r);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(1,'rgba(200,225,240,.35)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.strokeStyle='rgba(120,160,180,.6)';ctx.lineWidth=.8;ctx.stroke();}
export function panel(ctx,x,y,w,h){ctx.save();ctx.shadowColor='rgba(60,50,30,.12)';ctx.shadowBlur=14;ctx.shadowOffsetY=3;ctx.fillStyle='#fff';rr(ctx,x,y,w,h,12);ctx.fill();ctx.restore();ctx.strokeStyle='#e5ded0';ctx.lineWidth=1;rr(ctx,x,y,w,h,12);ctx.stroke();}
// 折線圖座標：{x0,x1,y0,y1,xs,ys,xl,yl,fx,fy}
export function axes(ctx,gx,gy,gw,gh,o){
  panel(ctx,gx-34,gy-16,gw+50,gh+62);
  ctx.font='11px sans-serif';ctx.fillStyle='#6b7a80';ctx.lineWidth=1;
  const nx=Math.round((o.x1-o.x0)/o.xs),ny=Math.round((o.y1-o.y0)/o.ys);
  for(let k=0;k<=ny;k++){const v=o.y0+k*o.ys,y=gy+gh*(1-(v-o.y0)/(o.y1-o.y0));ctx.strokeStyle=k?'#eee7d9':'#c9c0ad';ctx.beginPath();ctx.moveTo(gx,y);ctx.lineTo(gx+gw,y);ctx.stroke();ctx.textAlign='right';ctx.fillText(o.fy?o.fy(v):v,gx-6,y+4);}
  ctx.textAlign='center';for(let k=0;k<=nx;k++){const v=o.x0+k*o.xs,x=gx+gw*(v-o.x0)/(o.x1-o.x0);ctx.strokeStyle='#c9c0ad';ctx.beginPath();ctx.moveTo(x,gy+gh);ctx.lineTo(x,gy+gh+4);ctx.stroke();ctx.fillText(o.fx?o.fx(v):v,x,gy+gh+17);}
  ctx.fillStyle='#41555c';ctx.font='12px sans-serif';if(o.xl)ctx.fillText(o.xl,gx+gw/2,gy+gh+36);ctx.textAlign='left';if(o.yl)ctx.fillText(o.yl,gx-26,gy-3);
  ctx.strokeStyle='#8f9aa0';ctx.lineWidth=1.4;ctx.strokeRect(gx,gy,gw,gh);
  return {X:v=>gx+gw*(v-o.x0)/(o.x1-o.x0),Y:v=>gy+gh*(1-(v-o.y0)/(o.y1-o.y0))};
}
export function line(ctx,pts,col,w=2.6){ctx.strokeStyle=col;ctx.lineWidth=w;ctx.lineJoin='round';ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();}
export function dot(ctx,x,y,c){ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x,y,8,0,7);ctx.fill();ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,5.5,0,7);ctx.fill();ctx.strokeStyle='rgba(0,0,0,.15)';ctx.lineWidth=1;ctx.stroke();}

export function glassRect(ctx,x,y,w,h){
  ctx.save();rr(ctx,x,y,w,h,Math.min(8,w/3,h/3));const g=ctx.createLinearGradient(x,0,x+w,0);g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(.5,'rgba(235,245,250,.18)');g.addColorStop(1,'rgba(150,180,195,.28)');
  ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='rgba(95,125,140,.85)';ctx.lineWidth=2.4;ctx.stroke();
  ctx.fillStyle='rgba(255,255,255,.65)';if(w>24)rr(ctx,x+w*.1,y+h*.08,Math.max(3,Math.min(6,w*.04)),h*.6,3);else rr(ctx,x+2,y+h*.08,3,h*.6,2);ctx.fill();ctx.restore();
}
