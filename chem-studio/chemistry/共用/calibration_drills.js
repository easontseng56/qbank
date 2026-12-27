// 單選題只把可替換的錯項集存一次。題數採組合，最後才打亂顯示順序。
window.CalibrationDrills=(()=>{
  const {count,subset}=window.CalibrationBondBank;
  function variants(q,wrong,size=3){
    const items=[...new Set(wrong)].filter(x=>x!==q.answer).sort();
    const n=Math.min(size,items.length);
    if(!n)throw Error(q.question);
    const total=count(items.length,n);
    const notes={...q.optionRationales};
    for(const x of items)if(!notes[x])notes[x]=q.correctReason;
    const base={...q,optionRationales:notes,forcedOpts:[q.answer,...items.slice(0,n)],atomPair:n===1};
    if(total===1)return base;
    return {...base,choices:items,variantCount:total,atVariant(j){
      return {...base,forcedOpts:[base.answer,...subset(items,n,j)]};
    }};
  }
  function toolkit(pools,labels){
    function put(k,id,question,answer,wrong,why,extra={}){
      if(!pools[k])return;
      const {size,rows,notes,...meta}=extra;
      const q={type:labels[k],question,answer,correctReason:why,displayMode:'text',
        _templateId:'練習:'+id,showExplanation:true,
        optionRationales:Object.fromEntries(wrong.map(x=>[x,notes?.[x]||why])),
        explanation:{basis:labels[k],steps:why,conclusion:answer,labels:['依據','判斷','答案']},
        ...meta};
      if(rows){q.diagram={rows};q.figureId=JSON.stringify(rows);}
      pools[k].push(variants(q,wrong,size));
    }
    function number(k,id,question,value,unit,why,others=[],meta={}){
      const fmt=v=>String(+v.toFixed(6)).replace('-','−')+unit;
      const wrong=[...new Set([...others,value*2,value/2,value+1,value+2,value+3].filter(v=>unit||!Number.isInteger(value)||Number.isInteger(v)).map(fmt))].filter(x=>x!==fmt(value)).slice(0,4);
      put(k,id,question,fmt(value),wrong,why,{numeric:true,...meta});
    }
    // 一列一種材料，分類可重複。反查時整組排除同類。
    function classify(k,id,rows,forward,back,meta={}){
      const groups=[...new Set(rows.map(r=>r[1]))];
      for(const [x,g,why] of rows){
        const other=rows.filter(r=>r[1]!==g);
        const notes=Object.fromEntries(other.map(r=>[r[0],r[2]]));
        put(k,id+'正查',forward(x),g,groups.filter(y=>y!==g),why,{pair:x,...meta});
        put(k,id+'反查',back(g),x,other.map(r=>r[0]),why,{notes,pair:x,...meta});
      }
    }
    function pairs(xs,fn){xs.forEach((x,i)=>xs.slice(i+1).forEach(y=>fn(x,y)));}
    function rank(k,id,rows,intro,prop,why,meta={}){
      if(!pools[k])return;
      for(let j=0;j<count(rows.length,3);j++){
        const trio=subset(rows,3,j).sort((a,b)=>a[1]-b[1]);
        if(new Set(trio.map(r=>r[1])).size!==3)continue;
        const xs=trio.map(r=>r[0]), [a,b,c]=xs,base=intro(trio);
        const pair=xs.join('|');
        const [hi,lo]=/酸性|鹼性/.test(prop)?['強','弱']:/沸點|凝固點/.test(prop)?['高','低']:/總數/.test(prop)?['多','少']:['大','小'];
        const explain=why(trio)+'所以'+prop+'由'+lo+'到'+hi+'為'+xs.join(' ＜ ')+'。';
        for(const high of [true,false]){
          put(k,id+(high?'最大':'最小'),base+'何者的'+prop+'最'+(high?hi:lo)+'？',high?c:a,xs,explain,{pair,...meta});
          const orders=[[a,b,c],[a,c,b],[b,a,c],[b,c,a],[c,a,b],[c,b,a]].map(v=>v.join(high?' ＞ ':' ＜ '));
          put(k,id+(high?'遞減':'遞增'),base+prop+'由'+(high?hi+'到'+lo:lo+'到'+hi)+'的順序為何？',high?orders[5]:orders[0],orders,explain,{pair,...meta});
        }
      }
    }
    return {put,number,classify,pairs,rank};
  }
  // 舊版圖形、情境的示例位置可重現；學生抽題與選項洗牌仍各自隨機。
  function examples(seed){
    function random(){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      return seed/4294967296;
    }
    const pick=xs=>xs[Math.floor(random()*xs.length)];
    function shuffle(xs){
      const out=[...xs];
      for(let i=out.length-1;i>0;i--){
        const j=Math.floor(random()*(i+1));
        [out[i],out[j]]=[out[j],out[i]];
      }
      return out;
    }
    return {random,pick,shuffle};
  }
  return {toolkit,variants,examples};
})();
