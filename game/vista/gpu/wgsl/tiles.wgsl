//#use common
// Which lamps reach which 16 pixel square of the picture: one bit per lamp
@bindU var hz:texture_2d<f32>;
@bind var oT:texture_storage_2d<r32uint,write>;
var<workgroup> lo:atomic<u32>;
var<workgroup> hi:atomic<u32>;
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u,@builtin(workgroup_id) w:vec3u,@builtin(local_invocation_index) k:u32){
 if(k==0u){atomicStore(&lo,0xffffffffu);atomicStore(&hi,0u);}workgroupBarrier();let p=min(vec2i(id.xy),vec2i(F.uHalf)-1);let z=textureLoad(hz,p,0).r;if(z<9e3){let u=u32(z*1000.);atomicMin(&lo,u);atomicMax(&hi,u);}workgroupBarrier();if(k!=0u){return;}
 let z1=f32(atomicLoad(&hi))*.001;let z0=f32(atomicLoad(&lo))*.001;var m=0u;if(z1>0.){let a=vec2f(w.xy)*8./F.uHalf;let b=vec2f(w.xy+1u)*8./F.uHalf;let q0=viewZ(a,z0);let q1=viewZ(b,z0);let q2=viewZ(a,z1);let q3=viewZ(b,z1);let mn=min(min(q0,q1),min(q2,q3))-vec3f(.03);let mx=max(max(q0,q1),max(q2,q3))+vec3f(.03);
  for(var i=0u;i<u32(F.uLN);i++){let c=(F.uV*vec4f(L[i].p.xyz,1.)).xyz;let d=c-clamp(c,mn,mx);if(dot(d,d)<L[i].c.w*L[i].c.w){m|=1u<<i;}}}
 textureStore(oT,vec2i(w.xy),vec4u(m,0u,0u,0u));}
