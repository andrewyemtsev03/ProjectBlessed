// STAND-IN, to be deleted once Hugo's work is in: moves the hero does not have yet, made from those he has, so that both hands can be tried.
// Left-hand strikes are his right-hand ones in a mirror; the dagger's are the old thrusts, slowed a little. Any clip hero.json brings itself is left alone, so this file does less and less by itself and in the end nothing.
import * as THREE from 'three';
const Q=(...a)=>new THREE.Quaternion(...a),V=(...a)=>new THREE.Vector3(...a);
// name: [from, mirrored, rate, and the two seconds hero.json does not have for the old ones]
const MAKE={torch_1:['attack',true,1,{flow:.31,again:.47}],torch_2:['attack_back',true,1,{flow:.29,again:.45}],torch_3:['heavy_3',true,1,{flow:.45,again:.62}],
 dagger_r_1:['thrust_1',false,.80,{flow:.20,again:.36}],dagger_r_2:['thrust_2',false,.90,{flow:.23,again:.38}],dagger_r_3:['thrust_3',false,.95,{flow:.30,again:.52}],
 dagger_l_1:['thrust_1',true,.80,{flow:.20,again:.36}],dagger_l_2:['thrust_2',true,.90,{flow:.23,again:.38}],dagger_l_3:['thrust_3',true,.95,{flow:.30,again:.52}],
 pickup_l:['roll',true,1,null],pickup_r:['roll',false,1,null]};
export function fill(hero){const C=hero.data.clips,made=[];for(const [name,[from,mirrored,rate,own]] of Object.entries(MAKE)){if(C[name]||!C[from]||!own)continue;const c=C[from],t=c.timing,r=v=>+(v/rate).toFixed(4),f=mirrored?mirror(hero,hero.film[from]):hero.film[from];
  hero.film[name]={...f,len:f.len/rate};hero.clips.push(name);C[name]={...c,standin:from,seconds:r(c.seconds),torch:mirrored?0:c.torch,events:c.events.map(e=>({...e,t:r(e.t),...(e.side&&mirrored?{side:e.side==='left'?'right':'left'}:{})})),timing:Object.fromEntries(Object.entries(t).map(([k,v])=>[k,r(v)])),lunge:{from:r(c.lunge.from),to:r(c.lunge.to),metres:c.lunge.metres},flow_from:own.flow,again_from:own.again};made.push(name)}return made}
// The other way round, left for right. Every joint's turn away from the figure at rest is reflected and given to its opposite; the shaft in the left hand points where the blade pointed
function mirror(h,film){const J=h.J,at=new Map(J.map((b,i)=>[b,i])),rest=J.map((b,i)=>{const m=h.inv[i].clone().invert(),q=Q();m.decompose(V(),q,V());return q}),swap=n=>n.startsWith('Left')?'Right'+n.slice(4):n.startsWith('Right')?'Left'+n.slice(5):n,flip=q=>q.set(q.x,-q.y,-q.z,q.w),skip=n=>/^(cape_|hand_|sword_|belt_|halo)/.test(n);
 const bones=J.filter(b=>!skip(b.name)),T=new Map(film.T.filter(t=>t.rot).map(t=>[t.b,t])),hip=film.T.find(t=>!t.rot&&t.b.name==='Hips'),out=new Map(bones.map(b=>[b,new Float32Array(film.F*4)])),place=new Float32Array(film.F*3),W=new Map(),N=new Map(),L=h.b.LeftHand,shaft=h.b.hand_l.quaternion.clone(),y=V(),z=V();
 for(let i=0;i<film.F;i++){W.clear();N.clear();const world=b=>{if(W.has(b))return W.get(b);const t=T.get(b),q=t?Q().fromArray(t.v,i*4):b.quaternion.clone();if(b.parent&&at.has(b.parent))q.premultiply(world(b.parent));W.set(b,q);return q};
  for(const b of bones){const o=h.b[swap(b.name)]||b,q=flip(world(o).clone().multiply(rest[at.get(o)].clone().invert())).multiply(rest[at.get(b)]);N.set(b,q)}
  /* the grip */y.set(0,1,0).applyQuaternion(world(h.b.hand_r));y.x*=-1;const q=N.get(L);z.set(0,1,0).applyQuaternion(q.clone().multiply(shaft));q.premultiply(Q().setFromUnitVectors(z,y));
  for(const b of bones){const p=b.parent&&N.get(b.parent),l=N.get(b).clone();if(p)l.premultiply(p.clone().invert());l.normalize().toArray(out.get(b),i*4)}
  if(hip){place[i*3]=-hip.v[i*3];place[i*3+1]=hip.v[i*3+1];place[i*3+2]=hip.v[i*3+2]}}
 // neighbours must not lie on opposite sides of the sphere
 for(const a of out.values())for(let i=4;i<a.length;i+=4){let d=0;for(let k=0;k<4;k++)d+=a[i+k]*a[i-4+k];if(d<0)for(let k=0;k<4;k++)a[i+k]*=-1}
 const list=bones.filter(b=>T.has(b)).map(b=>({b,n:b.name,rot:true,v:out.get(b)}));if(hip)list.push({b:h.b.Hips,n:'Hips',rot:false,v:place});return{T:list,F:film.F,len:film.len}}
