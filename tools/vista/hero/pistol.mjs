// Cinder Maw, one shot from either hand: pistol_r, pistol_l. Set by hand in the numbers of grabbed.mjs, at 100 a second, so that the shot (.12) is a picture of its own.
// The gun in the fist, the same in both hands: +Y of the hand socket is up the grip, +X is the bore. RH says where the fist is in the world, Rd how the grip stands there (dw:1); the bore is what is left of straight ahead once the grip is set.
// Drawn from the hip and thrown out straight, level from .10 to .135, so that at 60 pictures a second the one that shows the shot still has it level; then it throws his arm up and his shoulder back over the braced foot (highest at .19), he fights it down and has it by .5.
// The left hand's shot is not turned over afterwards as the strikes are: the moments themselves are mirrored and the arms bent anew, or its bore would not lie level.
import {grabbed} from './grabbed.mjs';
// how far the bore looks up from the knuckles (+X of the socket) towards the thumb, degrees: the turn of the gun in the fist (ITEMS.pistol in held.js), so that its raked handle lies along the closed hand
export const RAKE=25;
export const SHOT={hit:.12,peak:.19,len:.55};
const D=Math.PI/180,up=(e,roll=0)=>[Math.sin(roll*D),Math.cos(e*D)*Math.cos(roll*D),-Math.sin(e*D)*Math.cos(roll*D)];// the grip when the muzzle looks e degrees up
// the grip leaned forward by the rake: the bore stays where the key has it
const tip=([x,y,z],a)=>[x,y*Math.cos(a*D)-z*Math.sin(a*D),z*Math.cos(a*D)+y*Math.sin(a*D)];
const STAND={LF:[.15,.135,.10,1],RF:[-.17,.135,-.02,1],lp:0,rp:0};
export const KEYS=[
 [0,{y:.95,x:0,z:0,r:[5,-6,0],s:[8,-12,0],h:[-9,14,0],R:[-.10,-.30,.30],Rd:up(-22,4),Re:[-.5,-.7,-.2],dw:1,RH:[-.27,1.08,.27,1],L:[.32,-.26,.24],Ld:[.30,.16,.94],Le:[.6,-.5,-.3],LF:[.15,.135,.12,1],RF:[-.17,.16,-.08,1],rp:6}],
 [.05,{y:.93,z:.0,r:[7,-2,0],s:[10,-4,0],h:[-12,5,0],RH:[-.25,1.22,.38,1],Rd:up(-7,3),Re:[-.45,-.8,-.1],RF:[-.19,.165,-.20,1],rp:12}],
 [.10,{y:.915,z:.03,r:[9,8,0],s:[10,16,0],h:[-14,-22,0],RH:[-.215,1.365,.71,1],Rd:up(0),Re:[-.35,-.9,.1],L:[.38,-.30,.02],Ld:[.45,.05,.90],LF:[.16,.135,.15,1],RF:[-.20,.145,-.28,1],rp:12}],
 [.135,{RH:[-.215,1.365,.71,1],Rd:up(0)}],
 [.155,{y:.905,z:.0,r:[5,4,0],s:[3,6,-2],h:[-9,-9,2],RH:[-.225,1.45,.53,1],Rd:up(24,-2)}],
 [.19,{y:.895,z:-.04,r:[-2,-3,0],s:[-7,-6,-4],h:[1,8,3],RH:[-.24,1.52,.325,1],Rd:up(38,-4),Re:[-.6,-.7,-.2],L:[.44,-.24,.06],Ld:[.60,.14,.78],RF:[-.20,.135,-.28,1],rp:6}],
 [.25,{y:.90,z:-.045,r:[-1,-5,0],s:[-5,-8,-3],h:[-2,12,2],RH:[-.25,1.45,.32,1],Rd:up(27,-3)}],
 [.32,{y:.925,z:-.02,r:[3,-4,0],s:[4,-6,-1],h:[-6,9,0],RH:[-.265,1.28,.33,1],Rd:up(6,1),L:[.34,-.27,.20],Ld:[.35,.14,.93],RF:[-.19,.165,-.20,1],rp:10}],
 [.42,{y:.955,z:0,r:[3,-1,0],s:[5,-2,0],h:[-5,3,0],RH:[-.27,1.11,.24,1],Rd:up(-10,3),LF:[.15,.135,.12,1],RF:[-.17,.155,-.08,1],rp:6}],
 [.55,{y:.98,r:[0,0,0],s:[2,0,0],h:[0,0,0],RH:[-.28,1.0,.12,1],Rd:up(-22,4),L:[.24,-.27,.28],Ld:[.26,.14,.95],...STAND}]];
// the same moment seen in a mirror
const swap=n=>({R:'L',L:'R',Rd:'Ld',Ld:'Rd',Re:'Le',Le:'Re',RH:'LH',RF:'LF',LF:'RF',rp:'lp',lp:'rp',dw:'LD'})[n]||n,flip=k=>Object.fromEntries(Object.entries(k).map(([n,v])=>[swap(n),n==='x'?-v:Array.isArray(v)?/^[rsh]$/.test(n)?[v[0],-v[1],-v[2]]:[-v[0],...v.slice(1)]:v]));
export const pistol=(THREE,node,names,S,arm,idle,rake=RAKE)=>{
 const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),wq=n=>node[n].getWorldQuaternion(new THREE.Quaternion()),out={},z=idle(0),ss=w=>{w=Math.max(0,Math.min(1,w));return w*w*(3-2*w)};
 for(const [h,s] of [['r','Right'],['l','Left']]){const sock='hand_'+h,keys=KEYS.map(([t,q],i)=>{const k=q.Rd?{...q,Rd:tip(q.Rd,rake)}:q;return[t,h==='r'?k:{...flip(k),...(i===KEYS.length-1?STAND:{})}]});
  // the arm by hold.mjs, the bore asked for as the edge of a blade is; the last degrees the wrist gives
  const aims=(side,k,c,b,mem,pole)=>{if(k!==sock)return arm(side,k,c,b,mem,pole);const x=V(0,0,1).addScaledVector(b,-b.z).normalize(),o=arm(side,k,c,b,mem,pole,[x,6]),to=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,b,x.clone().cross(b))),H=node[s+'Hand'],off=wq(sock).angleTo(to);
   H.quaternion.copy(wq(s+'ForeArm').invert().multiply(to).multiply(node[sock].quaternion.clone().invert())).normalize();H.updateWorldMatrix(false,true);worst=Math.max(worst,off);return o};let worst=0;
  const name='pistol_'+h,l=grabbed(THREE,node,names,S,aims,idle,{[name]:{len:SHOT.len,fps:100,events:[],keys}})[name].frames.map((p,i)=>{const w=ss((i/100-.28)/(SHOT.len-.01-.28));return{q:p.q.map((q,n)=>q.clone().slerp(z.q[n],w)),h:p.h.clone().lerp(z.h,w)}}),N=l.length-1;
  console.log(name+': the wrist gives',(worst/D).toFixed(1),'degrees');
  out[name]={at:t=>l[Math.round(t/SHOT.len*N)],len:SHOT.len,fps:100,torch:h==='l'?0:.75,own:[{t:SHOT.hit,name:'strike_hits',side:s.toLowerCase()}],fade:.08,raise:[.36,.53],timing:{wind:.05,hit:SHOT.hit,cut:.15,dodge:.15,move:.26,chain:.40,end:SHOT.len},extra:{hand:h,weapon:'pistol',step:1,flow_from:.22,again_from:.40}};}
 return out};
