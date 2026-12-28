// Weapons in two hands: what the painted game never had. Set by hand like grabbed.mjs (same numbers, same machine); dagger strikes are set for the right hand, torch strikes for the left, the other side is their mirror.
// Every strike ends with the other hand drawn back: whoever strikes next with that hand is already half way there.
import {grabbed} from './grabbed.mjs';
const G={y:.93,x:0,z:0,r:[7,0,0],s:[12,0,0],h:[-12,0,0]};
// how the hand that waits is held: before the chest, or drawn back over the shoulder ready to go, or low and back as a counterweight
// A blade's way of waiting on both sides; the raised torch is laid over it by hero.js
const Lguard={L:[.24,-.27,.28],Ld:[.26,.14,.95],Le:[.5,-.6,-.2]},Lcock={L:[.42,-.14,.00],Ld:[.60,.30,.66],Le:[.6,-.4,-.5]},Llow={L:[.36,-.36,-.08],Ld:[.50,-.10,.85],Le:[.5,-.3,-.6]};
const Rcock={R:[-.42,-.12,.00],Rd:[-.60,.35,.62],Re:[-.6,-.4,-.5]},Rlow={R:[-.36,-.38,-.08],Rd:[-.50,-.12,.85],Re:[-.5,-.3,-.6]};
export const STRIKES={
 // ---- dagger, right hand. A slash across, the way back, a thrust from the hip
 dagger_1:{len:.44,hit:.115,cut:.155,flow:.165,again:.25,lunge:[.02,.13,.45],long:.36,keys:[
  [0,{...G,y:.94,s:[8,-24,0],h:[-10,18,0],R:[-.42,.06,-.04],Rd:[-.55,.70,-.15],Re:[-.7,-.3,-.4],...Lguard,LF:[.16,.135,.12,1],RF:[-.17,.135,-.06,1]}],
  [.05,{y:.91,z:.01,r:[8,-8,0],s:[9,-34,3],h:[-10,30,0],R:[-.45,.06,-.12],Rd:[-.60,.45,-.62],RF:[-.17,.20,.08,1],rp:8}],
  [.095,{y:.89,z:.05,r:[12,0,0],s:[14,-12,2],h:[-14,12,0],R:[-.36,-.02,.38],Rd:[-.70,.10,.70],RF:[-.16,.17,.26,1],rp:-10}],
  [.125,{y:.875,z:.08,r:[13,8,0],s:[18,14,-2],h:[-16,-10,0],R:[-.02,.04,.56],Rd:[.10,.30,1],LF:[.16,.145,-.06,1],lp:14,RF:[-.16,.135,.30,1],rp:0,L:[.32,-.20,.18],Ld:[.25,.24,.92]}],
  [.16,{y:.87,z:.08,r:[13,12,0],s:[18,30,-4],h:[-16,-26,0],R:[.26,-.18,.38],Rd:[.88,-.14,.40],Re:[-.5,-.6,.1],...Lcock}],
  [.23,{y:.88,z:.07,s:[17,35,-4],h:[-15,-30,0],R:[.29,-.24,.31],Rd:[.92,-.22,.10],L:[.43,-.12,-.05]}],
  [.32,{y:.92,z:.04,r:[8,6,0],s:[10,16,-2],h:[-8,-14,0],R:[.04,-.32,.34],Rd:[.45,.10,.85],...Lguard,LF:[.15,.16,.02,1],lp:8,RF:[-.17,.135,.16,1]}],
  [.44,{y:.98,z:0,r:[0,0,0],s:[2,0,0],h:[0,0,0],R:[-.14,-.46,.12],Rd:[-.25,-.35,.85],LF:[.15,.135,.10,1],lp:0,RF:[-.17,.135,-.02,1]}]]},
 dagger_2:{len:.42,hit:.11,cut:.15,flow:.16,again:.24,lunge:[.02,.12,.35],long:.36,keys:[
  [0,{...G,y:.89,z:.05,r:[11,8,0],s:[15,30,-3],h:[-14,-24,0],R:[.22,-.10,.34],Rd:[.85,.25,.05],Re:[-.5,-.5,.2],...Lcock,LF:[.16,.14,-.02,1],lp:8,RF:[-.17,.135,.18,1]}],
  [.045,{y:.88,z:.06,s:[14,40,-4],h:[-14,-36,0],R:[.26,-.02,.26],Rd:[.72,.42,-.55],LF:[.16,.20,.12,1],lp:4}],
  [.085,{y:.875,z:.07,r:[12,2,0],s:[14,16,0],h:[-14,-14,0],R:[.10,-.02,.50],Rd:[.75,.12,.65],LF:[.16,.17,.24,1],lp:-10,L:[.34,-.20,.16]}],
  [.115,{y:.87,z:.08,r:[12,-6,0],s:[13,-6,2],h:[-13,8,0],R:[-.16,.07,.56],Rd:[-.15,.28,1],LF:[.16,.135,.28,1],lp:0,RF:[-.17,.145,.02,1],rp:12,...Lguard}],
  [.155,{y:.875,z:.08,r:[11,-12,0],s:[10,-24,4],h:[-12,26,0],R:[-.48,.04,.26],Rd:[-.95,.08,.25],Re:[-.6,-.5,-.2],L:[.25,-.25,.28],Ld:[.30,.16,.94]}],
  [.22,{y:.885,z:.07,s:[10,-29,4],h:[-12,31,0],R:[-.50,.00,.12],Rd:[-.92,.05,-.25]}],
  [.31,{y:.93,z:.03,r:[7,-4,0],s:[8,-12,2],h:[-7,14,0],R:[-.32,-.30,.12],Rd:[-.60,-.10,.75],RF:[-.17,.16,-.02,1],rp:6,LF:[.15,.135,.18,1]}],
  [.42,{y:.98,z:0,r:[0,0,0],s:[2,0,0],h:[0,0,0],R:[-.14,-.46,.12],Rd:[-.25,-.35,.85],LF:[.15,.135,.10,1],RF:[-.17,.135,-.02,1],rp:0}]]},
 dagger_3:{len:.50,hit:.13,cut:.165,flow:.19,again:.31,lunge:[.03,.14,.80],long:.36,keys:[
  [0,{...G,y:.90,z:0,r:[8,-10,0],s:[10,-26,2],h:[-10,28,0],R:[-.26,-.30,-.06],Rd:[.04,.06,1],Re:[-.5,.1,-.8],...Lguard,LF:[.16,.135,.10,1],RF:[-.17,.135,-.06,1]}],
  [.055,{y:.86,z:-.02,r:[9,-14,0],s:[14,-34,3],h:[-14,36,0],R:[-.26,-.26,-.18],Rd:[.05,.35,.95],RF:[-.17,.22,.14,1],rp:4}],
  [.10,{y:.84,z:.08,r:[14,-2,0],s:[20,-6,0],h:[-20,8,0],R:[-.16,-.06,.36],Rd:[.05,.45,.90],Re:[-.5,-.4,-.4],RF:[-.16,.18,.40,1],rp:-14,L:[.32,-.28,.14],Ld:[.30,.12,.93]}],
  [.135,{y:.82,z:.13,r:[17,10,0],s:[24,20,-2],h:[-24,-18,0],R:[-.02,.19,.54],Rd:[.02,.54,.85],RF:[-.16,.135,.46,1],rp:0,LF:[.17,.165,-.20,1],lp:24,...Llow}],
  [.19,{y:.82,z:.14,s:[25,23,-2],h:[-25,-20,0],R:[-.01,.17,.54]}],
  [.28,{y:.86,z:.10,r:[12,2,0],s:[14,4,0],h:[-14,-4,0],R:[-.18,-.24,.26],Rd:[-.05,.34,.95],L:[.30,-.30,.14],Ld:[.25,.12,.93],LF:[.16,.16,-.10,1],lp:14,RF:[-.17,.135,.34,1]}],
  [.38,{y:.93,z:.04,r:[6,0,0],s:[8,0,0],h:[-7,0,0],R:[-.18,-.38,.18],Rd:[-.18,-.05,.95],LF:[.15,.15,.04,1],lp:4,RF:[-.17,.17,.12,1]}],
  [.50,{y:.98,z:0,r:[0,0,0],s:[2,0,0],h:[0,0,0],R:[-.14,-.46,.12],Rd:[-.25,-.35,.85],LF:[.15,.135,.10,1],lp:0,RF:[-.17,.135,-.02,1]}]]},
 // ---- torch, left hand. Heavier than the dagger: the arm shoves it, the weight of the head carries it on
 torch_1:{hand:'l',len:.66,hit:.175,cut:.235,flow:.25,again:.40,lunge:[.05,.19,.65],long:1.1,raise:[.40,.62],keys:[
  [0,{...G,y:.94,s:[6,16,0],h:[-6,-12,0],L:[.42,.10,.10],Ld:[.45,.88,-.05],Le:[.7,-.4,-.3],R:[-.30,-.30,.18],Rd:[-.45,-.30,.85],Re:[-.6,-.3,-.4],LF:[.16,.135,.06,1],RF:[-.17,.135,-.02,1]}],
  [.085,{y:.90,z:-.02,r:[4,14,0],s:[4,34,-4],h:[-4,-38,0],L:[.44,.12,-.16],Ld:[.62,.50,-.62],LF:[.16,.21,.12,1],lp:8}],
  [.145,{y:.88,z:.05,r:[12,4,0],s:[14,14,-2],h:[-12,-14,0],L:[.38,.00,.36],Ld:[.80,.32,.45],LF:[.16,.17,.30,1],lp:-12}],
  [.185,{y:.865,z:.09,r:[14,-6,0],s:[19,-10,2],h:[-16,8,0],L:[.06,-.05,.55],Ld:[.12,.16,1],LF:[.16,.135,.34,1],lp:0,RF:[-.17,.15,-.18,1],rp:16,R:[-.36,-.30,.06]}],
  [.235,{y:.86,z:.09,r:[14,-12,0],s:[19,-28,4],h:[-17,26,0],L:[-.24,-.14,.40],Ld:[-.86,.02,.48],Le:[.5,-.6,.1],...Rcock}],
  [.32,{y:.87,z:.08,s:[18,-34,4],h:[-16,32,0],L:[-.28,-.20,.32],Ld:[-.96,-.02,.12]}],
  [.46,{y:.92,z:.04,r:[7,-4,0],s:[10,-14,2],h:[-8,14,0],L:[.06,-.18,.42],Ld:[-.30,.85,.40],Le:[.5,-.6,-.1],...Rlow,RF:[-.17,.16,-.10,1],rp:8,LF:[.15,.135,.20,1]}],
  [.66,{y:.98,z:0,r:[0,0,0],s:[2,0,0],h:[0,0,0],L:[.34,-.19,.33],Ld:[.17,.98,.1],R:[-.14,-.48,.10],Rd:[-.25,-.35,.85],LF:[.15,.135,.10,1],RF:[-.17,.135,-.02,1],rp:0}]]},
 torch_2:{hand:'l',len:.62,hit:.155,cut:.215,flow:.23,again:.38,lunge:[.04,.17,.50],long:1.1,raise:[.36,.58],keys:[
  [0,{...G,y:.90,z:.04,r:[10,-8,0],s:[14,-26,3],h:[-12,24,0],L:[-.20,-.10,.36],Ld:[-.88,.25,.15],Le:[.5,-.5,.2],...Rcock,LF:[.16,.135,.16,1],RF:[-.17,.14,-.08,1],rp:8}],
  [.07,{y:.88,z:.04,r:[9,-12,0],s:[11,-38,4],h:[-10,38,0],L:[-.26,.00,.28],Ld:[-.72,.42,-.55],RF:[-.17,.21,.08,1],rp:4}],
  [.125,{y:.875,z:.06,r:[12,-2,0],s:[14,-14,2],h:[-13,14,0],L:[-.08,.02,.50],Ld:[-.78,.28,.55],RF:[-.17,.17,.24,1],rp:-10}],
  [.165,{y:.87,z:.08,r:[12,8,0],s:[12,8,-2],h:[-12,-6,0],L:[.20,.02,.55],Ld:[.18,.20,1],RF:[-.16,.135,.28,1],rp:0,LF:[.16,.15,-.02,1],lp:14,R:[-.30,-.26,.20]}],
  [.215,{y:.875,z:.08,r:[11,14,0],s:[8,24,-4],h:[-10,-24,0],L:[.48,.08,.24],Ld:[.93,.26,.20],Le:[.6,-.5,-.2],R:[-.20,-.20,.36],Rd:[-.20,.30,.92]}],
  [.30,{y:.885,z:.07,s:[7,30,-4],h:[-9,-30,0],L:[.50,.08,.08],Ld:[.88,.36,-.30]}],
  [.44,{y:.93,z:.03,r:[6,4,0],s:[6,12,-2],h:[-6,-12,0],L:[.42,-.08,.22],Ld:[.45,.88,.08],R:[-.24,-.36,.20],Rd:[-.30,-.20,.90],LF:[.15,.16,.04,1],lp:6,RF:[-.17,.135,.12,1]}],
  [.62,{y:.98,z:0,r:[0,0,0],s:[2,0,0],h:[0,0,0],L:[.34,-.19,.33],Ld:[.17,.98,.1],R:[-.14,-.48,.10],Rd:[-.25,-.35,.85],LF:[.15,.135,.10,1],lp:0,RF:[-.17,.135,-.02,1]}]]},
 torch_3:{hand:'l',len:.92,hit:.275,cut:.315,flow:.40,again:.58,lunge:[.10,.29,.85],long:1.1,raise:[.58,.86],keys:[
  [0,{...G,y:.94,s:[2,12,0],h:[-4,-10,0],L:[.36,.16,.14],Ld:[.35,.92,-.15],Le:[.7,-.2,.1],R:[-.30,-.28,.22],Rd:[-.45,-.20,.88],Re:[-.6,-.3,-.4],LF:[.16,.135,.08,1],RF:[-.17,.135,-.04,1]}],
  [.10,{y:.97,z:-.03,r:[-5,10,0],s:[-12,18,-4],h:[4,-18,0],L:[.24,.46,-.02],Ld:[.30,.62,-.72],Le:[.6,.3,.5],R:[-.34,-.16,.32],Rd:[-.35,.10,.95]}],
  [.18,{y:1.00,z:-.01,r:[-6,12,0],s:[-20,16,-5],h:[10,-18,0],L:[.16,.50,-.16],Ld:[.18,.10,-1],LF:[.16,.27,.26,1],lp:6}],
  [.235,{y:.93,z:.07,r:[10,4,0],s:[8,4,-2],h:[-8,-6,0],L:[.14,.46,.28],Ld:[.10,.90,.30],LF:[.16,.19,.44,1],lp:-12,RF:[-.17,.15,-.14,1],rp:14}],
  [.28,{y:.82,z:.14,r:[22,-4,0],s:[34,-8,2],h:[-26,6,0],L:[.08,.02,.56],Ld:[.02,.08,1],Le:[.6,-.4,-.1],LF:[.16,.135,.48,1],lp:0,RF:[-.17,.175,-.26,1],rp:28,R:[-.44,-.18,.02],Rd:[-.75,.20,.45]}],
  [.32,{y:.76,z:.15,r:[26,-8,0],s:[42,-10,2],h:[-32,8,0],L:[.05,.09,.57],Ld:[.0,.40,.86],R:[-.46,-.10,-.10],Rd:[-.80,.35,.10]}],
  [.42,{y:.75,z:.15,s:[43,-12,2],h:[-30,10,0],L:[.05,.05,.56],Ld:[-.02,.36,.88],...Rcock}],
  [.60,{y:.84,z:.10,r:[16,-4,0],s:[24,-6,0],h:[-18,6,0],L:[.16,-.22,.44],Ld:[-.05,.45,.90],...Rlow,LF:[.15,.135,.34,1],RF:[-.17,.17,-.14,1],rp:18}],
  [.76,{y:.93,z:.04,r:[6,0,0],s:[9,0,0],h:[-7,0,0],L:[.30,-.18,.36],Ld:[.12,.95,.25],LF:[.15,.17,.18,1],RF:[-.17,.14,-.06,1],rp:6}],
  [.92,{y:.98,z:0,r:[0,0,0],s:[2,0,0],h:[0,0,0],L:[.34,-.19,.33],Ld:[.17,.98,.1],R:[-.14,-.48,.10],Rd:[-.25,-.35,.85],LF:[.15,.135,.10,1],RF:[-.17,.135,-.02,1],rp:0}]]},
 // ---- snatches something from the snow before his right foot
 pickup:{len:.48,pick:.20,long:.36,flow:.34,again:.34,keys:[
  [0,{...G,y:.90,s:[16,6,0],h:[-10,0,0],R:[-.18,-.44,.22],Rd:[-.30,-.30,.9],...Lguard,LF:[.16,.135,.10,1],RF:[-.17,.135,-.02,1]}],
  [.10,{y:.64,z:-.05,r:[32,14,-6],s:[46,16,-12],h:[-22,-8,0],R:[-.10,-.54,.22],Rd:[-.35,.0,.94],dw:1,L:[.40,-.06,-.10],Ld:[.62,.34,.55],RH:[-.26,.20,.36,.8],RF:[-.18,.16,-.12,1],rp:20}],
  [.18,{y:.45,z:-.07,r:[42,18,-10],s:[62,20,-18],h:[-40,-10,4],L:[.44,.02,-.16],RH:[-.25,.06,.40,1],RF:[-.18,.17,-.16,1],rp:32}],
  [.225,{y:.46,z:-.07,r:[41,16,-9],s:[60,17,-16],RH:[-.26,.065,.39,1]}],
  [.33,{y:.78,z:-.02,r:[16,0,0],s:[22,-16,0],h:[-18,14,0],R:[-.40,-.12,.14],Rd:[-.55,.35,.75],dw:.3,RH:[-.36,.70,.30,0],L:[.28,-.24,.24],Ld:[.26,.16,.95],RF:[-.17,.16,-.08,1],rp:12}],
  [.48,{y:.98,z:0,r:[0,0,0],s:[2,0,0],h:[0,0,0],R:[-.16,-.44,.14],Rd:[-.25,-.30,.88],dw:0,...Lguard,RF:[-.17,.135,-.02,1],rp:0}]]}};
