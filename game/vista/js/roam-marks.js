// WHAT THE GROUND SHOWS, when men of more than one kind strike at the same time: fx.mark() knows two places at once (gpu/ground-mark.js), and whoever calls it last has it alone. Here every kind hands in its own, and they are shown together.
//   give(fx,who,[[owner,{..as for mark()..}],...],raw)   once a picture, from each kind      free(fx)  how many places are left just now
const all=new WeakMap(),of=fx=>{let m=all.get(fx);if(!m)all.set(fx,m={by:new Map(),S:[{},{}],on:false});return m};
export const free=fx=>{let n=2;for(const L of of(fx).by.values())n-=L.length;return Math.max(0,n)};
export function give(fx,who,list,raw){const m=of(fx),S=m.S,had=m.by.get(who);if(!list.length&&!had?.length&&!S.some(s=>s.who===who))return;m.by.set(who,list);const L=[...m.by.values()].flat();
 for(const s of S){if(s.q&&!L.some(l=>l[0]===s.q))s.q=null;/* each fades by the hand of the kind it belonged to */if(!s.q&&s.who===who&&(s.k=Math.max(0,(s.k||0)-raw*6))<=0)s.who=null}
 for(const [q,M] of list){const s=S.find(s=>s.q===q)||S.find(s=>!s.q&&!(s.k>0))||S.find(s=>!s.q);if(s){s.q=q;s.who=who;s.k=1;s.m=M}}
 const [a,b]=S;if(!(a.k>0||b.k>0)){if(m.on){m.on=false;fx.mark(null)}return}m.on=true;fx.mark({...(a.m||b.m),k:a.k||0,...(b.k>0?{and:{...b.m,k:b.k}}:{})})}
