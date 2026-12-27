// ==========================================
// data_molecules.js - 分子結構定義與輔助函式
// ==========================================

let MOLECULE_DB = {};
let MOLECULE_INDEX = {};

// 幾何輔助函式
const di = (e, dist=60) => [{elem:e,x:-dist,y:0,z:0},{elem:e,x:dist,y:0,z:0}];
const getLinear = (c, o, r=70) => [ {elem:c,x:0,y:0,z:0, lpCount:0}, {elem:o,x:-r,y:0,z:0}, {elem:o,x:r,y:0,z:0} ];
const getTrigPlanar = (c, o, r=70) => [ {elem:c,x:0,y:0,z:0, lpCount:0}, {elem:o,x:0,y:r,z:0}, {elem:o,x:r*0.866,y:-r*0.5,z:0}, {elem:o,x:-r*0.866,y:-r*0.5,z:0} ];
const getTetra = (c, o, d=60) => { const r = d / 1.73205; return [ {elem:c,x:0,y:0,z:0, lpCount:0}, {elem:o,x:r,y:-r,z:r}, {elem:o,x:-r,y:r,z:r}, {elem:o,x:-r,y:-r,z:-r}, {elem:o,x:r,y:r,z:-r} ]; };
const getOcta = (c, o, r=65) => [{elem:c,x:0,y:0,z:0, lpCount:0}, {elem:o,x:r,y:0,z:0}, {elem:o,x:-r,y:0,z:0}, {elem:o,x:0,y:r,z:0}, {elem:o,x:0,y:-r,z:0}, {elem:o,x:0,y:0,z:r}, {elem:o,x:0,y:0,z:-r}];
const benzBase=[{x:0,y:70,z:0},{x:60,y:35,z:0},{x:60,y:-35,z:0},{x:0,y:-70,z:0},{x:-60,y:-35,z:0},{x:-60,y:35,z:0}];
function getBenzH(i,s=35){const v=benzBase[i],l=Math.sqrt(v.x**2+v.y**2);return{x:v.x+v.x/l*s,y:v.y+v.y/l*s,z:0};}

// 1. 修改 addMol 定義，確保 variantType 被儲存
const addMol = (keysStr, center, hybrid, shape, angle, mp, bp, atoms, bonds, variants = null, desc = null, pg = null, variantType = "isomer") => {
    if (typeof MOLECULE_INDEX === 'undefined') MOLECULE_INDEX = {};
    if (typeof MOLECULE_DB === 'undefined') MOLECULE_DB = {};
    const keys = keysStr.split('|');
    const mainKey = keys[0].trim();
    const mainKeyUpper = mainKey.toUpperCase();
    keys.forEach(k => { MOLECULE_INDEX[k.trim().toUpperCase()] = { key: mainKey, variant: null }; });

    const baseData = { 
        center, hybrid, 
        shape: Array.isArray(shape) ? `${shape[0]} (${shape[1]})` : shape, 
        angle, mp, bp, atomsRaw: atoms, bondsRaw: bonds, desc, fullKey: keysStr,
        isMetal: false, pg: pg,
        variantType: variantType // 核心修改：存入標籤
    };
    
    if (variants) {
        baseData.variants = {};
        for (let vKeyRaw in variants) {
            const uniqueID = vKeyRaw; 
            const vObj = variants[vKeyRaw];
            baseData.variants[uniqueID] = { 
                ...baseData, // 繼承 variantType
                atomsRaw: vObj.atoms, bondsRaw: vObj.bonds,
                pg: vObj.pg || baseData.pg || null,
                mp: vObj.mp !== undefined ? vObj.mp : baseData.mp,
                bp: vObj.bp !== undefined ? vObj.bp : baseData.bp,
                desc: vObj.desc !== undefined ? vObj.desc : baseData.desc,
                fullKey: vKeyRaw 
            };
        }
    }
    MOLECULE_DB[mainKey] = baseData;
};

// 2. 修改 updateVariantUI，改為「只看標籤，不抓關鍵字」
function updateVariantUI(key, activeVariant) {
    const rootData = MOLECULE_DB[key];
    variantSelector.innerHTML = ''; 
    variantSelector.className = ''; 
    
    if (rootData.variants) {
        variantSelector.style.display = 'block';
        const hdr = document.createElement('div');
        hdr.className = 'variant-header';

        // 定義標籤對應的樣式與標題
        const TYPE_CONFIG = {
            "isomer":    { class: "",                title: "選擇同分異構物 (Isomer):" },
            "resonance": { class: "resonance-theme", title: "選擇共振結構 (Resonance):" },
            "structure": { class: "structure-theme", title: "選擇結構層次 (Structure):" },
            "acid":      { class: "acid-theme",      title: "選擇解離狀態 (Dissociation):" },
            "allotrope": { class: "allotrope-theme", title: "選擇同素異形體 (Allotrope):" },
            "polymorph": { class: "polymorph-theme", title: "選擇同質異形體 (Polymorph):" }
        };

        // 根據 addMol 傳入的 variantType 讀取設定
        const config = TYPE_CONFIG[rootData.variantType] || TYPE_CONFIG["isomer"];
        
        if (config.class) variantSelector.classList.add(config.class);
        hdr.textContent = config.title; // 套用對應標題
        variantSelector.appendChild(hdr);

        for (let vKey in rootData.variants) {
            const div = document.createElement('div');
            div.className = 'variant-option';
            const radio = document.createElement('input');
            radio.type = 'radio'; radio.name = 'v';
            if (vKey === activeVariant) radio.checked = true;
            const span = document.createElement('span'); 
            const variantData = rootData.variants[vKey];
            const parts = (variantData.fullKey || vKey).split('|');
            span.innerHTML = parts.length > 1 ? ` ${parts[1].trim()}` : ` ${formatFormula(parts[0].trim())}`;
            div.appendChild(radio); div.appendChild(span);
            div.addEventListener('click', () => loadMolecule(key, vKey));
            variantSelector.appendChild(div);
        }
    } else {
        variantSelector.style.display = 'none';
    }
}

function markReps(atoms, bonds, cnA, elemA, cnB, elemB) {
    const counts = new Array(atoms.length).fill(0);
    bonds.forEach(b => { counts[b[0]]++; counts[b[1]]++; });
    atoms.forEach((a, i) => {
        if (a.elem === elemA && counts[i] === cnA) a.isRepresentative = true;
        else if (a.elem === elemB && counts[i] === cnB) a.isRepresentative = true;
        else a.isRepresentative = false;
    });
}

//NaCl晶體
(function(){
    const sa=[{elem:"Na",x:-40,y:0,z:0,r:20,lpCount:0},{elem:"Cl",x:40,y:0,z:0,r:35,lpCount:0}], sb=[[0,1,"ionic_thin"]];
    const ca=[], cb=[], s=120;
    for(let x=-1;x<=1;x++) for(let y=-1;y<=1;y++) for(let z=-1;z<=1;z++){
        const isNa=(Math.abs(x+y+z)%2!==0);
        ca.push({elem:isNa?"Na":"Cl",x:x*s,y:y*s,z:z*s,r:isNa?18:34,lpCount:0,gx:x,gy:y,gz:z,isRepresentative:(!x&&!y&&!z)});
    }
    for(let i=0;i<ca.length;i++) for(let j=i+1;j<ca.length;j++){
        const dist=Math.abs(ca[i].x-ca[j].x)+Math.abs(ca[i].y-ca[j].y)+Math.abs(ca[i].z-ca[j].z);
        if(Math.abs(dist-s)<1){
            const onFace=(Math.abs(ca[i].gx)===1&&ca[i].gx===ca[j].gx)||(Math.abs(ca[i].gy)===1&&ca[i].gy===ca[j].gy)||(Math.abs(ca[i].gz)===1&&ca[i].gz===ca[j].gz);
            cb.push([i,j,onFace?"ionic_thick":"ionic_thin"]);
        }
    }
    addMol("NaCl|氯化鈉|食鹽","Na","-","-","-","801","1465",sa,sb,{
        "Simple|基本單元 (離子對)":{atoms:sa,bonds:sb,hybrid:"-",shape:"-",desc:'<div class="info-section"><div class="info-title">🧂 物質簡介</div><div class="info-body"><strong>氯化鈉 (NaCl)</strong><br>俗稱食鹽。純淨時為無色透明晶體。它是生活中最重要的調味品與防腐劑。</div></div>'},
        "Crystal|晶體堆積 (FCC)":{atoms:ca,bonds:cb,isIonic:true,edgeRelation:"a = 2(r<sub>+</sub> + r<sub>-</sub>)",desc:'<div class="info-section"><div class="info-title">🧊 晶體特性</div><div class="info-body"><strong>面心立方堆積 (FCC)</strong><br>氯化鈉具有高熔點 (801°C)。每個鈉離子周圍都被6個氯離子包圍，配位數為 6。<br><span style="color:#facc15">★ 點擊中心原子可查看配位數。</span></div></div>'}
    },'<div class="info-section"><div class="info-title">🧂 氯化鈉</div><div class="info-body">請切換選項檢視。</div></div>', "-", "structure");
    if(MOLECULE_DB["NaCl"]?.variants){MOLECULE_DB["NaCl"].variants["Crystal|晶體堆積 (FCC)"].isIonic=true;MOLECULE_DB["NaCl"].variants["Simple|基本單元 (離子對)"].isIonic=true;}
})();

//CsCl晶體
(function(){
    const sa=[{elem:"Cs",x:-45,y:0,z:0,r:26,lpCount:0},{elem:"Cl",x:45,y:0,z:0,r:34,lpCount:0}], sb=[[0,1,"ionic_thin"]];
    const ca=[], cb=[], s=200;
    ca.push({elem:"Cs",x:0,y:0,z:0,r:26,isRepresentative:true});
    [-1,1].forEach(x=>[-1,1].forEach(y=>[-1,1].forEach(z=>{ca.push({elem:"Cl",x:x*s*0.5,y:y*s*0.5,z:z*s*0.5,r:34,isCorner:true}); cb.push([0,ca.length-1,"ionic_thin"]);})));
    for(let i=1;i<ca.length;i++) for(let j=i+1;j<ca.length;j++) if(Math.abs((Math.abs(ca[i].x-ca[j].x)+Math.abs(ca[i].y-ca[j].y)+Math.abs(ca[i].z-ca[j].z))-s)<5) cb.push([i,j,"ionic_thick"]);
    addMol("CsCl|氯化銫|Cesium Chloride","Cs","-","-","-","645","1290",sa,sb,{
        "Simple|基本單元 (離子對)":{atoms:sa,bonds:sb,hybrid:"-",shape:"-",desc:'<div class="info-section"><div class="info-title">⚛️ 物質簡介</div><div class="info-body"><strong>氯化銫 (CsCl)</strong><br>由銫離子 (Cs⁺) 與氯離子 (Cl⁻) 組成。銫離子半徑較大，形成配位數 8 的結構。</div></div>'},
        "Crystal|晶體堆積 (SC)":{atoms:ca,bonds:cb,isIonic:true,edgeRelation:"√3 a = 2(r⁺+r⁻)",desc:'<div class="info-section"><div class="info-title">🧊 晶體結構</div><div class="info-body"><strong>簡單立方堆積 (SC)</strong><br>氯離子構成簡單立方，銫離子填入體心。配位數為 8。<br><span style="color:#facc15">★ 點擊中央 Cs 離子可查看配位數。</span></div></div>'}
    },'<div class="info-section"><div class="info-title">🧊 氯化銫</div><div class="info-body">請切換選項檢視。</div></div>', "-", "structure");
    if(MOLECULE_DB["CsCl"]?.variants){MOLECULE_DB["CsCl"].variants["Crystal|晶體堆積 (SC)"].isIonic=true;MOLECULE_DB["CsCl"].variants["Simple|基本單元 (離子對)"].isIonic=true;}
})();

//ZnS晶體
(function(){
    const sa=[{elem:"Zn",x:-45,y:0,z:0,r:18,lpCount:0},{elem:"S",x:45,y:0,z:0,r:30,lpCount:0}], sb=[[0,1,"ionic_thin"]];
    const ca=[], cb=[], scale=220, bondDist=scale*0.433; 
    const baseS=[[0,0,0],[1,0,0],[0,1,0],[0,0,1],[1,1,0],[1,0,1],[0,1,1],[1,1,1],[0.5,0.5,0],[0.5,0,0.5],[0,0.5,0.5],[0.5,1,0.5],[1,0.5,0.5],[0.5,0.5,1]];
    const baseZn=[[0.25,0.25,0.25],[0.75,0.75,0.25],[0.75,0.25,0.75],[0.25,0.75,0.75]];
    let idx=0;
    baseS.forEach((p,i)=>ca.push({elem:"S",x:(p[0]-0.5)*scale,y:(p[1]-0.5)*scale,z:(p[2]-0.5)*scale,r:28,isCorner:(i<8),idx:idx++}));
    baseZn.forEach(p=>ca.push({elem:"Zn",x:(p[0]-0.5)*scale,y:(p[1]-0.5)*scale,z:(p[2]-0.5)*scale,r:12,isRepresentative:true}));
    for(let i=14;i<ca.length;i++) for(let j=0;j<14;j++) if(Math.abs(Math.sqrt((ca[i].x-ca[j].x)**2+(ca[i].y-ca[j].y)**2+(ca[i].z-ca[j].z)**2)-bondDist)<20) cb.push([i,j,"ionic_thin"]);
    for(let i=0;i<14;i++) for(let j=i+1;j<14;j++) if(ca[i].isCorner&&ca[j].isCorner&&Math.abs(Math.sqrt((ca[i].x-ca[j].x)**2+(ca[i].y-ca[j].y)**2+(ca[i].z-ca[j].z)**2)-scale)<5) cb.push([i,j,"ionic_thick"]);
    addMol("ZnS|閃鋅礦|硫化鋅|Zinc Blende","Zn","-","-","-","1185","昇華",sa,sb,{
        "Simple|基本單元 (離子對)":{atoms:sa,bonds:sb,hybrid:"-",shape:"-",desc:'<div class="info-section"><div class="info-title">💡 物質性質</div><div class="info-body"><strong>硫化鋅 (ZnS)</strong><br>白色或微黃色粉末。具有螢光特性，摻雜微量金屬後可用於製作夜光塗料、螢光屏以及陰極射線管。</div></div>'},
        "Crystal|晶體堆積 (FCC)":{atoms:ca,bonds:cb,isIonic:true,edgeRelation:"4(r<sub>+</sub> + r<sub>-</sub>) = √3 a",desc:'<div class="info-section"><div class="info-title">💎 閃鋅礦 (ZnS)</div><div class="info-body">硫離子(S²⁻)構成面心立方堆積，鋅離子(Zn²⁺)位於四面體空隙。<br><span style="color:#facc15">★ 點擊任一內部的 Zn 離子可查看配位數。</span></div></div>'}
    },'<div class="info-section"><div class="info-title">💡 硫化鋅</div><div class="info-body">請切換選項檢視。</div></div>', "-", "structure");
    if(MOLECULE_DB["ZnS"]?.variants){MOLECULE_DB["ZnS"].variants["Crystal|晶體堆積 (FCC)"].isIonic=true;MOLECULE_DB["ZnS"].variants["Simple|基本單元 (離子對)"].isIonic=true;}
})();

//CuCl晶體
(function(){
    const sa=[{elem:"Cu",x:-45,y:0,z:0,r:13,lpCount:0},{elem:"Cl",x:45,y:0,z:0,r:27,lpCount:0}], sb=[[0,1,"ionic_thin"]];
    const ca=[], cb=[], scale=220, bondDist=scale*0.433;
    const baseCl=[[0,0,0],[1,0,0],[0,1,0],[0,0,1],[1,1,0],[1,0,1],[0,1,1],[1,1,1],[0.5,0.5,0],[0.5,0,0.5],[0,0.5,0.5],[0.5,1,0.5],[1,0.5,0.5],[0.5,0.5,1]];
    const baseCu=[[0.25,0.25,0.25],[0.75,0.75,0.25],[0.75,0.25,0.75],[0.25,0.75,0.75]];
    let clIdx=0;
    baseCl.forEach((p,i)=>ca.push({elem:"Cl",x:(p[0]-0.5)*scale,y:(p[1]-0.5)*scale,z:(p[2]-0.5)*scale,r:27,isCorner:(i<8),idx:clIdx++}));
    baseCu.forEach(p=>ca.push({elem:"Cu",x:(p[0]-0.5)*scale,y:(p[1]-0.5)*scale,z:(p[2]-0.5)*scale,r:13,isRepresentative:true}));
    for(let i=14;i<ca.length;i++) for(let j=0;j<14;j++) if(Math.abs(Math.sqrt((ca[i].x-ca[j].x)**2+(ca[i].y-ca[j].y)**2+(ca[i].z-ca[j].z)**2)-bondDist)<20) cb.push([i,j,"ionic_thin"]);
    for(let i=0;i<14;i++) for(let j=i+1;j<14;j++) if(ca[i].isCorner&&ca[j].isCorner&&Math.abs(Math.sqrt((ca[i].x-ca[j].x)**2+(ca[i].y-ca[j].y)**2+(ca[i].z-ca[j].z)**2)-scale)<5) cb.push([i,j,"ionic_thick"]);
    addMol("CuCl|氯化亞銅|Nantokite","Cu","-","-","-","430","1490",sa,sb,{
        "Simple|基本單元 (離子對)":{atoms:sa,bonds:sb,hybrid:"-",shape:"-",desc:'<div class="info-section"><div class="info-title">🔸 物質簡介</div><div class="info-body"><strong>氯化亞銅 (CuCl)</strong><br>白色固體，難溶於水。結構與閃鋅礦(ZnS)相同。</div></div>'},
        "Crystal|晶體堆積 (FCC)":{atoms:ca,bonds:cb,isIonic:true,edgeRelation:"4(r<sub>+</sub> + r<sub>-</sub>) = √3 a",desc:'<div class="info-section"><div class="info-title">🧊 晶體結構</div><div class="info-body"><strong>面心立方堆積 (FCC)</strong><br>結構同閃鋅礦。氯離子堆積，亞銅離子填入四面體空隙。<br><span style="color:#facc15">★ 點擊任一內部 Cu⁺ 可查看配位數。</span></div></div>'}
    },'<div class="info-section"><div class="info-title">🔸 氯化亞銅</div><div class="info-body">請切換選項檢視。</div></div>', "-", "structure");
    if(MOLECULE_DB["CuCl"]?.variants){MOLECULE_DB["CuCl"].variants["Crystal|晶體堆積 (FCC)"].isIonic=true;MOLECULE_DB["CuCl"].variants["Simple|基本單元 (離子對)"].isIonic=true;}
})();

//TiO2晶體
(function(){
    const sa=[{elem:"Ti",x:0,y:0,z:0,r:11,lpCount:0},{elem:"O",x:50,y:0,z:0,r:21,lpCount:0},{elem:"O",x:-50,y:0,z:0,r:21,lpCount:0}], sb=[[0,1,"ionic_thin"],[0,2,"ionic_thin"]];
    const ca=[], cb=[], scale=180, c_ratio=0.65, u=0.3;
    const baseTi=[[0,0,0],[1,0,0],[0,1,0],[0,0,1],[1,1,0],[1,0,1],[0,1,1],[1,1,1],[0.5,0.5,0.5]];
    const baseO=[[u,u,0],[1-u,1-u,0],[u,u,1],[1-u,1-u,1],[0.5+u,0.5-u,0.5],[0.5-u,0.5+u,0.5]];
    let tiIdx=0;
    baseTi.forEach((p,i)=>ca.push({elem:"Ti",x:(p[0]-0.5)*scale,y:(p[1]-0.5)*scale,z:(p[2]-0.5)*scale*c_ratio,r:11,isCorner:(i<8),idx:tiIdx++,isRepresentative:(i===8)}));
    baseO.forEach(p=>ca.push({elem:"O",x:(p[0]-0.5)*scale,y:(p[1]-0.5)*scale,z:(p[2]-0.5)*scale*c_ratio,r:21,isCorner:false}));
    for(let i=0;i<ca.length;i++) for(let j=i+1;j<ca.length;j++){
        if(ca[i].elem===ca[j].elem) continue;
        if(Math.sqrt((ca[i].x-ca[j].x)**2+(ca[i].y-ca[j].y)**2+(ca[i].z-ca[j].z)**2)<scale*0.75) cb.push([i,j,"ionic_thin"]);
    }
    for(let i=0;i<8;i++) for(let j=i+1;j<8;j++){
        const dx=Math.abs(ca[i].x-ca[j].x), dy=Math.abs(ca[i].y-ca[j].y), dz=Math.abs(ca[i].z-ca[j].z);
        if((Math.abs(dx-scale)<5&&dy<5&&dz<5)||(Math.abs(dy-scale)<5&&dx<5&&dz<5)||(Math.abs(dz-scale*c_ratio)<5&&dx<5&&dy<5)) cb.push([i,j,"ionic_thick"]);
    }
    addMol("TiO2|金紅石|二氧化鈦|Rutile","Ti","-","-","-","1843","2972",sa,sb,{
        "Simple|基本單元":{atoms:sa,bonds:sb,hybrid:"-",shape:"-",desc:'<div class="info-section"><div class="info-title">⬜ 物質簡介</div><div class="info-body"><strong>二氧化鈦 (TiO₂)</strong><br>白色粉末，廣泛用於白色顏料、防曬乳及光觸媒。</div></div>'},
        "Crystal|晶體堆積 (Tetragonal)":{atoms:ca,bonds:cb,isIonic:true,edgeRelation:"複雜幾何",desc:'<div class="info-section"><div class="info-title">🧊 晶體結構</div><div class="info-body"><strong>四方晶系 (金紅石型)</strong><br>鈦離子位於體心與頂點，氧離子位於面上。Ti⁴⁺ 配位數為 6 (八面體)，O²⁻ 配位數為 3 (平面三角)。<br><span style="color:#facc15">★ 點擊體心 Ti⁴⁺ 可查看配位數。</span></div></div>'}
    },'<div class="info-section"><div class="info-title">⬜ 金紅石</div><div class="info-body">請切換選項檢視。</div></div>', "-", "structure");
    if(MOLECULE_DB["TiO2"]?.variants){MOLECULE_DB["TiO2"].variants["Crystal|晶體堆積 (Tetragonal)"].isIonic=true;MOLECULE_DB["TiO2"].variants["Simple|基本單元"].isIonic=true;}
})();

//Cu2O晶體
(function(){
    const scale=180, baseO=[[0,0,0],[1,0,0],[0,1,0],[0,0,1],[1,1,0],[1,0,1],[0,1,1],[1,1,1],[0.5,0.5,0.5]], baseCu=[[0.25,0.25,0.25],[0.75,0.75,0.25],[0.75,0.25,0.75],[0.25,0.75,0.75]];
    const ca=[...baseO.map((p,i)=>({elem:"O",x:(p[0]-0.5)*scale,y:(p[1]-0.5)*scale,z:(p[2]-0.5)*scale,r:21,isCorner:i<8,isRepresentative:i===8})),...baseCu.map(p=>({elem:"Cu",x:(p[0]-0.5)*scale,y:(p[1]-0.5)*scale,z:(p[2]-0.5)*scale,r:13,isRepresentative:true}))];
    const cb=[];
    for(let i=0;i<ca.length;i++) for(let j=i+1;j<ca.length;j++){
        const d=Math.hypot(ca[i].x-ca[j].x,ca[i].y-ca[j].y,ca[i].z-ca[j].z);
        if(ca[i].elem!==ca[j].elem&&Math.abs(d-scale*0.433)<20) cb.push([i,j,"ionic_thin"]);
        if(ca[i].isCorner&&ca[j].isCorner&&Math.abs(d-scale)<5) cb.push([i,j,"ionic_thick"]);
    }
    const sa=[{elem:"O",x:0,y:0,z:0,r:21},{elem:"Cu",x:50,y:0,z:0,r:13},{elem:"Cu",x:-50,y:0,z:0,r:13}], sb=[[0,1,"ionic_thin"],[0,2,"ionic_thin"]];
    addMol("Cu2O|赤銅礦|氧化亞銅|Cuprite","Cu","-","-","-","1235","1800",sa,sb,{
        "Simple|基本單元":{atoms:sa,bonds:sb,hybrid:"-",shape:"-",desc:'<div class="info-section"><div class="info-title">🔴 物質簡介</div><div class="info-body"><strong>氧化亞銅 (Cu₂O)</strong><br>紅色固體。Cu⁺ 為直線型配位 (CN=2)，O²⁻ 為四面體型配位 (CN=4)。</div></div>'},
        "Crystal|晶體堆積 (Cubic)":{atoms:ca,bonds:cb,isIonic:true,edgeRelation:"複雜幾何",desc:'<div class="info-section"><div class="info-title">🧊 晶體結構</div><div class="info-body"><strong>赤銅礦結構</strong><br>氧離子(紅)構成體心立方，銅離子(橘)位於氧離子連線中點。<br>• 點擊<strong>紅色氧離子</strong> (體心) 可見配位數為 4。<br>• 點擊任一<strong>橘色銅離子</strong> 可見配位數為 2。</div></div>'}
    },'<div class="info-section"><div class="info-title">🔴 赤銅礦</div><div class="info-body">請切換選項檢視。</div></div>', "-", "structure");
    if(MOLECULE_DB["Cu2O"]?.variants){MOLECULE_DB["Cu2O"].variants["Crystal|晶體堆積 (Cubic)"].isIonic=true;MOLECULE_DB["Cu2O"].variants["Simple|基本單元"].isIonic=true;}
})();











// ==========================================
// 金屬晶體生成模組 (CN=12 延伸增強版)
// ==========================================

function ensureElement(elem, defaultColor, defaultR) {
    if (typeof ELEMENT_PROPS !== 'undefined' && !ELEMENT_PROPS[elem]) {
        ELEMENT_PROPS[elem] = { ve: 1, c3d: defaultColor, r3d: defaultR, lp: 0, mass: 0, en: 0 };
    }
}

// 1. 簡單立方 (SC) 
function addMetal_SC(elem, name, mp, bp, scale=160) {
    ensureElement(elem, "#ab5c00", 28);
    const atoms = []; const bonds = [];
    for (let x = 0; x <= 1; x++) {
        for (let y = 0; y <= 1; y++) {
            for (let z = 0; z <= 1; z++) {
                atoms.push({ elem: elem, x: (x-0.5)*scale, y: (y-0.5)*scale, z: (z-0.5)*scale, r: 28, isRepresentative: true });
            }
        }
    }
    for (let i = 0; i < atoms.length; i++) {
        for (let j = i + 1; j < atoms.length; j++) {
            const d = Math.sqrt((atoms[i].x-atoms[j].x)**2 + (atoms[i].y-atoms[j].y)**2 + (atoms[i].z-atoms[j].z)**2);
            if (Math.abs(d - scale) < 10) bonds.push([i, j, "ionic_thick"]);
        }
    }
    addMol(`${elem}|${name}`, "Metal", "簡單立方堆積 (SC)", "52.4%", "6", mp, bp, atoms, bonds, null,
        `<div class="info-section"><div class="info-title">📦 簡單立方 (SC)</div><div class="info-body">金屬範例：<strong>${elem}</strong>。<br>空間利用率 52.4%。原子僅位於立方體頂點，沿著邊長互相接觸。</div></div>`);
    if(MOLECULE_DB[elem]) { MOLECULE_DB[elem].isIonic = true; MOLECULE_DB[elem].isMetal = true; MOLECULE_DB[elem].edgeRelation = "a = 2r"; }
}

// 2. 體心立方 (BCC)
function addMetal_BCC(elem, name, mp, bp, scale=200) {
    ensureElement(elem, "#9ca3af", 24); 
    const atoms = []; const bonds = [];
    const h = scale / 2;
    atoms.push({ elem: elem, x: 0, y: 0, z: 0, r: 24, isRepresentative: true });
    const pts = [[-h,-h,-h],[h,-h,-h],[h,h,-h],[-h,h,-h],[-h,-h,h],[h,-h,h],[h,h,h],[-h,h,h]];
    pts.forEach(p => atoms.push({ elem: elem, x: p[0], y: p[1], z: p[2], r: 24 }));
    for(let i=1; i<=8; i++) bonds.push([0, i, "ionic_thin"]);
    const cubeEdges = [[1,2],[2,3],[3,4],[4,1],[5,6],[6,7],[7,8],[8,5],[1,5],[2,6],[3,7],[4,8]];
    cubeEdges.forEach(e => bonds.push([e[0], e[1], "ionic_thick"]));
    addMol(`${elem}|${name}`, "Metal", "體心立方堆積 (BCC)", "68%", "8", mp, bp, atoms, bonds, null,
        `<div class="info-section"><div class="info-title">🧊 體心立方 (BCC)</div><div class="info-body">金屬範例：<strong>${elem}</strong>。<br>空間利用率 68%。原子位於角落與體中心，沿著體對角線互相接觸。</div></div>`);
    if(MOLECULE_DB[elem]) { MOLECULE_DB[elem].isIonic = true; MOLECULE_DB[elem].isMetal = true; MOLECULE_DB[elem].edgeRelation = "√3 a = 4r"; }
}

