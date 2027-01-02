/* THE BREATH'S OWN WAVE, its rules, without a picture (drawn: gpu/wild/under-breath.js). One clock and one line for the whole pipe, from the foot of the Gills up to the Last Step, along the ways of the sheet (net.js: WAVE, the stretches it runs through, the topmost first). Everything else is asked of it: sound, light, water, creatures.
   ALL NUMBERS are those of design/world/deep/stretches.json (breath), as js/deep/numbers.js has them. (mine) is said there beside each that the sheet leaves open.
   Every N.every seconds it bursts out at the foot and runs up, TOWARD whoever goes in, N.speed metres a second. The pipe is longer than one round: two of them can be under way at once.
     s            metres from the door down along the line: near(x,z) => {s,u,part} or null, at(s) => {x,z,y,dx,dz} (y: the bed without its ribs; dx,dz: down the pipe)
     since(s)     seconds since the front came by there; less than nothing, from -N.warn to 0: the stillness before it. Else it counts on until the next
     wind(s)      1 it blows out of the pipe, up toward the door; 0 still; less than nothing: the air is drawn down toward the water, the other way
     level(x,z)   how high the sea stands there now, or null      dry(x,z): is it a place the water does not reach
     shine(s)     0 to 1: how much the foam in the ribs still shines
   What it does to him and to everybody: takes(). Where: spent in the Swallow, nothing; the bowls of the Blisters, 8 and back on to the rim; everywhere else N.hit and N.carries metres up the pipe. Once in a wave. On a rib, on a rim, on the island of the Window: nothing */
