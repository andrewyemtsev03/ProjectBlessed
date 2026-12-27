// The first weapon for both hands: the Thorn-iron blade (thorn.mjs). How he carries it, what becomes of it when he rolls, is struck or thrown, and its two sets of strikes.
// It is 1.75 m of iron that wants to go on: he never flicks it. He gets under it, turns with his whole body, and it takes him along. Set by hand on the machine of grabbed.mjs (A: where the blade points, the left fist sits on the hilt by itself).
import {grabbed} from './grabbed.mjs';
export const LEFT=.20,TIP=1.335;// the left fist under the right one; the point
const G={y:.93,x:0,z:0,r:[6,0,0],s:[12,0,0],h:[-12,0,0],Re:[-.6,-.5,-.1],Le:[.6,-.5,-.1]};
const g=(x,y,z)=>[x,y,z,1],a=(az,el,roll=0)=>[az,el,roll,1];
// where he stands with it: as two_idle has it, so that every strike begins and ends there
const HOME={RH:g(-.17,.93,.33),A:a(-24,-37,18)};
export const THORN={
 // ---- left button: three wide cuts that rake. Out of the right hip and round
 thorn_1:{button:'l',step:1,len:1.10,hit:.345,cut:.455,flow:.52,again:.68,lunge:[.10,.37,.85],keys:[
  [0,{...G,...HOME,LF:[.16,.135,.10,1],RF:[-.17,.135,-.04,1]}],
  [.13,{y:.89,z:-.03,r:[8,-16,0],s:[14,-26,2],h:[-12,32,0],RH:g(-.33,.93,.12),A:a(-88,-27,6),RF:[-.19,.135,-.10,1]}],
  [.24,{y:.86,z:-.02,r:[9,-24,0],s:[16,-36,4],h:[-14,48,0],RH:g(-.36,.93,.03),A:a(-134,-17,-4),LF:[.17,.21,.16,1],lp:6}],
  [.305,{y:.85,z:.05,r:[13,-6,0],s:[20,-22,2],h:[-18,24,0],RH:g(-.27,.96,.29),A:a(-78,-10,-6),LF:[.17,.165,.36,1],lp:-10}],
  [.35,{y:.84,z:.09,r:[15,8,0],s:[22,2,0],h:[-22,-6,0],RH:g(-.05,.97,.50),A:a(-14,-7,0),LF:[.17,.135,.40,1],lp:0,RF:[-.18,.145,-.18,1],rp:14}],
  [.40,{y:.84,z:.10,r:[14,18,0],s:[20,20,-2],h:[-20,-26,0],RH:g(.17,1.00,.41),A:a(44,-3,8)}],
  [.455,{y:.85,z:.09,r:[12,24,0],s:[17,31,-4],h:[-17,-40,0],RH:g(.27,1.03,.24),A:a(88,3,12),RF:[-.18,.17,-.16,1],rp:24}],
  [.56,{y:.86,z:.08,r:[10,26,0],s:[15,36,-5],h:[-14,-46,0],RH:g(.29,1.05,.13),A:a(114,8,12)}],
  [.78,{y:.89,z:.05,r:[8,12,0],s:[14,14,0],h:[-13,-20,0],RH:g(.10,.92,.34),A:a(48,-26,14),RF:[-.17,.16,-.06,1],rp:10,LF:[.16,.135,.26,1]}],
  [1.10,{...G,y:.98,...HOME,r:[0,0,0],s:[4,0,0],h:[-4,0,0],LF:[.15,.135,.10,1],RF:[-.17,.135,-.02,1],rp:0}]]},
 // the way back, lower at first, then lifting: the barbs come out of what they went through
 thorn_2:{button:'l',step:2,len:1.08,hit:.32,cut:.43,flow:.50,again:.66,lunge:[.08,.34,.75],keys:[
  [0,{...G,y:.87,z:.05,r:[10,22,0],s:[15,30,-4],h:[-14,-40,0],RH:g(.28,1.02,.18),A:a(108,4,10),LF:[.17,.135,.24,1],RF:[-.18,.16,-.14,1],rp:18}],
  [.11,{y:.85,z:.04,r:[10,28,0],s:[17,34,-4],h:[-15,-48,0],RH:g(.26,.93,.13),A:a(126,-14,2),RF:[-.18,.21,.06,1],rp:4}],
  [.20,{y:.84,z:.05,r:[12,20,0],s:[20,26,-2],h:[-18,-34,0],RH:g(.28,.88,.24),A:a(102,-22,-6),RF:[-.17,.17,.30,1],rp:-10}],
  [.275,{y:.83,z:.09,r:[14,6,0],s:[22,6,0],h:[-20,-10,0],RH:g(.15,.92,.43),A:a(44,-14,-10),RF:[-.17,.135,.38,1],rp:0,LF:[.17,.145,.02,1],lp:12}],
  [.325,{y:.84,z:.10,r:[13,-6,0],s:[19,-12,1],h:[-18,12,0],RH:g(-.07,.99,.50),A:a(-8,-4,-12)}],
  [.38,{y:.86,z:.09,r:[10,-18,0],s:[14,-28,3],h:[-14,34,0],RH:g(-.27,1.09,.34),A:a(-62,8,-14),LF:[.17,.165,-.02,1],lp:22}],
  [.43,{y:.88,z:.08,r:[8,-23,0],s:[10,-36,4],h:[-11,46,0],RH:g(-.36,1.17,.17),A:a(-100,17,-14)}],
  [.54,{y:.89,z:.07,r:[7,-25,0],s:[8,-40,5],h:[-9,52,0],RH:g(-.39,1.20,.07),A:a(-124,22,-10)}],
  [.74,{y:.90,z:.05,r:[7,-14,0],s:[11,-20,2],h:[-10,26,0],RH:g(-.33,1.00,.20),A:a(-78,-14,4),LF:[.16,.155,.04,1],lp:8,RF:[-.17,.135,.18,1]}],
  [1.08,{...G,y:.98,...HOME,r:[0,0,0],s:[4,0,0],h:[-4,0,0],LF:[.15,.135,.10,1],lp:0,RF:[-.17,.135,-.02,1]}]]},
 // the widest: from over the right shoulder down across everything before him, until the point ploughs the snow on his left
 thorn_3:{button:'l',step:3,len:1.34,hit:.43,cut:.55,flow:.66,again:.86,lunge:[.14,.46,1.10],keys:[
  [0,{...G,y:.90,z:.02,r:[7,-20,0],s:[9,-34,4],h:[-10,44,0],RH:g(-.37,1.16,.10),A:a(-116,14,-8),LF:[.17,.145,.02,1],lp:8,RF:[-.17,.135,.10,1]}],
  [.17,{y:.93,z:-.02,r:[2,-28,0],s:[-2,-40,6],h:[0,56,0],RH:g(-.33,1.38,.00),A:a(-146,34,-26),LF:[.17,.23,.16,1],lp:4}],
  [.30,{y:.94,z:.00,r:[2,-24,0],s:[-3,-38,6],h:[0,52,0],RH:g(-.32,1.44,.03),A:a(-150,38,-30),LF:[.17,.21,.40,1],lp:-6}],
  [.385,{y:.87,z:.09,r:[14,-6,0],s:[16,-18,2],h:[-16,18,0],RH:g(-.25,1.27,.33),A:a(-76,22,-28),LF:[.17,.15,.52,1],lp:-6,RF:[-.18,.15,-.12,1],rp:14}],
  [.435,{y:.81,z:.14,r:[21,8,0],s:[28,6,0],h:[-26,-8,0],RH:g(-.03,1.03,.56),A:a(-12,2,-22),LF:[.17,.135,.54,1],lp:0,RF:[-.18,.17,-.22,1],rp:26}],
  [.49,{y:.77,z:.15,r:[22,20,0],s:[31,24,-3],h:[-28,-28,0],RH:g(.20,.83,.45),A:a(48,-14,-8)}],
  [.55,{y:.76,z:.14,r:[20,28,0],s:[29,34,-5],h:[-26,-42,0],RH:g(.31,.74,.26),A:a(90,-25,4)}],
  [.68,{y:.77,z:.12,r:[18,31,0],s:[27,38,-6],h:[-23,-46,0],RH:g(.33,.72,.15),A:a(112,-27,8),RF:[-.18,.18,-.18,1],rp:30}],
  [.92,{y:.84,z:.08,r:[12,14,0],s:[20,16,0],h:[-18,-20,0],RH:g(.12,.82,.34),A:a(50,-32,14),RF:[-.17,.16,-.06,1],rp:12,LF:[.16,.135,.34,1]}],
  [1.12,{y:.92,z:.04,r:[7,0,0],s:[12,0,0],h:[-11,0,0],RH:g(-.11,.90,.35),A:a(-6,-36,18),LF:[.16,.16,.18,1],lp:6,RF:[-.17,.135,-.02,1],rp:0}],
  [1.34,{...G,y:.98,...HOME,r:[0,0,0],s:[4,0,0],h:[-4,0,0],LF:[.15,.135,.10,1],lp:0,RF:[-.17,.135,-.02,1]}]]},
 // ---- right button: three blows he puts everything into. The point drags in the snow behind him, then he tears it up through whoever stands there
 thorn_rip:{button:'r',step:1,len:1.32,hit:.44,cut:.54,flow:.68,again:.86,lunge:[.18,.46,.80],keys:[
  [0,{...G,...HOME,LF:[.16,.135,.10,1],RF:[-.17,.135,-.04,1]}],
  [.15,{y:.80,z:-.03,r:[12,-22,0],s:[22,-28,4],h:[-20,40,0],RH:g(-.34,.72,.08),A:a(-92,-31,40),RF:[-.20,.135,-.14,1]}],
  [.29,{y:.72,z:-.03,r:[16,-30,0],s:[30,-32,6],h:[-28,48,0],RH:g(-.37,.62,.02),A:a(-126,-25,62),LF:[.18,.18,.24,1],lp:4}],
  [.375,{y:.74,z:.07,r:[16,-16,0],s:[28,-18,3],h:[-28,28,0],RH:g(-.27,.66,.31),A:a(-68,-27,74),LF:[.18,.135,.40,1],lp:0}],
  [.425,{y:.80,z:.11,r:[12,0,0],s:[18,2,0],h:[-22,4,0],RH:g(-.07,.90,.51),A:a(-20,-8,82)}],
  [.47,{y:.89,z:.12,r:[4,10,0],s:[2,14,-2],h:[-10,-10,0],RH:g(.04,1.22,.48),A:a(6,36,84),RF:[-.18,.16,-.16,1],rp:22}],
  [.54,{y:.99,z:.10,r:[-4,16,0],s:[-12,22,-4],h:[4,-20,0],RH:g(.07,1.52,.27),A:a(12,84,80),RF:[-.18,.18,-.16,1],rp:32}],
  [.66,{y:1.01,z:.08,r:[-6,17,0],s:[-15,20,-5],h:[8,-20,0],RH:g(.05,1.60,.16),A:a(10,108,74)}],
  [.92,{y:.95,z:.05,r:[2,2,0],s:[4,2,0],h:[-4,0,0],RH:g(-.08,1.26,.33),A:a(-6,52,52),RF:[-.17,.15,-.08,1],rp:10,LF:[.16,.135,.28,1]}],
  [1.10,{y:.94,z:.03,r:[5,0,0],s:[10,0,0],h:[-9,0,0],RH:g(-.14,1.00,.36),A:a(-18,-14,30),LF:[.16,.155,.16,1],lp:6}],
  [1.32,{...G,y:.98,...HOME,r:[0,0,0],s:[4,0,0],h:[-4,0,0],LF:[.15,.135,.10,1],lp:0,RF:[-.17,.135,-.02,1],rp:0}]]},
 // over his head and down with all his weight. It goes a hand deep into the ground; he has to rock it loose
 thorn_bury:{button:'r',step:2,len:1.62,low:-.17,hit:.475,cut:.545,buries:.545,frees:.95,flow:1.00,again:1.10,lunge:[.20,.50,.90],keys:[
  [0,{...G,y:.97,z:.02,r:[-3,8,0],s:[-8,10,0],h:[4,-10,0],RH:g(.02,1.50,.24),A:a(6,92,78),LF:[.17,.135,.22,1],RF:[-.18,.16,-.12,1],rp:18}],
  [.16,{y:1.00,z:-.02,r:[-7,-4,0],s:[-18,-6,0],h:[10,4,0],RH:g(-.02,1.70,.12),A:a(0,124,88),RF:[-.18,.24,.10,1],rp:10}],
  [.32,{y:1.02,z:.00,r:[-8,-6,0],s:[-22,-8,0],h:[12,6,0],RH:g(-.03,1.75,.08),A:a(-2,142,90),RF:[-.18,.23,.36,1],rp:-6}],
  [.42,{y:.93,z:.09,r:[8,-2,0],s:[8,-2,0],h:[-6,2,0],RH:g(-.03,1.62,.40),A:a(-1,74,90),RF:[-.18,.15,.48,1],rp:-4,LF:[.17,.15,.02,1],lp:14}],
  [.48,{y:.80,z:.16,r:[24,2,0],s:[34,2,0],h:[-26,-2,0],RH:g(-.02,1.14,.68),A:a(0,12,90),RF:[-.18,.135,.50,1],rp:0,LF:[.17,.17,-.08,1],lp:26}],
  [.545,{y:.66,z:.18,r:[32,2,0],s:[46,2,0],h:[-38,-2,0],RH:g(-.01,.62,.68),A:a(0,-34,90)}],
  [.61,{y:.645,z:.18,r:[32,2,0],s:[47,2,0],h:[-36,-2,0],RH:g(-.01,.61,.67),A:a(0,-34.5,90)}],
  [.70,{y:.68,z:.12,r:[24,8,0],s:[38,10,-3],h:[-30,-10,0],RH:g(.03,.635,.665),A:a(-3,-34.5,86)}],
  [.79,{y:.70,z:.08,r:[20,-10,0],s:[34,-12,4],h:[-28,14,0],RH:g(-.05,.655,.655),A:a(4,-35,95)}],
  [.87,{y:.74,z:.02,r:[12,4,0],s:[26,6,-2],h:[-22,-6,0],RH:g(.00,.72,.62),A:a(-2,-36,88)}],
  [.95,{y:.83,z:-.03,r:[2,0,0],s:[8,0,0],h:[-10,0,0],RH:g(-.03,.94,.46),A:a(-4,-35,80),RF:[-.18,.135,.40,1],LF:[.17,.14,-.10,1],lp:6}],
  [1.05,{y:.90,z:-.02,r:[0,-4,0],s:[2,-8,0],h:[-6,8,0],RH:g(-.10,1.06,.36),A:a(-14,-20,58),RF:[-.18,.18,.22,1],rp:-6,LF:[.16,.135,-.06,1],lp:0}],
  [1.28,{y:.93,z:.00,r:[4,-2,0],s:[8,-2,0],h:[-8,2,0],RH:g(-.16,.97,.34),A:a(-22,-32,28),RF:[-.17,.135,.04,1],rp:0,LF:[.16,.16,.02,1]}],
  [1.62,{...G,y:.98,...HOME,r:[0,0,0],s:[4,0,0],h:[-4,0,0],LF:[.15,.135,.10,1],RF:[-.17,.135,-.02,1]}]]},
 // drawn back along his ribs, then the whole length of him behind the point
 thorn_lunge:{button:'r',step:3,len:1.30,hit:.42,cut:.52,flow:.70,again:.88,lunge:[.18,.45,1.55],keys:[
  [0,{...G,y:.92,z:.00,r:[4,-6,0],s:[8,-12,0],h:[-8,14,0],RH:g(-.16,1.02,.34),A:a(-16,-16,40),LF:[.16,.135,.06,1],RF:[-.17,.135,-.02,1]}],
  [.16,{y:.86,z:-.07,r:[6,-26,0],s:[10,-34,2],h:[-10,56,0],RH:g(-.26,1.10,.10),A:a(-10,-3,14),RF:[-.20,.135,-.20,1],LF:[.15,.17,.12,1]}],
  [.29,{y:.83,z:-.09,r:[7,-30,0],s:[12,-38,3],h:[-12,64,0],RH:g(-.27,1.12,.05),A:a(-6,0,6),LF:[.15,.21,.26,1],lp:-6}],
  [.375,{y:.80,z:.08,r:[15,-14,0],s:[20,-18,0],h:[-20,30,0],RH:g(-.17,1.10,.40),A:a(-2,1,2),LF:[.15,.18,.60,1],lp:-12,RF:[-.19,.15,-.32,1],rp:18}],
  [.43,{y:.745,z:.20,r:[24,2,0],s:[27,4,0],h:[-32,-4,0],RH:g(-.03,1.05,.79),A:a(0,1,0),LF:[.15,.135,.72,1],lp:0,RF:[-.19,.18,-.42,1],rp:36}],
  [.52,{y:.735,z:.22,r:[25,5,0],s:[29,8,0],h:[-34,-8,0],RH:g(-.02,1.03,.81),A:a(0,0,-4)}],
  [.66,{y:.76,z:.18,r:[20,2,0],s:[25,2,0],h:[-28,-2,0],RH:g(-.05,.98,.70),A:a(-3,-6,2)}],
  [.90,{y:.84,z:.06,r:[10,-6,0],s:[14,-8,0],h:[-14,10,0],RH:g(-.13,.92,.40),A:a(-14,-24,12),LF:[.15,.135,.42,1],RF:[-.18,.17,-.12,1],rp:14}],
  [1.08,{y:.92,z:.03,r:[6,0,0],s:[10,0,0],h:[-10,0,0],RH:g(-.16,.92,.35),A:a(-20,-34,16),LF:[.15,.16,.22,1],lp:4,RF:[-.17,.135,-.02,1],rp:0}],
  [1.30,{...G,y:.98,...HOME,r:[0,0,0],s:[4,0,0],h:[-4,0,0],LF:[.15,.135,.10,1],lp:0,RF:[-.17,.135,-.02,1]}]]},
 // ---- both hands under it, and a heave: the hilt comes up first, the point stays in the snow as long as it can
 pickup_two:{len:1.06,pick:.34,flow:.80,again:.80,at:[-.10,.42],keys:[
  [0,{...G,y:.92,s:[16,0,0],h:[-10,0,0],RH:g(-.16,.74,.32),A:a(-60,-30,10),LF:[.17,.135,.08,1],RF:[-.18,.135,-.02,1]}],
  [.16,{y:.66,z:-.08,r:[30,-4,0],s:[44,-6,0],h:[-30,4,0],RH:g(-.13,.30,.42),A:a(-68,-8,4),RF:[-.19,.15,-.08,1],rp:14}],
  [.31,{y:.45,z:-.10,r:[42,-6,0],s:[66,-8,0],h:[-40,6,0],RH:g(-.10,.10,.42),A:a(-70,-2,0),RF:[-.19,.175,-.10,1],rp:28}],
  [.40,{y:.45,z:-.12,r:[41,-6,0],s:[65,-8,0],h:[-34,6,0],RH:g(-.10,.11,.41),A:a(-70,-3,0)}],
  [.53,{y:.62,z:-.13,r:[24,-10,0],s:[44,-14,2],h:[-24,14,0],RH:g(-.15,.38,.38),A:a(-66,-15,6),RF:[-.19,.15,-.08,1],rp:14}],
  [.68,{y:.82,z:-.06,r:[4,-12,0],s:[12,-18,3],h:[-6,20,0],RH:g(-.24,.88,.29),A:a(-54,-39,14),RF:[-.18,.135,-.04,1],rp:0}],
  [.80,{y:.93,z:-.03,r:[0,-8,0],s:[4,-12,2],h:[-2,14,0],RH:g(-.23,1.02,.30),A:a(-42,-38,18)}],
  [1.06,{...G,y:.98,...HOME,r:[0,0,0],s:[4,0,0],h:[-4,0,0],LF:[.15,.135,.10,1],RF:[-.17,.135,-.02,1]}]]}};
