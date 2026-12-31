// THE TYRANT AS ITS RULES WANT IT: createTyrant({assets}), the body that js/fight-great.js plugs in (ROAM.md, section 6). The animal itself is js/tyrant.js; in here is only what lies between the two, and nothing decides who is hurt.
//  WAY    the rules set their root down where they need it: from nothing to 12 m/s in one step, and from 12 to nothing in the next. Eight tonnes cannot. So the animal has a way of its own (Way), close behind that root: it throws itself forward, and when the root stands it still brakes, goes past by a metre, and comes back to it while it gathers itself. `at` says where each part really is, and weapons meet it there
//  NAMES  the rules start every clip themselves; most have by then begun by themselves in the same picture. That is one start, not two
//  LENGTH the rules' metres are for eleven. This body is twelve along its spine, and what it does fits those metres as they stand (jaws 6.4 m, tail 6.0, slam 5.7, all times SIZE): it says eleven, or every reach would run half a metre past its teeth
// It reads its feet from how it really goes, so nothing has to be told of speeds.
import * as THREE from 'three';import {create,travel,CLIPS} from './tyrant.js';import {Way} from './tyrant-way.js';
const REACH=11,CALM=/^(idle|walk|turn_|sniff)/,/* what the rules' sound hears: their own names for these come from themselves */MINE=new Set(['lock','strike','hit','roar']);
export async function createTyrant({assets,seed}={}){return new Great(await create({assets,seed}))}
export class Great{
 constructor(r){this.r=r;const b=r.b,z=r.z;this.root=new THREE.Group();this.root.name='tyrant';this.root.add(r.root);this.here=r.here={position:new THREE.Vector3(),rotation:{y:0}};this.way=new Way(z);
  for(const k of ['bones','points','mesh','meshes','bend'])this[k]=r[k];this.length=REACH*z;this.height=r.height;this.radius=r.radius;this.clips=Object.keys(CLIPS);this.at={head:[0,0,0],flank:[0,0,0],leg_l:[0,0,0],leg_r:[0,0,0],tail:[0,0,0]};this.fn=[];this.name='';this.g={};this.fresh=true;this.crashed=false;void b;
  r.on((n,d)=>{if(n==='step')this.say('foot_down',{x:d.x,z:d.z,v:d.v,foot:d.foot});else if(n==='strike'&&d.clip==='bite')this.say('snap',{x:d.x,z:d.z,v:1});else if(!MINE.has(n)){this.say(n,{x:d.x,z:d.z,v:1});if(/^nostrils/.test(n)&&r.clip==='sniff')this.say('sniff',{x:d.x,z:d.z,v:.8})}})}
 say(n,d){for(const f of this.fn)f(n,d)}onEvent(f){this.fn.push(f)}
 set ground(f){this.floor=f;this.r.ground=f}get ground(){return this.floor}
 set cam(c){this.r.cam=c}
 enter(w){w.join(this);w.own?.known?.(this.root);this.r.cam??=w.cam||globalThis.VISTA?.rig?.cam||null}
 play(n,{fade,loop,speed=1}={}){if(!CLIPS[n])n='idle';const L=CLIPS[n].len/speed;if(n==='flinch'){return L}this.name=n;this.loops=loop&&!CLIPS[n].loop;if(this.fresh){this.first=[n,speed];return L}const p=this.r.pose;if(p.name===n&&p.chained&&p.t<.1){p.speed=speed;return L}this.r.play(n,{speed,...fade===0&&{fade}});if(n!=='dazed')this.crashed=false;return L}
 flinch(k,x=0,z=0){this.r.hit(x,z,k==='glance'?.25:.6)}
 told(k){if(k==='crash')this.crashed=true}
 guide(g){this.g=g}
 // put down anew. If it only lies down where it stood, it lies down; else it is there already
 reset(){this.was=this.fresh?'':this.r.clip;this.fresh=true;this.first=['idle',1];this.crashed=false}
 begins(){const P=this.root.position,w=this.way,[n,speed]=this.first,near=CALM.test(this.was||'')&&Math.hypot(P.x-w.x,P.z-w.z)<1.5;this.fresh=false;if(near){this.r.play(n,{speed});return}this.r.reset();w.put(P.x,P.z,this.root.rotation.y);this.r.play(n,{speed,fade:0})}
 update(dt){if(this.fresh)this.begins();const r=this.r,w=this.way,P=this.root.position,a=this.root.rotation.y,n=r.clip,g=this.g,H=this.here;
  if(dt>0){if(w.far(P.x,P.z)>4.5*r.z&&n!=='die'){w.put(P.x,P.z,a);r.pose.feet=null}
   w.step(dt,P.x,P.z,a,{charge:n==='run'?1.3:n==='plough'?.9:0,crash:this.crashed,lies:n==='sleep'||n==='wake'&&r.pose.k<.56,dies:n==='die'?(travel('die',r.time+dt)-travel('die',r.time))/dt:-1,free:(x,z)=>this.free(x,z)})}
  const F=this.floor,h0=F?.(P.x,P.z),h1=F?.(w.x,w.z),y=P.y+(h0==null||h1==null?0:h1-h0);H.position.set(w.x,y,w.z);H.rotation.y=w.yaw;
  const s=Math.sin(a),c=Math.cos(a),dx=w.x-P.x,dz=w.z-P.z,I=r.root;I.position.set(dx*c-dz*s,y-P.y,dx*s+dz*c);I.rotation.y=w.yaw-a;this.root.updateMatrixWorld(true);
  const quiet=n==='sleep'||n==='die';if(g.to&&!quiet)r.lookAt(g.to.x,P.y+1.3,g.to.z);else r.lookAt(null);r.pose.aim=g.at?[g.at.x,g.at.z]:null;
  /* it goes on sniffing as long as he stays where it cannot see him */if(this.loops&&r.clip==='idle'&&r.time>1.1)r.play(this.name);
  r.update(dt);const Z=r.zones,A=this.at,put=(o,q)=>{o[0]=q.x;o[1]=q.y;o[2]=q.z};put(A.head,Z.head);put(A.flank,Z.flank);put(A.leg_l,Z.legL);put(A.leg_r,Z.legR);put(A.tail,Z.tail);this.heard(dt)}
 // what is heard of it while it does nothing (js/tyrant-snd.js): the air as its ribs really move, a growl when it growls. In a blow and in dying the fight has its own
 heard(dt){const L=this.r.pose.life,n=this.r.clip,c=Math.cos(L.air),was=this.air_;this.air_=c;const h=this.r.at.jaws,on=dt>0&&!this.fresh&&n!=='die';if(on&&was>0&&c<=0){if(n==='sleep')this.say('sleep',{x:h[0],z:h[2],v:.8});else if(/^(idle|walk|turn_|dazed|held|bite_rest|plough_rest|stamp_rest|tail_rest|run_rest|slam_rest)/.test(n))this.say('breath',{x:h[0],z:h[2],v:Math.min(1,.25+.75*L.ex)})}const a=L.act?.n;if(on&&a==='growl'&&this.act_!==a)this.say('growl',{x:h[0],z:h[2],v:.8});this.act_=a}
 // may it stand there: ground, and no step
 free(x,z){const F=this.floor;if(!F)return true;const y=F(x,z);return y!==null&&y!==undefined&&Math.abs(y-this.root.position.y)<.9}
 still(){this.root.updateMatrixWorld(true);this.r.still()}
}
