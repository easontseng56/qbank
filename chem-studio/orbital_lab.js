/* Render precomputed hydrogen isosurfaces with a GPU-backed WebGL surface.
   Shape data use canonical axes; equivalent orbitals share the same surface. */
const OrbitalLab = (() => {
    const X=[1,0,0], Y=[0,1,0], Z=[0,0,1], axes=[X,Y,Z];
    const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
    const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
    const unit=v=>v.map(c=>c/Math.hypot(...v));
    const diagonal=(a,b,sign)=>unit(a.map((v,i)=>v+sign*b[i]));
    function model(n,symbol,sub,shape,basis=axes,planes=[],cone=null) {
        return {n,symbol,sub,shape,basis,planes,cone};
    }
    function cubic(sub,a,b,c) {
        const basis=[diagonal(b,c,1),diagonal(b,c,-1),a];
        return model(4,"f",sub,"xyz",basis,basis);
    }
    const xyDiagonal=[diagonal(X,Y,1),diagonal(X,Y,-1),Z];
    const catalog={
        s:model(1,"s","","s"),
        px:model(2,"p","x","p",[Y,Z,X],[X]), py:model(2,"p","y","p",[Z,X,Y],[Y]), pz:model(2,"p","z","p",axes,[Z]),
        dxy:model(3,"d","xy","d",axes,[X,Y]), dyz:model(3,"d","yz","d",[Y,Z,X],[Y,Z]), dxz:model(3,"d","xz","d",[X,Z,Y],[X,Z]),
        "dx2-y2":model(3,"d","x²−y²","d",xyDiagonal,xyDiagonal.slice(0,2)),
        dz2:model(3,"d","z²","dz",axes,[],[Z,1/Math.sqrt(3)]),
        fz3:model(4,"f","z³","f",axes,[Z],[Z,Math.sqrt(.6)]),
        fx3:model(4,"f","x³","f",[Y,Z,X],[X],[X,Math.sqrt(.6)]),
        fy3:model(4,"f","y³","f",[Z,X,Y],[Y],[Y,Math.sqrt(.6)]),
        fxyz:model(4,"f","xyz","xyz",axes,axes),
        f_z_x2y2:cubic("z(x²−y²)",Z,X,Y), f_x_z2y2:cubic("x(z²−y²)",X,Z,Y), f_y_z2x2:cubic("y(z²−x²)",Y,Z,X)
    };
    const forward=unit([5,-8,4.6]), right=unit(cross(Z,forward));
    const home=[...right,...cross(forward,right),...forward];
    function words(encoded,Type) {
        return new Type(Uint8Array.from(atob(encoded), c=>c.charCodeAt(0)).buffer);
    }
    function createWebGLRenderer(canvas) {
        const gl=canvas.getContext("webgl",{alpha:false,antialias:true,depth:true,stencil:true,powerPreference:"high-performance"});
        if(!gl)return null;
        const vertexSource=`
            attribute vec3 aPosition;
            attribute vec3 aNormal;
            uniform vec3 uR0;
            uniform vec3 uR1;
            uniform vec3 uR2;
            uniform vec2 uViewport;
            uniform vec2 uCenter;
            uniform float uScale;
            varying vec3 vNormal;
            void main(){
                vec3 p=vec3(dot(uR0,aPosition),dot(uR1,aPosition),dot(uR2,aPosition));
                float w=1.0-0.13*p.z;
                vec2 pixel=uCenter+uScale*vec2(p.x,-p.y)/w;
                vec2 clip=vec2(2.0*pixel.x/uViewport.x-1.0,1.0-2.0*pixel.y/uViewport.y);
                gl_Position=vec4(clip,-0.12*p.z,1.0);
                vNormal=normalize(vec3(dot(uR0,aNormal),dot(uR1,aNormal),dot(uR2,aNormal)));
            }
        `;
        const fragmentSource=`
            precision mediump float;
            uniform vec3 uColor;
            uniform float uOpacity;
            uniform float uFlat;
            varying vec3 vNormal;
            void main(){
                vec3 n=normalize(vNormal);
                vec3 light=normalize(vec3(-0.48,0.62,1.0));
                float diffuse=max(dot(n,light),0.0);
                float rim=pow(1.0-max(n.z,0.0),2.2);
                float specular=pow(max(dot(reflect(-light,n),vec3(0.0,0.0,1.0)),0.0),24.0);
                vec3 lit=uColor*(0.34+0.72*diffuse+0.10*rim)+vec3(1.0)*specular*0.22;
                gl_FragColor=vec4(mix(lit,uColor,uFlat),uOpacity);
            }
        `;
        function compile(type,source){
            const shader=gl.createShader(type);
            gl.shaderSource(shader,source);gl.compileShader(shader);
            if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){gl.deleteShader(shader);return null;}
            return shader;
        }
        const vs=compile(gl.VERTEX_SHADER,vertexSource),fs=compile(gl.FRAGMENT_SHADER,fragmentSource);
        if(!vs||!fs)return null;
        const program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);
        if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null;
        gl.useProgram(program);
        const loc={
            position:gl.getAttribLocation(program,"aPosition"),normal:gl.getAttribLocation(program,"aNormal"),
            r0:gl.getUniformLocation(program,"uR0"),r1:gl.getUniformLocation(program,"uR1"),r2:gl.getUniformLocation(program,"uR2"),
            viewport:gl.getUniformLocation(program,"uViewport"),center:gl.getUniformLocation(program,"uCenter"),scale:gl.getUniformLocation(program,"uScale"),
            color:gl.getUniformLocation(program,"uColor"),opacity:gl.getUniformLocation(program,"uOpacity"),flat:gl.getUniformLocation(program,"uFlat")
        };
        const meshes=new Map(),nodeMeshes=new Map(),worldModel={basis:axes},labels=axes.map((_,i)=>{
            const label=document.createElement("span");label.className="orbital-axis-label";label.textContent="XYZ"[i];
            label.setAttribute("aria-hidden","true");canvas.parentElement.appendChild(label);return label;
        });
        const axisColors=[[0.96,0.43,0.36],[0.35,0.82,0.59],[0.37,0.67,1.0]];
        const phaseColors=[[0.08,0.68,0.96],[1.0,0.39,0.09]];
        let backingWidth=0,backingHeight=0;
        function bufferMesh(vertices,indices=null){
            const vertexBuffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vertexBuffer);gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
            let indexBuffer=null;
            if(indices){indexBuffer=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indexBuffer);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);}
            return {vertexBuffer,indexBuffer,count:indices?indices.length:vertices.length/6,indexed:Boolean(indices)};
        }
        function meshFor(shape){
            if(meshes.has(shape))return meshes.get(shape);
            const parts=orbitalSurfaces[shape].map(([encodedVertices,encodedIndices])=>{
                const vertices=Float32Array.from(words(encodedVertices,Int16Array),n=>n/32767);
                const indices=words(encodedIndices,Uint16Array);
                return bufferMesh(vertices,indices);
            });
            meshes.set(shape,parts);return parts;
        }
        function interleaved(points,normal=[0,0,1]){
            const out=new Float32Array(points.length*6);
            points.forEach((p,i)=>{out.set(p,i*6);out.set(normal,i*6+3);});return out;
        }
        const axisLines=[];
        axes.forEach(axis=>axisLines.push(axis.map(v=>-1.9*v),axis.map(v=>1.9*v)));
        const axisMesh=bufferMesh(interleaved(axisLines));
        function makeNodeMeshes(model){
            const result=[];
            function ring(axis,cosine=0,cone=false,sign=1){
                const u=unit(cross(axis,Math.abs(axis[2])>.9?X:Z)),v=cross(axis,u),radius=1.34*Math.sqrt(1-cosine*cosine);
                const center=cone?axis.map(n=>1.34*cosine*sign*n):[0,0,0];
                const points=Array.from({length:96},(_,i)=>{
                    const a=i*Math.PI*2/96;
                    return center.map((n,k)=>n+radius*(Math.cos(a)*u[k]+Math.sin(a)*v[k]));
                });
                const apex=cone?axis.map(n=>n*0):center;
                const triangles=[];
                for(let i=0;i<points.length;i++)triangles.push(apex,points[i],points[(i+1)%points.length]);
                result.push({fill:bufferMesh(interleaved(triangles)),edge:bufferMesh(interleaved(points))});
            }
            model.planes.forEach(axis=>ring(axis));
            if(model.cone){const [axis,cosine]=model.cone;ring(axis,cosine,true,1);ring(axis,cosine,true,-1);}
            return result;
        }
        function bind(mesh){
            gl.bindBuffer(gl.ARRAY_BUFFER,mesh.vertexBuffer);
            gl.vertexAttribPointer(loc.position,3,gl.FLOAT,false,24,0);gl.enableVertexAttribArray(loc.position);
            gl.vertexAttribPointer(loc.normal,3,gl.FLOAT,false,24,12);gl.enableVertexAttribArray(loc.normal);
            if(mesh.indexed)gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,mesh.indexBuffer);
        }
        function draw(mesh,mode=gl.TRIANGLES){bind(mesh);if(mesh.indexed)gl.drawElements(mode,mesh.count,gl.UNSIGNED_SHORT,0);else gl.drawArrays(mode,0,mesh.count);}
        function screenPoint(point,camera){
            const m=camera.matrix,x=point[0],y=point[1],z=point[2];
            const px=m[0]*x+m[1]*y+m[2]*z,py=m[3]*x+m[4]*y+m[5]*z,pz=m[6]*x+m[7]*y+m[8]*z,w=1-.13*pz;
            return [camera.x+camera.size*px/w,camera.y-camera.size*py/w];
        }
        function setColor(color,opacity=1,flat=0){gl.uniform3fv(loc.color,color);gl.uniform1f(loc.opacity,opacity);gl.uniform1f(loc.flat,flat);}
        function setModel(model,camera,dpr){
            const rows=[];
            for(let row=0;row<3;row++){
                const axis=camera.matrix.slice(row*3,row*3+3);
                rows.push(model.basis.map(v=>dot(axis,v)));
            }
            rows.forEach((row,i)=>gl.uniform3fv([loc.r0,loc.r1,loc.r2][i],row));
            gl.uniform2f(loc.viewport,backingWidth,backingHeight);
            gl.uniform2f(loc.center,camera.x*dpr,camera.y*dpr);
            gl.uniform1f(loc.scale,camera.size*dpr);
        }
        function render(key,camera){
            const model=catalog[key];if(!model)return;
            const dpr=Math.min(camera.ratio||1,2),w=Math.max(1,Math.round(camera.width*dpr)),h=Math.max(1,Math.round(camera.height*dpr));
            if(w!==backingWidth||h!==backingHeight){backingWidth=canvas.width=w;backingHeight=canvas.height=h;canvas.style.width=camera.width+"px";canvas.style.height=camera.height+"px";gl.viewport(0,0,w,h);}
            gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);
            gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.CULL_FACE);gl.useProgram(program);setModel(worldModel,camera,dpr);
            gl.lineWidth(2);
            gl.uniform1f(loc.flat,1);gl.uniform1f(loc.opacity,1);
            if(camera.showAxes)axes.forEach((_,i)=>{setColor(axisColors[i],1,1);bind(axisMesh);gl.drawArrays(gl.LINES,i*2,2);});
            setModel(model,camera,dpr);
            const parts=meshFor(model.shape);
            parts.forEach((part,i)=>{setColor(phaseColors[i]||phaseColors[0],1,0);draw(part);});
            if(camera.showNodes&&(model.planes.length||model.cone)){
                if(!nodeMeshes.has(key))nodeMeshes.set(key,makeNodeMeshes(model));
                setModel(worldModel,camera,dpr);
                gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
                nodeMeshes.get(key).forEach(node=>{
                    setColor([0.42,0.53,0.62],0.22,1);draw(node.fill);
                    setColor([0.54,0.68,0.78],0.88,1);draw(node.edge,gl.LINE_LOOP);
                });
                gl.depthMask(true);gl.disable(gl.BLEND);
            }
            labels.forEach((label,i)=>{
                const display=camera.showAxes?"grid":"none";
                if(label.style.display!==display)label.style.display=display;
                // Keep rotation on the compositor: left/top writes would dirty
                // layout before renderOrbitals reads viewport sizes next frame.
                if(camera.showAxes){
                    const point=screenPoint(axes[i].map(v=>2*v),camera);
                    label.style.transform=`translate3d(${point[0]}px,${point[1]}px,0) translate(-50%,-50%)`;
                }
                const selected=camera.selectedAxis==="XYZ"[i];
                if(label.classList.contains("is-selected")!==selected)label.classList.toggle("is-selected",selected);
            });
        }
        return {render,hitAxis(key,camera,x,y){
            if(!camera)return null;
            for(let i=0;i<3;i++){
                const point=screenPoint(axes[i].map(v=>2*v),camera);
                if(Math.hypot(x-point[0],y-point[1])<=32)return "XYZ"[i];
            }
            return null;
        }};
    }
    function createRenderer(canvas){
        return createWebGLRenderer(canvas);
    }
    return {catalog,home,createRenderer};
})();
