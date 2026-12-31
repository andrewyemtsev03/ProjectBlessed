// The sun over the red canyon court (js/place-court.js) and its shadows; by night the moon goes the same way. Two maps side by side in one picture (wgsl/court-tap.wgsl reads them): a fine one over the court, about a centimetre a point, and a wide coarse one over the whole canyon.
// What stands still is drawn into a picture of its own whenever the sun has gone on by a hundredth of a degree, some fifteen times a second while the clock runs: a step of a few millimetres on the ground, less than a point of the screen, so that the edge glides.
// Every frame that picture is copied to the one the shaders read, and whoever moves is drawn over it: hero, wheels, cloth, birds.
import * as THREE from 'three';import {frame} from './frame.js';
const R=Math.PI/180,STEP=.012,UP=new THREE.Vector3(0,0,-1);// looks along the ground to the gate: the sun goes over the zenith, and a map that was turned after it would spin there
export class Sun{
 constructor(world){this.w=world;const g=this.g=world.g,b=world.place.sunbox;this.near=b.near;this.far=b.far;this.f=new Float32Array(128);this.eb=g.buf('sun eyes',512,GPUBufferUsage.UNIFORM);this.dir=new THREE.Vector3(0,1,0);this.due=true;this.birds=[]}
 // points of the fine map, by quality
 tier(t){const N={High:4096,Medium:3072,Low:2048}[t.name]||4096;if(N===this.N)return;this.N=N;for(const t of [this.live,this.still])t?.destroy();const U=GPUTextureUsage,o={usage:U.TEXTURE_BINDING|U.RENDER_ATTACHMENT|U.COPY_SRC|U.COPY_DST};this.live=this.g.tex('sun shadows',N*1.5,N,'depth32float',o);this.still=this.g.tex('sun shadows still',N*1.5,N,'depth32float',o);this.due=true}
 get map(){return this.live}
 // where the light comes from now. The maps follow when it is worth it, and until then everything goes on being lit from where they were drawn
 aim(d){if(this.due||d.dot(this.dir)<Math.cos(STEP*R)){this.dir.copy(d).normalize();this.due=true;this.fit()}}
 box(b,m){const v=new THREE.Vector3(),q=new THREE.Box3();for(let i=0;i<8;i++)q.expandByPoint(v.set(i&1?b.max[0]:b.min[0],i&2?b.max[1]:b.min[1],i&4?b.max[2]:b.min[2]).applyMatrix4(m));return q}
 fit(){const d=this.dir,m=new THREE.Matrix4().lookAt(d,new THREE.Vector3(),UP),V=m.clone().transpose(),a=this.box(this.near,V),b=this.box(this.far,V),z1=b.max.z+.5,z0=Math.min(a.min.z,b.min.z)-.5,mk=q=>{const P=new THREE.Matrix4().makeOrthographic(q.min.x,q.max.x,q.max.y,q.min.y,-z1,-z0,THREE.WebGPUCoordinateSystem);return P.multiply(V)};
  this.A=mk(a);this.B=mk(b);const F=frame,w=a.max.x-a.min.x,h=a.max.y-a.min.y,W=b.max.x-b.min.x,H=b.max.y-b.min.y;F.uMoonDir.value.copy(d);F.uMoonVP.value.copy(this.A);F.uMoonK.value.set(1/w,1/h,z1-z0);F.uSunF.value.set(w/W,h/H,(a.min.x-b.min.x)/W,(b.max.y-a.max.y)/H)}
 view(p,wide){const N=this.N;if(wide){p.setViewport(N,0,N/2,N/2,0,1);p.setScissorRect(N,0,N/2,N/2)}else{p.setViewport(0,0,N,N,0,1);p.setScissorRect(0,0,N,N)}}
 // after everything that moves has its place (Shadows.moving)
 draw(e){const g=this.g,S=this.w.shadows,N=this.N;this.eg??=g.d.createBindGroup({layout:S.e0,entries:[{binding:0,resource:{buffer:this.eb,size:96}}]});
  if(this.due){this.due=false;this.f.set(this.A.elements,0);this.f.set(this.B.elements,64);g.d.queue.writeBuffer(this.eb,0,this.f);const p=g.pass(e,'sun map',[],{depth:g.view(this.still)});p.setPipeline(S.p.stone);for(const k of [0,1]){p.setBindGroup(0,this.eg,[k*256]);this.view(p,k);S.full(p,[0,1])}p.end()}
  e.copyTextureToTexture({texture:this.still},{texture:this.live},[N*1.5,N]);const p=g.pass(e,'sun movers',[],{depth:g.view(this.live),load:true});p.setBindGroup(0,this.eg,[0]);this.view(p,0);
  for(const o of S.cast){let v=!o.m.userData.eaten;for(let m=o.m;m;m=m.parent)if(!m.visible){v=false;break}if(!v)continue;p.setPipeline(o.kind==='strip'?S.p.strip:S.p.many);p.setBindGroup(1,S.bind(o));p.setIndexBuffer(o.ib,'uint32');p.drawIndexed(o.count,o.copies||1)}p.end()}
}
