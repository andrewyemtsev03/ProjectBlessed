// How the Vista's WebGL renderer shows the Bottled Hand: its surfaces, and glass and fluid in one drawing. bottledhand.js loads this only when it is given the Vista's assets.
// Everything that is particular to this renderer is in this file. Another renderer can leave it out: then the plain glTF materials of hand.glb are used.
import * as THREE from 'three';import {HEAD,FRAME,LIGHTS,ENV} from './glsl.js';import {frame,lights,env} from './pipeline.js';

export async function surfaces(ctx){const mod=await import('./material.js'),snow=ctx.snow??1,base={ground:false,glaze:.2,dynamic:true,foliage:0,emissiveMap:null,emissive:null};
 const by={skin:{snow:0,porous:.30,film:.45,vary:.10,cut:.02,bump:1},brass:{snow:.2,porous:0,film:.12,vary:.10},eye:{snow:0,porous:0,film:0,vary:0,emissive:[.1,.1,.03]},cracks:{snow:0,porous:0,film:0,vary:0,cut:1,doubleSided:true,emissive:[.05,.075,.02]},stump:{snow:0,porous:0,film:0,vary:0,doubleSided:true},puddle:{snow:0,porous:0,film:0,vary:0,emissive:[0,0,0]}};
 return(m,own)=>{const n=m.name.replace('hand_',''),s=mod.fromGLTF(m,{...base,...by[n],...(own?{own:true}:{}),...(n==='eye'?{emissiveMap:m.map}:{})});s.uniforms.uSnowK.value*=snow;s.name=m.name;return s}}

/* Glass and fluid. One ray per pixel, in the space of the bottle: where it leaves the glass again, or meets what stands inside it (the eye, out of the depth buffer), and which part of that way lies under the surface.
   That length is how thick the fluid looks. The surface seen from above, the ring where it climbs the glass, bubbles, and the lamps mirrored in the near and in the far wall */
