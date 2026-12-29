//#use medusa-at
// What her eyes and her weight do to the ground itself, written into the G-buffer before any light falls on it: the place's own sun and shadows then lie on it as on everything else.
//  crust   the golden stone goes pale, cold and dead: first a net of veins, then plate by plate, cracked like dry lime, a finger thick at its edge
//  ring    where she comes down: sand driven together into a low wall exactly as wide as the blow, broken and loose while she still aims, whole once she is in the air; a second one closes in and is the clock
//  swept   where she came down: the sand blown outward off the stone
@bind var tD:texture_depth_2d;
@bind var c0:texture_2d<f32>;
@bind var c1:texture_2d<f32>;
@bind var tC:texture_2d<f32>;
struct G{@location(0) a:vec4f,@location(1) b:vec4f}
// crooked plates: metres-free distance to the nearest border, and which plate
fn plate(x:vec2f)->vec2f{let b=floor(x);let f=x-b;var d1=9.;var g1=vec2f(0.);var n1=vec2f(0.);for(var k=0;k<9;k++){let o=vec2f(f32(k%3),f32(k/3))-1.;let r=o+hash22(b+o+57.)-f;let d=dot(r,r);if(d<d1){d1=d;g1=r;n1=b+o;}}
 var e=9.;for(var k=0;k<9;k++){let o=vec2f(f32(k%3),f32(k/3))-1.;let r=o+hash22(b+o+57.)-f;let s=r-g1;if(dot(s,s)>1e-4){e=min(e,dot(.5*(g1+r),normalize(s)));}}return vec2f(e,hash2(n1+13.));}
