// Orthographic instanced impostors. Each fragment intersects a sphere and, in
// cut mode, the cell half-spaces. Depth includes the exposed planar cut faces.
(()=>{
const canvas=document.createElement('canvas'),svg=document.getElementById('molecule-svg');
canvas.id='lattice';canvas.hidden=true;canvas.setAttribute('role','img');
svg.before(canvas);
const panel=document.createElement('section');
panel.id='lattice-tools';panel.hidden=true;panel.setAttribute('aria-label','晶體顯示');
panel.innerHTML='<div class="lt-info"></div><div class="lt-tabs"></div><div class="lt-steps"></div>';
viewport.append(panel);
for(const event of ['mousedown','touchstart','touchmove','touchend','wheel','dblclick'])panel.addEventListener(event,e=>e.stopPropagation());
const [info,tabs,steps]=panel.children;
const modes=['球棍','填充','配位數','分割','分層'];
let gl,gpu,cell,model,mode=0,center,layer,levels,dirty=true,failed=false,visible=false,points=[],fit=1,last='',dims=[],sizeDirty=true;
let desktop;
function init(){
 gl=canvas.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'low-power'});
 if(!gl)throw Error('WebGL2 unavailable');
 function program(vert,frag){
   const p=gl.createProgram();
   for(const [kind,src] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]]){
     const s=gl.createShader(kind);gl.shaderSource(s,'#version 300 es\nprecision highp float;\n'+src);
     gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
     gl.attachShader(p,s);gl.deleteShader(s);
   }
   gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
   const u={};for(const k of ['rot','view','planes','cuts','metal','shine','resin','textOn','plasma','halo','labelBias'])u[k]=gl.getUniformLocation(p,k);
   return {p,u,vao:gl.createVertexArray(),buf:gl.createBuffer()};
 }
 const head='uniform mat3 rot; uniform vec4 view; layout(location=0) in vec4 pos; layout(location=1) in vec3 color; out vec3 col;';
 const balls=program(head+`
 layout(location=2) in float labelIndex;flat out float labelID;uniform float halo;out vec2 uv;flat out vec4 ball;
 void main(){
 uv=vec2((gl_VertexID&1)*2-1,(gl_VertexID/2)*2-1);
 labelID=labelIndex;uv*=1.+halo;ball=pos;col=color;vec3 c=rot*pos.xyz;
 gl_Position=vec4((c.xy+uv*pos.w)*view.xy+view.zw,0.,1.);
 }`,`
 uniform mat3 rot;uniform vec4 planes[8];uniform int cuts;uniform float metal,shine,resin,plasma,textOn,halo,labelBias;uniform sampler2D letters;flat in float labelID;
 in vec2 uv;in vec3 col;flat in vec4 ball;out vec4 result;
 void main(){
 if(halo>0.){
  float opacity=(.45+.27*plasma)*exp(-pow(max(0.,length(uv)-.8)/(.39+.12*plasma),2.));
  result=vec4(col*opacity,opacity);gl_FragDepth=.99;return;
 }
 float h=1.-dot(uv,uv);if(h<0.)discard;
 float hi=sqrt(h)*ball.w,lo=-hi;
 vec3 n=vec3(uv,sqrt(h));float cap=0.;
 for(int i=0;i<8;i++){
   if(i>=cuts)break;
   vec3 v=rot*planes[i].xyz;
   float d=planes[i].w-dot(planes[i].xyz,ball.xyz)-dot(v.xy,uv)*ball.w;
   if(abs(v.z)<.00001){if(d<0.)discard;}
   else if(v.z>0.){if(d/v.z<hi){hi=d/v.z;n=v;cap=1.;}}
   else lo=max(lo,d/v.z);
 }
 if(hi<lo)discard;
 gl_FragDepth=.5-((rot*ball.xyz).z+hi)/1200.;
 float key=max(0.,dot(n,normalize(vec3(-.42,.7,.63))));
 float spec=pow(max(0.,dot(n,normalize(vec3(-.23,.37,1.)))),28.);
 float rim=pow(1.-clamp(n.z,0.,1.),3.);
 vec3 c=col*(.36+.68*key+.21*rim);
 c+=vec3(.44,.47,.5)*spec*(.75+metal*.55+shine*.4);
 c+=metal*col*.22*exp(-pow(abs(n.y+.46)*8.,2.));
 float t=length(uv+vec2(.3,-.3))/1.2;
 vec3 classic=t<.4?mix(vec3(.99),col,t/.4):mix(col,max(vec3(0.),col-.314),min(1.,(t-.4)/.6));
 c=mix(classic,c+vec3(.25*pow(spec,3.)),resin);
 if(plasma>.5)c=mix(col*(.58+.46*n.z),vec3(1.),.89*exp(-dot(uv,uv)*5.)+.35*exp(-pow(abs(length(uv)-.89)*16.,2.)));
 c=mix(c,col*(.7+.28*key)+.09,cap);
 vec2 st=uv*vec2(.56,-.56)+.5;
 vec4 ink=texture(letters,vec2((labelID+clamp(st.x,.01,.99))*.5,clamp(st.y,.01,.99)),labelBias);
 if(textOn>.5&&cap==0.&&all(lessThan(abs(uv),vec2(.88))))c=c*(1.-ink.a)+ink.rgb;
 result=vec4(c,1.);
 }`);
 // A tapered highlight follows the round cross section of each strut.
 const lines=program(head+`
 layout(location=2) in vec3 endPt;
 out float across;out float depth;flat out vec2 slope;
 void main(){
   vec3 a=rot*pos.xyz,b=rot*endPt;
   vec3 axis=b-a;float l=max(.0001,length(axis.xy));
   vec2 normal=vec2(-axis.y,axis.x)/l;
   across=float(gl_VertexID&1)*2.-1.;
   vec3 c=mix(a,b,float(gl_VertexID/2));
   gl_Position=vec4((c.xy+normal*pos.w*across)*view.xy+view.zw,0.,1.);
   depth=c.z;slope=vec2(pos.w*length(axis)/l,dot(normal,vec2(-.48,.8)));col=color;
 }`,`
 uniform float resin;in vec3 col;in float across;in float depth;flat in vec2 slope;out vec4 result;
 void main(){
   float h=sqrt(max(0.,1.-across*across));
   float diffuse=.28+.54*h+.22*across*slope.y;
   float glint=pow(max(0.,1.-abs(across-.32*slope.y)),4.);
   gl_FragDepth=.5-(depth+slope.x*h)/1200.;
   result=vec4(mix(col,vec3(.74,.78,.82),resin*.45)*(diffuse+(.38+.15*resin)*glint)*clamp(.91+depth*.0016,.62,1.14),1.);
 }`);
 for(const o of [balls,lines]){
   gl.bindVertexArray(o.vao);gl.bindBuffer(gl.ARRAY_BUFFER,o.buf);
   for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===2&&o===balls?1:i?3:4,gl.FLOAT,false,o===balls?32:40,[0,16,28][i]);gl.vertexAttribDivisor(i,1)}
 }
 gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
 gpu={balls,lines,atlas:gl.createTexture()};
 gl.bindTexture(gl.TEXTURE_2D,gpu.atlas);
 gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
 gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
}
function button(label,fn){
 const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;return b;
}
function setMode(i){
 mode=i;dirty=true;steps.replaceChildren();
 if(mode===4){
   const {type,metal,sites,side}=cell;
   if(metal){
     const close=type==='FCC'||type==='HCP';
     const seq={SC:'AAA',BCC:'ABABA',FCC:'ABCABC',HCP:'ABAB'}[type];
     const d= close?74:68;
     levels=[...seq].map((letter,j)=>{
       const offset='ABC'.indexOf(letter),arr=[];
       for(let x=-2;x<=2;x++)for(let y=-2;y<=2;y++){
         let X=d*(x+(close?y/2:0)+offset/2),Y=d*(close?(y+offset/3)*Math.sqrt(.75):y+offset/2);
         if(Math.hypot(X,Y)>d*1.56)continue;
         arr.push({...sites[0],p:[X,(j-(seq.length-1)/2)*d*(close?Math.sqrt(2/3):type==='BCC'?.5:1),Y],
           color:['#80b5df','#e9ae5c','#77c7ab'][offset],radius:d*(type==='BCC'?Math.sqrt(3)/4:.5)});
       }
       return {letter,arr};
     });
   }else{
     const zs=[...new Set(sites.map(n=>n.p[2].toFixed(4)))].sort((a,b)=>a-b);
     levels=zs.map((z,j)=>({letter:j+1,arr:sites.filter(n=>n.p[2].toFixed(4)===z)}));
   }
   layer=levels.length;
   levels.forEach(({letter},j)=>steps.append(button((j+1)+' · '+letter,()=>{layer=j+1;dirty=true})));
 }else if(mode===2){
   cell.elements.forEach((el,s)=>steps.append(button(el,()=>{center=cell.sites.find(n=>n.species===s);dirty=true})));
 }
}
modes.forEach((s,i)=>tabs.append(button(s,()=>setMode(i))));
const rgb=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)/255);
function rebuild(){
 const {sites,metal,cn,elements,links,edges,type,name}=cell;
 const lines=[],balls=[];
 function line(a,b,c,r=2.4){lines.push(...a,r,...c,...b)}
 let nodes=sites;
 const label=metal?type:name;
 let note=metal?'點原子看配位':'點離子看配位';
 if(mode===2){
   nodes=[center,...center.near].map(n=>({...n,p:n.p.map((v,i)=>v-center.p[i])}));
   for(const n of nodes.slice(1))line(nodes[0].p,n.p,[.86,.68,.4]);
   note=center.elem+' 配位數 '+center.near.length;
 }else if(mode===4){
   nodes=levels.slice(0,layer).flatMap(l=>l.arr);
   note=metal?levels.slice(0,layer).map(l=>l.letter).join(' → '):'第 '+layer+' / '+levels.length+' 層';
 }else{
   if(mode!==1)for(const [a,b] of edges)line(a,b,[.94,.84,.69],2.55);
   if(mode===0)for(const [a,b] of links)line(sites[a].p,sites[b].p,[.59,.65,.71],1.55);
   if(mode===3)note=elements.map(e=>e+' × '+Math.round(sites.reduce((sum,n)=>sum+(n.elem===e?1/n.share:0),0))).join('　');
 }
 points=nodes.map((n,j)=>{
   const r=mode===1||mode===3||mode===4?n.radius:n.ball;
   const color=mode===2&&j===0?'#ffbf58':n.color;
   balls.push(...n.p,r,...rgb(color),elements.indexOf(n.elem));return {...n,r};
 });
 const extent=Math.max(...points.map(n=>Math.hypot(...n.p)+n.r));
 fit=145/(mode===4&&metal?235:extent);
 for(const [o,arr] of [[gpu.balls,balls],[gpu.lines,lines]]){
   gl.bindBuffer(gl.ARRAY_BUFFER,o.buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.DYNAMIC_DRAW);
   o.count=arr.length/(o===gpu.balls?8:10);
 }
 const density=desktop?2:1;
 const sheet=document.createElement('canvas');sheet.width=256*density;sheet.height=128*density;
 const ctx=sheet.getContext('2d');ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.scale(density,density);
 ctx.fillStyle='white';ctx.shadowBlur=9*density;ctx.shadowColor='#000b';ctx.shadowOffsetY=2*density;
 cell.labels.forEach((s,i)=>{ctx.font='bold '+(s.length>=3?43:53)+'px Arial';ctx.fillText(s,64+i*128,66,106)});
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,sheet);gl.generateMipmap(gl.TEXTURE_2D);
 gl.useProgram(gpu.balls.p);
 gl.uniform1f(gpu.balls.u.labelBias,desktop?-.65:0);
 gl.uniform4fv(gpu.balls.u.planes,new Float32Array(cell.planes.flat()));
 gl.uniform1i(gpu.balls.u.cuts,mode===3?cell.planes.length:0);
 gl.uniform1f(gpu.balls.u.metal,metal?1:0);
 [...tabs.children].forEach((b,i)=>b.setAttribute('aria-pressed',mode===i));
 [...steps.children].forEach((b,i)=>b.setAttribute('aria-pressed',mode===4?i<layer:i===center.species));
 info.replaceChildren();
 for(const el of elements){
   const tag=document.createElement('span');tag.textContent=cell.labels[elements.indexOf(el)];
   tag.style.setProperty('--dot',sites.find(n=>n.elem===el).color);info.append(tag);
 }
 if(!metal && window.familyUI){
   info.append(window.familyUI.crystalButton(label),'· '+note);
 }else info.append(label+' · '+note);
 dirty=false;
}
function hide(){
 visible=false;panel.hidden=canvas.hidden=true;last='';
}
function load(m){
 const previous=cell;
 hide();model=m;cell=m.crystal;if(!cell)return;
 if(!previous&&!window.familyUI?.switching){
   currentMatrix=[1,0,0,0,1,0,0,0,1];applyRotation(.54,-.34,.06);
 }
 center=cell.sites[0];setMode(previous&&window.familyUI?.switching?mode:0);sizeDirty=true;
 canvas.setAttribute('aria-label',currentKey+' '+cell.name+'晶體');
}
function resize(){
 const w=canvas.clientWidth,h=canvas.clientHeight;
 if(!w||!h)return;
 const ratio=desktop?Math.min(2,Math.sqrt(7000000/(w*h))):
   Math.min(window.devicePixelRatio||1,window.isPerformanceMode?1:1.65,Math.sqrt(1650000/(w*h)));
 canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
 gl.viewport(0,0,canvas.width,canvas.height);
 dims=[w,h];sizeDirty=false;
}
new ResizeObserver(()=>sizeDirty=true).observe(canvas);
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();failed=true;hide()});
canvas.addEventListener('webglcontextrestored',()=>{failed=false;gpu=null;sizeDirty=dirty=true});
const glow=document.getElementById('toggle-glow');
function render(){
 if(!cell||failed||currentMolecule!==model||window.currentOrbitalMode||isReactionRunning||isFaceBuildMode||customFaces.length||model.symmetry?.elements.some(e=>e.active)){
   if(visible)hide();return false;
 }
 try{
   if(!gpu)init();
   if(!visible){visible=true;sceneRoot.replaceChildren();canvas.hidden=panel.hidden=false;sizeDirty=dirty=true}
   const style=window.surfaceOptions||{};
   const sharp=!isMobile&&!document.body.classList.contains('studio-mobile')&&!window.isPerformanceMode;
   if(desktop!==sharp){desktop=sharp;dirty=sizeDirty=true}
   const key=[style.text,style.resin,isPlasmaMode,...currentMatrix,scale,panOffset.x,panOffset.y,glow?.checked,window.isPerformanceMode,panel.offsetHeight].join();
   if(!dirty&&!sizeDirty&&key===last)return true;
   if(sizeDirty||!last)resize();
   if(!dims.length)return true;
   if(dirty)rebuild();
   last=key;
   const [w,h]=dims,usable=Math.max(50,h-panel.offsetHeight-18);
   const unit=Math.min(w,usable)/336*scale/(isMobile?1.35:1.6);
   const sx=unit*fit,ox=w/2+panOffset.x*unit,oy=usable/2+panOffset.y*unit;
   projection=[sx,ox,oy];
   const view=[2*sx/w,2*sx/h,2*ox/w-1,1-2*oy/h];
   // P4O6 / project() uses screen Y down. Convert only the output row to
   // WebGL Y up, leaving drag, inertia, lighting and the model axes intact.
   const m=currentMatrix,rot=[m[0],-m[3],m[6],m[1],-m[4],m[7],m[2],-m[5],m[8]];
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   const halo=(glow.checked||isPlasmaMode)&&mode!==3;
   for(let i=halo?0:1;i<3;i++){
     const o=i===1?gpu.lines:gpu.balls;
     const pass=i===0;

     gl.useProgram(o.p);gl.bindVertexArray(o.vao);gl.uniformMatrix3fv(o.u.rot,false,rot);gl.uniform4fv(o.u.view,view);
     gl.uniform1f(o.u.resin,style.resin?1:0);
     if(o===gpu.balls){
       gl.uniform1f(o.u.shine,glow.checked?1:0);
       gl.uniform1f(o.u.halo,pass?1:0);
       gl.uniform1f(o.u.textOn,style.text?1:0);
       gl.uniform1f(o.u.plasma,+isPlasmaMode);
     }
     if(pass){gl.enable(gl.BLEND);gl.depthMask(false)}
     gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,o.count);
     if(pass){gl.disable(gl.BLEND);gl.depthMask(true)}
   }
   return true;
 }catch(e){failed=true;hide();console.warn('Crystal SVG fallback',e);return false}
}
let projection;
function select(x,y){
 if(!visible||!projection)return false;
 if(mode===4)return true;
 const [s,ox,oy]=projection,m=currentMatrix,rect=canvas.getBoundingClientRect();
 let hit,depth=-Infinity;
 for(const n of points){
   const [a,b,c]=n.p;
   const dx=(x-rect.left-ox)/s-(m[0]*a+m[1]*b+m[2]*c),dy=(y-rect.top-oy)/s-(m[3]*a+m[4]*b+m[5]*c);
   const z=m[6]*a+m[7]*b+m[8]*c+Math.sqrt(Math.max(0,n.r*n.r-dx*dx-dy*dy));
   if(Math.hypot(dx,dy)<=n.r+4/s&&z>depth){hit=n;depth=z}
 }
 if(hit&&!(mode===2&&hit.species===center.species)){
   center=cell.sites.find(n=>n.index===hit.index)||cell.sites.find(n=>n.elem===hit.elem);setMode(2);
 }else if(mode===2)setMode(0);
 return true;
}
viewport.addEventListener('touchstart',e=>{
 if(visible && (e.target===viewport||e.target===canvas))e.preventDefault();
},{passive:false});
function pinch(a,b,ratio,c,s){
 if(!visible||!projection)return false;
 const rect=canvas.getBoundingClientRect(),unit=Math.min(rect.width,Math.max(50,rect.height-panel.offsetHeight-18))/336*scale/(isMobile?1.35:1.6);
 const dx=a.x-rect.left-rect.width/2,dy=a.y-rect.top-Math.max(50,rect.height-panel.offsetHeight-18)/2;
 const x=panOffset.x-dx/unit,y=panOffset.y-dy/unit;
 panOffset.x=(b.x-a.x+dx)/(unit*ratio)+c*x-s*y;
 panOffset.y=(b.y-a.y+dy)/(unit*ratio)+s*x+c*y;
 return true;
}
window.crystalView={load,render,select,pinch};
})();
