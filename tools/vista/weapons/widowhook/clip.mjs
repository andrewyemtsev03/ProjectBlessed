// The cast of the Widow's Hook, hook_l: set by hand in the numbers of ../../hero/grabbed.mjs on the skeleton of assets/hero/hero.glb, which is only read. Writes assets/hero/hook.json, which js/unique/hook-pose.js puts beside his own clips when the weapon is on trial.
//   node tools/vista/weapons/widowhook/clip.mjs
// He faces +Z, his left is +X. Moments (seconds): 0-.26 one whirl overhead and back over the left hip; .26-.72 the arm goes round before him to his right; .72 the chain is out and jerks him forward; .84 heels in, and he heaves it back past his left hip, low over both legs; 1.35 they lie there, he straightens.
import fs from 'node:fs';import * as THREE from 'three';import {fileURLToPath as F} from 'node:url';import {grabbed} from '../../hero/grabbed.mjs';import {holder} from '../../hero/hold.mjs';
const ROOT=F(new URL('../../../../game/vista/assets/hero/',import.meta.url)),b=fs.readFileSync(ROOT+'hero.glb'),n=b.readUInt32LE(12),J=JSON.parse(b.subarray(20,20+n)),bin=b.subarray(28+n),S=1.8/1.9;
const node={},all=J.nodes.map(q=>{const o=new THREE.Bone();o.name=q.name;if(q.translation)o.position.fromArray(q.translation);if(q.rotation)o.quaternion.fromArray(q.rotation);return o});J.nodes.forEach((q,i)=>{for(const c of q.children||[])all[i].add(all[c]);node[q.name]=all[i]});node.root.removeFromParent();node.root.updateMatrixWorld(true);
const acc=i=>{const a=J.accessors[i],v=J.bufferViews[a.bufferView],z={SCALAR:1,VEC3:3,VEC4:4}[a.type],T={5126:Float32Array,5122:Int16Array,5120:Int8Array}[a.componentType],o=(v.byteOffset||0)+(a.byteOffset||0),s=v.byteStride||z*T.BYTES_PER_ELEMENT,out=new Float32Array(a.count*z),k=a.normalized?(T===Int16Array?1/32767:1/127):1;for(let q=0;q<a.count;q++){const p=bin.subarray(o+q*s,o+q*s+z*T.BYTES_PER_ELEMENT),t=new T(p.buffer.slice(p.byteOffset,p.byteOffset+p.length));for(let e=0;e<z;e++)out[q*z+e]=t[e]*k}return out};
const anim=J.animations.find(a=>a.name==='idle'),tr={};for(const c of anim.channels)(tr[J.nodes[c.target.node].name]??={})[c.target.path]=acc(anim.samplers[c.sampler].output);
const names=Object.keys(tr).filter(k=>tr[k].rotation&&!k.startsWith('cape_')&&!/^hand_|^sword/.test(k)),idle=()=>({q:names.map(k=>new THREE.Quaternion().fromArray(tr[k].rotation,0)),h:new THREE.Vector3().fromArray(tr.Hips.translation,0).divideScalar(S)});
const hold=holder(THREE,node,names,{p:node.hand_r.position.clone(),q:node.hand_r.quaternion.clone()},S,()=>{});
const LEN=1.7,sword={R:[-.24,-.40,.10],Rd:[-.40,-.42,.80],Re:[-.7,-.4,-.4],dw:1};
export const KEYS=[
 [0,{y:.97,x:0,z:0,r:[4,6,0],s:[6,4,0],h:[-6,-6,0],LH:[.34,1.04,.20,1],Ld:[.2,.75,.6],Le:[.6,-.5,-.3],LD:1,...sword,LF:[.16,.135,.10,1],RF:[-.17,.135,-.02,1],lp:0,rp:0}],
 [.09,{y:.955,r:[3,16,0],s:[-2,14,0],h:[-4,-24,0],LH:[.56,1.60,.12,1],Ld:[.3,.9,.2],Le:[.8,-.2,-.3]}],
 [.17,{y:.93,x:.02,z:-.05,r:[0,28,2],s:[-6,26,3],h:[-2,-44,0],LH:[.44,1.70,-.26,1],Ld:[.5,.8,-.2],LF:[.23,.15,-.12,1],RF:[-.17,.135,.16,1],R:[-.34,-.30,.24]}],
 [.26,{y:.90,x:.04,z:-.09,r:[2,36,3],s:[-2,32,4],h:[-6,-58,0],LH:[.62,1.38,-.32,1],Ld:[.7,.6,-.4],LF:[.25,.135,-.26,1],RF:[-.17,.135,.24,1],lw:26,R:[-.38,-.24,.28],Rd:[-.6,-.1,.8]}],
 [.38,{y:.885,x:.02,z:-.02,r:[7,18,1],s:[8,14,2],h:[-12,-24,0],LH:[.66,1.32,.28,1],Ld:[.45,.75,.4]}],
 [.52,{y:.875,x:-.02,z:.05,r:[11,-6,-1],s:[14,-10,0],h:[-16,10,0],LH:[.24,1.33,.62,1],Ld:[-.1,.85,.5],Le:[.6,-.7,0],R:[-.44,-.26,-.02],Rd:[-.7,-.3,.4]}],
 [.70,{y:.86,x:-.05,z:.07,r:[12,-28,-2],s:[14,-28,-3],h:[-14,34,0],LH:[-.36,1.30,.50,1],Ld:[-.5,.8,.2],LF:[.27,.15,-.32,1],lp:18,RF:[-.20,.135,.32,1],R:[-.36,-.30,-.28],Rd:[-.6,-.5,-.4]}],
 [.76,{y:.86,x:-.05,z:.12,r:[18,-24,-2],s:[20,-24,-3],h:[-20,30,0],LH:[-.30,1.28,.64,1],lp:24}],
 [.86,{y:.80,x:-.02,z:-.06,r:[-4,-12,2],s:[-4,-8,2],h:[2,12,0],LH:[-.10,1.18,.56,1],Ld:[-.2,.9,.3],LF:[.30,.135,-.38,1],RF:[-.27,.135,.42,1],lp:0,rp:-6,lw:34}],
 [1.00,{y:.745,x:.03,z:-.15,r:[-9,14,4],s:[-7,16,4],h:[6,-24,-2],LH:[.32,1.02,.24,1],Ld:[.3,.85,.3],Le:[.7,-.2,-.6],R:[-.46,-.28,.02],Rd:[-.85,-.35,.3],rp:-12}],
 [1.13,{y:.735,x:.05,z:-.17,r:[-8,32,5],s:[-6,30,5],h:[4,-50,-2],LH:[.60,.98,-.18,1],Ld:[.6,.75,.0],R:[-.48,-.24,.16],Rd:[-.9,-.30,.45]}],
 [1.34,{y:.775,x:.04,z:-.12,r:[-1,24,3],s:[2,22,3],h:[-2,-38,0],LH:[.56,.96,-.08,1],Ld:[.45,.8,.3],R:[-.40,-.32,.18],Rd:[-.7,-.45,.6],rp:0}],
 [1.52,{y:.90,x:.01,z:-.03,r:[3,8,1],s:[5,6,1],h:[-5,-10,0],LH:[.38,.96,.12,1],LF:[.18,.15,-.02,1],RF:[-.18,.135,.12,1],lw:6,...sword}],
 [LEN,{y:.98,x:0,z:0,r:[0,0,0],s:[2,0,0],h:[0,0,0],LH:[.30,.98,.14,1],LF:[.15,.135,.10,1],RF:[-.17,.135,-.02,1],lw:0}]];
