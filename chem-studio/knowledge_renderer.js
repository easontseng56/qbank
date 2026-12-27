window.chemKnowledge = (() => {
  const catalog = new Map(), memory = new Map();
  // 舊反應入口和選單中的同一結構共用文稿，不以分子式猜測異構物。
  const aliases = new Map([
    ['CH3COOCH3','C3H6O2::CH3COOCH3|乙酸甲酯|Methyl Acetate'],
    ['CH3COOC2H5','C4H8O2::CH3COOC2H5|乙酸乙酯|Ethyl Acetate'],
    ['CH3NHCH3','C2H7N::CH3NHCH3|二甲胺|Dimethylamine'],
    ['N(CH3)3','C3H9N::N(CH3)3|三甲胺|Trimethylamine'],
    ['CH3CH2COOH','C3H6O2::CH3CH2COOH|丙酸'],
    ['C6H5CH2OH','C7H8O::C6H5CH2OH|苯甲醇'],
    ['NH2CH2COOH','甘胺酸::NH2CH2COOH|甘胺酸'],
    ['HCOOC2H5','C3H6O2::HCOOC2H5|甲酸乙酯'],
    ['C6H5CH2CH3','C8H10::C8H10|乙苯|Ethylbenzene']
  ]);
  const labels = {history:'歷史', properties:'性質', applications:'應用'};
  let active;
  function add(entry) {
    if (catalog.has(entry.id)) throw Error('重複物質 '+entry.id);
    catalog.set(entry.id,entry);
  }
  function draw(id,group,articles) {
    if(articles.length===1) return articles[0];
    const key = 'chem.read.v1:'+id+':'+group;
    let state = memory.get(key);
    if(!state) {
      try { state = JSON.parse(localStorage.getItem(key)); } catch {}
    }
    const seen = new Set(Array.isArray(state?.seen)?state.seen:[]);
    let pool = articles.filter(a=>!seen.has(a.id));
    if(!pool.length) {
      seen.clear();
      pool = articles.filter(a=>a.id!==state?.last);
    }
    const item = pool[Math.floor(Math.random()*pool.length)];
    seen.add(item.id);
    state = {last:item.id,seen:[...seen]};
    memory.set(key,state);
    try {localStorage.setItem(key,JSON.stringify(state));} catch {}
    return item;
  }
  function node(tag,cls,text) {
    const el = document.createElement(tag);
    el.className=cls;
    el.textContent=text;
    return el;
  }
  function show(host,key,variant,refresh,resonance) {
    // 共振式只改變電子畫法，其他變體各自保有獨立的知識與紀錄。
    const id=variant && !resonance ? key+'::'+variant : aliases.get(key)||key;
    const entry=catalog.get(id);
    if(!entry) {active=null;return false;}
    if(active?.id===id && (!refresh || (resonance && active.variant!==variant))) {
      active.variant=variant;
      host.replaceChildren(active.panel);
      return true;
    }
    const panel=node('div','chem-reading','');
    const content=node('div','chem-stories','');
    content.setAttribute('aria-live','polite');
    const groups=Object.keys(labels).filter(g=>entry[g]?.length);
    if(!groups.length) return false;
    function render() {
      content.replaceChildren(...groups.map(g=>{
        const a=draw(id,g,entry[g]);
        const section=node('section','chem-story','');
        section.dataset.story=a.id;
        const heading=node('h4','','');
        heading.append(node('span','',labels[g]),a.title);
        section.append(heading,node('p','',a.text));
        return section;
      }));
    }
    render();
    panel.append(content);
    host.replaceChildren(panel);
    active={id,variant,panel};
    return true;
  }
  return {add,show,get aliases(){return Object.fromEntries(aliases)},get entries(){return [...catalog.values()]}};
})();
