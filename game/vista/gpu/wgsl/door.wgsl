//#use surf
//#use medium-at
// The light of the Last Door, from the data of js/lastdoor.js (see foes/lastdoor-light.js). Shapes and times of seam, blade, burnt line and stamp are those of js/lastdoor-light.js
struct Door{a:vec4f,b:vec4f,at:vec4f,t:vec4f,so:vec4f,sd:vec4f,sa:vec4f,sb:vec4f,pf:vec4f}
// a: where the beam begins, how strong | b: where it ends, his second lamp | at: where he stood when he burned the line, which way | t: seconds since, on the way back, angle now
// so: the foot of the blade, its height | sd: its way, its length | sa: foot of the seam, how strong | sb: its top; seconds since the stamp | pf: the ring of the stamp, how wide
@bind var<uniform> M:Door;
@bind var tM:texture_3d<f32>;
@bind var<storage,read> H:array<f32>;
@bind var<storage,read> Q:array<vec4f>;
const FIRE=vec3f(1.,.56,.24);
struct O{@builtin(position) p:vec4f,@location(0) w:vec3f,@location(1) v:vec3f,@location(2) @interpolate(flat) k:f32}
// the light through the seam, over the angle: one wide blade and thin ones beside it
fn blades(a:f32,r:f32)->f32{let w=.030+.030/(r+.35);let n=noise(vec2f(a*2.3+.31,F.uTime*.05)).r;let m=noise(vec2f(a*9.,F.uTime*.11+.5)).b;var c=exp(-a*a/(w*w));let e=vec4f((a-.17-.02*n)/(w*.8),(a+.20+.03*m)/(w*.75),(a-.37)/(w*.9),(a+.42)/(w*.9));c+=dot(vec4f(.42,.36,.20,.18),exp(-e*e));return c+.07*exp(-a*a*5.)*(.5+m);}
/* ---- on the stones: laid on the lit picture before the fog ---- */
@vertex fn vOn(@builtin(vertex_index) v:u32)->@builtin(position) vec4f{return vec4f(f32((v<<1u)&2u)*2.-1.,f32(v&2u)*2.-1.,0.,1.);}
@fragment fn fOn(@builtin(position) q:vec4f)->@location(0) vec4f{let px=vec2i(q.xy);/* nothing of this reaches farther than eight metres from him, or from the line he has burned */{let z=textureLoad(tD,px,0);if(z>=1.){discard;}let p=worldAt(q.xy/F.uRes,z);if(min(distance(p.xz,M.so.xz),select(1e3,distance(p.xz,M.at.xz),M.t.x>0.))>20.){discard;}}/* and all of it is laid out for a gate of more than six metres */let s=surf(px);let P=s.P;var c=vec3f(0.);let lamp=i32(M.b.w);
 // the blade
 if(M.sa.w>0.){let d=P-M.so.xyz;let z=dot(d,M.sd.xyz);let x=dot(d,vec3f(M.sd.z,0.,-M.sd.x));let r=length(vec2f(x,z));let R=M.sd.w;let T=M.so.w;if(z>.03&&r<R&&d.y<T+.3&&d.y>-1.2){
  let k=blades(atan2(x,z+.55),r+.3)*smoothstep(R,R*.35,r)*smoothstep(.10,.75,z)/(r*.42+.55)*smoothstep(T+.3,T-.5,d.y);if(k>.002){let l=normalize(M.so.xyz+vec3f(0.,T*.55,0.)-P);var v=1.;if(z>.9){v=shSoft(lamp,P,s.N,.045,px);}
   c+=mix(vec3f(1.,.27,.045),vec3f(1.,.42,.12),sat(k*.9))*M.sa.w*k*v*(spread(s,l)*70.+mirrored(s,l,.22)*8.);}}}
 // where the beam has been, the stones go on glowing: white, orange, dark red, out
 if(M.t.x>0.){let d=P-M.at.xyz;let r=length(d.xz);if(r>.7&&r<6.9&&abs(d.y)<1.2&&s.N.y>.2&&abs(P.y-roof(P+vec3f(0.,.02,0.)))<.09){var a=atan2(d.x,d.z)-M.at.w;a=atan2(sin(a),cos(a));if(abs(a)<.66){let w=P.xz;let n=noise(w*.75).r;let m=noise(w*2.9).b;let f=noise(w*7.3).g;
  let t0=(a*M.t.y+.576)/1.152;let e=clamp(t0,0.,1.);var g=e;for(var i=0;i<4;i++){g-=(g*g*(3.-2.*g)-e)/max(6.*g*(1.-g),.25);}let ag=M.t.x-g*1.24;let reach=smoothstep(3.4,5.6,r+(n-.5)*1.6)*smoothstep(6.85,6.5,r+(m-.5)*.3);let side=smoothstep(.625,.575,abs(a)+(f-.5)*.03);
  if(ag>0.){let vein=smoothstep(.11,0.,abs(m-.5))*smoothstep(.30,.60,n);c+=(vec3f(1.,.46,.10)*exp(-ag*2.2)*(.30+1.3*vein)+vec3f(1.,.13,.012)*exp(-ag*.75)*vein*.9*smoothstep(.35,.6,f))*reach*side*sat(1.-ag*.27)*1.5;}
  let o=(a-M.t.z)*r;let nr=smoothstep(4.2,6.3,r)*smoothstep(6.95,6.6,r);c+=M.a.w*(vec3f(1.,.90,.70)*smoothstep(.17,.05,abs(o)+(f-.5)*.10)*nr*5.+vec3f(1.,.42,.10)*exp(-abs(o)*4.2)*nr*.9);}}}
 // the beam is a lamp as long as it is: how much of it a surface sees has a closed form; in wet stone and ice it stands as a line
 if(M.a.w>.01){let u=M.b.xyz-M.a.xyz;let len=length(u);let d=u/len;let v=P-M.a.xyz;let y=dot(v,d);let hv=v-d*y;let h2=dot(hv,hv)+.012;let h=sqrt(h2);let fade=smoothstep(6.5,1.,h);if(fade>0.&&y>-6.&&y<len+6.){let r0=sqrt(y*y+h2);let r1=sqrt((len-y)*(len-y)+h2);
   let t0=-y;let t1=len-y;let l=-hv/h;let nb=mix(s.N,l,.20*s.sno);let E=max(dot(nb,-hv)*(t1/r1-t0/r0)/h2+dot(nb,d)*(1./r0-1./r1),0.);/* what stands in its way: asked of the two lamps at its ends, the nearer one counts */var v2=1.;{let e=sat(y/len);v2=mix(shSoft(i32(M.t.w),P,s.N,.05,px),shSoft(lamp,P,s.N,.05,px),smoothstep(.25,.75,e));}let k=M.a.w*fade*4.4*mix(.06,1.,v2);c+=FIRE*k*E*s.df*(1.+s.ice)/PI;
   let r=reflect(-s.V,select(s.N,s.Nf,s.fA>0.));let l0=M.a.xyz-P;let rd=dot(r,u);let tt=clamp((dot(r,l0)*rd-dot(l0,u))/max(len*len-rd*rd,1e-3),0.,1.);let L0=l0+u*tt;let D2=dot(L0,L0)+.02;c+=vec3f(1.,.62,.30)*min(k*mirrored(s,L0/sqrt(D2),.05/sqrt(D2))/sqrt(D2)*.9,vec3f(5.))*(1.-.9*s.sno);}}
 return vec4f(min(c,vec3f(30.)),0.);}
