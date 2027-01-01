// How the hero moves with a twin blade (js/unique/twinblade.js), set by hand in the numbers of ../../hero/grabbed.mjs on the skeleton of assets/hero/hero.glb, which is only read. Writes assets/twinblade/moves.json. The way it is worked out is that of ../harvester/clips.mjs.
//   node tools/vista/weapons/twinblade/clips.mjs [--list]
// The haft lies across him from fist to fist, a blade beyond either: A past the right fist, B past the left. What points forward with one end points backward with the other, so it always goes by beside him, before the side his chest is turned to.
// Two weapons, which share the three clips of the spin and nothing else.
// RUINWHEEL (crescents: they hook, the hollow edge goes first). twin_reap blade A flat round from behind his right to before his left. twin_low back again with it from his left to his right, at their shins. twin_mill the haft turned over once beside him, upright: A down on his left, B down on his right behind it. twin_haul out of the spin: up, blade A into the ground before him, and torn back toward himself.
// VESPER HALO (two straight swords: they go the way they point). twin_thrust blade A forward along a line. twin_back the same line backward with blade B, without turning round. twin_cleave B from behind him over the top and straight down before him. twin_lance out of the spin: a long run behind the point of A.
// THE SPIN is three clips, and in none of them does he turn: that is the game's (twinblade.js turns him and sets his boots). twin_wind he coils and throws himself round, twin_spin how he hangs against the weight (one turn of his is one round of the clip), twin_out it drags him on and he catches himself.
// Azimuth grows to his left. roll 0: the blades lie flat and A's outer edge leads to the left, B's too. -90: they lead as the haft goes over (height falling)
import fs from 'node:fs';import * as THREE from 'three';import {fileURLToPath as F} from 'node:url';import {grabbed} from '../../hero/grabbed.mjs';import {holder} from '../../hero/hold.mjs';import {THORN} from '../../hero/twohand.mjs';import {points,straight} from './shape.mjs';
const ROOT=F(new URL('../../../../game/vista/assets/',import.meta.url)),b=fs.readFileSync(ROOT+'hero/hero.glb'),n=b.readUInt32LE(12),J=JSON.parse(b.subarray(20,20+n)),bin=b.subarray(28+n),S=1.8/1.9,LEFT=.40,WIDE=.40,TIP=.95,HALF=.20,FPS=60;
const node={},all=J.nodes.map(q=>{const o=new THREE.Bone();o.name=q.name;if(q.translation)o.position.fromArray(q.translation);if(q.rotation)o.quaternion.fromArray(q.rotation);return o});J.nodes.forEach((q,i)=>{for(const c of q.children||[])all[i].add(all[c]);node[q.name]=all[i]});node.root.removeFromParent();node.root.updateMatrixWorld(true);
const acc=i=>{const a=J.accessors[i],v=J.bufferViews[a.bufferView],z={SCALAR:1,VEC3:3,VEC4:4}[a.type],T={5126:Float32Array,5122:Int16Array,5120:Int8Array}[a.componentType],o=(v.byteOffset||0)+(a.byteOffset||0),s=v.byteStride||z*T.BYTES_PER_ELEMENT,out=new Float32Array(a.count*z),k=a.normalized?(T===Int16Array?1/32767:1/127):1;for(let q=0;q<a.count;q++){const p=bin.subarray(o+q*s,o+q*s+z*T.BYTES_PER_ELEMENT),t=new T(p.buffer.slice(p.byteOffset,p.byteOffset+p.length));for(let e=0;e<z;e++)out[q*z+e]=t[e]*k}return out};
const clipOf=n=>{const tr={};for(const c of J.animations.find(a=>a.name===n).channels)(tr[J.nodes[c.target.node].name]??={})[c.target.path]=acc(J.animations.find(a=>a.name===n).samplers[c.sampler].output);return tr},tr=clipOf('two_idle');
const names=Object.keys(tr).filter(k=>tr[k].rotation&&!k.startsWith('cape_')&&!/^hand_|^sword/.test(k)),home={q:names.map(k=>new THREE.Quaternion().fromArray(tr[k].rotation,0)),h:new THREE.Vector3().fromArray(tr.Hips.translation,0).divideScalar(S),sq:tr.hand_r?.rotation?new THREE.Quaternion().fromArray(tr.hand_r.rotation,0):null};
const hold=holder(THREE,node,names,{p:node.hand_r.position.clone(),q:node.hand_r.quaternion.clone()},S,()=>{});
const g=(x,y,z)=>[x,y,z,1],a=(az,el,roll=0)=>[az,el,roll,1],f=(x,z,y=.135)=>[x,y,z,1],DG=Math.PI/180;
// where the haft is, seen from his chest: turned to d, its middle x aside, y high, z before it; it lies across him but for dev, el high. az: outright, where it goes over
const K=(d,dev,el,y,z,x=0,roll=0,az=null,hx=0,hz=0)=>{const A=(az??d-90+dev)*DG,e=el*DG,c=Math.cos(d*DG),s=Math.sin(d*DG),b=[Math.sin(A)*Math.cos(e),Math.sin(e),Math.cos(A)*Math.cos(e)],m=[x*c+z*s+hx,y,-x*s+z*c+hz];return{RH:g(m[0]+b[0]*HALF,m[1]+b[1]*HALF,m[2]+b[2]*HALF),A:a(az??d-90+dev,el,roll)}};
const HOME={...THORN.thorn_1.keys[0][1],y:.90,x:-.01,z:-.01,r:[4,-12,0],s:[5,-8,1],h:[-9,20,0],...K(-20,20,-27,1.04,.30),LF:f(.19,.20),RF:f(-.20,-.17),lw:8,rw:-30};
// how he hangs in the spin: hips back against the weight, his chest a little behind them, the iron behind that; his eyes ahead of it all
const SPIN={y:.80,x:0,z:-.09,r:[-9,10,0],s:[17,-12,0],h:[-4,30,0],...K(-2,-9,0,1.03,.36),LF:f(.20,.06),RF:f(-.20,-.04),lw:0,rw:0,lp:0,rp:0};
const spun=(o,d,dev,el,y,z,x)=>({...SPIN,...o,...K(d,dev,el,y,z,x)});
export const MOVES={
 twin_reap:{button:'l',step:1,len:1.25,hit:.39,cut:.47,flow:.55,again:.62,lunge:[.10,.44,1.1],surge:[.27,.42],power:.8,l:[[0,.28],[.40,.88],[1.10,1.25]],r:[[0,.44],[.62,.96],[1.15,1.25]],keys:[[0,HOME],
  [.13,{y:.80,x:-.03,z:-.08,r:[6,-34,0],s:[8,-26,3],h:[-8,52,0],...K(-60,-18,16,1.14,.31,0,70)}],
  [.25,{y:.74,x:-.06,z:-.13,r:[8,-48,-3],s:[10,-36,6],h:[-8,72,0],...K(-84,-34,20,1.16,.31,0,160),LF:f(.22,.24)}],
  [.31,{y:.72,x:-.04,z:-.05,r:[12,-18,0],s:[15,-46,4],h:[-14,56,0],...K(-62,-34,10,1.08,.33,0,180),LF:f(.22,.48,.26),lp:-12}],
  [.35,{y:.69,x:0,z:.05,r:[15,18,0],s:[18,-20,0],h:[-22,4,0],...K(0,-6,-2,.98,.37,0,180),LF:f(.23,.62,.17),lp:-6}],
  [.39,{y:.67,x:.03,z:.10,r:[16,46,2],s:[18,8,-2],h:[-22,-36,0],...K(55,24,-9,.94,.38,0,180),LF:f(.23,.66),lp:0,lw:24,rp:30,RF:f(-.22,-.30,.18)}],
  [.43,{y:.67,x:.05,z:.11,r:[13,62,3],s:[14,26,-4],h:[-16,-60,0],...K(90,36,-7,.97,.36,0,180),rw:20}],
  [.48,{y:.68,x:.06,z:.11,r:[10,68,4],s:[11,37,-6],h:[-12,-74,0],...K(105,42,0,1.03,.33,0,180),lw:34}],
  [.62,{y:.70,x:.07,z:.10,r:[8,70,4],s:[9,40,-7],h:[-9,-80,0],...K(110,44,5,1.08,.31,0,180),RF:f(-.22,-.12),rp:0,rw:24}],
  [.84,{y:.76,x:.04,z:.05,r:[8,44,2],s:[10,20,-3],h:[-11,-44,0],...K(64,26,-10,1.02,.32,0,120),rw:0}],
  [1.06,{y:.86,x:0,z:.01,r:[6,8,0],s:[7,4,0],h:[-10,0,0],...K(12,20,-24,1.01,.31,0,20),LF:f(.20,.34,.17),RF:f(-.21,-.15,.15),rw:-20,lw:12}],[1.25,HOME]]},
 twin_low:{button:'l',step:2,len:1.34,hit:.34,cut:.47,flow:.58,again:.66,lunge:[.08,.42,.9],surge:[.22,.42],power:.85,l:[[0,.44],[.72,1.04],[1.22,1.34]],r:[[0,.18],[.34,.94],[1.14,1.34]],keys:[
  [0,{...HOME,y:.70,x:.07,z:.10,r:[8,70,4],s:[9,40,-7],h:[-9,-80,0],...K(110,44,5,1.08,.31,0,180),LF:f(.22,.44),RF:f(-.22,-.12),lw:30,rw:20}],
  [.13,{y:.70,x:.08,z:.05,r:[6,76,5],s:[6,46,-6],h:[-6,-86,0],...K(122,48,6,1.05,.32,0,270)}],
  [.24,{y:.64,x:.07,z:.05,r:[12,68,5],s:[16,42,-4],h:[-16,-78,0],...K(114,44,-8,.90,.34,0,345),RF:f(-.24,.14,.24),rp:-8}],
  [.30,{y:.60,x:.05,z:.09,r:[19,48,3],s:[24,32,-2],h:[-26,-56,0],...K(92,30,-19,.78,.37,0,360),RF:f(-.27,.36,.18)}],
  [.345,{y:.57,x:.03,z:.12,r:[23,26,1],s:[28,18,0],h:[-31,-30,0],...K(62,16,-23,.72,.39,0,360),RF:f(-.28,.46),rp:0,rw:-10}],
  [.39,{y:.56,x:0,z:.13,r:[24,0,0],s:[28,0,2],h:[-32,8,0],...K(20,2,-23,.71,.38,0,360),LF:f(.21,-.02,.17),lp:26}],
  [.44,{y:.57,x:-.02,z:.12,r:[22,-18,-1],s:[25,-16,3],h:[-28,36,0],...K(-14,-6,-18,.76,.36,0,360),LF:f(.21,-.06,.19),lp:32}],
  [.50,{y:.60,x:-.04,z:.11,r:[17,-26,-2],s:[18,-24,4],h:[-22,50,0],...K(-32,-6,-9,.85,.34,0,360)}],
  [.66,{y:.64,x:-.05,z:.09,r:[14,-28,-2],s:[14,-28,4],h:[-18,56,0],...K(-40,-4,-3,.94,.33,0,360)}],
  [.88,{y:.74,x:-.03,z:.05,r:[10,-22,-1],s:[11,-18,3],h:[-14,42,0],...K(-34,10,-14,1.0,.32,0,360),LF:f(.20,.14,.18),lp:8}],
  [1.12,{y:.86,x:-.02,z:0,r:[5,-15,0],s:[6,-10,1],h:[-10,26,0],...K(-25,18,-24,1.03,.31,0,360),LF:f(.19,.20),lp:0,RF:f(-.22,.10,.18),rw:-16}],
  [1.34,{...HOME,...K(-20,20,-27,1.04,.30,-.0,360)}]]},
 twin_mill:{button:'l',step:3,len:1.80,hit:.38,cut:.80,flow:.98,again:1.08,lunge:[.14,.70,1.7],surge:[.28,.66],power:1,l:[[0,.24],[.42,1.10],[1.55,1.80]],r:[[0,.54],[.70,1.34],[1.66,1.80]],keys:[
  [0,{...HOME,y:.64,x:-.05,z:.09,r:[14,-28,-2],s:[14,-28,4],h:[-18,56,0],...K(-40,0,-177,.94,.33,0,-180,46),RF:f(-.28,.34),LF:f(.20,-.10),rw:-10}],
  [.16,{y:.66,x:-.05,z:.02,r:[12,-44,-3],s:[10,-30,2],h:[-12,60,0],...K(-74,0,-226,1.02,.33,0,-90,11)}],
  [.28,{y:.84,x:-.01,z:.02,r:[-2,-16,0],s:[-8,-8,0],h:[2,20,0],...K(-24,0,-284,1.36,.36,0,-90,10),LF:f(.20,.34,.30),lp:-10}],
  [.345,{y:.82,x:.03,z:.08,r:[8,14,0],s:[6,10,0],h:[-10,-10,0],...K(24,0,-328,1.28,.35,0,-90,8),LF:f(.22,.60,.22)}],
  [.39,{y:.72,x:.04,z:.12,r:[18,34,0],s:[20,18,0],h:[-24,-34,0],...K(52,0,-362,1.08,.35,0,-90,6),LF:f(.24,.68),lp:0,lw:16}],
  [.44,{y:.68,x:.05,z:.13,r:[20,42,1],s:[22,22,0],h:[-26,-44,0],...K(64,0,-394,.97,.35,0,-90,6),RF:f(-.20,-.30,.17),rp:26}],
  [.53,{y:.76,x:.03,z:.10,r:[10,24,0],s:[6,10,0],h:[-10,-16,0],...K(34,0,-444,1.28,.37,0,-90,8),RF:f(-.20,.06,.26),rp:0}],
  [.62,{y:.84,x:-.01,z:.10,r:[2,-6,0],s:[-4,-8,0],h:[-4,14,0],...K(-14,0,-498,1.36,.36,0,-90,10),RF:f(-.23,.56,.26)}],
  [.675,{y:.74,x:-.03,z:.15,r:[17,-28,0],s:[18,-22,0],h:[-24,42,0],...K(-50,0,-534,1.16,.35,0,-90,12),RF:f(-.25,.74,.16)}],
  [.72,{y:.62,x:-.04,z:.17,r:[24,-40,-1],s:[29,-28,0],h:[-32,56,0],...K(-68,0,-562,.95,.35,0,-90,12),RF:f(-.25,.78),lp:38,LF:f(.20,-.06,.21)}],
  [.79,{y:.58,x:-.04,z:.17,r:[27,-43,-2],s:[33,-30,0],h:[-34,62,0],...K(-73,0,-578,.82,.35,0,-90,12)}],
  [.98,{y:.58,x:-.04,z:.16,r:[26,-44,-2],s:[31,-30,0],h:[-32,62,0],...K(-74,0,-579,.82,.34,0,-90,12)}],
  [1.22,{y:.68,x:-.03,z:.08,r:[17,-37,0],s:[19,-24,1],h:[-22,52,0],...K(-61,0,-560,.95,.33,0,-122,48),LF:f(.20,.16,.20),lp:12}],
  [1.50,{y:.84,x:-.02,z:.01,r:[7,-21,0],s:[8,-13,1],h:[-12,32,0],...K(-34,0,-528,1.03,.31,0,-166,84),LF:f(.19,.20),lp:0,RF:f(-.22,.10,.20),rw:-18}],
  [1.80,{...HOME,...K(-20,0,-513,1.04,.30,0,-180,90)}]]},
 /* in all four he is turned to his left, his right shoulder leads: so his arms stay open and the haft lies along the line he strikes on */twin_thrust:{button:'l',step:1,len:1.24,hit:.30,cut:.41,flow:.54,again:.60,lunge:[.12,.38,1.7],surge:[.24,.38],power:.8,l:[[0,.50],[.66,.96],[1.14,1.24]],r:[[0,.12],[.35,.92],[1.12,1.24]],keys:[[0,HOME],
  [.12,{y:.78,x:-.01,z:-.10,r:[3,34,0],s:[4,30,0],h:[-6,-58,0],...K(66,0,-10,1.08,.30,0,0,-36,0,-.12)}],
  [.22,{y:.71,x:0,z:-.16,r:[2,50,2],s:[2,36,2],h:[-4,-84,0],...K(86,0,0,1.10,.30,0,0,-3,-.02,-.30),RF:f(-.16,.18,.25),rp:-10}],
  [.28,{y:.67,x:0,z:.02,r:[8,44,-2],s:[8,30,-4],h:[-12,-72,2],...K(74,0,0,1.04,.35,0,0,0,-.03,.08),RF:f(-.18,.56,.21),rp:-10}],
  [.33,{y:.61,x:0,z:.17,r:[12,36,-6],s:[12,24,-10],h:[-18,-56,6],...K(60,0,-1,.98,.38,0,0,0,-.05,.38),RF:f(-.20,.76),rp:0,LF:f(.20,-.36,.18),lp:36}],
  [.38,{y:.585,x:0,z:.22,r:[13,32,-8],s:[14,20,-12],h:[-20,-48,8],...K(52,0,-1,.95,.39,0,0,0,-.06,.48)}],
  [.60,{y:.60,x:0,z:.20,r:[12,34,-7],s:[12,22,-10],h:[-18,-52,6],...K(56,0,-1,.96,.39,0,0,0,-.06,.43)}],
  [.84,{y:.72,x:0,z:.08,r:[8,22,-2],s:[8,14,-3],h:[-12,-30,2],...K(36,0,-12,1.06,.32,0,0,-36,-.03,.12),LF:f(.21,.10,.18),lp:8}],
  [1.04,{y:.86,x:0,z:.01,r:[6,0,0],s:[6,0,1],h:[-10,2,0],...K(0,0,-23,1.04,.31,0,0,-76),LF:f(.19,.20),RF:f(-.20,.06,.18),lp:0,rw:-16}],[1.24,HOME]]},
 twin_back:{button:'l',step:2,len:1.16,hit:.24,cut:.34,flow:.46,again:.52,lunge:[.08,.32,-.5],surge:[.18,.32],power:.8,l:[[0,.08],[.25,.80],[1.00,1.16]],r:[[0,.44],[.66,.90],[1.02,1.16]],keys:[
  [0,{...HOME,y:.60,x:0,z:.20,r:[12,34,-7],s:[12,22,-10],h:[-18,-52,6],...K(56,0,-1,.96,.39,0,0,0,-.06,.43),LF:f(.20,-.26),RF:f(-.20,.54),lw:20,rw:-10}],
  [.11,{y:.66,x:0,z:.13,r:[8,44,-4],s:[8,30,-5],h:[-10,-30,2],...K(72,0,4,1.03,.37,0,0,0,-.06,.34),LF:f(.21,-.42,.24),lp:14}],
  [.19,{y:.67,x:0,z:-.04,r:[2,56,2],s:[0,38,3],h:[-2,16,0],...K(90,0,6,1.07,.34,0,0,0,-.06,-.02),LF:f(.22,-.66,.19),lp:0}],
  [.25,{y:.63,x:.01,z:-.18,r:[-2,64,8],s:[-4,42,10],h:[2,40,-4],...K(104,0,7,1.05,.32,0,0,0,-.06,-.42),LF:f(.23,-.76),lw:60}],
  [.33,{y:.62,x:.01,z:-.22,r:[-3,66,10],s:[-6,43,12],h:[3,42,-5],...K(108,0,7,1.04,.32,0,0,0,-.06,-.52)}],
  [.52,{y:.65,x:.01,z:-.18,r:[0,60,7],s:[-3,38,9],h:[0,34,-3],...K(98,0,7,1.06,.32,0,0,0,-.05,-.42)}],
  [.74,{y:.78,x:0,z:-.06,r:[4,34,1],s:[4,20,2],h:[-6,-14,0],...K(54,0,-8,1.06,.31,0,0,-34,-.02,-.10),RF:f(-.20,.20,.17)}],
  [.96,{y:.88,x:0,z:-.01,r:[5,4,0],s:[5,2,1],h:[-9,2,0],...K(4,0,-23,1.04,.31,0,0,-76),LF:f(.19,.14,.16),RF:f(-.20,-.10),lw:10,rw:-28}],[1.16,HOME]]},
 twin_cleave:{regrips:.40,button:'l',step:3,len:1.30,hit:.37,cut:.45,flow:.56,again:.64,lunge:[.06,.40,1.0],surge:[.22,.40],power:.85,l:[[0,.16],[.37,.92],[1.12,1.30]],r:[[0,.44],[.70,1.02],[1.18,1.30]],keys:[
  [0,{...HOME,y:.70,x:0,z:-.10,r:[2,52,3],s:[-1,34,5],h:[-2,-20,0],...K(86,0,7,1.08,.32,0,0,0,-.05,-.28),LF:f(.20,-.44),RF:f(-.20,.24),lw:30,rw:-10}],
  [.11,{y:.78,x:0,z:-.05,r:[0,36,0],s:[-4,24,0],h:[0,-40,0],...K(60,0,-34,1.18,.36,0,-50,0,-.03,-.06)}],
  [.22,{y:.85,x:0,z:.02,r:[-6,6,0],s:[-8,4,0],h:[6,-6,0],...K(10,0,-90,1.38,.46,-.16,-90,0),LF:f(.22,.20,.27),lp:-8,lw:10,RF:f(-.24,.04)}],
  [.30,{y:.80,x:0,z:.08,r:[8,-12,0],s:[2,-10,0],h:[-8,16,0],...K(-22,0,-142,1.35,.40,-.18,-90,4),LF:f(.24,.54,.21)}],
  [.345,{y:.72,x:0,z:.12,r:[16,-22,0],s:[16,-20,0],h:[-22,34,0],...K(-42,0,-168,1.18,.35,-.08,-90,10),LF:f(.25,.66,.15)}],
  [.38,{y:.66,x:-.01,z:.14,r:[21,-34,-1],s:[24,-26,0],h:[-28,48,0],...K(-60,0,-192,1.03,.35,0,-90,12),LF:f(.25,.68),lp:0,lw:10,RF:f(-.20,-.20,.19),rp:30}],
  [.44,{y:.63,x:-.01,z:.14,r:[24,-40,-2],s:[28,-28,0],h:[-30,56,0],...K(-68,0,-212,.91,.35,0,-90,11)}],
  [.56,{y:.63,x:-.01,z:.13,r:[23,-41,-2],s:[27,-29,0],h:[-28,58,0],...K(-70,0,-216,.89,.34,0,-90,11)}],
  [.66,{y:.64,x:-.01,z:.12,r:[21,-41,-2],s:[25,-29,0],h:[-26,58,0],...K(-70,0,-216,.90,.34,0,-90,12)}],
  [.88,{y:.74,x:-.01,z:.06,r:[14,-34,0],s:[15,-22,1],h:[-18,48,0],...K(-56,0,-196,1.0,.32,0,-128,54),RF:f(-.20,-.10,.18),rp:8}],
  [1.10,{y:.86,x:-.01,z:.0,r:[6,-20,0],s:[7,-12,1],h:[-11,30,0],...K(-32,0,-166,1.03,.31,0,-168,86),RF:f(-.20,-.17),rp:0,LF:f(.20,.26,.18),rw:-26}],
  [1.30,{...HOME,...K(-20,0,-153,1.04,.30,0,-180,90)}]]},
 twin_wind:{spin:true,ends:[1,0],len:.34,keys:[[0,HOME],[.14,{...SPIN,y:.72,x:-.05,z:-.07,r:[10,-44,-4],s:[14,-34,6],h:[-12,76,0],...K(-78,-18,9,1.04,.32),RF:f(-.22,-.18)}],[.23,{...SPIN,y:.74,x:-.03,z:-.06,r:[8,-14,-3],s:[16,-44,5],h:[-12,58,0],...K(-58,-22,6,1.02,.34),RF:f(-.21,-.12)}],[.34,SPIN]]},
 /* laid on his turn by the game: at .16 blade A comes by before him, at .64 blade B. Before either he sinks and his hips go first, his back and arms come after and throw it through, then he rises out of it */twin_spin:{spin:true,loop:1,ends:[0,0],len:.80,keys:[[0,SPIN],[.06,spun({y:.735,r:[4,30,4],s:[22,-34,3],h:[-12,26,0]},-4,-14,3,1.0,.34)],[.16,spun({y:.765,r:[6,16,-5],s:[24,10,-4],h:[-16,-8,0]},26,2,-6,.95,.40)],[.25,spun({y:.82,r:[-8,2,-2],s:[10,10,-2],h:[0,4,0]},12,-2,-2,1.03,.36)],[.38,spun({y:.84,r:[-10,2,0],s:[14,-8,0],h:[-2,24,0]},-6,-10,0,1.06,.35)],[.52,spun({y:.735,r:[4,30,-4],s:[22,-34,-3],h:[-12,26,0]},-4,-14,-3,1.0,.34)],[.64,spun({y:.765,r:[6,16,5],s:[24,10,4],h:[-16,-8,0]},26,2,6,.95,.40)],[.72,spun({y:.82,r:[-8,2,2],s:[10,10,2],h:[0,4,0]},12,-2,2,1.03,.36)],[.80,SPIN]]},
 twin_out:{spin:true,ends:[0,1],len:.95,keys:[[0,SPIN],[.14,{...SPIN,y:.76,r:[0,16,4],s:[16,8,0],h:[-10,0,0],...K(24,4,-3,1.0,.35)}],
  /* the weight goes on without him */[.28,{...SPIN,y:.70,x:.05,z:-.02,r:[12,24,9],s:[20,30,4],h:[-18,-34,0],...K(54,20,-9,.94,.34,.04),LF:f(.34,.18),RF:f(-.22,-.16),lw:18}],
  [.40,{y:.675,x:.07,z:.02,r:[17,26,8],s:[25,34,2],h:[-24,-42,0],...K(60,26,-13,.90,.34,.04)}],
  [.60,{y:.74,x:.03,z:.01,r:[11,10,3],s:[15,14,1],h:[-16,-14,0],...K(24,24,-18,.98,.33)}],
  [.78,{y:.85,x:0,z:0,r:[6,-6,0],s:[8,-2,1],h:[-11,10,0],...K(-8,22,-24,1.02,.31),LF:f(.20,.20),RF:f(-.20,-.17),lw:8,rw:-24}],[.95,HOME]]},
 twin_haul:{regrips:.40,button:'f',step:1,ends:[0,1],len:1.86,hit:.47,cut:.55,flow:1.16,again:1.24,lunge:[.20,.48,1.5],surge:[.34,.48],power:1.2,low:.02,l:[[.50,1.44],[1.70,1.86]],r:[[.53,.68],[.84,1.50],[1.74,1.86]],keys:[[0,SPIN],
  [.13,{...SPIN,y:.72,z:-.06,r:[2,-10,-2],s:[8,-18,2],h:[-6,26,0],...K(-28,0,38,1.16,.33,0,60,-104)}],
  [.25,{y:.80,x:-.02,z:-.07,r:[-4,-16,0],s:[-16,-14,0],h:[8,24,0],...K(-30,0,96,1.50,.30,-.06,96,-46),LF:f(.20,.16),RF:f(-.20,-.12),lp:0,rp:0}],
  /* off the ground */[.35,{y:1.04,x:0,z:.02,r:[-6,-18,0],s:[-22,-14,0],h:[14,22,0],...K(-32,0,128,1.86,.22,-.10,90,-14),LF:f(.20,.26,.40),RF:f(-.20,-.20,.42),lp:10,rp:44}],
  [.42,{y:.96,x:.02,z:.09,r:[10,-20,0],s:[8,-18,0],h:[-8,30,0],...K(-38,0,62,1.52,.38,-.02,90,-8),LF:f(.21,.52,.24),RF:f(-.22,-.28,.34),lp:0,rp:40}],
  [.47,{y:.68,x:.04,z:.14,r:[24,-26,0],s:[28,-22,0],h:[-30,42,0],...K(-48,0,-8,1.0,.39,0,90,-6),LF:f(.24,.62),RF:f(-.24,-.34,.19),rp:42}],
  [.52,{y:.56,x:.05,z:.13,r:[29,-30,0],s:[35,-25,0],h:[-36,48,0],...K(-55,0,-35,.79,.39,0,90,-6),rp:52}],
  [.66,{y:.55,x:.05,z:.12,r:[29,-31,0],s:[36,-25,0],h:[-35,48,0],...K(-56,0,-36,.78,.39,0,90,-7)}],
  /* he sets himself against it */[.74,{y:.54,x:.04,z:.08,r:[27,-34,0],s:[34,-26,0],h:[-32,52,0],...K(-60,0,-38,.78,.39,0,90,-7),RF:f(-.26,-.52,.20),rp:10}],
  /* and tears it out toward himself */[.82,{y:.60,x:.01,z:-.06,r:[8,-44,-2],s:[10,-34,2],h:[-12,70,0],...K(-76,0,-62,.94,.37,0,90,-6,-.07),RF:f(-.27,-.60),rp:0}],
  [.89,{y:.66,x:-.03,z:-.16,r:[-6,-54,-3],s:[-12,-40,4],h:[6,84,0],...K(-92,0,-116,1.12,.35,0,90,-3,-.13)}],
  [.98,{y:.68,x:-.05,z:-.19,r:[-9,-60,-4],s:[-18,-44,5],h:[12,90,0],...K(-102,0,-166,1.22,.34,0,90,0,-.12)}],
  [1.20,{y:.68,x:-.05,z:-.17,r:[-5,-58,-3],s:[-12,-42,4],h:[6,88,0],...K(-98,0,-172,1.18,.33,0,96,2,-.08)}],
  [1.46,{y:.80,x:-.03,z:-.07,r:[3,-36,-1],s:[2,-24,2],h:[-6,58,0],...K(-62,0,-160,1.08,.32,0,146,50),LF:f(.20,.36,.17)}],
  [1.68,{y:.88,x:-.01,z:-.01,r:[4,-16,0],s:[5,-10,1],h:[-9,27,0],...K(-27,0,-154,1.04,.305,0,174,84),LF:f(.19,.20),RF:f(-.20,-.34,.18),rw:-40}],
  [1.86,{...HOME,...K(-20,0,-153,1.04,.30,0,180,90)}]]},
 twin_lance:{button:'f',step:1,ends:[0,1],len:1.66,hit:.36,cut:.60,flow:.98,again:1.06,lunge:[.28,.58,4.2],surge:[.26,.58],power:1.2,l:[[0,.30],[1.10,1.36],[1.54,1.66]],r:[[0,.26],[.58,1.24],[1.52,1.66]],keys:[[0,SPIN],
  [.13,{...SPIN,y:.72,x:0,z:-.08,r:[2,26,0],s:[6,20,0],h:[-6,-36,0],...K(46,0,0,1.08,.33,0,0,-44,0,-.06)}],
  [.26,{y:.62,x:0,z:-.18,r:[4,54,2],s:[4,38,2],h:[-8,-90,0],...K(92,0,1,1.09,.30,0,0,0,-.02,-.34),LF:f(.20,-.24),RF:f(-.19,.16,.20),lw:30}],
  [.34,{y:.60,x:0,z:.06,r:[14,46,-3],s:[13,30,-5],h:[-20,-72,2],...K(74,0,0,.99,.37,0,0,0,-.03,.16),RF:f(-.19,.48,.26),rp:-10,LF:f(.19,-.46,.20),lp:40}],
  [.42,{y:.58,x:0,z:.19,r:[16,34,-6],s:[16,22,-8],h:[-24,-50,4],...K(54,0,-1,.90,.41,0,0,0,-.05,.48),RF:f(-.20,.70,.22),LF:f(.19,-.60,.27),lp:58}],
  [.58,{y:.54,x:0,z:.22,r:[16,30,-7],s:[17,18,-9],h:[-24,-42,4],...K(46,0,-2,.87,.42,0,0,0,-.06,.54),RF:f(-.22,.78),rp:0,LF:f(.20,-.48,.18),lp:44}],
  [.98,{y:.56,x:0,z:.20,r:[14,32,-6],s:[15,20,-8],h:[-21,-46,4],...K(50,0,-3,.89,.41,0,0,0,-.06,.46)}],
  [1.24,{y:.70,x:0,z:.08,r:[10,20,-3],s:[10,12,-3],h:[-15,-26,2],...K(32,0,-14,1.04,.33,0,0,-38,-.02,.12),LF:f(.21,-.06,.18),lp:10}],
  [1.46,{y:.86,x:0,z:.01,r:[5,0,0],s:[6,0,1],h:[-9,4,0],...K(0,0,-24,1.04,.31,0,0,-78),LF:f(.19,.20),RF:f(-.20,.06,.18),lp:0,lw:8,rw:-16}],[1.66,HOME]]}};
