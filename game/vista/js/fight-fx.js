// How the old WebGL renderer draws what the fight does to the place. What happens, when and how strongly is fight-show.js, the same on every page; here is only GLSL and what hangs on it. On the WebGPU page gpu/fight-fx.js stands in the place of this file.
//  ring    laid over the finished picture from the depth buffer (BLAST), so it is exactly where the rules have it, on every stone and step
//  grains  one pool of clouds, snow grains and sparks, simulated here, lit by the lamps and by the ring
// Rhea's modules are used as they are; everything is done through what they expose (weather.scene, world.flame, lamps, Hanging, Swing, Torch, Trail).
import * as THREE from 'three';
import {HEAD,FRAME,LIGHTS} from './glsl.js';import {Pass,frame,lights} from './pipeline.js';import {Show,Blade,SIGNS as U,SEE,NR} from './fight-show.js';
export * from './fight-show.js';
const R=Math.random;
// how far a point of the picture lies inside the hole round the hero (SEE, fight-show.js)
const SEEN=`uniform vec4 uSeeA,uSeeB;uniform float uSeeF;float seen(vec2 u){vec2 k=vec2(uSeeA.z,1.),a=uSeeA.xy*k,d=uSeeB.xy*k-a,p=u*k-a;return 1.-smoothstep(.62,1.35,length(p-d*sat(dot(p,d)/max(dot(d,d),1e-6)))/uSeeB.z);}\n`;
// WebGL only: puts the hole into a finished surface shader of material.js, grain by grain, which the temporal pass turns into a soft edge
export const seeThrough=(m,k=SEE.props)=>{if(!m?.fragmentShader||m.userData.see)return;m.userData.see=true;m.fragmentShader=m.fragmentShader.replace('void main(){',()=>SEEN+'uniform float uSeeK;void main(){if(uSeeK>0.&&1./gl_FragCoord.w<uSeeA.w-.25&&seen(gl_FragCoord.xy/uRes)*uSeeK>fract(52.9829189*fract(dot(floor(gl_FragCoord.xy)+5.588238*mod(uFrame,64.),vec2(.06711056,.00583715))))*.98+.01)discard;');const{uSeeA,uSeeB}=SEE;Object.assign(m.uniforms,{uSeeA,uSeeB,uSeeK:k});m.needsUpdate=true};
// WebGL only, once, before anything is drawn (enter, fight-foe.js): an enemy's surfaces get the cold edge and the hole
// DARK: the cold edge that lay on enemies is gone for good; gpu/fight-fx.js (NUM) still asks for it by name and gets black. To be taken out together with that
const DARK={uRimC:{value:new THREE.Vector3()},uRimD:{value:new THREE.Vector3(0,1,0)}};
export const prime=(w,root)=>root.traverse(m=>{if(!m.isMesh)return;seeThrough(m.material,SEE.foe);if(m.material.uniforms)Object.assign(m.material.uniforms,DARK)});
// and the big flame thins out where the hero stands behind it (fight-cast.js)
export const ready=w=>{
 for(const m of w.flame.children)if(m.material?.uniforms?.uCore&&(w.cards||[]).some(([u])=>u===m.material.uniforms)){m.material.fragmentShader=m.material.fragmentShader.replace('uniform vec3 uLean;',()=>'uniform vec3 uLean;'+SEEN).replace('o=vec4(e*uPow,al*.8);','float hole=1.-.88*uSeeF*seen(gl_FragCoord.xy/uFull);o=vec4(e*uPow,al*.8)*hole;');Object.assign(m.material.uniforms,{uSeeA:SEE.uSeeA,uSeeB:SEE.uSeeB,uSeeF:SEE.uSeeF});m.material.needsUpdate=true}};
