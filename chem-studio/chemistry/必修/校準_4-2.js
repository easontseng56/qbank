(({unit,recall,V})=>{
 const {fmt,box,text,line,dot,join,blue,green,gold,white,bg}=V;
 unit('4-2',[
  ['常見藥品','藥品成分與主要作用|制酸劑與鹽酸的反應'],
  ['肥皂與合成清潔劑','親水端、親油端與去污|皂化與硬水反應']
 ],add=>{
   const meds=[
     ...['碳酸鈣','碳酸鎂','碳酸氫鈉','氫氧化鎂','氫氧化鋁'].map(x=>[x,'中和胃酸',x+'可與胃酸中的鹽酸反應，屬於制酸劑。']),
     ...['阿斯匹靈','布洛芬'].map(x=>[x,'解熱、止痛及消炎',x+'屬於非類固醇消炎止痛藥，具有消炎作用。']),
     ['乙醯胺酚','解熱止痛，消炎作用弱','乙醯胺酚常用於退燒和止痛，消炎作用很弱。'],
     ['青黴素','抑制細菌細胞壁的合成','青黴素屬於抗生素，作用對象是細菌。'],
     ['阿莫西林','抑制細菌細胞壁的合成','阿莫西林屬於青黴素類抗生素，能干擾細菌細胞壁的形成。']
   ];
   recall(add,'A01','drug',['□的主要作用為何？','下列哪種成分的主要作用是「□」？'],meds,'依藥品成分區分制酸劑、解熱止痛藥、消炎止痛藥與抗生素。');
   const salts=[['CaCO₃','CaCl₂',2,1],['MgCO₃','MgCl₂',2,1],['NaHCO₃','NaCl',1,1],['Mg(OH)₂','MgCl₂',2,0],['Al(OH)₃','AlCl₃',3,0]];
   for(const [x,s,h,g] of salts){
     const eq=x+' ＋ '+(h===1?'':h)+'HCl → '+s+' ＋ '+(!g?h:'')+'H₂O'+(g?' ＋ CO₂':'')+'。';
     const rule=g?'碳酸鹽或碳酸氫鹽和過量鹽酸作用，生成鹽、水和二氧化碳。':'金屬氫氧化物和鹽酸中和，生成鹽和水。';
     const product=s+'、H₂O'+(g?'、CO₂':'');
     add('A02',1,'prod:'+x,'制酸成分 '+x+' 與過量鹽酸完全反應，產物為何？',product,salts.map(([a,b,c,d])=>b+'、H₂O'+(d?'、CO₂':'')),rule,eq);
     add('A02',1,'prod:'+x,'哪一種制酸成分與過量鹽酸完全反應，只生成 '+product+'？',x,salts.map(r=>r[0]),rule,eq);
     for(const n of [1,2,3,5])for(const rev of [0,1]){
       const v=rev?n:n*h;
       add('A02',h===1?1:2,'acid:'+x+':'+n,rev?'完全中和 '+n*h+' mmol HCl，需要幾 mmol '+x+'？':n+' mmol '+x+' 完全反應，可中和幾 mmol HCl？',v+' mmol',[1,2,3,4,6].map(m=>n*m+' mmol'),eq,'1 mmol '+x+' 可消耗 '+h+' mmol HCl。'+(rev?n*h+' ÷ '+h:n+' × '+h)+'＝'+v+' mmol。',null,true);
     }
   }
   for(const inside of [0,1])for(const pos of [0,1])for(const head of [0,1])for(const rev of [0,1]){
     if(rev&&(head||pos))continue;
     const phase=['油','水'],ends=['親油端','親水端'],dir=['內','外'],label=['甲','乙'],tail=1-head;
     const draw=sol=>box(10,8,340,214,'none',sol||!rev?(inside?'#574328':'#164256'):'#283036')+
       dot(175,115,67,sol||!rev?(inside?'#164256':'#574328'):'#37444b',white)+
       join(12,j=>{
         const t=j*Math.PI/6,x=Math.cos(t),y=Math.sin(t),r=inside?56:78,s=134-r;
         return line(175+r*x,115+r*y,175+s*x,115+s*y,gold,3)+dot(175+r*x,115+r*y,5,blue);
       })+text(175,121,sol||!rev?phase[inside]+'滴':'？',white,20)+text(55,35,sol||!rev?'外層為'+phase[1-inside]:'外層未知',white,14)+text(180,211,'藍色圓頭為'+(sol?ends[1]:label[head])+'，金色鏈為'+(sol?ends[0]:label[tail]),gold,14);
     const ans=rev?phase[inside]+'滴分散在'+phase[1-inside]+'中':ends[inside^pos];
     const t=rev?'藍色圓頭是親水端。依圖判斷液滴和外層液體的分布。':'依圖中油、水的位置，朝向液滴'+dir[pos]+'側的'+label[(inside^pos)?head:tail]+'端是哪一端？';
     const why='圓頭朝'+dir[1-inside]+'，長鏈朝'+dir[inside]+'，所以內側接觸'+phase[inside]+'，外側接觸'+phase[1-inside]+'。';
     add('B01',rev?2:1,'drop:'+inside+':'+pos+':'+rev,t,ans,rev?['油滴分散在水中','水滴分散在油中']:ends,'親水端接觸水，親油端伸入油中。',why,[draw(false),rev?'藍色親水端朝'+dir[1-inside]:'內側是'+phase[inside]+'，圓頭朝'+dir[1-inside],draw(true)]);
   }

   for(const [f,h] of [['C₁₇H₃₅','COO⁻'],['C₁₅H₃₁','COO⁻'],['C₁₇H₃₃','COO⁻'],['C₁₁H₂₃','COO⁻'],['C₁₂H₂₅','OSO₃⁻'],['C₁₂H₂₅','SO₃⁻'],['C₁₆H₃₃','OSO₃⁻']]){
     for(const j of [0,1]){
       const x=f+h,step=f+' 是非極性的長碳鏈，容易伸入油中。'+h+' 帶電，容易與水作用。';
       const draw=sol=>text(180,45,'界面活性劑陰離子',gold,17)+box(24,78,165,60,gold,'#473625')+text(107,116,f,white,22)+box(189,78,147,60,blue,'#1c394b')+text(262,116,h,white,22)+text(107,173,sol?'親油端':'甲',gold)+text(262,173,sol?'親水端':'乙',blue);
       add('B01',1,'head:'+x,'圖中的'+(j?'親水端':'親油端')+'是哪一部分？',j?'乙':'甲',['甲','乙'],'長碳鏈親油，帶電基團親水。',step,[draw(false),'甲為 '+f+'，乙為 '+h,draw(true)]);
     }
   }
   const soap=[['皂化','油脂與強鹼反應生成甘油和脂肪酸鹽','三酸甘油酯與氫氧化鈉反應，生成甘油和脂肪酸鈉。'],['形成皂垢','脂肪酸根與鈣、鎂離子生成沉澱','硬水中的二價陽離子會使肥皂生成難溶鹽。'],['乳化','使油分散成小滴而不易聚合','親油端伸向油滴，親水端朝水，使小油滴分散於水中。'],['潤濕','降低水的表面張力，使水易鋪展','界面活性劑可使水更容易在布料表面鋪展。']];
   recall(add,'B02','soap',['「□」指哪一種作用？','「□」屬於哪一種作用？'],soap,'區分肥皂的製造、去污作用和硬水中的沉澱。');
   for(const [x,y] of [['NaOH','鈉'],['KOH','鉀']])for(const acid of ['硬脂酸','棕櫚酸','油酸']){
     const f='三'+acid+'甘油酯',a=acid+y;
     add('B02',1,'salt:'+a,f+' 與足量 '+x+' 完全皂化，除甘油外還生成什麼？',a,[acid,acid+(y==='鈉'?'鉀':'鈉'),'甘油三酯','乙酸'+y],'皂化會產生脂肪酸鹽和甘油。',f+' 提供'+acid+'根，'+x+' 提供'+y+'離子，形成'+a+'。');
   }
   for(const [salt,ion,v] of [['CaCl₂','Ca²⁺',2],['MgCl₂','Mg²⁺',2],['Ca(NO₃)₂','Ca²⁺',2],['MgSO₄','Mg²⁺',2],['NaCl','Na⁺',1],['KNO₃','K⁺',1],['Na₂SO₄','Na⁺',1],['KCl','K⁺',1]]){
     const pos=v===2;
     add('B02',1,'scum:'+salt,'水中只含少量 '+salt+'，加入肥皂水。是否因硬水離子形成皂垢？',pos?'會':'不會',['會','不會'],'硬水中的鈣、鎂離子可與脂肪酸根形成難溶鹽。',salt+' 提供 '+ion+'，'+(pos?'每個 '+ion+' 可結合兩個脂肪酸根而形成皂垢。':'沒有鈣、鎂離子，不會產生這類皂垢。'));
   }
   recall(add,'B02','headgroup',['□的主要成分通常為何？','「□」通常屬於哪一類清潔用品？'],[['肥皂','長鏈脂肪酸的鈉鹽或鉀鹽','肥皂含羧酸根，遇硬水容易產生皂垢。'],['常見陰離子合成清潔劑','長鏈烷基硫酸鹽或磺酸鹽','這類清潔劑的鈣、鎂鹽通常較易溶於水，在硬水中仍能去污。']],'從親水端的基團辨認肥皂與合成清潔劑。');
 });
})(CoreChem);