//#use clear medium-at frost
// That ice, drawn: clear as glass. The eye goes through it to him, a little bent, and what stands behind him is bent more; nothing of its own colour but the faint cold blue of its depth.
//  outside   every lamp, the torch, the moon or the sun stands in it as a sharp point, its rim mirrors the place
//  inside    a few old breaks, flat and thin, that catch the light; a few bubbles; hoar frost only along its edges and at his feet
//  the blow  cracks run through all of it from where it met him, white with the light that is there, and it stands so for HOLD seconds
@bindU var tS:texture_2d<f32>;
struct O{@builtin(position) p:vec4f,@location(0) @interpolate(flat) i:u32}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{let f=A.f[i];if(f.d.w<.5||(f.t.z>HOLD&&f.t.w>1.5)||f.t.z>.45){return O(OFF,i);}let c=corner(v)*.5+.5;let q=mix(f.s.xy,f.s.zw,c)/F.uOut;return O(vec4f(q.x*2.-1.,1.-q.y*2.,.5,1.),i);}
fn at(p:vec2i)->vec4f{var c=textureLoad(tS,clamp(p,vec2i(0),vec2i(F.uOut)-1),0);if(c.w>.5){c.x+=midZ(i32(c.w+.5)-1);}return c;}
struct Cell{e:f32,id:f32}
// crooked pieces: how far to the nearest border, and which piece
fn piece(x:vec3f)->Cell{let b=floor(x);let f=x-b;var d1=9.;var g1=vec3f(0.);var n1=vec3f(0.);for(var k=0;k<27;k++){let o=vec3f(f32(k%3),f32(k/3%3),f32(k/9))-1.;let r=o+h33(b+o+97.)-f;let d=dot(r,r);if(d<d1){d1=d;g1=r;n1=b+o;}}
 var e=9.;for(var k=0;k<27;k++){let o=vec3f(f32(k%3),f32(k/3%3),f32(k/9))-1.;let r=o+h33(b+o+97.)-f;let s=r-g1;if(dot(s,s)>1e-4){e=min(e,dot(.5*(g1+r),normalize(s)));}}return Cell(e,h31(n1+13.));}