// 3. 面心立方 (FCC) - 升級為 5-4-5-4 堆積 (展示 CN=12)
function addMetal_FCC(elem, name, mp, bp, scale=200) {
    ensureElement(elem, "#d1d5db", 22);
    const atoms = []; const bonds = [];
    const h = scale / 2;
    
    // 定義四層：L1(5) -> L2(4) -> L3(5) -> L4(4)
    // 我們將座標中心設在 L3 的中心原子，方便旋轉觀察
    const addLayer5 = (z, isMain) => {
        const s = atoms.length;
        // 中心
        atoms.push({ elem: elem, x: 0, y: 0, z: z, r: 22, isRepresentative: isMain });
        // 四個角
        const corners = [[-h,-h,z],[h,-h,z],[h,h,z],[-h,h,z]];
        corners.forEach(p => atoms.push({ elem: elem, x: p[0], y: p[1], z: p[2], r: 22 }));
        // 只有主要晶胞層 (L1到L3) 有框
        if (isMain || z < scale) {
            bonds.push([s+1, s+2, "ionic_thick"], [s+2, s+3, "ionic_thick"], [s+3, s+4, "ionic_thick"], [s+4, s+1, "ionic_thick"]);
        }
    };

    const addLayer4 = (z, isExtended) => {
        const s = atoms.length;
        // 四個面心
        const faces = [[0,-h,z],[h,0,z],[0,h,z],[-h,0,z]];
        faces.forEach(p => atoms.push({ elem: elem, x: p[0], y: p[1], z: p[2], r: 22 }));
        // 垂直柱子 (只連接 L1-L3 核心)
        if (!isExtended) {
            // 此處邏輯由後續接觸線處理
        }
    };

    addLayer5(-scale, false); // L1 (底部)
    addLayer4(-h, false);     // L2
    addLayer5(0, true);       // L3 (核心層，設為座標 0)
    addLayer4(h, true);       // L4 (延伸層)

    // 建立所有原子間的接觸線 (距離為 0.707a)
    const contactDist = scale * 0.707;
    for (let i = 0; i < atoms.length; i++) {
        for (let j = i + 1; j < atoms.length; j++) {
            const d = Math.sqrt((atoms[i].x-atoms[j].x)**2 + (atoms[i].y-atoms[j].y)**2 + (atoms[i].z-atoms[j].z)**2);
            if (Math.abs(d - contactDist) < 10) {
                // 判斷是否屬於延伸層 (L4) 的連線
                const isExt = (atoms[i].z > 5 || atoms[j].z > 5);
                bonds.push([i, j, isExt ? "ionic_thin" : "ionic_thin"]); 
            }
        }
    }

    // 建立核心晶胞的垂直粗框線 (L1 到 L3)
    const coreCorners = [[1,10],[2,11],[3,12],[4,13]]; // L1 到 L3 的頂點對應
    coreCorners.forEach(e => bonds.push([e[0], e[1], "ionic_thick"]));

    addMol(`${elem}|${name}`, "Metal", "面心立方堆積 (FCC)", "74%", "12", mp, bp, atoms, bonds, null,
        `<div class="info-section"><div class="info-title">✨ 面心立方 (FCC)</div><div class="info-body">金屬範例：<strong>${elem}</strong>。<br>空間利用率 74%。模型展示了 5-4-5-4 的四層堆積。<br><span style="color:#facc15">★ 點擊第三層中心原子，可見其配位數為 12 (同層4, 下層4, 上層4)。</span></div></div>`);
    if(MOLECULE_DB[elem]) { MOLECULE_DB[elem].isIonic = true; MOLECULE_DB[elem].isMetal = true; MOLECULE_DB[elem].edgeRelation = "√2 a = 4r"; }
}

// 4. 六方最密堆積 (HCP) - 修正比例與配位數版
function addMetal_HCP(elem, name, mp, bp, scale=140) {
    ensureElement(elem, "#e5e7eb", 22);
    const atoms = []; const bonds = [];
    
    // a = scale (原子間距，即底面六角形的邊長)
    // h = 層與層之間的垂直距離 (理想比例為 sqrt(2/3) * a ≈ 0.8165a)
    const h = scale * 0.8165; 
    const r = 22;

    // A 層生成器 (中心 + 6 顆環繞)
    const getLayerA = (z) => [
        {x:0, y:0, z:z}, // 中心
        {x:scale, y:0, z:z}, {x:scale*0.5, y:scale*0.866, z:z}, {x:-scale*0.5, y:scale*0.866, z:z},
        {x:-scale, y:0, z:z}, {x:-scale*0.5, y:-scale*0.866, z:z}, {x:scale*0.5, y:-scale*0.866, z:z}
    ];

    // B 層生成器 (填入 A 層空隙的 3 顆)
    const getLayerB = (z) => [
        {x:scale*0.5, y:scale*0.288, z:z}, 
        {x:-scale*0.5, y:scale*0.288, z:z}, 
        {x:0, y:-scale*0.577, z:z}
    ];

    // --- 建立四層堆積 A1-B1-A2-B2 ---
    // 為了讓中心原子在座標原點，我們這樣對齊：
    const l1 = getLayerA(-2 * h);   // Index 0-6 (A1 最底層)
    const l2 = getLayerB(-h);       // Index 7-9 (B1)
    const l3 = getLayerA(0);        // Index 10-16 (A2 核心主角層)
    const l4 = getLayerB(h);        // Index 17-19 (B2 延伸層)

    [...l1, ...l2, ...l3, ...l4].forEach((p, i) => {
        atoms.push({
            elem: elem, ...p, r: r, lpCount: 0,
            // 將第三層的中心原子 (Index 10) 設為主角
            isRepresentative: (i === 10) 
        });
    });

    // --- 建立鍵結邏輯 ---
    for (let i = 0; i < atoms.length; i++) {
        for (let j = i + 1; j < atoms.length; j++) {
            const d = Math.sqrt((atoms[i].x-atoms[j].x)**2 + (atoms[i].y-atoms[j].y)**2 + (atoms[i].z-atoms[j].z)**2);
            
            // 距離約等於 scale (a) 的判定為鄰居
            if (d > 10 && d < scale * 1.1) {
                // 判斷是否為延伸層 (L4 / Index 17-19) 的連線
                const isExt = (atoms[i].z > h/2 || atoms[j].z > h/2);
                
                // 1. 同層內部的連線 (六角外框與內部輻射)
                if (Math.abs(atoms[i].z - atoms[j].z) < 1) {
                    const isCenter = (Math.abs(atoms[i].x) < 1 && Math.abs(atoms[i].y) < 1) || 
                                     (Math.abs(atoms[j].x) < 1 && Math.abs(atoms[j].y) < 1);
                    
                    if (isCenter) {
                        bonds.push([i, j, "ionic_thin"]); // 內部輻射用細線
                    } else {
                        // 外部六角框：L1到L3用粗框，延伸層L4用細線
                        bonds.push([i, j, isExt ? "ionic_thin" : "ionic_thick"]);
                    }
                } 
                // 2. 層與層之間的連線 (CN=12 的斜向接觸)
                else {
                    bonds.push([i, j, "ionic_thin"]);
                }
            }
        }
    }

    // --- 核心六角柱的「垂直」稜線 (L1 頂點對應到 L3 頂點) ---
    // 讓主要的晶胞框架看起來像一個完整的六角柱
    for (let i = 1; i <= 6; i++) {
        bonds.push([i, i + 10, "ionic_thick"]);
    }

    addMol(`${elem}|${name}`, "Metal", "六方最密堆積 (HCP)", "74%", "12", mp, bp, atoms, bonds, null,
        `<div class="info-section"><div class="info-title">🛑 六方最密堆積 (HCP)</div><div class="info-body">金屬範例：<strong>${elem} (如鎂、鋅)</strong>。<br>利用率 74%。模型展示 A-B-A-B 四層堆積，延伸出一層三角形 B 層。<br><span style="color:#facc15">★ 點擊第三層中心原子，可見配位數為 12 (同層6，下層3，上層3)。</span></div></div>`);
    
    if(MOLECULE_DB[elem]) { 
        MOLECULE_DB[elem].isIonic = true; 
        MOLECULE_DB[elem].isMetal = true; 
        MOLECULE_DB[elem].edgeRelation = "c ≈ 1.633 a";
    }
}

// 執行金屬生成
// 1A 族 (BCC)
addMetal_BCC("Li", "鋰", "180.5", "1342");
addMetal_BCC("Na", "鈉", "97.8", "883");
addMetal_BCC("K",  "鉀", "63.5", "759");
addMetal_BCC("Rb", "銣", "39.3", "688");
addMetal_BCC("Cs", "銫", "28.4", "671");

// 2A 族
addMetal_HCP("Be", "鈹", "1287", "2469"); // HCP
addMetal_HCP("Mg", "鎂", "650", "1090");  // HCP
addMetal_FCC("Ca", "鈣", "842", "1484");  // FCC
addMetal_FCC("Sr", "鍶", "777", "1382");  // FCC
addMetal_BCC("Ba", "鋇", "727", "1897");  // BCC

// 其他
addMetal_SC("Po", "釙", "254", "962");
addMetal_BCC("Fe", "鐵 (α)", "1538", "2861");
addMetal_FCC("Cu", "銅", "1085", "2562");
addMetal_FCC("Ag", "銀", "961.8", "2162");
addMetal_FCC("Au", "金", "1064", "2970");
addMetal_FCC("Al", "鋁", "660", "2519");
addMetal_HCP("Zn", "鋅", "419.5", "907");
addMetal_HCP("Ti", "鈦", "1668", "3287");






/*
 ==========================================================================
 ★ 視覺鍵長標準參考表 (Visual Bond Length Standards) v16.2
 ==========================================================================
 基準：以 1,2-二氯丙烷為錨點 (C-C ~ 70, C-H ~ 50, C-Cl ~ 75)
 
 [1] 原子視覺半徑貢獻 (Base Radius Contribution)
 --------------------------------------------------------------------------
  - H (氫) .................... 15  (最小，確保緊湊)
  - Row 2 (C, N, O, F) ........ 35  (基準)
  - Row 3 (Si, P, S, Cl) ...... 40  (略大)
  - Row 4 (Br) ................ 45
  - Row 5 (I, Xe) ............. 50  (最大)

 [2] 鍵級修正係數 (Bond Order Multiplier)
 --------------------------------------------------------------------------
  - 單鍵 (Single) ............. x 1.00
  - 雙鍵 (Double) ............. x 0.90
  - 參鍵 (Triple) ............. x 0.85

 [3] 常見鍵長計算範例 (Calculated Examples)
 --------------------------------------------------------------------------
  Type      Calc (R1 + R2) * Multiplier      Final Value
  -------   ---------------------------      -----------
  H-H       (15 + 15) * 1.0                  30
  C-H       (35 + 15) * 1.0                  50  (基準)
  N-H       (35 + 15) * 1.0                  50
  O-H       (35 + 15) * 1.0                  50
  P-H       (40 + 15) * 1.0                  55

  C-C       (35 + 35) * 1.0                  70  (基準)
  C=C       (35 + 35) * 0.9                  63
  C≡C       (35 + 35) * 0.85                 60
  
  C-O       (35 + 35) * 1.0                  70
  C=O       (35 + 35) * 0.9                  63

  S-O       (40 + 35) * 1.0                  75
  S=O       (40 + 35) * 0.9                  68  (SO4, SO3)
  
  P-Cl      (40 + 40) * 1.0                  80  (PCl3)
  Xe=O      (50 + 35) * 0.9                  76  (XeO3)
  
  F-F       (35 + 35) * 1.0                  70
  Cl-Cl     (40 + 40) * 1.0                  80
  I-I       (50 + 50) * 1.0                  100
 ==========================================================================
*/


/* 
 ==========================================================================
 🛠️ addMol 參數開發手冊 (第 13 個參數 variantType 使用說明)
 ==========================================================================
 格式：addMol(..., pg, variantType);
 
 若未填寫 variantType，系統預設為 "isomer" (綠色面板)。
 
 1. 🟢 同分異構物 (預設綠色): "isomer"
    用途: 一般有機異構物 (如: 丁烷 vs 異丁烷)
    範例: addMol("C4H10...", ..., "isomer");

 2. 🟠 解離狀態 (橘黃色系): "acid"
    用途: 酸、根、離子、鹽類切換 (如: 硫酸 vs 硫酸根)
    範例: addMol("H2SO4...", ..., "acid");

 3. ⚪ 同素異形體 (銀白色系): "allotrope"
    用途: 同元素不同結構 (如: 金剛石 vs 石墨)
    範例: addMol("C...", ..., "allotrope");

 4. 🔴 同質異形體 (珊瑚紅色): "polymorph"
    用途: 同成分不同晶型 (如: 氮化硼 立體 vs 平面)
    範例: addMol("BN...", ..., "polymorph");

 5. 🟣 共振結構 (紫色系): "resonance"
    用途: 同物質不同電子排布 (如: O3, SCN-)
    範例: addMol("离离子...", ..., "resonance");

 6. 🔵 結構層次 (深藍色系): "structure"
    用途: 單個分子與晶體堆積的切換 (如: NaCl)
    範例: addMol("NaCl...", ..., "structure");
 ==========================================================================
*/



// ==========================================
// [整理後] 資料注入區 (v14.0 含熔沸點數據)
// ==========================================

/// --- 1. 基礎元素與雙原子分子 (鍵長修正: H=15, 2nd=35, 3rd=40, 4th=45, 5th=50 | Double x0.9, Triple x0.85) ---
const diatomicNames = {'H': '氫|氫氣', 'N': '氮|氮氣', 'O': '氧|氧氣', 'F': '氟|氟氣', 'Cl': '氯|氯氣', 'Br': '溴', 'I': '碘'};
const diatomicProps = {'H': {mp: "-259.2", bp: "-252.9"}, 'N': {mp: "-210.0", bp: "-195.8"}, 'O': {mp: "-218.8", bp: "-183.0"}, 'F': {mp: "-219.7", bp: "-188.1"}, 'Cl': {mp: "-101.5", bp: "-34.0"}, 'Br': {mp: "-7.2", bp: "58.8"}, 'I': {mp: "113.7", bp: "184.3"}};
addMol("H2|氫氣|氫", "雙原子", "s-s", ["直線型", "Linear"], "-", "-259.2", "-252.9", [{elem:"H",x:-15,y:0,z:0},{elem:"H",x:15,y:0,z:0}], [[0,1,"single"]]);
addMol("N2|氮氣|氮", "雙原子", "sp", ["直線型", "Linear"], "-", "-210.0", "-195.8", [{elem:"N",x:-30,y:0,z:0},{elem:"N",x:30,y:0,z:0}], [[0,1,"triple"]]);
addMol("O2|氧氣|氧", "雙原子", "sp²", ["直線型", "Linear"], "-", "-218.8", "-183.0", [{elem:"O",x:-32,y:0,z:0},{elem:"O",x:32,y:0,z:0}], [[0,1,"double"]]);
addMol("F2|氟氣|氟", "雙原子", "sp³", ["直線型", "Linear"], "-", "-219.7", "-188.1", [{elem:"F",x:-35,y:0,z:0},{elem:"F",x:35,y:0,z:0}], [[0,1,"single"]]);
addMol("Cl2|氯氣|氯", "雙原子", "sp³", ["直線型", "Linear"], "-", "-101.5", "-34.0", [{elem:"Cl",x:-40,y:0,z:0},{elem:"Cl",x:40,y:0,z:0}], [[0,1,"single"]]);
addMol("Br2|溴", "雙原子", "sp³", ["直線型", "Linear"], "-", "-7.2", "58.8", [{elem:"Br",x:-45,y:0,z:0},{elem:"Br",x:45,y:0,z:0}], [[0,1,"single"]]);
addMol("I2|碘", "雙原子", "sp³", ["直線型", "Linear"], "-", "113.7", "184.3", [{elem:"I",x:-50,y:0,z:0},{elem:"I",x:50,y:0,z:0}], [[0,1,"single"]]);
["H2", "N2", "O2", "F2", "Cl2", "Br2", "I2"].forEach(key => {
    if (MOLECULE_DB[key]) MOLECULE_DB[key].pg = "Dinfh";
});

addMol("CO|一氧化碳", "雙原子", "sp", ["直線型","Linear"], "-", "-205.0", "-191.5", [{elem:"C",x:-30,y:0,z:0,lp3d:[{x:-1,y:0,z:0}]}, {elem:"O",x:33,y:0,z:0,lp3d:[{x:1,y:0,z:0}]}], [[1,0,"coordinate_triple"]]);
addMol("NO|一氧化氮", "雙原子", "sp²", ["直線型","Linear"], "-", "-164", "-152", [{elem:"N",x:-32,y:0,z:0,radical:true,lp3d:[{x:-1.2,y:1.0,z:0.35},{x:-1.2,y:1.0,z:-0.35},{x:-1.2,y:-1.0,z:0}]},{elem:"O",x:32,y:0,z:0}], [[0,1,"double"]]);
addMol("CN -|氰根|氰離子", "雙原子", "sp", ["直線型","Linear"], "-", "-", "-", [{elem:"C",x:-30,y:0,z:0,lp3d:[{x:-1,y:0,z:0}]},{elem:"N",x:30,y:0,z:0,lp3d:[{x:1,y:0,z:0}]}], [[0,1,"triple"]]);
addMol("O2 2-|過氧根離子", "O", "sp³", ["直線型","Linear"], "180°", "-", "-", [{elem:"O",x:-35,y:0,z:0,lp3d:[{x:-1,y:1.5,z:0},{x:-1,y:-0.75,z:1.3},{x:-1,y:-0.75,z:-1.3}]}, {elem:"O",x:35,y:0,z:0,lp3d:[{x:1,y:1.5,z:0},{x:1,y:-0.75,z:1.3},{x:1,y:-0.75,z:-1.3}]}], [[0,1]]);
addMol("C2 2-|碳化物離子", "C", "sp", ["直線型","Linear"], "180°", "-", "-", [{elem:"C",x:-30,y:0,z:0,lp3d:[{x:-1,y:0,z:0}]}, {elem:"C",x:30,y:0,z:0,lp3d:[{x:1,y:0,z:0}]}], [[0,1,"triple"]]);

// --- 2. 鹵化氫 (HX) ---
addMol("HF|氟化氫", "雙原子", "sp³", ["直線型","Linear"], "-", "-83.6", "19.5", [{elem:"F",x:-25,y:0,z:0}, {elem:"H",x:25,y:0,z:0}], [[0,1]]);
addMol("HCl|氯化氫", "雙原子", "sp³", ["直線型","Linear"], "-", "-114.2", "-85.1", [{elem:"Cl",x:-28,y:0,z:0}, {elem:"H",x:28,y:0,z:0}], [[0,1]]);
addMol("HBr|溴化氫", "雙原子", "sp³", ["直線型","Linear"], "-", "-86.8", "-66.4", [{elem:"Br",x:-30,y:0,z:0}, {elem:"H",x:30,y:0,z:0}], [[0,1]]);
addMol("HI|碘化氫", "雙原子", "sp³", ["直線型","Linear"], "-", "-50.8", "-35.4", [{elem:"I",x:-33,y:0,z:0}, {elem:"H",x:33,y:0,z:0}], [[0,1]]);

// 批次設定異核雙原子分子/離子為 Cinfv (直線非對稱)
["CO", "NO", "CN -", "HF", "HCl", "HBr", "HI"].forEach(key => {
    if (MOLECULE_DB[key]) MOLECULE_DB[key].pg = "Cinfv";
});

// 批次設定同核雙原子離子為 Dinfh (直線中心對稱)
["O2 2-", "C2 2-"].forEach(key => {
    if (MOLECULE_DB[key]) MOLECULE_DB[key].pg = "Dinfh";
});

// --- 3. 常見無機分子 (H2O, NH3, CH4 等) ---
addMol("CH4|甲烷", "C", "sp³", ["四面體","Tetrahedral"], "109.5°", "-182.5", "-161.5", getTetra("C","H", 50), [[0,1],[0,2],[0,3],[0,4]], null, 
    `<div class="info-section">
        <div class="info-title">⚗️ 物質性質</div>
        <div class="info-body">
            <span class="highlight-title">1. 立體結構：</span>中心碳原子採取 <strong>sp³ 混成軌域</strong>。由於周圍連接四個相同的氫原子且無孤對電子，四個 C-H 鍵之間的電子斥力完全均等，構成了完美的<strong>正四面體</strong>結構，鍵角為 <strong>109.5°</strong>。<br>
            <span class="highlight-title">2. 物理性質：</span>常溫常壓下為無色、無味、無毒的氣體（家用天然氣的臭味是為了安全而添加的硫醇）。屬於完全對稱的<strong>非極性分子</strong>，難溶於水。由於分子量小且分子間僅有微弱的<strong>凡得瓦力</strong>（倫敦分散力），因此熔沸點極低。<br>
            <span class="highlight-title">3. 化學性質：</span>化學性質相當穩定，在一般條件下不與強酸、強鹼或強氧化劑反應。具有可燃性，在空氣中完全燃燒生成二氧化碳與水；在紫外線光照下，可與鹵素（如氯氣）發生連鎖的<strong>自由基取代反應</strong>。
        </div>
    </div>
    <div class="info-section" style="margin-top: 12px; border-top: 1px dashed rgba(255,255,255,0.2); padding-top: 10px;">
        <div class="info-title">🏭 生活應用</div>
        <div class="info-body">
            <span class="highlight-title">1. 潔淨能源 (天然氣)：</span>甲烷是<strong>天然氣</strong>的主要成分 (含量約 90% 以上)。其氫碳比 (H/C ratio) 是所有烴類中最高的，因此燃燒時產生的單位熱值極高，且碳排放量遠低於煤炭與石油，是現代發電與家庭烹飪的重要燃料。<br>
            <span class="highlight-title">2. 未來能源 (可燃冰)：</span>在深海高壓低溫的環境下，甲烷分子會被水分子包覆，形成籠狀結晶結構的<strong>「甲烷水合物」</strong>。外觀晶瑩剔透像冰塊，卻可以直接點火燃燒，其蘊藏量極大，被視為未來最具潛力的戰略能源。<br>
            <span class="highlight-title">3. 溫室氣體效應：</span>雖然大氣中含量遠低於二氧化碳，但甲烷的<strong>全球暖化潛勢 (GWP)</strong> 約是 CO₂ 的 25 倍。這是因為其分子結構中 C-H 鍵的特定震動模式，能非常有效地吸收地表反射的紅外線輻射熱，是造成氣候變遷的關鍵氣體之一。
        </div>
    </div>`, "Td");

addMol("SiH4|矽烷", "Si", "sp³", ["四面體","Tetrahedral"], "109.5°", "-185", "-112", getTetra("Si","H", 55), [[0,1],[0,2],[0,3],[0,4]], null, null, "Td");
addMol("NH3|氨系列", "N", "sp³", ["角錐形","Pyramidal"], "106.7°", "-77.7", "-33.3", [], [], { "NH3|氨|氨氣": {pg: "C3v", mp: "-77.7", bp: "-33.3", desc: "<strong>氨 (Ammonia)</strong><br>三角錐形，具有一對孤對電子，為弱鹼。", atoms: [{elem:"N",x:0,y:10,z:0,lpCount:1}, {elem:"H",x:0,y:-25,z:40}, {elem:"H",x:35,y:-25,z:-20}, {elem:"H",x:-35,y:-25,z:-20}], bonds: [[0,1],[0,2],[0,3]] }, "NH4 +|銨根離子|銨離子|銨根": {pg: "Td", mp: "-", bp: "-", desc: "<strong>銨離子</strong><br>正四面體結構，是氨氣與氫離子結合的產物。", atoms: getTetra("N","H", 50), bonds: [[0,1],[0,2],[0,3],[0,4]] }, "NH2 -|胺基陰離子|胺基負離子": {pg: "C2v", mp: "-", bp: "-", desc: "<strong>胺基負離子</strong><br>氨失去一個質子後的強鹼性陰離子，V型結構，有兩對孤對電子。", atoms: [{elem:"N",x:0,y:5,z:0,lpCount:2},{elem:"H",x:35,y:-30,z:0},{elem:"H",x:-35,y:-30,z:0}], bonds: [[0,1],[0,2]] }}, null, "-", "acid");
addMol("PH3|磷化氫系列", "P", "sp³", ["角錐形","Pyramidal"], "93.3°", "-133.8", "-87.7", [], [], { "PH3|磷化氫": {pg: "C3v", mp: "-133.8", bp: "-87.7", desc: "<strong>磷化氫</strong><br>劇毒氣體，鍵角接近90度(p軌域特性)，但VSEPR視為sp³。", atoms: [{elem:"P",x:0,y:15,z:0,lpCount:1}, {elem:"H",x:0,y:-30,z:45}, {elem:"H",x:39,y:-30,z:-22}, {elem:"H",x:-39,y:-30,z:-22}], bonds: [[0,1],[0,2],[0,3]] }, "PH4 +|鏻離子": {pg: "Td", mp: "-", bp: "-", desc: "<strong>鏻離子</strong><br>結構類似銨根，由膦與氫離子形成。", atoms: getTetra("P","H", 55), bonds: [[0,1],[0,2],[0,3],[0,4]] }}, null, "-", "acid");
// AA
addMol("H2O|水系列", "O", "sp³", ["角形","Bent"], "104.5°", "0.0", "100.0", [], [], { "H2O|水|水分子": {pg: "C2v",mp: "0.0", bp: "100.0", desc: "<strong>水</strong><br>生命的基石，V型結構，中心氧原子有兩對孤對電子。", atoms: [{elem:"O",x:0,y:5,z:0,lpCount:2}, {elem:"H",x:38,y:-28,z:0}, {elem:"H",x:-38,y:-28,z:0}], bonds: [[0,1],[0,2]] }, "H3O +|水合氫離子|鋞離子": { pg: "C3v",mp: "-", bp: "-", desc: "<strong>水合氫離子</strong><br>水中氫離子的實際存在形式，三角錐形。", atoms: [{elem:"O",x:0,y:10,z:0,lpCount:1}, {elem:"H",x:0,y:-25,z:40}, {elem:"H",x:35,y:-25,z:-20}, {elem:"H",x:-35,y:-25,z:-20}], bonds: [[0,1],[0,2],[0,3]] }, "OH -|氫氧根|氫氧根離子": { pg: "Cinfv",mp: "-", bp: "-", desc: "<strong>氫氧根</strong><br>強鹼的特徵離子，氧原子周圍有三對孤對電子，帶負電。", atoms: [{elem:"O",x:-20,y:0,z:0,lpCount:3},{elem:"H",x:25,y:0,z:0}], bonds: [[0,1]] }}, null, "-", "acid");


addMol("H2S|硫化氫系列", "S", "sp³", ["角形","Bent"], "92.1°", "-85.5", "-60.3", [], [], { "H2S|硫化氫|氫硫酸": {pg: "C2v", mp: "-85.5", bp: "-60.3", desc: "<strong>硫化氫</strong><br>具有腐敗雞蛋味的氣體，V型結構。", atoms: [{elem:"S",x:0,y:5,z:0,lpCount:2}, {elem:"H",x:40,y:-35,z:0}, {elem:"H",x:-40,y:-35,z:0}], bonds: [[0,1],[0,2]] }, "HS -|硫氫根": {pg: "Cinfv", mp: "-", bp: "-", desc: "<strong>氫硫根</strong><br>硫化氫的一級解離產物，硫原子有三對孤對電子。", atoms: [{elem:"S",x:-20,y:0,z:0,lpCount:3},{elem:"H",x:30,y:0,z:0}], bonds: [[0,1]] }}, null, "-", "acid");

// --- 4. 鹵化物系列 (全資料補完與鍵長修正) ---
const halideProps = { "BF3": ["-126.8", "-100.3"], "BCl3": ["-107", "12.6"], "BBr3": ["-46", "91.3"], "BI3": ["49.9", "210"], "AlF3": ["1290 (昇華)", "-"], "AlCl3": ["192.4", "120 (昇華)"], "AlBr3": ["97.5", "255"], "AlI3": ["191", "360"], "CF4": ["-183.6", "-127.8"], "CCl4": ["-22.9", "76.7"], "CBr4": ["90.1", "189.5"], "CI4": ["171 (分解)", "-"], "SiF4": ["-90", "-86 (昇華)"], "SiCl4": ["-70", "57.7"], "SiBr4": ["5", "154"], "SiI4": ["120.5", "287.5"], "NF3": ["-206.8", "-129"], "NCl3": ["-40", "71"], "NBr3": ["-100", "爆炸"], "NI3": ["-", "爆炸"], "PF3": ["-151.5", "-101.8"], "PCl3": ["-93.6", "76.1"], "PBr3": ["-41.5", "173.2"], "PI3": ["61", "分解"], "OF2": ["-223.8", "-144.8"], "OCl2": ["-135", "2.0"], "OBr2": ["-", "-"], "OI2": ["-", "-"], "SF2": ["-", "-"], "SCl2": ["-121", "59 (分解)"], "SBr2": ["-", "-"], "SI2": ["-", "-"] };
const haloNames = {'F':'氟', 'Cl':'氯', 'Br':'溴', 'I':'碘'};
    addMol("Al2Cl6|六氯化二鋁", "Al", "sp³", ["邊對邊雙四面體","Edge-sharing Bitetrahedron"], "79°, 91°, 123°", "192.4", "180 (昇華)", [{elem:"Al",x:71,y:0,z:0},{elem:"Al",x:-71,y:0,z:0},{elem:"Cl",x:0,y:-71,z:0},{elem:"Cl",x:0,y:71,z:0},{elem:"Cl",x:119,y:0,z:82},{elem:"Cl",x:119,y:0,z:-82},{elem:"Cl",x:-119,y:0,z:82},{elem:"Cl",x:-119,y:0,z:-82}], [[0,2],[0,3],[1,2],[1,3],[0,4],[0,5],[1,6],[1,7]], null, null, "D2h");

