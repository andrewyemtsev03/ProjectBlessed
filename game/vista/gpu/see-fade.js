// The soft edge of whatever opens round the hero, in every place: walls of a place (court-open.js), posts and pillars, and the body of an enemy (js/fight-look.js says when).
// material.js cuts them grain by grain, so that both the thing and what lies behind it stand in the picture; wgsl/see-join.wgsl tells them apart after the light and lays one over the other as if the thing thinned out there. No grain is left to be seen, and no light of its own is added.
// It runs only while something is open.
import {frame} from './frame.js';import {map} from './see-mark.js';
export const FILES=['see','see-join','see-depth','see-him'];
export class Fade{
 constructor(g){this.g=g;this.mend=g.kernel('air, something open',['see-join']);/* the same where a great beast stands: it opens wider round him, and over the marks on the ground */this.vast=g.kernel('air, something open',['see-join'],'main',{BIG:1});this.tidy=g.draw('distance, something open',['see-depth'],{targets:[],depth:'depth32float',compare:'always'});this.he=[12,16].map(arrayStride=>g.draw('he alone',['see-him'],{buffers:[{arrayStride,attributes:[{shaderLocation:0,offset:0,format:'float32x3'}]}],depth:'depth32float'}));this.M=new WeakMap()}
 // THE ONE RULE for every body that comes between the eye and the hero: it opens over his whole shape, body, arms and cloak, never over a part of it, and a soft round of it about him is thinner. This draws that shape; what he holds is not in it. Nothing is drawn while nobody may open
 him(e,s,to){const on=s&&(frame.uSee.value.y>.004||this.arm>.004);this.arm=frame.tArm.value;if(!on&&!this.was)return;this.was=on;const g=this.g,p=g.pass(e,'he alone',[],{depth:g.view(to)});if(on){s.root.updateMatrixWorld();s.root.traverseVisible(m=>{if(!m.isMesh||!m.userData.own||!m.geometry.index)return;const P=m.geometry.attributes.position,I=m.geometry.index,v=g.b.get(P).buffer,i=g.b.get(I).buffer;if(!v||!i)return;const k=this.he[v.size>=P.count*16?1:0];if(!k.p)return;let b=this.M.get(m);if(!b)this.M.set(m,b=g.buf('he alone',64,GPUBufferUsage.UNIFORM));g.d.queue.writeBuffer(b,0,new Float32Array(m.matrixWorld.elements));k.use(p,{M:b});p.setVertexBuffer(0,v);p.setIndexBuffer(i,I.array instanceof Uint32Array?'uint32':'uint16');p.drawIndexed(I.count)})}p.end()}
 // the pass that lays the air over the picture (pipeline.js), while something is open
 get join(){const s=frame.uSee.value,d=frame.uSeeD.value,a=frame.tArm.value,b=this.big=frame.tGreat.value>0;frame.tArm.value=frame.tGreat.value=0;return a>.004||s.x>.004||s.y>.004||d.z>0||d.w>0||b&&frame.uOver.value.w>.004?b?this.vast:this.mend:null}
 // the clear distances the mend writes, as large as the picture
 get over(){return map}
 get far(){const g=this.g,r=frame.uRes.value,t=this.z;if(t?.width!==r.x||t.height!==r.y){t?.destroy();this.z=g.tex('distance, something open',r.x,r.y,'r32float')}return this.z}
 // after the temporal pass: what is drawn from now on asks clear distances
 settle(e,pipe){const g=this.g,s=g.pass(e,'distance, something open',[],{depth:g.view(pipe.gD),load:true});this.tidy.use(s,{tC:this.far});s.draw(6,this.big?3:2);s.end()}
}
