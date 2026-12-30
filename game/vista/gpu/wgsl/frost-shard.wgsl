//#use clear medium-at frost
// The ice of one who died in it, flying apart: hundreds of small pieces of what froze: broken lumps white with frost, some with dark ice at the break, and snow and ice powder among them. They go out from the blow, fast, spin, hit the ground, hop, skitter over it and lie there, snow on snow, until they melt. All of it follows from eight numbers for each and the time: nothing is reckoned while nobody has died
struct S{p:vec4f,n:vec4f}
@bind var<storage,read> B:array<S>;
@bindU var tGo:texture_2d<f32>;// how high one stands
@bind var<uniform> R:array<vec4f,2>;
struct O{@builtin(position) p:vec4f,@location(0) w:vec3f,@location(1) @interpolate(flat) n:vec3f,@location(2) @interpolate(flat) k:vec4f,@location(3) e:vec3f}// k: kind, its own number, how much of it is left, how thin it is against a pixel | e: how near each edge of this face is
fn floorAt(p:vec3f,y:f32)->f32{let u=(p.xz-R[0].xy)*R[0].zw;if(any(u<vec2f(0.))||any(u>=vec2f(1.))){return y;}let h=textureLoad(tGo,vec2i(u*vec2f(textureDimensions(tGo))),0).r;return select(-40.,h,h>-900.);}
fn turned(v:vec3f,ax:vec3f,a:f32)->vec3f{let c=cos(a);let s=sin(a);return v*c+cross(ax,v)*s+ax*dot(ax,v)*(1.-c);}
struct At{o:vec3f,spin:f32,lies:f32}
// away from the blow, out of him, and never back at who struck
fn flung(b:S,f:Foe,h:vec4f,dust:bool)->vec3f{let at=f.at.xyz+b.p.xyz;let d=vec3f(f.b.x,0.,f.b.y);let near=exp(-3.2*distance(at,f.h.xyz)/max(f.m.w,.6));var o=normalize(at-f.h.xyz+b.n.xyz*.35+d*.25);let back=min(dot(o,d),0.);o-=d*back*1.4;
 /* half of them only drop round him, the others are flung */let far=smoothstep(.30,.75,fract(b.n.w*7919.+h.x));let fast=(.7+1.1*h.y+(3.4*h.y*h.y+5.2*near*h.z)*far)*f.b.z;var v=o*fast+d*f.b.z*(.3+(.5+3.6*h.w*h.w)*far);v.y=v.y*.5+.3+2.0*h.x*h.x*far+1.7*near*far;return select(v,v*.62+vec3f(0.,.4,0.),dust);}
fn fly(b:S,f:Foe,h:vec4f,s:f32,floor:f32,dust:bool)->At{let o=f.at.xyz+b.p.xyz;let v=flung(b,f,h,dust);let top=max(o.y-floor-.02-b.n.w*.22,0.);let drag=select(1.1,3.6,dust);let g=select(9.81,3.4,dust);let T=(v.y+sqrt(v.y*v.y+2.*g*top))/g;let u=min(s,T);var e=(1.-exp(-drag*u))/drag;var y=o.y+v.y*u-.5*g*u*u;
 if(s>T&&!dust){/* it hops once and slides on, slower and slower */let T2=.10+.20*h.z;let c=min(s-T,T2);y=o.y-top+.5*g*c*(T2-c);e+=exp(-drag*T)*.34*(1.-exp(-(s-T)/.34));}
 return At(vec3f(o.x+v.x*e,y,o.z+v.z*e),(6.+22.*h.x)*(u+.35*(1.-exp(-max(s-T,0.)/.2)))*select(-1.,1.,h.y>.5),smoothstep(T,T+.12,s));}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) n:u32)->O{var o:O;o.p=OFF;let b=B[n];let f=A.f[n/EACH];let s=f.t.z-HOLD;if(b.p.w<=0.||f.d.w<.5||f.t.w<1.5||s<0.){return o;}let dust=n%EACH>=DUST;let h=h4(f32(n)*3.71+b.n.w*911.);
 /* how long it lies before it is gone */let left=select(1.-smoothstep(1.9+1.3*h.z,2.9+1.6*h.z,s),1.-smoothstep(.25+.5*h.z,.6+1.1*h.z,s),dust);if(left<=0.){return o;}
 var y=floorAt(f.at.xyz+b.p.xyz+flung(b,f,h,dust)*.32,f.at.y);if(!dust){y=floorAt(fly(b,f,h,3.,y,dust).o,f.at.y);}let q=fly(b,f,h,s,y,dust);
 /* four corners, no two alike: a chip with four sharp faces, long or flat */let r=normalize(h.wxy-.5+vec3f(.01));let long=b.n.w;var C=array<vec3f,4>(vec3f(0.,.62,0.),vec3f(.34+.2*h.x,-.34,.05),vec3f(-.30,-.40+.3*h.y,.22+.12*h.z),vec3f(-.04,-.16,-.32-.14*h.w));/* one in seven of the bigger ones is a long blade */if(!dust&&long>.035&&fract(h.y*13.7)<.10){for(var c=0;c<4;c++){C[c]*=vec3f(.62,1.9,.62);}}let k=v/3u;var I=array<u32,12>(0u,1u,2u,0u,2u,3u,0u,3u,1u,1u,3u,2u);let z=dot(vec4f(F.uVPn[0].w,F.uVPn[1].w,F.uVPn[2].w,F.uVPn[3].w),vec4f(q.o,1.));let pix=z/(F.uP[1].y*F.uOut.y*.5);let size=max(long*mix(.35,1.,left),pix*select(2.4,1.5,dust));let a=h.w*6.28+q.spin*(1.-q.lies*.0);
 let ax=normalize(r);let w0=turned(C[I[k*3u]],ax,a)*size;let w1=turned(C[I[k*3u+1u]],ax,a)*size;let w2=turned(C[I[k*3u+2u]],ax,a)*size;let j=v%3u;let w=q.o+select(select(w2,w1,j==1u),w0,j==0u);
 o.p=F.uVPn*vec4f(w,1.);o.w=w;o.n=normalize(cross(w1-w0,w2-w0));o.k=vec4f(select(0.,1.,dust)+q.lies*.4,h.x,left,min(long/(pix*1.2),1.));o.e=vec3f(select(0.,1.,j==0u),select(0.,1.,j==1u),select(0.,1.,j==2u));return o;}
