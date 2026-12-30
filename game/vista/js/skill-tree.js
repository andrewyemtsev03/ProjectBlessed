// The skill tree: L opens and closes it, Escape closes it. The fight stands still behind it. One start at the foot, three branches that open like a fan: Bless, Chaos, Fate.
// Loaded by gpu-fight.html before everything else, so that it hears the keys first: while it is open none of them reaches the fight. It fetches its pictures when the fight is ready, and draws only while it is open.
//   window.TREE     open() close() on    has: the numbers of the nodes he has (0, the start, always)   points: how many he may still take   take(i) back(i) reach(i)   look: the view {x,y,z}, y down, z pixels of the window for one of the tree
//                   goal(x,y,z): goes there   whole() home()   at(i): where a node is in the window
//   ?tree=1         open as soon as it can be
// How it relates to the others: the old game's tree (game/js/tree.js, glass.js, passives.js) is another one with six regions in rings, drawn by three.js, and belongs to that game alone. js/weapons-skills.js is the relic on F, no tree. Nothing of either is used here.
// NOTHING HERE CHANGES THE FIGHT YET. The gifts are words (GIFTS, KEYS), and the cards say so. sums() adds up what he has, for whoever wires it.
// Where things stand: js/skill-tree-layout.js. How they look: SKIN, below, and nowhere else. Its pictures: assets/ui/tree/ (tools/vista/ui/tree.mjs). The test: tools/vista/ui/tree-test.mjs
import {CSS as CARDS,line,sized} from './item-cards.js';

/* for now: so many to play with */export const POINTS=120;
const KEY='vista-bag',FIELD='tree'/* in the record of the bag (inventory-fight.js: write), which keeps what it does not know */;
export const BRANCH=['Bless','Chaos','Fate'],KIND=['start','small','cross','notable','key'];
/* what a node gives: [words, unit, how much a small one gives, a crossing, a notable]. All of it is there to be replaced */
export const GIFTS=[[['Bless damage','%',3,4,12],['Healing','%',2,3,10],['Armour','%',3,4,14],['Bless reach','%',2,3,9],['Life','',5,8,25],['Movement speed','%',1,1,4]],
 [['Chaos damage','%',3,4,12],['Critical chance','%',1,2,5],['Burning damage','%',4,5,16],['Attack speed','%',1,2,6],['Life','',5,8,25],['Movement speed','%',1,1,4]],
 [['Fate damage','%',3,4,12],['Dodge distance','%',2,3,8],['Relic recovery','%',2,3,9],['Slowing power','%',3,4,12],['Life','',5,8,25],['Movement speed','%',1,1,4]]];
/* the keystones, from the start outwards; the number is that of the picture */
export const KEYS=[[['Black Cathedral',0],['The Lifted Veil',1],['Angel of the Gate',2],['Cup of Embers',3],['The Crowned Dead',4],['Iron Prayer',5],['The Ninth Bell',6],['Lion of the Threshold',7],['The Pierced Heart',8]],
 [['Eclipse of Skulls',0],['The Horned Judge',1],['Mother of Coils',2],['Heart in Thorns',3],['The Open Whorl',4],['The Unmade Face',5],['Crown That Bleeds',6],['Hand Out of the Fire',7],['Two Ravens, One Skull',8]],
 [['The Moonlit Shade',0],['The Three Who Spin',1],['Raven at the Stone',2],['The Last Hour',3],['Tree Without Leaves',4],['Gate of Mist',5],['The Turning Wheel',6],['The Pale Watcher',7],['The Cut Thread',8]]];
const NAMES=[['Chalice Oath,Deep Cup,Cup Unspilled','Open Hand,Seeing Palm,Hand of Mercy','Even Scales,Weighed Soul,Just Measure','Winged Steel,Seraph Edge,Drawn Vow','Old Crown,Worthy Brow,Crown of Ash','Long Vigil,Bent Knee,Night Office','Hard Noon,First Light,Unsetting Sun','Low Bell,Called Home,Bronze Tongue','Saint Key,Locked Door,Gate Warden','Dry Laurel,Quiet Victory,Wreath of Bone','Cross and Shield,Held Line,Oaken Faith','Grey Dove,Sent Forth,White Feather','Last Oil,Lamp in the Rain,Kept Flame','Closed Book,Written Law,Red Clasp','Eight Points,Guiding Star,Cold Heaven','Joined Hands,Plain Prayer,Steady Breath'],
 ['Slow Venom,Shed Skin,Coiled Will','Loud Heart,Black Pulse,Raw Heart','Worn Thorns,King of Nothing,Barbed Brow','Slit Eye,Unblinking,What Looks Back','Low Fire,Hungry Flame,Pyre Born','Bare Skull,Grin,Empty House','Red Cup,Spilled Oath,Bitter Wine','Three Cuts,Open Wound,Rake','Eight Legs,Patient Web,Brood','Broken Blade,Shard,Bad Steel','Horned Mask,Borrowed Face,Carnival','Night Wing,Cellar Air,Leather Wing','Old Fang,Deep Bite,Tooth and Root','Torn Link,Slipped Chain,No Master','One Drop,Blood Price,Thick Blood','Third Arm,Spin,Unquiet'],
 ['Fine Sand,Borrowed Hour,Slow Glass','Carrion Sense,Black Beak,Crow Road','Thin Moon,Pale Horn,Tide Call','Bare Boughs,Winter Root,Hollow Wood','Undertow,Drowned Step,Cold Eddy','Fallen Arch,Old Road,Nobody\u2019s Gate','Still Ice,Clear Shard,Frozen Light','Spun Fate,Wheel of Days,Flax and Iron','True North,Lost Bearing,Four Winds','Silver Needle,Fine Stitch,Mended Hour','Night Watcher,Silent Wing,Round Eye','Light Step,Drifting,Grey Quill','Loaded Bones,Second Throw,Even Odds','Wept Salt,Closed Lid,Foreseen','Dust Wing,Drawn to Light,Death\u2019s Moth','Tied Hands,Sailor\u2019s Luck,Tight Knot']].map(b=>b.map(s=>s.split(',')));

/* ==== THE SKIN ==== "Iron constellation" (first looks, not yet chosen by the owner). All of the looks: the pictures, the colours, how thick the roads are and of what pieces a node is built.
   Another skin: other pictures under the same names or other names here, and other pieces in node(). Colours are red, green, blue from 0 to 1.
   node(kind, branch, picture)   the pieces from the back to the front: [name in the atlas, how large: its inside (sprites.js) in parts of the node's radius, what it is made of, dy: how far it hangs down in radii]
        made of: 0 metal, 1 a picture (grey until it is near, in full colour when it is taken), 2 a stud (turns to embers), 3 hollow ground, 4 the glass of the start (always burns) */
const HERE=new URL('../assets/ui/',import.meta.url);
export const SKIN={name:'iron',atlas:'./assets/ui/tree/atlas.webp',ground:'./assets/ui/tree/ground.webp',hem:'./assets/ui/tree/hem.webp',
 ink:['#cda458','#c2435f','#5fa9a2'],tint:[[.37,.25,.095],[.33,.035,.095],[.05,.205,.195]],second:[[.21,.135,.06],[.155,.04,.19],[.03,.105,.14]],stone:[.115,.098,.09],
 metal:[.62,.50,.335],road:{main:5.2,plain:3.5},ember:[1,.37,.075],hot:[1,.76,.40],hemHigh:62,
 node:(k,b,p)=>k==='start'?[['start',1,4]]:k==='key'?[['bowl',1.04,3],[`key${b}${p}`,1,1],['frameKey',.985,0]]:k==='notable'?[['bowl',1.03,3],[`icon${b}${p}`,.68,1],['frameNotable',.98,0]]:[['stud',1,2]]};

