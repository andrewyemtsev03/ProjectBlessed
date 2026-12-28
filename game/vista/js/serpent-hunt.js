// The two-headed serpent left to her own anger, by a few simple rules: she hems him in, strikes, follows him when he breaks out, and gives up when he is far. Plain data in, orders to her out; nobody is hurt here.
// A fight may drive her with this, or with rules of its own.
//   const h = new Hunt(serpent);  every frame before serpent.update: h.step(dt, {x, z})
/* What the owner asked for: her body may stand in his way and leaving may be hard, but no wall is made of anything else than her, and there is always a way past. Inside the ring she goes round it (mode 'hem'), the hole between her two heads. That takes her breath, and when it is gone she lets him be for some seconds (s.spent);
   out in the wheat she runs him down and lies round him ('chase', 'circle'); FAR metres from her ring he is rid of her */
const R=Math.random;
export const RING=13.2,FAR=46;
export class Hunt{
 constructor(s,o={}){this.s=s;this.wait=o.wait??.5;this.ring=o.ring||RING;this.far=o.far||FAR;this.in=null}
 // how she goes over the ground between two blows
 ground(h,far,d){const s=this.s,m=s.drive.mode;this.in=this.in?far<this.ring+1.6:far<this.ring+.2;const want=this.in?'hem':d>16||m==='chase'&&d>9.5?'chase':'circle';if(m!==want)s.move(want==='circle'?{mode:want,r:9.4+2*R()}:{mode:want})}
 step(dt,h){const s=this.s,L=s.lair,far=Math.hypot(h.x-L.x,h.z-L.z),d=Math.min(...s.heads.map(q=>s.dist(q,h)));if(s.state==='home'){if(far<30&&d<18)s.move({mode:'chase'});return}if(s.state!=='fight')return;if(far>this.far){s.move({mode:'home'});this.in=null;return}
  this.wait-=dt;if(!s.act)this.ground(h,far,d);if(this.wait>0||s.act||/* out of breath: his moment, to strike or to go */s.spent||s.heads.some(q=>!s.free(q))||d>16)return;
  const r=R(),near=s.near(h.x,h.z).d,go=(n,rest)=>{const T=s.play(n);if(T)this.wait=T*(n==='loop'?.95:.8)+rest;return T};if(near<4&&r<.22)go('sweep',.5);else if(r<.34&&d<13)go('loop',.9);else if(r<.50)go('breath',.6);else if(r<.64&&d<10.5)go('slam',.5);else if(r<.74&&s.heads.every(q=>s.dist(q,h)<13))go('twin',.8);else if(r<.79&&!this.in)go('swap',.3);else if(d<14.5)go('bite',.35)}
}
