// Footprints along the whole Lost Shore (js/place-shore.js). The beach is two hundred metres long, and one map over all of it would be too coarse to hold a heel. So the map of gpu/trail.js goes along with the hero: a square of SIZE metres about what the camera sees of him.
// Every spot of the world has its one place in it, the rest of x / SIZE and z / SIZE, so nothing is ever moved: when he walks on, the strip that falls out behind him is wiped and becomes the new ground in front. gpu/shore-paint.js reads it the same way, with a picture that repeats.
import * as THREE from 'three';import {Trail} from './trail.js';import {WET} from './frame.js';
export const FILES=['shore-trail'];
// SIZE: fifty, because the grain of a print comes from x*7.3+z*3.1 (gpu/trail.js) and must be the same on both sides of the seam. It goes along in steps of a 32nd, which are whole points of the map at every size. AHEAD: the picture's middle, seen from him
const SIZE=50,N32=32,STEP=SIZE/N32,AHEAD=[2,-3],mod=(v,n)=>(v%n+n)%n,sides=(v,r)=>v<r?[v,v+SIZE]:v>SIZE-r?[v,v-SIZE]:[v];
export class Tracks extends Trail{
 constructor(g,place,N,who){super(g,{...place,trail:{...place.trail,rect:[0,0,SIZE,SIZE]}},N);this.N=N;this.who=who;this.mid=null;const t=WET.tTrail.value;t.wrapS=t.wrapT=THREE.RepeatWrapping;this.wipe=g.draw('footprints wipe',FILES,{targets:['rg8unorm'],blend:'sub'})}
 // each mark goes to its place; one across the seam is set on both sides of it; one too far off is let go
 flush(){const m=this.mid,q=this.q,far=SIZE/2-1;this.q=[];if(m)for(const s of q)if(Math.abs(s[0]-m[0]*STEP)<far&&Math.abs(s[1]-m[1]*STEP)<far)for(const x of sides(mod(s[0],SIZE),s[3]*2.3))for(const z of sides(mod(s[1],SIZE),s[3]*2.3))this.q.push([x,z,s[2],s[3],s[4],s[5]]);while(this.q.length)super.flush()}
 // so many strips from the first on are wiped, across or along
 clean(p,i,n,along){const w=this.N/N32;for(let k=0;k<n;k++){const a=mod(i+k,N32)*w;if(along)p.setScissorRect(0,a,this.N,w);else p.setScissorRect(a,0,w,this.N);p.draw(3)}}
 // the square goes after him
 follow(p){const m=this.mid,at=[p.x+AHEAD[0],p.z+AHEAD[1]].map((v,i)=>m&&Math.abs(v/STEP-m[i])<.8?m[i]:Math.round(v/STEP));if(m&&at[0]===m[0]&&at[1]===m[1])return;const g=this.g,e=g.d.createCommandEncoder(),w=g.pass(e,'footprints',[this.t]);this.wipe.use(w,{});
  if(!m||Math.abs(at[0]-m[0])>=N32||Math.abs(at[1]-m[1])>=N32)w.draw(3);else for(const i of [0,1]){const d=at[i]-m[i];if(d)this.clean(w,d>0?m[i]+N32/2:at[i]-N32/2,Math.abs(d),i)}
  w.end();g.d.queue.submit([e.finish()]);this.mid=at;WET.uTrailR.value.set(at[0]*STEP,at[1]*STEP,SIZE,SIZE)}
 step(dt){const p=this.who();if(p)this.follow(p);super.step(dt)}
}
