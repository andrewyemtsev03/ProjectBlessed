// The hero's four blows with the Chaos Harvester, set by hand in the numbers of ../../hero/grabbed.mjs and ../../hero/twohand.mjs on the skeleton of assets/hero/hero.glb, which is only read. Writes assets/harvester/moves.json, which js/unique/harvester.js puts beside his own clips when the weapon is on trial.
//   node tools/vista/weapons/harvester/clips.mjs
// harvest_1 from high behind his right shoulder down and round at the knee, out high on his left. harvest_2 there the blade is turned over in his fists and comes back the other way. harvest_3 straight up, down before him, and the points are dragged home through whatever they caught. harvest_4 (right button) he folds up round the haft and waits, then once all the way round.
// How he carries it: over his right shoulder, the blades hanging behind his back like a reaper's on the way to the field (carry_idle, carry_walk, carry_run); at a sprint he trails it low behind him (carry_sprint). The legs of the three gaits are his own two_walk, two_run and two_sprint; harvester.js puts these in their place while he holds it.
// Azimuth grows to his left. The blade stands off the haft to the side azimuth grows to; roll 180 turns it the other way, -90 down when the haft is level before him
import fs from 'node:fs';import * as THREE from 'three';import {fileURLToPath as F} from 'node:url';import {grabbed} from '../../hero/grabbed.mjs';import {holder} from '../../hero/hold.mjs';import {THORN} from '../../hero/twohand.mjs';
const ROOT=F(new URL('../../../../game/vista/assets/',import.meta.url)),b=fs.readFileSync(ROOT+'hero/hero.glb'),n=b.readUInt32LE(12),J=JSON.parse(b.subarray(20,20+n)),bin=b.subarray(28+n),S=1.8/1.9,LEFT=.42,TIP=1.24,FPS=60;
const node={},all=J.nodes.map(q=>{const o=new THREE.Bone();o.name=q.name;if(q.translation)o.position.fromArray(q.translation);if(q.rotation)o.quaternion.fromArray(q.rotation);return o});J.nodes.forEach((q,i)=>{for(const c of q.children||[])all[i].add(all[c]);node[q.name]=all[i]});node.root.removeFromParent();node.root.updateMatrixWorld(true);
const acc=i=>{const a=J.accessors[i],v=J.bufferViews[a.bufferView],z={SCALAR:1,VEC3:3,VEC4:4}[a.type],T={5126:Float32Array,5122:Int16Array,5120:Int8Array}[a.componentType],o=(v.byteOffset||0)+(a.byteOffset||0),s=v.byteStride||z*T.BYTES_PER_ELEMENT,out=new Float32Array(a.count*z),k=a.normalized?(T===Int16Array?1/32767:1/127):1;for(let q=0;q<a.count;q++){const p=bin.subarray(o+q*s,o+q*s+z*T.BYTES_PER_ELEMENT),t=new T(p.buffer.slice(p.byteOffset,p.byteOffset+p.length));for(let e=0;e<z;e++)out[q*z+e]=t[e]*k}return out};
const clipOf=n=>{const tr={};for(const c of J.animations.find(a=>a.name===n).channels)(tr[J.nodes[c.target.node].name]??={})[c.target.path]=acc(J.animations.find(a=>a.name===n).samplers[c.sampler].output);return tr},tr=clipOf('two_idle');
const names=Object.keys(tr).filter(k=>tr[k].rotation&&!k.startsWith('cape_')&&!/^hand_|^sword/.test(k)),home={q:names.map(k=>new THREE.Quaternion().fromArray(tr[k].rotation,0)),h:new THREE.Vector3().fromArray(tr.Hips.translation,0).divideScalar(S),sq:tr.hand_r?.rotation?new THREE.Quaternion().fromArray(tr.hand_r.rotation,0):null};
const hold=holder(THREE,node,names,{p:node.hand_r.position.clone(),q:node.hand_r.quaternion.clone()},S,()=>{});
const g=(x,y,z)=>[x,y,z,1],a=(az,el,roll=0)=>[az,el,roll,1],f=(x,z,y=.135)=>[x,y,z,1],HOME={...THORN.thorn_1.keys[0][1],y:.90,x:-.01,z:-.01,r:[4,-14,0],s:[7,-12,2],h:[-11,24,0],RH:g(-.170,1.185,.115),A:a(-155,53,-70),LF:f(.19,.20),RF:f(-.20,-.17),lw:8,rw:-30},LAST=THORN.thorn_3;
export const MOVES={
 harvest_1:{button:'l',step:1,len:1.54,hit:.50,cut:.58,flow:.70,again:.82,lunge:[0,.74,1.2],surge:[.36,.53],hold:.05,power:.75,l:[[0,.345],[.49,.98],[1.25,1.54]],r:[[0,.58],[.80,1.08],[1.40,1.54]],keys:[[0,HOME],
  [.17,{y:.78,z:-.10,r:[10,-44,0],s:[16,-40,6],h:[-14,74,0],RH:g(-.42,1.06,-.22),A:a(-176,4)}],
  [.335,{y:.69,x:-.06,z:-.18,r:[8,-60,-4],s:[10,-50,10],h:[-6,92,0],RH:g(-.36,1.34,-.30),A:a(-204,30),LF:f(.22,.22)}],
  [.415,{y:.70,x:-.04,z:-.08,r:[14,-36,-2],s:[24,-52,6],h:[-18,74,0],RH:g(-.40,1.16,-.24),A:a(-190,18),LF:f(.22,.50,.28),lp:-14}],
  [.463,{y:.64,x:0,z:.10,r:[22,4,0],s:[34,-38,2],h:[-30,28,0],RH:g(-.40,.90,.16),A:a(-112,-2),LF:f(.22,.74,.16),lp:-10}],
  [.50,{y:.58,x:.02,z:.22,r:[28,28,2],s:[38,-2,0],h:[-38,-20,0],RH:g(-.05,.74,.64),A:a(-4,-12),LF:f(.22,.80),lp:0,rp:34,RF:f(-.24,-.34,.18)}],
  [.555,{y:.58,z:.23,r:[28,34,3],s:[38,8,-2],h:[-38,-30,0],RH:g(.04,.75,.63),A:a(22,-10)}],
  [.62,{y:.64,x:.07,z:.20,r:[18,50,4],s:[24,32,-6],h:[-24,-54,0],RH:g(.36,.98,.34),A:a(108,6)}],
  [.71,{y:.72,x:.12,z:.20,r:[6,64,5],s:[8,48,-10],h:[-6,-82,0],RH:g(.42,1.22,.0),A:a(172,22),RF:f(-.20,-.16,.22),rp:26}],
  [.82,{y:.73,x:.12,z:.19,r:[6,64,5],s:[10,48,-10],h:[-8,-84,0],RH:g(.36,1.20,-.10),A:a(190,20),RF:f(-.24,.10),rp:0,rw:10}],
  [.97,{y:.72,x:.08,z:.16,r:[16,44,2],s:[30,36,-4],h:[-24,-62,0],RH:g(.36,.84,.02),A:a(166,-20,4)}],
  [1.13,{y:.75,x:.02,z:.06,r:[19,10,0],s:[28,4,0],h:[-30,-10,0],RH:g(.08,.78,.42),A:a(66,-22,6),RF:f(-.26,-.06,.17),LF:f(.22,.44,.17),rw:-14}],
  [1.30,{y:.82,x:-.02,z:-.03,r:[14,-14,0],s:[24,-20,2],h:[-24,32,0],RH:g(-.32,.96,.28),A:a(-78,2,-24),LF:f(.20,.24),RF:f(-.21,-.20),rw:-32}],[1.54,HOME]]},
 harvest_2:{button:'l',step:2,len:1.42,hit:.44,cut:.52,flow:.66,again:.78,lunge:[0,.69,1.1],surge:[.31,.47],hold:.05,power:.75,l:[[0,.52],[.76,1.42]],r:[[0,.30],[.43,.98],[1.18,1.42]],keys:[
  [0,{...HOME,y:.73,x:.12,z:.08,r:[6,62,5],s:[8,46,-9],h:[-6,-82,0],RH:g(.36,1.20,-.10),A:a(186,20,0),LF:f(.20,.34),RF:f(-.24,-.06),rw:10,lw:30}],
  [.15,{y:.70,x:.11,z:0,r:[10,68,6],s:[14,50,-10],h:[-10,-92,0],RH:g(.34,1.30,-.24),A:a(200,28,90)}],
  [.29,{y:.66,x:.09,z:-.04,r:[16,62,5],s:[24,50,-8],h:[-18,-88,0],RH:g(.36,1.06,-.28),A:a(202,14,176)}],
  [.355,{y:.66,x:.05,z:.06,r:[20,34,2],s:[30,50,-5],h:[-24,-66,0],RH:g(.40,.86,-.08),A:a(176,0,180),RF:f(-.20,.26,.28),rp:-12}],
  [.40,{y:.63,x:.01,z:.15,r:[24,-2,0],s:[34,30,-2],h:[-30,-20,0],RH:g(.38,.76,.26),A:a(92,-8,180),RF:f(-.20,.62,.17),rp:-8,rw:0}],
  [.44,{y:.60,x:-.02,z:.22,r:[27,-26,-2],s:[36,4,0],h:[-36,20,0],RH:g(.04,.74,.64),A:a(4,-13,180),RF:f(-.20,.72),rp:0,LF:f(.22,-.04,.16),lp:26}],
  [.495,{y:.60,r:[26,-32,-3],s:[35,-6,2],h:[-34,28,0],RH:g(-.04,.75,.63),A:a(-20,-10,182)}],
  [.56,{y:.68,x:-.06,z:.21,r:[16,-48,-4],s:[20,-32,6],h:[-18,60,0],RH:g(-.40,1.0,.26),A:a(-108,6,184)}],
  [.66,{y:.75,x:-.10,z:.20,r:[4,-58,-5],s:[4,-44,9],h:[-4,78,0],RH:g(-.42,1.30,-.02),A:a(-172,26,186),LF:f(.24,.10,.20),lp:22}],
  [.78,{y:.76,x:-.10,z:.18,r:[4,-60,-5],s:[4,-46,9],h:[-4,82,0],RH:g(-.36,1.32,-.12),A:a(-190,28,190),LF:f(.22,.30),lp:0,lw:4}],
  [.98,{y:.76,x:-.06,z:.06,r:[14,-44,-2],s:[24,-38,6],h:[-20,66,0],RH:g(-.38,.98,-.14),A:a(-176,-8,260),RF:f(-.23,.40)}],
  [1.18,{y:.86,x:-.03,z:-.02,r:[8,-24,0],s:[14,-24,3],h:[-16,44,0],RH:g(-.31,1.08,.12),A:a(-174,18,274),RF:f(-.21,-.20),rw:-32}],[1.42,{...HOME,A:a(-155,53,290)}]]},
 harvest_3:{button:'l',step:3,len:1.90,hit:.58,cut:.65,flow:1.0,again:1.10,lunge:[0,.70,1.3],surge:[.42,.60],hold:.08,power:1,low:.03,l:[[0,.42],[.575,1.10],[1.45,1.90]],r:[[0,.42],[.66,1.20],[1.55,1.90]],keys:[
  [0,{...HOME,y:.78,x:-.08,z:.04,r:[4,-50,-4],s:[4,-40,8],h:[-4,72,0],RH:g(-.34,1.36,-.10),A:a(-12,150,0)}],
  [.18,{y:.74,x:-.04,z:-.10,r:[0,-24,-2],s:[-12,-20,4],h:[8,30,0],RH:g(-.16,1.54,-.08),A:a(-5,156,-60)}],
  [.36,{y:.74,x:0,z:-.12,r:[-2,-8,0],s:[-24,-8,0],h:[14,8,0],RH:g(-.05,1.60,-.10),A:a(0,158,-90),rw:-20}],
  [.46,{y:1.04,z:-.02,r:[-6,0,0],s:[-26,0,0],h:[10,0,0],RH:g(-.02,1.96,-.02),A:a(0,140,-90),LF:f(.19,.34,.36),RF:f(-.20,-.34,.34),lp:14,rp:46}],
  [.525,{y:.98,z:.08,r:[14,0,0],s:[6,0,0],h:[-8,0,0],RH:g(-.02,1.82,.42),A:a(0,84,-90),LF:f(.20,.58,.26),lp:0}],
  [.58,{y:.68,z:.18,r:[32,2,0],s:[38,2,0],h:[-36,-2,0],RH:g(-.01,1.06,.78),A:a(0,14,-90),LF:f(.23,.66),RF:f(-.22,-.40,.20)}],
  [.62,{y:.57,z:.16,r:[37,2,0],s:[47,2,0],h:[-42,0,0],RH:g(0,.86,.78),A:a(0,-3,-90),rp:50}],
  [.70,{y:.56,z:.15,r:[38,2,0],s:[48,2,0],h:[-42,0,0],RH:g(0,.85,.77),A:a(0,-4,-90)}],
  [.82,{y:.60,z:-.02,r:[16,-4,0],s:[24,-8,0],h:[-20,4,0],RH:g(-.08,.90,.50),A:a(-2,-3,-90)}],
  [.96,{y:.65,z:-.18,r:[-2,-18,0],s:[4,-20,2],h:[-6,30,0],RH:g(-.24,.94,.14),A:a(-10,-4,-88),RF:f(-.24,-.44),rp:0}],
  [1.12,{y:.73,x:-.04,z:-.12,r:[2,-32,-2],s:[4,-32,5],h:[-8,54,0],RH:g(-.38,1.02,-.02),A:a(-60,-2,-60)}],
  [1.34,{y:.80,x:-.04,z:-.07,r:[8,-28,0],s:[13,-28,4],h:[-14,50,0],RH:g(-.38,.98,-.02),A:a(-126,0,-60),LF:f(.21,.40,.20)}],
  [1.60,{y:.86,x:-.02,z:-.03,r:[7,-20,0],s:[12,-20,3],h:[-14,38,0],RH:g(-.30,1.12,.16),A:a(-164,24,-76),LF:f(.19,.20),RF:f(-.21,-.20),rw:-32}],[1.90,HOME]]},
 harvest_4:{button:'r',step:1,len:2.165,hit:.84,cut:1.20,flow:1.28,again:1.40,lunge:[.60,1.10,1.3],surge:[.70,.88],hold:.05,power:1,l:[[0,.70],[.835,1.22],[1.435,2.165]],r:[[0,.915],[1.15,1.58],[1.94,2.165]],keys:[[0,HOME],
  [.22,{y:.70,x:-.06,z:-.14,r:[18,-50,-3],s:[30,-44,5],h:[-24,84,0],RH:g(-.40,.82,-.26),A:a(-184,-12)}],
  [.48,{y:.585,x:-.08,z:-.18,r:[22,-66,-5],s:[34,-52,8],h:[-24,100,0],RH:g(-.33,.80,-.38),A:a(-218,-6)}],
  [.66,{y:.565,x:-.08,z:-.19,r:[23,-69,-5],s:[36,-54,8],h:[-24,104,0],RH:g(-.32,.80,-.39),A:a(-224,-4)}],
  ...LAST.keys.filter(([t])=>t>=.425).map(([t,k])=>{const T=+(t+.32).toFixed(3),q=structuredClone(k);if(q.A){if(t>1.8)return[T,{...HOME,r:[4,346,0],A:a(205,53,-70),lw:368,rw:330}];if(t>1.5)return[T,{...q,y:.84,s:[18,-22,3],h:[-20,40,0],RH:g(-.33,1.02,.14),A:a(204,16,-60),RF:f(-.21,-.20),LF:f(.19,.24)}];const u=Math.max(0,Math.min(1,(q.A[0]+100)/420));if(T<1.35){q.A[1]=t<.45?2:-5+17*u;q.A[2]=0;if(q.RH&&T<1.3)q.RH[1]=(q.RH[1]*.4+.86*.6)+.12*u}}return[T,q]})]}};