['F','Cl','Br','I'].forEach(X => {
    const hn = haloNames[X]; let rX = (X==='F'?35: (X==='Cl'?40: (X==='Br'?45:50)));
    
    // BX3 系列
    let p = halideProps[`B${X}3`] || ["-","-"]; 
    addMol(`B${X}3|三${hn}化硼`, "B", "sp²", ["平面三角形","Trigonal Planar"], "120°", p[0], p[1], getTrigPlanar("B", X, 35+rX), [[0,1],[0,2],[0,3]], null, null, "D3h");
    
    // AlX3 系列
    p = halideProps[`Al${X}3`] || ["-","-"]; 
    addMol(`Al${X}3|三${hn}化鋁`, "Al", "sp²", ["平面三角形","Trigonal Planar"], "120°", p[0], p[1], getTrigPlanar("Al", X, 40+rX), [[0,1],[0,2],[0,3]], null, null, "D3h");
    
    // CX4 系列
    p = halideProps[`C${X}4`] || ["-","-"]; 
    addMol(`C${X}4|四${hn}化碳|四${hn}甲烷`, "C", "sp³", ["四面體","Tetrahedral"], "109.5°", p[0], p[1], getTetra("C", X, 35+rX), [[0,1],[0,2],[0,3],[0,4]], null, null, "Td");
    
    // SiX4 系列
    if(X !== 'Cl') { 
        p = halideProps[`Si${X}4`] || ["-","-"]; 
        addMol(`Si${X}4|四${hn}化矽`, "Si", "sp³", ["四面體","Tetrahedral"], "109.5°", p[0], p[1], getTetra("Si", X, 40+rX), [[0,1],[0,2],[0,3],[0,4]], null, null, "Td"); 
    }
    
    // NX3 系列
    p = halideProps[`N${X}3`] || ["-","-"]; 
    let dN = 35+rX, hN=dN*0.85, vN=dN*0.5; 
    addMol(`N${X}3|三${hn}化氮`, "N", "sp³", ["角錐形","Pyramidal"], (X==='F'?"102.3°":(X==='Cl'?"107.1°":(X==='Br'?"108°":"110°"))), p[0], p[1], [{elem:"N",x:0,y:15,z:0,lp3d:[{x:0,y:1,z:0}]},{elem:X,x:0,y:-10,z:hN},{elem:X,x:hN*0.866,y:-10,z:-hN*0.5},{elem:X,x:-hN*0.866,y:-10,z:-hN*0.5}], [[0,1],[0,2],[0,3]], null, null, "C3v");
    
    // PX3 系列
    if(X !== 'Cl') { 
        p = halideProps[`P${X}3`] || ["-","-"]; 
        let dP = 40+rX, hP=dP*0.85, vP=dP*0.5; 
        addMol(`P${X}3|三${hn}化磷`, "P", "sp³", ["角錐形","Pyramidal"], (X==='F'?"97.8°":(X==='Cl'?"100.3°":(X==='Br'?"101.5°":"102°"))), p[0], p[1], [{elem:"P",x:0,y:20,z:0,lp3d:[{x:0,y:1,z:0}]},{elem:X,x:0,y:-15,z:hP},{elem:X,x:hP*0.866,y:-15,z:-hP*0.5},{elem:X,x:-hP*0.866,y:-15,z:-hP*0.5}], [[0,1],[0,2],[0,3]], null, null, "C3v"); 
    }
    
    // OX2 系列
    p = halideProps[`O${X}2`] || ["-","-"]; 
    let dO = 35+rX; 
    addMol(`O${X}2|二${hn}化氧`, "O", "sp³", ["角形","Bent"], (X==='F'?"103.3°":(X==='Cl'?"110.9°":"114°")), p[0], p[1], [{elem:"O",x:0,y:0,z:0,lpCount:2},{elem:X,x:dO*0.8,y:-dO*0.6,z:0},{elem:X,x:-dO*0.8,y:-dO*0.6,z:0}], [[0,1],[0,2]], null, null, "C2v");
    
    // SX2 系列
    p = halideProps[`S${X}2`] || ["-","-"]; 
    let dS = 40+rX; 
    addMol(`S${X}2|二${hn}化硫`, "S", "sp³", ["角形","Bent"], (X==='F'?"98.2°":(X==='Cl'?"102.7°":"104°")), p[0], p[1], [{elem:"S",x:0,y:0,z:0,lpCount:2},{elem:X,x:dS*0.85,y:-dS*0.55,z:0},{elem:X,x:-dS*0.85,y:-dS*0.55,z:0}], [[0,1],[0,2]], null, null, "C2v");
});


// [保留] SiCl4 詳細資料
addMol("SiCl4|四氯化矽|Silicon Tetrachloride", "Si", "sp³", ["四面體","Tetrahedral"], "109.5°", "-70", "57.7", getTetra("Si", "Cl", 80), [[0,1],[0,2],[0,3],[0,4]], null,
    `<div class="info-section">
        <div class="info-title">⚗️ 物質性質</div>
        <div class="info-body">
            <span class="highlight-title">1. 立體結構：</span>中心矽原子採取 <strong>sp³ 混成</strong>，與同族的四氯化碳 (CCl₄) 具有相同的<strong>正四面體</strong>幾何結構，鍵角為 <strong>109.5°</strong>。<br>
            <span class="highlight-title">2. 物理性質：</span>常溫下為無色、易揮發的液體，具有強烈的刺鼻氣味。雖然 Si-Cl 鍵是極性共價鍵，但由於分子對稱性高，偶極矩互相抵銷，整體為<strong>非極性分子</strong>。<br>
            <span class="highlight-title">3. 化學性質：</span>與化學性質安定的 CCl₄ 不同，SiCl₄ 極易發生<strong>水解反應</strong>。這是因為矽原子的原子半徑較大，且擁有<strong>空 d 軌域</strong>，能接受水分子的氧原子進行親核攻擊，反應後生成矽酸並產生大量的氯化氫 (HCl) 白煙。
        </div>
    </div>
    <div class="info-section" style="margin-top: 12px; border-top: 1px dashed rgba(255,255,255,0.2); padding-top: 10px;">
        <div class="info-title">🏭 生活應用</div>
        <div class="info-body">
            <span class="highlight-title">1. 晶片製造 (多晶矽)：</span>它是半導體產業的基石。透過<strong>西門子法 (Siemens process)</strong>，將高純度的 SiCl₄ 與氫氣在 1100°C 高溫下反應還原，可製造出純度高達 99.9999999% (9N) 的<strong>電子級多晶矽</strong>，用於生產電腦晶片與太陽能電池。<br>
            <span class="highlight-title">2. 光纖通訊核心：</span>在光纖製程中，SiCl₄ 是最關鍵的原料。透過氣相沉積法將其高溫氧化，能生成折射率極高且無雜質的二氧化矽 (SiO₂)，構成光纖內層傳輸訊號的玻璃核心。<br>
            <span class="highlight-title">3. 軍事煙霧彈：</span>早期軍事上利用其「極易水解」的特性製作煙霧彈。當液態 SiCl₄ 炸開接觸空氣中的水氣時，會瞬間產生極濃密的白色酸霧 (HCl)，能有效遮蔽視線，但因具有毒性與腐蝕性，現代已較少使用。
        </div>
    </div>`
,"Td");

// [保留] PCl3 詳細資料
addMol("PCl3|三氯化磷|Phosphorus Trichloride", "P", "sp³", ["角錐形","Pyramidal"], "96-100°", "-93.6", "76.1", [{elem:"P",x:0,y:20,z:0,lp3d:[{x:0,y:1,z:0}]},{elem:"Cl",x:0,y:-15,z:68},{elem:"Cl",x:59,y:-15,z:-34},{elem:"Cl",x:-59,y:-15,z:-34}], [[0,1],[0,2],[0,3]], null,
    `<div class="info-section">
        <div class="info-title">⚗️ 物質性質</div>
        <div class="info-body">
            <span class="highlight-title">1. 立體結構：</span>中心磷原子採取 <strong>sp³ 混成</strong>。由於具有一對未共用電子對 (Lone Pair)，其對鍵結電子的斥力較大，導致 P-Cl 鍵角被壓縮至約 <strong>100°</strong>，形成<strong>三角錐形</strong>結構。<br>
            <span class="highlight-title">2. 物理性質：</span>常溫下為無色或微黃色的液體，會發煙。具有較低的沸點與強烈刺鼻味，可溶於苯、氯仿等有機溶劑。<br>
            <span class="highlight-title">3. 化學性質：</span>P-Cl 鍵極性大且反應性極高，遇水會劇烈<strong>水解</strong>並放熱，生成亞磷酸 (H₃PO₃) 與鹽酸霧。因磷原子上有一對孤對電子，可作為<strong>路易斯鹼</strong>參與配位反應。
        </div>
    </div>
    <div class="info-section" style="margin-top: 12px; border-top: 1px dashed rgba(255,255,255,0.2); padding-top: 10px;">
        <div class="info-title">🏭 生活應用</div>
        <div class="info-body">
            <span class="highlight-title">1. 除草劑原料 (嘉磷塞)：</span>工業上最大宗的用途是作為中間體，用於合成廣效性除草劑<strong>嘉磷塞 (Glyphosate)</strong>，這是目前全球農業使用量最大的農藥之一。<br>
            <span class="highlight-title">2. 有機合成 (氯化劑)：</span>在製藥與有機化學實驗室中，它是不可或缺的試劑。專門用來將有機分子中的<strong>羥基 (-OH)</strong> 取代為氯原子，或是將羧酸轉化為活性極高的醯氯，是合成染料與藥物的重要步驟。<br>
            <span class="highlight-title">3. 塑膠添加劑：</span>可用於製造含磷的<strong>阻燃劑</strong>與塑化劑。這些添加劑能讓電子產品的塑膠外殼在受熱時不易燃燒，大幅提升產品安全性。
        </div>
    </div>`
,"C3v");




// --- 5. 碳與其他氧化物 (直線型/平面型) ---
addMol("CO2|二氧化碳|乾冰", "C", "sp", ["直線型","Linear"], "180°", "-78.5 (昇華)", "-56.6", getLinear("C","O", 70), [[0,1,"double"],[0,2,"double"]], null, null, "Dinfh");
addMol("CS2|二硫化碳", "C", "sp", ["直線型","Linear"], "180°", "-111.6", "46.2", getLinear("C","S", 75), [[0,1,"double"],[0,2,"double"]], null, null, "Dinfh");
addMol("BeCl2|二氯化鈹", "Be", "sp", ["直線型","Linear"], "180°", "399", "482", getLinear("Be","Cl", 75), [[0,1], [0,2]], null, null, "Dinfh");
addMol("BCl3|三氯化硼", "B", "sp²", ["平面三角形","Trigonal Planar"], "120°", "-107", "12.6", getTrigPlanar("B","Cl", 75), [[0,1], [0,2], [0,3]], null, null, "D3h");
addMol("SO2|二氧化硫", "S", "sp²", ["角形","Bent"], "119°", "-72", "-10", 
    [
        {elem:"S", x:0, y:15, z:0, lpCount:1, lp3d:[{x:0,y:1,z:0}]}, 
        {elem:"O", x:55, y:-30, z:0}, 
        {elem:"O", x:-55, y:-30, z:0}
    ], 
    // 預設給兩個雙鍵 (擴大八隅體狀態)，讓程式去切換
    [[0,1,"double"], [0,2,"double"]], null, null, "C2v");
addMol("SO3|三氧化硫", "S", "sp²", ["平面三角形","Trigonal Planar"], "120°", "16.9", "44.8", getTrigPlanar("S","O", 68), [[0,1,"double"],[0,2,"double"],[0,3,"double"]], null, null, "D3h");
addMol("O3|臭氧", "O", "sp²", ["角形","Bent"], "117°", "-192.2", "-112", [{elem:"O",x:0,y:10,z:0,lp3d:[{x:0,y:1,z:0}]},{elem:"O",x:60,y:-35,z:0},{elem:"O",x:-60,y:-35,z:0,lpCount:3}], [[0,1,"double"],[0,2,"coordinate"]], null, null, "C2v");
addMol("NO2|二氧化氮", "N", "sp²", ["角形","Bent"], "134°", "-11.2", "21.2", [{elem:"N",x:0,y:10,z:0,lp3d:[{x:0,y:1,z:0}],radical:true},{elem:"O",x:60,y:-35,z:0},{elem:"O",x:-60,y:-35,z:0,lpCount:3}], [[0,1,"double"],[0,2,"coordinate"]], null, null, "C2v");
addMol("N2O|一氧化二氮|笑氣", "N", "sp", ["直線型","Linear"], "180°", "-90.8", "-88.5", [{elem:"N",x:0,y:0,z:0,lpCount:0},{elem:"N",x:-65,y:0,z:0,lp3d:[{x:-1,y:0,z:0}]},{elem:"O",x:65,y:0,z:0}], [[0,1,"triple"],[0,2,"coordinate"]], null, null, "Cinfv");
addMol("NO|一氧化氮", "雙原子", "sp²", ["直線型","Linear"], "-", "-164", "-152", [{elem:"N",x:-32,y:0,z:0,radical:true,lp3d:[{x:-1,y:1,z:0},{x:-1,y:-1,z:0.4},{x:-1,y:-1,z:-0.4}]},{elem:"O",x:32,y:0,z:0}], [[0,1,"double"]], null, null, "Cinfv");

// --- 6. 離子與特殊無機分子 (含共振結構) ---
// --- SCN- 共振結構展示：以 N≡C-S 為主要（畫結構／預設以此為主），N=C=S 為次要 ---
addMol("SCN -|硫氰酸根", "C", "sp", ["直線型","Linear"], "180°", "-", "-", [], [], {
    "SCN -|主要共振結構 (N≡C-S)": {pg: "Cinfv", mp: "-", bp: "-", atoms: [{elem:"C", x:0, y:0, z:0}, {elem:"N", x:-60, y:0, z:0, lpCount:1}, {elem:"S", x:90, y:0, z:0, lpCount:3}], bonds: [[0,1,"triple"], [0,2,"single"]], desc: "<strong>主要共振結構</strong><br>兩組雙鍵的寫法雖能把形式負電荷放在電負度較大的氮上，但以本式（N≡C─S）為主幹時，負電荷在硫。硫原子半徑較大、可極化性較高，較能分散負電荷、減輕電荷過度集中；且氮與碳之間為三鍵，鍵能較大。綜合電荷分散與鍵結強度等考量，價鍵觀點常以本式為較重要的貢獻（畫路易斯結構時亦多以此式為主）。" },
    "SCN -|次要共振結構 (N=C=S)": {pg: "Cinfv", mp: "-", bp: "-", atoms: [{elem:"C", x:0, y:0, z:0}, {elem:"N", x:-65, y:0, z:0, lpCount:2},{elem:"S", x:85, y:0, z:0, lpCount:2}], bonds: [[0,1,"double"], [0,2,"double"]] }
}, null, "-", "resonance");
addMol("NO +|亞硝鎓離子", "N", "sp", ["直線型","Linear"], "180°", "-", "-", [{elem:"N",x:-30,y:0,z:0,lpCount:1}, {elem:"O",x:30,y:0,z:0,lpCount:1}], [[0,1,"triple"]], null, null, "Cinfv");
addMol("NO2 +|硝鎓離子", "N", "sp", ["直線型","Linear"], "180°", "-", "-", [{elem:"N",x:0,y:0,z:0}, {elem:"O",x:-65,y:0,z:0}, {elem:"O",x:65,y:0,z:0}], [[0,1,"double"],[0,2,"double"]], null, null, "Dinfh");
addMol("N3 -|疊氮酸根", "N", "sp", ["直線型","Linear"], "180°", "-", "-", [], [], {
    "N3 -|主要共振結構 (N=N=N)": {pg: "Dinfh", atoms: [{elem:"N",x:0,y:0,z:0},{elem:"N",x:-65,y:0,z:0,lpCount:2},{elem:"N",x:65,y:0,z:0,lpCount:2}], bonds: [[0,1,"double"],[0,2,"double"]] },
    "N3 -|主要共振結構 (N≡N-N)": {pg: "Dinfh", atoms: [{elem:"N",x:0,y:0,z:0},{elem:"N",x:-60,y:0,z:0,lpCount:1},{elem:"N",x:85,y:0,z:0,lpCount:3}], bonds: [[0,1,"triple"],[0,2,"single"]] }
}, null, "-", "resonance");
addMol("OCN-|氰酸根", "C", "sp", ["直線型","Linear"], "180°", "-", "-", [], [], {
    "OCN -|主要共振結構 (N≡C-O)": {pg: "Cinfv", atoms: [{elem:"C",x:0,y:0,z:0},{elem:"N",x:-60,y:0,z:0,lpCount:1},{elem:"O",x:85,y:0,z:0,lpCount:3}], bonds: [[0,1,"triple"],[0,2,"single"]], desc: "<strong>主要共振結構</strong><br>負電荷集中在電負度最高的 O 上，且其餘原子的形式電荷為 0，電荷分離最小，因此為最穩定的共振結構(畫結構以此為主)。" },
    "OCN -|次要共振結構 (N=C=O)": {pg: "Cinfv", atoms: [{elem:"C",x:0,y:0,z:0},{elem:"N",x:-65,y:0,z:0,lpCount:2},{elem:"O",x:65,y:0,z:0,lpCount:2}], bonds: [[0,1,"double"],[0,2,"double"]], desc: "<strong>次要共振結構</strong><br>電負度：O＞N，負電荷位於電負度較低的 N 上，電荷配置不如將負電荷放在 O上理想，為次要共振結構。。" },
    "OCN -|不穩定共振結構 (N-C≡O)": {pg: "Cinfv", atoms: [{elem:"C",x:0,y:0,z:0},{elem:"N",x:-85,y:0,z:0,lpCount:3},{elem:"O",x:60,y:0,z:0,lpCount:1}], bonds: [[0,1,"single"],[0,2,"triple"]], desc: "<strong>最不穩定共振結構</strong><br>電負度大的 O 卻承擔正的形式電荷，同時使N的形式電荷大幅偏離 0，造成嚴重的電荷分離，因此為最不穩定的共振結構。" }
}, null, "-", "resonance");
addMol("CNO -|雷酸根", "N", "sp", ["直線型","Linear"], "180°", "-", "-", [], [], {
    "CNO -|主要共振結構 (C≡N-O)": {pg: "Cinfv", atoms: [{elem:"N",x:0,y:0,z:0},{elem:"C",x:-60,y:0,z:0,lpCount:1},{elem:"O",x:85,y:0,z:0,lpCount:3}], bonds: [[0,1,"triple"],[0,2,"single"]] },
    "CNO -|次要共振結構 (C=N=O)": {pg: "Cinfv", atoms: [{elem:"N",x:0,y:0,z:0},{elem:"C",x:-65,y:0,z:0,lpCount:2},{elem:"O",x:65,y:0,z:0,lpCount:2}], bonds: [[0,1,"double"],[0,2,"double"]] }
}, null, "-", "resonance");

addMol("N2O|一氧化二氮|氧化亞氮|笑氣", "N", "sp", ["直線型","Linear"], "180°", "-91", "-88", [], [], {
    "N2O|主要共振結構 (N≡N-O)": {pg: "Cinfv", mp: "-91", bp: "-88", atoms: [{elem:"N", x:0, y:0, z:0, radical: false}, {elem:"N", x:-60, y:0, z:0, lpCount:1}, {elem:"O", x:70, y:0, z:0, lpCount:3, radical: false}], bonds: [[0,1,"triple"], [0,2,"single"]] },
    "N2O|次要共振結構 (N=N=O)": {pg: "Cinfv", mp: "-91", bp: "-88", atoms: [{elem:"N", x:0, y:0, z:0, radical: false}, {elem:"N", x:-63, y:0, z:0, lpCount:2, radical: false}, {elem:"O", x:63, y:0, z:0, lpCount:2}], bonds: [[0,1,"double"], [0,2,"double"]] }
}, null, "-", "resonance");

addMol("HOCN|氰酸", "C", "sp", ["直線/角形","Linear/Bent"], "180°/105°", "-86", "23.5", [{elem:"C",x:0,y:0,z:0}, {elem:"N",x:65,y:0,z:0,lpCount:1}, {elem:"O",x:-65,y:0,z:0,lpCount:2}, {elem:"H",x:-95,y:30,z:0}], [[0,1,"triple"], [0,2], [2,3]], null, null, "Cs");

// --- 7. 擴大八隅體與複雜幾何構型 ---
// P-Cl=80, P-Br=85, S-F=75, S=O=68, Xe=O=76
addMol("PCl5|五氯化磷", "P", "sp³d", ["雙三角錐","Trigonal Bipyramidal"], "90°, 120°", "160.5", "166.8", [{elem:"P",x:0,y:0,z:0},{elem:"Cl",x:0,y:0,z:85},{elem:"Cl",x:0,y:0,z:-85},{elem:"Cl",x:0,y:80,z:0},{elem:"Cl",x:69,y:-40,z:0},{elem:"Cl",x:-69,y:-40,z:0}], [[0,1],[0,2],[0,3],[0,4],[0,5]], null, null, "D3h");
addMol("PBr5|五溴化磷", "P", "sp³d", ["雙三角錐","Trigonal Bipyramidal"], "90°, 120°", "100 (分解)", "106 (分解)", [{elem:"P",x:0,y:0,z:0},{elem:"Br",x:0,y:0,z:-90},{elem:"Br",x:0,y:0,z:90},{elem:"Br",x:0,y:85,z:0},{elem:"Br",x:-74,y:-42,z:0},{elem:"Br",x:74,y:-42,z:0}], [[0,1],[0,2],[0,3],[0,4],[0,5]], null, null, "D3h");
addMol("SF6|六氟化硫", "S", "sp³d²", ["八面體","Octahedral"], "90°", "-50.8", "-63.8 (昇華)", getOcta("S","F", 75), [[0,1],[0,2],[0,3],[0,4],[0,5],[0,6]], null, null, "Oh");
addMol("SF4|四氟化硫", "S", "sp³d", ["翹翹板型","Seesaw"], "<90°, <120°", "-121", "-38", [{elem:"S",x:0,y:0,z:0},{elem:"F",x:0,y:0,z:80},{elem:"F",x:0,y:0,z:-80},{elem:"F",x:45,y:65,z:0},{elem:"F",x:-45,y:65,z:0}], [[0,1],[0,2],[0,3],[0,4]], null, null, "C2v");
addMol("ClF3|三氟化氯", "Cl", "sp³d", ["T型","T-shaped"], "<90°", "-76.3", "11.8", [{elem:"Cl",x:0,y:0,z:0,lp3d:[{x:-0.5,y:0,z:0.85}, {x:-0.5,y:0,z:-0.85}]}, {elem:"F",x:0,y:80,z:0}, {elem:"F",x:0,y:-80,z:0}, {elem:"F",x:70,y:0,z:0}], [[0,1],[0,2],[0,3]], null, null, "C2v");
addMol("XeF2|二氟化氙", "Xe", "sp³d", ["直線型","Linear"], "180°", "128.6", "-", [{elem:"Xe",x:0,y:0,z:0,lp3d:[{x:0,y:1,z:0}, {x:0.866,y:-0.5,z:0}, {x:-0.866,y:-0.5,z:0}]}, {elem:"F",x:0,y:0,z:85}, {elem:"F",x:0,y:0,z:-85}], [[0,1],[0,2]], null, null, "Dinfh");
addMol("XeF4|四氟化氙", "Xe", "sp³d²", ["平面四邊形","Square Planar"], "90°", "117 (昇華)", "-", [{elem:"Xe",x:0,y:0,z:0,lp3d:[{x:1,y:0,z:0}, {x:-1,y:0,z:0}]}, {elem:"F",x:0,y:85,z:0}, {elem:"F",x:0,y:-85,z:0}, {elem:"F",x:0,y:0,z:85}, {elem:"F",x:0,y:0,z:-85}], [[0,1],[0,2],[0,3],[0,4]], null, null, "D4h");

addMol("BrF5|五氟化溴", "Br", "sp³d²", ["四角錐","Square Pyramidal"], "<90°", "-61.3", "40.3", [{elem:"Br",x:0,y:0,z:0},{elem:"F",x:80,y:0,z:0},{elem:"F",x:0,y:0,z:-70},{elem:"F",x:0,y:0,z:70},{elem:"F",x:0,y:-70,z:0},{elem:"F",x:0,y:70,z:0}], [[0,1],[0,2],[0,3],[0,4],[0,5]], null, null, "C4v");

addMol("IF7|七氟化碘", "I", "sp³d³", ["五角雙錐","Pentagonal Bipyramidal"], "72°, 90°", "4.8", "4.8 (昇華)", [{elem:"I",x:0,y:0,z:0,lpCount:0}, {elem:"F",x:0,y:90,z:0}, {elem:"F",x:0,y:-90,z:0}, {elem:"F",x:80,y:0,z:0}, {elem:"F",x:25,y:0,z:76}, {elem:"F",x:25,y:0,z:-76}, {elem:"F",x:-65,y:0,z:47}, {elem:"F",x:-65,y:0,z:-47}], [[0,1],[0,2],[0,3],[0,4],[0,5],[0,6],[0,7]], null, null, "D5h");
addMol("SeF6|六氟化硒", "Se", "sp³d²", ["八面體","Octahedral"], "90°", "-34.6", "-46.6 (昇華)", getOcta("Se","F", 75), [[0,1],[0,2],[0,3],[0,4],[0,5],[0,6]], null, null, "Oh");
addMol("TeF6|六氟化碲", "Te", "sp³d²", ["八面體","Octahedral"], "90°", "-37.6", "-38.9 (昇華)", getOcta("Te","F", 75), [[0,1],[0,2],[0,3],[0,4],[0,5],[0,6]], null, null, "Oh");
addMol("AsF5|五氟化砷", "As", "sp³d", ["雙三角錐","Trigonal Bipyramidal"], "90°, 120°", "-79.8", "-52.8", [{elem:"As",x:0,y:0,z:0}, {elem:"F",x:0,y:80,z:0}, {elem:"F",x:0,y:-80,z:0}, {elem:"F",x:70,y:0,z:0}, {elem:"F",x:-35,y:0,z:60}, {elem:"F",x:-35,y:0,z:-60}], [[0,1],[0,2],[0,3],[0,4],[0,5]], null, null, "D3h");
addMol("TeF4|四氟化碲", "Te", "sp³d", ["翹翹板型","Seesaw"], "<90°, <120°", "129.6", "193", [{elem:"Te",x:0,y:0,z:0,lp3d:[{x:-1,y:0,z:0}]}, {elem:"F",x:0,y:85,z:0}, {elem:"F",x:0,y:-85,z:0}, {elem:"F",x:70,y:0,z:50}, {elem:"F",x:70,y:0,z:-50}], [[0,1],[0,2],[0,3],[0,4]], null, null, "C2v");
addMol("XeO3|三氧化氙", "Xe", "sp³", ["角錐形","Trigonal Pyramidal"], "103°", "25 (爆炸)", "-", [{elem:"Xe",x:0,y:20,z:0,lp3d:[{x:0,y:1,z:0}]},{elem:"O",x:0,y:-30,z:57},{elem:"O",x:49,y:-30,z:-28.5},{elem:"O",x:-49,y:-30,z:-28.5}], [[0,1,"double"],[0,2,"double"],[0,3,"double"]], null, null, "C3v");
addMol("XeO4|四氧化氙", "Xe", "sp³", ["四面體","Tetrahedral"], "109.5°", "-35.9", "0 (分解)", getTetra("Xe","O", 76), [[0,1,"double"],[0,2,"double"],[0,3,"double"],[0,4,"double"]], null, null, "Td");
addMol("XeOF4|四氟氧化氙|XeOF4", "Xe", "sp³d²", ["四角錐","Square Pyramidal"], "<90°", "-46", "101", [{elem:"Xe",x:0,y:0,z:0,lp3d:[{x:0,y:-1,z:0}]}, {elem:"O",x:0,y:80,z:0}, {elem:"F",x:80,y:0,z:0}, {elem:"F",x:-80,y:0,z:0}, {elem:"F",x:0,y:0,z:80}, {elem:"F",x:0,y:0,z:-80}], [[0,1,"double"],[0,2],[0,3],[0,4],[0,5]], null, null, "C4v");
addMol("IOF5|五氟氧化碘", "I", "sp³d²", ["八面體","Octahedral"], "90°", "4.5", "110", [{elem:"I",x:0,y:0,z:0}, {elem:"O",x:0,y:85,z:0}, {elem:"F",x:0,y:-85,z:0}, {elem:"F",x:85,y:0,z:0}, {elem:"F",x:-85,y:0,z:0}, {elem:"F",x:0,y:0,z:85}, {elem:"F",x:0,y:0,z:-85}], [[0,1,"double"],[0,2],[0,3],[0,4],[0,5],[0,6]], null, null, "C4v");
addMol("AsF3|三氟化砷", "As", "sp³", ["角錐形","Pyramidal"], "96°", "-6", "57.8", [{elem:"As",x:0,y:15,z:0,lp3d:[{x:0,y:1,z:0}]}, {elem:"F",x:0,y:-45,z:55}, {elem:"F",x:48,y:-45,z:-28}, {elem:"F",x:-48,y:-45,z:-28}], [[0,1],[0,2],[0,3]], null, null, "C3v");
addMol("SbCl3|三氯化銻", "Sb", "sp³", ["角錐形","Pyramidal"], "97°", "73.4", "220.3", [{elem:"Sb",x:0,y:15,z:0,lp3d:[{x:0,y:1,z:0}]}, {elem:"Cl",x:0,y:-55,z:65}, {elem:"Cl",x:55,y:-55,z:-35}, {elem:"Cl",x:-55,y:-55,z:-35}], [[0,1],[0,2],[0,3]], null, null, "C3v");
addMol("ICl3|三氯化碘|Iodine Trichloride", "I", "sp³d", ["T型","T-shaped"], "<90°", "101 (分解)", "-", [{elem:"I",x:0,y:0,z:0,lpCount:2,lp3d:[{x:-1,y:0.5,z:0},{x:-1,y:-0.5,z:0}]},{elem:"Cl",x:90,y:0,z:0},{elem:"Cl",x:0,y:90,z:0},{elem:"Cl",x:0,y:-90,z:0}], [[0,1],[0,2],[0,3]], null, '<div class="info-section"><div class="info-title">🧪 物質簡介</div><div class="info-body"><strong>三氯化碘 (ICl₃)</strong><br>中心碘原子採取 sp³d 混成。為了減少電子雲斥力，兩對孤對電子佔據水平位置，使分子呈現 T 型結構。</div></div>', "C2v");
addMol("B2H6|乙硼烷|Diborane", "B", "sp³", ["特殊 (含氫橋鍵)","Banana Bonds"], "120°(端)/97°(橋)", "-164.8", "-92.5", [{elem:"B",x:-40,y:0,z:0,lpCount:0},{elem:"B",x:40,y:0,z:0,lpCount:0},{elem:"H",x:0,y:0,z:50},{elem:"H",x:0,y:0,z:-50},{elem:"H",x:-65,y:43,z:0},{elem:"H",x:-65,y:-43,z:0},{elem:"H",x:65,y:43,z:0},{elem:"H",x:65,y:-43,z:0}], [[0,2],[0,3],[1,2],[1,3],[0,4],[0,5],[1,6],[1,7]], null, '<div class="info-section"><div class="info-title">🍌 結構特性</div><div class="info-body"><strong>乙硼烷 (B₂H₆)</strong><br>具有三中心二電子鍵。每個硼原子與四個氫原子連線，形成類似 sp³ 的幾何排列。</div></div>', "D2h");
addMol("B(OH)3|硼酸", "B", "sp²", ["平面三角形","Trigonal Planar"], "120°", "169 (分解)", "-", [{elem:"O",x:-58,y:0,z:37},{elem:"B",x:0,y:0,z:0},{elem:"O",x:59,y:0,z:35},{elem:"O",x:-5,y:0,z:-69},{elem:"H",x:-96,y:0,z:8},{elem:"H",x:99,y:0,z:8},{elem:"H",x:37,y:0,z:-93}], [[0,1],[0,4],[1,2],[1,3],[2,5],[3,6]], null, null, "C3h");


