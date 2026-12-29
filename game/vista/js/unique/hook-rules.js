// THE RULES of the Widow's Hook: when, how far, whom. Plain numbers, no three.js, no page (tools/vista/weapons/widowhook/test.mjs). Seconds of the game after the click, metres, radians.
import {sees} from '../scattergun.js';
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k,turn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),D=Math.PI/180;
export const HOOK={reach:7.5,near:.3,most:12,half:105*D,        // how far, from where on, how many at most, how far to either side
 release:.26,sweep:.72,snap:.78,taut:.84,land:1.35,end:1.70,              // whirl | sweep | it finds him who is farthest out, snaps straight (snap) and he plants himself | haul | they lie there, the chain comes home
 stop:.09,                                                       // so long the picture holds as it snaps straight
 high:1.0,damage:[34,44],weight:2,
 slots:{near:1.52,step:.40,least:.30,wide:.95},                  // where they land: how far before him, the second row behind the first, how far apart, how wide the fan gets
 open:1.3,rest:.2};                                              // so long they lie open to the sword; what hangs from his fist at rest
export const phaseOf=t=>t<HOOK.release?'windup':t<HOOK.sweep?'sweep':t<HOOK.taut?'taut':t<HOOK.land-.02?'haul':t<HOOK.land+.1?'land':'recover';
// how far round it is after t seconds, 0..1. It gathers way and leaves with all of it
export const swept=t=>{const k=cl((t-HOOK.release)/(HOOK.sweep-HOOK.release));return mix(k,ss(0,1,k),.45)};
export const azimuth=(t,face)=>face+HOOK.half*(1-2*swept(t));
// how far the chain gets at every angle: iron does not go through stone, nor through anything that does not give. N spokes from his left to his right
export const SPOKES=85,WIDE=1.3,DROP=1.5;
export function spokes(arena,p,face,solid=[],open=[]){let L=[];const W=6,low=[],step=2*HOOK.half/(SPOKES-1);let raw=[];for(let i=0;i<SPOKES;i++){const a=face+HOOK.half-i*step,x=Math.sin(a),z=Math.cos(a);let r=HOOK.reach,on=p.y,gap=false;/* it goes along over the ground, up a stair and down a slope: only what rises before it is a wall */for(let s=.36;s<HOOK.reach;s+=.12){const X=p.x+x*s,Z=p.z+z*s,g=arena.y(X,Z);if(g!==null?g-on>(gap?1:.55):arena.top(X,Z)>on+1||false){r=s;break}if(g!==null){if(arena.on(X,Z)||!(arena.top(X,Z)>g+1))on=g;else{r=s;break}}gap=g===null}
  for(const g of solid){const dx=g.x-p.x,dz=g.z-p.z,on=dx*x+dz*z,off=Math.abs(dx*z-dz*x);if(on>0&&off<g.r)r=Math.min(r,on-Math.sqrt(g.r*g.r-off*off)+.12)}raw.push(Math.max(.8,r))}
 /* a post, a lantern, a grave stone: iron on a chain goes over it and only strikes sparks. A thing has to be so wide (metres) to stop it */const met=raw.map((r,i)=>r<HOOK.reach-.05&&r),stone=raw.map((r,i)=>r<HOOK.reach-.05&&!solid.some(g=>Math.abs(turn(Math.atan2(g.x-p.x,g.z-p.z),face+HOOK.half-i*step))<Math.asin(Math.min(1,g.r/Math.max(g.r,Math.hypot(g.x-p.x,g.z-p.z))))));for(let i=0;i<SPOKES;){if(!stone[i]){i++;continue}let j=i,w=0;while(j<SPOKES&&stone[j]&&(j===i||Math.abs(raw[j]-raw[j-1])<.8))w+=raw[j++]*step;if(w<WIDE)for(let k=i;k<j;k++)raw[k]=HOOK.reach;i=j}
 /* whom he can see it gets to, whatever ledge lies between */for(const g of open){const d=Math.hypot(g.x-p.x,g.z-p.z)+.5,k=(HOOK.half-turn(Math.atan2(g.x-p.x,g.z-p.z),face))/step;for(let i=Math.max(0,Math.floor(k-W-4));i<=Math.min(SPOKES-1,k+W+4);i++)raw[i]=Math.max(raw[i],Math.min(d,HOOK.reach))}
 /* it is drawn in before the thing and let out after it in one round line, never beyond what stands there: the nearest of its neighbours, and those evened out twice over no wider a stretch */const run=(A,w,g)=>A.map((_,i)=>g(A.slice(Math.max(0,i-w),i+w+1))),avg=q=>q.reduce((a,b)=>a+b,0)/q.length;L=run(run(run(raw,W,q=>Math.min(...q)),W/2,avg),W/2,avg);
 /* how high the ground is under its way, in one round line too: no steps, and over a gap it goes on as it was */for(let i=0;i<SPOKES;i++){const a=face+HOOK.half-i*step,q=[];for(let s=-1;s<=1;s++)for(let r=-1;r<=1;r++){const b=a+s*.06,l=L[i]+r*.35,g=arena.y(p.x+Math.sin(b)*l,p.z+Math.cos(b)*l);if(g!==null&&Math.abs(g-p.y)<2.4)q.push(g)}low.push(q.length?avg(q):low.at(-1)??p.y)}const lows=run(run(run(low,3,q=>Math.max(...q)),4,avg),4,avg);
 
 return{r:L,y:lows,met}}
