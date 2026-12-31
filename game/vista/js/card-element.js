// What an element does to the card of a Mythic thing, and quieter to the rim of its pocket in the bag. One system, three looks: Chaos smoulders in the seams of the iron and smokes, Bless is gold leaf let into it that takes the light, Fate is mother-of-pearl, spun of threads, and goes by the tick.
// The element comes out of the data of the thing (item-rarity.js: infusion), never out of its id. Only a Mythic has it here: a Unique with one (the Harvester) stays as it is.
//   elementOf({rarity,infusion})   'Chaos' 'Bless' 'Fate' or null    shown(meta)   the same data, but for ?element= below    mark(meta)   the attribute of a plate, or ''
//   awake(box)     a box with cards has been written or measured (item-cards.js: sized). It looks for the plates itself as long as the box is .on; nothing runs while no card is open
//   pockets([[el,meta or null],..],box)   the cells of the bag (ui-inventory.js: write)
//   CSS            goes into that of the cards, POCKETS into that of the bag
// For pictures and tests: ?element=Bless (or Chaos, Fate) shows every Mythic with that element, only on the cards and nowhere in the rules. window.CARDFX: .preview='Fate' the same while it runs, .at(3.5) stands still at that second of a card (null: runs on), .cost what it drew
// Drawn by one small WebGL canvas for all of them, off the page, and copied to a canvas in each plate, that lies on the iron and under every word. 30 times a second, pockets 15. Without WebGL there is the colour of the line and no more. Who wants no motion gets one still picture.
// Nothing of it is ever drawn over the two glasses, a bar or the names of the fights: OFF.
const NAMES=['Chaos','Bless','Fate'],INK={Chaos:'#b67cf0',Bless:'#e4c078',Fate:'#e2dae6'},LINE={Chaos:null/* that of a Mythic already */,Bless:'#a98a4e',Fate:'#bdb7c3'},HAZE={Bless:'#a98a4e',Fate:'#77737f'},OFF='#hp,#socket,#hp .reading,#socket .reading,#foes,#foe,#two .bar';
const asked=()=>{const v=globalThis.CARDFX?.preview;return NAMES.includes(v)?v:null};
export const shown=m=>m.rarity==='Mythic'&&asked()?{...m,infusion:asked()}:m;
export const elementOf=m=>m?.rarity==='Mythic'&&NAMES.includes(m.infusion)?m.infusion:null;
export const mark=m=>{const e=elementOf(m);return e?` data-element="${e}"`:''};
export const lineOf=m=>LINE[elementOf(m)]||null;
export const CSS=`#itemcard .ic>.elfx{position:absolute;z-index:-1;pointer-events:none;max-width:none}/* smoke and light of it stay under the card beside it and under a plate over it */#itemcard .ic:not([data-element]),#itemcard .got{position:relative;z-index:1}${NAMES.map(n=>`#itemcard .ic[data-element=${n}]{--el:${INK[n]}}`).join('')}#itemcard .ic[data-element] .rank span:last-child{color:var(--el)}
${NAMES.filter(n=>LINE[n]).map(n=>`#itemcard .ic[data-element=${n}] .pic:before{background:color-mix(in srgb,${HAZE[n]} 50%,#0a0807)}#itemcard .ic[data-element=${n}] .cut{--tier:${LINE[n]}}#itemcard:is(.stack,.band,.wide,.line) .ic[data-element=${n}]:after{border-color:${LINE[n]}}`).join('')}
`;
export const POCKETS=`#inventory .at[data-element]{z-index:1}#inventory .at>.elfx{position:absolute;pointer-events:none;max-width:none}#inventory .at.barred>.elfx{opacity:.35}${NAMES.filter(n=>LINE[n]).map(n=>`#inventory .at[data-element=${n}]:before{border-color:${LINE[n]};box-shadow:0 0 2px #000,inset 0 0 2px #000}`).join('')}
`;

/* ==== WHAT IT LOOKS LIKE ==== lengths in --c of the card (its unit), the middle of the plate is 0. d: how far outside its edge, inside it is less than nothing. The iron is .023 wide, then a groove to .036, there runs the line of the rank */
/* the pearl of Fate is that of js/maw-fx.js (FATE) wherever it has one; these are the same values, for a page without it */let PEARL={hot:[2.5,2.42,2.62],body:[.42,.42,.47],deep:[.020,.021,.025],rose:[1.16,.68,.83],blue:[.64,.90,1.26]};
const COMMON=`#version 300 es
precision highp float;uniform vec2 H,M;uniform float R,U,T,A,G,Q,S;uniform int K;uniform vec4 N[8];uniform sampler2D Z;uniform vec3 PH,PB,PD,PR,PL;
/* what pearl leans to in the light: silver, here and there rose, here and there blue, and it wanders */vec3 lustre(vec2 p){float a=sin(p.x*8.-p.y*6.5+2.4*sin(p.y*4.6+p.x*3.1+S)+T*.34);return mix(vec3(1),a>0.?PR:PL,.46*smoothstep(.05,.9,abs(a)));}
float sd(vec2 p){vec2 q=abs(p)-H+R;return length(max(q,0.))+min(max(q.x,q.y),0.)-R;}
float keep(vec2 p){float k=1.;for(int i=0;i<8;i++){vec4 b=N[i];vec2 q=abs(p-b.xy)-b.zw;float e=length(max(q,0.))+min(max(q.x,q.y),0.);k*=smoothstep(.004,.05,e);}return k;}`;
const FRAG=COMMON+`out vec4 o;
float no(vec2 p){vec2 i=floor(p),f=fract(p);return texture(Z,(i+f*f*(3.-2.*f)+.5)/256.).x;}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*no(p);p=mat2(1.6,1.2,-1.2,1.6)*p+17.3;a*=.5;}return s/.9375;}
vec2 rnd(vec2 i){return texture(Z,(i+.5)/256.).yz;}
/* how far it is to the nearest border of the shards */float shard(vec2 p){vec2 n=floor(p),f=fract(p),mg=vec2(0),mr=vec2(0);float m=8.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j),r=g+rnd(n+g)-f;float q=dot(r,r);if(q<m){m=q;mr=r;mg=g;}}m=8.;for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec2 g=mg+vec2(i,j),r=g+rnd(n+g)-f;if(dot(mr-r,mr-r)>1e-5)m=min(m,dot(.5*(mr+r),normalize(r-mr)));}return m;}
vec4 C;void over(vec3 c,float a){a=clamp(a,0.,1.);C=vec4(c*a+C.rgb*(1.-a),a+C.a*(1.-a));}void light(vec3 c){c=max(c,0.);c=1.-exp(-c);float a=max(c.r,max(c.g,c.b));C=vec4(c+C.rgb*(1.-a*.55),a+C.a*(1.-a));C.rgb=min(C.rgb,vec3(C.a));}
/* once round the plate, 0 to 1, from the upper left with the clock */float way(vec2 p){vec2 e=abs(p)-H;float s=e.y>e.x?(p.y>0.?p.x+H.x:2.*H.x+2.*H.y+H.x-p.x):(p.x>0.?2.*H.x+H.y-p.y:4.*H.x+2.*H.y+p.y+H.y);return clamp(s/(4.*(H.x+H.y)),0.,1.);}
float ring(float a){return abs(fract(a+.5)-.5);}
const vec3 VIO=vec3(.235,.034,.50),HOT=vec3(.80,.17,1.15),PALE=vec3(1.3,.85,1.9);
/* Chaos: it burns behind the iron. Uneven, slow, and it breathes */void chaos(vec2 p,float d){
 float breath=.80+.20*sin(T*1.25)+.08*sin(T*.47+1.),slow=fbm(p*2.6+vec2(S,-T*.09)),heat=smoothstep(.40,.64,slow+.16*(fbm(p*9.+vec2(-T*.13,-T*.35))-.5)),h=(.16+heat)*breath*A;
 if(d>-.004){float side=clamp(.5+(p.y/H.y)*.5,0.,1.),top=smoothstep(-.03,.01,p.y-H.y)*(1.-smoothstep(H.x-.05,H.x+.01,abs(p.x))),e=max(d,0.);
  /* the fire behind it: low torn licks, in some places none, longest above */float len=(mix(.018,.036,side)+.070*top)*(.35+1.*heat);if(Q>.5)len*=1.1;float f=fbm(vec2(p.x*13.+S,p.y*9.-T*.75)+(fbm(p*7.-vec2(0.,T*.4))-.5)*2.6),lick=smoothstep(.12,.56,f+.10-e/len*.40)*exp(-e/len*.7);
  light(VIO*.85*exp(-e*17.)*(.22+heat)*breath*A);float edge=1.-.75*smoothstep(-.01,.03,min(abs(p.x)-H.x,abs(p.y)-H.y));light(edge*(VIO*2.3*lick+HOT*.75*lick*lick*smoothstep(.5,.75,f))*(.2+heat)*breath*A);
  /* smoke off the upper edge, and some down the sides: it leans, folds and tears */
  float y=(p.y-H.y+.012)/(Q>.5?.15:.34);if(y>0.&&y<1.){vec2 q=vec2(p.x*(7.6-2.6*y)+S+.25*y*sin(T*.3),p.y*5.0-T*.36);vec2 w=vec2(fbm(q+vec2(0.,T*.05)),fbm(q+vec2(5.2,1.3-T*.04)));float f=fbm(q*1.35+(w-.5)*3.6)+.10*(no(q*9.+w*6.)-.5),src=smoothstep(.34,.60,fbm(vec2(p.x*3.4+S,T*.06))),thin=.20+.34*y+.15*(1.-src),a=smoothstep(thin,thin+.26,f)*(1.-smoothstep(.40,1.,y))*smoothstep(0.,.10,y)*(1.-smoothstep(H.x-.12,H.x+.03+.05*y,abs(p.x)));
   float lit=exp(-y*3.2)*(.30+.9*heat)*breath,fold=smoothstep(.38,.66,f+.45*(w.x-.5));over(mix(vec3(.030,.017,.044),vec3(.175,.105,.245),fold)+vec3(.36,.085,.62)*lit*(.25+.75*fold*fold),a*.95*min(A,1.1));}
 }
 if(d<=.002){
  /* the groove between iron and plate glows from below, like coals */float coal=fbm(p*26.+vec2(S*2.,-T*.22)),g=exp(-pow((d+.0295)/.0060,2.));light((VIO*2.+HOT*1.3*smoothstep(.48,.74,coal))*g*h*(.25+1.2*coal));
  light(VIO*.8*exp(-abs(d+.034)*24.)*h);
  /* the iron is cracked: at the corners, elsewhere in places */vec2 w=p*17.+(vec2(fbm(p*12.),fbm(p*12.+31.))-.5)*1.7+S;float cor=length(max(H-abs(p),0.)),gate=max(smoothstep(.52,.61,fbm(p*5.2+S*3.)),smoothstep(.21,.05,cor)),rich=mix(-.062,-.092,smoothstep(.24,.08,cor)),in_=smoothstep(rich,-.022,d),wd=gate*in_*(.035+.070*no(p*30.+S));
  if(wd>.006){float e=shard(w),px=17./U;over(vec3(.010,.004,.016),(1.-smoothstep(wd*.9,wd+.10+px,e))*.94*gate*smoothstep(0.,.35,in_));float in2=1.-smoothstep(wd*.25,wd*.9+px,e),glow=no(p*22.+vec2(0.,-T*.3)),hot=in2*(.12+1.2*heat)*(.4+.9*glow)*breath*min(A,1.45);light(VIO*2.2*hot+HOT*1.5*hot*hot);light(PALE*.9*pow(max(hot-.62,0.),1.5));light(VIO*.7*exp(-e*6.)*gate*in_*h);}}
}
float hair(float x,float w){float px=.55/U;return 1.-smoothstep(max(w-px,0.),w+px,abs(x));}
/* Bless: lines of gold leaf let into the iron and worn by hands. A light goes slowly along them, as when somebody carries a candle past */void bless(vec2 p,float d){
 float s=way(p),worn=smoothstep(.30,.52,fbm(p*vec2(19.)+S)),leaf=.62+.75*(fbm(p*46.+S)-.5)+.25*(no(p*150.)-.5),still=.86+.14*sin(T*.55),a=ring(s-T/17.),b=ring(s-T/17.-.47),go=exp(-pow(a/.050,2.))+.62*exp(-pow(b/.034,2.)),near=exp(-a*13.)+.6*exp(-b*15.);
 vec2 q=abs(p)-H,riv=q+vec2(.0342,.0318);float rd=length(riv);
 if(d<=.001){float m=0.;/* two fine lines in the iron, broken by the rivets, a ring round each rivet */float out_=smoothstep(.022,.026,rd);m=max(m,hair(d+.0062,.00125)*out_*.8);m=max(m,hair(d+.0168,.0021)*out_);m=max(m,hair(rd-.0215,.0019));
  /* a corner mount: three leaves of gold on the plate that open from the rivet */vec2 c=-riv;float an=atan(c.y,c.x),rr=length(c);if(min(c.x,c.y)>-.02&&Q<.5){float pet=0.;for(int i=0;i<3;i++){float z=.785398+(float(i)-1.)*.50,len=i==1?.082:.060;vec2 u=vec2(cos(z),sin(z)),v=c-u*.030;float x=dot(v,u)/len,y=dot(v,vec2(-u.y,u.x)),wd=.0085*sin(3.14159*clamp(pow(clamp(x,0.,1.),.7),0.,1.));if(x>0.&&x<1.)pet=max(pet,max(hair(abs(y)-wd,.0010),hair(y,.0007)*.6*step(x,.7)));}m=max(m,pet*.85);}
  /* and a lozenge in the middle of each side */vec2 z=min(abs(p.x),abs(p.y))==abs(p.x)?vec2(p.x,abs(p.y)-H.y+.0118):vec2(p.y,abs(p.x)-H.x+.0118);if(Q<.5){float lz=abs(z.x)*.42+abs(z.y);m=max(m,1.-smoothstep(.0088,.0100+.5/U,lz));}
  vec3 gold=mix(vec3(.30,.185,.065),vec3(.80,.585,.27),clamp(leaf,0.,1.))*(.62+.30*still);float am=m*mix(.42,1.,worn);over(gold,am*.96);
  light(vec3(1.35,.93,.42)*m*(.35+.65*worn)*(go*2.3+near*.55)*A+vec3(1.6,1.35,.9)*m*pow(go,2.)*(.35+1.6*smoothstep(.45,.8,leaf))*A);
  /* its shine on the iron, and on the plate behind the line */light(vec3(.42,.265,.10)*exp(-abs(d+.0118)*62.)*(.12+1.5*near)*A);light(vec3(.40,.265,.115)*exp(-max(-d-.036,0.)*22.)*(.05+.62*near)*step(d,-.030)*A);
  /* a little warm light from above rests on the plate */float y=(H.y-p.y)/.42;if(Q<.5)light(vec3(.26,.175,.08)*exp(-y*y*2.4)*exp(-pow(p.x/(H.x*(.42+.35*y)),2.))*still*.62*A);
 }else light(vec3(.52,.34,.135)*(exp(-d*34.)*(.12+1.7*near)+exp(-d*11.)*(.030+.42*near))*still*A);
}