// Drawn with the flames, after fog and temporal pass: earlier the fog would cover it, wherever there is only sky or abyss behind the glass. So it has to smooth its own edges.
const NB=16,NP=65,VSH=`in vec3 position,normal;uniform mat4 modelMatrix;out vec3 vP,vL,vN;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vL=position;vN=normal;gl_Position=uVPn*w;}`;
const FSH=`${LIGHTS}${ENV}in vec3 vP,vL,vN;uniform sampler2D tD;uniform mat4 uTo;uniform mat3 uBack;uniform vec4 uLevel;/* the surface: normal and height, in the bottle */uniform float uPear[${NP}],uTall,uLit,uSc,uStir;uniform vec4 uBub[${NB}];uniform int uMine;uniform vec4 uEye;out vec4 o;
float rad(float y){float s=clamp(y/uTall,0.,1.)*float(${NP-1});int i=min(int(s),${NP-2});return mix(uPear[i],uPear[i+1],s-float(i));}
float outer(vec3 p){return length(p.xz)-rad(p.y)*1.004-.002;}
vec3 wall(vec3 p){float g=(rad(p.y+.012)-rad(p.y-.012))/.024;return normalize(vec3(p.xz/max(length(p.xz),1e-4),-g).xzy);}
float sq(float x){return x*x;}
// lamps in polished glass
vec3 glints(vec3 P,vec3 N,vec3 V,float a){vec3 c=vec3(0.);for(int i=0;i<uLN;i++){if(i==uMine)continue;vec3 d=uLPos[i].xyz-P;float d2=dot(d,d),rg=uLCol[i].w;if(d2>rg*rg)continue;vec3 L=d/sqrt(d2),H=normalize(L+V);float nl=dot(N,L);if(nl<=0.)continue;float w=a+uLPos[i].w*.35/sqrt(d2),nh=dot(N,H),D=w*w/(PI*sq(nh*nh*(w*w-1.)+1.)+1e-6);c+=uLCol[i].rgb*atten(d2,rg)*nl*D*(.04+.96*pow(1.-sat(dot(H,V)),5.))*.25;}return min(c,vec3(9.));}
// and what falls into the fluid from all sides
vec3 falls(vec3 P){vec3 c=envDiff(vec3(0,1,0))*.55;for(int i=0;i<uLN;i++){if(i==uMine)continue;vec3 d=uLPos[i].xyz-P;float d2=dot(d,d),rg=uLCol[i].w;if(d2<rg*rg)c+=uLCol[i].rgb*atten(d2+.3,rg)*.30;}return c;}
void main(){float z=linZ(textureLod(tD,gl_FragCoord.xy/uFull,0.).r),mz=1./gl_FragCoord.w;if(z<mz-.004)discard;
 vec3 Vw=uCam-vP;float far=length(Vw);Vw/=far;vec3 e=vL,d=normalize(mat3(uTo)*(-Vw)),N=normalize(vN);if(dot(N,d)>0.)N=-N;float nv=sat(-dot(N,d));
 float stop=(z/mz-1.)*far/uSc;// the scene behind the glass, along this ray
 // through the bottle to the other side
 float t=.012,lt=0.;for(int i=0;i<40;i++){vec3 p=e+d*t;if(outer(p)>0.||p.y<0.||p.y>uTall)break;lt=t;t+=.034;}{float a=lt,b=t;for(int i=0;i<6;i++){float m=(a+b)*.5;vec3 p=e+d*m;if(outer(p)>0.||p.y<0.||p.y>uTall)b=m;else a=m;}t=a;}
 // the eye is known exactly: its edge comes out smooth
 vec3 ey=uEye.xyz-e;float eb=dot(ey,d),em=length(ey-d*eb),ew=mz*.0009/uSc;float hit=uEye.w>0.?smoothstep(uEye.w+ew,uEye.w-ew,em):0.;float T=em<uEye.w*1.08?mix(t,max(eb-sqrt(max(sq(uEye.w)-em*em,0.)),0.),hit):min(t,max(stop,0.));bool open=T>t-.001;vec3 x=e+d*T;
 // ripples: the surface is not a mirror while it is stirred
 float s0=dot(uLevel.xyz,e)-uLevel.w,s1=dot(uLevel.xyz,x)-uLevel.w,k=s0/(s0-s1+1e-6);float a=0.,b=0.;if(s0<0.&&s1<0.)b=T;else if(s0<0.)b=k*T;else if(s1<0.){a=k*T;b=T;}float len=max(b-a,0.);
 vec3 ma=e+d*(a+b)*.5;float clouds=0.;if(len>0.){vec3 q=ma*1.7+vec3(0.,-uTime*.045,uTime*.02);clouds=textureLod(tN3,q,0.).r*.6+textureLod(tN3,q*2.7+.3,0.).r*.4;}
 vec3 arrive=falls(vP);arrive/=1.+2.6*luma(arrive);vec3 tint=vec3(.27,.42,.016);
 // its own light sits round the eye and thins out towards neck and walls
 float mid=length((ma-vec3(0.,${(.72*1.12).toFixed(4)},0.))*vec3(1.,.8,1.)),own=uLit*(.035+.16*exp(-mid*mid*6.));
 float sig=1.45*(.62+.85*clouds),al=1.-exp(-sig*len);vec3 c=(tint*own*(.72+.55*clouds)+tint*arrive*vec3(.62,.85,.8)*.34)*al;
 // darker, browner where it is deep: only the long way through the belly
 c*=mix(vec3(1.),vec3(.62,.60,.40),smoothstep(.55,1.05,len));
 // the eye is a ball: the fluid round it swallows the light at its rim and underneath
 if(hit>0.){vec3 n=(e+d*T-uEye.xyz)/uEye.w;float rim=1.-sat(-dot(n,d)),sh=hit*sat(.80*rim*rim+.42*sat(.35-.65*n.y));c*=1.-sh*.75;al=mix(al,1.,sh);}
 // the surface from above or from below
 if(k>0.&&k<1.&&s0*s1<0.){vec3 p=e+d*k*T;float ed=rad(p.y)*.965-length(p.xz);vec2 w=(textureLod(tNoise,p.xz*1.6+uTime*.05,0.).rg-.5)*(.05+uStir*.5)+(textureLod(tNoise,p.xz*4.3-uTime*.08,0.).rg-.5)*(.02+uStir*.25);vec3 n=normalize(uLevel.xyz+vec3(w.x,0.,w.y));if(dot(n,d)>0.)n=-n;vec3 nw=normalize(uBack*n);float f=.02+.98*pow(1.-sat(-dot(n,d)),5.);vec3 Pw=vP-Vw*k*T*uSc;
  c+=(envAt(reflect(-Vw,nw),.06)*f*1.2+glints(Pw,nw,Vw,.035))*(s0>0.?1.:.35);float ring=exp(-sq((ed-.006)/.011));c+=tint*(uLit*.30+arrive*.8)*ring*.7;al=max(al,ring*.35);}
 // bubbles: a bright rim, dark within, a spark
 for(int i=0;i<${NB};i++){vec3 q=uBub[i].xyz-e;float tb=dot(q,d),r=uBub[i].w;if(tb<a||tb>b)continue;float m=length(q-d*tb)/r;if(m<1.15){float rim=smoothstep(.45,.95,m)*smoothstep(1.15,1.,m);float go=exp(-sig*.6*(tb-a));c+=(tint+vec3(.10,.10,.05))*(uLit*.55+arrive*.9)*rim*go;}}
 // where the fluid ends at the glass, a line of light climbs it
 {float s=s0;c+=tint*(uLit*.35+arrive*.7)*exp(-sq((s-.004)/.007))*.45;}
 // the glass: near wall, far wall, thick dark edges, old smears that catch the light
 vec3 Nw=normalize(uBack*N);float f=.04+.96*pow(1.-nv,5.);float edge=pow(1.-nv,3.2);c*=1.-.55*edge;al=max(al,edge*.55);c+=vec3(.012,.018,.010)*edge*(1.+arrive*6.);
 vec3 r=envAt(reflect(-Vw,Nw),.03)*f*1.3+glints(vP,Nw,Vw,.022);if(open){vec3 fn=-wall(x);vec3 fw=normalize(uBack*fn);r+=(glints(vP-Vw*T*uSc,fw,Vw,.03)*.8+envAt(reflect(-Vw,fw),.05)*.05)*exp(-sig*len*1.3)*mix(vec3(1.),tint*1.8,sat(len*3.));}
 float an=atan(e.x,e.z);float sm=textureLod(tNoise,vec2(an*.31,e.y*.8),1.).r*.6+textureLod(tNoise,vec2(an*1.1,e.y*.35),0.).g*.4;sm=smoothstep(.50,.78,sm);c+=arrive*vec3(.038,.041,.034)*sm*(1.+edge*3.);al=max(al,sm*.05);
 float aa=sat(nv/max(fwidth(nv)*1.2,.015));o=vec4(c+r,al)*aa;}`;
