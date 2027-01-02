// WHAT A SHELL DIVER CARRIES: one valve of a giant clam, as high as his chest and as wide as his arms, that can break into three, and a shell blade. One body (assets/world/foes/divershell, built by tools/vista/world-foes/shelldiver/clam.py), its pieces laid in the world here. No rules: js/roam-shelldiver.js.
//   const s=await DiverShell.make(assets);world.join(s.b);world.own?.known?.(s.b.root)
//   every picture:  s.step(dt,{at:[x,y,z] what his left hand holds,yaw,pitch,roll,flat:0..1,top:[x,y,z] where it lies when it is flat on the water,hand: Object3D in his right fist,floor,cam})      pitch 0 upright, below 0 its rim leans back to him, -1.57 it lies with its back up, over 0 it tips forward
//   s.breaks(way)  it falls in three pieces      s.drops(way)  he lets go of it, whole      s.whole()  it is in his hand again      s.held
import * as THREE from 'three';import {loadFoe} from '../assets/shore/foes/body.js';import {WHERE} from './hauler.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),R=Math.random,pn=()=>R()*2-1,ss=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},MID=[V(-.21,.45,.15),V(.01,.62,.16),V(.23,.45,.14)],ALL=V(0,.60,.14),HOLD=V(0,.64,.09)/* of it, where his hand is */,RIM=[V(0,0,0),V(-.5,.72,0),V(.5,.72,0),V(0,1.28,0),V(0,.5,.3)],LIES=7,a=V(),c=V(),q=new THREE.Quaternion(),e=new THREE.Euler(),m=new THREE.Matrix4(),n=new THREE.Matrix4().makeBasis(V(0,1,0),V(0,0,1),V(1,0,0));
export class DiverShell{
 static async make(assets){return new DiverShell(await loadFoe({assets,kind:'divershell',from:WHERE,feel:{porous:.05,vary:.10}}))}
 constructor(b){this.b=b;this.held=true;this.L=null;this.P=V();this.Q=new THREE.Quaternion();this.jolt=0;this.first=true;this.thin=false}
 hide(on=true){this.b.root.visible=!on}
 whole(){this.held=true;this.L=null;this.gone=false}
 // it is struck, and holds
 hit(k=1){this.jolt=Math.min(1,this.jolt+k)}
 falls(way,mids,hard){this.held=false;this.L=[0,1,2].map(i=>{const mid=mids[i],w=hard?(i-1)*1.5:0,l=Math.hypot(...way)||1,x=way[0]/l,z=way[1]/l,p=mid.clone().applyQuaternion(this.Q).add(this.P);return{mid,p,q:this.Q.clone(),v:hard?V(x*(1.2+R())+z*w*.9,1.7+R(),z*(1.2+R())-x*w*.9):V(Math.sin(this.yaw||0)*2.1+x*.5,1.1,Math.cos(this.yaw||0)*2.1+z*.5)/* it rolls away before him */,w:hard?V(pn()*5,pn()*3,pn()*5):V(0,0,0),t:0,on:false,yaw:hard?R()*6.28:this.yaw||0,up:hard?i!==0:true}})}
 breaks(way){if(this.held)this.falls(way,MID,true)}
 drops(way=[0,0]){if(this.held)this.falls(way,[ALL,ALL,ALL],false)}
 put(k,p,o,s=1){const b=this.b.bones[k];b.position.copy(p).sub(this.b.root.position);b.quaternion.copy(o);b.scale.setScalar(s)}
 step(dt,{at,yaw=0,pitch=0,roll=0,flat=0,top=null,hand=null,floor=()=>0,cam=null}){const r=this.b.root;r.position.set(at[0],floor(at[0],at[2]),at[2]);this.yaw=yaw;this.jolt*=Math.exp(-dt*9);
  if(this.held){const j=this.jolt*Math.sin(this.jolt*26);this.Q.setFromEuler(e.set(pitch-.16*j,yaw+.05*j,roll,'YXZ'));this.P.copy(HOLD).applyQuaternion(this.Q).negate().add(a.set(...at));if(flat>0&&top){/* on the water: its middle over him */c.copy(ALL).applyQuaternion(this.Q).negate().add(a.set(...top));this.P.lerp(c,ss(flat))}
   /* never into the ground */let low=0;for(const p of RIM){a.copy(p).applyQuaternion(this.Q).add(this.P);low=Math.max(low,floor(a.x,a.z)+.01-a.y)}this.P.y+=low;for(let i=0;i<3;i++)this.put('P'+i,this.P,this.Q)}
  else if(this.L)for(let i=0;i<3;i++){const o=this.L[i];o.t+=dt;if(!o.on){o.v.y-=9.8*dt;o.p.addScaledVector(o.v,dt);const l=o.w.length();if(l>.01)o.q.premultiply(q.setFromAxisAngle(a.copy(o.w).divideScalar(l),l*dt));const g=floor(o.p.x,o.p.z)+.13;if(o.p.y<g){o.p.y=g;this.fn?.('shard',{x:o.p.x,z:o.p.z,v:-o.v.y});if(o.v.y<-1.6){o.v.multiplyScalar(.45);o.v.y*=-.55;o.w.multiplyScalar(.5)}else o.on=true}}
   else{const g=floor(o.p.x,o.p.z)+(o.up?.13:.14);o.q.slerp(q.setFromEuler(e.set(o.up?-1.571:1.45,o.yaw,0,'YXZ')),1-Math.exp(-dt*7));o.p.y+=(g-o.p.y)*(1-Math.exp(-dt*7));if(o.t>LIES)o.p.y-=(o.t-LIES)*.25*dt*4}
   const k=o.t>LIES+2?.001:1;this.put('P'+i,a.copy(o.mid).applyQuaternion(o.q).negate().add(o.p).clone(),o.q,k)}
  if(hand){hand.updateWorldMatrix(true,false);m.copy(hand.matrixWorld);a.setFromMatrixPosition(m);m.multiply(n);m.decompose(c,q,c);this.put('Blade',a,q)}
  if(cam){const d=cam.position.distanceTo(r.position)>22;if(d!==this.thin){this.thin=d;this.b.far(d)}}this.b.step(this.first);this.first=false}
}