/* how large a node is: the farther out, the larger, so that it goes on */
const SIZE=[64,13.5,16.5,47,116];export const grown=r=>1+.8*Math.min(1,r/5300),size=(k,r)=>SIZE[k]*(k?grown(r):1);
const CSS=CARDS.replaceAll('#itemcard','#treecard')+`
#skilltree{position:fixed;inset:0;z-index:30;background:#060505;opacity:0;visibility:hidden;transition:opacity .22s ease-in,visibility 0s .22s;font-family:Grenze,Georgia,serif;font-weight:500;color:#d9ccad;user-select:none;-webkit-user-select:none;text-shadow:0 1px 2px #000,0 0 6px #000;cursor:grab}#skilltree.on{opacity:1;visibility:visible;transition:opacity .3s ease-out}#skilltree.drag{cursor:grabbing}#skilltree.point{cursor:pointer}
#skilltree canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none}
#skilltree .has{position:absolute;left:clamp(10px,1.6vw,34px);top:clamp(10px,2.4vh,30px);padding:.35em 1.7em .5em;font-size:clamp(17px,2.2vh,30px);line-height:1.1;white-space:nowrap;border-image:url(${new URL('belt/plate.webp',HERE).href}) 46 fill/14px;pointer-events:none}#skilltree .has b{color:#f0c883;font-weight:500;font-size:1.2em;margin-left:.25em}#skilltree .has.no b{color:#d0684c}
#skilltree .says{position:absolute;left:0;right:0;bottom:clamp(8px,1.7vh,22px);text-align:center;font-size:clamp(14px,1.75vh,22px);line-height:1.3;color:#a99c80;pointer-events:none;text-wrap:balance;padding:0 12px}#skilltree .says b{color:#dccda8;font-weight:500}
#skilltree .branch{position:absolute;left:0;top:0;font-variant-caps:all-small-caps;font-size:clamp(26px,5vh,64px);line-height:1;letter-spacing:.14em;white-space:nowrap;pointer-events:none;opacity:0;will-change:transform;text-shadow:0 2px 3px #000,0 0 18px #000,0 0 40px #000}
#treecard{z-index:31}#treecard .rank{letter-spacing:.03em}#treecard .ic{--pic:.42}#treecard .gift{display:block;text-align:center;font-size:1.22em;line-height:1.25;color:#ecdfc2}#treecard .more{text-align:center}#treecard .soft{display:block;margin-top:.35em}
body.tree .bare #treecard{display:block!important}
@media(prefers-reduced-motion:reduce){#skilltree{transition:none!important}}`;

/* ---- what the graphics card is told. Everything of the tree is in one picture, drawn from few long lists: the ground, the border, the roads, the nodes, the light on them, the sparks, the dark over all ---- */
const HEAD=`#version 300 es
precision highp float;precision highp sampler2D;
uniform vec4 uV;/* the middle of the view, and pixels to the half of the window */uniform float uZ,uT,uDpr,uFar;/* 1: the whole tree is in sight */uniform sampler2D uAt,uGr,uNo,uSt,uLi,uHe;uniform vec3 uEm,uHot;uniform vec3 uTint[3],uSec[3];
const float REACH=5300.;
vec4 clip(vec2 p){return vec4((p-uV.xy)*uV.zw*vec2(1,-1),0,1);}
float no(vec2 p){return texture(uNo,p).r;}
float fbm(vec2 p){return no(p)*.53+no(p*2.13+.31)*.29+no(p*4.31+.77)*.18;}
vec4 state(int i){vec4 s=texelFetch(uSt,ivec2(i&63,i>>6),0);s.a=max(s.a,uFar*.62);return s;}
/* how near what he has is: 0 far, 1 there */float near(vec2 p){return texture(uLi,vec2(p.x/11000.+.5,-p.y/5700.+.03)).r;}
/* the far end goes into the dark */float gone(vec2 p){float r=length(p),a=atan(p.x,-p.y);return 1.-smoothstep(REACH*.86,REACH*1.05,r+(fbm(p/2600.+uT*.004)-.5)*900.+sin(a*7.)*60.);}
vec3 branch(vec2 p){float r=length(p),a=atan(p.x,-p.y),w=sin(r/610.)*.037+(fbm(p/1500.)-.5)*.17,s=.045+30./(r+60.);float l=smoothstep(-s,s,a+.305+w),f=smoothstep(-s,s,a-.305+w);return vec3(1.-l,l*(1.-f),f);}
`;
const BACK=[`layout(location=0)in vec2 q;out vec2 w;void main(){w=q/uV.zw*vec2(1,-1)+uV.xy;gl_Position=vec4(q,0,1);}`,`in vec2 w;out vec4 o;
void main(){float r=length(w),a=atan(w.x,-w.y);
 vec3 t=texture(uGr,w/1130.).rgb,t2=texture(uGr,(mat2(.8,.6,-.6,.8)*w+311.)/2870.).rgb;float g=(t.r+t.g+t.b)/.32,h=(t2.r+t2.g+t2.b)/.32;float relief=clamp(g*.62+h*.38,.25,2.2);
 float n=fbm(w/1900.),m=fbm(w/760.+vec2(uT*.0035,uT*.006)),s=fbm(w/1250.+vec2(m*.35,uT*.009));
 vec3 b=branch(w);float mix2=smoothstep(.34,.72,n);
 vec3 c=b.x*mix(uTint[0],uSec[0],mix2)+b.y*mix(uTint[1],uSec[1],mix2)+b.z*mix(uTint[2],uSec[2],mix2);
 float half_=.935+.055*r/REACH+(n-.5)*.07,edge=smoothstep(.0,.075+36./(r+40.),half_-abs(a)),up=smoothstep(-40.,30.,r);
 float l=near(w);
 /* smoke of its own colour lies over the leather */float smoke=pow(smoothstep(.26,.92,s*.8+no(w/390.+vec2(m*.2,0))*.2),1.9)*1.5;
 vec3 stone=${`vec3(${SKIN.stone})`}*relief;vec3 inside=stone*.62+c*(relief*.36+smoke*.85)*(.62+.42*max(l,uFar));
 /* where three grounds meet there is a seam of shadow */float seam=1.-max(b.x,max(b.y,b.z));inside*=1.-seam*.75;
 vec3 v=mix(stone*(.36+.5*pow(fbm(w/900.+vec2(-uT*.004,uT*.002)),2.)),inside,edge*up);
 /* warm light on the ground from what burns there */v+=uEm*relief*pow(l,3.)*.055*edge;
 float f=gone(w);vec3 dark=vec3(.014,.012,.013)+vec3(.05,.045,.048)*pow(fbm(w/2100.-uT*.004),3.);v=mix(dark,v,f);o=vec4(v,1);}`];