/* Fate: the plate is a dial. Sixty marks in the iron, and a light that goes from one to the next, once a second, and stands still between. The threads are lines of their own: THREADS */void fate(vec2 p,float d){
 float n=Q>.5?24.:60.,s=way(p),j=floor(T),f=fract(T),at=j+smoothstep(0.,.11,f)-.0,x=s*n,k=floor(x+.5),beh=mod(at-k+n*8.,n),hit=exp(-f*5.),e=(x-k)*4.*(H.x+H.y)/n,cold=.85+.15*sin(T*.4),sb=mod(at-x+n*1.5,n)-n*.5,tr=sb>0.?exp(-sb*.19):exp(sb*1.3);
 float bend=min(abs(abs(p.x)-H.x),abs(abs(p.y)-H.y)),cor=smoothstep(.052,.060,max(-(abs(p.x)-H.x),-(abs(p.y)-H.y)));
 vec3 lus=lustre(p),tea=PB*lus*(Q>.5?1.7:.95),ice=PH*mix(vec3(1),lus,.7)*.55;
 if(d<=.001){float big=mod(k,5.)<.5?1.:0.,mk=hair(e,.0009+.0005*big)*smoothstep(-.0205-.002*big,-.0190-.002*big,d)*(1.-smoothstep(-.0085+.004*big,-.0065+.004*big,d))*cor,lit=exp(-beh*.62)*step(beh,14.);
  over(PD,mk*.8);light(tea*mk*1.7*A+ice*mk*(lit*1.6+exp(-beh*3.)*hit*1.6)*A);
  /* let into the groove: a strip of mother-of-pearl in narrow splinters, a grain of its own in each */if(Q<.5){float st=hair(d+.0278,.0052),cut=.35+.65*smoothstep(0.,.10,shard(vec2(p.x+p.y,p.x-p.y)*vec2(16.)+S)),gr=.62+.75*(fbm(p*34.+S)-.5)+.30*(no(p*110.)-.5);vec3 lay=lustre(p*2.3+.35*vec2(no(p*9.),no(p*9.+7.)));over(PD,st*.9);over(clamp(vec3(.90,.875,.90)*lay*gr*(.84+.45*tr),0.,1.),st*cut*.95);}
  /* the line of the rank shines a little where the light has been */light(tea*exp(-abs(d+.0365)*150.)*(.36+1.35*tr)*A);light(tea*.55*exp(-abs(d+.030)*30.)*(.10+.80*tr)*cold*A);}
 else light(tea*(exp(-d*95.)*(.30+1.3*tr)+exp(-d*17.)*(.11+.34*tr))*cold*A);
 /* the light itself: small, hard, whitest as it lands */float w=ring((x-at)/n)*4.*(H.x+H.y),g=length(vec2(w,d+.0125));light(ice*(exp(-g*g*26000.)*(1.6+2.2*hit)+exp(-g*85.)*(.18+.45*hit))*A+tea*exp(-g*26.)*(.25+.55*hit)*A);
}
void main(){vec2 p=(gl_FragCoord.xy-M)/U;float d=sd(p);C=vec4(0);if(d>-.34){if(K==0)chaos(p,d);else if(K==1)bless(p,d);else fate(p,d);C*=keep(p);
 /* it is gone before its canvas ends */vec3 e=Q>.5?vec3(.095,.165,.075):vec3(.135,.355,.115);C*=(1.-smoothstep(e.x*.35,e.x,abs(p.x)-H.x))*(1.-smoothstep(e.y*.6,e.y,p.y-H.y))*(1.-smoothstep(e.z*.35,e.z,-p.y-H.y));}
 o=C*smoothstep(0.,1.,min(G,1.));}`;
/* what hangs in the air before the card: embers, dust of gold, motes that fall by the tick */const DOTS=COMMON+`uniform float VH;out vec3 c;out float s;float ha(float n){return fract(sin(n*127.1+S*3.7)*43758.5453);}
void main(){float i=float(gl_VertexID),a=ha(i),b=ha(i+40.),e=ha(i+80.);vec2 p=vec2(0);float r=.004;s=0.;c=vec3(0);
 if(K==0){float life=3.4+2.6*a,t=T/life+b,n=floor(t),f=fract(t);a=ha(i+n*7.);b=ha(i+n*13.+5.);e=ha(i+n*3.+9.);bool top=b<.62;p=top?vec2((a*2.-1.)*H.x,H.y-.01):vec2(a<.5?-H.x:H.x,(b-.62)/.38*2.*H.y-H.y);float up=(Q>.5?.13:.30)*(.5+.5*e);p+=vec2(.022*sin(f*7.+a*20.)*f+(top?.02:.02*sign(p.x)),up*f*(1.4-.4*f));r=.0052*(.5+.6*e)*(1.-.5*f);s=smoothstep(0.,.10,f)*pow(1.-f,1.3)*(.65+.35*sin(T*11.*(.6+e)+i))*step(.35,ha(i+n*17.));c=mix(vec3(.42,.08,.80),vec3(.95,.55,1.2),pow(1.-f,3.))*2.4;}
 else if(K==1){/* dust of gold: it sinks, sways, and is seen only as it turns to the light */float life=9.+7.*a,t=T/life+b,n=floor(t),f=fract(t);a=ha(i+n*7.);b=ha(i+n*13.+5.);e=ha(i+n*3.+9.);p=vec2((a*2.-1.)*(H.x+.09),mix(H.y+.16,-H.y*mix(-.2,1.,b),f));if(Q>.5)p=vec2((a*2.-1.)*H.x,mix(H.y+.05,-H.y,f));p.x+=.020*sin(T*(.35+.3*e)+a*30.)+.010*sin(T*.9+e*20.);float inside=step(sd(p),-.05);r=.0036*(.45+.9*e);s=smoothstep(0.,.14,f)*smoothstep(1.,.72,f)*(.22+.95*pow(.5+.5*sin(T*(.8+1.1*e)+i*2.4),5.))*mix(1.,.55,inside);c=vec3(1.5,1.0,.44);}
 else if(K==2){/* they hang; at every second tick some of them fall a step, and hang again */float n=floor(T),f=fract(T),w=8.+floor(a*9.),q=n+floor(b*w),m=mod(q,w),gen=floor(q/w);a=ha(i+gen*7.);e=ha(i+gen*3.+9.);float y0=H.y+.05-1.55*H.y*ha(i+gen*13.+5.),drop=(m+smoothstep(0.,.22,f)*step(.35,ha(q+i))-1.)*.050;bool l=a<.5;p=vec2(l?-H.x-.015-.09*e:H.x+.015+.09*e,y0-drop);if(ha(i+gen)<.3)p=vec2((e*2.-1.)*H.x,H.y+.02+.10*a-drop*.3);if(Q>.5)p=vec2((a*2.-1.)*(H.x+.04),H.y+.04-drop*1.3);r=.0030*(.6+.8*e);float u=(m+f)/w;s=smoothstep(0.,.08,u)*smoothstep(1.,.8,u)*(.55+.9*exp(-f*6.)*step(.35,ha(q+i)));c=PH*.40*lustre(p*3.+a);}
 gl_Position=vec4(p.x*U/M.x,(p.y*U+M.y)/VH*2.-1.,0,1);gl_PointSize=max(r*U*8.5,7.);s*=A*keep(p);}`;
const DOT=`#version 300 es
precision highp float;in vec3 c;in float s;uniform float G;out vec4 o;void main(){float r=length(gl_PointCoord-.5)*2.;float g=(exp(-r*r*28.)+.16*exp(-r*r*5.)*(1.-r))*s*min(G,1.);vec3 q=1.-exp(-max(c*g*1.8,0.));float a=max(q.r,max(q.g,q.b));if(r>1.)discard;o=vec4(q,a);}`;
const COUNT=[16,34,26];
/* the threads of Fate: spun taut across the corners and along the edges, and where they pull the iron has sprung in hairlines. Each draws itself, stays, goes, and draws itself again. at: where, n: across it, u: [side, how far along], w: [when, how bright, how long it stays away] */const LINEV=COMMON+`uniform float VH;layout(location=0)in vec4 at;layout(location=1)in vec2 u;layout(location=2)in vec3 w;out vec2 v;out vec4 k;out vec2 h;
void main(){vec2 p=at.xy*U+at.zw*u.x*3.;h=at.xy;v=u;float per=11.+w.z*9.,t=T-w.x*1.5,q=mod(t,per),g;/* the first time all of them, soon after one another */if(t<per)q=max(t-.0,0.);g=1.-pow(1.-clamp(q/.75,0.,1.),3.);float out_=smoothstep(per-1.1,per-.1,q);k=vec4(g,w.y*(1.-out_)*step(0.,t),exp(-q*2.2),fract(w.x*7.+w.z*3.));gl_Position=vec4(p.x/M.x,(p.y+M.y)/VH*2.-1.,0,1);}`,LINEF=COMMON+`in vec2 v;in vec4 k;in vec2 h;out vec4 o;void main(){if(v.y>k.x)discard;float x=v.x*3.,head=exp(-(k.x-v.y)*16.)*step(k.x,.999),n=floor(T),f=fract(T),run=exp(-pow((v.y-f*1.6)/.07,2.))*step(.72,fract(k.w*9.7+n*.381));float a=exp(-x*x*2.6)*.92+.13*exp(-abs(x)*1.1)*(1.-abs(v.x));vec3 l=lustre(h*1.6),c=(PB*l*1.75*(.80+k.z)+PH*mix(vec3(1),l,.5)*.46*(head*1.4+run*1.3+k.z*.35))*k.y*A*a*keep(h);c=1.-exp(-c*1.5);float m=max(c.r,max(c.g,c.b));o=vec4(c,m)*min(G,1.);}`;
function threads(W,Y){let z=11;const R=()=>(z=(z*16807)%2147483647)/2147483647,L=[],line=(P,when,much,away=R())=>{let len=0;const D=[0];for(let i=1;i<P.length;i++)D.push(len+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));for(let i=1;i<P.length;i++){const [a,b]=[P[i-1],P[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,n=[-(b[1]-a[1])/l,(b[0]-a[0])/l],V=(p,s,u)=>[p[0],p[1],n[0],n[1],s,u/len,when,much,away],A=[V(a,-1,D[i-1]),V(a,1,D[i-1]),V(b,-1,D[i]),V(b,1,D[i])];L.push(...A[0],...A[1],...A[2],...A[2],...A[1],...A[3])}};
 /* a corner: straight threads whose ends step along both edges, so that together they bend */const corner=(sx,sy,n,big)=>{for(let i=0;i<n;i++){const f=(i+.5)/n,a=.035+big*f,b=.035+big*(1-f)*1.12,o=.004+.012*R(),p=[sx*(W-a),sy*(Y+o)],q=[sx*(W+o),sy*(Y-b)];line(sx*sy>0?[p,q]:[q,p],.15+.55*f+.2*R(),.55+.35*R())}};corner(-1,1,7,.30);corner(1,-1,7,.27);corner(1,1,4,.13);corner(-1,-1,4,.12);
 /* along the edges, a little askew, past the corners */const over=.038;for(const [a,b,w] of [[[-W-over,Y+.012],[W+over*.6,Y-.020],0],[[W+.013,Y+over],[W-.019,-Y-over*.5],.25],[[W+over,-Y-.011],[-W-over*.5,-Y+.021],.5],[[-W-.012,-Y-over],[-W+.020,Y+over*.7],.75],[[-W-over*.4,Y-.027],[W+over,Y+.008],.6],[[W-.028,Y+over*.4],[W+.007,-Y-over],.85]])line([a,b],w*.8,.75);
 /* hairlines in the glass of it: from a place on the edge inward, each with a branch or two */for(const [x,y,dx,dy,len] of [[-W,Y*.38,1,-.35,.10],[W,Y*.12,-1,.4,.085],[W*.42,Y,-.3,-1,.075],[-W*.35,-Y,.45,1,.07],[W,-Y*.44,-1,-.25,.08],[-W,-Y*.52,1,.5,.075]]){const P=[[x-dx*.012,y-dy*.012]];let an=Math.atan2(dy,dx);const step=len/4;for(let i=0;i<4;i++){const l=P.at(-1),t=an+(R()-.5)*1.05;P.push([l[0]+Math.cos(t)*step,l[1]+Math.sin(t)*step]);if(i===1||i===2){const s=an+(R()<.5?-1:1)*(.7+.5*R()),b=P.at(-1),e=step*(1.1+R());line([b,[b[0]+Math.cos(s)*e*.6,b[1]+Math.sin(s)*e*.6],[b[0]+Math.cos(s+.3)*e,b[1]+Math.sin(s+.3)*e]],.9+.3*R(),.42)}}line(P,.75+.4*R(),.62)}
 return new Float32Array(L)}

/* ==== THE ENGINE ==== */
let GL=null,dead=false,frozen=null;const boxes=new Map(),cells=new Map(),calm=globalThis.matchMedia?.('(prefers-reduced-motion:reduce)');
/* the graphics card has let go of it: the plates stay, without it, until the page is loaded again */const lose=()=>{GL=null;dead=true;for(const c of all())c.cv.remove();boxes.clear();cells.clear()};
function engine(){if(GL||dead)return GL;import('./maw-fx.js').then(m=>{if(m.FATE)PEARL={...PEARL,...m.FATE}}).catch(()=>{});const cv=document.createElement('canvas'),g=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,stencil:false,powerPreference:'high-performance'});if(!g){dead=true;return null}
 cv.addEventListener('webglcontextlost',lose);
 const make=(v,f)=>{const p=g.createProgram();for(const [t,s] of [[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);g.attachShader(p,h);p.log=(p.log||'')+(g.getShaderInfoLog(h)||'')}g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error('card-element: '+p.log+g.getProgramInfoLog(p));const u={};for(let i=0;i<g.getProgramParameter(p,g.ACTIVE_UNIFORMS);i++){const n=g.getActiveUniform(p,i).name;u[n.replace('[0]','')]=g.getUniformLocation(p,n)}return{p,u}};
 try{const face=make(`#version 300 es
