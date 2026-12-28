//#use common shock
// The smoke over the burning field: a box of half metre cells that the wind blows through. It is fed at a dozen places where the ring burns hardest, each a plume of its own, rises as long as it is hot, is laid over and drawn out by the wind, and thins out. Twenty-five steps a second (field-fire.js); air-field.wgsl tears it into wisps
struct B{n:vec4f,lo:vec4f,sz:vec4f,k:vec4f,v:array<vec4f,16>}// cells, seconds of a step | where the box begins, how much smoke is fed | its size, how fast it thins | how hard all burns, how fast it rises, how much of the wind it takes, how many plumes | the plumes: x, z, how much, how wide
@bind var<uniform> A:B;
@bind var tS:texture_3d<f32>;
@bind var oS:texture_storage_3d<rgba16float,write>;
fn swirl(p:vec3f)->vec3f{let q=p*vec3f(.045,.07,.045);let t=F.uTime*.035;let a=cloud3(q+vec3f(t,0.,-t*.7)).rg;let b=cloud3(q.zxy*1.3+vec3f(.4,t,.2)).rg;return vec3f(a.x-.5,(b.x-.5)*.8,a.y-.5)*2.;}
// read between the cells with a curve that keeps edges (Catmull-Rom, seven looks): with straight lines between them a plume would be a cloud after three seconds
fn sharp(u:vec3f,n:vec3f)->vec4f{let p=u*n;let c=floor(p-.5)+.5;let f=p-c;let w0=f*(-.5+f*(1.-.5*f));let w1=1.+f*f*(-2.5+1.5*f);let w2=f*(.5+f*(2.-1.5*f));let w3=f*f*(-.5+.5*f);let w=w1+w2;let a=(c-1.)/n;let b=(c+w2/w)/n;let d=(c+2.)/n;let m=textureSampleLevel(tS,sCla,b,0.);
 let k=vec4f(w.x*w.y*w.z,w.y*w.z,w.x*w.z,w.x*w.y);var s=m*k.x;s+=(textureSampleLevel(tS,sCla,vec3f(a.x,b.yz),0.)*w0.x+textureSampleLevel(tS,sCla,vec3f(d.x,b.yz),0.)*w3.x)*k.y;s+=(textureSampleLevel(tS,sCla,vec3f(b.x,a.y,b.z),0.)*w0.y+textureSampleLevel(tS,sCla,vec3f(b.x,d.y,b.z),0.)*w3.y)*k.z;s+=(textureSampleLevel(tS,sCla,vec3f(b.xy,a.z),0.)*w0.z+textureSampleLevel(tS,sCla,vec3f(b.xy,d.z),0.)*w3.z)*k.w;
 return clamp(s/(k.x+(w0.x+w3.x)*k.y+(w0.y+w3.y)*k.z+(w0.z+w3.z)*k.w),vec4f(0.),m*1.35+.02);}
@compute @workgroup_size(4,4,4) fn main(@builtin(global_invocation_id) id:vec3u){let n=A.n.xyz;if(any(vec3f(id)>=n)){return;}let u=(vec3f(id)+.5)/n;let p=A.lo.xyz+u*A.sz.xyz;let dt=A.n.w;let h=textureLoad(tS,vec3i(id),0);
 let g=gust(p.xz);let sp=(F.uWd.z+F.uWd.w*g)*A.k.z*(.30+.70*smoothstep(0.,3.6,p.y));let v=vec3f(F.uWd.x*sp,A.k.y*(.42+1.25*min(h.z,1.))*(1.-.30*g),F.uWd.y*sp)+swirl(p)*(.55+.9*g)+vec3f(1.,0.,1.)*shock(p.xz,0.).xxy*13.*exp(-max(p.y-1.,0.)*.16);
 let b=u-v*dt/A.sz.xyz;var o=vec4f(0.);if(all(b>vec3f(-.02))&&all(b<vec3f(1.02))){o=sharp(b,n);}
 /* over the circle, where they fight, it does not stay */let ring=smoothstep(12.2,8.5,length(p.xz))*smoothstep(4.6,2.2,p.y);
 /* what has spread thin is gone: it loses a share, and a fixed amount besides. Without that the coarse cells smear a plume into fog over the whole field */o.y=max(o.y*exp(-dt*(A.sz.w+.85*ring+.05*max(p.y-4.,0.)))-dt*(.075+.30*ring),0.);o.z*=exp(-dt*.38);
 if(p.y<1.6){for(var i=0;i<i32(A.k.w);i++){let V=A.v[i];let e=p.xz-V.xy;let d2=dot(e,e)/(V.w*V.w);if(d2>4.){continue;}/* it does not smoke evenly: puffs, and now and then hardly any */let s=f32(i)*.173;let w=noise(vec2f(F.uTime*.019+s,s*2.3)).r;let f=noise(vec2f(F.uTime*.085+s*3.1,s)).g;let q=exp(-d2)*(1.25-p.y*.6)*(.15+1.1*smoothstep(.30,.68,w*.6+f*.45))*V.z*A.k.x;o.y+=q*A.lo.w*dt;o.z=max(o.z,min(q*1.4,1.));}}
 let e=smoothstep(0.,.10,u.x)*smoothstep(1.,.86,u.x)*smoothstep(0.,.10,u.z)*smoothstep(1.,.86,u.z)*smoothstep(1.,.62,u.y);textureStore(oS,vec3i(id),vec4f(0.,min(o.y,3.)*mix(1.,e,min(dt*6.,1.)),o.z,1.));}
