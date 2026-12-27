import * as THREE from 'three';
import { OrbitControls } from './vendor/OrbitControls.js';
import { $ } from './ui.js';
import { MOLS, EL } from './data.js';
import { svg } from './structure.js';
import { LAT } from './lattices.js';

// 單位方向集合：slot 0 預留給「連回父原子」
const D=(...a)=>a.map(v=>new THREE.Vector3(...v).normalize());
const tetD=D([1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]);
function dirs(g){
  if(g==='lin')return D([1,0,0],[-1,0,0]);
  if(g==='tri')return [0,1,2].map(i=>new THREE.Vector3(Math.cos(i*2.0944),Math.sin(i*2.0944),0));
  if(g==='tet')return tetD;
  if(g==='tbp')return [...D([0,0,1],[0,0,-1]),...[0,1,2].map(i=>new THREE.Vector3(Math.cos(i*2.0944),Math.sin(i*2.0944),0))];
  if(g==='sqp')return D([1,0,0],[-1,0,0],[0,1,0],[0,-1,0]);
  if(g==='oct')return D([1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]);
  if(g[0]==='b'){const a=parseFloat(g.slice(1))*Math.PI/180/2;return [new THREE.Vector3(Math.cos(a),Math.sin(a),0),new THREE.Vector3(Math.cos(a),-Math.sin(a),0)];}
}
const BL=(a,b,o)=>{const r=EL[a].r+EL[b].r;return r*(o===2?0.88:o===3?0.8:1);};
function build(spec){
  if(spec.lat){const f=LAT[spec.lat.split(':')[0]],r=spec.lat.includes(':')?f(spec.lat.split(':')[1])():f();const c=r.atoms.reduce((s,a)=>s.add(a.p),new THREE.Vector3()).multiplyScalar(1/r.atoms.length);r.atoms.forEach(a=>a.p.sub(c));r.center=c;return r;}
  const atoms=[],bonds=[];
  const ringSpec=spec.special==='benzene'||spec.special==='cyclohexane';
  const subsApply=[];
  if(ringSpec){
    const sat=spec.special==='cyclohexane',subs=spec.subs||{};
    for(let i=0;i<6;i++){const a=i*Math.PI/3,r=sat?1.446:1.4,z=sat?(i%2?-.25:.25):0;atoms.push({e:'C',p:new THREE.Vector3(r*Math.cos(a),r*Math.sin(a),z)});}
    for(let i=0;i<6;i++){bonds.push([i,(i+1)%6,sat?1:(i%2?1:2)]);}
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3,c=atoms[i].p,out=new THREE.Vector3(Math.cos(a),Math.sin(a),0);
      if(subs[i]){subsApply.push([i,out,subs[i]]);continue;}
      let hp;if(sat){const up=i%2?-1:1;hp=i%2?c.clone().add(new THREE.Vector3(0,0,-1.09)):c.clone().add(new THREE.Vector3(0,0,1.09));
        const hq=c.clone().add(out.clone().multiplyScalar(1.0)).add(new THREE.Vector3(0,0,-up*.36));atoms.push({e:'H',p:hp});bonds.push([i,atoms.length-1,1]);atoms.push({e:'H',p:hq});bonds.push([i,atoms.length-1,1]);continue;}
      hp=c.clone().add(out.clone().multiplyScalar(1.08));atoms.push({e:'H',p:hp});bonds.push([i,atoms.length-1,1]);
    }
    if(!subsApply.length){const cc=atoms.reduce((s,a)=>s.add(a.p),new THREE.Vector3()).multiplyScalar(1/atoms.length);atoms.forEach(a=>a.p.sub(cc));return {atoms,bonds};}
  }
  const size=nd=>typeof nd==='string'?1:1+(nd.k||[]).reduce((t,k)=>t+size(k),0);
  const add=(node,pos,parentDir,parentIdx,hint,anti)=>{
    const n=typeof node==='string'?{e:node,g:'',k:[],o:1}:node;
    const idx=atoms.length;atoms.push({e:n.e,p:pos.clone()});
    if(parentIdx>=0)bonds.push([parentIdx,idx,n.o]);
    if(!n.k.length)return;
    let d=dirs(n.g).map(v=>v.clone()),nrm=new THREE.Vector3(0,0,1),slot=0;
    if(parentIdx>=0){
      const back=parentDir.clone().negate(),q=new THREE.Quaternion().setFromUnitVectors(d[0],back);
      d=d.map(v=>v.applyQuaternion(q));nrm.applyQuaternion(q);
      if(hint&&n.g==='tri'){ // 讓平面與父層平面一致
        const proj=v=>v.clone().sub(back.clone().multiplyScalar(v.dot(back))).normalize();
        const a=proj(nrm),b=proj(hint);let ang=Math.acos(Math.max(-1,Math.min(1,a.dot(b))));
        if(new THREE.Vector3().crossVectors(a,b).dot(back)<0)ang=-ang;
        const q2=new THREE.Quaternion().setFromAxisAngle(back,ang);d=d.map(v=>v.applyQuaternion(q2));nrm.applyQuaternion(q2);
      }
      if(anti&&n.g==='tet'&&n.k.length>=1){ // 讓最大的分支與上一個鍵呈反式（鋸齒狀）
        const proj=v=>v.clone().sub(back.clone().multiplyScalar(v.dot(back)));
        const a=proj(d[1]).normalize(),b=proj(anti).negate().normalize();
        if(a.lengthSq()>0&&b.lengthSq()>0){let ang=Math.acos(Math.max(-1,Math.min(1,a.dot(b))));if(new THREE.Vector3().crossVectors(a,b).dot(back)<0)ang=-ang;
          const q3=new THREE.Quaternion().setFromAxisAngle(back,ang);d=d.map(v=>v.applyQuaternion(q3));}
      }
      slot=1;
    }
    const ks=(parentIdx>=0&&n.g==='tet')?n.k.slice().sort((p,q)=>size(q)-size(p)):n.k;
    ks.forEach((kid,i)=>{
      const kn=typeof kid==='string'?{e:kid,o:1}:kid,dir=d[slot+i];
      add(kid,pos.clone().add(dir.clone().multiplyScalar(BL(n.e,kn.e,kn.o||1))),dir,idx,n.g==='tri'?nrm:null,parentIdx>=0?atoms[parentIdx].p.clone().sub(pos):null);
    });
  };
  if(ringSpec){subsApply.forEach(([i,out,node])=>{const kn=typeof node==='string'?{e:node,o:1}:node;add(node,atoms[i].p.clone().add(out.clone().multiplyScalar(BL('C',kn.e,kn.o||1))),out,i,new THREE.Vector3(0,0,1));});}
  else add(spec.s,new THREE.Vector3(),null,-1,null);
  // 質心置中
  const c=atoms.reduce((s,a)=>s.add(a.p),new THREE.Vector3()).multiplyScalar(1/atoms.length);atoms.forEach(a=>a.p.sub(c));
  return {atoms,bonds};
}