// --- 8. 陰離子群 (Complex Anions) ---
addMol("SiF6 2-|六氟矽酸根", "Si", "sp³d²", ["八面體","Octahedral"], "90°", "-", "-", getOcta("Si","F", 75), [[0,1],[0,2],[0,3],[0,4],[0,5],[0,6]], null, null, "Oh");
addMol("PF6 -|六氟磷酸根", "P", "sp³d²", ["八面體","Octahedral"], "90°", "-", "-", getOcta("P","F", 75), [[0,1],[0,2],[0,3],[0,4],[0,5],[0,6]], null, null, "Oh");
addMol("SbF6 -|六氟銻酸根", "Sb", "sp³d²", ["八面體","Octahedral"], "90°", "-", "-", getOcta("Sb","F", 80), [[0,1],[0,2],[0,3],[0,4],[0,5],[0,6]], null, null, "Oh");
addMol("I3 -|三碘陰離子|三碘錯離子", "I", "sp³d", ["直線型","Linear"], "180°", "-", "-", [{elem:"I",x:0,y:0,z:0,lp3d:[{x:0,y:1,z:0},{x:0,y:-0.5,z:0.866},{x:0,y:-0.5,z:-0.866}]},{elem:"I",x:-100,y:0,z:0},{elem:"I",x:100,y:0,z:0}], [[0,1],[0,2]], null, null, "Dinfh");
addMol("ICl2 -|二氯碘離子", "I", "sp³d", ["直線型","Linear"], "180°", "-", "-", [{elem:"I",x:0,y:0,z:0,lp3d:[{x:0,y:1,z:0},{x:0,y:-0.5,z:0.866},{x:0,y:-0.5,z:-0.866}]}, {elem:"Cl",x:-90,y:0,z:0}, {elem:"Cl",x:90,y:0,z:0}], [[0,1],[0,2]], null, null, "Dinfh");
addMol("ICl4 -|四氯碘離子", "I", "sp³d²", ["平面四邊形","Square Planar"], "90°", "-", "-", [{elem:"I",x:0,y:0,z:0,lp3d:[{x:0,y:1,z:0}, {x:0,y:-1,z:0}]}, {elem:"Cl",x:90,y:0,z:0}, {elem:"Cl",x:-90,y:0,z:0}, {elem:"Cl",x:0,y:0,z:90}, {elem:"Cl",x:0,y:0,z:-90}], [[0,1],[0,2],[0,3],[0,4]], null, null, "D4h");
addMol("BF4 -|四氟硼酸根", "B", "sp³", ["四面體","Tetrahedral"], "109.5°", "-", "-", getTetra("B","F", 70), [[0,1],[0,2],[0,3],[4,0,"coordinate"]], null, null, "Td");
addMol("AlCl4 -|四氯鋁酸根", "Al", "sp³", ["四面體","Tetrahedral"], "109.5°", "-", "-", getTetra("Al","Cl", 80), [[0,1],[0,2],[0,3],[0,4]], null, null, "Td");
addMol("BH4 -|硼氫化離子", "B", "sp³", ["四面體","Tetrahedral"], "109.5°", "-", "-", getTetra("B","H", 50), [[0,1],[0,2],[0,3],[0,4]], null, null, "Td");

// --- 9. 酸根與含氧酸 ---
// --- 酸根與含氧酸 (修正離子鍵距離與鍵級顯示) ---
addMol("H2SO4|硫酸系列", "S", "sp³", ["四面體","Tetrahedral"], "109.5°", "10.3", "337", [], [], {
    "H2SO4|硫酸": { pg: "C2", mp: "10.3", bp: "337", desc: "<strong>硫酸</strong><br>工業之母，具強脫水性與氧化性，中心硫連接兩個末端氧與兩個羥基，分子電中性。", atoms: [{elem:"S",x:0,y:0,z:0},{elem:"O",x:0,y:68,z:0,lpCount:3},{elem:"O",x:0,y:-25,z:-63,lpCount:3},{elem:"O",x:60,y:-30,z:35,lpCount:2},{elem:"O",x:-60,y:-30,z:35,lpCount:2},{elem:"H",x:85,y:5,z:60},{elem:"H",x:-85,y:5,z:60}], bonds: [[0,1,"coordinate"],[0,2,"coordinate"],[0,3,"single"],[0,4,"single"],[3,5],[4,6]] },
    "HSO4 -|硫酸氫根": { pg: "Cs", mp: "-", bp: "-", desc: "<strong>硫酸氫根</strong><br>酸式鹽陰離子，水溶液呈強酸性，S-O⁻ 端帶有負電荷。", atoms: [{elem:"S",x:0,y:0,z:0},{elem:"O",x:0,y:68,z:0,lpCount:3},{elem:"O",x:0,y:-25,z:-63,lpCount:3},{elem:"O",x:60,y:-30,z:35,lpCount:3},{elem:"O",x:-60,y:-30,z:35,lpCount:2},{elem:"H",x:-85,y:5,z:60}], bonds: [[0,1,"coordinate"],[0,2,"coordinate"],[0,3,"single"],[0,4,"single"],[4,5]] },
    "SO4 2-|硫酸根": { pg: "Td", mp: "-", bp: "-", desc: "<strong>硫酸根</strong><br>正四面體結構，化學性質穩定，兩個 S-O⁻ 端顯示粉紅電子。", atoms: [{elem:"S",x:0,y:0,z:0},{elem:"O",x:0,y:68,z:0,lpCount:3},{elem:"O",x:0,y:-25,z:-63,lpCount:3},{elem:"O",x:60,y:-30,z:35,lpCount:3},{elem:"O",x:-60,y:-30,z:35,lpCount:3}], bonds: [[0,1,"coordinate"],[0,2,"coordinate"],[0,3,"single"],[0,4,"single"]] },
    "NaHSO4|硫酸氫鈉": { pg: "Cs", mp: "58 (分解)", bp: "-", desc: "<strong>硫酸氫鈉</strong><br>溶於水呈強酸性，常用於清潔劑或降低 pH 值。", atoms: [{elem:"S",x:-20,y:0,z:0},{elem:"O",x:-20,y:68,z:0,lpCount:3},{elem:"O",x:-20,y:-25,z:-63,lpCount:3},{elem:"O",x:40,y:-30,z:35,lpCount:3},{elem:"O",x:-80,y:-30,z:35,lpCount:2},{elem:"H",x:-105,y:-5,z:60},{elem:"Na",x:100,y:40,z:0,r:15}], bonds: [[0,1,"coordinate"],[0,2,"coordinate"],[0,3,"single"],[0,4,"single"],[4,5]] },
    "KHSO4|硫酸氫鉀": { pg: "Cs", mp: "197", bp: "-", desc: "<strong>硫酸氫鉀</strong><br>易溶於水呈強酸性，加熱失水可製備焦硫酸鉀。", atoms: [{elem:"S",x:-20,y:0,z:0},{elem:"O",x:-20,y:68,z:0,lpCount:3},{elem:"O",x:-20,y:-25,z:-63,lpCount:3},{elem:"O",x:40,y:-30,z:35,lpCount:3},{elem:"O",x:-80,y:-30,z:35,lpCount:2},{elem:"H",x:-105,y:-5,z:60},{elem:"K",x:110,y:40,z:0,r:22}], bonds: [[0,1,"coordinate"],[0,2,"coordinate"],[0,3,"single"],[0,4,"single"],[4,5]] },
    "CaSO4|硫酸鈣|石膏": { pg: "Td", mp: "1460", bp: "-", desc: "<strong>硫酸鈣 (石膏)</strong><br>微溶於水，廣泛用於建築材料、模型製作與作為豆腐凝固劑。", atoms: [{elem:"S",x:0,y:0,z:0},{elem:"O",x:0,y:68,z:0,lpCount:3},{elem:"O",x:0,y:-25,z:-63,lpCount:3},{elem:"O",x:60,y:-30,z:35,lpCount:3},{elem:"O",x:-60,y:-30,z:35,lpCount:3},{elem:"Ca",x:0,y:0,z:100,r:20,lpCount:0}], bonds: [[0,1,"coordinate"],[0,2,"coordinate"],[0,3,"single"],[0,4,"single"]] },
    "BaSO4|硫酸鋇|重晶石": { pg: "Td", mp: "1580", bp: "-", desc: "<strong>硫酸鋇 (重晶石)</strong><br>極難溶於水與酸，無毒且密度大，醫學上用於消化道X光攝影(鋇餐)。", atoms: [{elem:"S",x:0,y:0,z:0},{elem:"O",x:0,y:68,z:0,lpCount:3},{elem:"O",x:0,y:-25,z:-63,lpCount:3},{elem:"O",x:60,y:-30,z:35,lpCount:3},{elem:"O",x:-60,y:-30,z:35,lpCount:3},{elem:"Ba",x:0,y:0,z:110,r:25,lpCount:0}], bonds: [[0,1,"coordinate"],[0,2,"coordinate"],[0,3,"single"],[0,4,"single"]] },
    "CuSO4|硫酸銅": { pg: "Td", mp: "110 (失水)", bp: "-", desc: "<strong>硫酸銅</strong><br>無水物為白色，吸水後變藍色(五水合)，常用於游泳池殺菌、波爾多液原料與電鍍。", atoms: [{elem:"S",x:0,y:0,z:0},{elem:"O",x:0,y:68,z:0,lpCount:3},{elem:"O",x:0,y:-25,z:-63,lpCount:3},{elem:"O",x:60,y:-30,z:35,lpCount:3},{elem:"O",x:-60,y:-30,z:35,lpCount:3},{elem:"Cu",x:0,y:0,z:100,r:18,lpCount:0}], bonds: [[0,1,"coordinate"],[0,2,"coordinate"],[0,3,"single"],[0,4,"single"]] },
    "FeSO4|硫酸亞鐵|綠礬": { pg: "Td", mp: "64 (失水)", bp: "-", desc: "<strong>硫酸亞鐵 (綠礬)</strong><br>淺綠色晶體，常用於醫療補血劑(鐵劑)、水處理絮凝劑與還原劑。", atoms: [{elem:"S",x:0,y:0,z:0},{elem:"O",x:0,y:68,z:0,lpCount:3},{elem:"O",x:0,y:-25,z:-63,lpCount:3},{elem:"O",x:60,y:-30,z:35,lpCount:3},{elem:"O",x:-60,y:-30,z:35,lpCount:3},{elem:"Fe",x:0,y:0,z:100,r:18,lpCount:0}], bonds: [[0,1,"coordinate"],[0,2,"coordinate"],[0,3,"single"],[0,4,"single"]] },
    "ZnSO4|硫酸鋅|皓礬": { pg: "Td", mp: "100 (失水)", bp: "500 (分解)", desc: "<strong>硫酸鋅 (皓礬)</strong><br>無色針狀晶體，用於製造人造纖維、木材防腐與農業微量元素肥料。", atoms: [{elem:"S",x:0,y:0,z:0},{elem:"O",x:0,y:68,z:0,lpCount:3},{elem:"O",x:0,y:-25,z:-63,lpCount:3},{elem:"O",x:60,y:-30,z:35,lpCount:3},{elem:"O",x:-60,y:-30,z:35,lpCount:3},{elem:"Zn",x:0,y:0,z:100,r:18,lpCount:0}], bonds: [[0,1,"coordinate"],[0,2,"coordinate"],[0,3,"single"],[0,4,"single"]] },
    "MgSO4|硫酸鎂|瀉鹽": { pg: "Td", mp: "1124", bp: "-", desc: "<strong>硫酸鎂 (瀉鹽)</strong><br>易溶於水，醫療上作為瀉劑或緩解子癇，生活中常用於泡澡浴鹽放鬆肌肉。", atoms: [{elem:"S",x:0,y:0,z:0},{elem:"O",x:0,y:68,z:0,lpCount:3},{elem:"O",x:0,y:-25,z:-63,lpCount:3},{elem:"O",x:60,y:-30,z:35,lpCount:3},{elem:"O",x:-60,y:-30,z:35,lpCount:3},{elem:"Mg",x:0,y:0,z:100,r:18,lpCount:0}], bonds: [[0,1,"coordinate"],[0,2,"coordinate"],[0,3,"single"],[0,4,"single"]] }
}, null, "-", "acid");

addMol("H2SO3|亞硫酸系列", "S", "sp³", ["角錐形","Pyramidal"], "106°", "-", "不穩定", [], [], {
"H2SO3|亞硫酸": { pg: "Cs", mp: "-", bp: "不穩定", desc: "<strong>亞硫酸</strong><br>僅存在於水溶液中的二元弱酸，極不穩定。具有強還原性與漂白能力，受熱或久置易分解出二氧化硫氣體。", atoms: [{elem:"S",x:0,y:0,z:0},{elem:"O",x:-56,y:-28,z:-39},{elem:"O",x:56,y:-28,z:-39},{elem:"O",x:0,y:-30,z:61},{elem:"H",x:-90,y:-38,z:-12},{elem:"H",x:90,y:-38,z:-12}], bonds: [[0,1],[0,2],[0,3,"double"],[1,4],[2,5]] },
"HSO3 -|亞硫酸氫根": { pg: "Cs", mp: "-", bp: "-", desc: "<strong>亞硫酸氫根</strong><br>亞硫酸的第一級電離產物，為兩性離子。在酸性環境中不穩定，廣泛存在於亞硫酸氫鹽溶液中，具抗氧化性質。", atoms: [{elem:"S",x:0,y:0,z:0},{elem:"O",x:0,y:-30,z:61},{elem:"O",x:-56,y:-28,z:-39},{elem:"O",x:56,y:-28,z:-39},{elem:"H",x:-90,y:-38,z:-12}], bonds: [[0,1,"double"],[0,2],[0,3],[2,4]] },
"SO3 2-|亞硫酸根": { pg: "C3v", mp: "-", bp: "-", desc: "<strong>亞硫酸根</strong><br>亞硫酸的完全電離產物，中心硫原子有一對孤對電子。具有強還原性，易被空氣中的氧氧化成硫酸根。", atoms: [{elem:"S",x:0,y:0,z:0},{elem:"O",x:0,y:-30,z:61},{elem:"O",x:-56,y:-28,z:-39},{elem:"O",x:56,y:-28,z:-39}], bonds: [[0,1,"double"],[0,2],[0,3]] },
"Na2SO3|亞硫酸鈉": { pg: "C3v", mp: "33.4 (分解)", bp: "-", desc: "<strong>亞硫酸鈉</strong><br>常見的亞硫酸鹽，為白色粉末，易溶於水。常用作還原劑、防腐劑以及攝影顯影劑的保護劑。", atoms: [{elem:"S",x:0,y:0,z:0},{elem:"O",x:0,y:-30,z:61},{elem:"O",x:-56,y:-28,z:-39},{elem:"O",x:56,y:-28,z:-39},{elem:"Na",x:-85,y:-32,z:-82},{elem:"Na",x:85,y:-32,z:-82}], bonds: [[0,1,"double"],[0,2],[0,3],[4,2,"ionic_thin"],[5,3,"ionic_thin"]] },
"NaHSO3|亞硫酸氫鈉": { pg: "Cs", mp: "150 (分解)", bp: "-", desc: "<strong>亞硫酸氫鈉</strong><br>亞硫酸的酸式鹽，為白色結晶粉末，有二氧化硫的刺激氣氣味。常用於漂白織物、食品防腐及處理工業廢水。", atoms: [{elem:"S",x:0,y:0,z:0},{elem:"O",x:0,y:-30,z:61},{elem:"O",x:-56,y:-28,z:-39},{elem:"O",x:56,y:-28,z:-39},{elem:"H",x:-90,y:-38,z:-12},{elem:"Na",x:85,y:-32,z:-82}], bonds: [[0,1,"double"],[0,2],[0,3],[2,4],[5,3,"ionic_thin"]] },
"CaSO3|亞硫酸鈣": { pg: "C3v", mp: "600 (分解)", bp: "-", desc: "<strong>亞硫酸鈣</strong><br>白色結晶粉末，微溶於水。主要用作食品防腐劑、消毒劑，也是煙氣脫硫工藝中的常見產物。", atoms: [{elem:"S",x:0,y:0,z:0},{elem:"O",x:0,y:-30,z:61},{elem:"O",x:-56,y:-28,z:-39},{elem:"O",x:56,y:-28,z:-39},{elem:"Ca",x:0,y:-32,z:-87}], bonds: [[0,1,"double"],[0,2],[0,3],[4,2,"ionic_thin"],[4,3,"ionic_thin"]] }
}, null, "-", "acid");

addMol("H2S2O3|硫代硫酸系列", "S", "sp³", ["四面體","Tetrahedral"], "109.5°", "-78 (分解)", "-", [], [], {
    "H2S2O3|硫代硫酸": { pg: "Cs", mp: "-78", bp: "-", desc: "<strong>硫代硫酸</strong><br>不穩定酸，中心S連接另一個外圍S原子。", atoms: [{elem:"S",x:0,y:0,z:0},{elem:"S",x:0,y:80,z:0},{elem:"O",x:0,y:-25,z:-63},{elem:"O",x:60,y:-30,z:35},{elem:"O",x:-60,y:-30,z:35},{elem:"H",x:85,y:5,z:60},{elem:"H",x:-85,y:5,z:60}], bonds: [[0,1,"double"],[0,2,"double"],[0,3],[0,4],[3,5],[4,6]] },
    "HS2O3 -|硫代硫酸氫根": { pg: "Cs", mp: "-", bp: "-", desc: "<strong>硫代硫酸氫根</strong><br>結構類似硫酸氫根但一個O被S取代。", atoms: [{elem:"S",x:0,y:0,z:0},{elem:"S",x:0,y:80,z:0},{elem:"O",x:0,y:-25,z:-63},{elem:"O",x:60,y:-30,z:35},{elem:"O",x:-60,y:-30,z:35},{elem:"H",x:85,y:5,z:60}], bonds: [[0,1,"double"],[0,2,"double"],[0,3],[0,4],[3,5]] },
    "S2O3 2-|硫代硫酸根": { pg: "C3v", mp: "-", bp: "-", desc: "<strong>硫代硫酸根</strong><br>具還原性。勾選「優先遵循八隅體」時，中心硫形成四個單鍵。取消勾選時，模型顯示一個 S=S 和一個 S=O 雙鍵。", atoms: [{elem:"S",x:0,y:0,z:0},{elem:"S",x:0,y:80,z:0},{elem:"O",x:0,y:-25,z:-63},{elem:"O",x:60,y:-30,z:35},{elem:"O",x:-60,y:-30,z:35}], bonds: [[0,1,"double"],[0,2,"double"],[0,3,"single"],[0,4,"single"]] },
    "Na2S2O3|硫代硫酸鈉|大蘇打|海波": { pg: "C3v", mp: "48.3", bp: "100 (分解)", desc: "<strong>硫代硫酸鈉 (海波)</strong><br>Na⁺ 位於結構外側，無實體鍵連線。", atoms: [{elem:"S",x:0,y:0,z:0},{elem:"S",x:0,y:80,z:0},{elem:"O",x:0,y:-25,z:-63},{elem:"O",x:60,y:-30,z:35},{elem:"O",x:-60,y:-30,z:35},{elem:"Na",x:100,y:20,z:0,r:15},{elem:"Na",x:-100,y:20,z:0,r:15}], bonds: [[0,1,"double"],[0,2,"double"],[0,3,"single"],[0,4,"single"]] }
}, null, "-", "acid");

addMol("H2CO3|碳酸系列", "C", "sp²", ["平面三角形","Trigonal Planar"], "120°", "-", "不穩定", [], [], {
    "H2CO3|碳酸": { pg: "Cs", mp: "-", bp: "不穩定", desc: "<strong>碳酸</strong><br>二質子弱酸，存在於汽水中。", atoms: [{elem:"C",x:0,y:0,z:0},{elem:"O",x:0,y:70,z:0},{elem:"O",x:60,y:-35,z:0},{elem:"O",x:-60,y:-35,z:0},{elem:"H",x:90,y:-10,z:0},{elem:"H",x:-90,y:-10,z:0}], bonds: [[0,1,"double"],[0,2],[0,3],[2,4],[3,5]] },
    "HCO3 -|碳酸氫根": { pg: "Cs", mp: "-", bp: "-", desc: "<strong>碳酸氫根</strong><br>帶-1價電荷，小蘇打的主要成分。", atoms: [{elem:"C",x:0,y:0,z:0},{elem:"O",x:0,y:70,z:0},{elem:"O",x:60,y:-35,z:0},{elem:"O",x:-60,y:-35,z:0},{elem:"H",x:-90,y:-10,z:0}], bonds: [[0,1,"double"],[0,2],[0,3],[3,4]] },
    "CO3 2-|碳酸根": { pg: "D3h", mp: "-", bp: "-", desc: "<strong>碳酸根</strong><br>帶-2價電荷，共振結構。", atoms: [{elem:"C",x:0,y:0,z:0},{elem:"O",x:0,y:70,z:0},{elem:"O",x:60,y:-35,z:0},{elem:"O",x:-60,y:-35,z:0}], bonds: [[0,1,"double"],[0,2,"single"],[0,3,"single"]] },
    "CaCO3|碳酸鈣|灰石": { pg: "D3h", mp: "825 (分解)", bp: "-", desc: "<strong>碳酸鈣</strong><br>Ca²⁺ 位於碳酸根平面上方。", atoms: [{elem:"C",x:0,y:0,z:0},{elem:"O",x:0,y:70,z:0},{elem:"O",x:60,y:-35,z:0},{elem:"O",x:-60,y:-35,z:0},{elem:"Ca",x:0,y:0,z:90,r:20,lpCount:0}], bonds: [[0,1,"double"],[0,2,"single"],[0,3,"single"]] },
    "MgCO3|碳酸鎂": { pg: "D3h", mp: "350 (分解)", bp: "-", desc: "<strong>碳酸鎂</strong><br>Mg²⁺ 位於碳酸根平面上方。", atoms: [{elem:"C",x:0,y:0,z:0},{elem:"O",x:0,y:70,z:0},{elem:"O",x:60,y:-35,z:0},{elem:"O",x:-60,y:-35,z:0},{elem:"Mg",x:0,y:0,z:90,r:18,lpCount:0}], bonds: [[0,1,"double"],[0,2,"single"],[0,3,"single"]] },
    "Na2CO3|碳酸鈉|蘇打": { pg: "D3h", mp: "851", bp: "-", desc: "<strong>碳酸鈉 (蘇打)</strong><br>兩個 Na⁺ 位於外側。", atoms: [{elem:"C",x:0,y:0,z:0},{elem:"O",x:0,y:70,z:0},{elem:"O",x:60,y:-35,z:0},{elem:"O",x:-60,y:-35,z:0},{elem:"Na",x:100,y:-20,z:0,r:15},{elem:"Na",x:-100,y:-20,z:0,r:15}], bonds: [[0,1,"double"],[0,2,"single"],[0,3,"single"]] },
    "K2CO3|碳酸鉀|草木灰": { pg: "D3h", mp: "891", bp: "-", desc: "<strong>碳酸鉀</strong><br>兩個 K⁺ 位於外側。", atoms: [{elem:"C",x:0,y:0,z:0},{elem:"O",x:0,y:70,z:0},{elem:"O",x:60,y:-35,z:0},{elem:"O",x:-60,y:-35,z:0},{elem:"K",x:100,y:-20,z:0,r:22},{elem:"K",x:-100,y:-20,z:0,r:22}], bonds: [[0,1,"double"],[0,2,"single"],[0,3,"single"]] },
    "NaHCO3|碳酸氫鈉|小蘇打": { pg: "Cs", mp: "50 (分解)", bp: "-", desc: "<strong>碳酸氫鈉</strong><br>Na⁺ 位於外側。", atoms: [{elem:"C",x:0,y:0,z:0},{elem:"O",x:0,y:70,z:0},{elem:"O",x:60,y:-35,z:0},{elem:"O",x:-60,y:-35,z:0},{elem:"H",x:-90,y:-10,z:0},{elem:"Na",x:100,y:-20,z:0,r:15}], bonds: [[0,1,"double"],[0,2],[0,3],[3,4]] }
}, null, "-", "acid");

addMol("HNO3|硝酸系列", "N", "sp²", ["平面三角形","Trigonal Planar"], "120°", "-42", "83", [], [], {
    "HNO3|硝酸": { pg: "Cs", mp: "-42", bp: "83", desc: "<strong>硝酸</strong><br>強酸及強氧化劑。光照易分解產生紅棕色 NO₂。", atoms: [{elem:"N",x:0,y:0,z:0,lpCount:0}, {elem:"O",x:0,y:68,z:0}, {elem:"O",x:-59,y:-34,z:0}, {elem:"O",x:59,y:-34,z:0,lpCount:2}, {elem:"H",x:90,y:-15,z:0}], bonds: [[0,1,"double"], [0,2,"coordinate"], [0,3], [3,4]] },
    "NO3 -|硝酸根": { pg: "D3h", mp: "-", bp: "-", desc: "<strong>硝酸根</strong><br>具有高度對稱的平面結構 (共振)。", atoms: [{elem:"N",x:0,y:0,z:0,lpCount:0}, {elem:"O",x:0,y:68,z:0}, {elem:"O",x:-59,y:-34,z:0}, {elem:"O",x:59,y:-34,z:0}], bonds: [[0,1,"double"], [0,2,"coordinate"], [0,3]] },
    "KNO3|硝酸鉀|硝石": { pg: "D3h", mp: "334", bp: "400 (分解)", desc: "<strong>硝酸鉀</strong><br>俗稱硝石。K⁺ 位於結構上方。", atoms: [{elem:"N",x:0,y:0,z:0,lpCount:0}, {elem:"O",x:0,y:68,z:0}, {elem:"O",x:-59,y:-34,z:0}, {elem:"O",x:59,y:-34,z:0}, {elem:"K",x:0,y:0,z:90,r:22,lpCount:0}], bonds: [[0,1,"double"], [0,2,"coordinate"], [0,3]] },
    "NaNO3|硝酸鈉|智利硝石": { pg: "D3h", mp: "308", bp: "380 (分解)", desc: "<strong>硝酸鈉</strong><br>俗稱智利硝石。Na⁺ 位於結構上方。", atoms: [{elem:"N",x:0,y:0,z:0,lpCount:0}, {elem:"O",x:0,y:68,z:0}, {elem:"O",x:-59,y:-34,z:0}, {elem:"O",x:59,y:-34,z:0}, {elem:"Na",x:0,y:0,z:85,r:15,lpCount:0}], bonds: [[0,1,"double"], [0,2,"coordinate"], [0,3]] },
    "AgNO3|硝酸銀": { pg: "D3h", mp: "212", bp: "444 (分解)", desc: "<strong>硝酸銀</strong><br>Ag⁺ 位於結構上方。", atoms: [{elem:"N",x:0,y:0,z:0,lpCount:0}, {elem:"O",x:0,y:68,z:0}, {elem:"O",x:-59,y:-34,z:0}, {elem:"O",x:59,y:-34,z:0}, {elem:"Ag",x:0,y:0,z:90,r:18,lpCount:0}], bonds: [[0,1,"double"], [0,2,"coordinate"], [0,3]] },
    "Cu(NO3)2|硝酸銅": { pg: "D3h", mp: "114", bp: "170 (分解)", desc: "<strong>硝酸銅</strong><br>藍色晶體。Cu²⁺ 。", atoms: [{elem:"Cu",x:0,y:0,z:0,r:18,lpCount:0}, {elem:"N",x:-90,y:0,z:0,lpCount:0}, {elem:"O",x:-145,y:0,z:0}, {elem:"O",x:-60,y:45,z:35}, {elem:"O",x:-60,y:-45,z:-35}, {elem:"N",x:90,y:0,z:0,lpCount:0}, {elem:"O",x:145,y:0,z:0}, {elem:"O",x:60,y:45,z:35}, {elem:"O",x:60,y:-45,z:-35}], bonds: [[1,2,"double"],[1,3,"coordinate"],[1,4,"single"], [5,6,"double"],[5,7,"coordinate"],[5,8,"single"]] }
}, null, "-", "acid");

