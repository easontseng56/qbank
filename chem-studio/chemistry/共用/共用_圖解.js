// 各章只保存模型與條件。選到該章才生成題圖，逐格解析在作答後繪製。
window.ChemVisual=(()=>{
 const white='#f6f4ec',blue='#7ad6fa',gold='#ffca76',green='#86e2bc',red='#ff9385',grey='#a3b2bd',bg='#1d2123';
 const fmt=x=>String(+x.toFixed(4)).replace('-','−');
 const range=(n,f)=>Array.from({length:n},(_,i)=>f(i));
 const join=(n,f)=>range(n,f).join('');
 const escape=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 const text=(x,y,s,c=white,k=16,a='middle')=>`<text x="${x}" y="${y}" fill="${c}" text-anchor="${a}" style="font-size:${k}px;font-family:Arial,Microsoft JhengHei,sans-serif;font-weight:600;letter-spacing:0">${escape(s)}</text>`;
 const box=(x,y,w,h,c=grey,f='none',r=5)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${c}" stroke-width="1.6"/>`;
 const dot=(x,y,r=5,c=gold,edge='none')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${edge}" stroke-width="1.6"/>`;
 const path=(d,c=white,w=2,dash='',f='none')=>`<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${dash||'none'}"/>`;
 const line=(x,y,a,b,c=white,w=2,dash='')=>path(`M${x} ${y}L${a} ${b}`,c,w,dash);
 function arrow(x,y,a,b,c=gold){
  const t=Math.atan2(b-y,a-x),p=8*Math.cos(t),q=8*Math.sin(t);
  return line(x,y,a,b,c,2.5)+path(`M${a-p+q*.55} ${b-q-p*.55}L${a} ${b}L${a-p-q*.55} ${b-q+p*.55}`,c,2.5);
 }
 const trace=(fn,c=blue,u=1,w=3,n=64)=>path(join(n+1,i=>(i?'L':'M')+fn(i*u/n).map(v=>+v.toFixed(2)).join(' ')),c,w);
 const group=(x,y,body,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
 const canvas=body=>box(0,0,360,230,'none',bg,0)+body;
 const panel=body=>`<svg viewBox="0 0 160 102" role="img" aria-hidden="true">${box(0,0,160,102,'none',bg,6)}${body}</svg>`;
 const portion=(u,a=0,b=1)=>Math.max(0,Math.min(1,(u-a)/(b-a)));
 const plot=(f,u=1,c=blue)=>line(14,9,14,90,grey)+line(14,90,150,90,grey)+trace(t=>[14+134*t,90-78*f(t)],c,u);
 const bars=(names,vals,max,u=1,unit='')=>join(vals.length,i=>{
  const x=50+i*260/Math.max(1,vals.length-1),h=130*vals[i]/max*u;
  return box(x-18,183-h,36,h,'none',[blue,gold,green,red,grey][i%5],2)+text(x,173-h,fmt(vals[i]*u)+unit,white,15)+text(x,206,names[i],white,15);
 })+line(18,184,342,184);
 function table(rows,highlight=-1){
  const h=Math.min(46,196/rows.length),w=332/rows[0].length;
  return join(rows.length,i=>box(14,16+i*h,332,h-2,i===highlight?gold:'none',i===highlight?'#493821':i?'#293337':'#324351')+
    rows[i].map((s,j)=>text(14+w*(j+.5),21+i*h+h/2,s,i?white:blue,Math.min(17,(w-5)/Math.max(1,String(s).replace(/[^\x00-\xff]/g,'aa').length)*1.78))).join(''));
 }
 // 粒子以符號及顏色雙重辨識，圖例列在題圖或題幹。
 function particles(counts,labels=['A','B','C'],cols=5){
  const a=counts.flatMap((n,i)=>range(n,()=>i)),rows=Math.ceil(a.length/cols);
  const d=Math.min(28,144/cols,88/Math.max(1,rows)),r=d*.44;
  return box(3,3,154,96,grey,'#203640')+a.map((v,j)=>{
   const x=80+d*(j%cols-(Math.min(cols,a.length)-1)/2),y=51+d*(Math.floor(j/cols)-(rows-1)/2);
   return dot(x,y,r,[blue,gold,green,red][v])+text(x,y+r*.38,labels[v],bg,Math.min(15,r*1.28,3*r/Math.max(1,labels[v].length)));
  }).join('');
 }

 // 每個容器的液高以同一比例尺換算。可傳入標線、圖例及粒子。
 function beaker(x,title,legend,h=76,inside='',color='#24465a'){
  return group(x,0,text(0,29,title,white,17)+box(-62,170-h,124,h,'none',color,0)+
   path('M-72 48L-63 56V171Q0 177 63 171V56L72 48')+line(-61,170-h,61,170-h,blue)+
   join(5,j=>line(-63,72+j*19,-52,72+j*19,grey,1.5))+inside+text(0,207,legend,gold,16));
 }
 function mixture(a,b,caption){
  return beaker(83,...a)+beaker(277,...b)+text(180,115,caption,white,21);
 }
 function columns(head,names,values,unit=''){
  const max=Math.max(...values);
  return text(180,25,head,white,16)+bars(names,values,max,1,unit);
 }
 function scale(x,m,unit){
  return group(x,0,box(-71,113,142,77,grey,'#2c3232')+line(-60,101,60,101,white,5)+line(0,101,0,113,white,5)+box(-62,129,124,44,grey,bg)+text(0,157,m+' '+unit,green,17));
 }
 // 一般題只保存參數。作答後才繪製，避免題庫展開時建立大量 SVG。
 const solutions={
  pressure(gas,left,level,wet=false){
   const dy=level==='高於'?-35:level==='低於'?35:0;
   const h=114+dy,l=left?h:114,r=left?114:h;
   const art=wet?path('M30 85V184H330V85M112 159V32H248V159')+
     path(`M32 114H110V${h}H250V114H328V182H32Z`,'none',0,'','#24465a')+
     path(`M30 114H111M249 114H330M112 ${h}H248`,blue)+text(180,59,gas+' ＋ 水蒸氣')+text(68,72,'大氣'):
    path('M52 48V166Q52 190 77 190H283Q308 190 308 166V48M109 48V134H251V48')+
     path(`M54 ${l}H107V136H253V${r}H306V165Q306 188 283 188H77Q54 188 54 165Z`,'none',0,'','#24465a')+
     line(52,l,109,l,blue)+line(251,r,308,r,blue)+text(81,30,left?gas:'大氣')+text(279,30,left?'大氣':gas);
   return art+line(48,Math.max(h,114),310,Math.max(h,114),gold,1.6,'4 4')+
     text(180,217,(wet?'管內總壓':'氣體壓力')+ (dy<0?' ＜ ':dy>0?' ＞ ':' ＝ ')+'大氣壓',gold);
  },
  heat(out){
   const y=out?143:61,z=204-y;
   return text(180,24,'相對焓',grey)+line(29,37,29,178)+line(46,z,148,z,blue,4)+line(212,y,314,y,blue,4)+
     text(98,z-13,'初態')+text(262,y-13,'終態')+line(148,z,190,z,grey,1,'4 4')+line(190,y,212,y,grey,1,'4 4')+arrow(180,z,180,y)+text(180,211,out?'系統放熱　ΔH ＜ 0':'系統吸熱　ΔH ＞ 0',gold);
  },
  crystal(w,evap,high,low){
   const start=w*high/100,end=(w-evap)*low/100;
   return table([['質量（g）','水','已溶溶質'],['原飽和液',w,fmt(start)],['溶液',w-evap,fmt(end)]],2)+
    text(180,195,'析晶量　'+fmt(start)+' − '+fmt(end)+' ＝ '+fmt(start-end)+' g',gold,16);
  },
  spectrum(high,low,series){
   const y=n=>180-23*(n-1);
   return join(7,i=>line(66,y(i+1),222,y(i+1),i+1===low?gold:grey)+text(35,y(i+1)+5,'n='+ (i+1),white,14))+
    arrow(147,y(high),147,y(low),gold)+text(282,76,series+'系',gold)+text(282,110,'約 '+Math.round(91.18/(1/low**2-1/high**2))+' nm')+
    text(180,216,'能階間距未按比例',grey,14);
  },
  barrier(a,b,peak,reverse){
   const y=v=>183-v*1.15,start=reverse?b:a;
   return trace(t=>[36+288*t,y((t<.5?a:b)+(peak-(t<.5?a:b))*Math.sin(Math.PI*t)**2)])+
     line(180,y(peak),reverse?290:70,y(peak),grey,1,'3 3')+arrow(reverse?290:70,y(start),reverse?290:70,y(peak))+
     text(180,y(peak)-12,peak+' kJ/mol',gold)+text(44,y(a)+23,a)+text(316,y(b)+23,b)+
     text(180,218,(reverse?'逆':'正')+'反應活化能　'+(peak-start)+' kJ/mol',gold);
  },
  equilibrium(q,k){
   return text(180,32,'比較反應商與平衡常數')+text(180,90,q+(q<k?' ＜ ':q>k?' ＞ ':' ＝ ')+k,gold,22)+
    text(70,157,'反應物')+text(290,157,'生成物')+(q===k?text(180,157,'⇌',green,30):arrow(q<k?115:245,151,q<k?245:115,151,green))+
    text(180,211,q===k?'已達平衡':q<k?'淨反應向右':'淨反應向左',green);
  },
  cell(pair){
   const right=pair[0].E<pair[1].E;
   return join(2,j=>{const x=87+j*186,anode=right===(j===0);
    return text(x,41,pair[j].name)+box(x-66,60,132,109,grey,'#223138')+text(x,93,anode?'陽極　氧化':'陰極　還原',anode?gold:blue)+text(x,134,fmt(pair[j].E)+' V');})+
    text(180,89,'e⁻',green)+arrow(right?158:202,114,right?202:158,114,green)+text(180,209,'電池電位　'+fmt(Math.abs(pair[0].E-pair[1].E))+' V');
  },
  polymer(m,r){
   return text(180,27,'單體',grey)+text(180,62,m,gold,23)+arrow(180,78,180,124)+text(249,106,'加成聚合',grey,15)+
    text(180,166,r,blue,20)+path('M62 136H53V184H62M298 136H307V184H298')+text(320,193,'n')+text(180,215,'雙鍵變單鍵，側基保留',white,15);
  },
  layers(x,d){
   const top=d<1?x:'水',lower=d<1?'水':x;
   return path('M102 16V33Q25 85 108 155V193H120V155Q203 85 126 33V16')+path('M75 89H153Q149 120 114 151Q79 120 75 89Z','none',0,'',lower==='水'?'#24465a':'#624827')+
     line(75,89,153,89,blue)+line(95,171,133,171)+line(147,60,196,60,grey)+line(143,118,196,118,grey)+
     text(252,65,'上層　'+top,white,15)+text(252,123,'下層　'+lower,gold,15)+text(180,217,'開啟活栓後，下層先流出',gold);
  }
 };
 const solve=(name,...args)=>canvas(solutions[name](...args));
 const apparatus={beaker,mixture,columns,scale};
 const choices=(values,draw,describe=String)=>values.map(v=>[describe(v),draw(v)]);
 function numbers(n,step=1,unit='',min=0){
  const values=[n];for(let i=1;values.length<4;i++)for(let a of [n-i*step,n+i*step])if(a>=min-1e-7&&values.length<4)values.push(a);
  return values.map(v=>fmt(v)+(unit?' '+unit:''));
 }
 const motion=new Set('B2-G03 B2-G05 I-2-G05 I-2-G09 I-3-G10 II-1-G03 II-2-G07 II-3-G03 II-3-G04 II-3-G07 III-1-G09 III-3-G03 IV-2-G08 IV-2-G09 IV-2-G12 V-3-G06'.split(' '));
 const shortAnswer=new Set('B1-T01 B2-T01 B4-G03 I-1-G06 I-1-G07 I-1-T01 I-2-G06 I-2-G07 I-3-G08 I-3-G11 II-2-G06 II-3-T01 III-1-G07 III-2-G06 III-2-G07 III-2-G08 IV-1-G02 IV-2-G11 IV-2-G14 IV-2-T01 IV-3-G03'.split(' '));
 function animated(code,i){
  if(!motion.has(code))return false;
  if(['I-2-G05','I-3-G10'].includes(code))return i<4||i>=8;
  if(code==='III-3-G03')return i%6!==0;
  return true;
 }
 const chapters={},byKey=new Map();
 function add(code,title,make,numeric=false,n=12){
  const chapter=code.split(/-[GT]\d+/)[0];
  if(byKey.has(code))throw Error(code);
  const def={code,title,make,numeric,n};
  (chapters[chapter]??=[]).push(def);byKey.set(code,def);
 }
 function build({code,title,make,numeric},i){
  const [question,body,options,basis,steps,frame,alt,note,settings]=make(i);
  const images=Array.isArray(options[0]);
  const forcedOpts=images?options.map(o=>o[0]):options.map(String);
  const answer=forcedOpts[0],id=code+'-'+i;
  if(new Set(forcedOpts).size!==4||forcedOpts.length!==4||!frame||!steps||body&&!alt)throw Error(id+JSON.stringify(forcedOpts));
  const diagram=body?{chem:id,alt,body:canvas(body)}:null;
  return {type:title,_templateId:code,question,diagram,answer,forcedOpts,displayMode:'text',numeric,...settings,
   familyId:id,figureId:body?id:undefined,panels:images?Object.fromEntries(options.map(([key,b])=>[key,panel(b)])):null,
   chemExplanation:true,visualNote:note||basis,correctReason:steps,showExplanation:true,
   ...(animated(code,i)?{visualFrame:u=>canvas(frame(u))}:shortAnswer.has(code)?{}:{solutionSVG:canvas(frame(1))}),
   explanation:{basis,steps,conclusion:answer,labels:['原理','推理','答案']},
};
 }
 function fill(all,required){
  for(const k of required){const d=byKey.get(k);if(d)all[k]=range(d.n,i=>build(d,i))}
 }
 return {...apparatus,solve,motion,animated,chapters,byKey,fill,add,build,white,blue,gold,green,red,grey,bg,fmt,range,join,text,box,dot,path,line,arrow,trace,group,portion,plot,bars,table,particles,choices,numbers};
})();
