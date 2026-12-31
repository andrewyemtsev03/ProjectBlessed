// TWO OF A KIND, HAND AFTER HAND (the owner, 31 Dec 2026): left, right, left, right, and as long as the clicks keep coming in turn it goes on without end. Only for two weapons of the same type; two different ones keep their special of two presses (hero-chain.js). Two daggers and two swords have it, gun and torch when he has seen these (FLOWS).
//   the first click    a plain blow. The other hand's, within WITHIN seconds of its landing, is link 2, and so on: rise, fall, whirl, sweep, rise, fall, storm, sweep ...
//   every fourth       a flourish. Daggers: once round with both blades out (whirl), from the eighth on off the ground and twice round (storm). Swords: once round behind the point and then straight down (cleave), from the eighth on off the ground, once round, and down on them with both swords (fell)
//   both at once       in a chain that runs, the two buttons together call the flourish there and then, harder than in its turn, and with it the chain is spent: what he had built goes into that one blow
//   it builds          each link is quicker, wider, harder and seen more than the last, up to CAP; both blades grow hot along the way (heats) and what comes off their points says how far he is
//   it ends            when he is late, clicks the same hand twice, rolls, casts or is hurt: the next click is a plain blow and may begin a new one
// A link is a move of hero-chain.js like any other (MOVES there: leap, stabs, spin, trail), one made for every place in the chain out of the same few clips (assets/hero/combo.json: flow_* and hew_*), only quicker: whoever changes a clip changes them all. hero-combo.js asks name() which one comes. ?combo=0 leaves all of it away.
import * as THREE from 'three';
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},R=Math.random,pn=()=>R()*2-1;
/* ---- the numbers to try ---- */
export const FLOW={
 /* these are for all of them; a line of FLOWS may have its own of each (own) */
 within:.95,// so long after a blow has landed the other hand still goes on with it, seconds
 cap:12,// from this link on it grows no more
 quick:1.30,// how much quicker he is there than at link 2
 by:[1.2,1.55],// a link's harm, times the plain blow's (14 to 19): at link 2 and at the cap
 whirl:1.25,storm:1.15,// the flourishes: each of their cuts, times that of a link of the same place. The whirl meets everybody twice, the storm three times
 wide:[1,1.25],// how far it reaches, and how far he goes to them
 together:.05,// the two buttons are one call if they go down so near to each other, seconds. A quick hand after hand is not that near: 8 clicks a second are .125
 call:1.3,// the flourish that was called, times what it does in its turn
 in:[1.0,2.3],out:[.10,.35],soft:[.88,.66],// the crescent a blade draws: from so many lengths of the blade inside its point to so many outside, and how torn it is (1: no bright rim)
 dust:1,// the snow and dust a blow throws up
 heat:.9,cools:.55};// how hot the blades get, and how many seconds it takes to go