addMol("HNO2|亞硝酸系列", "N", "sp²", ["角形","Bent"], "111°", "-", "不穩定", [], [], {
    "HNO2|亞硝酸": { pg: "Cs", mp: "-", bp: "不穩定", desc: "<strong>亞硝酸</strong><br>弱酸，N原子上有一對孤對電子。", atoms: [{elem:"N",x:0,y:0,z:0,lpCount:1},{elem:"O",x:0,y:65,z:0},{elem:"O",x:60,y:-35,z:0},{elem:"H",x:90,y:-10,z:0}], bonds: [[0,1,"double"],[0,2],[2,3]] },
    "NO2 -|亞硝酸根": { pg: "C2v", mp: "-", bp: "-", desc: "<strong>亞硝酸根</strong><br>常見的防腐劑成分(亞硝酸鹽)，結構呈V型。", atoms: [{elem:"N",x:0,y:0,z:0,lpCount:1},{elem:"O",x:0,y:65,z:0},{elem:"O",x:60,y:-35,z:0}], bonds: [[0,1,"double"],[0,2]] },
    "NaNO2|亞硝酸鈉": { pg: "C2v", mp: "271", bp: "320 (分解)", desc: "<strong>亞硝酸鈉</strong><br>Na⁺ 位於外側。", atoms: [{elem:"N",x:0,y:0,z:0,lpCount:1},{elem:"O",x:0,y:65,z:0},{elem:"O",x:60,y:-35,z:0},{elem:"Na",x:-80,y:0,z:0,r:15}], bonds: [[0,1,"double"],[0,2]] },
    "KNO2|亞硝酸鉀": { pg: "C2v", mp: "440 (分解)", bp: "-", desc: "<strong>亞硝酸鉀</strong><br>K⁺ 位於外側。", atoms: [{elem:"N",x:0,y:0,z:0,lpCount:1},{elem:"O",x:0,y:65,z:0},{elem:"O",x:60,y:-35,z:0},{elem:"K",x:-85,y:0,z:0,r:22}], bonds: [[0,1,"double"],[0,2]] }
}, null, "-", "acid");

addMol("H3PO4|磷酸系列", "P", "sp³", ["四面體","Tetrahedral"], "109.5°", "42.4", "213 (分解)", [], [], {
    "H3PO4|磷酸": { pg: "Cs", mp: "42.4", bp: "213 (分解)", desc: "<strong>磷酸</strong><br>三質子酸，含一個 P=O 與三個 P-OH。", atoms: [{elem:"P",x:0,y:0,z:0,lpCount:0},{elem:"O",x:0,y:68,z:0},{elem:"O",x:55,y:-30,z:35,lpCount:2},{elem:"O",x:-55,y:-30,z:35,lpCount:2},{elem:"O",x:0,y:-30,z:-60,lpCount:2},{elem:"H",x:80,y:-10,z:55},{elem:"H",x:-80,y:-10,z:55},{elem:"H",x:0,y:-10,z:-90}], bonds: [[0,1,"double"],[0,2],[0,3],[0,4],[2,5],[3,6],[4,7]] },
    "H2PO4 -|磷酸二氫根": { pg: "C2v", mp: "-", bp: "-", desc: "<strong>磷酸二氫根</strong><br>帶 -1 價電荷。", atoms: [{elem:"P",x:0,y:0,z:0,lpCount:0},{elem:"O",x:0,y:68,z:0},{elem:"O",x:55,y:-30,z:35,lpCount:2},{elem:"O",x:-55,y:-30,z:35,lpCount:2},{elem:"O",x:0,y:-30,z:-60},{elem:"H",x:80,y:-10,z:55},{elem:"H",x:-80,y:-10,z:55}], bonds: [[0,1,"double"],[0,2],[0,3],[0,4],[2,5],[3,6]] },
    "HPO4 2-|磷酸氫根": { pg: "C3v", mp: "-", bp: "-", desc: "<strong>磷酸氫根</strong><br>帶 -2 價電荷。", atoms: [{elem:"P",x:0,y:0,z:0,lpCount:0},{elem:"O",x:0,y:68,z:0},{elem:"O",x:55,y:-30,z:35,lpCount:2},{elem:"O",x:-55,y:-30,z:35},{elem:"O",x:0,y:-30,z:-60},{elem:"H",x:80,y:-10,z:55}], bonds: [[0,1,"double"],[0,2],[0,3],[0,4],[2,5]] },
    "PO4 3-|磷酸根": { pg: "Td", mp: "-", bp: "-", desc: "<strong>磷酸根</strong><br>正四面體結構，四個 P-O 鍵長均等。", atoms: [{elem:"P",x:0,y:0,z:0,lpCount:0},{elem:"O",x:0,y:68,z:0},{elem:"O",x:55,y:-30,z:35},{elem:"O",x:-55,y:-30,z:35},{elem:"O",x:0,y:-30,z:-60}], bonds: [[0,1,"double"],[0,2],[0,3],[0,4]] },
    "Ca3(PO4)2|磷酸鈣": { pg: "Td", mp: "1670", bp: "-", desc: "<strong>磷酸鈣</strong><br>難溶於水，變量原料。", atoms: [{elem:"P",x:0,y:0,z:0,lpCount:0},{elem:"O",x:0,y:68,z:0},{elem:"O",x:55,y:-30,z:35},{elem:"O",x:-55,y:-30,z:35},{elem:"O",x:0,y:-30,z:-60},{elem:"Ca",x:100,y:40,z:0,r:20},{elem:"Ca",x:-100,y:40,z:0,r:20},{elem:"Ca",x:0,y:-100,z:0,r:20}], bonds: [[0,1,"double"],[0,2],[0,3],[0,4]] },
    "Na3PO4|磷酸鈉": { pg: "Td", mp: "1583", bp: "-", desc: "<strong>磷酸鈉</strong><br>強鹼性鹽類。", atoms: [{elem:"P",x:0,y:0,z:0,lpCount:0},{elem:"O",x:0,y:68,z:0},{elem:"O",x:55,y:-30,z:35},{elem:"O",x:-55,y:-30,z:35},{elem:"O",x:0,y:-30,z:-60},{elem:"Na",x:90,y:30,z:0,r:15},{elem:"Na",x:-90,y:30,z:0,r:15},{elem:"Na",x:0,y:-90,z:0,r:15}], bonds: [[0,1,"double"],[0,2],[0,3],[0,4]] },
    "Ca(H2PO4)2|磷酸二氫鈣": { pg: "C2v", mp: "109 (分解)", bp: "-", desc: "<strong>磷酸二氫鈣</strong><br>肥料成分。", atoms: [{elem:"Ca",x:0,y:0,z:0,r:20}, {elem:"P",x:-100,y:0,z:0}, {elem:"O",x:-100,y:65,z:0}, {elem:"O",x:-100,y:-30,z:55}, {elem:"O",x:-145,y:-30,z:-30}, {elem:"O",x:-55,y:-30,z:-30}, {elem:"H",x:-145,y:-60,z:55}, {elem:"H",x:-175,y:-10,z:-30}, {elem:"P",x:100,y:0,z:0}, {elem:"O",x:100,y:65,z:0}, {elem:"O",x:100,y:-30,z:55}, {elem:"O",x:145,y:-30,z:-30}, {elem:"O",x:55,y:-30,z:-30}, {elem:"H",x:145,y:-60,z:55}, {elem:"H",x:175,y:-10,z:-30}], bonds: [[1,2,"double"],[1,3],[1,4],[1,5],[3,6],[4,7], [8,9,"double"],[8,10],[8,11],[8,12],[10,13],[11,14]] }
}, null, "-", "acid");

addMol("H3PO3|亞磷酸系列", "P", "sp³", ["四面體","Tetrahedral"], "109.5°", "73.6", "200 (分解)", [], [], {
    "H3PO3|亞磷酸": { pg: "Cs", mp: "73.6", bp: "200 (分解)", desc: "<strong>亞磷酸</strong><br>二質子酸，含一個 P-H 鍵 (不解離) 與兩個 P-OH。", atoms: [{elem:"P",x:0,y:0,z:0,lpCount:0},{elem:"O",x:0,y:68,z:0},{elem:"O",x:55,y:-30,z:35,lpCount:2},{elem:"O",x:-55,y:-30,z:35,lpCount:2},{elem:"H",x:0,y:-40,z:-60},{elem:"H",x:90,y:-10,z:60},{elem:"H",x:-90,y:-10,z:60}], bonds: [[0,1,"double"],[0,2],[0,3],[0,4],[2,5],[3,6]] },
    "H2PO3 -|亞磷酸氫根": { pg: "Cs", mp: "-", bp: "-", desc: "<strong>亞磷酸二氫根</strong><br>帶 -1 價電荷，P-H 鍵保留。", atoms: [{elem:"P",x:0,y:0,z:0,lpCount:0},{elem:"O",x:0,y:68,z:0},{elem:"O",x:55,y:-30,z:35,lpCount:2},{elem:"O",x:-55,y:-30,z:35,lpCount:3},{elem:"H",x:0,y:-40,z:-60},{elem:"H",x:90,y:-10,z:60}], bonds: [[0,1,"double"],[0,2],[0,3],[0,4],[2,5]] },
    "HPO3 2-|亞磷酸根": { pg: "C3v", mp: "-", bp: "-", desc: "<strong>亞磷酸氫根 (亞磷酸根)</strong><br>帶 -2 價電荷，P-H 鍵通常不解離。", atoms: [{elem:"P",x:0,y:0,z:0,lpCount:0},{elem:"O",x:0,y:68,z:0},{elem:"O",x:55,y:-30,z:35},{elem:"O",x:-55,y:-30,z:35},{elem:"H",x:0,y:-40,z:-60}], bonds: [[0,1,"double"],[0,2],[0,3],[0,4]] },
    "Na2HPO3|亞磷酸鈉": { pg: "C3v", mp: "-", bp: "-", desc: "<strong>亞磷酸鈉</strong><br>正鹽，P 直接連有一個 H。", atoms: [{elem:"P",x:0,y:0,z:0,lpCount:0},{elem:"O",x:0,y:68,z:0},{elem:"O",x:55,y:-30,z:35},{elem:"O",x:-55,y:-30,z:35},{elem:"H",x:0,y:-40,z:-60},{elem:"Na",x:90,y:20,z:0,r:15},{elem:"Na",x:-90,y:20,z:0,r:15}], bonds: [[0,1,"double"],[0,2],[0,3],[0,4]] }
}, null, "-", "acid");

addMol("H3PO2|次磷酸系列", "P", "sp³", ["四面體","Tetrahedral"], "109.5°", "26.5", "130 (分解)", [], [], {
    "H3PO2|次磷酸": { pg: "Cs", mp: "26.5", bp: "130 (分解)", desc: "<strong>次磷酸</strong><br>單質子酸，含兩個 P-H 鍵與一個 P-OH。", atoms: [{elem:"P",x:0,y:0,z:0,lpCount:0},{elem:"O",x:0,y:68,z:0},{elem:"O",x:0,y:-30,z:-60,lpCount:2},{elem:"H",x:55,y:-35,z:35},{elem:"H",x:-55,y:-35,z:35},{elem:"H",x:0,y:-10,z:-100}], bonds: [[0,1,"double"],[0,2],[0,3],[0,4],[2,5]] },
    "H2PO2 -|次磷酸根": { pg: "C2v", mp: "-", bp: "-", desc: "<strong>次磷酸根</strong><br>帶 -1 價電荷。", atoms: [{elem:"P",x:0,y:0,z:0,lpCount:0},{elem:"O",x:0,y:68,z:0},{elem:"O",x:0,y:-30,z:-60},{elem:"H",x:55,y:-35,z:35},{elem:"H",x:-55,y:-35,z:35}], bonds: [[0,1,"double"],[0,2],[0,3],[0,4]] },
    "NaH2PO2|次磷酸鈉": { pg: "C2v", mp: "90 (一水合)", bp: "-", desc: "<strong>次磷酸鈉</strong><br>強還原劑。", atoms: [{elem:"P",x:0,y:0,z:0,lpCount:0},{elem:"O",x:0,y:68,z:0},{elem:"O",x:0,y:-30,z:-60},{elem:"H",x:55,y:-35,z:35},{elem:"H",x:-55,y:-35,z:35},{elem:"Na",x:-85,y:0,z:0,r:15}], bonds: [[0,1,"double"],[0,2],[0,3],[0,4]] }
}, null, "-", "acid");

addMol("HClO4|過氯酸系列", "Cl", "sp³", ["四面體","Tetrahedral"], "109.5°", "-112", "19 (分解)", [], [], {
    "HClO4|過氯酸": { pg: "Cs", mp: "-112", bp: "19 (分解)", desc: "<strong>過氯酸</strong><br>最強無機酸之一，正四面體結構。中心氯連接三個末端氧與一個羥基。", atoms: [{elem:"Cl",x:0,y:0,z:0,lpCount:0},{elem:"O",x:0,y:68,z:0},{elem:"O",x:58,y:-25,z:35,lpCount:2},{elem:"O",x:-58,y:-25,z:35,lpCount:2},{elem:"O",x:0,y:-25,z:-65,lpCount:2},{elem:"H",x:0,y:-5,z:-105}], bonds: [[0,1,"double"],[0,2,"double"],[0,3,"double"],[0,4,"single"],[4,5]] },
    "ClO4 -|過氯酸根": { pg: "Td", mp: "-", bp: "-", desc: "<strong>過氯酸根</strong><br>化學性質穩定，四個 Cl-O 鍵長因共振而均等 (-1價)。", atoms: [{elem:"Cl",x:0,y:0,z:0,lpCount:0},{elem:"O",x:0,y:68,z:0},{elem:"O",x:58,y:-25,z:35},{elem:"O",x:-58,y:-25,z:35},{elem:"O",x:0,y:-25,z:-65}], bonds: [[0,1,"double"],[0,2,"double"],[0,3,"double"],[0,4,"single"]] },
    "Mg(ClO4)2|過氯酸鎂": { pg: "Td", mp: "251", bp: "-", desc: "<strong>過氯酸鎂</strong><br>極強的脫水劑（乾燥劑）。", atoms: [{elem:"Mg",x:0,y:0,z:0,r:20,lpCount:0}, {elem:"Cl",x:-130,y:0,z:0,lpCount:0},{elem:"O",x:-130,y:68,z:0},{elem:"O",x:-72,y:-25,z:35},{elem:"O",x:-188,y:-25,z:35},{elem:"O",x:-130,y:-25,z:-65}, {elem:"Cl",x:130,y:0,z:0,lpCount:0},{elem:"O",x:130,y:68,z:0},{elem:"O",x:72,y:-25,z:35},{elem:"O",x:188,y:-25,z:35},{elem:"O",x:130,y:-25,z:-65}], bonds: [[1,2,"double"],[1,3,"double"],[1,4,"double"],[1,5,"single"], [6,7,"double"],[6,8,"double"],[6,9,"double"],[6,10,"single"]] },
    "KClO4|過氯酸鉀": { pg: "Td", mp: "610 (分解)", bp: "-", desc: "<strong>過氯酸鉀</strong><br>強氧化劑，用於煙火（紫色火焰）。", atoms: [{elem:"Cl",x:0,y:0,z:0,lpCount:0},{elem:"O",x:0,y:68,z:0},{elem:"O",x:58,y:-25,z:35},{elem:"O",x:-58,y:-25,z:35},{elem:"O",x:0,y:-25,z:-65},{elem:"K",x:0,y:0,z:95,r:22}], bonds: [[0,1,"double"],[0,2,"double"],[0,3,"double"],[0,4,"single"]] },
    "NH4ClO4|過氯酸銨": { pg: "Td", mp: "240 (分解)", bp: "-", desc: "<strong>過氯酸銨 (AP)</strong><br>固體火箭燃料氧化劑。", atoms: [{elem:"Cl",x:0,y:0,z:0,lpCount:0},{elem:"O",x:0,y:68,z:0},{elem:"O",x:58,y:-25,z:35},{elem:"O",x:-58,y:-25,z:35},{elem:"O",x:0,y:-25,z:-65},{elem:"N",x:110,y:0,z:0,r:18},{elem:"H",x:110,y:40,z:0},{elem:"H",x:110,y:-20,z:35},{elem:"H",x:110,y:-20,z:-35},{elem:"H",x:145,y:0,z:0}], bonds: [[0,1,"double"],[0,2,"double"],[0,3,"double"],[0,4,"single"],[5,6],[5,7],[5,8],[5,9]] }
}, null, "-", "acid");

addMol("HClO3|氯酸系列", "Cl", "sp³", ["角錐形","Pyramidal"], "107°", "-20", "分解", [], [], {
    "HClO3|氯酸": { pg: "Cs", mp: "-20", bp: "分解", desc: "<strong>氯酸</strong><br>強酸，具有強氧化性，中心有一對孤對電子。", atoms: [{elem:"Cl",x:0,y:15,z:0,lpCount:1},{elem:"O",x:0,y:-40,z:50},{elem:"O",x:48,y:-40,z:-28},{elem:"O",x:-48,y:-40,z:-28,lpCount:2},{elem:"H",x:-90,y:-20,z:-55}], bonds: [[0,1,"double"],[0,2,"double"],[0,3,"single"],[3,4]] },
    "ClO3 -|氯酸根": { pg: "C3v", mp: "-", bp: "-", desc: "<strong>氯酸根</strong><br>三角錐形結構，常用於火藥與炸藥。", atoms: [{elem:"Cl",x:0,y:15,z:0,lpCount:1},{elem:"O",x:0,y:-40,z:50},{elem:"O",x:48,y:-40,z:-28},{elem:"O",x:-48,y:-40,z:-28}], bonds: [[0,1,"double"],[0,2,"double"],[0,3,"single"]] },
    "KClO3|氯酸鉀": { pg: "C3v", mp: "356", bp: "400 (分解)", desc: "<strong>氯酸鉀</strong><br>強氧化劑，受熱分解產生氧氣。", atoms: [{elem:"Cl",x:0,y:15,z:0,lpCount:1},{elem:"O",x:0,y:-40,z:50},{elem:"O",x:48,y:-40,z:-28},{elem:"O",x:-48,y:-40,z:-28},{elem:"K",x:0,y:0,z:85,r:22}], bonds: [[0,1,"double"],[0,2,"double"],[0,3,"single"]] },
    "NaClO3|氯酸鈉": { pg: "C3v", mp: "248", bp: "300 (分解)", desc: "<strong>氯酸鈉</strong><br>工業漂白與除草劑原料。", atoms: [{elem:"Cl",x:0,y:15,z:0,lpCount:1},{elem:"O",x:0,y:-40,z:50},{elem:"O",x:48,y:-40,z:-28},{elem:"O",x:-48,y:-40,z:-28},{elem:"Na",x:0,y:0,z:80,r:15}], bonds: [[0,1,"double"],[0,2,"double"],[0,3,"single"]] }
}, null, "-", "acid");

addMol("HClO2|亞氯酸系列", "Cl", "sp³", ["角形","Bent"], "111°", "-", "不穩定", [], [], {
    "HClO2|亞氯酸": { pg: "Cs", mp: "-", bp: "不穩定", desc: "<strong>亞氯酸</strong><br>弱酸，結構呈V型，中心有兩對孤對電子。", atoms: [{elem:"Cl",x:0,y:5,z:0,lpCount:2},{elem:"O",x:55,y:-35,z:0},{elem:"O",x:-55,y:-35,z:0,lpCount:2},{elem:"H",x:-90,y:-20,z:0}], bonds: [[0,1,"double"],[0,2,"single"],[2,3]] },
    "ClO2 -|亞氯酸根": { pg: "C2v", mp: "-", bp: "-", desc: "<strong>亞氯酸根</strong><br>V型結構，常用於漂白劑。", atoms: [{elem:"Cl",x:0,y:5,z:0,lpCount:2},{elem:"O",x:55,y:-35,z:0},{elem:"O",x:-55,y:-35,z:0}], bonds: [[0,1,"double"],[0,2,"single"]] },
    "NaClO2|亞氯酸鈉": { pg: "C2v", mp: "170 (分解)", bp: "-", desc: "<strong>亞氯酸鈉</strong><br>高效漂白劑，反應可生成二氧化氯 (ClO₂)。", atoms: [{elem:"Cl",x:0,y:5,z:0,lpCount:2},{elem:"O",x:55,y:-35,z:0},{elem:"O",x:-55,y:-35,z:0},{elem:"Na",x:-90,y:0,z:0,r:15}], bonds: [[0,1,"double"],[0,2,"single"]] }
}, null, "-", "acid");

addMol("HClO|次氯酸系列", "O", "sp³", ["角形","Bent"], "104.5°", "-", "不穩定", [], [], {
    "HClO|次氯酸": { pg: "Cs", mp: "-", bp: "不穩定", desc: "<strong>次氯酸</strong><br>弱酸，殺菌力強，結構 H-O-Cl。", atoms: [{elem:"O",x:0,y:10,z:0,lpCount:2},{elem:"Cl",x:65,y:-25,z:0},{elem:"H",x:-35,y:-20,z:0}], bonds: [[0,1],[0,2]] },
    "ClO -|次氯酸根": { pg: "Cinfv", mp: "-", bp: "-", desc: "<strong>次氯酸根</strong><br>漂白水有效成分。", atoms: [{elem:"Cl",x:-35,y:0,z:0,lpCount:3},{elem:"O",x:35,y:0,z:0,lpCount:3}], bonds: [[0,1]] },
    "NaClO|次氯酸鈉|漂白水": { pg: "Cinfv", mp: "18 (五水合)", bp: "分解", desc: "<strong>次氯酸鈉 (漂白水)</strong><br>家用漂白劑。Na⁺ 與 ClO⁻ 之間為離子鍵。", atoms: [{elem:"Cl",x:-35,y:0,z:0,lpCount:3},{elem:"O",x:35,y:0,z:0,lpCount:3},{elem:"Na",x:85,y:0,z:0,r:15}], bonds: [[0,1]] },
    "Ca(ClO)2|次氯酸鈣|漂白粉": { pg: "Cinfv", mp: "100 (分解)", bp: "-", desc: "<strong>次氯酸鈣</strong><br>漂白粉主要成分。", atoms: [{elem:"Cl",x:-55,y:0,z:0,lpCount:3},{elem:"O",x:15,y:0,z:0,lpCount:3},{elem:"Ca",x:60,y:0,z:0,r:20},{elem:"O",x:105,y:0,z:0,lpCount:3},{elem:"Cl",x:175,y:0,z:0,lpCount:3}], bonds: [[0,1], [3,4]] }
}, null, "-", "acid");

addMol("HBrO3|溴酸系列", "Br", "sp³", ["角錐形","Pyramidal"], "107°", "-", "不穩定", [], [], {
    "HBrO3|溴酸": { pg: "Cs", mp: "-", bp: "不穩定", desc: "<strong>溴酸</strong><br>強酸，中心有一對孤對電子。", atoms: [{elem:"Br",x:0,y:15,z:0,lpCount:1},{elem:"O",x:0,y:-40,z:50},{elem:"O",x:48,y:-40,z:-28},{elem:"O",x:-48,y:-40,z:-28,lpCount:2},{elem:"H",x:-90,y:-20,z:-55}], bonds: [[0,1,"double"],[0,2,"double"],[0,3,"single"],[3,4]] },
    "BrO3 -|溴酸根": { pg: "C3v", mp: "-", bp: "-", desc: "<strong>溴酸根</strong><br>三角錐形結構。", atoms: [{elem:"Br",x:0,y:15,z:0,lpCount:1},{elem:"O",x:0,y:-40,z:50},{elem:"O",x:48,y:-40,z:-28},{elem:"O",x:-48,y:-40,z:-28}], bonds: [[0,1,"double"],[0,2,"double"],[0,3,"single"]] },
    "KBrO3|溴酸鉀": { pg: "C3v", mp: "350 (分解)", bp: "-", desc: "<strong>溴酸鉀</strong><br>強氧化劑，K⁺ 位於外側。", atoms: [{elem:"Br",x:0,y:15,z:0,lpCount:1},{elem:"O",x:0,y:-40,z:50},{elem:"O",x:48,y:-40,z:-28},{elem:"O",x:-48,y:-40,z:-28},{elem:"K",x:0,y:60,z:0,r:22}], bonds: [[0,1,"double"],[0,2,"double"],[0,3,"single"]] },
    "AgBrO3|溴酸銀": { pg: "C3v", mp: "-", bp: "-", desc: "<strong>溴酸銀</strong><br>難溶於水的白色固體。", atoms: [{elem:"Br",x:0,y:15,z:0,lpCount:1},{elem:"O",x:0,y:-40,z:50},{elem:"O",x:48,y:-40,z:-28},{elem:"O",x:-48,y:-40,z:-28},{elem:"Ag",x:0,y:60,z:0,r:18}], bonds: [[0,1,"double"],[0,2,"double"],[0,3,"single"]] }
}, null, "-", "acid");

addMol("HIO3|碘酸系列", "I", "sp³", ["角錐形","Pyramidal"], "107°", "110", "分解", [], [], {
    "HIO3|碘酸": { pg: "Cs", mp: "110", bp: "分解", desc: "<strong>碘酸</strong><br>穩定的白色固體，強酸。", atoms: [{elem:"I",x:0,y:15,z:0,lpCount:1},{elem:"O",x:0,y:-40,z:50},{elem:"O",x:48,y:-40,z:-28},{elem:"O",x:-48,y:-40,z:-28,lpCount:2},{elem:"H",x:-90,y:-20,z:-55}], bonds: [[0,1,"double"],[0,2,"double"],[0,3,"single"],[3,4]] },
    "IO3 -|碘酸根": { pg: "C3v", mp: "-", bp: "-", desc: "<strong>碘酸根</strong><br>三角錐形結構。", atoms: [{elem:"I",x:0,y:15,z:0,lpCount:1},{elem:"O",x:0,y:-40,z:50},{elem:"O",x:48,y:-40,z:-28},{elem:"O",x:-48,y:-40,z:-28}], bonds: [[0,1,"double"],[0,2,"double"],[0,3,"single"]] },
    "KIO3|碘酸鉀": { pg: "C3v", mp: "560 (分解)", bp: "-", desc: "<strong>碘酸鉀</strong><br>食鹽加碘成分，K⁺ 位於外側。", atoms: [{elem:"I",x:0,y:15,z:0,lpCount:1},{elem:"O",x:0,y:-40,z:50},{elem:"O",x:48,y:-40,z:-28},{elem:"O",x:-48,y:-40,z:-28},{elem:"K",x:0,y:60,z:0,r:22}], bonds: [[0,1,"double"],[0,2,"double"],[0,3,"single"]] }
}, null, "-", "acid");



//錯合物
addMol("Fe(C5H5)2|二茂鐵|Ferrocene", "C", "sp³", ["幾何形狀","Shape"], "角度", "172-174", "249", [{elem:"C",x:-51,y:-35,z:-82},{elem:"Fe",x:0,y:0,z:0},{elem:"C",x:-48,y:36,z:-83},{elem:"C",x:16,y:-60,z:-82},{elem:"C",x:60,y:-4,z:-83},{elem:"C",x:21,y:55,z:-84},{elem:"C",x:25,y:57,z:81},{elem:"C",x:-44,y:43,z:82},{elem:"C",x:-52,y:-28,z:84},{elem:"C",x:12,y:-58,z:84},{elem:"C",x:61,y:-5,z:83},{elem:"H",x:-96,y:-65,z:-80,r:0},{elem:"H",x:-91,y:70,z:-84,r:0},{elem:"H",x:30,y:-112,z:-80,r:0},{elem:"H",x:114,y:-7,z:-82,r:0},{elem:"H",x:40,y:106,z:-85,r:0},{elem:"H",x:48,y:106,z:80,r:0},{elem:"H",x:-84,y:79,z:81,r:0},{elem:"H",x:-99,y:-55,z:84,r:0},{elem:"H",x:23,y:-111,z:84,r:0},{elem:"H",x:115,y:-11,z:82,r:0},{elem:"",x:0,y:-2,z:-82,r:0},{elem:"",x:0,y:2,z:83,r:0}], [[1,21],[1,22],[0,2],[2,5],[5,4],[4,3],[3,0],[6,7],[7,8],[8,9],[9,10],[10,6]], null, null, "D5h");
addMol("[Co(NH3)4Cl2] +|順式四氨二氯合鈷(III)離子|Co(NH3)4Cl2|cis-[Co(NH3)4Cl2]+", "Co", "-", ["八面體","Octahedral"], "90°、180°", "-", "-", [{elem:"N",x:-100,y:0,z:0},{elem:"Cl",x:0,y:100,z:0},{elem:"H",x:-117,y:-39,z:18},{elem:"N",x:100,y:0,z:0},{elem:"H",x:116,y:-40,z:17},{elem:"H",x:122,y:35,z:22},{elem:"N",x:0,y:-100,z:0},{elem:"H",x:-120,y:36,z:23},{elem:"H",x:-115,y:2,z:-44},{elem:"H",x:-40,y:-117,z:8},{elem:"Co",x:0,y:0,z:0},{elem:"H",x:35,y:-119,z:7},{elem:"H",x:-3,y:-112,z:-45},{elem:"H",x:115,y:2,z:-45},{elem:"N",x:0,y:0,z:-100},{elem:"Cl",x:0,y:0,z:100},{elem:"H",x:36,y:23,z:-117},{elem:"H",x:-39,y:20,z:-116},{elem:"H",x:2,y:-43,z:-118}], [[0,2],[0,7],[0,8],[0,10],[1,10],[3,4],[3,5],[3,13],[3,10],[6,9],[6,10],[6,11],[6,12],[14,10],[14,16],[14,17],[14,18],[15,10]], null, null, "");
MOLECULE_DB["[Co(NH3)4Cl2] +"].complex = true;