// WebGL only: what an enemy's own light looks like in the air, drawn by the file that belongs to him from his plain data. Gives back (world,body) => {step(dt)}
export const lightOf=async n=>({door:()=>import('./lastdoor-light.js').then(m=>(w,d)=>new m.DoorLight(w,d))})[n]();
const RINGS=`uniform vec4 uRing[${NR}],uRingK[${NR}];/* x,y,z,radius | light, how much of it is left, seconds, size */uniform vec4 uTell,uTellP;/* x,y,z,reach | how far wound up, strength */uniform vec4 uBand,uBandK;/* x,y,z, how far wound up | from, to (metres), strength */uniform vec4 uMark,uMarkA,uMarkB;/* x,y,z, 1 a lane 2 a sector | where it points, from, to (metres), how far wound up | half its width, or its two angles, strength, where the blow begins (angle) */uniform vec4 uEye,uEyeK;/* x,y,z,radius | beats so far (0 to 5), shut 0 to 1, strength, which way it looks */uniform vec4 uPulse[2];uniform vec2 uPulseK;/* x,y,z,radius | how strong */uniform vec4 uSplit;/* cracked stone: x,y,z, how much is left of it */uniform vec3 uGold;\n`;
const BLAST=`${HEAD}${FRAME}${RINGS}in vec2 vUv;uniform sampler2D tNow,tG0,tG1,tG2,tD;uniform float uCeil;uniform vec4 uStun;/* blow to the head: sideways x,y, how much, darkness */out vec4 o;
void main(){vec2 uv=vUv;float d=textureLod(tD,vUv,0.).r;vec3 P=worldAt(vUv,d);vec3 add=vec3(0);float shade=1.;vec2 bend=vec2(0);
 if(d<1.){vec4 g0=textureLod(tG0,vUv,0.),g1=textureLod(tG1,vUv,0.);vec3 al=g0.rgb*g0.rgb,N=octD(g1.xy);float me=g0.a,sno=sat(textureLod(tG2,vUv,0.).w-2.);
  for(int i=0;i<${NR};i++){vec4 q=uRing[i],k=uRingK[i];if(k.x<=0.)continue;vec2 e=P.xz-q.xz;float l=length(e),s=l-q.w,h=P.y-q.y;if(abs(s)>4.5||h<-3.||h>5.)continue;vec2 n=e/max(l,1e-3);
   /* the air behind the front is thin and dark */shade*=1.-.34*k.y*smoothstep(-2.6,-.25,s)*smoothstep(.02,-.2,s)*smoothstep(1.8,.4,abs(h));float an=atan(e.y,e.x),ragged=textureLod(tNoise,vec2(an*.75,k.z*.35+k.w),0.).r-.5,fine=textureLod(tNoise,vec2(an*4.7,k.w+k.z*.8),0.).b,sr=s+ragged*.08,win=1.-s*s/20.3;win*=win*sat((h+3.)*1.2)*sat((5.-h)*.8);
   vec3 L=vec3(-n.x*s,.34-h,-n.y*s);float r2=dot(L,L);vec3 Ld=L/sqrt(r2+1e-4);float nl=sat(dot(N,Ld));nl=mix(nl,sat(nl*.7+.3),sno);/* snow lets light through */
   float E=win*k.x*(nl*.42/(r2+.11)*exp(-max(h-1.6,0.)*1.3)+.05*exp(-r2*.16)*smoothstep(-4.4,0.,s)*(s<0.?1.:.4));
   vec3 V0=normalize(uCam-P),H=normalize(Ld+V0);float a=max(g1.z*g1.z,.02),nh=sat(dot(N,H)),D=a*a/(3.14159*pow(nh*nh*(a*a-1.)+1.,2.));vec3 F=mix(vec3(.04),al,me);
   add+=uGold*E*(al*(1.-me)*(1.+sno*.4)+F*min(D,40.)*.22);
   // the front itself, where it presses on the ground: the exact line of the danger, white-hot, with torn snow glowing behind it
   float up=smoothstep(.30,.75,N.y)*smoothstep(.55,.25,abs(h));/* torn into streaks behind, sharp in front */float wd=sr<0.?.03+.10*fine*fine:.022;float line=exp(-sr*sr/(wd*wd))*(.30+.95*smoothstep(.25,.75,fine)),tail=s<0.?exp(s*2.6)*(.12+1.5*smoothstep(.42,.80,textureLod(tNoise,vec2(an*5.1,l*.10-k.z*.9+k.w),0.).b)):0.;
   add+=k.x*up*(vec3(1.,.62,.26)*line*1.55+uGold*tail*.26);
   // air pressed together bends what is behind it
   vec4 A=uVPn*vec4(P,1.),B=uVPn*vec4(P+vec3(n.x,0.,n.y)*.12,1.);float w=exp(-s*s/.10)*sin(s*9.+.6)+.35*exp(-(s+.7)*(s+.7)/.12)*sin(s*12.);bend+=(B.xy/B.w-A.xy/A.w)*w*k.y*.9*exp(-max(h-1.2,0.)*.8);}
  // before the blow: the loose snow under him begins to tremble and gathers in rings, as sand does on a struck plate; the outermost is how far this toll will reach
  if(uTellP.y>0.){vec2 e=P.xz-uTell.xz;float l=length(e),h=abs(P.y-uTell.y),R0=uTell.w;if(l<R0+.8&&h<1.2&&N.y>.4){float up=smoothstep(.4,.8,N.y)*smoothstep(1.2,.5,h)*uTellP.y,p=uTellP.x,an=atan(e.y,e.x);float n=textureLod(tNoise,P.xz*.33,0.).r-.5,rn=textureLod(tNoise,vec2(an*1.9,2.3),0.).b;
    float b=l*13.+n*1.6,wv=sin(b)*(.6+.4*sin(uTime*61.+b*2.));shade+=wv*.20*p*up*smoothstep(R0,R0-.3,l)*smoothstep(.2,.9,l);
    float ed=l-R0+n*.07;add+=up*uGold*(exp(-ed*ed/.0032)*(.10+.75*p*p)*(.35+.9*rn)+exp(-abs(ed)*(ed>0.?9.:3.4))*.13*p*p)*(.86+.14*sin(uTime*47.));}}
  // steel is about to pass here, from this far out to that far. Between the two lines the snow is drawn off the stone and the ground goes dark; inside of them it stays as it was. Both lines are exactly where the rule has them, on every stone
  if(uBandK.z>0.){vec2 e=P.xz-uBand.xz;float l=length(e),h=abs(P.y-uBand.y);if(l>uBandK.x-.4&&l<uBandK.y+.4&&h<1.1&&N.y>.3){float up=smoothstep(.3,.7,N.y)*smoothstep(1.1,.6,h)*uBandK.z,p=uBand.w,an=atan(e.y,e.x),F0=mix(uBandK.x,uBandK.y,smoothstep(0.,.9,p));float fi=textureLod(tNoise,vec2(an*3.1,l*.10+uTime*.13),0.).r,ra=textureLod(tNoise,vec2(an*.9+uTime*.05,l*.55),0.).b;
    float in1=smoothstep(uBandK.x-.012,uBandK.x+.012,l)*smoothstep(uBandK.y+.012,uBandK.y-.012,l)*smoothstep(F0+.10,F0-.10,l);shade*=1.-in1*up*(.26+.34*p)*(.55+.75*ra);
    float a1=l-uBandK.x,a2=l-uBandK.y,w=.00042+.0005*p;add+=up*vec3(.62,.80,1.)*(exp(-a1*a1/w)+exp(-a2*a2/w)*smoothstep(uBandK.y-.12,uBandK.y-.02,F0))*(.035+.26*p*p)*(.25+1.1*fi);}}
  // the same for a lane or a sector before somebody: edges like embers, exactly where the rule has them, and the ground between them fills toward the blow
  if(uMarkB.z>0.){vec2 e=P.xz-uMark.xz;float r=length(e),h=abs(P.y-uMark.y),sn=sin(uMarkA.x),cn=cos(uMarkA.x);if(r<uMarkA.z+.9&&h<1.2&&N.y>.3){vec2 q=vec2(e.x*cn-e.y*sn,e.x*sn+e.y*cn);float up=smoothstep(.3,.7,N.y)*smoothstep(1.2,.7,h)*uMarkB.z,p=uMarkA.w,a=atan(q.x,q.y),lane=step(uMark.w,1.5),m,fl;
    if(lane>.5){m=min(uMarkB.x-abs(q.x),min(q.y-uMarkA.y,uMarkA.z-q.y));fl=smoothstep(-.15,.15,p*(uMarkA.z-uMarkA.y)-(uMarkA.z-q.y));}else{float s=min(a-uMarkB.x,uMarkB.y-a)*r;m=min(s,min(r-uMarkA.y,uMarkA.z-r));fl=exp(-abs(a-uMarkB.w)*r*1.6)+.25;}
    float n1=textureLod(tNoise,P.xz*.9+uTime*vec2(.03,.11),0.).r,n2=textureLod(tNoise,vec2(q.y*.35+(lane>.5?uTime*(.5+1.6*p):0.),q.x*1.7),0.).b,in1=smoothstep(-.012,.012,m),w=.0005+.0007*p,near=smoothstep(uMarkA.y-.1,uMarkA.y+.7,lane>.5?q.y:r);
    shade*=1.-in1*up*near*(.18+.22*p)*(.6+.6*n1);add+=up*near*(vec3(1.,.55,.20)*exp(-m*m/(w*(.35+1.6*n1)))*(.15+.80*p*p)*(.12+2.1*n1*n1)+vec3(1.,.44,.12)*in1*fl*(.022+.12*p*p)*(.35+1.3*n2));}}
  // an eye rests on the ground. Open: its own green light, the iris exactly as wide as what will come down there, and with every beat one claw more around it. Shut: the light is gone, and the place is left, burned in, hard as a brand
  if(uEyeK.z>0.){vec2 e=P.xz-uEye.xz;float l=length(e),R0=uEye.w,h=abs(P.y-uEye.y);if(l<R0*2.&&h<1.1&&N.y>.25){float up=smoothstep(.25,.65,N.y)*smoothstep(1.1,.6,h)*uEyeK.z,lk=uEyeK.y,an=atan(e.x,e.y)-uEyeK.w,r=l/R0;
    float f1=textureLod(tNoise,vec2(an*2.3,l*.16+uTime*.05),0.).b,n1=textureLod(tNoise,P.xz*1.7,0.).r,ed=l-R0,ring=exp(-ed*ed/mix(.0011,.0007,lk)),iris=smoothstep(.20,.42,r)*smoothstep(1.02,.92,r)*(.18+1.7*smoothstep(.42,.80,f1));float claw=0.,hot=0.;
    for(int i=0;i<5;i++){float a=mod(an-(float(i)-2.)*1.25664+3.14159,6.28318)-3.14159,q=uEyeK.x-float(i),on=sat(q*7.),y=(l-R0*mix(1.13,1.015,lk))/(R0*.46),w=.072*sat(y*3.2)*sat(1.15-y);float c=smoothstep(w,w*.35,abs(a*l-.10*y*y))*step(0.,y)*step(y,1.)*(cos(a)>0.?1.:0.);claw+=c*on;hot+=c*on*exp(-max(q,0.)*2.4);}
    vec3 G=vec3(.36,1.,.09),A=vec3(1.,.47,.13);add+=up*(1.-lk)*(G*(ring*(.30+.10*uEyeK.x)*(.5+n1)+iris*(.035+.028*uEyeK.x)+claw*(.55+.7*n1))+vec3(.75,1.,.42)*hot*1.5);
    shade*=1.-lk*up*.62*smoothstep(1.,.82,r);add+=up*lk*(vec3(1.,.62,.26)*ring*1.5*(.55+.9*n1)+A*claw*1.1*(.5+n1)+A*exp(-abs(ed)*(ed>0.?9.:5.))*.10);}}
  // a beat of green light running out over the ground
  for(int i=0;i<2;i++){float k=uPulseK[i];if(k<=0.)continue;vec4 q=uPulse[i];vec2 e=P.xz-q.xz;float l=length(e),s=l-q.w;if(s>.5||s<-2.5||abs(P.y-q.y)>1.4)continue;float n1=textureLod(tNoise,P.xz*.23,0.).b;add+=k*smoothstep(.15,.6,N.y)*vec3(.36,1.,.09)*(exp(-s*s/.0032)*(.10+1.15*smoothstep(.38,.72,n1))+(s<0.?exp(s*2.1)*(.08+.16*n1):0.));}
  // where nails went in the stone is split
  if(uSplit.w>0.){vec2 e=P.xz-uSplit.xz;float l=length(e);if(l<1.75&&abs(P.y-uSplit.y)<.5){float t=(atan(e.x,e.y)/6.28318+.5)*11.,k0=0.;for(int j=-1;j<2;j++){float id=mod(floor(t)+float(j),11.),hs=fract(sin(id*12.9898+uSplit.x*3.1)*43758.5453),wv=(textureLod(tNoise,vec2(l*.42+hs*3.,id*.37),0.).r-.5)*1.5,c=floor(t)+float(j)+.5+(hs-.5)*.7,d1=abs(t-c-wv*l*.75)*.5712*l,len=.75+.95*hs;k0=max(k0,smoothstep(.022*(1.-l/len)+.003,.0,d1)*step(l,len));}
    shade*=1.-.88*k0*smoothstep(.12,.3,l)*uSplit.w*smoothstep(.4,.8,N.y);}}}
 uv+=clamp(bend,vec2(-.03),vec2(.03));vec3 c=textureLod(tNow,uv,0.).rgb;
 if(uStun.z>0.){vec2 a=uStun.xy*uStun.z;c=c*.4+(textureLod(tNow,uv+a,0.).rgb+textureLod(tNow,uv-a*.6,0.).rgb+textureLod(tNow,uv+a*.45,0.).rgb)*.2;float l=luma(c);c=mix(c,vec3(l)*vec3(.92,.98,1.08),uStun.z*.5)*(1.-.22*uStun.z);}
 vec2 q=vUv*2.-1.;c*=1.-uStun.w*(.35+.65*smoothstep(.1,1.5,dot(q,q)));c=max(c*shade,0.)+add;/* snow under a toll burns bronze, never white: what is brighter than that is held, and keeps its colour */if(uCeil>0.){float m=max(c.r,max(c.g,c.b)),t=.34;if(m>t){float n=t+(m-t)/(1.+(m-t)/.55);vec3 q=c*n/m;q*=mix(vec3(1.),vec3(1.10,.88,.62),smoothstep(t,1.6,m));c=mix(c,q,uCeil);}}o=vec4(c,1.);}`;

