// THE BODIES of the shore's animals, to be posed: loads <kind>/<kind>.glb and hands back its joints. No moves, no rules. The same handles as assets/scorpion/body.js; what a pack has in common (corners, weights, pictures) is there once, however many are out.
//   const b=await loadFoe({assets,kind:'runner'})      b.root (Group: put it down with it), b.bones.Jaw, .Head, .Tail1 ... (Object3D: turn them), b.points {nose, mouth, ...} (sockets), b.bend (bent on the card with it, gpu/bend.js), b.mesh, b.meshes, b.height, b.length
//   world.join(b); world.own?.known?.(b.root)      as for the Beast: the second gives it the bounced light of a sunny place
//   every picture, when the joints are turned: b.step()        b.step(true) after a jump: nothing smears
//   b.wing {belly, pleat}: the skin of the flyer's wings, laid by step() from the bones
//   b.far(true): the thinner form, on the same corners
import * as THREE from 'three';import {fromGLTF} from '../../../js/material.js';
// matte, dry hide; no snow, no wet film
export const FEEL={ground:false,dynamic:true,own:true,snow:0,frost:0,glaze:0,film:0,porous:.15,vary:.08};
// HOW BIG THEY ARE: times the size in the file. The one place where it is set; joints, points, height and length come out of loadFoe already in the metres of the game. A clip that MOVES a joint (Hips) in the file's metres is to be multiplied by it
export const SIZE={runner:1.3,flyer:1.25,stalker:1.1};
const m1=new THREE.Matrix4(),kinds=new Map();
class Bend{
 constructor(S,inv){this.n=S.P.length/3;this.P=S.P;this.N=S.N;this.at=S.at;this.Jn=S.Jn;this.w=S.w;this.inv=inv;this.joint=inv.map((_,i)=>i);const A=q=>new THREE.BufferAttribute(q.slice(),3).setUsage(THREE.DynamicDrawUsage);this.pos=A(this.P);this.nor=A(this.N);this.prev=A(this.P);this.M=new Float32Array(inv.length*12);this.last=new Float32Array(16)}
 // where the points stood in the picture before, in the world
 back(){const X=this.pos.array,Z=this.prev.array,e=this.last;for(let i=0;i<X.length;i+=3){const x=X[i],y=X[i+1],z=X[i+2];Z[i]=e[0]*x+e[4]*y+e[8]*z+e[12];Z[i+1]=e[1]*x+e[5]*y+e[9]*z+e[13];Z[i+2]=e[2]*x+e[6]*y+e[10]*z+e[14]}}
 run(J,world,first){const {P,N,at,Jn,w:W,M,n}=this,X=this.pos.array,Y=this.nor.array;if(!first)this.back();this.inv.forEach((v,j)=>{const e=m1.multiplyMatrices(J[this.joint[j]],v).elements,o=j*12;for(let r=0;r<3;r++)for(let c=0;c<4;c++)M[o+r*4+c]=e[c*4+r]});
  /* gpu/bend.js sets n to 0 and does this loop on the card */for(let i=0;i<n;i++){const o=i*3;for(let r=0;r<3;r++){let p=0,q=0;for(let k=at[i];k<at[i+1];k++){const j=Jn[k]+r*4,w=W[k];p+=w*(M[j]*P[o]+M[j+1]*P[o+1]+M[j+2]*P[o+2]+M[j+3]);q+=w*(M[j]*N[o]+M[j+1]*N[o+1]+M[j+2]*N[o+2])}X[o+r]=p;Y[o+r]=q}}
  this.last.set(world.elements);if(first)this.back();this.pos.needsUpdate=this.nor.needsUpdate=this.prev.needsUpdate=true}
}
const share=(A,kind)=>{const have=kinds.get(kind);if(have)return have;const z=SIZE[kind]??1;const url=new URL(`${kind}/${kind}.glb`,import.meta.url).href,p=(async()=>{const g=await A.once('g'+url,()=>A.g.loadAsync(url).then(g=>A.fit?A.fit(g):g)),M={};g.scene.updateMatrixWorld(true);g.scene.traverse(m=>{if(m.isSkinnedMesh)M[m.name]=m});const s=M[kind];if(!s)throw Error('foe: no mesh '+kind);
  const G=s.geometry,n=G.attributes.position.count,ji=G.attributes.skinIndex,jw=G.attributes.skinWeight,flat=a=>{const o=new Float32Array(n*3);for(let i=0;i<n;i++){o[i*3]=a.getX(i);o[i*3+1]=a.getY(i);o[i*3+2]=a.getZ(i)}return o},at=[0],J=[],W=[];for(let i=0;i<n;i++){let t=0;const m=J.length;for(let k=0;k<4;k++){const w=jw.getComponent(i,k);if(w>.004){J.push(ji.getComponent(i,k)*12);W.push(w);t+=w}}for(let k=m;k<W.length;k++)W[k]/=t;at.push(J.length)}
  let extra={};g.scene.traverse(o=>{if(o.userData?.foe)extra=o.userData.foe});if(!extra.points&&g.userData?.foe)extra=g.userData.foe;
  extra={...extra,height:extra.height*z,length:extra.length*z,ball:(extra.ball||[0,.6,0,1.6]).map(v=>v*z),points:Object.fromEntries(Object.entries(extra.points||{}).map(([k,[b,...p]])=>[k,[b,...p.map(v=>v*z)]]))};
  return{size:z,inv:s.skeleton.boneInverses.map(m=>{const c=m.clone(),e=c.elements;e[12]*=z;e[13]*=z;e[14]*=z;return c}),P:flat(G.attributes.position).map(v=>v*z),N:flat(G.attributes.normal),at:Uint32Array.from(at),Jn:Uint16Array.from(J),w:Float32Array.from(W),uv:G.attributes.uv,index:G.index,low:M[kind+'_low']?.geometry.index,skeleton:s.skeleton,material:s.material,extra}})();kinds.set(kind,p);p.catch(()=>kinds.delete(kind));return p};