/* a ribbon along a road. n: across it, -1 to 1. m: how far along, from 0 to 1 */
const roadV=`layout(location=0)in vec4 p;layout(location=1)in vec4 e;uniform float uWide,uDrop,uLeast;out vec2 w;out vec2 k;out float al;flat out vec4 st;out vec2 dir;out float wide;
void main(){st=state(int(e.x+.5));float h=max(e.z*uWide,uLeast*uDpr/uZ);al=clamp(e.z*uZ/(1.1*uDpr),.35,1.);wide=h;w=p.xy+p.zw*e.y*h+vec2(uDrop*.5,uDrop)*e.z;k=vec2(e.y,e.w);dir=p.zw;gl_Position=clip(w);}`,
 lit=`float t=uT-st.g,on=st.r>1.5?1.:0.,m=st.b>.5?1.-k.y:k.y,run=clamp(t/.42,0.,1.);float fire=on*smoothstep(0.,.06,run*1.08-m),head=on*exp(-pow((m-run*1.08)/.07,2.))*(1.-smoothstep(.36,.62,t));`,
 roadF=`in vec2 w;in vec2 k;in float al;flat in vec4 st;in vec2 dir;in float wide;out vec4 o;uniform vec3 uMetal;
void main(){${lit}float n=k.x,z=sqrt(max(0.,1.-n*n));vec3 N=vec3(dir*n,z);float g=clamp(pow(texture(uGr,w/170.).r*8.,1.7),.25,2.4),l=max(0.,dot(N,normalize(vec3(-.5,-.72,.62)))),s=pow(l,9.);
 /* a flat bar with two bevelled lips */float lip=smoothstep(.34,.5,abs(n))*smoothstep(.86,.7,abs(n));vec3 c=uMetal*(.10+.50*l*g)*mix(.72,1.35,lip)+vec3(1,.86,.62)*s*.30*g*lip;float nr=st.a,d=mix(.50,1.05,nr);c*=d;
 /* taken: molten between two dark lips */float core=exp(-n*n*9.),flow=.82+.36*no(w/170.-vec2(uT*.05,uT*.03));vec3 hot=mix(uEm*.95,uHot*1.18,core)*flow;c=mix(c,mix(c*.6,hot,smoothstep(.95,.45,abs(n))),fire);c+=uHot*head*1.6;
 /* it can be gone: a dull glow in the iron */if(st.r>.5&&st.r<1.5)c+=uEm*(.10+.07*sin(uT*2.2-m*3.))*(1.-m*.6);
 float e=smoothstep(1.,.80,abs(n));c*=mix(.18,1.,smoothstep(1.,.62,abs(n)));float a=e*al*gone(w);o=vec4(c*a,a);}`,
 roadShade=`in vec2 w;in vec2 k;in float al;flat in vec4 st;in vec2 dir;in float wide;out vec4 o;uniform vec3 uMetal;void main(){float a=pow(1.-k.x*k.x,1.5)*.62*al*gone(w);o=vec4(0,0,0,a);}`,
 roadGlow=`in vec2 w;in vec2 k;in float al;flat in vec4 st;in vec2 dir;in float wide;out vec4 o;uniform vec3 uMetal;void main(){if(st.r<1.5)discard;${lit}float n=abs(k.x),f=pow(1.-n,2.6)*(.80+.3*no(w/300.+uT*.03));o=vec4((uEm*fire*.23+uHot*head*1.4)*f*gone(w),0);}`;
const HEMV=`layout(location=0)in vec4 p;layout(location=1)in vec4 e;uniform float uWide,uDrop;out vec2 w;out vec2 k;void main(){w=p.xy+p.zw*e.y*e.z*uWide+vec2(uDrop*.5,uDrop);k=vec2(e.w,e.y);gl_Position=clip(w);}`,
 HEMF=`in vec2 w;in vec2 k;out vec4 o;uniform float uDark;void main(){vec4 c=texture(uHe,vec2(k.x,k.y*.5+.5));c.rgb*=.62+.55*near(w);float a=gone(w);o=uDark>.5?vec4(0,0,0,c.a*.6*a):c*a;}`;
/* a piece of a node */
const NODEV=`layout(location=0)in vec2 q;layout(location=1)in vec4 a;/* where, half its side, what of */layout(location=2)in vec4 uv;layout(location=3)in vec3 b;/* which node, its radius, its branch */uniform float uDrop;out vec2 t,w,d;flat out float what,id,br;flat out vec4 st;
void main(){st=state(int(b.x+.5));float r=b.y,k=max(1.,2.1*uDpr/(uZ*r)),y=uT-st.g,beat=st.r>1.5?1.+.34*exp(-y*6.)*smoothstep(.0,.05,y):1.;k*=(1.+.07*st.b)*beat;d=q*a.z/r;w=a.xy+q*a.z*k+vec2(uDrop*.4,uDrop)*r;t=(uv.xy+q*uv.z)/vec2(${'${W}'},${'${H}'});what=a.w;id=b.x;br=b.z;gl_Position=clip(w);}`;
const NODEF=`in vec2 t,w,d;flat in float what,id,br;flat in vec4 st;out vec4 o;uniform float uDark;
void main(){vec4 c=texture(uAt,t,-.35);float g=gone(w);if(uDark>.5){float a=smoothstep(1.32,.72,length(d))*.75*g;if(what>2.5&&what<3.5||what>1.5&&what<2.5||what>3.5)o=vec4(0,0,0,a);else o=vec4(0);return;}if(c.a<.004)discard;
 float y=uT-st.g,on=st.r>1.5?smoothstep(0.,.12,y):0.,can=st.r>.5&&st.r<1.5?1.:0.,l=st.a,h=st.b,R=length(d),pulse=.5+.5*sin(uT*2.4+id);vec3 v=c.rgb;float fl=.90+.10*sin(uT*5.+id*3.)*sin(uT*3.1+id);
 if(what<.5){v*=mix(.60,1.12,l)+can*.22+h*.35;/* a taken frame is lit by what burns in it */v=mix(v,v*vec3(1.75,1.12,.66)+uEm*c.a*.03,on);float rim=exp(-abs(R-1.02)*11.),lum=dot(v,vec3(.4,.45,.15));v+=mix(uEm,uHot,.25)*rim*(lum*2.1+.05*c.a)*(on*fl+can*(.34+.42*pulse)+h*.2);}
 else if(what<1.5){float m=dot(v,vec3(.35,.5,.15));float s=clamp(.30+.55*l+can*.25+on*.3+h*.25,0.,1.12);v=mix(vec3(m)*vec3(1.02,.98,.94),v,s)*(mix(.50,.98,l)+can*.18+on*.42+h*.28);v+=uEm*on*c.a*.05*fl;}
 else if(what<2.5){v*=mix(.62,1.15,l)+can*.25+h*.6;float in_=smoothstep(.86,.60,R),core=exp(-R*R*5.);vec3 e=mix(uEm*1.05,uHot*1.6,core)*fl;v=mix(v,e*c.a,on*in_);v=mix(v,v*vec3(1.6,1.05,.6),on*(1.-in_));v*=mix(vec3(1),vec3(1.05,.88,.68),can);v+=mix(uEm,uHot,.3)*c.a*can*(exp(-R*R*16.)*(.10+.26*pulse)+exp(-abs(R-.86)*18.)*(.30+.45*pulse));}
 else if(what<3.5){v*=.85;v+=uEm*on*.075*pow(R,3.)*c.a+uEm*can*.03*c.a;}
 else{/* the start: coals under cracked glass */float in_=smoothstep(1.02,.86,R),cr=dot(c.rgb,vec3(.4)),n=fbm(w/260.+vec2(0,uT*.02)),core=exp(-R*R*3.1);vec3 e=mix(uEm*.42,uHot*1.4,core*core*(.45+.8*n))*(.25+.85*n*n*1.7+core*.55)+uHot*smoothstep(.12,.30,cr)*.55*in_*(.4+core);v=mix(v*vec3(1.5,1.1,.75)+uEm*c.a*exp(-abs(R-1.05)*5.)*.42,e*fl*c.a,in_*.93);v*=1.+h*.15;}
 o=vec4(v,c.a)*g;}`;
