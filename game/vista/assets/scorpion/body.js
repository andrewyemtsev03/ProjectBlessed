// THE BODY of the Sting-Tailed Beast, to be posed: loads scorpion.glb and hands back his joints. No moves, no rules.
//   const b=await loadBeast({assets})      b.root (Group: put him down with it), b.bones.Jaw, .Head, .Tail1 ... (Object3D: turn them), b.points {nose, sting, ...} (sockets), b.bend (this renderer bends him on the card with it, gpu/bend.js), b.mesh, b.meshes
//   world.join(b); world.own?.known?.(b.root)      the second is not to be left out in the sunny court: bounced light stands only near walls and ground, and the back of so tall an animal would be black
//   every picture, when the joints are turned: b.step()        b.step(true) after a jump: nothing smears
import * as THREE from 'three';import {fromGLTF} from '../../js/material.js';
export const FILE=new URL('scorpion.glb',import.meta.url).href;
// matte, dry; no snow, no wet film
export const FEEL={ground:false,dynamic:true,own:true,snow:0,frost:0,glaze:0,film:0,porous:.2,vary:.1};
// things worth knowing the place of, each on its bone, metres at rest
const AT={nose:['Head',0,1.86,4.05],mouth:['Head',0,1.72,3.55],throat:['Jaw',0,1.80,3.10],sting:['StingTip',0,2.88,2.82],sting_root:['Sting',0,3.82,2.22],chest:['Spine2',0,2.25,.6],pawL:['LeftHand',.57,0,1.85],pawR:['RightHand',-.57,0,1.85],hindL:['LeftToeBase',.66,0,-3.10],hindR:['RightToeBase',-.68,0,-1.54]};
const V=(...a)=>new THREE.Vector3(...a),m1=new THREE.Matrix4();
class Bend{
 constructor(G,inv,joint){const n=this.n=G.attributes.position.count,ji=G.attributes.skinIndex,jw=G.attributes.skinWeight,flat=a=>{const o=new Float32Array(n*3);for(let i=0;i<n;i++){o[i*3]=a.getX(i);o[i*3+1]=a.getY(i);o[i*3+2]=a.getZ(i)}return o};this.P=flat(G.attributes.position);this.N=flat(G.attributes.normal);this.inv=inv;this.joint=joint;const at=[0],J=[],W=[];
  for(let i=0;i<n;i++){let s=0;const m=J.length;for(let k=0;k<4;k++){const w=jw.getComponent(i,k);if(w>.004){J.push(ji.getComponent(i,k)*12);W.push(w);s+=w}}for(let k=m;k<W.length;k++)W[k]/=s;at.push(J.length)}this.at=Uint32Array.from(at);this.Jn=Uint16Array.from(J);this.w=Float32Array.from(W);
  const A=q=>new THREE.BufferAttribute(q.slice(),3).setUsage(THREE.DynamicDrawUsage);this.pos=A(this.P);this.nor=A(this.N);this.prev=A(this.P);this.M=new Float32Array(inv.length*12);this.last=new Float32Array(16)}
 // where the points stood in the picture before, in the world
 back(){const X=this.pos.array,Z=this.prev.array,e=this.last;for(let i=0;i<X.length;i+=3){const x=X[i],y=X[i+1],z=X[i+2];Z[i]=e[0]*x+e[4]*y+e[8]*z+e[12];Z[i+1]=e[1]*x+e[5]*y+e[9]*z+e[13];Z[i+2]=e[2]*x+e[6]*y+e[10]*z+e[14]}}
 run(J,world,first){const {P,N,at,Jn,w:W,M,n}=this,X=this.pos.array,Y=this.nor.array;if(!first)this.back();this.inv.forEach((v,j)=>{const e=m1.multiplyMatrices(J[this.joint[j]],v).elements,o=j*12;for(let r=0;r<3;r++)for(let c=0;c<4;c++)M[o+r*4+c]=e[c*4+r]});
  /* gpu/bend.js sets n to 0 and does this loop on the card */for(let i=0;i<n;i++){const o=i*3;for(let r=0;r<3;r++){let p=0,q=0;for(let k=at[i];k<at[i+1];k++){const j=Jn[k]+r*4,w=W[k];p+=w*(M[j]*P[o]+M[j+1]*P[o+1]+M[j+2]*P[o+2]+M[j+3]);q+=w*(M[j]*N[o]+M[j+1]*N[o+1]+M[j+2]*N[o+2])}X[o+r]=p;Y[o+r]=q}}
  this.last.set(world.elements);if(first)this.back();this.pos.needsUpdate=this.nor.needsUpdate=this.prev.needsUpdate=true}
}
export async function loadBeast({assets:A,mesh='scorpion',feel={}}){const g=await A.once('g'+FILE,()=>A.g.loadAsync(FILE).then(g=>A.fit?A.fit(g):g)),M={};g.scene.traverse(m=>{if(m.isSkinnedMesh)M[m.name]=m});const s=M[mesh];if(!s)throw Error('beast: no mesh '+mesh);
 const sk=s.skeleton,own=new Map(),root=new THREE.Group();root.name='sting-tailed beast';const L=sk.bones.map(b=>{const n=new THREE.Object3D();n.name=b.name;n.position.copy(b.position);own.set(b,n);return n});sk.bones.forEach((b,i)=>own.get(b.parent)?.add(L[i]));root.add(L[0]);const bones=Object.fromEntries(L.map(o=>[o.name,o]));
 const rest=sk.boneInverses.map(m=>V(-m.elements[12],-m.elements[13],-m.elements[14])),points={};for(const k in AT){const [b,...p]=AT[k],o=points[k]=new THREE.Object3D();o.name='beast_'+k;o.position.set(...p).sub(rest[L.indexOf(bones[b])]);bones[b].add(o)}
 // near and far (scorpion_low) share their corners, so that both hang on this one bend: change mesh.geometry.index
 const G=s.geometry,bend=new Bend(G,sk.boneInverses,L.map((_,i)=>i)),h=new THREE.BufferGeometry();h.setIndex(G.index);h.setAttribute('uv',G.attributes.uv);h.setAttribute('position',bend.pos);h.setAttribute('normal',bend.nor);h.setAttribute('aPrev',bend.prev);h.boundingSphere=new THREE.Sphere(V(0,2.6,-.2),7.5);
 const m=new THREE.Mesh(h,fromGLTF(s.material,{...FEEL,...feel}));m.name='beast';m.userData={own:true,dynamic:true,bend};root.add(m);
 const low=new THREE.BufferGeometry();low.setIndex(M.scorpion_low.geometry.index);for(const k in h.attributes)low.setAttribute(k,h.attributes[k]);low.boundingSphere=h.boundingSphere;m.userData.simple=low;// what throws his shadow
 const inv=new THREE.Matrix4(),J=L.map(()=>new THREE.Matrix4());let first=true;
 const b={root,bones,points,mesh:m,meshes:[m],bend,rest,step(jump=false){root.updateMatrixWorld(true);inv.copy(root.matrixWorld).invert();L.forEach((o,i)=>J[i].multiplyMatrices(inv,o.matrixWorld));bend.run(J,root.matrixWorld,first||jump);first=false}};b.step(true);first=true;return b}
