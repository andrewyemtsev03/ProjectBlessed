// The face of either head of the two-headed serpent: which numbers move it, and six states made of them. Plain numbers, no three.js. What a number does to flesh and bone is wgsl/serpent-face.wgsl; js/serpent.js says when.
//   One object a head goes along to the skin:  skin.pose(spine, {..., face: [ice, fire]})  with any of the names below. What is left out is at rest; without a face the skin makes do with jaw, lid, throat and slit as before.
//   import {rest,mixed,STATES} from './serpent-face.js';   const f = rest();   f.brow = .6;   mixed(f, STATES.hunting, .3)  goes three tenths of the way there
// She is an animal: nothing here smiles, frowns or pleads. A viper has no brows to speak with; its brow scales sink over the eye, and that is all they do.
/* name: [least, at rest, most]. At rest is the approved head, to the last scale */
export const FACE={
 lid:[-1,0,1],/* upper lid: torn wide open, at rest, shut */
 under:[-1,0,1],/* lower lid, the same */
 brow:[0,0,1],/* the scales over the eye sink down and forward across it */
 squeeze:[0,0,1],/* all the flesh round the eye bunches up: a flinch */
 pupil:[0,.42,1],/* the slit: a thread before fire, nearly round in the dark */
 gape:[0,0,1],/* wider than the sculpted mouth (jaw 1): the lower jaw drops half as far again and more, the snout goes up */
 lip:[0,0,1],/* the upper lip drawn up and back off the teeth, the lower one rolled down */
 fang:[0,0,1],/* the long teeth swing forward before the jaw would let them: a viper raises them at will */
 spread:[0,0,1],/* the bones of the jaw swing out: the back of the head grows broad and flat. The one that shows from afar */
 skew:[-1,0,1],/* one half of the lower jaw walks before the other */
 nostril:[-1,0,1],/* pinched .. flared */
 muscle:[0,0,1],/* the muscles that shut the jaw stand out hard behind the eye */
 throat:[0,0,1],/* the skin under the jaw fills and hangs */
 swallow:[0,0,1],/* a lump on its way: 0 none, then from the gullet down some eight metres of neck, 1 gone */
 tongue:[0,0,1],/* how far out. It goes through the notch of the lip, the mouth may be shut */
 side:[-1,0,1],/* where it tastes: to her left .. right */
 rise:[-1,0,1],/* and down .. up */
 fork:[0,.35,1],/* how far its two tips stand apart */
 slack:[0,0,1]/* no life in it: jaw to one side, skin hangs, lids half down */};
export const NAMES=Object.keys(FACE),rest=()=>Object.fromEntries(NAMES.map(n=>[n,FACE[n][1]]));
export const mixed=(f,to,k)=>{for(const n of NAMES){const a=f[n]??FACE[n][1],b=to[n]??FACE[n][1];f[n]=a+(b-a)*k}return f};

/* SIX STATES. jaw is no number of the face (js/serpent.js has it, h.to.jaw): here it says how far open the mouth belongs to it. taste: seconds between two flicks, quick: how fast the tongue goes, blink: seconds between two, slow: how long one takes, air: how deep it breathes, pant: breaths a second.
   From where the hero stands a head is a finger's breadth. What carries that far: how wide the mouth is, white teeth, how broad and flat the head is, a full throat, a long tongue, the spark in the eye. So each state has one of its own:
     watching  the mouth is shut, the head narrow, nothing moves but the tongue, seldom and slowly
     hunting   the head goes broad, the brow sinks, the lips part and the points of the teeth come down, the tongue is out all the time and points at him
     threat    broad and flat, throat full, mouth open, teeth bared, no tongue
     strike    the whole skull opens
     pain      the jaw slides aside, the eyes are pressed shut
     dying     all of it hangs, and the tongue out of it */
