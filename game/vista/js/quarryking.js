// THE QUARRY KING AS HIS RULES WANT HIM: createQuarryking({assets}), the body that js/fight-great.js plugs in. The ape moves by js/ape-pose.js and his tables (js/quarryking-clips.js); the rope and the block are js/king-rope.js; here they come together: when the block leaves the floor, how it goes round, where it comes down. Nothing here decides who is hurt.
//   guide(g) each step, from fight-quarryking.js: {phase, move, state, bearing (where the block is on its way round, radians in the world), side, spot:{x,z}, to:{x,z}, dash}
//   at: where each part of him really is. Weapons meet him there
import * as THREE from 'three';import {loadFoe} from '../assets/shore/foes/body.js';import * as DOES from './quarryking-clips.js';import {Pose,probe} from './ape-pose.js';import {KingRope,LONG} from './king-rope.js';import {Way} from './tyrant-way.js';import {plain} from '../gpu/hair-shade.js';
const WHERE=new URL('../assets/world/foes/',import.meta.url).href,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k,turn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),TAU=Math.PI*2,hyp=Math.hypot,FAR=30,v=new THREE.Vector3(),w=new THREE.Vector3();
/* the block in the air, metres: how far from him its middle goes round and how high; how much of the rope is round his wrist */
export const AIR={round:{r:6.35,y:1.0},short:{r:4.45,y:.95},hold:[.6,2.2]};
export async function createQuarryking({assets,seed=7}={}){const feel={porous:.15,vary:.08,saturation:.72,tint:[.80,.775,.715]/* the blue of an open sky made an ice bear of him */,cloth:.12/* hair: it takes the light soft, and lets a little through at its edge */,paint:plain(1)};const [b,rope,slab]=await Promise.all([loadFoe({assets,kind:'quarryking',from:WHERE,feel}),KingRope.make(assets),loadFoe({assets,kind:'kingslab',from:WHERE,feel:{porous:.2,vary:.06}})]);return new King(b,rope,slab,seed)}
export class King{
 constructor(b,rope,slab,seed){this.b=b;this.rope=rope;this.slab=slab;slab.root.visible=false;this.root=new THREE.Group();this.root.name='quarryking';this.root.add(b.root);for(const k of['bones','points','mesh','meshes','bend'])this[k]=b[k];this.length=4.6;this.height=3.4;this.radius=1.2;this.clips=Object.keys(DOES.CLIPS).filter(n=>n!=='run');this.skins={quarryking:[b.mesh.material]};
  this.pose=new Pose(b.bones,probe(b.bend,Object.keys(b.bones)),seed,DOES);this.way=new Way(1);this.at={head:[0,0,0,.5],body:[0,0,0,.85],rump:[0,0,0,.8],arm_l:[0,0,0,.35],arm_r:[0,0,0,.35]};this.at.enemy=this.at.body;this.fn=[];this.name='';this.g={};this.fresh=true;this.here={x:0,y:0,z:0,yaw:0};this.free=null;
  this.pose.say=(n,d)=>{const H=this.here;if(n==='step'){this.say('foot_down',{x:d.x,z:d.z,v:d.v*(d.hand?.8:1),hand:d.hand});return}this.does(n);this.say(n,{x:H.x,z:H.z,v:d.v??1})};rope.on((n,d)=>this.say(n,d))}
 say(n,d){for(const f of this.fn)f(n,d)}onEvent(f){this.fn.push(f)}
 set ground(f){this.floor=f;this.pose.ground=f}get ground(){return this.floor}
 set cam(c){this.cam_=c}
 enter(W){this.world=W;W.join(this);W.own?.known?.(this.root);for(const q of[...this.rope.b,this.slab]){W.join(q);W.own?.known?.(q.root)}this.cam_??=W.cam||globalThis.VISTA?.rig?.cam||null}
 play(n,{fade,loop,speed=1}={}){void fade;void loop;if(!DOES.CLIPS[n])n='idle';const L=DOES.CLIPS[n].len/speed;this.name=n;if(this.fresh){this.first=[n,speed];return L}const p=this.pose;/* most have by then begun by themselves in the same picture: that is one start, not two */if(p.name===n&&p.over&&p.t<.12&&!DOES.CLIPS[n].loop){p.speed=speed;p.over=false;return L}if(p.name===n&&DOES.CLIPS[n].loop){p.speed=speed;return L}if(n==='breaks')this.parts_=true;p.play(n,{speed,chain:n!=='run_wind'||true});return L}
 flinch(k,x=0,z=0,s=1){this.pose.struck(x,z,Math.min(2.2,Math.max(.4,s)**.7)*(k==='glance'?.5:1))}
 told(k){if(k==='crash')this.crashed=true}
 guide(g){this.g=g}
 // what the clips say that the rope and the slab have to do
 does(n){const r=this.rope;if(n==='parts'){r.part();this.say('parted',{x:this.here.x,z:this.here.z,v:1})}else if(n==='frees')r.frees();else if(n==='tight')this.hum=1}
 // put down anew. phase 2: his rope is gone already and stays so
 reset(phase=0){this.fresh=true;this.first=['sit',1];this.crashed=false;this.slab.root.visible=false;this.phase0=phase}
 begins(){const P=this.root.position,a=this.root.rotation.y,p=this.pose,[n,speed]=this.first;this.fresh=false;if(hyp(P.x-this.way.x,P.z-this.way.z)>1.5||!this.stood){p.reset();this.way.put(P.x,P.z,a);this.stood=true;const r=this.rope,s=Math.sin(a+2.2),c=Math.cos(a+2.2);if(!this.phase0){r.whole()}r.hold(AIR.hold[Math.min(1,this.phase0||0)]);r.s0=r.held;let x=P.x+s*3.6,z=P.z+c*3.6;if(this.free&&!this.free(x,z)){x=P.x-s*3.6;z=P.z-c*3.6}if(!(this.phase0>1))r.lay(x,z)}p.play(n,{speed})}
 update(dt){if(this.fresh)this.begins();const p=this.pose,W=this.way,P=this.root.position,a=this.root.rotation.y,g=this.g,H=this.here,n=p.name;
  if(dt>0){if(W.far(P.x,P.z)>4&&n!=='die'){W.put(P.x,P.z,a);p.feet=null}W.step(dt,P.x,P.z,a,{charge:n==='run'?.9:0,crash:this.crashed,lies:n==='sit'||n==='wake'&&p.k<.4,dies:n==='die'?0:-1,free:(x,z)=>this.stands(x,z)})}if(n!=='dazed')this.crashed=false;
  const F=this.floor,h0=F?.(P.x,P.z),h1=F?.(W.x,W.z),y=P.y+(h0==null||h1==null?0:h1-h0);Object.assign(H,{x:W.x,y,z:W.z,yaw:W.yaw});const s=Math.sin(a),c=Math.cos(a),dx=W.x-P.x,dz=W.z-P.z,I=this.b.root;I.position.set(dx*c-dz*s,y-P.y,dx*s+dz*c);I.rotation.y=W.yaw-a;
  const quiet=n==='sit'||n==='die',B=this.rope.at;/* it is the block he looks at when the rope goes */if(/^(look|breaks)/.test(n)&&!(n==='breaks'&&p.k>.3))p.to=[B.x,B.y,B.z];else if(g.to&&!quiet)p.to=[g.to.x,P.y+1.2,g.to.z];else p.to=null;p.fury=(g.phase||0)/2;p.quick=1+.18*(g.phase||0);
  this.leads(dt);p.step(dt,H);this.root.updateMatrixWorld(true);this.ropes(dt);this.slabs(dt);this.b.step(!this.drawn);this.drawn=true;
  const A=this.at,put=(o,b,up=0)=>{p.toW(b,o);o[1]+=up};put(A.head,'Head',.1);put(A.body,'Breath');put(A.rump,'Hips');put(A.arm_l,'LeftForeArm');put(A.arm_r,'RightForeArm');if(this.cam_){const thin=this.cam_.position.distanceTo(P)>FAR-(this.thin?2:0);if(thin!==this.thin){this.thin=thin;this.b.far(thin)}}}
 stands(x,z){const F=this.floor;if(!F)return true;const y=F(x,z);return y!==null&&y!==undefined&&Math.abs(y-this.root.position.y)<.9&&(!this.free||this.free(x,z))}
 // before the pose: where round him the block is, and how hard it drags
 leads(dt){const p=this.pose,n=p.name,H=this.here,r=this.rope,g=this.g,B=r.at;let o=Math.atan2(B.x-H.x,B.z-H.z);p.orbit=o-H.yaw;if(/^(round|short)/.test(n))p.turns=g.side||1;if(!r.parted&&r.mode==='lies'){const k=ss((r.tight-.6)/.4)*cl(.35+r.ploughs*.4),a=p.orbit;p.pull=[Math.sin(a)*k,-Math.cos(a)*k]}else p.pull=null}
 // the block, moment by moment. Its way in a blow is the rules' way: where it is there is where it strikes
 ropes(dt){const p=this.pose,n=p.name,k=p.k,r=this.rope,g=this.g,H=this.here,B=r.at,F=this.floor||(()=>0),K=this.K??={};const fl=(x,z)=>F(x,z)??H.y;
  if(n!==this.was){this.was=n;const d=hyp(B.x-H.x,B.z-H.z);if(/^(round|short|down)_wind$/.test(n)){K.b0=Math.atan2(B.x-H.x,B.z-H.z);K.r0=Math.max(1.2,d);K.up=false}if(n==='down'){K.p0={...B}}if(n==='down_rest'&&g.spot!==undefined&&K.s&&!r.parted)r.sticks(K.s.x,K.s.z,Math.atan2(H.x-K.s.x,H.z-K.s.z))}
  const C=/^(round|short)/.test(n)?AIR[n.slice(0,5)]:null,lifts=DOES.CLIPS[n]?.at?.lifts;let led=null;
  if(!r.parted){r.fray=(g.phase||0)>1?1:g.phase?(n==='look'&&p.k<.44||n==='look_wind'?0:.55):0;if(C){
    if(/_wind$/.test(n)){if(k>=lifts)led=o=>{const u=ss((k-lifts)/(1-lifts)),R=mix(K.r0,C.r,u),x=H.x+Math.sin(K.b0)*R,z=H.z+Math.cos(K.b0)*R;o.x=x;o.z=z;o.y=fl(x,z)+mix(.40,C.y,u);o.air=u>.15?1:0;o.tight=1}}
    else if(/_rest$/.test(n)){const t=DOES.CLIPS[n].at.touches;if(k<t)led=o=>{const u=k/t,a=(K.b1??K.b0)+(g.side||1)*2.15*(1-(1-u)**2),R=C.r*(1-.16*u*u);o.x=H.x+Math.sin(a)*R;o.z=H.z+Math.cos(a)*R;o.y=fl(o.x,o.z)+mix(C.y,.40,u*u);o.air=u<.8?1:0;o.tight=1};else if(r.mode==='led'){r.vel=[0,0,0]}}
    else led=o=>{const a=g.bearing??K.b0;K.b1=a;o.x=H.x+Math.sin(a)*C.r;o.z=H.z+Math.cos(a)*C.r;o.y=fl(o.x,o.z)+C.y+.12*Math.sin(a*2);o.air=1;o.tight=1}}
   else if(n==='down_wind'&&k>=lifts&&g.spot){const to=Math.atan2(g.spot.x-H.x,g.spot.z-H.z)+Math.PI;led=o=>{const u=(k-lifts)/(1-lifts),e=u*u*(1.9-.9*u);let T=((to-K.b0)%TAU+TAU)%TAU;if(T<2.2)T+=TAU;/* once round over his head, and it is behind him */const a=K.b0+T*e,R=mix(K.r0,mix(3.1,2.1,ss((u-.4)/.6)),ss(u*2.2));o.x=H.x+Math.sin(a)*R;o.z=H.z+Math.cos(a)*R;o.y=mix(fl(o.x,o.z)+.40,H.y+mix(5.3,6.5,u),ss(u*1.9));o.air=1;o.tight=1}}
   else if(n==='down'&&g.spot){K.s={x:g.spot.x,z:g.spot.z};led=o=>{const u=Math.pow(k,1.5),q=K.p0,s=K.s,x1=mix(H.x,s.x,.45),z1=mix(H.z,s.z,.45),y1=H.y+8.2,a=(1-u)**2,b=2*u*(1-u),c=u*u;o.x=a*q.x+b*x1+c*s.x;o.y=a*q.y+b*y1+c*(fl(s.x,s.z)+.2);o.z=a*q.z+b*z1+c*s.z;o.air=1;o.tight=1}}
   if(led)r.lead(led);else if(r.mode==='led'){if(n==='down_rest'&&K.s)r.sticks(K.s.x,K.s.z,Math.atan2(H.x-K.s.x,H.z-K.s.z));else r.lead(null)}
   if(r.mode==='stuck'){r.tight_=cl(.15+p.x.sk);if(!/^down/.test(n)&&hyp(B.x-H.x,B.z-H.z)>r.free_+.4)r.frees()}
   /* he takes up what hangs loose: round the wrist with it */const base=AIR.hold[(g.phase||0)?1:0];r.hold(/_wind$/.test(n)&&!led||/^(look|breaks_wind)/.test(n)?cl(LONG-r.away/.985-.03,base,4.1):base)}
  const b=this.bones,P=this.points;this.b.root.updateMatrixWorld(true);v.setFromMatrixPosition(P.wristR.matrixWorld);w.setFromMatrixPosition(b.RightForeArm.matrixWorld);const wrist=v.toArray(this.wr??=[0,0,0]);this.ax??=[0,0,0];this.ax[0]=v.x-w.x;this.ax[1]=v.y-w.y;this.ax[2]=v.z-w.z;v.setFromMatrixPosition(P.handR.matrixWorld);v.toArray(this.hr??=[0,0,0]);
  r.step(dt,{wrist,axis:this.ax,hand:this.hr,root:H,calm:n==='die'||n==='sit',floor:F,free:this.free,cam:this.cam_})}
 // the slab: out of the floor between his hands, up, and flat through the air as far as the rules have its lane
 slabs(dt){const n=this.pose.name,k=this.pose.k,S=this.slab,H=this.here,g=this.g,F=this.floor||(()=>0),A=DOES.CLIPS.slab_wind.at.breaks;const held=n==='slab_wind'&&k>=A,flies=n==='slab'&&g.lead>0;if(!held&&!flies){if(S.root.visible){S.root.visible=false;if(this.flew){this.flew=false;this.say('slab_lands',{x:S.root.position.x,z:S.root.position.z,y:S.root.position.y,v:1})}}return}
  const s=Math.sin(H.yaw),c=Math.cos(H.yaw),l=this.pose.toW('LeftFingers',this.hl??=[0,0,0]),r=this.pose.toW('RightFingers',this.hq??=[0,0,0]),x=(l[0]+r[0])/2,y=(l[1]+r[1])/2,z=(l[2]+r[2])/2,R=S.root;R.visible=true;
  if(held){const u=ss((k-A)/.12),gx=H.x+s*1.9,gz=H.z+c*1.9;R.position.set(mix(gx,x+s*.75,u),mix((F(gx,gz)??H.y)+.02,y+.12,u),mix(gz,z+c*.75,u));R.rotation.set(-.95*ss((k-A)/.2)+.15,H.yaw,0,'YXZ');this.spin=0}
  else{this.flew=true;const d=g.lead;R.position.set(H.x+s*d,mix(H.y+1.9,(F(H.x+s*d,H.z+c*d)??H.y)+.45,ss(k*1.1)),H.z+c*d);this.spin+=dt*9;R.rotation.set(-.16+.1*Math.sin(this.spin),H.yaw+this.spin*.8,.10*Math.cos(this.spin),'YXZ')}R.updateMatrixWorld(true);S.step(!this.slabbed);this.slabbed=true}
 still(){this.root.updateMatrixWorld(true);this.b.step(false);this.rope.still()}
}