const clip=grabbed(THREE,node,names,S,hold.arm,idle,{hook_l:{len:LEN,idle:.28,events:[],keys:KEYS}}).hook_l,L=clip.frames,r5=v=>+v.toFixed(5),tracks={};
names.forEach((k,i)=>{let was=null;tracks[k]=L.flatMap(f=>{const q=f.q[i].clone().normalize();if(was&&was.dot(q)<0)q.set(-q.x,-q.y,-q.z,-q.w);was=q;return q.toArray().map(r5)})});
fs.writeFileSync(ROOT+'hook.json',JSON.stringify({note:'made by tools/vista/weapons/widowhook/clip.mjs; put beside the clips of hero.glb by js/unique/hook-pose.js',hook_l:{frames:L.length,seconds:LEN,hips:L.flatMap(f=>f.h.clone().multiplyScalar(S).toArray().map(r5)),tracks,data:{seconds:LEN,frames:L.length,loop:false,lift:0,torch:0,events:[{t:.24,name:'foot_down',side:'left'},{t:.86,name:'foot_down',side:'right'}],timing:{wind:.26,hit:99,dodge:.27,move:1.15,chain:1.45,end:LEN},hand:'l',weapon:'widowhook',step:1,flow_from:.95,again_from:1.45,fade:.08,raise:[1.40,1.68]}}}));
console.log('hook.json',(fs.statSync(ROOT+'hook.json').size/1024).toFixed(0)+' KB',names.length,'bones',L.length,'frames; idle hips',idle().h.toArray(),'clip end',L.at(-1).h.toArray());
