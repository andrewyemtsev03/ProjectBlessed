//#use sprite
// What flies off the serpent: sparks, splinters of ice, earth, molten drops, rime, ash, and the small flames that lick out of her crown. Each is thrown once by the script (foes/serpent-bits.js) and flies by itself from then on: where it is follows from the clock alone
struct Bit{p:vec4f,v:vec4f,k:vec4f}// from where, when | how fast, how long it lives | what it is, how big, its own number, how high the ground is there
@bind var<storage,read> B:array<Bit>;
struct O{@builtin(position) p:vec4f,@location(0) u:vec2f,@location(1) c:vec4f,@location(2) @interpolate(flat) z:vec2f,@location(3) @interpolate(flat) l:vec3f}
fn hot(t:f32)->vec3f{return mix(mix(vec3f(.9,.035,-.004),vec3f(1.6,.22,-.01),smoothstep(0.,.45,t)),vec3f(2.6,.95,.12),smoothstep(.45,1.,t));}
@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->O{let b=B[i];let c=corner(v);var o=O(OFF,c,vec4f(0.),vec2f(0.),vec3f(0.));let t=F.uTime-b.p.w;let life=b.v.w;if(t<0.||t>=life||life<=0.){return o;}let kind=i32(b.k.x);let r=b.k.z;let n=t/life;
 /* how much the air holds it, and how fast it ends up falling */var drag=.7;var end=vec3f(0.,-11.,0.);let W=vec3f(F.uWd.x,0.,F.uWd.y)*(F.uWd.z+F.uWd.w*gust(b.p.xz));if(kind==7){drag=2.4;end=W*.20+vec3f(0.,.30,0.);}else if(kind==8){drag=2.7;end=W*.15+vec3f(0.,.55,0.);}else if(kind==6||kind==9){drag=4.;end=W*.22+vec3f(0.,.7,0.);}else if(kind==0){drag=1.5;end=W*.8+vec3f(0.,.9-2.6*r,0.);}else if(kind==3){drag=.3;end=vec3f(0.,-20.,0.);}else if(kind==4){drag=2.6;end=W*.55+vec3f(0.,-.9-.7*r,0.);}else if(kind==5){drag=2.2;end=W*.9+vec3f(0.,.25-.8*r,0.);}
 let a=(1.-exp(-drag*t))/drag;let t0=max(t-.016,0.);let a0=(1.-exp(-drag*t0))/drag;var p=b.p.xyz+end*t+(b.v.xyz-end)*a;var q=b.p.xyz+end*t0+(b.v.xyz-end)*a0;let wob=vec3f(sin(t*(3.+5.*r)+r*40.),0.,cos(t*(2.6+4.*r)+r*57.))*select(0.,.10,kind==0||kind>3)*min(t,1.);p+=wob;q+=wob;
 /* it comes down and lies there */let gr=b.k.w+.02;var lies=false;if(p.y<gr){if(kind==0||kind==5){return o;}lies=true;p.y=gr;q=p;}
 // The hero's exhalation: thin at the mouth, drawn out along its way, then it opens and tears.
 if(kind==7){
  let d=(b.v.xyz-end)*exp(-drag*t);let size=b.k.y*(.24+1.35*n);
  let e=d*min(.07,.6*size/max(length(d),.01));let s=streak(p-e,p+e,size,c);if(s.p.w<.5){return o;}
  let k=(.45+.55*smoothstep(0.,.30,n))*smoothstep(0.,.05,n)*(1.-smoothstep(.30,1.,n));let L=glow(p,.6);
  o.p=s.p;o.z=vec2f(s.p.w,4.);o.c=vec4f(mix(L,vec3f(dot(L,vec3f(.3,.5,.2))),.5)*vec3f(.60,.79,.92)*1.7,1.)*k*.125;o.l=vec3f(t,r,n);return o;
 }
 // Wisps of soot. Lit like spray, soft at intersections.
 if(kind==8){
  let size=b.k.y*(.38+1.1*n);let s=streak(p,p,size,c);if(s.p.w<.5){return o;}
  let k=smoothstep(0.,.14,n)*(1.-smoothstep(.18,1.,n));
  let al=vec3f(.07,.06,.055);
  o.p=s.p;o.z=vec2f(s.p.w,3.);o.c=vec4f(glow(p,1.)*al*1.8,1.)*k*.42;o.l=vec3f(t,r,n);return o;
 }
 /* a flame: it shoots up, leans where the air goes, and shrinks into its tip */if(kind==6||kind==9){/* near the eye they are many small ones: what is large there is the gas itself */let near=smoothstep(17.,7.,length(p-F.uCam));let g=smoothstep(0.,.25,n)*(1.-.40*n)*(1.-.58*near);let h=b.k.y*g*select(1.1+.9*r,.84+.67*r,kind==9);let push=W*.055-(b.v.xyz-end)*exp(-drag*t)*.05;let lean=normalize(vec3f(0.,1.,0.)+push*min(1.,.8/max(length(push),.01)));let s=streak(p-lean*h*.35,p+lean*h*1.5,b.k.y*g*select(1.,1.45,kind==9),c);if(s.p.w<.5){return o;}o.p=s.p;o.z=vec2f(s.p.w-.03,2.);o.c=vec4f(s.thin*select(1.,.58,kind==9));o.l=vec3f(t,r,n);return o;}
 var w=b.k.y;let f=smoothstep(1.,.75,n);var s=Streak(OFF,0.);if(kind==0){s=streak(p,q,w,c);if(s.p.w<.6){return o;}let h=1.-n;o.c=vec4f(hot(h*h)*(1.5+4.*r)*(.55+.45*sin(t*(12.+17.*r)+r*30.)),0.);}
 else if(kind==3){if(lies){/* it bursts on the ground and goes out there */let e=vec3f(sin(r*50.),.12,cos(r*50.))*w*3.;s=streak(p-e,p+e,w*1.5,c);}else{s=streak(p+vec3f(0.,w*2.5,0.),min(q,p)-vec3f(0.,w,0.),w,c);}o.c=vec4f(hot(.92-.75*n)*select(2.4,1.2,lies),0.);}
 else{/* splinters tumble */let an=t*(6.+12.*r)+r*50.;let e=select(vec3f(cos(an),sin(an*.8)*.8,sin(an)),vec3f(cos(r*50.),.08,sin(r*50.)),lies)*w*select(.6,2.6,kind==1);s=streak(p+e,p-e,w*select(1.,.62,kind==1),c);if(s.p.w<.5){return o;}var al=vec3f(.66,.84,1.);if(kind==2){al=vec3f(.17,.125,.09);}else if(kind==5){al=vec3f(.20,.18,.17);}let L=glow(p,select(.4,1.,kind==1||kind==4));/* now and then a splinter catches the light full in the face */let gl=select(0.,pow(sat(sin(an*1.7+r*9.)),24.)*3.5,kind==1);/* her cold end is white: a splinter in front of it is clear, bright where a face of it takes the light, never a dark chip. Firelight alone would make straw of it */let cool=select(L,mix(L,vec3f(dot(L,vec3f(.3,.5,.2))),.55),kind==1||kind==4);o.c=vec4f(al*cool*select(select(1.6,2.3,kind==1||kind==4),1.15,kind==2)*(1.+gl),select(select(1.,.42,kind==1),.55,kind==4))*f*smoothstep(0.,.04,t);}
 o.p=s.p;o.z=vec2f(s.p.w-.03,select(select(0.,1.,kind==2),1.2,kind==1));o.c*=s.thin;return o;}