/* ---- in the air ---- */
fn medium(uv:vec2f,t:f32)->vec4f{return textureSampleLevel(tM,sCla,vec3f(uv,mediumS(t)),0.);}
const WIDE=4.4;// metres to either side of the beam that show its light in the air
@vertex fn vBeam(@builtin(vertex_index) v:u32)->O{let q=corner(v);let u=normalize(M.b.xyz-M.a.xyz);let p=select(M.b.xyz+u*WIDE*.8,M.a.xyz-u*WIDE*.5,q.y<0.);let s=normalize(cross(u,F.uCam-(M.a.xyz+M.b.xyz)*.5));let w=p+s*q.x*WIDE;return O(F.uVPn*vec4f(w,1.),w,vec3f(0.),0.);}
@fragment fn fBeam(o:O)->@location(0) vec4f{let d=normalize(o.w-F.uCam);let uv=o.p.xy/F.uOut;let end=behind(o.p)/dot(d,fwd());let U=M.b.xyz-M.a.xyz;let len=length(U);let u=U/len;let c=cross(d,u);let sn=max(length(c),.05);let q=M.a.xyz-F.uCam;let x=dot(q,c)/sn;let h=abs(x);
 // where the look passes closest to it: how far off, and how far along the beam
 let du=dot(d,u);let tc=(dot(q,d)-dot(q,u)*du)/(sn*sn);let y=dot(F.uCam+d*tc-M.a.xyz,u);let t=F.uTime;
 // the air it lights, along the look and up to whatever stands there. The looks lie closer together near the beam
 let H0=sqrt(h*h+.0016);let hw=sqrt(max(WIDE*WIDE-h*h,0.));let a=max(tc-hw/sn,0.);let b=min(tc+hw/sn,end);var c0=vec3f(0.);
 if(b>a&&h<WIDE){let a0=atan((a-tc)*sn/H0);let a1=atan((b-tc)*sn/H0);const n=7;let j=textureLoad(tBlue,vec2i(o.p.xy)&vec2i(63),0).r;var s=0.;for(var i=0;i<n;i++){let an=mix(a0,a1,(f32(i)+j)/f32(n));let tt=tc+H0/sn*tan(an);let me=medium(uv,tt);let p=F.uCam+d*tt;let e=length(p-M.a.xyz-u*clamp(dot(p-M.a.xyz,u),0.,len));let sm=cloud3((p-W3(t*1.7))*.22+vec3f(0.,-t*.03,0.)).r;/* a line of light fades with the distance, not with its square */s+=(me.r*.9+me.g*F.uAmbK*.30+.0035)*(.25+2.3*smoothstep(.34,.70,sm))*me.a*exp(-e*.62)*sat(1.-e/WIDE)/max(cos(an),.12);}
  let y1=.5*(y/sqrt(y*y+h*h+.05)+(len-y)/sqrt((len-y)*(len-y)+h*h+.05));c0=FIRE*s*(a1-a0)/f32(n)/sn*max(y1,0.)*1.9;}
 // the beam: a white core no thicker than the rule says, torn threads round it
 if(tc>0.&&y>-.05&&y<len+.12){let n=noise(vec2f(y*.11-t*1.9,x*.5+.3)).r-.5;let m=noise(vec2f(y*.37-t*3.3,x*.9+.7)).b;let w=.115+.045*noise(vec2f(y*.25-t*2.7,.1)).g;let a1=abs(x+n*.05);let core=smoothstep(w,w*.25,a1);var th=0.;for(var i=0;i<3;i++){let f=f32(i);let e=abs(x-(noise(vec2f(y*.09-t*(.8+f*.3),.17+f*.29)).r-.5)*.95*smoothstep(0.,1.4,y));th+=exp(-e*e*2600.)*.55*smoothstep(.35,.75,m+.2);}
  let halo=exp(-a1*6.)*(.24+.62*m)+exp(-a1*2.6)*.055;let ends=smoothstep(0.,.35,y)*mix(1.,1.35,smoothstep(len-1.2,len,y))*smoothstep(len+.12,len,y);c0+=(vec3f(1.,.80,.50)*core*5.4+vec3f(1.,.60,.24)*th*2.6+vec3f(1.,.40,.10)*halo*1.5)*ends*sat((end-tc)*5.+.6);}
 let k=M.a.w;return vec4f(c0*k*mix(vec3f(1.,.38,.09),vec3f(1.),sat(k*1.3)),0.);}
