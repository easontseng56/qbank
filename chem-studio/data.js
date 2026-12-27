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
  { f:'C₃H₈', n:'丙烷', cat:'有機', s:T('C','tet',[H,H,T('C','tet',[H,H,T('C','tet',[H,H,H])]),T('C','tet',[H,H,H])]), g:'鋸齒狀碳鏈', ang:'約 109.5°', hyb:'sp³', pol:false, fg:'烷（無官能基）', ch:CH.org, note:'液化石油氣的主成分之一。' },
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
  { f:'C₆H₆', n:'苯', cat:'有機', special:'benzene', g:'平面正六邊形', ang:'120°', hyb:'sp²', pol:false, fg:'芳香烴', ch:CH.org, note:'六個 π 電子離域，六條 C–C 鍵等長（約 140 pm）。' },
];

// 顯示用元素資料（自訂配色與半徑，單位 Å 的近似值）
export const EL = {
  H :{c:0xf2f2ee,r:.31}, C:{c:0x4b5059,r:.76}, N:{c:0x3f6fd8,r:.71}, O:{c:0xe2483c,r:.66},
  F :{c:0x6fc24a,r:.57}, Cl:{c:0x2fae4f,r:1.02}, Br:{c:0x9a3f2c,r:1.2}, S:{c:0xe8c52f,r:1.05},
  P :{c:0xf18a26,r:1.07}, B:{c:0xe8a98e,r:.84}, Be:{c:0x8fcf6a,r:.96}, Xe:{c:0x7e60c4,r:1.3},
};
