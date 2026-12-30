//#use toll
// What a toll, its warning, a band of steel and a blow to the head do to the finished picture. Laid over it from the depth, so that every line lies exactly where the rules have it, sharp, on every stone and step.
// The counterpart of BLAST in js/fight-fx.js; the light of the ring itself is in light.wgsl, air.wgsl and on every flake
@bind var tNow:texture_2d<f32>;
@bind var tD:texture_depth_2d;
@bind var g1:texture_2d<f32>;
@bind var oC:texture_storage_2d<rgba16float,write>;
fn S(uv:vec2f)->vec3f{return textureSampleLevel(tNow,sCla,uv,0.).rgb;}
fn e2(x:f32)->f32{return exp(-x*x);}
fn md(x:f32,y:f32)->f32{return x-y*floor(x/y);}
fn beat(q:vec4f,k:f32,P:vec3f,up:f32)->vec3f{if(k<=0.){return vec3f(0.);}let e=P.xz-q.xz;let s=length(e)-q.w;if(s>.5||s<-2.5||abs(P.y-q.y)>1.4){return vec3f(0.);}let n1=noise(P.xz*.23).b;return k*up*GREEN*(e2(s/.0566)*(.10+1.15*smoothstep(.38,.72,n1))+select(0.,exp(s*2.1)*(.08+.16*n1),s<0.));}
const GREEN=vec3f(.36,1.,.09);
// A line that warns has to be read on snow right under a torch as well as in the dark: it burns the brighter the brighter the ground is (LIFT), it is paler than firelight, and right beside it the ground goes dark
const WARN=vec3f(1.,.60,.25);
const LIFT=3.;
fn seam(d:f32,w:f32)->f32{return smoothstep(w,w*.28,abs(d));}
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let p=vec2i(id.xy);if(any(vec2f(p)>=F.uOut)){return;}let v=(vec2f(p)+.5)/F.uOut;let px=vec2i(v*F.uRes);let d=textureLoad(tD,px,0);var add=vec3f(0.);var shade=1.;var dark=0.;var bend=vec2f(0.);var glow=vec3f(0.);/* light on what is there: the grain of the boards stays in it */
 // air pressed together bends what is behind it: where the look goes through the front, not where it ends, so that nothing tears at an edge and the front runs on over the abyss
 if(F.uFx.y>0.){let r=normalize(worldAt(v,.9999)-F.uCam);let len=select(distance(worldAt(v,d),F.uCam),1e4,d>=1.);for(var i=0;i<4;i++){let q=F.uRing[i];let k=F.uRingK[i];if(k.x<=0.||r.y>-.05){continue;}let t=(q.y+.35-F.uCam.y)/r.y;let P=F.uCam+r*t;let e=P.xz-q.xz;let l=length(e);let s=l-q.w;if(abs(s)>1.6){continue;}let n=e/max(l,1e-3);
   let A=F.uVPn*vec4f(P,1.);let B=F.uVPn*vec4f(P+vec3f(n.x,0.,n.y)*.12,1.);let w=e2(s*3.162)*sin(s*9.+.6)+.35*e2((s+.7)*2.887)*sin(s*12.);bend+=(B.xy/B.w-A.xy/A.w)*vec2f(1.,-1.)*w*k.y*.42*sat((len-t)*.8+1.);}}
 if(d<1.){let P=worldAt(v+F.uJit/F.uRes,d);let N=octD(textureLoad(g1,px,0).xy);
  if(F.uFx.y>0.){for(var i=0;i<4;i++){let q=F.uRing[i];let k=F.uRingK[i];if(k.x<=0.){continue;}let e=P.xz-q.xz;let l=length(e);let s=l-q.w;let h=P.y-q.y;if(abs(s)>4.5||h<-3.||h>5.){continue;}let n=e/max(l,1e-3);
   /* the air behind the front is thin and dark */shade*=1.-.34*k.y*smoothstep(-2.6,-.25,s)*smoothstep(.02,-.2,s)*smoothstep(1.8,.4,abs(h));let an=atan2(e.y,e.x);let rag=noise(vec2f(an*.79577,k.z*.35+k.w)).r-.5;let fine=noise(vec2f(an*4.77465,k.w+k.z*.8)).b;let sr=s+rag*.08;
   // the front itself, where it presses on the ground: the exact line of the danger, white-hot, sharp in front, uneven like metal that rings. Behind it the floor goes on sounding: a few finer rings run after the first, as on a struck plate, in light that lies in patches
   let up=smoothstep(.30,.75,N.y)*smoothstep(.55,.25,abs(h));let lump=noise(P.xz*.31+k.w).r;let wd=select(.014,.020+.030*lump,sr<0.);let ln=e2(sr/wd)*(.30+1.0*smoothstep(.25,.75,noise(vec2f(an*1.59155,k.w+k.z*.5)).r)*(.6+.5*fine));var tail=0.;if(s<0.){let w=.5+.5*sin((s+rag*.30)*(12.+1.5*s));tail=exp(s*1.5)*(.35+.9*lump)+exp(s*1.25)*w*w*w*(1.1+1.2*lump);}
   add+=k.x*up*vec3f(1.,.56,.21)*ln*1.45;glow+=k.x*up*GOLD*(tail*2.3+exp(-abs(sr)*7.)*1.9);dark=max(dark,.5*k.y*up*smoothstep(.34,.05,s)*smoothstep(-.02,.03,s));
  }}
  /* angles are multiplied by whole turns of the noise: no seam where the circle closes */// before the blow: the loose snow under him begins to tremble and gathers in rings, as sand does on a struck plate; the outermost is how far this toll will reach
  if(F.uTellP.y>0.){let e=P.xz-F.uTell.xz;let l=length(e);let h=abs(P.y-F.uTell.y);let R0=F.uTell.w;if(l<R0+.8&&h<1.2&&N.y>.25){let up=smoothstep(.25,.6,N.y)*smoothstep(1.2,.5,h)*F.uTellP.y;let q=F.uTellP.x;let an=atan2(e.y,e.x);let n=noise(P.xz*.33).r-.5;let rn=noise(vec2f(an*1.90986,2.3)).b;
    let b=l*13.+n*1.6;let wv=sin(b)*(.6+.4*sin(F.uTime*61.+b*2.));shade+=wv*.20*q*up*smoothstep(R0,R0-.3,l)*smoothstep(.2,.9,l);
    let ed=l-R0+n*.05;/* how far: a thin line that kindles, unevenly, as the blow comes near. It has to be found at once, so it begins as a pale thread */let lit=smoothstep(.30,.72,noise(vec2f(an*1.27324,F.uTime*.22)).b);let come=smoothstep(0.,.10,q);/* on black rock the same light would be a strip of paint */let on=mix(.40,1.,smoothstep(.015,.16,luma(S(v))));dark=max(dark,up*come*seam(ed,.24)*(.34+.28*q));add+=up*come*on*WARN*exp(-ed*ed/mix(.0007,.0009,q))*(.46+.75*q*q)*(.45+.30*rn+.65*lit);glow+=up*come*GOLD*exp(-abs(ed)*select(3.2,9.,ed>0.))*(.5+3.2*q*q)*(.6+.6*lit);
    /* and when: the air is drawn in. A crest of dust and light leaves that line and closes on him; when it is at his feet, he strikes */let Rg=mix(R0,.25,pow(q,1.35));let c=l-Rg+n*.16;let pull=noise(P.xz*.35+e/max(l,.01)*F.uTime*.35).r;let w3=.5+.5*sin(c*15.);let crest=select(exp(c*-1.9)*(.35+.9*w3*w3),e2(c/.09),c<0.)*smoothstep(R0,R0-.25,l);glow+=up*come*GOLD*crest*(1.1+2.1*q)*(.35+1.1*pull);add+=up*come*GOLD*e2(c/.035)*(.02+.07*q)*(.3+1.2*pull)*smoothstep(R0,R0-.25,l);shade*=1.-.30*up*come*select(0.,e2((c+.34)/.26),c<0.);}}
  // steel is about to pass here, from this far out to that far: the snow between the two lines is drawn off the stone and the ground goes dark
  if(F.uBandK.z>0.){let e=P.xz-F.uBand.xz;let l=length(e);let h=abs(P.y-F.uBand.y);let a=F.uBandK.x;let b=F.uBandK.y;if(l>a-.4&&l<b+.4&&h<1.1&&N.y>.3){let up=smoothstep(.3,.7,N.y)*smoothstep(1.1,.6,h)*F.uBandK.z;let q=F.uBand.w;let an=atan2(e.y,e.x);let F0=mix(a,b,smoothstep(0.,.9,q));let fi=noise(vec2f(an*3.1831,l*.10+F.uTime*.13)).r;let ra=noise(vec2f(an*.95493+F.uTime*.05,l*.55)).b;
    let in1=smoothstep(a-.012,a+.012,l)*smoothstep(b+.012,b-.012,l)*smoothstep(F0+.10,F0-.10,l);shade*=1.-in1*up*(.26+.34*q)*(.55+.75*ra);
    let a1=l-a;let a2=l-b;let w=.00042+.0005*q;let on2=smoothstep(b-.12,b-.02,F0);dark=max(dark,up*max(seam(a1,.17),seam(a2,.17)*on2)*(.15+.5*q));add+=up*vec3f(.62,.80,1.)*(exp(-a1*a1/w)+exp(-a2*a2/w)*on2)*(.045+.30*q*q)*(.40+.95*fi);}}
  // the same for a lane or a sector before somebody: edges like embers, exactly where the rule has them, and the ground between them fills toward the blow
  if(F.uMarkB.z>0.){let e=P.xz-F.uMark.xz;let r=length(e);let h=abs(P.y-F.uMark.y);let sn=sin(F.uMarkA.x);let cn=cos(F.uMarkA.x);if(r<F.uMarkA.z+.9&&h<1.2&&N.y>.3){let q=vec2f(e.x*cn-e.y*sn,e.x*sn+e.y*cn);let up=smoothstep(.3,.7,N.y)*smoothstep(1.2,.7,h)*F.uMarkB.z;let p=F.uMarkA.w;let a=atan2(q.x,q.y);let lane=F.uMark.w<1.5;var m:f32;var fl:f32;
    if(lane){m=min(F.uMarkB.x-abs(q.x),min(q.y-F.uMarkA.y,F.uMarkA.z-q.y));fl=smoothstep(-.15,.15,p*(F.uMarkA.z-F.uMarkA.y)-(F.uMarkA.z-q.y));}else{let s=min(a-F.uMarkB.x,F.uMarkB.y-a)*r;m=min(s,min(r-F.uMarkA.y,F.uMarkA.z-r));fl=exp(-abs(a-F.uMarkB.w)*r*1.6)+.25;}
    let n1=noise(P.xz*.9+F.uTime*vec2f(.03,.11)).r;let n2=noise(vec2f(q.y*.35+select(0.,F.uTime*(.5+1.6*p),lane),q.x*1.7)).b;let in1=smoothstep(-.012,.012,m);let w=.0005+.0007*p;let near=smoothstep(F.uMarkA.y-.1,F.uMarkA.y+.7,select(r,q.y,lane));
    shade*=1.-in1*up*near*(.18+.22*p)*(.6+.6*n1);dark=max(dark,up*near*seam(m,.17)*(.20+.45*p));add+=up*near*(vec3f(1.,.58,.22)*exp(-m*m/(w*(.35+1.6*n1)))*(.18+.82*p*p)*(.25+1.95*n1*n1)+vec3f(1.,.44,.12)*in1*fl*(.022+.12*p*p)*(.35+1.3*n2));}}
  // an eye rests on the ground. Open: its own green light, the iris exactly as wide as what will come down there, and with every beat one claw more around it. Shut: the light is gone, and the place is left, burned in, hard as a brand
  if(F.uEyeK.z>0.){let e=P.xz-F.uEye.xz;let l=length(e);let R0=F.uEye.w;let h=abs(P.y-F.uEye.y);if(l<R0*2.&&h<1.1&&N.y>.25){let up=smoothstep(.25,.65,N.y)*smoothstep(1.1,.6,h)*F.uEyeK.z;let lk=F.uEyeK.y;let an=atan2(e.x,e.y)-F.uEyeK.w;let r=l/R0;
    let f1=noise(vec2f(an*2.22817,l*.16+F.uTime*.05)).b;let n1=noise(P.xz*1.7).r;let ed=l-R0;let ring=exp(-ed*ed/mix(.0011,.0007,lk));let iris=smoothstep(.20,.42,r)*smoothstep(1.02,.92,r)*(.18+1.7*smoothstep(.42,.80,f1));var claw=0.;var hot=0.;dark=max(dark,up*seam(ed,.20)*(.25+.05*F.uEyeK.x+.25*lk));
    for(var i=0;i<5;i++){let a=md(an-(f32(i)-2.)*1.25664+PI,2.*PI)-PI;let q=F.uEyeK.x-f32(i);let on=sat(q*7.);let y=(l-R0*mix(1.13,1.015,lk))/(R0*.46);let w=.072*sat(y*3.2)*sat(1.15-y);if(y<0.||y>1.||cos(a)<=0.||w<=0.){continue;}let c=smoothstep(w,w*.35,abs(a*l-.10*y*y));claw+=c*on;hot+=c*on*exp(-max(q,0.)*2.4);}
    let A=vec3f(1.,.47,.13);add+=up*(1.-lk)*(GREEN*(ring*(.30+.10*F.uEyeK.x)*(.5+n1)+iris*(.035+.028*F.uEyeK.x)+claw*(.55+.7*n1))+vec3f(.75,1.,.42)*hot*1.5);
    shade*=1.-lk*up*.62*smoothstep(1.,.82,r);add+=up*lk*(vec3f(1.,.62,.26)*ring*1.5*(.55+.9*n1)+A*claw*1.1*(.5+n1)+A*exp(-abs(ed)*select(5.,9.,ed>0.))*.10);}}
  // a beat of green light running out over the ground
  {let up=smoothstep(.15,.6,N.y);add+=beat(F.uPulseA,F.uPulseK.x,P,up)+beat(F.uPulseB,F.uPulseK.y,P,up);}
  // where nails went in the stone is split
  if(F.uSplit.w>0.){let e=P.xz-F.uSplit.xz;let l=length(e);if(l<1.75&&abs(P.y-F.uSplit.y)<.5){let t=(atan2(e.x,e.y)/(2.*PI)+.5)*11.;var k0=0.;for(var j=-1;j<2;j++){let id=md(floor(t)+f32(j),11.);let hs=fract(sin(id*12.9898+F.uSplit.x*3.1)*43758.5453);let wv=(noise(vec2f(l*.42+hs*3.,id*.37)).r-.5)*1.5;let c=floor(t)+f32(j)+.5+(hs-.5)*.7;let d1=abs(t-c-wv*l*.75)*.5712*l;let len=.75+.95*hs;k0=max(k0,smoothstep(.022*(1.-l/len)+.003,0.,d1)*step(l,len));}
    shade*=1.-.88*k0*smoothstep(.12,.3,l)*F.uSplit.w*smoothstep(.4,.8,N.y);}}}
 let uv=v+clamp(bend,vec2f(-.03),vec2f(.03));var c=select(S(uv),textureLoad(tNow,p,0).rgb,all(uv==v));
 let B=F.uBlow;if(B.z>0.){let a=vec2f(B.x,-B.y)*B.z;c=c*.4+(S(uv+a)+S(uv-a*.6)+S(uv+a*.45))*.2;let l=luma(c);c=mix(c,vec3f(l)*vec3f(.92,.98,1.08),B.z*.5)*(1.-.22*B.z);}
 let q=v*2.-1.;c*=1.-B.w*(.35+.65*smoothstep(.1,1.5,dot(q,q)));c=max(c*shade*(1.-dark)*(1.+glow),vec3f(0.))+add*(1.+LIFT*min(luma(c),1.4));
 /* snow under a toll burns bronze, never white: what is brighter than that is held, and keeps its colour */if(F.uFx.x>0.){let m=max(c.r,max(c.g,c.b));let t=.34*F.uFx.w;if(m>t){let n=t+(m-t)/(1.+(m-t)/(.55*F.uFx.w));let h=c*n/m*mix(vec3f(1.),vec3f(1.10,.88,.62),smoothstep(t,1.6*F.uFx.w,m));c=mix(c,h,F.uFx.x);}}
 textureStore(oC,p,ok4(vec4f(c,1.)));}