const STAND={two_idle:{len:4.0,loop:1,fade:.2,events:[],two:LEFT,long:TIP,fps:30,keys:[[0,HOME],[1.0,{y:.888,s:[7,-8,1],h:[-11,18,0],...K(-20,20,-28,1.025,.30)}],[2.0,{y:.902,s:[4,-7,1],h:[-7,25,0],...K(-20,20,-26.5,1.045,.30)}],[3.0,{y:.89,s:[7,-9,1],h:[-10,14,0],...K(-21,20,-28,1.03,.30)}],[4.0,'first']]}};
const V=(...v)=>new THREE.Vector3(...v),D=Math.PI/180,cl=(x,p=0,q=1)=>Math.max(p,Math.min(q,x)),ss=(p,q,x)=>{x=cl((x-p)/(q-p));return x*x*(3-2*x)},r5=v=>+v.toFixed(4),flat=(L,get)=>{let was=null;return L.flatMap(f=>{const q=get(f).clone().normalize();if(was&&was.dot(q)<0)q.set(-q.x,-q.y,-q.z,-q.w);was=q;return q.toArray().map(r5)})};
const M0=grabbed(THREE,node,names,S,hold.arm,()=>home,STAND).two_idle;Object.assign(home,M0.frames[0]);
// What the keys leave undone: in every picture the weapon is moved bodily until both fists are within his arms' reach and neither haft nor blades are in him, and that is made even over time
// the weapon as points, for what it may not go through: haft, guards, and a crescent at either end (shape.mjs, what the stand-in is made of as well)
const B2=points().map(q=>V(q[0],q[1]-HALF,q[2])),BS=straight().map(q=>V(q[0],q[1]-HALF,q[2])),GRACE=/^twin_(thrust|back|cleave|lance)$/;
const CAP=[['trunk','Hips','Spine2',.135],['head','Neck','Head',.10],['legs','LeftUpLeg','LeftLeg',.085],['legs','RightUpLeg','RightLeg',.085],['legs','LeftLeg','LeftFoot',.06],['legs','RightLeg','RightFoot',.06],['arms','LeftArm','LeftForeArm',.05],['arms','RightArm','RightForeArm',.05]],WP=n=>V().setFromMatrixPosition(node[n].matrixWorld),caps=()=>{const hd=WP('Head');return[...CAP.map(([n,a,b,R])=>[n,WP(a),WP(b),R]),['head',hd,hd.clone().add(V().setFromMatrixColumn(node.Head.matrixWorld,1).normalize().multiplyScalar(.13)),.115]]};
const REST=all.map(b=>[b,b.position.clone(),b.quaternion.clone()]),rests=()=>{for(const [b,p,q] of REST){b.position.copy(p);b.quaternion.copy(q)}node.root.updateMatrixWorld(true)},make=(M,fps=FPS)=>{rests();return grabbed(THREE,node,names,S,hold.arm,()=>home,Object.fromEntries(Object.entries(M).map(([n,m])=>[n,{...m,two:WIDE,long:TIP,fps,events:[]}])))},put0=p=>{names.forEach((n,i)=>node[n].quaternion.copy(p.q[i]));node.Hips.position.copy(p.h).multiplyScalar(S);if(p.sq)node.hand_r.quaternion.copy(p.sq);node.root.updateMatrixWorld(true)};
const log=console.log,easy=()=>{console.log=()=>{};let M=MOVES;try{for(let round=0;round<2;round++){const F=make(M);M=Object.fromEntries(Object.entries(M).map(([n,m])=>{const L=F[n].frames.map(p=>{put0(p);const m=node.hand_r.matrixWorld,c=WP('hand_r'),b=V().setFromMatrixColumn(m,1).normalize();return{c,l:c.clone().addScaledVector(b,-WIDE),sr:WP('RightArm'),sl:WP('LeftArm'),caps:caps().filter((q,i)=>q[0]!=='arms'||/* uppers: what lies along a line beside him runs under his arm */i<8&&i>5&&GRACE.test(n)),Q:(GRACE.test(n)?BS:B3).map(q=>q.clone().applyMatrix4(m)),d:V()}});
  for(let it=0;it<45;it++){for(const f of L){const g=V();for(const [p,s,R] of [[f.c,f.sr,REACH[0]],[f.l,f.sl,REACH[1]]]){const u=s.clone().sub(p).sub(f.d),l=u.length();if(l>R)g.addScaledVector(u,(l-R)/l)}
    for(const [,a,b,R] of f.caps){const e=b.clone().sub(a),l=e.lengthSq();let best=.025,way=null;for(const q of f.Q){const p=q.clone().add(f.d),t=cl(p.clone().sub(a).dot(e)/l),u=p.sub(a.clone().addScaledVector(e,t)),r=u.length()-R;if(r<best){best=r;way=u}}if(way)g.addScaledVector(way.normalize(),(.025-best)*1.7)}f.d.addScaledVector(g,.45)}
   for(let k=0;k<2;k++){const D=L.map(f=>f.d.clone());L.forEach((f,i)=>{const p=D[Math.max(0,i-1)],q=D[Math.min(L.length-1,i+1)];f.d.multiplyScalar(.5).addScaledVector(p,.25).addScaledVector(q,.25)})}}
  /* at its ends he is as he stands */const T=m.len;L.forEach((f,i)=>{const t=i/FPS;f.d.multiplyScalar(((m.ends||[n==='twin_reap'||n==='twin_thrust',1])[0]?ss(0,.12,t+1e-3):1)*((m.ends||[0,1])[1]?1-ss(T-.14,T,t):1))});
  return[n,{...m,keys:[...m.keys.map(([t,k])=>{const q={...k};delete q.RH;return[t,q]}),...L.map((f,i)=>[Math.min(T,i/FPS),{_:1,RH:[...f.c.clone().add(f.d).toArray(),1]}])].sort((a,b)=>a[0]-b[0]||(a[1]._?1:0)-(b[1]._?1:0)).reduce((A,[t,k])=>{const l=A.at(-1);if(l&&Math.abs(l[0]-t)<1e-4&&k._){Object.assign(l[1],{RH:k.RH})}else A.push([t,k]);return A},[])}]}))}}finally{console.log=log}return M};
