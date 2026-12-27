// 必修化學逐節校準。題型由判斷方法編號，資料組共用 pair，避免同卷正反重複。
window.CoreChem=(()=>{
 const units={},keys={},V=window.ChemVisual;
 const {box,text,bg,white,grey,blue,green,gold,fmt}=V;
 const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
 const ratio=(a,b)=>{const d=gcd(a,b);return a/d+'：'+b/d};
 const sub=n=>n===1?'':String(n).replace(/\d/g,k=>'₀₁₂₃₄₅₆₇₈₉'[k]);
 const nums=(u,...a)=>[...new Set(a.filter(Number.isFinite).map(n=>fmt(n)+u))];
 function table(head,rows,mark=-1){
   const w=338/head.length,h=Math.min(54,206/(1+rows.length)),top=(230-(1+rows.length)*h)/2;
   return [head,...rows].map((r,i)=>r.map((s,j)=>{
     const x=11+j*w,y=top+i*h,active=i===mark+1&&i>0;
     const width=Array.from(String(s)).reduce((a,c)=>a+(/[ -~]/.test(c)?.57:1),0);
     return box(x,y,w,h,'#586771',i===0?'#2c404c':active?'#193c35':bg,0)+text(x+w/2,y+h/2+5,s,!i?gold:active?green:j?white:blue,Math.min(16,Math.floor((w-6)/Math.max(width,1))));
   }).join('')).join('');
 }
 const grid=(head,rows,answer)=>[table(head,rows),[head,...rows].map(r=>r.join('、')).join('。'),answer?table(head,answer):null];
 function unit(id,sections,build,legacy=[]){
   const u=units[id]={id,sections,build,legacy,list:[]};
   sections.forEach(([name,titles],i)=>{
     const letter=String.fromCharCode(65+i),key='cc'+id.replace('-','')+letter;
     keys[key]={name,letter,u,titles:titles.split('|')};u.list.push(key);
   });
 }
 function install(routes,labels,expanded,calculation){
   for(const u of Object.values(units)){
     const sec=routes['B'+u.id[0]][1].find(s=>s[0].startsWith(u.id+' '));
     sec[1]=u.list;
     for(const k of u.list){labels[k]=keys[k].name;expanded.add(k);calculation.push(k)}
   }
 }
 function collect(selected,pools){
   const output={};
   for(const u of new Set([...selected].map(k=>keys[k]?.u).filter(Boolean))){
     const old=u.legacy.length?pools(u.legacy):new Map();
     for(const k of u.list)output[k]=[];
     function push(code,q){
       const key=u.list[code.charCodeAt(0)-65];if(!selected.has(key))return;
       const title=keys[key].titles[Number(code.slice(1))-1];if(!title)throw Error(u.id+code);
       const meta={type:code+'　'+title,_templateId:'B'+u.id+'-'+code,pair:u.id+'|'+(q.pair||q.figureId||q.question)};
       const row={...q,...meta,sourceId:q._templateId};
       if(q.atVariant)row.atVariant=i=>({...q.atVariant(i),...meta});
       output[key].push(row);
     }
     function make(code,level,pair,question,ans,options,basis,steps,art=null,numeric=false){
       const answer=String(ans),forcedOpts=[...new Set([answer,...options.map(String)])].slice(0,4);
       if(forcedOpts.length<2||!basis||!steps)throw Error(code+' '+question);
       const figureId=art?u.id+code+'-'+output[u.list[code.charCodeAt(0)-65]].length:undefined;
       const canvas=body=>box(0,0,360,230,'none',bg,0)+body;
       return {studyLevel:level,pair,question,answer,forcedOpts,displayMode:'text',atomPair:forcedOpts.length===2,numeric,
         figureId,diagram:art?{chem:figureId,alt:art[1],body:canvas(art[0])}:null,solutionSVG:art?.[2]?canvas(art[2]):undefined,
         showExplanation:true,chemExplanation:true,correctReason:steps,visualNote:basis,
         explanation:{basis,steps,conclusion:answer,labels:['原理','推理','答案']}};
     }
     function add(code,...args){if(!selected.has(u.list[code.charCodeAt(0)-65]))return;const q=make(code,...args);push(code,q);return output[u.list[code.charCodeAt(0)-65]].at(-1)}
     // 固定教學目標，不把同一份材料的數百種排列提前渲染成題目。
     function family(code,level,pair,size,generate){
       if(!size||!selected.has(u.list[code.charCodeAt(0)-65]))return;
       const atVariant=j=>make(code,level,pair,...generate(j));
       push(code,{...atVariant(0),variantCount:size,atVariant});
     }
     u.build(add,push,old,family);
   }
   return output;
 }
 function materials(){
   const list=CalibrationBasics.formulas(),w={...CalibrationFoundationData.weightsB1,Cr:52};
   for(const [name,counts] of Object.entries({'K₂Cr₂O₇':{K:2,Cr:2,O:7},'K₂CrO₄':{K:2,Cr:1,O:4},'KClO₃':{K:1,Cl:1,O:3},'Na₂Cr₂O₇':{Na:2,Cr:2,O:7},'Ca(HCO₃)₂':{Ca:1,H:2,C:2,O:6},'Fe₂(SO₄)₃':{Fe:2,S:3,O:12}})){
     if(list.some(f=>f.name===name))continue;
     const e=Object.entries(counts),mass=e.reduce((v,[s,n])=>v+w[s]*n,0);
     list.push({name,counts,mass,kind:'式量',atoms:e.reduce((v,[,n])=>v+n,0),info:e.map(([s])=>s+'＝'+w[s]).join('、'),why:e.map(([s,n])=>w[s]+' × '+n).join(' ＋ ')+' ＝ '+mass+'。'});
   }
   return list;
 }
 let b2;
 function second(){
   if(!b2){
     const R=CalibrationReactions;
     b2=Object.fromEntries(Object.keys(R.labels).map(k=>[k,[]]));
     CalibrationB2.expand(b2,R.labels,true);
   }
   return b2;
 }
 // 生活化學只互查同一筆課內關係。反查有數個可能答案時，其他正解不得當錯項。
 function recall(add,code,tag,stems,rows,rule,level=1){
   const clean=x=>String(x).replace(/\s/g,'');
   rows.forEach(([x,y,why],i)=>{
     for(const j of [0,1]){
       if(!stems[j])continue;
       const given=j?y:x,ans=j?x:y;
       const valid=rows.filter(r=>clean(r[j])===clean(given)).map(r=>clean(r[1-j]));
       const other=[...rows.slice(i+1),...rows.slice(0,i)].map(r=>r[1-j]).filter(a=>!valid.includes(clean(a)));
       if(!other.length)continue;
       const id='rec:'+tag+':'+i;
       const row=add(code,level,id,stems[j].replace('□',given),ans,other,rule,why);
       if(row)row.recall={tag,i,j,given,ans,valid};
     }
   });
 }
 return {recall,second,materials,unit,install,collect,keys,units,ratio,gcd,sub,nums,table,grid,V};
})();