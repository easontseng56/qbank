// 反應式兩側以空格分隔物種。每側首項為主路徑，其餘物種同樣可點選。
window.ReactionLibrary=(()=>{
const records=[];
function add(group,title,eq,condition,change,extra={}){
  const terms=s=>s.trim().split(/ +/).map(t=>({id:t.replace(/^\d+/,''),n:parseInt(t)||1}));
  const [left,right]=eq.split(/[>=]/).map(terms);
  records.push({group,title,left,right,condition,change,reversible:eq.includes('='),...extra});
}
const names=Object.fromEntries(`CH4 甲烷
CH3Cl 一氯甲烷
CH3NO2 硝基甲烷
C2H2 乙炔
C2H4 乙烯
C2H6 乙烷
C2H5Cl 氯乙烷
CH2CHCl 氯乙烯
CHClCHCl 反-1,2-二氯乙烯
ClCH2CH2Cl 1,2-二氯乙烷
CH3CHCl2 1,1-二氯乙烷
CHCl2CHCl2 1,1,2,2-四氯乙烷
C3H8 丙烷
C3H6 丙烯
C3H4 丙炔
CH3CHClCH3 2-氯丙烷
CH3CHClCH2Cl 1,2-二氯丙烷
CH3OH 甲醇
HCHO 甲醛
HCOOH 甲酸
C2H5OH 乙醇
CH3CHO 乙醛
CH3COOH 乙酸
CH3COONa 乙酸鈉
CH3COOC2H5 乙酸乙酯
C2H5OC2H5 乙醚
C2H4(OH)2 乙二醇
CH3CH2CH2OH 1-丙醇
CH3CHOHCH3 2-丙醇
CH3COCH3 丙酮
CH3CH2CHO 丙醛
CH3CH2COOH 丙酸
C6H6 苯
C6H5Cl 氯苯
C6H5NO2 硝基苯
C6H5NH2 苯胺
C6H5SO3H 苯磺酸
C7H8 甲苯
ClC6H4CH3 鄰氯甲苯
C6H5CH2Cl 氯化苄
C6H5COOH 苯甲酸
C6H5CHO 苯甲醛
C6H5CH2OH 苯甲醇
C6H5OH 苯酚
C6H5CHCH2 苯乙烯
C6H10 環己烯
C6H10Cl2 反-1,2-二氯環己烷
C6H10Br2 反-1,2-二溴環己烷
C6H10(OH)2 順-1,2-環己二醇
CH3COOCH3 乙酸甲酯
C6H5CH2CH3 乙苯
CH3OCH3 二甲醚
C6H11OH 環己醇
HCOOC2H5 甲酸乙酯
CH3CH2COOC2H5 丙酸乙酯
C6H5COOCH3 苯甲酸甲酯
Fe2O3 氧化鐵
Na2O 氧化鈉
K2O 氧化鉀
C6H12 環己烷
C6H12O6 葡萄糖
C12H22O11 蔗糖
麥芽糖 麥芽糖
乳糖 乳糖
半乳糖 半乳糖
CO2 二氧化碳
CO 一氧化碳
H2O 水
H2 氫氣
O2 氧氣
N2 氮氣
NH3 氨
NH4^+ 銨離子
H3O^+ 水合氫離子
OH^- 氫氧根
H^+ 氫離子
H2CO3 碳酸
HCO3^- 碳酸氫根
CO3^2- 碳酸根
CaCO3 碳酸鈣
NaHCO3 碳酸氫鈉
Na2CO3 碳酸鈉
Ca(OH)2 氫氧化鈣
CaO 氧化鈣
NO2 二氧化氮
N2O4 四氧化二氮
BF3 三氟化硼
BF4^- 四氟硼酸根
H2O2 過氧化氫
NaOH 氫氧化鈉
HCl 氯化氫
CH3COO^- 乙酸根
H2SO4 硫酸
HNO3 硝酸
NaCl 氯化鈉
SCN^- 硫氰酸根
FeSCN^2+ 硫氰合鐵(III)離子
Ca^2+ 鈣離子
Mg^2+ 鎂離子
Zn^2+ 鋅離子
Ba^2+ 鋇離子
I^- 碘離子
Br^- 溴離子
F^- 氟離子
NH4Cl 氯化銨
KMnO4 過錳酸鉀
KOH 氫氧化鉀
MnO2 二氧化錳
Cu2O 氧化亞銅
NH2CH2COOH 甘胺酸
NH2CH2CONHCH2COOH 甘胺醯甘胺酸
C2F4 四氟乙烯
C6H4(COOH)2 對苯二甲酸
H2N(CH2)6NH2 己二胺
HOOC(CH2)4COOH 己二酸
C6H5COOC2H5 苯甲酸乙酯
Ag2CrO4 鉻酸銀
CrO4^2- 鉻酸根
Ag^+ 銀離子
Cu^2+ 銅離子
Fe^2+ 亞鐵離子
Fe^3+ 鐵離子
Cl^- 氯離子
AgCl 氯化銀
AgBr 溴化銀
AgI 碘化銀
BaSO4 硫酸鋇
Cu(OH)2 氫氧化銅
Fe(OH)3 氫氧化鐵
Mg(OH)2 氫氧化鎂
PE 聚乙烯
PP 聚丙烯
PVC 聚氯乙烯
PS 聚苯乙烯
PET 聚對苯二甲酸乙二酯
PTFE 聚四氟乙烯`.split('\n').map(s=>s.split(' ')));
let group;
for(const row of `#烴類與衍生物
氯化取代|CH4 Cl2>CH3Cl HCl|光照，示範單取代|一個 C–H 改為 C–Cl，另一產物為 HCl；也可能繼續取代。
硝化反應|CH4 HNO3>CH3NO2 H2O|進階 • 氣相反應示意|氫被硝基取代，碳與氮直接相連。
蒸氣重組|CH4 H2O=CO 3H2|工業催化平衡|吸熱反應，氣體總莫耳數增加。
水煤氣轉移|CO H2O=CO2 H2|工業催化平衡|一氧化碳被氧化，水中的氫被還原。
脫氫|C2H6>C2H4 H2|催化脫氫|兩個碳各失去一個氫，形成 π 鍵。
氯化取代|C2H6 Cl2>C2H5Cl HCl|光照，示範單取代|乙烷中的氫等價，單氯取代只有一種構造。
氯乙烷水解|C2H5Cl NaOH>C2H5OH NaCl|氫氧化鈉水溶液|C–Cl 被 C–OH 取代。
消去|C2H5Cl KOH>C2H4 KCl H2O|醇溶液，加熱|相鄰碳失去 H、Cl，形成 C=C。
部分溴加成|C2H2 Br2>CHBrCHBr|Br₂／CCl₄，一當量，示範反式產物|三鍵轉為雙鍵，仍可繼續加成。
再溴加成|CHBrCHBr Br2>CHBr2CHBr2|Br₂／CCl₄，繼續加成|剩餘雙鍵轉為單鍵。
完全溴加成|C2H2 2Br2>CHBr2CHBr2|Br₂／CCl₄，足量溴|每個三鍵可消耗兩個 Br₂，完全加成形成四溴化物。
完全溴加成|C3H4 2Br2>CH3CBr2CHBr2|Br₂／CCl₄，足量溴|三鍵兩端的碳各連接兩個溴原子。
氯丙烷水解|CH3CHClCH3 NaOH>CH3CHOHCH3 NaCl|氫氧化鈉水溶液，示範取代|羥基取代氯，生成二級醇，也可能競爭消去。
消去|CH3CHClCH3 KOH>C3H6 KCl H2O|醇溶液，加熱|相鄰碳失去 H、Cl，形成丙烯。
水合|C6H10 H2O=C6H11OH|酸催化，水過量有利水合|雙鍵加成形成環己醇，反向為脫水。
丙醇脫水|CH3CHOHCH3>C3H6 H2O|酸催化，加熱|二級醇脫水生成丙烯。
丙醇脫水|CH3CH2CH2OH>C3H6 H2O|酸催化，加熱|一級醇脫水也可形成丙烯。
部分加氫|C2H2 H2>C2H4|選擇性催化|三鍵變雙鍵，碳由 sp 變為 sp²。
完全加氫|C2H2 2H2>C2H6|足量氫氣及催化劑|兩個 π 鍵消失，碳由 sp 變為 sp³。
部分氯加成|C2H2 Cl2>CHClCHCl|一當量，示範反式產物|保留一個 π 鍵，也可能形成其他產物。
完全氯加成|C2H2 2Cl2>CHCl2CHCl2|足量氯氣|三鍵轉為單鍵，兩碳各接兩個氯。
部分氯化氫加成|C2H2 HCl>CH2CHCl|一當量，催化|產物氯乙烯可繼續聚合。
完全氯化氫加成|C2H2 2HCl>CH3CHCl2|進一步加成|主要產物的兩個氯接在同一碳上。
乙炔水合|C2H2 H2O>CH3CHO|催化水合|先形成烯醇，再經互變異構形成乙醛。
三聚|3C2H2>C6H6|催化環化|三個二碳單元組成芳香環。
部分加氫|C3H4 H2>C3H6|選擇性催化|丙炔的三鍵轉為雙鍵。
完全加氫|C3H4 2H2>C3H8|足量氫氣及催化劑|三鍵完全加成。
丙炔水合|C3H4 H2O>CH3COCH3|酸性催化水合|烯醇互變異構形成酮。
水合|C2H4 H2O>C2H5OH|酸催化|雙鍵打開，兩碳分別接 H、OH。
水合|C3H6 H2O>CH3CHOHCH3|酸催化，主要產物|OH 接到中間碳，形成二級醇。
氯化氫加成|C2H4 HCl>C2H5Cl|親電加成|雙鍵兩端等價。
氯化氫加成|C3H6 HCl>CH3CHClCH3|主要產物|氯主要接在中間碳。
#醇醛酮與酯
甲醇合成|CO 2H2=CH3OH|工業催化平衡|由合成氣生成甲醇，氣體莫耳數減少。
分子間脫水|2CH3OH>CH3OCH3 H2O|酸催化|兩個甲基經氧相連，形成二甲醚。
酯化與水解|CH3COOH CH3OH=CH3COOCH3 H2O|酸催化|甲醇提供甲氧基，產物為乙酸甲酯。
酯化與水解|HCOOH C2H5OH=HCOOC2H5 H2O|酸催化|甲酸與乙醇形成甲酸乙酯，與乙酸甲酯互為同分異構物。
酯化與水解|CH3CH2COOH C2H5OH=CH3CH2COOC2H5 H2O|酸催化|丙酸與乙醇形成丙酸乙酯。
苯甲酸酯化|C6H5COOH CH3OH=C6H5COOCH3 H2O|酸催化|形成苯甲酸甲酯，水解可得到苯甲酸與甲醇。
鹼性水解|CH3COOCH3 NaOH>CH3COONa CH3OH|鹼性水溶液|產生乙酸鈉和甲醇。
分子內脫水|C2H5OH>C2H4 H2O|酸催化，較高溫有利消去|同一分子消去水，形成 C=C。
分子間脫水|2C2H5OH>C2H5OC2H5 H2O|酸催化，較低溫有利生成醚|兩個乙基經氧原子相連。
強氧化|C2H5OH O2>CH3COOH H2O|充分氧化，總反應|一級醇經醛氧化成羧酸。
酯化與水解|CH3COOH C2H5OH=CH3COOC2H5 H2O|酸催化，過量水有利水解|羧酸與醇形成酯鍵。逆向得到乙酸和乙醇。
鹼性水解|CH3COOC2H5 NaOH>CH3COONa C2H5OH|鹼性水溶液|形成羧酸鹽，與酸性水解的產物不同。
中和|CH3COOH NaOH>CH3COONa H2O|水溶液|羧基失去質子。
與小蘇打反應|CH3COOH NaHCO3>CH3COONa CO2 H2O|水溶液|產生二氧化碳氣泡。
羧酸還原|CH3COOH 2H2>C2H5OH H2O|催化氫化，總反應|羧基轉成一級醇。
銀鏡反應|CH3CHO 2Ag(NH3)2^+ 3OH^->CH3COO^- 2Ag 4NH3 2H2O|醛基鑑定|醛氧化成乙酸根，銀離子還原成金屬銀。
斐林反應|CH3CHO 2Cu^2+ 5OH^->CH3COO^- Cu2O 3H2O|鹼性，簡化淨離子式|生成磚紅色氧化亞銅，略去錯合配體。
#芳香族
氯化取代|C6H6 Cl2>C6H5Cl HCl|路易斯酸催化|苯環保留芳香性。
硝化|C6H6 HNO3>C6H5NO2 H2O|親電取代|硝基取代環上的氫。
磺化|C6H6 H2SO4=C6H5SO3H H2O|磺化與去磺化|苯環接上磺酸基。
烷基化|C6H6 CH3Cl>C7H8 HCl|路易斯酸催化|苯環接上甲基。
乙基化|C6H6 C2H4>C6H5CH2CH3|酸催化|苯環上的氫被乙基取代。
乙苯脫氫|C6H5CH2CH3=C6H5CHCH2 H2|高溫催化，移去氫氣有利脫氫|側鏈形成雙鍵，苯乙烯可進一步聚合。
苄基水解|C6H5CH2Cl NaOH>C6H5CH2OH NaCl|鹼性水溶液|側鏈的氯被羥基取代，苯甲醇可再氧化。
苯環氯化|C7H8 Cl2>ClC6H4CH3 HCl|路易斯酸催化|主要生成鄰、對位異構物，模型以鄰位為例。
側鏈氯化|C7H8 Cl2>C6H5CH2Cl HCl|光照，示範單取代|側鏈的 C–H 改為 C–Cl。
側鏈氧化|2C7H8 3O2>2C6H5COOH 2H2O|催化氧化總式|甲基氧化為羧基。
苯環加氫|C6H6 3H2>C6H12|催化加氫|平面芳香環轉成飽和環。
硝基還原|C6H5NO2 3H2>C6H5NH2 2H2O|催化還原|硝基轉成胺基。
苯胺質子化|C6H5NH2 HCl>C6H5NH3Cl|酸性溶液|氮的孤電子對接受質子。
苯酚與鹼|C6H5OH NaOH>C6H5ONa H2O|強鹼|酚羥基失去質子。
苯酚溴化|C6H5OH 3Br2>C6H2Br3OH 3HBr|溴水|溴水褪色，形成白色三溴苯酚。
苯甲酸酯化|C6H5COOH C2H5OH=C6H5COOC2H5 H2O|酸催化|形成苯甲酸乙酯。
#碳酸鹽與生活
酸化放氣|HCO3^- H^+>CO2 H2O|水溶液，酸過量|碳酸氫根接受質子後產生二氧化碳氣泡。
碳酸氫根與鹼|HCO3^- OH^->CO3^2- H2O|強鹼水溶液|碳酸氫根提供質子，形成碳酸根。
碳酸根水解|CO3^2- H2O=HCO3^- OH^-|水溶液|碳酸根接受質子，溶液呈鹼性。
碳酸形成|CO2 H2O=H2CO3|水中平衡|溶解的 CO₂ 只有一部分水合成碳酸。
第一階解離|H2CO3=HCO3^- H^+|水中，H⁺ 為簡寫|碳酸失去一個質子。
第二階解離|HCO3^-=CO3^2- H^+|水中平衡|碳酸氫根還能再失去一個質子。
石灰水檢驗|Ca(OH)2 CO2>CaCO3 H2O|適量 CO₂|白色碳酸鈣使石灰水混濁。
沉澱再溶解|CaCO3 CO2 H2O=Ca^2+ 2HCO3^-|過量 CO₂ 有利右移|混濁逐漸消失，反向可連結鐘乳石形成。
石灰石分解|CaCO3>CaO CO2|加熱並移去 CO₂|吸熱分解，生成生石灰。
熟化|CaO H2O>Ca(OH)2|生石灰遇水|放熱形成熟石灰。
酸與水垢|CaCO3 2H^+>Ca^2+ CO2 H2O|酸性環境|碳酸鈣溶解並產生氣泡。
小蘇打分解|2NaHCO3>Na2CO3 CO2 H2O|受熱|二氧化碳可使麵糰膨鬆。
吸收 CO₂|CO2 NaOH>NaHCO3|NaOH 與 CO₂ 莫耳比 1 比 1|以碳酸氫根為主。
吸收 CO₂|CO2 2NaOH>Na2CO3 H2O|NaOH 與 CO₂ 莫耳比 2 比 1|以碳酸根為主。
#氮與化學平衡
哈柏法|N2 3H2=2NH3|催化平衡|正向放熱，氣體莫耳數減少。
氨溶於水|NH3 H2O=NH4^+ OH^-|弱鹼平衡|水提供質子，氨接受質子。
白煙形成|NH3 HCl>NH4Cl|兩種氣體相遇|白煙為氯化銨固體微粒。
銨鹽與鹼|NH4^+ OH^->NH3 H2O|加熱並移去氨|銨離子失去質子。
一氧化氮氧化|2NO O2>2NO2|接觸氧氣|無色氣體轉為紅棕色。
二聚平衡|2NO2=N2O4|氣相平衡|紅棕色 NO₂ 與近無色 N₂O₄ 共存，降溫有利二聚。
二氧化氮與水|3NO2 H2O>2HNO3 NO|無額外供氧的總式|氮的氧化數由 +4 分別變為 +5、+2。
接觸法|2SO2 O2=2SO3|催化平衡|正向放熱，催化劑不改變平衡常數。
五氯化磷解離|PCl5=PCl3 Cl2|氣相平衡|氣體總莫耳數增加。
血紅色錯離子|Fe^3+ SCN^-=FeSCN^2+|水溶液，簡化平衡|形成血紅色錯離子。
碘化氫平衡|H2 I2=2HI|氣相平衡|兩側氣體莫耳數相同，固定溫度下壓縮不改變理想氣體的平衡組成。
鉻酸銀溶解|Ag2CrO4=2Ag^+ CrO4^2-|固體與飽和水溶液共存|加入銀離子，平衡向沉澱方向移動。
#酸鹼與配位
強酸解離|HCl H2O>H3O^+ Cl^-|稀水溶液|氯化氫將質子轉給水。
乙酸解離|CH3COOH H2O=CH3COO^- H3O^+|弱酸平衡|乙酸與乙酸根是一對共軛酸鹼。
水的自解離|2H2O=H3O^+ OH^-|純水也會發生|一個水分子提供質子，另一個接受質子。
中和|H3O^+ OH^->2H2O|酸鹼中和|水合氫離子轉移質子給氫氧根。
乙酸根水解|CH3COO^- H2O=CH3COOH OH^-|鹽類水解|溶液呈鹼性。
銨離子水解|NH4^+ H2O=NH3 H3O^+|鹽類水解|溶液呈酸性。
氨接受質子|NH3 H^+>NH4^+|配位成鍵示意|氮提供孤對，三角錐變正四面體，四個 N–H 鍵等價。
水接受質子|H2O H^+>H3O^+|配位成鍵示意|氧提供孤對，折線形變三角錐形。
接受氟離子|BF3 F^->BF4^-|路易斯酸鹼|硼接受電子對，平面三角形變正四面體。
形成加合物|BF3 NH3>F3BNH3|路易斯酸鹼|氮提供孤對給硼，形成 B–N 鍵。
接受氯離子|AlCl3 Cl^->AlCl4^-|配位示意|鋁接受氯離子的電子對。
#氧化還原與電化學
氧化鐵還原|Fe2O3 3CO>2Fe 3CO2|高溫，煉鐵總反應|鐵由 +3 降到 0，一氧化碳被氧化。
一氧化碳燃燒|2CO O2>2CO2|點燃|一氧化碳完全燃燒生成二氧化碳。
水的電解|2H2O>2H2 O2|通電，惰性電極與合適電解質|相同溫壓下，氫氣與氧氣的體積比為 2 比 1。
氫氣燃燒|2H2 O2>2H2O|點燃|放熱形成水，與電解水的能量變化方向相反。
鎂的氧化|2Mg O2>2MgO|燃燒|鎂由 0 升至 +2，氧由 0 降至 −2。
自身氧化還原反應|2H2O2>2H2O O2|催化分解|氧由 −1 分別變為 −2 和 0。
鐵離子氧化|Fe^2+>Fe^3+ e^-|半反應|鐵失去一個電子。
銅離子還原|Cu^2+ 2e^->Cu|半反應|銅離子得到兩個電子。
#生物分子與聚合
酒精發酵|C6H12O6>2C2H5OH 2CO2|發酵總式|葡萄糖轉為乙醇與二氧化碳。
光合作用|6CO2 6H2O>C6H12O6 6O2|光能，簡化總式|碳由二氧化碳進入醣類。
呼吸作用|C6H12O6 6O2>6CO2 6H2O|有氧呼吸總式|葡萄糖氧化並釋出能量。`.split('\n')){
 if(row.startsWith('#'))group=row.slice(1);
 else add(group,...row.split('|'));
}

for(const [metal,ion] of [['Mg','Mg^2+'],['Zn','Zn^2+'],['Fe','Fe^2+']]){
 add('氧化還原與電化學','金屬與稀酸',metal+' 2H^+>'+ion+' H2','稀鹽酸，淨離子式','金屬原子失去兩個電子，氫離子還原為氫氣。');
}
for(const e of ['Na','K']){
 add('酸鹼與氧化物','鹼性氧化物遇水',e+'2O H2O>2'+e+'OH','與水反應','氧化物與水反應，形成強鹼。');
}
add('酸鹼與氧化物','酸性氧化物遇水','SO3 H2O>H2SO4','水合總式','三氧化硫是硫酸的酸酐。');
add('酸鹼與氧化物','氧化鎂與酸','MgO 2H^+>Mg^2+ H2O','稀酸','氧化鎂與酸中和，沒有氫氣產生。');
for(const [a,b,cl,br,diol] of [['C2H4','C2H6','ClCH2CH2Cl','BrCH2CH2Br','C2H4(OH)2'],['C3H6','C3H8','CH3CHClCH2Cl','CH3CHBrCH2Br','C3H6(OH)2'],['C6H10','C6H12','C6H10Cl2','C6H10Br2','C6H10(OH)2']]){
 const g='烴類與衍生物';
 add(g,'催化加氫',a+' H2>'+b,'催化加成','C=C 變 C–C，兩個碳由 sp² 變為 sp³。');
 for(const [x,p] of [['Cl',cl],['Br',br]])add(g,x==='Cl'?'氯加成':'溴加成',a+' '+x+'2>'+p,x==='Br'?'Br₂／CCl₄，非水加成':'非水介質','雙鍵兩端各接一個鹵素原子。'+(x==='Br'?'溴的顏色褪去。':''));
 add(g,'溫和氧化','3'+a+' 2KMnO4 4H2O>3'+diol+' 2MnO2 2KOH','冷稀中性過錳酸鉀','雙鍵兩端形成鄰二醇，紫色褪去並生成褐色 MnO₂。');
}
for(const [alcohol,carbonyl,acid] of [['CH3OH','HCHO','HCOOH'],['C2H5OH','CH3CHO','CH3COOH'],['CH3CH2CH2OH','CH3CH2CHO','CH3CH2COOH'],['CH3CHOHCH3','CH3COCH3'],['C6H5CH2OH','C6H5CHO','C6H5COOH']]){
 const g='醇醛酮與酯';
 add(g,'醇的氧化','2'+alcohol+' O2>2'+carbonyl+' 2H2O','控制催化氧化，總式','C–OH 轉為 C=O，'+(acid?'一級醇形成醛。':'二級醇形成酮。'));
 add(g,'羰基還原',carbonyl+' H2>'+alcohol,'催化氫化','羰基碳與氧各接上一個氫，形成醇。');
 if(acid)add(g,'醛的氧化','2'+carbonyl+' O2>2'+acid,'氧化總式','醛基轉為羧基。');
}
for(const [a,c,h,o=0] of [['CH4',1,4],['C2H6',2,6],['C2H4',2,4],['C2H2',2,2],['C3H6',3,6],['C3H8',3,8],['C2H5OH',2,6,1],['CH3OH',1,4,1],['C6H6',6,6]]){
 for(const full of [true,false]){
  const ox=c*(full?2:1)+h/2-o,f=ox%2?2:1;
  add('燃燒',full?'完全燃燒':'不完全燃燒',f+a+' '+ox*f/2+'O2>'+c*f+(full?'CO2':'CO')+' '+h*f/2+'H2O',full?'氧氣充足，完全反應':'氧氣不足，示例','碳轉為'+(full?'二氧化碳。':'一氧化碳。實際也可能同時有碳與二氧化碳。'));
 }
}
for(const [salt,base,solid,ion,anion,n,color] of [
 ['AgNO3','NaCl','AgCl','Ag^+','Cl^-',1,'白'],['AgNO3','NaBr','AgBr','Ag^+','Br^-',1,'淡黃'],['AgNO3','NaI','AgI','Ag^+','I^-',1,'黃'],
 ['Ba(NO3)2','Na2SO4','BaSO4','Ba^2+','SO4^2-',1,'白'],['Ca(NO3)2','Na2CO3','CaCO3','Ca^2+','CO3^2-',1,'白'],
 ['Cu(NO3)2','NaOH','Cu(OH)2','Cu^2+','OH^-',2,'藍'],['Fe(NO3)3','NaOH','Fe(OH)3','Fe^3+','OH^-',3,'紅褐'],['Mg(NO3)2','NaOH','Mg(OH)2','Mg^2+','OH^-',2,'白']]){
 const m=Number(ion.match(/\^(\d)/)?.[1]||1);
 add('沉澱與離子鑑定',solid+' 沉澱',ion+' '+n+anion+'>'+solid,'水溶液，濃度足以沉澱','形成'+color+'色沉澱。Na⁺ 與 NO₃⁻ 為旁觀離子。',{salt,base,m,color});
}
for(const [a,b,x,y] of [['Zn','Cu',2,2],['Fe','Cu',2,2],['Cu','Ag',2,1],['Zn','Ag',2,1],['Fe','Ag',2,1],['Zn','Fe',2,2]]){
 const ion=(e,z)=>e+'^'+(z===1?'':z)+'+',n=x/y;
 add('氧化還原與電化學','金屬置換',a+' '+n+ion(b,y)+'>'+n+b+' '+ion(a,x),'水溶液，依指定價態簡化','每個 '+a+' 原子失去 '+x+' 個電子，'+b+' 離子還原析出。',{redox:[a,b,x,y]});
}
for(const [mon,id,unit] of [['C2H4','PE','CH₂–CH₂'],['C3H6','PP','CH₂–CH(CH₃)'],['CH2CHCl','PVC','CH₂–CHCl'],['C6H5CHCH2','PS','CH₂–CH(C₆H₅)'],['C2F4','PTFE','CF₂–CF₂'],['C2H4(OH)2 C6H4(COOH)2','PET','O–CH₂–CH₂–O–CO–C₆H₄–CO'],['H2N(CH2)6NH2 HOOC(CH2)4COOH','尼龍66','NH–(CH₂)₆–NH–CO–(CH₂)₄–CO']]){
 const condensation=mon.includes(' ');
 add('生物分子與聚合',id+' 聚合',mon+'>'+id,condensation?'縮合聚合':'加成聚合',condensation?'官能基相接並脫水，圖中省略端基。':'碳碳雙鍵的 π 鍵打開，單體連成長鏈。',{unit});
}
add('生物分子與聚合','二胜肽形成','2NH2CH2COOH>NH2CH2CONHCH2COOH H2O','縮合示意','兩個甘胺酸以胜肽鍵相連。');
add('生物分子與聚合','蔗糖水解','C12H22O11 H2O>C6H12O6 果糖','酸或酵素催化','生成葡萄糖與果糖，分子式相同而結構不同。');
add('生物分子與聚合','麥芽糖水解','麥芽糖 H2O>2C6H12O6','酸或麥芽糖酶催化','α(1→4) 糖苷鍵水解，一個麥芽糖分子生成兩個葡萄糖分子。');
add('生物分子與聚合','乳糖水解','乳糖 H2O>C6H12O6 半乳糖','酸或乳糖酶催化','β(1→4) 糖苷鍵水解，生成葡萄糖與半乳糖。');
for(const [r,label] of [['C15H31','棕櫚酸'],['C17H35','硬脂酸'],['C17H33','油酸']]){
 const fat='C3H5(OOC'+r+')3';
 names[fat]='三'+label+'甘油酯';
 add('生物分子與聚合','油脂皂化',fat+' 3NaOH>C3H5(OH)3 3'+r+'COONa','鹼性水解','形成甘油與'+label+'鈉，脂肪酸鹽可作肥皂。');
 add('生物分子與聚合','油脂水解',fat+' 3H2O=C3H5(OH)3 3'+r+'COOH','酸催化','三個酯鍵水解成甘油和'+label+'。');
}
const scenes={'碘化氫平衡':'le-chatelier-hi','鉻酸銀溶解':'le-chatelier-ag2cro4','二聚平衡':'le-chatelier','哈柏法':'le-chatelier-nh3','乙酸解離':'le-chatelier-acetic','血紅色錯離子':'le-chatelier-fescn'};
for(const r of records){
 if(r.condition.includes('Br₂／CCl₄')){
   r.bromine=['C2H2','C3H4'].includes(r.left[0].id)?'alkyne':'alkene';
 }
}
const organicGroups=new Set(['芳香族','烴類與衍生物','醇醛酮與酯','生物分子與聚合','燃燒']);
const onOrganicMap=r=>(organicGroups.has(r.group)&&r.title!=='水煤氣轉移')||['乙酸解離','乙酸根水解'].includes(r.title);
return {records,names,scenes,organicGroups,onOrganicMap};
})();
