// WHAT FALLS FROM A BOUGH APE: the stone one of them throws, and the leaflets that come down before it drops out of its tree. One body (assets/world/foes/apethings), its joints laid in the world here. No rules: js/roam-ape.js says when.
//   const t=await ApeThings.make(assets);world.join(t.b);world.own?.known?.(t.b.root)
//   every picture:  t.step(dt,{hands:[x,y,z],floor,cam})
//   t.held       the stone is between its hands       t.looses(to,sec,high)  it is on its way: a flat arc, `high` metres over the straight line      t.stone {x,y,z,k 0..1} while it flies      t.lies  seconds it lies where it came down
//   t.rains(x,y,z)  leaflets from about there
import * as THREE from 'three';import {loadFoe} from '../assets/shore/foes/body.js';
const N=14,WHERE=new URL('../assets/world/foes/',import.meta.url).href,R=Math.random,pn=()=>R()*2-1,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),e=new THREE.Euler();
export class ApeThings{
 static async make(assets){return new ApeThings(await loadFoe({assets,kind:'apethings',from:WHERE,feel:{porous:.2,vary:.1}}))}
 constructor(b){this.b=b;this.held=false;this.stone=null;this.rest=null;this.on=true;this.L=Array.from({length:N},()=>({t:-1,x:0,y:0,z:0,a:0,w:0,s:1,v:1}));this.first=true;this.any=true;b.root.traverse(m=>{if(m.isMesh)m.frustumCulled=false})}
 // for the loader of the open country, as with the lines of the Rope men
 hide(on=true){this.b.root.visible=!on}
 looses(to,sec,high=.6){const p=this.at??[0,1,0];this.held=false;this.rest=null;this.stone={from:[...p],to:[...to],t:0,T:sec,high,x:p[0],y:p[1],z:p[2],k:0}}
 rains(x,y,z,far=1.1){for(const l of this.L){const a=R()*6.283,r=far*Math.sqrt(R());l.t=-R()*.35;l.x=x+Math.sin(a)*r;l.z=z+Math.cos(a)*r;l.y=y+pn()*.5;l.a=R()*6.283;l.w=3+R()*4;l.s=.8+R()*.5;l.v=1.5+R()*1.6;l.on=true}this.any=true}
 drop(){this.stone=null;this.held=false;this.rest=null}
 put(n,x,y,z,a,b,c,k=1){const o=this.b.bones[n],r=this.b.root.position;o.position.set(x-r.x,y-r.y,z-r.z);o.quaternion.setFromEuler(e.set(a,b,c));o.scale.setScalar(k)}
 get busy(){return this.held||!!this.stone||!!this.rest||this.any}
 step(dt,{hands,floor=()=>0}){const r=this.b.root;this.at??=[0,0,0];for(let i=0;i<3;i++)this.at[i]=hands[i];if(!this.busy){if(this.on){this.on=false;r.visible=false}return}if(!this.on){this.on=true;this.first=true}r.visible=true;r.position.set(hands[0],hands[1],hands[2]);const w=this.stone;
  if(w){w.t+=dt;const k=w.k=cl(w.t/w.T);w.x=w.from[0]+(w.to[0]-w.from[0])*k;w.z=w.from[2]+(w.to[2]-w.from[2])*k;w.y=w.from[1]+(w.to[1]-w.from[1])*k+4*w.high*k*(1-k);this.turn=(this.turn||0)+dt*13;this.put('Stone',w.x,w.y,w.z,this.turn,.6,this.turn*.37);if(k>=1){this.stone=null;const dx=w.to[0]-w.from[0],dz=w.to[2]-w.from[2],l=Math.hypot(dx,dz)||1;this.rest={x:w.x,y:w.y,z:w.z,vx:dx/l*1.7,vz:dz/l*1.7,vy:1.5,t:0}}}
  else if(this.held)this.put('Stone',hands[0],hands[1],hands[2],.3,this.turn||0,.2);
  else if(this.rest){/* it jumps once, rolls out and lies; then the ground has it */const q=this.rest;q.t+=dt;q.vy-=9.8*dt;q.x+=q.vx*dt;q.z+=q.vz*dt;q.y+=q.vy*dt;const g=(floor(q.x,q.z)??q.y)+.075;if(q.y<g){q.y=g;q.vy=q.vy<-1?-.3*q.vy:0;q.vx*=.6;q.vz*=.6}const v=Math.hypot(q.vx,q.vz);if(v<.05)q.vx=q.vz=0;this.turn+=dt*v*8;this.put('Stone',q.x,q.y-Math.max(0,q.t-7)*.25,q.z,this.turn,.6,this.turn*.37);if(q.t>8)this.rest=null}
  else this.put('Stone',...hands,0,0,0,.001);
  this.any=false;for(const [i,l] of this.L.entries()){if(!l.on){this.put('F'+i,...hands,0,0,0,.001);continue}this.any=true;l.t+=dt;if(l.t<0){this.put('F'+i,l.x,l.y,l.z,0,0,0,.001);continue}const g=(floor(l.x,l.z)??-9)+.02;if(l.y>g){l.y-=l.v*dt*(.7+.5*Math.sin(l.t*l.w*1.6));l.x+=Math.sin(l.a+l.t*l.w)*.7*dt;l.z+=Math.cos(l.a+l.t*l.w)*.7*dt;if(l.y<g)l.y=g}else{l.y=g;l.down=(l.down||0)+dt;if(l.down>5){l.on=false;l.down=0}}const lies=l.y<=g+1e-6;this.put('F'+i,l.x,l.y,l.z,lies?0:.7*Math.sin(l.t*l.w),l.a+(lies?0:l.t*.9),lies?0:.8*Math.cos(l.t*l.w*1.2),l.s*cl((5-(l.down||0))*2,.001,1))}
  this.b.step(this.first);this.first=false}
}