const STAND={two_idle:{len:4.2,loop:1,fade:.2,events:[],two:LEFT,long:TIP,fps:30,keys:[[0,HOME],[1.0,{y:.888,s:[9,-12,2],h:[-13,22,0],RH:g(-.170,1.168,.117),A:a(-155,52,-70)}],[2.0,{y:.902,s:[6,-11,2],h:[-9,30,0],RH:g(-.170,1.188,.113),A:a(-155,53.5,-70)}],[2.6,{y:.885,s:[10,-13,2],h:[-13,16,0],RH:g(-.170,1.160,.117),A:a(-155,51,-70)}],/* he shrugs it higher */[2.82,{y:.91,s:[4,-15,3],h:[-8,12,0],RH:g(-.170,1.230,.105),A:a(-157,57,-66)}],[3.12,{y:.89,s:[9,-12,2],h:[-12,18,0],RH:g(-.170,1.170,.117),A:a(-155,52,-70)}],[4.2,'first']]}};
const V=(...v)=>new THREE.Vector3(...v),D=Math.PI/180,cl=(x,p=0,q=1)=>Math.max(p,Math.min(q,x)),ss=(p,q,x)=>{x=cl((x-p)/(q-p));return x*x*(3-2*x)},r5=v=>+v.toFixed(4),flat=(L,get)=>{let was=null;return L.flatMap(f=>{const q=get(f).clone().normalize();if(was&&was.dot(q)<0)q.set(-q.x,-q.y,-q.z,-q.w);was=q;return q.toArray().map(r5)})};
const M0=grabbed(THREE,node,names,S,hold.arm,()=>home,STAND).two_idle;Object.assign(home,M0.frames[0]);
const made=grabbed(THREE,node,names,S,hold.arm,()=>home,Object.fromEntries(Object.entries(MOVES).map(([n,m])=>[n,{...m,two:LEFT,long:TIP,fps:FPS,events:[]}])));
const put=p=>{names.forEach((n,i)=>node[n].quaternion.copy(p.q[i]));node.Hips.position.copy(p.h).multiplyScalar(S);node.hand_r.quaternion.copy(p.sq);node.root.updateMatrixWorld(true)};
const out={note:'made by tools/vista/weapons/harvester/clips.mjs',frames:{}},film=(n,L,len)=>{out.frames[n]={carry:true,frames:L.length,seconds:len,hips:L.flatMap(p=>p.h.toArray().map(r5)),tracks:{...Object.fromEntries(names.map((k,i)=>[k,flat(L,p=>p.q[i])])),hand_r:flat(L,p=>p.sq)}}};
{const wp=n=>V().setFromMatrixPosition(node[n].matrixWorld),wq=n=>node[n].getWorldQuaternion(new THREE.Quaternion()),Qn=()=>new THREE.Quaternion(),ry=a=>Qn().setFromAxisAngle(V(0,1,0),a*D),rx=a=>Qn().setFromAxisAngle(V(1,0,0),a*D),set=(n,q)=>{const b=node[n];b.quaternion.copy(wq(b.parent.name).invert().multiply(q)).normalize();b.updateWorldMatrix(false,true)},TAU=2*Math.PI,say={};
 node.root.traverse(b=>b.userData.q0=b.quaternion.clone());node.root.updateMatrixWorld(true);
 // both arms round the haft: c where the right fist is, az el roll the scythe in the world
 const round=(c,[az,el,roll],mem,n)=>{const z=az*D,b=V(Math.sin(z)*Math.cos(el*D),Math.sin(el*D),Math.cos(z)*Math.cos(el*D)),r=hold.arm('Right','hand_r',c,b,mem.r??={},wp('RightArm').add(V(-.5,-.5,-.1))),x=V(Math.cos(z),0,-Math.sin(z));x.addScaledVector(b,-x.dot(b)).normalize().applyAxisAngle(b,roll*D);const sq=wq('RightHand').invert().multiply(Qn().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,b,x.clone().cross(b)))),l=hold.arm('Left','hand_l',wp('hand_r').addScaledVector(b,-LEFT),b,mem.l??={},wp('LeftArm').add(V(.5,-.5,-.1))),q=say[n]??=[0,0,0];q[0]=Math.max(q[0],r.miss);q[1]=Math.max(q[1],l.miss);q[2]=Math.max(q[2],r.wrist,l.wrist);return sq};
 // where the haft lies on his shoulder, and from there the fist
 const lies=(az,el,up=.125)=>{const z=az*D,b=V(Math.sin(z)*Math.cos(el*D),Math.sin(el*D),Math.cos(z)*Math.cos(el*D));return wp('RightArm').add(V(.005,up,-.01)).addScaledVector(b,-.21)};
 // [how far his back comes round again, how far up again], and the scythe by the moment of the step
 const G={two_walk:[24,-13,ph=>{const u=Math.sin(ph*2*TAU-1.2),w=Math.sin(ph*TAU-.5),A=[-153+4*w,51+2.2*u,-70];return[lies(A[0],A[1],.115+.008*u),A]}],two_run:[22,-10,ph=>{const u=Math.sin(ph*2*TAU-1.3),w=Math.sin(ph*TAU-.6),A=[-152+6*w,42+4*u,-66];return[lies(A[0],A[1],.12+.014*u),A]}],two_sprint:[8,-4,ph=>{const u=Math.sin(ph*2*TAU-1.3),w=Math.sin(ph*TAU-.6);return[wp('Hips').add(V(-.36+.03*w,.14+.03*u,.08+.07*w)),[-170+7*w,4+4*u,-20]]}]};
 for(const [n,[tw,up,at]] of Object.entries(G)){const c=clipOf(n),N=c.Hips.translation.length/3,q=(k,j)=>c[k]?.rotation&&Qn().fromArray(c[k].rotation,(c[k].rotation.length>4?j:0)*4),L=[],mem={};
  for(let j=-10;j<N;j++){const i=j<0?j+N-1:j;node.root.traverse(b=>b.quaternion.copy(b.userData.q0));for(const k of names){const v=q(k,i);if(v)node[k].quaternion.copy(v)}node.Hips.position.fromArray(c.Hips.translation,i*3);node.root.updateMatrixWorld(true);const head=wq('Head'),neck=wq('Neck');for(const k of ['Spine','Spine1','Spine2'])set(k,ry(tw/3).multiply(rx(up/3)).multiply(wq(k)));set('Neck',neck);set('Head',head);const [g,A]=at(i/(N-1)),sq=round(g,A,mem,n);if(j>=0)L.push({q:names.map(k=>node[k].quaternion.clone()),h:node.Hips.position.clone(),sq})}
  film(n,L,J.animations.find(a=>a.name===n)&&acc(J.animations.find(a=>a.name===n).samplers[0].input).at(-1))}
 film('two_idle',M0.frames.map(p=>({...p,h:p.h.clone().multiplyScalar(S)})),4.2);
 put(home);const [b]=[wp('hand_r')];console.log('stand: fist',b.toArray().map(v=>v.toFixed(3)).join(),'on the shoulder it would be',lies(-155,53).toArray().map(v=>v.toFixed(3)).join());
 for(const [n,[r,l,w]] of Object.entries(say))console.log(n+': right misses',(r*100).toFixed(1),'left',(l*100).toFixed(1),'cm, wrist up to',(w/D).toFixed(0))}
