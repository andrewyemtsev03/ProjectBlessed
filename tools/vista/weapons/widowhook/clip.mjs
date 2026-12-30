// The moves of the Widow's Hook: hook_a and hook_b, the swings from his left to his right and back, and hook_l, the cast. Set by hand in the numbers of ../../hero/grabbed.mjs on the skeleton of assets/hero/hero.glb, which is only read. Writes assets/hero/hook.json, which js/unique/hook.js puts beside his own clips when the weapon is on trial.
//   node tools/vista/weapons/widowhook/clip.mjs
// He faces +Z, his left is +X. His hips begin every move, the chest follows, then the arm, and last the iron.
// The swings (hook-rules.js: SWING): to .17 coiled up over the back foot, there he waits while the button is down; .17-.46 it all comes round, his weight goes from one foot to the other; then he is carried past it.
// The cast (HOOK, seconds after the hold has registered): 0-.26 one great whirl overhead, his whole trunk circling under it; .26 he throws it over his forward knee; .37-.68 rips it across; .75 the chain is out and jerks him forward; .82 heels in, and he hangs his whole weight back against it; 1.30 they lie there, he straightens.
import fs from 'node:fs';import * as THREE from 'three';import {fileURLToPath as F} from 'node:url';import {grabbed} from '../../hero/grabbed.mjs';import {holder} from '../../hero/hold.mjs';
const ROOT=F(new URL('../../../../game/vista/assets/hero/',import.meta.url)),b=fs.readFileSync(ROOT+'hero.glb'),n=b.readUInt32LE(12),J=JSON.parse(b.subarray(20,20+n)),bin=b.subarray(28+n),S=1.8/1.9;
const node={},all=J.nodes.map(q=>{const o=new THREE.Bone();o.name=q.name;if(q.translation)o.position.fromArray(q.translation);if(q.rotation)o.quaternion.fromArray(q.rotation);return o});J.nodes.forEach((q,i)=>{for(const c of q.children||[])all[i].add(all[c]);node[q.name]=all[i]});node.root.removeFromParent();node.root.updateMatrixWorld(true);
const acc=i=>{const a=J.accessors[i],v=J.bufferViews[a.bufferView],z={SCALAR:1,VEC3:3,VEC4:4}[a.type],T={5126:Float32Array,5122:Int16Array,5120:Int8Array}[a.componentType],o=(v.byteOffset||0)+(a.byteOffset||0),s=v.byteStride||z*T.BYTES_PER_ELEMENT,out=new Float32Array(a.count*z),k=a.normalized?(T===Int16Array?1/32767:1/127):1;for(let q=0;q<a.count;q++){const p=bin.subarray(o+q*s,o+q*s+z*T.BYTES_PER_ELEMENT),t=new T(p.buffer.slice(p.byteOffset,p.byteOffset+p.length));for(let e=0;e<z;e++)out[q*z+e]=t[e]*k}return out};
const anim=J.animations.find(a=>a.name==='idle'),tr={};for(const c of anim.channels)(tr[J.nodes[c.target.node].name]??={})[c.target.path]=acc(anim.samplers[c.sampler].output);
const names=Object.keys(tr).filter(k=>tr[k].rotation&&!k.startsWith('cape_')&&!/^hand_|^sword/.test(k)),idle=()=>({q:names.map(k=>new THREE.Quaternion().fromArray(tr[k].rotation,0)),h:new THREE.Vector3().fromArray(tr.Hips.translation,0).divideScalar(S)});
const hold=holder(THREE,node,names,{p:node.hand_r.position.clone(),q:node.hand_r.quaternion.clone()},S,()=>{});
const LEN=1.7,sword={R:[-.24,-.40,.10],Rd:[-.40,-.42,.80],Re:[-.7,-.4,-.4],dw:1},stand={y:.97,x:0,z:0,r:[4,6,0],s:[6,4,0],h:[-6,-6,0],LH:[.34,1.04,.20,1],Ld:[.2,.75,.6],Le:[.6,-.5,-.3],LD:1,...sword,LF:[.16,.135,.10,1],RF:[-.17,.135,-.02,1],lp:0,rp:0};
// from his left to his right
export const SWING_A=[
 [0,stand],
 [.09,{y:.90,x:.05,z:-.05,r:[4,34,3],s:[-2,30,4],h:[-4,-46,0],LH:[.70,1.34,-.10,1],Ld:[.6,.7,-.3],Le:[.7,-.3,-.5],R:[-.30,-.22,.36],Rd:[-.5,.05,.85],LF:[.24,.135,-.06,1],lw:26}],
 [.17,{y:.86,x:.09,z:-.10,r:[2,48,5],s:[-6,44,7],h:[-2,-76,-2],LH:[.62,1.46,-.46,1],Ld:[.6,.5,-.6],Le:[.8,-.2,-.6],R:[-.26,-.10,.44],Rd:[-.35,.25,.9],LF:[.27,.135,-.20,1],RF:[-.18,.135,.22,1],lw:40}],
 [.24,{y:.83,x:.04,z:.0,r:[10,14,0],s:[8,32,4],h:[-12,-38,0],LH:[.82,1.30,-.02,1],Ld:[.7,.6,.1],R:[-.40,-.18,.20]}],
 [.32,{y:.80,x:-.02,z:.08,r:[14,-18,-3],s:[14,-4,0],h:[-16,18,0],LH:[.52,1.14,.66,1],Ld:[.2,.75,.6],Le:[.7,-.6,0],R:[-.46,-.14,-.10],Rd:[-.85,-.15,.1],LF:[.28,.15,-.26,1],lp:14}],
 [.40,{y:.81,x:-.07,z:.10,r:[14,-40,-6],s:[14,-32,-5],h:[-14,58,2],LH:[-.10,1.12,.80,1],Ld:[-.4,.7,.6],R:[-.44,-.12,-.30],Rd:[-.7,-.2,-.6],lp:26}],
 [.48,{y:.84,x:-.10,z:.08,r:[10,-54,-7],s:[10,-48,-7],h:[-8,82,3],LH:[-.52,1.20,.46,1],Ld:[-.7,.7,.0],Le:[.3,-.7,.3],R:[-.40,-.16,-.40],Rd:[-.4,-.25,-.85],lp:32,RF:[-.20,.135,.24,1]}],
 [.58,{y:.88,x:-.09,z:.05,r:[5,-50,-5],s:[4,-46,-6],h:[-2,76,2],LH:[-.60,1.34,.24,1],lp:26}],
 [.72,{y:.94,x:-.03,z:.01,r:[4,-20,-1],s:[5,-18,-2],h:[-5,28,0],LH:[-.10,1.10,.50,1],Ld:[-.1,.8,.5],Le:[.6,-.5,-.1],LF:[.18,.15,-.02,1],RF:[-.18,.135,.08,1],lp:6,lw:6,...sword}],
 [.90,{y:.98,x:0,z:0,r:[0,0,0],s:[2,0,0],h:[0,0,0],LH:[.30,.98,.14,1],LF:[.15,.135,.10,1],RF:[-.17,.135,-.02,1],lp:0,lw:0}]];