export const STATES={
 watching:{jaw:.02,lid:.02,under:0,brow:.06,pupil:.46,nostril:0,fork:.55,rise:-.12, taste:3.4,quick:1,blink:6.5,slow:.95,air:.45,pant:.20},
 hunting:{jaw:.40,fang:.42,lid:.02,under:.22,brow:.62,pupil:.04,lip:.62,spread:.72,nostril:.55,muscle:.70,throat:.16,fork:.85,rise:-.02, taste:.18,quick:1.55,blink:30,slow:.3,air:.35,pant:.34},
 threat:{jaw:.86,lid:.02,under:.10,brow:.55,pupil:.06,gape:.10,lip:1,spread:1,nostril:1,muscle:.25,throat:1,fork:.4,rise:0, taste:0,quick:1,blink:40,slow:.3,air:.30,pant:.9},
 strike:{jaw:1,lid:.10,under:.12,brow:.35,pupil:0,gape:1,lip:1,spread:.62,nostril:.8,muscle:0,throat:.12,fork:.4,rise:0, taste:0,quick:1,blink:0,slow:.2,air:0,pant:1},
 pain:{jaw:.80,fang:.3,lid:1,under:1,brow:.25,squeeze:1,pupil:.10,gape:.12,lip:.85,spread:.10,skew:1,nostril:.9,muscle:.55,throat:.10,fork:.2,rise:.1, taste:0,quick:1,blink:0,slow:.2,air:.5,pant:1.6},
 dying:{jaw:.46,lid:.52,under:.10,brow:0,pupil:1,lip:.10,spread:.16,skew:.55,nostril:-.35,muscle:0,throat:.30,tongue:.95,fork:.15,rise:-.6,slack:1, taste:0,quick:.3,blink:0,slow:2.4,air:.35,pant:.13}};
/* THE TWO ARE NOT ONE ANIMAL. What each does otherwise than it stands above. The pale one shuts its mouth and stares: lids wide, a thread of a pupil, nothing moves; it grows broad before it opens, and when it opens it opens all the way. The burnt one never quite shuts its mouth, its lip jerks up off the teeth, it pants, and with every breath there is a glow behind the teeth */
export const OWN=[
 {watching:{jaw:0,lid:-.16,under:-.05,brow:.12,pupil:.17,nostril:-.30,muscle:.30},hunting:{jaw:.14,lid:-.10,brow:.85,pupil:.02,lip:.25,spread:1,nostril:.1,fang:.15},threat:{jaw:.97,lip:.75,gape:.30,throat:.55,muscle:.1},pain:{squeeze:.75,jaw:.62,skew:.4}},
 {watching:{jaw:.20,lid:.06,brow:.22,lip:.26,nostril:.35,skew:.10},hunting:{jaw:.52,brow:.5,lip:.95,fang:.6,spread:.55,muscle:1,nostril:.9},threat:{jaw:.80,lip:1,skew:.18},pain:{jaw:.95}}];
/* and what never rests in the face of the burnt one. t: seconds of its own. Three swings that have nothing to do with each other: now and then they meet, and the lip jumps */
export const jerks=t=>Math.max(0,Math.sin(t*2.3)+Math.sin(t*3.71+1)+Math.sin(t*5.9+2)-1.55)/1.45;
/* how fast each number follows, a second: a lid flies, a brow is heavy, life goes slowly */
const PACE={lid:15,under:15,brow:6,squeeze:16,pupil:7,gape:26,lip:13,fang:9,spread:7.5,skew:9,nostril:10,muscle:8,throat:4.2,tongue:14,side:7,rise:7,fork:9,slack:1.1,jaw:13},cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)};
/* where he is, for a tongue that tastes toward him: h {pos, dir} of js/serpent.js, he {x, y, z} -> {side, rise} */
export function toward(h,he){const y=Math.atan2(h.dir.x,h.dir.z),x=he.x-h.pos.x,z=he.z-h.pos.z,a=Math.atan2(x,z)-y,l=Math.hypot(x,z)||1,up=Math.atan2((he.y||0)+1-h.pos.y,l)-Math.asin(cl(h.dir.y,-1,1));return{side:cl(-Math.atan2(Math.sin(a),Math.cos(a))/.85,-1,1),rise:cl((up+.12)/.75,-1,1)}}
/* A face that lives in one of the states. Whoever has blinks, breath and tongue of his own takes only STATES and mixed().
   const F = new Face();   F.to('hunting');   every frame:  const f = F.step(dt, toward(h, hero));   f goes to skin.pose as it is; F.jaw is where the mouth wants to be, F.beat drives the tongue, F.gulps() lets it swallow */
