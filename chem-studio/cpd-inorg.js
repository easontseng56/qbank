import { M, X, CHX } from './dsl.js';
const L=CHX.lewis, S=CHX.shape, B=CHX.bond;
// ---- 雙原子與簡單分子 ----
M('F₂','氟','F(F)',{note:'F–F 鍵能小（約 159 kJ/mol），氟是最活潑的非金屬，為淡黃綠色氣體。',ch:B});
M('Cl₂','氯','Cl(Cl)',{note:'黃綠色有毒氣體，可由 MnO₂ 與濃鹽酸加熱製得；與漂白水混用會產生。',ch:B});
M('Br₂','溴','Br(Br)',{note:'常溫下唯一的液態非金屬，暗紅棕色、易揮發。',ch:B});
M('I₂','碘','I(I)',{note:'紫黑色固體，易昇華；遇澱粉呈藍色。',ch:B});
M('HF','氟化氫','H(F)',{note:'H–F 極性最大，分子間氫鍵使沸點異常偏高（19.5 ℃）；水溶液為弱酸，可蝕刻玻璃。',ch:B});
M('HBr','溴化氫','H(Br)',{note:'強酸（氫溴酸），極性小於 HCl。',ch:B});
M('HI','碘化氫','H(I)',{note:'強酸（氫碘酸），H–I 鍵最長最弱，酸性在鹵化氫中最強。',ch:B});
M('CO','一氧化碳','C(#O)',{note:'C≡O 三鍵（其中一條是 O 提供電子的配位鍵）；與血紅素結合力比 O₂ 強，造成中毒。',ch:L});
M('NO','一氧化氮','N(=O)',{note:'奇數電子分子（共 11 個價電子），不遵守八隅體；遇空氣立即氧化成紅棕色 NO₂。',ch:L});
M('ICl','氯化碘','I(Cl)',{note:'鹵素互化物，I–Cl 為極性共價鍵。',ch:B});
M('IBr','溴化碘','I(Br)',{note:'鹵素互化物，極性比 ICl 小。',ch:B});
// ---- 氮、磷、硫的氧化物 ----
M('N₂O','一氧化二氮','N(#N(O))',{note:'笑氣；直線形 N–N–O，不對稱所以是極性分子，常作麻醉與發泡劑。',ch:L});
M('NO₂','二氧化氮','N@b134(=O,O)',{note:'紅棕色有毒氣體，奇數電子（17 個價電子），是酸雨與光化學煙霧的來源。',ch:CHX.env,pol:true});
M('N₂O₄','四氧化二氮','N(=O,O,N(=O,O))',{note:'無色，由兩個 NO₂ 以 N–N 單鍵二聚而成，2NO₂ ⇌ N₂O₄ 是經典的平衡實驗。',ch:CHX.eq,pol:false});
M('N₂O₅','五氧化二氮','O(N(=O,O),N(=O,O))',{note:'硝酸的酸酐；氣態為 O₂N–O–NO₂，固態為 NO₂⁺NO₃⁻ 的離子晶體。',ch:S});
// ---- 含氧酸 ----
M('HNO₂','亞硝酸','N@b115(=O,O(H))',{note:'弱酸，不穩定，易歧化成 HNO₃ 與 NO。',ch:CHX.acidx});
M('H₂SO₄','硫酸','S(=O,=O,O(H),O(H))',{note:'強酸；濃硫酸具吸水、脫水與氧化性。S 周圍有 12 個電子，是擴張八隅體。',ch:CHX.acidx});
M('H₂SO₃','亞硫酸','S(=O,O(H),O(H))',{note:'SO₂ 溶於水生成的二元弱酸，只存在於水溶液中。',ch:CHX.acidx});
M('H₃PO₄','磷酸','P(=O,O(H),O(H),O(H))',{note:'三元中強酸；有 3 個接在 O 上的 H 可解離。',ch:CHX.acidx});
M('H₃PO₃','亞磷酸','P(=O,H,O(H),O(H))',{note:'二元酸：只有接在 O 上的 2 個 H 能解離，接在 P 上的 H 不解離。',ch:CHX.acidx});
M('H₃PO₂','次磷酸','P(=O,H,H,O(H))',{note:'一元酸：只有 1 個 O–H 能解離，是強還原劑。',ch:CHX.acidx});
M('H₂CO₃','碳酸','C(=O,O(H),O(H))',{note:'CO₂ 溶於水的二元弱酸，碳酸飲料與血液緩衝系統的主角。',ch:CHX.acidx});
M('HClO','次氯酸','O@b103(H,Cl)',{note:'弱酸，是漂白水殺菌漂白的有效成分，氧化力強。',ch:CHX.acidx,pol:true});
M('HClO₂','亞氯酸','Cl@b110(=O,O(H))',{note:'氯的含氧酸中氧化數 +3，不穩定。',ch:CHX.acidx});
M('HClO₃','氯酸','Cl(=O,=O,O(H))',{note:'氧化數 +5，酸性強，鹽類氯酸鉀（KClO₃）可加熱分解製氧。',ch:CHX.acidx});
M('HClO₄','過氯酸','Cl(=O,=O,=O,O(H))',{note:'已知最強的無機酸之一（氧化數 +7）；含氧酸的酸性隨氧原子數增加而增強。',ch:CHX.acidx});
M('H₂S₂O₇','焦硫酸','O(S(=O,=O,O(H)),S(=O,=O,O(H)))',{note:'發煙硫酸的成分之一，是 H₂SO₄ 與 SO₃ 的化合物。',ch:CHX.nm});
M('H₂SO₅','過氧一硫酸','S(=O,=O,O(H),O(O(H)))',{note:'含過氧基（–O–O–）的硫含氧酸，強氧化劑。',ch:CHX.nm});
// ---- 氫化物與其他分子 ----
M('N₂H₄','聯胺（肼）','N(H*2,N(H*2))',{note:'兩個 NH₂ 以 N–N 相連，是火箭燃料；鹼性比氨弱。',ch:S,pol:true});
M('NH₂OH','羥胺','N(H*2,O(H))',{note:'氨的一個 H 被 –OH 取代，常作還原劑。',ch:S,pol:true});
M('PH₃','膦（磷化氫）','P(H*3)',{note:'與 NH₃ 同為三角錐形，但鍵角僅約 93.5°，幾乎不形成氫鍵。',ch:S,ang:'約 93.5°',pol:true});
M('AsH₃','砷化氫','As(H*3)',{note:'劇毒氣體，三角錐形，鍵角約 92°。',ch:S,ang:'約 92°',pol:true});
M('SiH₄','矽甲烷','Si(H*4)',{note:'與 CH₄ 同為正四面體形，非極性；遇空氣易自燃。',ch:S});
M('SiF₄','四氟化矽','Si(F*4)',{note:'正四面體形，非極性；氫氟酸蝕刻玻璃（SiO₂）時產生。',ch:S});
M('SiCl₄','四氯化矽','Si(Cl*4)',{note:'正四面體形的液態分子，遇水水解成 SiO₂ 與 HCl。',ch:S});
M('CF₄','四氟化碳','C(F*4)',{note:'正四面體形，非極性，C–F 鍵極強，化性極穩定。',ch:S});
M('CCl₂F₂','二氯二氟甲烷（CFC-12）','C(Cl*2,F*2)',{note:'氟氯碳化物，破壞臭氧層，已被蒙特婁議定書禁用。',ch:CHX.env,pol:true});
M('CS₂','二硫化碳','C(=S,=S)',{note:'直線形非極性分子，易揮發、易燃的溶劑。',ch:S});
M('COS','羰基硫','C(=O,=S)',{note:'直線形，因 C=O 與 C=S 極性不同而為極性分子。',ch:S});
M('COCl₂','光氣（碳醯氯）','C(=O,Cl,Cl)',{note:'平面三角形，有毒氣體，C=O 使 Cl–C–Cl 角度小於 120°。',ch:S,pol:true});
M('BCl₃','三氯化硼','B(Cl*3)',{note:'與 BF₃ 同為平面三角形；中心 B 只有 6 個價電子，是路易斯酸。',ch:S});
M('NF₃','三氟化氮','N(F*3)',{note:'三角錐形，但 N–F 偶極矩與孤對電子方向相反而抵消，極性很小。',ch:S,ang:'約 102°',pol:true});
M('OF₂','二氟化氧','O@b103(F,F)',{note:'彎曲形，O 為 +2 價（F 的電負度比 O 大）。',ch:S,pol:true});
M('Cl₂O','一氧化二氯','O@b111(Cl,Cl)',{note:'彎曲形，鍵角比水大，因為 Cl 原子較大互斥強。',ch:S,pol:true});
M('ClO₂','二氧化氯','Cl@b118(=O,O)',{note:'奇數電子（19 個價電子）的黃綠色氣體，強氧化劑，用於自來水消毒與漂白。',ch:S,pol:true});
M('SCl₂','二氯化硫','S@b103(Cl,Cl)',{note:'AX₂E₂ 型，彎曲形，鍵角約 103°。',ch:S,pol:true});
M('S₂Cl₂','二氯化二硫','S(Cl,S(Cl))',{note:'Cl–S–S–Cl 呈扭曲形，用於橡膠硫化。',ch:S,pol:true});
M('SOCl₂','亞硫醯氯','S(=O,Cl,Cl)',{note:'三角錐形（S 有 1 對孤對電子），常用於把羧酸變成醯氯。',ch:S,pol:true});
M('SO₂Cl₂','硫醯氯','S(=O,=O,Cl,Cl)',{note:'四面體形，是氯化與磺醯化的試劑。',ch:S,pol:true});
M('POCl₃','三氯氧化磷','P(=O,Cl,Cl,Cl)',{note:'四面體形，P=O 為極性鍵，是強脫水劑兼氯化劑。',ch:S,pol:true});
M('IF₅','五氟化碘','I(F*5)',{note:'AX₅E 型，呈四角錐形，有極性。',ch:S,pol:true});
M('BrF₃','三氟化溴','Br(F*3)',{note:'與 ClF₃ 同為 T 形的 AX₃E₂ 分子。',ch:S,pol:true});
M('XeF₆','六氟化氙','Xe@oct(F*6)',{note:'實際上為扭曲八面體（AX₆E），這裡以正八面體近似顯示。',ch:S,pol:true});
M('XeO₃','三氧化氙','Xe(=O,=O,=O)',{note:'三角錐形（AX₃E），爆炸性強的固體。',ch:S,pol:true});
M('XeO₄','四氧化氙','Xe(=O,=O,=O,=O)',{note:'正四面體形，非極性，不穩定易爆。',ch:S,pol:false});
M('BeH₂','氫化鈹（氣態）','Be(H,H)',{note:'直線形，Be 只有 2 對價電子，缺電子化合物。',ch:S});
M('LiH','氫化鋰','Li(H)',{note:'離子型氫化物（Li⁺H⁻），H 為 −1 價。',ch:B});

