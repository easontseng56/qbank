// 分子資料：結構以「中心原子＋方位＋子節點」描述，座標由 app.js 依幾何自動計算。
// 欄位：f 化學式、n 名稱、cat 分類、g 形狀、ang 鍵角、hyb 混成、pol 極性、fg 官能基、ch 對應課綱、note 一句話重點
const T = (e, g, k = [], o = 1) => ({ e, g, k, o });
const t = (e, o = 1) => ({ e, o, k: [] });           // 末端原子
const H = 'H';

export const CH = {
  shape: '選修化學 II 2-3 分子的形狀與混成軌域',
  lewis: '選修化學 II 2-2 共價鍵與路易斯結構',
  bond: '必修化學 2-1 化學鍵',
  org: '選修化學 V 有機化合物',
  acid: '選修化學 III 3 酸與鹼',
  bio: '選修化學 V 3-3 生物體中的大分子',
  xtal: '選修化學 II 2-1、2-5 晶體與金屬鍵',
  nm: '選修化學 IV 3-1 非金屬元素的性質與製備',
};

export const MOLS = [
  // ---- 無機分子 ----
  { f:'H₂', n:'氫', cat:'無機', s:T('H','lin',[H]), g:'直線形', ang:'—', hyb:'s–s 重疊', pol:false, ch:CH.bond, note:'兩個相同原子以單鍵結合，電子對平均共用。' },
  { f:'O₂', n:'氧', cat:'無機', s:T('O','lin',[t('O',2)]), g:'直線形', ang:'—', hyb:'sp²', pol:false, ch:CH.lewis, note:'雙鍵；基態有兩個未成對電子，具順磁性。' },
  { f:'N₂', n:'氮', cat:'無機', s:T('N','lin',[t('N',3)]), g:'直線形', ang:'—', hyb:'sp', pol:false, ch:CH.lewis, note:'三鍵，鍵能很大，所以氮氣很不活潑。' },
  { f:'HCl', n:'氯化氫', cat:'無機', s:T('Cl','lin',[H]), g:'直線形', ang:'—', hyb:'—', pol:true, ch:CH.bond, note:'電負度差使共用電子偏向 Cl，為極性分子。' },
  { f:'CO₂', n:'二氧化碳', cat:'無機', s:T('C','lin',[t('O',2),t('O',2)]), g:'直線形', ang:'180°', hyb:'sp', pol:false, ch:CH.shape, note:'兩個 C=O 極性互相抵消，整體為非極性。' },
  { f:'BeCl₂', n:'氯化鈹（氣態）', cat:'無機', s:T('Be','lin',['Cl','Cl']), g:'直線形', ang:'180°', hyb:'sp', pol:false, ch:CH.shape, note:'中心原子只有 2 對鍵結電子對，缺電子化合物。' },
  { f:'XeF₂', n:'二氟化氙', cat:'無機', s:T('Xe','lin',['F','F']), g:'直線形', ang:'180°', hyb:'sp³d', pol:false, ch:CH.shape, note:'中心 Xe 有 3 對孤對電子在赤道面，兩個 F 在軸向。' },
  { f:'H₂O', n:'水', cat:'無機', s:T('O','b104.5',[H,H]), g:'彎曲形', ang:'104.5°', hyb:'sp³', pol:true, ch:CH.shape, note:'2 對鍵結＋2 對孤對電子，孤對排斥使鍵角小於 109.5°。' },
  { f:'H₂S', n:'硫化氫', cat:'無機', s:T('S','b92',[H,H]), g:'彎曲形', ang:'92°', hyb:'幾乎不混成（接近純 p）', pol:true, ch:CH.shape, note:'鍵角比水小很多，因為 S 原子較大、混成程度低。' },
  { f:'SO₂', n:'二氧化硫', cat:'無機', s:T('S','b119',[t('O',2),t('O',2)]), g:'彎曲形', ang:'約 119°', hyb:'sp²', pol:true, ch:CH.shape, note:'3 個電子域（含 1 對孤對），電子域形狀為平面三角形。' },
  { f:'O₃', n:'臭氧', cat:'無機', s:T('O','b117',[t('O',2),t('O',1)]), g:'彎曲形', ang:'約 117°', hyb:'sp²', pol:true, ch:CH.shape, note:'共振結構使兩個 O–O 鍵長度相同，且為極性分子。' },
  { f:'BF₃', n:'三氟化硼', cat:'無機', s:T('B','tri',['F','F','F']), g:'平面三角形', ang:'120°', hyb:'sp²', pol:false, ch:CH.shape, note:'中心原子八隅體不完整（只有 6 個電子），是路易斯酸。' },
  { f:'SO₃', n:'三氧化硫', cat:'無機', s:T('S','tri',[t('O',2),t('O',2),t('O',2)]), g:'平面三角形', ang:'120°', hyb:'sp²', pol:false, ch:CH.shape, note:'三個 S=O 對稱排列，偶極矩抵消。' },
  { f:'NH₃', n:'氨', cat:'無機', s:T('N','tet',[H,H,H]), g:'三角錐形', ang:'約 107°', hyb:'sp³', pol:true, ch:CH.shape, note:'3 對鍵結＋1 對孤對電子；可形成氫鍵，沸點高。' },
  { f:'PCl₃', n:'三氯化磷', cat:'無機', s:T('P','tet',['Cl','Cl','Cl']), g:'三角錐形', ang:'約 100°', hyb:'sp³', pol:true, ch:CH.shape, note:'與 NH₃ 同為 AX₃E 型，孤對電子使分子為極性。' },
  { f:'CH₄', n:'甲烷', cat:'無機', s:T('C','tet',[H,H,H,H]), g:'正四面體形', ang:'109.5°', hyb:'sp³', pol:false, ch:CH.shape, note:'四個 C–H 鍵等長等角，對稱性高，為非極性。' },
  { f:'CCl₄', n:'四氯化碳', cat:'無機', s:T('C','tet',['Cl','Cl','Cl','Cl']), g:'正四面體形', ang:'109.5°', hyb:'sp³', pol:false, ch:CH.shape, note:'鍵有極性，但四個偶極矩向量和為零。' },
  { f:'PCl₅', n:'五氯化磷', cat:'無機', s:T('P','tbp',['Cl','Cl','Cl','Cl','Cl']), g:'雙三角錐形', ang:'90°、120°', hyb:'sp³d', pol:false, ch:CH.shape, note:'擴充八隅體，軸向鍵比赤道鍵稍長。' },
  { f:'SF₄', n:'四氟化硫', cat:'無機', s:T('S','tbp',['F','F','F','F']), g:'蹺蹺板形', ang:'約 102°、173°', hyb:'sp³d', pol:true, ch:CH.shape, note:'AX₄E 型，孤對電子占據赤道位置。' },
  { f:'ClF₃', n:'三氟化氯', cat:'無機', s:T('Cl','tbp',['F','F','F']), g:'T 形', ang:'約 87.5°', hyb:'sp³d', pol:true, ch:CH.shape, note:'AX₃E₂ 型，兩對孤對電子在赤道面。' },
  { f:'XeF₄', n:'四氟化氙', cat:'無機', s:T('Xe','sqp',['F','F','F','F']), g:'平面四邊形', ang:'90°', hyb:'sp³d²', pol:false, ch:CH.shape, note:'兩對孤對電子分居平面上下，分子對稱而非極性。' },
  { f:'SF₆', n:'六氟化硫', cat:'無機', s:T('S','oct',['F','F','F','F','F','F']), g:'正八面體形', ang:'90°', hyb:'sp³d²', pol:false, ch:CH.shape, note:'六個鍵對稱，化學性質極穩定，可作絕緣氣體。' },
  { f:'HCN', n:'氰化氫', cat:'無機', s:T('C','lin',[H,t('N',3)]), g:'直線形', ang:'180°', hyb:'sp', pol:true, ch:CH.shape, note:'中心 C 有 2 個電子域，H–C≡N 呈直線。' },
  { f:'CH₂O', n:'甲醛', cat:'無機', s:T('C','tri',[t('O',2),H,H]), g:'平面三角形', ang:'約 120°', hyb:'sp²', pol:true, ch:CH.shape, note:'C=O 為強極性，是最簡單的醛。' },
  // ---- 離子 ----
  { f:'NH₄⁺', n:'銨根離子', cat:'離子', s:T('N','tet',[H,H,H,H]), g:'正四面體形', ang:'109.5°', hyb:'sp³', pol:false, ch:CH.shape, note:'其中一個 N–H 是由 N 的孤對電子形成的配位共價鍵。' },
  { f:'SO₄²⁻', n:'硫酸根離子', cat:'離子', s:T('S','tet',['O','O','O','O']), g:'正四面體形', ang:'109.5°', hyb:'sp³', pol:false, ch:CH.shape, note:'由共振使四個 S–O 鍵等長。' },
  { f:'CO₃²⁻', n:'碳酸根離子', cat:'離子', s:T('C','tri',[t('O',2),'O','O']), g:'平面三角形', ang:'120°', hyb:'sp²', pol:false, ch:CH.shape, note:'三個共振結構，C–O 鍵長介於單鍵與雙鍵之間。' },
  { f:'NO₃⁻', n:'硝酸根離子', cat:'離子', s:T('N','tri',[t('O',2),'O','O']), g:'平面三角形', ang:'120°', hyb:'sp²', pol:false, ch:CH.shape, note:'與 CO₃²⁻ 等電子，同樣為共振結構。' },
  // ---- 有機 ----
  { f:'C₂H₆', n:'乙烷', cat:'有機', s:T('C','tet',[H,H,H,T('C','tet',[H,H,H])]), g:'兩個四面體相連', ang:'約 109.5°', hyb:'sp³', pol:false, fg:'烷（無官能基）', ch:CH.org, note:'C–C 單鍵可自由旋轉。' },
  { f:'C₃H₈', n:'丙烷', cat:'有機', s:T('C','tet',[H,H,H,T('C','tet',[H,H,T('C','tet',[H,H,H])])]), g:'鋸齒狀碳鏈', ang:'約 109.5°', hyb:'sp³', pol:false, fg:'烷（無官能基）', ch:CH.org, note:'液化石油氣的主成分之一。' },
  { f:'C₂H₄', n:'乙烯', cat:'有機', s:T('C','tri',[H,H,T('C','tri',[H,H],2)]), g:'平面', ang:'約 120°', hyb:'sp²', pol:false, fg:'烯（C=C）', ch:CH.org, note:'雙鍵由 1 個 σ 鍵與 1 個 π 鍵構成，六個原子共平面。' },
  { f:'C₂H₂', n:'乙炔', cat:'有機', s:T('C','lin',[H,T('C','lin',[H],3)]), g:'直線形', ang:'180°', hyb:'sp', pol:false, fg:'炔（C≡C）', ch:CH.org, note:'三鍵由 1 個 σ 鍵與 2 個 π 鍵構成，四個原子成一直線。' },
  { f:'CH₃Cl', n:'氯甲烷', cat:'有機', s:T('C','tet',[H,H,H,'Cl']), g:'四面體形', ang:'約 109.5°', hyb:'sp³', pol:true, fg:'鹵烷（–X）', ch:CH.org, note:'C–Cl 鍵有極性，且對稱性不足以抵消。' },
  { f:'CH₃OH', n:'甲醇', cat:'有機', s:T('C','tet',[H,H,H,T('O','b108.9',[H])]), g:'四面體形（C）、彎曲形（O）', ang:'約 109°', hyb:'sp³', pol:true, fg:'醇（–OH）', ch:CH.org, note:'–OH 可形成氫鍵，與水互溶。' },
  { f:'C₂H₅OH', n:'乙醇', cat:'有機', s:T('C','tet',[H,H,H,T('C','tet',[H,H,T('O','b108.9',[H])])]), g:'鋸齒狀碳鏈', ang:'約 109°', hyb:'sp³', pol:true, fg:'醇（–OH）', ch:CH.org, note:'一級醇，可氧化成乙醛再氧化成乙酸。' },
  { f:'CH₃CHO', n:'乙醛', cat:'有機', s:T('C','tet',[H,H,H,T('C','tri',[H,t('O',2)])]), g:'四面體（CH₃）＋平面（CHO）', ang:'約 120°', hyb:'sp³、sp²', pol:true, fg:'醛（–CHO）', ch:CH.org, note:'可被弱氧化劑氧化，能與多倫試劑產生銀鏡。' },
  { f:'CH₃COCH₃', n:'丙酮', cat:'有機', s:T('C','tet',[H,H,H,T('C','tri',[t('O',2),T('C','tet',[H,H,H])])]), g:'平面（C=O 周圍）', ang:'約 120°', hyb:'sp³、sp²', pol:true, fg:'酮（C=O）', ch:CH.org, note:'酮不能被弱氧化劑氧化，可與水互溶。' },
  { f:'HCOOH', n:'甲酸', cat:'有機', s:T('C','tri',[H,t('O',2),T('O','b106',[H])]), g:'平面', ang:'約 120°', hyb:'sp²', pol:true, fg:'羧酸（–COOH）', ch:CH.org, note:'同時具有醛基與羧基，能還原銀氨溶液。' },
  { f:'CH₃COOH', n:'乙酸', cat:'有機', s:T('C','tet',[H,H,H,T('C','tri',[t('O',2),T('O','b106',[H])])]), g:'四面體（CH₃）＋平面（COOH）', ang:'約 120°', hyb:'sp³、sp²', pol:true, fg:'羧酸（–COOH）', ch:CH.org, note:'弱酸，可與醇進行酯化反應。' },
  { f:'CH₃NH₂', n:'甲胺', cat:'有機', s:T('C','tet',[H,H,H,T('N','tet',[H,H])]), g:'四面體形（C）、三角錐形（N）', ang:'約 109°', hyb:'sp³', pol:true, fg:'胺（–NH₂）', ch:CH.org, note:'N 上的孤對電子使胺類呈弱鹼性。' },
  { f:'C₆H₆', n:'苯', cat:'有機', special:'benzene',subs:{}, g:'平面正六邊形', ang:'120°', hyb:'sp²', pol:false, fg:'芳香烴', ch:CH.org, note:'六個 π 電子離域，六條 C–C 鍵等長（約 140 pm）。' },
];


