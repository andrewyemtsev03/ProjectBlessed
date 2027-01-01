// How the Hanged Man's Hand sounds (the rules: relic-hand.js, which tells what happens; the picture: gpu/relic-hand.js). Dead arms as thick as trees come up through water a hand deep.
//   handSounds(A,H)   once. A: the armed hero, H: the Hands. Files snd/fight/relic/hand*.wav, cut from recordings by tools/vista/sound/real/real.py
//   flood  his shadow runs out as water      breaks  an arm comes through it, streams, and drops fall back from the raised fingers      shuts  wet hide drawn tight round whoever it holds      lets  skin comes off skin, the water sucks at the wrist      sinks  the water closes over it
// Up to twelve arms come one after the other every .085 seconds, always the same: heard one by one that would be a motor. So only some of them are heard, never after an even time, and the first loudest: of each kind no more than MOST in one go, and GAP seconds (about) between two
import {held} from './unheard.js';
const LIST={flood:2,shuts:6,sinks:3,...!held('hand-breaks')&&{breaks:4},...!held('hand-lets')&&{lets:6}},GAP={breaks:.16,shuts:.14,lets:.2,sinks:.4},MOST={breaks:4,shuts:4,lets:3,sinks:2},R=Math.random,turn=R()*3|0,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export function handSounds(A,H){const S=A.F.snd,was={};for(const [k,n] of Object.entries(LIST))A.bring('relic/hand'+k,n,'fight/relic/hand'+k,'wav',0);
 const play=(k,p,o)=>S.play('relic/hand'+k,{at:[p.x,p.z],far:13,w:.10,vary:.05,...o}),T=()=>S.c?.currentTime??performance.now()/1e3;
 // a: the arm. The bigger it is, the deeper and louder
 const some=(k,a,p,g,r=1)=>{if(!LIST[k])return;const t=T(),w=was[k]??={t:-9,n:0,gap:0};if(t-w.t>1.5)w.n=0;if(w.n>=MOST[k]||w.n&&t-w.t<w.gap)return;w.t=t;w.gap=GAP[k]*(.7+.8*R());const big=cl(((a.size||1)-.95)/.85);play(k,p,{/* the first arm is the big lift (the last take), the others go round */pick:k==='breaks'?w.n?(w.n+turn)%3:3:-1,g:g*(.8+.3*big)*(w.n?.66+.2*R():1),r:r*(1.1-.2*big)});w.n++};
 let slid=-9;H.on((what,d)=>{const a=d?.arm;
  if(what==='flood'){for(const k in was)was[k].n=0;play('flood',d.at,{g:1,far:16})}
  else if(what==='breaks')some('breaks',a,a.base||a.home,1);
  /* the hand is on it: the fingers take .15 s to shut, and the sound is tightest then */else if(what==='lands')some('shuts',a,a.grip||a.home,1);
  else if(what==='slides'){/* it fights: one of them slips and grips again */const t=T();if(t-slid>.55+.5*R()){slid=t;const p=a.grip||a.home;play('shuts',p,{g:.5,r:1.16})}}
  else if(what==='torn')some('lets',a,a.grip||a.home,1.2,.86);else if(what==='lets')some('lets',a,a.grip||a.home,1);else if(what==='sinks')some('sinks',a,a.base||a.home,1)})}
