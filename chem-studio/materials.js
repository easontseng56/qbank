// P4O6 camera projection is shared by drawing, labels, and hit tests.
(()=>{
const $=id=>document.getElementById(id),svg=$('molecule-svg'),canvas=document.createElement('canvas');
canvas.id='molecule-surface';canvas.hidden=true;svg.before(canvas);
const opts={};let version=0;
function update(){
 Object.assign(opts,{resin:document.querySelector('[name=finish]:checked').value==='resin',
 legacy:document.querySelector('[name=palette]:checked').value==='legacy',
 donor:$('donor-color').checked,text:$('atom-text').checked});
 version++;
}
update();
document.querySelectorAll('.finish-options input').forEach(el=>el.addEventListener('change',()=>{update();renderScene()}));
window.surfaceOptions=opts;
let lastPerf,desktop,gl,p,buf,atlas,uniforms,failed=false,last='',model,dirty=true,visible=false;
let packet=new Float32Array(20*512),count=0,labels=new Map(),cache=new Map(),points=[],bonds=[],items=[];
const rgb=s=>{
 if(!cache.has(s)){let n=parseInt(s.slice(1),16);cache.set(s,[(n>>16)/255,((n>>8)&255)/255,(n&255)/255])}
 return cache.get(s)
};
const vertex=`#version 300 es
precision highp float;
layout(location=0) in vec4 center;
layout(location=1) in vec4 other;
layout(location=2) in vec4 paint;
layout(location=3) in vec4 tint;
layout(location=4) in vec4 meta;
uniform vec4 view;
out vec2 uv;flat out vec4 a,b,c,d,m;
void main(){
 a=center;b=other;c=paint;d=tint;m=meta;
 vec2 q=vec2(float(gl_VertexID&1),float(gl_VertexID/2));
 uv=q*2.-1.;
 vec2 point;
 if(m.x==1.){
   vec2 axis=b.xy-a.xy;
   vec2 normal=vec2(-axis.y,axis.x)/max(.00001,length(axis));
   point=mix(a.xy,b.xy,q.y)+normal*(uv.x*m.y+m.z)*mix(a.w,b.w,q.y);
   uv.y=q.y;
 }else{
   uv*=m.x==2.?2.15:1.;
   point=a.xy+uv*a.w;
 }
 gl_Position=vec4(point*view.xy+view.zw,0.,1.);
}`;
const fragment=`#version 300 es
precision highp float;
in vec2 uv;flat in vec4 a,b,c,d,m;
uniform sampler2D letters;
uniform float resin,plasma,labelBias;
out vec4 result;
float square(float x){return x*x;}
void main(){
 if(m.x==1.){
   float t=uv.y,u=uv.x;
   if(m.w>0.&&fract(t*m.w)>.53)discard;
   float h=sqrt(max(0.,1.-u*u));
   vec2 axis=b.xy-a.xy;
   float len=max(length(axis),.001),k=mix(a.w,b.w,t);
   float slope=(b.z-a.z)*k/len;
   float side=dot(vec2(-axis.y,axis.x)/len,vec2(-.52,-.82));
   float z=mix(a.z,b.z,t)+min(h*m.y*sqrt(1.+slope*slope),abs(b.z-a.z)*.5+m.y);
   gl_FragDepth=clamp(.5-z/1600.,0.,1.);
   float dist=min(t*len/a.w-c.w,(1.-t)*len/b.w-d.w);
   float contact=.63+.37*smoothstep(-2.,5.,dist);
   float shine=exp(-square((u-.46*side)/mix(.28,.19,resin)));
   float light=.32+.42*clamp(.66*h+.7*side*u,0.,1.)+.20*exp(-square((u+.76)/.14));
   vec3 base=mix(c.rgb,d.rgb,smoothstep(.39,.61,t));
   vec3 color=base*light+vec3(shine*(.32+.10*resin));
   result=vec4(contact*mix(color,base*(.42+.6*h)+.18*shine,plasma),1.);return;
 }
 float r=length(uv);
 float edge=1.-smoothstep(1.-max(.9*fwidth(r),.0001),1.,r);
 if(m.x==2.){
   float glow=exp(-square(max(0.,r-.85)/(.42+.14*plasma)))*(.46+.32*plasma);
   result=vec4(c.rgb*glow,glow);return;
 }
 if(r>1.)discard;
 float h=sqrt(max(0.,1.-r*r));
 gl_FragDepth=clamp(.5-(a.z+h*b.x)/1600.,0.,1.);
 if(m.x==3.){result=vec4(c.rgb*edge,edge);return;}
 vec3 n=vec3(uv,h);
 float t=length(uv+vec2(.36,.42))/1.36;
 vec3 classic=t<.31?mix(vec3(.96),c.rgb,smoothstep(0.,.31,t)):mix(c.rgb,max(vec3(0.),c.rgb-.30),smoothstep(.31,1.,t));
 float key=clamp((dot(n,vec3(-.46,-.62,.63))+.25)/1.25,0.,1.);
 vec2 q=uv+vec2(.37,.45);
 q=mat2(1.,.32,-.32,1.)*q;
 float spec=.80*exp(-dot(q/vec2(.17,.09),q/vec2(.17,.09)))+.22*exp(-dot(q,q)*10.);
 spec+=.21*exp(-square((h-.32)/.10))*max(0.,uv.y);
 vec3 ceramic=mix(c.rgb*(.42+.64*sqrt(key+.018)),vec3(1.),clamp(spec,0.,1.));
 vec3 col=mix(classic,ceramic,resin);
 if(plasma>.5)col=mix(c.rgb*(.58+.46*h),vec3(1.),.9*exp(-r*r*5.)+.35*exp(-square((r-.89)*16.)));
 if(m.w>=0.){
   vec2 cell=vec2(mod(m.w,8.),floor(m.w/8.));
   vec2 textUV=uv*.59+.5;
   vec2 coord=(cell+clamp(textUV,.01,.99))/8.;
   vec4 ink=texture(letters,coord,labelBias);
   if(all(lessThan(abs(uv),vec2(.82))))col=col*(1.-ink.a)+ink.rgb;
 }
 result=vec4(col*edge,edge);
}`;
function init(){
 gl=canvas.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'low-power'});
 if(!gl)throw Error('WebGL2');
 p=gl.createProgram();
 for(const [kind,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
  const sh=gl.createShader(kind);gl.shaderSource(sh,src);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
  gl.attachShader(p,sh);gl.deleteShader(sh)
 }
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
 gl.useProgram(p);uniforms=['view','resin','plasma','labelBias'].map(n=>gl.getUniformLocation(p,n));
 gl.enable(gl.DEPTH_TEST);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
 for(let i=0;i<5;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,80,16*i);gl.vertexAttribDivisor(i,1)}
 atlas=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,atlas);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
 labels.clear();
}
// Bake vector glyphs once at high resolution. Mipmapping eliminates per-frame font hinting.
function bake(names){
 if(names.every(n=>labels.has(n)))return;
 labels.clear();
 const density=desktop?2:1;
 const sheet=document.createElement('canvas');sheet.width=sheet.height=1024*density;
 const ctx=sheet.getContext('2d');
 ctx.scale(density,density);
 ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillStyle='white';
 ctx.strokeStyle='#0009';ctx.lineWidth=3;ctx.lineJoin='round';
 for(const name of names){
  const i=labels.size;if(i>=64)break;
  labels.set(name,i);
  ctx.font='bold '+(name.length>2?47:63)+'px Arial';
  const x=(i%8)*128+64,y=Math.floor(i/8)*128+66;
  ctx.shadowColor='#0009';ctx.shadowBlur=3*density;ctx.shadowOffsetY=density;
  ctx.strokeText(name,x,y,112);
  ctx.shadowColor='transparent';
  ctx.fillText(name,x,y,112);
 }
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,sheet);
 gl.generateMipmap(gl.TEXTURE_2D);
}
function rebuild(m){
 const names=[...new Set(m.renderObjects.filter(a=>a.type==='atom').map(a=>a.atomLabel||a.elem))];
 bake(names);
 points=[];items=[];bonds=[];
 const ion=/[-+]/.test(currentKey);
 for(const obj of m.renderObjects){
  const dot=obj.type==='electron';
  const item={obj,dot,color:rgb(dot?(obj.isNegativeCharge&&ion?'#ff9efa':'#ffffff'):obj.color),label:labels.get(obj.atomLabel||obj.elem)??-1};
  if(!dot)points[obj.originalIndex]=item;
  items.push(item);
 }
 for(const [i,j,type='single'] of m.bonds3D||[]){
  if(points[i]&&points[j])bonds.push({a:points[i],b:points[j],type});
 }
 model=m;last='';
}
function put(x,y,z,r,X,Y,Z,R,C,cr,D,dr,type,width,offset,option){
 if(count*20>=packet.length){const more=new Float32Array(packet.length*2);more.set(packet);packet=more}
 let i=count++*20;
 packet[i++]=x;packet[i++]=y;packet[i++]=z;packet[i++]=r;
 packet[i++]=X;packet[i++]=Y;packet[i++]=Z;packet[i++]=R;
 packet[i++]=C[0];packet[i++]=C[1];packet[i++]=C[2];packet[i++]=cr;
 packet[i++]=D[0];packet[i++]=D[1];packet[i++]=D[2];packet[i++]=dr;
 packet[i++]=type;packet[i++]=width;packet[i++]=offset;packet[i]=option;
}
function hide(){
 if(visible){visible=false;canvas.hidden=true;last=''}
}
new ResizeObserver(()=>dirty=true).observe(canvas);
new MutationObserver(()=>dirty=true).observe(svg,{attributes:true,attributeFilter:['viewBox']});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();failed=true;hide()});
canvas.addEventListener('webglcontextrestored',()=>{p=null;model=null;dirty=true;failed=false});
function render(){
 const m=currentMolecule;
 if(failed||!m||window.currentOrbitalMode||isReactionRunning||isFaceBuildMode||customFaces.length||m.extraLines?.length||m.symmetry?.elements.some(e=>e.active)||m.renderObjects.some(o=>o.isHighlighted||o.isAxis||o.isLobe)){
  hide();return false
 }
 try{
 if(!p)init();
 if(!visible){canvas.hidden=false;visible=true;dirty=true;sceneRoot.replaceChildren()}
 const sharp=!isMobile&&!document.body.classList.contains('studio-mobile')&&!window.isPerformanceMode;
 if(desktop!==sharp){
  desktop=sharp;dirty=true;labels.clear();model=null;
  gl.uniform1f(uniforms[3],desktop?-.65:0);
 }
 if(m!==model)rebuild(m);
 const glow=$('toggle-glow').checked||isPlasmaMode,lp=$('toggle-lp').checked,carbon=$('toggle-carbon-h').checked,contact=$('show-contacts').checked;
 const key=[...currentMatrix,scale,panOffset.x,panOffset.y,version,glow,lp,carbon,isPlasmaMode,contact,window.isPerformanceMode].join();
 if(!dirty&&last===key)return true;
 if(dirty||lastPerf!==window.isPerformanceMode){
  lastPerf=window.isPerformanceMode;
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return true;
  // Supersample desktop edges without expanding the mobile framebuffer.
  const factor=desktop?Math.min(2,Math.sqrt(7000000/(w*h))):
    Math.min(window.isPerformanceMode?1:2,Math.sqrt(1860000/(w*h)));
  canvas.width=Math.round(w*factor);canvas.height=Math.round(h*factor);
  gl.viewport(0,0,canvas.width,canvas.height);
  const box=svg.viewBox.baseVal,s=Math.max(w/box.width,h/box.height);
  gl.uniform4f(uniforms[0],2*s/w,-2*s/h,0,0);
  dirty=false;
 }
 last=key;count=0;
 for(const a of items){
  const o=a.obj;
  a.skip=carbon&&o.onCarbon||a.dot&&!lp;if(a.skip)continue;
  a.pt=project(o);
 }
 const metal=rgb(opts.resin?'#bcc6d2':'#d1ccc2');
 const k=m.atomsRaw?.[0]?.modelScale||1;
 function stick(a,b,type){
  if(!a||!b||a.skip||b.skip)return;
  const A=a.pt,B=b.pt;
  const bridge=type==='bridge3c';
  const dashed=bridge||type==='contact'||type==='ionic_thin';
  const multiple=type.includes('triple')?3:type.includes('double')?2:1;
  const gap=k*9.3;
  const width=bridge?2:dashed?1.3:m.network?2.05:k*(multiple===1?3.35:2.85);
  for(let i=0;i<multiple;i++){
   const coord=type.includes('coordinate')&&i===0;
   let c=metal,d=metal;
   if(dashed)c=d=rgb(bridge?'#e9b360':type==='contact'?'#92cadd':'#a3adba');
   else if(coord&&opts.donor)c=d=a.color;
   else if(opts.legacy){c=a.color;d=b.color}
   put(A.x,A.y,A.z,A.scale,B.x,B.y,B.z,B.scale,c,a.obj.r,d,b.obj.r,1,width,(i-(multiple-1)/2)*gap,bridge?6:dashed?10:0);
  }
 }
 for(const bond of bonds)stick(bond.a,bond.b,bond.type);
 if(contact&&m.contacts)for(const [i,j] of m.contacts)stick(points[i],points[j],'contact');
 function ball(a,halo){
  const v=a.pt,o=a.obj;
  put(v.x,v.y,v.z,o.r*v.scale,o.r,0,0,0,a.color,0,a.color,0,halo?2:a.dot?3:0,0,0,opts.text?a.label:-1);
 }
 for(const item of items)if(!item.skip)ball(item,false);
 const opaque=count;
 if(glow)for(const a of items)if(!a.dot&&!a.skip)ball(a,true);
 gl.bufferData(gl.ARRAY_BUFFER,packet.subarray(0,count*20),gl.DYNAMIC_DRAW);
 gl.uniform1f(uniforms[1],+opts.resin);gl.uniform1f(uniforms[2],+isPlasmaMode);
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 if(glow){
  gl.enable(gl.BLEND);gl.depthMask(false);
  for(let i=0;i<5;i++)gl.vertexAttribPointer(i,4,gl.FLOAT,false,80,opaque*80+i*16);
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,count-opaque);
  for(let i=0;i<5;i++)gl.vertexAttribPointer(i,4,gl.FLOAT,false,80,i*16);
  gl.disable(gl.BLEND);gl.depthMask(true);
 }
 gl.enable(gl.BLEND);
 gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,opaque);
 return true;
 }catch(err){failed=true;hide();console.warn('Molecule SVG fallback',err);return false}
}
function hit(x,y){
 const inv=svg.getScreenCTM()?.inverse();if(!inv)return null;
 const v=new DOMPoint(x,y).matrixTransform(inv);
 let best=null,max=-Infinity;
 for(const a of points){
  if(!a||a.skip||!a.pt)continue;
  const {x,y,z,scale:s}=a.pt;
  const d=Math.hypot(x-v.x,y-v.y)/s;
  const front=z+Math.sqrt(Math.max(0,a.obj.r**2-d*d));
  if(d<=a.obj.r+6*inv.a/s&&front>max){max=front;best=a.obj}
 }
 return best;
}
window.materialView={render,hit,hide,get visible(){return visible}};
})();
