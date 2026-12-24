// finish.js: what the monsters are painted with. One light, four materials: iron answers the sky, skin lets light in, cloth and wood
// drink it. Every sculpt knows its own creases, worn edges and materials (game/<monster>/finish.bin, made by tools/finish/bake.py).
// It is all rained on. The hero has his own brush (FRAG in js/hero.js); the monsters no longer borrow it.
// How to use it: finish({ decl, start, stuff, glow }) gives a fragment shader. The vertex shader hands over vO (where a point sat in the
// sculpt), vF (sky, edge, crease, free) and vK (metal, skin, cloth, wood) through FIN_IN and FIN_OUT.
import * as THREE from 'three';
import { U, shadowTarget } from './style.js';

// studio: 1 in the Bestiary, where there is no town to light them
export const LIGHT = { uStudio: { value: 0 } };
export function studio(r) { LIGHT.uStudio.value = 1; const t = shadowTarget(4); r.setRenderTarget(t); r.clear(); r.setRenderTarget(null); U.uSh2.value ||= t.depthTexture; }
export const FIN_IN = 'in vec4 aF,aK;out vec4 vF,vK;', FIN_OUT = 'vF=aF;vK=aK;';
export async function finishOf(base, g, at = 0, n = g.attributes.position.count, bin) {
  bin ||= await fetch(base + 'finish.bin').then(r => { if (!r.ok) throw Error('finish.bin'); return r.arrayBuffer(); }); const N = bin.byteLength / 8;
  g.setAttribute('aF', new THREE.BufferAttribute(new Uint8Array(bin, at * 4, n * 4), 4, true)); g.setAttribute('aK', new THREE.BufferAttribute(new Uint8Array(bin, (N + at) * 4, n * 4), 4, true)); return bin;
}
export const NOISE = `float bh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float bv(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(bh(i),bh(i+vec2(1,0)),f.x),mix(bh(i+vec2(0,1)),bh(i+1.),f.x),f.y);}
float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+1.),f.x),f.y),f.z);}
// the two nearest of scattered points: where they are equally near runs a crack
vec2 cell(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),q=g+vec2(bh(i+g),bh(i+g+7.3))-f;float d=dot(q,q);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(vec2(a,b));}`;
export const finish = ({ decl = '', start = '', stuff = '', glow = '', ash = 'vec3(1.,.55,.16)*1.6', rim = 'vec3(.42,.58,.62)', wear = 1, grain = 'vO*vec3(46.,5.,46.)' } = {}) => `
precision highp float;precision highp sampler2DShadow;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;
in vec3 vW,vN,vV,vO;in vec2 vU;in vec4 vF,vK;uniform sampler2D tC,tN,uLM;uniform sampler2DShadow uSh2;uniform mat4 uShM2;uniform vec4 uLMo,uDL[4];uniform vec3 uDC[4],uMoon,uMoonCol,uAmb,uHero;uniform float uT,uFlash,uHit,uKey,uId,uRain,uGone,uStudio;
${NOISE}
vec3 bump(vec3 N,float h,float k){vec3 a=dFdx(vW),b=dFdy(vW),r1=cross(b,N),r2=cross(N,a);float d=dot(a,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*N-k*g);}
${decl}
void main(){
  float ao=vF.x,edge=vF.y,cav=vF.z,gone=0.,foot=length(fwidth(vO));vec4 K=vK;vec3 lit=vec3(0.);
  if(uGone>0.){float q=n3(vO*7.)*.6+n3(vO*21.)*.4,e=q-uGone*1.1;if(e<0.)discard;gone=smoothstep(.10,0.,e);}
  ${start}
  vec4 t=texture(tC,vU);vec3 nt=texture(tN,vU).rgb,al=t.rgb,G=normalize(vN),W=vW,V=normalize(vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]));if(!gl_FrontFacing)G=-G;float ro=nt.b,h=0.;
  float p5=n3(vO*4.7+3.),p13=n3(vO*13.),p40=n3(vO*41.)*smoothstep(.055,.015,foot)+.5*(1.-smoothstep(.055,.015,foot));
  ${stuff}
  vec3 a=dFdx(W),b=dFdy(W);vec2 c=dFdx(vU),d=dFdy(vU);vec3 bp=cross(b,G),ap=cross(G,a),T=bp*c.x+ap*d.x,B=bp*c.y+ap*d.y;float k=1./sqrt(max(max(dot(T,T),dot(B,B)),1e-14));vec2 nm=nt.xy*2.-1.;vec3 N=normalize(G+(T*nm.x-B*nm.y)*k*1.05);
  // the grain of each stuff, finer than any picture: hammer marks, pores, weave, splinters
  float gr=n3(${grain})*smoothstep(.06,.02,foot);h+=K.x*(p13*.010+p40*.0035)+K.y*(p40*.0022)+K.z*(n3(vO*95.)*smoothstep(.02,.007,foot)*.0022+p13*.003)+K.w*(gr*.0045+p13*.003);N=bump(N,h,1.);
  // dirt lies in the creases, wear sits on the edges
  float dirt=smoothstep(.38,.85,p5*.45+p13*.25+cav*.75+(1.-ao)*.25),worn=smoothstep(.30,.75,edge+(p13-.5)*.55+(p40-.5)*.35)*${wear.toFixed(2)};
  al*=mix(vec3(1.),vec3(.40,.37,.34),dirt*(.85-.35*K.y));al=mix(al,vec3(.46,.44,.41)*(.55+.8*p13),worn*K.x*.7);al*=1.+worn*(K.w*.9+K.z*.45);ro=mix(ro,.20,worn*K.x);ro=mix(ro,.85,dirt*.6*(1.-K.y));al*=1.-K.w*(.5-gr)*.35;
  float wet=uRain*(1.-uStudio*.4)*(.25+.75*smoothstep(-.1,.8,G.y))*(1.-.45*K.z);{vec2 q=vec2((vO.x+vO.z)*17.,vO.y*2.1+uT*.85);float i=floor(q.x),s=fract(q.y+bh(vec2(i,3.))*7.),x=abs(fract(q.x)-.5+.18*sin(q.y*9.+i));float run=step(.62,bh(vec2(i,floor(q.y+bh(vec2(i,3.))*7.))))*smoothstep(.16,.03,x)*smoothstep(.0,.12,s)*smoothstep(.75,.12,s)*smoothstep(.9,.3,G.y)*smoothstep(.03,.012,foot);wet=max(wet,run*uRain*(1.-K.z));}
  al*=mix(1.,.80,wet*(1.-K.y*.5));ro=mix(ro,ro*.40+.05,wet*.65*(1.-.45*K.y));
  vec3 s=(uShM2*vec4(W+G*.03,1.)).xyz*.5+.5;float sh=0.;for(int i=0;i<4;i++)sh+=texture(uSh2,vec3(s.xy+vec2(i&1,i>>1)*.0011-.00055,s.z-.0012));sh=mix(sh*.25,1.,uStudio);
  float dl=dot(N,uMoon),nl=max(dl,0.)*sh,open=mix(.42,1.,ao);vec3 cool=uMoonCol*(nl*.62+smoothstep(.05,.45,nl)*.16)*(1.+uFlash*3.);
  // under skin the light goes on a little way past the edge of the shadow, and comes back red
  {float w=clamp((dl+.45)/1.45,0.,1.)*mix(.45,1.,sh);cool=mix(cool,uMoonCol*w*w*.74*(1.+uFlash*3.),K.y);cool+=vec3(.34,.07,.045)*K.y*smoothstep(.02,.28,w)*smoothstep(.75,.30,w);}
  float gl=mix(64.,9.,ro);vec3 sp=uMoonCol*pow(max(dot(N,normalize(uMoon+V)),0.),gl)*sh*(1.-ro*.7)*(.55+K.x*1.1+wet*.35)*(1.+uFlash*2.);
  vec4 lm=texture(uLM,(W.xz+G.xz*.5-uLMo.xy)*uLMo.zw);vec3 wc=vec3(0.);
  if(lm.r>.003&&uStudio<.5){vec3 q=vec3(lm.g/lm.r,lm.a/lm.r-W.y,lm.b/lm.r);vec3 L=normalize(q);float I=lm.r*smoothstep(7.5,.8,abs(q.y));I=I/(1.+I*.32)*(1.+.06*sin(uT*11.)+.05*sin(uT*17.3));float n=clamp(dot(N,L)*.92+.08,0.,1.);float x=I*n;wc=mix(vec3(1.,.42,.15),vec3(1.,.66,.34),smoothstep(.05,.75,x))*(x*1.25+smoothstep(.1,.6,x)*.3);sp+=vec3(1.,.62,.28)*pow(max(dot(N,normalize(L+V)),0.),gl)*I*(1.-ro*.7)*(.5+K.x);}
  for(int i=0;i<4;i++){if(uDL[i].w<=0.)continue;vec3 q=uDL[i].xyz-W;float e=max(0.,1.-length(q)/uDL[i].w);if(e>0.){e*=e;vec3 L=normalize(q);wc+=uDC[i]*e*(max(dot(N,L),0.)*1.3+.06);sp+=uDC[i]*e*pow(max(dot(N,normalize(L+V)),0.),gl)*(1.-ro*.6)*(.3+K.x);}}
  {float ky=max(dot(N,normalize(V+vec3(-.35,.75,.15))),0.);wc+=vec3(.92,.97,1.)*uKey*(.05+.52*ky*ky);vec3 q=uHero-W;float e=max(0.,1.-length(q*vec3(1.,.5,1.))/6.5);wc+=vec3(1.,.74,.44)*uKey*e*e*(.16+.55*max(dot(N,normalize(q+vec3(0.,.4,0.))),0.));}
  // the studio: a warm lamp on the left, a cold one behind
  wc+=uStudio*(vec3(1.,.80,.58)*max(dot(N,normalize(V+vec3(-.75,.65,.1))),0.)*.62+vec3(.40,.58,.72)*pow(max(dot(N,normalize(vec3(.8,.35,-.2)-V*.35)),0.),1.5)*.75);
  vec3 col=al*(uAmb*(.62+.38*N.y)*1.25*ao*mix(.6,1.,ao)+cool*open+wc*mix(.34,1.,ao))*1.38;
  // what iron and water see: a wet night sky, a low band of lantern light, the moon
  {vec3 R=reflect(-V,N);float y=R.y+(p13-.5)*.16;vec3 sky=mix(vec3(.010,.013,.015),uMoonCol*.40,smoothstep(-.25,.8,y))+vec3(1.,.52,.20)*.34*exp(-pow((y-.02)/.17,2.))*(.55+.45*sin(atan(R.z,R.x)*2.+.6))+uMoonCol*pow(max(dot(R,uMoon),0.),mix(120.,5.,ro))*1.5*sh;float fz=pow(1.-max(dot(N,V),0.),4.);col+=sky*(al*2.6+.05)*K.x*(1.-ro*.72)*mix(.3,1.,ao)*1.35+sky*wet*(.035+.5*fz)*ao*(1.-K.x*.5)*(1.-K.y*.55);}
  float nv=max(dot(N,V),0.),rm=pow(1.-nv,2.6)*smoothstep(-.35,.55,N.y+.25)*mix(.35,1.,ao);sp+=${rim}*rm*(.42+.5*K.x)*(1.+uKey*.6);
  // brushwork: deep blacks, light laid on in steps
  {float l=dot(col+sp*.6,vec3(.3,.55,.15)),q=dot(al,vec3(.33)),st=(floor(l*8.+(q-.3)*1.2+.35))/8.;col*=mix(1.,st/max(l,.02),.36-.24*K.y);col*=mix(.40,1.,smoothstep(.010,.080,l));sp*=smoothstep(.04,.22,dot(sp,vec3(.4)));}
  sp*=1.-.62*K.y;col+=min(sp,vec3(.55));
  ${glow}
  col+=lit;col=mix(col,${ash},gone);col=mix(col,vec3(.95,.5,.35),uHit*.5);oC=vec4(col,1.);oG=vec4(normalize(mat3(viewMatrix)*mix(G,N,.25)).xy*.5+.5,-vV.z*.01,uId);
}`;
