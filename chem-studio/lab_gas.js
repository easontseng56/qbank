(()=>{
'use strict';
const host=document.createElement('div');
document.body.append(host);
const root=host.attachShadow({mode:'open'});
const icons={lock:'M5 10H19V21H5ZM8 10V7a4 4 0 0 1 8 0v3M12 14v3',free:'M5 10H19V21H5ZM8 10V7a4 4 0 0 1 8 0M12 14v3',pause:'M8 5v14M16 5v14',play:'M6 4L20 12 6 20Z',reset:'M3 4v6h6M3 10a9 9 0 1 1 1 7',close:'M5 5l14 14M19 5L5 19',eye:'M2 12Q12 -2 22 12Q12 26 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0'};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>';
root.innerHTML=`<style>
*{box-sizing:border-box}dialog{background:#000;color:#e4e1dc;color-scheme:dark;width:min(1120px,97vw);max-width:none;max-height:96dvh;border:1px solid #413e39;border-radius:18px;padding:18px 26px;font:16px/1.5 system-ui,"Microsoft JhengHei",sans-serif;font-variant-numeric:tabular-nums;overscroll-behavior:contain}
dialog::backdrop{background:#000c}header,nav,.row,.tools,.locks{display:flex;align-items:center;gap:9px;flex-wrap:wrap}
h1{font-size:23px;margin:0 auto 0 0}button,input,select{color:inherit;background:#101010;border:1px solid #393836;border-radius:8px;font:inherit;padding:6px 10px;min-width:0;max-width:100%}
button,select{cursor:pointer}button.on,:focus-visible{border-color:#ebc58c;color:#ebc58c}button:disabled{opacity:.5;cursor:default}
svg{width:19px;height:19px;vertical-align:-4px;stroke:#e1e1e1;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;fill:none}
nav{border-bottom:1px solid #333;margin:6px 0 14px;justify-content:space-between;flex-wrap:nowrap}
nav button,nav button.on{flex:1;border:none;border-radius:0;background:none;padding:10px 0;border-bottom:2px solid transparent}
nav button.on{border-color:#ebc58c}
.tools{margin:10px 0}.tools b,strong{color:#ebc58c}small,summary,.note{color:#bcb8b0;font-size:.9em}
.stage{display:grid;grid-template-columns:56% 44%;margin:8px 0}canvas{display:block;width:100%;height:clamp(213px,35dvh,365px);touch-action:none}
.locks{gap:6px}.locks button{flex:1;white-space:nowrap}.locks .fixed{background:#080808;color:#aca9a4}.locks .active{border-color:#aa854e}
input[type=number]{width:92px;text-align:center;padding-inline:3px}
.rail{display:flex;align-items:center;gap:8px;margin:6px 0}.rail label{width:72px}.rail input[type=range]{flex:1;appearance:none;background:linear-gradient(to right,#ebc58c var(--p),#393939 var(--p)) center 44%/100% 3px no-repeat,repeating-linear-gradient(90deg,#6a6257 0 1px,transparent 1px 5%) center 81%/98% 5px no-repeat;border:0;padding:0;height:42px;cursor:pointer}
input[type=range]::-webkit-slider-thumb{appearance:none;width:19px;height:19px;border:3px solid #ddbf90;background:#161616;border-radius:50%;box-shadow:0 0 0 3px #000,0 0 11px #e1bc7744}
.rail select{width:72px;padding-inline:3px}.panel{border-top:1px solid #34312d;padding:10px 0}summary{cursor:pointer}.cols{display:grid;grid-template-columns:1fr 1fr;gap:14px}.cols label{display:inline-flex;gap:4px;align-items:center;margin:3px}table{border-collapse:collapse;width:100%;text-align:center}td,th{border-bottom:1px solid #292929;padding:6px 3px}th{color:#d8bd94;font-weight:500}.scroll{overflow:auto}.note{margin:6px 0}#hint{color:#ebc58c}
.stage.zoom{grid-template-columns:1fr}.zoom .off{display:none}.stage.zoom canvas{height:43dvh}.locks button:not(.on){color:#d9d5cc}#scene,#plot{cursor:crosshair} @media(max-width:750px){dialog{width:100vw;height:100dvh;max-height:none;border:none;border-radius:0;padding:12px;font-size:14px}h1{font-size:19px}button,select{padding:7px 6px}nav{gap:3px}nav button{white-space:nowrap;font-size:clamp(12px,3.6vw,14px)}canvas{height:clamp(185px,29dvh,265px)}.row,.tools,.rail{gap:5px}.rail label{width:42px}.rail select{width:68px}input[type=number]{width:66px}.locks button{padding:5px 1px;font-size:13px}.locks svg{width:15px}.cols{gap:4px}.cols label{margin:2px}.stage.other{grid-template-columns:1fr}.other canvas{height:190px}.other #scene{grid-row:1}.stage.zoom{grid-template-columns:1fr}.zoom canvas{height:46dvh}.zoom .off{display:none}}

button{touch-action:manipulation;-webkit-tap-highlight-color:transparent}
button.on:not(nav button){background:#392b19;color:#f1ce98;border-color:#aa804c}
button.on svg{stroke:#efc891}
#prefs{position:absolute;inset:0;z-index:3;background:#000;padding:16px 20px;font-size:16px;overflow:auto}
#prefs header{position:sticky;top:-16px;background:#000;padding:12px 0;z-index:1}
#prefs .tools,#prefs .row,#refs{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}
#prefs details{padding:12px 0;border-top:1px solid #333}
#prefs summary{font-size:17px;color:#ebc58c;margin-bottom:10px}
#prefs label{display:flex;align-items:center;gap:12px;margin:9px 0}
#prefs label input{width:130px}
#prefs input[type=color]{height:36px;padding:3px}
#plots.all{display:grid;grid-template-columns:1fr 1fr;gap:6px}
#plots:not(.all) .mini,#plots.off{display:none}
#plots{min-width:0}
#plots.all canvas{height:clamp(158px,22dvh,225px);cursor:zoom-in}
#plots.all+canvas{height:100%}
.rail label{width:25px;font-size:17px}
.other~#inputs .rail label{width:42px}
#inputs .row:empty{display:none}
#read{font-size:15px}
@media(max-width:750px){

#plots.all canvas{height:132px}

#prefs{padding:10px 14px}
#inputs .row{gap:4px}
#inputs .row input{width:61px}
#inputs .row select{width:70px;padding-inline:2px}
#read{font-size:13px}
header{gap:5px}header h1{font-size:17px}
}

dialog[open]{display:flex;flex-direction:column;height:min(94dvh,930px);overflow:hidden!important;overscroll-behavior:none}
.stage,.stage.other{flex:1;min-height:0;grid-template-columns:57% 43%;grid-template-rows:100%;margin:4px 0}
.stage #plots.all{display:grid;grid-template-columns:1fr;grid-template-rows:repeat(3,minmax(0,1fr));gap:1px}
#plots.all canvas,.stage #scene,.stage #plot,.stage.zoom canvas{height:100%;min-height:0;width:100%}
#plots{min-height:0}#plots.all canvas{cursor:zoom-in}
#plots.off,.stage #plots.off,#plots canvas[hidden],#quick:empty,#results:empty{display:none}
.stage.other #scene{grid-row:auto}
.stage.zoom,.stage.single{grid-template-columns:1fr}
select{text-align:center;text-align-last:center;appearance:none;padding-inline:9px}
.rail select,#inputs .row select{padding-inline:0}
#inputs .rail label{width:24px}
#inputs .rail span{width:54px;text-align:center}
#inputs .group{border-top:1px solid #302d29;padding:4px 0;justify-content:space-between}
#inputs .group output{margin-left:auto}
#inputs .group button{padding:4px}
#results,.analysis #inputs,.analysis #read{overflow:auto;overscroll-behavior:contain;max-height:35%}
.analysis #inputs,.analysis #read{max-height:42%}
#prefs{position:absolute;overscroll-behavior:contain}
#quick{justify-content:center}
#read{text-align:center}
@media(max-width:750px){
dialog[open]{height:100dvh;padding:max(6px,env(safe-area-inset-top)) 10px max(6px,env(safe-area-inset-bottom))}
nav{margin:2px 0 6px}nav button{padding:7px 0}
.tools,.rail{margin:3px 0}
#inputs .rail input[type=range]{height:36px;margin:0}
#inputs .rail input[type=number]{width:69px}
#inputs .rail select{width:58px}
.panel{padding:5px 0}
.stage.other:not(.single){grid-template-columns:100%;grid-template-rows:55% 45%}
.stage.other:not(.single) #scene{grid-row:1}
#read{font-size:12px}
#setup .tools{justify-content:space-between}
#quick button,.group select{font-size:13px;padding:6px}
#setup select{max-width:100%}
}
@media(max-height:730px){dialog[open]{font-size:13px}button,select,input{padding-block:4px}#inputs .rail input[type=range]{height:29px}.rail{margin:1px 0}header h1{font-size:16px}}

dialog[open]{padding-bottom:max(32px,calc(env(safe-area-inset-bottom) + 12px));font-variant-numeric:tabular-nums}
#prefs{padding-bottom:max(44px,calc(env(safe-area-inset-bottom) + 14px))}
#headSelect,.process,.pathkeys{display:flex;gap:6px;align-items:center;justify-content:center}
#headSelect select{background:#111 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%23b5afa4'/%3E%3C/svg%3E") no-repeat right 6px center/9px;padding:6px 20px 6px 8px;color:#ead4ac}
#settings,#close{padding:6px;background:none;border:none}
.meters{display:grid;grid-template-columns:repeat(4,1fr);border-block:1px solid #252525}
.meter{min-width:0;display:grid;grid-template-rows:auto auto auto;border-right:1px solid #252525;position:relative;transition:background .18s}
.meter:last-child{border:0}
.meter.fixed{background:linear-gradient(#000,#231b10)}
.meter:after{content:'';position:absolute;bottom:0;width:100%;height:2px;background:#d7b682;transform:scaleX(0);transition:transform .16s}
.meter.fixed:after{transform:scaleX(1)}
.meter button,.meter input,.meter select{border:0;background:none;border-radius:0;width:100%;padding:2px 0;text-align:center}
.meter button{font-size:14px;color:#cac6be;padding:6px 0}
.meter button svg{width:14px;height:14px;vertical-align:-2px}
.meter.fixed button{color:#edc689}
.meter input[type=number]{appearance:textfield;width:100%;font:500 19px/1.15 system-ui;font-variant-numeric:tabular-nums}
.meter input::-webkit-inner-spin-button{appearance:none}
.meter select{font-size:13px;color:#b8b4ac;padding-bottom:5px}
.meter input:focus{background:#161616}
.process,.pathkeys{margin-top:5px}
.process button,.pathkeys button{padding:4px 10px;font-size:14px}
.process small{color:#d9bd8c}
#read{color:#c6c2ba;line-height:1.4;padding:4px 0;min-height:24px}
#read strong{font-weight:500}
#inputs .rail button{background:none;border:none;min-width:31px;padding:4px 0;font-size:20px;color:#c8c4bd;touch-action:none;user-select:none;-webkit-touch-callout:none}
#inputs .rail button:active{color:#f4ce90}
#inputs .rail button:disabled{opacity:.35}
#inputs .rail .reading{font-size:15px;min-width:87px;text-align:right;color:#e1dbcf}
#inputs .rail{border-top:1px solid #191919;animation:appear .16s ease-out}
#inputs .rail input[type=range]{touch-action:none;transition:filter .16s}
#inputs .rail input:active{filter:brightness(1.32)}
#inputs .rail:has(input:disabled){opacity:.55}
#inputs .rail input[type=range]::-webkit-slider-thumb{background:radial-gradient(#171717 41%,#ad8653 47%,#f3dbb3 66%,#88683e 75%);border:none}
#plots.path.all{grid-template-rows:1.6fr 1fr 1fr}
#plots canvas{animation:appear .19s ease-out}
@keyframes appear{from{opacity:.45;transform:translateY(3px)}}
@media(max-width:750px){
header{gap:2px}header h1{font-size:16px;white-space:nowrap}
#headSelect{gap:4px}#headSelect select{font-size:13px}
#law{max-width:113px}
#setup .meters button{font-size:12px}
.meter input[type=number]{font-size:16px}
nav{margin-bottom:2px}
#inputs .rail{gap:2px}
#inputs .rail label{width:16px}
.other~#inputs .rail label{width:41px}
#inputs .rail .reading{min-width:86px;font-size:14px}
#read{font-size:12px}
}
@media(max-width:360px){header h1{font-size:14px}#headSelect select{font-size:12px}#law{max-width:99px}.meter button svg{display:none}}
@media(max-height:720px){.meter button,.meter select{padding:2px 0}.pathkeys button,.process button{padding:2px 7px}.rail{margin:0}#read{padding:1px 0}}
@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}
@media(max-width:750px){.pathkeys{gap:3px}.pathkeys button{padding:4px 7px;font-size:13px}.meter input:focus{font-size:16px}}
@media(max-width:350px){.pathkeys button{padding-inline:4px}}
@media(max-height:680px){.process button,.pathkeys button{padding-block:2px}.meter button{padding:2px}.meter select{padding:1px}.stage{margin-block:2px}#inputs .rail button{padding-block:1px}#read{font-size:11px}}

/* Pulso controls · tactile edge */
dialog :is(#quick button,#prefs button,#setup button,#results button):not(.meter button):not(:disabled){
 -webkit-tap-highlight-color:transparent;
 box-shadow:inset 0 1px 0 #ffffff1c,inset 0 -1px 0 #0008,0 2px 3px #0005!important;
 background-image:linear-gradient(180deg,#ffffff0e,#ffffff03 52%,#00000018)!important;
 transition:box-shadow .16s ease,border-color .16s ease,color .16s ease,background-color .16s ease;
}
dialog :is(#quick button,#prefs button,#setup button,#results button):not(.meter button):not(:disabled):focus-visible{outline:2px solid #ebc58c!important;outline-offset:1px}
@media(hover:hover) and (pointer:fine){
 dialog :is(#quick button,#prefs button,#setup button,#results button):not(.meter button):not(:disabled):enabled:hover,dialog :is(#quick button,#prefs button,#setup button,#results button):not(.meter button):not(:disabled):not(button):hover{
 border-color:#d6a565!important;
 box-shadow:inset 0 1px 0 #ffffff25,inset 0 0 0 1px #d6a56522,0 3px 7px #0006!important;
 }
 dialog :is(#quick button,#prefs button,#setup button,#results button):not(.meter button):not(:disabled):hover .pulso-icon-wrap{animation:studio-nudge .36s ease-out}
}
dialog :is(#quick button,#prefs button,#setup button,#results button):not(.meter button):not(:disabled):is(:active,[aria-pressed=true],[aria-expanded=true],.on,.active,.selected){
 border-color:#d6a565!important;
 box-shadow:inset 0 0 0 1px #d6a56522,inset 0 2px 5px #0006,0 1px 0 #ffffff0e!important;
}
dialog :is(#quick button,#prefs button,#setup button,#results button):not(.meter button):not(:disabled):active{background-image:linear-gradient(#d6a56522,#d6a56522)!important;transition-duration:60ms}
dialog :is(#quick button,#prefs button,#setup button,#results button):not(.meter button):not(:disabled):is(:active,:focus-visible) .pulso-icon-wrap{animation:studio-nudge .36s ease-out}
@keyframes studio-nudge{0%,100%{transform:none}42%{transform:translateY(-2px) rotate(-7deg)}72%{transform:rotate(4deg)}}
@media(prefers-reduced-motion:reduce){dialog :is(#quick button,#prefs button,#setup button,#results button):not(.meter button):not(:disabled){transition:none}dialog :is(#quick button,#prefs button,#setup button,#results button):not(.meter button):not(:disabled) .pulso-icon-wrap{animation:none!important}}

dialog :is(#quick button,#prefs button,#setup button,#results button):not(.meter button):not(:disabled){background-color:#161616!important;border-color:#414141!important;color:#f5f5f4!important}
dialog :is(#quick button,#prefs button,#setup button,#results button):not(.meter button):not(:disabled):is(.on,[aria-pressed=true],[aria-expanded=true],.selected,.active){
 background-color:#2d2216!important;border-color:#d6a565!important;color:#ebc58c!important}
dialog :is(#quick button,#prefs button,#setup button,#results button):not(.meter button):not(:disabled):active{background-color:#2d2216!important;border-color:#d6a565!important}

dialog nav button[aria-pressed=true],dialog nav button.on{color:#ebc58c!important;border-bottom-color:#d6a565!important}
dialog nav button:active{background:#482518}

.meter.fixed{background:linear-gradient(#111111,#2d2216)}
.meter.fixed:after{background:#d6a565}
.meter.fixed button{color:#ebc58c}
.meter.fixed svg{stroke:#ebc58c}
dialog #headSelect select,dialog #setup select,dialog #settings,dialog #close{
 background-color:#161616;border:1px solid #414141;box-shadow:inset 0 1px #ffffff18,inset 0 -1px #0008,0 2px 4px #0007}
dialog #headSelect select{color:#ede7dd}
dialog #setup .meter select{background:none;border:0;box-shadow:none}
dialog #settings:active,dialog #close:active,dialog select:focus-visible{border-color:#d6a565}
@media(max-width:360px){dialog #settings,dialog #close{padding:4px}dialog #headSelect select{padding-left:4px}}

.mbmode,.mbpick,.waterhead{display:flex;align-items:center;gap:7px;margin:6px 0}
.mbmode button{flex:1}
.mbpick b:first-child{color:#84caff}.mbpick b{color:#ebc58c}
.mbpick small{margin-left:auto;text-align:right}
.waterhead button:first-of-type{margin-left:auto}
.wetrow{display:grid;grid-template-columns:.74fr 1fr 1.15fr .72fr;align-items:center;margin:3px 0;font-variant-numeric:tabular-nums}
.wetrow b{text-align:left}
.wetrow b:before{content:'';display:inline-block;height:7px;width:7px;border-radius:50%;margin-right:6px;background:currentColor}
.wetrow+.wetrow b:before{background:none;border:1px solid currentColor}
.distribution .stage.single #plots{grid-row:1;grid-column:1}
.distribution #read{font-size:14px}
.distribution #inputs .rail label{width:60px}
.distribution .stage #plot{cursor:ew-resize}
@media(max-width:750px){
nav button{font-size:clamp(11px,3.38vw,14px)}
nav button:last-child{flex:1.23}
.distribution #read{font-size:12px}
.distribution td,.distribution th{padding:4px 1px}
.mbpick small{font-size:11px}
.wetrow{font-size:clamp(10px,3.15vw,14px)}
.wet #inputs .rail label{width:50px;white-space:nowrap}.wet .waterhead{font-size:13px;gap:4px}
.wet .stage.other:not(.single){grid-template-rows:57% 43%}
}
dialog #hint{color:#a8d3ef;text-align:center;font-size:clamp(12px,3.3vw,14px);line-height:1.5;text-wrap:balance;letter-spacing:.025em}
dialog #hint:not(:empty),dialog #hint.guidance{padding:3px 0;min-height:1.5em}
dialog #hint.guidance:empty::before{content:'調整滑桿預覽路徑，按「記錄節點」確認';color:#93adc2}
dialog .process small{color:#b1cce0}

dialog header #close{
 box-sizing:border-box!important;display:inline-flex!important;justify-content:center!important;align-items:center!important;
 width:40px!important;height:40px!important;min-width:40px!important;min-height:40px!important;flex:none!important;
 padding:0!important;border-radius:9px!important;border:1px solid #62584c!important;background:#25221e!important;
 color:#f5f1e9!important;box-shadow:none!important;cursor:pointer!important;line-height:1!important
}
dialog header #close .pulso-icon-wrap{display:inline-flex;align-items:center;justify-content:center;margin:0!important;width:22px!important;height:22px!important}dialog header #close svg{width:22px!important;height:22px!important;fill:none;stroke:currentColor;stroke-width:1.8}dialog header #close:is(:hover,:focus-visible){border-color:#d6a565!important;color:#ebc58c!important}
dialog>header{position:sticky;top:0;z-index:5;background:#161616}dialog>header h1{color:#f5f5f4}@media(min-width:769px) and (min-height:501px){
 dialog[open]{width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;border:0;border-radius:0}
 dialog[open]>:not(header):not(#prefs){width:100%;max-width:1260px;margin-inline:auto}}dialog[open]:not(:has(#prefs:not([hidden]))){overflow-y:auto!important}
dialog[open]>header,dialog[open]>nav,dialog[open]>#inputs,dialog[open]>#setup{flex-shrink:0}
dialog[open] .stage{min-height:174px}
dialog[open] .stage:has(.all),dialog[open] .stage.other:not(.single){min-height:280px}
@media(max-height:500px) and (orientation:landscape){
 dialog[open]{height:100dvh;max-height:100dvh;margin:0;width:100%;padding:0 10px 12px}
 dialog[open] .stage.other:not(.single){grid-template-columns:1fr 1fr;grid-template-rows:100%}
 dialog[open] .stage.other:not(.single) #plots{grid-column:2}
}
</style><dialog aria-label="氣體實驗室"><header><h1>氣體實驗室</h1><div id="headSelect"></div><button id="settings" aria-label="設定"><svg viewBox="0 0 24 24"><path d="M3 6h6m4 0h8M3 12h11m4 0h3M3 18h3m4 0h11"/><circle cx="11" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="8" cy="18" r="2"/></svg></button><button id="close" aria-label="關閉">${icon('close')}</button></header><nav></nav>
<div id="setup"></div><div id="hint" role="status"></div>
<div class="stage"><div id="plots"><canvas id="plot" aria-label="關係圖"></canvas><canvas class="mini" id="g1"></canvas><canvas class="mini" id="g2"></canvas></div><canvas id="scene" aria-label="氣體裝置"></canvas></div>
<div id="read"></div><div id="inputs"></div><div id="quick" class="tools"></div><section id="prefs" hidden><header><h1>實驗設定</h1><button id="done">完成</button></header><div id="actions" class="tools"></div><div id="extra"></div></section><div id="results"></div></dialog>`;
const $=id=>root.getElementById(id),dlg=root.querySelector('dialog'),stage=root.querySelector('.stage');
const btn=(id,t,on=false)=>'<button data-act="'+id+'" class="'+(on?'on':'')+'">'+t+'</button>';
const sel=(id,arr,v,label=id)=>'<select aria-label="'+label+'" id="'+id+'">'+arr.map((t,i)=>'<option value="'+i+'" '+(i===v?'selected':'')+'>'+t+'</option>').join('')+'</select>';
const num=(id,v,label)=>'<input aria-label="'+label+'" type="number" step="any" id="'+id+'" value="'+fmt(v)+'">';
const fmt=x=>Number(x.toPrecision(5))+'',clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const names=['P','V','T','n'],cn=['壓力','體積','溫度','莫耳數'],units=[['atm','torr','kPa','bar'],['L','mL'],['K','°C'],['mol','g','粒子數']],masses=[28,32,4,2,44,40,17,36.5,28,16,18],gas=['N₂','O₂','He','H₂','CO₂','Ar','NH₃','HCl','CO','CH₄','H₂O'],colors=['#81ccff','#ff9c78','#cec0ff','#ebc58c'],R=.082057;
const laws=['波以耳定律','查理定律','定容氣體定律','亞佛加厥定律','定容充氣','定壓定容'],pairs=[[1,0],[2,1],[2,0],[3,1],[3,0],[2,3]],ratios=['PV','V/T','P/T','V/n','P/n','nT'];
const rx=[['2H₂ + O₂ → 2H₂O',3,1,10,2,1,2],['N₂ + 3H₂ → 2NH₃',0,3,6,1,3,2],['NH₃ + HCl → NH₄Cl(s)',6,7,-1,1,1,1],['2CO + O₂ → 2CO₂',8,1,4,2,1,2],['CH₄ + 2O₂ → CO₂ + 2H₂O',9,1,4,1,2,1]];
let tab=0,last=0,mode=0,s=[1,300*R,300,1],u=[0,0,0,0],kind=0,chart=0,overview=true,hidden=false,paused=false,refs=[],step=0,zoom=0;
let mix=0,a=0,b=1,na=1,nb=.5,va=12,vb=12,temp=300,phase=0,elapsed=0,run=false,diff=0,length=100,slow=false,water=[25,760,250,0],trace=false,particles=true,showLaw=true;
const factor=i=>[[1,760,101.325,1.01325],[1,1000],[1,1],[1,masses[kind],6.02214076e23]][i][u[i]],offset=i=>i===2&&u[i]===1?273.15:0;
const display=(i,v)=>v*factor(i)-offset(i),unit=i=>units[i][u[i]],val=(i,v=s[i])=>fmt(display(i,v))+' '+unit(i);
const solve=([p,v,t,n],i)=>[n*R*t/v,n*R*t/p,p*v/(R*n),p*v/(R*t)][i];
let historyPV=[],scaleBase=[3,50,500,2],auto=[2,2],edit=true,hole=20,opened=false,dots=[],samples=[],pathOn=false,vacuum=false,rate=1,showCurve=false;
let process=2,dependent=0,legs=[],wide=false,area=true,pulse=0,thermal=0,heatUntil=0;
const cyclic=()=>locks.size===1&&locks.has(3);
const managed=()=>locks.size<2&&!cyclic();
const base=()=>wide?[10,150,1200,5]:[3,50,500,2];
function rangeReset(){scaleBase=base().map((v,i)=>Math.max(v,Math.ceil(s[i]/v)*v))}
function resetPath(){historyPV=[s.slice()];legs=[];rangeReset();overview=true;chart=0}
function segment(a,b,fix){
 return Array.from({length:65},(_,k)=>{
 const t=k/64,v=a.map((x,i)=>x+(b[i]-x)*t);
 if(fix===2)v[0]=solve(v,0);
 return v
 })
}
function work(){
 let pos=0,neg=0;
 legs.forEach((f,k)=>{
 const a=historyPV[k],b=historyPV[k+1],w=f===2?a[0]*a[1]*Math.log(b[1]/a[1]):f===0?a[0]*(b[1]-a[1]):0;
 if(w>0)pos+=w;else neg+=w
 });
 return [pos,neg,pos+neg]
}
const equal=(a,b)=>a.every((v,i)=>Math.abs(v-b[i])<1e-7*Math.max(1,v));
const closed=()=>legs.length>=2&&equal(historyPV[0],historyPV.at(-1));
function commitNode(){
 const a=historyPV.at(-1),start=historyPV[0];
 if(equal(a,s))return;
 if(legs.length&&Math.abs(s[process]-start[process])<1e-8&&s.every((v,i)=>Math.abs(v-start[i])<=.003*start[i]))s=start.slice();
 historyPV.push(s.slice());legs.push(process);pulse=performance.now()
}
let locks=new Set([2,3]),axes={};
const live=()=>pairs[mode],fixed=()=>[...locks],free=()=>[0,1,2,3].filter(i=>!locks.has(i));
function choose(i){
 const avail=free();
 const other=[...live().reverse(),...avail].find(j=>j!==i&&avail.includes(j));
 if(other===undefined)return;
 const m=pairs.findIndex(p=>p.includes(i)&&p.includes(other));
 if(m!==mode){mode=m;refs=[];axes={};chart=0}
}
function partner(i){
 if(cyclic())return [0,1,2].find(j=>j!==process&&i!==j);
 if(managed())return dependent;
 return [...live().reverse(),...free()].find(k=>i!==k&&!locks.has(k))}

const bounds=[[.01,100],[.01,1000],[1,2000],[.001,50]];
function limits(i){
 const j=partner(i);if(j===undefined||i===j)return bounds[i];
 const values=[bounds[j][0],Math.min(scaleBase[j],bounds[j][1])].map(v=>solve(s.map((x,k)=>k===j?v:x),i));
 return [Math.max(bounds[i][0],Math.min(...values)),Math.min(bounds[i][1],scaleBase[i],Math.max(...values))]
}
function disabled(i){return locks.size===4||(!locks.has(i)&&locks.size===3)||cyclic()&&i===process||managed()&&i===dependent}
function set(i,v){
 if(disabled(i))return;
 const j=partner(i),next=s.slice();next[i]=v;next[j]=solve(next,j);
 const invalid=next.some((x,k)=>!(x>=bounds[k][0]-1e-9&&x<=bounds[k][1]+1e-9));
 if(invalid||!locks.has(i)&&next.some((x,k)=>x>scaleBase[k]+1e-7)){
 $('hint').textContent='超出範圍，可在設定切換進階範圍';sync();return}
 if(Math.abs(next[2]-s[2])>.005){thermal=Math.sign(next[2]-s[2]);heatUntil=performance.now()+450}
 s=next;$('hint').textContent='';
 if(locks.has(i)){resetPath();build();return}
 sync()
}
function rail(i,label,v,min,max,unitText){return '<div class="rail"><label for="r'+i+'">'+label+'</label>'+btn('minus'+i,'−')+'<input type="range" id="r'+i+'" min="'+min+'" max="'+max+'" step="any" value="'+v+'">'+btn('plus'+i,'＋')+(tab===0?'<button class="reading" data-act="focus'+i+'"></button>':num('n'+i,v,label)+unitText)+'</div>'}
function sync(){
 if(tab===1&&edit)mixSync();if(tab===0)for(let i=0;i<4;i++){
 const r=$('r'+i),blocked=disabled(i);
 if(r){const [lo,hi]=limits(i);
 r.min=Math.min(lo,s[i]);r.max=Math.max(hi,s[i]);r.value=s[i];r.disabled=blocked;
 r.parentElement.querySelectorAll('button').forEach(b=>b.disabled=blocked);
 r.parentElement.querySelector('.reading').textContent=val(i)}
 $('n'+i).value=fmt(display(i,s[i]));$('n'+i).disabled=blocked;
 }
 root.querySelectorAll('input[type=range]').forEach(r=>r.style.setProperty('--p',100*(r.value-r.min)/(r.max-r.min||1)+'%'));
 read();paint()
}
const table=(head,rows)=>'<div class="scroll"><table><tr>'+head.map(x=>'<th>'+x+'</th>').join('')+'</tr>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</table></div>';
const mu=['mol','L','atm'];
function box(i){const n=i?nb:na,v=i?vb:va;return [n,v,n*R*temp/v]}
function mixSync(){
 for(let i=0;i<2;i++){
 const values=box(i);$('out'+i).textContent=hidden?'—':fmt(values[auto[i]])+' '+mu[auto[i]];
 values.forEach((v,j)=>{const id=i*3+j,r=$('r'+id);if(r){r.max=Math.max(+r.max,v);r.value=v;$('n'+id).value=fmt(v)}})
 }
}
function mixUpdate(id,value){
 const before=[box(0),box(1)],data=before.map(x=>x.slice()),T=id===6?clamp(value,100,2000):temp;
 if(id!==6)data[Math.floor(id/3)][id%3]=clamp(value,id%3===1?.1:0,1000);
 for(let i=0;i<2;i++){
 const [n,v,p]=data[i],j=auto[i];
 data[i][j]=[p*v/(R*T),n*R*T/p,n*R*T/v][j];
 if(!(data[i][1]>0&&data[i][1]<=1e4)){sync();$('hint').textContent='自動計算體積時，壓力與氣體量須大於零';return}
 }
 $('hint').textContent='';[na,va]=data[0];[nb,vb]=data[1];temp=T;$('r6').max=Math.max(1000,T);$('n6').value=$('r6').value=T;sync()
}
function build(){
 const keep=$('extra').querySelector('details[open]')?.className;
 $('hint').textContent='';
 root.querySelector('nav').innerHTML=['氣體定律','混合反應','氣體擴散','排水集氣','波茲曼分布'].map((x,i)=>btn('tab'+i,x,i===tab)).join('');
 root.querySelectorAll('nav button').forEach((b,i)=>b.setAttribute('aria-pressed',tab===i));
 stage.hidden=false;stage.style.display='grid';stage.className='stage '+(tab?'other ':'')+(zoom?'zoom':'');
 $('plots').className=zoom===2?'off':(!tab&&overview?'all':'');$('scene').className=zoom===1?'off':'';
 $('headSelect').innerHTML='';
 let top='',inputs='',actions='',extra='';
 const [x,y]=live();
 if(tab===0){
 if(!free().includes(dependent))dependent=free()[0]??0;
 $('headSelect').innerHTML=(showLaw?sel('law',[...laws,'自由控制','熱力學路徑'],cyclic()?7:locks.size===2?mode:6,'定律'):'')+sel('kind',gas.slice(0,10),kind,'氣體');
 top='<div class="meters">'+names.map((k,i)=>'<div class="meter '+(locks.has(i)?'fixed':'')+'">'+btn('lock'+i,icon(locks.has(i)?'lock':'free')+' '+k+' '+cn[i])+num('n'+i,s[i],cn[i])+sel('u'+i,units[i],u[i],cn[i]+'單位')+'</div>').join('')+'</div>';
 $('plots').classList.toggle('path',cyclic());
 if(cyclic()){
 top+='<div class="process">'+[2,0,1].map(i=>btn('proc'+i,['等壓','等容','等溫'][i],process===i)).join('')+'<small>固定 '+names[process]+'</small></div>';
 inputs='<div class="pathkeys">'+btn('node','記錄節點')+btn('backNode','復原')+btn('clearPath','清除')+(legs.length&&!closed()?btn('returnStart','回起點'):'')+btn('area','面積',area)+'</div>'
 }else if(managed())top+='<div class="process">自動計算 '+sel('dependent',free().map(i=>names[i]),free().indexOf(dependent),'連動量')+'</div>';
 for(const i of locks.size===2?[x,y]:free())inputs+=rail(i,names[i],s[i],0,scaleBase[i],'');
 actions=btn('save','保留曲線')+sel('step',['自動步距','0.01','0.1','1','10'],step,'微調步距');
 extra=btn('wide',wide?'進階範圍':'教學範圍',wide)+'<small> 點選切換量程</small><div id="refs">'+refs.map((r,i)=>btn('ref'+i,'<span style="color:'+colors[i+1]+'">'+(chart===3?gas[r.kind]+' '+fmt(r.s[2])+' K':[0,1,2,3].filter(k=>!live().includes(k)).map(k=>val(k,r.s[k])).join(' · '))+'</span> ×')).join('')+'</div><details><summary>展示設定與綜合計算</summary>'+btn('particles','粒子',particles)+btn('lawName','定律名稱',showLaw)+'<p>指定待求量，輸入其餘三項後套用。</p>'+sel('target',names,y,'待求量')+names.map((k,i)=>'<label>'+k+num('q'+i,s[i],cn[i])+units[i][0]+'</label>').join(' ')+btn('apply','套用')+'</details>';
 }else if(tab===1){
 top='<div class="tools">'+sel('mix',['無反應混合',...rx.map(r=>r[0])],mix,'反應')+(!mix?btn('vac','右側抽真空'):'')+'</div>';
 inputs=edit?[a,b].map((g,i)=>'<div class="group row"><b style="color:'+tint[g]+'">'+(i?'B ':'A ')+(mix?gas[g]:sel('gas'+i,gas.slice(0,10),g,'氣體'))+'</b>'+sel('auto'+i,['自動 n','自動 V','自動 P'],auto[i],'計算量')+'<output id="out'+i+'"></output></div>'+[0,1,2].filter(j=>j!==auto[i]).map(j=>rail(i*3+j,['n','V','P'][j],box(i)[j],[0,.1,0][j],Math.max([5,50,10][j],box(i)[j]),'<span>'+mu[j]+'</span>')).join('')).join('')+rail(6,'T',temp,100,Math.max(1000,temp),'<span>K</span>'):'';
 if(!edit)top=btn('edit','初始條件')+sel('chart',['分壓','莫耳分率','混合前後'],chart,'圖形');
 actions=phase===0?btn('open','開啟活栓'):phase===1&&mix?btn('react','開始反應'):phase===2&&[1,5].includes(mix)?btn('cool','冷卻至 25°C')+btn('dry','忽略水蒸氣'):'';
 extra='<div id="chem"></div><p class="note">以理想氣體、完全反應計算終態。反應後先假設水為氣態，冷卻後才計入冷凝。動畫時間僅供示意。</p>';
 }else if(tab===2){
 top='<div class="tools">'+sel('diff',['通孔擴散','小孔逸散','白煙實驗'],diff,'情境')+(diff===2?'NH₃ + HCl → NH₄Cl(s)':sel('gas0',gas.slice(0,10),a,'左側')+sel('gas1',diff?gas.slice(0,10):[...gas.slice(0,10),'真空'],vacuum&&!diff?10:b,'右側'))+'</div>';
 inputs=!diff?rail(0,'T',temp,100,900,'K')+rail(1,'孔徑',hole,5,70,'%')+rail(2,'速度',rate,.1,3,'×'):diff===2?rail(0,'管長',length,20,200,'cm'):rail(0,'溫度',temp,100,900,'K');
 actions=diff?btn('start',run?'重新開始':['','開啟小孔','開始擴散'][diff])+btn('slow','慢速',slow):btn('gate',opened?'關閉通孔':'開啟通孔',opened)+btn('trace','追蹤粒子',trace)+btn('path','軌跡',pathOn)+btn('curve','濃度圖',showCurve);
 extra='<p class="note">'+['孔徑以隔板高度百分比表示。曲線為左右兩側 A 來源粒子占比，採示意模型。','同溫、同體積、相同微孔向真空逸散。曲線為剩餘比例。','白環位置以格雷姆定律近似，實際位置受濃度及環境影響。'][diff]+' 時間為相對值。</p>';
 }else if(tab===3){
 top='<div class="waterhead">排水集氣 '+sel('kind',gas.slice(0,10),kind,'氣體')+btn('dryDots','乾氣',dryDots)+btn('wetDots','水蒸氣',wetDots)+'</div>';
 inputs=['水溫','大氣壓','體積','水位差'].map((k,i)=>rail(i,k,water[i],[0,400,10,-40][i],[80,850,500,40][i],['°C','torr','mL','cm'][i])).join('');
 actions=btn('level','內外等高');extra='<small>水位差＝筒內水位 − 筒外水位。各讀值為獨立採樣條件，假設氣體不溶於水且水蒸氣飽和。每個亮點約代表 1/6 mmol；未滿一點的部分以亮度示意。粒徑依相對尺寸示意。</small>';
 }else{
 top='<div class="mbmode">'+['比較溫度','比較氣體','單一氣體'].map((k,i)=>btn('mbmode'+i,k,mb.mode===i)).join('')+'</div><div class="mbpick"><b>A</b>'+sel('ma',gas.slice(0,10),mb.a,'氣體 A')+(mb.mode===1?'<b>B</b>'+sel('mb',gas.slice(0,10),mb.b,'氣體 B'):'')+'<small>麥克斯威－波茲曼速率分布</small></div>';
 inputs=rail(0,mb.mode?'溫度':'A 溫度',mb.t,100,1000,'K')+(!mb.mode?rail(1,'B 溫度',mb.u,100,1000,'K'):'')+rail(2,'門檻',mb.v,0,domain(),'m/s');
 actions=btn('shade','標示面積',mb.shade)+btn('peaks','峰值線',mb.peaks)+btn('reset','重設');
 extra='<p>比較同種氣體升溫後的曲線，或同溫下不同氣體的速率。橫軸是速率，曲線下面積代表分子比例，每條曲線總面積均為 1。</p><p>最概然速率對應峰頂。平均速率與方均根速率通常更大。同溫下各氣體平均平移動能相同。</p><p>拖動圖上的豎線或門檻滑桿，陰影表示速率達到門檻的比例。表中包含圖外尾端。</p>'
 }
 $('setup').innerHTML=top;$('inputs').innerHTML=inputs;$('extra').innerHTML=extra+(tab===4?"":swatches());
 $('actions').innerHTML=actions+(tab===4?'':btn('pause',icon(paused?'play':'pause')+(paused?' 繼續':' 暫停'))+btn('reset',icon('reset')+' 重設')+btn('zoom',['放大圖形','放大裝置','還原'][zoom]));
 $('quick').innerHTML='';$('results').innerHTML='';
 if(tab===1||tab===2)$('actions').querySelector('[data-act=zoom]').remove();if(tab!==0){$('quick').append(...$('actions').childNodes);if($('chem'))$('results').append($('chem'))}
 $('extra').querySelectorAll('details').forEach(d=>d.open=true);
 dlg.classList.toggle('distribution',tab===4);$('hint').classList.toggle('guidance',tab===0&&cyclic());
 dlg.classList.toggle('wet',tab===3);
 if(tab===4){stage.classList.add('single');$('scene').className='off'}
 if(tab===1||tab===2){
 const single=tab===1?edit:!diff&&!showCurve;
 stage.classList.toggle('single',single);$('plots').classList.toggle('off',single);
 }
 if(tab===0)root.querySelectorAll('.meters button').forEach((el,i)=>el.setAttribute('aria-pressed',String(locks.has(i))));
 if(keep!==undefined){const d=$('extra').querySelector(keep?'details.panel':'details:not(.panel)');if(d)d.open=true}
 if($('target'))$('q'+y).disabled=true;
 sync()
}
const palette=['#82ccff','#ffab87','#c1a3ff','#f6d378','#ff93be','#91e8ce'];
let tint=gas.map((_,i)=>palette[[0,1,2,3,4,5,5,4,2,0,5][i]]);
try{let v=JSON.parse(localStorage.gasTint);if(v.length===gas.length&&v.every(x=>/^#[0-9a-f]{6}$/i.test(x)))tint=v}catch{}
function swatches(){
 const list=tab===3?[kind,10]:tab===1||tab===2?[a,b,...(tab===1&&mix?[rx[mix-1][3],...(mix===5?[10]:[])]:[])]:[kind];
 return '<details class="panel"><summary>粒子色彩　'+[...new Set(list)].filter(i=>i>=0).map(i=>'<span style="color:'+tint[i]+'">'+gas[i]+'</span>').join('　')+'</summary>'+[...new Set(list)].filter(i=>i>=0).map(i=>'<div class="row">'+gas[i]+palette.map((c,k)=>btn('color'+i+'-'+k,'<span aria-label="色票 '+(k+1)+'" style="display:block;width:15px;height:15px;border-radius:50%;background:'+c+';box-shadow:0 0 7px '+c+'70"></span>',tint[i]===c)).join('')+'<input type="color" aria-label="自訂'+gas[i]+'" id="tint'+i+'" value="'+tint[i]+'"></div>').join('')+btn('defaults','恢復配色')+'</details>'
}
const ratio=(v=s)=>[v[0]*v[1],v[1]/v[2],v[0]/v[2],v[1]/v[3],v[0]/v[3],v[3]*v[2]][mode];
function mixture(){
 let ids=[a,b],q=[na,nb],extent=0,solid=0,T=phase>=3?298.15:temp;
 if(mix&&phase>=2){
 const [,,,id,h,k,z]=rx[mix-1];extent=Math.min(na/h,nb/k);q=[Math.max(0,na-h*extent),Math.max(0,nb-k*extent)];
 if(id<0)solid=extent;else{ids.push(id);q.push(z*extent)}
 if(mix===5){ids.push(10);q.push(2*extent)}
 if(phase>=3)q[q.length-1]=phase===4?0:Math.min(q.at(-1),23.76/760*(va+vb)/(R*T))
 }
 const total=q.reduce((u,v)=>u+v,0),p=q.map(n=>n*R*T/(va+vb)),sum=total*R*T/(va+vb),mass=q.reduce((u,v,i)=>u+v*masses[ids[i]],0);
 return {ids,q,p,total,sum,mass,solid,T}
}

function read(){
 let t=tab,out='',detail='';if(t===4){mbRead();return}
 if(t===0){
 const [x,y]=live();
out=locks.size>=3?'已無自由度，請解鎖':managed()?'PV = nRT　·　連動 '+names[dependent]:'<strong>'+ratios[mode]+' = '+fmt(ratio())+'</strong>';
 if(cyclic()){
 const [pos,neg,w]=work();
 out='節點 '+historyPV.length+'　氣體做功 '+fmt(w*101.325)+' J'+(closed()?' · 已閉合':equal(s,historyPV.at(-1))?'':' · 虛線預覽');
 }
 }else if(t===1){
 const {ids,q,p,total,sum,mass,solid,T}=mixture();
 out=phase?'總壓 <strong>'+fmt(sum)+' atm</strong>　'+fmt(total)+' mol　'+fmt(T)+' K　'+fmt(va+vb)+' L':'A　'+fmt(na*R*temp/va)+' atm　　B　'+fmt(nb*R*temp/vb)+' atm';
 detail='Pᵢ = nᵢRT/(Vₐ + Vᵦ)　｜　P總 = ΣPᵢ<br>'+(phase?'氣體密度 '+fmt(mass/(va+vb))+' g/L　平均莫耳質量 '+(total?fmt(mass/total)+' g/mol':'無氣體'):'開啟活栓後計算分壓');
 if(phase)detail+=table(['氣體','初始 mol','變化 mol','終態 mol','分壓 atm','占比'],ids.map((id,i)=>[gas[id],fmt([na,nb][i]||0),fmt(q[i]-([na,nb][i]||0)),fmt(q[i]),fmt(p[i]),total?fmt(q[i]/total*100)+'%':'—']));
 if(solid)detail+=' NH₄Cl(s) '+fmt(solid)+' mol';
 if(mix&&phase>=2){let r=rx[mix-1],d=na/r[4]-nb/r[5];detail+='<br>'+ (Math.abs(d)<1e-9?'恰好完全反應':'限量試劑 '+gas[d<0?a:b])+'　反應進度 = min('+fmt(na)+'/'+r[4]+', '+fmt(nb)+'/'+r[5]+') mol'}
 if($('chem'))$('chem').innerHTML=hidden||edit?'':detail;
 }else if(t===2){
 const k=Math.sqrt(masses[b]/masses[a]);
 out=diff===0?'孔徑為隔板高度比例　·　雙向穿孔':'速率比 A/B = '+fmt(k)+(diff===2?'　白環距 NH₃ 端 '+fmt(length*k/(1+k))+' cm':'');
 }else{
 const {p,d,n,m}=wetState();
 const row=(name,c,pressure,amount)=>'<div class="wetrow"><b style="color:'+c+'">'+name+'</b><span>'+pressure.toFixed(2)+' torr</span><span>'+amount.toFixed(3)+' mmol</span><span>'+(100*pressure/(p+d)).toFixed(1)+'%</span></div>';
 out=row(gas[kind],tint[kind],d,n)+row('H₂O(g)',steamColor(),p,m)
 }
 $('read').innerHTML=out
}
const vapor=t=>10**(8.07131-1730.63/(233.426+t));
let dryDots=true,wetDots=true;
function wetState(){
 const [t,atm,v,h]=water,p=vapor(t),d=atm-h/1.36-p,f=v/(760*R*(t+273.15));
 return {p,d,n:d*f,m:p*f}
}
function steamColor(){return tint[10]===tint[kind]?'#f3c07f':tint[10]}
const sizeFactor=id=>.25+.75*[3.64,3.46,2.6,2.89,3.3,3.4,2.6,3.3,3.76,3.8,2.65][id]/3.64;
const fresh=()=>({mode:0,a:0,b:2,t:300,u:600,v:600,shade:true,peaks:true});
let mb=fresh(),mbScale;
function speeds(id,T){
 const peak=Math.sqrt(2*8314.462618*T/masses[id]);
 return {peak,mean:peak*2/Math.sqrt(Math.PI),rms:peak*Math.sqrt(1.5),density:v=>4/Math.sqrt(Math.PI)*(v/peak)**2*Math.exp(-((v/peak)**2))/peak}
}
function curvesMB(){
 return [[mb.a,mb.t],...(mb.mode===2?[]:[[mb.mode?mb.b:mb.a,mb.mode?mb.t:mb.u]])].map(([id,T],k)=>({...speeds(id,T),id,T,col:k?'#ffa36e':'#84caff',key:k?'B':'A'}))
}
function domain(){return Math.ceil(2.55*Math.max(...curvesMB().map(c=>speeds(c.id,1000).peak))/400)*400}
function tail(c){
 const x=mb.v/c.peak;if(!x)return 1;if(x>8)return 0;
 const h=(9-x)/256;let total=0;
 for(let i=0;i<=256;i++){
 const u=x+i*h;total+=(i===0||i===256?1:i%2?4:2)*u*u*Math.exp(-u*u)
 }
 return Math.min(1,4*h*total/(3*Math.sqrt(Math.PI)))
}
function mbRead(){
 $('read').innerHTML=table(['速率 m/s','最概然','平均','方均根','≥ '+mb.v],curvesMB().map(c=>{
 const pct=tail(c)*100;
 return ['<b style="color:'+c.col+'">'+c.key+' · '+c.T+' K</b>',...[c.peak,c.mean,c.rms].map(Math.round),pct<.05?'＜0.05%':pct.toFixed(1)+'%']
 }))
}
function plotMB(){
 const o=canvas('plot');if(!o)return;
 const {w,h,ctx,line,label}=o,cs=curvesMB(),L=40,B=h-31,W=w-L-15,H=B-35,hi=domain(),max=Math.max(...cs.map(c=>{const q=speeds(c.id,100);return q.density(q.peak)}))*1.08;
 mbScale={L,W,hi};const X=v=>L+v*W/hi,Y=p=>B-H*p/max;
 label('速率密度  (10⁻³ s/m)',L,14,'#c3beb6','left');label('速率  m/s',w-6,14,'#c3beb6','right');
 for(let k=0;k<=4;k++){
 const x=X(k*hi/4),y=Y(k*max/4);
 line(L,y,L+W,y,'#282828');line(x,B,x,B-H,'#1e1e1e');
 label(String(+(k*max*250).toFixed(2)),L-5,y+4,'#aaa','right');label(String(k*hi/4),x,B+18,'#aaa',k===4?'right':'center')
 }
 cs.forEach((c,k)=>{
 function path(start){
 ctx.beginPath();ctx.moveTo(X(start),Y(c.density(start)));
 for(let i=1;i<=W;i++){const v=start+(hi-start)*i/W;ctx.lineTo(X(v),Y(c.density(v)))}
 }
 if(mb.shade){path(mb.v);ctx.lineTo(L+W,B);ctx.lineTo(X(mb.v),B);ctx.closePath();ctx.fillStyle=c.col+'36';ctx.fill()}
 path(0);ctx.strokeStyle=c.col;ctx.lineWidth=2;ctx.setLineDash(k?[6,3]:[]);ctx.stroke();ctx.setLineDash([]);
 const x=X(c.peak),y=Y(c.density(c.peak));
 if(mb.peaks){ctx.setLineDash([3,4]);line(x,B,x,y,c.col+'99');ctx.setLineDash([])}
 label(c.key+' '+gas[c.id],x+(k?6:-6),y-6,c.col,k?'left':'right')
 });
 const x=X(mb.v);line(x,B,x,B-H,'#ebc58c',1.5);ctx.fillStyle='#ebc58c';ctx.beginPath();ctx.arc(x,B,5,0,7);ctx.fill()
}
let savedOverflow='';dlg.addEventListener('close',()=>{document.documentElement.style.overflow=savedOverflow;if(!$('prefs').hidden)prefs(false)});
let time=0,prev=0,axis=null,geometry=null;
function canvas(id){
 const c=$(id),w=c.clientWidth,h=c.clientHeight,d=Math.min(devicePixelRatio,2);
 if(!w||!h)return;
 if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}
 const ctx=c.getContext('2d');ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);
 function line(x,y,X,Y,color='#474747',width=1){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke()}
 function label(t,x,y,color='#d6d3cf',align='center'){ctx.fillStyle=color;ctx.font=(w<260?11:13)+'px system-ui';ctx.textAlign=align;ctx.fillText(t,x,y)}
 return {ctx,w,h,line,label}
}
function scale(v,base){return base*2**Math.ceil(Math.log2(Math.max(.000000001,v*1.02/base)))}
function graph(){
 if(tab===4)return plotMB();
 if(tab)return drawGraph('plot',chart);
 axis=null;
 for(let k=0;k<3;k++){
 const id=['plot','g1','g2'][k],c=$(id);
 c.hidden=!overview&&k!==0;
 if(c.hidden)continue;
 const obj=canvas(id);if(!obj)continue;
 const {ctx,w,h,label,line}=obj,n=overview?k:chart;
 let [i,j]=live(),trajectory=locks.size<2;
 if(trajectory){
 const f=free(),pairsPV=[[1,0],[2,0],[2,1],[3,0],[3,1],[2,3]].filter(p=>p.every(v=>f.includes(v)));
 [i,j]=pairsPV[n]
 }
 const second=!trajectory&&n===1,inv=second&&[0,5].includes(mode),deg=second&&[1,2].includes(mode),count=second&&[3,4].includes(mode),constant=!trajectory&&n===2;
 const Xv=v=>inv?1/v:deg?v-273.15:count?v*6.022:v;
 const Yv=v=>constant?ratio(v):v[j];
 const states=trajectory?(cyclic()?historyPV:[]):refs.map(r=>r.s);
 const low=deg?-273.15:0;
 let high=inv?scaleBase[j]/ratio(s):Xv(scaleBase[i]),top=constant?2*Yv(s):scaleBase[j];
 if(!trajectory&&!constant&&!inv&&![0,5].includes(mode)){
 const slope=s[j]/s[i];top=Math.ceil(10*scaleBase[i]*slope-1e-9)/10
 }
 for(const v of states){high=Math.max(high,Xv(v[i]));top=Math.max(top,Yv(v))}
 const L=38,W=w-L-14,H=h-36,B=h-19,X=v=>L+W*(v-low)/(high-low),Y=v=>B-H*v/top;
 if(H<10)continue;
 const tick=v=>Math.abs(v)<1e-10?'0':Math.abs(v)<.01?String(+v.toFixed(4)):String(+v.toPrecision(3));
 label(constant?ratios[mode]:names[j]+' ('+units[j][0]+')',L,12,'#dfdcd6','left');
 label(inv?'1/'+names[i]+' (1/'+units[i][0]+')':deg?'t (°C)':count?'N (10²³)':names[i]+' ('+units[i][0]+')',w-6,12,'#dfdcd6','right');
 const xt=deg?[-273.15,0,high]:i===2&&!inv&&high===500?[0,100,200,300,400,500]:[0,high/2,high];
 const yt=top===3?[0,1,2,3]:[0,top/2,top];
 xt.forEach((x,z)=>{
 line(X(x),B,X(x),B-H,deg&&x===0?'#d6d4ce':'#292929',deg&&x===0?1.2:1);
 if(xt.length<5||W>195||z===0||z===3||z===5)label(tick(x),X(x),B+15,deg&&x===0?'#dedcd5':'#aaa',z===xt.length-1?'right':'center')
 });
 yt.forEach(y=>{line(L,Y(y),L+W,Y(y),'#242424');if(H>50||!y||y===top)label(tick(y),L-4,Y(y)+3,'#aaa','right')});
 line(L,B,L,B-H);line(L,B,L+W,B);
 if(hidden)continue;
 ctx.save();ctx.beginPath();ctx.rect(L,B-H,W,H);ctx.clip();ctx.lineJoin='round';ctx.lineCap='round';
 function stroke(points,color){
 ctx.beginPath();for(const [x,y] of points)ctx.lineTo(X(x),Y(y));ctx.strokeStyle=color;ctx.lineWidth=1.8;ctx.stroke()
 }
 if(trajectory){
 if(cyclic()){
 const project=v=>[v[i],v[j]];
 const route=legs.flatMap((f,k)=>segment(states[k],states[k+1],f)).map(project);
 if(route.length){stroke(route,tint[kind]);if(!n&&closed()&&area){ctx.fillStyle='#e8bc6736';ctx.fill('evenodd')}}
 if(!equal(states.at(-1),s)){ctx.setLineDash([4,3]);stroke(segment(states.at(-1),s,process).map(project),'#ebc58c');ctx.setLineDash([])}
 states.forEach((v,k)=>{const x=X(v[i]),y=Y(v[j]);ctx.beginPath();ctx.arc(x,y,3,0,7);ctx.fillStyle='#080808';ctx.fill();ctx.strokeStyle='#e5c692';ctx.stroke();if(!n&&W>230&&(!k||Math.hypot(x-X(states[k-1][i]),y-Y(states[k-1][j]))>19)&&(!closed()||k<states.length-1))label(String(k+1),x+7,y-6)})
 }else{
 const linePoints=[];
 for(let z=0;z<=W;z++){let x=high*z/W,y=solve(s.map((v,k)=>k===i?x:v),j);linePoints.push([x,Math.min(2*top,y)])}
 stroke(linePoints,tint[kind])
 }
 }
 else [s,...states].forEach((v,r)=>{
 const points=[];
 for(let z=0;z<=W;z++){
 const x=low+z*(high-low)/W,q=inv?1/x:deg?x+273.15:count?x/6.022:x;
 const y=constant?ratio(v):inv&&x===0?0:solve(v.map((a,k)=>k===i?q:a),j);
 points.push([x,Math.min(2*top,y)])
 }
 const color=r?colors[r]:tint[kind];
 if(deg){ctx.setLineDash([3,3]);stroke(points.filter(p=>p[0]<-99),color);ctx.setLineDash([]);stroke(points.filter(p=>p[0]>=-101),color)}
 else stroke(points,color)
 });
 ctx.restore();
 const x=X(Xv(s[i])),y=Y(Yv(s));ctx.setLineDash([3,3]);line(L,y,x,y,'#ad956b');line(x,y,x,B,'#ad956b');ctx.setLineDash([]);ctx.fillStyle='#efc993';ctx.beginPath();ctx.arc(x,y,3.6,0,7);ctx.fill();ctx.beginPath();ctx.arc(x,y,5.3+Math.max(0,1-(performance.now()-pulse)/350)*5,0,7);ctx.strokeStyle='#edc583a8';ctx.lineWidth=1;ctx.stroke();
 if(!overview&&!trajectory&&!count&&!deg&&locks.size===2)axis={i,L,W,xmax:high,xmin:low,inv,base:true}
 }
}
function drawGraph(id,chart){
 const obj=canvas(id);if(!obj)return;
 const {ctx,w,h,line,label}=obj,L=w<260?40:49,W=w-L-15,H=h-62,Y=h-30;
 axis=null;
 if(tab===2&&!diff){
 label('A 來源占比 (%)　左 / 右',w/2,16);
 for(let j=0;j<3;j++){line(L,B0(j*50),L+W,B0(j*50));label(j*50,L-18,B0(j*50)+4)}
 function B0(v){return Y-H*v/100}
 for(let i=1;i<samples.length;i++)for(let z=1;z<=2;z++)line(L+(i-1)*W/150,B0(samples[i-1][z]),L+i*W/150,B0(samples[i][z]),z===1?tint[a]:'#efbb78',2);
 label('相對時間',w/2,h-6);return
 }
 if(tab===1){
 const {q,ids,p,total}=mixture();
 const data=chart===2?q:chart===1?q.map(n=>100*n/(total||1)):phase?p:[na*R*temp/va,nb*R*temp/vb];
 label(['壓力 / atm','莫耳分率 / %','初始（灰）與目前 / mol'][chart],w/2,19);
 if(hidden||(!phase&&chart===1)){label(hidden?'答案已隱藏':'請先開啟活栓',w/2,h/2);return}
 const max=Math.max(.001,...data,...(chart===2?[na,nb]:[]));
 data.forEach((v,i)=>{let x=w*(i+.5)/data.length,bw=Math.min(58,w/data.length*.45);
 if(chart===2){ctx.fillStyle='#484848';ctx.fillRect(x-bw,Y,bw,-H*([na,nb][i]||0)/max)}
 ctx.fillStyle=tint[ids[i]];ctx.fillRect(x-(chart===2?0:bw/2),Y,bw,-H*v/max);label(gas[ids[i]]+' '+fmt(v),x,Y+20,tint[ids[i]])});return
 }
 let curves=[],xmax=1,ymax=1,px,py,xlabel='',ylabel='';
 if(tab===2){
 xmax=diff===2?1:10;ymax=diff===2?length:100;xlabel='相對時間';ylabel=diff===2?'距離 cm':'比例 %';
 curves=[a,b].map(g=>x=>diff===2?length*x*Math.sqrt(masses[g===a?b:a])/(Math.sqrt(masses[a])+Math.sqrt(masses[b])):100*((diff===0?.5:0)+(diff===0?.5:1)*Math.exp(-x*Math.sqrt(temp/300*4/masses[g]))));
 px=Math.min(xmax,elapsed);py=curves[0](px)
 }else{xmax=80;ymax=380;curves=[vapor];px=water[0];py=vapor(px);xlabel='°C';ylabel='水蒸氣壓 torr'}
 const xmin=tab===0&&live()[0]===2&&u[2]===1&&chart!==1&&chart!==3?-273.15:0;
 xmax=Math.max(xmax,xmin<0?100:1e-15);if(axis)Object.assign(axis,{xmin,xmax});
 const X=x=>L+W*(x-xmin)/(xmax-xmin),B=y=>Y-H*y/ymax;
 const tick=v=>w<260&&v!==0&&(Math.abs(v)<.01||Math.abs(v)>9999)?v.toExponential(0):Number(v.toPrecision(w<260?2:3))+'';
 label(ylabel,L,17,'#dedad4','left');label(xlabel,w-4,17,'#b8b5ae','right');
 for(let k=0;k<=4;k++){
 const x=xmin+(xmax-xmin)*k/4,y=ymax*k/4;
 line(L,B(y),L+W,B(y),'#242424');line(X(x),Y,X(x),Y-H,'#1c1c1c');
 if(w>300||k%2===0){label(tick(y),L-4,B(y)+4,'#aaa','right');label(tick(x),X(x),Y+18,'#aaa',k===4?'right':'center')}
 }
 line(L,Y,L+W,Y);line(X(0),Y,X(0),Y-H);
 if(hidden)return;
 ctx.save();ctx.beginPath();ctx.rect(L,Y-H,W,H);ctx.clip();
 curves.forEach((f,k)=>{
 let prevPoint;
 for(let z=0;z<=W;z+=.5){
 let x=xmin+z/W*(xmax-xmin),y=f(x);if(!Number.isFinite(y)){prevPoint=null;continue}
 if(prevPoint&&Number.isFinite(y)&&Number.isFinite(prevPoint[1])){if(xmin<0&&x<-100&&z%8<4){prevPoint=[X(x),B(y)];continue}line(...prevPoint,X(x),B(y),tab===2?tint[k?b:a]:k?colors[k]:tint[kind],2)}
 prevPoint=[X(x),B(y)]
 }
 });
 ctx.restore();
 if(px!=null){let x=X(px),y=B(py);ctx.setLineDash([4,4]);line(L,y,x,y,'#bda782');line(x,Y,x,y,'#bda782');ctx.setLineDash([]);ctx.fillStyle='#ebc58c';ctx.beginPath();ctx.arc(x,y,5,0,7);ctx.fill()}
}
function scene(){
 const obj=canvas('scene');if(!obj)return;
 const {ctx,w,h,line,label}=obj;
 function glass(x,y,W,H){
 const g=ctx.createLinearGradient(x,0,x+W,0);
 for(const [p,c] of [[0,'#c9dfef40'],[.05,'#dcefff12'],[.12,'#cceaff25'],[.2,'#abcdee04'],[.8,'#abcdee09'],[1,'#cbeaff32']])g.addColorStop(p,c);
 ctx.beginPath();ctx.roundRect(x,y,W,H,Math.max(0,Math.min(12,H/3)));ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='#9ba6b0';ctx.lineWidth=1;ctx.stroke()
 }
 function dot(x,y,c,r=2.6){
 ctx.shadowBlur=8;ctx.shadowColor=c;ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#ffffff99';ctx.beginPath();ctx.arc(x-.7,y-.8,r*.39,0,7);ctx.fill()
 }
 function cloud(id,count,x,y,W,H,T=temp,side=0){
 if(!particles||W<9||H<9)return;
 for(let i=0;i<Math.min(180,count);i++){
 const seed=i+id*47+side*23,vel=55*Math.sqrt(T/300*28/masses[id])*(.45+(i*37%100)/90);
 function pos(size,dir,t){const l=size-10;return 5+Math.abs(((seed*(size===W?39.78:72.39)+Math.sin(seed*(size===W?43:13))*453+dir*t*vel)%(2*l)+2*l)%(2*l)-l)}
 const loc=t=>[x+pos(W,Math.cos(seed*17.3),t),y+pos(H,Math.sin(seed*17.3),t)];
 if(tab===2&&trace&&diff===0&&i===0&&!side)for(let k=0;k<40;k++)line(...loc(time-k*.02),...loc(time-(k+1)*.02),tint[id]+'77');
 ctx.globalAlpha=(.7+.3*(i%7)/6)*Math.min(1,count-i);
 const radius=(w<240?2:2.8)*sizeFactor(id),posXY=loc(time);
 if(tab===3&&id===10){ctx.strokeStyle=steamColor();ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(...posXY,radius+1,0,7);ctx.stroke()}
 else dot(...posXY,tint[id],radius);
 ctx.globalAlpha=1
 }
 }
 geometry=null;
 if(h<80||w<30)return;
 if(tab===0){
 const W=Math.min(w*.80,h*.68),x=(w-W)/2,Y=h-30,H=h-74,V=scaleBase[1],p=Y-H*s[1]/V;
 geometry={Y,H,V};
 glass(x,29,W,Y-29);
 if(heatUntil>performance.now()){
 ctx.save();ctx.globalAlpha=(heatUntil-performance.now())/450;ctx.shadowColor=thermal>0?'#ff9a50':'#83ccfa';ctx.shadowBlur=18;
 line(x+6,Y,x+W-6,Y,ctx.shadowColor,2);ctx.restore()}
 line(x+4,36,x+4,Y-6,'#cfecff44');
 for(let k=1;k<=4;k++)label(fmt(V*k/5),x+W+3,Y-k*H/5+3,'#b0aba3','left');
 for(let k=0;k<=20;k++)line(x+W-1,Y-k*H/20,x+W-(k%5?7:14),Y-k*H/20,'#a5adb3');
 cloud(kind,Math.round(85*Math.sqrt(s[3])),x,p+3,W,Y-p-3,s[2]);
 const g=ctx.createLinearGradient(x,0,x+W,0);['#555a60','#d7d6cf','#86898b','#e0ded7','#55595c'].forEach((v,i)=>g.addColorStop(i/4,v));
 ctx.fillStyle=g;ctx.fillRect(w/2-5,14,10,p-14);ctx.fillRect(x+1,p-10,W-2,10);ctx.fillRect(w/2-26,10,52,7);line(x,p,x+W,p,'#ebc58c',2);
 for(let k=-4;k<=4;k++)line(w/2+k*5,11,w/2+k*5,16,'#37373788');
 label(gas[kind]+(hidden?'':'   '+val(1)),w/2,h-7,tint[kind]);
 }else if(tab===1){
 const W=w*.39,Y=h*.22,m=mixture();
 glass(W+5,h/2-8,w-2*W-10,16);
 const angle=Math.PI/2*(phase?Math.min(1,elapsed/.2):0),dx=14*Math.sin(angle),dy=14*Math.cos(angle);
 line(w/2-dx,h/2-dy,w/2+dx,h/2+dy,'#ebc58c',5);
 for(let i=0;i<2;i++){
 const x=i?w-W-5:5,H=h*(.3+.32*[va,vb][i]/Math.max(va,vb));
 glass(x,Y,W,H);label((i?'B   ':'A   ')+[va,vb][i]+' L',x+W/2,Y-12);
 m.q.forEach((v,k)=>{const share=[va,vb][i]/(va+vb),f=phase?Math.min(1,elapsed):0;
 cloud(m.ids[k],Math.round(135*v/(na+nb||1)*((k===i?1-f:0)+share*f)),x,Y,W,H,m.T,i)});
 if(m.solid)line(x+10,Y+H-5,x+W-10,Y+H-5,'#dfdcd6',6)
 }
 label(m.ids.map(id=>gas[id]).join('   ·   '),w/2,h-10)
 }else if(tab===2){
 const y=h*.32,H=h*.36;
 label('A   '+gas[a],w*.22,y-13,tint[a]);label('B   '+gas[b],w*.78,y-13,tint[b]);
 if(diff===2){
 glass(5,y,w-10,H);const d=(w-20)*Math.sqrt(36.5)/(Math.sqrt(36.5)+Math.sqrt(17)),f=Math.min(1,elapsed);
 cloud(a,45,10,y,d*f,H);cloud(b,45,w-10-(w-20-d)*f,y,(w-20-d)*f,H);
 if(f===1)for(let i=0;i<75;i++)dot(10+d+Math.sin(i*3.77)*4,y+4+i/75*(H-8),'#e8e5dd',3);
 label('0',12,y+H+20);label(length+' cm',w-28,y+H+20)
 }else if(diff===0){
 const top=32,height=h-65;
 ctx.clearRect(0,0,w,h);
 label('A  '+gas[a],w/4,19,tint[a]);label(vacuum?'B  初始真空':'B  '+gas[b],w*.75,19,tint[b]);
 glass(4,top,w-8,height);
 const gap=opened?height*hole/200:0;
 line(w/2,top,w/2,top+height/2-gap,'#ccc',3);line(w/2,top+height/2+gap,w/2,top+height,'#ccc',3);
 if(!dots.length)dots=Array.from({length:vacuum?60:120},(_,j)=>({side:j>=60?1:0,x:(j>=60?.52:.02)+Math.random()*.46,y:.03+Math.random()*.94,dx:Math.cos(j*31.2),dy:Math.sin(j*31.2),trail:[]}));
 const count=[0,0],A=[0,0];
 dots.forEach((p,j)=>{
 const x=8+(w-16)*p.x,y=top+4+(height-8)*p.y,c=p.side?(a===b?'#efbb78':tint[b]):tint[a],i=+(p.x>.5);
 count[i]++;if(!p.side)A[i]++;
 if(!j&&pathOn)for(let r=1;r<p.trail.length;r++)line(...p.trail[r-1],...p.trail[r],c+'99');
 if(!j&&pathOn&&!paused){p.trail.push([x,y]);if(p.trail.length>65)p.trail.shift()}
 if(!j&&trace){ctx.strokeStyle='#eed6a4';ctx.beginPath();ctx.arc(x,y,8,0,7);ctx.stroke()}
 dot(x,y,c,2.6*sizeFactor(p.side?b:a))
 });
 count.forEach((v,i)=>label((i?'右 ':'左 ')+v+' 粒子',w*(i?.75:.25),h-8));
 if(!samples.length||elapsed-samples.at(-1)[0]>.15){samples.push([elapsed,...count.map((n,i)=>n?A[i]*100/n:0)]);if(samples.length>150)samples.shift()}
 }else for(let i=0;i<2;i++){
 const x=w*(i?.55:.05),id=i?b:a,f=Math.exp(-elapsed*Math.sqrt(temp/300*4/masses[id]));
 glass(x,y,w*.4,H);cloud(id,90*f,x,y,w*.4,H);
 if(run){line(x+w*.2-4,y+H,x+w*.2+4,y+H,'#000',4);for(let j=0;j<8*f;j++)dot(x+w*.2+Math.sin(j)*4,y+H+((elapsed*50+j*19)%40),tint[id])}
 }
 }else{
 const mid=h*.65,level=mid-water[3]*h/400,W=Math.min(w*.46,h*.82),x=w/2-W/2,top=Math.max(19,level-19-water[2]/500*h*.38);
 glass(5,mid-22,w-10,h-mid+12);ctx.fillStyle='#447ba855';ctx.fillRect(6,mid,w-12,h-mid-11);
 glass(x,top,W,h-top-20);ctx.fillStyle='#000';ctx.fillRect(x+2,top+6,W-4,level-top-6);ctx.fillStyle='#6495bd77';ctx.fillRect(x,level,W,h-level-20);
 line(x,level,x+W,level,'#83bfff',2);
 const {n,m}=wetState();
 if(dryDots)cloud(kind,6*n,x,top,W,level-top,water[0]+273.15);
 if(wetDots)cloud(10,6*m,x,top,W,level-top,water[0]+273.15,1);
 label(water[2]+' mL',w/2,top-5);label(water[3]+' cm',x+W+7,mid-8,'#dfdcd6','left')
 }
}
function paint(){if(dlg.open){graph();if(tab!==4)scene()}}
function advance(dt){
 for(const p of dots){
 const d=dt*rate*.45*Math.sqrt(temp/300*28/masses[p.side?b:a]);
 let x=p.x+d*p.dx,y=p.y+d*p.dy*1.6;
 if((p.x<.5)!==(x<.5)){
 const cross=p.y+(y-p.y)*(.5-p.x)/(x-p.x);
 if(!opened||Math.abs(cross-.5)>hole/200){x=1-x;p.dx*=-1}
 }
 if(x<0||x>1){p.dx*=-1;x=x<0?-x:2-x}
 if(y<0||y>1){p.dy*=-1;y=y<0?-y:2-y}
 p.x=x;p.y=y
 }
}
function frame(now){
 if(!dlg.open)return;
 if(!$('prefs').hidden){prev=now;requestAnimationFrame(frame);return}
 const dt=Math.min(.05,(now-prev)/1000);prev=now;
 if(!paused&&tab!==4){if(tab===2&&!diff)for(let m=0;m<6;m++)advance(dt/6);time+=dt*(tab===2&&slow?.25:1);if(run)elapsed+=dt*(slow?.25:1)*(tab===2&&diff===2?.18:1);scene();if(tab===2&&run&&(!diff||elapsed<11))graph()}
 requestAnimationFrame(frame)
}
function restart(){edit=true;dots=[];samples=[];opened=false;phase=0;elapsed=0;run=false;paused=false}
function adjust(i,v){
 if(!Number.isFinite(v))return;
 if(tab===4){
 const key=['t','u','v'][i];
 mb[key]=clamp(Math.round(v),i===2?0:100,i===2?domain():1000);
 mb.v=Math.min(mb.v,domain());$('r2').max=domain();
 for(let j of [0,1,2])if($('r'+j))$('r'+j).value=$('n'+j).value=mb[['t','u','v'][j]];
 sync();return
 }
 if(tab===1)return mixUpdate(i,v);if(tab===2&&!diff){if(i===0)temp=clamp(Math.round(v),100,900);if(i===1)hole=clamp(Math.round(v),5,70);if(i===2)rate=clamp(Math.round(v*10)/10,.1,3);$('n'+i).value=$('r'+i).value=[temp,hole,rate][i];sync();return}if(tab===0){set(i,v);if($("q"+i))names.forEach((_,j)=>$("q"+j).value=fmt(s[j]))}
 else{const r=$('r'+i);v=clamp(Math.round(v*10)/10,+r.min,+r.max);if(tab===3)water[i]=v;else{if(diff===2)length=v;else temp=v;restart()}
 r.value=v;$('n'+i).value=v;sync()}
}
function color(i,c){tint[i]=c;try{localStorage.gasTint=JSON.stringify(tint)}catch{}build();$('extra').lastElementChild.open=true}
dlg.oninput=e=>{if(/^r\d$/.test(e.target.id))adjust(+e.target.id[1],+e.target.value)};
dlg.onchange=e=>{
 const {id,value}=e.target,v=+value,i=+id.at(-1);
 if(id.startsWith('tint'))return color(+id.slice(4),value);
 if(id==='target'){names.forEach((_,j)=>$('q'+j).disabled=j===v);return}
 if(/^q/.test(id))return;
 if(/^n\d$/.test(id)){if(value)adjust(i,tab===0?(v+offset(i))/factor(i):v);else sync();return}
 if(/^r\d$/.test(id))return;
 if(id==='dependent')dependent=free()[v];if(id==='law'){resetPath();if(v===7){locks=new Set([3]);process=2}else if(v===6)locks.clear();else{mode=v;locks=new Set([0,1,2,3].filter(j=>!live().includes(j)))}chart=0;refs=[];axes={}}
 if(id==='step')step=v;
 if(tab===4&&['ma','mb'].includes(id)){mb[id[1]]=v;mb.v=Math.min(mb.v,domain())}if(id==='kind'){kind=v;if(chart!==3)refs=[]}
 if(id==='chart'){if(tab===0)overview=v===4;chart=v===4?0:v}
 if(id[0]==='u'){u[i]=v;if(i===2&&v&&chart===1)chart=0}
 if(id.startsWith('auto')){if(v===1&&!box(i)[0])return build();auto[i]=v}if(id==='mix'){mix=v;if(v){a=rx[v-1][1];b=rx[v-1][2]}else{a=0;b=1}restart()}
 if(id==='diff'){diff=v;a=[2,3,6][v];b=[5,1,7][v];restart()}
 if(id.startsWith('gas')&&tab===2&&!diff){if(i){vacuum=v===10;b=vacuum?5:v}else a=v;restart();return build()}if(id.startsWith('gas')){if(v===(i?a:b))return build();if(i)b=v;else a=v;restart()}
 if(id==='temp'){temp=clamp(v,50,2000);restart()}
 if(id.startsWith('box')){
 let j=+id[3],z=clamp(v,0,1000);if(i===1){if(j)vb=Math.max(.01,z);else va=Math.max(.01,z)}
 else{if(i===2)z=z*(j?vb:va)/(R*temp);if(j)nb=z;else na=z}restart()
 }
 build()
};
let repeating=0,repeated=false,fine=null;
function endPress(){clearTimeout(repeating);fine=null}
dlg.addEventListener('pointerdown',e=>{
 repeated=false;endPress();
 const b=e.target.closest('[data-act^=plus],[data-act^=minus]');
 if(b&&!b.disabled){
 b.setPointerCapture(e.pointerId);
 const repeat=()=>{repeated=true;b.click();repeating=setTimeout(repeat,95)};
 repeating=setTimeout(repeat,400)
 }
 if(!tab&&e.target.type==='range'&&!e.target.disabled){
 const r=e.target;r.setPointerCapture(e.pointerId);e.preventDefault();
 const rect=r.getBoundingClientRect(),ratio=(e.clientX-rect.left-9)/(rect.width-18);
 fine={r,i:+r.id[1],x:e.clientX,y:e.clientY,width:rect.width-18,v:+r.min+clamp(ratio,0,1)*(r.max-r.min)};
 adjust(fine.i,fine.v)
 }
});
dlg.addEventListener('pointermove',e=>{
 if(!fine)return;
 const {r,i,x,y,width}=fine;
 fine.v=clamp(fine.v+(e.clientX-x)/width*(r.max-r.min)*(y-e.clientY>32?.1:1),+r.min,+r.max);
 fine.x=e.clientX;adjust(i,fine.v)
});
for(const event of ['pointerup','pointercancel','lostpointercapture'])dlg.addEventListener(event,endPress);
root.addEventListener('click',e=>{
 const k=e.target.closest('button')?.dataset.act;if(!k)return;
 const i=+k.at(-1);
 if(k.startsWith('tab')&&tab!==i){
 if(i!==4&&i!==last){restart();vacuum=false;overview=true;chart=0;refs=[];mix=diff=0;a=i===2?2:0;b=i===2?5:1;temp=300}
 tab=i;if(i!==4)last=i;zoom=0
 }
 if(k.startsWith('focus')){const field=$('n'+i);field.focus();field.select();return}
 if(k==='wide'){wide=!wide;rangeReset();if(cyclic())for(const v of historyPV)scaleBase=scaleBase.map((x,j)=>Math.max(x,v[j]))}
 if(k==='area')area=!area;
 if(k==='returnStart'){
 const a=historyPV[0],prev=historyPV.at(-1);
 if(Math.abs(prev[process]-a[process])>1e-7){$('hint').textContent='此過程無法回到起點，請切換等溫、等壓或等容';return}
 s=a.slice();commitNode()
 }
 if(k==='node')commitNode();
 if(k.startsWith('proc')&&i!==process){if(!equal(s,historyPV.at(-1))){$('hint').textContent='切換前，請先按「記錄節點」或「復原」';return}process=i}
 if(k==='backNode'){if(equal(s,historyPV.at(-1))&&legs.length){legs.pop();historyPV.pop()}s=historyPV.at(-1).slice()}
 if(k==='clearPath')resetPath();if(k.startsWith('lock')){resetPath();
 if(locks.has(i))locks.delete(i);else locks.add(i);
 if(free().length>=2)choose(free()[0]);
 chart=0;refs=[];axes={}
 }
 if(k==='apply'){
 const target=+$('target').value,values=names.map((_,j)=>+$('q'+j).value);values[target]=solve(values,target);
 if(values.some((v,j)=>!(v>=bounds[j][0]&&v<=bounds[j][1])))return $('hint').textContent='數值超出範圍';
 s=values;resetPath();refs=[];prefs(false)
 }
 if(k.startsWith('plus')||k.startsWith('minus')){if(repeated&&e.isTrusted)return;
 const d=k.startsWith('plus')?1:-1;
 return adjust(i,tab===0?s[i]+d*(step?10**(step-3)/factor(i):10**(Math.floor(Math.log10(s[i]))-1)):+$('r'+i).value+d)
 }
 if(k==='save'){if(refs.length===3){$('refs').prepend('已保留三條，點選標籤移除');return}refs.push({s:s.slice(),kind})}
 if(k.startsWith('ref'))refs.splice(i,1);
 if(k==='pause'){paused=!paused;prefs(false)}
 if(k==='zoom'){zoom=(zoom+1)%3;prefs(false)}
 if(k==='particles')particles=!particles;
 if(k==='lawName')showLaw=!showLaw;
 if(k==='edit'){edit=true;restart()}if(k==='open'){edit=false;phase=1;run=true;paused=false}
 if(k==='vac'){auto[1]=2;nb=0;restart()}
 if(k==='react'){phase=2;elapsed=1}
 if(k==='cool')phase=3;
 if(k==='dry')phase=4;
 if(k==='gate'){opened=!opened;run=true;paused=false}
 if(k==='path')pathOn=!pathOn;
 if(k==='curve')showCurve=!showCurve;
 if(k==='start'){restart();run=true}
 if(k==='slow')slow=!slow;
 if(k==='trace')trace=!trace;
 if(k==='dryDots')dryDots=!dryDots;
 if(k==='wetDots')wetDots=!wetDots;
 if(k==='shade')mb.shade=!mb.shade;
 if(k==='peaks')mb.peaks=!mb.peaks;
 if(k.startsWith('mbmode')){mb.mode=i;mb.v=Math.min(mb.v,domain())}
 if(k==='level')water[3]=0;
 if(k.startsWith('color'))return color(+k.slice(5,-2),palette[i]);
 if(k==='defaults'){tint=gas.map((_,j)=>palette[j%6]);return color(0,palette[0])}
 if(k==='reset'){if(!tab){process=2;wide=false;}prefs(false);restart();if(!tab){s=[1,300*R,300,1];u=[0,0,0,0];mode=chart=0;refs=[];locks=new Set([2,3]);axes={};kind=0;resetPath()}if(tab===3){water=[25,760,250,0];wetDots=dryDots=true}if(tab===4)mb=fresh()}
 build()
});
if(window.studioIcon)$('close').replaceChildren(window.studioIcon('x'));$('close').onclick=()=>dlg.close();
let moved=false;for(const id of ['scene','plot']){
 const c=$(id);let drag;
 function move(e){
 const rect=c.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;
 if(tab===4&&id==='plot'&&mbScale)adjust(2,(x-mbScale.L)/mbScale.W*mbScale.hi);if(tab===3&&id==='scene')adjust(3,(.65-y/rect.height)*400);
 if(tab!==0)return;
 if(id==='scene'&&!locks.has(1)&&drag&&!disabled(1)){adjust(1,clamp((drag.Y-y)*drag.V/drag.H,...limits(1)))}
 if(id==='plot'&&drag&&Math.abs(x-drag.start)>4){moved=true;const {i,L,W,xmin,xmax,inv}=drag,z=xmin+clamp((x-L)/W,0,1)*(xmax-xmin);adjust(i,clamp((inv?1/z:z),...limits(i)))}
 }
 c.onpointerdown=e=>{moved=false;if(id==='plot'&&!tab&&overview)return;drag=id==='scene'?geometry:axis;if(drag)drag.start=e.clientX-c.getBoundingClientRect().left;c.setPointerCapture(e.pointerId);move(e)};
 c.onpointermove=e=>{if(c.hasPointerCapture(e.pointerId))move(e)}
}
function prefs(open){
 $('prefs').hidden=!open;dlg.style.overflow=open?'hidden':'';dlg.scrollTop=0;
 for(const el of dlg.children)if(el!==$('prefs'))el.inert=open;
 if(open)$('done').focus();else {$('settings').focus({preventScroll:true});paint()}
}
$('settings').onclick=()=>prefs(true);$('done').onclick=()=>prefs(false);
dlg.oncancel=e=>{if(!$('prefs').hidden){e.preventDefault();prefs(false)}};
['plot','g1','g2'].forEach((id,i)=>$(id).onclick=()=>{if(!tab&&(overview||!moved)){overview=!overview;chart=i;build();$('plots').animate([{opacity:.55,transform:'scale(.97)'},{opacity:1,transform:'scale(1)'}],{duration:matchMedia('(prefers-reduced-motion: reduce)').matches?0:170})}});
new ResizeObserver(paint).observe(stage);
window.GasLab={open(){if(dlg.open)return;savedOverflow=document.documentElement.style.overflow;document.documentElement.style.overflow='hidden';if(window.LabHost)LabHost.track(dlg,()=>dlg.close());else dlg.showModal();
 dlg.scrollTop=0;build();requestAnimationFrame(frame)}};
if(location.hash==='#gas')window.addEventListener('load',()=>GasLab.open())
})();