// the colours of the ring's flames (serpent-jet.wgsl)
fn ramp(t:f32)->vec3f{return mix(mix(vec3f(.30,.010,-.009),vec3f(1.05,.095,-.030),smoothstep(.02,.34,t)),mix(vec3f(2.1,.40,-.045),vec3f(3.3,1.15,-.05),smoothstep(.62,1.,t)),smoothstep(.30,.68,t));}
fn lick(o:O,gap:f32)->vec4f{let h=o.u.y*.5+.5;let t=o.l.x;let r=o.l.y;let q=vec3f(o.u.x*.16+r*9.,h*.20-t*.85+r*4.,r*17.+t*.25);let a=cloud3(q).rg-.5;let b=cloud3(q*2.6+.4).rg-.5;let c=cloud3(q*5.7+.1).rg-.5;let x=o.u.x+(a.x*3.4+b.x*2.0)*(.12+h);let w=smoothstep(-.02,.30,h)*pow(max(1.-h,0.),.55)*.86;let f=(1.-abs(x)/max(w,.02))*.88-(.30+b.y*2.5+a.y*1.7+c.y*.9)*(.30+.95*h)-.8*o.l.z*o.l.z;let d=smoothstep(.0,.40,f)*sat(gap/.22)*smoothstep(1.,.80,abs(o.u.x))*smoothstep(1.,.8,h);if(d<.004){return vec4f(0.);}return vec4f(ramp(min(sat(f*.80+.03-.25*o.l.z),.66))*d,d*.55)*o.c.x;}
@fragment fn fs(o:O)->@location(0) vec4f{let gap=behind(o.p)-o.z.x;if(gap<0.){discard;}if(o.z.y>3.5){
  /* no round edge anywhere: what the noise leaves of it, and it eats further in as it ages */
  let q=vec3f(o.u*.34+o.l.y*11.,o.l.x*.30+o.l.y*5.);let a=cloud3(q).r-.5;let radial=1.-dot(o.u,o.u);
  /* the tears run through the whole breath, or many of them together would close into a ball again */let P=worldAt(o.p.xy/F.uOut,o.p.z)-vec3f(F.uWd.x,1.2,F.uWd.y)*F.uTime*.30;let w=cloud3(P*.80).r*.68+cloud3(P*1.9+.4).r*.32;
  let d=smoothstep(.0,1.15,radial+a*1.5)*smoothstep(0.,.75,radial)*smoothstep(.30+.12*o.l.z,.84,w)*1.5;
  return o.c*smoothstep(0.,.13,gap)*d;
 }if(o.z.y>2.5){
  let grain=cloud3(vec3f(o.u*.45+o.l.y*11.,o.l.x*.85)).r;
  let radial=1.-dot(o.u,o.u);
  return o.c*smoothstep(0.,.13,gap)*smoothstep(0.,.66,radial)*smoothstep(.06,.84,radial+(grain-.5)*1.9)*grain;
 }if(o.z.y>1.5){let c=lick(o,gap);if(c.a<=.003){discard;}return c;}let q=abs(o.u);let round=sat(1.-dot(o.u,o.u));/* splinters and clods have corners */let k=mix(round,smoothstep(1.,.86,q.y+q.x*.8),sat(o.z.y));if(k<=.003){discard;}/* two faces and the ridge between them */let face=select(1.,mix(.55,1.35,smoothstep(-.12,.12,o.u.x+.18*o.u.y))+.9*smoothstep(.22,.0,abs(o.u.x+.18*o.u.y)),o.z.y>1.1);return vec4f(o.c.rgb*face,o.c.a)*k;}