export const FLOWS={dagger:{row:['','flow_sweep','flow_rise','flow_fall','flow_whirl','flow_storm']/* link 5, 9 ..; 2, 6 ..; 3, 7 ..; the fourth; every fourth from the eighth on */,own:{},
 flow_rise:{weight:.5,stop:.03,walk:[.75,.95],leap:{least:0,most:1.25,from:0,to:.13,stand:.72},thick:.26,trail:{steel:true,arc:.06,from:.045,to:.24},shake:.12},
 flow_fall:{weight:.6,stop:.035,walk:[.75,.95],leap:{least:0,most:1.25,from:0,to:.13,stand:.72},thick:.26,trail:{steel:true,arc:.06,from:.05,to:.24},shake:.15},
 flow_sweep:{weight:.6,stop:.035,walk:[.75,.95],leap:{least:0,most:1.35,from:0,to:.13,stand:.74},thick:.30,trail:{steel:true,arc:.06,from:.045,to:.25},shake:.15},
 flow_whirl:{flourish:'whirl',stabs:[.12,.29],last:1,weight:1.2,stop:.05,walk:[.7,.95],leap:{least:0,most:1.5,from:.02,to:.24,stand:.78},round:true,thick:.36,trail:{steel:true,arc:.045,from:.07,to:.46,both:true},shake:.4},
 flow_storm:{flourish:'storm',stabs:[.16,.33,.50],last:1.35,weight:1.5,stop:.05,walk:[.8,.95],leap:{least:0,most:1.9,from:.12,to:.50,stand:.78},round:true,thick:.40,trail:{steel:true,arc:.045,from:.10,to:.64,both:true},shake:.6}},
 // the swords are slower and heavier, and the ground feels it (falls: how far the snow is thrown up before him when it comes down, metres, and in how many furrows)
 sword:{row:['','hew_wide','hew_fall','hew_rise','hew_cleave','hew_fell'],own:{quick:1.20,by:[1.0,1.3],cleave:.9,fell:1.0,wide:[1,1.18],in:[.36,.60],out:[.03,.08],soft:[.95,.80],dust:.5,low:.74/* how much lower it sounds */},
 hew_fall:{weight:1.3,stop:.07,walk:[.75,.95],leap:{least:0,most:1.35,from:.02,to:.17,stand:1.1},thick:.26,trail:{steel:true,arc:.085,from:.09,to:.33},shake:.30},
 hew_rise:{weight:1.3,stop:.065,walk:[.75,.95],leap:{least:0,most:1.35,from:.02,to:.17,stand:1.1},thick:.26,trail:{steel:true,arc:.085,from:.085,to:.33},shake:.28},
 hew_wide:{weight:1.4,stop:.065,walk:[.75,.95],leap:{least:0,most:1.45,from:.02,to:.17,stand:1.12},thick:.30,trail:{steel:true,arc:.085,from:.085,to:.35},shake:.30},
 hew_cleave:{flourish:'cleave',stabs:[.16,.525],last:1.5,falls:[2.6,1],weight:2,stop:.085,walk:[.7,.95],leap:{least:0,most:1.6,from:.04,to:.48,stand:1.12},round:true,thick:.34,trail:{steel:true,arc:.085,from:.10,to:.595,grows:[.47,1.7]/* from then on so much broader: the one that comes down */},shake:.6},
 hew_fell:{flourish:'fell',stabs:[.21,.555],last:1.9,falls:[3.4,3],weight:2.6,stop:.10,walk:[.8,.95],leap:{least:0,most:2.1,from:.15,to:.56,stand:1.12},round:true,thick:.38,trail:{steel:true,arc:.085,from:.15,to:.635,grows:[.47,1.7],both:true},shake:.85}}};