/* light that lies over a node: always round one that burns, and the blow when it is taken */
const LIGHTV=`layout(location=0)in vec2 q;layout(location=1)in vec4 a;/* where, radius, number */out vec2 d;flat out vec4 st;flat out float big;out vec2 w;void main(){st=state(int(a.w+.5));float y=uT-st.g,burst=st.r>1.5&&y<1.1?1.:0.,s=st.r>1.5?mix(3.4,mix(9.,6.,step(40.,a.z)),burst):st.r>.5?2.3:0.;s=max(s,step(.01,st.b)*2.4);big=s;d=q*s;w=a.xy+q*s*max(a.z,2.5*uDpr/uZ);gl_Position=clip(w);}`,
 LIGHTF=`in vec2 d,w;flat in vec4 st;flat in float big;out vec4 o;void main(){float R=length(d),y=uT-st.g,on=st.r>1.5?1.:0.,can=st.r>.5&&st.r<1.5?1.:0.,cut=smoothstep(big,big*.55,R);
 vec3 c=uEm*on*(.19*exp(-max(R-.8,0.)*2.4))*smoothstep(0.,.2,y)+uEm*can*.17*exp(-max(R-.9,0.)*3.)*(.6+.4*sin(uT*2.4))+uHot*st.b*.10*exp(-max(R-.9,0.)*2.6);
 if(on>.5&&y>=0.&&y<1.1){float f=exp(-y*7.),r=1.+y*9.*exp(-y*.9);c+=uHot*f*1.5*exp(-R*R*.42);/* a ring of heat that runs over the leather and breaks up in it */float rag=no(w/230.)*1.1+no(w/61.)*.7+texture(uGr,w/300.).r*3.2-.55,at=(R-r+(no(w/140.)-.5)*.5)/(.13+y*.42);c+=mix(uHot,uEm,min(1.,y*3.2))*exp(-at*at)*(1.-smoothstep(.10,.72,y))*.62*clamp(rag,.0,1.5);}
 o=vec4(c*cut*gone(w),0);}`;
/* sparks: struck off as a smith does it, and a few that rise from the start for ever */
const SPARKV=`layout(location=0)in vec2 q;layout(location=1)in vec4 a;/* where, when, how large its node is */layout(location=2)in vec4 r;out vec2 d;flat out vec3 c;void main(){float y=uT-a.z,life=.45+r.w*r.w*1.5;if(a.w<0.){/* embers of the start */y=mod(uT*.22+r.x*7.,1.)*4.;life=4.;}float k=y/life;if(y<0.||k>1.||a.z<-90.&&a.w>=0.){gl_Position=vec4(2,2,2,1);return;}
 vec2 v;vec2 p;if(a.w<0.){p=a.xy+vec2((r.y-.5)*90.+sin(y*1.7+r.z*6.)*14.*y,-20.-y*(34.+r.w*46.));v=vec2(0,-1);}else{float an=r.x*6.2832,sp=(3.+r.y*13.)*(9.+a.w*.55);v=vec2(cos(an),sin(an))*sp;float dr=(1.-exp(-y*3.2))/3.2;p=a.xy+v*dr*(.35+r.z)+vec2(0,y*y*85.-y*42.);v=v*exp(-y*3.2)+vec2(0,y*170.-42.);}
 float s=(a.w<0.?1.5:1.7+r.w*1.6)*max(1.,.8*uDpr/uZ)*(1.-k*.6);vec2 f=normalize(v+1e-4),l=f*s*(1.+min(6.,length(v)*.018)),n=vec2(-f.y,f.x)*s;d=q;c=mix(uHot*1.5,uEm*1.2,min(1.,k*1.6))*(1.-k)*(a.w<0.?smoothstep(0.,.12,k)*.8:1.);gl_Position=clip(p+l*q.x+n*q.y);}`,
 SPARKF=`in vec2 d;flat in vec3 c;out vec4 o;void main(){float a=max(0.,1.-dot(d,d));o=vec4(c*a*a,0);}`;
/* what lies over everything: smoke at the foot and in the corners, and the end of the world */
const OVERF=`in vec2 w;out vec4 o;void main(){vec2 s=(w-uV.xy)*uV.zw;float r=length(w),a=abs(atan(w.x,-w.y)),n=fbm(w/1500.+vec2(uT*.006,-uT*.004)),f=1.-gone(w);
 float low=smoothstep(.98,1.5,a+(n-.5)*.7)*smoothstep(80.,420.,r),v=smoothstep(.62,1.55,length(s*vec2(.86,.95)));float d=max(f*.55,v*.72);vec3 c=vec3(.085,.077,.078)*pow(n,1.7)*low*1.5;float al=max(d,low*n*.75);o=vec4(c*(1.-v*.6),al);}`;

const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),smooth=x=>x*x*(3-2*x),img=async u=>{const i=new Image();i.src=u;await i.decode();return i},esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;');
class Tree{
 constructor(F,A,S){this.F=F;this.A=A;this.S=S;this.on=false;this.has=new Set([0]);this.look={x:0,y:-430,z:1};this.to={...this.look};this.hover=-1;this.t=0;this.dirty=true;this.ready=null;this.times=[]}
 get points(){return POINTS-(this.has.size-1)}
 /* ---- the tree itself ---- */
 async load(){return this.ready??=(async()=>{const [L,Q]=await Promise.all([import('./skill-tree-layout.js'),import('../assets/ui/tree/sprites.js')]);
   this.n=L.NODES.map(([k,b,x,y,g,p],i)=>{const r=Math.hypot(x,y);return{i,k,b,x,y:-y,r,g,p,s:size(k,r)}});this.e=L.ROADS.map(([a,b,q,m],i)=>({i,a,b,q,main:!!m}));this.next=this.n.map(()=>[]);for(const e of this.e){this.next[e.a].push([e.b,e]);this.next[e.b].push([e.a,e])}
   const seen={};for(const n of this.n)if(n.k===3){const k=n.b+'/'+n.p;n.nth=seen[k]=(seen[k]??-1)+1}this.Q=Q;this.recall();this.dress();const [a,g,h]=await Promise.all([SKIN.atlas,SKIN.ground,SKIN.hem].map(n=>img(new URL('../'+n,import.meta.url).href)));this.calm=matchMedia('(prefers-reduced-motion:reduce)').matches;this.build(a,g,h)})()}
 reach(i){return!this.has.has(i)&&this.next[i].some(([j])=>this.has.has(j))}
 take(i){if(!this.reach(i)||this.points<1)return false;const t=this.t,from=this.next[i].filter(([j])=>this.has.has(j));this.has.add(i);const d=from.length?.30:0;this.lit[i]=t+d;for(const [,e] of from){e.t=t;e.back=e.b!==i}this.sparks(this.n[i],t+d);this.kick=t+d;this.hit=this.n[i].s;this.bang(this.n[i],d);this.mark();this.keep();return true}
 /* gives one back, if nothing hangs on it alone */
 back(i){if(i===0||!this.has.has(i))return false;const rest=new Set(this.has);rest.delete(i);const seen=new Set([0]),q=[0];while(q.length)for(const [j] of this.next[q.pop()])if(rest.has(j)&&!seen.has(j)){seen.add(j);q.push(j)}if(seen.size!==rest.size)return false;this.has=rest;this.mark();this.keep();this.play('clank',{r:.62,g:.25});return true}
 gift(n){if(n.k===4)return null;const [w,u,...v]=GIFTS[n.b][n.g];return{w,u,v:v[n.k===3?2:n.k===2?1:0]}}
 /* all he has, added up: {'Bless damage': 12, ..} */sums(){const q={};for(const i of this.has){const n=this.n[i];if(!n.k)continue;if(n.k===4){const d=BRANCH[n.b]+' damage';q[d]=(q[d]||0)+30;q.Life=(q.Life||0)+40;continue}const g=this.gift(n);q[g.w]=(q[g.w]||0)+g.v}return q}
 /* ---- kept with the bag ---- */
 record(){try{const q=this.A?this.A.bag&&JSON.parse(localStorage.getItem(KEY)||'null')?.[FIELD]:JSON.parse(localStorage.getItem('vista-tree-alone')||'null');return Array.isArray(q)?q:[]}catch{return[]}}
 recall(){if(new URLSearchParams(location.search).get('bag')==='0')return;const want=new Set(this.record().filter(i=>Number.isInteger(i)&&i>0&&i<this.n.length)),q=[0];/* only what hangs together, and no more than there are points */this.has=new Set([0]);while(q.length)for(const [j] of this.next[q.shift()])if(want.has(j)&&!this.has.has(j)&&this.points>0){this.has.add(j);q.push(j)}}
 keep(){const q=[...this.has].filter(i=>i);if(!this.A)localStorage.setItem('vista-tree-alone',JSON.stringify(q));else this.kept=!!this.A.bag?.write({[FIELD]:q})}

