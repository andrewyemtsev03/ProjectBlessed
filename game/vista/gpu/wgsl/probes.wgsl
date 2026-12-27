//#use rays sight
// The light in the room. Points on a grid that lie near a surface look around with 64 rays each, a share of them every frame, and remember what comes from where: every bounce of every lamp,
// the torch in his hand included, and all of it alive. Unreal calls its version of this Lumen.
@bind var<storage,read> list:array<vec4u>;// grid cell, which point
@bind var<uniform> P0:vec4f;// first of the list, how many points there are, how much of the new light is taken, kind of run
@bind var<storage,read_write> sh:array<vec4f>;// 4 per point: r, g, b (by direction, all), distance
var<workgroup> G:array<vec4f,256>;
fn ray(i:u32,s:vec2f)->vec3f{let z=1.-2.*(f32(i)+s.x)/64.;let r=sqrt(max(1.-z*z,0.));let a=f32(i)*2.39996323+s.y*6.2831853;return vec3f(r*cos(a),z,r*sin(a));}
@compute @workgroup_size(64) fn main(@builtin(workgroup_id) w:vec3u,@builtin(local_invocation_index) k:u32){
 let id=(u32(P0.x)+w.x)%u32(P0.y);let q=list[id];let at=F.uGridO+vec3f(q.xyz)*F.uGridC;let s=hash22(vec2f(f32(id)*.731+.5,F.uFrame*1.37));let d=ray(k,s);let h=trace(at,d,SIGHT,false);var c=vec3f(0.);var t=h.t;
 if(h.i<0){c=sky(d);}else{c=radiance(h,at,d);}t=min(t,F.uGridC*2.2);
 G[k]=vec4f(c.r,d*c.r);G[64+k]=vec4f(c.g,d*c.g);G[128+k]=vec4f(c.b,d*c.b);G[192+k]=vec4f(t,d*t);
 workgroupBarrier();if(k!=0u){return;}var a=vec4f(0.);var b=vec4f(0.);var e=vec4f(0.);var f=vec4f(0.);for(var i=0u;i<64u;i++){a+=G[i];b+=G[64+i];e+=G[128+i];f+=G[192+i];}
 let o=q.w*4u;let keep=P0.z;a=a.yzwx/64.;b=b.yzwx/64.;e=e.yzwx/64.;f=vec4f(f.yzw*3./64.,f.x/64.);
 sh[o]=mix(sh[o],a,keep);sh[o+1]=mix(sh[o+1],b,keep);sh[o+2]=mix(sh[o+2],e,keep);sh[o+3]=mix(sh[o+3],f,min(keep*.5+step(.99,keep),1.));}