// and back: the arm across his chest, then the whole back opens
export const SWING_B=[
 [0,{...stand,LH:[-.10,1.14,.40,1]}],
 [.09,{y:.90,x:-.05,z:-.04,r:[6,-34,-3],s:[6,-32,-4],h:[-6,54,0],LH:[-.44,1.26,.40,1],Ld:[-.6,.75,.1],Le:[.4,-.6,.4],R:[-.38,-.24,-.20],Rd:[-.6,-.2,-.6],RF:[-.24,.135,-.08,1],rw:-22}],
 [.17,{y:.86,x:-.09,z:-.08,r:[6,-50,-5],s:[4,-50,-7],h:[-4,88,2],LH:[-.62,1.38,.14,1],Ld:[-.7,.6,-.3],R:[-.34,-.20,-.40],Rd:[-.2,-.3,-.9],RF:[-.27,.135,-.22,1],LF:[.18,.135,.24,1],rw:-36}],
 [.24,{y:.83,x:-.04,z:.02,r:[12,-16,0],s:[12,-34,-4],h:[-12,46,0],LH:[-.40,1.22,.58,1],Ld:[-.4,.75,.5],R:[-.42,-.20,-.24]}],
 [.32,{y:.81,x:.02,z:.08,r:[12,18,3],s:[12,2,0],h:[-14,-16,0],LH:[.22,1.12,.82,1],Ld:[.1,.75,.65],Le:[.6,-.6,.1],R:[-.42,-.16,.14],Rd:[-.8,-.1,.5],RF:[-.28,.15,-.28,1],rp:14}],
 [.40,{y:.82,x:.08,z:.07,r:[8,42,6],s:[4,34,6],h:[-8,-58,-2],LH:[.80,1.18,.36,1],Ld:[.7,.7,.1],Le:[.7,-.4,-.5],R:[-.32,-.12,.38],Rd:[-.6,.1,.8],rp:26}],
 [.48,{y:.85,x:.11,z:.03,r:[2,54,8],s:[-6,48,8],h:[0,-84,-3],LH:[.86,1.34,-.14,1],Ld:[.8,.55,-.3],R:[-.24,-.12,.44],rp:32,LF:[.20,.135,.26,1]}],
 [.58,{y:.89,x:.09,z:.0,r:[0,48,6],s:[-6,44,6],h:[2,-76,-2],LH:[.74,1.46,-.34,1],rp:24}],
 [.72,{y:.94,x:.03,z:0,r:[3,20,1],s:[3,18,2],h:[-4,-30,0],LH:[.52,1.14,.02,1],Ld:[.4,.8,.2],RF:[-.18,.15,-.06,1],LF:[.16,.135,.12,1],rp:6,rw:-4,...sword}],
 [.90,{y:.98,x:0,z:0,r:[0,0,0],s:[2,0,0],h:[0,0,0],LH:[.30,.98,.14,1],LF:[.15,.135,.10,1],RF:[-.17,.135,-.02,1],rp:0,rw:0}]];
