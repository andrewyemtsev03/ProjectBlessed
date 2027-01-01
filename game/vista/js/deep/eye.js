/* THE CAMERA of the trial: js/views.js as in the open country (VIEWS.wild: pitch 50, no horizon), and three things laid on it, which key V takes away to compare:
     turn    the view goes round with the way (ground.js: yaw). This one always: without it there is no third trial
     lead    he walks toward the eye for N.lead_after seconds: the picture runs N.lead metres ahead of him, the way he walks
     low     as the disc lands the eye sinks, or the guardian beside it would stand over the upper edge of the picture
   hold: a key he keeps down keeps its way in the world while the view goes round (key O) */
import {Views,VIEWS} from '../views.js';import {N} from './numbers.js';import {yaw,cl} from './ground.js';
const R=Math.PI/180,turn=(a,b)=>((a-b+540)%360+360)%360-180;
export class Eye extends Views{
 constructor(F,lift){super(F,'wild','wild');this.V={rest:VIEWS.wild.rest,fight:VIEWS.wild.rest};this.lift=lift;this.help=this.hold=true;this.t=this.off=0;this.leads=false;this.way=[0,0]}
 name(){return'rest'}
 aim(){const t=super.aim(),F=this.F,g=F.rig.g,p=F.pos;t.yaw=g.yaw+turn(yaw(p.x,p.z),g.yaw);t.ox=t.oz=0;if(!this.help)return t;if(this.leads){t.ox=this.way[0]*N.lead;t.oz=this.way[1]*N.lead}const k=this.lift.rises;if(k>0){t.pitch+=(N.low_pitch-t.pitch)*k;t.fov+=(N.low_fov-t.fov)*k;t.dist+=(N.low_dist-t.dist)*k}return t}
 step(dt){const F=this.F,g=F.rig.g,[vx,vz]=F.vel,v=Math.hypot(vx,vz),y=g.yaw*R,c=v>.8?(vx*Math.sin(y)+vz*Math.cos(y))/v:0;if(c>(this.leads?.25:.55)){this.t+=dt;this.off=0;if(this.t>=N.lead_after)this.leads=true;const k=1-Math.exp(-dt*3);this.way[0]+=(vx/v-this.way[0])*k;this.way[1]+=(vz/v-this.way[1])*k}else if((this.off+=dt)>(v<.8?1.2:.35)){this.t=0;this.leads=false}super.step(dt)}
 // which way his keys mean: as they meant it when he pressed them
 steer(ix,iz){const K=this.F.rig.keys,g=this.F.rig.g,s=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight'].filter(k=>K.has(k)).join();if(s!==this.held||!s){this.held=s;this.y0=g.yaw}if(!this.hold||!s)return[ix,iz];const d=(this.y0-g.yaw)*R,c=Math.cos(d),n=Math.sin(d);return[ix*c+iz*n,-ix*n+iz*c]}
}