//共價網狀固體
addMol("Si|矽|矽晶體", "Si", "sp³", ["正四面體網狀", "Tetrahedral Network"], "109.5°", "1414", "3265", 
    [{elem:"Si",x:-92.4,y:92.4,z:-92.4,lpCount:0},{elem:"Si",x:-92.4,y:92.4,z:92.4,lpCount:0},{elem:"Si",x:-92.4,y:-92.4,z:-92.4,lpCount:0},{elem:"Si",x:-92.4,y:-92.4,z:92.4,lpCount:0},{elem:"Si",x:92.4,y:92.4,z:-92.4,lpCount:0},{elem:"Si",x:92.4,y:92.4,z:92.4,lpCount:0},{elem:"Si",x:92.4,y:-92.4,z:-92.4,lpCount:0},{elem:"Si",x:92.4,y:-92.4,z:92.4,lpCount:0},{elem:"Si",x:-92.4,y:0,z:0,lpCount:0},{elem:"Si",x:92.4,y:0,z:0,lpCount:0},{elem:"Si",x:0,y:0,z:-92.4,lpCount:0},{elem:"Si",x:0,y:0,z:92.4,lpCount:0},{elem:"Si",x:0,y:92.4,z:0,lpCount:0},{elem:"Si",x:0,y:-92.4,z:0,lpCount:0},{elem:"Si",x:46.2,y:46.2,z:46.2,lpCount:0},{elem:"Si",x:-46.2,y:46.2,z:-46.2,lpCount:0},{elem:"Si",x:-46.2,y:-46.2,z:46.2,lpCount:0},{elem:"Si",x:46.2,y:-46.2,z:-46.2,lpCount:0},{elem:"Si",x:-138.6,y:138.6,z:-46.2,lpCount:0},{elem:"Si",x:-138.6,y:46.2,z:-138.6,lpCount:0},{elem:"Si",x:-46.2,y:138.6,z:-138.6,lpCount:0},{elem:"Si",x:-138.6,y:138.6,z:138.6,lpCount:0},{elem:"Si",x:-138.6,y:46.2,z:46.2,lpCount:0},{elem:"Si",x:-46.2,y:138.6,z:46.2,lpCount:0},{elem:"Si",x:-46.2,y:46.2,z:138.6,lpCount:0},{elem:"Si",x:-138.6,y:-46.2,z:-46.2,lpCount:0},{elem:"Si",x:-138.6,y:-138.6,z:-138.6,lpCount:0},{elem:"Si",x:-46.2,y:-46.2,z:-138.6,lpCount:0},{elem:"Si",x:-46.2,y:-138.6,z:-46.2,lpCount:0},{elem:"Si",x:-138.6,y:-46.2,z:138.6,lpCount:0},{elem:"Si",x:-138.6,y:-138.6,z:46.2,lpCount:0},{elem:"Si",x:-46.2,y:-138.6,z:138.6,lpCount:0},{elem:"Si",x:46.2,y:138.6,z:-46.2,lpCount:0},{elem:"Si",x:46.2,y:46.2,z:-138.6,lpCount:0},{elem:"Si",x:138.6,y:138.6,z:-138.6,lpCount:0},{elem:"Si",x:138.6,y:46.2,z:-46.2,lpCount:0},{elem:"Si",x:46.2,y:138.6,z:138.6,lpCount:0},{elem:"Si",x:138.6,y:138.6,z:46.2,lpCount:0},{elem:"Si",x:138.6,y:46.2,z:138.6,lpCount:0},{elem:"Si",x:46.2,y:-138.6,z:-138.6,lpCount:0},{elem:"Si",x:138.6,y:-46.2,z:-138.6,lpCount:0},{elem:"Si",x:138.6,y:-138.6,z:-46.2,lpCount:0},{elem:"Si",x:46.2,y:-46.2,z:138.6,lpCount:0},{elem:"Si",x:46.2,y:-138.6,z:46.2,lpCount:0},{elem:"Si",x:138.6,y:-46.2,z:46.2,lpCount:0},{elem:"Si",x:138.6,y:-138.6,z:138.6,lpCount:0}], 
    [[0,18],[0,19],[0,20],[1,22],[1,23],[1,24],[1,21],[2,27],[2,28],[2,26],[2,25],[3,31],[3,29],[3,30],[4,33],[4,32],[4,34],[4,35],[5,38],[5,37],[5,36],[6,39],[6,40],[6,41],[7,42],[7,43],[7,45],[7,44],[8,22],[8,15],[8,16],[8,25],[9,14],[9,35],[9,17],[9,44],[10,27],[10,15],[10,17],[10,33],[11,42],[11,24],[11,16],[11,14],[12,15],[12,14],[12,23],[12,32],[13,16],[13,28],[13,17],[13,43],[14,5],[15,0],[16,3],[17,6]], null, 
    `<div class="info-section"><div class="info-title">⚗️ 物質性質</div><div class="info-body"><span class="highlight-title">1. 立體結構：</span>屬於<strong>共價網狀固體</strong>。每個矽原子採取 <strong>sp³ 混成軌域</strong>，與鄰近的四個矽原子形成強大的共價鍵，並向三維空間無限延伸，形成連續的<strong>正四面體網狀結構</strong>，鍵角約為 109.5°。<br><span class="highlight-title">2. 物理性質：</span>由於原子間完全以極強的<strong>共價鍵</strong>鍵結，具有極高的熔點 (1414°C) 與硬度。不同於絕緣的金剛石，矽具有特殊的電子能隙結構，屬於重要的<strong>半導體</strong>材料。<br><span class="highlight-title">3. 化學性質：</span>化學性質穩定。在常溫下不與大部分酸鹼反應（極少數如 HF 除外），但在高溫下活性增加，可與氧氣結合形成二氧化矽 (SiO₂)。</div></div><div class="info-section" style="margin-top: 12px; border-top: 1px dashed rgba(255,255,255,0.2); padding-top: 10px;"><div class="info-title">🏭 生活應用</div><div class="info-body"><span class="highlight-title">1. 資訊產業的核心：</span>矽是製造微處理器與各類半導體元件的基礎。透過在網狀結構中加入微量的磷 (P) 或硼 (B)，可調整其導電性，製成 N 型或 P 型半導體。<br><span class="highlight-title">2. 能源轉型 (太陽能)：</span>利用矽的<strong>光電效應</strong>，可將光能轉化為電能。純度達 99.9999% 的多晶矽或單晶矽是製造太陽能電池板的核心材料。<br><span class="highlight-title">3. 地殼中的分佈：</span>雖然矽在自然界中不以單質形式存在，但其化合物（如矽酸鹽、石英）是地殼中含量第二豐富的元素，是構成地球岩石圈的重要基石。</div></div>`, "Fd3m");
addMol("C", "C", "sp³", ["同素異形體", "Allotrope"], "-", "-", "-", [], [], {
    "C|金剛石|鑽石": {pg: "Fd3m",hybrid: "sp³",shape: "正四面體網狀",angle: "109.5°", mp: "3550",bp: "4827",
        atoms: [{elem:"C",x:-82,y:82,z:0,lpCount:0},{elem:"C",x:-82,y:-82,z:0,lpCount:0},{elem:"C",x:82,y:82,z:0,lpCount:0},{elem:"C",x:82,y:-82,z:0,lpCount:0},{elem:"C",x:-82,y:0,z:-82,lpCount:0},{elem:"C",x:-82,y:0,z:82,lpCount:0},{elem:"C",x:82,y:0,z:-82,lpCount:0},{elem:"C",x:82,y:0,z:82,lpCount:0},{elem:"C",x:0,y:0,z:0,lpCount:0},{elem:"C",x:0,y:82,z:-82,lpCount:0},{elem:"C",x:0,y:82,z:82,lpCount:0},{elem:"C",x:0,y:-82,z:-82,lpCount:0},{elem:"C",x:0,y:-82,z:82,lpCount:0},{elem:"C",x:41,y:41,z:-41,lpCount:0},{elem:"C",x:-41,y:41,z:41,lpCount:0},{elem:"C",x:-41,y:-41,z:-41,lpCount:0},{elem:"C",x:41,y:-41,z:41,lpCount:0},{elem:"C",x:-122,y:122,z:41,lpCount:0},{elem:"C",x:-122,y:41,z:-41,lpCount:0},{elem:"C",x:-41,y:122,z:-41,lpCount:0},{elem:"C",x:-122,y:-41,z:41,lpCount:0},{elem:"C",x:-122,y:-122,z:-41,lpCount:0},{elem:"C",x:-41,y:-122,z:41,lpCount:0},{elem:"C",x:41,y:122,z:41,lpCount:0},{elem:"C",x:122,y:122,z:-41,lpCount:0},{elem:"C",x:122,y:41,z:41,lpCount:0},{elem:"C",x:41,y:-122,z:-41,lpCount:0},{elem:"C",x:122,y:-41,z:-41,lpCount:0},{elem:"C",x:122,y:-122,z:41,lpCount:0},{elem:"C",x:-122,y:-41,z:-122,lpCount:0},{elem:"C",x:-41,y:41,z:-122,lpCount:0},{elem:"C",x:-122,y:41,z:122,lpCount:0},{elem:"C",x:-41,y:-41,z:122,lpCount:0},{elem:"C",x:41,y:-41,z:-122,lpCount:0},{elem:"C",x:122,y:41,z:-122,lpCount:0},{elem:"C",x:41,y:41,z:122,lpCount:0},{elem:"C",x:122,y:-41,z:122,lpCount:0},{elem:"C",x:41,y:122,z:-122,lpCount:0},{elem:"C",x:-41,y:122,z:122,lpCount:0},{elem:"C",x:-41,y:-122,z:-122,lpCount:0},{elem:"C",x:41,y:-122,z:122,lpCount:0}],
        bonds: [[0,18],[0,19],[0,14],[0,17],[1,15],[1,22],[1,21],[1,20],[2,23],[2,13],[2,25],[2,24],[3,16],[3,26],[3,27],[3,28],[4,18],[4,15],[4,30],[4,29],[5,32],[5,20],[5,14],[5,31],[6,13],[6,33],[6,34],[6,27],[7,16],[7,36],[7,35],[7,25],[8,14],[8,16],[8,13],[8,15],[9,37],[9,19],[9,30],[9,13],[10,35],[10,14],[10,23],[10,38],[11,33],[11,26],[11,15],[11,39],[12,16],[12,32],[12,40],[12,22]],
        desc: `<div class="info-section"><div class="info-title">⚗️ 物質性質</div><div class="info-body"><span class="highlight-title">1. 立體結構：</span>金剛石是著名的<strong>共價網狀固體</strong>。每個碳原子採取 <strong>sp³ 混成軌域</strong>，與鄰近的四個碳原子以強大的共價鍵結合，形成無限延伸的正四面體網狀結構。<br><span class="highlight-title">2. 物理性質：</span>由於原子間完全以極強的共價鍵連結，金剛石擁有自然界物質中最高的硬度與極高的熔點 (約 3550°C)。此外，它不具備自由電子，因此是良好的<strong>絕緣體</strong>。<br><span class="highlight-title">3. 導熱特性：</span>儘管不導電，但金剛石具備極佳的聲子傳導能力，使其導熱率遠高於一般金屬。</div></div><div class="info-section" style="margin-top: 12px; border-top: 1px dashed rgba(255,255,255,0.2); padding-top: 10px;"><div class="info-title">💎 生活應用</div><div class="info-body"><span class="highlight-title">1. 工業切割：</span>利用其極致硬度，廣泛用於鑽頭、鋸片及玻璃切割工具。<br><span class="highlight-title">2. 珠寶飾品：</span>具備高折射率與色散率，經切割後能展現璀璨光澤。<br><span class="highlight-title">3. 科學研究：</span>用於製造「金剛石壓砧」，在極高壓環境下研究物質特性。</div></div>`},
        "C|石墨|黑鉛": {pg: "Layered",hybrid: "sp²",shape: "層狀網狀結構",angle: "120°",mp: "3550",bp: "4827",
        atoms: [{elem:"C",x:-54,y:99,z:-156,lpCount:0},{elem:"C",x:-54,y:99,z:155,lpCount:0},{elem:"C",x:-111,y:1,z:-156,lpCount:0},{elem:"C",x:-111,y:1,z:155,lpCount:0},{elem:"C",x:-167,y:-97,z:-156,lpCount:0},{elem:"C",x:-167,y:-97,z:155,lpCount:0},{elem:"C",x:59,y:99,z:-156,lpCount:0},{elem:"C",x:59,y:99,z:155,lpCount:0},{elem:"C",x:2,y:1,z:-156,lpCount:0},{elem:"C",x:2,y:1,z:155,lpCount:0},{elem:"C",x:-54,y:-97,z:-156,lpCount:0},{elem:"C",x:-54,y:-97,z:155,lpCount:0},{elem:"C",x:172,y:99,z:-156,lpCount:0},{elem:"C",x:172,y:99,z:155,lpCount:0},{elem:"C",x:115,y:1,z:-156,lpCount:0},{elem:"C",x:115,y:1,z:155,lpCount:0},{elem:"C",x:59,y:-97,z:-156,lpCount:0},{elem:"C",x:59,y:-97,z:155,lpCount:0},{elem:"C",x:-54,y:99,z:-1,lpCount:0},{elem:"C",x:-111,y:1,z:-1,lpCount:0},{elem:"C",x:-167,y:-97,z:-1,lpCount:0},{elem:"C",x:59,y:99,z:-1,lpCount:0},{elem:"C",x:2,y:1,z:-1,lpCount:0},{elem:"C",x:-54,y:-97,z:-1,lpCount:0},{elem:"C",x:172,y:99,z:-1,lpCount:0},{elem:"C",x:115,y:1,z:-1,lpCount:0},{elem:"C",x:59,y:-97,z:-1,lpCount:0},{elem:"C",x:-54,y:34,z:-155,lpCount:0},{elem:"C",x:-111,y:-64,z:-155,lpCount:0},{elem:"C",x:59,y:34,z:-155,lpCount:0},{elem:"C",x:2,y:-64,z:-155,lpCount:0},{elem:"C",x:2,y:67,z:1,lpCount:0},{elem:"C",x:-54,y:-31,z:1,lpCount:0},{elem:"C",x:115,y:67,z:1,lpCount:0},{elem:"C",x:59,y:-31,z:1,lpCount:0},{elem:"C",x:-111,y:132,z:-155,lpCount:0},{elem:"C",x:2,y:132,z:-155,lpCount:0},{elem:"C",x:-111,y:132,z:156,lpCount:0},{elem:"C",x:2,y:132,z:156,lpCount:0},{elem:"C",x:-54,y:34,z:156,lpCount:0},{elem:"C",x:-167,y:34,z:-155,lpCount:0},{elem:"C",x:-167,y:34,z:156,lpCount:0},{elem:"C",x:-111,y:-64,z:156,lpCount:0},{elem:"C",x:-224,y:-64,z:-155,lpCount:0},{elem:"C",x:-167,y:-162,z:-155,lpCount:0},{elem:"C",x:-224,y:-64,z:156,lpCount:0},{elem:"C",x:-167,y:-162,z:156,lpCount:0},{elem:"C",x:115,y:132,z:-155,lpCount:0},{elem:"C",x:115,y:132,z:156,lpCount:0},{elem:"C",x:59,y:34,z:156,lpCount:0},{elem:"C",x:2,y:-64,z:156,lpCount:0},{elem:"C",x:-54,y:-162,z:-155,lpCount:0},{elem:"C",x:-54,y:-162,z:156,lpCount:0},{elem:"C",x:229,y:132,z:-155,lpCount:0},{elem:"C",x:172,y:34,z:-155,lpCount:0},{elem:"C",x:229,y:132,z:156,lpCount:0},{elem:"C",x:172,y:34,z:156,lpCount:0},{elem:"C",x:115,y:-64,z:-155,lpCount:0},{elem:"C",x:115,y:-64,z:156,lpCount:0},{elem:"C",x:59,y:-162,z:-155,lpCount:0},{elem:"C",x:59,y:-162,z:156,lpCount:0},{elem:"C",x:-54,y:165,z:1,lpCount:0},{elem:"C",x:-111,y:67,z:1,lpCount:0},{elem:"C",x:-167,y:-31,z:1,lpCount:0},{elem:"C",x:-224,y:-129,z:1,lpCount:0},{elem:"C",x:-111,y:-129,z:1,lpCount:0},{elem:"C",x:59,y:165,z:1,lpCount:0},{elem:"C",x:2,y:-129,z:1,lpCount:0},{elem:"C",x:172,y:165,z:1,lpCount:0},{elem:"C",x:229,y:67,z:1,lpCount:0},{elem:"C",x:172,y:-31,z:1,lpCount:0},{elem:"C",x:115,y:-129,z:1,lpCount:0}],
        bonds: [[0,36,"double"],[0,35],[0,27],[1,38,"double"],[1,37],[1,39],[2,27,"double"],[2,40],[2,28],[3,41],[3,39,"double"],[3,42],[4,28],[4,43],[4,44],[5,42],[5,45],[5,46],[6,36],[6,47,"double"],[6,29],[7,48,"double"],[7,38],[7,49],[8,27],[8,29,"double"],[8,30],[9,49,"double"],[9,39],[9,50],[10,30],[10,28,"double"],[10,51],[11,50],[11,42,"double"],[11,52],[12,47],[12,53],[12,54,"double"],[13,48],[13,55],[13,56,"double"],[14,54],[14,29],[14,57,"double"],[15,56],[15,49],[15,58,"double"],[16,30,"double"],[16,57],[16,59],[17,50,"double"],[17,58],[17,60],[18,62,"double"],[18,31],[18,61],[19,63,"double"],[19,32],[19,62],[20,64],[20,65,"double"],[20,63],[21,31,"double"],[21,33],[21,66],[22,32,"double"],[22,34],[22,31],[23,65],[23,67,"double"],[23,32],[24,33],[24,69],[24,68],[25,34],[25,70],[25,33,"double"],[26,67],[26,71],[26,34,"double"]],
        desc: `<div class="info-section"><div class="info-title">⚗️ 物質性質</div><div class="info-body"><span class="highlight-title">1. 立體結構：</span>碳原子採 <strong>sp² 混成</strong>，層內成六角蜂巢狀；層間靠微弱<strong>凡得瓦力</strong>結合。<br><span class="highlight-title">2. 導電特性：</span>擁有離域 π 電子，是唯一能導電的非金屬網狀固體。</div></div>`}
}, null, "-", "allotrope");



addMol("SiO2|二氧化矽|石英", "Si", "sp³", ["正四面體網狀結構", "Tetrahedral Network"], "109.5° (Si)", "1713", "2230", 
    [
        {elem:"Si",x:-64,y:98,z:-36,lpCount:0},{elem:"Si",x:-176,y:-97,z:-36,lpCount:0},{elem:"Si",x:161,y:98,z:-36,lpCount:0},{elem:"Si",x:49,y:-97,z:-36,lpCount:0},{elem:"Si",x:-221,y:8,z:46,lpCount:0},{elem:"Si",x:4,y:8,z:46,lpCount:0},{elem:"Si",x:229,y:8,z:46,lpCount:0},{elem:"Si",x:-108,y:-6,z:-119,lpCount:0},{elem:"Si",x:-108,y:-6,z:129,lpCount:0},{elem:"Si",x:117,y:-6,z:-119,lpCount:0},{elem:"Si",x:117,y:-6,z:129,lpCount:0},
        {elem:"O",x:-106,y:44,z:-64,lpCount:2},{elem:"O",x:119,y:44,z:-64,lpCount:2},{elem:"O",x:-21,y:71,z:18,lpCount:2},{elem:"O",x:204,y:71,z:18,lpCount:2},{elem:"O",x:-40,y:-15,z:101,lpCount:2},{elem:"O",x:185,y:-15,z:101,lpCount:2},{elem:"O",x:-153,y:17,z:74,lpCount:2},{elem:"O",x:72,y:17,z:74,lpCount:2},{elem:"O",x:-218,y:-42,z:-9,lpCount:2},{elem:"O",x:7,y:-42,z:-9,lpCount:2},{elem:"O",x:-134,y:-70,z:-91,lpCount:2},{elem:"O",x:91,y:-70,z:-91,lpCount:2},{elem:"O",x:-106,y:152,z:-9,lpCount:2},{elem:"O",x:-21,y:125,z:-91,lpCount:2},{elem:"O",x:-218,y:-151,z:-64,lpCount:2},{elem:"O",x:-134,y:-124,z:18,lpCount:2},{elem:"O",x:119,y:152,z:-9,lpCount:2},{elem:"O",x:204,y:125,z:-91,lpCount:2},{elem:"O",x:7,y:-151,z:-64,lpCount:2},{elem:"O",x:91,y:-124,z:18,lpCount:2},{elem:"O",x:-246,y:71,z:18,lpCount:2},{elem:"O",x:-265,y:-15,z:101,lpCount:2},{elem:"O",x:297,y:17,z:74,lpCount:2},{elem:"O",x:232,y:-42,z:-9,lpCount:2},{elem:"O",x:-153,y:17,z:-174,lpCount:2},{elem:"O",x:-40,y:-15,z:-147,lpCount:2},{elem:"O",x:-106,y:44,z:184,lpCount:2},{elem:"O",x:-134,y:-70,z:156,lpCount:2},{elem:"O",x:72,y:17,z:-174,lpCount:2},{elem:"O",x:185,y:-15,z:-147,lpCount:2},{elem:"O",x:119,y:44,z:184,lpCount:2},{elem:"O",x:91,y:-70,z:156,lpCount:2}],
    [[0,23],[0,11],[0,13],[0,24],[1,19],[1,25],[1,26],[1,21],[2,27],[2,12],[2,14],[2,28],[3,20],[3,29],[3,30],[3,22],[4,17],[4,31],[4,32],[4,19],[5,18],[5,13],[5,15],[5,20],[6,33],[6,14],[6,16],[6,34],[7,36],[7,21],[7,35],[7,11],[8,15],[8,38],[8,17],[8,37],[9,40],[9,22],[9,39],[9,12],[10,16],[10,42],[10,18],[10,41]], 
    null, `<div class="info-section">
        <div class="info-title">⚗️ 物質性質</div>
        <div class="info-body">
            <span class="highlight-title">1. 立體結構：</span>二氧化矽 (SiO₂) 是典型的<strong>共價網狀固體</strong>。中心矽原子採取 <strong>sp³ 混成軌域</strong>，每個矽原子與 4 個氧原子結合，而每個氧原子與 2 個矽原子結合。這種 Si-O-Si 的連續橋接結構向三維空間無限延伸，形成了極其穩固的網狀架構。<br>
            <span class="highlight-title">2. 物理性質：</span>由於原子間完全以高強度的共價鍵連結，石英具有極高的熔點 (1713°C) 與極佳的硬度。純淨的石英晶體透明且無色，屬於優良的<strong>電絕緣體</strong>與光學材料。<br>
            <span class="highlight-title">3. 化學穩定性：</span>化學性質極為穩定，不溶於水，也不與除氫氟酸 (HF) 外的常見酸類反應（HF 可與其反應生成 SiF₄ 氣體，常用於蝕刻玻璃）。
        </div>
    </div>
    <div class="info-section" style="margin-top: 12px; border-top: 1px dashed rgba(255,255,255,0.2); padding-top: 10px;">
        <div class="info-title">🏭 工業應用</div>
        <div class="info-body">
            <span class="highlight-title">1. 玻璃與陶瓷工業：</span>二氧化矽是製造普通玻璃、石英玻璃及陶瓷器皿的最主要原料。透過加入不同的金屬氧化物，可製造出各種功能性玻璃。<br>
            <span class="highlight-title">2. 壓電效應：</span>石英晶體具有獨特的<strong>壓電效應</strong> (Piezoelectric effect)，即受壓時會產生電荷，通電時會產生精確的震盪頻率。這使其成為電子錶、電腦主機板及各類頻率控制器件的核心組件。<br>
            <span class="highlight-title">3. 光學傳輸：</span>高純度的石英玻璃具有極低的光衰減率，是製造<strong>光纖</strong>的主要材料，支撐著現代全球資訊網路的數據傳輸。
        </div>
    </div>`, "Quartz");

