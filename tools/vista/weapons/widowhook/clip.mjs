// The moves of the Widow's Hook: hook_a and hook_b, the swings from his left to his right and back, and hook_d, the dash. Set by hand in the numbers of ../../hero/grabbed.mjs on the skeleton of assets/hero/hero.glb, which is only read. Writes assets/hero/hook.json, which js/unique/hook.js puts beside his own clips when the weapon is on trial.
//   node tools/vista/weapons/widowhook/clip.mjs
// He faces +Z, his left is +X. His hips begin every move, the chest follows, then the arm, and last the iron.
// The swings (hook-rules.js: SWING): to .17 coiled up over the back foot, there he waits while the button is down; .17-.46 it all comes round, his weight goes from one foot to the other; then he is carried past it.
// The dash (DASH): to .14 it goes back past his left side; .14-.30 he throws it over his forward knee and looks after it; .36 the chain is out and jerks him off his feet; to .68 it drags him, stretched out low behind his fists, his toes on the ground; .68 he comes down on one knee over the hook, his whole weight behind; to .84 it sticks; then he tears it out. hook.js draws the way there as long as it is (dashClip).
// Both hands are on the chain in all of them. The left one leads (LH). The right one (hands, below) holds the chain an arm's length behind it, on the way to its own shoulder, unless a key says where (RH).
import fs from 'node:fs';import * as THREE from 'three';import {fileURLToPath as F} from 'node:url';import {grabbed} from '../../hero/grabbed.mjs';import {holder} from '../../hero/hold.mjs';
const ROOT=F(new URL('../../../../game/vista/assets/hero/',import.meta.url)),b=fs.readFileSync(ROOT+'hero.glb'),n=b.readUInt32LE(12),J=JSON.parse(b.subarray(20,20+n)),bin=b.subarray(28+n),S=1.8/1.9;
const node={},all=J.nodes.map(q=>{const o=new THREE.Bone();o.name=q.name;if(q.translation)o.position.fromArray(q.translation);if(q.rotation)o.quaternion.fromArray(q.rotation);return o});J.nodes.forEach((q,i)=>{for(const c of q.children||[])all[i].add(all[c]);node[q.name]=all[i]});node.root.removeFromParent();node.root.updateMatrixWorld(true);
const acc=i=>{const a=J.accessors[i],v=J.bufferViews[a.bufferView],z={SCALAR:1,VEC3:3,VEC4:4}[a.type],T={5126:Float32Array,5122:Int16Array,5120:Int8Array}[a.componentType],o=(v.byteOffset||0)+(a.byteOffset||0),s=v.byteStride||z*T.BYTES_PER_ELEMENT,out=new Float32Array(a.count*z),k=a.normalized?(T===Int16Array?1/32767:1/127):1;for(let q=0;q<a.count;q++){const p=bin.subarray(o+q*s,o+q*s+z*T.BYTES_PER_ELEMENT),t=new T(p.buffer.slice(p.byteOffset,p.byteOffset+p.length));for(let e=0;e<z;e++)out[q*z+e]=t[e]*k}return out};
const anim=J.animations.find(a=>a.name==='idle'),tr={};for(const c of anim.channels)(tr[J.nodes[c.target.node].name]??={})[c.target.path]=acc(anim.samplers[c.sampler].output);
const names=Object.keys(tr).filter(k=>tr[k].rotation&&!k.startsWith('cape_')&&!/^hand_|^sword/.test(k)),idle=()=>({q:names.map(k=>new THREE.Quaternion().fromArray(tr[k].rotation,0)),h:new THREE.Vector3().fromArray(tr.Hips.translation,0).divideScalar(S)});
const hold=holder(THREE,node,names,{p:node.hand_r.position.clone(),q:node.hand_r.quaternion.clone()},S,()=>{});
const sword={R:[-.24,-.40,.10],Rd:[-.40,-.42,.80],Re:[-.7,-.4,-.4],dw:1},stand={y:.97,x:0,z:0,r:[4,6,0],s:[6,4,0],h:[-6,-6,0],LH:[.34,1.04,.20,1],Ld:[.2,.75,.6],Le:[.6,-.5,-.3],LD:1,...sword,LF:[.16,.135,.10,1],RF:[-.17,.135,-.02,1],lp:0,rp:0};
// from his left to his right
// he follows the iron round with his chest and both arms stretched out to it, as one throws the hammer: seen from above they stand as a triangle, not one behind the other
export const SWING_A=[
 [0,stand],
 [.09,{y:.90,x:.05,z:-.05,r:[4,30,3],s:[-2,28,4],h:[-4,-44,0],LH:[0.594,1.36,0.205,1],RH:[0.439,1.31,0.304,1],Re:[-.5,-.8,0],Ld:[.6,.7,-.3],Le:[.7,-.3,-.5],R:[-.30,-.22,.36],Rd:[-.5,.05,.85],LF:[.24,.135,-.06,1],lw:26}],
 [.17,{y:.86,x:.09,z:-.10,r:[2,48,5],s:[-6,46,7],h:[-2,-71,-2],LH:[0.665,1.52,-0.274,1],RH:[0.616,1.47,-0.097,1],Re:[-.5,-.8,0],Ld:[.6,.5,-.6],Le:[.8,-.2,-.6],R:[-.26,-.10,.44],Rd:[-.35,.25,.9],LF:[.27,.135,-.20,1],RF:[-.18,.135,.22,1],lw:40}],
 [.24,{y:.83,x:.04,z:.0,r:[10,38,0],s:[8,34,4],h:[-12,-54,0],LH:[0.683,1.5,0.153,1],RH:[0.552,1.45,0.282,1],Re:[-.5,-.8,0],Ld:[.7,.6,.1],R:[-.40,-.18,.20]}],
 [.32,{y:.80,x:-.02,z:.08,r:[14,14,-3],s:[14,12,0],h:[-16,-20,0],LH:[0.314,1.42,0.696,1],RH:[0.131,1.37,0.685,1],Re:[-.5,-.8,0],Ld:[.2,.75,.6],Le:[.7,-.6,0],R:[-.46,-.14,-.10],Rd:[-.85,-.15,.1],LF:[.28,.15,-.26,1],lp:14}],
 [.40,{y:.81,x:-.07,z:.10,r:[14,-14,-6],s:[14,-16,-5],h:[-14,22,2],LH:[-0.304,1.42,0.76,1],RH:[-0.419,1.37,0.617,1],Re:[-.5,-.8,0],Ld:[-.4,.7,.6],R:[-.44,-.12,-.30],Rd:[-.7,-.2,-.6],lp:26}],
 [.48,{y:.84,x:-.10,z:.08,r:[10,-34,-7],s:[10,-34,-7],h:[-8,51,3],LH:[-0.669,1.46,0.416,1],RH:[-0.664,1.41,0.233,1],Re:[-.5,-.8,0],Ld:[-.7,.7,.0],Le:[.3,-.7,.3],R:[-.40,-.16,-.40],Rd:[-.4,-.25,-.85],lp:32,RF:[-.20,.135,.24,1]}],
 [.58,{y:.88,x:-.09,z:.05,r:[5,-36,-5],s:[4,-36,-6],h:[-2,54,2],LH:[-0.658,1.44,0.244,1],RH:[-0.616,1.39,0.066,1],Re:[-.5,-.8,0],lp:26}],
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
// hurled, and after it
export const DASHES=[
 [0,{...stand,y:.92}],
 [.07,{y:.85,x:.06,z:-.06,r:[6,34,3],s:[0,32,4],h:[-4,-52,0],LH:[.58,1.18,-.16,1],Ld:[.5,.4,-.7],Le:[.8,-.1,-.5],RH:[.34,1.14,.20,1],LF:[.25,.135,-.14,1],RF:[-.18,.135,.24,1],lw:30}],
 [.14,{y:.84,x:.07,z:-.12,r:[-6,46,6],s:[-14,44,8],h:[4,-74,-2],LH:[.58,1.66,-.38,1],Ld:[.4,.7,-.6],Le:[.9,.0,-.3],RH:[.38,1.52,-.02,1],Re:[-.6,-.3,.2],LF:[.26,.135,-.26,1],RF:[-.18,.18,.40,1],lw:38}],
 [.21,{y:.78,x:.0,z:.16,r:[26,4,0],s:[22,-2,0],h:[-32,0,0],LH:[.16,1.52,.92,1],Ld:[.0,.4,.9],Le:[.7,-.4,.1],RH:[-.04,1.38,.62,1],Re:[-.7,-.4,.0],LF:[.27,.17,-.38,1],RF:[-.20,.135,.60,1],lp:30,lw:16}],
 [.30,{y:.74,x:-.02,z:.24,r:[34,-10,-2],s:[24,-10,0],h:[-44,16,0],LH:[.10,1.14,1.12,1],Ld:[.0,.1,1],RH:[-.10,1.10,.82,1],LF:[.26,.18,-.40,1],lp:42}],
 [.36,{y:.78,x:0,z:.10,r:[24,-4,0],s:[18,-2,0],h:[-34,4,0],LH:[.08,1.12,1.02,1],RH:[-.09,1.10,.74,1],LF:[.24,.20,-.46,1],RF:[-.20,.15,.34,1],lp:50,rp:10}],
 [.43,{y:.66,x:0,z:.14,r:[62,2,2],s:[12,2,0],h:[-52,-2,0],LH:[.08,.86,1.18,1],Ld:[.0,-.05,1],RH:[-.09,.86,.94,1],LF:[.16,.24,-.70,1],RF:[-.17,.20,-.50,1],lp:66,rp:60,lw:6}],
 [.55,{y:.58,x:0,z:.12,r:[70,-3,-3],s:[8,-2,0],h:[-56,4,0],LH:[.08,.76,1.18,1],RH:[-.09,.76,.95,1],LF:[.18,.18,-.74,1],RF:[-.16,.26,-.66,1],lp:70,rp:72}],
 [.64,{y:.66,x:0,z:.02,r:[40,2,2],s:[6,2,0],h:[-34,-2,0],LH:[.10,1.00,.92,1],Ld:[.0,.2,1],RH:[-.09,.98,.70,1],LF:[.20,.24,-.56,1],RF:[-.18,.30,.34,1],lp:56,rp:-10}],
 [.69,{y:.60,x:.02,z:-.02,r:[16,8,0],s:[22,6,0],h:[-14,-8,0],LH:[.14,.62,.70,1],Ld:[.0,-.5,.85],RH:[-.09,.76,.54,1],LF:[.26,.135,-.50,1],RF:[-.24,.135,.46,1],lp:56,rp:0,lw:18}],
 [.75,{y:.53,x:.02,z:.02,r:[24,8,0],s:[30,6,0],h:[-20,-10,0],LH:[.14,.44,.70,1],RH:[-.09,.60,.56,1]}],
 [.85,{y:.58,x:.02,z:.02,r:[20,12,0],s:[22,12,0],h:[-22,-16,0],LH:[.18,.56,.68,1],RH:[-.05,.68,.52,1],lp:46}],
 [.95,{y:.82,x:.03,z:.0,r:[8,20,2],s:[4,20,3],h:[-10,-28,0],LH:[.36,.94,.42,1],Ld:[.3,.3,.9],RH:[.06,.98,.34,1],LF:[.20,.15,-.18,1],RF:[-.18,.135,.24,1],lp:14}],
 [1.06,{y:.95,x:.01,z:0,r:[2,8,0],s:[4,6,0],h:[-4,-8,0],LH:[.34,1.0,.20,1],Ld:[.2,.75,.6],RH:[-.12,1.05,.34,1],LF:[.17,.15,-.02,1],RF:[-.18,.15,.12,1],lp:2,rp:0,lw:6}],
 [1.16,{y:.98,x:0,z:0,r:[0,0,0],s:[2,0,0],h:[0,0,0],LH:[.30,.98,.14,1],RH:[-.15,1.09,.32,1],LF:[.15,.135,.10,1],RF:[-.17,.135,-.02,1],lw:0}]];
// where the right hand has the chain: behind the left one, on the way from it to its own shoulder, as far as that arm goes
/* the eye is high above him: with both fists at the height of his shoulders and the right elbow out, both arms are seen over the cloak, as a man throws the hammer */const LIFT=.30,lifts=L=>L.map(([t,k])=>{const w=t>.05&&t<.7?t<.12?.55:t>.55?.6:1:0;return[t,w&&k.LH?{...k,LH:[k.LH[0]*(1-.10*w),k.LH[1]+LIFT*w*(k.LH[1]>1.3?.55:1),k.LH[2]*(1-.06*w),1],up:w}:k]});
const D=Math.PI/180,hands=L=>{let k={};return L.map(([t,q],i)=>{k={...k,...q};if(q.RH)return[t,{Rd:[k.LH[0]-q.RH[0],k.LH[1]-q.RH[1],k.LH[2]-q.RH[2]],dw:1,Re:[-.6,-.5,-.2],...q}];const lean=(k.r[0]+k.s[0]*.8)*D,yaw=(k.r[1]+k.s[1])*D,roll=(k.r[2]+k.s[2])*D,up=.44,S=[k.x+up*Math.sin(lean)*Math.sin(yaw)-.18*Math.cos(yaw)-up*Math.sin(roll)*.8,k.y+up*Math.cos(lean),k.z+up*Math.sin(lean)*Math.cos(yaw)+.18*Math.sin(yaw)],end=i===0||t>=.9&&i>=L.length-1,H=[k.LH[0],k.LH[1],k.LH[2]];let R=end?[-.15,1.09+(k.y-.98),.32]:null;if(!R){const d=S.map((v,j)=>H[j]-v),l=Math.hypot(...d),m=Math.max(.24,Math.min(.53,l-(q.up?.20:.30)));R=S.map((v,j)=>v+d[j]/l*m)}const RH=[...R.map(v=>+v.toFixed(3)),1];return[t,{...q,RH,Rd:[H[0]-RH[0],H[1]-RH[1],H[2]-RH[2]],dw:1,Re:q.up?[-.9,-.05,-.1]:[-.6,-.6,-.1]}]})};
/* seen from high above a lean has to be a big one: while the iron goes round he is thrown over his knee and to the side he swings to */const heavy=L=>L.map(([t,k])=>{const w=t>.1&&t<.7?t<.2?.45:1:0;return[t,!w||!k.r?k:{...k,y:k.y-.075*w,x:k.x*(1+.7*w),z:k.z+.05*w,r:[k.r[0]*(1+.8*w)+5*w,k.r[1]*(1+.08*w),k.r[2]*(1+1.3*w)],s:[k.s[0]*(1+.6*w)+5*w,k.s[1],k.s[2]*(1+1.3*w)]}]});
const SW=.90,made=grabbed(THREE,node,names,S,hold.arm,idle,{hook_a:{len:SW,idle:.16,events:[],keys:hands(heavy(SWING_A))},hook_b:{len:SW,idle:.16,events:[],keys:hands(lifts(heavy(SWING_B)))},hook_d:{len:1.16,idle:.18,events:[],keys:hands(DASHES)}}),r5=v=>+v.toFixed(5);
const pack=(clip,data)=>{const L=clip.frames,tracks={};names.forEach((k,i)=>{let was=null;tracks[k]=L.flatMap(f=>{const q=f.q[i].clone().normalize();if(was&&was.dot(q)<0)q.set(-q.x,-q.y,-q.z,-q.w);was=q;return q.toArray().map(r5)})});return{frames:L.length,seconds:clip.len,hips:L.flatMap(f=>f.h.clone().multiplyScalar(S).toArray().map(r5)),tracks,data:{seconds:clip.len,frames:L.length,loop:false,lift:0,torch:0,hand:'l',whole:true/* both arms are the clip's (hero.js: rests) */,weapon:'widowhook',step:1,...data}}};
const swing=(k,f1,f2)=>pack(made[k],{events:[{t:.20,name:'foot_down',side:f1},{t:.42,name:'foot_down',side:f2}],timing:{wind:.17,hit:99,dodge:.18,move:.60,chain:.50,end:.86},flow_from:.46,again_from:.50,fade:.07,raise:[.66,.86]});
fs.writeFileSync(ROOT+'hook.json',JSON.stringify({note:'made by tools/vista/weapons/widowhook/clip.mjs; put beside the clips of hero.glb by js/unique/hook.js',hook_a:swing('hook_a','right','right'),hook_b:swing('hook_b','left','left'),
 hook_d:pack(made.hook_d,{events:[{t:.20,name:'foot_down',side:'right'},{t:.69,name:'foot_down',side:'right'},{t:.71,name:'foot_down',side:'left'}],timing:{wind:.17,hit:99,dodge:.72,move:.92,chain:.98,end:1.14},flow_from:.94,again_from:.98,fade:.06,raise:[.95,1.14]})}));
console.log('hook.json',(fs.statSync(ROOT+'hook.json').size/1024).toFixed(0)+' KB',names.length,'bones');