/* ---- grains ---- */
const LIT=`${LIGHTS}${RINGS}uniform vec2 uOut;
vec3 lit(vec3 p){vec3 c=vec3(.010,.014,.021);if(uMoonCol.y>0.)c+=uMoonCol*moonTap(p)*cloud(p)*.05;for(int i=0;i<uLA;i++){vec3 d=p-uLPos[i].xyz;float d2=dot(d,d),rg=uLCol[i].w;if(d2>rg*rg)continue;float s=shTap(i,p);c+=uLCol[i].rgb*atten(d2+.10,rg)*.11*(.12+.88*s);}
 for(int i=0;i<${NR};i++){if(uRingK[i].x<=0.)continue;float s=length(p.xz-uRing[i].xz)-uRing[i].w,h=p.y-uRing[i].y;c+=uGold*uRingK[i].x*.20/(s*s*(s>0.?7.:2.2)+.16)*exp(-max(h-.4,0.)*.8);}return c*min(1.,1.3/max(c.r,max(c.g,c.b)));}
`;
const pool=(n,vs,fs,u,blend)=>{vs='out float vA;'+vs;fs='in float vA;'+fs;const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);const at={};for(const k of ['iP','iV','iC']){at[k]=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4).setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,at[k]);}g.instanceCount=0;
 const m=new THREE.Mesh(g,new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:HEAD+FRAME+LIT+'in vec3 position;in vec4 iP,iV,iC;out vec2 vU;out vec4 vC;out vec3 vW;\n'+vs,fragmentShader:HEAD+FRAME+'in vec2 vU;in vec4 vC;in vec3 vW;uniform sampler2D tD;uniform vec2 uOut;out vec4 o;\n'+fs,uniforms:{...frame,...lights,...U,...u},depthTest:false,depthWrite:false,transparent:true,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:blend}));m.frustumCulled=false;m.renderOrder=8;m.at=at;return m};