// before the seam, in the air: a thin upright sheet, seen best from the side
@vertex fn vSheet(@builtin(vertex_index) v:u32)->O{let q=corner(v)*.5+.5;let w=M.so.xyz+M.sd.xyz*q.x*4.8+vec3f(0.,q.y*M.so.w*(1.-.28*q.x)-.12*q.x,0.);return O(F.uVPn*vec4f(w,1.),w,vec3f(q,0.),0.);}
@fragment fn fSheet(o:O)->@location(0) vec4f{let z=1./o.p.w;let v=o.v.xy;let n=noise(vec2f(v.x*.40-F.uTime*.13,v.y*.35+F.uTime*.03)).r;let m=.5*noise(vec2f(v.x*.08-F.uTime*.05,v.y*.55)).r+.3;let me=medium(o.p.xy/F.uOut,z);/* it has no edges: it thins out upward and along the way, raggedly, and begins softly at the oak */let rag=v.y+(n-.5)*.35;let k=.72*pow(1.-v.x,2.2)*smoothstep(0.,.22,v.y)*smoothstep(1.,.35,rag)*smoothstep(1.,.82,v.y)*(.25+.95*n*m*2.)*smoothstep(0.,.16,v.x)*sat((behind(o.p)-z)*6.+.3);return vec4f(vec3f(1.,.30,.055)*k*M.sa.w*(.30+me.r*4.),0.);}
// the seam itself, burning
@vertex fn vSeam(@builtin(vertex_index) v:u32)->O{let q=corner(v);let y=q.y*.5+.5;var P=mix(M.sa.xyz,M.sb.xyz,y);let t=normalize(F.uCam-P);let s=normalize(cross(M.sb.xyz-M.sa.xyz,t));P+=s*q.x*.24+t*.05;return O(F.uVPn*vec4f(P,1.),P,vec3f(q.x*.24,y,0.),0.);}
@fragment fn fSeam(o:O)->@location(0) vec4f{let v=o.v.xy;let n=noise(vec2f(v.y*.9,F.uTime*.13)).r;let m=noise(vec2f(v.y*3.1+.4,F.uTime*.4)).b;let q=noise(vec2f(v.y*1.7+.2,.63)).g;let x=abs(v.x+(q-.5)*.040);let w=.006+.045*smoothstep(.25,.8,q*.5+m*.5);let e=smoothstep(0.,.06,v.y)*smoothstep(1.,.94,v.y);let k=smoothstep(w,w*.3,x)*(.6+.8*n);
 return vec4f((vec3f(1.,.42,.10)*k*2.7+vec3f(1.,.26,.035)*(exp(-x*16.)*.50*smoothstep(.24,.11,abs(v.x))))*M.sa.w*e*sat((behind(o.p)-1./o.p.w)*12.+.8),0.);}
