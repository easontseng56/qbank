// 結構式（Kekulé 式，顯示所有鍵）：由 data.js 的鍵結樹自動排版成 SVG
import { EL } from './data.js';
const TXT={H:'#6b7478',C:'#2c3238',N:'#2f5fd0',O:'#d23a2e',F:'#4f9a2e',Cl:'#1f9a43',Br:'#8a3322',S:'#b99a10',P:'#d47410',B:'#c8795a',Be:'#5a9a3a',Xe:'#6f4fb8'};
const STEP=46;
function angFor(g,deg){
  if(g==='lin')return 180;if(g==='tri')return 120;if(g==='tet')return deg>=4?90:(deg===3?120:109);
  if(g&&g[0]==='b')return Math.max(100,parseFloat(g.slice(1))+0);return 360/deg;
}
export function layout(spec){
  const atoms=[],bonds=[];let ringLater=null;
  if(spec.special==='benzene'||spec.special==='cyclohexane'){
    const subs=spec.subs||{},sat=spec.special==='cyclohexane',sz=nd=>typeof nd==='string'?1:1+(nd.k||[]).reduce((t,k)=>t+sz(k),0);
    for(let i=0;i<6;i++){const a=(i*60-90)*Math.PI/180;atoms.push({e:'C',x:Math.cos(a)*STEP,y:Math.sin(a)*STEP});}
    for(let i=0;i<6;i++)bonds.push([i,(i+1)%6,sat?1:(i%2?1:2)]);
    const later=[];
    for(let i=0;i<6;i++){const ang=(i*60-90),a=ang*Math.PI/180;
      if(subs[i]){later.push([i,ang,subs[i]]);continue;}
      atoms.push({e:'H',x:Math.cos(a)*STEP*1.85,y:Math.sin(a)*STEP*1.85});bonds.push([i,atoms.length-1,1]);}
    ringLater=later;
    if(!later.length)return {atoms,bonds};
  }
  const size=nd=>typeof nd==='string'?1:1+(nd.k||[]).reduce((t,k)=>t+size(k),0);
  const norm=a=>((a%360)+360)%360;
  const minDist=(from)=>{let m=1e9;for(let i=from;i<atoms.length;i++)for(let j=0;j<from;j++)m=Math.min(m,Math.hypot(atoms[i].x-atoms[j].x,atoms[i].y-atoms[j].y));return m;};
  const walk=(node,x,y,inAng,pi)=>{
    const n=typeof node==='string'?{e:node,k:[],g:'',o:1}:node;
    const idx=atoms.length;atoms.push({e:n.e,x,y});if(pi>=0)bonds.push([pi,idx,n.o||1]);
    const kids=(n.k||[]).slice().sort((p,q)=>size(q)-size(p));if(!kids.length)return;
    const deg=kids.length+(pi>=0?1:0),sp=angFor(n.g,deg);
    let angs=[];
    if(pi<0){
      if(n.g&&n.g[0]==='b'){angs=[90+sp/2,90-sp/2];}
      else if(n.g==='lin'||deg===2){angs=[0,180];}
      else if(n.g==='tet'&&deg===4)angs=[0,180,90,270];
      else{const step=360/deg;for(let i=0;i<deg;i++)angs.push(-90+i*step);}
    }else{
      const back=inAng+180;
      if(deg===2){angs=[(n.g&&n.g[0]==='b')?back+(180-sp):back+180];}
      else if(n.g==='tet'&&deg===4)angs=[back+180,back+90,back+270];
      else{const step=n.g==='lin'?180:360/deg;for(let i=1;i<deg;i++)angs.push(back+i*step);}
    }
    const used=[];
    const extra=[];for(let k=0;k<12;k++)extra.push((pi<0?0:inAng+180)+30*k+30);
    kids.forEach((k,i)=>{
      const kn=typeof k==='string'?{e:k}:k,len=STEP*(kn.e==='H'?.82:1);
      const cand=[angs[i],...angs.filter((_,j)=>j!==i),...extra].map(norm);
      let best=null,bestD=-1,ok=false;
      for(const c of cand){
        if(used.some(u=>Math.abs(((u-c+540)%360)-180)<20))continue;
        const snapA=atoms.length,snapB=bonds.length,r=c*Math.PI/180;
        walk(k,x+Math.cos(r)*len,y+Math.sin(r)*len,c,idx);
        const d=minDist(snapA);
        if(d>=STEP*.72){best=c;ok=true;break;}
        if(d>bestD){best=c;bestD=d;}
        atoms.length=snapA;bonds.length=snapB;
      }
      if(!ok){const r=best*Math.PI/180;walk(k,x+Math.cos(r)*len,y+Math.sin(r)*len,best,idx);}
      used.push(best);
    });
  };
  if(ringLater){ringLater.forEach(([i,ang,node])=>{const a=ang*Math.PI/180,kn=typeof node==='string'?{e:node}:node,len=STEP*(kn.e==='H'?.82:1);walk(node,atoms[i].x+Math.cos(a)*len,atoms[i].y+Math.sin(a)*len,ang,i);});}
  else walk(spec.s,0,0,0,-1);
  return {atoms,bonds};
}
export function svg(spec){
  const {atoms,bonds}=layout(spec);
  const xs=atoms.map(a=>a.x),ys=atoms.map(a=>a.y);
  const pad=34,x0=Math.min(...xs)-pad,y0=Math.min(...ys)-pad,w=Math.max(...xs)-x0+pad,h=Math.max(...ys)-y0+pad;
  let s=`<svg viewBox="${x0} ${y0} ${w} ${h}" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-height:300px;background:#fff;border:1px solid #ddd6c6;border-radius:10px">`;
  const R=11;
  bonds.forEach(([i,j,o])=>{
    const A=atoms[i],B=atoms[j];let dx=B.x-A.x,dy=B.y-A.y;const L=Math.hypot(dx,dy)||1;dx/=L;dy/=L;
    const nx=-dy,ny=dx,n=o||1,sep=4.2;
    for(let k=0;k<n;k++){const off=(k-(n-1)/2)*sep;
      s+=`<line x1="${A.x+dx*R+nx*off}" y1="${A.y+dy*R+ny*off}" x2="${B.x-dx*R+nx*off}" y2="${B.y-dy*R+ny*off}" stroke="#4a5358" stroke-width="2" stroke-linecap="round"/>`;}
  });
  atoms.forEach(a=>{s+=`<text x="${a.x}" y="${a.y}" text-anchor="middle" dominant-baseline="central" font-size="${a.e==='H'?15:18}" font-weight="700" font-family="Noto Sans TC,sans-serif" fill="${TXT[a.e]||'#333'}">${a.e}</text>`;});
  return s+'</svg>';
}