M('HNO₃','硝酸','N(=O,O,O(H))',{note:'強酸，也是強氧化劑；濃硝酸遇蛋白質呈黃色。',ch:CHX.acidx});
// ---- 籠狀與環狀分子（手動座標）----
const tv=(s)=>[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]].map(v=>v.map(x=>x*s));
{ const P=tv(.78); const at=P.map(p=>['P',...p]); const b=[];for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)b.push([i,j,1]);
  X('P₄','白磷','P',at,b,{nosvg:true,note:'白磷為正四面體分子，P–P–P 鍵角僅 60°，張力大，極易自燃，需浸水保存。',ch:S,g:'正四面體（4 個 P 各接 3 個 P）',ang:'60°',hyb:'幾乎純 p 軌域',pol:false}); }
{ const P=tv(1.25); const at=P.map(p=>['P',...p]); const b=[];
  const E=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]];
  E.forEach(([i,j],k)=>{const m=P[i].map((x,t)=>(x+P[j][t])/2);const n=Math.hypot(...m);const o=m.map(x=>x*(1+.38/n*1.2));at.push(['O',...o]);b.push([i,4+k,1],[j,4+k,1]);});
  X('P₄O₆','六氧化四磷','P',at,b,{nosvg:true,note:'白磷在氧不足時燃燒的產物（P₄ 的每個 P–P 鍵之間插入一個 O），是 H₃PO₃ 的酸酐。',ch:S,g:'籠狀（金剛烷型）',ang:'P–O–P 約 127°',hyb:'sp³',pol:false});
  const at2=at.map(a=>a.slice()),b2=b.slice();P.forEach((p,i)=>{const n=Math.hypot(...p);at2.push(['O',...p.map(x=>x*(1+1.45/n))]);b2.push([i,at2.length-1,2]);});
  X('P₄O₁₀','十氧化四磷','P',at2,b2,{nosvg:true,note:'白磷充分燃燒的產物，在 P₄O₆ 的每個 P 上再接一個 P=O；是強吸水劑，也是磷酸的酸酐。',ch:S,g:'籠狀（金剛烷型）',ang:'—',hyb:'sp³',pol:false}); }
{ const at=[],b=[];for(let i=0;i<8;i++){const t=i*Math.PI/4;at.push(['S',1.65*Math.cos(t),1.65*Math.sin(t),i%2?.81:-.81]);b.push([i,(i+1)%8,1]);}
  X('S₈','斜方硫','S',at,b,{nosvg:true,note:'環狀 S₈ 分子（皇冠形），常溫為淡黃色固體；斜方硫與單斜硫互為同素異形體。',ch:S,g:'皇冠形環',ang:'約 108°',hyb:'sp³',pol:false}); }
{ const at=[['B',-.885,0,0],['B',.885,0,0],['H',-1.465,0,1.04],['H',-1.465,0,-1.04],['H',1.465,0,1.04],['H',1.465,0,-1.04],['H',0,.993,0],['H',0,-.993,0]];
  X('B₂H₆','乙硼烷','B',at,[[0,2,1],[0,3,1],[1,4,1],[1,5,1],[0,6,1],[1,6,1],[0,7,1],[1,7,1]],{nosvg:true,note:'缺電子化合物：兩個 B 以兩個「氫橋鍵」（3 中心 2 電子鍵）相連，無法用一般路易斯結構表示。',ch:S,g:'兩個四面體共用一邊',ang:'約 97°（橋）、122°（末端）',hyb:'sp³',pol:false}); }
{ const at=[['O',0,0,0],['O',1.45,0,0],['H',-.081,.967,0],['H',1.531,-.354,.899]];
  X('H₂O₂','過氧化氫','O(H,O(H))',at,[[0,1,1],[0,2,1],[1,3,1]],{note:'O 為 −1 價，可作氧化劑也可作還原劑；兩個 O–H 不在同一平面（書本形，二面角約 111°）。',ch:CHX.ox,pol:true,g:'書本形（O 各為彎曲）',ang:'∠HOO 約 95°',hyb:'sp³'}); }
