// The dark water of the crypt. Waves run in a square map of the floor (pool-stir, pool-step, pool-slope); the crypt is drawn once more upside down (pool-mirror, pool-mover, pool-flame); pool.wgsl puts the surface together.
//  drop(x,z,r,k)            something falls in: r how wide, k metres it presses the water down
//  drag(x,z,vx,vz,w,dt,k)   something is pulled through it, w metres to either side
//  ring({x,z,r,R,v,k})      a ring that runs from r to R at v metres a second, however fast (the fight's: they keep their own time, whatever water would do)
import {frame} from './frame.js';
export const FILES=['pool-at','pool-stir','pool-step','pool-slope','pool-mirror','pool-mover','pool-flame','pool-soft','pool'];
const N=1024,STEP=1/60,SPEED=.95,RINGS=16,PUSH=96,HF='rgba16float';
export class Pool{
 constructor(w,water){this.w=w;const g=this.g=w.g,R=17.2;this.side=2*R;this.o=-R;this.level=water.level;frame.uWater.value.set(water.level,water.window??1.6,water.chop??1,water.dark??1);this.H=[0,1].map(i=>g.tex('waves '+i,N,N,HF,{draw:true}));this.S=g.tex('steepness',N,N,HF);this.wet=g.tex('where water is',N,N,'r8unorm',{usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});
  this.f=new Float32Array(8+RINGS*8);const cs=SPEED*STEP/(this.side/N);this.f.set([-R,-R,this.side,water.level,cs*cs,.9935,1,0]);this.A=g.buf('pool',this.f,GPUBufferUsage.UNIFORM);this.p=new Float32Array(PUSH*8);this.B=g.storage('pushes',this.p);this.n=0;this.rings=[];this.acc=0;
  this.stir=g.draw('waves pushed',['pool-stir'],{targets:[HF],blend:'add'});this.step1=g.kernel('waves',['pool-step']);this.slope=g.kernel('steepness',['pool-slope']);this.soft=g.kernel('mirror soft',['pool-soft']);this.k=g.kernel('water',['pool']);const o={targets:[HF],depth:'depth32float'};
  this.kt=g.draw('mirrored stone',['pool-mirror'],{...o,vs:'vt'});this.kq=g.draw('mirrored window',['pool-mirror'],{...o,vs:'vq',fs:'fq'});this.km=g.draw('mirrored bodies',['pool-mover'],{...o,vs:'vm',fs:'fm'});this.kf=g.draw('mirrored flames',['pool-flame'],{...o,write:false,blend:'add'});}
 // where there is water: everywhere the floor lies under it, a little under the edge of the stone as well
 start(){const w=this.w,d=new Uint8Array(N*N),s=this.side/N,O=w.place.water.outline.map(p=>Math.hypot(...p)),R=Math.max(...O);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=this.o+(i+.5)*s,z=this.o+(j+.5)*s,h=w.ground(x,z);d[j*N+i]=h!==null&&h<this.level&&Math.hypot(x,z)<R+.2?255:0;}this.dry=d;this.g.d.queue.writeTexture({texture:this.wet},d,{bytesPerRow:N},[N,N]);}
 in(x,z){const i=Math.floor((x-this.o)/this.side*N),j=Math.floor((z-this.o)/this.side*N);return i>=0&&j>=0&&i<N&&j<N&&this.dry[j*N+i]>0}
 push(x,z,r,k,dx=0,dz=0){if(this.n>=PUSH)return;this.p.set([x,z,r,k,dx,dz,0,0],8*this.n++)}
 drop(x,z,r,k){this.push(x,z,Math.max(r,.05),-k)}
 drag(x,z,vx,vz,w,dt,k=1){const v=Math.hypot(vx,vz);if(v<.05)return;this.push(x+vx/v*w*.4,z+vz/v*w*.4,w,Math.min(v,6)*k*.0030*Math.min(dt*60,2),vx/v,vz/v)}
 ring(o){this.rings.push({r:.1,R:2,v:2,k:.3,...o,r0:o.r??.1});if(this.rings.length>RINGS)this.rings.shift();this.drop(o.x,o.z,Math.max(.09,Math.min(.5,(o.r??.1)*.55)),.022*Math.min(2,o.k??.3))}
 resize(w,h){const g=this.g;this.t?.forEach(t=>t.destroy());const hw=w+1>>1,hh=h+1>>1;this.M=5;const m=g.tex('mirrored',hw,hh,HF,{draw:true,mips:this.M});this.mv=[...Array(this.M)].map((_,i)=>m.createView({baseMipLevel:i,mipLevelCount:1}));this.z=g.tex('mirrored z',hw,hh,'depth32float',{usage:GPUTextureUsage.RENDER_ATTACHMENT});this.out=g.tex('watered',w,h,HF,{draw:true});this.mir=m;this.sz=[hw,hh];this.full=[w,h];this.t=[m,this.z,this.out];}
 waves(e,dt){const g=this.g,f=this.f;for(const r of this.rings)r.r+=r.v*dt;this.rings=this.rings.filter(r=>r.r<r.R);this.rings.forEach((r,i)=>{const u=(r.r-r.r0)/Math.max(r.R-r.r0,.01),a=Math.min(1,u*8+.15)*(1-u)**1.2;f.set([r.x,r.z,r.r,r.k*.50*a,.10+.10*Math.min(1,r.R/8)+.05*r.k,0,0,0],8+i*8)});f[7]=this.rings.length;
  this.acc=Math.min(this.acc+dt,STEP*3);let n=Math.floor(this.acc/STEP+1e-6);this.acc-=n*STEP;f[6]=this.acc/STEP;g.d.queue.writeBuffer(this.A,0,f);if(n&&this.n){g.d.queue.writeBuffer(this.B,0,this.p,0,this.n*8);const s=g.pass(e,'waves pushed',[this.H[0]]);this.stir.use(s,{A:this.A,B:this.B});s.draw(6,this.n);s.end();this.n=0;}
  while(n-->0){this.step1.run(e,{A:this.A,tH:this.H[0],tWet:this.wet,oH:this.H[1]},N/8,N/8);this.H.reverse();}this.slope.run(e,{A:this.A,tH:this.H[0],tWet:this.wet,oS:this.S},N/8,N/8);}
 // the crypt upside down. Only what the camera could see down there
 mirror(e,room,tD,prev){const g=this.g,w=this.w,S=w.shadows,L=2*this.level,B=this.bx??={min:{x:0,y:0,z:0},max:{x:0,y:0,z:0},isBox3:true};const s=g.pass(e,'mirrored',[this.mv[0]],{clear:true,color:[0,0,0,60],depth:g.view(this.z)}),res={...room,tD,tPrev:prev};this.kt.use(s,res);let a=0,n=0,tri=0;const go=()=>{if(n){s.draw(n*3,1,a*3);tri+=n;}n=0};
  for(const c of S.heaps){if(c.hi[1]<this.level||c.lo[1]>12.6)continue;B.min.x=c.lo[0];B.min.y=L-c.hi[1];B.min.z=c.lo[2];B.max.x=c.hi[0];B.max.y=L-c.lo[1];B.max.z=c.hi[2];if(!w.view.intersectsBox(B))continue;if(n&&a+n===c.first)n+=c.count;else{go();a=c.first;n=c.count;}}go();this.drawn=tri;this.kq.use(s,res);s.draw(6);
  for(const o of S.cast){if(o.kind==='strip')continue;let v=true;for(let m=o.m;m;m=m.parent)if(!m.visible){v=false;break;}if(!v)continue;const c=x=>typeof x==='function'?x():x;this.km.use(s,{...res,B:o.u,pos:c(o.pos),many:c(o.many)||(S.one??=g.storage('one',new Float32Array(16)))});s.setIndexBuffer(o.ib,'uint32');s.drawIndexed(o.count,o.copies||1);}
  const F=w.fires;if(F.list.length){this.kf.use(s,{S:F.fb});s.draw(6,F.list.length);}s.end();for(let i=1;i<this.M;i++)this.soft.run(e,{tNow:this.mv[i-1],oC:this.mv[i]},(this.sz[0]>>i)/8,(this.sz[1]>>i)/8);}
 draw(e,t,room,tD,prev){this.mirror(e,room,tD,prev);this.k.run(e,{A:this.A,tNow:t.lit,tD,tPool:this.S,tMir:this.mir,oC:this.out},this.full[0]/8,this.full[1]/8);return this.out}
}