void main(){gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0,1);}`,FRAG),dots=make(DOTS,DOT),yarn=make(LINEV,LINEF);
 /* the same grain every time */let s=9;const N=new Uint8Array(256*256*4).map(()=>{s=(s*16807)%2147483647;return s>>8&255});g.bindTexture(g.TEXTURE_2D,g.createTexture());g.texImage2D(g.TEXTURE_2D,0,g.RGBA,256,256,0,g.RGBA,g.UNSIGNED_BYTE,N);for(const [k,v] of [[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,k,v);
 g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.bindVertexArray(g.createVertexArray());return GL={cv,g,face,dots,yarn,none:g.getParameter(g.VERTEX_ARRAY_BINDING)}}catch(e){console.warn(e.message);dead=true;return null}}
const all=()=>[...[...boxes.values()].flatMap(b=>b.cards),...cells.values()],PAD={card:[.14,.36,.12],cell:[.10,.17,.08]};/* sides, top, foot */
const fresh=()=>{const cv=document.createElement('canvas');cv.className='elfx';cv.setAttribute('aria-hidden','true');return{cv,x:cv.getContext('2d'),key:null,size:null,t0:0}};
// its canvas lies round the plate: where, and how fine
function fit(q,w,h,c,left,top,pad){const D=Math.min(2,globalThis.devicePixelRatio||1),k=[w,h,c.toFixed(1),D].join();if(k===q.size)return;q.size=k;q.c=c;const [a,b,e]=pad.map(v=>Math.ceil(v*c)),W=w+2*a,Y=h+b+e;q.a=a;q.b=b;q.e=e;q.w=w;q.h=h;q.D=D;q.cv.width=Math.round(W*D);q.cv.height=Math.round(Y*D);Object.assign(q.cv.style,{left:left-a+'px',top:top-b+'px',width:W+'px',height:Y+'px'})}
function draw(q,kind,t,power,age,cell,off,seed){const E=engine();if(!E)return;const {g,cv}=E,W=q.cv.width,Y=q.cv.height;if(cv.width<W||cv.height<Y){cv.width=Math.max(cv.width,W);cv.height=Math.max(cv.height,Y)}
 const U=q.c*q.D,H=[q.w/2/q.c,q.h/2/q.c],M=[W/2,(q.e+q.h/2)*q.D],N=new Float32Array(32).fill(0);for(let i=0;i<8;i++)N.set(off[i]||[99,99,0,0],i*4);
 g.viewport(0,0,W,Y);g.enable(g.SCISSOR_TEST);g.scissor(0,0,W,Y);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);
 for(const P of kind===2&&!cell?[E.face,E.yarn,E.dots]:[E.face,E.dots]){const u=P.u;g.useProgram(P.p);g.uniform2fv(u.H,H);g.uniform2fv(u.M,M);for(const [n,v] of [['R',cell?.075:.032],['U',U],['T',t],['A',power],['G',age],['Q',cell?1:0],['S',seed],['VH',Y]])if(u[n])g.uniform1f(u[n],v);g.uniform1i(u.K,kind);if(kind===2)for(const [n,v] of [['PH','hot'],['PB','body'],['PD','deep'],['PR','rose'],['PL','blue']])if(u[n])g.uniform3fv(u[n],PEARL[v]);g.uniform4fv(u.N,N);if(P===E.face)g.drawArrays(g.TRIANGLES,0,3);else if(P===E.yarn){spin(E,q,H);g.drawArrays(g.TRIANGLES,0,q.yarn.n);g.bindVertexArray(E.none)}else g.drawArrays(g.POINTS,0,cell?6:COUNT[kind])}
 q.x.globalCompositeOperation='copy';q.x.drawImage(cv,0,cv.height-Y,W,Y,0,0,W,Y);FX.cost.drawn++;FX.cost.pixels+=W*Y}
// the threads of one plate, spun anew when it changes its size
function spin({g},q,H){if(q.yarn?.size!==q.size){if(q.yarn){g.deleteBuffer(q.yarn.b);g.deleteVertexArray(q.yarn.v)}const L=threads(...H),b=g.createBuffer(),v=g.createVertexArray();g.bindVertexArray(v);g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,L,g.STATIC_DRAW);for(const [i,n,at] of [[0,4,0],[1,2,4],[2,3,6]]){g.enableVertexAttribArray(i);g.vertexAttribPointer(i,n,g.FLOAT,false,36,at*4)}q.yarn={size:q.size,b,v,n:L.length/9}}g.bindVertexArray(q.yarn.v)}
// what it must not touch, in the measure of this plate
function offs(q,r,k,L){const mx=r.left+r.width/2,my=r.top+r.height/2,c=q.c*k,near=.4*c,O=[];for(const b of L)if(b.right>r.left-near&&b.left<r.right+near&&b.bottom>r.top-near&&b.top<r.bottom+near)O.push([((b.left+b.right)/2-mx)/c,-((b.top+b.bottom)/2-my)/c,b.width/2/c,b.height/2/c]);return O}

let going=false,last=0,turn=0,offAt=-1,offL=[];
const go=()=>{if(!going&&!dead){going=true;requestAnimationFrame(loop)}};
function loop(now){going=false;const still=calm?.matches;if(now-last<29&&!still){go();return}last=now;turn++;let more=false;
 if(now-offAt>250){offAt=now;offL=[...document.querySelectorAll(OFF)].map(e=>e.getBoundingClientRect()).filter(r=>r.width&&r.height)}
 for(const [box,b] of boxes){if(!box.isConnected||!box.classList.contains('on')){boxes.delete(box);b.shut=now;continue}
  const P=box.querySelectorAll('.ic[data-element]');more||=P.length>0;P.forEach((ic,i)=>{const q=b.cards[i]??=fresh(),kind=NAMES.indexOf(ic.dataset.element);if(q.cv.parentNode!==ic)ic.prepend(q.cv);
   const w=ic.offsetWidth,h=ic.offsetHeight;if(!w||!h)return;const way=[w,h,box.className,box.style.getPropertyValue('--c')].join();if(way!==q.way){q.way=way;const s=getComputedStyle(ic);fit(q,w,h,parseFloat(s.borderTopLeftRadius)/.032||100,0,0,PAD.card)}
   const key=ic.dataset.element+ic.querySelector('.name')?.textContent;if(key!==q.key){q.key=key;q.t0=now;q.done=false}if(still&&q.done===way)return;q.done=way;
   const got=box.id==='lootcard',his=ic.matches('.small,.row'),t=frozen??(now-q.t0)/1000,rise=still?1:Math.min(1,t/.3),wake=still?0:got?1.15*Math.exp(-(((t-.95)/.75)**2)):.75*Math.exp(-t/.75),r=ic.getBoundingClientRect();
   draw(q,kind,still?6:t+(kind===2?0:4),(got?1.22:his?.72:1)+wake,rise,false,offs(q,r,r.width/w,offL),kind*3.1+1.7)})}
 for(const [el,q] of cells){if(!el.isConnected){cells.delete(el);continue}const box=q.box,on=box.classList.contains('on')||box.classList.contains('peek');if(!on)continue;more=true;if(turn%2&&q.drawn)continue;if(q.cv.parentNode!==el)el.prepend(q.cv);const s=el.offsetWidth,h=el.offsetHeight,w=q.unit;if(!s||!w)continue;fit(q,s-2*Math.round(w*.04),h-2*Math.round(w*.04),w*2,Math.round(w*.04),Math.round(w*.04),PAD.cell);const t=frozen??now/1000%4096;if(still&&q.drawn===q.size)continue;q.drawn=q.size;draw(q,q.kind,still?6:t+q.seed*7,.72,1,true,[],q.seed)}
 if(more&&!still)go()}
export function awake(box){if(typeof document==='undefined'||dead)return;let b=boxes.get(box);if(!b){b=box.elfx??={cards:[]};if(!box.classList.contains('on'))for(const q of b.cards)q.key=null;boxes.set(box,b)}go()}
export function pockets(L,box){const unit=parseFloat(box.style.getPropertyValue('--c'))||48;L.forEach(([el,m],i)=>{const e=elementOf(m);if(!e){if(el.dataset.element){delete el.dataset.element;cells.get(el)?.cv.remove();cells.delete(el)}return}if(el.dataset.element!==e)el.dataset.element=e;let q=cells.get(el);if(!q)cells.set(el,q=fresh());q.box=box;q.unit=unit;q.kind=NAMES.indexOf(e);q.seed=1+(i*2.37)%9;q.drawn=null});go()}
const FX={preview:null,cost:{drawn:0,pixels:0},at(t){frozen=t;last=0;for(const c of all())c.done=false;go()},get running(){return going},drop(){GL?.g.getExtension('WEBGL_lose_context')?.loseContext();lose()},
 /* what one large card costs: [ms of the processor, ms until all of them are drawn] */bench(n,N=100){const q=fresh(),E=engine();if(!E)return null;fit(q,410,700,513,0,0,PAD.card);const px=new Uint8Array(4),run=()=>{const a=performance.now();for(let i=0;i<N;i++)draw(q,NAMES.indexOf(n),4+i*.03,1.2,1,false,[],2);const b=performance.now();E.g.readPixels(0,0,1,1,E.g.RGBA,E.g.UNSIGNED_BYTE,px);return[(b-a)/N,(performance.now()-a)/N].map(v=>+v.toFixed(3))};run();return run()}};
if(typeof document!=='undefined'){globalThis.CARDFX=FX;const w=new URLSearchParams(location.search).get('element');FX.preview=NAMES.find(n=>n.toLowerCase()===w?.toLowerCase())||null}
