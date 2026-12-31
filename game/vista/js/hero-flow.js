// TWO OF A KIND, HAND AFTER HAND (the owner, 31 Dec 2026): left, right, left, right, and as long as the clicks keep coming in turn it goes on without end. Only for two weapons of the same type; two different ones keep their special of two presses (hero-chain.js). Two daggers have it, the others when he has seen these (FLOWS).
//   the first click    a plain blow. The other hand's, within WITHIN seconds of its landing, is link 2, and so on: rise, fall, whirl, sweep, rise, fall, storm, sweep ...
//   every fourth       a flourish: once round with both blades out (whirl), from the eighth on off the ground and twice round (storm)
//   it builds          each link is quicker, wider, harder and seen more than the last, up to CAP; both blades grow hot along the way (heats) and what comes off their points says how far he is
//   it ends            when he is late, clicks the same hand twice, rolls, casts or is hurt: the next click is a plain blow and may begin a new one
// A link is a move of hero-chain.js like any other (MOVES there: leap, stabs, spin, trail), one made for every place in the chain out of the same few clips (assets/hero/combo.json: flow_*), only quicker: whoever changes a clip changes them all. hero-combo.js asks name() which one comes. ?combo=0 leaves all of it away.
import * as THREE from 'three';
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},R=Math.random,pn=()=>R()*2-1;
/* ---- the numbers to try ---- */
export const FLOW={
 within:.95,// so long after a blow has landed the other hand still goes on with it, seconds
 cap:12,// from this link on it grows no more
 quick:1.30,// how much quicker he is there than at link 2
 by:[1.2,1.55],// a link's harm, times the plain blow's (14 to 19): at link 2 and at the cap
 whirl:1.25,storm:1.15,// the flourishes: each of their cuts, times that of a link of the same place. The whirl meets everybody twice, the storm three times
 wide:[1,1.25],// how far it reaches, and how far he goes to them
 heat:.9,cools:.55};// how hot the blades get, and how many seconds it takes to go
export const FLOWS={dagger:{
 flow_rise:{weight:.5,stop:.03,walk:[.75,.95],leap:{least:0,most:1.25,from:0,to:.13,stand:.72},thick:.26,trail:{steel:true,arc:.06,from:.045,to:.24},shake:.12},
 flow_fall:{weight:.6,stop:.035,walk:[.75,.95],leap:{least:0,most:1.25,from:0,to:.13,stand:.72},thick:.26,trail:{steel:true,arc:.06,from:.05,to:.24},shake:.15},
 flow_sweep:{weight:.6,stop:.035,walk:[.75,.95],leap:{least:0,most:1.35,from:0,to:.13,stand:.74},thick:.30,trail:{steel:true,arc:.06,from:.045,to:.25},shake:.15},
 flow_whirl:{flourish:'whirl',stabs:[.12,.29],last:1,weight:1.2,stop:.05,walk:[.7,.95],leap:{least:0,most:1.5,from:.02,to:.24,stand:.78},round:true,thick:.36,trail:{steel:true,arc:.045,from:.07,to:.46,both:true},shake:.4},
 flow_storm:{flourish:'storm',stabs:[.16,.33,.50],last:1.35,weight:1.5,stop:.05,walk:[.8,.95],leap:{least:0,most:1.9,from:.12,to:.50,stand:.78},round:true,thick:.40,trail:{steel:true,arc:.045,from:.10,to:.64,both:true},shake:.6}}};
