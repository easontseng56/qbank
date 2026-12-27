import * as THREE from 'three';
import { OrbitControls } from './vendor/OrbitControls.js';
import { $ } from './ui.js';
import { MOLS, EL } from './data.js';
import { svg } from './structure.js';
import { LAT } from './lattices.js';
import './compounds.js';
import { PROPS, fmt } from './props.js';
const elOf=e=>EL[e]||(EL[e]={c:0x8899aa,r:1.3});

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
const BL=(a,b,o)=>{const r=elOf(a).r+elOf(b).r;return r*(o===2?0.88:o===3?0.8:1);};
function build(spec){
  if(spec.lat){const f=LAT[spec.lat.split(':')[0]];let r=f(spec.lat.split(':')[1]);if(typeof r==='function')r=r();const c=r.atoms.reduce((s,a)=>s.add(a.p),new THREE.Vector3()).multiplyScalar(1/r.atoms.length);r.atoms.forEach(a=>a.p.sub(c));r.center=c;return r;}
  if(spec.xyz){const at=spec.xyz.atoms.map(([e,x,y,z])=>({e,p:new THREE.Vector3(x,y,z)}));const c=at.reduce((s,a)=>s.add(a.p),new THREE.Vector3()).multiplyScalar(1/at.length);at.forEach(a=>a.p.sub(c));return {atoms:at,bonds:spec.xyz.bonds.slice()};}
  if(spec.parts){
    const pieces=[];spec.parts.forEach(p=>{for(let i=0;i<p.c;i++)pieces.push({lab:p.lab,b:build({s:p.s})});});
    const atoms=[],bonds=[];const cols=Math.min(pieces.length,4);let x=0,y=0,rowH=0,rowStart=0;
    const rad=b=>b.atoms.reduce((m,a)=>Math.max(m,a.p.length()),0)+1.2;
    pieces.forEach((pc,idx)=>{
      const r=rad(pc.b);const col=idx%cols;if(col===0&&idx>0){y-=rowH+1.2;rowH=0;x=0;}
      const px=x+r;const base=atoms.length;pc.b.atoms.forEach(a=>atoms.push({e:a.e,p:a.p.clone().add(new THREE.Vector3(px,y,0)),r:a.r}));pc.b.bonds.forEach(([i,j,o])=>bonds.push([i+base,j+base,o]));
      x=px+r;rowH=Math.max(rowH,r);
    });
    const c=atoms.reduce((s,a)=>s.add(a.p),new THREE.Vector3()).multiplyScalar(1/atoms.length);atoms.forEach(a=>a.p.sub(c));
    return {atoms,bonds};
  }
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

const ENEG={H:2.2,Li:.98,Be:1.57,B:2.04,C:2.55,N:3.04,O:3.44,F:3.98,Na:.93,Mg:1.31,Al:1.61,Si:1.9,P:2.19,S:2.58,Cl:3.16,K:.82,Ca:1,Mn:1.55,Fe:1.83,Cu:1.9,Zn:1.65,Br:2.96,I:2.66,Xe:2.6,As:2.18,Se:2.55,Ag:1.93,Sn:1.96,Pb:2.33,Cr:1.66,Ni:1.91,Co:1.88,Hg:2,Au:2.54,Ba:.89,Sr:.95,Cs:.79,Rb:.82,Ti:1.54,Kr:3};
function dipoleRatio(B){const v=new THREE.Vector3();let tot=0;B.bonds.forEach(([i,j])=>{const a=B.atoms[i],b=B.atoms[j];const d=(ENEG[b.e]??2)-(ENEG[a.e]??2);v.add(b.p.clone().sub(a.p).normalize().multiplyScalar(d));tot+=Math.abs(d);});return tot?v.length()/tot:0;}
function dimOf(at){
  if(at.length<=2)return '直線';
  const p0=at[0].p;let far=null,fd=0;at.forEach(a=>{const d=a.p.distanceTo(p0);if(d>fd){fd=d;far=a;}});
  const u=far.p.clone().sub(p0).normalize();
  let n=null,nd=0;at.forEach(a=>{const w=a.p.clone().sub(p0);const c=new THREE.Vector3().crossVectors(u,w);if(c.length()>nd){nd=c.length();n=c;}});
  if(nd<.12)return '直線';
  n.normalize();
  return at.every(a=>Math.abs(a.p.clone().sub(p0).dot(n))<.12)?'平面':'立體';
}
const ACIDS=new Set(['HCl','HF','HBr','HI','HNO₃','HNO₂','H₂SO₄','H₂SO₃','H₃PO₄','H₃PO₃','H₃PO₂','H₂CO₃','HClO','HClO₂','HClO₃','HClO₄','H₂S','HCN','H₂S₂O₇','H₂SO₅','HCOOH','CH₃COOH']);
const HYDROX=/(OH)₂?₃?$|^(NaOH|KOH|LiOH)$/;
const OXIDES=new Set(['Na₂O₂','BaO₂','KO₂','CaC₂','Al₂O₃','Fe₂O₃','Fe₃O₄','FeO','CuO','Cu₂O','CoO','ZnO','PbO','PbO₂','MnO₂','TiO₂','HgO','Cr₂O₃']);
const SALTX=new Set(['NaCl','CsCl','ZnS','CaF₂']);
function abOf(m){
  const f=m.f,fg=m.fg||'';
  if(ACIDS.has(f))return '酸';
  if(/羧酸|磺酸/.test(fg)&&!/羧酸根|胺/.test(fg))return '酸';
  if(m.salt){
    if(/^(Ca|Ba|Sr|Mg|Al|Fe|Cu|Zn|Pb|Cr|Ni)\(OH\)|^(NaOH|KOH|LiOH)$/.test(f))return '鹼';
    if(OXIDES.has(f))return '其他';
    return '鹽';
  }
  if(m.cat==='晶體')return SALTX.has(f)?'鹽':'其他';
  if(f==='NH₃'||f==='N₂H₄'||f==='NH₂OH')return '鹼';
  if(/胺/.test(fg)&&!/醯胺|胺基酸|羧酸/.test(fg))return '鹼';
  return '其他';
}
const elsOf=m=>new Set((m.f.match(/[A-Z][a-z]?/g)||[]));
const EL_CHIPS=[['C',['C']],['N',['N']],['P',['P']],['S',['S']],['O',['O']],['鹵素',['F','Cl','Br','I']],['Si／B',['Si','B']],['Na／Mg／Al',['Na','Mg','Al']],['過渡金屬',['Ti','V','Cr','Mn','Fe','Co','Ni','Cu','Zn','Ag','Au','Hg','Cd','W']]];
function classify(m){
  const c={kind:m.cat==='有機'?'有機':'無機',type:m.cat==='離子'?'離子':m.cat==='晶體'?'晶體':'分子',cen:null,dim:null,pol:m.pol,ab:abOf(m),els:elsOf(m)};
  if(m.lat){c.cen='多中心';c.dim=(m.lat==='graphene')?'平面':'立體';return c;}
  const spec=m.parts?(m.main?{s:m.main}:null):m;
  if(!spec)return c;
  const B=build(spec);const deg=B.atoms.map(()=>0);B.bonds.forEach(([i,j])=>{deg[i]++;deg[j]++;});
  c.cen=deg.filter(d=>d>=2).length<=1?'單中心':'多中心';
  c.dim=m.dim||dimOf(B.atoms);
  if(m.pol===undefined&&!m.parts&&m.cat!=='離子'&&m.cat!=='晶體')c.pol=dipoleRatio(B)>.1;
  return c;
}
const structHTML=m=>{
  if(m.nosvg)return '<p class="hint">此分子為籠狀或環狀立體結構，無法畫成平面鏈狀結構式，請拖曳 3D 圖觀察。</p>';
  if(!m.parts)return svg(m);
  const seen=new Set();let h='<div class="ions">';
  m.parts.forEach(p=>{if(seen.has(p.key))return;seen.add(p.key);
    const n=m.parts.filter(q=>q.key===p.key).reduce((t,q)=>t+q.c,0);
    h+=`<div class="ionbox"><div class="ionlab"><b>${p.lab}</b> × ${n}</div>${typeof p.s==='string'?`<div class="ionatom">${p.s}</div>`:svg({s:p.s})}</div>`;});
  return h+'</div>';
};
const tagRow=m=>{const c=m._c||{};const t=[c.kind,c.type,c.cen,c.ab&&c.ab!=='其他'?c.ab:null].filter(Boolean);return `<tr><td>分類</td><td>${t.join('・')}</td></tr>`;};
export function mount(view){
  let cur=MOLS[0],style='ball',spin=true,cat='全部',q='';
  const list=$('div',{class:'mlist'}),search=$('input',{type:'search',placeholder:'搜尋化學式或名稱…'});
  const F={type:'全部',kind:'全部',cen:'全部',dim:'全部',ab:'全部'},count=$('div',{class:'mcount'});
  const rowOf=(label,opts,key)=>{const bs=opts.map(c=>{const b=$('button',{class:c==='全部'?'on':''},c);b.onclick=()=>{F[key]=c;bs.forEach(x=>x.classList.remove('on'));b.classList.add('on');fill();};return b;});
    return $('div',{class:'frow'},[$('span',{class:'flab'},label),$('div',{class:'chips'},bs)]);};
  const cats=[rowOf('有機／無機',['全部','無機','有機'],'kind'),rowOf('物質類型',['全部','分子','離子','晶體'],'type'),rowOf('中心原子',['全部','單中心','多中心'],'cen'),rowOf('酸鹼鹽',['全部','酸','鹼','鹽','其他'],'ab')];
  const cv=$('div',{id:'mcv'}),info=$('div',{class:'card'});
  const ELSEL=new Set();
  const elRow=$('div',{class:'frow'},[$('span',{class:'flab'},'含有元素'),$('div',{class:'chips'},EL_CHIPS.map(([lab,arr])=>{const b=$('button',{},lab);b.onclick=()=>{ELSEL.has(lab)?ELSEL.delete(lab):ELSEL.add(lab);b.classList.toggle('on',ELSEL.has(lab));fill();};return b;}))]);
  const elHint=$('div',{class:'mcount',style:'margin-top:-4px'},'元素可多選（同時含有）。C、N、P、S、O、鹵素對應選修化學 IV 3-1 非金屬元素；Na、Mg、Al 對應 3-2；過渡金屬對應 3-3。');
  cats.push(elRow);
  const bS=$('button',{class:'on'},'球棍'),bF=$('button',{},'空間填充'),bR=$('button',{class:'on'},'自動旋轉');
  bS.onclick=()=>{style='ball';bS.classList.add('on');bF.classList.remove('on');draw();};bF.onclick=()=>{style='space';bF.classList.add('on');bS.classList.remove('on');draw();};
  bR.onclick=()=>{spin=!spin;bR.classList.toggle('on',spin);ctl.autoRotate=spin;};
  view.append($('h1',{},'分子 3D'),$('p',{class:'lead'},'拖曳旋轉、滾輪縮放。形狀、鍵角與混成軌域都對應選修化學 II 第 2 章。'),
    $('div',{class:'mol'},[$('div',{},[search,$('div',{class:'filters'},cats),elHint,count,list]),$('div',{},[cv,$('div',{class:'row',style:'margin-top:8px'},[bS,bF,bR])]),info]));
  search.oninput=()=>{q=search.value.trim().toLowerCase();fill();};
  MOLS.forEach(m=>{if(!m._c)m._c=classify(m);});
  function fill(){list.innerHTML='';
    const ok=m=>{const c=m._c;
      if(F.kind!=='全部'&&c.kind!==F.kind)return false;
      if(F.type!=='全部'&&c.type!==F.type)return false;
      if(F.cen!=='全部'&&c.cen!==F.cen)return false;
      if(F.dim!=='全部'&&c.dim!==F.dim)return false;
      if(F.ab!=='全部'&&c.ab!==F.ab)return false;
      for(const lab of ELSEL){const arr=EL_CHIPS.find(x=>x[0]===lab)[1];if(!arr.some(e=>c.els.has(e)))return false;}
      return !q||(m.f+m.n).toLowerCase().includes(q);};
    const arr=MOLS.filter(ok);count.textContent='符合條件：'+arr.length+' / '+MOLS.length+' 種';
    arr.forEach(m=>{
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
    
    atoms.forEach(a=>{const m=new THREE.Mesh(sph,new THREE.MeshStandardMaterial({color:elOf(a.e).c,roughness:.4,metalness:.05}));
      const r=a.r!==undefined?(style==='space'?a.r:Math.max(.12,a.r*.34)):(style==='space'?elOf(a.e).r*1.45*0.8:Math.max(.2,elOf(a.e).r*.38)*(a.e==='H'?1.1:1));m.scale.setScalar(r);m.position.copy(a.p);g.add(m);});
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
    info.innerHTML=cur.rows?`<h2>${cur.f}　<small>${cur.n}</small></h2><table>${cur.rows.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}${PROPS[cur.f]?`<tr><td>熔點</td><td>${fmt(PROPS[cur.f][0])}</td></tr><tr><td>沸點</td><td>${fmt(PROPS[cur.f][1])}</td></tr>`:''}</table><p>${cur.note}</p><span class="tag">${cur.ch}</span>`
      :`<h2>${cur.f}　<small>${cur.n}</small></h2><table>
      <tr><td>分子形狀</td><td>${cur.g}</td></tr><tr><td>鍵角</td><td>${cur.ang}</td></tr><tr><td>中心原子混成</td><td>${cur.hyb}</td></tr>
      ${tagRow(cur)}${PROPS[cur.f]?`<tr><td>熔點</td><td>${fmt(PROPS[cur.f][0])}</td></tr><tr><td>沸點</td><td>${fmt(PROPS[cur.f][1])}</td></tr>`:''}${cur.fg?`<tr><td>官能基</td><td>${cur.fg}</td></tr>`:''}</table>
      <p>${cur.note}</p><span class="tag">${cur.ch}</span><h2 style="margin-top:14px">結構式</h2>${structHTML(cur)}`;
  }
  function size(){const w=cv.clientWidth,h=cv.clientHeight;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();}
  size();addEventListener('resize',size);fill();draw();
  let on=true;(function f(){if(!on)return;requestAnimationFrame(f);ctl.update();renderer.render(scene,cam);})();
  return ()=>{on=false;renderer.dispose();removeEventListener('resize',size);};
}
