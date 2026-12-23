// the arch of the west gate, built clean: a thick wall with a pointed opening, a proud ring of stones round it, and the raised bars
import fs from 'fs';import * as THREE from './painted/lib/three.module.min.js';
const e=JSON.parse(fs.readFileSync('wild/edge_raw.json')),b=s=>{const q=Buffer.from(s,'base64');return q.buffer.slice(q.byteOffset,q.byteOffset+q.length)},P=[...new Int16Array(b(e.p))],I0=new Uint32Array(b(e.i)),S=e.s,n=P.length/4;
const par=Int32Array.from({length:n},(_,i)=>i),f=i=>{while(par[i]!==i)i=par[i]=par[par[i]];return i},key=new Map();for(let i=0;i<n;i++){const k=[P[i*4],P[i*4+1],P[i*4+2]].join();if(key.has(k))par[f(i)]=f(key.get(k));else key.set(k,i)}for(let i=0;i<I0.length;i+=3){par[f(I0[i])]=f(I0[i+1]);par[f(I0[i+1])]=f(I0[i+2])}
const box=new Map();for(let i=0;i<I0.length;i++){const c=f(I0[i]);let q=box.get(c);if(!q)box.set(c,q=[9e9,9e9,9e9,-9e9,-9e9,-9e9]);for(let a=0;a<3;a++){const v=P[I0[i]*4+a]/32767*S;q[a]=Math.min(q[a],v);q[a+3]=Math.max(q[a+3],v)}}
const bad=new Set();for(const [c,q] of box)if(q[0]>-45.4&&q[3]<-41.9&&q[2]>.2&&q[5]<6.8&&q[4]<7.6&&q[4]-q[1]>.2)bad.add(c);console.log('dropped',bad.size);
const I=[];for(let i=0;i<I0.length;i+=3)if(!bad.has(f(I0[i])))I.push(I0[i],I0[i+1],I0[i+2]);
const add=(g,L)=>{if(g.index)g=g.toNonIndexed();const p=g.attributes.position;for(let i=0;i<p.count;i++){I.push(P.length/4);P.push(Math.round(p.getX(i)/S*32767),Math.round(p.getY(i)/S*32767),Math.round(p.getZ(i)/S*32767),L)}};
// drawn flat as (across, up), then stood up so that depth runs along x
const cx=3.5,half=(w,sp,top,hole)=>{const s=hole?new THREE.Path():new THREE.Shape();s.moveTo(cx-w,-.05);s.lineTo(cx-w,sp);s.quadraticCurveTo(cx-w,sp+(top-sp)*.72,cx,top);s.quadraticCurveTo(cx+w,sp+(top-sp)*.72,cx+w,sp);s.lineTo(cx+w,-.05);s.lineTo(cx-w,-.05);return s};
const stand=(g,x)=>g.applyMatrix4(new THREE.Matrix4().set(0,0,1,x, 0,1,0,0, 1,0,0,0, 0,0,0,1));
const wall=new THREE.Shape();wall.moveTo(.35,-.05);wall.lineTo(6.65,-.05);wall.lineTo(6.65,7.5);wall.lineTo(.35,7.5);wall.lineTo(.35,-.05);wall.holes=[half(2.25,2.7,5.3,1)];add(stand(new THREE.ExtrudeGeometry(wall,{depth:2.6,bevelEnabled:false,curveSegments:14}),-44.95),1);
for(const x of [-45.15,-42.45]){const r=half(2.62,2.75,5.85);r.holes=[half(2.18,2.7,5.2,1)];add(stand(new THREE.ExtrudeGeometry(r,{depth:.30,bevelEnabled:false,curveSegments:14}),x),1)}
add(new THREE.BoxGeometry(3.0,.28,6.4).translate(-43.65,7.42,3.5),1);
for(let i=0;i<9;i++){const z=1.5+i*.5,d=Math.abs(z-3.5)/2.25,top=2.7+2.6*Math.sqrt(Math.max(0,1-d*d))*.98;add(new THREE.BoxGeometry(.11,1.5,.11).translate(-43.6,top-.25,z),7);add(new THREE.ConeGeometry(.10,.32,4).rotateX(Math.PI).translate(-43.6,top-1.16,z),7)}
for(const y of [4.35,4.85])add(new THREE.BoxGeometry(.09,.10,y>4.5?2.6:3.6).translate(-43.6,y,3.5),7);
const pa=Int16Array.from(P),ia=Uint32Array.from(I);fs.writeFileSync('painted/wild/edge.json',JSON.stringify({s:S,p:Buffer.from(pa.buffer).toString('base64'),i:Buffer.from(ia.buffer).toString('base64')}));console.log('verts',P.length/4,'tris',I.length/3,fs.statSync('painted/wild/edge.json').size);