// The skin of a wing: ribs that fan out from the wrist. Nobody animates them: every picture they are laid between the body and the long finger, wherever the bones have gone. Folded, the free ribs crowd together and stand a little out of line, in pleats. set.belly: how far the skin bulges (radians, + up), set.pleat: how deep the pleats go
const V=()=>new THREE.Vector3(),UP=new THREE.Vector3(0,1,0);
class Web{
 constructor(w,bones,rest,L,z){const at=n=>rest[L.indexOf(bones[n])],pt=(b,x,y,q)=>({b:bones[b],p:V().set(x,y,q).multiplyScalar(z).sub(at(b))});this.hand=bones[w.hand];this.from=at(w.hand).clone();this.tip=pt(...w.tip);this.end=w.end;this.k=w.side==='Left'?1:-1;this.inv=new THREE.Matrix4();
  this.ribs=w.ribs.map(([n,b,x,y,q,a])=>{const e=V().set(x,y,q).multiplyScalar(z),d=e.clone().sub(this.from),len=d.length();d.normalize();const nr=UP.clone().addScaledVector(d,-d.y).normalize(),o=bones[n];o.matrixAutoUpdate=false;return{o,a,len,pin:b&&pt(b,x,y,q),R0:new THREE.Matrix4().makeBasis(d,nr,V().crossVectors(d,nr)).transpose(),d:V(),n:V()}});this.last=this.ribs.filter(r=>r.pin).at(-1);
  const d=pt(...w.tip).b;this.open=this.angle(this.ribs.indexOf(this.last))}
 angle(i){return this.end-this.ribs[i].a}
 lay(set){const o=this.ribs[0].o.parent;this.inv.copy(o.matrixWorld).invert();const H=V().setFromMatrixPosition(this.hand.matrixWorld).applyMatrix4(this.inv),at=q=>q.p.clone().applyMatrix4(q.b.matrixWorld).applyMatrix4(this.inv),up=UP.clone().transformDirection(this.hand.matrixWorld).transformDirection(this.inv),b=at(this.tip).sub(H).normalize();
  for(const r of this.ribs)if(r.pin){r.d.copy(at(r.pin)).sub(H);r.s=r.d.length()/r.len;r.d.normalize()}
  const a=this.last.d,flat=V().crossVectors(b,a).multiplyScalar(this.k),wide=Math.atan2(flat.length(),a.dot(b)),n=flat.addScaledVector(up,.12).normalize(),shut=Math.max(0,1-wide/this.open),X=new THREE.Matrix4(),T=new THREE.Matrix4();let i=0;
  // round the axis on which the fan opens, from the last fast rib to the finger
  const ax=V().crossVectors(a,b),flip=ax.lengthSq()<1e-6;if(flip)ax.copy(n);ax.normalize();
  for(const r of this.ribs)if(!r.pin)r.d.copy(a).applyAxisAngle(ax,wide*(r.a-this.last.a)/(this.end-this.last.a));
  // which way the skin faces at a rib: across to the ribs beside it
  this.ribs.forEach((r,j)=>{const q=this.ribs[j+1]?.d||b,o=this.ribs[j-1]?.d;r.n.crossVectors(q,r.d);if(o)r.n.add(V().crossVectors(r.d,o));r.n.multiplyScalar(this.k).addScaledVector(j?this.ribs[j-1].n:n,.05).normalize()});
  for(const r of this.ribs){const n=r.n;if(!r.pin){const f=(r.a-this.last.a)/(this.end-this.last.a);r.s=1-.10*shut;const off=(i++%2?-1:1)*/* no steeper than the light can follow */Math.min(set.pleat*Math.min(1,shut*1.6),.22*wide/(this.ribs.length-3))+set.belly*Math.sin(Math.PI*f);r.d.multiplyScalar(Math.cos(off)).addScaledVector(n,Math.sin(off)).normalize()}
   const nr=n.clone().addScaledVector(r.d,-n.dot(r.d)).normalize(),c=V().crossVectors(r.d,nr);X.makeBasis(r.d.clone().multiplyScalar(r.s),nr,c).multiply(r.R0);r.o.matrix.copy(T.makeTranslation(H.x,H.y,H.z)).multiply(X);r.o.matrixWorld.multiplyMatrices(o.matrixWorld,r.o.matrix)}}
}
export async function loadFoe({assets:A,kind='runner',feel={}}){const S=await share(A,kind),sk=S.skeleton,own=new Map(),root=new THREE.Group();root.name=kind;const L=sk.bones.map(b=>{const n=new THREE.Object3D();n.name=b.name;n.position.copy(b.position).multiplyScalar(S.size);own.set(b,n);return n});sk.bones.forEach((b,i)=>own.get(b.parent)?.add(L[i]));root.add(L[0]);const bones=Object.fromEntries(L.map(o=>[o.name,o]));
 const rest=S.inv.map(m=>new THREE.Vector3(-m.elements[12],-m.elements[13],-m.elements[14])),points={};for(const [k,[b,...p]] of Object.entries(S.extra.points||{})){const o=points[k]=new THREE.Object3D();o.name=kind+'_'+k;o.position.set(...p).sub(rest[L.indexOf(bones[b])]);bones[b].add(o)}
 const webs=(S.extra.web||[]).map(w=>new Web(w,bones,rest,L,S.size)),wing={belly:0,pleat:.13},bend=new Bend(S,S.inv),make=index=>{const h=new THREE.BufferGeometry();h.setIndex(index);h.setAttribute('uv',S.uv);h.setAttribute('position',bend.pos);h.setAttribute('normal',bend.nor);h.setAttribute('aPrev',bend.prev);const c=S.extra.ball;h.boundingSphere=new THREE.Sphere(new THREE.Vector3(c[0],c[1],c[2]),c[3]);return h},near=make(S.index),low=S.low?make(S.low):near;
 const m=new THREE.Mesh(near,fromGLTF(S.material,{...FEEL,...feel}));m.name=kind;m.userData={own:true,dynamic:true,bend,simple:low/* what throws its shadow */};root.add(m);
 const inv=new THREE.Matrix4(),J=L.map(()=>new THREE.Matrix4());let first=true;
 const b={kind,size:S.size,root,bones,points,wing,mesh:m,meshes:[m],bend,rest,height:S.extra.height,length:S.extra.length,far(on){m.geometry=on?low:near},step(jump=false){root.updateMatrixWorld(true);for(const w of webs)w.lay(wing);inv.copy(root.matrixWorld).invert();L.forEach((o,i)=>J[i].multiplyMatrices(inv,o.matrixWorld));bend.run(J,root.matrixWorld,first||jump);first=false}};b.step(true);first=true;return b}
