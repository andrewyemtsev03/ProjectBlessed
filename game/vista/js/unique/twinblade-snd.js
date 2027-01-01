// THE TWIN BLADES HEARD (snd/fight/twin/, cut by tools/vista/sound/green/twins.py from what the listener picked). One line in twinblade.js, equip(), behind `K=new Twin(A,fx)`, switches it on:
//     (await import('./twinblade-snd.js')).ears(K);
// The listener has passed all of it but the long turn (2027-01-02): as long as 'twin-spin' is in HELD (../unheard.js) the blades that go by in the turn keep Thorn-iron's sound, without the cloth; &unheard=1 lets their own be heard. Nothing in twinblade.js has to say anything new: it listens to what is said there already.
//   THE SPIN is made of single passes of one great sword and of nothing else: one each time a blade comes by before him, never the same eight in the same order, each blade a little other than its brother. No layer runs on underneath: between two passes there is air
import {held} from '../unheard.js';import {NUMBERS} from './twinblade.js';
const TAKES={pass:8,start:2,last:3,boot:2,in:3,grind:2,torn:3,drag:4,soil:4,thrust:3,body:4,flesh:8,fire:5,cloth:6},R=Math.random,UP=.085/* the files of a pass are loudest here */,LATE=.035/* and that is heard so long after the blade has come by */,OFF=.022/* so much is left off its front in the turn (it was .05): the air before the blade is what makes it a blade and no cloth. To be loudest when it always was, it is begun a little before the blade is there */,SOFTER=.708/* 3 dB less once he is up to speed */;
const TAU=Math.PI*2,FULL=NUMBERS.spin.turns*TAU;
// the cloth of his coat under the passes. The listener wants the long turn without it (2027-01-02)
export const CLOTH=false;
const HARD=new Set(['stone','slab','paving','rock','tile','brick','wetstone','rubble','court','shards','wood']);
// every take once before one comes back, and never in the order of the last round
export class Bag{constructor(n){this.n=n;this.left=[];this.was=-1}next(){if(!this.left.length){this.left=Array.from({length:this.n},(_,i)=>i);for(let i=this.n-1;i>0;i--){const j=R()*(i+1)|0;[this.left[i],this.left[j]]=[this.left[j],this.left[i]]}if(this.left.at(-1)===this.was&&this.n>1)this.left.unshift(this.left.pop())}return this.was=this.left.pop()}}
export function ears(K){if(held('twins'))return;const turn=!held('twin-spin'),A=K.A,F=K.F,S=F.snd,bags={};for(const [k,n] of Object.entries(TAKES)){A.bring('twin/'+k,n,'fight/twin/'+k,'wav',0);bags[k]=new Bag(n)}
 /* the turn: which blade has been heard already before it is there, and how long he has been at full speed */let ahead=[null,null],came=[null,null],round=[0,0]/* when each of them was here, and how long its last turn took */,full=0;
 const goes=(i,slow,wait)=>{const r=(i?.95:1.03)*(.84+.16*slow);full=slow>.8?full+1:0;const k=1+(SOFTER-1)*Math.min(1,full/3);const at=Math.max(0,wait+LATE-(UP-OFF)/r),q=say('pass',{g:(.72+.28*slow)*k,r,off:OFF,wait:at,w:.045});/* and it is out before the next one: every second blade comes only .2 s behind its brother */if(q?.vol){const T=S.c.currentTime+at;q.vol.setValueAtTime(q.vol.value,T+.12/r);q.vol.linearRampToValueAtTime(0,T+.165/r)}if(CLOTH)say('cloth',{g:(.5+.5*slow)*k,w:.03,wait})};
 const play=S.play.bind(S),say=(k,o={})=>play('twin/'+k,{w:.06,vary:.03,pick:bags[k].next(),...o}),fire=()=>F.hero&&A.hands.two==='twinchaos';let burns=2,ends=0;
 const hard=()=>{const p=F.pos;return HARD.has(S.ear.under?.(p.x,p.y,p.z))};
 // what Twin says by name
 const says=K.says.bind(K);K.says=(n,o={})=>{const s=K.spin;
  if(n==='thornswing'&&s){const slow=o.g!==undefined?Math.max(0,Math.min(1,(o.g-.62)/.38)):1;
   /* let go: the last three, farther and farther apart, because he is */if(s.part==='out')return say('last',{pick:Math.min(2,ends++),g:.95-.12*ends,r:1.02-.05*ends});
   ends=0;const b=o.pick>=3;if(!turn)play(n,{w:.06,...o})/* past the ears below, which would take it for a cut */;else{if(ahead[+b]!==null)ahead[+b]=null;else goes(+b,slow,0);const T=came[+b]===null?0:F.clock-came[+b];round[+b]=T<.9?T:0;came[+b]=F.clock}/* fire goes with one pass in three to five, never with two together */if(fire()&&--burns<=0){burns=3+(R()*3|0);say('fire',{g:.7+.3*slow,w:.05})}return}
  if(n==='thornswing')/* the crescent comes home */return say('pass',{g:1,r:.84,w:.06});
  /* into the ground; then it grinds under it until it breaks out (FEEL.rips: .83 s into the haul) */if(n==='thornbury'){say('in',{g:1,w:.08});say('grind',{g:1,wait:Math.max(0,.83-F.st-.56),w:.05});say('fire',{g:.9,wait:.10});return}
  if(n==='thornfree'){say('torn',{g:1,w:.08});/* whoever it has hold of is dragged along */const p=F.pos,f=F.face;let any=false;for(const [,[d,g]] of K.foes()){const a=Math.atan2(g.x-p.x,g.z-p.z)-f;if(d<3.9&&Math.cos(a)>.6)any=true}if(any)say(hard()?'drag':'soil',{g:1,wait:.06});return}
  return says(n,o)};
 // he heaves it round: the first pass comes behind that
 const begins=K.begins.bind(K);K.begins=s=>{begins(s);if(s.hand==='r'){ahead=[null,null];came=[null,null];round=[0,0];full=0;ends=0;burns=2+(R()*2|0);say('start',{g:1,w:.05})}};
 // one boot catches him, when the turn is all but over
 const step=K.step.bind(K);K.step=(dt,raw)=>{step(dt,raw);const s=K.spin;if(!s)ahead=[null,null];
  /* up to .06 s before a blade comes by: it was here one whole turn ago (neither he nor its point goes round evenly, so no angle says when; but one turn is like the next) */else if(turn&&s.part!=='out'&&s.w>0&&dt>0){const quick=s.w/FULL;if(quick>=.36)for(const i of[0,1]){if(ahead[i]!==null){if(F.clock-ahead[i]>.25)ahead[i]=null;continue}const t=round[i]?came[i]+round[i]-F.clock:0;if(t>.001&&t<.06){ahead[i]=F.clock+t;goes(i,Math.min(1,quick),t)}}}
 if(s?.part==='out'&&!s.caught&&s.stop.t>s.stop.T*.78){s.caught=true;say('boot',{g:1,w:.05})}};
 // what the rules say for a weapon of its kind: the blows of the chain, and what a blade does in a body
 S.play=(n,o={})=>{const s=F.sw;if(!K.held||F.state!=='slash'||!s)return play(n,o);const point=/^twin_(thrust|back|lance)$/.test(s.clip);
  if(n==='thornswing'){const at=Math.max(.03,(s.hit??0)-.012-F.st);if(point)return say('thrust',{g:s.clip==='twin_lance'?1.15:1,r:s.clip==='twin_back'?1.06:s.clip==='twin_lance'?.86:1,wait:Math.max(0,at-.05)});const r=s.clip==='twin_low'?.92:s.clip==='twin_cleave'?.78:.84;return say('pass',{g:1.15,r,wait:Math.max(0,at-UP/r),off:Math.max(0,UP/r-at)*r,w:.07})}
  const into=/^thorn-(flesh|hide)$/.exec(n);if(into){if(point)return say('body',{...o,pick:bags.body.next(),r:into[1]==='hide'?.84:1});if(s.spins&&K.spin)return say('flesh',{...o,pick:bags.flesh.next(),r:into[1]==='hide'?.8:1})}
  /* a blade that only goes by is not drawn out again */if(n==='thorn-out'&&K.spin)return null;return play(n,o)}}