// the moon or the sun as a point of light on it
fn high(P:vec3f,N:vec3f,V:vec3f,a:f32)->vec3f{let nl=dot(N,F.uMoonDir);if(nl<=0.||F.uMoonCol.y<=0.){return vec3f(0.);}let H=normalize(F.uMoonDir+V);return min(F.uMoonCol*nl*moonHue(P)*moonTap(P+N*.06)*cloud(P)*D_GGX(sat(dot(N,H)),a)*V_Smith(max(dot(N,V),.02),nl,a)*(.04+.96*pow(1.-sat(dot(V,H)),5.)),vec3f(9.));}
@fragment fn fs(o:O)->@location(0) vec4f{let px=vec2i(o.p.xy);let s=at(px);if(s.w<.5||u32(s.w+.5)!=o.i+1u){discard;}
 let r=at(px+vec2i(1,0));let l=at(px-vec2i(1,0));let d=at(px+vec2i(0,1));let u=at(px-vec2i(0,1));let gx=(r.z-l.z)*.5;let gy=(d.z-u.z)*.5;let edge=(s.z-1.)/max(length(vec2f(gx,gy)),.02)+.5;let cov=sat(edge);if(cov<=0.){discard;}
 let f=A.f[o.i];let R0=f.h.w;let z=s.x;let m=F.uP[1].y*F.uOut.y*.5/z;
 /* what stands before it covers it */var see=0.;for(var i=0;i<5;i++){let q=vec2f(f32((i&1)*2-1),f32((i>>1u)*2-1))*.5*select(1.,0.,i==4);let w=linZ(textureLoad(tD,vec2i((o.p.xy+q)/F.uOut*F.uRes),0));if(w>z-.015){see+=.2;}}if(see<=0.){discard;}
 let P=spotAt(o.p.xy,z);let V=normalize(F.uCam-P);let L=P-f.m.xyz;
 /* which way its skin looks: from its own depth, and at the rim away from the eye */let zx=select(r.x-z,0.,r.x<=0.);let zl=select(z-l.x,0.,l.x<=0.);let zd=select(d.x-z,0.,d.x<=0.);let zu=select(z-u.x,0.,u.x<=0.);let g=clamp(vec2f(zx+zl,zd+zu)*.5*m,vec2f(-6.),vec2f(6.));let rim=smoothstep(R0*m*.75,0.,edge);let out=normalize(vec2f(-gx,-gy)+vec2f(1e-5));var nv=vec3f(g.x,-g.y,1.);nv=normalize(normalize(nv)+vec3f(out.x,-out.y,0.)*rim*rim*1.8);
 var N=normalize(right()*nv.x+upw()*nv.y-fwd()*nv.z);let n1=cloud3(L*.9+f32(o.i)*.31);let n2=cloud3(L*2.7+.4);N=normalize(N+(vec3f(n1.r,n2.g,n1.g)-.5)*.55+(vec3f(n2.r,n1.g,n2.g)-.5)*.25);if(dot(N,V)<.05){N=normalize(N+V*(.05-dot(N,V)));}let c0=dot(N,V);
 /* through it */let D=refract(-V,N,1./1.31);let thick=s.y;let fw=fwd();/* he stands in the middle of it; towards the rim it bends what is behind him more and more */var uv=onScreen(P+D*(thick*.5/max(dot(D,fw),.3))+(D+V)*(.10+.9*rim*rim)*.35).xy;
 uv=clamp(uv,vec2f(.002),vec2f(.998));{let w=depthAt(uv);uv=mix(o.p.xy/F.uOut,uv,smoothstep(z-.35,z-.10,w));}var c=textureSampleLevel(tB,sCla,uv,0.).rgb;let T=exp(-(thick+.12*rim)*vec3f(3.3,1.05,.40));c*=T;
 let fr=.02+.98*pow(1.-c0,5.);let E=glow(P+N*.05,1.);let warm=E*vec3f(.64,.90,1.14);
 let room=mirrorOf(P,reflect(-V,N),.04,-1);var add=room*fr*1.3+(gleams(P,N,V,.055,-1)+high(P,N,V,.07))*4.;
 /* the far side of it throws the lamps back as well, from another place */{let nb=normalize(N*.35-V*.2+(vec3f(n2.g,n1.r,n2.r)-.5)*1.9);let N3=select(nb,-nb,dot(nb,V)<0.);add+=(gleams(P,N3,V,.09,-1)+high(P,N3,V,.10))*T*1.6;}
 /* light runs round in it and comes out at the rim */let lit=pow(1.-c0,2.6);/* most on the side the light comes from: a line where the edge turns, and a long gleam a little way in; next to nothing on the other side */let W=right()*out.x-upw()*out.y;let Ea=dot(glow(P+W*.7,1.),vec3f(.33));let Eb=dot(glow(P-W*.7,1.),vec3f(.33));let side=smoothstep(.02,.34,(Ea-Eb)/max(Ea+Eb,1e-4)+.12*W.y+(n1.r-.5)*.25);let gl=smoothstep(.10*R0*m,0.,abs(edge-(.30+.12*n1.g)*R0*m))*smoothstep(.40,.60,n2.r+.25*side);add+=warm*(lit*(.5+1.2*side)+smoothstep(2.,.5,abs(edge-1.3))*(.12+1.5*side)+gl*(.10+2.2*side));
 /* breaks in it */{let S0=vec3f(f.at.xyz-f.m.xyz)+vec3f(0.,f.t.x*.5,0.);for(var k=0;k<7;k++){let h=h33(vec3f(f32(k)*3.1+1.,f32(o.i)*5.7,2.));let h2=h33(vec3f(f32(k)*1.9+4.,f32(o.i)*2.3,8.));let n=normalize(h-.5);let C=S0+vec3f((h2.x-.5)*f.at.w*1.6,(f32(k)/6.-.5)*f.t.x*.95,(h2.z-.5)*f.at.w*1.6);let dn=dot(n,D);if(abs(dn)<.08){continue;}let t=dot(C-L,n)/dn;if(t<.0||t>thick){continue;}let X=L+D*t-C;let e=length(X)+(cloud3(X*3.+h).r-.5)*.16;let w=(.07+.07*h.x)*f.m.w;let on=smoothstep(w,w-.012,e);if(on<=0.){continue;}let nn=select(n,-n,dn>0.);let line=smoothstep(.016,.0,abs(e-w+.012));add+=on*(warm*(.10+.55*line)+(gleams(P,nn,V,.22,-1)+high(P,nn,V,.22))*1.6);c*=1.-.10*on;}}
 /* bubbles, as long as the eye can tell one from the next */let bub=smoothstep(2.5,4.5,m/26.);if(bub>0.){let X=(L+D*thick*.35)*26.;let b=floor(X);let h=h33(b+7.);if(h.x<.10){let q=length(X-b-.3-.4*h)/(.12+.16*h.y);add+=bub*warm*(smoothstep(.35,.85,q)*smoothstep(1.,.88,q)*.6+smoothstep(.45,.1,length(X-b-.3-.4*h-V*.10)/.12)*.7);}}
 /* hoar frost, along its edges and low down */{let q=cloud3(L*7.3).r*.6+cloud3(L*19.).g*.4;let low=smoothstep(.22,.0,P.y-f.at.y);let k=smoothstep(.52,.70,q+.16*rim*rim+.16*low-.06)*max(rim*rim*.8,low*.6);c=mix(c,warm*.55+bounce(P,N,V).rgb*.5,k*.55);}
 /* the blow */if(f.t.z>=0.&&f.t.w>1.5){let q=distance(P,f.h.xyz);let ran=smoothstep(.0,.12,f.t.z*60.+.35-q);let W=piece(L*mix(8.,4.5,sat(f.at.w*.8)));let w=.05+.10*exp(-q*3.);let ln=smoothstep(w,w*.25,W.e)*ran;let face=step(.55,fract(W.id*7.3))*ran;add+=(warm*1.6+vec3f(.10,.13,.16))*(ln*1.8+face*.45);add+=vec3f(.8,.95,1.1)*exp(-q*q*9.)*1.6;c*=1.-.45*ran*(1.-ln);}
 let far=length(F.uCam-P);c+=add*exp(-tau(F.uCam,-V,far));
 /* it comes and goes softly */let grown=smoothstep(.0,.10,f.t.y);let left=select(1.,1.-smoothstep(.15,.42,f.t.z),f.t.z>=0.&&f.t.w<1.5);let a=cov*see*grown*left;return ok4(vec4f(c,1.))*a;}
