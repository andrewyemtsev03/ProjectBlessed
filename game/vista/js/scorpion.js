// THE STING-TAILED BEAST in the fight: the real body (assets/scorpion/body.js) moved by js/scorpion-pose.js, with what fight-scorpion.js asks of a body (the list is at the top of js/scorpion-plain.js). If the model cannot be loaded the plain stand-in fights in its place.
import * as THREE from 'three';import {Pose,CLIPS} from './scorpion-pose.js';export {CLIPS};
const V=()=>new THREE.Vector3(),FAR=24/* metres from the camera: beyond, the mesh with fewer triangles */;
export async function createScorpion({assets}){try{const {loadBeast}=await import('../assets/scorpion/body.js');return new Beast(await loadBeast({assets}))}catch(e){console.warn('scorpion: the model is not there, the plain one takes its place',e);return(await import('./scorpion-plain.js')).createScorpion({assets})}}
class Beast{
 constructor(b){this.b=b;this.root=b.root;this.bend=b.bend;this.mesh=b.mesh;this.meshes=b.meshes;this.radius=1.15;this.height=2.5;this.clips=Object.keys(CLIPS);this.fn=[];const p=b.points.sting.position;this.pose=new Pose(b.root,b.bones,[p.x,p.y,p.z]);this.pose.fn=(n,d)=>{for(const f of this.fn)f(n,d)};this.near=b.mesh.geometry.index;this.low=b.mesh.userData.simple.index;
  const o=()=>new THREE.Object3D(),t=o();b.bones.Tail1.add(t);this.sockets={sting:b.points.sting,head:b.points.mouth,tail_root:t};this.first=true;this.v=V();this.at={head:[0,0,0],tail:[0,0,0],haunch:[0,0,0],body:[0,0,0]}}
 // joined to the picture once there is one
 enter(w){this.w=w;w.join(this);w.own?.known?.(this.root)}
 set ground(f){this.pose.ground=f}get ground(){return this.pose.ground}
 onEvent(f){this.fn.push(f)}
 play(n,o){return this.pose.play(n,o)}
 guide(g){Object.assign(this.pose.g,g)}
 flinch(x,z,k,part){const a=this.root.rotation.y,s=Math.sin(a),c=Math.cos(a);this.pose.flinch(x*c-z*s,x*s+z*c,k,part)}
 told(k,d){this.pose.told(k,d)}
 reset(){this.pose.reset();this.first=true}
 joints(){return this.pose.joints()}
 update(dt){const p=this.pose;/* put down somewhere else: it lies there before anybody sees it */if(this.first)for(let i=0;i<30;i++)p.step(1/30);p.step(dt);this.b.step(this.first);this.first=false;this.parts();const c=this.w?.cam||this.w?.rig?.cam;if(c){const d=c.position.distanceTo(this.root.position),G=this.mesh.geometry,far=d>FAR+(G.index===this.low?-2:0),I=far?this.low:this.near;if(G.index!==I)G.setIndex(I)}}
 // it holds still in the ice: nothing smears
 still(){this.b.step(false)}
 // where its parts are now, for the blows that look for them: the middle of head, root of the tail, hips and chest
 parts(){const a=this.at,r=this.root.position,P=this.pose.P,S=Math.sin(this.root.rotation.y),C=Math.cos(this.root.rotation.y),put=(o,p)=>{o[0]=r.x+p.x*C+p.z*S;o[1]=r.y+p.y;o[2]=r.z-p.x*S+p.z*C};put(a.head,this.v.set(0,-.35,.55).applyQuaternion(this.pose.Q.Head).add(P.Head));put(a.haunch,P.Hips);put(a.body,P.Spine2);const L=this.pose.line;if(L){a.tail[0]=(L[1][0]+L[4][0])/2;a.tail[1]=(L[1][1]+L[4][1])/2;a.tail[2]=(L[1][2]+L[4][2])/2}return a}
}
