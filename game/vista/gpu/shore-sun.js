// The sun of the Lost Shore and its shadows. The way of drawing them is the red canyon court's (court-sun.js, read by wgsl/court-tap.wgsl): a fine map and a wide coarse one side by side, what stands still kept in a picture of its own.
// Two things are different here. The shore is two hundred metres long, so the fine map goes along with the hero, four metres at a time and by whole points, so that no edge trembles when it does. And what grows throws a moving shadow: it is drawn anew over the still picture every time (gpu/shore-plants.js: shade).
import * as THREE from 'three';import {frame} from './frame.js';import {Sun as Court} from './court-sun.js';
const UP=new THREE.Vector3(0,0,-1),LEAP=4;
/* can anything of him fall into the fine map? A ball round each (an animal's own, wider than its body: assets/shore/foes/body.js; a stiff thing's: casters.js), two metres wider still, looked at along the sun. Who has none, chains, cloth and the hero, is always drawn. What this leaves out would not have made one point of the map */
const _c=new THREE.Vector3();
const falls=(o,A)=>{if(o.kind==='many'||o.kind==='strip')return true;const b=o.kind==='own'?o.m.boundingSphere||o.m.geometry.boundingSphere:null,s=o.kind==='stiff'&&o.ball;if(!b&&!s)return true;const M=o.m.matrixWorld,e=A.elements,r=(b?b.radius:s[3])*M.getMaxScaleOnAxis()+2;if(b)_c.copy(b.center);else _c.set(s[0],s[1],s[2]);_c.applyMatrix4(M);
 return Math.abs(e[0]*_c.x+e[4]*_c.y+e[8]*_c.z+e[12])<1+r*Math.hypot(e[0],e[4],e[8])&&Math.abs(e[1]*_c.x+e[5]*_c.y+e[9]*_c.z+e[13])<1+r*Math.hypot(e[1],e[5],e[9])};
export class Sun extends Court{
 constructor(world){super(world);this.box0=this.near;this.at=[1e9,1e9,0]}
 // the hero is there
 follow(p){const x=Math.round(p.x/LEAP)*LEAP,z=Math.round(p.z/LEAP)*LEAP,/* up a stair as well (js/place-steps.js: climbs) */y=this.box0.climbs?Math.round(p.y/LEAP)*LEAP:0;if(x===this.at[0]&&z===this.at[1]&&y===this.at[2])return;this.at=[x,z,y];const b=this.box0;this.near={min:[b.min[0]+x,b.min[1]+y,b.min[2]+z],max:[b.max[0]+x,b.max[1]+y,b.max[2]+z]};this.due=true;this.fit()}
 fit(){const d=this.dir,m=new THREE.Matrix4().lookAt(d,new THREE.Vector3(),UP),V=m.clone().transpose(),a=this.box(this.near,V),b=this.box(this.far,V),z1=b.max.z+.5,z0=Math.min(a.min.z,b.min.z)-.5,w=a.max.x-a.min.x,h=a.max.y-a.min.y,N=this.N||4096;
  a.min.x=Math.round(a.min.x/w*N)*w/N;a.max.x=a.min.x+w;a.min.y=Math.round(a.min.y/h*N)*h/N;a.max.y=a.min.y+h;const mk=q=>{const P=new THREE.Matrix4().makeOrthographic(q.min.x,q.max.x,q.max.y,q.min.y,-z1,-z0,THREE.WebGPUCoordinateSystem);return P.multiply(V)};
  this.A=mk(a);this.B=mk(b);const F=frame,W=b.max.x-b.min.x,H=b.max.y-b.min.y;F.uMoonDir.value.copy(d);F.uMoonVP.value.copy(this.A);F.uMoonK.value.set(1/w,1/h,z1-z0);F.uSunF.value.set(w/W,h/H,(a.min.x-b.min.x)/W,(b.max.y-a.max.y)/H)}
 draw(e){const g=this.g,S=this.w.shadows,N=this.N,L=this.w.own.plants;this.eg??=g.d.createBindGroup({layout:S.e0,entries:[{binding:0,resource:{buffer:this.eb,size:96}}]});
  if(this.due){this.due=false;this.f.set(this.A.elements,0);this.f.set(this.B.elements,64);g.d.queue.writeBuffer(this.eb,0,this.f);const p=g.pass(e,'sun map',[],{depth:g.view(this.still)});p.setPipeline(S.p.stone);for(const k of [0,1]){p.setBindGroup(0,this.eg,[k*256]);this.view(p,k);S.full(p,[0,1])}if(L){this.view(p,1);L.shade(p,true,this.B)}p.end()}
  e.copyTextureToTexture({texture:this.still},{texture:this.live},[N*1.5,N]);const p=g.pass(e,'sun movers',[],{depth:g.view(this.live),load:true});this.view(p,0);L?.shade(p,false,this.A);p.setBindGroup(0,this.eg,[0]);
  for(const o of S.cast){let v=true;for(let m=o.m;m;m=m.parent)if(!m.visible){v=false;break}if(!v||!falls(o,this.A))continue;p.setPipeline(o.kind==='strip'?S.p.strip:S.p.many);p.setBindGroup(1,S.bind(o));p.setIndexBuffer(o.ib,'uint32');p.drawIndexed(o.count,o.copies||1)}p.end()}
}
