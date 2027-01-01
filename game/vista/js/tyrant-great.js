// THE TYRANT AS ITS RULES WANT IT: createTyrant({assets}), the body that js/fight-great.js plugs in (ROAM.md, section 6). The animal itself is js/tyrant.js; in here is only what lies between the two, and nothing decides who is hurt.
//  WAY    the rules set their root down where they need it: from nothing to 12 m/s in one step, and from 12 to nothing in the next. Eight tonnes cannot. So the animal has a way of its own (Way), close behind that root: it throws itself forward, and when the root stands it still brakes, goes past by a metre, and comes back to it while it gathers itself. `at` says where each part really is, and weapons meet it there
//  NAMES  the rules start every clip themselves; most have by then begun by themselves in the same picture. That is one start, not two
//  LENGTH the rules' metres are for eleven. This body is twelve along its spine, and what it does fits those metres as they stand (jaws 6.4 m, tail 6.0, slam 5.7, all times SIZE): it says eleven, or every reach would run half a metre past its teeth
// It reads its feet from how it really goes, so nothing has to be told of speeds.
import * as THREE from 'three';import {create,travel,CLIPS} from './tyrant.js';import {Way} from './tyrant-way.js';
const REACH=11,CALM=/^(idle|walk|turn_|sniff)/,/* what the rules' sound hears: their own names for these come from themselves */MINE=new Set(['lock','strike','hit','roar']),/* what is heard of its small doings (ACTS in tyrant-alive.js): the word, when in it (0..1), how hard */DOES={growl:['growl',.10,.8],air:['sniff',.16,.5],ground:['sniff',.23,.6],clack:['snap',.40,.15]};
export async function createTyrant({assets,seed}={}){return new Great(await create({assets,seed}))}
export class Great{
 constructor(r){this.r=r;const b=r.b,z=r.z;this.root=new THREE.Group();this.root.name='tyrant';this.root.add(r.root);this.here=r.here={position:new THREE.Vector3(),rotation:{y:0}};this.way=new Way(z);
  for(const k of ['bones','points','mesh','meshes','bend'])this[k]=r[k];this.length=REACH*z;this.height=r.height;this.radius=r.radius;this.clips=Object.keys(CLIPS);/* where each part is, its middle: x, y, z and how thick it is there, half (the Widow's Hook bites into that) */this.at={head:[0,0,0,.5*z],flank:[0,0,0,.5*z],leg_l:[0,0,0,.1*z],leg_r:[0,0,0,.1*z],tail:[0,0,0,.48*z]};this.at.enemy=this.at.leg_l;this.fn=[];this.name='';this.g={};this.fresh=true;this.crashed=false;/* what a relic asks of a body: its skin (fate-execute.js eats it away, for as long as the rules let it: never a boss) */this.skins={tyrant:[r.mesh.material]};void b;
  r.on((n,d)=>{if(n==='step'){/* the foot of the stamp is the fight's own word (`lands`), and so is the one under the slam: only the print is left to us */if(d.v>1.2)this.world?.trail?.press(d.x,d.z,.36*z,1);else this.say('foot_down',{x:d.x,z:d.z,v:Math.min(1,d.v),foot:d.foot})}else if(n==='hit'&&d.clip==='bite')this.say('snap',{x:d.x,z:d.z,v:1});else if(n==='knee_down')this.say('foot_down',{x:d.x,z:d.z,v:.9,foot:1});else if(/^bites_air/.test(n))this.say('snap',{x:d.x,z:d.z,v:.5});else if(!MINE.has(n)){this.say(n,{x:d.x,z:d.z,v:1})}})}
 say(n,d){for(const f of this.fn)f(n,d)}onEvent(f){this.fn.push(f)}
 set ground(f){this.floor=f;this.r.ground=f}get ground(){return this.floor}
 set cam(c){this.r.cam=c}
 enter(w){this.world=w;w.join(this);w.own?.known?.(this.root);this.r.cam??=w.cam||globalThis.VISTA?.rig?.cam||null}
 play(n,{fade,loop,speed=1}={}){if(!CLIPS[n])n='idle';const L=CLIPS[n].len/speed;if(n==='flinch'){return L}this.name=n;this.loops=loop&&!CLIPS[n].loop;if(this.fresh){this.first=[n,speed];return L}const p=this.r.pose;if(p.name===n&&p.chained&&p.t<.1){p.speed=speed;return L}this.r.play(n,{speed,...fade===0&&{fade}});if(n!=='dazed')this.crashed=false;return L}
 /* w: the weight of the blow. Four times as heavy is not four times as far: a dagger .6, a longsword 1, the thorn-iron 1.6, a relic 2.4 at most. What slides off its hide goes less than half as deep */flinch(k,x=0,z=0,w=1){this.r.hit(x,z,Math.min(2.4,Math.max(.45,w)**.7)*(k==='glance'?.45:1))}
 told(k){if(k==='crash')this.crashed=true}
 guide(g){this.g=g}
 // put down anew. If it only lies down where it stood, it lies down; else it is there already
 reset(){this.was=this.fresh?'':this.r.clip;this.fresh=true;this.first=['idle',1];this.crashed=false}
 begins(){const P=this.root.position,w=this.way,[n,speed]=this.first,near=CALM.test(this.was||'')&&Math.hypot(P.x-w.x,P.z-w.z)<1.5&&Math.abs(Math.atan2(Math.sin(this.root.rotation.y-w.yaw),Math.cos(this.root.rotation.y-w.yaw)))<.5;this.fresh=false;if(near){this.r.play(n,{speed});return}this.r.reset();w.put(P.x,P.z,this.root.rotation.y);this.r.play(n,{speed,fade:0})}
 update(dt){if(this.fresh)this.begins();const r=this.r,w=this.way,P=this.root.position,a=this.root.rotation.y,n=r.clip,g=this.g,H=this.here;
  if(dt>0){if(w.far(P.x,P.z)>4.5*r.z&&n!=='die'){w.put(P.x,P.z,a);r.pose.feet=null}
   w.step(dt,P.x,P.z,a,{charge:n==='run'?1.3:n==='plough'?.9:0,crash:this.crashed,lies:n==='sleep'||n==='wake'&&r.pose.k<.56,dies:n==='die'?(travel('die',r.time+dt)-travel('die',r.time))/dt:-1,free:(x,z)=>this.free(x,z)})}
  const F=this.floor,h0=F?.(P.x,P.z),h1=F?.(w.x,w.z),y=P.y+(h0==null||h1==null?0:h1-h0);H.position.set(w.x,y,w.z);H.rotation.y=w.yaw;
  const s=Math.sin(a),c=Math.cos(a),dx=w.x-P.x,dz=w.z-P.z,I=r.root;I.position.set(dx*c-dz*s,y-P.y,dx*s+dz*c);I.rotation.y=w.yaw-a;this.root.updateMatrixWorld(true);
  const quiet=n==='sleep'||n==='die';if(g.to&&!quiet)r.lookAt(g.to.x,P.y+1.3,g.to.z);else r.lookAt(null);r.pose.aim=g.at?[g.at.x,g.at.z]:null;
  /* it goes on sniffing as long as he stays where it cannot see him */if(this.loops&&r.clip==='idle'&&r.time>1.1)r.play(this.name);
  r.update(dt);const Z=r.zones,A=this.at,put=(o,q)=>{o[0]=q.x;o[1]=q.y;o[2]=q.z};put(A.head,Z.head);put(A.flank,Z.flank);put(A.leg_l,Z.legL);put(A.leg_r,Z.legR);put(A.tail,Z.tail);this.heard(dt)}
 // what is heard of it while it does nothing (js/tyrant-snd.js). One recording is a whole breath, in and out: it is asked for so long before the ribs are at their widest that it turns when they turn. Three pulls of the nose are one recording too. In a blow, on its knee and in dying the fight has its own
 heard(dt){const L=this.r.pose.life,n=this.r.clip,h=this.r.at.jaws,on=dt>0&&!this.fresh&&n!=='die',say=(w,v)=>{if(on)this.say(w,{x:h[0],z:h[2],v})},T=Math.PI*2,air=L.air,go=((air-(this.air_??air)+T)%T)/(dt||1),left=go>.05?((1.12-air+2*T)%T)/go:99,lead=n==='sleep'?1.6:.8;this.air_=air;
  if(left<=lead&&this.left>lead&&this.left<9){if(n==='sleep')say('sleep',.8);else if(/^(walk|turn_)/.test(n)&&L.ex<.45){/* going quietly it is its feet that are heard: under a breath the desk turns them down */}else if(/^(idle|walk|turn_|held|bite_rest|plough_rest|stamp_rest|tail_rest|run_rest|slam_rest)/.test(n))say('breath',Math.min(1,.25+.75*L.ex))}this.left=left;
  const s=n==='sniff'?this.r.time:-1;if(s>=.1&&!(this.nose>=.1&&this.nose<=s))say('sniff',.8);this.nose=s;
  const a=L.act,q=a&&DOES[a.n],u=q?a.t/a.T:0;if(q&&u>=q[1]&&!(this.act_===a&&this.acts>=q[1])&&!/_wind|_again/.test(n)/* what it did at rest is over: now only the warning is heard */)say(q[0],q[2]);this.act_=a;this.acts=u}
 // may it stand there: ground, and no step
 free(x,z){const F=this.floor;if(!F)return true;const y=F(x,z);return y!==null&&y!==undefined&&Math.abs(y-this.root.position.y)<.9}
 still(){this.root.updateMatrixWorld(true);this.r.still()}
}
