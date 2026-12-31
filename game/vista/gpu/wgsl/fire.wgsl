//#use common
// Fire as a gas in three dimensions: heat rises, drags the air along, the wind leans on it, it burns out. Two of them: the brazier and the torch in the hand.
struct Sim{n:vec4f,/* cells x,y,z, metres of a cell */at:vec4f,/* middle of the floor, time step */u:vec4f,/* how fast the whole box moves, how strongly it burns */w:vec4f,/* the wind here, turbulence */s:vec4f,/* radius of the bed, height of it (spots: size of one), how fast a flame burns out, lift */k:vec4f/* seed, brightness, which one, how many spots burn (0: a bed) */,o:vec4f/* where the bed lies from the middle x,z; which way his running draws the flame x,z, and how far, 0..1 */}
@bind var<uniform> A:Sim;
@bind var<uniform> B:array<vec4f,16>;
@bind var tV:texture_3d<f32>;
@bind var tT:texture_3d<f32>;
@bindU var tP:texture_3d<f32>;
@bind var oV:texture_storage_3d<rgba16float,write>;
@bind var oP:texture_storage_3d<r32float,write>;
fn v(q:vec3f)->vec3f{return textureSampleLevel(tV,sCla,q,0.).xyz;}
fn P(c:vec3i)->f32{return textureLoad(tP,clamp(c,vec3i(0),vec3i(A.n.xyz)-1),0).r;}
fn VL(c:vec3i)->vec3f{return textureLoad(tV,clamp(c,vec3i(0),vec3i(A.n.xyz)-1),0).xyz;}
// the bed: flames stand on it in tufts that wander
// a body burns where it burns: spots, licking up and dying down
fn body(p:vec3f)->f32{var s=0.;for(var i=0;i<16;i++){let b=B[i];s=max(s,b.w*smoothstep(1.,.40,length((p-b.xyz)*vec3f(1.,.8,1.))/A.s.y));}if(s<=0.){return 0.;}let m=cloud3(vec3f(p.x*.5+A.k.x,p.y*.35-F.uTime*.9,p.z*.5)).g;return s*smoothstep(.22,.55,m*.8+s*.22);}
fn bed(p:vec3f)->f32{if(A.k.w>0.){return body(p);}let r=length(p.xz)/A.s.x;let t=F.uTime;let n=cloud3(vec3f(p.x*1.1/A.s.x*.4+A.k.x,t*.55+A.k.x,p.z*1.1/A.s.x*.4)).r;let m=cloud3(vec3f(p.x*.9/A.s.x+A.k.x,t*.9,p.z*.9/A.s.x)).g;return smoothstep(1.,.62,r+(m-.5)*.5)*smoothstep(A.s.y,A.s.y*.35,p.y)*smoothstep(.30,.62,n*.6+m*.5+.12*(1.-r));}
fn ctr(id:vec3u)->vec3f{let q=(vec3f(id)+.5)*A.n.w;return vec3f(q.x-A.n.x*A.n.w*.5-A.o.x,q.y,q.z-A.n.z*A.n.w*.5-A.o.y);}// metres from the middle of the bed
@compute @workgroup_size(4,4,4) fn push(@builtin(global_invocation_id) id:vec3u){if(any(vec3f(id)>=A.n.xyz)){return;}let c=vec3i(id);let S=A.n.xyz*A.n.w;let q=(vec3f(id)+.5)/A.n.xyz;let dt=A.at.w;let v0=VL(c);let b=q-(v0-A.u.xyz)*dt/S;var o=v(b);let T=textureLoad(tT,c,0);let p=ctr(id);
 o.y+=(T.x*A.s.w-T.y*.4)*dt;let hot=smoothstep(.02,.35,T.x);
 // the wind takes hold of whatever is not held up by heat
 let grip=1.-exp(-dt*mix(7.,2.6,hot)*smoothstep(0.,.25,q.y+.1));o=mix(o,vec3f(A.w.x,o.y*.6,A.w.z),grip*vec3f(1.,.35,1.));
 // small swirls that the grid is too coarse to grow by itself
 let e=.35/A.n.w/48.;let x=p*e*.55+vec3f(A.k.x,-F.uTime*.55,A.k.x*.7);let h=.035;let c0=cloud3(x);let cx=cloud3(x+vec3f(h,0.,0.));let cy=cloud3(x+vec3f(0.,h,0.));let cz=cloud3(x+vec3f(0.,0.,h));o+=vec3f((cy.r-c0.r)-(cz.g-c0.g),(cz.g-c0.g)*.5-(cx.r-c0.r),(cx.g-c0.g)-(cy.r-c0.r))/h*A.w.w*dt*(.25+hot);
 let s=bed(p);o=mix(o,select(vec3f(-p.x*1.2,1.4,-p.z*1.2),vec3f(0.,1.4,0.),A.k.w>0.)+A.u.xyz,s*.35);o*=exp(-dt*.5);let ed=smoothstep(0.,.05,q.x)*smoothstep(1.,.95,q.x)*smoothstep(0.,.05,q.z)*smoothstep(1.,.95,q.z);textureStore(oV,c,vec4f(mix(vec3f(A.w.x,o.y*.5,A.w.z),o,ed),0.));}
