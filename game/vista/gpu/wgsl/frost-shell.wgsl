//#use frost
// The ice each of the frozen stands in, as one sees it: a tight wet coat over everything of him, here thin, there run together. Worked out from his own shape as it stands in the picture (frost-mask): each spot of him throws a ball of ice round itself, and all the balls run into each other. So it fits every enemy, whatever he is made of
// out: how far off its front is, against midZ, how much ice the eye looks through, how full it is there (its rim is where this is 1), whose (0: no ice)
struct I{p:vec4f,a:vec4f,b:vec4f}
@bindU var tM:texture_2d<f32>;
@bind var<storage,read> C:array<I>;// what hangs from him (frost-icicle)
@bind var oS:texture_storage_2d<rgba16float,write>;
const K=2.6;// how far they run together: against the thickness
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let px=vec2i(id.xy)+vec2i(A.o.xy);let p=vec2f(px)+.5;let size=vec2i(textureDimensions(tM));if(any(px>=size)){return;}
 /* near whom */var on=false;var R=0.;var z0=1e9;var near=0;for(var i=0;i<16;i++){let f=A.f[i];if(f.d.w<.5||(f.t.z>HOLD&&f.t.w>1.5)){continue;}if(all(p>=f.s.xy)&&all(p<=f.s.zw)){on=true;let w=midZ(i);if(w<z0){z0=w;near=i;}R=max(R,f.h.w);}}
 if(!on){textureStore(oS,px,vec4f(0.));return;}
 let m=F.uP[1].y*F.uOut.y*.5/z0;/* pixels a metre *//* ice runs and gathers: here thin over the bone, there thick */let mid0=F.uVPn*vec4f(A.f[near].at.xyz,1.);let here=(p-vec2f(mid0.x/mid0.w*.5+.5,.5-mid0.y/mid0.w*.5)*F.uOut)/m;let lumps=noise(here*vec2f(.62,.34)/(A.f[near].h.w/.058)+f32(near)*.21);let wob=.52+.58*smoothstep(.28,.72,lumps.r*.55+lumps.g*.45);let far=i32(ceil(R*1.2*m));let st=max(1,(far+9)/10);let n=far/st+1;/* every so many pixels are asked, always the same ones: so the sum changes smoothly from one place to the next */let home=(px/st)*st;
 var a=0.;var zs=0.;var full=0.;var best=1e9;var who=-1.;
 for(var y=-n;y<=n;y++){for(var x=-n;x<=n;x++){if(x*x+y*y>(n+1)*(n+1)){continue;}let q=home+vec2i(x,y)*st;if(any(q<vec2i(0))||any(q>=size)){continue;}let t=textureLoad(tM,q,0).xy;if(t.x<.5){continue;}let i=i32(t.x+.5)-1;let f=A.f[i];
  /* it grows over him from where the breath came, and melts from the outside */var g=1.;if(f.t.y<.45){let P=spotAt(vec2f(q)+.5,t.y);g=smoothstep(0.,.13,f.t.y-delay(i,P));}if(f.t.z>=0.&&f.t.w<1.5){g*=1.-smoothstep(0.,.42,f.t.z);}let r=f.h.w*g*wob;let d=length(vec2f(q-px))/m;if(d>=r){continue;}
  let h=sqrt(r*r-d*d);let zc=t.y-h;let e=exp(clamp((z0-t.y)*K/r,-60.,60.))*(exp(K*(1.-d*d/(r*r)))-1.);a+=e;zs+=t.y*e;let k=1.-d*d/(r*r);let u=f32(st)/(r*m);full+=k*k*u*u;if(zc<best){best=zc;who=f32(i);}}}
 /* the icicles */var ic=vec4f(1e9,0.,0.,-1.);for(var i=0;i<16;i++){let f=A.f[i];if(f.d.w<.5||(f.t.z>HOLD&&f.t.w>1.5)||any(p<f.s.xy)||any(p>f.s.zw)){continue;}for(var j=0u;j<HANG;j++){let c=C[u32(i)*HANG+j];if(c.a.w<=0.){continue;}let e=c.b.xy-c.a.xy;let k=sat(dot(p-c.a.xy,e)/max(dot(e,e),1.));let q=length(p-c.a.xy-e*k);let rr=c.a.w*(pow(1.-k,.9)+.07)*(1.+.13*sin(k*21.+f32(j)));if(q>=rr*2.){continue;}let v=2.-q/rr;let zc=mix(c.a.z,c.b.z,k)-sqrt(max(rr*rr-q*q,0.))/m;if(v>ic.z){ic=vec4f(zc,2.*sqrt(max(rr*rr-q*q,0.))/m+.004,v,f32(i));}}}
 if(who<0.&&ic.w>=0.){textureStore(oS,px,vec4f(ic.x-midZ(i32(ic.w)),ic.yzw+vec3f(0.,0.,1.)));return;}
 if(who<0.){textureStore(oS,px,vec4f(0.));return;}
 let r=A.f[i32(who)].h.w*wob;let u=f32(st)/(r*m);let mid=zs/a;let front=min(z0-log(max(a*u*u/11.9,1e-30))*r/K,mid);/* a flat wall of him would lie r behind it: pi ((e^K-1)/K - 1) = 11.9 */
 /* full: 1 at the rim, which lies about two thirds of the thickness off a wide piece of him, half of it off a thin bone */textureStore(oS,px,vec4f(front-midZ(i32(who)),min(2.*max(mid-front,0.),1.4*r)+.02,max(full/.085,ic.z),who+1.));}
