// 必修第四章，依 CCa-Vc-1、CJf-Vc-1～3、CMc-Vc、CMe-Vc、CNa-Vc、CNc-Vc 設計。
// 基礎做單一判讀，進階增加資料與方向，所需實驗判準寫在題內。
window.CalibrationLife=(()=>{
  const labels={
    b4Food:'醣類與脂肪',b4Bio:'胺基酸、蛋白質與核酸',b4Daily:'藥物與界面活性劑',
    b4Water:'水的淨化、軟化與純化',b4Air:'空氣污染、暖化與臭氧層',b4Energy:'能源、材料與永續利用'
  };
  const sections=[
    ['4-1 生物體分子',['b4Food','b4Bio']],
    ['4-2 藥物與界面活性劑',['b4Daily']],
    ['4-3 環境與化學',['b4Water','b4Air']],
    ['4-4 化學的現代應用',['b4Energy']]
  ];
  const calculation=['b4Food','b4Bio','b4Water','b4Air','b4Energy'];
  const mix=xs=>calibrationShuffle([...xs]),take=(xs,n)=>mix(xs).slice(0,n);
  const marks=['甲','乙','丙','丁'],fmt=n=>String(+n.toFixed(5));
  function build(){
    const {pools,ask}=CalibrationFoundation.createBuilder('B4',labels);
    function put(k,l,id,q,a,choices,why,table=null,calc=false){
      const answer=String(a),wrong=[...new Set(choices.map(String))].filter(x=>x!==answer);
      if(wrong.length<3)throw Error('第四章選項不足 '+id+' '+q);
      const [rule,...steps]=why.split('|'),reason=[rule,...steps].join(' ');
      ask(k,q,answer,reason,wrong.map(x=>[x,reason]),rule,k+':'+id);
      const row=pools[k].at(-1);
      Object.assign(row,{studyLevel:l,numeric:calc,solution32:{rule,steps}});
      if(table)row.diagram={rows:table};
    }
    // 每組資料的三欄各自唯一。用其中一欄問另一欄，也能組成整組配對與缺漏推理。
    function bank(k,tag,titles,data){
      const show=(x,y)=>x[0]+' — '+y[1];
      const explain=x=>x[3]||x[0]+'：'+x[1]+'，'+x[2]+'。';
      for(const row of data){
        for(const [i,j] of [[0,1],[1,0],[0,2],[2,0],[1,2],[2,1]]){
          put(k,i*j?2:1,tag+i+j,'「'+row[i]+'」對應的'+titles[j]+'為何？',row[j],data.map(x=>x[j]),explain(row));
        }
        const others=data.filter(x=>x!==row);
        const [b,c,d,e]=take(others,4);
        put(k,2,tag+'正配','哪一組配對正確？',show(row,row),[show(b,c),show(c,d),show(d,b)],explain(row));
        put(k,2,tag+'錯配','哪一組配對錯誤？',show(row,b),[c,d,e].map(x=>show(x,x)),explain(row)+'|「'+b[1]+'」對應'+b[0]+'。');
        const missing=mix([row,b,c]);
        const table=[['項目',titles[1],titles[2]],...missing.map((x,i)=>[marks[i],x===row?'？':x[1],x===row?x[2]:'—'])];
        put(k,2,tag+'補表','表中三列分別對應'+mix([row,b,c]).map(x=>x[0]).join('、')+'，各用一次。「？」應填入哪一項？',row[1],data.map(x=>x[1]),b[1]+'對應'+b[0]+'，'+c[1]+'對應'+c[0]+'。|'+explain(row),table);
      }
      for(let i=0;i<data.length*2;i++){
        const rows=take(data,5),ids=mix([0,1,2,3]),n=1+i%3,ok=ids.slice(0,n),bad=ids.slice(n);
        const clauses=rows.slice(0,4).map((x,j)=>show(x,ok.includes(j)?x:rows[bad.length===1?4:bad[(bad.indexOf(j)+1)%bad.length]]));
        const reverse=i%2===1;
        const answer=marks.filter((_,j)=>ok.includes(j)!==reverse).join('、');
        const choices=Array.from({length:15},(_,v)=>marks.filter((_,j)=>(v+1)&(1<<j))).filter(x=>x.length===(reverse?4-n:n)).map(x=>x.join('、'));
        const detail=bad.sort().map(j=>marks[j]+'應為「'+rows[j][1]+'」。').join('|');
        put(k,2,tag+'組合'+reverse,'哪些配對'+(reverse?'錯誤':'正確')+'？<br>'+clauses.map((s,j)=>marks[j]+'、'+s).join('<br>'),answer,choices,'比對各項特徵。|'+detail);
      }
    }
    function classes(k,tag,groups){
      const all=groups.flatMap(([t,items])=>items.map(x=>[x,t]));
      for(const [t,list] of groups)for(const x of list){
        const diff=all.filter(r=>r[1]!==t),others=diff.map(r=>r[0]),same=list.filter(y=>y!==x);
        put(k,1,tag+'反查','哪一項屬於'+t+'？',x,others,x+'屬於'+t+'。');
        if(groups.length>=4)put(k,1,tag+'分類',x+'屬於哪一類？',t,groups.map(r=>r[0]),x+'屬於'+t+'。');
        for(const y of take(same,2))put(k,1,tag+'同類','依'+tag+'分類，何者和'+x+'同類？',y,others,x+'與'+y+'都屬於'+t+'。');
        if(same.length>=2){
          const [[s,u]]=take(diff,1);
          put(k,2,tag+'異類','依'+tag+'分類，何者和其他三項不同？',s,[x,...take(same,2)],s+'屬於'+u+'，其餘為'+t+'。');
        }
      }
    }
    function solve(k,tag,stem,fields,rule,eq,levels){
      fields.forEach(([name,n,unit],i)=>{
        const l=levels[i];if(!l)return;
        const known=fields.flatMap(([t,v,u],j)=>j===i?[]:[t+' '+fmt(v)+u]).join('，');
        const values=[.5,2,3,.25,4,1.5,.8,.6,.4].map(r=>n*r).filter(x=>(unit!=='%'||x<=100)&&(unit!==' 份'||Number.isInteger(x)));
        const sub=fields.map((x,j)=>i===j?'x':fmt(x[1]));
        put(k,l,tag+name,stem+known+'。求'+name+'。',fmt(n)+unit,values.map(x=>fmt(x)+unit),rule+'|'+eq(...sub),null,true);
      });
    }
    // 同一張表能找樣本、找指標、比大小、反向判讀。對所有並列最佳值一律排除。
    function compare(k,tag,stem,headers,rows,queries){
      for(let i=0;i<8;i++){
        const list=mix(rows),table=[['樣本',...headers],...list.map((r,j)=>[marks[j],...r.map(String)])];
        for(const [q,score,why,l=2] of queries){
          const scores=list.map(score),max=Math.max(...scores),idx=scores.indexOf(max);
          if(scores.filter(x=>x===max).length!==1)throw Error(tag+' 數據不唯一');
          put(k,l,tag+q,stem+q,marks[idx],marks,why+'|符合的是'+marks[idx]+'。',table);
        }
      }
    }
    const food='b4Food',bio='b4Bio',daily='b4Daily',water='b4Water',air='b4Air',energy='b4Energy';
    bank(food,'醣類',['物質','特徵','組成或用途'],[
      ['葡萄糖','可直接供細胞呼吸的六碳單醣','不需水解即可吸收的血糖主要成分'],
      ['蔗糖','甘蔗中常見的雙醣','水解成葡萄糖和果糖'],
      ['乳糖','乳汁中特有的雙醣','水解成葡萄糖和半乳糖'],
      ['麥芽糖','麥芽中常見的還原性雙醣','水解成兩個葡萄糖'],
      ['澱粉','植物儲存能量的主要多醣','碘液可使直鏈部分呈藍黑色'],
      ['纖維素','植物細胞壁的主要多醣','人體消化酵素難以分解的膳食纖維'],
      ['肝醣','動物儲存葡萄糖的多醣','主要儲存在肝臟與肌肉']
    ]);
    classes(food,'單醣、雙醣或多醣',[['單醣',['葡萄糖','果糖','半乳糖']],['雙醣',['蔗糖','乳糖','麥芽糖']],['多醣',['澱粉','纖維素','肝醣']]]);
    bank(food,'油脂',['名稱','特徵','功能或變化'],[
      ['三酸甘油酯','由甘油和脂肪酸組成','完全水解可得甘油和三個脂肪酸分子'],
      ['磷脂','具親水頭和疏水尾的含磷脂質','形成細胞膜雙層'],
      ['飽和脂肪酸','碳鏈沒有碳碳雙鍵','同碳數時通常比順式不飽和脂肪酸熔點高'],
      ['不飽和脂肪酸','碳鏈含碳碳雙鍵','雙鍵可與氫加成'],
      ['油脂皂化','油脂與強鹼反應','生成甘油和脂肪酸鹽'],
      ['油脂氧化酸敗','油脂接觸氧氣而變質','產生油耗味']
    ]);
    for(const [a,b,c] of [[5,2,2],[10,5,4],[8,3,4],[12,2,6],[20,5,2]])for(const n of [1,2]){
      solve(food,'營養','每克醣類、蛋白質各提供 4 kcal，脂肪提供 9 kcal，只計這三項。',[['每份醣類',a,' g'],['每份蛋白質',b,' g'],['每份脂肪',c,' g'],['每包份數',n,' 份'],['整包熱量',n*(4*a+4*b+9*c),' kcal']],'整包熱量＝份數 × 每份熱量。',(x,y,z,m,t)=>m+' × (4 × '+x+' ＋ 4 × '+y+' ＋ 9 × '+z+') ＝ '+t,[2,2,2,2,n===1?1:2]);
    }
    compare(food,'營養表','每份含量如表，醣類與脂肪每克分別提供 4 與 9 kcal，只計這兩項。',['醣類 g','脂肪 g'],[[10,1],[5,5],[2,6],[14,0]],[
      ['每份脂肪提供熱量最多的是哪一份？',r=>r[1],'脂肪克數越多，脂肪提供的熱量越多。',1],
      ['每份總熱量最高的是哪一份？',r=>4*r[0]+9*r[1],'醣類 × 4 ＋ 脂肪 × 9。最高為 5 × 4 ＋ 5 × 9 ＝ 65 kcal。'],
      ['哪一份只有醣類提供熱量？',r=>-r[1],'脂肪含量為 0 g。',1],
      ['哪一份的脂肪占總熱量比例最高？',r=>9*r[1]/(4*r[0]+9*r[1]),'比較脂肪熱量 ÷ 總熱量，以 54 ÷ 62 最高。']
    ]);
    bank(bio,'蛋白質',['名稱','特徵','說明'],[
      ['胺基酸','蛋白質的基本組成單位','可藉肽鍵連成長鏈'],
      ['肽鍵','連接相鄰胺基酸的鍵','形成一個肽鍵會脫去一分子水'],
      ['蛋白質變性','原有的立體結構改變','例如蛋白受熱凝固'],
      ['蛋白質完全水解','肽鍵全部斷裂','最終產物為胺基酸'],
      ['酵素','細胞中的生物催化劑','加速反應，多數由蛋白質組成'],
      ['血紅素','紅血球中含鐵的蛋白質','可與氧結合以運送氧']
    ]);
    bank(bio,'核酸',['名稱','組成與特徵','功能或性質'],[
      ['DNA','含去氧核糖的核酸','細胞中主要儲存遺傳資訊的分子'],
      ['RNA','含核糖的核酸','可協助傳遞或表現遺傳資訊'],
      ['核苷酸','磷酸、五碳糖與含氮鹼基組成','核酸的基本單位'],
      ['胸腺嘧啶（T）','一般 DNA 有、RNA 以 U 取代的鹼基','在 DNA 中與 A 配對的鹼基'],
      ['尿嘧啶（U）','一般 RNA 有、DNA 以 T 取代的鹼基','在 RNA 中與 A 配對的鹼基']
    ]);
    classes(bio,'四大生物分子',[['醣類',['葡萄糖','蔗糖','澱粉','纖維素']],['蛋白質',['血紅素','膠原蛋白','胰島素','卵白蛋白']],['脂質',['三酸甘油酯','磷脂','膽固醇']],['核酸',['DNA','RNA']]]);
    const parts=[['澱粉','葡萄糖','植物的儲能物質'],['蛋白質','胺基酸','由肽鍵連成長鏈'],['油脂','甘油與脂肪酸','主要成分是三酸甘油酯'],['核酸','核苷酸','包括 DNA 和 RNA']];
    for(const [a,b,c] of parts){
      const w=a+'的組成單位或原料為'+b+'。|'+a+'的特徵為「'+c+'」。';
      put(bio,1,'組成',a+'的組成單位或原料為何？',b,parts.map(x=>x[1]),w);
      put(bio,2,'組成反問','組成單位或原料為'+b+'，且「'+c+'」。何者符合？',a,parts.map(x=>x[0]),w);
      put(bio,2,'跨類','以'+b+'為組成單位或原料的生物分子，有哪項特徵？',c,parts.map(x=>x[2]),w);
    }
    for(const [sugar,base,acid] of [['核糖','U','RNA'],['去氧核糖','T','DNA']]){
      for(const [s,t] of [['五碳糖',sugar],['特有鹼基',base]]){
        const desc='比較一般 DNA 與 RNA。'+acid+' 含'+sugar+'及 '+base+'。';
        put(bio,1,'核酸推成分',acid+' 的'+s+'為何？（比較一般 DNA、RNA）',t,s==='五碳糖'?['核糖','去氧核糖','葡萄糖','果糖']:['A','U','T','C','G'],desc);
        put(bio,2,'成分推核酸','未知生物分子由核苷酸組成，檢出'+t+'。最可能是哪一類？',acid,['DNA','RNA','蛋白質','多醣'],desc);
      }
    }
    const tests=[['澱粉','藍黑色','不變','無'],['蛋白質','不變','紫色','無'],['油脂','不變','不變','有'],['葡萄糖','不變','不變','無']];
    for(let i=0;i<8;i++){
      const list=mix(tests),tab=[['樣本','碘液','雙縮脲','油斑'],...list.map((x,j)=>[marks[j],...x.slice(1)])];
      const hint='四種純樣本各一。澱粉遇碘液呈藍黑色，蛋白質遇雙縮脲試劑呈紫色，油脂留下持久油斑，其餘為葡萄糖。';
      list.forEach(([a,...obs],j)=>{
        const k=['澱粉','油脂'].includes(a)?food:bio;
        const w=a==='葡萄糖'?'三項皆陰性，依題意為葡萄糖。':a+'的辨識線索為'+({澱粉:'碘液呈藍黑色',蛋白質:'雙縮脲呈紫色',油脂:'持久油斑'})[a]+'。';
        put(k,2,'檢驗反推',hint+marks[j]+'是哪一種？',a,tests.map(x=>x[0]),w,tab);
        put(k,a==='葡萄糖'?2:1,'檢驗找樣本',hint+'哪個樣本是'+a+'？',marks[j],marks,w,tab);
      });
    }
    bank(daily,'藥物',['成分','藥物分類','辨識線索'],[
      ['乙醯胺酚','消炎作用弱的解熱鎮痛藥','能退燒止痛，消炎作用弱'],
      ['布洛芬','非類固醇消炎藥','能消炎、退燒及止痛'],
      ['青黴素','抗生素','抑制細菌細胞壁合成'],
      ['碳酸鈣','制酸劑中的鈣鹽','與胃酸反應放出二氧化碳'],
      ['氫氧化鎂','含鎂的鹼性制酸成分','與胃酸中和生成氯化鎂和水']
    ]);
    const info=[
      ['氯雷他定','阻斷組織胺作用','抗組織胺藥'],
      ['右美沙芬','抑制咳嗽反射','鎮咳劑'],
      ['阿莫西林','抑制細菌細胞壁合成','抗生素'],
      ['碳酸鈣','與胃酸反應','制酸劑']
    ];
    for(let i=0;i<5;i++){
      const order=mix(info),table=[['成分','作用線索'],...order.map(x=>x.slice(0,2))];
      for(const [a,b,c] of order){
        put(daily,1,'藥品標示','依表中作用，哪個成分屬於'+c+'？',a,info.map(x=>x[0]),a+'可'+b+'，屬於'+c+'。',table);
        put(daily,2,'成分反查','依表中線索，'+a+'的類別為何？',c,info.map(x=>x[2]),a+'可'+b+'，屬於'+c+'。',table);
      }
    }
    bank(daily,'清潔',['名稱','特徵','現象或作用'],[
      ['親水端','易和水作用的一端','包覆油滴時朝向外側水相'],
      ['親油端','非極性的長碳鏈','包覆油滴時伸入油中'],
      ['皂化','油脂與強鹼反應','可製造肥皂並得到甘油'],
      ['皂垢','脂肪酸根與鈣、鎂離子形成的難溶鹽','硬水中消耗肥皂形成沉澱'],
      ['潤濕作用','降低水的表面張力','使水更容易在布料上鋪展'],
      ['乳化作用','將大油滴分散成小油滴並穩定分散','使油汙容易隨水沖走']
    ]);
    for(const [liquid,other] of [['水','油'],['油','水']])for(const inner of [true,false]){
      const end=(inner?liquid:other)==='水'?'親水端':'親油端';
      const pairs=['親水端','親油端'].flatMap(a=>['親水端','親油端'].map(b=>a+'、'+b));
      const side=inner?'內':'外';
      put(daily,liquid==='水'?2:1,'端點','甲為'+liquid+'滴分散在'+other+'中，乙為'+other+'滴分散在'+liquid+'中。兩者均以界面活性劑包覆液滴。甲、乙朝向液滴'+side+'側的分別是哪一端？',
        end+'、'+(end==='親水端'?'親油端':'親水端'),pairs,'親水端接觸水，親油端接觸油。|甲、乙液滴'+side+'側依序為'+(inner?liquid+'、'+other:other+'、'+liquid)+'。');
      const states=['水滴分散在油中','油滴分散在水中'];
      put(daily,2,'反推液滴','甲、乙均為油與水形成的乳液。甲的'+end+'朝向液滴'+side+'側，乙的'+end+'朝向液滴'+(inner?'外':'內')+'側。甲、乙的分布依序為何？',
        liquid+'滴分散在'+other+'中、'+other+'滴分散在'+liquid+'中',states.flatMap(a=>states.map(b=>a+'、'+b)),'親水端接觸水，親油端接觸油。|甲的液滴為'+liquid+'，乙的液滴為'+other+'。');
    }
    compare(daily,'硬水實驗','取等體積水樣，加等量肥皂，搖晃方式相同。只有硬度不同。',['泡沫 cm','皂垢量'],[[1,'多'],[3,'中'],[5,'少'],[7,'極少']],[
      ['哪杯水最硬？',r=>-r[0],'硬度高，產生的皂垢多，泡沫少。',1],
      ['哪杯鈣、鎂離子總濃度最低？',r=>r[0],'鈣、鎂離子越少，皂垢越少，泡沫越多。'],
      ['若要得到相同泡沫量，哪杯需要最多肥皂？',r=>-r[0],'皂垢消耗肥皂，最硬的水需用最多肥皂。']
    ]);
    bank(water,'淨水',['方法','原理','目的'],[
      ['混凝與膠凝','使細小懸浮顆粒聚集','形成較易沉降的膠羽'],
      ['沉澱','利用重力讓膠羽下沉','使較大的絮狀物聚集在池底'],
      ['砂濾','水流經砂層截留顆粒','去除沉澱後殘留的細小懸浮物'],
      ['活性碳吸附','利用多孔表面吸附部分有機物','減少有機物造成的異味'],
      ['加氯消毒','利用含氯消毒劑抑制微生物','降低病原微生物風險，並可保留餘氯'],
      ['鈉型離子交換軟化','用鈉離子交換鈣、鎂離子','降低硬度，減少水垢'],
      ['蒸餾','使水汽化後冷凝收集','以相變分離水與不揮發的鹽'],
      ['逆滲透','加壓使水通過選擇性膜','用膜去除大部分溶解鹽類']
    ]);
    const flow=['混凝與膠凝','沉澱','砂濾','加氯消毒'];
    const tasks=['讓小顆粒聚成膠羽','讓膠羽下沉','用砂層截留殘餘顆粒','降低病原微生物風險'];
    const flowHint='某淨水廠採傳統處理，最後才加氯。';
    for(let j=0;j<4;j++){
      put(water,1,'補步驟',flowHint+flow.map((x,i)=>i===j?'？':x).join(' → ')+'。缺哪一步？',flow[j],flow,tasks[j]+'，應用'+flow[j]+'。');
      put(water,2,'補目的',flowHint+flow.join(' → ')+'。第 '+(j+1)+' 步的主要目的為何？',tasks[j],tasks,flow[j]+'能'+tasks[j]+'。');
      const list=mix(flow),ans=flow.map(x=>marks[list.indexOf(x)]).join(' → ');
      const orders=[flow,[flow[1],flow[0],flow[2],flow[3]],[flow[0],flow[2],flow[1],flow[3]],[flow[2],flow[1],flow[0],flow[3]]];
      put(water,2,'排序',flowHint+'下列步驟如何排列？<br>'+list.map((x,i)=>marks[i]+'、'+x).join('<br>'),ans,orders.map(o=>o.map(x=>marks[list.indexOf(x)]).join(' → ')),'先聚集、再沉澱、接著砂濾，最後消毒。');
    }
    const hard=[
      ['碳酸氫鈣','暫時硬度','煮沸可使部分鈣形成碳酸鈣沉澱'],
      ['碳酸氫鎂','暫時硬度','煮沸可使部分鎂形成難溶物'],
      ['硫酸鈣','永久硬度','一般煮沸不易去除硫酸鈣造成的硬度'],
      ['氯化鎂','永久硬度','一般煮沸不易去除氯化鎂造成的硬度'],
      ['氯化鈣','永久硬度','一般煮沸不易去除氯化鈣造成的硬度'],
      ['氯化鈉','不造成一般硬度','不含鈣、鎂離子'],['硝酸鉀','不造成一般硬度','不含鈣、鎂離子']
    ];
    for(const [s,t,w] of hard){
      put(water,1,'硬度來源','哪種鹽溶於水後'+(t.startsWith('不')?t:'造成'+t)+'？',s,hard.filter(x=>x[1]!==t).map(x=>x[0]),s+'：'+w+'。');
      const obs=t==='暫時硬度'?'煮沸、冷卻、過濾後硬度明顯降低':t==='永久硬度'?'煮沸前後硬度都高':'能導電，卻不會造成鈣鎂皂垢';
      put(water,2,'反推硬度','水中只溶有一種鹽，'+obs+'。最可能是哪種？',s,hard.filter(x=>x[1]!==t).map(x=>x[0]),w+'。|'+s+'符合。');
    }
    const process=[
      ['砂濾','濁度','以砂層截留懸浮顆粒，溶解鹽濃度幾乎不變','砂濾主要截留懸浮物'],
      ['鈉型離子交換軟化','硬度','鈣、鎂被鈉離子取代','鈉型樹脂讓硬度降低，水中仍有離子'],
      ['加氯消毒','活菌數','以含氯消毒劑降低活菌數','消毒主要控制微生物'],
      ['逆滲透','溶解鹽的總濃度','鈣、鎂和其他鹽類都大幅減少','逆滲透可去除大部分溶解鹽類']
    ];
    for(const [name,index,effect,why] of process){
      const other=process.filter(x=>x[0]!==name);
      put(water,1,'水質指標',(name==='逆滲透'?'海水淡化利用逆滲透，主要降低哪個指標？':name+'最直接用來改善哪個指標？'),index,process.map(x=>x[1]),why+'。');
      put(water,1,'水質方法','要達到「'+effect+'」，下列方法何者最合適？',name,process.map(x=>x[0]),why+'。');
      for(const [b,idx,result,w] of other){
        const show=(x,y)=>x+' → '+y;
        put(water,2,'兩段反推','甲、乙各有一個處理目標。甲需'+effect+'，乙需'+result+'。方法依序為何？',show(name,b),[show(b,name),show(name,other.find(x=>x[0]!==b)[0]),show(b,b)],why+'。|'+w+'。');
      }
    }
    // 各指標以自己的原水值為 100，不用導電度單獨推論硬度或微生物。
    const methods=process.map(x=>x[0]);
    for(let i=0;i<8;i++){
      const x=i%4+1;
      const effects=[[x,100,99,90],[99,x,98,98],[100,100,101,x],[x,x,x,x]];
      const order=mix([0,1,2,3]);
      const tab=[['指標',...marks],...['濁度','硬度','導電度','活菌數'].map((s,j)=>[s,...order.map(v=>effects[v][j])])];
      const cue='同一原水分四份，各用一種不同的方法。各指標處理前均設為 100，表中為處理後相對值。';
      for(const [j,[a,b,c,w]] of process.entries()){
        const ans=marks[order.indexOf(j)],why=w+'。|'+ans+'的'+(j===3?'導電度及硬度皆明顯下降':b+'降至 '+x+'，其他指標變化較小')+'。';
        put(water,2,'數據找樣本',cue+'哪份最符合'+a+'？',ans,marks,why,tab);
        put(water,2,'數據找方法',cue+ans+'最可能經過哪種處理？',a,methods,why,tab);
      }
    }
    for(const v of [10,20,40,50])for(const p of [25,50,75]){
      solve(water,'海水淡化','淡水回收率指產出淡水占進水的體積百分比。',[['進水量',v,' L'],['產出淡水',v*p/100,' L'],['回收率',p,'%']],'回收率＝淡水量 ÷ 進水量 × 100%。',(a,b,c)=>c+' ＝ '+b+' ÷ '+a+' × 100',[2,1,1]);
    }
    bank(air,'污染',['物質','來源或位置','影響'],[
      ['二氧化硫','燃料中的硫燃燒形成的主要氣體','可進一步形成硫酸造成酸雨'],
      ['氮氧化物','引擎高溫下氮和氧反應','可形成硝酸並參與光化學煙霧反應'],
      ['一氧化碳','缺氧燃燒產生的有毒碳氧化物','與血紅素結合，妨礙氧氣運送'],
      ['近地面臭氧','日照下氮氧化物與揮發性有機物反應生成','為光化學煙霧中的氧化性污染物'],
      ['平流層臭氧','集中在高空臭氧層','吸收大部分 UV-B'],
      ['二氧化碳','含碳燃料完全燃燒生成的碳氧化物','濃度增加使溫室效應增強，溶入水可形成碳酸'],
      ['細懸浮微粒','燃燒或大氣反應形成的細小粒子','空氣動力學粒徑不超過 2.5 μm，可深入肺部']
    ]);
    bank(air,'環境防治',['情境','主要原因','改善方法'],[
      ['燃煤排放引起的硫酸型酸雨','煤中的硫燃燒','使用低硫燃料或煙氣脫硫'],
      ['化石燃料使大氣中的碳增加','地層中的碳經燃燒進入大氣','節約能源並發展低碳電力'],
      ['臭氧層耗損','部分含氯冷媒進入平流層後受光分解','回收並替換破壞臭氧層的冷媒'],
      ['夏日近地面臭氧升高','日照促進光化學反應','控制氮氧化物和揮發性有機物'],
      ['排氣中粉塵過多','固體微粒隨廢氣排出','以集塵器攔截粒子']
    ]);
    for(const [name,source] of [['二氧化碳','煤完全燃燒產生的碳氧化物'],['甲烷','稻田缺氧環境產生的簡單烴'],['水蒸氣','可凝結為雲滴的氣態水'],['氧化亞氮','部分農地施用氮肥後釋出的 N₂O']]){
      put(air,1,'溫室氣體','哪種氣體能吸收地表放出的部分紅外線，是常見溫室氣體？',name,['氮氣','氧氣','氬氣','氦氣'],name+'能吸收部分紅外線。');
      put(air,2,'來源推氣體','哪種溫室氣體符合「'+source+'」？',name,['二氧化碳','甲烷','水蒸氣','氧化亞氮'],source+'為'+name+'。');
    }
    for(const v of [2,3,5])for(const c of [5,10,20]){
      solve(air,'空氣採樣','採樣器完全捕集 PM₂.₅，微粒質量已扣除濾紙原重。',[['微粒質量',v*c,' μg'],['採氣體積',v,' m³'],['平均濃度',c,' μg/m³']],'平均濃度＝微粒質量 ÷ 採氣體積。',(m,V,C)=>C+' ＝ '+m+' ÷ '+V,[2,2,1]);
    }
    compare(air,'測站','四站捕集效率均為 100%。',['氣量 m³','微粒 μg'],[[2,40],[4,60],[1,30],[5,25]],[
      ['哪站捕集的微粒質量最大？',r=>r[1],'比較微粒質量，最大為 60 μg。',1],
      ['哪站微粒濃度最高？',r=>r[1]/r[0],'質量 ÷ 氣量，最高為 30 ÷ 1 ＝ 30 μg/m³。'],
      ['哪站每立方公尺僅有 5 μg 微粒？',r=>-Math.abs(r[1]/r[0]-5),'25 ÷ 5 ＝ 5 μg/m³。']
    ]);
    bank(energy,'能源',['發電方式','能量來源','運作方式'],[
      ['太陽能光電','陽光','半導體將光能直接轉成電能'],
      ['風力發電','流動空氣的動能','風帶動葉片旋轉'],
      ['水力發電','高處水的重力位能','利用水位落差推動水輪機'],
      ['氫氧燃料電池','氫與氧反應釋放的化學能','電化學反應發電並生成水'],
      ['地熱發電','地球內部的熱能','利用地下熱源產生蒸氣推動渦輪']
    ]);
    bank(energy,'資源循環',['作法','實例','主要目的'],[
      ['源頭減量','減少一次性包裝','避免廢棄物生成'],
      ['物品重複使用','玻璃瓶洗淨後再次裝填','延長同一容器的使用時間'],
      ['材料回收','廢塑膠分類後再製成纖維','把廢棄材料變成製造原料'],
      ['工業用水回收','廢水處理達標後作為冷卻用水','減少工廠取用新水'],
      ['再生原料替代','用植物來源材料替代石油原料','減少對化石原料的依賴'],
      ['提升能源效率','以較省電的燈具提供相同亮度','降低同等照明所需電能']
    ]);
    const renew=['太陽能','風能','水力','地熱','生質能'],fossil=['煤','石油','天然氣','石油製柴油'];
    for(const yes of [true,false])for(const x of yes?renew:fossil)
      put(energy,1,'再生'+yes,'下列何者'+(yes?'屬於':'不屬於')+'再生能源？',x,yes?fossil:renew,x+(yes?'可由自然過程持續補充。':'屬於化石能源。'));
    for(const p of [50,100,200,500])for(const h of [2,4,6]){
      solve(energy,'發電','太陽能板以固定功率發電。',[['功率',p,' W'],['時間',h,' h'],['發電量',p*h,' Wh']],'電能（Wh）＝功率（W）× 時間（h）。',(x,y,z)=>z+' ＝ '+x+' × '+y,[2,2,1]);
    }
    compare(energy,'節水','四個工廠每天用水量如下，只使用新水與回收水。',['總量 t','回收 t'],[[100,60],[200,80],[50,40],[80,20]],[
      ['哪間使用最多回收水？',r=>r[1],'直接比較回收水量，最大為 80 t。',1],
      ['哪間回收水占比最高？',r=>r[1]/r[0],'回收量 ÷ 總量，最高為 40 ÷ 50 ＝ 80%。'],
      ['哪間需要最多新水？',r=>r[0]-r[1],'新水量＝總量 − 回收量，最大為 200 − 80 ＝ 120 t。']
    ]);
    // 給簡短實驗判準，再交叉詢問樣本、處理方式、預測結果。
    const hydro=[
      ['蔗糖','葡萄糖＋果糖'],['麥芽糖','葡萄糖＋葡萄糖'],['乳糖','葡萄糖＋半乳糖'],['三酸甘油酯','甘油＋三個脂肪酸']
    ];
    for(let i=0;i<6;i++){
      const list=mix(hydro);
      const table=[['試管','一個分子完全水解的產物'],...list.map(([a,b],j)=>[marks[j],b])];
      for(const [j,[a,b]] of list.entries()){
        put(food,2,'水解找樣本','各試管分別放入蔗糖、麥芽糖、乳糖或三酸甘油酯，經適當酵素完全水解。哪管原為'+a+'？',marks[j],marks,a+'水解得到'+b+'，對應'+marks[j]+'。',table);
        put(food,1,'水解找產物','一個'+a+'分子經適當酵素完全水解，產物為何？',b,hydro.map(r=>r[1]),a+'的組成對應'+b+'。');
      }
    }
    const chains=[['蛋白質','胺基酸'],['核酸','核苷酸'],['澱粉','葡萄糖'],['油脂','甘油與脂肪酸']];
    for(let t=0;t<6;t++){
      const list=mix(chains);
      const tab=[['樣本','主要組成單位或原料'],...list.map((x,j)=>[marks[j],x[1]])];
      for(const [j,[a,b]] of list.entries()){
        const cue={蛋白質:'含許多肽鍵',核酸:'可能是 DNA 或 RNA',澱粉:'遇碘液呈藍黑色',油脂:'可與強鹼皂化'}[a];
        put(a==='蛋白質'||a==='核酸'?bio:food,2,'組成與檢驗','四個樣本為蛋白質、核酸、澱粉與油脂。哪一份'+cue+'？',marks[j],marks,b+'對應'+a+'。|'+a+cue+'。',tab);
      }
    }
    const proteinData=[
      ['蛋白受熱凝固','立體結構改變','變性'],['消化酵素使蛋白質完全水解','肽鍵斷裂，生成胺基酸','完全水解'],
      ['胺基酸連成肽鏈','形成肽鍵並釋出水','脫水結合'],['加水稀釋蛋白質溶液','只改變濃度，分子結構不變','稀釋']
    ];
    for(const [event,obs,type] of proteinData){
      put(bio,1,'蛋白質現象',event+'，主要發生哪種變化？',type,proteinData.map(x=>x[2]),event+'時，'+obs+'。');
      put(bio,2,'蛋白質證據','觀察到「'+obs+'」，符合哪一項？',event,proteinData.map(x=>x[0]),type+'時，'+obs+'。');
    }
    for(const n of [3,4,5,6,8]){
      const premise='胺基酸連成一條不成環的肽鏈，每相鄰兩個形成一個肽鍵，釋出一分子水。';
      const why='一條直鏈中，肽鍵數＝胺基酸數 − 1。|'+n+' − 1 ＝ '+(n-1)+'。';
      put(bio,2,'縮合',premise+n+' 個胺基酸共釋出幾個水分子？',n-1,[n,n+1,n-2,2*n],why,null,true);
      put(bio,2,'縮合反向',premise+'若形成 '+(n-1)+' 個肽鍵，共用幾個胺基酸？',n,[n-1,n+1,n-2,2*n],why,null,true);
    }
    const seq=['AUGC','GCAU','UAGC','CGUA','ACGU','GAUC'];
    for(const s of seq){
      const dna=s.replace('U','T'),partner=[...dna].map(x=>({A:'T',T:'A',G:'C',C:'G'})[x]).join('');
      const why='A 與 T、G 與 C 配對。|'+dna+' 逐格對應 '+partner+'。';
      put(bio,2,'鹼基配對','DNA 中 A 與 T、G 與 C 配對。依圖由左到右，空格應填哪一組？',partner,seq.map(v=>v.replace('U','T')).concat(['TGCA','GATC']),why,[['位置','①','②','③','④'],['甲',...dna],['乙','？','？','？','？']]);
    }
    for(const temporary of [10,20,30,40])for(const fixed of [5,15,25]){
      const rule='煮沸前硬度＝暫時硬度 ＋ 永久硬度。';
      solve(water,'硬度差','假設煮沸、冷卻及過濾後只去除全部暫時硬度，水量不變，硬度單位相同。',[['原硬度',temporary+fixed,''],['處理後硬度',fixed,''],['暫時硬度',temporary,'']],rule,(x,y,z)=>x+' ＝ '+z+' ＋ '+y,[2,2,1]);
    }
    const saltWater=[
      ['蒸餾','加熱後收集冷凝水','蒸發的是水，食鹽留在原容器'],
      ['逆滲透','加壓後收集透過膜的水','壓力使水通過膜，多數鹽類留在另一側'],
      ['蒸發結晶','加熱後保留固體食鹽','水蒸發，食鹽析出'],
      ['一般過濾','用濾紙截留泥砂','泥砂被截留，溶解的鹽仍通過濾紙']
    ];
    for(const [a,b,c] of saltWater){
      put(water,1,'純化方法','處理含泥砂的鹽水，採用「'+b+'」。這是哪種方法？',a,saltWater.map(x=>x[0]),c+'。');
      put(water,2,'純化目的','處理含泥砂的鹽水，觀察到「'+c+'」。最符合哪種操作？',b,saltWater.map(x=>x[1]),a+'：'+c+'。');
    }
    for(const [a,b] of [['砂濾','去除懸浮泥砂'],['消毒','降低病原微生物風險'],['軟化','降低鈣、鎂離子含量'],['海水淡化','降低大量溶解鹽的含量']]){
      put(water,1,'處理目標','只知道水經過'+a+'。最能直接推論的處理目標是什麼？',b,['去除懸浮泥砂','降低病原微生物風險','降低鈣、鎂離子含量','降低大量溶解鹽的含量'],a+'的主要目標是'+b+'。|單一指標不足以判定水可直接飲用。');
    }
    const reusable=[
      ['大顆粒懸浮物','沉澱或過濾','水變清澈，但仍可能含溶解物'],
      ['可被微生物分解的有機物','生物處理','有機物減少，後續分解所需氧量下降'],
      ['過酸或過鹼的廢水','適量酸鹼中和','pH 調回規定範圍'],
      ['病原微生物','消毒','降低感染風險']
    ];
    for(const [a,b,c] of reusable){
      const why='針對'+a+'採用'+b+'。|'+c+'。';
      put(water,1,'廢水防治','處理廢水中的主要問題「'+a+'」，哪種方法最直接？',b,reusable.map(x=>x[1]),why);
      put(water,2,'廢水成效','工廠回收用水的處理紀錄為「'+c+'」。最符合哪種處理？',b,reusable.map(x=>x[1]),why);
    }
    const materials=[
      ['輕且耐水的塑膠','防水包裝','質量小，不易透水'],
      ['導電性佳的銅','電線內芯','讓電流容易通過'],
      ['絕緣橡膠','電線外皮','減少電流通往人體'],
      ['透明玻璃','採光窗','讓可見光通過'],
      ['多孔活性碳','除味濾芯','用大表面積吸附異味分子']
    ];
    bank(energy,'材料',['材料','應用','選材理由'],materials);
    const film=[
      ['高','高','可'],['高','低','不可'],['低','高','不可'],['低','低','可']
    ];
    for(let i=0;i<6;i++){
      const list=mix(film),tab=[['材料','透光率','透水率','可回收'],...list.map((x,j)=>[marks[j],...x])];
      for(const [j,[light,waterRate,recycle]] of list.entries()){
        const req=(light==='高'?'要透光':'要遮光')+'、'+(waterRate==='高'?'要透水':'要阻水');
        put(energy,2,'選材','依表選擇薄膜。產品'+req+'，哪種最合適？',marks[j],marks,'透光率要'+light+'、透水率要'+waterRate+'。|符合的是'+marks[j]+'。',tab);
      }
      put(energy,1,'回收選材','依表選擇可回收且透光率低的薄膜。',marks[list.indexOf(film[3])],marks,'先找可回收材料，再選透光率低者。',tab);
    }
    compare(water,'工業回用','回用標準為 pH 6～9、濁度不超過 5。只依這兩項判斷。',['pH','濁度'],[[7,3],[5,2],[8,9],[10,12]],[
      ['哪個水樣符合標準？',([p,t])=>+(p>=6&&p<=9&&t<=5),'pH 7、濁度 3，兩項都合格。',1],
      ['哪個水樣只需降低濁度？',([p,t])=>+(p>=6&&p<=9&&t>5),'pH 8 合格，濁度 9 超標。'],
      ['哪個水樣只需提高 pH？',([p,t])=>+(p<6&&t<=5),'pH 5 偏低，濁度 2 已合格。'],
      ['哪個水樣需同時降低 pH 與濁度？',([p,t])=>+(p>9&&t>5),'pH 10、濁度 12，兩項都過高。']
    ]);
    return pools;
  }
  return {sections,labels,calculation,build};
})();
