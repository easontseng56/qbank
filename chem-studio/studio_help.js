/* Each plain topic is a short game-style list. Independent experiments share one accordion. */
const StudioHelp = (() => {
const topics={
balance:['平衡反應式',
 '用鍵盤輸入反應式，按 <b>平衡</b> 求係數。例：<span>H₂ + O₂ → H₂O</span>',
 '<b>長按字母</b>選元素，連點可切換常用元素。',
 '用數字列輸入<b>下標</b>，上標列輸入<b>離子電荷</b>。水合物請用「·」。',
 '氧化還原反應可指定<b>酸性或鹼性</b>環境。',
 '平衡後，選<b>觀察＋代數法</b>或<b>氧化數法</b>查看解題過程。'],
config:['電子組態',
 '輸入<b>元素名稱、符號或原子序</b>搜尋，例如 <span>Fe</span> 或 <span>26</span>。',
 '點選不同<b>電荷</b>，比較原子與離子的電子排列。',
 '點<b>縮寫</b>切換完整組態與惰性氣體簡寫。',
 '每格代表一個<b>軌域</b>，箭頭表示電子與自旋方向。'],
orbit:['原子軌域',
 '選擇軌域，<b>拖曳旋轉</b>，觀察形狀與方向。',
 '兩種顏色表示波函數的<b>不同相位</b>，可開啟節面查看分界。',
 '點選<b>座標軸</b>可繞該軸旋轉，解除鎖定即可自由旋轉。',
 '按<b>重設視角</b>回到初始方向。'],
face:['幾何成面',
 '開啟<b>選取狀態</b>，選擇平面顏色。',
 '依序選取<b>三個不共線的原子</b>。手機上請稍按住原子再放開。',
 '轉動模型觀察其他原子是否也在同一平面。按<b>清除面</b>重新開始。'],
rx:['化學反應',
 '按<b>有機地圖</b>，在<b>官能基分類</b>搜尋或點選物質。放射圖可切換主要反應與製備方式，點分支看完整產物與反應條件。按<b>更多</b>切換下一頁，按<b>結構比較</b>並排看兩種物質。',
 '從<b>全部反應</b>選擇反應，查看反應式與條件。',
 '按地圖的<b>放大鏡</b>搜尋有機物名稱或化學式。可切到全圖查看各物質的連結。',
 '選<b>路徑</b>，指定起點和終點後按<b>找路徑</b>，用左右鍵鈕逐步查看中間產物，按 ⇄ 交換起點與終點。',
 '拖曳地圖移動，用<b>＋、−</b>縮放，按<b>置中</b>找回中心。'],
titration:['酸鹼滴定',
 '選擇酸鹼組合，在<b>溶液設定</b>調整濃度與體積。',
 '按<b>滴定</b>自動加入溶液，或拖曳滑桿調整體積。',
 '點<b>半當量</b>或<b>當量點</b>，比較曲線上的 <span>pH</span> 與溶液顏色。',
 '切換分頁查看<b>緩衝區、指示劑、溶液組成</b>及計算過程。'],
calculator:['平衡常數計算',
 '點<b>化學式</b>編輯名稱，在前方填入配平係數。',
 '手機長按、桌機雙擊化學式，可切換<b>固體</b>標記。',
 '已知平衡組成時，將 <span>K</span> 欄留空並填入平衡數值。',
 '已知 <span>K</span> 時，填入常數和初始條件，求平衡組成。'],
periodic:['元素週期表',
 '點<b>元素格</b>查看資料，手機也可搜尋名稱、符號或原子序。',
 '切換<b>半徑、電負度、能量</b>，比較同族或同週期的變化。',
 '在<b>溫度與三態</b>調整溫度，觀察元素的物態。',
 '手機點<b>橫向全覽</b>查看整張週期表。'],
diagram:['三相圖',
 '在圖中<b>選點</b>，對照溫度、壓力、物態與粒子圖。',
 '點<b>鎖頭</b>固定溫度或壓力，調整另一個變因。',
 '拖曳時會吸附到相界線。可直接輸入數值，或用方向鍵微調。',
 '本圖採用非等距刻度，沸點、熔點與三相點使用課堂近似值。'],
protein:['蛋白質展示',
 '選取<b>蛋白質結構</b>，載入後拖曳旋轉模型。',
 '點選<b>胺基酸</b>查看資訊，切換主體與水分子的顯示。',
 '關閉<b>自動旋轉</b>可固定方向，按<b>重置</b>恢復視角。'],
organic:['官能基檢驗',
 '點<b>左上角選單</b>切換檢驗，按<b>更換待測物</b>選樣品。',
 '按<b>開始</b>觀察試管變化，再對照反應式。',
 '開啟<b>雙管對照</b>可同時比較兩種樣品。'],
equilibrium:['化學平衡',
 '選一條<b>反應式</b>，每次只改變一個條件。',
 '觀察<b>濃度與速率</b>的變化，找出重新達到平衡的時刻。',
 '按<b>重置實驗</b>回到原始條件，或開啟<b>平衡常數計算機</b>進行計算。'],
lab:['化學實驗室',
 '選<b>電解實驗</b>，可切換自由電解、單電池、雙電池與工業應用。',
 '選<b>光譜實驗室</b>查看能階與譜線。<b>焰色實驗</b>可直接進入同一實驗室的焰色頁。',
 '實驗標題旁的 ⓘ 提供操作說明。點右上角關閉鍵可回到選單。'],
electro:['電化學實驗室',
 ['自由電解','在<b>設定</b>選溶液、電極與電流，按播放。點<b>放大鏡</b>觀察電極附近，再用<b>對照</b>檢視前後差異。'],
 ['單電池','在<b>設定</b>更換金屬，接通電路後觀察電子流向。移除鹽橋，比較電流和電極變化。'],
 ['雙電池','比較<b>順接</b>與<b>逆接</b>的總電動勢。電動勢互相抵消時，電路不會有淨電流。'],
 ['工業應用','從<b>設定</b>選擇製程，再到<b>反應</b>比較兩極產物。拖曳時間軸，對照<b>數據</b>與<b>計算</b>。']],
gas:['氣體實驗室',
 ['氣體定律','選定律，拖曳滑桿觀察各量的變化。用<b>鎖頭</b>固定變因，或選熱力學路徑記錄節點。'],
 ['混合反應','在<b>初始條件</b>設定兩側氣體，混合後比較分壓與莫耳分率。'],
 ['氣體擴散','選通孔擴散、小孔逸散或白煙實驗。觀察<b>粒子移動</b>或白煙出現的位置。'],
 ['排水集氣','調整水溫與水位差。按<b>內外等高</b>，比較總壓與乾燥氣體壓力。'],
 ['波茲曼分布','選擇比較溫度或氣體。拖曳<b>豎線</b>，陰影表示達到門檻速率的分子比例。']],
hydrogen:['光譜實驗室',
 ['能階躍遷','選擇初、末能階，按<b>重播躍遷</b>觀察光子的吸收或放出。'],
 ['光譜觀測','選<b>巴耳末系</b>觀察可見光譜線，再切換譜系比較波長。'],
 ['譜系比較','比較各譜系的<b>終止能階</b>，觀察譜線在哪一端聚集。'],
 ['焰色實驗','選擇不同<b>試劑</b>，比較火焰顏色和特徵譜線。'],
 ['光譜計算','選擇要計算的量，確認<b>輸入單位</b>再比較波長、頻率與能量。'],
 ['公式速查','依物理量找到公式，對照下方的<b>變數與單位</b>。']],
precipitation:['沉澱實驗',
 ['混合沉澱','選兩種溶液，觀察<b>沉澱顏色</b>，再對照反應式找出參與反應的離子。'],
 ['沉澱再溶解','選沉澱與試劑，逐次加入，觀察<b>過量</b>時固體是否消失。'],
 ['溶液顏色','切換溶液，對照<b>離子種類</b>與溶液顏色。'],
 ['速查與鑑別','先依<b>顏色</b>找候選物，再比較它們與試劑的反應。']],
bond:['混成與鍵結',
 ['組裝','從<b>下方骨架</b>加入原子，讓中心原子混成。點選未成鍵的軌域或拖曳原子，沿著「＋」提示成鍵。'],
 ['退回原子','從上方<b>拖曳單顆原子的中心</b>到下方骨架區。對應位置亮起時放開，原子退回後該格會變成灰色。已成鍵的原子須先<b>斷開與它相連的所有鍵</b>。退錯時按「上一步」復原。'],
 ['進度','黃色表示已放入，藍色表示已混成，綠色表示至少形成一條鍵。點選骨架的紫色雙點，可對照中心原子的孤電子對。'],
 ['末端原子','本教學模型用 H 的 1s、鹵素的價層 p、末端 O 和 N 的 2p 形成 σ 鍵。成鍵前紅藍表示 p 軌域的兩種相位。形成 σ 鍵後，兩葉都改用天藍色標示 p 軌域，混成軌域保留原色。'],
 ['錯合物','選擇<b>錯合物</b>或搜尋 PtCl4、NH3、dsp2。Cl⁻ 的 3p、Br⁻ 的 4p 或 NH₃ 中 N 的 sp³ 提供一對電子。拖曳整組 NH₃，拆開時保留 N–H 鍵。'],
 ['順反異構','搜尋「順反」，先讓中心金屬混成。將配基拖到上方的 ＋ 或下方空位，也可以先點配基再點位置。成鍵後拖曳兩種不同配基進行交換，或依序點選兩者。'],
 ['判斷順反','觀察 Cl–金屬–Cl 或 Cl–金屬–Br 的夾角，90° 為順式，180° 為反式。交換動畫只比較結構，不表示實際反應途徑。'],
 ['面式與經式','搜尋「3＋3」。三個 Cl 兩兩成 90° 為面式，有一對相隔 180° 為經式。點選「顯示輔助面」可在旋轉時追蹤三個 Cl。'],
 ['鏡像比較','搜尋「2＋2＋2」，完成組裝後選「鏡像比較」。全順式 A、B 是一對鏡像的教學代號。選「對照視角」看前後兩個配基，再拖曳鏡像嘗試重疊。'],
 ['最佳重疊','系統比對正八面體的 24 種旋轉方向。全順式最多重疊 4 個配基。藍圈向外移出只為看清差異，計分仍採原來的配位位置。'],
 ['金屬軌域','本頁使用傳統價鍵模型，配對與混成是示意步驟。彩色底線標示參與混成的軌域。dsp² 使用內層 d<sub>x²−y²</sub>，d²sp³ 再加入內層 d<sub>z²</sub>。sp³d² 使用外層 d。'],
 ['共振','硝酸根的 3D 模型示範一個共振式，骨架虛線表示三條 N–O 鍵等效。'],
 ['模型','雙原子採原子軌域直接重疊的示意。sp³d、sp³d² 採傳統幾何模型，電子提升與混成動畫用於說明軌域與方向。'],
 ['觀察','長按骨架或畫面上的原子半秒，查看軌域與成鍵資訊。點擊下方 <b>σ、π 數量</b>突顯對應的鍵，再點一次恢復。'],
 ['移動與旋轉','拖曳未成鍵原子可移動或成鍵。單指拖曳已成鍵的原子或軌域可繞該組中心旋轉，拖曳遠處空白可旋轉全景。按<b>回正</b>恢復視角。'],
 ['雙指操作','雙指一起移動可平移，張開或捏合可縮放，轉動雙指可旋轉。放大後可看清葉片內的軌域名稱。']]
};
const tests={
  "溴的四氯化碳試驗": "選乙烯，播放後觀察溴的顏色，再換成飽和烴比較。",
  "過錳酸鉀試驗": "選乙烯，觀察紫色變化與沉澱。",
  "末端炔鑑定": "比較末端炔和內炔，觀察哪一管出現沉澱。",
  "金屬鈉試驗": "選乙醇，觀察模擬中的氣泡，再和其他待測物比較。",
  "氯化鐵顯色試驗": "選苯酚，比較加入前後的溶液顏色。",
  "碳酸氫鈉試驗": "選乙酸，觀察氣泡，再換成其他含羥基的樣品對照。",
  "銀鏡反應": "選乙醛，播放模擬，留意試管內壁的變化。",
  "斐林試驗": "選乙醛或還原糖，觀察加熱動畫中沉澱的顏色。",
  "醇的分級鑑定": "依次選不同級的醇，比較出現混濁的先後。動畫已壓縮時間。",
  "重鉻酸鉀試驗": "比較不同級的醇，記錄哪些試管出現顏色變化。",
  "碘液試驗": "選澱粉，再換其他醣類，對照顯色差異。"
};
const reactions=[
  "選 FeSCN²⁺ 的反應，改變反應物或生成物濃度，觀察紅色深淺與新平衡。",
  "選醋酸，改變醋酸根濃度，比較氫離子濃度的變化。",
  "選 N₂O₄，改變溫度，對照二氧化氮濃度與氣體顏色。",
  "選 N₂ 與 H₂ 的反應，改變體積，比較達新平衡後的氨量。",
  "選 HI，對照體積變化前後的組成，與合成氨的結果比較。",
  "選 Ag₂CrO₄，改變銀離子濃度，觀察沉澱和溶液的變化。"
];
const css=`
:is(#studio-help-specificity,body,:host) .chem-info.chem-info,.chem-info.chem-info.chem-info{
 display:inline-grid!important;place-items:center!important;flex:0 0 40px!important;width:40px!important;height:40px!important;min-width:40px!important;min-height:40px!important;max-width:40px!important;box-sizing:border-box!important;padding:0!important;
 background:transparent!important;border:0!important;color:#c8b088!important;font:bold 14px/1 Georgia,serif!important;cursor:pointer;letter-spacing:0!important;text-indent:0!important;box-shadow:none!important}
.chem-info::before{content:'i';display:grid;place-items:center;width:22px;height:22px;box-sizing:border-box;border:1px solid #96805c;border-radius:50%;font:bold 14px/1 Georgia,serif}
.chem-info:hover::before{color:#ece5d8;border-color:#c8a96a}
.expandable-toggle .chem-info+.studio-arrow{margin-inline-start:0}
.chem-info:focus-visible{outline:2px solid #ffcf87!important;outline-offset:2px!important}
.lab-heading .chem-info{position:absolute;right:58px;top:50%;transform:translateY(-50%)}
body:not(.studio-mobile) .chem-desktop-help{margin-left:auto}
body.studio-mobile #controls-panel .chem-desktop-help.chem-info{display:none!important}
body.studio-mobile[data-sheet=balance] #studio-title{display:flex;align-items:center}
body.studio-mobile[data-sheet=balance] #balance-card .balance-card-heading{display:none!important}
body.studio-mobile[data-sheet=balance] #balance-card .balance-card-header{justify-content:flex-end}
#configSearchInput,#substanceSearchInput{min-width:0}
header:has(#menu+#title) #title{position:static;transform:none;margin:0 auto;font-size:clamp(14px,4.5vw,23px);white-space:normal;text-align:center}
header:has(#menu+#title){gap:5px}
header:has(#preset) #preset{flex:1;min-width:0}
dialog:has(#preset) nav{gap:1px}
@media(max-width:365px){dialog:has(#preset) nav button{font-size:13px}}
header:has(#tabs) strong{margin-right:8px}
@media(max-width:420px){
 header:has(#preset) #settings{font-size:13px;padding-inline:4px;white-space:nowrap}
 header:has(#preset) h1{font-size:16px}
 header:has(#headSelect){flex-wrap:nowrap}
 #headSelect{flex:1;min-width:0}
 #headSelect select{min-width:0;padding-left:3px}
 header:has(#headSelect) h1{font-size:14px}
}
@media(max-width:355px){
 header:has(#headSelect) h1{white-space:normal;max-width:44px;line-height:1.15}
 header:has(#headSelect) #law{font-size:11px}
}
`;
function style(root){
 const el=document.createElement('style');
 el.textContent=css;
 root.append(el);
}
style(document.head);
function decorate(b){
 b.classList.add('chem-info');
 b.replaceChildren();
 if(b.tagName==='SPAN'){
   b.role='button';b.tabIndex=0;
   b.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();e.stopPropagation();b.click()}};
 }
}
// Same typography, palette and dimensions as the fusion game's help sheet.
const sheetCSS=`
 *{box-sizing:border-box}
 dialog{margin:auto;width:calc(100% - 40px);max-width:420px;max-height:88dvh;overflow:auto;overscroll-behavior:contain;
 background:#161513;color:#ece5d8;border:1px solid #33302a;border-radius:20px;padding:26px 24px 22px;
 box-shadow:0 24px 60px rgba(0,0,0,.7);font:16px/normal "PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif;text-align:left}
 dialog::backdrop{background:rgba(0,0,0,.72)}
 h2{font-weight:700;font-size:23px;letter-spacing:.06em;margin:0 0 16px}
 ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:11px}
 li,p{font-size:14.5px;line-height:1.55;color:#b8b1a4}
 li{position:relative;padding-left:17px}
 li::before{content:"";position:absolute;left:1px;top:.58em;width:5px;height:5px;border-radius:50%;background:#8d867a}
 b{color:#ece5d8;font-weight:600}
 span{font-family:"Songti TC","Noto Serif TC","PMingLiU","MingLiU",serif;color:#c8a96a;letter-spacing:.02em}
 button{cursor:pointer;width:100%;margin-top:22px;padding:11px 8px;letter-spacing:.16em;border:1px solid #ece5d8;background:#ece5d8;color:#171512;font-family:inherit;font-size:15px;font-weight:600;border-radius:12px;min-height:50px}
 button:active{opacity:.82}
 details+details{border-top:1px solid #33302a}
 summary{display:flex;justify-content:space-between;cursor:pointer;list-style:none;padding:11px 0;font-size:15px;font-weight:600}
 summary::-webkit-details-marker{display:none}
 summary::after{content:'＋';color:#c8a96a}
 details[open] summary::after{content:'−'}
 p{margin:0 0 12px}
 h2:focus{outline:none}
 :is(button,summary,a):focus-visible{outline:2px solid #c8a96a;outline-offset:2px}
`;
function show(key,source){
 const [title,...items]=topics[key];
 const host=document.createElement('div');
 const shadow=host.attachShadow({mode:'open'});
 shadow.innerHTML='<style>'+sheetCSS+'</style><dialog aria-labelledby="help-title"><h2 id="help-title" tabindex="-1" autofocus></h2><button>關閉</button></dialog>';
 const dlg=shadow.querySelector('dialog'),close=shadow.querySelector('button');
 dlg.querySelector('h2').textContent=title;
 close.onclick=()=>dlg.close();
 dlg.onclose=()=>host.remove();
 dlg.onkeydown=e=>e.stopPropagation();
 dlg.onclick=e=>{
   if(e.target!==dlg)return;
   const r=dlg.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close();
 };
 if(Array.isArray(items[0])){
   const root=source.getRootNode();
   const active=root.querySelector('nav .on,nav .active,nav [aria-selected=true],nav [aria-pressed=true]')?.textContent.trim();
   const current=key==='bond' && document.body.classList.contains('building')?items.findIndex(([name])=>name==='退回原子'):Math.max(0,items.findIndex(([name])=>name===active));
   items.forEach(([name,copy],i)=>{
     const row=document.createElement('details');
     row.name='experiment';
     row.innerHTML='<summary>'+name+'</summary><p>'+copy+'</p>';
     close.before(row);
     row.open=i===current;
     row.ontoggle=()=>{
       if(row.open)for(const other of dlg.querySelectorAll('details[open]'))if(other!==row)other.open=false;
     };
   });
 }else{
   if(key==='organic'){
     const name=$('#title').textContent.trim();
     if(Object.hasOwn(tests,name))items.push('<b>'+name+'</b>　'+tests[name]);
   }
   if(key==='equilibrium'){
     const i=[...document.querySelectorAll('.equation-btn')].findIndex(b=>b.classList.contains('active'));
     if(reactions[i])items.push(reactions[i]);
   }
   const list=document.createElement('ul');
   list.innerHTML=items.map(item=>'<li>'+item+'</li>').join('');
   close.before(list);
 }
 document.body.append(host);
 dlg.showModal();
 dlg.scrollTop=0;
}
function button(key,b=document.createElement('button')){
 b.type='button';
 decorate(b);
 b.setAttribute('aria-label',topics[key][0]+'操作說明');
 b.setAttribute('aria-haspopup','dialog');
 b.onclick=e=>{e.preventDefault();e.stopPropagation();show(key,b)};
 return b;
}
const key=document.currentScript.dataset.topic;
const $=s=>document.querySelector(s);
if(key==='existing'){
 document.querySelectorAll('#helpBtn').forEach(decorate);
}else if(key==='calculator'){
 button(key,$('.k-mobile-help-btn'));
 $('button[onclick="resetData()"]:not(.k-mobile-trash-btn)').after(button(key));
}else if(key){
 const header=$('.lab-heading')||$('header');
 if(key==='periodic') header.querySelector('h1').append(button(key));
 else if(key==='electro') header.querySelector('#expand').before(button(key));
 else header.insertBefore(button(key),header.querySelector('#exit'));
}else{
 $('#config-modal .config-header').append(button('config'));
 button('balance',$('.balance-card-info'));
 const rx=button('rx');
 rx.classList.add('chem-desktop-help');
 $('#reaction-explorer').before(rx);
 decorate($('[onclick="togglePgFlowchart(event)"]'));
 const orbit=button('orbit');
 orbit.classList.add('chem-desktop-help');
 $('#orbital-controls summary').append(orbit);
 const face=$('#btn-face-mode').closest('.panel-wrapper');
 const help=button('face',document.createElement('span'));
 help.style.marginLeft='auto';
 face.querySelector('.expandable-toggle').append(help);
 for(const el of document.body.children){
   const root=el.shadowRoot;
   if(!root?.querySelector('dialog>header #close'))continue;
   const isGas=!!root.querySelector('#headSelect');
   style(root);
   root.querySelector('header #close').before(button(isGas?'gas':'titration'));
 }
}
return {button,topics};
})();
