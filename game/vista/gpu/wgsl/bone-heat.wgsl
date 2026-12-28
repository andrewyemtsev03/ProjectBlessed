// The narrowest part of a swing can travel several diameters between frames.
// Fit continuous swept segments in world space. This grid stores only the
// smooth envelope, so fine eddies are independent of its size and orientation.
//#use bone-coal
@bind var volume:texture_storage_3d<rgba16float,write>;
@compute @workgroup_size(4,4,4) fn main(@builtin(global_invocation_id) id:vec3u){
 let p=A.lo.xyz+A.span.xyz*(vec3f(id)+.5)/vec3f(textureDimensions(volume));
 var heat=-1.;var age=1.;
 for(var i=0;i<11;i++){
  let a=A.path[i];let b=A.path[i+1];
  let d=b.xyz-a.xyz;
  let u=clamp(dot(p-a.xyz,d)/max(dot(d,d),1e-7),0.,1.);
  let m=mix(a,b,u);
  let t=max(0.,(f32(i)-1.+u)*.10);
  let h=1.-length(p-m.xyz)/m.w-.61*t;
  if(h>heat){heat=h;age=t;}
 }
 textureStore(volume,vec3i(id),vec4f(heat,age,0.,0.));
}
