// What his body does with the Cinder Maw beyond the clip of the shot (hero.glb: pistol_r, pistol_l). It is laid over whatever he is doing, after his pose and before his cloak and skin (hero.air), and only looks: his place, his speed and the moment of the shot are not touched.
//  kicked   from the shot on: wrist, then elbow, shoulder, trunk and head, each a little later than the one before; he sinks into his knees and is set back over them, also in his stride, his feet staying where they are; the other arm is thrown out; the blast goes into his cloak
//  reload   he draws the gun up before him, breaks it open, thumbs a charge into it with the other fist, whatever that holds, and snaps it shut. The snap ends exactly when the gun is ready, however fast it loads (weapons.json: cooldown, gun-affixes.js). Anything else he does goes first: then only the iron itself moves
//  refused  five health or less: he brings it up, the lock falls on nothing, he lets it sink
import * as THREE from 'three';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Q=()=>new THREE.Quaternion(),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},UP=V(0,1,0),RAKE=25*Math.PI/180,OPEN=1.02,q0=Q(),q1=Q(),q2=Q(),q3=Q(),M=new THREE.Matrix4();
export const REFUSED=.85;
// up at once, then down again, a little past the middle and back
const kick=(t,rise,fall)=>t<=0?0:t<rise?Math.sin(t/rise*Math.PI/2):Math.exp(-(t-rise)/fall)*Math.cos((t-rise)/fall*1.15);
// when things happen in a reload of so many seconds since the shot
export const beats=c=>{const from=Math.min(.36,c*.30),l=c-from;return{from,open:from+l*.17,opened:from+l*.29,fed:from+l*.60,shuts:c-Math.min(.085,l*.12),done:c}};
export class GunAct{
 constructor(A,item){this.A=A;this.item=item;this.hands={l:{w:0},r:{w:0}};this.said=()=>{};const h=this.hero=A.F.hero,air=h.air;if(air&&h.limb&&h.grasp)h.air=(dt,jump,world)=>{if(!jump&&!(h.taken?.l>0||h.taken?.r>0))this.pose(dt);return air.call(h,dt,jump,world)}}
 // the bore looks that way: a round, e up; in the hand
 frame(a,e){const ce=Math.cos(e),se=Math.sin(e),X=V(Math.sin(a)*ce,se,Math.cos(a)*ce),Y=V(-Math.sin(a)*se,ce,-Math.cos(a)*se),Z=V().crossVectors(X,Y);return q1.setFromRotationMatrix(M.makeBasis(X,Y,Z)).multiply(q2.setFromAxisAngle(V(0,0,1),-RAKE)).clone()}
 shot(h,cool){const s=this.hands[h];Object.assign(s,{t:0,cool,no:null,told:0});this.kickT=0;this.kickH=h}
 refuse(h){const s=this.hands[h];if(s.no!==null&&s.no!==undefined&&s.no<.40)return false;s.no=0;return true}
 clear(){this.kickT=undefined;for(const h of ['l','r']){this.hinge(h,0);this.hands[h]={w:0}}}
 hinge(h,a){const b=this.item(h)?.userData.barrel,s=this.hands[h];/* a gun that has left the hand half loaded does not lie there broken open */if(s.barrel&&s.barrel!==b)s.barrel.rotation.z=0;s.barrel=b;if(b)b.rotation.z=-a}
 // seconds of the page: a blow that holds time does not hold the gun back, as it does not hold its loading
 step(raw,clock){if(this.kickT!==undefined&&(this.kickT+=raw)>1.2)this.kickT=undefined;for(const h of ['l','r']){const s=this.hands[h];if(s.no!==null&&s.no!==undefined&&(s.no+=raw)>REFUSED)s.no=null;const gun=this.item(h)&&this.A.hands[h].thing;if(!gun){if(s.barrel)this.hinge(h,0);s.t=undefined;continue}
   if(s.t===undefined)continue;s.t=gun.readyAt!==undefined?gun.readyAt-clock>-.5?s.cool-(gun.readyAt-clock):9:9;const b=beats(s.cool);if(s.told<1&&s.t>=b.open){s.told=1;this.said('break',h)}if(s.told<2&&s.t>=b.fed){s.told=2;this.said('feed',h)}
   const o=s.t<b.done?ss(b.open,b.opened,s.t)*(1+.16*Math.sin((s.t-b.opened)*34)*Math.exp(-Math.max(0,s.t-b.opened)*13)*(s.t>b.opened?1:0))*(1-ss(b.shuts,b.done,s.t)**2):0;this.hinge(h,o*OPEN);s.open=o;if(s.t>b.done+.45)s.t=undefined}}
 // is this hand free to do something with the gun, and the other one to help
 idle(h){const F=this.A.F;if(this.A.pick||F.fallen||F.over||F.tow||this.hero.giant||this.hero.both)return false;return F.state==='free'||F.state==='slash'&&F.sw?.gun&&F.sw.hand===h&&F.st>.30&&(this.hands[h].t??9)<9}
 lay(L,w,f){const was=L.map(b=>b.quaternion.clone());f();if(w<1){L.forEach((b,i)=>b.quaternion.slerp(was[i],1-w));L[0].updateWorldMatrix(false,true)}}
 turn(b,ax,a){if(Math.abs(a)>1e-4&&b)this.hero.rot(b,q3.setFromAxisAngle(ax,a).clone())}
 pose(dt){const H=this.hero,b=H.b,yaw=H.yaw,s=Math.sin(yaw),c=Math.cos(yaw),fw=V(s,0,c),left=V(c,0,-s);let moved=false;
  /* ---- the kick ---- */const t=this.kickT;if(t!==undefined&&t<1.1){const h=this.kickH,W=h==='r'?1:-1,G=h==='r'?'Right':'Left',O=h==='r'?'Left':'Right',steps=cl(H.go||0),trunk=kick(t-.030,.050,.17),fall=ss(0,.05,t)*(1-ss(.12,.52,t));moved=true;
   /* into his knees, and back */const drop=.085*fall*(1-.25*steps),back=.075*kick(t-.012,.05,.16),feet=H.feet.map(f=>V().setFromMatrixPosition(f.ankle.matrixWorld));b.Hips.position.y-=drop;b.Hips.position.z-=back;b.Hips.updateWorldMatrix(false,true);H.feet.forEach((f,i)=>H.leg(f,feet[i],0));
   /* right shoulder driven back, chest thrown open, then he comes forward over it again */for(const [n,k] of [['Spine',.30],['Spine1',.35],['Spine2',.35]]){this.turn(b[n],left,-.40*trunk*k);this.turn(b[n],UP,-.52*W*trunk*k)}
   this.turn(b.Neck,left,.24*kick(t-.022,.04,.10));this.turn(b.Head,left,.34*kick(t-.022,.04,.09)-.26*kick(t-.085,.05,.16));this.turn(b.Head,UP,.30*W*trunk);
   /* the arm: up it goes, wrist first */const up=left.clone().negate();this.turn(b[G+'Arm'],up,.52*kick(t-.026,.05,.15));this.turn(b[G+'Arm'],fw,.20*W*kick(t-.026,.05,.15));this.turn(b[G+'ForeArm'],up,.42*kick(t-.012,.045,.13));this.turn(b[G+'Hand'],up,.62*kick(t,.035,.11));
   /* and the other one out, for balance */const two=kick(t-.040,.07,.20);this.turn(b[O+'Arm'],fw,.62*W*two);this.turn(b[O+'Arm'],left,.34*two);this.turn(b[O+'ForeArm'],fw,.30*W*kick(t-.07,.07,.18));
   /* what comes back off the blast goes into his cloak */const C=H.cape,k=ss(0,.012,t)*(1-ss(.055,.12,t))*Math.min(dt,.033);if(k>0&&C?.on&&C.v3)for(let r=C.pin;r<C.R;r++)for(let j=0;j<C.C;j++){const o=(r*C.C+j)*3,q=k*(.25+.75*r/(C.R-1)),y=(j/(C.C-1)-.5)*50;C.v3[o]+=(-s*105+c*y)*q;C.v3[o+1]+=62*q;C.v3[o+2]+=(-c*105-s*y)*q}}
  for(const h of ['r','l'])if(this.item(h)){const S=this.hands[h],W=h==='r'?1:-1,side=-W,can=this.idle(h),P=H.p,at=(f,l,y)=>V(P.x,(H.root.position.y??P.y)+y,P.z).addScaledVector(fw,f).addScaledVector(left,l);
   /* ---- the reload ---- */const T=S.t,B=S.cool&&beats(S.cool),on=can&&T!==undefined&&B&&T>B.from&&T<B.done+.10,to=on?1:0;S.w+=(to-S.w)*(1-Math.exp(-dt*(on?17:can?9:26)));if(!T&&S.w<.01)S.w=0;
   if(S.w>.01&&B){moved=true;const T_=T??B.done+.2,o=ss(B.open,B.opened,T_),shut=ss(B.shuts-.05,B.done,T_),f=ss(B.opened,B.fed-.10*(S.cool-B.from),T_),push=ss(B.fed-.06,B.fed,T_)-ss(B.fed+.02,B.fed+.14,T_),away=ss(B.fed+.05,B.shuts,T_),flick=ss(B.shuts-.06,B.shuts,T_),w=S.w,mine=H.limb(h),O=h==='r'?'l':'r',other=H.limb(O);
    /* he looks at what he does */this.turn(b.Spine1,left,.10*w);this.turn(b.Neck,left,.26*w*(1-.7*shut));this.turn(b.Head,left,.20*w*(1-.7*shut));this.turn(b.Head,UP,-.18*W*w);
    const jerk=.10*flick*(1-ss(B.done-.02,B.done+.10,T_)),G=at(.46-.05*o+.05*shut,side*(.13-.05*o+.05*shut),1.20-.05*o-.035*push+jerk),e=.30-.42*o+.95*flick*(1-ss(B.done,B.done+.12,T_))-.10*push,a=yaw+W*.42*(1-.6*shut),K=this.frame(a,e);
    this.lay(mine,w,()=>{H.grasp(mine,b['hand_'+h],G,UP.clone().applyQuaternion(K));this.hold(h,K)});
    /* the other fist: from his belt to the breech, down on it, and away */const has=!!this.A.hands[O].thing,near=f*(1-away),g=V().setFromMatrixPosition(b['hand_'+h].matrixWorld),X=V(1,0,0).applyQuaternion(b['hand_'+h].getWorldQuaternion(q0)),belt=at(.16,-side*.23,.98),breech=g.clone().addScaledVector(X,.07).addScaledVector(left,-side*.055);breech.y+=.150-.075*push;const p=belt.lerp(breech,near),y=UP.clone().multiplyScalar(.55).addScaledVector(fw,has?.42:.55).addScaledVector(left,-side*(has?.85:.62))/* what he holds in it leans away from his face */.normalize(),wo=w*ss(B.open-.05,B.opened,T_)*(1-ss(B.shuts-.02,B.done,T_));if(wo>.01)this.lay(other,wo,()=>H.grasp(other,b['hand_'+O],p,y))}
   /* ---- refused ---- */const n=S.no;if(n!==null&&n!==undefined&&(can||S.nw>.01)){moved=true;const w=S.nw=ss(0,.09,n)*(1-ss(.46,REFUSED,n))*(can?1:.4),mine=H.limb(h),snap=n>.10?Math.exp(-(n-.10)*15)*Math.cos((n-.10)*48):0,sag=ss(.22,.60,n),K=this.frame(yaw+W*.05,.02-.13*snap-.95*sag),G=at(.50-.10*sag-.02*snap,side*(.17+.05*sag),1.27-.22*sag-.03*snap);this.lay(mine,w,()=>{H.grasp(mine,b['hand_'+h],G,UP.clone().applyQuaternion(K));this.hold(h,K)});this.turn(b.Neck,left,.30*sag*w);this.turn(b.Head,left,.28*sag*w);this.turn(b.Spine2,left,(.05*snap+.10*sag)*w)}else S.nw=0}
  if(moved)H.root.updateMatrixWorld(true)}
 // the fist turned so that the gun in it stands as K says
 hold(h,K){const at=this.hero.b['hand_'+h];this.hero.rot(h==='r'?this.hero.b.RightHand:this.hero.b.LeftHand,K.clone().multiply(at.getWorldQuaternion(q3).invert()))}
}