addMol("BN", "B", "sp² / sp³", ["同質異形體", "Polymorph"], "-", "2973", "2973", [], [], {
    "BN|氮化硼(立體)": { pg: "F-43m", hybrid: "sp³", shape: "正四面體網狀結構", angle: "109.5°", mp: "2973", bp: "2973", isIonic: true,
    atoms: [{elem:"B",x:-83,y:83,z:-83,lpCount:0},{elem:"B",x:-83,y:83,z:83,lpCount:0},{elem:"B",x:-83,y:-83,z:-83,lpCount:0},{elem:"B",x:-83,y:-83,z:83,lpCount:0},{elem:"B",x:83,y:83,z:-83,lpCount:0},{elem:"B",x:83,y:83,z:83,lpCount:0},{elem:"B",x:83,y:-83,z:-83,lpCount:0},{elem:"B",x:83,y:-83,z:83,lpCount:0},{elem:"B",x:-83,y:0,z:0,lpCount:0},{elem:"B",x:83,y:0,z:0,lpCount:0},{elem:"B",x:0,y:83,z:0,lpCount:0},{elem:"B",x:0,y:-83,z:0,lpCount:0},{elem:"B",x:0,y:0,z:-83,lpCount:0},{elem:"B",x:0,y:0,z:83,lpCount:0},{elem:"N",x:-42,y:42,z:42,lpCount:0},{elem:"N",x:42,y:-42,z:42,lpCount:0},{elem:"N",x:42,y:42,z:-42,lpCount:0},{elem:"N",x:-42,y:-42,z:-42,lpCount:0},{elem:"N",x:-125,y:125,z:-125,lpCount:0},{elem:"N",x:-125,y:42,z:42,lpCount:0},{elem:"N",x:-42,y:125,z:-42,lpCount:0},{elem:"N",x:-42,y:42,z:-125,lpCount:0},{elem:"N",x:-125,y:125,z:42,lpCount:0},{elem:"N",x:-125,y:42,z:125,lpCount:0},{elem:"N",x:-42,y:125,z:125,lpCount:0},{elem:"N",x:-125,y:-42,z:-125,lpCount:0},{elem:"N",x:-125,y:-125,z:-42,lpCount:0},{elem:"N",x:-42,y:-125,z:-125,lpCount:0},{elem:"N",x:-125,y:-42,z:42,lpCount:0},{elem:"N",x:-125,y:-125,z:125,lpCount:0},{elem:"N",x:-42,y:-42,z:125,lpCount:0},{elem:"N",x:-42,y:-125,z:42,lpCount:0},{elem:"N",x:42,y:125,z:-125,lpCount:0},{elem:"N",x:125,y:125,z:-42,lpCount:0},{elem:"N",x:125,y:42,z:-125,lpCount:0},{elem:"N",x:42,y:125,z:42,lpCount:0},{elem:"N",x:42,y:42,z:125,lpCount:0},{elem:"N",x:125,y:125,z:125,lpCount:0},{elem:"N",x:125,y:42,z:42,lpCount:0},{elem:"N",x:42,y:-42,z:-125,lpCount:0},{elem:"N",x:42,y:-125,z:-42,lpCount:0},{elem:"N",x:125,y:-42,z:-42,lpCount:0},{elem:"N",x:125,y:-125,z:-125,lpCount:0},{elem:"N",x:42,y:-125,z:125,lpCount:0},{elem:"N",x:125,y:-42,z:125,lpCount:0},{elem:"N",x:125,y:-125,z:42,lpCount:0}],
    bonds: [[18,0,"coordinate"],[0,19],[0,21],[0,20],[24,1,"coordinate"],[1,23],[1,22],[27,2,"coordinate"],[2,26],[2,25],[30,3,"coordinate"],[3,31],[3,28],[3,29],[33,4,"coordinate"],[4,34],[4,32],[36,5,"coordinate"],[5,38],[5,37],[5,35],[39,6,"coordinate"],[6,40],[6,41],[6,42],[43,7,"coordinate"],[7,45],[7,44],[14,8,"coordinate"],[8,17],[8,19],[8,28],[16,9,"coordinate"],[9,38],[9,15],[9,41],[14,10,"coordinate"],[10,35],[10,16],[10,20],[31,11,"coordinate"],[11,17],[11,15],[11,40],[17,12,"coordinate"],[12,16],[12,39],[12,21],[30,13,"coordinate"],[13,15],[13,36],[13,14],[14,1],[15,7],[16,4],[17,2]],
    desc: `<div class="info-section"><div class="info-title">⚗️ 物質性質</div><div class="info-body"><span class="highlight-title">1. 立體結構：</span>立方氮化硼 (c-BN) 具有與金剛石類似的<strong>閃鋅礦結構</strong>，原子採取 <strong>sp³ 混成軌域</strong>。每個 B 原子與 4 個 N 原子以強共價鍵結合（其中 1/4 為配位鍵），形成無限延伸的網狀固體，其硬度極高，在自然界中僅次於金剛石。<br><span class="highlight-title">2. 物理與化學性質：</span>具有極佳的<strong>熱穩定性</strong>，在 1000°C 以上的高溫空氣中仍不易被氧化，且對鐵族金屬表現出極高的化學惰性，優於金剛石。</div></div><div class="info-section" style="margin-top: 12px; border-top: 1px dashed rgba(255,255,255,0.2); padding-top: 10px;"><div class="info-title">🏭 工業應用</div><div class="info-body"><span class="highlight-title">1. 超硬切削工具：</span>由於其高硬度與耐高溫性，c-BN 是加工硬化鋼與高溫合金最理想的切削刀具材料。<br><span class="highlight-title">2. 半導體封裝：</span>具備優異的熱導率與絕緣性，是高性能電子組件理想的基板材料。</div></div>` },
    "BN|氮化硼(平面層狀)": { 
    pg: "Layered", hybrid: "sp²", shape: "層狀網狀結構", angle: "120°", mp: "2973", bp: "2973", isIonic: true,
    atoms: [{elem:"B",x:-74,y:90,z:-176,lpCount:0},{elem:"B",x:-74,y:90,z:176,lpCount:0},{elem:"B",x:-132,y:-10,z:-176,lpCount:0},{elem:"B",x:-132,y:-10,z:176,lpCount:0},{elem:"B",x:-189,y:-109,z:-176,lpCount:0},{elem:"B",x:-189,y:-109,z:176,lpCount:0},{elem:"B",x:41,y:90,z:-176,lpCount:0},{elem:"B",x:41,y:90,z:176,lpCount:0},{elem:"B",x:-17,y:-10,z:-176,lpCount:0},{elem:"B",x:-17,y:-10,z:176,lpCount:0},{elem:"B",x:-74,y:-109,z:-176,lpCount:0},{elem:"B",x:-74,y:-109,z:176,lpCount:0},{elem:"B",x:156,y:90,z:-176,lpCount:0},{elem:"B",x:156,y:90,z:176,lpCount:0},{elem:"B",x:98,y:-10,z:-176,lpCount:0},{elem:"B",x:98,y:-10,z:176,lpCount:0},{elem:"B",x:41,y:-109,z:-176,lpCount:0},{elem:"B",x:41,y:-109,z:176,lpCount:0},{elem:"B",x:-17,y:123,z:0,lpCount:0},{elem:"B",x:-74,y:24,z:0,lpCount:0},{elem:"B",x:-132,y:-76,z:0,lpCount:0},{elem:"B",x:98,y:123,z:0,lpCount:0},{elem:"B",x:41,y:24,z:0,lpCount:0},{elem:"B",x:-17,y:-76,z:0,lpCount:0},{elem:"B",x:213,y:123,z:0,lpCount:0},{elem:"B",x:156,y:24,z:0,lpCount:0},{elem:"B",x:98,y:-76,z:0,lpCount:0},{elem:"N",x:-74,y:90,z:0,lpCount:0},{elem:"N",x:-132,y:-10,z:0,lpCount:0},{elem:"N",x:-189,y:-109,z:0,lpCount:0},{elem:"N",x:41,y:90,z:0,lpCount:0},{elem:"N",x:-17,y:-10,z:0,lpCount:0},{elem:"N",x:-74,y:-109,z:0,lpCount:0},{elem:"N",x:156,y:90,z:0,lpCount:0},{elem:"N",x:98,y:-10,z:0,lpCount:0},{elem:"N",x:41,y:-109,z:0,lpCount:0},{elem:"N",x:-17,y:123,z:-176,lpCount:0},{elem:"N",x:-17,y:123,z:176,lpCount:0},{elem:"N",x:-74,y:24,z:-176,lpCount:0},{elem:"N",x:-74,y:24,z:176,lpCount:0},{elem:"N",x:-132,y:-76,z:-176,lpCount:0},{elem:"N",x:-132,y:-76,z:176,lpCount:0},{elem:"N",x:98,y:123,z:-176,lpCount:0},{elem:"N",x:98,y:123,z:176,lpCount:0},{elem:"N",x:41,y:24,z:-176,lpCount:0},{elem:"N",x:41,y:24,z:176,lpCount:0},{elem:"N",x:-17,y:-76,z:-176,lpCount:0},{elem:"N",x:-17,y:-76,z:176,lpCount:0},{elem:"N",x:213,y:123,z:-176,lpCount:0},{elem:"N",x:213,y:123,z:176,lpCount:0},{elem:"N",x:156,y:24,z:-176,lpCount:0},{elem:"N",x:156,y:24,z:176,lpCount:0},{elem:"N",x:98,y:-76,z:-176,lpCount:0},{elem:"N",x:98,y:-76,z:176,lpCount:0},{elem:"N",x:-132,y:123,z:-176,lpCount:0},{elem:"N",x:-132,y:123,z:176,lpCount:0},{elem:"N",x:-189,y:24,z:-176,lpCount:0},{elem:"N",x:-189,y:24,z:176,lpCount:0},{elem:"N",x:-247,y:-76,z:-176,lpCount:0},{elem:"N",x:-189,y:-176,z:-176,lpCount:0},{elem:"N",x:-247,y:-76,z:176,lpCount:0},{elem:"N",x:-189,y:-176,z:176,lpCount:0},{elem:"N",x:-74,y:-176,z:-176,lpCount:0},{elem:"N",x:-74,y:-176,z:176,lpCount:0},{elem:"N",x:41,y:-176,z:-176,lpCount:0},{elem:"N",x:41,y:-176,z:176,lpCount:0},{elem:"N",x:-17,y:190,z:0,lpCount:0},{elem:"N",x:98,y:190,z:0,lpCount:0},{elem:"N",x:213,y:190,z:0,lpCount:0},{elem:"N",x:271,y:90,z:0,lpCount:0},{elem:"N",x:213,y:-10,z:0,lpCount:0},{elem:"N",x:156,y:-109,z:0,lpCount:0}],
    bonds: [[38,0,"coordinate"],[36,0,"double"],[0,54,"single"],[39,1,"coordinate"],[37,1,"double"],[1,55,"single"],[40,2,"coordinate"],[38,2,"double"],[2,56,"single"],[41,3,"coordinate"],[39,3,"double"],[3,57,"single"],[59,4,"double"],[4,40,"coordinate"],[4,58,"single"],[61,5,"double"],[41,5,"coordinate"],[5,60,"single"],[44,6,"double"],[36,6,"coordinate"],[6,42,"single"],[45,7,"double"],[43,7,"coordinate"],[7,37,"single"],[46,8,"double"],[38,8,"coordinate"],[8,44,"single"],[47,9,"double"],[39,9,"coordinate"],[9,45,"single"],[62,10,"double"],[40,10,"coordinate"],[10,46,"single"],[63,11,"double"],[41,11,"coordinate"],[11,47,"single"],[48,12,"double"],[50,12,"coordinate"],[12,42,"single"],[49,13,"double"],[51,13,"coordinate"],[13,43,"single"],[50,14,"double"],[52,14,"coordinate"],[14,44,"single"],[51,15,"double"],[53,15,"coordinate"],[15,45,"single"],[46,16,"double"],[64,16,"coordinate"],[16,52,"single"],[47,17,"double"],[65,17,"coordinate"],[17,53,"single"],[66,18,"coordinate"],[18,27,"double"],[18,30,"single"],[27,19,"coordinate"],[19,28,"double"],[19,31,"single"],[28,20,"coordinate"],[20,29,"double"],[20,32,"single"],[67,21,"coordinate"],[21,30,"double"],[21,33,"single"],[30,22,"coordinate"],[22,31,"double"],[22,34,"single"],[31,23,"coordinate"],[23,32,"double"],[23,35,"single"],[68,24,"coordinate"],[24,33,"double"],[24,69,"single"],[33,25,"coordinate"],[25,34,"double"],[25,70,"single"],[34,26,"coordinate"],[26,35,"double"],[26,71,"single"]],
    desc: `<div class="info-section"><div class="info-title">⚗️ 物質性質</div><div class="info-body"><span class="highlight-title">1. 立體結構：</span>六方氮化硼 (h-BN) 被稱為<strong>「白石墨」</strong>。層內原子採 <strong>sp² 混成</strong>成六角網狀，層間靠凡得瓦力結合。與石墨不同，B 與 N 的電負度差異導致電子較為定域化。<br><span class="highlight-title">2. 物理特性：</span>與石墨最大的不同在於它是優良的<strong>電絕緣體</strong>。同時具備極佳的耐高溫性、化學穩定性與潤滑性，且外觀呈白色。</div></div><div class="info-section" style="margin-top: 12px; border-top: 1px dashed rgba(255,255,255,0.2); padding-top: 10px;"><div class="info-title">🏭 生活應用</div><div class="info-body"><span class="highlight-title">1. 高溫潤滑劑：</span>在石墨失效的高溫環境下，h-BN 仍能提供穩定的潤滑效果，常用於航太與鑄造業。<br><span class="highlight-title">2. 化妝品添加：</span>由於其細膩的粉末感與安全性，被廣泛用於粉餅與眼影中以增加延展性。</div></div>` }
}, null, "-", "polymorph");





//碳簇
// Classical fullerene cages. Every vertex has three neighbours. A bond matching illustrates one resonance form.
addMol("C36|碳36|富勒烯", "C", "近似 sp²", "碳籠（12 個五邊形、8 個六邊形）", "隨位置而異", "-", "-", [
    {elem:"C",x:100.5181,y:0,z:-63.5},{elem:"C",x:100.5181,y:0,z:63.5},{elem:"C",x:96.3099,y:-55.6045,z:31.7503},{elem:"C",x:96.3099,y:-55.6045,z:-31.7503},{elem:"C",x:63.0072,y:0,z:-114.2502},
    {elem:"C",x:31.5036,y:54.5658,z:-114.2502},{elem:"C",x:-31.5036,y:54.5658,z:-114.2502},{elem:"C",x:31.5036,y:-54.5658,z:-114.2502},{elem:"C",x:-31.5036,y:-54.5658,z:-114.2502},{elem:"C",x:-63.0072,y:0,z:-114.2502},
    {elem:"C",x:0,y:-111.2091,z:31.7503},{elem:"C",x:0,y:-111.2091,z:-31.7503},{elem:"C",x:50.259,y:-87.0512,z:-63.5},{elem:"C",x:50.259,y:-87.0512,z:63.5},{elem:"C",x:-96.3099,y:55.6045,z:-31.7503},
    {elem:"C",x:-50.259,y:87.0512,z:-63.5},{elem:"C",x:-96.3099,y:55.6045,z:31.7503},{elem:"C",x:-100.5181,y:0,z:-63.5},{elem:"C",x:0,y:111.2091,z:-31.7503},{elem:"C",x:50.259,y:87.0512,z:-63.5},
    {elem:"C",x:0,y:111.2091,z:31.7503},{elem:"C",x:-50.259,y:87.0512,z:63.5},{elem:"C",x:50.259,y:87.0512,z:63.5},{elem:"C",x:96.3099,y:55.6045,z:31.7503},{elem:"C",x:96.3099,y:55.6045,z:-31.7503},
    {elem:"C",x:-31.5036,y:54.5658,z:114.2502},{elem:"C",x:31.5036,y:54.5658,z:114.2502},{elem:"C",x:63.0072,y:0,z:114.2502},{elem:"C",x:-63.0072,y:0,z:114.2502},{elem:"C",x:-96.3099,y:-55.6045,z:-31.7503},
    {elem:"C",x:-96.3099,y:-55.6045,z:31.7503},{elem:"C",x:-100.5181,y:0,z:63.5},{elem:"C",x:-50.259,y:-87.0512,z:-63.5},{elem:"C",x:-50.259,y:-87.0512,z:63.5},{elem:"C",x:-31.5036,y:-54.5658,z:114.2502},
    {elem:"C",x:31.5036,y:-54.5658,z:114.2502}
], [
    [0,4],[0,3,"double"],[0,24],[1,27],[1,2,"double"],[1,23],[2,3],[2,13],[3,12],[4,7],
    [4,5,"double"],[5,6],[5,19],[6,15],[6,9,"double"],[7,12,"double"],[7,8],[8,32,"double"],[8,9],[10,11,"double"],
    [10,33],[10,13],[11,12],[11,32],[13,35,"double"],[14,16],[14,17,"double"],[14,15],[15,18,"double"],[16,21],
    [17,9],[17,29],[18,20],[18,19],[19,24,"double"],[20,21,"double"],[20,22],[21,25],[22,26],[22,23,"double"],
    [23,24],[25,26],[25,28,"double"],[26,27,"double"],[27,35],[28,31],[28,34],[29,30,"double"],[29,32],[30,31],
    [30,33],[31,16,"double"],[33,34,"double"],[34,35]
], null, "此圖呈現一種碳籠排法。單雙鍵為示意，實際電子可跨越多個碳原子分布。", "D6h");

addMol("C40|碳40|富勒烯", "C", "近似 sp²", "碳籠（12 個五邊形、10 個六邊形）", "隨位置而異", "-", "-", [
    {elem:"C",x:53.2503,y:-46.6998,z:-115.2497},{elem:"C",x:0,y:-24.9501,z:-136.4999},{elem:"C",x:-53.2503,y:-46.6998,z:-115.2497},{elem:"C",x:-55.5003,y:-86.2,z:-64.75},{elem:"C",x:0,y:-104.95,z:-34},
    {elem:"C",x:55.5003,y:-86.2,z:-64.75},{elem:"C",x:-124.7501,y:-10.9501,z:-51.2498},{elem:"C",x:-91.2503,y:2.2999,z:-101.7497},{elem:"C",x:-104.5001,y:-66.9504,z:30.25},{elem:"C",x:-104.5001,y:-66.9504,z:-30.25},
    {elem:"C",x:55.5003,y:-86.2,z:64.75},{elem:"C",x:0,y:-104.95,z:34},{elem:"C",x:-55.5003,y:-86.2,z:64.75},{elem:"C",x:0,y:37.5501,z:-129.9998},{elem:"C",x:56.5002,y:55.3002,z:-105.4999},
    {elem:"C",x:57.0001,y:92.0501,z:-53.25},{elem:"C",x:-56.5002,y:55.3002,z:-105.4999},{elem:"C",x:-57.0001,y:92.0501,z:-53.25},{elem:"C",x:0,y:109.5501,z:-30.5},{elem:"C",x:-129.9999,y:26.0501,z:0},
    {elem:"C",x:-92.0003,y:79.0501,z:0},{elem:"C",x:124.7501,y:-10.9501,z:-51.2498},{elem:"C",x:129.9999,y:26.0501,z:0},{elem:"C",x:91.2503,y:2.2999,z:-101.7497},{elem:"C",x:92.0003,y:79.0501,z:0},
    {elem:"C",x:57.0001,y:92.0501,z:53.25},{elem:"C",x:124.7501,y:-10.9501,z:51.2498},{elem:"C",x:91.2503,y:2.2999,z:101.7497},{elem:"C",x:56.5002,y:55.3002,z:105.4999},{elem:"C",x:0,y:109.5501,z:30.5},
    {elem:"C",x:104.5001,y:-66.9504,z:30.25},{elem:"C",x:104.5001,y:-66.9504,z:-30.25},{elem:"C",x:-57.0001,y:92.0501,z:53.25},{elem:"C",x:-56.5002,y:55.3002,z:105.4999},{elem:"C",x:0,y:37.5501,z:129.9998},
    {elem:"C",x:-124.7501,y:-10.9501,z:51.2498},{elem:"C",x:-91.2503,y:2.2999,z:101.7497},{elem:"C",x:53.2503,y:-46.6998,z:115.2497},{elem:"C",x:0,y:-24.9501,z:136.4999},{elem:"C",x:-53.2503,y:-46.6998,z:115.2497}
], [
    [0,1],[0,23,"double"],[0,5],[1,2,"double"],[1,13],[2,7],[2,3],[3,9,"double"],[3,4],[4,5,"double"],
    [4,11],[5,31],[6,7,"double"],[6,9],[6,19],[7,16],[8,9],[8,12,"double"],[8,35],[10,30],
    [10,37],[10,11,"double"],[11,12],[12,39],[13,14,"double"],[13,16],[14,23],[14,15],[15,18],[15,24,"double"],
    [16,17,"double"],[17,18],[17,20],[18,29,"double"],[19,35,"double"],[19,20],[20,32,"double"],[21,23],[21,31],[21,22,"double"],
    [22,24],[24,25],[25,29],[25,28,"double"],[26,22],[26,27,"double"],[26,30],[27,37],[27,28],[28,34],
    [29,32],[30,31,"double"],[32,33],[33,36],[33,34,"double"],[34,38],[35,36],[36,39,"double"],[37,38,"double"],[38,39]
], null, "此圖呈現一種碳籠排法。單雙鍵為示意，實際電子可跨越多個碳原子分布。", "C2v");

addMol("C50|碳50|富勒烯", "C", "近似 sp²", "碳籠（12 個五邊形、15 個六邊形）", "隨位置而異", "-", "-", [
    {elem:"C",x:-132.7199,y:31.5251,z:55.8001},{elem:"C",x:-132.7199,y:-31.5251,z:55.8001},{elem:"C",x:-136.496,y:-61.0569,z:0},{elem:"C",x:-89.0495,y:64.6982,z:89.1001},{elem:"C",x:-89.0495,y:-64.6982,z:89.1001},
    {elem:"C",x:-44.1496,y:-32.0766,z:121.6001},{elem:"C",x:-44.1496,y:32.0766,z:121.6001},{elem:"C",x:-70.9949,y:-116.4823,z:55.8001},{elem:"C",x:-100.2482,y:-110.9478,z:0},{elem:"C",x:-11.0305,y:-135.966,z:55.8001},
    {elem:"C",x:34.0139,y:-104.684,z:89.1001},{elem:"C",x:16.8636,y:-51.901,z:121.6001},{elem:"C",x:15.889,y:-148.683,z:0},{elem:"C",x:-11.0305,y:-135.966,z:-55.8001},{elem:"C",x:-70.9949,y:-116.4823,z:-55.8001},
    {elem:"C",x:-89.0495,y:-64.6982,z:-89.1001},{elem:"C",x:-44.1496,y:-32.0766,z:-121.6001},{elem:"C",x:34.0139,y:-104.684,z:-89.1001},{elem:"C",x:16.8636,y:-51.901,z:-121.6001},{elem:"C",x:-132.7199,y:31.5251,z:-55.8001},
    {elem:"C",x:-89.0495,y:64.6982,z:-89.1001},{elem:"C",x:-132.7199,y:-31.5251,z:-55.8001},{elem:"C",x:-44.1496,y:32.0766,z:-121.6001},{elem:"C",x:16.8636,y:51.901,z:-121.6001},{elem:"C",x:-70.9949,y:116.4823,z:-55.8001},
    {elem:"C",x:-11.0305,y:135.966,z:-55.8001},{elem:"C",x:34.0139,y:104.684,z:-89.1001},{elem:"C",x:110.0712,y:0,z:-89.1001},{elem:"C",x:54.5719,y:0,z:-121.6001},{elem:"C",x:-136.496,y:61.0569,z:0},
    {elem:"C",x:-100.2482,y:110.9478,z:0},{elem:"C",x:15.889,y:148.683,z:0},{elem:"C",x:-11.0305,y:135.966,z:55.8001},{elem:"C",x:-70.9949,y:116.4823,z:55.8001},{elem:"C",x:74.5392,y:129.6264,z:0},
    {elem:"C",x:146.3159,y:30.8342,z:0},{elem:"C",x:125.9027,y:52.5064,z:-55.8001},{elem:"C",x:88.8427,y:103.5152,z:-55.8001},{elem:"C",x:88.8427,y:-103.5152,z:-55.8001},{elem:"C",x:146.3159,y:-30.8342,z:0},
    {elem:"C",x:125.9027,y:-52.5064,z:-55.8001},{elem:"C",x:54.5719,y:0,z:121.6001},{elem:"C",x:110.0712,y:0,z:89.1001},{elem:"C",x:125.9027,y:-52.5064,z:55.8001},{elem:"C",x:88.8427,y:-103.5152,z:55.8001},
    {elem:"C",x:74.5392,y:-129.6264,z:0},{elem:"C",x:88.8427,y:103.5152,z:55.8001},{elem:"C",x:34.0139,y:104.684,z:89.1001},{elem:"C",x:16.8636,y:51.901,z:121.6001},{elem:"C",x:125.9027,y:52.5064,z:55.8001}
], [
    [0,1],[0,29],[0,3,"double"],[1,2,"double"],[1,4],[2,8],[2,21],[3,33],[3,6],[4,7,"double"],
    [4,5],[5,6,"double"],[5,11],[6,48],[7,9],[7,8],[8,14,"double"],[9,12,"double"],[9,10],[10,44],
    [10,11,"double"],[11,41],[12,45],[12,13],[13,14],[13,17,"double"],[14,15],[15,21],[15,16,"double"],[16,22],
    [16,18],[17,38],[17,18],[18,28,"double"],[19,21,"double"],[19,29],[19,20],[20,24,"double"],[20,22],[22,23,"double"],
    [23,26],[23,28],[24,25],[24,30],[25,31,"double"],[25,26],[26,37,"double"],[27,36,"double"],[27,28],[27,40],
    [29,30,"double"],[30,33],[31,32],[32,33,"double"],[32,47],[34,31],[34,37],[34,46,"double"],[35,39],[35,49,"double"],
    [35,36],[36,37],[38,40,"double"],[38,45],[39,40],[39,43,"double"],[41,48],[41,42,"double"],[42,49],[42,43],
    [43,44],[44,45,"double"],[46,49],[46,47],[47,48,"double"]
], null, "此圖呈現一種碳籠排法。單雙鍵為示意，實際電子可跨越多個碳原子分布。", "D5h");

addMol("C60|碳60|富勒烯", "C", "近似 sp²", "碳籠（12 個五邊形、20 個六邊形）", "108°、120°", "可昇華", "-", [
    {elem:"C",x:-32.85,y:-117.5024,z:-104.1205},{elem:"C",x:-53.1524,y:-64.35,z:-136.9705},{elem:"C",x:53.1524,y:-64.35,z:-136.9705},{elem:"C",x:0,y:-31.5,z:-157.2729},{elem:"C",x:32.85,y:-117.5024,z:-104.1205},
    {elem:"C",x:-64.35,y:-136.9705,z:-53.1524},{elem:"C",x:-117.5024,y:-104.1205,z:-32.85},{elem:"C",x:-64.35,y:-136.9705,z:53.1524},{elem:"C",x:-31.5,y:-157.2729,z:0},{elem:"C",x:-117.5024,y:-104.1205,z:32.85},
    {elem:"C",x:-104.1205,y:-32.85,z:-117.5024},{elem:"C",x:-136.9705,y:-53.1524,z:-64.35},{elem:"C",x:-136.9705,y:53.1524,z:-64.35},{elem:"C",x:-104.1205,y:32.85,z:-117.5024},{elem:"C",x:-157.2729,y:0,z:-31.5},
    {elem:"C",x:-32.85,y:-117.5024,z:104.1205},{elem:"C",x:32.85,y:-117.5024,z:104.1205},{elem:"C",x:-53.1524,y:-64.35,z:136.9705},{elem:"C",x:0,y:-31.5,z:157.2729},{elem:"C",x:53.1524,y:-64.35,z:136.9705},
    {elem:"C",x:-117.5024,y:104.1205,z:-32.85},{elem:"C",x:-64.35,y:136.9705,z:-53.1524},{elem:"C",x:-117.5024,y:104.1205,z:32.85},{elem:"C",x:-64.35,y:136.9705,z:53.1524},{elem:"C",x:-31.5,y:157.2729,z:0},
    {elem:"C",x:104.1205,y:-32.85,z:-117.5024},{elem:"C",x:104.1205,y:32.85,z:-117.5024},{elem:"C",x:136.9705,y:-53.1524,z:-64.35},{elem:"C",x:136.9705,y:53.1524,z:-64.35},{elem:"C",x:157.2729,y:0,z:-31.5},
    {elem:"C",x:0,y:31.5,z:-157.2729},{elem:"C",x:-53.1524,y:64.35,z:-136.9705},{elem:"C",x:-32.85,y:117.5024,z:-104.1205},{elem:"C",x:53.1524,y:64.35,z:-136.9705},{elem:"C",x:32.85,y:117.5024,z:-104.1205},
    {elem:"C",x:64.35,y:-136.9705,z:-53.1524},{elem:"C",x:31.5,y:-157.2729,z:0},{elem:"C",x:64.35,y:-136.9705,z:53.1524},{elem:"C",x:117.5024,y:-104.1205,z:-32.85},{elem:"C",x:117.5024,y:-104.1205,z:32.85},
    {elem:"C",x:-136.9705,y:-53.1524,z:64.35},{elem:"C",x:-157.2729,y:0,z:31.5},{elem:"C",x:-104.1205,y:-32.85,z:117.5024},{elem:"C",x:-136.9705,y:53.1524,z:64.35},{elem:"C",x:-104.1205,y:32.85,z:117.5024},
    {elem:"C",x:0,y:31.5,z:157.2729},{elem:"C",x:-32.85,y:117.5024,z:104.1205},{elem:"C",x:-53.1524,y:64.35,z:136.9705},{elem:"C",x:32.85,y:117.5024,z:104.1205},{elem:"C",x:53.1524,y:64.35,z:136.9705},
    {elem:"C",x:31.5,y:157.2729,z:0},{elem:"C",x:117.5024,y:104.1205,z:-32.85},{elem:"C",x:64.35,y:136.9705,z:-53.1524},{elem:"C",x:64.35,y:136.9705,z:53.1524},{elem:"C",x:117.5024,y:104.1205,z:32.85},
    {elem:"C",x:104.1205,y:-32.85,z:117.5024},{elem:"C",x:157.2729,y:0,z:31.5},{elem:"C",x:136.9705,y:-53.1524,z:64.35},{elem:"C",x:104.1205,y:32.85,z:117.5024},{elem:"C",x:136.9705,y:53.1524,z:64.35}
], [
    [0,1],[1,3],[2,3],[0,4],[2,4],[0,5,"double"],[5,6],[5,8],[7,8],[6,9],
    [7,9],[1,10,"double"],[6,11,"double"],[10,11],[10,13],[12,13],[11,14],[12,14],[7,15,"double"],[15,16],
    [15,17],[17,18],[16,19],[18,19],[12,20,"double"],[20,21],[20,22],[22,23],[21,24],[23,24],
    [2,25,"double"],[25,26],[25,27],[26,28],[27,29],[28,29],[3,30,"double"],[13,31,"double"],[30,31],[21,32,"double"],
    [31,32],[26,33,"double"],[30,33],[32,34],[33,34],[4,35,"double"],[8,36,"double"],[35,36],[16,37,"double"],[36,37],
    [27,38,"double"],[35,38],[37,39],[38,39],[9,40,"double"],[14,41,"double"],[40,41],[17,42,"double"],[40,42],[22,43,"double"],
    [41,43],[42,44],[43,44],[18,45,"double"],[23,46,"double"],[44,47,"double"],[45,47],[46,47],[46,48],[45,49],
    [48,49],[24,50,"double"],[28,51,"double"],[34,52,"double"],[50,52],[51,52],[48,53,"double"],[50,53],[51,54],[53,54],
    [19,55,"double"],[29,56,"double"],[39,57,"double"],[55,57],[56,57],[49,58,"double"],[55,58],[54,59,"double"],[56,59],[58,59]
], null, "此圖呈現一種碳籠排法。單雙鍵為示意，實際電子可跨越多個碳原子分布。", "Ih");