 /* ---- open and closed ---- */
 get may(){const F=this.F;return F?F.ready&&F.rig.mode==='game'&&!F.fallen:!!window.TREE_ALONE}
 async open(){if(this.on||this.opening||!this.may)return false;this.opening=true;try{await this.load()}catch(e){console.error('skill-tree:',e);return false}finally{this.opening=false}if(!this.may)return false;this.on=true;this.mark(true);
  const F=this.F,V=window.VISTA;this.S?.close();if(F){this.was=F.paused;F.paused=true;F.rig.keys?.clear()}if(V&&!this.still){this.held=true;this.hold()}document.body.classList.add('tree');this.box.classList.add('on');this.fit();const h=this.home(true);this.look={x:h.x,y:h.y-60,z:h.z*1.16};this.vel=[0,0];this.last=performance.now();this.times.length=0;requestAnimationFrame(t=>this.loop(t));return true}
 close(){if(!this.on)return;this.on=false;this.point(-1);this.drag=null;this.box.classList.remove('on','drag','point');document.body.classList.remove('tree');if(this.F)this.F.paused=this.was;if(this.held){this.held=false;this.run()}}
 /* the fight is not drawn while nobody sees it. If somebody else holds it still already (the tests), it stays so */
 mind(){const V=window.VISTA;if(!V)return;const h=V.hold,r=V.run;this.hold=()=>h.call(V);this.run=()=>r.call(V);V.hold=()=>{this.still=true;this.held=false;h.call(V)};V.run=()=>{this.still=false;if(!this.on)r.call(V);else this.held=true}}

 /* ---- the view ---- */
 fit(){const d=Math.min(2,devicePixelRatio||1),w=innerWidth,h=innerHeight;this.w=w;this.h=h;this.d=d;if(this.c.width!==Math.round(w*d)||this.c.height!==Math.round(h*d)){this.c.width=Math.round(w*d);this.c.height=Math.round(h*d)}this.least=Math.min(w/9900,h/5950);this.most=Math.max(1.7,h/1080*2)}
 goal(x,y,z=this.to.z,now=false){z=cl(z,this.least,this.most);const mx=5000,X=this.w/2/z,Y=this.h/2/z;this.to={x:cl(x,-mx+Math.min(X,mx),mx-Math.min(X,mx)),y:cl(y,-5700+Math.min(Y,2950),330-Math.min(Y,3000)),z};if(now)this.look={...this.to};return this.to}
 /* as the owner drew it: the start at the foot, in the middle */home(){const z=cl(Math.min(this.h/1080,this.w/1500),.45,this.most);return this.goal(0,-(.875-.5)*this.h/z,z)}
 whole(){return this.goal(0,-2700,this.least)}
 zoom(k,x=this.w/2,y=this.h/2){const q=this.to,z=cl(q.z*k,this.least,this.most),dx=x-this.w/2,dy=y-this.h/2;this.goal(q.x+dx/q.z-dx/z,q.y+dy/q.z-dy/z,z)}
 at(i){const n=this.n[i],q=this.look;return[(n.x-q.x)*q.z+this.w/2,(n.y-q.y)*q.z+this.h/2,n.s*q.z]}
 under(x,y){const q=this.look,X=(x-this.w/2)/q.z+q.x,Y=(y-this.h/2)/q.z+q.y;let best=-1,m=1e9;for(const n of this.n){const d=Math.hypot(n.x-X,n.y-Y)-Math.max(n.s*1.08,11/q.z);if(d<0&&d<m){m=d;best=n.i}}return best}