export function mount(view){
  let cur=MOLS[0],style='ball',spin=true,cat='全部',q='';
  const list=$('div',{class:'mlist'}),search=$('input',{type:'search',placeholder:'搜尋化學式或名稱…'});
  const cats=['全部','無機','離子','有機','晶體'].map(c=>{const b=$('button',{class:c==='全部'?'on':''},c);b.onclick=()=>{cat=c;cats.forEach(x=>x.classList.remove('on'));b.classList.add('on');fill();};return b;});
  const cv=$('div',{id:'mcv'}),info=$('div',{class:'card'});
  const bS=$('button',{class:'on'},'球棍'),bF=$('button',{},'空間填充'),bR=$('button',{class:'on'},'自動旋轉');
  bS.onclick=()=>{style='ball';bS.classList.add('on');bF.classList.remove('on');draw();};bF.onclick=()=>{style='space';bF.classList.add('on');bS.classList.remove('on');draw();};
  bR.onclick=()=>{spin=!spin;bR.classList.toggle('on',spin);ctl.autoRotate=spin;};
  view.append($('h1',{},'分子 3D'),$('p',{class:'lead'},'拖曳旋轉、滾輪縮放。形狀、鍵角與混成軌域都對應選修化學 II 第 2 章。'),
    $('div',{class:'mol'},[$('div',{},[search,$('div',{class:'chips',style:'margin-bottom:8px'},cats),list]),$('div',{},[cv,$('div',{class:'row',style:'margin-top:8px'},[bS,bF,bR])]),info]));
  search.oninput=()=>{q=search.value.trim().toLowerCase();fill();};
  function fill(){list.innerHTML='';MOLS.filter(m=>(cat==='全部'||m.cat===cat)&&(!q||(m.f+m.n).toLowerCase().includes(q))).forEach(m=>{
    const b=$('button',{class:m===cur?'on':''},[$('b',{},m.f),'　'+m.n]);b.onclick=()=>{cur=m;fill();draw();};list.append(b);});}
  const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  cv.append(renderer.domElement);renderer.domElement.style.cssText='width:100%;height:100%;border-radius:10px;border:1px solid #ddd6c6';
  const scene=new THREE.Scene();scene.background=new THREE.Color(0xffffff);
  const cam=new THREE.PerspectiveCamera(40,1,.1,100);cam.position.set(0,0,9);
  scene.add(new THREE.HemisphereLight(0xffffff,0xc8d0d4,1.1));const dl=new THREE.DirectionalLight(0xffffff,1.4);dl.position.set(4,6,8);scene.add(dl);
  const ctl=new OrbitControls(cam,renderer.domElement);ctl.enableDamping=true;ctl.autoRotate=true;ctl.autoRotateSpeed=2.2;
  const g=new THREE.Group();scene.add(g);
  const cyl=new THREE.CylinderGeometry(1,1,1,16),sph=new THREE.SphereGeometry(1,32,24);
  function draw(){
    g.clear();const B0=build(cur),{atoms,bonds}=B0;
    
    atoms.forEach(a=>{const m=new THREE.Mesh(sph,new THREE.MeshStandardMaterial({color:EL[a.e].c,roughness:.4,metalness:.05}));
      const r=a.r!==undefined?(style==='space'?a.r:Math.max(.12,a.r*.34)):(style==='space'?EL[a.e].r*1.45*0.8:Math.max(.2,EL[a.e].r*.38)*(a.e==='H'?1.1:1));m.scale.setScalar(r);m.position.copy(a.p);g.add(m);});
    if(B0.cell){const s=3.2,bx=new THREE.BoxGeometry(s,s,s),ed=new THREE.LineSegments(new THREE.EdgesGeometry(bx),new THREE.LineBasicMaterial({color:0x8aa0a8}));ed.position.set(s/2,s/2,s/2).sub(B0.center);g.add(ed);}
    if(style==='ball')bonds.forEach(([i,j,o])=>{
      const A=atoms[i].p,B=atoms[j].p,d=B.clone().sub(A),len=d.length(),mid=A.clone().add(B).multiplyScalar(.5);
      let off=new THREE.Vector3().crossVectors(d,new THREE.Vector3(0,0,1));if(off.length()<1e-3)off=new THREE.Vector3().crossVectors(d,new THREE.Vector3(0,1,0));off.normalize();
      const n=o===3?3:o===2?2:1,sep=.16;
      for(let k=0;k<n;k++){const sh=(k-(n-1)/2)*sep;const m=new THREE.Mesh(cyl,new THREE.MeshStandardMaterial({color:0xb9c2c6,roughness:.5}));
        m.scale.set(n>1?.05:.08,len,n>1?.05:.08);m.position.copy(mid).add(off.clone().multiplyScalar(sh));
        m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize());g.add(m);}
    });
    const ext=atoms.reduce((s,a)=>Math.max(s,a.p.length()),0)+1.4;cam.position.set(0,0,Math.max(5,ext*3.1));ctl.update();
    info.innerHTML=cur.rows?`<h2>${cur.f}　<small>${cur.n}</small></h2><table>${cur.rows.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table><p>${cur.note}</p><span class="tag">${cur.ch}</span>`
      :`<h2>${cur.f}　<small>${cur.n}</small></h2><table>
      <tr><td>分子形狀</td><td>${cur.g}</td></tr><tr><td>鍵角</td><td>${cur.ang}</td></tr><tr><td>中心原子混成</td><td>${cur.hyb}</td></tr>
      <tr><td>極性</td><td>${cur.pol?'極性分子':'非極性分子'}</td></tr>${cur.fg?`<tr><td>官能基</td><td>${cur.fg}</td></tr>`:''}</table>
      <p>${cur.note}</p><span class="tag">${cur.ch}</span><h2 style="margin-top:14px">結構式</h2>${svg(cur)}`;
  }
  function size(){const w=cv.clientWidth,h=cv.clientHeight;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();}
  size();addEventListener('resize',size);fill();draw();
  let on=true;(function f(){if(!on)return;requestAnimationFrame(f);ctl.update();renderer.render(scene,cam);})();
  return ()=>{on=false;renderer.dispose();removeEventListener('resize',size);};
}
