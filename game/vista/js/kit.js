// Carpenter and mason: shapes with worn edges for hand-built places. All uv are in metres.
import * as THREE from 'three';import {mergeGeometries} from './../lib/addons/utils/BufferGeometryUtils.js';import {n3,fbm,rng} from './noise.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export function smooth(g){const p=g.attributes.position,ix=g.index,n=new Float32Array(p.count*3),m=new Map(),k=i=>Math.round(p.getX(i)*2e3)+','+Math.round(p.getY(i)*2e3)+','+Math.round(p.getZ(i)*2e3);const a=V(),b=V(),c=V();const N=ix?ix.count:p.count;
 for(let i=0;i<N;i+=3){const I=[0,1,2].map(j=>ix?ix.getX(i+j):i+j);a.fromBufferAttribute(p,I[0]);b.fromBufferAttribute(p,I[1]).sub(a);c.fromBufferAttribute(p,I[2]).sub(a);b.cross(c);for(const j of I){const q=k(j);let e=m.get(q);if(!e)m.set(q,e=V());e.add(b);}}
 for(const e of m.values())e.normalize();for(let i=0;i<p.count;i++){const e=m.get(k(i));n[i*3]=e.x;n[i*3+1]=e.y;n[i*3+2]=e.z;}g.setAttribute('normal',new THREE.BufferAttribute(n,3));return g}
/* a block of stone or timber centred at 0. r: edge rounding, bump: size of the unevenness, f: its frequency, seg: metres per vertex, grain: axis the wood grain follows */
export function block(w,h,d,o={}){const {r=.012,bump=.004,f=6,seg=.09,seed=1,bow=0}=o;const s=x=>Math.max(3,Math.min(60,Math.round(x/seg)+2));const g=new THREE.BoxGeometry(1,1,1,s(w),s(h),s(d)),p=g.attributes.position,nn=g.attributes.normal,uv=g.attributes.uv;const R=rng(seed*977+13),ou=R()*7,ov=R()*7,H=[w/2,h/2,d/2];const L=w>h&&w>d?0:h>d?1:2;
 const place=(t,l)=>{// more vertices near the edges
  const a=Math.abs(t)*2,e=Math.min(r*1.6/l,.4);const n=a<=.0001?0:a;return Math.sign(t)*n*l;};
 for(let i=0;i<p.count;i++){let q=[p.getX(i),p.getY(i),p.getZ(i)].map((t,j)=>place(t,H[j]));const N0=[nn.getX(i),nn.getY(i),nn.getZ(i)].map(Math.abs);
  const ax=N0[0]>.5?0:N0[1]>.5?1:2;let a,b;if(ax===0){a=q[2];b=q[1];}else if(ax===1){a=q[0];b=q[2];}else{a=q[0];b=q[1];}
  if(o.grain!==undefined||o.wood){const G=o.grain??L;const cr=[0,1,2].filter(j=>j!==G);const c=ax===G?q[cr[0]]:q[cr[0]===ax?cr[1]:cr[0]];uv.setXY(i,c+ou+ax*.37,(ax===G?q[cr[1]]:q[G])+ov);}else uv.setXY(i,a+ou+ax*.31,b+ov+ax*.17);
  // round the edges
  const c=q.map((t,j)=>Math.max(-H[j]+r,Math.min(H[j]-r,t)));let v=q.map((t,j)=>t-c[j]);const l=Math.hypot(...v);if(l>1e-6){const k=Math.min(l,r)/l;v=v.map(t=>t*k);}q=c.map((t,j)=>t+v[j]);
  const n=(k)=>fbm(q[0]*f+k*17,q[1]*f+k*5,q[2]*f+k*11,seed,3)-.5;const edge=q.map((t,j)=>Math.abs(Math.abs(t)-H[j])<r*1.5).filter(Boolean).length>1?1.7:1;
  let e=[n(1),n(2),n(3)].map(t=>t*bump*2*edge);if(bow){const t=q[L]/H[L];const j=(L+1)%3,k=(L+2)%3;e[j]+=bow*(n3(t*1.3+seed,0,0,seed)-.5)*2;e[k]+=bow*(n3(t*1.1+seed*3,5,0,seed)-.5)*2;}
  p.setXYZ(i,q[0]+e[0],q[1]+e[1],q[2]+e[2]);}
 return smooth(g)}