class Grains{
 constructor(fx,scene,u){this.fx=fx;this.NP=520;this.NB=3400;const S=n=>({n,p:new Float32Array(n*3),v:new Float32Array(n*3),l:new Float32Array(n),T:new Float32Array(n),s:new Float32Array(n),a:new Float32Array(n),k:new Uint8Array(n),q:new Float32Array(n),at:0});this.P=S(this.NP);this.B=S(this.NB);
  // clouds of snow: they cover what is behind them, take the lamps' colour, and are cut softly where they meet the ground
  this.mp=pool(this.NP,`void main(){vU=position.xy;vC=vec4(0);vW=vec3(0);vec4 A=uVPn*vec4(iP.xyz,1.);if(A.w<.5||iV.w<=0.){gl_Position=vec4(2,2,2,1);return;}vec3 rx=vec3(uV[0].x,uV[1].x,uV[2].x),ry=vec3(uV[0].y,uV[1].y,uV[2].y);float a=iC.z*6.283+iC.w,c=cos(a),s=sin(a);vec2 vv=vec2(dot(iV.xyz,rx),dot(iV.xyz,ry));float vl=length(vv);vec2 vd=vl>.01?vv/vl:vec2(1,0),q=position.xy;q=vd*q.x*(1.+min(vl*.22,1.3))+vec2(-vd.y,vd.x)*q.y;vU=mat2(c,s,-s,c)*position.xy;gl_Position=uVPn*vec4(iP.xyz+(rx*q.x+ry*q.y)*iP.w,1.);vC=vec4(iC.x>.5?lit(iP.xyz)*vec3(.16,.13,.11):lit(iP.xyz)*1.5,iV.w);if(iC.x<.5)vC.rgb=mix(vC.rgb,vec3(luma(vC.rgb))*vec3(1.02,1.,.97),.34);vW=vec3(A.w-iP.w*.4,iC.z,iP.w);vA=iC.w;}`,
   `void main(){float z=linZ(textureLod(tD,gl_FragCoord.xy/uOut,0.).r),d=length(vU);if(d>1.)discard;float n=textureLod(tNoise,vU*.13+vW.y*7.3,0.).r*.6+textureLod(tNoise,vU*.31-vW.y*3.1,0.).b*.4;float e=abs(vA)*.5,a=vC.w*pow(1.-d*d,1.3)*smoothstep(.34+e*.3,.74+e*.2,n+.30*(1.-d))*sat((z-vW.x)*2.2/max(vW.z,.1));o=vec4(vC.rgb*a*(.75+.5*n),a*(dot(vC.rgb,vec3(1.))<.05?.72:.46));}`,u,THREE.OneMinusSrcAlphaFactor);
  // grains of snow and sparks: drawn as long as the shutter sees them
  this.mb=pool(this.NB,`void main(){vU=position.xy;vC=vec4(0);vW=vec3(0);vec4 A=uVPn*vec4(iP.xyz,1.),B=uVPn*vec4(iP.xyz-iV.xyz*(iC.x>.5?.016:.011),1.);if(A.w<.3||B.w<.3||iV.w<=0.){gl_Position=vec4(2,2,2,1);return;}vec2 pa=A.xy/A.w*uOut*.5,e=pa-B.xy/B.w*uOut*.5;float l=length(e);e=l>.01?e/l:vec2(0,1);float r0=iP.w*abs(uP[1][1])*uOut.y*.5/A.w;if(iC.x>3.5){/* a straw is long whichever way it flies, and turns */float q=iC.z*6.283+iC.w*7.;e=vec2(cos(q),sin(q));l=max(l*.4,r0*17.*(.35+.65*abs(cos(q*1.7+iC.w*5.))));}float r=max(r0,.8),th=min(r0/r,1.);vec4 o=A;o.xy+=(vec2(-e.y,e.x)*position.x*r+e*(position.y*(r+l*.5)-l*.5))/uOut*2.*o.w;gl_Position=o;vW.x=A.w-.03;
    if(iC.x>3.5)vC.rgb=lit(iP.xyz)*vec3(1.,.72,.34)*th*min(iV.w*3.,1.)*2.6*iC.y;else if(iC.x>1.5&&iC.x<2.5)vC.rgb=lit(iP.xyz)*vec3(.5,.34,.2)*th*iV.w*2.;else if(iC.x>.5){float h=iV.w;vC.rgb=mix(vec3(1.,.10,.008),vec3(1.,.60,.22),h*h)*h*h*26.*th*iC.y;}else vC.rgb=lit(iP.xyz)*th*min(iV.w*2.5,1.)*2.1*iC.y;}`,
   `void main(){float z=linZ(textureLod(tD,gl_FragCoord.xy/uOut,0.).r);if(z<vW.x)discard;o=vec4(vC.rgb*sat(1.-dot(vU,vU)),0.);}`,u,THREE.OneFactor);this.mb.renderOrder=9;scene.add(this.mp,this.mb);}
 // life in seconds. kind 0 snow, 1 spark or soot, 2 bronze dust or splinters, 3 an ember that stays where it lies, 4 a straw
 puff(x,y,z,vx,vy,vz,T,s,a,k=0){const q=this.P,i=q.at;q.at=(i+1)%q.n;q.p[i*3]=x;q.p[i*3+1]=y;q.p[i*3+2]=z;q.v[i*3]=vx;q.v[i*3+1]=vy;q.v[i*3+2]=vz;q.l[i]=q.T[i]=T;q.s[i]=s;q.a[i]=a;q.k[i]=k;q.q[i]=R()}
 bit(x,y,z,vx,vy,vz,T,s,k=0,a=1){const q=this.B,i=q.at;q.at=(i+1)%q.n;q.p[i*3]=x;q.p[i*3+1]=y;q.p[i*3+2]=z;q.v[i*3]=vx;q.v[i*3+1]=vy;q.v[i*3+2]=vz;q.l[i]=q.T[i]=T;q.s[i]=s;q.a[i]=a;q.k[i]=k;q.q[i]=R()}
 clear(){this.P.l.fill(0);this.B.l.fill(0)}
 step(dt){const W=this.fx.world.wind,A=this.fx.arena,wx=W.x,wz=W.z,go=(q,m,puff)=>{const a=m.at.iP.array,b=m.at.iV.array,c=m.at.iC.array;let n=0;for(let i=0;i<q.n;i++){if(q.l[i]<=0)continue;q.l[i]-=dt;if(q.l[i]<=0)continue;const j=i*3,k=q.k[i],u=q.l[i]/q.T[i];if(k===3){const o=n++*4;a[o]=q.p[j];a[o+1]=q.p[j+1];a[o+2]=q.p[j+2];a[o+3]=q.s[i];b[o]=b[o+1]=b[o+2]=0;b[o+3]=u;c[o]=3;c[o+1]=q.a[i]*(.7+.3*Math.sin(q.q[i]*40+q.l[i]*(9+q.q[i]*13)));c[o+2]=q.q[i];c[o+3]=0;continue}let vx=q.v[j],vy=q.v[j+1],vz=q.v[j+2];const g=puff?(k?-.25:.9):k===1?9.8:k===4?3.4:5.2,D=puff?2.3:k===1?.8:k===4?2.6:1.9,f=Math.exp(-D*dt),sp=puff||k!==1?W.speed(q.p[j],q.p[j+2])*(puff?.42:.55):.6;
    vx=wx*sp+(vx-wx*sp)*f;vz=wz*sp+(vz-wz*sp)*f;vy=vy*f-g*dt;let x=q.p[j]+vx*dt,y=q.p[j+1]+vy*dt,z=q.p[j+2]+vz*dt;if((i+this.fx.n&1)===0||!puff){const y0=A.y(x,z);if(y0!==null&&y<y0+(puff?.05:.012)){y=y0+(puff?.05:.012);if(puff)vy*=-.1;else if(k===1){vy*=-.38;vx*=.6;vz*=.6;q.l[i]-=.05}else{vx*=.4;vz*=.4;vy=0;q.l[i]-=dt*3}}}
    q.p[j]=x;q.p[j+1]=y;q.p[j+2]=z;q.v[j]=vx;q.v[j+1]=vy;q.v[j+2]=vz;const o=n++*4;a[o]=x;a[o+1]=y;a[o+2]=z;b[o]=vx;b[o+1]=vy;b[o+2]=vz;if(puff){a[o+3]=q.s[i]*(.45+1.5*Math.pow(1-u,.6));b[o+3]=q.a[i]*Math.min(1,(1-u)*7+.25)*u*u*(3-2*u)}else{a[o+3]=q.s[i];b[o+3]=u}c[o]=k;c[o+1]=q.a[i];c[o+2]=q.q[i];c[o+3]=(1-u)*(q.q[i]-.5)*2}
   m.geometry.instanceCount=n;m.visible=n>0;if(n)for(const k in m.at){const t=m.at[k];t.clearUpdateRanges();t.addUpdateRange(0,n*4);t.needsUpdate=true}};go(this.P,this.mp,true);go(this.B,this.mb,false);this.live=this.mb.geometry.instanceCount+this.mp.geometry.instanceCount;}
}