export const twohand=(THREE,node,names,S,arm,idle,put,CLIPS)=>{
 const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Qn=()=>new THREE.Quaternion(),D=Math.PI/180,TAU=2*Math.PI,cl=(x,p=0,q=1)=>Math.max(p,Math.min(q,x)),ss=(p,q,x)=>{x=cl((x-p)/(q-p));return x*x*(3-2*x)},wp=n=>V().setFromMatrixPosition(node[n].matrixWorld),wq=n=>node[n].getWorldQuaternion(Qn());
 const bind=[];node.root.traverse(b=>bind.push([b,b.position.clone(),b.quaternion.clone()]));const back=()=>{for(const [b,p,q] of bind){b.position.copy(p);b.quaternion.copy(q);}node.root.updateMatrixWorld(true)};back();
 const ARMS=['RightArm','RightForeArm','RightHand','LeftArm','LeftForeArm','LeftHand'],I=ARMS.map(n=>names.indexOf(n)),REST=node.hand_r.quaternion.clone(),Y=V(0,1,0),frame=n=>wq(n);
 // arms round the hilt: c where the right fist is, az el roll the blade in the world. The body stays as it stands
 const say={};const round=(c,[az,el,roll],mem,name)=>{const z=az*D,b=V(Math.sin(z)*Math.cos(el*D),Math.sin(el*D),Math.cos(z)*Math.cos(el*D));c=c.clone();c.y=Math.max(c.y,.10);const low=.05;if(c.y+b.y*TIP<low){const y=(low-c.y)/TIP,r=Math.hypot(b.x,b.z)||1,q=Math.sqrt(1-y*y)/r;b.set(b.x*q,y,b.z*q);}
  const cF=wq('Spine2').multiply(B.clone().invert()),el_=(s,v)=>wp(s+'Arm').add(V(...v).applyQuaternion(cF)),r=arm('Right','hand_r',c,b,mem.r??={},el_('Right',[-.6,-.5,-.1])),x=V(Math.cos(z),0,-Math.sin(z));x.addScaledVector(b,-x.dot(b)).normalize().applyAxisAngle(b,roll*D);const sq=wq('RightHand').invert().multiply(Qn().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,b,x.clone().cross(b)))),l=arm('Left','hand_l',wp('hand_r').addScaledVector(b,-LEFT),b,mem.l??={},el_('Left',[.6,-.5,-.1]));const q=say[name]??=[0,0,0];q[0]=Math.max(q[0],r.miss);q[1]=Math.max(q[1],l.miss);q[2]=Math.max(q[2],r.wrist,l.wrist);return sq};
 const B=wq('Spine2'),out={},take=(h,sq)=>({q:names.map(n=>node[n].quaternion.clone()),h:h.clone(),sq});
 // how he carries it, by the way he moves. ph: the stride, 0 to 1. Offsets from between chest and hips, so that it rides on his step, a little late: it is heavy
 const yaw=()=>{const f=V(0,0,1).applyQuaternion(wq('Spine2').multiply(B.clone().invert()));return Math.atan2(f.x,f.z)};let Y0=0;const carry={idle:(ph)=>{const w=Math.sin(ph*TAU);return[[-.17,-.20+.006*w,.33],[-24+1.2*w,-37+.8*w,18]]},walk:ph=>{const u=Math.sin(ph*2*TAU-.9),w=Math.sin(ph*TAU-.4);return[[-.20+.018*w,-.20+.012*u,.30],[-34+5*w,-36+2.2*u,16]]},run:ph=>{const u=Math.sin(ph*2*TAU-1.1),w=Math.sin(ph*TAU-.5);return[[-.31+.022*w,-.17+.020*u,.12+.02*w],[-122+7*w,-29+3.5*u,4]]}};
 const anchor=()=>wp('Spine2').lerp(wp('Hips'),.45),A0=(()=>{put(idle(0));const v=anchor();Y0=yaw();back();return v})();
 const kind=n=>/^run/.test(n)?'run':/^walk/.test(n)?'walk':'idle',at0=(k,ph)=>{const [o,d]=carry[k](ph),v=anchor();if(k==='idle'){/* standing he looks about, and it comes along with his shoulders */const w=(yaw()-Y0)*.8,c=Math.cos(w),s=Math.sin(w);[o[0],o[2]]=[o[0]*c+o[2]*s,-o[0]*s+o[2]*c];d[0]+=w/D}return[V(v.x*.7+o[0],v.y+o[1]+(.93+.20-A0.y)*1,v.z*.8-A0.z*.8+o[2]),d]};
 for(const n of ['idle','walk','run','walk_trudge','run_trudge','walk_old','run_old']){const c=CLIPS[n],fps=c.fps||30,N=Math.round(c.len*fps),l=[],mem={};for(let j=-8;j<N;j++){const ph=((j/N)%1+1)%1;put({...c.at(ph*c.len),sq:null});const [p,d]=at0(kind(n),ph),h=c.at(ph*c.len).h,sq=round(p,d,mem,n);if(j>=0)l.push(take(h,sq));back();}l.push(l[0]);
  out['two_'+n]={at:t=>l[Math.round(t/c.len*N)],len:c.len,fps,loop:1,torch:0,only:[...ARMS,'hand_r'],own:[],extra:{part:true}};}
 // in the middle of something else. roll: he goes over it as over an axle, the blade lies across his way. hit: it is knocked aside and he holds on. The rest: something stronger has him, one hand lets go; when and when it comes back
 
 const loose={seized:[[0,1],[.10,1],[.2,0]],held:[[0,0]],thrown:[[0,0]],knocked_flying:[[0,1],[.10,1],[.24,0]],land_hard:[[0,0]],rise:[[0,0],[1.10,0],[1.42,1]],pulled:[[0,0]],crushed:[[0,0]],death:[[0,1],[.30,1],[.55,0]]},step=(L,t)=>{let v=L[0][1];for(let k=1;k<L.length;k++)v+= (L[k][1]-L[k-1][1])*ss(L[k-1][0],L[k][0],t);return v};
 for(const n of ['roll','hit',...Object.keys(loose)]){const c=CLIPS[n];if(!c)continue;const fps=c.fps||30,N=Math.round(c.len*fps),l=[],mem={},m2={};for(let j=0;j<=N;j++){const t=j/N*c.len,p=c.at(Math.min(t,c.len-1e-4));put({...p,sq:null});let sq=REST.clone();
   if(n==='roll'){const f=t/c.len,ch=wp('Spine2'),hp=wp('Hips'),m=ch.clone().lerp(hp,.35),fw=V(0,0,1).applyQuaternion(wq('Spine2').multiply(B.clone().invert())),k=ss(0,.16,f)*(1-ss(.80,1,f)),[hc,hd]=at0('idle',0),g=m.addScaledVector(fw,.30).add(V(-.12,0,0));g.y=Math.max(g.y,.20);g.lerp(hc,1-k);sq=round(g,[hd[0]+(-92-hd[0])*k,hd[1]+(3-hd[1])*k,hd[2]*(1-k)],mem,n);}
   else if(n==='hit'){const k=ss(0,.09,t)*(1-ss(.18,.48,t)),[g,d]=at0('idle',0);sq=round(g.add(V(-.05*k,.10*k,-.09*k)),[d[0]-38*k,d[1]+24*k,d[2]],mem,n);}
   else{const b=Y.clone().applyQuaternion(wq('hand_r')),g=wp('hand_r'),el=Math.asin(cl(b.y,-1,1))/D,az=Math.atan2(b.x,b.z)/D,own=take(p.h,REST.clone());const w=step(loose[n],t);/* longer than his longsword: the point is kept out of the ground here as well */if(g.y+b.y*TIP<.04){const y=(.04-g.y)/TIP,r=Math.hypot(b.x,b.z)||1,q=Math.sqrt(1-Math.min(.98,y*y))/r;const e=V(b.x*q,y,b.z*q).normalize();arm('Right','hand_r',g,e,mem.o??={},wp('RightForeArm'));for(const i of I)own.q[i].copy(node[names[i]].quaternion);}
    if(w>0){const [hg,hd]=at0('idle',0);if(n==='rise'||n==='death'&&t<.3||n==='seized'&&t<.02){sq=round(hg,hd,m2,n);}else{const l1=arm('Left','hand_l',wp('hand_r').addScaledVector(Y.clone().applyQuaternion(wq('hand_r')),-LEFT),Y.clone().applyQuaternion(wq('hand_r')),m2.l??={},wp('LeftForeArm'));if(l1.miss>.03)say[n]=[0,l1.miss,l1.wrist];}
     const full=take(p.h,sq);for(const i of I)own.q[i].slerp(full.q[i],w);own.sq.slerp(full.sq,w);}l.push(own);back();continue;}
   l.push(take(p.h,sq));back();}
  out['two_'+n]={at:t=>l[Math.min(N,Math.round(t/c.len*N))],len:c.len,fps,loop:c.loop,torch:0,only:[...ARMS,'hand_r'],own:[],extra:{part:true,...(loose[n]?{left:loose[n]}:{})}};}
 for(const [n,[r,l,w]] of Object.entries(say))console.log('two hands on it, '+n+': right misses',(r*100).toFixed(1),'left',(l*100).toFixed(1),'cm, wrist up to',(w/D).toFixed(0));
 // the strikes
 const M=Object.fromEntries(Object.entries(THORN).map(([n,m])=>[n,{...m,two:LEFT,long:TIP,fps:120,events:[]}])),made=grabbed(THREE,node,names,S,arm,idle,M),z=(()=>{const i=idle(0);put({...i,sq:null});const [p,d]=at0('idle',0),sq=round(p,d,{},'home'),q=take(i.h,sq);back();return q})();
 for(const [n,m] of Object.entries(THORN)){const N=Math.round(m.len*120),d=(m.len-m.again)*.55,l=made[n].frames.map((p,i)=>{const w=ss(m.len-d,m.len-1/120,i/120);return{q:p.q.map((q,k)=>q.clone().slerp(z.q[k],w)),h:p.h.clone().lerp(z.h,w),sq:p.sq.clone().slerp(z.sq,w)}});
  out[n]={at:t=>l[Math.round(t/m.len*N)],len:m.len,fps:120,torch:0,fade:m.pick?.10:.12,raise:[m.len-.10,m.len-.02],own:m.pick?[{t:m.pick,name:'takes',side:'right'}]:[{t:m.hit,name:'strike_hits',side:'right'},...(m.buries?[{t:m.buries,name:'buries',side:'right'},{t:m.frees,name:'frees',side:'right'}]:[])],timing:m.pick?{takes:m.pick,free:m.flow,end:m.len}:{wind:+m.keys[1][0].toFixed(3),hit:m.hit,cut:m.cut,...(m.buries?{buries:m.buries,frees:m.frees}:{}),dodge:m.frees??m.flow-.04,move:+(m.again+.06).toFixed(3),chain:m.again,end:m.len},lunge:m.lunge&&{from:m.lunge[0],to:m.lunge[1],metres:m.lunge[2]},extra:{hand:'both',...(m.pick?{}:{flare:m.button==='r'?2.6:1.5,side:[.18,m.flow].map(t=>{const k=m.keys,i=Math.max(0,k.findIndex(x=>x[0]>=t)-1),a=k.slice(0,i+1).findLast(x=>x[1].A)[1].A[0],n=k.slice(i+1).find(x=>x[1].A),b=n[1].A[0];return Math.round(a+(b-a)*cl((t-k[i][0])/(n[0]-k[i][0])))})}),weapon:m.pick?null:'thornblade',...(m.pick?{at:m.at}:{button:m.button,step:m.step}),flow_from:m.flow,again_from:m.again}};}
 back();return out};