// which clip link n is
const kind=n=>n%4===0?(n>=8?'flow_storm':'flow_whirl'):['','flow_sweep','flow_rise','flow_fall'][n%4];
// how far along it is, 0 at link 2, 1 at the cap
const grown=n=>cl((n-2)/(FLOW.cap-2));
export function flow(F,A,C,json,to){const hero=F.hero,H=A.hands,fx=F.fx,g=fx.g,{MOVES}=C,{throws,treads,ring,play,once,steel,chips}=to,last=FLOW.cap+3/* the cap and the three after it: from there on these four go round */;
 const at=n=>n<=last?n:last-3+(n-last-1)%4;
 /* ---- one of each for every place, out of the same poses: shorter is quicker */
 const S=['wind','hit','cut','dodge','flow','move','again','len'],less=(v,r)=>v.map(x=>x/r);
 for(const T of Object.values(FLOWS))for(let n=2;n<=last;n++){const from=kind(n),q=grown(n),r=1+(FLOW.quick-1)*q,wide=FLOW.wide[0]+(FLOW.wide[1]-FLOW.wide[0])*q,M=T[from],name=from+'_'+n;if(!M)continue;
  MOVES[name]={...M,flow:n,q,by:(FLOW.by[0]+(FLOW.by[1]-FLOW.by[0])*q)*(M.flourish?FLOW[M.flourish]:1),weight:M.weight*(1+.35*q),thick:M.thick*wide,...(M.stabs?{stabs:less(M.stabs,r)}:{}),leap:{...M.leap,most:M.leap.most*wide,from:M.leap.from/r,to:M.leap.to/r},trail:{...M.trail,arc:M.trail.arc*(1+.35*q),from:M.trail.from/r,to:M.trail.to/r,in:1.0+1.3*q,out:.10+.25*q,soft:.88-.22*q},shake:M.shake*(1+.8*q)};
  for(const e of ['','_l']){const c=json.clips[from+e],d=hero.data.clips[from+e],f=hero.film[from+e],N=name+e,o={...c,reach:c.reach*wide};for(const k of S)if(c[k])o[k]=c[k]/r;for(const k of ['air','spin','raise'])if(c[k])o[k]=less(c[k],r);if(c.lands)o.lands=c.lands/r;json.clips[N]=o;hero.film[N]={...f,len:f.len/r};
   hero.data.clips[N]={...d,seconds:d.seconds/r,events:d.events?.map(v=>({...v,t:v.t/r})),timing:d.timing&&Object.fromEntries(Object.entries(d.timing).map(([k,v])=>[k,v/r])),flow_from:d.flow_from/r,again_from:d.again_from/r,raise:d.raise&&less(d.raise,r)};hero.clips.push(N)}}
 const has=w=>!!FLOWS[C.typeOf(w)],same=(a,b)=>C.typeOf(a)===C.typeOf(b)&&has(a);
 // s, a plain blow, becomes link n
 const becomes=(s,n)=>{const w=A.kit.weapons[s.weapon],name=kind(at(n))+'_'+at(n);s.damage=[...w.damage];C.becomes(s,name);s.link=n;H[s.hand].next=0;const q=grown(n),M=MOVES[name];/* what is seen where it goes in (hero-pair.js) */s.heavy=M.flourish?{bite:.95+.75*q,shake:M.shake,dust:.35+.25*q}:{bite:.42+.75*q,shake:M.shake,dust:.10+.12*q};return s};
 /* ---- what flies, and what is heard: the same whoosh, tighter each time */
 const stirs=(s,t,c,x,z,T)=>{const M=MOVES[s.chain],p=F.pos,q=M.q,k=json.clips[s.clip],e=s.sg;if(t>.015&&once(s,'step')){play('swing',{r:1.12+.30*q,g:.85+.25*q,pick:R()*3|0,wait:M.flourish?.05:0});treads(p.x+x*.35-z*e*.12,p.z+z*.35+x*e*.12,x,z,.5+.25*q+(M.flourish?.6:0))}
  if(!M.flourish)return;const [a,b]=k.spin,on=ss(a,a+.05,t)*(1-ss(b-.03,b+.05,t));if(t>a&&once(s,'round')){play('thornswing',{g:.45+.25*q,r:1.5});play('thornfree',{g:.5,r:1.45});ring(14+10*q,2.4,1.8,1)}
  for(let i=1;i<M.stabs.length;i++)if(t>M.stabs[i]-.05&&once(s,'w'+i)){s.felt_=0;/* this round is felt like the first */play('swing',{r:.95+.12*i+.2*q,g:1.05,pick:3+(R()*3|0)});if(!s.air)fx.jolt(x*.5,z*.5,4)}
  /* the snow goes round with him, low, and outward */if(on>0)for(let i=0;i<4;i++){const u=R()*Math.PI*2,X=Math.sin(u),Z=Math.cos(u),d=.35+.55*R();throws(p.x+X*d,p.z+Z*d,X*2.2+Z*2.6*e,Z*2.2-X*2.6*e,1.5+q,(4+5*q)*c*on,.16*c*on,.08)}
  if(k.lands&&t>k.lands&&once(s,'shut')){ring(12,3.6,3,1.2);play('thornbury',{g:.6,r:1.35});chips(p.x+x*.5,p.z+z*.5,x*2,z*2,3.6,12);fx.cam.fv-=4}};
 /* ---- how far he is, to be read off the blades: they grow hot, and what is struck off them runs from their points. The colour is the element's, if there is one */
 let hot=0,goal=0,glows=null;const own=new Map(),edges=new Map();
 /* the faint catch of light a small blade has at rest is written anew every picture (weapons-fight.js: shine); the heat goes on top of it */const shine=A.shine;A.shine=function(...a){const r=shine.apply(this,a);if(hot>0&&glows)for(const h of ['l','r']){const t=H[h].thing,o=t&&this.items.get(t.uid);if(o&&has(H.arms(h)))for(const m of o.userData.steel||[]){const u=m.uniforms?.uEmit?.value;u?.set(u.x+glows[0],u.y+glows[1],u.z+glows[2])}}return r};
 const heats=raw=>{const s=F.state==='slash'&&F.sw?.link?F.sw:null,l=F.combo?.last,alive=s||l?.s.link>1&&l.age-(l.s.hit<9?l.s.hit:0)<=FLOW.within;goal=alive?cl(((s||l.s).link-1)/(FLOW.cap-1))**.8:0;hot+=(goal-hot)*(1-Math.exp(-raw/(goal>hot?.07:FLOW.cools*.4)));if(hot<.01&&!goal)hot=0;
  const E=C.ELEMENTS[(s||l?.s)&&C.elementOf(s||l.s)]?.light||[1,.27,.055],pulse=s&&F.st<s.cut?1.35:1;glows=E.map(v=>v*FLOW.heat*hot**1.6*pulse);
  for(const h of ['l','r']){const t=H[h].thing,o=t&&A.items.get(t.uid);if(!o||!has(H.arms(h)))continue;
   const {base:B,tip:P}=hero.sweep?.at(-1)?.[h]||{};if(!P)continue;/* and along its edge a hair of fire: at this distance a glowing blade alone is three dots. It is the newest of its kind every picture, so it lies on the steel; how old it says it is makes it dim */const cx=C.fx;if(cx&&hot>.10){let e=edges.get(h);if(!cx.thin.includes(e))edges.set(h,e=cx.steel('glint',{from:[0,0,0],to:[0,0,0],size:.01,life:.2,element:s||l?.s?C.elementOf(s||l.s):null}));const d=P.clone().sub(B);e.from=B.clone().addScaledVector(d,-.25).toArray();e.to=P.clone().addScaledVector(d,.12).toArray();e.size=.008+.012*hot;e.at=cx.now-e.life*.75*(1-hot**.8)}
   if(hot>.12&&fx.pair?.A){const was=own.get(h)||P.clone(),v=P.clone().sub(was).divideScalar(Math.max(raw,.004));own.set(h,P.clone());if(v.length()>30)v.setLength(30);const n=raw*60*(.25+2.6*hot*hot)*(1+Math.min(1,v.length()/14));for(let i=(n|0)+(R()<n%1?1:0);i>0;i--){const k=.35+.65*R(),j=R(),X=B.x+(P.x-B.x)*k,Y=B.y+(P.y-B.y)*k,Z=B.z+(P.z-B.z)*k,on=g.coals;g.coals=true;g.bit(X-v.x*raw*j,Y-v.y*raw*j,Z-v.z*raw*j,v.x*.14+pn()*.35,v.y*.10+.1+R()*.5,v.z*.14+pn()*.35,.18+R()*.34,.0026+R()*.0030,1,1);g.coals=on}}}};
 const clear=()=>{hot=goal=0;own.clear()};
 return{FLOW,FLOWS,kind,same,becomes,stirs,heats,clear,get hot(){return hot}}}
