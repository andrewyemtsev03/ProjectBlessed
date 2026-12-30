//#use common
// The lens: hot air over the fires, depth of field, glare
@bind var tNow:texture_2d<f32>;
@bind var oC:texture_storage_2d<rgba16float,write>;
@bind var tD:texture_depth_2d;
@bind var tBase:texture_2d<f32>;
struct L0{a:vec4f,hz:array<vec4f,4>}
@bind var<uniform> A:L0;
fn S(uv:vec2f)->vec3f{return textureSampleLevel(tNow,sCla,uv,0.).rgb;}
fn zAt(uv:vec2f)->f32{return min(linZ(textureLoad(tD,clamp(vec2i(uv*F.uRes+F.uJit),vec2i(0),vec2i(F.uRes)-1),0)),F.uFar);}
// a: fires
@compute @workgroup_size(8,8) fn heat(@builtin(global_invocation_id) id:vec3u){let p=vec2i(id.xy)+vec2i(A.a.yz);/* where the square round the fires begins */if(any(vec2f(p)>=F.uOut)){return;}let v=(vec2f(p)+.5)/F.uOut;var u=v;for(var i=0;i<i32(A.a.x);i++){let q=(v-A.hz[i].xy)/A.hz[i].zw;let k=smoothstep(1.,.1,length(q));if(k<=0.){continue;}u+=(vec2f(noise(vec2f(q.x*.33,-q.y*.42-F.uTime*.62)+f32(i)*.3).b,noise(vec2f(q.x*.37+.5,-q.y*.36-F.uTime*.55)).b)-.5)*k*A.hz[i].zw*.05;}
 /* never past the edge of the picture: mirrored there */u=1.-abs(1.-abs(u));
 textureStore(oC,p,vec4f(select(S(u),textureLoad(tNow,p,0).rgb,all(u==v)),1.));}
// a: focus, opening, largest circle
fn coc(z:f32)->f32{return clamp((z-A.a.x)/z*A.a.y,-A.a.z*.6,A.a.z);}
@compute @workgroup_size(8,8) fn dof(@builtin(global_invocation_id) id:vec3u){let p=vec2i(id.xy);if(any(vec2f(p)>=F.uOut)){return;}let v=(vec2f(p)+.5)/F.uOut;let z=zAt(v);let c=coc(z);var s=textureLoad(tNow,p,0).rgb;var w=1.;let n=textureLoad(tBlue,p&vec2i(63),0).r;let R=max(abs(c),A.a.z*.35);
 for(var i=0;i<26;i++){let q=disk(i,26,n)*R;let u=v+q*vec2f(F.uOut.y/F.uOut.x,1.);let y=zAt(u);let l=length(q);var cv=abs(coc(y));if(y>z){cv=min(cv,abs(c)*1.5);}let k=smoothstep(l-.0012,l+.0004,cv);if(k<=0.){continue;}s+=S(u)*k;w+=k;}textureStore(oC,p,vec4f(s/w,1.));}
// glare, down and up again
@compute @workgroup_size(8,8) fn down(@builtin(global_invocation_id) id:vec3u){let o=vec2f(textureDimensions(oC));let p=vec2f(id.xy);if(any(p>=o)){return;}let v=(p+.5)/o;let e=1./vec2f(textureDimensions(tNow));let a=S(v+vec2f(-2.,2.)*e);let b=S(v+vec2f(0.,2.)*e);let c=S(v+vec2f(2.,2.)*e);let d=S(v+vec2f(-2.,0.)*e);let m=S(v);let f=S(v+vec2f(2.,0.)*e);let g=S(v+vec2f(-2.,-2.)*e);let h=S(v+vec2f(0.,-2.)*e);let i=S(v+vec2f(2.,-2.)*e);let j=S(v+vec2f(-1.,1.)*e)+S(v+vec2f(1.,1.)*e)+S(v+vec2f(-1.,-1.)*e)+S(v+vec2f(1.,-1.)*e);
 var q=array<vec3f,5>(j*.25,(a+b+d+m)*.25,(b+c+m+f)*.25,(d+m+g+h)*.25,(m+f+h+i)*.25);var s=vec4f(0.);for(var k=0;k<5;k++){let w=select(.125,.5,k==0)*select(1.,1./(1.+luma(q[k])),A.a.x>.5);s+=vec4f(q[k],1.)*w;}textureStore(oC,vec2i(id.xy),vec4f(min(s.rgb/s.a,vec3f(200.)),1.));}
@compute @workgroup_size(8,8) fn up(@builtin(global_invocation_id) id:vec3u){let o=vec2f(textureDimensions(oC));let p=vec2f(id.xy);if(any(p>=o)){return;}let v=(p+.5)/o;let e=1./vec2f(textureDimensions(tNow));var s=S(v)*4.;s+=(S(v+vec2f(-1.,0.)*e)+S(v+vec2f(1.,0.)*e)+S(v+vec2f(0.,1.)*e)+S(v+vec2f(0.,-1.)*e))*2.;s+=S(v-e)+S(v+e)+S(v+vec2f(-1.,1.)*e)+S(v+vec2f(1.,-1.)*e);textureStore(oC,vec2i(id.xy),vec4f(mix(textureLoad(tBase,vec2i(id.xy),0).rgb,s/16.,A.a.x),1.));}