export class Face{
 constructor(state='watching'){Object.assign(this,rest());this.jaw=.04;this.state=state;this.t=0;this.lick=1.2;this.out=0;this.wink=0;this.next=3;this.beat=0;this.gulp=-1;this.breath=0;this.lag=0}
 to(state,now){if(!STATES[state])return;this.state=state;this.lick=Math.min(this.lick,STATES[state].taste||0);if(now)this.set()}
 set(){const S=STATES[this.state];for(const n of NAMES)this[n]=S[n]??FACE[n][1];this.jaw=S.jaw}
 /* something goes down its throat */gulps(){if(this.gulp<0)this.gulp=0}
 step(dt,{side=0,rise}={}){const S=STATES[this.state],R=Math.random,q=(n,to,w=PACE[n])=>this[n]+=(to-this[n])*(1-Math.exp(-w*dt));this.t+=dt;/* breath: in through the nose, the throat fills with it, out again */this.lag=(this.lag+dt*S.pant)%1;const b=this.lag<.42?ss(0,.42,this.lag):1-ss(.46,.9,this.lag),air=S.air*b;this.breath=b;
  /* the tongue: out, some quick strokes, and in again */if(S.taste){this.lick-=dt;if(this.lick<0&&!this.out){this.out=1e-6;this.long=(.75+.6*R())*(S.taste<1?1.5:1)}if(this.out){this.out+=dt;if(this.out>this.long){this.out=0;this.lick=S.taste*(.6+.8*R())}}}else this.out=0;const e=this.out?ss(0,.10,this.out)*(1-ss(this.long-.12,this.long,this.out)):0;this.beat+=dt*(S.quick*(e?15:4));
  /* a blink is slow in an animal that is in no hurry */this.next-=dt;if(S.blink&&this.next<0&&!this.wink){this.wink=1e-6}if(this.wink){this.wink+=dt;if(this.wink>S.slow){this.wink=0;this.next=S.blink*(.6+.8*R())}}const w=this.wink?ss(0,.38,this.wink/S.slow)*(1-ss(.55,1,this.wink/S.slow)):0;
  if(this.gulp>=0){this.gulp+=dt/1.9;if(this.gulp>=1)this.gulp=-1}this.swallow=Math.max(0,this.gulp);
  for(const n of NAMES){if(n==='swallow'||n==='tongue')continue;let to=S[n]??FACE[n][1];if(n==='lid'||n==='under')to=Math.max(to,w*(n==='lid'?1:.8));if(n==='nostril')to+=air*.8;if(n==='throat')to+=air*.45;if(n==='side')to=side;if(n==='rise'&&rise!==undefined&&!S.slack)to=cl(rise+to);if(n==='pupil')to+=.02*Math.sin(this.t*1.3);q(n,cl(to,FACE[n][0],FACE[n][2]),w&&(n==='lid'||n==='under')?24:PACE[n])}
  q('tongue',Math.max(e,S.tongue||0));q('jaw',S.jaw+(this.state==='pain'?.10*Math.sin(this.t*31):this.state==='threat'?.03*Math.sin(this.t*37):0));return this.numbers()}
 numbers(){const o={};for(const n of NAMES)o[n]=this[n];return o}}