// which clip link n is
const kind=(T,n)=>T.row[n%4||(n>=8?5:4)];
// how far along it is, 0 at link 2, 1 at the cap
const grown=n=>cl((n-2)/(FLOW.cap-2));
export function flow(F,A,C,json,to){const hero=F.hero,H=A.hands,fx=F.fx,g=fx.g,{MOVES}=C,{throws,treads,ring,play,once,steel,chips,wave,press}=to,last=FLOW.cap+3/* the cap and the three after it: from there on these four go round */;
 const at=n=>n<=last?n:last-3+(n-last-1)%4;
 /* ---- one of each for every place, out of the same poses: shorter is quicker */
 const S=['wind','hit','cut','dodge','flow','move','again','len'],less=(v,r)=>v.map(x=>x/r);
 for(const T of Object.values(FLOWS))for(let n=2;n<=last;n++){const O=T.nums||={...FLOW,...T.own},from=kind(T,n),q=grown(n),r=1+(O.quick-1)*q,wide=O.wide[0]+(O.wide[1]-O.wide[0])*q,M=T[from],name=from+'_'+n;if(!M)continue;
  MOVES[name]={...M,flow:n,q,low:O.low||1,dust:O.dust,by:(O.by[0]+(O.by[1]-O.by[0])*q)*(M.flourish?O[M.flourish]:1),weight:M.weight*(1+.35*q),thick:M.thick*wide,...(M.stabs?{stabs:less(M.stabs,r)}:{}),leap:{...M.leap,most:M.leap.most*wide,from:M.leap.from/r,to:M.leap.to/r},trail:{...M.trail,arc:M.trail.arc*(1+.35*q),from:M.trail.from/r,to:M.trail.to/r,...(M.trail.grows?{grows:[M.trail.grows[0]/r,M.trail.grows[1]]}:{}),in:O.in[0]+(O.in[1]-O.in[0])*q,out:O.out[0]+(O.out[1]-O.out[0])*q,soft:O.soft[0]+(O.soft[1]-O.soft[0])*q},shake:M.shake*(1+.8*q)};
  for(const e of ['','_l']){const c=json.clips[from+e],d=hero.data.clips[from+e],f=hero.film[from+e],N=name+e,o={...c,reach:c.reach*wide};for(const k of S)if(c[k])o[k]=c[k]/r;for(const k of ['air','spin','raise'])if(c[k])o[k]=less(c[k],r);if(c.lands)o.lands=c.lands/r;json.clips[N]=o;hero.film[N]={...f,len:f.len/r};
   hero.data.clips[N]={...d,seconds:d.seconds/r,events:d.events?.map(v=>({...v,t:v.t/r})),timing:d.timing&&Object.fromEntries(Object.entries(d.timing).map(([k,v])=>[k,v/r])),flow_from:d.flow_from/r,again_from:d.again_from/r,raise:d.raise&&less(d.raise,r)};hero.clips.push(N)}}
 const has=w=>!!FLOWS[C.typeOf(w)],same=(a,b)=>C.typeOf(a)===C.typeOf(b)&&has(a);
 // s, a plain blow, becomes link n. called: the flourish of so far a chain, out of its turn, and the end of it
 const becomes=(s,n,called)=>{const w=A.kit.weapons[s.weapon],m=called?n>=12?12:n>=8?8:4:at(n),name=kind(FLOWS[C.typeOf(w)],m)+'_'+m;s.damage=[...w.damage];C.becomes(s,name);s.link=n;if(called){s.spends=true;s.damage=s.damage.map(v=>v*FLOW.call)}H[s.hand].next=0;const q=cl(grown(n)+(called?.25:0)),M=MOVES[name];/* what is seen where it goes in (hero-pair.js) */s.heavy=M.flourish?{bite:.95+.75*q,shake:M.shake,dust:(.35+.25*q)*M.dust}:{bite:.42+.75*q,shake:M.shake,dust:(.10+.12*q)*M.dust};return s};
 /* ---- what flies, and what is heard: the same whoosh, tighter each time */
 const stirs=(s,t,c,x,z,T)=>{const M=MOVES[s.chain],p=F.pos,q=M.q,k=json.clips[s.clip],e=s.sg,deep=M.low;if(t>.015&&once(s,'step')){play('swing',{r:(1.12+.30*q)*deep,g:.85+.25*q,pick:R()*3|0,wait:M.flourish?.05:0});treads(p.x+x*.35-z*e*.12,p.z+z*.35+x*e*.12,x,z,.5+.25*q+(M.flourish?.6:0))}
  if(!M.flourish)return;const [a,b]=k.spin,on=ss(a,a+.05,t)*(1-ss(b-.03,b+.05,t));if(t>a&&once(s,'round')){play('thornswing',{g:.45+.25*q,r:1.5*deep});play('thornfree',{g:.5,r:1.45*deep});if(s.spends)play('thornheave',{g:.7,r:1.2});ring(14+10*q,2.4,1.8,1)}
  for(let i=1;i<M.stabs.length;i++)if(t>M.stabs[i]-.05&&once(s,'w'+i)){s.felt_=0;/* this round is felt like the first */play('swing',{r:(.95+.12*i+.2*q)*deep,g:1.05,pick:3+(R()*3|0)});if(!s.air)fx.jolt(x*.5,z*.5,4)}
  /* the snow goes round with him, low, and outward */if(on>0)for(let i=0;i<4;i++){const u=R()*Math.PI*2,X=Math.sin(u),Z=Math.cos(u),d=.35+.55*R();throws(p.x+X*d,p.z+Z*d,X*2.2+Z*2.6*e,Z*2.2-X*2.6*e,1.5+q,(4+5*q)*c*on,.16*c*on,.08)}
  /* a sword that comes down: the snow stands up along its way and falls again */if(M.falls&&t>M.stabs[1]+.035&&once(s,'falls')){const [far,n]=M.falls,X=p.x+x*1.25,Z=p.z+z*1.25,y=F.arena.y(X,Z)??p.y,big=n>1?1:.6;for(let i=0;i<n;i++)wave({x:X,z:Z,y,a:F.turn+(i-(n-1)/2)*.42,r:0,far:far*(1+.2*q)*(i===(n-1)/2?1:.75),v:20,wide:.13,up:.55+.3*big});ring(8+8*big,4.4,2.2,1.0,1.0,F.turn,{x:X,z:Z});chips(X,Z,x*3,z*3,4.2,8+10*big);press(X,Z,.30+.12*big,.9);fx.jolt(x,z,8+7*big);play('bury',{g:.55+.35*big,r:1.05-.12*big});play('thornbury',{g:.55+.3*big,r:1.05})}
  if(k.lands&&t>k.lands&&once(s,'shut')){ring(12*M.dust,3.6,3,1.2);play('thornbury',{g:.6,r:1.35});chips(p.x+x*.5,p.z+z*.5,x*2,z*2,3.6,12);fx.cam.fv-=4}};
 /* ---- how far he is, to be read off the blades: they grow hot, and what is struck off them runs from their points. The colour is the element's, if there is one */
 let hot=0,goal=0,glows=null;const own=new Map(),edges=new Map();
 /* the faint catch of light a small blade has at rest is written anew every picture (weapons-fight.js: shine); the heat goes on top of it */const shine=A.shine;A.shine=function(...a){const r=shine.apply(this,a);if(hot>0&&glows)for(const h of ['l','r']){const t=H[h].thing,o=t&&this.items.get(t.uid);if(o&&has(H.arms(h)))for(const m of o.userData.steel||[]){const u=m.uniforms?.uEmit?.value;u?.set(u.x+glows[0],u.y+glows[1],u.z+glows[2])}}return r};
 const heats=raw=>{const s=F.state==='slash'&&F.sw?.link?F.sw:null,l=F.combo?.last,alive=s?!s.spends||F.st<s.cut:l?.s.link>1&&!l.s.spends&&l.age-(l.s.hit<9?l.s.hit:0)<=FLOW.within;goal=alive?cl(((s||l.s).link-1)/(FLOW.cap-1))**.8:0;hot+=(goal-hot)*(1-Math.exp(-raw/(goal>hot?.07:FLOW.cools*.4)));if(hot<.01&&!goal)hot=0;
  const E=C.ELEMENTS[(s||l?.s)&&C.elementOf(s||l.s)]?.light||[1,.27,.055],pulse=s&&F.st<s.cut?s.spends?2:1.35:1;glows=E.map(v=>v*FLOW.heat*hot**1.6*pulse);
  for(const h of ['l','r']){const t=H[h].thing,o=t&&A.items.get(t.uid);if(!o||!has(H.arms(h)))continue;
   const {base:B,tip:P}=hero.sweep?.at(-1)?.[h]||{};if(!P)continue;/* and along its edge a hair of fire: at this distance a glowing blade alone is three dots. It is the newest of its kind every picture, so it lies on the steel; how old it says it is makes it dim */const cx=C.fx;if(cx&&hot>.10){let e=edges.get(h);if(!cx.thin.includes(e))edges.set(h,e=cx.steel('glint',{from:[0,0,0],to:[0,0,0],size:.01,life:.2,element:s||l?.s?C.elementOf(s||l.s):null}));const d=P.clone().sub(B);e.from=B.clone().addScaledVector(d,-.25).toArray();e.to=P.clone().addScaledVector(d,.12).toArray();e.size=.008+.012*hot;e.at=cx.now-e.life*.75*(1-hot**.8)}
   if(hot>.12&&fx.pair?.A){const was=own.get(h)||P.clone(),v=P.clone().sub(was).divideScalar(Math.max(raw,.004));own.set(h,P.clone());if(v.length()>30)v.setLength(30);const n=raw*60*(.25+2.6*hot*hot)*(1+Math.min(1,v.length()/14));for(let i=(n|0)+(R()<n%1?1:0);i>0;i--){const k=.35+.65*R(),j=R(),X=B.x+(P.x-B.x)*k,Y=B.y+(P.y-B.y)*k,Z=B.z+(P.z-B.z)*k,on=g.coals;g.coals=true;g.bit(X-v.x*raw*j,Y-v.y*raw*j,Z-v.z*raw*j,v.x*.14+pn()*.35,v.y*.10+.1+R()*.5,v.z*.14+pn()*.35,.18+R()*.34,.0026+R()*.0030,1,1);g.coals=on}}}};
 const clear=()=>{hot=goal=0;own.clear()};
 return{FLOW,FLOWS,kind,same,becomes,stirs,heats,clear,get hot(){return hot}}}
