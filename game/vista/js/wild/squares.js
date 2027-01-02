// The squares of ground round him, as in the grey world (js/grey/tiles.js: the same net, the same order), for the game's own renderer. Two to four workers make them, one more (ASIDE) answers all other questions, so that no square ever waits for those, a fixed number of meshes wears them in turn.
//  O         where the page's own nought lies in the plan (land.js): a mesh stands at its square's corner minus O, so that the card only ever gets small numbers
//  step      once in every picture; gives back how many are still on their way
//  within    what of the ground is shown inside a box, for the sun's maps (gpu/wild/sun.js). moved: counts on whenever something else is shown, so that they know when to draw anew
import * as THREE from 'three';
export const ASIDE=Math.min(4,Math.max(2,(globalThis.navigator?.hardwareConcurrency||4)-3));/* see ask1 */
export const NET={fine:160,split:1.15,deep:-4,keep:560,/* squares taken in with one picture */aFrame:1,ahead:2};
export class Squares{
 constructor(scene,r,J,H,half,O,fine=new Set()){Object.assign(this,{scene,r,half,O,fine});this.top=0;while(NET.fine*2**this.top<half*2)this.top++;this.all=new Map();this.inbox=[];this.free=[];this.n=0;this.tick=0;this.seen=new Set();this.next=1;this.by=new Map();this.moved=0;
  this.workers=Array.from({length:ASIDE+1}).map(()=>{const w=new Worker(new URL('./worker.js',import.meta.url),{type:'module'});w.busy=0;w.asked=[];w.on_=new Promise((ok,no)=>{w.onerror=e=>no(Error('the ground cannot be made: '+(e.message||'worker')));w.onmessage=({data:d})=>{if(d.on){this.index??=new THREE.BufferAttribute(d.index,1);ok()}else if(d.id!==undefined){w.busy--;this.inbox.push(d)}else w.asked.shift()(d)}});w.postMessage({J,H});return w})}
 // a question that has one answer; they come in the order they were asked
 ask1(i,m){const w=this.workers[i];return new Promise(ok=>{w.asked.push(ok);w.postMessage(m)})}
 async ready(){await Promise.all(this.workers.map(w=>w.on_));const {paint}=await this.ask1(ASIDE,{paint:[1024,4096]});await this.ask1(ASIDE,{kinds:{n:paint.n,A:paint.A,B:paint.B}});return paint}
 // which grid of corners is which never changes: one for all
 dress(material){this.material=material;const w=65,U=new Float32Array((w*w+4*w)*2);this.uv=new THREE.BufferAttribute(U,2)}
 node(l,i,j){const k=`${l},${i},${j}`;let n=this.all.get(k);if(!n){const s=NET.fine*2**l,o=-NET.fine*2**this.top/2;n={k,l,i,j,s,x:o+i*s,z:o+j*s,state:0,used:0};n.out=n.x>this.half||n.z>this.half||n.x+s<-this.half||n.z+s<-this.half;this.all.set(k,n)}return n}
 far(n){return Math.hypot(Math.max(n.x-this.px,0,this.px-n.x-n.s),Math.max(n.z-this.pz,0,this.pz-n.z-n.s))}
 kids(n){return n.four??=[0,1,2,3].map(q=>this.node(n.l-1,n.i*2+(q&1),n.j*2+(q>>1))).filter(c=>!c.out)}
 cut(n){return(n.l>0||n.l>NET.deep&&this.steps(n))&&this.far(n)<n.s*NET.split}
 // where the hill is cut into steps (terrace.js) the squares go on, down to 10 m
 steps(n){if(n.fine===undefined){const f=(x,z)=>this.fine.has(Math.floor(x/80)*65536+Math.floor(z/80));n.fine=n.l===0?[0,80].some(a=>[0,80].some(b=>f(n.x+a,n.z+b))):f(n.x,n.z)}return n.fine}
 whole(n){return n.state===2||this.cut(n)&&this.kids(n).every(c=>this.whole(c))}
 visit(n){n.used=this.tick;if(!n.state)this.lack.push(n);if(this.cut(n)){const K=this.kids(n),there=K.every(c=>this.whole(c));if(there||n.state!==2){for(const c of K)this.visit(c);return}/* the finer ones are on their way: till then the rough one stays */for(const c of K)this.ask(c)}if(n.state===2)this.show.add(n)}
 ask(n){n.used=this.tick;if(!n.state)this.lack.push(n);if(this.cut(n))for(const c of this.kids(n))this.ask(c)}
 step(x,z,all=false){this.px=x+this.O[0];this.pz=z+this.O[1];this.tick++;this.lack=[];this.show=new Set();for(let i=all?999:NET.aFrame;i>0&&this.inbox.length;i--)this.take(this.inbox.shift());this.visit(this.node(this.top,0,0));
  for(const n of this.seen)if(!this.show.has(n)){this.moved++;if(n.mesh)n.mesh.visible=false}for(const n of this.show)n.mesh.visible=true;this.seen=this.show;
  this.lack.sort((a,b)=>b.l-a.l||this.far(a)-this.far(b));for(const n of this.lack){let w=this.workers[0];for(let i=1;i<ASIDE;i++)if(this.workers[i].busy<w.busy)w=this.workers[i];if(w.busy>=NET.ahead)break;w.busy++;n.state=1;const id=this.next++;this.by.set(id,n);w.postMessage({id,x:n.x,z:n.z,size:n.s})}return this.lack.length+this.by.size}
 /* its corners go to the card the moment it is here, whether the eye sees it or not: the sun's maps read them as well, and nothing is left for the picture in which it comes into view */
 up(a,index){this.r._attributes.update(a,index?2:1)}
 take(d){const n=this.by.get(d.id);this.by.delete(d.id);const m=this.mesh(),G=m.geometry,p=G.attributes.position,q=G.attributes.normal;p.array.set(d.P);p.needsUpdate=true;q.array.set(d.Q);q.needsUpdate=true;if(d.I){const a=new THREE.BufferAttribute(d.I,1);G.setIndex(a);this.up(a,true)}else if(G.index!==this.index)G.setIndex(this.index);this.up(p);this.up(q);if(d.D||m.painted){const a=G.attributes.sod;d.D?a.array.set(d.D):a.array.fill(0);a.needsUpdate=true;this.up(a);m.painted=!!d.D}const s=G.boundingSphere;s.center.set(n.s/2,(d.lo+d.hi)/2,n.s/2);s.radius=Math.hypot(n.s*.708,(d.hi-d.lo)/2);this.stand(m,n);m.visible=false;n.lo=d.lo;n.hi=d.hi;n.mesh=m;n.state=2}
 stand(m,n){m.position.set(n.x-this.O[0],0,n.z-this.O[1]);m.updateMatrix();m.updateMatrixWorld(true)}
 // the page's nought has been set elsewhere
 rebase(){for(const n of this.all.values())if(n.mesh)this.stand(n.mesh,n)}
 // made anew: a place has been set in there (gpu/wild/patch.js)
 forget(x0,z0,x1,z1){for(const n of this.all.values())if(n.state===2&&n.x<x1&&n.z<z1&&n.x+n.s>x0&&n.z+n.s>z0){n.mesh.visible=false;this.free.push(n.mesh);n.mesh=null;n.state=0;this.seen.delete(n)}this.moved++}
 within(x0,z0,x1,z1,L=[]){L.length=0;for(const n of this.seen){const x=n.x-this.O[0],z=n.z-this.O[1];if(x<x1&&z<z1&&x+n.s>x0&&z+n.s>z0)L.push(n)}return L}
 mesh(){if(this.free.length)return this.free.pop();if(this.n>=NET.keep){let old=null;for(const n of this.all.values())if(n.state===2&&n.used<this.tick-2&&(!old||n.used<old.used))old=n;if(old){const m=old.mesh;old.mesh=null;old.state=0;return m}}
  this.n++;const g=new THREE.BufferGeometry(),v=65*65+4*65;g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(v*3),3));g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(v*4),4,true));g.setAttribute('uv',this.uv);g.setAttribute('sod',new THREE.BufferAttribute(new Uint8Array(v*4),4,true));g.setIndex(this.index);g.boundingSphere=new THREE.Sphere();const m=new THREE.Mesh(g,this.material);m.matrixAutoUpdate=false;/* world.step goes through the whole scene for every picture: these never move */m.updateMatrixWorld=function(f){if(f)THREE.Object3D.prototype.updateMatrixWorld.call(this,f)};m.name='ground';this.scene.add(m);return m}
}
