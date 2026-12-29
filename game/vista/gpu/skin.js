// hero.js bends its meshes on the graphics card through WebGL's transform feedback. It asks the renderer for its WebGL context and makes about twenty calls on it.
// This is a context for exactly those calls that does the same work in a WebGPU compute pass (wgsl/skin.wgsl), so that hero.js, his moves and his cloth stay one file for both versions.
// When the shader SKIN in hero.js changes, wgsl/skin.wgsl has to follow.
export function skinContext(g){let bound={},vao=null;const O={
  createShader:()=>({}),createProgram:()=>({u:{}}),getShaderParameter:()=>true,getProgramParameter:()=>true,getUniformBlockIndex:()=>0,getUniformLocation:(p,n)=>[p,n],createBuffer:()=>({}),createVertexArray:()=>({a:[]}),createTransformFeedback:()=>({}),
  bindBuffer(t,b){bound[t]=b},bindVertexArray(v){vao=v},useProgram(p){O.p=p},
  bufferData(t,d){const b=bound[t];if(typeof d==='number')b.size=d;else b.data=d},bufferSubData(t,o,d){bound[t].data=d},
  vertexAttribPointer(i){vao.a[i]=bound.ARRAY_BUFFER},vertexAttribIPointer(i){vao.a[i]=bound.ARRAY_BUFFER},bindBufferBase(t,i,b){if(t==='UNIFORM_BUFFER')O.bones=b;else(O.out??=[])[i]=b},
  uniformMatrix4fv([p,n],_,v){p.u[n]=v},uniform2f([p,n],...v){p.u[n]=v},uniform4fv([p,n],v){p.u[n]=v},uniform2fv([p,n],v){p.u[n]=v},
  copyBufferSubData(){const e=g.d.createCommandEncoder(),[a,b]=[gpu(bound.COPY_READ_BUFFER),gpu(bound.COPY_WRITE_BUFFER)];e.copyBufferToBuffer(a,0,b,0,a.size);g.d.queue.submit([e.finish()]);},
  drawArrays(_,__,n){const v=vao;if(!v.in){const [p,no,s,j,w,k,l]=v.a.map(b=>b.data),W=18,F=new Float32Array(n*W),U=new Uint32Array(F.buffer),J=new Uint32Array(j.buffer,j.byteOffset,n),K=new Uint32Array(k.buffer.slice(k.byteOffset,k.byteOffset+n*4));for(let i=0;i<n;i++){const o=i*W;F.set(p.subarray(i*3,i*3+3),o);F.set(no.subarray(i*3,i*3+3),o+3);F.set(s.subarray(i*2,i*2+2),o+6);U[o+8]=J[i];F.set(w.subarray(i*4,i*4+4),o+9);U[o+13]=K[i];F.set(l.subarray(i*4,i*4+4),o+14);}v.in=g.storage('hero rest',F);v.u=g.buf('hero bones',128*64+160,GPUBufferUsage.UNIFORM);v.f=new Float32Array(128*16+40);/* for the shadow maps: what of him is where (casters.js) */const at=O.out[0].attribute;if(at)at.bent={rest:{n,p,hang:s,j,w,k,l},f:v.f};}
   const u=O.p.u,f=v.f;f.set(O.bones.data);f.set(u.uToRoot,2048);f.set(u.uEdge,2064);for(let i=0;i<3;i++){f[2076+i*4]=u.uMid[i*2];f[2077+i*4]=u.uMid[i*2+1];}f[2078]=u.uAir[0];f[2082]=u.uAir[1];g.d.queue.writeBuffer(v.u,0,f);
   const e=g.d.createCommandEncoder();O.k.run(e,{S:v.u,rest:v.in,oP:gpu(O.out[0]),oN:gpu(O.out[1]),oW:gpu(O.out[2])},n/64);g.d.queue.submit([e.finish()]);}};
 const gpu=b=>{if(b.gpu)return b.gpu;if(b.attribute){g.b.createStorageAttribute(b.attribute);return b.gpu=g.b.get(b.attribute).buffer}return b.gpu=g.buf('hero',b.size/3*4,GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC)};
 O.k=g.kernel('skin',['skin']);return new Proxy(O,{get:(o,k)=>k in o?o[k]:typeof k==='string'&&/^[A-Z_0-9]+$/.test(k)?k:()=>undefined})}
