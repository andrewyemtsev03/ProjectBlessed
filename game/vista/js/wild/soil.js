/* THE GROUND OF THE OPEN COUNTRY: the sum of js/grey/ground.js, with places built by hand set into it. The workers and the page use the same one, so what is seen and what he stands on cannot differ. No three in here.
   RAISED: a walk of stone that leaves a way and runs out level while the land falls away under it, with a round floor at its end (js/wild/dress/*.js, raised). It lies on the land's own net, so squares, shadows, water and his feet know it like any hill; whoever asks how far one is from its edge: deck()
   A place set in (gpu/wild/patch.js) is {id, box:[x0,z0,x1,z1], cell, n:[nx,nz], H}: a net of heights of its own, finer than the land's. Its box lies on the land's net (2.5 m), and along its rim its heights are those of the land: so the two meet without a step or a gap */
import {Ground,LAY} from '../grey/ground.js';import {STRETCHES} from './dress/plan.js';
export class Soil extends Ground{
 constructor(...a){super(...a);this.sets=[];this.holes=[];this.walks=STRETCHES.flatMap(s=>s.raised||[]).map(w=>{const L=w.line.map(p=>p.slice()),s=[0];L[0][2]??=super.height(L[0][0],L[0][1]);for(let i=1;i<L.length;i++)s.push(s[i-1]+Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]));const X=[...L.map(p=>p[0]),w.end.at[0]],Z=[...L.map(p=>p[1]),w.end.at[1]],r=w.end.r+34;return{...w,line:L,s,box:[Math.min(...X)-r,Math.min(...Z)-r,Math.max(...X)+r,Math.max(...Z)+r]}})}
 /* the raised walk near a spot: {w, d metres beyond its edge (below nought on it), y how high it lies there, s metres along it} or null */
 deck(x,z){for(const w of this.walks){const b=w.box;if(x<b[0]||z<b[1]||x>b[2]||z>b[3])continue;let d=1e9,y=0,s=0;for(let i=1;i<w.line.length;i++){const a=w.line[i-1],c=w.line[i],X=c[0]-a[0],Z=c[1]-a[1],t=Math.min(1,Math.max(0,((x-a[0])*X+(z-a[1])*Z)/(X*X+Z*Z))),e=Math.hypot(x-a[0]-X*t,z-a[1]-Z*t)-w.half;if(e<d){d=e;y=a[2]+(c[2]-a[2])*t;s=w.s[i-1]+(w.s[i]-w.s[i-1])*t}}const e=Math.hypot(x-w.end.at[0],z-w.end.at[1])-w.end.r;const u=Math.max(7-Math.abs(e-d),0);/* no sharp corner where the walk meets its round floor */if(e<d){y=w.line.at(-1)[2];s=w.s.at(-1)}return{w,d:Math.min(d,e)-u*u/28,y,s}}return null}
 // the land with its walks: a level top, then a face of broken rock. It grows out of the way over its first metres
 raise(x,z,h){const q=this.deck(x,z);if(!q||q.d>32)return h;const k=Math.min(1,Math.max(0,(q.s-5)/9)),n=Math.sin(x*.53+z*.21)*Math.sin(z*.47-x*.17),m=Math.sin(x*1.31-z*.9)*Math.sin(z*1.17+x*.4),e=1.5+.7*m,d=Math.max(0,q.d-e),t=q.y-d*(2.5+.7*n)-Math.max(0,q.d)*.16,o=q.d<=.2?q.y:Math.max(h,t);return h+(o-h)*k*k*(3-2*k)}
 setIn(s){this.sets=this.sets.filter(o=>o.id!==s.id);this.sets.push(s);this.holes=this.sets.map(o=>o.box);this.kept.clear()}
 set(x,z){for(const s of this.sets){const b=s.box;if(x>b[0]&&z>b[1]&&x<b[2]&&z<b[3])return s}return null}
 // the height of its own triangles, each field cut the same way as the land's
 on(s,x,z){const u=(x-s.box[0])/s.cell,v=(z-s.box[1])/s.cell,i=Math.min(s.n[0]-2,Math.floor(u)),j=Math.min(s.n[1]-2,Math.floor(v)),f=u-i,g=v-j,o=j*s.n[0]+i,H=s.H,b=H[o+1],c=H[o+s.n[0]];if(f+g<=1){const a=H[o];return a+(b-a)*f+(c-a)*g}const d=H[o+s.n[0]+1];return d+(c-d)*(1-f)+(b-d)*(1-g)}
 height(x,z){const s=this.sets.length&&this.set(x,z);return s?this.on(s,x,z):this.walks.length?this.raise(x,z,super.height(x,z)):super.height(x,z)}
 ground(x,z){const s=this.sets.length&&this.set(x,z);return s?this.on(s,x,z):super.ground(x,z)}
 /* the country's own ground there, whatever is set in */
 lay(x,z){return super.height(x,z)}
 /* nobody steps over the edge of a raised walk. It stops him a step before it, so that he runs along its walls and is not caught by their ends */
 barred(x,z){const q=this.walks.length&&this.deck(x,z);if(q&&q.d>-.7&&q.d<4&&q.s>14&&q.y-super.height(x,z)>1.6)return'the edge';return super.barred(x,z)}
 /* water of a lake or a river there, or null; not the sea. Needs no height of the ground */
 running(x,z){const g=this.ground;this.ground=NONE;const w=this.water(x,z);this.ground=g;return w}
}
const NONE=()=>1;
// metres on the plan's net nearest to v
export const net=v=>Math.round(v/LAY.cell)*LAY.cell;