fn high(P:vec3f,N:vec3f,V:vec3f,a:f32)->vec3f{let nl=dot(N,F.uMoonDir);if(nl<=0.||F.uMoonCol.y<=0.){return vec3f(0.);}let H=normalize(F.uMoonDir+V);return min(F.uMoonCol*nl*moonHue(P)*moonTap(P+N*.03)*cloud(P)*D_GGX(sat(dot(N,H)),a)*V_Smith(max(dot(N,V),.02),nl,a)*.2,vec3f(9.));}
@fragment fn fs(o:O)->@location(0) vec4f{let z=1./o.p.w;if(linZ(textureLoad(tD,vec2i(o.p.xy/F.uOut*F.uRes),0))<z-.05){discard;}let V=normalize(F.uCam-o.w);var N=normalize(o.n);let back=dot(N,V)<0.;if(back){N=-N;}let nv=max(dot(N,V),.03);
 /* crumbled, not cut: its edge is ragged and its faces are rough with hoar */let cr=cloud3(vec3f(o.e.xy*.23,o.k.y*5.));let cr2=cloud3(vec3f(o.e.yx*.61+.3,o.k.y*9.));let em=min(o.e.x,min(o.e.y,o.e.z));if(o.k.x<.9){if(em<(cr.r-.36)*.34*smoothstep(.6,1.,o.k.w)){discard;}N=normalize(N+(vec3f(cr.g,cr2.r,cr2.g)-.5)*1.7);}
 /* every piece is solid, and lit as the snow beside it: nothing shines by itself */let T=exp(-tau(F.uCam,-V,z));let up=vec3f(0.,1.,0.);var E=lit(o.w,N)+bounce(o.w,N,V).rgb;E=mix(E,luma(E)*vec3f(.90,1.,1.12),.35);
 if(o.k.x>.9){return ok4(vec4f(E*.60*T,1.)*(.62*o.k.z*o.k.w));}
 /* the faces: hoar outside, at some the fresh break, darker and wet; its rim is white with crushed ice */let face=fract(o.k.y*7.7+dot(floor(N*2.5+.5),vec3f(.37,.71,.19)));let wet=step(.66,face);let rim=1.-smoothstep(.04,.26,em);let g=cloud3(vec3f(o.e.xy*.35,o.k.y*3.)).r-.5;let al=mix(mix(vec3f(.42,.57,.80),vec3f(.68,.80,.96),sat(.5+g*3.)),vec3f(.12,.22,.42),wet*(1.-rim)*.8);
 let shine=(gleams(o.w,N,V,.22,-1)*3.+high(o.w,N,V,.26)*2.)*mix(.35,1.6,wet);let c=(E*al*1.05+shine/(1.+luma(shine)/(luma(E)*1.2+.06)))*T;return ok4(vec4f(c,1.))*(.96*o.k.z*o.k.w);}
