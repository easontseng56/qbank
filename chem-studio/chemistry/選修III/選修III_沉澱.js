(()=>{
 const {add,white,blue,gold,green,red,grey,bg,fmt,range,join,text,box,dot,path,line,arrow,trace,group,portion,plot,bars,table,particles,choices,numbers}=window.ChemVisual;

 const map=([a,b,s])=>particles([a,b,s],['+','−','固'],5);
 const desc=([a,b,s])=>`陽離子${a}、陰離子${b}、沉澱${s}份`;
 const mix=(a,b)=>group(9,49,map([a,0,0]))+group(191,49,map([0,b,0]))+text(88,32,'Ag⁺',blue)+text(270,32,'Cl⁻',gold)+text(180,107,'＋')+text(180,189,'每個符號代表相同的莫耳數',grey);
 add('III-2-G03','混合後的離子與沉澱',i=>{
  const a=2+i%4,b=3+Math.floor(i/4)+(i%2),s=Math.min(a,b);
  const opts=[[a-s,b-s,s],[a,b,0],[a-s+1,b-s+1,s-1],[a-s,b-s,s*2]];
  return ['將兩杯溶液混合，忽略AgCl的溶解度及旁觀離子。哪張圖的粒子數正確？「固」代表一份AgCl，位置不表示沉降高度。',mix(a,b),choices(opts,map,desc),
   'Ag⁺與Cl⁻按1：1形成AgCl沉澱。',`${a}份Ag⁺與${b}份Cl⁻配成${s}份AgCl，剩下${a-s}份Ag⁺及${b-s}份Cl⁻。`,
   u=>{const n=Math.round(s*u);return group(36,12,map([a-n,b-n,n]),1.8)+text(180,221,`已形成${n}份AgCl`,gold)},`Ag⁺有${a}份，Cl⁻有${b}份。`];
 });
 // 橫軸為滴入量，各圖在相同位置標示當量點。
 for(const ion of [false,true])add(ion?'III-2-G05':'III-2-G04',ion?'滴加後的游離離子量':'沉澱量與滴加體積',i=>{
  const c=1+Math.floor(i/4),a=c*(2+i%4),v=a/c,t=i%2?1/3:2/3;
  const reagent=i%3===0?'NaCl':'KCl',remaining=i%3===2;
  const fs=[x=>.85*Math.min(x/t,1),x=>.85*Math.min(x/(1-t),1),x=>.85*Math.max(1-x/t,0),x=>.85*Math.max((x-t)/(1-t),0)];
  fs.push(x=>.85*Math.max(1-x/(1-t),0),x=>.85*Math.max((x-(1-t))/t,0));
  const j=ion?remaining?2:3:0,pool=ion?[2,3,4,5]:[0,1,2,3],idx=[j,...pool.filter(x=>x!==j)];
  const mark=i%2?'第一':'第二',opposite=i%2?'第二':'第一';
  const target=ion?remaining?'Ag⁺':'Cl⁻':'AgCl沉澱';
  const vol=+(v/t).toFixed(2),breaks=[vol/3,vol*2/3].map(x=>+x.toFixed(2));
  function pic(k,u=1){return plot(fs[k],u)+[1,2].map(h=>line(14+134*h/3,9,14+134*h/3,90,grey,1,'3 4')).join('')}
  const data=[['起初Ag⁺','滴入溶液', '總滴入體積'],[a+' mmol',c+' M '+reagent,vol+' mL'],['虛線（mL）',...breaks]];
  return [`向AgNO₃溶液滴入圖示溶液，只考慮AgCl沉澱反應，忽略溶解與錯合。哪一圖符合${target}的莫耳數隨滴入體積的變化？圖中兩條虛線各標示一次滴入體積。`,table(data),
   choices(idx,k=>pic(k),k=>['上升至'+mark+'線後持平','上升至'+opposite+'線後持平',mark+'線降至零',mark+'線後上升',opposite+'線降至零',opposite+'線後上升'][k]),
   'Ag⁺與Cl⁻以等莫耳數反應，超過當量點才有過量的Cl⁻。',
   `滴入${fmt(v)} mL時Ag⁺恰好用完，${target}${ion?remaining?'降到零後不再改變':'從此時開始增加':'增加至最大量後持平'}。`,
   ()=>group(32,15,pic(j),1.85)+dot(32+1.85*(14+134*t),15+1.85*(ion?90:90-78*.85),5,gold)+text(180,218,`當量點　${a} ÷ ${c} ＝ ${fmt(v)} mL`,gold),data.flat().join('、')];
 });
 add('III-2-G06','共同離子與溶解度',i=>{
  const a=2+i,b=2+i%3,swap=i%2===0;
  const vals=swap?[a,a*b]:[a*b,a];
  const data=[['飽和溶液','甲','乙'],['[X⁻]（mM）',...vals]];
  return ['同溫下，兩杯均有AX固體共存，僅發生AX(s) ⇌ A⁺(aq) ＋ X⁻(aq)。兩杯含不同量的可溶性鹽NaX。[A⁺]甲與[A⁺]乙的比值為何？',window.ChemVisual.mixture(...vals.map((v,j)=>['飽和溶液'+(j?'乙':'甲'),'[X⁻] '+v+' mM',93,join(11,k=>dot(-49+k*10,165,4,white))]),''),
  [swap?b+'：1':'1：'+b,swap?'1：'+b:b+'：1','1：1',(b*b)+'：1'],
  '同溫下，兩杯飽和溶液的[A⁺][X⁻]相同。',`[X⁻]的比為${vals.join('：')}，[A⁺]的比為其倒數，約成${swap?b+'：1':'1：'+b}。`,
  u=>text(180,24,'[A⁺]相對大小')+bars(['甲','乙'],vals.slice().reverse(),a*b,u),data.flat().join('、')];
 },true);
 add('III-2-G07','稀釋與沉澱判斷',i=>{
  const a=3+i,b=2+i%4,k=a*b+((i%3)-1)*2;
  const data=[['溶液','濃度（mM）','體積（mL）'],['AX',a*2,50],['BY',b*2,50]];
  const opts=['有沉澱','恰達飽和，無沉澱','未飽和','不能判斷'],idx=i%3;
  return [`兩種鹽均完全解離為一價離子，只有AY可能沉澱。混合後體積可相加，AY的Ksp＝${k} × 10⁻⁶。混合並達平衡後的情形為何？`,
   window.ChemVisual.mixture(['AX '+a*2+' mM','50 mL'],['BY '+b*2+' mM','50 mL'],'＋'),range(4,j=>opts[(idx+j)%4]),'先計算混合後尚未反應的濃度，再將離子積與溶度積比較。',
   `兩種溶液均稀釋為原濃度的一半，離子積＝${a} × ${b} × 10⁻⁶，${['大於','等於','小於'][idx]}溶度積，因此${opts[idx]}。`,
   u=>text(180,26,'兩者均以10⁻⁶為單位')+bars(['離子積','溶度積'],[a*b,k],Math.max(a*b,k),u),data.flat().join('、')];
 });
 add('III-2-G08','由沉澱質量反推取樣濃度',i=>{
  const n=2+i,v=[20,25,50][i%3],m=n*143.5;
  const draw=u=>text(180,23,'過濾、洗滌後烘乾')+path('M108 67L180 130L252 67Z',white,2)+line(109,67,250,67)+
   join(Math.round(24*u),j=>dot(180+(j%6-2.5)*9,75+Math.floor(j/6)*8,4,white))+
   box(69,139,222,66,grey)+text(180,164,'乾燥AgCl淨重')+text(180,190,fmt(m*u)+' mg',gold,19);
  return [`取NaCl溶液${v} mL，加入過量AgNO₃使Cl⁻完全沉澱。AgCl的莫耳質量為143.5 g/mol，原溶液的莫耳濃度為何？`,draw(1),numbers(n/v,1/v,'M'),
  'AgCl的莫耳數等於取樣時Cl⁻的莫耳數。',`由淨重${m} mg求得AgCl為${n} mmol，除以取樣體積${v} mL，得${fmt(n/v)} M。`,
  u=>draw(u)+text(180,49,`累計${fmt(n*u)} mmol`,gold),`乾燥AgCl淨重${m} mg。`,'逐份累計回收的沉澱及其質量。'];
 },true);


 add('III-2-G09','分步沉澱的分離效果',i=>{
  const a=1+i%4,b=2+Math.floor(i/4),k=a*10**b;
  const ca=[10,10,5,20][i%4],cb=[10,5,10,5][i%4],left=cb/10**b,pct=100*left/ca;
  const data=[['鹽類','AX','BX'],['Ksp（×10⁻¹²）',a,k],['初濃度（mM）',ca,cb]];
  const opts=[pct,pct/10,pct*10,100-pct].map(v=>Number(v.toPrecision(7))+'%');
  return ['向兩種一價陽離子的混合液逐漸加入X⁻，忽略體積變化。當BX剛要沉澱時，溶液中剩餘的A⁺占原有量的百分率是多少？',table(data),opts,
   '兩種難溶鹽共用同一個游離X⁻濃度。此時[A⁺]與[B⁺]的比值等於兩鹽溶度積的比值。',`BX才剛要析出，B⁺尚未減少。[A⁺]＝${cb} × ${a} ÷ ${k}＝${fmt(left)} mM，占原量的${fmt(left)} ÷ ${ca} × 100%＝${opts[0]}。`,
   ()=>table([['濃度（mM）','A⁺','B⁺'],['起初',ca,cb],['BX 將析出',fmt(left),cb],['剩餘比例',opts[0],'100%']],3),data.flat().join('、'),'由AX開始沉澱起，逐漸提高游離X⁻濃度，直到BX即將沉澱。'];
 },true);
})();