/* ---- the way of the blade, seen only where a lamp finds it ---- */
class Edge extends Blade{
 constructor(scene,u){super();const N=this.N,g=this.g=new THREE.BufferGeometry();this.a=new THREE.BufferAttribute(this.P,3).setUsage(THREE.DynamicDrawUsage);this.b=new THREE.BufferAttribute(this.A,3).setUsage(THREE.DynamicDrawUsage);g.setAttribute('position',this.a);g.setAttribute('aT',this.b);const I=[];for(let i=0;i<N-1;i++){const k=i*2;I.push(k,k+1,k+2,k+1,k+3,k+2)}g.setIndex(I);
  this.m=new THREE.Mesh(g,new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:HEAD+FRAME+LIT+`in vec3 position,aT;/* age 0..1, 0 grip 1 point, how fast */out vec3 vT,vC;out float vW;void main(){vT=aT;vC=lit(position)*3.4;gl_Position=uVPn*vec4(position,1.);vW=gl_Position.w;}`,
   fragmentShader:HEAD+FRAME+`in vec3 vT,vC;in float vW;uniform sampler2D tD;uniform vec2 uOut;out vec4 o;void main(){float z=linZ(textureLod(tD,gl_FragCoord.xy/uOut,0.).r);float n=textureLod(tNoise,vec2(vT.y*.9+.1,vT.x*.05),0.).b,f=textureLod(tNoise,vec2(vT.y*3.1,vT.x*.09+.4),0.).r;float e=smoothstep(.12,.95,vT.y),edge=smoothstep(.90,.985,vT.y)*smoothstep(1.,.99,vT.y);float a=(e*e*e*(.05+1.1*n*n*n)*(.25+f)+edge*.9)*pow(sat(1.-vT.x),2.6)*vT.z*sat((z-vW)*9.+1.);o=vec4(vC*vec3(.95,.97,1.)*a,sat(a*.12));}`,uniforms:{...frame,...lights,...U,...u},depthTest:false,depthWrite:false,transparent:true,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor}));this.m.frustumCulled=false;this.m.visible=false;this.m.renderOrder=6;scene.add(this.m)}
 step(now,life){super.step(now,life);if(this.m.visible=this.on)this.a.needsUpdate=this.b.needsUpdate=true}
}

