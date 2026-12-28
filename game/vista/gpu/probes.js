// The light in the room: a grid of points that look around with rays, a share of them each frame (wgsl/probes.wgsl). Every bounce of every lamp, the torch in the hand included.
import {frame} from './frame.js';
export class Probes{
 constructor(g,sh,b){this.g=g;this.sh=sh;const c=frame.uGridC.value,n=this.n=[0,1,2].map(i=>Math.ceil((b.max[i]-b.min[i])/c)+1);frame.uGridO.value.set(...b.min);frame.uGridN.value.set(...n,0);const d=n[2],o={dim:'3d',d};this.t=['r','g','b','d'].map(k=>g.tex('room '+k,n[0],n[1],'rgba16float',o));
  this.find=g.kernel('probes find',['probes-find']);this.look=g.kernel('probes',['probes']);this.write=g.kernel('probes write',['probes-write']);this.fall=g.kernel('snowfall',['snowfall']);this.P=g.buf('probes P',16,GPUBufferUsage.UNIFORM);this.at=0;}
 get res(){const [pR,pG,pB,pD]=this.t;return this.r??={nodes:this.sh.nodes,tris:this.sh.tris,pR,pG,pB,pD}}
 // which points are worth asking, once
 async start(baked){const g=this.g;let l;if(baked){l=[];for(let i=0;i<baked.pts.length;i+=3)l.push(baked.pts[i],baked.pts[i+1],baked.pts[i+2],i/3);}else l=await this.survey();
  // in a scattered order, so that a share of them lies everywhere
  const n=this.count=l.length/4,step=(k=>{while(gcd(k,n)!==1)k++;return k})(Math.max(1,Math.round(n*.618))),L=new Uint32Array(l.length);for(let i=0,j=0;i<n;i++,j=(j+step)%n)L.set(l.slice(j*4,j*4+4),i*4);this.list=g.storage('probes list',L);this.data=g.storage('probes sh',new Float32Array(n*16));}
 async survey(){const g=this.g,[X,Y,Z]=this.n,N=X*Y*Z,near=g.storage('near',new Float32Array(N*4),GPUBufferUsage.COPY_SRC),b=g.d.createBuffer({size:N*16,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST}),e=g.d.createCommandEncoder();
  const T=this.sh.info.light,w=Math.min(65535,Math.ceil(T/64));this.fall.run(e,this.res,w,Math.ceil(T/(65535*64)));this.find.run(e,{...this.res,near},X/4,Y/4,Z/4);e.copyBufferToBuffer(near,0,b,0,N*16);g.d.queue.submit([e.finish()]);await b.mapAsync(GPUMapMode.READ);const f=new Float32Array(b.getMappedRange()),l=[];
  for(let z=0,i=0;z<Z;z++)for(let y=0;y<Y;y++)for(let x=0;x<X;x++,i++)if(f[i*4]<1.25&&f[i*4]>.03&&f[i*4+1]<.22)l.push(x,y,z,l.length/4);b.destroy();near.destroy();return l}
 par(e,k){this.g.d.queue.writeBuffer(this.P,0,new Float32Array([this.at,this.count,k,0]))}
 // all of them, a few rounds, so that the first picture is already lit
 warm(rounds=4){const g=this.g;for(let i=0;i<rounds;i++){this.at=0;frame.uFrame.value=i*17+3;g.F.set('uFrame',frame.uFrame.value);g.F.flush();this.par(null,i?1/(i+1):1);const e=g.d.createCommandEncoder();this.run(e,this.count);g.d.queue.submit([e.finish()]);}}
 run(e,n){const [oR,oG,oB,oD]=this.t;this.look.run(e,{...this.res,list:this.list,P0:this.P,sh:this.data},Math.min(n,this.count));this.write.run(e,{list:this.list,P0:this.P,sh:this.data,oR,oG,oB,oD},this.count/64);}
 // haste: when the hour has jumped the light must follow at once (court.js): so many times the points a frame, and more of the new light
 step(e,n){if(this.haste>1){n=Math.min(Math.round(n*this.haste),this.count)}this.par(e,this.haste>1?.5:.2);this.run(e,n);this.at=(this.at+n)%this.count;}
}
const gcd=(a,b)=>b?gcd(b,a%b):a;