 /* ---- the elements: one canvas, and few words ---- */
 dress(){const s=document.createElement('style');s.textContent=CSS;document.head.append(s);const b=this.box=document.createElement('div');b.id='skilltree';b.setAttribute('role','dialog');b.setAttribute('aria-label','Skill tree');b.innerHTML=`<canvas></canvas>${BRANCH.map((n,i)=>`<div class="branch" style="color:${SKIN.ink[i]}">${n}</div>`).join('')}<div class="has" role="status"></div><div class="says"><b>Drag</b> to move, <b>wheel</b> to go nearer, <b>click</b> to take, <b>right click</b> to give back. <b>Space</b> the whole tree, <b>Home</b> the start, <b>L</b> closes</div>`;document.body.append(b);
  this.c=b.querySelector('canvas');this.words=b.querySelector('.has');this.labels=[...b.querySelectorAll('.branch')];this.card=document.createElement('div');this.card.id='treecard';document.body.append(this.card);
  const c=this.c,stop=e=>e.stopPropagation();for(const k of ['mousedown','click','dblclick','mousemove'])b.addEventListener(k,stop);b.addEventListener('contextmenu',e=>e.preventDefault());
  c.addEventListener('pointerdown',e=>{stop(e);if(e.button===0||e.button===1){e.preventDefault();c.setPointerCapture(e.pointerId);this.drag={x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,b:e.button,far:false,hit:this.under(e.clientX,e.clientY)};this.vel=[0,0]}else if(e.button===2){const i=this.under(e.clientX,e.clientY);if(i>=0&&!this.back(i)&&this.has.has(i))this.no(i?'Others hang on this one':'The start stays');this.point(i,true)}});
  c.addEventListener('pointermove',e=>{const g=this.drag;this.mx=e.clientX;this.my=e.clientY;if(!g)return this.point(this.under(e.clientX,e.clientY));const dx=e.clientX-g.x,dy=e.clientY-g.y;if(!g.far&&Math.hypot(e.clientX-g.sx,e.clientY-g.sy)<5)return;if(!g.far){g.far=true;this.point(-1);b.classList.add('drag')}g.x=e.clientX;g.y=e.clientY;const z=this.look.z,now=performance.now();this.goal(this.to.x-dx/z,this.to.y-dy/z,this.to.z);this.look.x=this.to.x;this.look.y=this.to.y;const dt=Math.max(8,now-(g.t||now-16));g.t=now;this.vel=[this.vel[0]*.6-dx/z/dt*400,this.vel[1]*.6-dy/z/dt*400]});
  const up=e=>{const g=this.drag;if(!g)return;this.drag=null;b.classList.remove('drag');if(g.far){if(performance.now()-(g.t||0)>70)this.vel=[0,0];return}if(e.type==='pointerup'&&g.b===0&&g.hit>=0)this.click(g.hit)};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);c.addEventListener('pointerleave',()=>{if(!this.drag)this.point(-1)});
  c.addEventListener('wheel',e=>{e.preventDefault();stop(e);this.vel=[0,0];this.zoom(Math.exp(-cl(e.deltaY*(e.deltaMode?33:1),-260,260)*.0016),e.clientX,e.clientY)},{passive:false});addEventListener('resize',()=>{if(this.on){this.fit();this.goal(this.to.x,this.to.y,this.to.z)}})}
 click(i){if(this.has.has(i))return;if(!this.reach(i))this.no('No path leads here yet');else if(!this.take(i))this.no('No points left');this.point(i,true)}
 no(s){this.why=s;clearTimeout(this.whyT);this.whyT=setTimeout(()=>{this.why='';this.point(this.hover,true)},1600);this.play('clank',{r:.5,g:.16})}
 /* the card of what the mouse is on */
 point(i,again=false){if(i===this.hover&&!again)return;const old=this.hover;this.hover=i;this.dirty=true;this.box.classList.toggle('point',i>0&&this.reach(i)&&this.points>0);const b=this.card;if(i<0){b.classList.remove('on');return}if(old!==i)this.why='';const n=this.n[i],own=this.has.has(i),can=this.reach(i),ink=SKIN.ink[n.b],g=n.k?this.gift(n):null,kind=['','Small','Crossing','Notable','Keystone'][n.k],key=n.k===4&&KEYS[n.b][n.g],name=!n.k?'The Ember':key?key[0]:n.k===3?NAMES[n.b][n.p][n.nth%3]:g.w,
   what=!n.k?'<p class="says">Every path begins here</p>':key?`<span class="gift">+30% ${BRANCH[n.b]} damage</span><span class="gift">+40 Life</span>`:`<span class="gift">+${g.v}${g.u} ${esc(g.w)}</span>`,
   say=this.why?`<div class="warn"><p class="not">${this.why}</p></div>`:'',note=n.k?`<span class="soft">${own?'Taken. ':can?this.points>0?'Click to take. ':'':'Not reached yet. '}No effect in the fight yet</span>`:'',tier=n.k?ink:'#e0a050';
  b.innerHTML=`<div class="ic" style="--tier:${tier};--rim:${line(tier,1.9).replaceAll('"',"'")}"><div class="name"><span>${esc(name)}</span></div><div class="words"><div class="rank">${n.k?`<span class="tier">${kind}</span> <span>${BRANCH[n.b]}</span>`:'<span class="tier">Start</span>'}</div><div class="more" style="border:0">${what}${note}</div>${say}</div></div>`;
  sized(b,cl(this.h*.33,265,470));b.classList.add('on');this.place()}
 place(){if(this.hover<0)return;const b=this.card,[x,y,r]=this.at(this.hover),w=b.offsetWidth,h=b.offsetHeight,m=14+r*(this.n[this.hover].k>2||!this.hover?1.5:1);let X=x+m+w<this.w-8?x+m:x-m-w,Y=cl(y-h/2,64,this.h-h-46);if(X<8){X=cl(x-w/2,8,this.w-w-8);Y=y-r-14-h>60?y-r-14-h:y+r+14}b.style.transform=`translate(${Math.round(X)}px,${Math.round(Y)}px)`}

 /* ---- what stands in the lists ---- */
 mark(first=false){this.dirty=true;const L=this.lit??=new Float32Array(this.n.length).fill(-99);if(first)L.fill(-99);
  if(first)for(const e of this.e){e.t=-99;e.back=false}this.glow();const n=this.points;this.words.innerHTML=`Points<b>${n}</b>`;this.words.classList.toggle('no',n<1)}
 /* how far everything is from what he has: a small picture of the whole, light where he is */
 glow(){const W=220,H=114,a=this.light??=new Uint8Array(W*H),own=[...this.has].map(i=>this.n[i]);for(let j=0;j<H;j++)for(let i=0;i<W;i++){const x=((i+.5)/W-.5)*11000,y=-((j+.5)/H-.03)*5700;let m=1e9;for(const n of own){const d=(n.x-x)**2+(n.y-y)**2;if(d<m)m=d}m=Math.sqrt(m);a[j*W+i]=255*(.93*Math.exp(-((m/760)**2))+.07*Math.exp(-m/2200))}this.lightNew=true}
 near(n){let m=1e9;for(const i of this.has){const q=this.n[i],d=(n.x-q.x)**2+(n.y-q.y)**2;if(d<m)m=d}return .93*Math.exp(-m/760**2)+.07*Math.exp(-Math.sqrt(m)/2200)}
 table(){const T=this.state??=new Float32Array(64*64*4),N=this.n.length;for(const n of this.n){const o=n.i*4;T[o]=this.has.has(n.i)?2:this.reach(n.i)&&this.points>0?1:0;T[o+1]=this.lit[n.i];T[o+2]=this.warm?.[n.i]||0;T[o+3]=this.near(n)}
  for(const e of this.e){const o=(N+e.i)*4,a=this.has.has(e.a),b=this.has.has(e.b);T[o]=a&&b?2:(a||b)&&this.points>0?1:0;T[o+1]=e.t;T[o+2]=a&&b?(e.back?1:0):b?1:0;T[o+3]=(T[e.a*4+3]+T[e.b*4+3])/2}}

 /* ---- the picture ---- */
 build(at,gr,he){const g=this.g=this.c.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'high-performance'});if(!g)throw Error('no WebGL 2');const [W,H]=this.Q.SIDE,S=this.Q.SPRITES;
  this.c.addEventListener('webglcontextlost',e=>{e.preventDefault();this.close();this.ready=null;this.box.remove();this.card.remove()});
  const names=['uV','uZ','uT','uDpr','uFar','uAt','uGr','uNo','uSt','uLi','uHe','uEm','uHot','uTint','uSec','uWide','uDrop','uLeast','uMetal','uDark'],prog=(v,f)=>{const p=g.createProgram();for(const [t,s] of [[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const q=g.createShader(t);g.shaderSource(q,HEAD+s);g.compileShader(q);if(!g.getShaderParameter(q,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(q));g.attachShader(p,q)}g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));g.useProgram(p);const u={};for(const n of names)u[n]=g.getUniformLocation(p,n);['uAt','uGr','uNo','uSt','uLi','uHe'].forEach((n,i)=>g.uniform1i(u[n],i));g.uniform3fv(u.uEm,SKIN.ember);g.uniform3fv(u.uHot,SKIN.hot);g.uniform3fv(u.uTint,SKIN.tint.flat());g.uniform3fv(u.uSec,SKIN.second.flat());g.uniform3fv(u.uMetal,SKIN.metal);return{p,u}};
  const nodeV=NODEV.replace('${W}',W+'.').replace('${H}',H+'.');this.P={back:prog(BACK[0],BACK[1]),road:prog(roadV,roadF),shade:prog(roadV,roadShade),glow:prog(roadV,roadGlow),hem:prog(HEMV,HEMF),node:prog(nodeV,NODEF),light:prog(LIGHTV,LIGHTF),spark:prog(SPARKV,SPARKF),over:prog(BACK[0],OVERF)};
  const tex=(i,o={})=>{const t=g.createTexture();g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t);const q=(k,v)=>g.texParameteri(g.TEXTURE_2D,k,v);q(g.TEXTURE_MIN_FILTER,o.min??g.LINEAR_MIPMAP_LINEAR);q(g.TEXTURE_MAG_FILTER,o.mag??g.LINEAR);q(g.TEXTURE_WRAP_S,o.s??g.REPEAT);q(g.TEXTURE_WRAP_T,o.t??g.REPEAT);return t};
  g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);const E=g.CLAMP_TO_EDGE,pic=(i,p,o)=>{tex(i,o);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,p);g.generateMipmap(g.TEXTURE_2D);const x=g.getExtension('EXT_texture_filter_anisotropic');if(x)g.texParameterf(g.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,4)};pic(0,at,{s:E,t:E});pic(1,gr);pic(5,he,{t:E});g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);g.pixelStorei(g.UNPACK_ALIGNMENT,1);
  /* noise that repeats, always the same */{const n=256,a=new Uint8Array(n*n);let s=5;const R=()=>(s=Math.imul(s^s>>>15,2246822519)+0x6D2B79F5|0,((s^s>>>13)>>>0)/4294967296),F=new Float32Array(n*n);for(const [c,k] of [[8,.5],[16,.27],[32,.15],[64,.08]]){const L=Array.from({length:c*c},R);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n*c,v=y/n*c,i=u|0,j=v|0,f=smooth(u-i),h=smooth(v-j),q=(a,b)=>L[(b%c)*c+a%c];F[y*n+x]+=k*((q(i,j)*(1-f)+q(i+1,j)*f)*(1-h)+(q(i,j+1)*(1-f)+q(i+1,j+1)*f)*h)}}let lo=1,hi=0;for(const v of F){lo=Math.min(lo,v);hi=Math.max(hi,v)}F.forEach((v,i)=>a[i]=255*(v-lo)/(hi-lo));tex(2);g.texImage2D(g.TEXTURE_2D,0,g.R8,n,n,0,g.RED,g.UNSIGNED_BYTE,a);g.generateMipmap(g.TEXTURE_2D)}
  this.T={state:tex(3,{min:g.NEAREST,mag:g.NEAREST,s:E,t:E}),light:tex(4,{min:g.LINEAR,s:E,t:E})};
  const list=(parts)=>{const v=g.createVertexArray();g.bindVertexArray(v);for(const {a,at,each=0,use=g.STATIC_DRAW} of parts){const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,a,use);const sum=at.reduce((s,q)=>s+q[1],0);let o=0;for(const [i,n] of at){g.enableVertexAttribArray(i);g.vertexAttribPointer(i,n,g.FLOAT,false,sum*4,o*4);if(each)g.vertexAttribDivisor(i,each);o+=n}v.b=b}g.bindVertexArray(null);return v},quad={a:new Float32Array([-1,-1,1,-1,-1,1,1,1]),at:[[0,2]]};
  /* roads: a ribbon of ten pieces each */const N=this.n.length,rib=[],index=[],strip=(L,put)=>{const o=rib.length/8;L.forEach((q,i)=>{const a=L[Math.max(0,i-1)],b=L[Math.min(L.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l,ny=(b[0]-a[0])/l;for(const s of [-1,1])rib.push(q[0],q[1],nx,ny,...put(s,i/(L.length-1)));if(i)index.push(o+i*2-2,o+i*2-1,o+i*2,o+i*2-1,o+i*2+1,o+i*2)})};
  for(const e of this.e){const a=this.n[e.a],b=this.n[e.b],x=b.x-a.x,y=b.y-a.y,/* y points down here: the bend turns round */cx=(a.x+b.x)/2+y*e.q*2,cy=(a.y+b.y)/2-x*e.q*2,w=(e.main?SKIN.road.main:SKIN.road.plain)*grown((a.r+b.r)/2);strip(Array.from({length:11},(_,i)=>{const t=i/10,u=1-t;return[u*u*a.x+2*u*t*cx+t*t*b.x,u*u*a.y+2*u*t*cy+t*t*b.y]}),(s,t)=>[N+e.i,s,w,t])}
  this.roads=list([{a:new Float32Array(rib),at:[[0,4],[1,4]]}]);const ib=(v,L)=>{g.bindVertexArray(v);const b=g.createBuffer();g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,b);g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint32Array(L),g.STATIC_DRAW);g.bindVertexArray(null);v.n=L.length};ib(this.roads,index);
  /* the border of the fan, both sides */rib.length=index.length=0;for(const s of [-1,1]){let u=0;const L=[];for(let r=70;r<5600;r+=45){const a=s*(.945+.055*r/5300+.02*Math.sin(r/610+s*1.9)+.014*Math.sin(r/233)+34/(r+30));L.push([Math.sin(a)*r,-Math.cos(a)*r])}const m=L.length;strip(L,(k,t)=>[0,s>0?k:-k,SKIN.hemHigh*(.55+.8*t),t*m*45/720])}this.hem=list([{a:new Float32Array(rib),at:[[0,4],[1,4]]}]);ib(this.hem,index);
  /* nodes: from the back to the front */const q=[],l=[];for(const n of [...this.n].sort((a,b)=>(b.k===0)-(a.k===0)||a.k-b.k)){const pic=n.k===4?KEYS[n.b][n.g][1]:n.p;for(const [name,k,what,dy=0] of SKIN.node(KIND[n.k],n.b,pic)){const p=S[name];if(!p)throw Error('skill-tree: no piece '+name);q.push(n.x,n.y+dy*n.s,n.s*k*p[2]/p[3],what,p[0],p[1],p[2],0,n.i,n.s,n.b)}l.push(n.x,n.y,n.s,n.i)}
  this.nodes=list([quad,{a:new Float32Array(q),at:[[1,4],[2,4],[3,3]],each:1}]);this.nodes.n=q.length/11;this.lights=list([quad,{a:new Float32Array(l),at:[[1,4]],each:1}]);
  this.full=list([quad]);this.sp=new Float32Array(900*8);for(let i=0;i<900;i++){this.sp.set([0,0,-99,0,Math.random(),Math.random(),Math.random(),Math.random()],i*8);if(i<26)this.sp[i*8+3]=-1}this.spAt=26;this.spark=list([quad,{a:this.sp,at:[[1,4],[2,4]],each:1,use:g.DYNAMIC_DRAW}]);g.disable(g.DEPTH_TEST);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA)}
 sparks(n,t){const c=[34,34,44,90,210][n.k];for(let i=0;i<c;i++){const o=this.spAt*8;this.sp.set([n.x,n.y,t,n.s,Math.random(),Math.random(),Math.random(),Math.random()],o);if(++this.spAt>=900)this.spAt=26}this.spNew=true}
 draw(){const g=this.g,q=this.look,W=this.c.width,H=this.c.height,z=q.z*this.d,k=this.shake||[0,0],far=smooth(cl((.5-q.z/(this.h/1080))/.28)),V=[q.x+k[0]/q.z,q.y+k[1]/q.z,2*z/W,2*z/H];g.viewport(0,0,W,H);
  /* what the mouse is on warms up and cools down */const w=this.warm??=new Float32Array(this.n.length);for(let i=0;i<w.length;i++){const to=i===this.hover?1:0;if(w[i]!==to){w[i]+=(to-w[i])*.28;if(Math.abs(w[i]-to)<.01)w[i]=to;this.dirty=true}}
  if(this.dirty){this.dirty=false;this.table();g.activeTexture(g.TEXTURE3);g.bindTexture(g.TEXTURE_2D,this.T.state);g.texImage2D(g.TEXTURE_2D,0,g.RGBA32F,64,64,0,g.RGBA,g.FLOAT,this.state)}
  if(this.lightNew){this.lightNew=false;g.activeTexture(g.TEXTURE4);g.bindTexture(g.TEXTURE_2D,this.T.light);g.texImage2D(g.TEXTURE_2D,0,g.R8,220,114,0,g.RED,g.UNSIGNED_BYTE,this.light)}
  if(this.spNew){this.spNew=false;g.bindBuffer(g.ARRAY_BUFFER,this.spark.b);g.bufferSubData(g.ARRAY_BUFFER,0,this.sp)}
  const use=(p,o={})=>{g.useProgram(p.p);const u=p.u;g.uniform4fv(u.uV,V);g.uniform1f(u.uZ,z);g.uniform1f(u.uT,this.t);g.uniform1f(u.uDpr,this.d);g.uniform1f(u.uFar,far);for(const n in o)g.uniform1f(u[n],o[n])},idx=v=>{g.bindVertexArray(v);g.drawElements(g.TRIANGLES,v.n,g.UNSIGNED_INT,0)},inst=(v,n)=>{g.bindVertexArray(v);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,n)},all=()=>{g.bindVertexArray(this.full);g.drawArrays(g.TRIANGLE_STRIP,0,4)},P=this.P;
  use(P.back);all();use(P.hem,{uWide:1.2,uDrop:12,uDark:1});idx(this.hem);use(P.hem,{uWide:1,uDrop:0,uDark:0});idx(this.hem);
  use(P.shade,{uWide:2.6,uDrop:1.5,uLeast:0});idx(this.roads);use(P.node,{uDrop:.13,uDark:1});inst(this.nodes,this.nodes.n);use(P.road,{uWide:1,uDrop:0,uLeast:.62});idx(this.roads);use(P.glow,{uWide:7.5,uDrop:0,uLeast:4});idx(this.roads);
  use(P.node,{uDrop:0,uDark:0});inst(this.nodes,this.nodes.n);use(P.light);inst(this.lights,this.n.length);use(P.over);all();use(P.spark);inst(this.spark,900);g.bindVertexArray(null)}
 /* one step: the view follows, the tree burns */
 step(dt){this.t+=dt;const q=this.look,o=this.to,v=this.vel;if(!this.drag&&(Math.abs(v[0])+Math.abs(v[1])>4)){this.goal(o.x+v[0]*dt,o.y+v[1]*dt,o.z);q.x=o.x;q.y=o.y;const f=Math.exp(-dt*4.6);v[0]*=f;v[1]*=f}
  /* nearer and farther about the point that stays under the mouse: the place goes with the inverse of the size */const k=1-Math.exp(-dt*9.5),z=q.z*Math.pow(o.z/q.z,k),p=Math.abs(o.z-q.z)>1e-5*o.z?(1/q.z-1/z)/(1/q.z-1/o.z):k;q.x+=(o.x-q.x)*p;q.y+=(o.y-q.y)*p;q.z=Math.abs(o.z-z)<1e-5*o.z?o.z:z;
  /* the blow of a strong one goes through the iron */const y=this.t-(this.kick??-9);this.shake=y>=0&&y<.4&&this.hit>30&&!this.calm?[Math.sin(y*71)*Math.exp(-y*11)*this.hit*.075,Math.cos(y*63)*Math.exp(-y*11)*this.hit*.075]:null;
  this.draw();if(this.hover>=0)this.place();if(this.mx!==undefined&&!this.drag&&(q.z!==o.z||Math.abs(q.x-o.x)>.5)&&this.box.matches(':hover'))this.point(this.under(this.mx,this.my));
  const far=cl((.36-q.z/(this.h/1080))/.12);this.labels.forEach((e,i)=>{e.style.opacity=(far*.88).toFixed(2);if(far){const a=[-.62,0,.62][i],r=[2550,3050,2550][i];e.style.transform=`translate(${((Math.sin(a)*r-q.x)*q.z+this.w/2).toFixed(1)}px,${((-Math.cos(a)*r-q.y)*q.z+this.h/2).toFixed(1)}px) translate(-50%,-50%)`}})}
 loop(now){if(!this.on)return;requestAnimationFrame(t=>this.loop(t));const dt=Math.max(0,(now-this.last)/1000);this.last=now;if(this.frozen)return;this.times.push(dt*1000);if(this.times.length>600)this.times.shift();if(this.F&&!this.F.paused)this.F.paused=true;this.step(Math.min(.05,dt))}

 /* ---- sounds: iron, embers, glass. Never a note ---- */
 play(name,{r=1,g=1,wait=0,low=0}={}){const e=window.VISTA?.ear,c=e?.s?.context;if(!c||e.off||c.state!=='running')return;const go=b=>{const s=c.createBufferSource(),v=c.createGain();s.buffer=b;s.playbackRate.value=r*(.96+Math.random()*.08);v.gain.value=g;let o=s;if(low){const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=low;f.Q.value=.3;s.connect(f);o=f}o.connect(v).connect(e.s.out||c.destination);s.start(c.currentTime+wait)},B=this.buf??={},n={clank:['fight/clank',5,'wav'],fall:['fight/fall',3,'wav'],flare:['fire_flare_0',6,'mp3',1],pop:['fire_pop_0',9,'mp3',1]}[name],u=n[0]+((Math.random()*n[1]|0)+(n[3]||0))+'.'+n[2];(B[u]??=fetch(new URL('../snd/'+u,import.meta.url)).then(q=>q.arrayBuffer()).then(b=>c.decodeAudioData(b))).then(go,()=>{delete B[u]})}
 bang(n,d){const k=n.k;this.play('pop',{g:.5,r:.9});this.play('clank',{g:k===4?.55:k===3?.42:.26,r:k===4?.42:k===3?.55:.74,low:k===4?1500:2600,wait:d});this.play('pop',{g:.55,r:.8,wait:d+.03});if(k>2)this.play('flare',{g:k===4?.95:.55,r:k===4?.72:.92,wait:d});if(k===4)this.play('fall',{g:.9,r:.5,wait:d})}

 keys(){addEventListener('keydown',e=>{const c=e.code;if(e.ctrlKey||e.metaKey||e.altKey){return}if(!this.on){if(c==='KeyL'&&!e.repeat){e.stopImmediatePropagation();this.open()}return}/* everything else is for the tree now */e.stopImmediatePropagation();if(/^F\d/.test(c))return;e.preventDefault();if(c==='KeyL'||c==='Escape'){if(!e.repeat)this.close();return}this.vel=[0,0];const z=this.to.z,s=this.h*.16/z,m={ArrowLeft:[-s,0],KeyA:[-s,0],ArrowRight:[s,0],KeyD:[s,0],ArrowUp:[0,-s],KeyW:[0,-s],ArrowDown:[0,s],KeyS:[0,s]}[c];if(m)this.goal(this.to.x+m[0],this.to.y+m[1],z);else if(c==='Space'){if(!e.repeat)this.to.z<this.least*1.3?this.home():this.whole()}else if(c==='Home')this.home();else if(c==='Equal'||c==='NumpadAdd')this.zoom(1.25);else if(c==='Minus'||c==='NumpadSubtract')this.zoom(.8)},true)}
}
// alone on a page (the test of its looks): no fight, a record of its own
const T=new Tree(null,null,null);window.TREE=T;T.keys();
if(!window.TREE_ALONE){const go=()=>{const F=window.FIGHT;if(!(F?.ready&&window.ARMS?.bag?.restored&&window.SHEET))return setTimeout(go,150);T.F=F;T.A=ARMS;T.S=SHEET;T.mind();const k=document.querySelector('#panel .k b:nth-of-type(5)');if(k){const b=document.createElement('b');b.textContent='L';k.before(b,' skill tree ')}/* its pictures come when there is nothing else to do */const rest=window.requestIdleCallback||(f=>setTimeout(f,1500));if(new URLSearchParams(location.search).has('tree'))T.open();else rest(()=>{for(const n of [SKIN.atlas,SKIN.ground,SKIN.hem])new Image().src=new URL('../'+n,import.meta.url).href})};go()}