export const at=(g,x,y,z,rx=0,ry=0,rz=0,s=1)=>{g.applyMatrix4(new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),V(s,s,s)));return g};
/* timber between two points, w wide and t thick, up: which way its broad face looks */
export function beam(a,b,w,t,o={}){a=V(...a);b=V(...b);const d=b.clone().sub(a),l=d.length();const g=block(w,l,t,{r:.014,bump:.007,f:3.5,seg:.1,bow:.012,...o,grain:1});const y=d.normalize(),z=V(...(o.face||[0,0,1])),x=V().crossVectors(y,z).normalize();z.crossVectors(x,y);g.applyMatrix4(new THREE.Matrix4().makeBasis(x,y,z).setPosition(a.add(b).multiplyScalar(.5)));return g}
/* flat rectangle standing at o, along u and v (metres), subdivided, optionally uneven */
export function sheet(o,u,v,w,h,k={}){const {seg=.5,bump=0,f=.8,seed=1,uv0=[0,0]}=k;const nx=Math.max(1,Math.round(w/seg)),ny=Math.max(1,Math.round(h/seg));const g=new THREE.PlaneGeometry(w,h,nx,ny),p=g.attributes.position,q=g.attributes.uv;const U=V(...u),W=V(...v),O=V(...o),N=V().crossVectors(U,W);for(let i=0;i<p.count;i++){const a=p.getX(i)+w/2,b=p.getY(i)+h/2;q.setXY(i,a+uv0[0],b+uv0[1]);const c=O.clone().addScaledVector(U,a).addScaledVector(W,b);if(bump)c.addScaledVector(N,(fbm(c.x*f,c.y*f,c.z*f,seed,3)-.5)*2*bump);p.setXYZ(i,c.x,c.y,c.z);}
 if(bump)g.computeVertexNormals();else for(let i=0;i<p.count;i++)g.attributes.normal.setXYZ(i,N.x,N.y,N.z);return g}
/* wall with rectangular openings [[x,y,w,h],...] */
export function wall(o,u,v,w,h,holes=[],k={}){const xs=[...new Set([0,w,...holes.flatMap(a=>[a[0],a[0]+a[2]])])].sort((a,b)=>a-b),ys=[...new Set([0,h,...holes.flatMap(a=>[a[1],a[1]+a[3]])])].sort((a,b)=>a-b);const out=[];for(let i=0;i<xs.length-1;i++)for(let j=0;j<ys.length-1;j++){const cx=(xs[i]+xs[i+1])/2,cy=(ys[j]+ys[j+1])/2;if(holes.some(a=>cx>a[0]&&cx<a[0]+a[2]&&cy>a[1]&&cy<a[1]+a[3]))continue;const O=V(...o).addScaledVector(V(...u),xs[i]).addScaledVector(V(...v),ys[j]);out.push(sheet([O.x,O.y,O.z],u,v,xs[i+1]-xs[i],ys[j+1]-ys[j],{...k,uv0:[xs[i]+(k.uv0?.[0]||0),ys[j]+(k.uv0?.[1]||0)]}));}return out}
export const lathe=(pts,n=48)=>{const g=new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),n);const q=g.attributes.uv,p=g.attributes.position;for(let i=0;i<q.count;i++)q.setXY(i,q.getX(i)*1.5,p.getY(i)+Math.hypot(p.getX(i),p.getZ(i)));return g};
export const tube=(pts,r,n=24,m=10)=>{const c=new THREE.CatmullRomCurve3(pts.map(p=>V(...p)));const g=new THREE.TubeGeometry(c,n,r,m);const q=g.attributes.uv,l=c.getLength();for(let i=0;i<q.count;i++)q.setXY(i,q.getX(i)*l,q.getY(i)*r*6.28);return g};
/* a lump of rock or coal */
export function lump(r,seed=1,o={}){const g=new THREE.IcosahedronGeometry(r,o.detail??6),p=g.attributes.position,uv=g.attributes.uv,v=V();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const d=v.clone().normalize();let k=.72+.5*fbm(d.x*1.6+seed*3,d.y*1.6,d.z*1.6,seed,4);for(let c=0;c<7;c++){const R=rng(seed*31+c*7),n=V(R()-.5,R()-.5,R()-.5).normalize(),h=.62+R()*.25,t=d.dot(n)*k;if(t>h)k*=h/t;}v.copy(d).multiplyScalar(r*k);p.setXYZ(i,v.x,v.y*(o.flat??1),v.z);uv.setXY(i,v.x*1.1+v.y*.5+seed,v.z*1.1+v.y*.7);}return smooth(g)}
/* collects shapes by material and turns each heap into one mesh */
export class Batch{constructor(){this.m=new Map()}add(mat,...g){let a=this.m.get(mat);if(!a)this.m.set(mat,a=[]);for(const x of g.flat())a.push(x);return this}build(group){for(const [mat,l] of this.m){const g=mergeGeometries(l.map(x=>{x=x.index?x.toNonIndexed():x;for(const k in x.attributes)if(!['position','normal','uv'].includes(k))x.deleteAttribute(k);return x}));g.computeBoundingSphere();group.add(new THREE.Mesh(g,mat));}return group}}
export {n3,fbm,rng};
