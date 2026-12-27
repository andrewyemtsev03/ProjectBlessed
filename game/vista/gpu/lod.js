// The same shapes with far fewer triangles, for everything the camera does not stand right in front of. From 17 metres a post of 23,000 triangles covers a hundred pixels.
// Which corners may go was worked out once (tools/vista/gpu/bake.mjs) and lies in baked/shrine.bin; nothing strays further from the true shape than ERRS metres (near, far).
//  what stands still   all pieces of one material within a few metres become one mesh (fewer things to draw). The full pieces take over where the camera comes close
//  what moves          keeps its corners and gets a shorter list of triangles
import * as THREE from 'three';
export const ERRS=[.0035,.010],CELL=11,PX=1.1;// metres; size of a patch in metres; an error may be this many pixels wide
// a name for a shape: how many corners, and which ones its triangles use
export const key=G=>{const n=G.attributes.position.count,I=G.index?.array,m=I?I.length:n;let h=n*31+m|0;if(I)for(let i=0;i<40;i++)h=Math.imul(h,16777619)^I[Math.floor(i*(m-1)/39)];return n+'_'+m+'_'+(h>>>0).toString(36)};
const _v=new THREE.Vector3(),_n=new THREE.Matrix3(),_p=new THREE.Vector3();
export class Lod{
 constructor(world,baked){this.w=world;this.b=baked;this.far=[];this.mov=[];}
 of(G,l=0){const L=this.b?.lods.get(G.userData.key??=key(G));return L&&(L[l]||L[0]||L[1])}
 // a shorter list of triangles over the same corners
 thin(G){const L=this.of(G);if(!L)return null;const g=new THREE.BufferGeometry(),I=new (G.attributes.position.count>65535?Uint32Array:Uint16Array)(L.idx.length);for(let i=0;i<I.length;i++)I[i]=L.use[L.idx[i]];for(const n in G.attributes)g.setAttribute(n,G.attributes[n]);g.setIndex(new THREE.BufferAttribute(I,1));g.boundingSphere=G.boundingSphere;g.boundingBox=G.boundingBox;return g}
 // S: everything that stands still (stone.js)
 // eye: the box the game camera moves in. What always stays far from it takes the coarser list
 still(S,eye){this.eye=eye;const by=new Map(),seen=new Set(),c=new THREE.Vector3();for(const q of S){const m=q.m;if(m.userData.mats||seen.has(m))continue;seen.add(m);const G=m.geometry;G.boundingSphere??G.computeBoundingSphere();c.copy(G.boundingSphere.center).applyMatrix4(q.M);const o=m.material.userData.o||{},a=o.vertexColors&&G.attributes.color,k=[m.material.uuid,Math.floor(c.x/CELL),Math.floor(c.z/CELL),a?(a.normalized?1:2):0,!!o.glow&&!!G.attributes.aGlow,!!G.attributes.aEdge].join();if(!by.has(k))by.set(k,[]);by.get(k).push(q);}
  for(const l of by.values())this.patch(l);}
 patch(l){let V=0,N=0;const box=new THREE.Box3(),bb=new THREE.Box3();for(const q of l){q.g.boundingBox??q.g.computeBoundingBox();box.union(bb.copy(q.g.boundingBox).applyMatrix4(q.M));}const gap=Math.hypot(...['x','y','z'].map(k=>Math.max(0,box.min[k]-this.eye.max[k],this.eye.min[k]-box.max[k]))),lv=gap>18.5?1:0;const L=l.map(q=>this.of(q.g,lv)||null);l.forEach((q,i)=>{V+=L[i]?L[i].use.length:q.n;N+=L[i]?L[i].idx.length:q.N});if(!L.some(x=>x)&&l.length<2)return;const m0=l[0].m,o=m0.material.userData.o||{},A=l[0].g.attributes,col=o.vertexColors&&A.color,one=o.glow&&A.aGlow?'aGlow':o.drift&&A.aEdge?'aEdge':o.sway&&A.aSway?'aSway':null;
  const P=new Float32Array(V*3),R=new Float32Array(V*3),U=new Float32Array(V*2),C=col?(col.normalized?new Uint8Array(V*4):new Float32Array(V*3)):null,H=one?new Float32Array(V):null,I=new (V>65535?Uint32Array:Uint16Array)(N);let v=0,k=0;
  l.forEach((q,j)=>{const at=q.g.attributes,p=at.position,n=at.normal,t=at.uv,cc=at.color,gg=one&&at[one],use=L[j]?.use,M=q.M;_n.getNormalMatrix(M);const cnt=use?use.length:q.n;for(let i=0;i<cnt;i++){const s=use?use[i]:i,d=(v+i)*3;_v.fromBufferAttribute(p,s).applyMatrix4(M);P[d]=_v.x;P[d+1]=_v.y;P[d+2]=_v.z;_v.fromBufferAttribute(n,s).applyMatrix3(_n).normalize();R[d]=_v.x;R[d+1]=_v.y;R[d+2]=_v.z;U[(v+i)*2]=t.getX(s);U[(v+i)*2+1]=t.getY(s);
     if(C){if(col.normalized){const e=(v+i)*4;C[e]=cc.getX(s)*255+.5;C[e+1]=cc.getY(s)*255+.5;C[e+2]=cc.getZ(s)*255+.5;C[e+3]=cc.itemSize>3?cc.getW(s)*255+.5:255;}else{C[d]=cc.getX(s);C[d+1]=cc.getY(s);C[d+2]=cc.getZ(s);}}if(H)H[v+i]=gg.getX(s);}
   const ix=L[j]?L[j].idx:q.ix;if(ix)for(let i=0;i<ix.length;i++)I[k++]=v+ix[i];else for(let i=0;i<q.N;i++)I[k++]=v+i;v+=cnt;});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(R,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));if(C)g.setAttribute('color',col.normalized?new THREE.BufferAttribute(C,4,true):new THREE.BufferAttribute(C,3));if(H)g.setAttribute(one,new THREE.BufferAttribute(H,1));g.setIndex(new THREE.BufferAttribute(I,1));g.computeBoundingBox();g.computeBoundingSphere();
  const f=new THREE.Mesh(g,m0.material);f.name='far '+(m0.name||'');f.matrixAutoUpdate=false;this.w.solid.add(f);f.updateMatrixWorld(true);const near=l.map(q=>q.m);for(const m of near)m.visible=false;this.far.push({f,near,box:g.boundingBox,err:ERRS[lv],close:false,soft:!!(o.drift||o.cut||o.ice||o.see||o.sway)||m0.material.side!==THREE.FrontSide});}
 // things that move, or that are many copies of one: the shorter list from here on out
 moves(m){const u=m.userData;if(u.lod)return;const G=m.geometry,t=u.matA&&!u.ribbon&&u.simple?u.simple.attributes.normal?u.simple:null:this.thin(G);if(!t)return;u.lod=[G,t];this.mov.push(m);}
 // the patches in view as distance only, near ones first. Their corners lie on the card already, three has put them there
 behind(pass,g,view){for(const x of this.far){if(!x.f.visible||x.soft||!view.intersectsBox(x.box))continue;const G=x.f.geometry,v=g.b.get(G.attributes.position).buffer,i=g.b.get(G.index).buffer;if(!v||!i)continue;pass.setVertexBuffer(0,v);pass.setIndexBuffer(i,G.index.array instanceof Uint32Array?'uint32':'uint16');pass.drawIndexed(G.index.count);}}
 // before each picture
 pick(cam,H){const F=cam.projectionMatrix.elements[5]*H*.5,at=_p.setFromMatrixPosition(cam.matrixWorld),r=ERRS[0]*F/PX;for(const x of this.far){const d=x.box.distanceToPoint(at),c=d<x.err*F/PX*(x.close?1.08:1);if(c===x.close)continue;x.close=c;x.f.visible=!c;for(const m of x.near)m.visible=c;if(c)this.w.cutNear?.(x);}
  for(const m of this.mov){const u=m.userData;let d;if(u.matA)d=this.w.dist(m,at);else{const e=m.matrixWorld.elements;d=u.own&&this.w.subject?at.distanceTo(this.w.subject.p)-1:Math.hypot(e[12]-at.x,e[13]-at.y,e[14]-at.z)-.4;}const k=d<r*(m.geometry===u.lod[0]?1.08:1)?0:1;if(m.geometry!==u.lod[k])m.geometry=u.lod[k];}}
}
