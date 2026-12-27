// 依課綱主題編排。原有題庫保留題目、圖與詳解，僅對應子項和難度。
window.PhysicsDrills=(()=>{
  const names={I:'力學一',II:'力學二與熱學',III:'波動與光學',IV:'電磁現象一',V:'電磁現象二與量子現象'};
  const chapters=[
    ['P-I.1','I','測量與不確定度',[["P01","儀器與有效數字"],["P02","測量與不確定度"],["P03","導出量與因次"]]],
    ['P-I.2','I','運動的描述',[["P04","直線運動"],["P64","相對運動"],["P05","運動圖像"],["P06","平面運動與拋體"],["P07","簡諧運動的描述"],["P08","圓周運動的描述"],["P09","實驗 E01　自由落體與斜面"]]],
    ['P-I.3','I','牛頓運動定律及應用',[["P10","受力與牛頓定律"],["P11","連接體與滑輪"],["P12","彈力與簡諧振子"],["P13","向心力與轉彎"],["P14","實驗 E02　牛頓第二運動定律"]]],
    ['P-I.4','I','萬有引力',[["P15","引力與重力場"],["P16","行星與克卜勒定律"],["P17","人造衛星"]]],
    ['P-II.1','II','動量、角動量與力學應用',[["P18","動量與衝量"],["P19","質心與系統運動"],["P20","力矩與角動量"],["P21","受力與靜力平衡"],["P65","摩擦力"],["P22","一維碰撞"],["P63","二維碰撞"]]],
    ['P-II.2','II','功與力學能',[["P23","功與功率"],["P24","動能與功能定理"],["P25","重力與彈力位能"],["P26","力學能與能量圖"]]],
    ['P-II.3','II','溫度與氣體動力論',[["P27","溫度與氣體狀態"],["P28","分子碰撞與內能"],["P29","分子速率分布"]]],
    ['P-III.1','III','波動與聲音',[["P30","波形與波速"],["P31","波的反射與疊加"],["P32","駐波、弦與氣柱"],["P66","聲音與共鳴"],["P33","實驗 E03　水波槽"],["P34","實驗 E04　氣柱共鳴"]]],
    ['P-III.2','III','光的性質與成像',[["P35","折射與全反射"],["P36","透鏡成像"],["P37","干涉與繞射"],["P38","實驗 E05　折射率與薄透鏡"],["P39","實驗 E06　干涉與繞射量測"]]],
    ['P-IV.1','IV','靜電力、電場與電位',[["P40","靜電力與電場"],["P41","電位與電位能"],["P42","均勻電場與帶電粒子"],["P43","實驗 E07　等電位線與電場"]]],
    ['P-IV.2','IV','電流的磁效應與磁力',[["P44","電流與磁場"],["P45","載流導線受力"],["P46","帶電粒子在磁場中"],["P47","實驗 E08　電流天平"]]],
    ['P-IV.3','IV','電磁感應與電磁波',[["P48","磁通量與電磁感應"],["P49","發電機與變壓器"],["P50","電磁波與偏振"],["P51","實驗 E09　認識電磁波"]]],
    ['P-V.1','V','電路學',[["P52","電阻與歐姆定律"],["P53","串並聯與電表"],["P54","電功率與守恆"],["P55","實驗 E10　歐姆定律與電路"]]],
    ['P-V.2','V','量子現象',[["P56","電子與X射線"],["P57","黑體與光電效應"],["P58","物質波與原子模型"],["P59","氫原子能階與光譜"],["P60","實驗 E11　電子荷質比"]]],
    ['P-V.3','V','原子核與守恆律',[["P61","原子核與放射性"],["P67","放射性與半衰期"],["P62","交互作用與守恆律"]]],
  ];
  const labels=Object.fromEntries(chapters.flatMap(c=>c[3]));
  const legacy={
    P08:[
      ["phCdirvectors","phCdirrelease","phCrateperiod","phCrateomega","phCratelinear","phCraterpm","phCdisc角速度大小","phCdisc週期","phCdisc切線速率","phCdisc向心加速度大小","phCforcecabin"],
      ["phCdiscbelt角速度大小","phCdiscbelt週期"]
    ],
    P13:[
      ["phCforce週期","phCforce速率","phCbendfriction"],
      ["phCforcenormal","phCforcescaling","phCforcetether","phCcone繩張力","phCcone向心力","phCconeangle","phCbendbank","phCbendlimit"]
    ],
    P07:[
      ["phSwavegraphv","phSwaveequation","phSwavefrequency","phSwavesign","phSprojectzeroAccel","phSprojectturning","phSprojectforward","phSmax最大加速度量值","phSmax最大速率","phSmaxamplitude"],
      ["phSwavegrapha","phSwavedistance","phSwavemean","phSwavecompare","phSprojectvertical","phSprojectinverse","phStimefirst","phStimepath","phSmaxinverseA","phSmaxinverseW"]
    ],
    P12:[
      ["phSspringforceRatio","phSspringsense","phSspringhooke","phSspringperiod","phSpend頻率","phSpend週期","phSpendperiod"],
      ["phSwavetrend","phSspringreverse","phSpendreverse","phSpendplanet","phSmaxplatform"]
    ],
    P16:[
      ["phG01行星的加速度大小最大","phG01行星的加速度大小最小","phG02最近","phG02最遠","phG03area","phG04period","phB03公轉週期"],
      ["phG01行星繞太陽公轉的瞬時角速度大小最大","phG01行星繞太陽公轉的瞬時角速度大小最小","phG02change","phG03AB","phG03CD","phG04speed","phB03軌道半長軸"]
    ],
    P15:[
      ["phB01減","phB01不變","phB01增","phG05force","phG05above","phG05surface","phB02減","phB02不變","phB02增","phG07左","phG07右"],
      ["phG05height","phB02density","phB02weight","phG07rightAngle","phG08左","phG08右"]
    ],
    P17:[
      ["phG06stationary","phG06trend","phG06向心加速度","phG06軌道速率比較","phG06公轉週期比較","phG06軌道速率","phG06公轉週期"],
      ["phG06sync","phG06向心加速度比較","phG06角速度大小比較","phG06角速度大小","phB04半徑","phB04速率"]
    ],
  };
  const levelKey='calibration.physics.levels', historyKey='calibration.physics.recent';
  let levels=3;
  try{const v=Number(localStorage.getItem(levelKey));if([1,2,3].includes(v))levels=v}catch{}
  const levelText=()=>['','基礎','進階','基礎＋進階'][levels];
  function mount(library,open){
    const entry=document.createElement('section');
    entry.className='cal-physics';
    entry.innerHTML='<div class="ph-levels" role="group" aria-label="練習難度"><b>練習難度</b><label><input type="checkbox" value="1">基礎</label><label><input type="checkbox" value="2">進階</label></div><p>可複選，五冊共用。至少保留一項。</p>';
    const inputs=entry.querySelectorAll('input');
    function sync(){
      
      for(const el of inputs)el.checked=!!(levels&el.value);
    }
    for(const el of inputs)el.onchange=()=>{
      levels=(levels^Number(el.value))||levels;
      sync();
      try{localStorage.setItem(levelKey,levels)}catch{}
    };
    sync();
    for(const [book,name] of Object.entries(names)){
      const part=document.createElement('details');
      part.innerHTML='<summary>選修物理 '+book+'<small>'+name+'</small></summary>';
      for(const [id,b,title] of chapters){
        if(b!==book)continue;
        const btn=document.createElement('button');
        btn.type='button';
        btn.dataset.chapter=id;
        btn.innerHTML='<span>0'+id.split('.')[1]+'</span>'+title+'<small>›</small>';
        btn.onclick=()=>open(id);
        part.append(btn);
      }
      entry.append(part);
    }
    library.append(entry);
  }
  function routesInto(routes,titles){
    for(const [id,book,title,items] of chapters){
      titles[id]='選修物理 '+book+' ／ '+names[book];
      const sections=['重點練習','實驗'].map((name,i)=>[name,items.filter(([,s])=>s.startsWith('實驗 ')===!!i).map(([k])=>k)]);
      routes[id]=[title,sections.filter(([,ks])=>ks.length)];
    }
  }
  const factories=new Map(),cache=new Map();
  function register(n,fn,count=20){
    const key='P'+String(n).padStart(2,'0');
    if(!factories.has(key))factories.set(key,[]);
    factories.get(key).push({fn,count});
  }
  let originals;
  function reuse(){
    originals={};
    const lookup=new Map();
    for(const [key,ids] of Object.entries(legacy)){
      originals[key]=[];
      ids.forEach((group,i)=>group.forEach(id=>lookup.set(id,[key,i+1])));
    }
    for(const source of [window.CalibrationPhysics,...window.CalibrationMotion.map(row=>row[1])]){
      for(const q of Object.values(source.build()).flat()){
        const [key,level]=lookup.get(q._templateId);
        const list=originals[key];
        list.push({...q,level,physicsId:key+'-old-'+list.length});
      }
    }
  }
  // 以顯示值去重。實際抽到時才需要建立動畫影格。
  const num=n=>String(Math.sign(n)*Math.round((Math.abs(n)+Number.EPSILON)*1000)/1000).replace('-','−');
  function build(key){
    if(cache.has(key))return cache.get(key);
    if(legacy[key]&&!originals)reuse();
    const rows=[...(originals?.[key]||[])],seen=new Set();
    for(const {fn,count} of factories.get(key)||[])for(let i=0;i<count;i++){
      const a=2+i%5,b=2+Math.floor(i/5);
      function pair(name,view,basic,advanced){
        [basic,advanced].forEach((spec,index)=>{
          const [stem,value,unit,basis,steps,traps=[]]=spec;
          const calculation=typeof value==='number';
          const fmt=x=>num(x)+(unit?' '+unit:'');
          const answer=calculation?fmt(value):value;
          const choices=calculation?[...traps,value*2,value/2,value*3,value+1,value+2].filter(Number.isFinite).map(fmt):unit;
          const n=calculation&&new Set([answer,...traps.map(fmt)]).size<=3?3:4;
          const forcedOpts=[...new Set([answer,...choices])].slice(0,n);
          const question=stem+(calculation&&Math.abs(value-Number(value.toFixed(3)))>1e-8?'（取至小數第三位）':'');
          const diagram=(Array.isArray(view)?view[index]:view)?.diagram;
          const signature=JSON.stringify([question,diagram?.body]);
          if(seen.has(signature))return;
          seen.add(signature);
          const level=index+1,id=key+'-'+name;
          rows.push({question,answer,forcedOpts,calculation,level,diagram,figureId:diagram?.alt,physicsDrill:true,
            physicsId:id+'-'+level+'-'+i,_templateId:id,displayMode:'text',type:labels[key],showExplanation:true,
            explanation:{basis,steps,conclusion:answer,labels:['原理','推理','答案']},correctReason:basis+steps});
        });
      }
      // 每對練習共用物理原理與題圖，進階可改問逆運算或多一步的量。
      function ask(view,name,basis,left,right){
        const spec=([stem,value,unit,steps,wrong])=>[stem,value,unit,basis,steps,wrong];
        pair(name,view,spec(left),spec(right));
      }
      fn(pair,a,b,i,ask);
    }
    cache.set(key,rows);
    return rows;
  }
  function pools(keys,calc,filter,mask=levels){
    const map=new Map();
    for(const key of keys){
      const list=build(key).filter(q=>(q.level&mask)&&(!calc||q.calculation)&&(filter!=='concept'||!q.calculation)&&(filter!=='figure'||q.diagram));
      if(list.length)map.set(key,list);
    }
    return map;
  }
  function split(map,total){
    let n=0,m=0;
    for(const rows of map.values())for(const q of rows)q.level===1?n++:m++;
    const first=Math.min(n,Math.max(Math.ceil(total/2),total-m));
    return [first,Math.min(m,total-first)];
  }
  function schedule(map,total){
    let recent=[];
    try{recent=JSON.parse(localStorage.getItem(historyKey)||'[]');if(!Array.isArray(recent))recent=[]}catch{}
    const age=new Map(recent.map((id,i)=>[id,i+1]));
    const remaining=split(map,total),deck=[],counts=new Map(),used=new Set();
    const rows=[];
    for(const [key,list] of map)for(const q of list)rows.push({key,q,type:58});
    // 優先輪替子項與題型，避開剛練過的資料。兩級交錯出題，一級用盡後由另一級補足。
    for(let i=0;i<total;i++){
      const level=remaining[0]&&(!remaining[1]||i%2===0)?1:2;
      const last=deck.at(-1),family=last?.q._templateId;
      let pick,score=Infinity;
      for(const row of rows){
        const {key,q}=row;
        if(q.level!==level||used.has(q))continue;
        const s=(counts.get(key)||0)*10000+(key===last?.key?1000:0)+(q._templateId===family?500:0)+
          (counts.get(q._templateId)||0)*5+(age.get(q.physicsId)||0)*2+Math.random();
        if(s<score){score=s;pick=row}
      }
      if(!pick)break;
      remaining[level-1]--;
      used.add(pick.q);
      for(const k of [pick.key,pick.q._templateId])counts.set(k,(counts.get(k)||0)+1);
      recent.push(pick.q.physicsId);
      deck.push(pick);
    }
    try{localStorage.setItem(historyKey,JSON.stringify(recent.slice(-360)))}catch{}
    return deck;
  }
  return {register,labels,chapters,routesInto,levelText,mount,pools,schedule,split,num,build};
})();
