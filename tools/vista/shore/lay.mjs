// Writes what the game reads: assets/shore/land.bin (the ground, packed) and assets/shore/anchors.json (where things are and may happen). node lay.mjs   (half a minute)
import fs from 'node:fs';import {gzipSync} from 'node:zlib';import {fileURLToPath} from 'node:url';import {Worker,isMainThread,workerData,parentPort} from 'node:worker_threads';import * as P from './plan.mjs';import {at,prints,inTemple} from './land.mjs';
const {min,max}=P.BOUNDS,c=P.CELL,nx=Math.round((max[0]-min[0])/c)+1,nz=Math.round((max[1]-min[1])/c)+1,K='HLSWRJP',N=8;
if(!isMainThread){const {a,b}=workerData,o=new Float32Array(nx*(b-a)*7);for(let j=a;j<b;j++)for(let i=0;i<nx;i++){const q=at(min[0]+i*c,min[1]+j*c),k=((j-a)*nx+i)*7;for(let n=0;n<7;n++)o[k+n]=q[K[n]]}parentPort.postMessage({a,o},[o.buffer])}
else{const all=new Float32Array(nx*nz*7),t=Date.now(),rows=24;let next=0;const job=()=>new Promise(ok=>{const go=()=>{if(next>=nz)return ok();const a=next,b=next=Math.min(nz,next+rows),w=new Worker(fileURLToPath(import.meta.url),{workerData:{a,b}});w.on('message',m=>{all.set(m.o,m.a*nx*7)});w.on('exit',go)};go()});await Promise.all(Array.from({length:N},job));
 /* layers one after the other, 16 bits: height -8 to 24 m | still water 0 to 4 m | shore -65 to 65 m; 8 bits: walk -6.4 to 6.35 m | rock | forest | pebble. Differences to the left neighbour, high bytes and low bytes apart: packs to a third */
 const n=nx*nz,cl=(x,a,b)=>Math.min(b,Math.max(a,x)),parts=[],w16=(k,lo,hi)=>{const h=Buffer.alloc(n),l=Buffer.alloc(n);for(let j=0;j<nz;j++){let p=0;for(let i=0;i<nx;i++){const o=j*nx+i,v=Math.round(cl((all[o*7+k]-lo)/(hi-lo),0,1)*65535),d=(v-p)&65535;p=v;h[o]=d>>8;l[o]=d&255}}parts.push(h,l)},w8=(k,lo,hi)=>{const b=Buffer.alloc(n);for(let j=0;j<nz;j++){let p=0;for(let i=0;i<nx;i++){const o=j*nx+i,v=Math.round(cl((all[o*7+k]-lo)/(hi-lo),0,1)*255);b[o]=(v-p)&255;p=v}}parts.push(b)};
 w16(0,-8,24);w16(1,0,4);w16(2,-65,65);w8(3,-6.4,6.35);w8(4,0,1);w8(5,0,1);w8(6,0,1);
 const head=Buffer.from(JSON.stringify({nx,nz,cell:c,min,max})),H=Buffer.alloc(4);H.writeUInt32LE(head.length);const dir=fileURLToPath(new URL('../../../game/vista/assets/shore/',import.meta.url));fs.mkdirSync(dir,{recursive:true});const bin=gzipSync(Buffer.concat([H,head,...parts]),{level:9});fs.writeFileSync(dir+'land.bin',bin);
 const r2=v=>+v.toFixed(2),pos=([x,z])=>[r2(x),r2(at(x,z).H),r2(z)],yaw=([x,z])=>r2(Math.atan2(x,z));
 const T=P.TEMPLE,loc=(e,u)=>P.local([e,u]),deg=Math.PI/180;
 const A={units:'metres, Y up. x runs along the shore, east is +; the sea is +z and stands at y 0; the jungle is -z. rotationY in radians, as three.js rotation.y: 0 looks toward +z',
  note:'start, pack, lone and chest are the agreed interface for whoever brings life into the shore. Written by tools/vista/shore/lay.mjs from plan.mjs: change it there',
  camera:{yaw:P.CAMERA.yaw,note:'the game camera of js/camera.js turned so that the shore runs from the lower left to the upper right of the picture'},
  start:{position:pos(P.START.position),rotationY:yaw(P.START.face),area:P.START.area},
  pack:P.PACK.map(p=>({id:p.id,position:pos(p.position),radius:p.radius,area:p.area})),
  lone:P.LONE.map(p=>({id:p.id,position:pos(p.position),radius:p.radius,area:p.area,note:p.note})),
  chest:P.CHEST.map(p=>({id:p.id,position:pos(p.position),rotationY:yaw(p.face),area:p.area,hidden:p.hidden})),
  areas:P.AREAS.map(a=>({id:a.id,name:a.name})),
  temple:{foot:pos(T.foot),rotationY:r2(T.turn*deg),steps:T.steps,rise:T.rise,run:T.run,width:T.width,door:{at:pos(loc(0,(T.steps-1)*T.run+T.landing)),size:T.door,open:false},plinth:{at:pos(loc(...T.plinth.at)),size:T.plinth.size}},
  nests:P.NESTS.map(([x,z,r,e])=>({position:pos([x,z]),radius:r,eggs:e})),fallen_tree:{from:pos(P.TREE.from),to:pos(P.TREE.to),thick:P.TREE.thick},pools:P.POOLS.map(([x,z,r,d,h])=>({position:[x,h,z],radius:r,depth:d})),
  tracks:prints().map(p=>({position:pos(p.at),rotationY:r2(p.turn),left:p.left,fresh:r2(p.fresh)}))};
 // is everything that must be reached free, and far enough from its neighbours?
 const bad=[];for(const [k,l] of [['pack',A.pack],['lone',A.lone]])for(const p of l){const r=Math.min(p.radius,10);let free=0;for(let i=0;i<16;i++){const a=i*Math.PI/8,q=at(p.position[0]+Math.cos(a)*r*.8,p.position[2]+Math.sin(a)*r*.8);free+=q.W>.3}if(free<13)bad.push(`${k} ${p.id}: only ${free} of 16 free`)}for(const q of A.chest){const w=at(q.position[0],q.position[2]);if(w.W<.25)bad.push(`chest ${q.id} stands in the thicket: ${w.W.toFixed(2)}`);if(w.L-w.H>.1)bad.push(`chest ${q.id} is under water`)}
 const F=[A.start,...A.pack,...A.lone],D=F.slice(1).map(f=>[f.id,...F.filter(g=>g!==f).map(g=>Math.hypot(g.position[0]-f.position[0],g.position[2]-f.position[2])).sort((a,b)=>a-b).slice(0,2).map(r2)]);console.log('nearest neighbours in metres:',D.map(d=>d.join(' ')).join(' | '));
 const J=JSON.stringify(A,(k,v)=>v,1).replace(/\[\s+([^\[\]{}]*?)\s+\]/g,(m,q)=>'['+q.replace(/\s+/g,' ')+']');fs.writeFileSync(dir+'anchors.json',J+'\n');console.log('land.bin',(bin.length/1e6).toFixed(2),'MB',nx,'x',nz,A.tracks.length,'tracks',Date.now()-t,'ms');for(const b of bad)console.log('NOT GOOD:',b)}
