import { $ } from './ui.js';
import flame from './labs/flame.js';
import titration from './labs/titration.js';
import gas from './labs/gas.js';
import hydrogen from './labs/hydrogen.js';
import equilibrium from './labs/equilibrium.js';
import precip from './labs/precipitate.js';
import electro from './labs/electro.js';
import kinetics from './labs/kinetics.js';
import phys from './labs/phys.js';
import solution from './labs/solution.js';
import organic from './labs/organic.js';
import new1 from './labs/new1.js';
import new2 from './labs/new2.js';
const LABS=[flame,titration,gas,hydrogen,equilibrium,precip,electro,kinetics,...phys,...solution,...organic,...new1,...new2];
const ORDER=['chroma','distill','filtration','prep','solubility','qdot','flame','hydrogen','empirical','oilfilm','indicator','precip','activity','surfactant','calorimetry','dissolveheat','gas','graham','colligative','tyndall','spectrum','kinetics','equilibrium','ksp','buffer','titration','redox','electro','electrolysis','gasprep','orgtest','ester','soap'];
LABS.sort((a,b)=>ORDER.indexOf(a.id)-ORDER.indexOf(b.id));
const BOOKS=[['必修化學','必修化學'],['選修化學 I','選修化學 I　物質與能量'],['選修化學 II','選修化學 II　物質構造與反應速率'],['選修化學 III','選修化學 III　化學反應與平衡（一）'],['選修化學 IV','選修化學 IV　化學反應與平衡（二）'],['選修化學 V','選修化學 V　有機化學與應用科技']];
const bookOf=L=>{const m=L.ch.split('／')[0];let r=0;BOOKS.forEach((b,i)=>{if(m.startsWith(b[0])&&(i===0||!BOOKS.some((c,j)=>j>i&&m.startsWith(c[0]))))r=i;});return r;};
const view=document.getElementById('view');let dispose=null;
function nav(k){document.querySelectorAll('#nav a').forEach(a=>a.classList.toggle('on',a.dataset.k===k));}
async function route(){
  if(dispose){dispose();dispose=null;} view.innerHTML='';
  const h=location.hash.replace(/^#\/?/,'');
  if(h.startsWith('lab/')){
    const L=LABS.find(x=>x.id===h.slice(4));if(!L){location.hash='#/';return;}
    nav('lab');view.append($('a',{class:'back',href:'#/'},'← 全部實驗'),$('h1',{},L.ico+' '+L.name),$('p',{class:'lead'},L.desc+'　［'+L.ch+'］'));
    const box=$('div',{class:'lab'});view.append(box);dispose=L.mount(box);
  }else if(h==='mol'){nav('mol');const m=await import('./molviewer.js');dispose=m.mount(view);}
  else{
    nav('lab');view.append($('h1',{},'虛擬實驗室'),$('p',{class:'lead'},'選一個實驗，直接在瀏覽器裡動手做。調整條件，觀察現象，對照課綱章節。'));
    BOOKS.forEach((b,i)=>{const ls=LABS.filter(L=>bookOf(L)===i);if(!ls.length)return;
      view.append($('h2',{class:'book'},b[1]+'（'+ls.length+'）'),$('div',{class:'grid'},ls.map(L=>$('a',{class:'card lab-card',href:'#/lab/'+L.id},[$('div',{class:'ico'},L.ico),$('h3',{},L.name),$('div',{},L.desc),$('span',{class:'tag'},L.ch.split('／')[0])]))));});
  }
}
addEventListener('hashchange',route);route();