const B3=B2.filter((q,i)=>true),REACH=[.50,.50];console.log('arm',node.RightForeArm.position.length().toFixed(3),node.RightHand.position.length().toFixed(3),node.LeftForeArm.position.length().toFixed(3),node.LeftHand.position.length().toFixed(3),'fist',node.hand_r.position.length().toFixed(3),B2.length,B3.length);{put0(home);const c=WP('hand_r');console.log('home',c.toArray().map(v=>v.toFixed(3)).join(),'want',HOME.RH.slice(0,3).join(),'shoulders',WP('RightArm').toArray().map(v=>v.toFixed(3)).join(),WP('LeftArm').toArray().map(v=>v.toFixed(3)).join(),'head',WP('Head').toArray().map(v=>v.toFixed(3)).join())}const SOLVED=easy(),made=make(SOLVED);rests();if(process.argv.includes('--home')){for(const [n,F] of [['idle',M0],['solved',made.twin_reap],['raw',make({twin_reap:MOVES.twin_reap}).twin_reap]]){put0(F.frames[0]);console.log(n,WP('hand_r').toArray().map(v=>v.toFixed(3)).join(),V(0,1,0).transformDirection(node.hand_r.matrixWorld).toArray().map(v=>v.toFixed(3)).join(),WP('Head').toArray().map(v=>v.toFixed(3)).join())}}
const put=p=>{names.forEach((n,i)=>node[n].quaternion.copy(p.q[i]));node.Hips.position.copy(p.h).multiplyScalar(S);node.hand_r.quaternion.copy(p.sq);node.root.updateMatrixWorld(true)};
const out={note:'made by tools/vista/weapons/twinblade/clips.mjs',frames:{}},film=(n,L,len)=>{out.frames[n]={carry:true,frames:L.length,seconds:len,hips:L.flatMap(p=>p.h.toArray().map(r5)),tracks:{...Object.fromEntries(names.map((k,i)=>[k,flat(L,p=>p.q[i])])),hand_r:flat(L,p=>p.sq)}}};
{const wp=n=>V().setFromMatrixPosition(node[n].matrixWorld),wq=n=>node[n].getWorldQuaternion(new THREE.Quaternion()),Qn=()=>new THREE.Quaternion(),ry=a=>Qn().setFromAxisAngle(V(0,1,0),a*D),rx=a=>Qn().setFromAxisAngle(V(1,0,0),a*D),set=(n,q)=>{const b=node[n];b.quaternion.copy(wq(b.parent.name).invert().multiply(q)).normalize();b.updateWorldMatrix(false,true)},TAU=2*Math.PI,say={};
 node.root.traverse(b=>b.userData.q0=b.quaternion.clone());node.root.updateMatrixWorld(true);
 // both arms round the haft: c where the right fist is, az el roll the weapon in the world
 const round=(c,[az,el,roll],mem,n)=>{const z=az*D,b=V(Math.sin(z)*Math.cos(el*D),Math.sin(el*D),Math.cos(z)*Math.cos(el*D)),r=hold.arm('Right','hand_r',c,b,mem.r??={},wp('RightArm').add(V(-.5,-.5,-.1))),x=V(Math.cos(z),0,-Math.sin(z));x.addScaledVector(b,-x.dot(b)).normalize().applyAxisAngle(b,roll*D);const sq=wq('RightHand').invert().multiply(Qn().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,b,x.clone().cross(b)))),l=hold.arm('Left','hand_l',wp('hand_r').addScaledVector(b,-LEFT),b,mem.l??={},wp('LeftArm').add(V(.5,-.5,-.1))),q=say[n]??=[0,0,0];q[0]=Math.max(q[0],r.miss);q[1]=Math.max(q[1],l.miss);q[2]=Math.max(q[2],r.wrist,l.wrist);return sq};
 // before him from fist to fist, low on his right; it rides on his steps
 const fist=(x,y,z)=>wp('Spine1').add(V(x,y,z)),G={two_walk:[6,0,ph=>{const u=Math.sin(ph*2*TAU-1.2),w=Math.sin(ph*TAU-.5);return[fist(-.17,-.19+.012*u,.27+.012*w),[-88+3*w,-26+1.6*u,0]]}],two_run:[5,0,ph=>{const u=Math.sin(ph*2*TAU-1.3),w=Math.sin(ph*TAU-.6);return[fist(-.18,-.17+.022*u,.26+.02*w),[-90+4*w,-24+2.6*u,0]]}],two_sprint:[4,0,ph=>{const u=Math.sin(ph*2*TAU-1.3),w=Math.sin(ph*TAU-.6);return[fist(-.19,-.19+.026*u,.24+.03*w),[-97+5*w,-20+3*u,0]]}]};
 for(const [n,[tw,up,at]] of Object.entries(G)){const c=clipOf(n),N=c.Hips.translation.length/3,q=(k,j)=>c[k]?.rotation&&Qn().fromArray(c[k].rotation,(c[k].rotation.length>4?j:0)*4),L=[],mem={};
  for(let j=-10;j<N;j++){const i=j<0?j+N-1:j;node.root.traverse(b=>b.quaternion.copy(b.userData.q0));for(const k of names){const v=q(k,i);if(v)node[k].quaternion.copy(v)}node.Hips.position.fromArray(c.Hips.translation,i*3);node.root.updateMatrixWorld(true);const head=wq('Head'),neck=wq('Neck');for(const k of ['Spine','Spine1','Spine2'])set(k,ry(tw/3).multiply(rx(up/3)).multiply(wq(k)));set('Neck',neck);set('Head',head);const [g,A]=at(i/(N-1)),sq=round(g,A,mem,n);if(j>=0)L.push({q:names.map(k=>node[k].quaternion.clone()),h:node.Hips.position.clone(),sq})}
  film(n,L,J.animations.find(a=>a.name===n)&&acc(J.animations.find(a=>a.name===n).samplers[0].input).at(-1))}
 film('two_idle',M0.frames.map(p=>({...p,h:p.h.clone().multiplyScalar(S)})),4.0);
 put(home);const [b]=[wp('hand_r')];console.log('stand: fist',b.toArray().map(v=>v.toFixed(3)).join());
 for(const [n,[r,l,w]] of Object.entries(say))console.log(n+': right misses',(r*100).toFixed(1),'left',(l*100).toFixed(1),'cm, wrist up to',(w/D).toFixed(0))}
