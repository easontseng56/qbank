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
const LABS=[flame,titration,gas,hydrogen,equilibrium,precip,electro,kinetics,...phys,...solution,...organic];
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
  else if(h==='quiz'){nav('quiz');const m=await import('./quiz.js');dispose=m.mount(view);}
  else{
    nav('lab');view.append($('h1',{},'虛擬實驗室'),$('p',{class:'lead'},'選一個實驗，直接在瀏覽器裡動手做。調整條件，觀察現象，對照課綱章節。'));
    view.append($('div',{class:'grid'},LABS.map(L=>$('a',{class:'card lab-card',href:'#/lab/'+L.id},[$('div',{class:'ico'},L.ico),$('h3',{},L.name),$('div',{},L.desc),$('span',{class:'tag'},L.ch.split('／')[0])]))));
  }
}
addEventListener('hashchange',route);route();