import {way,cl,ss} from './pipe.js';import {N} from './numbers.js';import {NET,WAVE} from './net.js';import {breath,EVERY,LIGHT} from '../steps-tide.js';
const hyp=Math.hypot,BOWL=8,RUN=4.6,SHIFT=.12/* the bed of glass lies so much deeper than the line, as in the trial */;
/* ONE CLOCK WITH THE SEA. What goes up this pipe is what comes up out of the Last Step: when the front is at the door, the tide of the Drowned Steps is at the second of its breath at which the wave stands up in the hole (CAME, asked of that file itself). sea: the time the tide goes by. Between two great breaths that sea only sighs, the same every LIGHT seconds; QUIET: so many seconds before the front is at the door one may be as well so many sighs farther on or back, and nobody sees it */const CAME=EVERY-breath(0).after,QUIET=[EVERY+CAME-47,EVERY+CAME-24];
/* humps of rock that stand in the middle of a round floor, and are no bar across it: [radius of the level top, slope, height] */export const HUMP={great_blister:[2.2,2.5,1.8],well_floor:[6,3,1.3]};
/* the ribs of a stretch as its way needs them: those that go across, and the humps. beyond(node) is not asked here: a rib on a joint stands only if the stretch behind it has one there too */
export function ribs(id){const R=(NET[id].ribs||[]),last=Object.values(NET),across=[],humps=[];for(const [x,z] of R){const q=NET[id].rooms.find(r=>HUMP[r.id]&&hyp(r.at[0]-x,r.at[1]-z)<4);if(q){humps.push({x,z,of:HUMP[q.id],y:q.y});continue}const on=NET[id].joins.find(j=>hyp(j[1]-x,j[2]-z)<.5);if(on&&(on[0].startsWith('mouth')||last.some(o=>o!==NET[id]&&o.joins.some(j=>j[0]===on[0])&&!(o.ribs||[]).some(r=>hyp(r[0]-x,r[1]-z)<.5))))continue;across.push([x,z])}return{across,humps}}
export const humped=(H,x,z)=>{let y=0;for(const h of H)y=Math.max(y,h.of[2]*cl((h.of[0]+h.of[1]-hyp(h.x-x,h.z-z))/h.of[1]));return y};
export class Breath{
 constructor(land,door){this.N=N;this.parts=[];let off=0;const here=p=>[...land.here(p[0],p[1]),p[2]];WAVE.forEach((id,n)=>{const S=NET[id],P=S.paths[0].map(here),up=NET[WAVE[n-1]]?.paths[0],down=NET[WAVE[n+1]]?.paths[0],[a,b]=door.dir,out=t=>[door.x+a*t,door.z+b*t,door.y],L=n?P:[out(-1),out(2.6),...P.slice(1)],R=ribs(id),W=way({points:L,before:up?here(up.at(-2)):null,after:down?here(down[1]):null,ribs:R.across.map(p=>land.here(...p))});
   const rooms=S.rooms.filter(r=>!r.side).map(r=>{const [x,z]=land.here(...r.at);return{id:r.id,x,z,y:r.y,r:r.r,s:W.near(x,z)?.s??0}}),p={id,W,off,len:W.length,rooms,humps:R.humps.map(h=>{const [x,z]=land.here(h.x,h.z);return{...h,x,z}}),kind:id==='blisters'?'rims':n?'full':'spent',
    half:s=>{let h=S.width/2;if(!n)h=door.half+(h-door.half)*ss(4,10,s);for(const r of rooms){const e=s-r.s;if(Math.abs(e)<r.r)h=Math.max(h,Math.sqrt(r.r*r.r-e*e))}return h}};this.parts.push(p);off+=W.length});this.length=off;this.ribs=this.parts.flatMap(p=>p.W.ribs.map(s=>({s:s+p.off,p})));/* there has always been one before this one */this.t=N.every*40;this.hit=-1;this.push=0;this.way=[0,0];this.met=new WeakMap()}
 part(s){return this.parts.find(p=>s<p.off+p.len)||this.parts.at(-1)}
 near(x,z){let b=null,d=1e9;for(const p of this.parts){const q=p.W.near(x,z);if(!q)continue;const e=Math.abs(q.u)-p.half(q.s)+q.o*2;if(e<d){d=e;b={s:q.s+p.off,u:q.u,part:p,out:e}}}return b}
 at(s){const p=this.part(s);return p.W.at(cl(s-p.off,0,p.len))}
 /* he has come in by the door of this dungeon: he meets the first one about halfway round the Swallow (the sheet), where it costs him nothing. sec: seconds he needs to there at the sheet's running pace. With the sea over him it is only moved by whole sighs (chooses), so that somewhere between four and six eighths of the way round as a rule; and if a great breath is just going on, he meets that one, and the next is moved when it is over */
 begin(s=this.parts[0].len/2,sec=s/RUN){const E=sec+s/N.speed;this.hit=-1;if(this.tied)this.waits={E,t:0};else this.t=Math.ceil(this.t/N.every)*N.every+N.every+this.length/N.speed-E}
 chooses(dt){const w=this.waits,e=N.every,left=((-this.run(0))%e+e)%e,calm=l=>l>QUIET[0]&&l<QUIET[1];w.t+=dt;if(!calm(left))return;let b=left,d=1e9;for(let k=-3;k<4;k++){const l=left+k*LIGHT,o=Math.abs(l-w.E+w.t);/* and the wind has not stopped yet where he is by now */if(calm(l)&&l-w.t*RUN/N.speed>N.warn+.5&&o<d){d=o;b=l}}this.t+=((left-b)%e+e)%e;this.waits=null}
 /* the tide as it stands is where this clock begins */ties(now){this.tied=N.every===EVERY;if(this.tied)this.t=N.every*40+this.length/N.speed+now.after}
 get sea(){return this.run(0)+CAME}
 run(s){return this.t-(this.length-s)/N.speed}
 wave(s){return Math.floor((this.run(s)+N.warn)/N.every)}
 since(s){return this.run(s)-this.wave(s)*N.every}
 shine(s){let q=this.since(s);if(q<0)q+=N.every;return.34+.66*ss(0,.4,q)*Math.exp(-q*2.8/Math.max(N.shine,1))}
 wind(s){const q=this.since(s);return q<0?1-ss(0,.45,q+N.warn)-.45*ss(-N.warn+1.1,-.6,q):ss(N.stands+N.runs_off-1,N.stands+N.runs_off+2.5,q)}
 // 0 to 1 and, at the front, more: how full the bed is
 full(s,q=this.since(s)){if(q<=0)return 0;const up=ss(0,.28,q)*(1+(N.crest/N.bed-1)*Math.exp(-q*1.5));return q<N.stands?up:up*(1-ss(0,N.runs_off,q-N.stands))}
 bowl(p,x,z){return p.rooms.find(r=>HUMP[r.id]&&hyp(r.x-x,r.z-z)<r.r-.5)}
 surface(p,s,y,x,z,k=this.full(s)){if(k<=.02)return null;if(p.kind==='rims'&&!this.bowl(p,x,z))return y-2+1.85*Math.min(1,k);return y-SHIFT+k*N.bed*(p.kind==='spent'?N.spent:1)}
 level(x,z){const q=this.near(x,z);if(!q||q.out>.3)return null;return this.surface(q.part,q.s,q.part.W.at(q.s-q.part.off).y,x,z)}
 /* is it dry there when the wave stands: a rib, a rim, the island */dry(x,z,y){const q=this.near(x,z);return!q||q.part.kind==='spent'||(this.surface(q.part,q.s,q.part.W.at(q.s-q.part.off).y,x,z,1)??-99)-y<.4}
 // p: {x,y,z}. Does the front strike him at this moment: null or {dmg,way:[x,z],metres}
 strikes(p){const q=this.near(p.x,p.z);if(!q||q.part.kind==='spent')return null;const t=this.since(q.s);if(!(t>0&&t<1.2)||q.out>.5)return null;const b=q.part.W.at(q.s-q.part.off),l=this.surface(q.part,q.s,b.y,p.x,p.z);if(l===null||l-p.y<=.4)return null;const n=this.wave(q.s),B=this.bowl(q.part,p.x,p.z);if(q.part.kind==='rims'&&B){const a=p.x-B.x,c=p.z-B.z,d=hyp(a,c)||1;return{n,dmg:BOWL,way:[a/d,c/d],metres:Math.min(N.carries,Math.max(1,B.r-1.2-d))}}return{n,dmg:N.hit,way:[-b.dx,-b.dz],metres:N.carries}}
 takes(dt,F,beasts=[]){const p=F.pos,h=this.strikes(p);this.level_=this.level(p.x,p.z);if(h&&h.n!==this.hit&&!F.fallen){this.hit=h.n;this.push=h.metres;this.way=h.way;if(F.wound(...h.way,{dmg:h.dmg,big:.3,again:true}))F.note('the wave',{hp:F.hp})}
  if(this.push>0){const l=Math.min(this.push,dt*(1.5+4*this.push/N.carries)),was={x:p.x,z:p.z};this.push-=l;p.x+=this.way[0]*l;p.z+=this.way[1]*l;F.arena.keep(p,.42,was);/* not up a rib: there it lets go of him */if(this.dry(p.x,p.z,F.arena.y(p.x,p.z)??p.y))this.push=0}
  /* whoever lives there and is caught loses half of its health and is thrown back */for(const q of beasts){if(!q.lives||q.iced||!(q.hp>0))continue;const h=this.strikes(q);if(!h||this.met.get(q)===h.n)continue;this.met.set(q,h.n);q.pack?.struck?.(q);q.bumped?.(q.K.hp*.5,h.way)}}
 get pace(){return 1-(1-N.wade)*cl((this.depth-.12)/.55)}
 step(dt){this.t+=dt;if(this.waits)this.chooses(dt)}
}