for(const [n,m] of Object.entries(MOVES)){const L=made[n].frames.map((p,i)=>{const w=(m.ends||[0,1])[1]?ss(m.len-(m.regrips||.16),m.len-1/120,i/FPS):0;if(!w||!home.sq)return p;/* the weapon goes its own straight way home, whatever his wrists do: after a blow that turned it over his forearm comes back the other way round (regrips: in so long) */const held=q=>{put(q);return node.hand_r.getWorldQuaternion(new THREE.Quaternion())},to=held(home),sq=held(p).slerp(to,w),n={q:p.q.map((q,k)=>q.clone().slerp(home.q[k],w)),h:p.h.clone().lerp(home.h,w),sq:home.sq};put(n);n.sq=node.hand_r.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(sq);return n});
 if(m.spin){out.frames[n]={frames:L.length,seconds:m.len,hips:L.flatMap(p=>p.h.clone().multiplyScalar(S).toArray().map(r5)),tracks:{...Object.fromEntries(names.map((k,i)=>[k,flat(L,p=>p.q[i])])),hand_r:flat(L,p=>p.sq)},data:{seconds:m.len,frames:L.length,loop:!!m.loop,lift:0,torch:0,events:[],timing:{wind:0,hit:0,cut:9,dodge:0,move:9,chain:9,end:9},hand:'both',flare:0,side:[-90,-90],turned:[0,0],surge:[-1,-.9],weapon:'twinblade',button:'r',flow_from:9,again_from:9,fade:.10}};continue}
 const at=(t,q,i)=>{const k=m.keys.filter(x=>x[1][q]),j=Math.max(1,k.findIndex(x=>x[0]>=t)),[p,s]=[k[j-1],k[j]];return p[1][q][i]+(s[1][q][i]-p[1][q][i])*cl((t-p[0])/(s[0]-p[0]))},az=t=>{const z=at(t,'A',0),e=at(t,'A',1);return Math.round(Math.cos(e*D)<0?z+180:z)},chest=t=>Math.round(at(t,'r',1)+at(t,'s',1));
 let far=0;L.forEach((p,i)=>{const t=i/FPS;if(t<m.hit-.03||t>m.cut+.01)return;put(p);const q=V(0,TIP,0).applyMatrix4(node.hand_r.matrixWorld);far=Math.max(far,Math.hypot(q.x,q.z))});
 const events=[...['l','r'].flatMap((s,i)=>m[s].filter(([t])=>t>0).map(([t])=>({t,name:'foot_down',side:i?'right':'left'}))),{t:m.hit,name:'strike_hits',side:'right'},{t:m.hit,name:'impact',side:'right',strength:m.power,hold:m.hold,on:'body'}].sort((p,q)=>p.t-q.t);
 out.frames[n]={frames:L.length,seconds:m.len,hips:L.flatMap(p=>p.h.clone().multiplyScalar(S).toArray().map(r5)),tracks:{...Object.fromEntries(names.map((k,i)=>[k,flat(L,p=>p.q[i])])),hand_r:flat(L,p=>p.sq)},data:{seconds:m.len,frames:L.length,loop:false,lift:0,torch:0,events,timing:{wind:m.surge[0],hit:m.hit,cut:m.cut,dodge:+(m.cut+.05).toFixed(3),move:+(m.again+.10).toFixed(3),chain:m.again,end:m.len},lunge:{from:m.lunge[0],to:m.lunge[1],metres:m.lunge[2]},hand:'both',flare:0,side:[az(.12),az(m.flow)],turned:[chest(.12),chest(m.flow)],surge:m.surge,plant:{l:m.l,r:m.r},impact:{t:m.hit,hold:m.hold,strength:m.power,on:'body'},weapon:'twinblade',button:m.button,step:m.step,flow_from:m.flow,again_from:m.again,fade:.13,raise:[m.len-.10,m.len-.02],reach:+far.toFixed(2)}};console.log(n,'reach',far.toFixed(2),'side',out.frames[n].data.side,'turned',out.frames[n].data.turned)}
