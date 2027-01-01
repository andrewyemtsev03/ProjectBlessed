// A block of cauliflower for the clouds of the shore, which repeats: r round heads, g smaller ones, b smaller still, a soft noise to bend them with
@bind var oB:texture_storage_3d<rgba8unorm,write>;
fn h33(p:vec3f)->vec3f{var q=fract(p*vec3f(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.xxy+q.yxx)*q.zyx);}
fn cells(u:vec3f,n:f32,s:f32)->f32{let p=u*n;let c=floor(p);var d=9.;for(var i=0;i<27;i++){let g=c+vec3f(f32(i%3),f32(i/3%3),f32(i/9))-1.;let v=g+h33(g-floor(g/n)*n+s)-p;d=min(d,dot(v,v));}return 1.-clamp(sqrt(d),0.,1.);}
fn soft(u:vec3f,n:f32,s:f32)->f32{let p=u*n;let c=floor(p);let f=p-c;let w=f*f*(3.-2.*f);var r=0.;for(var i=0;i<8;i++){let o=vec3f(f32(i&1),f32((i>>1)&1),f32((i>>2)&1));let g=c+o;let k=mix(1.-w,w,o);r+=h33(g-floor(g/n)*n+s).x*k.x*k.y*k.z;}return r;}
@compute @workgroup_size(4,4,4) fn main(@builtin(global_invocation_id) id:vec3u){let u=(vec3f(id)+.5)/vec3f(textureDimensions(oB));textureStore(oB,vec3i(id),vec4f(cells(u,4.,1.)*.65+cells(u,8.,5.)*.35,cells(u,9.,9.)*.6+cells(u,18.,13.)*.4,cells(u,20.,23.),soft(u,4.,31.)*.6+soft(u,9.,37.)*.4));}
