// What a relic looks like where it lies. It is told by the relic's own data (weapons.json: relics, "body"), so that a new relic needs no line of code:
//   "body": {"model": "assets/..glb", "scale": 1}                                    a model, its foot at the origin
//   "body": {"scale": 1.5, "lathe": [[r,y],..], "rings": [[r,thick,y,rx,rz],..], "studs": [n,r,y]}      STAND-IN until the owner has chosen: turned iron, hoops of wire (angles in quarter turns), studs in a circle
// Without a body it is a plain hoop. Nothing here knows a relic by name.
import * as THREE from 'three';import {surface} from './material.js';import {block,lathe,tube,at,Batch} from './kit.js';
import {groundLabels} from './relic-drops.js';
const TAU=Math.PI*2,PLAIN={scale:1.5,rings:[[.1,.012,.014]]};
let bare=null;const iron=async A=>bare??=surface({...await A.set('rust_coarse_01'),scale:.2,tint:[.20,.17,.15],metal:.7,rough:.6,snow:.15,glaze:0});
const hoop=([r,t,y=0,rx=0,rz=0])=>at(tube(Array.from({length:33},(_,i)=>[Math.sin(i/32*TAU)*r,.004*Math.sin(i*1.7),Math.cos(i/32*TAU)*r]),t,64,7),0,y,0,rx*TAU/4,0,rz*TAU/4);
export async function relicBody(A,b=PLAIN){const o=new THREE.Group();
 // Bearing still moves this root on a swap. The showroom and WebGL keep the original bodies.
 const F=globalThis.FIGHT;if(F?.V.r.isWebGPURenderer&&F.skills?.A.bears){groundLabels(F.skills.A.bears);return o}
 if(b.model)o.add(await A.glb(b.model,{snow:.12,glaze:0}));
 else{const g=[...(b.rings||[]).map(hoop)];if(b.lathe)g.push(lathe(b.lathe,24));if(b.studs){const [n,r,y]=b.studs;for(let i=0;i<n;i++)g.push(at(block(.05,.012,.012,{r:.003,seg:.02}),Math.sin(i*TAU/n)*r,y,Math.cos(i*TAU/n)*r,0,i*TAU/n+Math.PI/2,0))}new Batch().add(await iron(A),...g).build(o)}
 o.traverse(m=>{if(m.isMesh){m.frustumCulled=false;m.userData.dynamic=true}});o.scale.setScalar(b.scale??1);return o}
