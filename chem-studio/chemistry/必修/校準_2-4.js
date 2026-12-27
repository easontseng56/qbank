(({unit,second,nums,grid,V})=>{
 const {text,line,arrow,gold,blue,green,grey,fmt}=V;
 unit('2-4',[
  ['熱效應與熱化學反應式','系統與外界的熱量|焓階圖與反應熱|係數、方向與物態'],
  ['熱量與反應計量','反應熱與用量互推|等量燃料比較']
 ],(add,push,old,family)=>{
   const P=second(),R=CalibrationReactions,clean=s=>s.replace(/-(?=\d)/g,'−');
   for(const [i,q] of P.reactionHeat.filter(q=>q._templateId.endsWith(':sign')).entries()){
     const [eq,h]=q.question.split('。')[0].split('，ΔH＝'),d=parseFloat(h),sides=eq.split('→');
     const terms=sides.flatMap((side,k)=>side.split('＋').map(s=>[s.replace(/^\d+/,'').replace(/\((?:[gls]|石墨)\)$/,''),parseInt(s)||1,k]));
     for(const rev of [0,1]){
       const D=rev?-d:d,eqn=rev?sides.slice().reverse().join('→'):eq,lead=eqn+'，ΔH＝'+fmt(D)+' kJ。';
       const r=D<0,why='正向反應的 ΔH '+(r?'小於零，系統放熱，外界吸熱':'大於零，系統吸熱，外界放熱')+'。逆向時熱流相反。';
       for(const [j,[ask,opts]] of [['正向反應的熱效應',['放熱','吸熱']],['逆向反應的熱效應',['吸熱','放熱']],['正向反應時，外界的熱量變化',['吸熱','放熱']],['總焓較高的一側',['反應物','生成物']]].entries())
         add('A01',1,'effect:'+i+':'+rev,lead+'定壓下，'+ask+'為何？',opts[r?0:1],opts,'以反應物質為系統。定壓且只作體積功時，系統吸收的熱量等於焓變。',why);
       for(const [idx,[f,c,k]] of terms.entries()){
         const M=R.mass(R.countAtoms(f)),action=rev===k?'消耗':'生成',flow=D<0?'放出':'吸收';
         for(const u of ['g','mol'])for(const back of [0,1]){
           const pair=['heat',i,rev,idx,u,back].join(':');
           family('B01',u==='g'?2:1,pair,8,j=>{
             const n=[0.5,0.125,0.25,1,1.5,2,3,4][j],m=n*c,v=m*(u==='g'?M:1),heat=n*Math.abs(D),val=back?v:heat,un=back?' '+u:' kJ';
             const t=lead+(u==='g'?f+' 的莫耳質量為 '+M+' g/mol。':'')+(back?flow+' '+fmt(heat)+' kJ 時，'+action+'多少 '+u+' '+f+'？':action+' '+fmt(v)+' '+u+' '+f+' 時，'+flow+'多少熱量？');
             const step=back?fmt(heat)+' ÷ '+Math.abs(D)+' × '+c+'＝'+fmt(m)+' mol。'+(u==='g'?fmt(m)+' × '+M+'＝'+fmt(v)+' g。':''):(u==='g'?fmt(v)+' ÷ '+M+'＝'+fmt(m)+' mol。':'')+fmt(m)+' ÷ '+c+' × '+Math.abs(D)+'＝'+fmt(heat)+' kJ。';
             return [t,fmt(val)+un,nums(un,val*c,val/c,2*val,val/2,3*val,val*4),action+' '+c+' mol '+f+' 對應'+flow+' '+Math.abs(D)+' kJ。',step,null,true]
           });
         }
       }
     }
   }
   for(const q of P.thermoB){
     const id=q._templateId.split(':').pop();
     add('A03',id==='flip'?1:2,id+q.question.split('。')[0],clean(q.question),clean(q.answer),q.forcedOpts.map(clean),id==='phase'?'物態不同時須計入相變化的熱量。':'逆寫反應式時焓變變號，係數同比例改變時焓變也同比例改變。',clean(q.correctReason),null,q.numeric);
   }
   for(const a of [50,100,200,350])for(const b of [40,100,180,260,400]){
     const d=b-a,draw=(hide,sol=false)=>{
       const y=x=>175-125*x/400;
       const points=[[50,145,a,'反應物'],[213,310,b,'生成物']];
       return text(65,20,'相對焓 (kJ)',gold,14)+arrow(32,190,32,32,grey)+points.map(([l,r,v,s],i)=>line(l,y(v),r,y(v),i?green:blue,4)+text((l+r)/2,y(v)-13,hide===i?'？':v,i?green:blue,17)+text((l+r)/2,211,s)).join('')+line(145,y(a),213,y(b),grey,1.5,'5 4')+(sol?text(242,24,(hide===3?'逆向':'正向')+' ΔH＝'+fmt(hide===3?-d:d)+' kJ',gold):'')
     };
     for(const j of [0,1,2,3]){
       const value=[a,b,d,-d][j],ask=['反應物的總焓','生成物的總焓','正反應的 ΔH','逆反應的 ΔH'][j];
       const why='正反應 ΔH＝'+b+' − '+a+'＝'+fmt(d)+' kJ。'+(j===3?'逆反應為 '+fmt(-d)+' kJ。':j<2?ask+'為 '+value+' kJ。':d===0?'兩側總焓相同。':d>0?'系統吸熱。':'系統放熱。');
       add('A02',j===2?1:2,'level:'+a+':'+b,(j<2?'正反應 ΔH＝'+fmt(d)+' kJ。':'')+'依圖求'+ask+'。',fmt(value)+' kJ',nums(' kJ',a,b,d,-d,a+b,a+Math.abs(d),0,2*a),'正反應 ΔH＝生成物總焓 − 反應物總焓。',why,[draw(j),'焓階圖，'+(j===0?'反應物未知':j===1?'生成物未知':'正反應由左往右'),draw(j===3?3:-1,true)],true);
     }
   }
   for(const [n,k] of [['甲烷完全燃燒',1],['木炭完全燃燒',1],['生石灰加水',1],['酸鹼中和（強酸與強鹼的稀溶液）',1],['碳酸鈣受熱分解',0],['水蒸氣凝結',1],['冰熔化',0],['乾冰昇華',0],['硝酸銨溶於大量水',0],['氫氧化鈉固體溶於大量水',1]]){
     const ans=k?'放熱':'吸熱';
     add('A01',1,'case:'+n,'定壓下，以發生變化的物質為系統。'+n+' 時，外界如何與系統交換熱量？',k?'從系統吸熱':'向系統放熱',['從系統吸熱','向系統放熱','沒有熱量交換'],'系統和外界交換的熱量等大、方向相反。',n+' 為'+ans+'過程，ΔH '+(k?'＜':'＞')+' 0，熱量由'+(k?'系統傳至外界。':'外界傳至系統。'));
   }
   const seen=new Set();
   for(const q of P.energyB.filter(r=>r.diagram)){
     const [,x,y]=q.diagram.rows,key=[x[0],y[0]].sort().join('/');
     if(seen.has(key))continue;seen.add(key);
     const fig=grid(['燃料','M (g/mol)','熱量 (kJ/mol)'],[x,y]);
     for(const [label,byMass,dir] of [['等質量，何者放熱較多',1,1],['等莫耳數，何者放熱較多',0,1],['等熱量，何者所需質量較少',1,1],['等熱量，何者所需莫耳數較多',0,-1],['等質量，何者放熱較少',1,-1],['等熱量，何者所需質量較多',1,-1]]){
       const score=r=>r[2]/(byMass?r[1]:1),why=[x,y].map(r=>r[0]+' 每'+(byMass?'克放熱 '+r[2]+' ÷ '+r[1]+' ≈ ':'莫耳放熱 ')+fmt(score(r))+' kJ').join('，');
       const v=dir*(score(x)-score(y));
       add('B02',byMass?2:1,'fuel:'+key,'表列相同條件下完全燃燒的放熱量和莫耳質量 M。'+label+'？',v===0?'相同':v>0?x[0]:y[0],[x[0],y[0],'相同'],'先比較每單位的放熱量，同樣放熱時，單位放熱較多者用量較少。',why+'。',fig);
     }
   }
 });
})(CoreChem);