for(const [n,m] of Object.entries(MOVES)){const L=made[n].frames.map((p,i)=>{const w=ss(m.len-.16,m.len-1/120,i/FPS);return{q:p.q.map((q,k)=>q.clone().slerp(home.q[k],w)),h:p.h.clone().lerp(home.h,w),sq:home.sq?p.sq.clone().slerp(home.sq,w):p.sq}});
 const at=(t,q,i)=>{const k=m.keys.filter(x=>x[1][q]),j=Math.max(1,k.findIndex(x=>x[0]>=t)),[p,s]=[k[j-1],k[j]];return p[1][q][i]+(s[1][q][i]-p[1][q][i])*cl((t-p[0])/(s[0]-p[0]))},az=t=>{const z=at(t,'A',0),e=at(t,'A',1);return Math.round(Math.cos(e*D)<0?z+180:z)},chest=t=>Math.round(at(t,'r',1)+at(t,'s',1));
 let far=0;L.forEach((p,i)=>{const t=i/FPS;if(t<m.hit-.03||t>m.cut+.01)return;put(p);const q=V(0,TIP,0).applyMatrix4(node.hand_r.matrixWorld);far=Math.max(far,Math.hypot(q.x,q.z))});
 const events=[...['l','r'].flatMap((s,i)=>m[s].filter(([t])=>t>0).map(([t])=>({t,name:'foot_down',side:i?'right':'left'}))),{t:m.hit,name:'strike_hits',side:'right'},{t:m.hit,name:'impact',side:'right',strength:m.power,hold:m.hold,on:'body'}].sort((p,q)=>p.t-q.t);
 out.frames[n]={frames:L.length,seconds:m.len,hips:L.flatMap(p=>p.h.clone().multiplyScalar(S).toArray().map(r5)),tracks:{...Object.fromEntries(names.map((k,i)=>[k,flat(L,p=>p.q[i])])),hand_r:flat(L,p=>p.sq)},data:{seconds:m.len,frames:L.length,loop:false,lift:0,torch:0,events,timing:{wind:m.surge[0],hit:m.hit,cut:m.cut,dodge:+(m.cut+.05).toFixed(3),move:+(m.again+.10).toFixed(3),chain:m.again,end:m.len},lunge:{from:m.lunge[0],to:m.lunge[1],metres:m.lunge[2]},hand:'both',flare:0,side:[az(.12),az(m.flow)],turned:[chest(.12),chest(m.flow)],surge:m.surge,plant:{l:m.l,r:m.r},impact:{t:m.hit,hold:m.hold,strength:m.power,on:'body'},weapon:'harvester',button:m.button,step:m.step,flow_from:m.flow,again_from:m.again,fade:.13,raise:[m.len-.10,m.len-.02],reach:+far.toFixed(2)}};console.log(n,'reach',far.toFixed(2),'side',out.frames[n].data.side,'turned',out.frames[n].data.turned)}
if(!home.sq)console.log('two_idle has no track for hand_r');fs.writeFileSync(ROOT+'harvester/moves.json',JSON.stringify(out));console.log((fs.statSync(ROOT+'harvester/moves.json').size/1024).toFixed(0)+' KB')
