/* THE LIGHT THAT COMES BACK FROM THE GROUND, without an end. gpu/probes.js hangs a grid of points in a room that stands still; here the grid is a window of 43 x 14 x 43 m that goes along with him, in steps of four cells (4.8 m), and what the rays run through is a light copy of the ground round him (js/wild/worker.js, light) together with that of every place built by hand near by.
   Nothing waits for it and nothing jumps:
    - the copy is made aside, its tree too (gpu/bvh.js), and goes to the card in one go when it is done
    - which points of the next window lie near a surface the card finds out itself (wgsl/probes-find.wgsl) and says it some pictures later; until then the old window goes on
    - a point that lies in both windows keeps what it knows, for it has its number by its place in the land and not by its place in the window. New ones look around four times before anybody sees them
   Beyond the window everything has the sky and the sunlit ground round about (wgsl/wild-thru.wgsl: aglow), and over the last two metres one runs into the other */
import {frame} from '../frame.js';import {Probes} from '../probes.js';import {heaps} from '../stone.js';
const HOP=4,CAP=13000,TRIS=160000;
export const WINDOW={min:[0,0,0],max:[41.9,13.1,41.9]};/* 36 x 12 x 36 points */
const gcd=(a,b)=>b?gcd(b,a%b):a;
export class Window extends Probes{
 // ask: (x,z) => the light copy of the ground there. sets: places built by hand
 constructor(g,sh,ask){super(g,sh,WINDOW);Object.assign(this,{ask,sets:[],dress:null,busy:false,got:null,ids:new Map(),idle:[],made:0,lightAt:null,lights:0,wake:false});this.clear=g.kernel('probes clear',['wild-clear'])}
 // the tree of boxes is built by a worker that stays
 tree(l){const w=this.tw??=new Worker(new URL('../bvh.js',import.meta.url));return new Promise((ok,no)=>{w.onerror=e=>no(Error('bvh: '+e.message));w.onmessage=e=>ok(e.data);w.postMessage(l,[l.tri.buffer,l.col.buffer])})}
 /* the light copy round (x,z), a place's own pieces with it */
 async copy(x,z){this.lights++;const l=await this.ask(x,z);let {tri,col,n}=l;const more=[...[...this.sets,...(this.dress?.sets||[])].filter(s=>s.copy&&Math.hypot(s.at[0]-x,s.at[2]-z)<150),/* a place in pieces gives those round him (town.js) */...this.sets.flatMap(s=>s.copies?.(x,z)||[])];if(more.length){const m=more.reduce((a,s)=>a+s.copy.n,n),T=new Float32Array(m*9),C=new Uint32Array(m);T.set(tri);C.set(col);let o=n;for(const s of more){const t=s.copy.tri;for(let i=0;i<s.copy.n*9;i+=3){T[o*9+i]=t[i]+s.at[0];T[o*9+i+1]=t[i+1]+s.at[1];T[o*9+i+2]=t[i+2]+s.at[2]}C.set(s.copy.col,o);o+=s.copy.n}tri=T;col=C;n=m}
  if(n>TRIS)throw Error('the light copy is too large: '+n+' triangles');const b=await this.tree({tri,col,n});this.here={b,n,at:[x,z]};this.lights--}
 lay(){const {b,n,at}=this.here,S=this.sh,q=this.g.d.queue;this.here=null;q.writeBuffer(S.nodes,0,b.nodes);q.writeBuffer(S.tris,0,b.tris);S.info.light=n;S.heaps=heaps(b.nodes,b.nodes.length/8);S.hb=S.hc=null;this.lightAt=at;this.wake=true;this.hold=false}
 // a place for everything, large enough for good: who is bound to a buffer stays bound to it
 room(){const g=this.g,S=this.sh;S.nodes=g.buf('ray boxes',TRIS*2*32,GPUBufferUsage.STORAGE);S.tris=g.buf('ray triangles',TRIS*48,GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC);this.r=null;this.list=g.buf('probes list',CAP*16,GPUBufferUsage.STORAGE);this.data=g.buf('probes sh',CAP*64,GPUBufferUsage.STORAGE);this.near_=g.buf('near',this.n[0]*this.n[1]*this.n[2]*16,GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC)}
 // where the window should stand for him, in cells
 want(p,y){const c=frame.uGridC.value,f=(v,n,s)=>Math.round((v/c-n/2)/s)*s;return[f(p.x,this.n[0]-1,HOP),Math.round((y/c-3.6)/2)*2,f(p.z,this.n[2]-1,HOP)]}
 async start(){this.room();const p=this.who(),y=p.y;await this.copy(p.x,p.z);this.lay();this.busy=true;await this.survey(this.want(p,y));this.take()}
 set(o){const c=frame.uGridC.value;frame.uGridO.value.set(o[0]*c,o[1]*c,o[2]*c)}
 // which points of that window are worth asking. The card answers some pictures later
 async survey(o){const g=this.g,[X,Y,Z]=this.n,N=X*Y*Z,was=frame.uGridO.value.clone(),b=g.d.createBuffer({size:N*16,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST}),e=g.d.createCommandEncoder();this.set(o);g.F.set('uGridO',frame.uGridO.value);g.F.flush();this.find.run(e,{...this.res,near:this.near_},X/4,Y/4,Z/4);e.copyBufferToBuffer(this.near_,0,b,0,N*16);g.d.queue.submit([e.finish()]);frame.uGridO.value.copy(was);g.F.set('uGridO',was);g.F.flush();
  await b.mapAsync(GPUMapMode.READ);const f=new Float32Array(b.getMappedRange()),l=[];/* leaves are no stone, and among them no point would be asked: the crowns would be black where the sun does not come. So the points in and round each crown are asked as well */const leaf=new Uint8Array(N),c=frame.uGridC.value;for(const [lx,ly,lz,lr] of this.dress?.leafy||[]){const a=[lx/c-o[0],ly/c-o[1],lz/c-o[2]],r=lr/c+.9;if(a[0]<-r||a[1]<-r||a[2]<-r||a[0]>X+r||a[1]>Y+r||a[2]>Z+r)continue;for(let z=Math.max(0,Math.ceil(a[2]-r));z<=Math.min(Z-1,a[2]+r);z++)for(let y=Math.max(0,Math.ceil(a[1]-r));y<=Math.min(Y-1,a[1]+r);y++)for(let x=Math.max(0,Math.ceil(a[0]-r));x<=Math.min(X-1,a[0]+r);x++)if((x-a[0])**2+(y-a[1])**2+(z-a[2])**2<r*r)leaf[(z*Y+y)*X+x]=1}
  for(let z=0,i=0;z<Z;z++)for(let y=0;y<Y;y++)for(let x=0;x<X;x++,i++)if((f[i*4]<1.25||leaf[i])&&f[i*4]>.03&&f[i*4+1]<.22)l.push(x,y,z);b.destroy();this.got={o,l}}
 // the next window is known: from this picture on it is the one
 take(){const {o,l}=this.got,g=this.g,ids=new Map(),fresh=[],old=[];this.got=null;this.busy=false;for(let i=0;i<l.length;i+=3){const k=`${o[0]+l[i]},${o[1]+l[i+1]},${o[2]+l[i+2]}`,id=this.ids.get(k);if(id!==undefined&&!this.stale){ids.set(k,id);old.push(l[i],l[i+1],l[i+2],id)}else fresh.push([l[i],l[i+1],l[i+2],k])}
  this.stale=false;const kept=new Set(ids.values());this.idle=[];for(let i=this.made-1;i>=0;i--)if(!kept.has(i))this.idle.push(i);const A=[];for(const [x,y,z,k] of fresh){const id=this.idle.length?this.idle.pop():this.made<CAP?this.made++:-1;if(id<0)break;ids.set(k,id);A.push(x,y,z,id)}this.ids=ids;
  /* the new ones first, so that they can be asked by themselves; the others in a scattered order */const m=old.length/4,step=(k=>{while(m&&gcd(k,m)!==1)k++;return k})(Math.max(1,Math.round(m*.618)));for(let i=0,j=0;i<m;i++,j=(j+step)%m)A.push(old[j*4],old[j*4+1],old[j*4+2],old[j*4+3]);const n=A.length/4,L=n-m;this.count=n;this.set(o);this.stand=o;g.d.queue.writeBuffer(this.list,0,new Uint32Array(A));g.F.set('uGridO',frame.uGridO.value);
  const keep=frame.uFrame.value;for(let i=0;i<4;i++){this.at=0;g.F.set('uFrame',i*17+3);g.F.flush();this.par(null,1/(i+1));const e=g.d.createCommandEncoder();if(!i)this.clear.run(e,this.out(),this.n[0]/4,this.n[1]/4,this.n[2]/4);if(L)this.look.run(e,{...this.res,list:this.list,P0:this.P,sh:this.data},L);if(n)this.write.run(e,{list:this.list,P0:this.P,sh:this.data,...this.out()},n/64);g.d.queue.submit([e.finish()])}g.F.set('uFrame',keep);g.F.flush();this.at=L%Math.max(1,n)}
 out(){const [oR,oG,oB,oD]=this.t;return{oR,oG,oB,oD}}
 // once in every picture, before anything is drawn
 go(p,y){if(this.here)this.lay();if(this.got)this.take();if(this.lightAt&&!this.lights&&(Math.hypot(p.x-this.lightAt[0],p.z-this.lightAt[1])>24||this.again)){this.again=false;this.copy(p.x,p.z).catch(e=>{this.lights--;console.error(e)})}
  const o=this.want(p,y);if(!this.busy&&!this.hold&&this.stand&&(this.wake||o.some((v,i)=>v!==this.stand[i]))){this.busy=true;this.wake=false;this.survey(o)}}
 // no point worth asking, as for a moment after a great leap: then there is nothing to run
 step(e,n){if(this.count)super.step(e,n)}
 // somebody has been set far away: everything is asked anew
 jump(){this.stale=this.hold=true;this.lightAt=[1e9,1e9]}
}