addMol("C70|碳70|富勒烯", "C", "近似 sp²", "碳籠（12 個五邊形、25 個六邊形）", "隨位置而異", "可昇華", "-", [
    {elem:"C",x:106.8564,y:0,z:-142.2},{elem:"C",x:123.1626,y:-50.6843,z:-108.0999},{elem:"C",x:53.8079,y:0,z:-177.2001},{elem:"C",x:86.2629,y:-101.4723,z:-108.0999},{elem:"C",x:77.2542,y:-133.5855,z:-54.2},
    {elem:"C",x:108.1155,y:-119.2145,z:0},{elem:"C",x:77.2542,y:-133.5855,z:54.2},{elem:"C",x:33.0204,y:101.6264,z:-142.2},{elem:"C",x:86.2629,y:101.4723,z:-108.0999},{elem:"C",x:16.6275,y:51.1743,z:-177.2001},
    {elem:"C",x:123.1626,y:50.6843,z:-108.0999},{elem:"C",x:150.9202,y:32.1929,z:-54.2},{elem:"C",x:146.7893,y:65.9846,z:0},{elem:"C",x:150.9202,y:32.1929,z:54.2},{elem:"C",x:146.7893,y:-65.9846,z:0},
    {elem:"C",x:150.9202,y:-32.1929,z:-54.2},{elem:"C",x:150.9202,y:-32.1929,z:54.2},{elem:"C",x:-86.4486,y:62.8086,z:-142.2},{elem:"C",x:-69.8491,y:113.3976,z:-108.0999},{elem:"C",x:-43.5315,y:31.6275,z:-177.2001},
    {elem:"C",x:-10.1443,y:132.7969,z:-108.0999},{elem:"C",x:16.0196,y:153.4818,z:-54.2},{elem:"C",x:-17.3947,y:159.9953,z:0},{elem:"C",x:16.0196,y:153.4818,z:54.2},{elem:"C",x:108.1155,y:119.2145,z:0},
    {elem:"C",x:77.2542,y:133.5855,z:-54.2},{elem:"C",x:77.2542,y:133.5855,z:54.2},{elem:"C",x:-86.4486,y:-62.8086,z:-142.2},{elem:"C",x:-129.4321,y:-31.3887,z:-108.0999},{elem:"C",x:-43.5315,y:-31.6275,z:-177.2001},
    {elem:"C",x:-129.4321,y:31.3887,z:-108.0999},{elem:"C",x:-141.0196,y:62.6641,z:-54.2},{elem:"C",x:-157.5398,y:32.8979,z:0},{elem:"C",x:-141.0196,y:62.6641,z:54.2},{elem:"C",x:-79.9702,y:139.6633,z:0},
    {elem:"C",x:-103.1745,y:114.7533,z:-54.2},{elem:"C",x:-103.1745,y:114.7533,z:54.2},{elem:"C",x:33.0204,y:-101.6264,z:-142.2},{elem:"C",x:-10.1443,y:-132.7969,z:-108.0999},{elem:"C",x:16.6275,y:-51.1743,z:-177.2001},
    {elem:"C",x:-69.8491,y:-113.3976,z:-108.0999},{elem:"C",x:-103.1745,y:-114.7533,z:-54.2},{elem:"C",x:-79.9702,y:-139.6633,z:0},{elem:"C",x:-103.1745,y:-114.7533,z:54.2},{elem:"C",x:-157.5398,y:-32.8979,z:0},
    {elem:"C",x:-141.0196,y:-62.6641,z:-54.2},{elem:"C",x:-141.0196,y:-62.6641,z:54.2},{elem:"C",x:-17.3947,y:-159.9953,z:0},{elem:"C",x:16.0196,y:-153.4818,z:-54.2},{elem:"C",x:16.0196,y:-153.4818,z:54.2},
    {elem:"C",x:-86.4486,y:-62.8086,z:142.2},{elem:"C",x:-69.8491,y:-113.3976,z:108.0999},{elem:"C",x:-10.1443,y:-132.7969,z:108.0999},{elem:"C",x:-43.5315,y:-31.6275,z:177.2001},{elem:"C",x:-86.4486,y:62.8086,z:142.2},
    {elem:"C",x:-129.4321,y:31.3887,z:108.0999},{elem:"C",x:-129.4321,y:-31.3887,z:108.0999},{elem:"C",x:-43.5315,y:31.6275,z:177.2001},{elem:"C",x:33.0204,y:101.6264,z:142.2},{elem:"C",x:-10.1443,y:132.7969,z:108.0999},
    {elem:"C",x:-69.8491,y:113.3976,z:108.0999},{elem:"C",x:16.6275,y:51.1743,z:177.2001},{elem:"C",x:106.8564,y:0,z:142.2},{elem:"C",x:123.1626,y:50.6843,z:108.0999},{elem:"C",x:86.2629,y:101.4723,z:108.0999},
    {elem:"C",x:53.8079,y:0,z:177.2001},{elem:"C",x:33.0204,y:-101.6264,z:142.2},{elem:"C",x:86.2629,y:-101.4723,z:108.0999},{elem:"C",x:123.1626,y:-50.6843,z:108.0999},{elem:"C",x:16.6275,y:-51.1743,z:177.2001}
], [
    [0,1,"double"],[0,10],[0,2],[1,3],[1,15],[2,9,"double"],[2,39],[3,4,"double"],[3,37],[4,5],
    [4,48],[5,6,"double"],[5,14],[6,67],[6,49],[7,8,"double"],[7,20],[7,9],[8,10],[8,25],
    [9,19],[10,11,"double"],[11,12],[11,15],[12,13,"double"],[12,24],[13,63],[13,16],[14,15,"double"],[14,16],
    [16,68,"double"],[17,30],[17,18],[17,19,"double"],[18,20,"double"],[18,35],[19,29],[20,21],[21,22,"double"],[21,25],
    [22,23],[22,34],[23,59,"double"],[23,26],[24,25,"double"],[24,26],[26,64,"double"],[27,40],[27,28],[27,29,"double"],
    [28,30,"double"],[28,45],[29,39],[30,31],[31,32,"double"],[31,35],[32,33],[32,44],[33,55,"double"],[33,36],
    [34,36],[34,35,"double"],[36,60,"double"],[37,39,"double"],[37,38],[38,40,"double"],[38,48],[40,41],[41,42,"double"],[41,45],
    [42,43],[42,47],[43,51,"double"],[43,46],[44,45,"double"],[44,46],[46,56,"double"],[47,49],[47,48,"double"],[49,52,"double"],
    [50,51],[50,56],[50,53,"double"],[51,52],[52,66],[53,57],[53,69],[54,60],[54,55],[54,57,"double"],
    [55,56],[57,61],[58,64],[58,59],[58,61,"double"],[59,60],[61,65],[62,68],[62,63,"double"],[62,65],
    [63,64],[65,69,"double"],[66,69],[66,67,"double"],[67,68]
], null, "此圖呈現一種碳籠排法。單雙鍵為示意，實際電子可跨越多個碳原子分布。", "D5h");

addMol("C80|碳80|富勒烯", "C", "近似 sp²", "碳籠（12 個五邊形、30 個六邊形）", "隨位置而異", "-", "-", [
    {elem:"C",x:-128.6295,y:53.8613,z:-117.1504},{elem:"C",x:-110.5787,y:0,z:-145.8587},{elem:"C",x:-54.2153,y:0,z:-174.6729},{elem:"C",x:-128.6295,y:-53.8613,z:-117.1504},{elem:"C",x:-161.8242,y:-53.8255,z:-62.979},
    {elem:"C",x:-179.221,y:0,z:-32.815},{elem:"C",x:-161.8242,y:53.8255,z:-62.979},{elem:"C",x:-90.9739,y:-105.6899,z:-117.1504},{elem:"C",x:-34.1707,y:-105.1665,z:-145.8587},{elem:"C",x:-16.7535,y:-51.5618,z:-174.6729},
    {elem:"C",x:11.4765,y:-138.978,z:-117.1504},{elem:"C",x:-145.2694,y:-105.5444,z:31.0132},{elem:"C",x:-145.2694,y:-105.5444,z:-31.0132},{elem:"C",x:-101.1975,y:-137.271,z:-62.979},{elem:"C",x:-55.3823,y:-170.4493,z:-32.815},
    {elem:"C",x:1.1846,y:-170.537,z:-62.979},{elem:"C",x:-161.8242,y:53.8255,z:62.979},{elem:"C",x:-179.221,y:0,z:32.815},{elem:"C",x:-161.8242,y:-53.8255,z:62.979},{elem:"C",x:72.4046,y:-119.1813,z:-117.1504},
    {elem:"C",x:89.46,y:-64.9965,z:-145.8587},{elem:"C",x:43.8611,y:-31.867,z:-174.6729},{elem:"C",x:135.7224,y:-32.0318,z:-117.1504},{elem:"C",x:55.488,y:-170.7745,z:31.0132},{elem:"C",x:55.488,y:-170.7745,z:-31.0132},
    {elem:"C",x:99.2807,y:-138.6636,z:-62.979},{elem:"C",x:144.9928,y:-105.3434,z:-32.815},{elem:"C",x:162.5564,y:-51.5722,z:-62.979},{elem:"C",x:-101.1975,y:-137.271,z:62.979},{elem:"C",x:-55.3823,y:-170.4493,z:32.815},
    {elem:"C",x:1.1846,y:-170.537,z:62.979},{elem:"C",x:135.7224,y:32.0318,z:-117.1504},{elem:"C",x:89.46,y:64.9965,z:-145.8587},{elem:"C",x:43.8611,y:31.867,z:-174.6729},{elem:"C",x:72.4046,y:119.1813,z:-117.1504},
    {elem:"C",x:179.5629,y:0,z:31.0132},{elem:"C",x:179.5629,y:0,z:-31.0132},{elem:"C",x:162.5564,y:51.5722,z:-62.979},{elem:"C",x:144.9928,y:105.3434,z:-32.815},{elem:"C",x:99.2807,y:138.6636,z:-62.979},
    {elem:"C",x:99.2807,y:-138.6636,z:62.979},{elem:"C",x:144.9928,y:-105.3434,z:32.815},{elem:"C",x:162.5564,y:-51.5722,z:62.979},{elem:"C",x:11.4765,y:138.978,z:-117.1504},{elem:"C",x:-34.1707,y:105.1665,z:-145.8587},
    {elem:"C",x:-16.7535,y:51.5618,z:-174.6729},{elem:"C",x:-90.9739,y:105.6899,z:-117.1504},{elem:"C",x:55.488,y:170.7745,z:31.0132},{elem:"C",x:55.488,y:170.7745,z:-31.0132},{elem:"C",x:1.1846,y:170.537,z:-62.979},
    {elem:"C",x:-55.3823,y:170.4493,z:-32.815},{elem:"C",x:-101.1975,y:137.271,z:-62.979},{elem:"C",x:162.5564,y:51.5722,z:62.979},{elem:"C",x:144.9928,y:105.3434,z:32.815},{elem:"C",x:99.2807,y:138.6636,z:62.979},
    {elem:"C",x:1.1846,y:170.537,z:62.979},{elem:"C",x:-55.3823,y:170.4493,z:32.815},{elem:"C",x:-101.1975,y:137.271,z:62.979},{elem:"C",x:-145.2694,y:105.5444,z:31.0132},{elem:"C",x:-145.2694,y:105.5444,z:-31.0132},
    {elem:"C",x:11.4765,y:138.978,z:117.1504},{elem:"C",x:-16.7535,y:51.5618,z:174.6729},{elem:"C",x:-34.1707,y:105.1665,z:145.8587},{elem:"C",x:-90.9739,y:105.6899,z:117.1504},{elem:"C",x:135.7224,y:32.0318,z:117.1504},
    {elem:"C",x:43.8611,y:31.867,z:174.6729},{elem:"C",x:89.46,y:64.9965,z:145.8587},{elem:"C",x:72.4046,y:119.1813,z:117.1504},{elem:"C",x:72.4046,y:-119.1813,z:117.1504},{elem:"C",x:43.8611,y:-31.867,z:174.6729},
    {elem:"C",x:89.46,y:-64.9965,z:145.8587},{elem:"C",x:135.7224,y:-32.0318,z:117.1504},{elem:"C",x:-90.9739,y:-105.6899,z:117.1504},{elem:"C",x:-16.7535,y:-51.5618,z:174.6729},{elem:"C",x:-34.1707,y:-105.1665,z:145.8587},
    {elem:"C",x:11.4765,y:-138.978,z:117.1504},{elem:"C",x:-128.6295,y:53.8613,z:117.1504},{elem:"C",x:-54.2153,y:0,z:174.6729},{elem:"C",x:-110.5787,y:0,z:145.8587},{elem:"C",x:-128.6295,y:-53.8613,z:117.1504}
], [
    [0,1,"double"],[0,6],[0,46],[1,2],[1,3],[2,45,"double"],[2,9],[3,4,"double"],[3,7],[4,12],
    [4,5],[5,6,"double"],[5,17],[6,59],[7,8,"double"],[7,13],[8,9],[8,10],[9,21,"double"],[10,15,"double"],
    [10,19],[11,12,"double"],[11,18],[11,28],[12,13],[13,14,"double"],[14,15],[14,29],[15,24],[16,58],
    [16,76],[16,17,"double"],[17,18],[18,79,"double"],[19,20,"double"],[19,25],[20,21],[20,22],[21,33],[22,27,"double"],
    [22,31],[23,24,"double"],[23,40],[23,30],[24,25],[25,26,"double"],[26,27],[26,41],[27,36],[28,72,"double"],
    [28,29],[29,30,"double"],[30,75],[31,32],[31,37,"double"],[32,33,"double"],[32,34],[33,45],[34,39,"double"],[34,43],
    [35,36,"double"],[35,42],[35,52],[36,37],[37,38],[38,39],[38,53,"double"],[39,48],[40,68,"double"],[40,41],
    [41,42,"double"],[42,71],[43,44,"double"],[43,49],[44,45],[44,46],[46,51,"double"],[47,48,"double"],[47,55],[47,54],
    [48,49],[49,50,"double"],[50,51],[50,56],[51,59],[52,64,"double"],[52,53],[53,54],[54,67,"double"],[55,60,"double"],
    [55,56],[56,57,"double"],[57,58],[57,63],[58,59,"double"],[60,62],[60,67],[61,62,"double"],[61,65],[61,77],
    [62,63],[63,76,"double"],[64,66],[64,71],[65,66,"double"],[65,69],[66,67],[68,70],[68,75],[69,70],
    [69,73,"double"],[70,71,"double"],[72,74],[72,79],[73,74],[73,77],[74,75,"double"],[76,78],[77,78,"double"],[78,79]
], null, "此圖呈現一種碳籠排法。單雙鍵為示意，實際電子可跨越多個碳原子分布。", "D5h");

addMol("C90|碳90|富勒烯", "C", "近似 sp²", "碳籠（12 個五邊形、35 個六邊形）", "隨位置而異", "-", "-", [
    {elem:"C",x:32.4997,y:23.4886,z:-200.0006},{elem:"C",x:62.7506,y:-31.2622,z:-188.2502},{elem:"C",x:-30.7508,y:124.7409,z:-154.9998},{elem:"C",x:30.7508,y:124.7409,z:-154.9998},{elem:"C",x:62.2515,y:74.489,z:-176.25},
    {elem:"C",x:-61.2493,y:151.9909,z:-107.75},{elem:"C",x:114.251,y:118.4889,z:-102.7501},{elem:"C",x:115.0033,y:69.9906,z:-141.7501},{elem:"C",x:142.2519,y:14.2398,z:-125.5003},{elem:"C",x:114.7511,y:-35.5119,z:-152},
    {elem:"C",x:142.5018,y:114.7401,z:-49.2497},{elem:"C",x:-120.5033,y:145.9896,z:0},{elem:"C",x:-64.5016,y:179.4892,z:0},{elem:"C",x:-32.7497,y:180.9903,z:-57.0001},{elem:"C",x:32.7497,y:180.9903,z:-57.0001},
    {elem:"C",x:61.2493,y:151.9909,z:-107.75},{elem:"C",x:120.5033,y:145.9896,z:0},{elem:"C",x:64.5016,y:179.4892,z:0},{elem:"C",x:170.7516,y:60.7393,z:-30.9996},{elem:"C",x:170.0016,y:7.7388,z:-66.5002},
    {elem:"C",x:169.0016,y:-49.7606,z:-33.9997},{elem:"C",x:141.2531,y:-100.0112,z:-64.9999},{elem:"C",x:114.501,y:-91.5127,z:-122.7499},{elem:"C",x:113.751,y:-146.5132,z:-31.2499},{elem:"C",x:170.7516,y:60.7393,z:30.9996},
    {elem:"C",x:170.0016,y:7.7388,z:66.5002},{elem:"C",x:169.0016,y:-49.7606,z:33.9997},{elem:"C",x:114.501,y:-91.5127,z:122.7499},{elem:"C",x:141.2531,y:-100.0112,z:64.9999},{elem:"C",x:113.751,y:-146.5132,z:31.2499},
    {elem:"C",x:114.251,y:118.4889,z:102.7501},{elem:"C",x:142.5018,y:114.7401,z:49.2497},{elem:"C",x:115.0033,y:69.9906,z:141.7501},{elem:"C",x:142.2519,y:14.2398,z:125.5003},{elem:"C",x:114.7511,y:-35.5119,z:152},
    {elem:"C",x:61.2493,y:151.9909,z:107.75},{elem:"C",x:-61.2493,y:151.9909,z:107.75},{elem:"C",x:32.7497,y:180.9903,z:57.0001},{elem:"C",x:-32.7497,y:180.9903,z:57.0001},{elem:"C",x:62.5004,y:-178.7617,z:-51.2502},
    {elem:"C",x:32.4998,y:-165.5119,z:-105.7504},{elem:"C",x:62.5016,y:-123.0121,z:-142.0004},{elem:"C",x:31.5008,y:-84.7625,z:-181.0001},{elem:"C",x:-31.5008,y:-84.7625,z:-181.0001},{elem:"C",x:31.002,y:-195.5136,z:0},
    {elem:"C",x:-31.002,y:-195.5136,z:0},{elem:"C",x:-62.5004,y:-178.7617,z:-51.2502},{elem:"C",x:-32.4998,y:-165.5119,z:-105.7504},{elem:"C",x:-62.5016,y:-123.0121,z:-142.0004},{elem:"C",x:62.5016,y:-123.0121,z:142.0004},
    {elem:"C",x:32.4998,y:-165.5119,z:105.7504},{elem:"C",x:62.5004,y:-178.7617,z:51.2502},{elem:"C",x:-62.2515,y:74.489,z:-176.25},{elem:"C",x:-32.4997,y:23.4886,z:-200.0006},{elem:"C",x:-62.7506,y:-31.2622,z:-188.2502},
    {elem:"C",x:-114.7511,y:-35.5119,z:-152},{elem:"C",x:-142.2519,y:14.2398,z:-125.5003},{elem:"C",x:-115.0033,y:69.9906,z:-141.7501},{elem:"C",x:-142.5018,y:114.7401,z:-49.2497},{elem:"C",x:-114.251,y:118.4889,z:-102.7501},
    {elem:"C",x:-113.751,y:-146.5132,z:-31.2499},{elem:"C",x:-141.2531,y:-100.0112,z:-64.9999},{elem:"C",x:-114.501,y:-91.5127,z:-122.7499},{elem:"C",x:-169.0016,y:-49.7606,z:-33.9997},{elem:"C",x:-170.0016,y:7.7388,z:-66.5002},
    {elem:"C",x:-170.7516,y:60.7393,z:-30.9996},{elem:"C",x:-113.751,y:-146.5132,z:31.2499},{elem:"C",x:-114.501,y:-91.5127,z:122.7499},{elem:"C",x:-141.2531,y:-100.0112,z:64.9999},{elem:"C",x:-169.0016,y:-49.7606,z:33.9997},
    {elem:"C",x:-170.0016,y:7.7388,z:66.5002},{elem:"C",x:-170.7516,y:60.7393,z:30.9996},{elem:"C",x:31.5008,y:-84.7625,z:181.0001},{elem:"C",x:-31.5008,y:-84.7625,z:181.0001},{elem:"C",x:-62.5016,y:-123.0121,z:142.0004},
    {elem:"C",x:-32.4998,y:-165.5119,z:105.7504},{elem:"C",x:-62.5004,y:-178.7617,z:51.2502},{elem:"C",x:62.2515,y:74.489,z:176.25},{elem:"C",x:32.4997,y:23.4886,z:200.0006},{elem:"C",x:62.7506,y:-31.2622,z:188.2502},
    {elem:"C",x:-62.2515,y:74.489,z:176.25},{elem:"C",x:-30.7508,y:124.7409,z:154.9998},{elem:"C",x:30.7508,y:124.7409,z:154.9998},{elem:"C",x:-62.7506,y:-31.2622,z:188.2502},{elem:"C",x:-32.4997,y:23.4886,z:200.0006},
    {elem:"C",x:-142.5018,y:114.7401,z:49.2497},{elem:"C",x:-114.7511,y:-35.5119,z:152},{elem:"C",x:-142.2519,y:14.2398,z:125.5003},{elem:"C",x:-115.0033,y:69.9906,z:141.7501},{elem:"C",x:-114.251,y:118.4889,z:102.7501}
], [
    [0,4,"double"],[0,1],[0,53],[1,42,"double"],[1,9],[2,3,"double"],[2,5],[2,52],[3,15],[3,4],
    [4,7],[5,59,"double"],[5,13],[6,10,"double"],[6,7],[6,15],[7,8,"double"],[8,9],[8,19],[9,22,"double"],
    [10,16],[10,18],[11,58,"double"],[11,85],[11,12],[12,13,"double"],[12,38],[13,14],[14,15,"double"],[14,17],
    [16,31,"double"],[16,17],[17,37,"double"],[18,24,"double"],[18,19],[19,20,"double"],[20,21],[20,26],[21,23,"double"],[21,22],
    [22,41],[23,29],[23,39],[24,31],[24,25],[25,33,"double"],[25,26],[26,28,"double"],[27,34,"double"],[27,49],
    [27,28],[28,29],[29,51,"double"],[30,31],[30,32,"double"],[30,35],[32,77],[32,33],[33,34],[34,79],
    [35,82,"double"],[35,37],[36,89],[36,81],[36,38,"double"],[37,38],[39,44,"double"],[39,40],[40,41,"double"],[40,47],
    [41,42],[42,43],[43,54,"double"],[43,48],[44,45],[44,51],[45,76],[45,46,"double"],[46,47],[46,60],
    [47,48,"double"],[48,62],[49,72],[49,50,"double"],[50,51],[50,75],[52,57],[52,53,"double"],[53,54],[54,55],
    [55,62,"double"],[55,56],[56,57,"double"],[56,64],[57,59],[58,59],[58,65],[60,66,"double"],[60,61],[61,62],
    [61,63,"double"],[63,64],[63,69],[64,65,"double"],[65,71],[66,68],[66,76],[67,86,"double"],[67,74],[67,68],
    [68,69,"double"],[69,70],[70,71,"double"],[70,87],[71,85],[72,73],[72,79,"double"],[73,83],[73,74,"double"],[74,75],
    [75,76,"double"],[77,82],[77,78,"double"],[78,79],[78,84],[80,88],[80,81,"double"],[80,84],[81,82],[83,84,"double"],
    [83,86],[85,89,"double"],[86,87],[87,88,"double"],[88,89]
], null, "此圖呈現一種碳籠排法。單雙鍵為示意，實際電子可跨越多個碳原子分布。", "C2v");

addMol("C100|碳100|富勒烯", "C", "近似 sp²", "碳籠（12 個五邊形、40 個六邊形）", "隨位置而異", "-", "-", [
    {elem:"C",x:-214.9999,y:57.5193,z:89.0016},{elem:"C",x:-171.9999,y:99.5213,z:102.5014},{elem:"C",x:-240.5,y:55.0192,z:30.9998},{elem:"C",x:-153.4999,y:140.5234,z:60.0019},{elem:"C",x:-95,y:160.0205,z:58.4993},
    {elem:"C",x:85.0002,y:30.0196,z:165.0029},{elem:"C",x:-20.9998,y:57.0193,z:165.003},{elem:"C",x:-50,y:144.0207,z:100.4987},{elem:"C",x:-66.9999,y:96.5187,z:143.0008},{elem:"C",x:-126.9998,y:76.019,z:140.0034},
    {elem:"C",x:41.0002,y:74.019,z:156.003},{elem:"C",x:121.0001,y:125.5209,z:93.5012},{elem:"C",x:81.0001,y:171.5229,z:2.0025},{elem:"C",x:23,y:175.0228,z:22.9997},{elem:"C",x:11.0001,y:154.5205,z:84.5014},
    {elem:"C",x:60.0001,y:124.5209,z:117.501},{elem:"C",x:130.0001,y:152.5206,z:36.502},{elem:"C",x:-232,y:-52.9819,z:34.4998},{elem:"C",x:-204.9999,y:-49.4819,z:91.5015},{elem:"C",x:-248.5,y:0.0199,z:3.0002},
    {elem:"C",x:-196.4999,y:5.52,z:118.0012},{elem:"C",x:-142.9998,y:15.0198,z:149.0033},{elem:"C",x:9.0002,y:-51.9819,z:170.5029},{elem:"C",x:69.0002,y:-30.9796,z:171.0028},{elem:"C",x:-37.9998,y:-7.9799,z:173.0029},
    {elem:"C",x:-97.9998,y:-28.9796,z:160.0031},{elem:"C",x:-108.4998,y:-87.9815,z:132.5035},{elem:"C",x:-161.9998,y:-93.9788,z:97.004},{elem:"C",x:-145.0001,y:-132.4808,z:-76.5014},{elem:"C",x:-195,y:-98.9787,z:-57.9991},
    {elem:"C",x:-206,y:-100.9812,z:4.5001},{elem:"C",x:-163.9999,y:-128.4809,z:44.5021},{elem:"C",x:-60,y:-163.983,z:61.9992},{elem:"C",x:-112.9999,y:-160.483,z:26.0023},{elem:"C",x:-106,y:-163.983,z:-36.9994},
    {elem:"C",x:49.5,y:-168.9828,z:63.9991},{elem:"C",x:-3,y:-178.9828,z:32.9996},{elem:"C",x:-0.9997,y:-110.4811,z:142.5058},{elem:"C",x:-57.9999,y:-126.4784,z:118.0011},{elem:"C",x:51.0002,y:-137.9782,z:118.0035},
    {elem:"C",x:-208.0001,y:-43.4794,z:-90.0012},{elem:"C",x:-234.0001,y:4.5199,z:-58.0016},{elem:"C",x:-109.0002,y:-116.9785,z:-124.0034},{elem:"C",x:-119.0003,y:-63.4792,z:-152.0056},{elem:"C",x:-166.0002,y:-26.9771,z:-134.5032},
    {elem:"C",x:-51.0002,y:-137.9782,z:-118.0035},{elem:"C",x:108.4998,y:-87.9815,z:-132.5035},{elem:"C",x:161.9998,y:-93.9788,z:-97.004},{elem:"C",x:57.9999,y:-126.4784,z:-118.0011},{elem:"C",x:0.9997,y:-110.4811,z:-142.5058},
    {elem:"C",x:-9.0002,y:-51.9819,z:-170.5029},{elem:"C",x:-69.0002,y:-30.9796,z:-171.0028},{elem:"C",x:3,y:-178.9828,z:-32.9996},{elem:"C",x:-49.5,y:-168.9828,z:-63.9991},{elem:"C",x:106,y:-163.983,z:36.9994},
    {elem:"C",x:112.9999,y:-160.483,z:-26.0023},{elem:"C",x:60,y:-163.983,z:-61.9992},{elem:"C",x:163.9999,y:-128.4809,z:-44.5021},{elem:"C",x:-144.5002,y:32.0222,z:-142.5031},{elem:"C",x:-166.0001,y:79.519,z:-108.001},
    {elem:"C",x:-214.0001,y:65.5217,z:-67.5015},{elem:"C",x:-219.5001,y:94.5212,z:-12.5022},{elem:"C",x:-177,y:137.0208,z:2.5001},{elem:"C",x:-85.0002,y:30.0196,z:-165.0029},{elem:"C",x:-41.0002,y:74.019,z:-156.003},
    {elem:"C",x:-60.0001,y:124.5209,z:-117.501},{elem:"C",x:-121.0001,y:125.5209,z:-93.5012},{elem:"C",x:-130.0001,y:152.5206,z:-36.502},{elem:"C",x:50,y:144.0207,z:-100.4987},{elem:"C",x:-11.0001,y:154.5205,z:-84.5014},
    {elem:"C",x:-23,y:175.0228,z:-22.9997},{elem:"C",x:-81.0001,y:171.5229,z:-2.0025},{elem:"C",x:95,y:160.0205,z:-58.4993},{elem:"C",x:66.9999,y:96.5187,z:-143.0008},{elem:"C",x:20.9998,y:57.0193,z:-165.003},
    {elem:"C",x:126.9998,y:76.019,z:-140.0034},{elem:"C",x:97.9998,y:-28.9796,z:-160.0031},{elem:"C",x:37.9998,y:-7.9799,z:-173.0029},{elem:"C",x:142.9998,y:15.0198,z:-149.0033},{elem:"C",x:214.9999,y:57.5193,z:-89.0016},
    {elem:"C",x:171.9999,y:99.5213,z:-102.5014},{elem:"C",x:153.4999,y:140.5234,z:-60.0019},{elem:"C",x:240.5,y:55.0192,z:-30.9998},{elem:"C",x:232,y:-52.9819,z:-34.4998},{elem:"C",x:204.9999,y:-49.4819,z:-91.5015},
    {elem:"C",x:196.4999,y:5.52,z:-118.0012},{elem:"C",x:248.5,y:0.0199,z:-3.0002},{elem:"C",x:145.0001,y:-132.4808,z:76.5014},{elem:"C",x:195,y:-98.9787,z:57.9991},{elem:"C",x:206,y:-100.9812,z:-4.5001},
    {elem:"C",x:166.0002,y:-26.9771,z:134.5032},{elem:"C",x:119.0003,y:-63.4792,z:152.0056},{elem:"C",x:109.0002,y:-116.9785,z:124.0034},{elem:"C",x:234.0001,y:4.5199,z:58.0016},{elem:"C",x:208.0001,y:-43.4794,z:90.0012},
    {elem:"C",x:177,y:137.0208,z:-2.5001},{elem:"C",x:219.5001,y:94.5212,z:12.5022},{elem:"C",x:214.0001,y:65.5217,z:67.5015},{elem:"C",x:166.0001,y:79.519,z:108.001},{elem:"C",x:144.5002,y:32.0222,z:142.5031}
], [
    [0,1,"double"],[0,20],[0,2],[1,3],[1,9],[2,19,"double"],[2,61],[3,4,"double"],[3,62],[4,71],
    [4,7],[5,23,"double"],[5,10],[6,8,"double"],[6,10],[6,24],[7,14,"double"],[7,8],[8,9],[9,21,"double"],
    [10,15,"double"],[11,16,"double"],[11,98],[11,15],[12,13,"double"],[12,16],[12,72],[13,70],[13,14],[14,15],
    [16,95],[17,30,"double"],[17,18],[17,19],[18,20,"double"],[18,27],[19,41],[20,21],[21,25],[22,23],
    [22,24,"double"],[22,37],[23,91],[24,25],[25,26,"double"],[26,27],[26,38],[27,31,"double"],[28,42],[28,34],
    [28,29,"double"],[29,30],[29,40],[30,31],[31,33],[32,33,"double"],[32,36],[32,38],[33,34],[34,53,"double"],
    [35,36,"double"],[35,39],[35,54],[36,52],[37,39],[37,38,"double"],[39,92,"double"],[40,41,"double"],[40,44],[41,60],
    [42,43,"double"],[42,45],[43,44],[43,51],[44,58,"double"],[45,53],[45,49,"double"],[46,47],[46,48,"double"],[46,76],
    [47,84,"double"],[47,57],[48,49],[48,56],[49,50],[50,51,"double"],[50,77],[51,63],[52,53],[52,56,"double"],
    [54,55,"double"],[54,87],[55,57],[55,56],[57,89,"double"],[58,59],[58,63],[59,60,"double"],[59,66],[60,61],
    [61,62,"double"],[62,67],[63,64,"double"],[64,74],[64,65],[65,69,"double"],[65,66],[66,67,"double"],[67,71],[68,72,"double"],
    [68,69],[68,73],[69,70],[70,71,"double"],[72,81],[73,75],[73,74,"double"],[74,77],[75,80,"double"],[75,78],
    [76,78],[76,77,"double"],[78,85,"double"],[79,80],[79,85],[79,82,"double"],[80,81],[81,95,"double"],[82,96],[82,86],
    [83,89],[83,84],[83,86,"double"],[84,85],[86,93],[87,92],[87,88,"double"],[88,89],[88,94],[90,91,"double"],
    [90,94],[91,92],[93,94,"double"],[93,97],[95,96],[96,97,"double"],[97,98],[5,99],[90,99],[98,99,"double"]
], null, "此圖呈現一種碳籠排法。單雙鍵為示意，實際電子可跨越多個碳原子分布。", "C2");





