// E, the one key for his hands: it takes up a weapon or a relic, opens the chest, and whatever else somebody offers here. The nearest thing within reach has it, and only that one shows the letter.
// (Q uses the relic: fight-arms.js. The middle mouse button opens the inventory: ui-inventory.js.)
//   offer(()=>({d,thing,act}) or null)   something he can do where he stands: d metres away from him, act() does it. Gives back what takes the offer away again
//   beside(p,at,w,d), REACH             how far he is from a chest, whichever side of it he is on, and from how far he opens it
//   nearest()                            the one the key means now, or null
//   lying(A)                             offers the weapons and the relics on the ground, of an Armed that has its skills
//   goes(A,t)                            where that weapon goes: {h,bag,says}
import {HANDS} from './weapons.js';
const offers=new Set();
// A chest opens from any side of it. beside: metres from its walls, 0: against them (at: {x,z,yaw} of its middle; w, d: half as wide and half as deep as it is, metres). Within REACH he can open it
export const REACH=1.6,beside=(p,at,w,d)=>{const x=p.x-at.x,z=p.z-at.z,s=Math.sin(at.yaw),c=Math.cos(at.yaw);return Math.hypot(Math.max(0,Math.abs(x*c-z*s)-w),Math.max(0,Math.abs(x*s+z*c)-d))};
export const offer=fn=>{offers.add(fn);return()=>offers.delete(fn)};
export function nearest(){let b=null;for(const f of offers){const q=f();if(q&&!(b?.d<=q.d))b=q}return b}

// What needs both hands takes both. Anything else goes into an empty hand, the left first, or into the bag. Where there is no bag (fight.html, gpu-weapons.html, ?bag=0) it changes places with what the hand he struck with last holds
export function goes(A,t){const H=A.hands,word=h=>h==='l'?'left':'right';if(H.kit.weapons[t.id].hands==='two')return{h:'r',says:'both hands'};
 const fit=HANDS.filter(h=>H.fits(h,t.id)),h=fit.find(h=>!H[h].thing);if(h)return{h,says:word(h)+' hand'};
 if(A.bag?.swaps)return{bag:true,says:A.bag.room?'into the bag':'the bag is full'};
 const k=fit.includes(A.last)?A.last:fit[0];return{h:k,says:'swap '+word(k)}}

export function lying(A){const F=A.F,H=A.hands,S=A.skills,R=S.relic,far=t=>Math.hypot(t.at.x-F.pos.x,t.at.z-F.pos.z),
  /* in the grip of an enemy, or falling, he picks nothing up */can=()=>!F.fallen&&F.rig.mode==='game'&&!A.pick&&F.state!=='held'&&F.state!=='plunge';
 A.last='r';A.on((k,d)=>{if(k==='swing'&&HANDS.includes(d.hand))A.last=d.hand});
 const weapon=()=>{const n=H.near(F.pos);return n.l&&(!n.r||far(n.l)<=far(n.r))?n.l:n.r};
 offer(()=>{const t=can()&&weapon();return t?{d:far(t),thing:t,act:()=>A.soon(()=>{/* asked for in the middle of a stroke: it may be gone by now, or he */const n=H.near(F.pos);if(n.l!==t&&n.r!==t)return;const g=goes(A,t);if(!g.bag)return A.bend(g.h,t);const q=A.bag.pick('weapon',t);if(!q.ok)F.hud.caption(q.why,'',2)})}:null});
 offer(()=>{const t=can()&&R.near(F.pos);return t?{d:far(t),thing:t,relic:true,act:()=>S.take()}:null})}
