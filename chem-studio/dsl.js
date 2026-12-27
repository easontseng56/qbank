// 化合物快速建檔：用一行字串描述鍵結樹，幾何形狀由 VSEPR 規則自動推出。
// 語法  [鍵]元素[電荷][@形狀](子節點,…)[*個數]
//   鍵：=雙鍵、#參鍵（省略為單鍵）；電荷：[-]、[2-]、[+]；形狀覆寫：@lin @tri @tet @tbp @sqp @oct @b104.5
//   例：乙醇 CH3(CH2(OH))　硫酸 S(=O*2,O(H)*2)
import { MOLS, CH } from './data.js';

const VE={H:1,Li:1,Na:1,K:1,Rb:1,Cs:1,Ag:1,Be:2,Hg:2,Mg:2,Ca:2,Sr:2,Ba:2,Zn:2,B:3,Al:3,C:4,Si:4,Ge:4,Sn:4,Pb:4,N:5,P:5,As:5,Sb:5,O:6,S:6,Se:6,Te:6,F:7,Cl:7,Br:7,I:7,Kr:8,Xe:8};
const ALIAS=[['COOH','C(=O,O(H))'],['CHO','C(=O,H)'],['CH3','C(H*3)'],['CH2','C(H*2)'],['CH','C(H)'],['NH2','N(H*2)'],['NH','N(H)'],['OH','O(H)'],['SH','S(H)']];
const aliasRe=new RegExp('^('+ALIAS.map(a=>a[0]).join('|')+')(\\()?');
function expand(src){ // 縮寫展開：CH2( → C(H*2, ；CH3 → C(H*3)
  let out='',i=0;
  while(i<src.length){
    const m=aliasRe.exec(src.slice(i));
    const prev=out[out.length-1];
    if(m&&(i===0||!/[A-Za-z]/.test(src[i-1]))){
      const body=ALIAS.find(a=>a[0]===m[1])[1];
      out+=m[2]?body.slice(0,-1)+',':body;i+=m[0].length;
    }else{out+=src[i];i++;}
  }
  return out;
}
export function parse(src0){
  const src=expand(src0);let i=0;
  const clone=o=>JSON.parse(JSON.stringify(o));
  function node(){
    let o=1;if(src[i]==='='){o=2;i++;}else if(src[i]==='#'){o=3;i++;}
    const m=/^[A-Z][a-z]?/.exec(src.slice(i));if(!m)throw new Error('元素符號錯誤 @'+i+' in '+src0);
    const e=m[0];i+=e.length;
    let q=0;if(src[i]==='['){const j=src.indexOf(']',i),s=src.slice(i+1,j);i=j+1;const n=parseInt(s);q=(isNaN(n)?1:n)*(s.includes('-')?-1:1);}
    let gf=null;if(src[i]==='@'){const m2=/^@([a-z]+[\d.]*)/.exec(src.slice(i));gf=m2[1];i+=m2[0].length;}
    let k=[];
    if(src[i]==='('){i++;for(;;){k.push(...node());if(src[i]===','){i++;continue;}if(src[i]===')'){i++;break;}throw new Error('括號錯誤 @'+i+' in '+src0);}}
    let n=1;if(src[i]==='*'){const m3=/^\*(\d+)/.exec(src.slice(i));n=+m3[1];i+=m3[0].length;}
    const out=[];for(let r=0;r<n;r++)out.push({e,o,q,gf,k:r?clone(k):k});
    return out;
  }
  const r=node();if(i!==src.length)throw new Error('多餘字元 @'+i+' in '+src0);
  return r[0];
}
function autoG(nb,lp){
  if(nb<=1)return 'lin';
  if(nb===2){if(lp===0||lp>=3)return 'lin';return lp===1?'b118':'b104.5';}
  if(nb===3)return lp===0?'tri':lp===1?'tet':'tbp';
  if(nb===4)return lp===0?'tet':lp===1?'tbp':'sqp';
  if(nb===5)return lp===0?'tbp':'oct';
  return 'oct';
}
function fin(n,po,hp){
  n.k.forEach(c=>fin(c,c.o,true));
  if(!n.k.length){n.g='';return;}
  const sum=(hp?po:0)+n.k.reduce((s,c)=>s+c.o,0);
  const v=VE[n.e];
  n.nb=n.k.length+(hp?1:0);
  n.lp=v===undefined?0:Math.max(0,Math.floor((v-n.q-sum)/2+1e-9));
  n.g=n.gf||autoG(n.nb,n.lp);
}
export function desc(n){ // 單一中心原子的形狀描述
  const g=n.g,nb=n.nb,lp=n.lp;
  if(nb===1)return {s:'直線形（雙原子）',a:'—',h:'—'};
  if(g==='lin')return {s:'直線形',a:'180°',h:lp>=3?'sp³d':'sp'};
  if(g[0]==='b'){const a=parseFloat(g.slice(1));return {s:'彎曲形',a:'約 '+a+'°',h:lp===1?'sp²':'sp³'};}
  if(g==='tri')return {s:'平面三角形',a:'120°',h:'sp²'};
  if(g==='tet')return nb>=4?{s:'正四面體形',a:'109.5°',h:'sp³'}:{s:'三角錐形',a:'約 107°',h:'sp³'};
  if(g==='tbp')return nb>=5?{s:'雙三角錐形',a:'90°、120°',h:'sp³d'}:nb===4?{s:'蹺蹺板形',a:'約 102°、173°',h:'sp³d'}:{s:'T 形',a:'約 87.5°',h:'sp³d'};
  if(g==='sqp')return {s:'平面四邊形',a:'90°',h:'sp³d²'};
  if(g==='oct')return nb>=6?{s:'正八面體形',a:'90°',h:'sp³d²'}:{s:'四角錐形',a:'約 90°',h:'sp³d²'};
  return {s:'—',a:'—',h:'—'};
}
export function centers(root){const cs=[];(function w(x){if(x.k.length)cs.push(x);x.k.forEach(w);})(root);return cs;}
function shapeTexts(root){
  const cs=centers(root);
  if(cs.length<=1){const d=desc(cs[0]||root);return {g:d.s,ang:d.a,hyb:d.h};}
  const u=a=>[...new Set(a)];
  const ds=cs.map(c=>({e:c.e,d:desc(c)}));
  return {g:u(ds.map(x=>x.e+'：'+x.d.s)).join('、'),ang:u(ds.map(x=>x.d.a)).join('、'),hyb:u(ds.map(x=>x.e+' '+x.d.h)).join('、')};
}
const C_=CH;
export const CHX={...C_,
  ox:'必修化學 3-5、選修化學 IV 1 氧化還原',acidx:'必修化學 3-4、選修化學 III 3 酸與鹼',
  metal:'選修化學 IV 3-2、3-3 金屬元素與化合物',coord:'選修化學 IV 3-3 過渡金屬與錯離子',
  env:'必修化學 4-3 環境與化學',drug:'必修化學 4-2 藥物與界面活性劑',mat:'必修化學 4-4、選修化學 V 4 先進材料',
  poly:'選修化學 V 3 聚合物',ionic:'必修化學 2-1、選修化學 II 2-1 離子鍵與離子晶體',cryst:'必修化學 2-1、選修化學 II 2-5 晶體',
  gas:'選修化學 I 2 氣體',sol:'選修化學 I 3 溶液、必修化學 3 溶液',eq:'選修化學 III 1-2 平衡',ksp:'選修化學 III 2-3 溶度積',
  fuel:'必修化學 2-4、選修化學 I 1-3 反應熱',food:'必修化學 4-1 生物體分子',aci:'選修化學 III 3 酸與鹼',
};
/** 分子／離子：M(化學式, 名稱, DSL, {cat, pol, fg, note, ch, g, ang, hyb}) */
export function M(f,n,src,o={}){
  const root=parse(src);fin(root,0,false);
  const t=shapeTexts(root);
  MOLS.push({f,n,cat:o.cat||'無機',s:root,g:o.g||t.g,ang:o.ang||t.ang,hyb:o.hyb||t.hyb,pol:o.pol,fg:o.fg,ch:o.ch||CH.shape,note:o.note||'',dim:o.dim});
}
export const ORG=(f,n,src,fg,note,o={})=>M(f,n,src,{cat:'有機',fg,note,ch:CHX.org,...o});
export const ION=(f,n,src,note,o={})=>M(f,n,src,{cat:'離子',note,...o});
/** 苯環衍生物：BZ(化學式,名稱,{位置:DSL},…) */
export function BZ(f,n,subs,fg,note,o={}){
  const s={};for(const k in subs){const r=parse(subs[k]);fin(r,r.o,true);s[k]=r;}
  const cs=Object.values(s).flatMap(r=>centers(r));
  const u=a=>[...new Set(a)];
  const ds=cs.map(c=>({e:c.e,d:desc(c)}));
  const sub=ds.length?'、'+u(ds.map(x=>x.e+'：'+x.d.s)).join('、'):'';
  MOLS.push({f,n,cat:'有機',special:'benzene',subs:s,g:'平面環'+sub,ang:'120°（環）'+(ds.length?'、'+u(ds.map(x=>x.d.a)).join('、'):''),hyb:'sp²（環）'+(ds.length?'、'+u(ds.map(x=>x.d.h)).join('、'):''),pol:o.pol,fg,ch:CHX.org,note,dim:o.dim});
}
/** 手動座標：X(化學式,名稱,DSL(2D 結構式用),[[元素,x,y,z]…],[[i,j,鍵級]…],{…}) */
export function X(f,n,src,atoms,bonds,o={}){
  const root=parse(src);fin(root,0,false);const t=shapeTexts(root);
  MOLS.push({f,n,cat:o.cat||'無機',s:root,xyz:{atoms,bonds},g:o.g||t.g,ang:o.ang||t.ang,hyb:o.hyb||t.hyb,pol:o.pol,fg:o.fg,ch:o.ch||CH.shape,note:o.note||'',dim:o.dim,nosvg:o.nosvg});
}
// ---- 離子化合物（顯示組成離子）----
const IONS={};
export const IONX=(key,label,name,src,note,o={})=>{REG(key,label,src);M(label,name,src,{cat:'離子',note,ch:o.ch||CH.shape,...o});};
const SUP={'0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','+':'⁺','-':'⁻'};
export function REG(key,label,src){
  if(!label){const m=/^([A-Z][a-z]?)(\d?)([+-])$/.exec(key);label=m[1]+(m[2]&&m[2]!=='1'?SUP[m[2]]:'')+SUP[m[3]];}const r=src?parse(src):null;if(r)fin(r,0,false);IONS[key]={label,s:r||key.replace(/[0-9]*[+-]$/,'')};}
