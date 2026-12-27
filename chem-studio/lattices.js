import * as THREE from 'three';
// 晶體結構：回傳 {atoms:[{e,p,r}], bonds:[[i,j,1]], cell:[x,y,z]}（座標以晶胞邊長為單位 × A）
const A=3.2, V=(x,y,z)=>new THREE.Vector3(x*A,y*A,z*A);
const FCC=[[0,0,0],[1,0,0],[0,1,0],[0,0,1],[1,1,0],[1,0,1],[0,1,1],[1,1,1],[.5,.5,0],[.5,0,.5],[0,.5,.5],[.5,.5,1],[.5,1,.5],[1,.5,.5]];
const CUBE=[[0,0,0],[1,0,0],[0,1,0],[0,0,1],[1,1,0],[1,0,1],[0,1,1],[1,1,1]];
const link=(atoms,fa,d,tol=.02)=>{const bonds=[];atoms.forEach((a,i)=>atoms.forEach((b,j)=>{if(j>i&&a.p.distanceTo(b.p)<d*A+tol*A&&a.p.distanceTo(b.p)>d*A-tol*A&&fa(a,b))bonds.push([i,j,1]);}));return bonds;};
const mk=(list,e,r)=>list.map(c=>({e,p:V(...c),r}));
export const LAT={
  nacl(a){const [C,An]=(a||'Na,Cl').split(',');const at=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)for(let k=0;k<3;k++){const na=(i+j+k)%2===0;at.push({e:na?C:An,p:V(i/2,j/2,k/2),r:na?.6:1.0});}
    return {atoms:at,bonds:link(at,(a,b)=>a.e!==b.e,.5),cell:[1,1,1]};},
  cscl(a){const [C,An]=(a||'Cs,Cl').split(',');const at=[...mk(CUBE,An,.95),{e:C,p:V(.5,.5,.5),r:1.25}];
    return {atoms:at,bonds:at.slice(0,8).map((_,i)=>[i,8,1]),cell:[1,1,1]};},
  zns(a){const [Z,S]=(a||'Zn,S').split(',');const zn=[[.25,.25,.25],[.75,.75,.25],[.75,.25,.75],[.25,.75,.75]];const at=[...mk(FCC,S,.9),...mk(zn,Z,.6)];
    return {atoms:at,bonds:link(at,(a,b)=>a.e!==b.e,Math.sqrt(3)/4),cell:[1,1,1]};},
  caf2(a){const [Ca,F]=(a||'Ca,F').split(',');const f=[];for(const x of[.25,.75])for(const y of[.25,.75])for(const z of[.25,.75])f.push([x,y,z]);const at=[...mk(FCC,Ca,.9),...mk(f,F,.55)];
    return {atoms:at,bonds:link(at,(a,b)=>a.e!==b.e,Math.sqrt(3)/4),cell:[1,1,1]};},
  diamond(a){const E=a||'C';const t=[[.25,.25,.25],[.75,.75,.25],[.75,.25,.75],[.25,.75,.75]];const at=[...mk(FCC,E,.7),...mk(t,E,.7)];
    return {atoms:at,bonds:link(at,()=>true,Math.sqrt(3)/4),cell:[1,1,1]};},
  fcc:e=>()=>{const at=mk(FCC,e,.9);return {atoms:at,bonds:[],cell:[1,1,1]};},
  bcc:e=>()=>{const at=[...mk(CUBE,e,.9),{e,p:V(.5,.5,.5),r:.9}];return {atoms:at,bonds:[],cell:[1,1,1]};},
  hcp:e=>()=>{const a=A*.6,c=a*1.633,at=[];
    const lay=(z)=>{at.push({e,p:new THREE.Vector3(0,0,z),r:.8});for(let k=0;k<6;k++){const t=k*Math.PI/3;at.push({e,p:new THREE.Vector3(a*Math.cos(t),a*Math.sin(t),z),r:.8});}};
    lay(0);lay(c);for(let k=0;k<3;k++){const t=Math.PI/6+k*2*Math.PI/3;at.push({e,p:new THREE.Vector3(a/Math.sqrt(3)*Math.cos(t),a/Math.sqrt(3)*Math.sin(t),c/2),r:.8});}
    return {atoms:at,bonds:[],cell:null};},
  graphite(){const b=1.0*1.6,at=[],cs=[[0,0]];for(let k=0;k<6;k++){const t=k*Math.PI/3;cs.push([Math.sqrt(3)*b*Math.cos(t),Math.sqrt(3)*b*Math.sin(t)]);}
    for(const [layer,z,ox] of [[0,0,0],[1,2.1,b]]){const seen=[];cs.forEach(([cx,cy])=>{for(let k=0;k<6;k++){const t=Math.PI/6+k*Math.PI/3,x=cx+b*Math.cos(t)+ox,y=cy+b*Math.sin(t);
      if(!seen.some(s=>Math.hypot(s[0]-x,s[1]-y)<.05)){seen.push([x,y]);at.push({e:'C',p:new THREE.Vector3(x,y,z),r:.45});}}});}
    const bonds=[];at.forEach((a,i)=>at.forEach((c,j)=>{if(j>i&&Math.abs(a.p.z-c.p.z)<.01&&Math.abs(a.p.distanceTo(c.p)-b)<.05)bonds.push([i,j,1]);}));
    return {atoms:at,bonds,cell:null};},
  sio2(){const d=LAT.diamond('Si');const at=d.atoms.map(a=>({...a,r:.5}));const o=[];d.bonds.forEach(([i,j])=>{o.push({e:'O',p:at[i].p.clone().add(at[j].p).multiplyScalar(.5),r:.45});});
    const all=[...at,...o],bonds=[];d.bonds.forEach(([i,j],k)=>{bonds.push([i,at.length+k,1],[j,at.length+k,1]);});return {atoms:all,bonds,cell:[1,1,1]};},
  c60(){const f=(1+Math.sqrt(5))/2,pts=[],seen=new Set();const add=(x,y,z)=>{const k=[x,y,z].map(v=>v.toFixed(3)).join();if(!seen.has(k)){seen.add(k);pts.push([x,y,z]);}};
    const perm=[[0,1,2],[1,2,0],[2,0,1]];const base=[[0,1,3*f],[1,2+f,2*f],[f,2,2*f+1]];
    base.forEach(b=>perm.forEach(p=>{for(const s0 of[1,-1])for(const s1 of[1,-1])for(const s2 of[1,-1]){const v=[b[0]*s0,b[1]*s1,b[2]*s2];add(v[p[0]],v[p[1]],v[p[2]]);}}));
    const sc=A/2.6,at=pts.map(p=>({e:'C',p:new THREE.Vector3(p[0]*sc,p[1]*sc,p[2]*sc),r:.35}));const bonds=[];
    at.forEach((a,i)=>at.forEach((b,j)=>{if(j>i&&Math.abs(a.p.distanceTo(b.p)-2*sc)<.02*sc)bonds.push([i,j,1]);}));return {atoms:at,bonds,cell:null};},
};