const spoke=(S,k,of='r')=>{const q=cl(k)*(SPOKES-1),i=Math.min(SPOKES-2,q|0);return mix(S[of][i],S[of][i+1],q-i)};
// where the eye of the hook is. from: where it hung when he began. Gives [x,y,z], and which way is out and which way it goes
export function headAt(t,p,face,S,hand,from){const R=HOOK.release;if(t<R){/* once round over his head, the way it will go */const k=t/R,a=face+HOOK.half+2*Math.PI*.92*(1-k)**1.15,r=mix(.45,1.75,k*k),y=hand[1]+mix(.15,.75,ss(0,.45,k))*(1-ss(.62,1,k))-.05,w=ss(0,.42,k),P=[hand[0]+Math.sin(a)*r,y,hand[2]+Math.cos(a)*r];return{p:from?P.map((v,i)=>mix(from[i],v,w)):P,a}}
 const k=swept(t),a=azimuth(t,face),r0=Math.hypot(hand[0]-p.x,hand[2]-p.z)+1.5,r=mix(Math.min(r0,spoke(S,0)),spoke(S,k),1-(1-cl((t-R)/.17))**2),x=p.x+Math.sin(a)*r,z=p.z+Math.cos(a)*r,G=spoke(S,k,'y'),y=Math.max(G+.62,G*.8+p.y*.2+mix(1.35,HOOK.high,ss(0,.3,k))+.10*Math.sin(k*Math.PI));return{p:[x,y,z],a,r}}
// may it have him at all? 'no' (too far, too near, another level), 'covered', or 'yes'
export function reachable(arena,p,g){const d=Math.hypot(g.x-p.x,g.z-p.z);if(d<HOOK.near||d-g.r>HOOK.reach||Math.abs(g.y-p.y)>1.3+.3*d)return'no';return sees(arena,p,g)?'yes':'covered'}
// on which side of the iron is he, now that it has come round to azimuth a? 'out' of the fan, 'before' it, or 'after' it. Whoever was before it and is after it has met it, however the two moved and however few pictures there are
export const sideOf=(p,g,face,a)=>{const o=turn(Math.atan2(g.x-p.x,g.z-p.z),face);return Math.abs(o)>HOOK.half?'out':o>a-face?'after':'before'};
// where each of them comes to lie. L: [{x,z}] in the order the chain has them, left to right. A fan before him, two rows when there are many, never crossing each other's way
export function slots(p,face,L){const n=L.length,Q=HOOK.slots,o=L.map(g=>turn(Math.atan2(g.x-p.x,g.z-p.z),face)),mid=cl(o.reduce((a,b)=>a+b,0)/(n||1)*.45,-.6,.6),half=Math.min(Q.wide,Q.least*(n-1));return L.map((g,i)=>{const a=face+mid+(n>1?half*(1-2*i/(n-1)):0),r=Q.near+(n>3?(i%2)*Q.step:.12*(i%2));return[p.x+Math.sin(a)*r,p.z+Math.cos(a)*r]})}
// from where he is towards his place, as far as there is ground he could walk on: never through a wall, never over an edge. Down from a bridge or a landing he may well be torn (DROP metres)
export function way(arena,a,to){const dx=to[0]-a.x,dz=to[1]-a.z,d=Math.hypot(dx,dz);let y=a.y??arena.y(a.x,a.z),ok=0;for(let s=.12;s<=d;s+=.12){const x=a.x+dx/d*s,z=a.z+dz/d*s,g=arena.y(x,z);if(g===null||y!==null&&(g-y>.6||y-g>DROP)||!arena.on(x,z,.12))break;ok=s;y=g}const k=d>0?(d-ok<.13?1:ok/d):1;return{to:[a.x+dx*k,a.z+dz*k],whole:k===1,metres:d*k}}
// the same, but round a post that stands in it: one step aside, where there is ground for it. Gives via, the corner, as well
export function round(arena,a,to){const w=way(arena,a,to);if(w.whole)return w;const dx=to[0]-a.x,dz=to[1]-a.z,d=Math.hypot(dx,dz)||1,x=dx/d,z=dz/d;for(const o of [.55,-.55,.95,-.95,1.4,-1.4]){const s=Math.min(d-.1,w.metres+.35),v=[a.x+x*s+z*o,a.z+z*s-x*o],u=way(arena,a,v);if(!u.whole)continue;const q=way(arena,{x:v[0],z:v[1]},to);if(q.whole)return{to,whole:true,metres:u.metres+q.metres,via:v}}return w}
// his own place if the way there is free; else the place nearest to it that he gets close to
export function best(arena,p,a,to){let b=null,k=-1e9;const own=Math.atan2(a.x-p.x,a.z-p.z),want=Math.atan2(to[0]-p.x,to[1]-p.z),r=Math.hypot(to[0]-p.x,to[1]-p.z);for(let i=0;i<=6;i++){const o=want+turn(own,want)*i/5,w=round(arena,a,[p.x+Math.sin(o)*r,p.z+Math.cos(o)*r]),v=-Math.hypot(w.to[0]-p.x,w.to[1]-p.z)-i*.04;if(v>k){k=v;b=w}if(!i&&w.whole)return w}return b}
// the haul itself: how far along he is after u of its time, and how fast. Slack out of the chain, then torn loose, and he still has some way on him as he comes down
export const haul=u=>{u=cl(u);const f=x=>x<.28?x*x/.56:x-.14;return f(u)/.86};
