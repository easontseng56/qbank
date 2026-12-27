(({unit,second,grid,ratio,nums,V})=>{
 const {text,line,path,dot,gold,blue,white,green,grey,fmt}=V;
 unit('2-3',[
  ['反應式與守恆','配平與反推化學式|秤量與系統邊界'],
  ['反應計量','係數比與用量互推|限量、剩餘與補加|氣體反應後的體積'],
  ['反應前後的圖表','粒子圖與係數|用量曲線與轉折點']
 ],(add,push,old,family)=>{
   const R=CalibrationReactions,P=second(),rx=CalibrationB2.reactions(CALIBRATION_EXTENSION_DATA.stoichiometry);
   const gases=new Set('H₂ O₂ N₂ Cl₂ HCl NH₃ CH₄ C₂H₆ C₃H₈ C₄H₁₀ C₂H₄ C₂H₂ NO NO₂ CO CO₂ SO₂ N₂O H₂O'.split(' '));
   const mols=new Set(CoreChem.materials().filter(r=>r.kind==='分子量').map(r=>r.name).concat(['C₂H₅OH','CH₃OH','HNO₃','H₂SO₄']));
   const sum=r=>r.reduce((a,b)=>a+b,0);
   for(const [id,{equation:eq,terms}] of rx.entries()){
     const n=eq.split('→')[0].split('＋').length;
     const f=terms.map(t=>t[0]),c=terms.map(t=>t[1]),M=f.map(t=>R.mass(R.countAtoms(t)));
     const basic=eq.replace(/\d+/g,''),solution='依各元素原子數守恆配平為 '+eq+'，係數依序為 '+c.join('、')+'。';
     const rules='只調整化學式前的係數，不能改變下標。';
     const key='bal:'+id;
     for(const [j,v] of [...c,sum(c)].entries()){
       add('A01',f.length>3?2:1,key,basic+'。配成最簡正整數係數後，'+(j===f.length?'所有係數總和':f[j]+' 的係數')+'為何？',v,nums('',...c,1,2,3,4,5),rules,solution+(j===f.length?'合計 '+v+'。':''),null,true);
     }
     for(const factor of [0,1,2]){
       const check=factor===0?eq.replace(/^([0-9]*)/,m=>String((+m||1)+1)):factor===1?eq:eq.replace(/(^|＋|→)(\d*)/g,(_,s,n)=>s+2*(+n||1));
       const answers=['原子數不守恆','已配成最簡正整數比','已守恆但可以約分'];
       add('A01',2,key,'檢查 '+check+' 的係數，判斷下列何者正確。',answers[factor],answers,rules,solution+['題中的 '+f[0]+' 多了一份。','題中各係數的最大公因數為 1。','題中所有係數可同除以 2。'][factor]);
     }
     const a=sum(c.slice(0,n)),b=sum(c.slice(n));
     add('A01',1,key,basic+'。依此反應，消耗和生成的總莫耳數何者較大？',a===b?'相等':a>b?'消耗較多':'生成較多',['相等','消耗較多','生成較多'],'配平後比較兩側係數和。',solution+'反應物為 '+a+'，生成物為 '+b+'。');
     const action=i=>i<n?'消耗':'生成';
     const units=i=>['mol','g',...(mols.has(f[i])?['個']:[]),...(gases.has(f[i])&&f.every(g=>gases.has(g))?['L']:[])];
     const scale=(i,u)=>u==='mol'?1:u==='g'?M[i]:u==='個'?6:24;
     const str=(v,u)=>fmt(v)+(u==='個'?' × 10²³ 個':' '+u);
     for(const i of f.keys())for(const j of f.keys())if(i!==j){
       const why=action(i)+f[i]+' 與'+action(j)+f[j]+' 的莫耳數比為 '+ratio(c[i],c[j])+'。';
       for(const mass of [false,true]){
         const x=c[i]*(mass?2*M[i]:1),y=c[j]*(mass?2*M[j]:1);
         const note=mass?'兩者莫耳質量依序為 '+M[i]+'、'+M[j]+' g/mol。':'';
         add('B01',mass?2:1,'ratio:'+id+':'+i+':'+j,eq+'。'+action(i)+f[i]+' 與'+action(j)+f[j]+' 的'+(mass?'質量':'莫耳數')+'最簡比為何？'+note,ratio(x,y),[ratio(y,x),ratio(c[i],c[j]),'1：1','1：2','2：1','2：3'],'莫耳數比看係數，質量比再乘各自的莫耳質量。',why+(mass?'質量比為 '+x/2+'：'+y/2+'＝'+ratio(x,y)+'。':''),null,true);
       }
       for(const u of units(i))for(const v of units(j)){
         if(u==='L'&&v==='L')continue;
         const par='rx:'+id+':'+i+':'+j+':'+u+':'+v;
         family('B01',u===v&&u==='mol'?1:2,par,7,k=>{
           const z=[0.5,0.25,0.1,1,1.5,2,3][k],given=z*c[i]*scale(i,u),want=z*c[j]*scale(j,v);
           const note=[u==='g'?f[i]+' 的莫耳質量為 '+M[i]+' g/mol':'',v==='g'?f[j]+' 的莫耳質量為 '+M[j]+' g/mol':'',[u,v].includes('個')?'每莫耳有 6 × 10²³ 個分子':'',[u,v].includes('L')?'所求或已知體積的氣體單獨量測，不凝結，莫耳體積取 24 L/mol':''].filter(Boolean).join('，');
           const t=eq+'。'+action(i)+str(given,u)+' '+f[i]+(u==='個'?' 分子':'')+'時，'+action(j)+f[j]+({g:' 幾克',mol:' 幾莫耳',個:' 幾個分子',L:' 幾公升'})[v]+'？'+(note?note+'。':'');
           const guide='先轉成莫耳數，再依反應係數換算。';
           const step=(u==='mol'?'':f[i]+' 為 '+fmt(given)+' ÷ '+scale(i,u)+'＝'+fmt(c[i]*z)+' mol。')+why+f[j]+' 為 '+fmt(c[i]*z)+' × '+c[j]+' ÷ '+c[i]+'＝'+fmt(c[j]*z)+' mol。'+(v==='mol'?'':'再乘 '+scale(j,v)+(v==='個'?' × 10²³':'')+'，得 '+str(want,v)+'。');
           return [t,str(want,v),[z*c[i]*scale(j,v),want*c[i]/c[j],want*2,want/2,want*3,want*4].map(w=>str(w,v)),guide,step,null,true];
         });
       }
     }
     if(n!==2)continue;
     for(const extra of [-1,0,1])for(const z of [1,2,3]){
       const x=(z+Math.max(extra,0))*c[0],y=(z+Math.max(-extra,0))*c[1],rest=[x-z*c[0],y-z*c[1]],pair='lim:'+id+':'+x+':'+y;
       const intro=eq+'。起初只有 '+x+' mol '+f[0]+' 和 '+y+' mol '+f[1]+'，只按上式反應至不能繼續。';
       const rule='各反應物莫耳數除以係數，取較小值。',why=x+' ÷ '+c[0]+'＝'+x/c[0]+'，'+y+' ÷ '+c[1]+'＝'+y/c[1]+'。消耗 '+z*c[0]+' mol '+f[0]+' 和 '+z*c[1]+' mol '+f[1]+'。';
       add('B02',1,pair,intro+'哪種反應物有剩餘？',extra>0?f[0]:extra<0?f[1]:'恰好用完',[f[0],f[1],'恰好用完'],rule,why+'分別剩 '+rest.join('、')+' mol。');
       for(const j of f.keys()){
         const v=j<n?rest[j]:z*c[j];
         add('B02',2,pair,intro+'最後有幾莫耳 '+f[j]+'？',v+' mol',nums(' mol',0,x,y,z,c[j],v+1,v+2,v+3),rule,why+(j<n?'剩餘 '+[x,y][j]+' − '+z*c[j]:'生成 '+z+' × '+c[j])+'＝'+v+' mol。',null,true);
         if(j<n)add('B02',2,pair,eq+'。起初只有反應物，生成 '+z*c[n]+' mol '+f[n]+' 後仍有 '+v+' mol '+f[j]+'，起初有幾莫耳 '+f[j]+'？',[x,y][j]+' mol',nums(' mol',v,z*c[j],v+1,v+2,v+3,v+4),'起初的量＝反應消耗量＋剩餘量。','消耗 '+z*c[n]+' × '+c[j]+' ÷ '+c[n]+'＝'+z*c[j]+' mol。加回 '+v+' mol，得 '+[x,y][j]+' mol。',null,true);
       }
       if(f.every(s=>gases.has(s))&&f.includes('H₂O')&&f.indexOf('H₂O')>=n){
         const steam=z*c[f.indexOf('H₂O')],dry=sum(rest)+z*b-steam;
         for(const cond of [true,false]){
           const v=dry+(cond?0:steam);
           add('B03',2,pair,eq+'。起初 '+x+' L '+f[0]+' 與 '+y+' L '+f[1]+' 充分反應。'+(cond?'水凝結後忽略水蒸氣':'水全部保持氣態')+'，其餘氣體不凝結且不再反應。各體積折算到相同溫壓，反應後氣體共幾公升？',v+' L',nums(' L',dry,dry+steam,x+y,steam,v+1,v+2,v+3),'同溫同壓下，以係數比計算氣體消耗和生成的體積。','反應物剩 '+sum(rest)+' L，水蒸氣相當於 '+steam+' L，其他生成氣體為 '+(dry-sum(rest))+' L。'+(cond?'扣除水':'計入水')+'後為 '+v+' L。',null,true);
         }
       }
     }
   }
   for(const k of ['balance','yieldMass','diagramB','excessB'])for(const q of P[k]){
     const id=q._templateId.split(':').pop();
     const code=k==='balance'?'A01':k==='yieldMass'&&id==='inventory'?'A02':k==='diagramB'?'C01':id==='add'?'B02':null;
     if(!code)continue;
     let art=null;
     if(q.diagram){let [h,...rows]=q.diagram.rows;
       rows=rows.map(r=>[String(r[0]).replace('減少或增加的分子數','分子數變化').replace('（g）',' (g)'),...r.slice(1)]);
       if(h.length>4&&k==='yieldMass'){
         const r=rows;rows=h.slice(1).map((s,i)=>[s,r[0][i+1],r[1][i+1]]);h=['物質','反應前 (g)','反應後 (g)'];
       }
       if(k==='diagramB'&&rows[0].some(x=>String(x).includes('●'))){
         const data=rows[0];const plot=h.slice(1).map((name,i)=>{
           const n=(data[i+1].match(/●/g)||[]).length,y=55+i*60;
           return text(60,y+4,name,white,16)+(n?V.join(n,j=>dot(121+j%5*43,y+(Math.floor(j/5)*23)-(n>5?11:0),8,[blue,gold,green][i])):text(205,y+5,'無',grey));
         }).join('');
         art=[text(180,21,h[0]+'的分子',gold)+plot,JSON.stringify(q.diagram.rows)];
       }else art=grid(h,rows,rows.map(r=>r.map(x=>x==='？'?q.answer:x)));
     }
     add(code,code==='A01'?1:2,id+q.question+(q.figureId||JSON.stringify(q.diagram||'')),q.question,q.answer,q.forcedOpts,{A01:rulesText(),A02:'密閉系統的總質量不變。',C01:'按反應式的最簡係數比換算整組粒子。',B02:'先求恰好完全反應的量，再扣除已有的量。'}[code],q.correctReason,art,q.numeric);
   }
   for(const [f,m] of [['碳酸鈣',100],['碳酸鎂',84],['碳酸鈉',106],['碳酸氫鈉',84]])for(const z of [0.05,0.1,0.2])for(const pct of [50,80,100]){
     const pure=m*z,total=pure*100/pct,lost=fmt(z*44),after=fmt(150-z*44);
     const why='逸出 '+lost+' g CO₂，即 '+z+' mol。'+f+' 的質量為 '+z+' × '+m+'＝'+fmt(pure)+' g，純度為 '+fmt(pure)+' ÷ '+fmt(total)+' × 100%＝'+pct+'%。';
     for(const rev of [false,true]){
       const a=rev?+after:pct,u=rev?' g':'%';
       add('A02',2,'open:'+f+z+'-'+pct,'開口容器中，'+fmt(total)+' g '+f+' 試樣與過量鹽酸完全反應，雜質不反應。每 '+m+' g 純品生成 44 g CO₂，只有 CO₂ 全部逸出。反應前總質量 150 g，'+(rev?'純度為 '+pct+'%，反應後總質量為何？':'反應後總質量為 '+after+' g，純度為何？'),a+u,nums(u,...(rev?[150,150+z*44,150-pure,150-total,140]:[50,80,100,20,40])),'開口容器減輕的質量等於逸出氣體質量。',rev?'純品 '+fmt(pure)+' g，生成 '+fmt(pure)+' ÷ '+m+' × 44＝'+lost+' g CO₂，最後為 '+after+' g。':why,null,true);
     }
   }
   function rulesText(){return '左右兩側每種原子的數目都必須相同。'}
   for(const [k,code] of [['B2-G03','C01'],['B2-G04','C01'],['B2-G05','A02'],['B2-T01','B03']]){
     const d=V.byKey.get(k);for(let i=0;i<d.n;i++)push(code,{...V.build(d,i),studyLevel:2});
   }
   for(const m of [2,3,4,6])for(const h of [2,4,6])for(const added of [m/2,m,1.5*m]){
     const v=Math.min(added/m,1)*h,left=Math.max(0,added-m),pair='plot:'+m+':'+h+':'+added;
     const draw=sol=>line(48,185,333,185)+line(48,185,48,32)+text(46,22,'C (mol)',blue)+text(274,222,'加入 B (mol)',white,14)+path('M48 185 L180 53 H312',blue,3)+line(48,53,180,53,grey,1,'4 3')+text(32,58,h)+[0,1,2,3,4].map(i=>text(48+i*66,202,i*m/2,white,13)+line(48+i*66,185,48+i*66,181)).join('')+line(180,53,180,185,grey,1,'4 3')+(sol?dot(48+132*added/m,185-v*132/h,5,gold)+text(187,35,'恰好反應需 '+m+' mol B',green,14):'');
     for(const [label,y] of [['生成多少 C',v],['剩下多少 B',left],['還要補加多少 B 才能讓 A 完全反應',Math.max(0,m-added)]]){
       add('C02',2,pair,'向固定量 A 加入 B 生成 C，每次均充分反應。共加了 '+added+' mol B 時，'+label+'？',y+' mol',nums(' mol',0,m,h,added,m/2,y+1,y+2,y+3),'轉折點表示 A 恰好用完。','B 加到 '+m+' mol 後，C 不再增加。加入 '+added+' mol 時，消耗 '+Math.min(added,m)+' mol B，生成 '+v+' mol C，剩 '+left+' mol B。',[draw(false),'轉折點 '+m+'、'+h,draw(true)],true);
     }
   }
 });
})(CoreChem);