export const KEYS=[
 [0,{...stand,y:.88,x:.07,z:-.08,r:[2,40,4],s:[-6,36,6],h:[-2,-62,-2],LH:[.58,1.56,-.36,1],Ld:[.5,.8,-.3],Le:[.8,-.2,-.5],LF:[.26,.135,-.16,1],RF:[-.18,.135,.20,1],R:[-.28,-.14,.42],Rd:[-.4,.15,.9],lw:34}],
 [.08,{y:.93,x:-.03,z:-.04,r:[-4,-6,-6],s:[-14,-14,-10],h:[4,14,6],LH:[.06,2.00,.02,1],Ld:[-.1,1,.1],Le:[.8,.2,.0],R:[-.44,-.20,.16]}],
 [.17,{y:.89,x:.07,z:-.12,r:[-8,44,7],s:[-20,42,10],h:[2,-72,-4],LH:[.52,1.84,-.38,1],Ld:[.4,.9,-.3],Le:[.9,.0,-.3],R:[-.30,.0,.44],Rd:[-.5,.35,.8],LF:[.26,.135,-.28,1],RF:[-.18,.20,.34,1],lw:40}],
 [.26,{y:.82,x:.03,z:.12,r:[16,20,2],s:[12,20,4],h:[-20,-34,0],LH:[.44,1.78,.34,1],Ld:[.2,.9,.4],Le:[.8,.1,-.2],R:[-.44,-.18,.06],Rd:[-.8,-.1,.4],RF:[-.20,.135,.56,1],LF:[.27,.17,-.40,1],lp:26}],
 [.35,{y:.76,x:-.01,z:.24,r:[26,-10,-2],s:[22,-6,0],h:[-34,10,0],LH:[.24,1.26,1.02,1],Ld:[.0,.7,.7],Le:[.7,-.5,.1],R:[-.48,-.10,-.22],Rd:[-.7,.0,-.6],lp:40}],
 [.50,{y:.77,x:-.05,z:.24,r:[24,-30,-4],s:[20,-28,-4],h:[-28,44,0],LH:[-.10,1.18,.96,1],Ld:[-.3,.7,.6]}],
 [.68,{y:.79,x:-.09,z:.20,r:[20,-50,-7],s:[18,-46,-7],h:[-20,78,2],LH:[-.54,1.12,.60,1],Ld:[-.6,.75,.2],Le:[.4,-.7,.3],R:[-.42,-.14,-.38],Rd:[-.4,-.2,-.9]}],
 [.76,{y:.74,x:-.06,z:.32,r:[34,-34,-4],s:[30,-26,-4],h:[-44,46,0],LH:[-.22,1.02,1.04,1],Ld:[-.2,.6,.8],lp:46}],
 [.86,{y:.70,x:-.02,z:-.02,r:[2,-10,2],s:[8,-4,2],h:[-6,10,0],LH:[-.04,1.08,.66,1],Ld:[-.1,.85,.4],LF:[.28,.14,-.52,1],RF:[-.24,.135,.60,1],lp:10,rp:-14,lw:38}],
 [.98,{y:.64,x:.04,z:-.26,r:[-20,22,6],s:[-18,26,8],h:[14,-38,-4],LH:[.34,.98,.10,1],Ld:[.3,.8,.4],Le:[.8,-.1,-.6],R:[-.50,-.14,.14],Rd:[-.9,-.1,.4],rp:-22}],
 [1.12,{y:.61,x:.07,z:-.34,r:[-26,46,9],s:[-22,46,10],h:[12,-80,-6],LH:[.66,.98,-.44,1],Ld:[.6,.7,-.3],Le:[.8,.1,-.6],R:[-.44,-.04,.34],Rd:[-.8,.15,.6],rp:-26}],
 [1.30,{y:.63,x:.07,z:-.32,r:[-20,50,9],s:[-14,48,9],h:[8,-86,-6],LH:[.66,.92,-.50,1]}],
 [1.42,{y:.74,x:.05,z:-.20,r:[-4,34,5],s:[2,30,5],h:[-2,-54,-2],LH:[.60,.96,-.24,1],R:[-.38,-.28,.22],Rd:[-.6,-.35,.7],rp:-8}],
 [1.56,{y:.91,x:.01,z:-.03,r:[4,10,1],s:[6,8,1],h:[-6,-14,0],LH:[.40,.98,.10,1],Ld:[.3,.85,.3],Le:[.6,-.5,-.3],LF:[.18,.15,-.02,1],RF:[-.18,.135,.12,1],lp:0,rp:0,lw:6,...sword}],
 [LEN,{y:.98,x:0,z:0,r:[0,0,0],s:[2,0,0],h:[0,0,0],LH:[.30,.98,.14,1],LF:[.15,.135,.10,1],RF:[-.17,.135,-.02,1],lw:0}]];