@compute @workgroup_size(4,4,4) fn div(@builtin(global_invocation_id) id:vec3u){if(any(vec3f(id)>=A.n.xyz)){return;}let c=vec3i(id);let T=textureLoad(tT,c,0).x;let d=(VL(c+vec3i(1,0,0)).x-VL(c-vec3i(1,0,0)).x+VL(c+vec3i(0,1,0)).y-VL(c-vec3i(0,1,0)).y+VL(c+vec3i(0,0,1)).z-VL(c-vec3i(0,0,1)).z)*.5;textureStore(oP,c,vec4f(d-A.n.w*1.6*smoothstep(.55,1.,T),0.,0.,0.));}
@bindU var tDv:texture_3d<f32>;
@compute @workgroup_size(4,4,4) fn jac(@builtin(global_invocation_id) id:vec3u){if(any(vec3f(id)>=A.n.xyz)){return;}let c=vec3i(id);let m=vec3i(A.n.xyz)-1;var s=P(c+vec3i(1,0,0))+P(c-vec3i(1,0,0))+P(c+vec3i(0,1,0))+P(c-vec3i(0,1,0))+P(c+vec3i(0,0,1))+P(c-vec3i(0,0,1));if(c.x==0||c.z==0||c.x==m.x||c.z==m.z||c.y==m.y){textureStore(oP,c,vec4f(0.));return;}textureStore(oP,c,vec4f((s-textureLoad(tDv,c,0).r)/6.,0.,0.,0.));}
@compute @workgroup_size(4,4,4) fn prj(@builtin(global_invocation_id) id:vec3u){if(any(vec3f(id)>=A.n.xyz)){return;}let c=vec3i(id);var o=VL(c)-vec3f(P(c+vec3i(1,0,0))-P(c-vec3i(1,0,0)),P(c+vec3i(0,1,0))-P(c-vec3i(0,1,0)),P(c+vec3i(0,0,1))-P(c-vec3i(0,0,1)))*.5;if(c.y==0){o.y=max(o.y,0.);}textureStore(oV,c,vec4f(clamp(o,vec3f(-12.),vec3f(12.)),0.));}
@compute @workgroup_size(4,4,4) fn burn(@builtin(global_invocation_id) id:vec3u){if(any(vec3f(id)>=A.n.xyz)){return;}let c=vec3i(id);let S=A.n.xyz*A.n.w;let q=(vec3f(id)+.5)/A.n.xyz;let dt=A.at.w;let k=(VL(c)-A.u.xyz)*dt/S;let m=q-k*.5;let u=(v(m)-A.u.xyz)*dt/S;let b=q-u;var a=textureSampleLevel(tT,sCla,b,0.);
 // there and back again: what the way loses is given back, within what is there
 let f=textureSampleLevel(tT,sCla,b+u,0.);let e=1./A.n.xyz;var lo=a;var hi=a;for(var i=0;i<3;i++){var o=vec3f(0.);o[i]=e[i];let x=textureSampleLevel(tT,sCla,b+o,0.);let y=textureSampleLevel(tT,sCla,b-o,0.);lo=min(lo,min(x,y));hi=max(hi,max(x,y));}a=clamp(a+(textureLoad(tT,c,0)-f)*.5,lo,hi);
 let p=ctr(id);var T=a.x-dt*A.s.z*(.55+.9*(1.-smoothstep(.05,.5,a.x))+.5*q.y);var sm=a.y*exp(-dt*1.1)+dt*1.2*smoothstep(.03,.2,a.x)*smoothstep(.5,.2,a.x);T=max(T,bed(p)*A.u.w);let ed=smoothstep(0.,.06,q.x)*smoothstep(1.,.94,q.x)*smoothstep(0.,.06,q.z)*smoothstep(1.,.94,q.z)*smoothstep(1.,.86,q.y);textureStore(oV,c,vec4f(max(T,0.)*ed,max(sm,0.)*ed,0.,0.));}