// the ring of a stamp: dust and snow thrown along the ground, lit from the cracks above it
@vertex fn vRing(@builtin(vertex_index) v:u32)->O{let c=v/6u;let e=vec2u(corner(v%6u)*.5+.5);let i=c%56u+e.x;let j=c/56u+e.y;let r=.5+3.*f32(j)/12.;let a=6.2831853*f32(i)/56.;let T=M.sb.w;let R=r*M.pf.w;let w=vec3f(M.pf.x+sin(a)*R,H[j*57u+i]+.05+.22*sat(T*1.6)*smoothstep(.5,2.8,r),M.pf.z+cos(a)*R);return O(F.uVPn*vec4f(w,1.),w,vec3f(r,a,0.),0.);}
@fragment fn fRing(o:O)->@location(0) vec4f{let t=M.sb.w;let r=o.v.x;let q=r-(.7+2.4*(1.-exp(-t*5.5)));let n=noise(o.w.xz*.43-t*.05).r;let m=noise(o.w.xz*1.35+t*.11).b;let s=noise(vec2f(o.v.y*1.9,r*.10-t*.30)).g;let body=smoothstep(-1.5,-.05,q+(n-.5)*.9)*smoothstep(.22,-.02,q+(m-.5)*.25);let k=body*smoothstep(.12,.95,m*.35+n*.65)*(.55+.6*s)*exp(-t*2.6)*sat(1.3-t);return vec4f(vec3f(1.,.40,.135)*k*sat((behind(o.p)-1./o.p.w)*5.+.5)*.34,0.);}
// sparks and dust on the wind: into him, or out of him
@vertex fn vDust(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{let a=Q[i*2u];let b=Q[i*2u+1u];if(b.w<=0.){return O(OFF,vec3f(0.),vec3f(0.),0.);}let q=corner(v);let s=streak(a.xyz,a.xyz-b.xyz*.020,a.w,q);return O(s.p,a.xyz,vec3f(q,0.),b.w*s.thin);}
@fragment fn fDust(o:O)->@location(0) vec4f{if(behind(o.p)<1./o.p.w-.03){discard;}let c=(1.-o.v.x*o.v.x)*smoothstep(1.,.3,abs(o.v.y));return vec4f(mix(vec3f(1.,.22,.02),vec3f(1.,.66,.28),sat(o.k))*c*o.k*7.,0.);}