/* seen from high above a lean has to be a big one: while the iron goes round he is thrown over his knee and to the side he swings to */const heavy=L=>L.map(([t,k])=>{const w=t>.1&&t<.7?t<.2?.45:1:0;return[t,!w||!k.r?k:{...k,y:k.y-.075*w,x:k.x*(1+.7*w),z:k.z+.05*w,r:[k.r[0]*(1+.8*w)+5*w,k.r[1]*(1+.08*w),k.r[2]*(1+1.3*w)],s:[k.s[0]*(1+.6*w)+5*w,k.s[1],k.s[2]*(1+1.3*w)]}]});
const SW=.90,made=grabbed(THREE,node,names,S,hold.arm,idle,{hook_a:{len:SW,idle:.16,events:[],keys:heavy(SWING_A)},hook_b:{len:SW,idle:.16,events:[],keys:heavy(SWING_B)},hook_l:{len:LEN,idle:.22,events:[],keys:KEYS}}),r5=v=>+v.toFixed(5);
const pack=(clip,data)=>{const L=clip.frames,tracks={};names.forEach((k,i)=>{let was=null;tracks[k]=L.flatMap(f=>{const q=f.q[i].clone().normalize();if(was&&was.dot(q)<0)q.set(-q.x,-q.y,-q.z,-q.w);was=q;return q.toArray().map(r5)})});return{frames:L.length,seconds:clip.len,hips:L.flatMap(f=>f.h.clone().multiplyScalar(S).toArray().map(r5)),tracks,data:{seconds:clip.len,frames:L.length,loop:false,lift:0,torch:0,hand:'l',weapon:'widowhook',step:1,...data}}};
const swing=(k,f1,f2)=>pack(made[k],{events:[{t:.20,name:'foot_down',side:f1},{t:.42,name:'foot_down',side:f2}],timing:{wind:.17,hit:99,dodge:.18,move:.60,chain:.50,end:.86},flow_from:.42,again_from:.50,fade:.07,raise:[.66,.86]});
fs.writeFileSync(ROOT+'hook.json',JSON.stringify({note:'made by tools/vista/weapons/widowhook/clip.mjs; put beside the clips of hero.glb by js/unique/hook.js',hook_a:swing('hook_a','right','right'),hook_b:swing('hook_b','left','left'),
 hook_l:pack(made.hook_l,{events:[{t:.26,name:'foot_down',side:'right'},{t:.86,name:'foot_down',side:'right'}],timing:{wind:.26,hit:99,dodge:.27,move:1.15,chain:1.42,end:LEN},flow_from:1,again_from:1.42,fade:.10,raise:[1.44,1.68]})}));
console.log('hook.json',(fs.statSync(ROOT+'hook.json').size/1024).toFixed(0)+' KB',names.length,'bones');
