//#use toll
// What a toll, its warning, a band of steel and a blow to the head do to the finished picture. Laid over it from the depth, so that every line lies exactly where the rules have it, sharp, on every stone and step.
// The counterpart of BLAST in js/fight-fx.js; the light of the ring itself is in light.wgsl, air.wgsl and on every flake
@bind var tNow:texture_2d<f32>;
@bind var tD:texture_depth_2d;
@bind var g1:texture_2d<f32>;
@bind var oC:texture_storage_2d<rgba16float,write>;
fn S(uv:vec2f)->vec3f{return textureSampleLevel(tNow,sCla,uv,0.).rgb;}
fn e2(x:f32)->f32{return exp(-x*x);}
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let p=vec2i(id.xy);if(any(vec2f(p)>=F.uOut)){return;}let v=(vec2f(p)+.5)/F.uOut;let px=vec2i(v*F.uRes);let d=textureLoad(tD,px,0);var add=vec3f(0.);var shade=1.;var bend=vec2f(0.);
 // air pressed together bends what is behind it: where the look goes through the front, not where it ends, so that nothing tears at an edge and the front runs on over the abyss
 if(F.uFx.y>0.){let r=normalize(worldAt(v,.9999)-F.uCam);let len=select(distance(worldAt(v,d),F.uCam),1e4,d>=1.);for(var i=0;i<4;i++){let q=F.uRing[i];let k=F.uRingK[i];if(k.x<=0.||r.y>-.05){continue;}let t=(q.y+.35-F.uCam.y)/r.y;let P=F.uCam+r*t;let e=P.xz-q.xz;let l=length(e);let s=l-q.w;if(abs(s)>1.6){continue;}let n=e/max(l,1e-3);
   let A=F.uVPn*vec4f(P,1.);let B=F.uVPn*vec4f(P+vec3f(n.x,0.,n.y)*.12,1.);let w=e2(s*3.162)*sin(s*9.+.6)+.35*e2((s+.7)*2.887)*sin(s*12.);bend+=(B.xy/B.w-A.xy/A.w)*vec2f(1.,-1.)*w*k.y*.42*sat((len-t)*.8+1.);}}
 if(d<1.){let P=worldAt(v+F.uJit/F.uRes,d);let N=octD(textureLoad(g1,px,0).xy);
  if(F.uFx.y>0.){for(var i=0;i<4;i++){let q=F.uRing[i];let k=F.uRingK[i];if(k.x<=0.){continue;}let e=P.xz-q.xz;let l=length(e);let s=l-q.w;let h=P.y-q.y;if(abs(s)>4.5||h<-3.||h>5.){continue;}let n=e/max(l,1e-3);
   /* the air behind the front is thin and dark */shade*=1.-.34*k.y*smoothstep(-2.6,-.25,s)*smoothstep(.02,-.2,s)*smoothstep(1.8,.4,abs(h));let an=atan2(e.y,e.x);let rag=noise(vec2f(an*.79577,k.z*.35+k.w)).r-.5;let fine=noise(vec2f(an*4.77465,k.w+k.z*.8)).b;let sr=s+rag*.08;
   // the front itself, where it presses on the ground: the exact line of the danger, white-hot, torn into streaks behind and sharp in front
   let up=smoothstep(.30,.75,N.y)*smoothstep(.55,.25,abs(h));let wd=select(.022,.03+.10*fine*fine,sr<0.);let ln=e2(sr/wd)*(.30+.95*smoothstep(.25,.75,fine));var tail=0.;if(s<0.){tail=exp(s*2.6)*(.12+1.5*smoothstep(.42,.80,noise(vec2f(an*5.09296,l*.10-k.z*.9+k.w)).b));}
   add+=k.x*up*(vec3f(1.,.56,.20)*ln*1.7+GOLD*tail*.26);
  }}
  /* angles are multiplied by whole turns of the noise: no seam where the circle closes */// before the blow: the loose snow under him begins to tremble and gathers in rings, as sand does on a struck plate; the outermost is how far this toll will reach
  if(F.uTellP.y>0.){let e=P.xz-F.uTell.xz;let l=length(e);let h=abs(P.y-F.uTell.y);let R0=F.uTell.w;if(l<R0+.8&&h<1.2&&N.y>.4){let up=smoothstep(.4,.8,N.y)*smoothstep(1.2,.5,h)*F.uTellP.y;let q=F.uTellP.x;let an=atan2(e.y,e.x);let n=noise(P.xz*.33).r-.5;let rn=noise(vec2f(an*1.90986,2.3)).b;
    let b=l*13.+n*1.6;let wv=sin(b)*(.6+.4*sin(F.uTime*61.+b*2.));shade+=wv*.20*q*up*smoothstep(R0,R0-.3,l)*smoothstep(.2,.9,l);
    let ed=l-R0+n*.07;add+=up*GOLD*(exp(-ed*ed/.0032)*(.10+.75*q*q)*(.35+.9*rn)+exp(-abs(ed)*select(3.4,9.,ed>0.))*.13*q*q)*(.86+.14*sin(F.uTime*47.));}}
  // steel is about to pass here, from this far out to that far: the snow between the two lines is drawn off the stone and the ground goes dark
  if(F.uBandK.z>0.){let e=P.xz-F.uBand.xz;let l=length(e);let h=abs(P.y-F.uBand.y);let a=F.uBandK.x;let b=F.uBandK.y;if(l>a-.4&&l<b+.4&&h<1.1&&N.y>.3){let up=smoothstep(.3,.7,N.y)*smoothstep(1.1,.6,h)*F.uBandK.z;let q=F.uBand.w;let an=atan2(e.y,e.x);let F0=mix(a,b,smoothstep(0.,.9,q));let fi=noise(vec2f(an*3.1831,l*.10+F.uTime*.13)).r;let ra=noise(vec2f(an*.95493+F.uTime*.05,l*.55)).b;
    let in1=smoothstep(a-.012,a+.012,l)*smoothstep(b+.012,b-.012,l)*smoothstep(F0+.10,F0-.10,l);shade*=1.-in1*up*(.26+.34*q)*(.55+.75*ra);
    let a1=l-a;let a2=l-b;let w=.00042+.0005*q;add+=up*vec3f(.62,.80,1.)*(exp(-a1*a1/w)+exp(-a2*a2/w)*smoothstep(b-.12,b-.02,F0))*(.035+.26*q*q)*(.25+1.1*fi);}}}
 let uv=v+clamp(bend,vec2f(-.03),vec2f(.03));var c=select(S(uv),textureLoad(tNow,p,0).rgb,all(uv==v));
 let B=F.uBlow;if(B.z>0.){let a=vec2f(B.x,-B.y)*B.z;c=c*.4+(S(uv+a)+S(uv-a*.6)+S(uv+a*.45))*.2;let l=luma(c);c=mix(c,vec3f(l)*vec3f(.92,.98,1.08),B.z*.5)*(1.-.22*B.z);}
 let q=v*2.-1.;c*=1.-B.w*(.35+.65*smoothstep(.1,1.5,dot(q,q)));c=max(c*shade,vec3f(0.))+add;
 /* snow under a toll burns bronze, never white: what is brighter than that is held, and keeps its colour */if(F.uFx.x>0.){let m=max(c.r,max(c.g,c.b));let t=.34*F.uFx.w;if(m>t){let n=t+(m-t)/(1.+(m-t)/(.55*F.uFx.w));let h=c*n/m*mix(vec3f(1.),vec3f(1.10,.88,.62),smoothstep(t,1.6*F.uFx.w,m));c=mix(c,h,F.uFx.x);}}
 textureStore(oC,p,ok4(vec4f(c,1.)));}
