// Concentrations in mol/L, volumes in mL. Null pK denotes complete dissociation.
(() => {
'use strict';
const acids = [
 ['鹽酸','HCl',null], ['醋酸','CH₃COOH',[-Math.log10(2e-5)],'CH₃COO⁻'],
 ['碳酸（密閉系統）','H₂CO₃*',[6.35,10.33],'HCO₃⁻','CO₃²⁻'],
 ['磷酸','H₃PO₄',[2.15,7.20,12.35],'H₂PO₄⁻','HPO₄²⁻','PO₄³⁻'],
 ['甲酸','HCOOH',[3.75],'HCOO⁻'],['次氯酸','HClO',[7.53],'ClO⁻'],
 ['乳酸','C₃H₆O₃',[3.86],'C₃H₅O₃⁻'],['苯甲酸','C₆H₅COOH',[4.20],'C₆H₅COO⁻'],['酚','C₆H₅OH',[9.89],'C₆H₅O⁻'],
 ['草酸','H₂C₂O₄',[-Math.log10(.06),-Math.log10(.00006)],'HC₂O₄⁻','C₂O₄²⁻'],
 ['氫氟酸','HF',[-Math.log10(.0007)],'F⁻'],
 ['自訂弱酸','HA',[5],'A⁻']
];
const bases = [['氫氧化鈉','NaOH',null],['氨水','NH₃',-Math.log10(2e-5),'NH₄⁺'],
 ['甲胺','CH₃NH₂',3.36,'CH₃NH₃⁺'],['乙胺','C₂H₅NH₂',3.25,'C₂H₅NH₃⁺'],['吡啶','C₅H₅N',8.77,'C₅H₅NH⁺'],['苯胺','C₆H₅NH₂',9.37,'C₆H₅NH₃⁺'],['自訂弱鹼','B',5,'BH⁺']];
const dyes = [
 ['甲基紅',4.4,6.2,'紅','黃','#dc3547','#ffda38'],
 ['甲基橙',3.1,4.4,'紅','黃','#ed3735','#ffd432'],
 ['溴百里酚藍',6,7.6,'黃','藍','#ffe145','#2369d6'],
 ['酚酞',8.2,10,'無','粉紅','#ebf7ff','#eb2386']
];
const clamp=(x,l,h)=>Math.max(l,Math.min(x,h));
const fmt=(x,n=2)=>x.toFixed(n);
const short=x=>+fmt(x,4);
function model({a,b,ca,cb,start,down}) {
 const acid=acids[a],base=bases[b],ka=acid[2],kb=base[2];
 const count=ka?.length||1, unit=start*(down?cb/ca:ca/cb),max=unit*(count+1);
 // Distribution fractions relative to fully protonated acid and neutral base.
 function fractions(p){
   let weights=[1];
   for(const k of ka||[]) weights.push(weights.at(-1)*10**(p-k));
   const sum=weights.reduce((x,y)=>x+y);
   return [weights.map(q=>q/sum),kb===null?1:1/(1+10**(p+kb-14))];
 }
 function at(v,onlyPH=false){
   const A=ca*(down?v:start)/(start+v), B=cb*(down?start:v)/(start+v);
   let l=-1,h=15;
   for(let i=0;i<48;i++){
     const p=(l+h)/2,[f,g]=fractions(p);
     const charge=ka?f.reduce((s,q,j)=>s+j*q,0):1;
     if(10**(-p)+B*g>A*charge+10**(p-14))l=p;
     else h=p;
   }
   const p=(l+h)/2;
   if(onlyPH)return p;
   const [f,g]=fractions(p);
   const ions=ka?f.map((q,i)=>[i?acid[i+2]:acid[1],q*A,q]):[['Cl⁻',A,1]];
   ions.push(...(kb===null?[['Na⁺',B,1]]:[[base[1],B*(1-g),1-g],[base[3],B*g,g]]));
   return {p,ions};
 }
 const ph=v=>at(v,true),first=ph(0),last=ph(max);
 function volume(p){
   if(p<Math.min(first,last)||p>Math.max(first,last))return null;
   let l=0,h=max;
   for(let i=0;i<41;i++){
     const v=(l+h)/2;
     if((ph(v)>p)===down)l=v;else h=v;
   }
   return (l+h)/2;
 }
 const pairs=(ka||[]).map((k,i)=>[k,i?acid[i+2]:acid[1],acid[i+3]]);
 if(kb!==null)pairs.push([14-kb,base[3],base[1]]);
 const zones=pairs.map(([k,x,y])=>{
   const bound=p=>volume(clamp(p,Math.min(first,last)+1e-9,Math.max(first,last)-1e-9));
   const ends=[bound(k-1),bound(k+1)].sort((a,b)=>a-b);
   return {k,x,y,lo:ends[0],hi:ends[1],mid:volume(k)};
 }).filter(z=>z.mid!==null).sort((a,b)=>a.mid-b.mid);
 return {ph,at,volume,zones,count,unit,max,acid,base};
}
if(typeof document==='undefined'){module.exports={model,dyes};return}
const host=document.createElement('div');
document.body.append(host);
const root=host.attachShadow({mode:'open'});
const $=id=>root.getElementById(id);
const options=arr=>arr.map((s,i)=>`<option value="${i}">${s}</option>`).join('');
const presets=[
 ['強酸滴弱鹼',0,1,true],['強鹼滴弱酸',1,0,false],['強鹼滴強酸',0,0,false],
 ['弱酸與弱鹼',1,1,false],['二元酸・碳酸',2,0,false],['三元酸・磷酸',3,0,false]
];
const tabs=['滴定操作','緩衝區','指示劑','溶液組成','計算過程'];
root.innerHTML=`<style>
*{box-sizing:border-box}
dialog{--gold:#ebc58c;--mint:#7ed6c0;--line:#414141;--muted:#b5b5b5;color-scheme:dark;
background:#161616;color:#f6f1e8;border:1px solid #67543b;border-radius:18px;margin:auto;
width:min(1140px,97vw);max-width:none;max-height:96dvh;padding:0;overscroll-behavior:contain;
font:17px/1.52 system-ui,"Microsoft JhengHei",sans-serif;font-variant-numeric:tabular-nums}
dialog::backdrop{background:#050403df}
button,select,input{font:inherit;color:inherit;border:1px solid #615649;background:#25221e;border-radius:8px;min-height:42px;padding:5px 12px;max-width:100%;min-width:0}
button,select,input[type=range]{cursor:pointer}
button:hover,button[aria-pressed=true]{border-color:var(--gold);color:var(--gold);background:#392e20}
:focus-visible{outline:3px solid var(--mint);outline-offset:-2px}
header,nav,.row,.bar{display:flex;align-items:center;flex-wrap:wrap;gap:9px}
header,nav,main{padding:14px 24px}
header{position:sticky;top:0;background:#161616;z-index:2}
h1,h2,p{margin:0}h1{font:700 26px Georgia,"PMingLiU",serif;letter-spacing:.07em;color:#f5f5f4;margin-right:auto}
h2{font-size:20px}nav{border-block:1px solid var(--line);padding-block:0;gap:18px}
nav button,nav button[aria-pressed=true]{background:none;border:0;border-bottom:3px solid transparent;border-radius:0;padding:10px 4px}
nav button[aria-pressed=true]{border-color:var(--gold)}
main{padding-block:18px 22px}
.bar{justify-content:space-between;margin-bottom:12px}
small,label,.note{color:var(--muted);font-size:16px}
strong,b{color:var(--gold)}em{font-style:normal;color:var(--mint)}
#grid{display:grid;grid-template-columns:minmax(0,1fr) 282px;gap:24px}
aside{border-left:1px solid var(--line);padding-left:22px}
#read{display:flex;align-items:center;gap:10px}
#read svg{width:44%;height:210px}
output{display:block;font:600 40px/1.2 Georgia,serif;color:var(--mint);margin-bottom:10px}
#plot{width:100%;height:clamp(275px,40dvh,405px);display:block;touch-action:none;cursor:crosshair}
#info{line-height:1.7}#info p,.note{margin-top:9px}
#controls{margin-top:14px;padding-top:14px;border-top:1px solid var(--line)}
#slide{flex:1;min-width:100px;accent-color:var(--gold);padding:0}
#vol{width:110px}
#play,.primary{background:var(--gold);color:#221b12;font-weight:650}
#jumps{margin-top:9px}
#jumps button{flex:1;white-space:nowrap}
#form{display:grid;grid-template-columns:1fr 1fr;gap:18px}
#form label>*{width:100%;display:block;color:#fff;font-size:18px}
#form p{grid-column:1/-1}
.line{display:grid;grid-template-columns:1fr 1fr 1fr;align-items:center;gap:6px;border-bottom:1px solid var(--line);padding:10px 0}
.line button{padding:5px}
.track{height:10px;background:#38342e;border-radius:5px;overflow:hidden}
.track div{height:100%;background:var(--mint)}
[hidden]{display:none!important}
@media(max-width:820px){
dialog{width:100vw;height:100dvh;max-height:none;border:0;border-radius:0}
header,nav,main{padding:10px 12px}nav{gap:4px;justify-content:space-between;padding-block:0}
nav button{font-size:16px;padding:8px 1px}
h1{font-size:22px}#grid{grid-template-columns:1fr;gap:10px}
aside{border:0;padding:0;display:flex;gap:12px;align-items:center;flex-wrap:wrap}
#read{flex:1;min-width:164px}#read svg{height:122px;width:65px}
output{font-size:29px;margin:0}#info{flex:2;min-width:156px;font-size:16px}
#plot{height:265px}#controls{margin-top:8px;padding-top:8px}
#slide{order:4;flex-basis:100%}.bar,.row{gap:6px}
button,select,input{padding:5px 8px;font-size:16px}
.line{font-size:16px}#form{gap:12px}
}
@media(max-width:440px){nav button{font-size:15px}header{gap:6px}h1{font-size:20px}
#form{grid-template-columns:1fr}#preset{max-width:46vw}#read{min-width:145px;gap:4px}
#vol{width:90px}}
@media(min-width:821px) and (max-height:810px){
header,main{padding-block:9px}nav button{padding-block:6px}
#plot{height:clamp(220px,34dvh,275px)}
.bar{margin-bottom:7px}#controls{margin-top:8px;padding-top:8px}
#read svg{height:166px}#info p{margin-top:4px}
}
@media(max-width:820px){
main{padding-bottom:0}
#controls{display:contents}
#controls>.row:first-child{position:sticky;bottom:0;z-index:1;background:#161616;border-top:1px solid var(--line);padding-block:6px; margin-top:8px;box-shadow:0 -6px 10px #16161690}
#slide{min-height:26px;margin:0}
#jumps{padding-bottom:10px}
#plot{height:clamp(216px,29dvh,280px)}
}
dialog[open]{display:grid;grid-template-rows:auto auto minmax(0,1fr);height:min(900px,96dvh);overflow:hidden}
main{display:grid;grid-template-rows:auto minmax(0,1fr) auto;min-height:0}
#grid{grid-template-columns:minmax(0,1.4fr) minmax(350px,1fr);min-height:0;gap:16px}
section{display:grid;grid-template-rows:auto minmax(0,1fr);min-height:0;min-width:0}
#plot{height:100%;min-height:0}
aside,#form{display:block;overflow:auto;overscroll-behavior:contain;min-height:0;scrollbar-gutter:stable}
#form{display:grid;align-content:start}
#read{height:132px}#read svg{height:126px;width:100px}
#detail{line-height:1.65;overflow-wrap:anywhere}
#detail p{margin:6px 0}
#info{margin-top:8px}
#controls{display:block;padding-bottom:env(safe-area-inset-bottom,0px)}
#slide{touch-action:none}
#step{font-size:14px;min-height:32px;padding:3px 8px;white-space:nowrap}
#jumps{display:grid;grid-template-columns:repeat(4,1fr)}
#jumps button{padding:4px;font-size:16px}
#jumps:has(:nth-child(5)) button{font-size:14px}
#tools{height:44px;flex-wrap:nowrap;margin:0}
#tools select{max-width:54%;min-height:36px}
#live{color:var(--mint);font-weight:700;font-size:21px;white-space:nowrap}
table{width:100%;text-align:right;border-collapse:collapse}
td,th{border-bottom:1px solid var(--line);padding:4px 1px}
td:first-child,th:first-child{text-align:left}
.fr{display:inline-grid;text-align:center;vertical-align:middle;line-height:1.4;margin:0 4px}
.fr span:first-child{border-bottom:1px solid}
#formula{min-height:34px;font-size:15px}
@media(max-width:820px){
dialog[open]{height:100dvh}
header,main{padding:5px 10px}
header{flex-wrap:nowrap}h1{white-space:nowrap}
header button,header select{min-height:36px;padding:3px 7px}
#preset{max-width:38vw}
nav{padding:0 8px}nav button{min-height:36px;padding:5px 0}
main>.bar{margin:0;flex-wrap:nowrap;height:54px}
#summary{font-size:15px;line-height:1.3}
#dye{max-width:38%;width:120px;min-height:34px;padding:3px}
#grid{grid-template-columns:100%;grid-template-rows:clamp(195px,33dvh,330px) minmax(0,1fr);gap:4px}
#tools{height:36px}
#tools h2{font-size:16px;white-space:nowrap}
#tools:has(#target) h2{display:none}
#tools:has(#target) select{width:31%}
#tools #zone{max-width:44%}
#tools button{padding:3px 6px;min-height:32px}
aside{padding:5px 2px;border-top:1px solid var(--line);scrollbar-gutter:auto}
#read{float:right;height:104px;min-width:0;margin:0 0 5px 8px}
#read svg{width:50px;height:100px}
#read output{font-size:25px}
#detail,#info{font-size:16px}
#controls{margin:0;padding-top:2px}
#controls>.row:first-child{position:static;margin:0;box-shadow:none;border:0;padding:0;justify-content:space-between;gap:3px}
#controls button,#vol{min-height:35px;padding:3px 7px}
#slide{order:5;flex-basis:100%;min-height:30px}
#jumps{padding:0;margin:0;gap:4px}
#vol{width:21vw}
#step{min-height:30px}
#jumps:has(:nth-child(5)) button{padding:2px;font-size:13px;min-height:30px}
}
@media(max-width:365px){nav button{font-size:14px}h1{font-size:17px}#controls button{padding-inline:4px}#live{font-size:17px}}
@media(max-height:570px){dialog[open]{overflow:auto}main{display:block}#grid{min-height:310px;grid-template-columns:1fr 1fr;grid-template-rows:310px}#controls{position:sticky;bottom:0;background:#161616}}

#grid{grid-template-columns:minmax(0,1fr) 280px;grid-template-rows:minmax(0,1fr) auto;gap:10px 22px}
section{grid-area:1/1}
aside{grid-area:1/2/3/3}
#read{height:auto}#read svg{height:clamp(150px,23dvh,210px)}
#detail{grid-area:2/1;overflow:auto;max-height:23dvh;overscroll-behavior:contain}
dialog:is([data-page="4"],[data-page="3"]) #grid{grid-template-columns:minmax(0,1.15fr) minmax(355px,1fr);grid-template-rows:100%}
dialog:is([data-page="4"],[data-page="3"]) #detail{grid-area:1/2;max-height:none}
dialog:is([data-page="4"],[data-page="3"]) aside{display:none}
#form{grid-row:2;padding:10px 4px}
#form button{grid-column:1/-1}
.equation{font:21px/1.55 Georgia,serif;padding:7px 0;overflow-x:auto}
math{margin:0;text-align:left;font-size:inherit;width:max-content;min-width:0}
#settings{white-space:nowrap}
@media(max-width:820px){
 header{gap:5px;padding:9px 10px}header h1{font-size:clamp(16px,5vw,21px)}
 header select,header button{padding:4px;font-size:15px}
 #preset{max-width:33vw}
 main>.bar{height:62px}
 #grid,dialog:is([data-page="4"],[data-page="3"]) #grid{grid-template-columns:100%;grid-template-rows:clamp(200px,31dvh,290px) minmax(0,1fr);gap:6px;overflow:hidden}
 aside{grid-area:2/1;display:flex;align-items:center;flex-wrap:wrap;gap:8px;align-content:start}
 #read{float:none;margin:0;min-width:140px}
 #read svg{height:124px;width:62px}
 #info{margin:0;min-width:148px;flex:1.4}
 #detail,dialog:is([data-page="4"],[data-page="3"]) #detail{grid-area:2/1;max-height:none;padding-top:5px}
 aside #detail{flex:0 0 100%;overflow:visible;order:-1}
 .equation{font-size:19px}
 #settings{font-size:15px}
 #form{padding-bottom:calc(15px + env(safe-area-inset-bottom,0px))}
}
@media(max-width:355px){#preset{max-width:30vw}header button,header select,#settings{font-size:14px}}

#read output{font-family:Arial,sans-serif;font-variant-numeric:lining-nums tabular-nums;white-space:nowrap;width:4.6ch;font-weight:700}
#read{flex:none;align-items:center;justify-content:flex-start}
#read svg{flex:none}
#close{width:38px;height:38px;min-height:38px;flex:none;padding:0}
#step[aria-pressed=false]{background:#25221e;color:var(--muted);border-color:#615649}
#step[aria-pressed=true]{background:#49361e;color:#ffdaa0;border-color:var(--gold);box-shadow:0 0 7px #ebc58c50}
#steps{background:#211e1a;color:var(--gold);border:1px solid #786143;border-radius:12px;padding:12px;max-width:92vw;margin:auto}
#steps:popover-open{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
#steps::backdrop{background:#0008}
#steps b{grid-column:1/-1}
.constant{display:flex;align-items:center;gap:6px}
.constant input{width:6em}
@media(max-width:820px){
 header h1{font-size:clamp(16px,4.8vw,20px)}
 #preset{max-width:31vw;min-width:0}
 #read{width:148px;min-width:0;align-self:start}
 #read svg{width:55px}
 #read output{font-size:29px}
 aside{display:grid;grid-template-columns:148px minmax(0,1fr);align-items:start;gap:8px}
 aside #detail{grid-column:1/-1}
 #info{min-width:0}
 #controls>.row:first-child{column-gap:3px}
 #controls #step{padding-inline:5px;min-width:64px}
 #minus,#plus{touch-action:manipulation}
}
@media(max-width:365px){#vol{width:18vw}#preset{max-width:28vw}header{gap:3px;padding-inline:6px}}

/* Pulso controls · tactile edge */
dialog button:not(:where(nav *,#close)):not(:disabled){
 -webkit-tap-highlight-color:transparent;
 box-shadow:inset 0 1px 0 #ffffff1c,inset 0 -1px 0 #0008,0 2px 3px #0005!important;
 background-image:linear-gradient(180deg,#ffffff0e,#ffffff03 52%,#00000018)!important;
 transition:box-shadow .16s ease,border-color .16s ease,color .16s ease,background-color .16s ease;
}
dialog button:not(:where(nav *,#close)):not(:disabled):focus-visible{outline:2px solid #ebc58c!important;outline-offset:1px}
@media(hover:hover) and (pointer:fine){
 dialog button:not(:where(nav *,#close)):not(:disabled):enabled:hover,dialog button:not(:where(nav *,#close)):not(:disabled):not(button):hover{
 border-color:#d6a565!important;
 box-shadow:inset 0 1px 0 #ffffff25,inset 0 0 0 1px #d6a56522,0 3px 7px #0006!important;
 }
 dialog button:not(:where(nav *,#close)):not(:disabled):hover .pulso-icon-wrap{animation:studio-nudge .36s ease-out}
}
dialog button:not(:where(nav *,#close)):not(:disabled):is(:active,[aria-pressed=true],[aria-expanded=true],.on,.active,.selected){
 border-color:#d6a565!important;
 box-shadow:inset 0 0 0 1px #d6a56522,inset 0 2px 5px #0006,0 1px 0 #ffffff0e!important;
}
dialog button:not(:where(nav *,#close)):not(:disabled):active{background-image:linear-gradient(#d6a56522,#d6a56522)!important;transition-duration:60ms}
dialog button:not(:where(nav *,#close)):not(:disabled):is(:active,:focus-visible) .pulso-icon-wrap{animation:studio-nudge .36s ease-out}
@keyframes studio-nudge{0%,100%{transform:none}42%{transform:translateY(-2px) rotate(-7deg)}72%{transform:rotate(4deg)}}
@media(prefers-reduced-motion:reduce){dialog button:not(:where(nav *,#close)):not(:disabled){transition:none}dialog button:not(:where(nav *,#close)):not(:disabled) .pulso-icon-wrap{animation:none!important}}

dialog nav button[aria-pressed=true],dialog nav button.on{color:#ebc58c!important;border-bottom-color:#d6a565!important}
dialog nav button:active{background:#482518}
@media(max-width:820px){dialog #controls{padding-bottom:max(24px,calc(env(safe-area-inset-bottom) + 8px))}}header #exit,header #close{display:inline-grid;place-items:center;width:38px;height:38px;min-height:38px;flex:none;padding:0;background:#161616;border:1px solid #786044;border-radius:8px;color:#ebc58c}
header #exit:hover,header #close:hover{background:#2d2216;border-color:#d6a565}
.pulso-icon-wrap{display:inline-flex;vertical-align:middle;align-items:center;justify-content:center}
.pulso-icon{width:1.25em;height:1.25em}
header :is(#exit,#close) svg{width:22px;height:22px}
header h1:focus{outline:none}header{border-bottom:1px solid #574329;z-index:10}
nav button[aria-pressed=true]{color:#ebc58c;background:#2d2216;border-color:#d6a565}
input[type=range]{accent-color:#d6a565}

header #close{
 box-sizing:border-box!important;display:inline-flex!important;justify-content:center!important;align-items:center!important;
 width:40px!important;height:40px!important;min-width:40px!important;min-height:40px!important;flex:none!important;
 padding:0!important;border-radius:9px!important;border:1px solid #62584c!important;background:#25221e!important;
 color:#f5f1e9!important;box-shadow:none!important;cursor:pointer!important;line-height:1!important
}
header #close .pulso-icon-wrap{display:inline-flex;align-items:center;justify-content:center;margin:0!important;width:22px!important;height:22px!important}header #close svg{width:22px!important;height:22px!important;fill:none;stroke:currentColor;stroke-width:1.8}header #close:is(:hover,:focus-visible){border-color:#d6a565!important;color:#ebc58c!important}
@media(min-width:769px) and (min-height:501px){
 dialog[open]{width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;border:0;border-radius:0}
 dialog[open]>main,dialog[open]>nav{max-width:1260px;margin-inline:auto}}dialog>header{position:sticky;top:0;background:#161616}
@media(max-width:365px){
 dialog>header{display:grid;grid-template-columns:auto minmax(0,1fr) auto 32px 40px;gap:4px}
 dialog>header h1{font-size:15px}dialog>header #preset{width:100%;max-width:none}
 dialog>header :is(button,select){padding:4px 2px;font-size:13px}
}
</style>
<dialog aria-label="酸鹼滴定">
<header><h1 tabindex="-1" autofocus>酸鹼滴定</h1><select id="preset" aria-label="快速組合">${options([...presets.map(q=>q[0]),'自訂組合'])}</select><button id="settings" aria-label="溶液設定">溶液設定</button><button id="close" aria-label="關閉">✕</button></header>
<nav>${tabs.map((t,i)=>`<button data-tab="${i}">${t}</button>`).join('')}</nav>
<main>
<div class="bar"><span id="summary"></span><select id="dye" aria-label="指示劑">${options(dyes.map(d=>d[0]))}</select></div>
<div id="grid"><section>
<div class="bar" id="tools"></div>
<svg id="plot" role="img" aria-label="滴定曲線，點選或拖曳可調整加入體積"></svg>
</section>
<aside><div id="read">
<svg viewBox="0 0 120 230" role="img" aria-label="滴定管和錐形瓶">
<defs><linearGradient id="glass"><stop stop-color="#eefaff" stop-opacity=".4"/><stop offset=".23" stop-color="#ceeaff" stop-opacity=".05"/><stop offset=".8" stop-color="#dff6ff" stop-opacity=".18"/><stop offset="1" stop-color="#fff" stop-opacity=".45"/></linearGradient>
<clipPath id="flask"><path d="M44 124V150L10 209Q4 222 19 222H101Q116 222 110 209L76 150V124Z"/></clipPath></defs>
<path d="M52 3H68V85L62 98V108H58V98L52 85Z" fill="url(#glass)" stroke="#ddd"/>
<rect x="54" width="12" id="tube" fill="#a5dee6" opacity=".65"/>
<path d="${Array.from({length:15},(_,i)=>'M52 '+(7+i*5)+'h'+(i%5?6:11)).join('')}" stroke="#fff"/>
<path d="M42 87h36" stroke="#ebc58c" stroke-width="6"/><circle id="drop" cx="60" cy="113" r="3" fill="#b3dfea"/>
<g clip-path="url(#flask)"><rect id="liquid" width="120" height="100"/><ellipse id="surface" cx="60" rx="55" ry="3" fill="#fff7"/><rect y="120" width="120" height="110" fill="url(#glass)"/></g>
<path d="M44 124V150L10 209Q4 222 19 222H101Q116 222 110 209L76 150V124M39 124H81M25 207h21M32 195h10M39 183h12M45 171h8" fill="none" stroke="#e1edf3" stroke-width="2"/>
</svg><div><small>pH</small><output id="ph"></output><span id="color"></span><br><small id="poh"></small></div></div>
<div id="info"></div></aside><div id="detail"></div></div>
<div id="controls"><div class="row"><button id="play">▶ 滴定</button><input type="range" id="slide" aria-label="加入體積"><button id="minus" aria-label="減少一滴">−</button><input id="vol" aria-label="加入毫升數" type="number" min="0" step="any"> mL <button id="plus" aria-label="增加一滴">＋</button><button id="step" aria-pressed="false" title="選擇滴定步距，再按一次取消">1 mL</button></div><div id="jumps" class="row"></div></div>
<form id="form" hidden></form>
<div id="steps" popover="auto"><b>每次加入（mL）</b>${[.01,.02,.05,.1,.2,.5,1].map(x=>'<button data-dose="'+x+'">'+x+'</button>').join('')}</div></main></dialog>`;
let state={a:0,b:0,ca:.1,cb:.1,start:25,down:false};
let m,v=0,tab=0,zone=0,target=1,mode=0,timer,axis,points,ref,ends;
$('preset').options[6].disabled=true;$('preset').options[6].hidden=true;$('preset').value=2;$('dye').value=2;
const aside=root.querySelector('aside');
let snap=0,previous=0;
function setDose(x){
 stop();snap=x;
 $('step').setAttribute('aria-pressed',!!x);
 if(x)$('step').textContent=x+' mL';
 $('steps').hidePopover();
}
$('step').onclick=()=>{stop();if(snap)setDose(0);else $('steps').showPopover()};
$('steps').onclick=e=>{if(e.target.dataset.dose)setDose(+e.target.dataset.dose)};
function slideTo(x){
 setVolume(!snap||x>=m.max?x:short(Math.round(x/snap)*snap));
}
$('settings').onclick=()=>{if(tab===5)view(previous);else{previous=tab;view(5)}};
const dlg=root.querySelector('dialog');
const dye=()=>dyes[+$('dye').value];
const eq=()=>target*m.unit;
function configure(){
 m=model(state);v=0;zone=0;target=1;mode=0;
 ref=model({...state,a:0,b:0});
 const xs=Array.from({length:401},(_,i)=>i*m.max/400);
 for(let j=1;j<=m.count;j++)for(let i=-6;i<=6;i++){
   const d=10**(-Math.abs(i)-1);
   xs.push((j+d)*m.unit,(j-d)*m.unit,j*m.unit);
 }
 points=[...new Set(xs)].sort((x,y)=>x-y).map(x=>[x,m.ph(x),ref.ph(x)]);
 ends=dyes.map(([,lo,hi])=>[lo,(lo+hi)/2,hi].map(m.volume));
 const {down,ca,cb,start}=state;
 const acid=ca+' M '+m.acid[1],base=cb+' M '+m.base[1];
 $('summary').innerHTML=`滴入 <b>${down?acid:base}</b><br>瓶內 ${down?base:acid} · ${start} mL`;
 $('slide').max=$('vol').max=m.max;
 $('slide').step='any';
 view(0);
}
function stop(){clearInterval(timer);timer=null;$('play').textContent='▶ 滴定'}
const compact=matchMedia('(max-width:820px)');
function arrange(){
 const detail=$('detail');
 const parent=compact.matches&&tab<3?aside:$('grid');
 if(detail.parentNode!==parent)parent.append(detail);
}
compact.addEventListener('change',arrange);
function view(t){
 stop();tab=t;dlg.scrollTop=0;arrange();
 root.querySelectorAll('nav button').forEach((b,i)=>b.setAttribute('aria-pressed',i===tab));
 $('grid').hidden=$('controls').hidden=$('dye').hidden=t===5;
 $('form').hidden=t!==5;dlg.dataset.page=t;
 aside.scrollTop=0;$('detail').scrollTop=0;$('form').scrollTop=0;
 $('read').hidden=t>=3;
 $('settings').setAttribute('aria-pressed',t===5);
 const z=m.zones[zone];
 $('tools').innerHTML=[
 `<h2>滴定曲線</h2><select id="mode" aria-label="曲線模式">${options(['完整曲線','強酸強鹼對照','微分 |dpH/dV|','當量點放大'])}</select>`,
 z?`<select id="zone" aria-label="緩衝對">${options(m.zones.map(q=>q.x+' / '+q.y))}</select>`:'<h2>緩衝條件</h2>',
 '<h2>變色中點與當量點</h2>','<h2>平衡濃度</h2>','<button id="formula"></button><button id="answer">答案</button>'][t]||'';
 if(m.count>1&&(t===2||t===0&&mode===3))$('tools').innerHTML+=`<select id="target" aria-label="目標當量點">${options(Array.from({length:m.count},(_,i)=>'第 '+(i+1)+' 當量點'))}</select>`;
 if($('target')){$('target').value=target-1;$('target').onchange=e=>{target=+e.target.value+1;setVolume(eq())}}
 if($('mode')){$('mode').value=mode;$('mode').onchange=e=>{mode=+e.target.value;if(mode===3)v=eq();view(0)}}
 if($('zone')){$('zone').value=zone;$('zone').onchange=e=>{zone=+e.target.value;v=m.zones[zone].mid;view(1)}}
 if(t===5){settings();return}
 $('tools').insertAdjacentHTML('beforeend','<span id="live"></span>');
 if(t===1||t===4){
   if(t===1&&z)$('tools').insertAdjacentHTML('beforeend','<button id="formula"></button>');
   if($('formula'))$('formula').onclick=()=>{logarithm=!logarithm;render()};
   if(t===4)$('answer').onclick=()=>{hideAnswer=!hideAnswer;render()};
 }
 const jump=(x,s)=>`<button data-v="${x}">${s}</button>`;
 $('jumps').innerHTML=jump(0,'起始')+Array.from({length:m.count},(_,i)=>{
   const n=m.count>1?'第'+(i+1)+'段':'';
   return jump((i+.5)*m.unit,n+'半當量')+jump((i+1)*m.unit,m.count>1?'第'+(i+1)+'當量點':'當量點');
 }).join('')+jump(m.max,'過量');
 render();
}
function setVolume(x){
 stop();if(Number.isFinite(x))v=clamp(x,0,m.max);render();
}
function graph(p){
 const svg=$('plot'),W=svg.clientWidth,H=svg.clientHeight;
 if(!W||!H)return;
 const zoom=mode===3;
 const radius=Math.min(.25,m.unit/2);
 const [l,r]=zoom?[eq()-radius,eq()+radius]:[0,m.max];
 const bottom=0,top=14;
 const X=x=>45+(W-65)*(x-l)/(r-l),Y=y=>H-40-(H-70)*(y-bottom)/(top-bottom);
 axis={l,r,X};
 const text=(x,y,s,c='#cec6ba',a='middle')=>`<text x="${x}" y="${y}" fill="${c}" font-size="16" text-anchor="${a}">${s}</text>`;
 const line=(x,y,u,w,c='#413e38',dash='')=>`<path d="M${x} ${y}L${u} ${w}" stroke="${c}" stroke-dasharray="${dash}"/>`;
 const poly=(rows,c,dash='')=>`<polyline points="${rows.map(([x,y])=>X(x)+','+Y(y)).join(' ')}" fill="none" stroke="${c}" stroke-width="3" stroke-dasharray="${dash}"/>`;
 const mint='#7ed6c0',gold='#ebc58c';
 let g=`<defs><clipPath id="area"><rect x="45" y="30" width="${W-65}" height="${H-70}"/></clipPath></defs>`+text(19,19,'pH')+text(W-1,19,'mL',gold,'end');
 const ticks=7;
 for(let i=0;i<=ticks;i++){
   const y=bottom+(top-bottom)*i/ticks;
   g+=line(41,Y(y),45,Y(y))+text(40,Y(y)+5,short(y),undefined,'end');
 }
 const steps=W<480?(r>=100||zoom?2:3):W<700?4:6;
 for(let i=0;i<=steps;i++){
   const x=l+(r-l)*i/steps;
   g+=line(X(x),H-36,X(x),H-40)+text(X(x),H-12,+fmt(x,2),undefined,i===steps?'end':'middle');
 }
 g+='<g clip-path="url(#area)">';
 const [,lo,hi]=dye();
 g+=`<rect x="45" width="${W}" y="${Y(hi)}" height="${Y(lo)-Y(hi)}" fill="#ebc58c25"/>`;
 for(const q of m.zones)g+=`<rect x="${X(q.lo)}" width="${X(q.hi)-X(q.lo)}" y="30" height="${H-70}" fill="#7ed6c013"/>`;
 g+=line(45,30,45,H-40,'#797267')+line(45,H-40,W-20,H-40,'#797267');
 for(let j=1;j<=m.count;j++){
   const x=j*m.unit,h=x-m.unit/2;
   const y=Y(m.ph(x)),half=Y(m.ph(h));
   if(x>=l&&x<=r)g+=line(45,y,X(x),y,gold,'6 5');
   if(h>=l&&h<=r)g+=line(X(h),half,X(h),H-40,mint,'3 5')+line(45,half,X(h),half,mint,'3 5');
 }
 const rows=zoom?Array.from({length:241},(_,i)=>{const x=l+(r-l)*i/240;return [x,m.ph(x)]}):points;
 if(mode===1)g+=poly(points.map(([x,,y])=>[x,y]),'#c5bdb2','7 6');
 if(mode===2){
   const slope=points.map(([x],i)=>{const [a,y]=points[Math.max(0,i-1)],[b,u]=points[Math.min(points.length-1,i+1)];return [x,Math.abs((y-u)/(a-b))]});
   const peak=Math.max(...slope.map(q=>q[1]));
   g+=poly(slope.map(([x,y])=>[x,13*y/peak]),'#f3a79e');
 }
 g+=poly(rows,mint);
 let labels='';
 for(let j=1;j<=m.count;j++){
   const x=j*m.unit;
   if(x<l||x>r)continue;
   g+=line(X(x),30,X(x),H-40,gold,'6 5')+`<circle cx="${X(x)}" cy="${Y(m.ph(x))}" r="5" fill="${gold}"/>`;
   labels+=text(X(x),19,(m.count>1?'第'+j:'')+'當量',gold);
 }
 if(v>=l&&v<=r)g+=line(X(v),Y(p),X(v),H-40,'white','3 3');
 svg.innerHTML=g+'</g>'+labels+(v>=l&&v<=r?`<circle cx="${X(v)}" cy="${Y(p)}" r="7" stroke="#161513" stroke-width="3" fill="white"/>`:'');
}
function paint(p){
 const [name,l,h,a,b,c,d]=dye(),t=clamp((p-l)/(h-l),0,1);
 const mid=['#ff8e28','#ff8e28','#4bac56','#ffa5ce'][+$('dye').value];
 const mix=(u,w,r)=>'rgb('+[1,3,5].map(i=>Math.round(parseInt(u.slice(i,i+2),16)*(1-r)+parseInt(w.slice(i,i+2),16)*r)).join(',')+')';
 const y=201-37*v/m.max;
 $('tube').setAttribute('y',6+76*v/m.max);$('tube').setAttribute('height',76*(1-v/m.max));
 $('surface').setAttribute('cy',y);$('liquid').setAttribute('y',y);
 $('liquid').setAttribute('fill',t<.5?mix(c,mid,t*2):mix(mid,d,t*2-1));
 $('liquid').setAttribute('opacity',name==='酚酞'?.15+.85*Math.sqrt(t):.94);
 $('color').textContent=t===0?a+'色':t===1?b+'色':'變色中';
 $('ph').textContent=fmt(p);$('poh').textContent='pOH '+fmt(14-p);
}
let logarithm=false,hideAnswer=false;
const frac=(x,y)=>'<span class="fr"><span>'+x+'</span><span>'+y+'</span></span>';
const sig=x=>+x.toPrecision(4);
function buffer(k,base,acid,alkali){
 const [u,w]=alkali?[acid,base]:[base,acid];
 const pk=alkali?14-k:k;
 const label=alkali?'pOH':'pH',ion=alkali?'OH⁻':'H⁺';
 if(!u||!w)return '尚無這組緩衝物種。';
 const value=pk+Math.log10(u/w);
 return (logarithm?label+' = '+fmt(pk)+' + log '+frac(sig(u),sig(w)):
 '['+ion+'] = '+Number((10**-pk).toPrecision(4)).toExponential().replace('e-',' × 10<sup>−')+'</sup> × '+frac(sig(w),sig(u))+' M')+
 (tab===4&&hideAnswer?'':'<p>'+label+' ≈ '+fmt(value)+(alkali?'，pH ≈ 14 − '+fmt(value):'')+'</p>');
}
function lesson(p,ions){
 const {a,b,ca,cb,start,down}=state;
 const av=down?v:start,bv=down?start:v,A=ca*av,B=cb*bv,V=start+v;
 const ka=m.acid[2],kb=m.base[2],count=m.count;
 const F=i=>i===0?m.acid[1]:m.acid[i+2];
 const end=Math.abs(B-count*A)<1e-10;
 const n=x=>'<mn>'+Number(x.toPrecision(6))+'</mn>';
 const op=x=>'<mo>'+x+'</mo>', word=x=>'<mtext>'+x+'</mtext>';
 const mul=op('×'),plus=op('+'),minus=op('−'),equal=op('=');
 const pow=x=>'<msup><mn>10</mn><mrow>'+(x<0?minus:'')+n(Math.abs(x))+'</mrow></msup>';
 const fraction=(x,y)=>'<mfrac><mrow>'+x+'</mrow><mrow>'+y+'</mrow></mfrac>';
 const rootOf=x=>'<msqrt>'+x+'</msqrt>';
 const math=x=>'<div class="equation"><math display="block"><mrow>'+x+'</mrow></math></div>';
 const sci=x=>{const [u,e]=x.toExponential(2).split('e');return (+u===1?'':n(+u)+mul)+pow(+e)};
 const square=x=>'<msup><mrow>'+x+'</mrow><mn>2</mn></msup>';
 const par=x=>op('(')+x+op(')');
 const num=x=>x&&Math.abs(x)<.001?sci(x):n(x);
 function solve(K,C,S=0){
   const L=K+S,D=K*C,X=word('x');
   const root=2*D/(L+Math.sqrt(L*L+4*D));
   const disc=(u,w)=>fraction(minus+u+plus+rootOf(square(par(u))+plus+n(4)+mul+w),n(2));
   const weak=oh?'Kb':'Ka';
   decision+='<p>令 x = '+(oh?'[OH⁻]':'[H⁺]')+'，保留分母中的 x。</p>'+
    math(word(weak)+equal+fraction(S?X+par(num(S)+plus+X):square(X),num(C)+minus+X)+equal+sci(K))+
    math(square(X)+plus+par(S?num(S)+plus+sci(K):sci(K))+X+minus+sci(K)+mul+num(C)+equal+n(0))+
    math(square(X)+plus+num(L)+X+minus+num(D)+equal+n(0))+
    '<p>寫成 x² + bx − c = 0，取正根</p>'+math(X+equal+disc(word('b'),word('c')))+
    math(word('b')+equal+num(L)+op(',' )+word('c')+equal+num(D))+
    math(X+equal+disc(num(L),num(D)));
   return -Math.log10(root);
 }
 const acid=n(ca)+mul+n(av),base=n(cb)+mul+n(bv),volume=n(start)+plus+n(v);
 const label=oh=>word(oh?'[OH⁻]':'[H⁺]');
 let decision='',method='',estimate,oh=false,expr='',title='',symbol='',table='';
 if(a&&b&&v>0){
   title='弱酸與弱鹼的平衡';
   method=F(0)+' + '+m.base[1]+' ⇌ '+F(1)+' + '+m.base[3]+
   '<p>先求混合後的形式濃度，再由電荷平衡求出 h = [H⁺]。</p>'+
   math(word('Cₐ')+equal+fraction(acid,volume)+equal+n(A/V)+word(' M'))+
   math(word('Cᵦ')+equal+fraction(base,volume)+equal+n(B/V)+word(' M'))+
   math(word('h')+plus+fraction(n(B/V)+word(' h'),word('h')+plus+pow(kb-14))+equal+fraction(pow(-14),word('h'))+plus+fraction(n(A/V)+mul+pow(-ka[0]),word('h')+plus+pow(-ka[0])));
 }else{
   const j=Math.min(count-1,Math.floor(B/A+1e-10)||0);
   const rem=Math.max(0,B-j*A),used=Math.min(rem,A);
   const left=b?m.base[1]:a?F(j):'H⁺',right=b?'H⁺':'OH⁻';
   const product=b?m.base[3]:a?F(j+1):'H₂O';
   const U=b?B:A,W=b?A:rem;
   if(v>0){
     const row=(name,...nums)=>'<tr><td>'+name+'</td>'+nums.map(x=>'<td>'+sig(Math.abs(x)<1e-10?0:x)+'</td>').join('')+'</tr>';
     table='<p>'+left+' + '+right+' → '+product+(a?' + H₂O':'')+'</p>'+
      '<table><tr><th>mmol</th><th>'+left+'</th><th>'+right+'</th>'+(a||b?'<th>'+product+'</th>':'')+'</tr>'+
      row('反應前',U,W,...(a||b?[0]:[]))+row('變化',-used,-used,...(a||b?[used]:[]))+row('反應後',U-used,W-used,...(a||b?[used]:[]))+'</table>';
   }
   if(!a&&!b&&end){
     title='強酸與強鹼恰好中和（25 °C）';symbol=rootOf(word('Kw'));expr=rootOf(pow(-14));estimate=7;
   }else if((!b&&B>count*A&&!end)||(!a&&A>B&&!end)){
     oh=B>count*A;
     title=v?'過量的強'+(oh?'鹼':'酸'):'起始強'+(oh?'鹼':'酸');
     const need=(count>1?n(count)+mul:'')+acid;
     symbol=fraction(word('剩餘毫莫耳數'),word('總體積（mL）'));
     expr=v?fraction(oh?base+minus+need:acid+minus+base,volume):n(down?cb:ca);
     const x=Math.abs(B-count*A)/V;
     estimate=oh?14+Math.log10(x):-Math.log10(x);
   }else if(count>1&&j>0&&rem<1e-10){
     title='第 '+j+' 當量點 · '+F(j)+' 為兩性物種';
     symbol=rootOf(word('Kₐ'+j)+mul+word('Kₐ'+(j+1)));
     expr=rootOf(pow(-ka[j-1])+mul+pow(-ka[j]));
     estimate=(ka[j-1]+ka[j])/2;
   }else if(end||!v){
     oh=end?!!a:down;
     const pk=end?(b?kb:ka.at(-1)):down?kb:ka[0];
     title=end?'當量點 · 共軛'+(oh?'鹼':'酸')+'水解':'起始弱'+(oh?'鹼':'酸')+'解離';
     symbol=rootOf(word('C')+mul+(end?fraction(word('Kw'),word(b?'Kb':'Ka')):word(oh?'Kb':'Ka')));
     const C=(end?(a?A:B):(down?B:A))/V;
     const K=Number((10**(-(end?14-pk:pk))).toPrecision(12));
     const limit=1000*K,ok=C>limit*(1+1e-12),key=oh?'Kb':'Ka';
     decision=(count>1?'<p>此步只考慮主要的解離或水解，平衡值則包含各段反應。</p>':'')+
       math(word('C₀')+equal+(end?fraction(a?acid:base,volume)+equal:'')+num(C)+word(' M'))+
       math(word(key)+equal+(end?fraction(pow(-14),sci(10**-pk))+equal:'')+sci(K))+
       math(word('1000 '+key)+equal+n(1000)+mul+sci(K)+equal+num(limit))+
       '<em>C₀ '+(ok?'&gt;':'≤')+' 1000 '+key+'，'+(ok?'可省略 C₀ − x 中的 x':'不可省略 x')+'</em>';
     let val;
     if(ok){
       expr=rootOf(end?fraction(a?acid:base,volume)+mul+fraction(pow(-14),sci(10**-pk)):n(down?cb:ca)+mul+sci(K));
       val=-Math.log10(Math.sqrt(C*K));
     }else val=solve(K,C);
     estimate=oh?14-val:val;
   }else{
     oh=!!b;
     const pk=b?kb:ka[j],weak=b?base:acid,strong=b?acid:base;
     const times=i=>(i>1?n(i)+mul:'')+weak;
     const remaining=times(j+1)+minus+strong,formed=j?strong+minus+times(j):strong;
     const ratio=(U-used)/used;
     estimate=oh?14-pk+Math.log10(ratio):pk-Math.log10(ratio);
     title=(count>1?'第 '+(j+1)+' 段 · ':'')+(oh?'弱鹼與共軛酸':'弱酸與共軛鹼')+'共存';
     symbol=word(oh?'Kb':'Ka')+mul+fraction(word('剩餘量'),word('生成量'));
     expr=sci(10**-pk)+mul+fraction(remaining,formed);
     const K=10**-pk,C=(U-used)/V,S=used/V;
     if(C<=1000*K||K*ratio>.03*Math.min(C,S)){
       expr='';
       decision='<p>中和後已有共軛'+(oh?'酸':'鹼')+'，需同時考慮兩者的濃度變化。</p>'+
         math(word('剩餘濃度')+equal+fraction(remaining,volume))+
         math(word('生成濃度')+equal+fraction(formed,volume));
       const value=solve(K,C,S);
       estimate=oh?14-value:value;
     }
     if(logarithm&&expr)method=math(word(oh?'pOH':'pH')+op('≈')+n(pk)+plus+word('log ')+fraction(formed,remaining));
   }
 }
 const bad=estimate!=null&&Math.abs(estimate-p)>.03;
 const h=bad?p:estimate??p,ion=10**(oh?h-14:-h);
 let out='<b>'+title+'</b>';
 out+=decision;
 if(expr)out+=math(label(oh)+op('≈')+symbol)+math(label(oh)+op('≈')+expr);
 out+=method;
 if(!hideAnswer){
   if(bad)out+='<p>單步估算 pH ≈ '+fmt(estimate)+'，與完整平衡差異較大。以下依完整平衡換算。</p>';
   out+=math(label(oh)+op('≈')+sci(ion)+word(' M'))+
     math(word(oh?'pOH':'pH')+equal+minus+word('log')+op('(')+sci(ion)+op(')')+op('≈')+n(+fmt(oh?14-h:h)));
   if(oh)out+=math(word('pH')+equal+n(14)+minus+n(+fmt(14-h))+op('≈')+n(+fmt(h)));

   out+='<em>平衡計算 pH = '+fmt(p)+'</em>';
 }
 return out+table;
}
function render(){
 if(tab===5||!dlg.open)return;
 const {p,ions}=m.at(v),[name,lo,hi,ac,ba]=dye();
 $('vol').value=short(v);$('slide').value=v;
 paint(p);
 const n=v/m.unit,j=Math.round(n);
 const atEq=j>0&&j<=m.count&&Math.abs(n-j)<1e-8;
 const active=m.zones.find(q=>v>=q.lo&&v<=q.hi);
 const stage=v===0?'滴定前':atEq?(m.count>1?'第 '+j+' ':'')+'當量點':n>m.count?'滴定液過量':active?'緩衝區':n<1?'第一當量點前':'第 '+Math.ceil(n)+' 段';
 let info=`<b>${stage}</b><p>${name}　pH ${lo}–${hi}<br>${state.down?ba:ac}色 → ${state.down?ac:ba}色</p>`;
 let detail='';
 graph(p);
 $('live').textContent=tab===4&&hideAnswer?'pH ?':'pH '+fmt(p);
 if($('formula'))$('formula').textContent=logarithm?'對數式':'平衡式';
 if($('answer'))$('answer').textContent=hideAnswer?'顯示答案':'隱藏答案';
 if(!tab){
   const q=atEq?j:Math.min(m.count,Math.floor(n)+1);
   const midpoint=ends[+$('dye').value][1];
   const early=midpoint!==null&&v>=midpoint-1e-8&&v<m.unit-.1;
   const desc=early?'指示劑已達變色中點，但距第一當量點還有 '+fmt(m.unit-v)+' mL。':atEq?(m.count===3&&j===3?'磷酸第三步解離很弱，這裡沒有清楚的 pH 突躍。':m.count>1?'逐步中和時，各當量點的 pH 不同。':!state.a&&!state.b?'強鹼滴強酸恰好中和，25 °C 時呈中性。':!state.a?'共軛酸釋出 H⁺，溶液呈酸性。':!state.b?'共軛鹼與水反應產生 OH⁻，溶液呈鹼性。':'酸鹼性取決於兩者的相對強弱。'):
   active?`${active.x} 和 ${active.y} 共存。切到「緩衝區」看比例如何變化。`:
   n>m.count?'滴定液已過量，觀察再加一滴時的 pH 變化。':state.a&&state.b?'弱酸與弱鹼的突躍通常較小，靠顏色較難判斷終點。':'點按曲線或拖動滑桿，觀察錐形瓶的顏色。';
   info+=`<p>${desc}</p>`;
   detail=`<div class="row"><em>${m.zones.length?'綠底為緩衝區':'綠線為 pH'}</em><b>金色橫帶為變色範圍</b></div>`+
   (mode===1?'<p>灰虛線為相同濃度下的 HCl 與 NaOH 滴定。</p>':mode===2?'<p>粉線為 |dpH/dV|，按峰值縮放，僅比較陡峭程度。</p>':'')+
   (mode===3&&Math.abs(v-eq())>Math.min(.25,m.unit/2)?'<p>目前體積在放大範圍外。</p>':'')+
   `<p>${m.count>1?'第 '+q+' ':''}當量點　<b>${short(q*m.unit)} mL</b>　pH ${fmt(m.ph(q*m.unit))}</p>`;
 }else if(tab===1){
   const z=m.zones[zone];
   if(z){
     const conc=x=>ions.find(i=>i[0]===x)[1];
     const ratio=conc(z.y)/conc(z.x);
     const total=conc(z.x)+conc(z.y);
     detail=`<b>pKa ${fmt(z.k)}</b>　<em>${fmt(z.lo)}–${fmt(z.hi)} mL</em>　共軛鹼與酸的濃度比約在 1/10 到 10 之間。
     <p>平衡濃度（M）</p>${buffer(z.k,conc(z.y),conc(z.x),z.x===m.base[3])}
     <button data-v="${z.mid}">跳到等濃度點</button> ${v<z.lo||v>z.hi?'目前不在此緩衝區':''}`;
     info=`<b>${z.x} / ${z.y}</b><p>${state.down?z.y+' 接受 H⁺，生成 '+z.x:z.x+' 供出 H⁺ 與 OH⁻ 中和，生成 '+z.y}。</p>`+
     (total?[z.x,z.y]:[]).map(x=>{const pct=100*conc(x)/(conc(z.x)+conc(z.y));return `${x}　${fmt(pct,1)}%<div class="track"><div style="width:${pct}%"></div></div>`}).join('')+
     `<p>${ratio>.98&&ratio<1.02?'兩者幾乎等量，pH ≈ pKa。':'兩者都有足夠的量時，加入少量酸或鹼，pH 變化較小。'}</p>`;
   }else detail='這組條件下沒有適用的共軛酸鹼緩衝區。選「強酸滴弱鹼」，觀察氨和銨離子的作用。';
 }else if(tab===2){
   const x=eq(),range=[m.ph(Math.max(0,x-.1)),m.ph(x+.1)].sort((a,b)=>a-b);
   const diff=u=>u===null?'未達中點':Math.abs(u-x)<.0005?'差 < 0.001':(u<x?'早 ':'晚 ')+fmt(Math.abs(u-x),3);
   detail=`<p>理論當量點 <b>${short(x)} mL</b>　pH ${fmt(m.ph(x))}</p>
   <div class="line"><span>指示劑</span><span>變色 pH</span><span>偏差 (mL)</span></div>`+
   dyes.map(([s,l,h],i)=>`<div class="line"><button data-d="${i}" aria-pressed="${s===name}">${s}</button><span>${l}–${h}</span><span>${diff(ends[i][1])}</span></div>`).join('')+
   `<p class="note">當量點前後 0.10 mL 對應 pH ${fmt(range[0])}–${fmt(range[1])}。變色範圍越集中在這段內，越容易判讀。</p>
   <p class="note">當量點由反應莫耳數比決定。實驗終點由肉眼判色，表中以變色範圍的 pH 中點估算。</p>`;
   const [a,u,b]=ends[+$('dye').value];
   info+=`<p>${name}變色區間<br>${(state.down?[b,a]:[a,b]).map(q=>q===null?'範圍外':fmt(q,3)).join(' → ')} mL</p>`;
   if(u!==null)info+=`<p><button data-v="${u}">跳到變色中點</button></p><p>${Math.abs(u-x)<=.1?'中點接近當量點。':u<x?'若在變色中點停止，還差 '+fmt(x-u,2)+' mL 才到當量點。':'若在變色中點停止，已超過當量點 '+fmt(u-x,2)+' mL。'}</p>`;
   else info+='<p>這段滴定無法到達變色中點。</p>';
 }else if(tab===4){
   detail=lesson(p,ions);info='每滴 0.05 mL，估算採高中常用近似。';
 }else{
   const sci=x=>{const [a,b]=x.toExponential(2).split('e');return a+' × 10<sup>'+Number(b)+'</sup>'};
   detail='<div class="line"><span>物種</span><span>濃度 (M)</span><span>同組占比</span></div>'+
    [...ions,['H⁺',10**-p],['OH⁻',10**(p-14)]].map(([x,c,f])=>`<div class="line"><b>${x}</b><span>${sci(c)}</span><span>${f===undefined||c===0?'—':fmt(f*100,1)+'%'}</span></div>`).join('')+
    '<p class="note">同組占比以該酸或鹼各型態的總濃度為分母。</p>';
   info=`<b>混合後 ${short(state.start+v)} mL</b><p>25 °C，混合後的體積以兩溶液的體積相加計算，忽略指示劑的用量。</p>`+
   (state.a===2?'H₂CO₃* 包含溶解的 CO₂，假設氣體不逸散。':'');
 }
 if(tab===3)detail+='<p>'+info+'</p>';
 $('info').innerHTML=info;$('detail').innerHTML=detail;
}
function settings(){
 const f=$('form');
 const parts=k=>Number((10**(-k)).toPrecision(8)).toExponential().split('e');
 const constant=(label,key,exp,k)=>{
   const [u,e]=parts(k);
   return '<div>'+label+'<div class="constant"><input aria-label="'+label+' 係數" type="number" min="1" max="9.99999999" step="any" required name="'+key+'" value="'+u+'"> × 10<sup><input aria-label="'+label+' 指數" type="number" min="-12" max="-1" required name="'+exp+'" value="'+e+'"></sup></div></div>';
 };
 const pretty=k=>parts(k).join(' × 10^');

 const field=(label,key,value,min,max)=>`<label>${label}<input name="${key}" type="number" required min="${min}" max="${max}" step="any" value="${value}"></label>`;
 f.innerHTML=`<label>酸<select name="a">${options(acids.map(a=>a[0]+' '+a[1]))}</select></label>
 <label>鹼<select name="b">${options(bases.map(b=>b[0]+' '+b[1]))}</select></label>
 ${field('酸濃度 (M)','ca',state.ca,.01,1)}${field('鹼濃度 (M)','cb',state.cb,.01,1)}
 <label>滴定方向<select name="down">${options(['鹼滴入酸','酸滴入鹼'])}</select></label>
 ${field('錐形瓶起始體積 (mL)','start',state.start,10,100)}
 ${constant('自訂 Ka','pk','ae',acids.at(-1)[2][0])}${constant('自訂 Kb','bk','be',bases.at(-1)[2])}
 <p id="pkinfo"></p><p>濃度 0.01–1 M。多元酸採用強鹼滴定，以便逐段觀察。每滴以 0.05 mL 模擬。</p>
 <button class="primary">套用並重新滴定</button>`;
 const {a,b,down,pk,bk,ae,be}=f.elements;
 a.value=state.a;b.value=state.b;down.value=+state.down;
 function sync(){
   const multi=acids[a.value][2]?.length>1;
   if(multi){down.value=0;b.value=0}
   b.disabled=down.disabled=multi;
   pk.disabled=ae.disabled=pk.closest('.constant').parentNode.hidden=+a.value!==acids.length-1;
   bk.disabled=be.disabled=bk.closest('.constant').parentNode.hidden=+b.value!==bases.length-1;
   $('pkinfo').textContent=(pk.disabled?(+a.value?'Ka = '+acids[a.value][2].map(pretty).join('、'):'強酸'):'自訂弱酸')+'　'+(bk.disabled?(+b.value?'Kb = '+pretty(bases[b.value][2]):'強鹼'):'自訂弱鹼');
 }
 a.onchange=b.onchange=sync;sync();
 f.onsubmit=e=>{
   e.preventDefault();
   if(!pk.disabled)acids.at(-1)[2]=[+(-Math.log10(+pk.value)-Number(ae.value))];
   if(!bk.disabled)bases.at(-1)[2]=-Math.log10(+bk.value)-Number(be.value);
   for(const k of Object.keys(state))state[k]=+f.elements[k].value;
   state.down=!!state.down;
   $('preset').value=6;configure();
 };
}
$('preset').onchange=e=>{
 const i=+e.target.value;
 if(i===6)return;
 const [,a,b,down]=presets[i];
 state={a,b,down,start:25,ca:.1,cb:.1};
 $('dye').value=i===1?3:i===2?2:0;
 configure();
};
$('dye').onchange=render;
root.addEventListener('click',e=>{
 const {tab:t,v:x,d}=e.target.dataset;
 if(t!=null)view(+t);
 if(x!=null)setVolume(+x);
 if(d!=null){$('dye').value=d;render()}
});
$('slide').oninput=e=>slideTo(+e.target.value);
$('vol').onchange=e=>setVolume(e.target.value.trim()?Number(e.target.value):v);
$('plus').onclick=()=>{setVolume(v+.05);if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('drop').animate([{transform:'translateY(0)'},{transform:'translateY(55px)',opacity:0}],260)};
$('minus').onclick=()=>setVolume(v-.05);
$('play').onclick=()=>{
 if(timer){stop();return}
 if(v>=m.max){v=0;render()}
 $('play').textContent='Ⅱ 暫停';
 timer=setInterval(()=>{
   const next=Math.min(m.max,(Math.floor(v/m.unit+1e-8)+1)*m.unit);
   v=snap?Math.min(m.max,short(v+snap)):Math.min(next,v+m.unit/160,m.max);render();
   if(v>=m.max||(!snap&&v>=next)||(snap&&Math.abs(v-next)<1e-9))stop();
 },snap?180:50);
};
const plot=$('plot');
function drag(e){
 const {l,r,X}=axis;
 slideTo(clamp(l+(e.clientX-plot.getBoundingClientRect().left-45)/(X(r)-45)*(r-l),l,r));
}
plot.onpointerdown=e=>{plot.setPointerCapture(e.pointerId);drag(e)};
plot.onpointermove=e=>{if(plot.hasPointerCapture(e.pointerId))drag(e)};
new ResizeObserver(()=>{if(dlg.open&&tab!==5)graph(m.ph(v))}).observe(plot);
$('close').onclick=()=>dlg.close();
dlg.onclose=stop;
dlg.oncancel=e=>{if(tab===5){e.preventDefault();view(previous);$('settings').focus({preventScroll:true})}};
document.addEventListener('visibilitychange',()=>{if(document.hidden && dlg.open)stop()});
window.TitrationLab={open(){if(window.studioIcon)root.querySelector('#close').replaceChildren(window.studioIcon('x'))
 if(dlg.open)return;
 if(window.LabHost)LabHost.track(dlg,()=>dlg.close());else dlg.showModal();
 dlg.scrollTop=0;if(!m)configure();else view(0)}};
if(location.hash==='#titration')window.addEventListener('load',()=>window.TitrationLab.open());
})();
