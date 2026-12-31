//#use frost
// The cold's own way over ground and water, and what grows behind it: crystals that shoot out of their middles, each with its few crooked arms and their barbs, no two alike, and fine rime between them; then the rime cracks into plates, one to a crystal, and each of them shrinks back and is gone by itself. Never one sheet: what is white here is always a drawing with the ground between it. After GONE seconds nothing of it is left, however long the ice on them holds. frost-mark lays it on the ground, frost-skim on water
const GONE=1.5;
fn ray(a:f32)->f32{let x=clamp((a/A.v.z*.5+.5)*31.,0.,31.);let i=i32(x);let j=min(i+1,31);return mix(A.c[i/4][i%4],A.c[j/4][j%4],fract(x));}
// for a spot of the ground: how many seconds ago the cold came by (minus: not yet), and how much of it, 0..1: ragged at the sides and at the end
fn way(p:vec2f)->vec2f{if(A.v.w<.5){return vec2f(-1.,0.);}let q=p-A.w.xz;let r=length(q);if(r>A.v.y+.6||r<.3){return vec2f(-1.,0.);}let a=atan2(q.x,q.y)-A.w.w;let an=atan2(sin(a),cos(a));let n=noise(p*.21).rg;let reach=min(A.v.y,ray(an));/* js/frost-bind.js: comes, the other way round */let ta=.34*(1.-pow(1.-sat(r/(A.v.y*(.84+.32*n.g))),.43));
 return vec2f(A.v.x-ta,smoothstep(A.v.z+.10,A.v.z-.24,abs(an)+(n.r-.5)*.5)*smoothstep(reach+.15,reach-.35,r)*smoothstep(A.v.y+.1,A.v.y*.55,r+(n.g-.5)*3.4)*smoothstep(.45,1.3,r+(n.r-.5)*.8));}
// false: no crystal of it reaches here, whatever the noise says
fn near(p:vec2f)->bool{let q=p-A.w.xz;let r=length(q);if(r>A.v.y*min(1.,A.v.x/.12+.25)+1.1){return false;}let f=vec2f(sin(A.w.w),cos(A.w.w));let a=A.v.z+.12;/* metres outside of either side of the wedge */let s=abs(q.x*f.y-q.y*f.x);return s*cos(a)-dot(q,f)*sin(a)<1.1;}
// how far above and below the ground he walks on it still lies: at night there is snow on the stone
fn DEEP()->f32{return select(.55,.16,A.k.w>.5);}
struct Rime{fern:f32,/* the arms and barbs of a crystal, 0..1 */edge:f32,/* metres to where two plates meet */much:f32,/* how much of the cold is here */age:f32,left:f32,/* 0 it lies, 1 it is gone */id:f32,/* a number of its own */slab:vec2f/* from the middle of the plate */}
// p: on the ground. w: metres a pixel covers. S: how far apart the crystals are. held: round whoever stands frozen it stays as long as he does (on water)
fn rime(p0:vec2f,w:f32,S:f32,held:bool)->Rime{/* bent, so that no crystal is a star and no plate has a straight side */let p=p0+(noise(p0*1.3+.17).rg-.5)*.42+(noise(p0*4.3+.61).gb-.5)*.16;var o=Rime(0.,0.,0.,-1.,1.,0.,vec2f(0.));let c0=floor(p/S);let b0=noise(p*.8).r;let b1=noise(p*2.9).g;let b2=sat(noise(p*13.).b*2.-.5);var d1=9.;var d2=9.;var v1=vec2f(0.);
 for(var j=-1;j<2;j++){for(var i=-1;i<2;i++){let id=c0+vec2f(f32(i),f32(j));let h=h4(dot(id,vec2f(17.31,71.7))+413.);let c=(id+.5+(h.xy-.5)*.78)*S;let v=p-c;let r=length(v);let mine=r<d1;if(mine){d2=d1;d1=r;v1=v;}else{d2=min(d2,r);}
  /* out of reach of its longest arm, and not the plate this spot lies on */if(!mine&&r>S*1.36){continue;}var y=way(c);var left=smoothstep(0.,.44,A.v.x-.62-.42*h.z);if(y.x<0.){y.y=0.;}
  if(held){for(var k=0;k<16;k++){let f=A.f[k];if(f.d.w<.5){continue;}let m=smoothstep(f.at.w+1.25,f.at.w+.35,distance(c,f.at.xz)+(h.w-.5)*.7);if(m<=.02){continue;}let l=select(smoothstep(.0,.42,f.t.z-.10*h.z),0.,f.t.z<0.);if(f.t.y>0.&&m*(1.-l)>y.y*(1.-left)){y=vec2f(f.t.y,m);left=l;}}}
  if(mine){o.much=y.y;o.age=y.x;o.left=left;o.id=h.w;}if(y.y<.03||left>=1.){continue;}
  let R=S*(1.0+.35*h.w)*(1.-exp(-y.x/.075))*sqrt(y.y)*(1.-.72*left);if(r>R){continue;}
  let a=atan2(v.y,v.x)+h.x*6.283+(b0-.5)*.9;let m=round(a/.6283);let g=h4((m-10.*floor(m/10.))*3.7+h.y*91.);let s=a-.6283*m-(g.x-.5)*.40-(g.z-.5)*.60*r/S;let x=r*cos(s);let q=abs(r*sin(s));let T=R*(.30+.70*g.y);if(x>T||x<0.){continue;}let t=1.-x/max(T,.01);
  let arm=smoothstep(w*1.1,0.,q-.009*sqrt(t)-.001);let u=x-q*.62;let z=.065+.03*g.w;let b=abs(fract(u/z+.5)-.5)*z;let barb=smoothstep(w*1.0,0.,b-.004)*smoothstep(0.,.03,(T-x)*.42-q)*step(.02,u)*smoothstep(.28,.55,b1);o.fern=max(o.fern,max(arm*(.25+.75*smoothstep(0.,.35,1.-t)),barb*.80)*/* it crumbles as it goes: a whole star left alone would be a drawing on the floor */smoothstep(left*2.2-.45,left*2.2-.05,b2)*(1.-smoothstep(.15,.85,left))*smoothstep(0.,.18,t));}}
 o.edge=d2-d1;o.slab=v1;return o;}
