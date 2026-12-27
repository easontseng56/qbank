import { $ } from './ui.js';
import { MOLS } from './data.js';
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);
function makeQ(topic){
  const pool=MOLS.filter(m=>!m.rows&&(topic==='org'?m.fg:topic==='shape'?m.cat!=='有機':true));
  const m=pick(pool);
  const kinds=topic==='org'?['fg']:topic==='shape'?['g','ang','hyb','pol']:['g','hyb','pol','fg'];
  let kind=pick(kinds);if(kind==='fg'&&!m.fg)kind='g';
  const uniq=k=>[...new Set(MOLS.filter(x=>!x.rows).map(x=>x[k]).filter(v=>v&&v!=='—'))];
  const mk=(txt,ans,opts)=>({txt,ans,opts:shuffle([...new Set([ans,...shuffle(opts.filter(o=>o!==ans)).slice(0,3)])]),why:`${m.f}（${m.n}）：${m.note}`,ch:m.ch});
  if(kind==='pol')return mk(`${m.f}（${m.n}）是極性還是非極性分子？`,m.pol?'極性分子':'非極性分子',['極性分子','非極性分子']);
  if(kind==='fg')return mk(`${m.f}（${m.n}）含有哪一種官能基？`,m.fg,uniq('fg'));
  if(kind==='ang'&&m.ang==='—')kind='g';
  const lab={g:'分子形狀',hyb:'中心原子的混成方式',ang:'鍵角'}[kind];
  return mk(`${m.f}（${m.n}）的${lab}為何？`,m[kind],uniq(kind));
}
export function mount(view){
  let topic='mix',score=0,n=0,cur=null,locked=false;
  const box=$('div',{class:'card'}),head=$('div',{class:'row'});
  const sel=$('select',{},[['mix','綜合'],['shape','形狀與混成（選修 II）'],['org','官能基（選修 V）']].map(([v,t])=>$('option',{value:v},t)));
  sel.onchange=()=>{topic=sel.value;score=0;n=0;next();};
  const sc=$('b',{},'0 / 0');head.append($('label',{},'範圍'),sel,$('span',{},['成績 ',sc]));
  view.append($('h1',{},'小測驗'),$('p',{class:'lead'},'題目由分子資料庫即時產生，答完會告訴你理由與對應章節。'),head,box);
  function next(){
    locked=false;cur=makeQ(topic);box.innerHTML='';sc.textContent=score+' / '+n;
    const opts=$('div',{class:'opts'}),fb=$('div',{});
    cur.opts.forEach(o=>{const b=$('button',{},o);b.onclick=()=>{
      if(locked)return;locked=true;n++;const ok=o===cur.ans;if(ok)score++;
      [...opts.children].forEach(x=>{if(x.textContent===cur.ans)x.classList.add('right');});if(!ok)b.classList.add('wrong');
      fb.innerHTML=`<p class="${ok?'ok':'bad'}"><b>${ok?'答對了':'答錯了，正解：'+cur.ans}</b></p><p>${cur.why}</p><span class="tag">${cur.ch}</span>`;
      const nb=$('button',{class:'pri'},'下一題');nb.onclick=next;fb.append($('div',{style:'margin-top:10px'},[nb]));sc.textContent=score+' / '+n;};opts.append(b);});
    box.append($('h2',{},cur.txt),opts,fb);
  }
  next();return ()=>{};
}
