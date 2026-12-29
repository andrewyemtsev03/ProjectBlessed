import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import * as T from 'three';
import {MeshBVH} from 'three-mesh-bvh';
// The pins turn inside their leaves and knuckles: that contact is meant, so nothing within PIN of the hinge axis is asked. OPEN is past the furthest js/shrine-chest.js lets the lid go.
const PIN=.047,OPEN=2.01;
const glb=readFileSync(new URL('../../../game/vista/assets/shrine/chest.glb',import.meta.url));
const len=glb.readUInt32LE(12),doc=JSON.parse(glb.subarray(20,20+len));
const get=(i,Type)=>{
 const {byteOffset,byteLength}=doc.bufferViews[doc.accessors[i].bufferView];
 return new Type(glb.buffer,glb.byteOffset+28+len+byteOffset,byteLength/Type.BYTES_PER_ELEMENT);
};
const [base,lid]=doc.meshes.map((m,which)=>m.primitives.map(p=>{
 const g=new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(get(p.attributes.POSITION,Float32Array),3));
 const q=g.attributes.position,I=get(p.indices,Uint16Array),off=which?[0,0]:doc.nodes[1].translation.slice(1);
 const near=i=>Math.hypot(q.getY(i)-off[0],q.getZ(i)-off[1])<PIN,keep=[];
 for(let i=0;i<I.length;i+=3)if(!(near(I[i])&&near(I[i+1])&&near(I[i+2])))keep.push(I[i],I[i+1],I[i+2]);
 g.setIndex(keep);
 return {name:doc.materials[p.material].name,bvh:g.boundsTree=new MeshBVH(g),g};
}));
assert.equal(doc.nodes[1].name,'lid');
const hinge=new T.Vector3(...doc.nodes[1].translation),bad=new Map();
for(let i=0;i<=200;i++){
 const x=-i*OPEN/200,transform=new T.Matrix4().makeRotationX(x).setPosition(hinge);
 for(const a of base)for(const b of lid){
  const pair=a.name+'/'+b.name;
  if(!bad.has(pair)&&a.bvh.intersectsGeometry(b.g,transform))bad.set(pair,x);
 }
 if(!i||i===200){
  const bounds=new T.Box3();
  for(const a of base)bounds.union(a.g.boundingBox);
  for(const b of lid)bounds.union(new T.Box3().setFromBufferAttribute(b.g.clone().applyMatrix4(transform).attributes.position));
  console.log(x,bounds.min.toArray(),bounds.max.toArray());
  if(!i){
   const size=bounds.getSize(new T.Vector3());
   assert(Math.abs(size.x-1.15)<.001&&Math.abs(size.z-.70)<.001&&Math.abs(size.y-.75)<.025);
   assert(Math.abs(bounds.min.y)<.001);
  }
 }
}
assert.equal(bad.size,0,JSON.stringify([...bad]));
console.log('201 poses clear');