// ---- 擴充：高中課程常見物質 ----
const OH=T('O','b108.9',[H]);
const ox=T('O','b106',[H]);
MOLS.push(
  { f:'HF', n:'氟化氫', cat:'無機', s:T('F','lin',[H]), g:'直線形', ang:'—', hyb:'—', pol:true, ch:CH.bond, note:'H–F 為極性最強的共價鍵之一，分子間氫鍵使沸點異常偏高。' },
  { f:'HBr', n:'溴化氫', cat:'無機', s:T('Br','lin',[H]), g:'直線形', ang:'—', hyb:'—', pol:true, ch:CH.bond, note:'強酸，水溶液稱氫溴酸。' },
  { f:'HI', n:'碘化氫', cat:'無機', s:T('I','lin',[H]), g:'直線形', ang:'—', hyb:'—', pol:true, ch:CH.bond, note:'H–I 鍵最長最弱，酸性在鹵化氫中最強。' },
  { f:'F₂', n:'氟', cat:'無機', s:T('F','lin',['F']), g:'直線形', ang:'—', hyb:'—', pol:false, ch:CH.bond, note:'鹵素中氧化力最強。' },
  { f:'Cl₂', n:'氯', cat:'無機', s:T('Cl','lin',['Cl']), g:'直線形', ang:'—', hyb:'—', pol:false, ch:CH.bond, note:'黃綠色氣體，可作消毒劑。' },
  { f:'Br₂', n:'溴', cat:'無機', s:T('Br','lin',['Br']), g:'直線形', ang:'—', hyb:'—', pol:false, ch:CH.bond, note:'常溫為紅棕色液體。' },
  { f:'I₂', n:'碘', cat:'無機', s:T('I','lin',['I']), g:'直線形', ang:'—', hyb:'—', pol:false, ch:CH.bond, note:'固體易昇華；與澱粉呈藍黑色。' },
  { f:'CO', n:'一氧化碳', cat:'無機', s:T('C','lin',[t('O',3)]), g:'直線形', ang:'—', hyb:'sp', pol:true, ch:CH.lewis, note:'與 N₂ 等電子，C 與 O 間有三鍵（含一個配位鍵），可與血紅素結合而有毒。' },
  { f:'NO', n:'一氧化氮', cat:'無機', s:T('N','lin',[t('O',2)]), g:'直線形', ang:'—', hyb:'—', pol:true, ch:CH.lewis, note:'奇數電子分子（共 11 個價電子），為自由基。' },
  { f:'N₂O', n:'一氧化二氮', cat:'無機', s:T('N','lin',[t('N',3)]), g:'直線形', ang:'180°', hyb:'sp', pol:true, ch:CH.shape, note:'N–N–O 直線排列，非對稱所以有極性，俗稱笑氣。' },
  { f:'NO₂', n:'二氧化氮', cat:'無機', s:T('N','b134',[t('O',2),t('O',1)]), g:'彎曲形', ang:'約 134°', hyb:'sp²', pol:true, ch:CH.shape, note:'紅棕色、奇數電子，會二聚成 N₂O₄。' },
  { f:'CS₂', n:'二硫化碳', cat:'無機', s:T('C','lin',[t('S',2),t('S',2)]), g:'直線形', ang:'180°', hyb:'sp', pol:false, ch:CH.shape, note:'與 CO₂ 同為 AX₂ 型。' },
  { f:'OF₂', n:'二氟化氧', cat:'無機', s:T('O','b103',['F','F']), g:'彎曲形', ang:'約 103°', hyb:'sp³', pol:true, ch:CH.shape, note:'AX₂E₂ 型。' },
  { f:'H₂O₂', n:'過氧化氫', cat:'無機', s:T('O','b94.8',[H,T('O','b94.8',[H])]), g:'彎曲形（書頁形）', ang:'約 95°', hyb:'sp³', pol:true, ch:CH.lewis, note:'含 O–O 單鍵，氧化數 −1，既可作氧化劑也可作還原劑。' },
  { f:'N₂H₄', n:'聯氨（肼）', cat:'無機', s:T('N','tet',[H,H,T('N','tet',[H,H])]), g:'三角錐形（N）', ang:'約 108°', hyb:'sp³', pol:true, ch:CH.shape, note:'N–N 單鍵，可作火箭燃料。' },
  { f:'PH₃', n:'磷化氫', cat:'無機', s:T('P','tet',[H,H,H]), g:'三角錐形', ang:'約 93.5°', hyb:'幾乎不混成', pol:true, ch:CH.shape, note:'鍵角遠小於 NH₃，因為 P 較大、s 成分少。' },
  { f:'NF₃', n:'三氟化氮', cat:'無機', s:T('N','tet',['F','F','F']), g:'三角錐形', ang:'約 102°', hyb:'sp³', pol:true, ch:CH.shape, note:'極性很小，因為 N–F 偶極與孤對電子偶極方向相反。' },
  { f:'SiH₄', n:'矽烷', cat:'無機', s:T('Si','tet',[H,H,H,H]), g:'正四面體形', ang:'109.5°', hyb:'sp³', pol:false, ch:CH.shape, note:'與 CH₄ 等電子，同為正四面體。' },
  { f:'SiCl₄', n:'四氯化矽', cat:'無機', s:T('Si','tet',['Cl','Cl','Cl','Cl']), g:'正四面體形', ang:'109.5°', hyb:'sp³', pol:false, ch:CH.shape, note:'遇水劇烈水解。' },
  { f:'AlCl₃', n:'氯化鋁（單體）', cat:'無機', s:T('Al','tri',['Cl','Cl','Cl']), g:'平面三角形', ang:'120°', hyb:'sp²', pol:false, ch:CH.shape, note:'缺電子，氣態時會二聚成 Al₂Cl₆。' },
  { f:'COCl₂', n:'光氣', cat:'無機', s:T('C','tri',[t('O',2),'Cl','Cl']), g:'平面三角形', ang:'約 124°、111°', hyb:'sp²', pol:true, ch:CH.shape, note:'劇毒氣體，因為 C=O 與 C–Cl 不對稱而有極性。' },
  { f:'XeO₃', n:'三氧化氙', cat:'無機', s:T('Xe','tet',[t('O',2),t('O',2),t('O',2)]), g:'三角錐形', ang:'約 103°', hyb:'sp³', pol:true, ch:CH.shape, note:'AX₃E 型，有 1 對孤對電子。' },
  { f:'BrF₃', n:'三氟化溴', cat:'無機', s:T('Br','tbp',['F','F','F']), g:'T 形', ang:'約 86°', hyb:'sp³d', pol:true, ch:CH.shape, note:'與 ClF₃ 同為 AX₃E₂ 型。' },
  { f:'ICl', n:'氯化碘', cat:'無機', s:T('I','lin',['Cl']), g:'直線形', ang:'—', hyb:'—', pol:true, ch:CH.bond, note:'鹵素互化物，電負度差使其有極性。' },
  { f:'HClO', n:'次氯酸', cat:'無機', s:T('O','b103',[H,'Cl']), g:'彎曲形', ang:'約 103°', hyb:'sp³', pol:true, ch:CH.acid, note:'結構為 H–O–Cl；弱酸，氯的氧化數為 +1。' },
  { f:'HNO₃', n:'硝酸', cat:'無機', s:T('N','tri',[t('O',2),t('O',1),T('O','b102',[H])]), g:'平面三角形（N）', ang:'約 120°', hyb:'sp²', pol:true, ch:CH.acid, note:'強酸與強氧化劑；結構為共振混成體，圖為其中一種寫法。' },
  { f:'H₂CO₃', n:'碳酸', cat:'無機', s:T('C','tri',[t('O',2),OH,T('O','b108.9',[H])]), g:'平面三角形（C）', ang:'約 120°', hyb:'sp²', pol:true, ch:CH.acid, note:'弱二質子酸，是 CO₂ 溶於水的產物。' },
  { f:'H₂SO₄', n:'硫酸', cat:'無機', s:T('S','tet',[t('O',2),t('O',2),T('O','b108.9',[H]),T('O','b108.9',[H])]), g:'四面體形', ang:'約 109°', hyb:'sp³', pol:true, ch:CH.acid, note:'強酸、脫水劑；濃硫酸稀釋要把酸加入水。' },
  { f:'H₃PO₄', n:'磷酸', cat:'無機', s:T('P','tet',[t('O',2),T('O','b108.9',[H]),T('O','b108.9',[H]),T('O','b108.9',[H])]), g:'四面體形', ang:'約 109°', hyb:'sp³', pol:true, ch:CH.acid, note:'三質子弱酸，常用於可樂與肥料。' },
  { f:'H₃O⁺', n:'水合氫離子', cat:'離子', s:T('O','tet',[H,H,H]), g:'三角錐形', ang:'約 107°', hyb:'sp³', pol:true, ch:CH.acid, note:'酸性水溶液中質子 H⁺ 的實際存在形式。' },
  { f:'OH⁻', n:'氫氧根離子', cat:'離子', s:T('O','lin',[H]), g:'直線形', ang:'—', hyb:'—', pol:true, ch:CH.acid, note:'鹼性水溶液中的特徵離子。' },
  { f:'CN⁻', n:'氰離子', cat:'離子', s:T('C','lin',[t('N',3)]), g:'直線形', ang:'—', hyb:'sp', pol:true, ch:CH.lewis, note:'與 N₂、CO 等電子，劇毒。' },
  { f:'NO₂⁻', n:'亞硝酸根離子', cat:'離子', s:T('N','b115',[t('O',2),'O']), g:'彎曲形', ang:'約 115°', hyb:'sp²', pol:true, ch:CH.shape, note:'中心 N 有 1 對孤對電子，共振使兩個 N–O 等長。' },
  { f:'SO₃²⁻', n:'亞硫酸根離子', cat:'離子', s:T('S','tet',['O','O','O']), g:'三角錐形', ang:'約 107°', hyb:'sp³', pol:true, ch:CH.shape, note:'AX₃E 型，具還原性。' },
  { f:'ClO₃⁻', n:'氯酸根離子', cat:'離子', s:T('Cl','tet',['O','O','O']), g:'三角錐形', ang:'約 107°', hyb:'sp³', pol:true, ch:CH.shape, note:'AX₃E 型。' },
  { f:'ClO₄⁻', n:'過氯酸根離子', cat:'離子', s:T('Cl','tet',['O','O','O','O']), g:'正四面體形', ang:'109.5°', hyb:'sp³', pol:false, ch:CH.shape, note:'氯為 +7 價，過氯酸為強酸。' },
  { f:'PO₄³⁻', n:'磷酸根離子', cat:'離子', s:T('P','tet',['O','O','O','O']), g:'正四面體形', ang:'109.5°', hyb:'sp³', pol:false, ch:CH.shape, note:'由共振使四個 P–O 等長。' },
  { f:'HCO₃⁻', n:'碳酸氫根離子', cat:'離子', s:T('C','tri',[t('O',2),'O',T('O','b108.9',[H])]), g:'平面三角形', ang:'約 120°', hyb:'sp²', pol:true, ch:CH.acid, note:'兩性離子，可作緩衝系統的一員。' },
  { f:'BF₄⁻', n:'四氟硼酸根離子', cat:'離子', s:T('B','tet',['F','F','F','F']), g:'正四面體形', ang:'109.5°', hyb:'sp³', pol:false, ch:CH.shape, note:'BF₃ 接受 F⁻ 的孤對電子形成配位共價鍵。' },
  { f:'MnO₄⁻', n:'過錳酸根離子', cat:'離子', s:T('Mn','tet',[t('O',2),t('O',2),t('O',2),'O']), g:'正四面體形', ang:'109.5°', hyb:'sp³（簡化）', pol:false, ch:'選修化學 IV 1-3 氧化還原滴定', note:'紫色強氧化劑，常用於氧化還原滴定。' },
  { f:'CrO₄²⁻', n:'鉻酸根離子', cat:'離子', s:T('Cr','tet',[t('O',2),t('O',2),'O','O']), g:'正四面體形', ang:'109.5°', hyb:'sp³（簡化）', pol:false, ch:'選修化學 IV 3-3 過渡金屬及其化合物', note:'黃色；酸化後變為橙色的重鉻酸根。' },
  { f:'I₃⁻', n:'三碘離子', cat:'離子', s:T('I','lin',['I','I']), g:'直線形', ang:'180°', hyb:'sp³d', pol:false, ch:CH.shape, note:'碘溶於碘化物溶液時生成，與澱粉作用呈藍黑色。' },
  { f:'PCl₆⁻', n:'六氯合磷離子', cat:'離子', s:T('P','oct',['Cl','Cl','Cl','Cl','Cl','Cl']), g:'正八面體形', ang:'90°', hyb:'sp³d²', pol:false, ch:CH.shape, note:'AX₆ 型。' },
  // ---- 有機擴充 ----
  { f:'C₄H₁₀', n:'丁烷', cat:'有機', s:T('C','tet',[H,H,H,T('C','tet',[H,H,T('C','tet',[H,H,T('C','tet',[H,H,H])])])]), g:'鋸齒狀碳鏈', ang:'約 109.5°', hyb:'sp³', pol:false, fg:'烷（無官能基）', ch:CH.org, note:'有正丁烷與異丁烷兩種結構異構物。' },
  { f:'(CH₃)₃CH', n:'異丁烷（2-甲基丙烷）', cat:'有機', s:T('C','tet',[H,T('C','tet',[H,H,H]),T('C','tet',[H,H,H]),T('C','tet',[H,H,H])]), g:'四面體形', ang:'約 109.5°', hyb:'sp³', pol:false, fg:'烷（無官能基）', ch:CH.org, note:'支鏈烷，與正丁烷互為結構異構物。' },
  { f:'CH₃CH=CH₂', n:'丙烯', cat:'有機', s:T('C','tri',[H,H,T('C','tri',[H,T('C','tet',[H,H,H])],2)]), g:'平面（C=C）＋四面體（CH₃）', ang:'約 120°', hyb:'sp²、sp³', pol:true, fg:'烯（C=C）', ch:CH.org, note:'丙烯聚合可得聚丙烯（PP）。' },
  { f:'CH₃C≡CH', n:'丙炔', cat:'有機', s:T('C','lin',[H,T('C','lin',[T('C','tet',[H,H,H])],3)]), g:'直線形（C≡C 周圍）', ang:'180°', hyb:'sp、sp³', pol:true, fg:'炔（C≡C）', ch:CH.org, note:'端炔含有活性的 ≡C–H。' },
  { f:'CH₂=CH–CH=CH₂', n:'1,3-丁二烯', cat:'有機', s:T('C','tri',[H,H,T('C','tri',[H,T('C','tri',[H,T('C','tri',[H,H],2)],1)],2)]), g:'平面', ang:'約 120°', hyb:'sp²', pol:false, fg:'共軛二烯', ch:CH.org, note:'聚合可得合成橡膠。' },
  { f:'C₆H₁₂', n:'環己烷', cat:'有機', special:'cyclohexane', subs:{}, g:'椅式構形', ang:'約 111°', hyb:'sp³', pol:false, fg:'環烷', ch:CH.org, note:'椅式構形可避免角張力與重疊張力。' },
  { f:'C₆H₅CH₃', n:'甲苯', cat:'有機', special:'benzene', subs:{0:T('C','tet',[H,H,H])}, g:'平面環＋四面體', ang:'120°（環）', hyb:'sp²、sp³', pol:true, fg:'芳香烴', ch:CH.org, note:'甲基使苯環更易發生取代反應。' },
  { f:'C₆H₅OH', n:'苯酚', cat:'有機', special:'benzene', subs:{0:T('O','b109',[H])}, g:'平面環', ang:'120°', hyb:'sp²', pol:true, fg:'酚（–OH 接於苯環）', ch:CH.org, note:'弱酸，遇 FeCl₃ 顯紫色。' },
  { f:'C₆H₅NH₂', n:'苯胺', cat:'有機', special:'benzene', subs:{0:T('N','tet',[H,H])}, g:'平面環', ang:'120°', hyb:'sp²', pol:true, fg:'胺（–NH₂）', ch:CH.org, note:'鹼性比脂肪胺弱，孤對電子與苯環共軛。' },
  { f:'C₆H₅Cl', n:'氯苯', cat:'有機', special:'benzene', subs:{0:'Cl'}, g:'平面環', ang:'120°', hyb:'sp²', pol:true, fg:'鹵化物（–X）', ch:CH.org, note:'芳香鹵化物，C–Cl 鍵較難斷裂。' },
  { f:'C₆H₅NO₂', n:'硝基苯', cat:'有機', special:'benzene', subs:{0:T('N','tri',[t('O',2),'O'])}, g:'平面', ang:'120°', hyb:'sp²', pol:true, fg:'硝基（–NO₂）', ch:CH.org, note:'由苯與混酸硝化得到，常為淡黃色液體。' },
  { f:'C₆H₅COOH', n:'苯甲酸', cat:'有機', special:'benzene', subs:{0:T('C','tri',[t('O',2),ox])}, g:'平面', ang:'120°', hyb:'sp²', pol:true, fg:'羧酸（–COOH）', ch:CH.org, note:'防腐劑苯甲酸鈉的酸形式。' },
  { f:'C₆H₅CHO', n:'苯甲醛', cat:'有機', special:'benzene', subs:{0:T('C','tri',[H,t('O',2)])}, g:'平面', ang:'120°', hyb:'sp²', pol:true, fg:'醛（–CHO）', ch:CH.org, note:'苦杏仁的氣味來源。' },
  { f:'CH₃OCH₃', n:'二甲醚', cat:'有機', s:T('O','b111',[T('C','tet',[H,H,H]),T('C','tet',[H,H,H])]), g:'彎曲形（O）', ang:'約 111°', hyb:'sp³', pol:true, fg:'醚（C–O–C）', ch:CH.org, note:'與乙醇互為結構異構物，但沸點低很多，因為無氫鍵。' },
  { f:'CH₃CH(OH)CH₃', n:'2-丙醇（異丙醇）', cat:'有機', s:T('C','tet',[H,T('O','b108.9',[H]),T('C','tet',[H,H,H]),T('C','tet',[H,H,H])]), g:'四面體形', ang:'約 109°', hyb:'sp³', pol:true, fg:'醇（–OH）', ch:CH.org, note:'二級醇，氧化得丙酮。' },
  { f:'HOCH₂CH₂OH', n:'乙二醇', cat:'有機', s:T('C','tet',[H,H,OH,T('C','tet',[H,H,T('O','b108.9',[H])])]), g:'鋸齒狀碳鏈', ang:'約 109°', hyb:'sp³', pol:true, fg:'醇（–OH）', ch:CH.org, note:'二元醇，作防凍劑與聚酯單體。' },
  { f:'C₃H₅(OH)₃', n:'甘油（丙三醇）', cat:'有機', s:T('C','tet',[H,H,T('O','b108.9',[H]),T('C','tet',[H,T('O','b108.9',[H]),T('C','tet',[H,H,T('O','b108.9',[H])])])]), g:'碳鏈', ang:'約 109°', hyb:'sp³', pol:true, fg:'醇（–OH）', ch:CH.org, note:'三元醇，是油脂水解（皂化）的副產物。' },
  { f:'CH₃CH₂CHO', n:'丙醛', cat:'有機', s:T('C','tet',[H,H,H,T('C','tet',[H,H,T('C','tri',[H,t('O',2)])])]), g:'碳鏈', ang:'約 120°（CHO）', hyb:'sp³、sp²', pol:true, fg:'醛（–CHO）', ch:CH.org, note:'與丙酮互為結構異構物。' },
  { f:'CH₃CH₂COOH', n:'丙酸', cat:'有機', s:T('C','tet',[H,H,H,T('C','tet',[H,H,T('C','tri',[t('O',2),ox])])]), g:'碳鏈', ang:'約 120°（COOH）', hyb:'sp³、sp²', pol:true, fg:'羧酸（–COOH）', ch:CH.org, note:'食品防腐劑。' },
  { f:'CH₃COOCH₂CH₃', n:'乙酸乙酯', cat:'有機', s:T('C','tet',[H,H,H,T('C','tri',[t('O',2),T('O','b116',[T('C','tet',[H,H,T('C','tet',[H,H,H])])])])]), g:'平面（酯基）', ang:'約 120°', hyb:'sp³、sp²', pol:true, fg:'酯（–COO–）', ch:CH.org, note:'由乙酸與乙醇酯化而成，有水果香味。' },
  { f:'HCOOCH₃', n:'甲酸甲酯', cat:'有機', s:T('C','tri',[H,t('O',2),T('O','b116',[T('C','tet',[H,H,H])])]), g:'平面（酯基）', ang:'約 120°', hyb:'sp²、sp³', pol:true, fg:'酯（–COO–）', ch:CH.org, note:'與乙酸互為結構異構物。' },
  { f:'CH₃CONH₂', n:'乙醯胺', cat:'有機', s:T('C','tet',[H,H,H,T('C','tri',[t('O',2),T('N','tri',[H,H])])]), g:'平面（醯胺基）', ang:'約 120°', hyb:'sp²、sp³', pol:true, fg:'醯胺（–CONH₂）', ch:CH.org, note:'N 的孤對電子與 C=O 共軛，使 C–N 鍵具部分雙鍵性質。' },
  { f:'(NH₂)₂CO', n:'尿素', cat:'有機', s:T('C','tri',[t('O',2),T('N','tri',[H,H]),T('N','tri',[H,H])]), g:'平面', ang:'約 120°', hyb:'sp²', pol:true, fg:'醯胺（–CONH₂）', ch:CH.org, note:'第一個由無機物合成的有機物（維勒，1828）。' },
  { f:'CH₃CH₂NH₂', n:'乙胺', cat:'有機', s:T('C','tet',[H,H,H,T('C','tet',[H,H,T('N','tet',[H,H])])]), g:'碳鏈', ang:'約 109°', hyb:'sp³', pol:true, fg:'胺（–NH₂）', ch:CH.org, note:'一級胺，水溶液呈弱鹼性。' },
  { f:'CH₃CH₂Br', n:'溴乙烷', cat:'有機', s:T('C','tet',[H,H,H,T('C','tet',[H,H,'Br'])]), g:'碳鏈', ang:'約 109°', hyb:'sp³', pol:true, fg:'鹵烷（–X）', ch:CH.org, note:'可進行取代與脫去反應。' },
  { f:'CHCl₃', n:'氯仿', cat:'有機', s:T('C','tet',[H,'Cl','Cl','Cl']), g:'四面體形', ang:'約 109.5°', hyb:'sp³', pol:true, fg:'鹵烷（–X）', ch:CH.org, note:'三氯甲烷，有極性，常作溶劑。' },
  { f:'CH₂Cl₂', n:'二氯甲烷', cat:'有機', s:T('C','tet',[H,H,'Cl','Cl']), g:'四面體形', ang:'約 112°', hyb:'sp³', pol:true, fg:'鹵烷（–X）', ch:CH.org, note:'沸點低的極性溶劑。' },
  { f:'CH₂=CHCl', n:'氯乙烯', cat:'有機', s:T('C','tri',[H,H,T('C','tri',[H,'Cl'],2)]), g:'平面', ang:'約 120°', hyb:'sp²', pol:true, fg:'烯（C=C）', ch:CH.org, note:'聚合得 PVC（聚氯乙烯）。' },
  { f:'CH₂=CHC₆H₅', n:'苯乙烯', cat:'有機', special:'benzene', subs:{0:T('C','tri',[H,T('C','tri',[H,H],2)])}, g:'平面', ang:'約 120°', hyb:'sp²', pol:false, fg:'烯、芳香烴', ch:CH.org, note:'聚合得聚苯乙烯（PS，保麗龍）。' },
  { f:'CH₃CN', n:'乙腈', cat:'有機', s:T('C','tet',[H,H,H,T('C','lin',[t('N',3)])]), g:'直線形（C≡N）', ang:'180°', hyb:'sp³、sp', pol:true, fg:'腈（–C≡N）', ch:CH.org, note:'常用的極性非質子溶劑。' },
  { f:'H₂NCH₂COOH', n:'甘胺酸', cat:'有機', s:T('C','tet',[H,H,T('N','tet',[H,H]),T('C','tri',[t('O',2),ox])]), g:'四面體（α-C）', ang:'約 109.5°', hyb:'sp³、sp²', pol:true, fg:'胺基酸（–NH₂、–COOH）', ch:CH.bio, note:'最簡單的胺基酸，α-碳無掌性。' },
  { f:'CH₃CH(NH₂)COOH', n:'丙胺酸', cat:'有機', s:T('C','tet',[H,T('C','tet',[H,H,H]),T('N','tet',[H,H]),T('C','tri',[t('O',2),ox])]), g:'四面體（α-C）', ang:'約 109.5°', hyb:'sp³、sp²', pol:true, fg:'胺基酸（–NH₂、–COOH）', ch:CH.bio, note:'α-碳連接四個不同基團，有掌性（L-丙胺酸存在於蛋白質）。' },
  { f:'C₆H₁₂O₆', n:'葡萄糖（開鏈式）', cat:'有機', s:T('C','tri',[H,t('O',2),T('C','tet',[H,OH,T('C','tet',[H,OH,T('C','tet',[H,OH,T('C','tet',[H,OH,T('C','tet',[H,H,OH])])])])])]), g:'開鏈（醛醣）', ang:'—', hyb:'sp²、sp³', pol:true, fg:'醛基＋多個羥基', ch:CH.bio, note:'水溶液中主要以環狀（六員環）存在，與開鏈式互變。' },
);
// ---- 晶體與金屬 ----
const XT=(f,n,lat,rows,note,ch=CH.xtal)=>MOLS.push({f,n,cat:'晶體',lat,rows,note,ch});
XT('NaCl','氯化鈉（岩鹽型）','nacl',[['晶體類型','離子晶體'],['晶胞','面心立方（Na⁺、Cl⁻ 各 4 個）'],['配位數','6：6'],['說明','每個 Na⁺ 被 6 個 Cl⁻ 包圍，反之亦然']],'典型離子晶體，熔點高、固態不導電、熔融或水溶液導電。');
XT('CsCl','氯化銫','cscl',[['晶體類型','離子晶體'],['晶胞','簡單立方（Cs⁺、Cl⁻ 各 1 個）'],['配位數','8：8'],['說明','陽離子半徑較大，可容納 8 個陰離子']],'離子半徑比大於 0.73 時傾向形成此結構。');
XT('ZnS','硫化鋅（閃鋅礦型）','zns',[['晶體類型','離子晶體（共價成分高）'],['晶胞','S²⁻ 面心立方，Zn²⁺ 占一半四面體洞'],['配位數','4：4'],['晶胞內粒子','Zn²⁺ 4 個、S²⁻ 4 個']],'陰陽離子半徑比小，配位數 4。');
XT('CaF₂','氟化鈣（螢石型）','caf2',[['晶體類型','離子晶體'],['晶胞','Ca²⁺ 面心立方，F⁻ 占全部 8 個四面體洞'],['配位數','Ca²⁺ 為 8，F⁻ 為 4'],['晶胞內粒子','Ca²⁺ 4 個、F⁻ 8 個']],'化學式比 1：2 與配位數比 8：4 相符。');
XT('C（鑽石）','鑽石','diamond',[['晶體類型','共價網狀固體'],['雜化','sp³，每個 C 與 4 個 C 鍵結'],['鍵角','109.5°'],['性質','極硬、熔點極高、不導電']],'整塊晶體為一個大分子，由 C–C 單鍵形成三維網狀。',CH.xtal);
XT('C（石墨）','石墨','graphite',[['晶體類型','共價網狀（層狀）'],['雜化','sp²，層內六角網狀'],['層間作用力','凡得瓦力，層間距約 335 pm'],['性質','質軟、可導電（離域 π 電子）']],'層與層易滑動，可作鉛筆芯與潤滑劑。');
XT('Na','鈉（體心立方）','bcc:Na',[['晶體類型','金屬晶體'],['晶胞','體心立方（BCC）'],['配位數','8'],['晶胞內原子數','2；空間利用率約 68%']],'鹼金屬為體心立方，質軟、熔點低。');
XT('Fe','鐵（α-Fe，體心立方）','bcc:Fe',[['晶體類型','金屬晶體'],['晶胞','體心立方（BCC）'],['配位數','8'],['晶胞內原子數','2']],'室溫下的鐵為體心立方。');
XT('Cu','銅（面心立方）','fcc:Cu',[['晶體類型','金屬晶體'],['晶胞','面心立方（FCC，立方最密堆積）'],['配位數','12'],['晶胞內原子數','4；空間利用率約 74%']],'延展性與導電性佳。');
XT('Al','鋁（面心立方）','fcc:Al',[['晶體類型','金屬晶體'],['晶胞','面心立方（FCC）'],['配位數','12'],['晶胞內原子數','4']],'密度小，表面易形成緻密氧化膜。');
XT('Mg','鎂（六方最密堆積）','hcp:Mg',[['晶體類型','金屬晶體'],['晶胞','六方最密堆積（HCP，ABAB）'],['配位數','12'],['空間利用率','約 74%']],'與 FCC 的堆積密度相同，但層的堆疊順序不同。');
XT('Zn','鋅（六方最密堆積）','hcp:Zn',[['晶體類型','金屬晶體'],['晶胞','六方最密堆積（HCP）'],['配位數','12'],['空間利用率','約 74%']],'常用於鍍鋅與乾電池。');
export const CATS=['全部','無機','離子','有機','晶體'];