export const strikes=(THREE,node,names,S,arm,idle,put,CLIPS)=>{
 const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Qn=()=>new THREE.Quaternion(),wp=n=>V().setFromMatrixPosition(node[n].matrixWorld),wq=n=>node[n].getWorldQuaternion(Qn()),bind=[];node.root.traverse(b=>bind.push([b,b.position.clone(),b.quaternion.clone()]));const back=()=>{for(const [b,p,q] of bind){b.position.copy(p);b.quaternion.copy(q);}node.root.updateMatrixWorld(true)};back();
 const B={};for(const n of names)B[n]=wq(n);const other=n=>n.startsWith('Left')?'Right'+n.slice(4):n.startsWith('Right')?'Left'+n.slice(5):n,flip=q=>q.set(q.x,-q.y,-q.z,q.w),mx=v=>v.setX(-v.x);
 // the same moment seen in a mirror. The fists do not mirror by themselves (each is closed in its own way), so the arms are bent once more until what they hold lies where the mirror shows it. both: also the hand that waits
 const mirror=(l,both=true,first='r')=>{const mL={},mR={};return l.map(p=>{back();put(p);const w={},t={};for(const n of names)w[other(n)]=flip(wq(n).multiply(B[n].clone().invert())).multiply(B[other(n)]);for(const [k,o,s] of [['hand_r','l','Right'],['hand_l','r','Left']]){const q=wq(k);t[o]={c:mx(wp(k)),b:mx(V(0,1,0).applyQuaternion(q)),e:mx(wp(s+'ForeArm'))};}
  back();node.Hips.position.set(-p.h.x*S,p.h.y*S,p.h.z*S);for(const n of names){const b=node[n],P=b.parent.name;b.quaternion.copy((w[P]||Qn()).clone().invert().multiply(w[n])).normalize();}node.root.updateMatrixWorld(true);
  if(both||first==='r')arm('Left','hand_l',t.l.c,t.l.b,mL,t.l.e);if(both||first==='l')arm('Right','hand_r',t.r.c,t.r.b,mR,t.r.e);const o={q:names.map(n=>node[n].quaternion.clone()),h:node.Hips.position.clone().divideScalar(S)};back();return o})};
 const M=Object.fromEntries(Object.entries(STRIKES).map(([n,m])=>[n,{...m,fps:120,events:[]}])),made=grabbed(THREE,node,names,S,arm,idle,M),out={};
 // back into his own stance, also out of the mirror
 const rest=(l,fps,len,d)=>{const z=idle(0);return l.map((p,i)=>{let w=Math.max(0,Math.min(1,(i/fps-(len-d))/(d-1/fps)));w=w*w*(3-2*w);return{q:p.q.map((q,n)=>q.clone().slerp(z.q[n],w)),h:p.h.clone().lerp(z.h,w)}})};
 const side={l:'left',r:'right'},rec=(m,hand,weapon,n)=>({hand,weapon,...(n?{step:n}:{}),flow_from:m.flow,again_from:m.again});
 for(const [n,m] of Object.entries(STRIKES)){const own=m.hand||'r',far=own==='r'?'l':'r',[w,i]=n.split('_'),frames=made[n].frames;for(const h of [own,far]){const l=rest(h===own?frames:mirror(frames),120,m.len,(m.len-m.again)*(h===own?.55:.80)),name=n==='pickup'?'pickup_'+h:w==='dagger'?`dagger_${h}_${i}`:h==='l'?n:`torch_r_${i}`,N=l.length-1;
   const ev=m.pick?[{t:m.pick,name:'takes',side:side[h]}]:[{t:m.hit,name:'strike_hits',side:side[h]}];
   out[name]={at:t=>l[Math.round(t/m.len*N)],len:m.len,fps:120,torch:h==='l'?0:.75,own:ev,fade:m.pick?.07:w==='torch'?.10:.085,raise:m.raise||[m.again,m.len-.03],timing:m.pick?{takes:m.pick,free:m.flow,end:m.len}:{wind:+(m.keys[1][0]).toFixed(3),hit:m.hit,cut:m.cut,dodge:m.flow,chain:m.again,end:m.len},lunge:m.lunge&&{from:m.lunge[0],to:m.lunge[1],metres:m.lunge[2]},extra:{...rec(m,h,m.pick?null:w,m.pick?0:+i),...(m.pick?{at:[h==='r'?-.23:.23,.39]}:{})}};}}
 // the longsword in the left hand: the mirror of his own strikes. Those stay as they are; only read here
 for(const [n,to] of [['attack','attack_l'],['attack_back','attack_back_l'],['thrust_1','thrust_l_1'],['thrust_2','thrust_l_2'],['thrust_3','thrust_l_3']]){const c=CLIPS[n],N=Math.round(c.len*60),l=[];for(let i=0;i<=N;i++)l.push(c.at(Math.min(i/N*c.len,c.len-1e-4)));let m=mirror(l,false,'r');{/* the right hand has nothing to do in the mirror (it was the one with the torch): it comes before his chest as he winds up, goes back over the shoulder against the cut, ready for its own strike, and sinks as he stands up again */{const T=c.timing,h=T.hit??c.hit,w=Math.min(T.wind??h*.5,h-.05),K=[[0,Rlow],[w,{R:[-.25,-.26,.28],Rd:[-.30,.14,.94],Re:[-.5,-.6,-.2]}],[h,{R:[-.33,-.20,.16],Rd:[-.48,.24,.80],Re:[-.55,-.5,-.35]}],[h+.09,Rcock],[Math.max(h+.12,(T.dodge??h+.06)+.04),Rcock],[c.len,Rlow]],mem={},soft=x=>x*x*(3-2*x);m=m.map((p,i)=>{const t=i/60;let j=0;while(j<K.length-2&&t>K[j+1][0])j++;const e=soft(Math.max(0,Math.min(1,(t-K[j][0])/(K[j+1][0]-K[j][0])))),v=k=>V(...K[j][1][k]).lerp(V(...K[j+1][1][k]),e);back();put(p);const cF=wq('Spine2').multiply(B.Spine2.clone().invert()),a=wp('RightArm');arm('Right','hand_r',v('R').applyQuaternion(cF).add(a),v('Rd').normalize().applyQuaternion(cF),mem,a.clone().add(v('Re').applyQuaternion(cF)));const q={q:names.map(n=>node[n].quaternion.clone()),h:p.h.clone()};back();return q});}
  const z=rest(m,60,c.len,Math.min(.36,c.len-c.timing.dodge-.04));m.forEach((q,i)=>{z[i].h.y=q.h.y});m=z;}out[to]={at:t=>m[Math.round(t/c.len*N)],len:c.len,fps:60,torch:0,lift:c.lift,mirrors:n,own:[{t:c.hit,name:'strike_hits',side:'left'}],fade:.07,raise:[c.timing.chain,c.len-.03],timing:c.timing,lunge:c.lunge,extra:{hand:'l',weapon:'longsword',mirror_of:n}};}
 // how a left hand carries something that is no torch, while he stands and walks: the right one's way, half a stride later. Only the arm
 for(const n of ['idle','walk','run','sprint','walk_trudge','run_trudge','walk_old','run_old']){const c=CLIPS[n],fps=c.fps||30,N=Math.round(c.len*fps),l=[];for(let i=0;i<N;i++)l.push(c.at(((i/N+(n==='idle'?.35:.5))%1)*c.len));const m=mirror(l,false,'r');m.push(m[0]);out['carry_'+n]={at:t=>m[Math.round(t/c.len*N)],len:c.len,fps,loop:1,torch:0,only:['LeftArm','LeftForeArm','LeftHand'],own:[],extra:{part:true}};}
 out.mirrored=l=>mirror(l);// (joint.mjs) not a clip
 back();return out};
