//#use common
//#use wax-list
// Which small lamps reach which 16 pixel square of the picture: one bit each, 256 of them (like tiles.wgsl)
@bindU var hz:texture_2d<f32>;
@bind var<storage,read> wx:Waxes;
@bind var oA:texture_storage_2d<rgba32uint,write>;
@bind var oB:texture_storage_2d<rgba32uint,write>;
var<workgroup> lo:atomic<u32>;
var<workgroup> hi:atomic<u32>;
var<workgroup> m:array<atomic<u32>,8>;
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u,@builtin(workgroup_id) w:vec3u,@builtin(local_invocation_index) k:u32){
 if(k==0u){atomicStore(&lo,0xffffffffu);atomicStore(&hi,0u);for(var i=0;i<8;i++){atomicStore(&m[i],0u);}}workgroupBarrier();let p=min(vec2i(id.xy),vec2i(F.uHalf)-1);let z=textureLoad(hz,p,0).r;if(z<9e3){let u=u32(z*1000.);atomicMin(&lo,u);atomicMax(&hi,u);}workgroupBarrier();
 let z1=f32(atomicLoad(&hi))*.001;let z0=f32(atomicLoad(&lo))*.001;if(z1>0.){let a=vec2f(w.xy)*8./F.uHalf;let b=vec2f(w.xy+1u)*8./F.uHalf;let q0=viewZ(a,z0);let q1=viewZ(b,z0);let q2=viewZ(a,z1);let q3=viewZ(b,z1);let mn=min(min(q0,q1),min(q2,q3))-vec3f(.03);let mx=max(max(q0,q1),max(q2,q3))+vec3f(.03);
  /* 64 hands share the lamps out */for(var i=k;i<u32(wx.n.x);i+=64u){let A=wx.l[i*2u];let c=(F.uV*vec4f(A.xyz,1.)).xyz;let d=c-clamp(c,mn,mx);if(dot(d,d)<A.w*A.w){atomicOr(&m[i>>5u],1u<<(i&31u));}}}
 workgroupBarrier();if(k==0u){textureStore(oA,vec2i(w.xy),vec4u(atomicLoad(&m[0]),atomicLoad(&m[1]),atomicLoad(&m[2]),atomicLoad(&m[3])));textureStore(oB,vec2i(w.xy),vec4u(atomicLoad(&m[4]),atomicLoad(&m[5]),atomicLoad(&m[6]),atomicLoad(&m[7])));}}
