// Once at the start: rays go up from every triangle of the light copy. Snow lies where the sky is seen
struct Node{a:vec4f,b:vec4f}
struct Tri{v:vec4f,e:vec4f,f:vec4f}
@bind var<storage,read> nodes:array<Node>;
@bind var<storage,read_write> tris:array<Tri>;
fn boxHit(n:u32,o:vec3f,iv:vec3f,t:f32)->bool{let a=(nodes[n].a.xyz-o)*iv;let b=(nodes[n].b.xyz-o)*iv;let lo=min(a,b);let hi=max(a,b);return min(min(hi.x,hi.y),min(hi.z,t))>=max(max(lo.x,lo.y),max(lo.z,0.));}
fn blocked(o:vec3f,d:vec3f,tmax:f32)->bool{let iv=1./d;var st:array<u32,40>;var sp=1;st[0]=0u;for(var g=0;g<600&&sp>0;g++){sp--;let n=st[sp];if(!boxHit(n,o,iv,tmax)){continue;}let c=bitcast<u32>(nodes[n].b.w);let l=bitcast<u32>(nodes[n].a.w);if(c==0u){if(sp<38){st[sp]=l;st[sp+1]=l+1u;sp+=2;}continue;}
 for(var i=l;i<l+c;i++){let v=tris[i].v.xyz;let e=tris[i].e.xyz;let f=tris[i].f.xyz;let p=cross(d,f);let k=1./dot(e,p);let s=o-v;let u=k*dot(s,p);if(u<0.||u>1.){continue;}let q=cross(s,e);let w=k*dot(d,q);if(w<0.||u+w>1.){continue;}let t=k*dot(f,q);if(t>.02&&t<tmax){return true;}}}return false;}
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id:vec3u){let i=id.x+id.y*4194240u;if(i>=arrayLength(&tris)){return;}let T=tris[i];let n=normalize(cross(T.e.xyz,T.f.xyz));var c=unpack4x8unorm(bitcast<u32>(T.v.w));if(c.a<=0.||abs(n.y)<.3){c.a=0.;}else{let o=T.v.xyz+(T.e.xyz+T.f.xyz)/3.+n*.02+vec3f(0.,.03,0.);var s=0.;for(var k=0;k<4;k++){let a=f32(k)*1.571+f32(i)*.7;if(!blocked(o,normalize(vec3f(cos(a)*.28+.13,1.,sin(a)*.28-.09)),12.)){s+=.25;}}c.a*=s;}
 tris[i].v.w=bitcast<f32>(pack4x8unorm(c));}