// how high everything stands, seen from above, as the rules want it (Arena, fight.js): N x N heights over world.bounds, the first row the farthest (max z)
export const heights=w=>{const t=w.shadows.roof,N=t.width,d=new Float32Array(N*N*4),h=new Float32Array(N*N);w.r.readRenderTargetPixels(t,0,0,N,N,d);for(let i=0;i<N*N;i++)h[i]=d[i*4];return{N,h}};

export class FX extends Show{
 draws(f){const w=this.world,pipe=this.pipe=f.V.pipe,G=pipe.G;
  this.blast=new Pass(BLAST,{...G,...U,tNow:{value:null}});const hz=pipe.p.haze,to=hz.to.bind(hz);hz.to=(r,t,...a)=>{if(!this.busy)return to(r,t,...a);const o=pipe.t.dof;to(r,o);pipe.mark('blow');this.blast.u.tNow.value=o.texture;this.blast.to(r,t);pipe.mark('taa')};
  const u={tD:G.tD,uOut:w.weather.u.uOut};this.g=new Grains(this,w.weather.scene,u);this.edge=new Edge(w.flame,u);}
 sway(x,z){const T=this.world.torch;T.lv.x+=x;T.lv.z+=z}
 burn(){for(const [u,f] of this.world.cards||[]){const s=this.flames.find(q=>q.at===f);if(!s?.on)continue;u.uLean.value.x+=s.lx;u.uLean.value.z+=s.lz;u.uAt.value.w*=s.low;u.uPow.value*=s.hot}
  const T=this.world.torch,t=this.brand;if(T?.s){for(const m of T.meshes)m.visible=t.seen;const u=T.card.material.uniforms;u.uAt.value.w*=t.low;u.uPow.value*=t.hot}}
}