// how near the weapon comes to him in each blow, cm (below 0 it is in him), and how fast its blades go, m/s
{ const near=()=>{const m=node.hand_r.matrixWorld,Q=B2.map(q=>q.clone().applyMatrix4(m)),r={ground:Math.min(...Q.map(q=>q.y))};for(const [n,a,b,R] of caps()){const d=b.clone().sub(a),l=d.lengthSq();let k=9;for(const q of Q){const u=cl(q.clone().sub(a).dot(d)/l);k=Math.min(k,q.distanceTo(a.clone().addScaledVector(d,u))-R)}r[n]=Math.min(r[n]??9,k)}return r};
 for(const n of ['two_idle','two_walk','two_run','two_sprint',...Object.keys(MOVES)]){const o=out.frames[n],T=o.tracks,L=[];let was=null;const each=n.startsWith('two')?3:2;for(let i=0;i<o.frames;i+=each){for(const k of names)node[k].quaternion.fromArray(T[k],i*4);node.Hips.position.fromArray(o.hips,i*3);node.hand_r.quaternion.fromArray(T.hand_r,i*4);node.root.updateMatrixWorld(true);const e=V(0,.94,0).applyMatrix4(node.hand_r.matrixWorld),dt=each*o.seconds/(o.frames-1);L.push({t:i/(o.frames-1)*o.seconds,...near(),v:was?e.distanceTo(was)/dt:0});was=e}
  const w=(k,s=1)=>{const q=L.reduce((a,b)=>s*b[k]<s*a[k]?b:a);return`${k} ${(k==='v'?q[k]:q[k]*100).toFixed(0)} (${q.t.toFixed(2)})`};console.log(n.padEnd(10),['head','trunk','legs','arms','ground'].map(k=>w(k)).join('  '),w('v',-1));if(process.argv.includes('--list'))console.log(L.map(q=>`   ${q.t.toFixed(2)} head ${(q.head*100).toFixed(0)} trunk ${(q.trunk*100).toFixed(0)} legs ${(q.legs*100).toFixed(0)} arms ${(q.arms*100).toFixed(0)} ground ${(q.ground*100).toFixed(0)} v ${q.v.toFixed(0)}`).join('\n'))}}
if(!home.sq)console.log('two_idle has no track for hand_r');fs.writeFileSync(ROOT+'twinblade/moves.json',JSON.stringify(out));console.log((fs.statSync(ROOT+'twinblade/moves.json').size/1024).toFixed(0)+' KB')