export function bottle(world,h){const D=world.pipe.G.tD,n=NP-1,u={...frame,...lights,...env,tD:D,uTo:{value:new THREE.Matrix4()},uBack:{value:new THREE.Matrix3()},uLevel:{value:new THREE.Vector4(0,1,0,1)},uPear:{value:Array.from({length:NP},(_,i)=>h.rad(h.tall*i/n))},uTall:{value:h.tall},uLit:{value:0},uSc:{value:1},uStir:{value:0},uMine:{value:-1},uEye:{value:new THREE.Vector4()},uBub:{value:h.air.map(()=>new THREE.Vector4())}};
 const m=h.drawn=new THREE.Mesh(h.pear,new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:HEAD+FRAME+VSH,fragmentShader:HEAD+FRAME+FSH,uniforms:u,depthTest:false,depthWrite:false,transparent:true,side:THREE.FrontSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendEquation:THREE.AddEquation}));m.frustumCulled=false;m.renderOrder=4;m.matrixAutoUpdate=false;world.flame.add(m);
 // the bottle's shadow: drawn by the lamps only
 const s=h.shade=new THREE.Mesh(h.pear,new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false,depthTest:false}));s.scale.setScalar(.93);s.name='hand_shade';s.frustumCulled=false;s.userData={dynamic:true,own:true,prev:new THREE.Matrix4()};h.b.Bottle.add(s);h.meshes.push(s);
 m.userData.tick=()=>{const W=h.b.Bottle.matrixWorld;m.matrix.copy(W);m.matrixWorld.copy(W);u.uTo.value.copy(W).invert();u.uBack.value.setFromMatrix4(W);u.uSc.value=h.S||1;u.uLevel.value.set(h.level.x,h.level.y,h.level.z,h.fill);u.uLit.value=h.shine;u.uStir.value+=(Math.min(1,(Math.abs(h.svx)+Math.abs(h.svz))*.12)-u.uStir.value)*.2;{const p=h.b.Eye.position;u.uEye.value.set(p.x,p.y,p.z,h.info.eye.r*1.01)}if(h.live)u.uMine.value=h.live.i;h.air.forEach((b,i)=>u.uBub.value[i].set(b.p.x,b.p.y,b.p.z,b.r));s.visible=h.whole&&h.gone<1};return m}