export function SALT(f,n,parts,note,o={}){
  // parts：[[離子代號, 個數], …]；代號由 REG 登錄
  const ps=parts.map(([k,c])=>{const I=IONS[k];if(!I)throw new Error('未登錄離子 '+k);return {s:I.s,c,lab:I.label,key:k};});
  const poly=ps.filter(p=>typeof p.s!=='string').sort((a,b)=>centers(b.s).length-centers(a.s).length||b.c-a.c)[0];
  let t={g:'離子晶體（無獨立分子）',ang:'—',hyb:'—'};
  if(poly){const tt=shapeTexts(poly.s);t={g:tt.g+'（'+poly.lab+'）',ang:tt.ang,hyb:tt.hyb};}
  MOLS.push({f,n,cat:'離子',parts:ps,main:poly?poly.s:null,g:o.g||t.g,ang:o.ang||t.ang,hyb:o.hyb||t.hyb,pol:undefined,salt:true,ch:o.ch||CHX.ionic,note:note||'',fg:o.fg,dim:o.dim});
}
/** 簡單離子晶體（有晶格）：LS(化學式,名稱,晶格代號,rows,note) */
export function LS(f,n,lat,rows,note,ch=CHX.cryst){MOLS.push({f,n,cat:'晶體',lat,rows,note,ch});}