// 顯示用元素資料（自訂配色與半徑，單位 Å 的近似值）
export const EL = {
  H :{c:0xf2f2ee,r:.31}, C:{c:0x4b5059,r:.76}, N:{c:0x3f6fd8,r:.71}, O:{c:0xe2483c,r:.66},
  F :{c:0x6fc24a,r:.57}, Cl:{c:0x2fae4f,r:1.02}, Br:{c:0x9a3f2c,r:1.2}, S:{c:0xe8c52f,r:1.05},
  I :{c:0x8e4fb5,r:1.39}, Na:{c:0xa070d8,r:1.5}, K:{c:0x8f4fc8,r:1.9}, Cs:{c:0x6e4fb0,r:2.2}, Zn:{c:0x7c8fa8,r:1.2}, Ca:{c:0x58b068,r:1.7}, Cu:{c:0xc9753d,r:1.3}, Fe:{c:0x8a5a4a,r:1.3}, Mg:{c:0x68b86a,r:1.4}, Al:{c:0xb0b8c0,r:1.2}, Si:{c:0xc8a070,r:1.1}, Mn:{c:0x9c4fc0,r:1.4}, Cr:{c:0x6f8fb8,r:1.3},
  P :{c:0xf18a26,r:1.07}, B:{c:0xe8a98e,r:.84}, Be:{c:0x8fcf6a,r:.96}, Xe:{c:0x7e60c4,r:1.3},
};
Object.assign(EL,{
  Li:{c:0xcc80ff,r:1.3},Rb:{c:0x702eb0,r:2.1},Sr:{c:0x00d94a,r:1.9},Ba:{c:0x00c900,r:2.1},Ag:{c:0xc0c0c8,r:1.45},Au:{c:0xe6b82e,r:1.4},
  Ni:{c:0x50b050,r:1.25},Co:{c:0xe06080,r:1.25},Ti:{c:0xa0a8b0,r:1.4},V:{c:0xa6a6ab,r:1.35},W:{c:0x5a6a78,r:1.4},Pb:{c:0x575961,r:1.7},Sn:{c:0x668080,r:1.4},
  Hg:{c:0xb8b8d0,r:1.5},Pt:{c:0xd0d0e0,r:1.4},As:{c:0xbd80e3,r:1.2},Se:{c:0xffa100,r:1.2},Kr:{c:0x5cb8d1,r:1.16},Sb:{c:0x9e63b5,r:1.4},Ge:{c:0x668f8f,r:1.2},
  Bi:{c:0x9e4fb5,r:1.5},U:{c:0x008fff,r:1.6},Ar:{c:0x80d1e3,r:1.0},Ne:{c:0xb3e3f5,r:.7},He:{c:0xd9ffff,r:.5},Ra:{c:0x007d00,r:2.2},Pu:{c:0x006bff,r:1.6},
});