// a low wall of sand at x=0, w wide: how much of it, and its slope
fn wall(x:f32,w:f32)->vec2f{let h=hugs(x,w);return vec2f(h,-2.*x/w*h);}
@fragment fn fs(@builtin(position) q:vec4f)->G{let px=vec2i(q.xy);let d=textureLoad(tD,px,0);if(d>=1.){discard;}let P=worldAt((vec2f(px)+.5)/F.uRes,d);let x=P.xz;let cc=textureSampleLevel(tC,sCla,(x-M.m.xy)*M.m.z,0.).rg;let c=cc.x;
 let lr=length(x-M.l.xy);let d0=length(x-M.d.xy);let d1=length(x-M.e.xy);let near=(M.k.x>0.&&lr<M.l.z*1.6)||(M.d.w<2.&&d0<M.d.z*1.8)||(M.e.w<2.&&d1<M.e.z*1.8);if(c<.004&&!near){discard;}
 let fl=onFloor(P);if(fl<=0.){discard;}let a0=textureLoad(c0,px,0);let a1=textureLoad(c1,px,0);var N=octD(a1.xy);if(N.y<.35){discard;}var al=a0.rgb*a0.rgb;var ro=a1.z;let foot=length(P-F.uCam)*2./(F.uP[1].y*F.uRes.y);let t=M.a.w;
 let n1=noise(x*.115);let n2=noise(x*.43+.3);let n3=noise(x*1.9);
 // ---- crust
 if(c>.004){let W=plate(x*1.55+(n2.rg-.5)*.9);let V=plate(x*4.6+(n3.rg-.5)*.5);
  /* veins first, along the borders of the plates, then the plates one by one, uneven ones last */let vein=smoothstep(.10+.10*c,.02,W.x)*smoothstep(.03,.30,c-.10*W.y);let th=.44+.40*W.y+.16*(n2.b-.5);let body=smoothstep(th,th+.09,c+.10*(.5-W.x));let k=max(vein*.80,body)*fl;
  let old=luma(al);let grain=.80+.40*n3.r;/* the carving under it stays to be read */let relief=mix(.62,1.08,smoothstep(.02,.24,old));var pale=vec3f(.47,.545,.56)*relief*grain*(.86+.28*V.y);
  let crack=max(smoothstep(max(.045,foot*1.6),.0,W.x)*body,smoothstep(max(.05,foot*4.),.0,V.x)*.55*body);pale=mix(pale,vec3f(.060,.070,.075),crack*.85);/* out of her light it is dead dust at once: dull, half the gold shows again. Only what is pale is dangerous */pale=mix(mix(pale*.52,al,.45),pale,cc.y);al=mix(al,pale,k*.93);
  /* its edge stands up a little, each plate lies its own way */let tilt=(hash22(vec2f(W.y*91.,W.y*37.))-.5)*.16*body;let e=(n3.gb-.5)*.5*k;N=normalize(N+vec3f(tilt.x+e.x,0.,tilt.y+e.y));ro=mix(ro,.88,k);}
 let sand=vec3f(.70,.415,.185)*(.82+.36*n3.g);var nudge=vec2f(0.);
 // ---- where she will land
 if(M.k.x>0.&&lr<M.l.z*1.6){let u=(x-M.l.xy)/max(lr,1e-3);let an=atan2(u.x,u.y);let air=M.k.y;let p=M.l.w;let rr=M.l.z;
  /* loose while she aims: gaps that run round. In the air it is one wall *//* heaped by wind, not drawn with compasses: uneven in height and width, the crest wanders a hand's breadth */let h0=noise(vec2f(an*.4775+.2,.1+t*.02)).r;let h1=noise(vec2f(an*1.1141,.7-t*.03)).g;let gap=mix(smoothstep(.42,.60,h1+.12*sin(an*3.+t*1.6)),.55+.75*h0,air);let wv=(h1-.5)*.26+(n3.r-.5)*.12;let w=mix(.10,.12+.16*h0,air);let A=wall(lr-rr+w*.6+wv,max(w,foot*1.5));let ka=A.x*gap*mix(.65,1.,air);
  let r2=rr*(1.-p);let B=wall(lr-r2+wv*1.6,max(.10+.10*h1,foot*1.5));let kb=B.x*step(.05,p)*(.35+.65*air)*step(lr,rr)*smoothstep(.30,.50,h0+.3*air);
  /* sand streams in toward it over the floor */let sw=an+.55*lr+t*.9;let ca=vec2f(cos(sw),sin(sw))*lr;let run=smoothstep(.55,.72,noise(ca*.34+(n2.rg-.5)*.30).g*.62+n3.b*.38)*smoothstep(rr*1.45,rr*.95,lr)*smoothstep(r2*.5,r2+.3,lr)*(.35+.45*p);
  let shade=smoothstep(rr,rr*.30,lr)*(.18+.62*p*p)*air;al*=1.-shade;/* the sand has left the inside, the stone there is bare */al*=1.-mix(.16,.34,air)*smoothstep(rr+.05,rr-.30,lr)*M.k.x;
  let kk=max(max(ka,kb),run)*M.k.x*fl;al=mix(al,sand*1.12,kk*.92);ro=mix(ro,.93,kk);nudge-=u*(A.y*gap*mix(.7,1.2,air)+B.y*.8*step(lr,rr))*M.k.x;
  al*=1.-.62*hugs(lr-rr-.10,max(.07,foot*1.3))*gap*M.k.x;}
 // ---- where she has landed
 for(var i=0;i<2;i++){let D=select(M.e,M.d,i==0);if(D.w>1.3){continue;}let e=x-D.xy;let l=length(e);let R1=D.z;let u=e/max(l,1e-3);let an=atan2(u.x,u.y);let g=smoothstep(1.3,.45,D.w);let r=R1*(1.-exp(-D.w*9.))*1.06;/* it runs to the edge of the blow and stays there */let jag=(noise(vec2f(an*.4775,f32(i)*.4)).g-.5)*.40+(n2.b-.5)*.5+(n3.r-.5)*.16;let A=wall(l-r+jag,.20+.10*D.w);let rays=smoothstep(.50,.72,noise(vec2f(an*.9549,l*.05+.3)).r*.55+n3.b*.45)*smoothstep(R1*1.5,R1*.4,l)*smoothstep(.0,.12,D.w);let k=max(A.x,rays*.6)*g*fl;
  al*=1.-.38*smoothstep(r,r-.5,l)*g;al=mix(al,sand*1.15,k*.9);nudge-=u*A.y*1.1*g;/* split under her */let W=plate(x*1.2+(n2.rg-.5)*1.1);al*=1.-.75*smoothstep(max(.04,foot*1.4),0.,W.x)*smoothstep(R1*.62,R1*.2,l)*g;}
 N=normalize(N+vec3f(nudge.x,0.,nudge.y)*.9);let Vw=normalize(F.uCam-P);if(dot(N,Vw)<.03){N=normalize(N+Vw*(.03-dot(N,Vw)));}
 return G(vec4f(sqrt(clamp(al,vec3f(0.),vec3f(1.))),a0.a),vec4f(octE(N),ro,a1.w));}
