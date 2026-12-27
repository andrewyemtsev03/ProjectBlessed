// The steam of the glassworks: where it rises and how thick it is just now. How it looks stands in wgsl/glassworks-steam.wgsl. Every column swells and thins by itself; a gust makes the rain hit harder, and a moment later there is more of it
import {frame} from './frame.js';import {n3} from '../js/noise.js';
export class Steam{
 constructor(w,place){this.w=w;const g=this.g=w.g,L=this.L=[];let q=9;const r=()=>(q=q*16807%2147483647)/2147483647,add=(p,high,foot,top,k)=>L.push({p,high,foot,top,k,seed:r()*9,to:0});
  for(const k of place.kilns){const big=k.id==='kiln_far',c=k.position,m=k.mouth;/* on the shoulders of the dome */for(const s of k.steam)add([s[0]+(s[0]-c[0])*.05,s[1]-.35,s[2]+(s[2]-c[2])*.05],big?5.4:4.4,.30,big?1.35:1.1,.85);/* at the foot, both sides of the mouth, where it runs down the wall */const d=m.direction;for(const u of [-1,1])add([m.centre[0]+d[2]*u*(m.width*.5+.75)+d[0]*.35,.02,m.centre[2]-d[0]*u*(m.width*.5+.75)+d[2]*.35],big?4.2:3.2,.26,big?1.15:.95,1.0);/* and thin over the hot bricks before it */add([m.spill[0]+d[0]*.5,-.05,m.spill[2]+d[2]*.5],1.5,.9,1.5,.22)}
  this.f=new Float32Array(L.length*8);this.b=g.storage('steam',this.f);this.kd=g.draw('steam',['glassworks-steam'],{targets:['rgba16float'],blend:'over'});this.wetter=0;this.step(0,0)}
 step(dt,t){const W=this.w.wind;this.L.forEach((c,i)=>{const g=W?W.gust(c.p[0],c.p[2]):0,k=c.k*(.45+.95*n3(t*.16,c.seed,1,3)+.45*g);c.to+=(k-c.to)*(dt>0?1-Math.exp(-dt*1.4):1);this.f.set([...c.p,c.high*(.85+.3*n3(t*.09,c.seed,4,4)),c.foot,c.top,c.to,c.seed],i*8)});this.g.d.queue.writeBuffer(this.b,0,this.f)}
 draw(p,tD){const cam=frame.uCam.value;void cam;this.kd.use(p,{C:this.b,tD});p.draw(6,this.L.length)}
}
