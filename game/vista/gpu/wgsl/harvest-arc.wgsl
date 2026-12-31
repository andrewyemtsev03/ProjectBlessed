//#use sprite
// The way of the scythe through the air (js/unique/harvester-fx.js, cut): not a sheet but a body of the Cinder Maw's fire (maw-blast.wgsl: the same gas, the same colours) that stands where the blade went, as thick as a fifth of the blade is long and swelling as it ages. Its edge is pale and hot where the steel is now; behind it the fire goes dark, is eaten through and is gone. On half the pixels each way
struct K{a:vec4f,b:vec4f}// the inner end of the blade, how old 0..1 | the outer end, metres along its way, below 0 where a way begins
@bind var<storage,read> S:array<K>;
@bind var<uniform> CH:array<vec4f,8>;// core hot body deep edge smoke soot glow (js/maw-fx.js)
struct O{@builtin(position) p:vec4f,@location(0) w:vec3f,@location(1) u:vec4f,@location(2) t:vec3f,@location(3) b:vec3f,@location(4) g:f32}
const SMALL=.5;
@vertex fn vs(@builtin(vertex_index) v:u32)->O{var o:O;o.p=OFF;let j=v/6u;let c=v%6u;let i=j+select(0u,1u,c==1u||c==3u||c==4u);let y=select(-.22,1.30,c==2u||c==4u||c==5u);if(S[j].b.w<0.||(S[j].a.w>=1.&&S[j+1u].a.w>=1.)){return o;}
 let k=S[i];var n=i+1u;if(k.b.w<0.){n=i;}var m=i;if(i>0u&&S[i-1u].b.w>=0.){m=i-1u;}let d=(S[m].b.xyz-S[n].b.xyz)*.7+(S[m].a.xyz-S[n].a.xyz)*.3;let l=max(length(d),1e-4);
 let out=k.b.xyz-k.a.xyz;let p=k.a.xyz+out*y;o.p=F.uVPn*vec4f(p,1.);o.w=p;o.u=vec4f(y,k.a.w,abs(k.b.w),length(out));o.t=d/l;o.b=out;o.g=clamp((S[n].a.w-S[m].a.w)/l,0.,2.);return o;}
// as the shot of the gun has it: dark within, burning along its skin
fn ramp(t:f32,f:f32,o:f32)->vec3f{return mix(mix(CH[3].rgb,CH[2].rgb,smoothstep(.10,.46,t)),mix(CH[1].rgb,CH[0].rgb,smoothstep(.62,1.,t)),smoothstep(.40,.74,t))+CH[4].rgb*.9*o*smoothstep(0.,.05,f)*smoothstep(.34,.08,f)*smoothstep(.02,.24,t+.12);}
@fragment fn fs(o:O)->@location(0) vec4f{let L=max(o.u.w,.05);let z=L/3.3;let B=normalize(o.b);let T0=o.t-B*dot(o.t,B);let sn=max(length(T0),.3);let T=T0/max(length(T0),1e-4);let N=cross(T,B);let e=o.w-F.uCam;let D=length(e);let r=e/D;let rl=vec3f(dot(r,T),dot(r,B),dot(r,N));
 /* only as deep as the fire is here, so that the steps are fine */let H=(mix(.055,.27,sqrt(clamp(o.u.y+.04,0.,1.)))+.012)*L;let reach=min(H/max(abs(rl.z),.05),H*2.6);let far=linZ(textureLoad(tD,vec2i(o.p.xy/ceil(F.uOut*SMALL)*F.uRes),0))/max(dot(r,fwd()),1e-3)-D;let t1=min(reach,far);if(t1<=-reach){discard;}
 /* seen along its own plane the threads lie on top of each other: there it is smooth and thin */let flat=smoothstep(.06,.62,abs(rl.z));let ds=2.*reach/18.;var t=-reach+ds*blue(vec2i(o.p.xy),41);var tr=1.;var C=vec3f(0.);let sd=vec3f(0.,2.7,.31);let now=F.uTime;
 for(var i=0;i<18;i++){if(t>=t1||tr<.03){break;}let q=rl*t;t+=ds;let y=o.u.x+q.y/L;let a=o.u.y-q.x*o.g/sn;let s=o.u.z+q.x/sn;if(a<-.02||a>1.){continue;}let n=q.z/L;
  /* thin at the steel, swelling behind it; and it draws back to the outer edge */let th=mix(.055,.27,sqrt(max(a,0.)));let slab=1.-(n*n)/(th*th);if(slab<=0.){continue;}let lo=mix(.10,.80,pow(max(a,0.),.75));let e=smoothstep(lo-.22,lo+.34,y)*smoothstep(1.24,.99,y)*smoothstep(-.02,select(.11,.34,L>1.5),a)*sqrt(slab);if(e<=.01){continue;}
  /* drawn out along its way, torn across it. The cloud's middle lies at .64 *//* and laid askew, or its grain shows as bricks */let w=s/select(.22,1.08,L>1.5);let u=vec3f(w*.055+y*.30+.007*sin(y*11.+w*1.7),y*.40-w*.017+.010*sin(w*2.3+y*4.)+.005*sin(w*5.1-y*7.),n*.75+w*.023+y*.17+.010*sin(w*1.9-y*6.))+sd;let v=vec3f(a*.35,-a*.25,now*.06);let n1=cloud3(u+v*.5).r;let n2=cloud3(u.yzx*vec3f(2.5,2.4,2.2)-v+(n1-.64)*.34).g;let n3=cloud3(u.zxy*vec3f(6.,4.6,6.6)+v*2.+(n2-.64)*.40).r;
  let f=e*1.55+(n1-.64)*2.0+((n2-.64)*2.1+(n3-.64)*1.2)*mix(.15,1.,flat)*(1.+a*1.3)-.42-a*1.75;let d=smoothstep(0.,.42,f);if(d<=0.){continue;}
  let edge=smoothstep(.74,1.,y)*smoothstep(1.16,1.02,y);let hot=f*.40+((n2-.5)*.75+(n3-.5)*.35)*mix(.2,1.,flat)+.50*edge*exp(-a*9.)-.12-a*.85;let al=1.-exp(-d*ds*mix(3.,7.,flat)/z);C+=tr*al*mix(ramp(sat(hot),f,1.-a)*mix(.22,1.,smoothstep(.36,.76,hot)),CH[3].rgb*.8,smoothstep(.16,.60,a)*smoothstep(.44,.10,hot));tr*=1.-al;}
 let al=1.-tr;if(al<.004){discard;}
 /* it thins out before the hero, so that he is not lost */let c=F.uDraft.xyz+vec3f(0.,.95,0.)-F.uCam;let k=dot(c,r);var d3=r*k-c;d3.y-=clamp(d3.y,-.8,.8);let hide=1.-.85*(1.-smoothstep(.30,.95,length(d3)))*step(D,k)*step(1.5,L);return vec4f(C,al*.94)*hide;}