// Where no sun is, white on snow is not seen at all. There the cold makes a crust: snow and stone go to dark glass, it breaks from plate to plate, the plates tip and throw back the lamps (frost-gleam.wgsl)
struct Crust{ice:f32,/* how much of it is here */line:f32,/* the cracks */milk:f32,/* how clouded: no plate as another, white along its broken rim */tilt:vec2f/* how its surface leans */}
fn crust(p:vec2f,w:f32,R:Rime)->Crust{let n=noise(p*.62).r*.5+noise(p*2.3+.2).g*.5;let n2=noise(p*6.1).b;let n3=noise(p*11.3+n).g;let come=step(0.,R.age)*(1.-exp(-max(R.age,0.)/.08))*smoothstep(.02,.30,R.much);let e=R.edge+(n-.5)*.10+(n2-.5)*.06;let broke=smoothstep(.30,.50,A.v.x);let gap=.018+.17*R.left*R.left;
 let ice=come*smoothstep(.30,.42,n+.22*sqrt(R.much)-.42*R.left)*(1.-R.left*R.left)*smoothstep(0.,w+.02,e-gap*broke);let line=come*broke*smoothstep(gap+w*1.2+.030,gap*.6,e)*smoothstep(1.,.45,R.left);let rim=broke*smoothstep(.10,.01,e-gap);
 let lean=vec2f(cos(R.id*50.),sin(R.id*50.))*(.06+.42*broke*sqrt(fract(R.id*7.)));let rip=(vec2f(noise(p*1.9).r,noise(p.yx*1.9+.4).g)-.5)*.9+(vec2f(n3,noise(p*9.+.7).b)-.5)*.5;
 return Crust(ice,line,sat(.05+.45*R.id+(n3-.5)*1.0+(n-.5)*.7+1.1*rim*smoothstep(.25,.6,n2+.12)),lean+rip+normalize(R.slab+vec2f(1e-4))*rim*.5);}
