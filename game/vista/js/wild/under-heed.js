/* WHO LIVES IN THE BREATH HEEDS IT (design/world/deep/creatures.md, in the Breath, 2). When the wind stops where one of them is, it stops what it is doing, for a second; then it makes for the nearest ground the water does not reach, and nothing of it is for him any more. There it waits, its eyes on him, until the bed is dry, and goes back to what it was about: to its seat, or after him. Who does not get there is struck like him (js/deep/breath.js: takes).
   It goes for every creature of every pack in the stretches of the wave, whatever kind it is (a new one needs nothing for it), but not in the Swallow, where the water is spent. Packs only: who stands alone (roam-lone.js) has to know it by himself.
     a blow already begun    is brought to its end, so that it can be read; no new one is begun
     beside him on a rib     he may not have the rib for nothing: once the water stands, one he comes as near as DEFENDS bites if it can from where it is
   How: as long as it heeds, its table says another `held` (roam-beast.js: where it goes instead of by the rules). The crabs go in their own way, sideways at their best pace; whoever has no way of its own gets an order like any other and runs */
import {N} from '../deep/numbers.js';
const hyp=Math.hypot,R=Math.random,cl=(x,a,b)=>Math.max(a,Math.min(b,x)),turn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
export const HEED={stops:1/* second */,late:.35/* not all at the same moment */,far:32/* metres along the pipe it looks for a rib */,clear:.3/* so far may the front come up on it */,defends:2.2,pace:3.6/* metres a second it reckons with */};
export class Heed{
 constructor(B){this.B=B;this.on=new Map()/* creature: {t,late,to,K} */}
 // the nearest place to (x,z) in the pipe, if the water strikes there; else null
 wet(x,z){const q=this.B.near(x,z);return!q||q.out>.5||q.part.kind==='spent'?null:q}
 // does the front itself not reach whoever stands there
 safe(x,z,y){const q=this.wet(x,z);if(!q)return true;const l=this.B.surface(q.part,q.s,q.part.W.at(q.s-q.part.off).y,x,z,N.crest/N.bed);return l===null||l-y<HEED.clear}
 // where it could go: along the crest of a rib, round a hump, over the rim of a bowl
 spots(b,q){const {B}=this,L=[];for(const r of B.ribs){if(Math.abs(r.s-q.s)>HEED.far)continue;for(const e of [0,.55,-.55]){const c=B.at(r.s+e),h=r.p.half(r.s-r.p.off)-.9,u=cl(q.u,-h,h);for(let k=-9;k<=9;k++){const v=u+k*.6;if(Math.abs(v)<=h)L.push([c.x-c.dz*v,c.z+c.dx*v])}}}
  for(const h of q.part.humps)for(let k=0;k<8;k++)L.push([h.x+Math.sin(k*.785)*h.of[0]*.62,h.z+Math.cos(k*.785)*h.of[0]*.62]);
  if(q.part.kind==='rims')for(const r of q.part.rooms){const a=Math.atan2(b.x-r.x,b.z-r.z);for(const e of [.5,1.3])for(let k=-4;k<=4;k++)L.push([r.x+Math.sin(a+k*.3)*(r.r+e),r.z+Math.cos(a+k*.3)*(r.r+e)])}return L}
 finds(b,q){const {W}=b,y=W.y(b.x,b.z);if(y!==null&&this.safe(b.x,b.z,y))return[b.x,b.z];const near=[...this.on].filter(([o,h])=>o!==b&&h.to&&o.lives),/* the nearest, but one farther up the pipe before one where the water is sooner than it */cost=p=>{const d=hyp(p[0]-b.x,p[1]-b.z),o=this.B.near(...p);return d+(o?Math.max(0,d/HEED.pace+.5+this.B.since(q.s)+(o.s-q.s)/N.speed)*10:0)},L=this.spots(b,q).map(p=>[cost(p),p]).sort((a,c)=>a[0]-c[0]);let best=null,least=1e9;for(const [c,p] of L){if(c>=least)break;const h=W.y(...p);if(h===null||!this.safe(...p,h)||!W.on(...p,.3)||near.some(([o,e])=>hyp(e.to[0]-p[0],e.to[1]-p[1])<(b.K.apart+o.K.apart)*.42))continue;/* the flank of a rib is steep, and no straight way by the rules of a pack, though it gets up there: that alone must not send it to the next one */const d=c+(W.line(b.x,b.z,...p)?0:4);if(d<least){least=d;best=p}}return best}
 begins(b,s){const K=b.K,own=K.own,h={n:this.B.wave(s),t:0,late:HEED.late*R(),to:undefined,K};this.on.set(b,h);/* its own words but for this one. They stay its own: hurt and dies look for theirs in here as well */b.K=Object.assign(Object.create(K),{own:{...own,held:(q,dt)=>this.held(q,dt,h,own)}})}
 ends(b,h){this.on.delete(b);b.K=h.K;b.order=null;if(b.b)b.b.goes=false;b.cool=Math.max(b.cool,.6)}
 // in metres, for this moment. null: by the rules
 held(b,dt,h,own){const S=b.state,c=b.b,H=c?.herd;if(!b.lives||S==='hurt'||S==='fly'||S==='down'||S==='up'||S==='rise'||S==='land')return null;if(S==='strike')return own?.held?.(b,dt)??null;/* out of the sand first */if(H?.stirs&&c.deep>0){c.deep=Math.max(0,c.deep-dt/.5);H.stirs(b,dt);return[0,0]}if(S==='alert')b.free_();
  const to=h.to;if(h.t<HEED.stops+h.late||!to){/* it stands and harks down the pipe */const q=this.B.near(b.x,b.z),d=q&&this.B.at(q.s);b.order={pose:'watch',look:d?Math.atan2(d.dx,d.dz):null};if(!H?.sideways)return null;b.speed=0;b.state='stay';c.goes=false;return[0,0]}
  const ex=to[0]-b.x,ez=to[1]-b.z,e=hyp(ex,ez);b.order=e>.35?{x:to[0],z:to[1],pace:'run',stop:.25}:{pose:'watch',look:'hero'};if(H?.runs)return H.runs(b,dt,ex,ez,.25,true);if(H?.sideways){const far=e>.25+(c.goes?0:.25);return H.sideways(b,dt,far,ex,ez,e,!far)}return null}
 // once in every picture. packs: those of the ground he is on
 step(dt,packs,F){const {B,on}=this;let asks=1;for(const k of packs)for(const b of k.all){let h=on.get(b);if(!b.lives||b.absent){if(h)this.ends(b,h);continue}const q=this.wet(h?.to?.[0]??b.x,h?.to?.[1]??b.z)||this.wet(b.x,b.z);if(!q){if(h)this.ends(b,h);continue}
   /* seconds since its own wave came by there, or until it does: where it goes the stillness may not have begun yet */const t=h?B.run(q.s)-h.n*N.every:B.since(q.s);if(!h){if(!(t>=-N.warn&&t<0)||b.iced)continue;this.begins(b,q.s);h=on.get(b)}else if(t>N.stands+N.runs_off*.85){this.ends(b,h);continue}
   if(!b.iced)h.t+=dt;/* the way is looked for while it still stands, for one of them in a picture */if(h.to===undefined&&asks-->0)h.to=this.finds(b,q);
   b.due=null;if(b.b)b.b.due_=null;/* nobody strikes now, but to keep its place */const p=F.pos;if(!(t>.6&&hyp(p.x-b.x,p.z-b.z)<HEED.defends&&h.to&&hyp(h.to[0]-b.x,h.to[1]-b.z)<.6))b.cool=Math.max(b.cool,.5)}
  for(const [b,h] of on)if(!packs.some(k=>k.all.includes(b)))this.ends(b,h)}
}
