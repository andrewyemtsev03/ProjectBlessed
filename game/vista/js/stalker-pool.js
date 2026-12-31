// A STAND-IN FOR THE SEA, on the trial ground only (?roam=1, the Red Court) and only while real stalkers live there: js/roam-stalker.js brings it in when a place has a waterline and no water. The Court is flat: a sheet of murky water is laid over its floor from the make-believe waterline on, rises by a hand's breadth over the first metres, and pretends to a bed that falls away under it. Who swims is let down to that bed; what of him comes to be under the stones is hidden by them and by the murk. The real sea is the Lost Shore's (js/place-shore.js).
//   bed(x,z)  top(x,z)   how high the pretended bed and the water stand      deep(x,z)   how deep      ring(x,z,k)   something moves in it      ground   where the first pack is put, in the middle of it
const EDGE=-3,FAR=-13.4,WIDE=14.9,SHALLOW=4,RISE=.30;
export const deep=D=>D<=0?0:D<SHALLOW?D*.105:Math.min(1.6,.42+(D-SHALLOW)*.55),rise=D=>D<=0?0:RISE*(1-Math.exp(-D*.42));
const WGSL=`//#use common
struct Pool{a:vec4f,r:array<vec4f,64>}
@bind var<uniform> A:Pool;
@bind var tNow:texture_2d<f32>;
@bind var tD:texture_depth_2d;
@bind var oC:texture_storage_2d<rgba16float,write>;
fn high(z:f32)->f32{let D=${EDGE}.-z;return A.a.x+select(0.,${RISE}*(1.-exp(-D*.42)),D>0.);}
fn deepAt(z:f32)->f32{let D=max(0.,${EDGE}.-z);return select(min(1.6,.42+(D-${SHALLOW}.)*.55),D*.105,D<${SHALLOW}.);}
fn small(p:vec2f)->vec2f{let t=A.a.y;var g=vec2f(0.);for(var i=0;i<6;i++){let a=f32(i)*2.17+.6;let k=1.6+f32(i)*1.45;let d=vec2f(cos(a),sin(a));g+=d*cos(dot(p,d)*k+t*sqrt(k*9.8)*.55+f32(i)*3.1)*.018;}return g*(.6+.8*noise(p*.045+t*.006).r);}
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let px=vec2i(id.xy);let now=textureLoad(tNow,px,0);let d=textureLoad(tD,px,0);let uv=(vec2f(px)+.5)/F.uRes;let P=worldAt(uv,min(d,.99999));let V=normalize(F.uCam-P);
 /* a line of wet that comes and goes, as small waves do */let lap=.16*sin(A.a.y*.9+P.x*.35)+.10*sin(A.a.y*1.43-P.x*.8);let z0=P.z-lap;var h=high(z0);
 if(d>=1.||P.y>=h||abs(P.x)>${WIDE}||P.z<${FAR}-.5||P.y<A.a.x-.5){/* wet stone before it is dark */if(d<1.&&P.y<A.a.x+.05&&P.z>${EDGE}.-.6&&P.z<${EDGE}.+1.3&&abs(P.x)<${WIDE}){let w=1.-smoothstep(.1,1.3,P.z-${EDGE}.);textureStore(oC,px,vec4f(now.rgb*mix(1.,.55,w),now.a));return;}textureStore(oC,px,now);return;}
 let up0=h-P.y;let Q=P+V*(up0/max(V.y,.12));let D=${EDGE}.-(Q.z-lap);let near=smoothstep(0.,.5,D);
 var g=small(Q.xz)*near;var foam=0.;let n=i32(A.a.z);
 for(var i=0;i<n;i++){let r=A.r[i];let e=Q.xz-r.xy;let l=length(e);let age=A.a.y-r.z;if(age<0.||age>4.||l>6.){continue;}let R=.15+age*1.25;let x=(l-R)/(.10+.10*age);let a=r.w*exp(-age*1.5);let ring=exp(-x*x);g+=e/max(l,.05)*sin(x*3.)*ring*a*.42;foam+=ring*a*a*.42*smoothstep(1.6,.1,age)+smoothstep(.30+age*.5,0.,l)*a*.55*exp(-age*2.2);}
 let N=normalize(vec3f(-g.x,1.,-g.y));let q=vec2i(clamp(uv+N.xz*min(up0,.5)*vec2f(.03,.045),vec2f(.001),vec2f(.999))*F.uRes);let d2=textureLoad(tD,q,0);let P2=worldAt((vec2f(q)+.5)/F.uRes,min(d2,.99999));let bent=P2.y<h-.02&&d2<1.;let low=select(now.rgb,textureLoad(tNow,q,0).rgb,bent);let B=select(P,P2,bent);
 /* the stones lie as deep as the bed is said to be, whoever is above them as deep as he is */let stone=B.y<A.a.x+.045;let under=select(max(h-B.y,0.)*2.2,deepAt(Q.z-lap),stone);let way=under/max(V.y,.3)+under*.6;let T=exp(-way*vec3f(2.3,1.15,1.0));
 let sky=vec3f(.050,.085,.105);var c=low*T+vec3f(.010,.034,.036)*(1.-exp(-way*1.4))*(.6+1.2*luma(sky)*8.);
 let fr=.02+.98*pow(1.-sat(dot(N,V)),5.);c=mix(c,sky*1.6,fr);let H=normalize(V+F.uMoonDir);c+=F.uMoonCol*pow(sat(dot(N,H)),60.)*.004;
 let line=smoothstep(.30,.02,D)*smoothstep(.30,.62,noise(Q.xz*.8+A.a.y*.03).r);let f=sat(max(foam*smoothstep(.36,.66,noise(Q.xz*.17+vec2f(A.a.y*.013,0.)).r*.62+noise(Q.xz*.43-vec2f(0.,A.a.y*.017)).r*.38+foam*.22),line*.45));c=mix(c,(sky*3.2+F.uMoonCol*max(F.uMoonDir.y,.1)*.10),f*.8);
 textureStore(oC,px,vec4f(c,now.a));}
`;
export class Pool{
 constructor(w,y){this.w=w;this.y0=y;this.t=0;this.at=0;this.n=0;this.area={x:0,z:-6.2,r:5};const g=this.g=w.g;g.files['stalker-pool']=WGSL;this.f=new Float32Array(4+64*4);this.A=g.buf('stalker pool',this.f,GPUBufferUsage.UNIFORM);this.k=g.kernel('stalker pool',['stalker-pool'])}
 off(x,z){return Math.abs(x)<WIDE&&z>FAR-.5?EDGE-z:-1}
 deep(x,z){return deep(this.off(x,z))}
 top(x,z){const D=this.off(x,z);return D>0?this.y0+rise(D):null}
 bed(x,z){const D=this.off(x,z);return this.y0+rise(D)-deep(D)}
 ring(x,z,k=1){const o=4+(this.at++%64)*4;this.f[o]=x;this.f[o+1]=z;this.f[o+2]=this.t;this.f[o+3]=k;this.n=Math.min(64,this.n+1)}
 step(dt){this.t+=dt}
 draw(e,t,tD){if(!this.k.p)return null;const w=t.lit.width,h=t.lit.height;if(this.pw!==w||this.ph!==h){this.out?.destroy();this.out=this.g.tex('stalker pool',this.pw=w,this.ph=h,'rgba16float',{draw:true})}this.f[0]=this.y0;this.f[1]=this.t;this.f[2]=this.n;this.g.d.queue.writeBuffer(this.A,0,this.f);this.k.run(e,{A:this.A,tNow:t.lit,tD,oC:this.out},w/8,h/8);return this.out}
}
