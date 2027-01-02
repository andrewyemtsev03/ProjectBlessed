// THE HERMIT'S WAVE (wgsl/hermit-wave.wgsl): one body of the sea's own water that lifts behind him, breaks and runs up the sand, and what the sand keeps of it. It lies over any place that has the hook `own.water` (gpu/pipeline.js): enter() hangs it behind the place's own water. Foam and small waves are the Lost Shore's pictures, the colours of the water its sea's.
//   lane {x,z,face,half,len}     tell(lane,p): he draws it up, p 0..1     runs(lane,u): its front is u metres along     after that it sinks, runs back and the sand dries by itself
//   What it asks of the place: world.ground(x,z), and place.depth(x,z) where it has water
import * as THREE from 'three';
const N=72,SIZE=24,cl=x=>x<0?0:x>1?1:x,h=THREE.DataUtils.toHalfFloat,FROM='assets/shore/';
export class Wave{
 constructor(w,assets){this.w=w;const g=this.g=w.g;this.f=new Float32Array(20);this.A=g.buf('the wave',this.f,GPUBufferUsage.UNIFORM);this.land=g.tex('under the wave',N,N,'rgba16float');this.px=new Uint16Array(N*N*4);this.t=0;this.k=0;this.on=false;this.load(assets)}
 async load(assets){const g=this.g,L=await Promise.all(['foam','swell'].map(n=>assets.tex(FROM+n+'.avif')));for(const t of L){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true}await g.load(['hermit-wave']);this.p=g.draw('the wave',['hermit-wave'],{targets:['rgba16float']});this.tex={tFoam:g.of(L[0]),tSwell:g.of(L[1])};await g.ready();this.ready=true}
 // the ground under the lane and the water that stands on it: once as it begins, and a strip of it again every picture, for the tide goes on
 map(all){const P=this.w.place,o=this.f,X=this.px,x0=o[12],z0=o[13],n=all?N:6;for(let q=0;q<n;q++){const j=all?q:this.row=((this.row||0)+1)%N;for(let i=0;i<N;i++){const x=x0+(i+.5)/N*SIZE,z=z0+(j+.5)/N*SIZE,y=P.ground?.(x,z)??this.w.ground(x,z)??0,d=P.depth?.(x,z)??0,a=(j*N+i)*4;X[a]=h(y);X[a+1]=h(y+d);X[a+2]=h(d>.02?1:0)}}this.g.d.queue.writeTexture({texture:this.land},X,{bytesPerRow:N*8},[N,N])}
 lane({x,z,face,half,len}){const o=this.f,s=Math.sin(face),c=Math.cos(face);o.set([x,z,s,c,half,len]);o[12]=x+s*len*.34-SIZE/2;o[13]=z+c*len*.34-SIZE/2;o[14]=1/SIZE}
 tell(q,p){const fresh=!this.on||this.state!=='tell';this.state='tell';this.on=true;this.age=0;this.front=-3;this.p_=p;this.k=1;this.lane(q);if(fresh||p<.95)this.map(fresh||(this.turn=(this.turn||0)+1)%6===0)}
 runs(q,u){if(!this.on)return;this.state='runs';this.p_=1;this.front=u;this.age=0;this.k=1}
 off(){if(this.state==='tell'){this.state='gone'}}
 clear(){this.on=false;this.state=''}
 step(dt,t){this.t=t;if(!this.on)return;if(this.state==='runs'&&(this.front>=this.f[5]-.05||this.last===this.front)){this.state='back'}this.last=this.state==='runs'?this.front:null;if(this.state==='back'){this.age+=dt;if(this.age>3.6)this.clear()}if(this.state==='gone'){this.k-=dt*1.6;if(this.k<=0)this.clear()}if(this.on)this.map(false)}
 draw(e,now){if(!this.on||!this.ready)return now;const g=this.g,p=this.w.pipe;if(this.iw!==p.iw||this.ih!==p.ih){this.out?.destroy();this.out=g.tex('the wave',this.iw=p.iw,this.ih=p.ih,'rgba16float',{draw:true})}const o=this.f;o[6]=this.p_;o[7]=this.front;o[8]=this.t;o[9]=this.age;o[10]=cl(this.k);o[11]=this.state==='runs'?1:this.state==='back'?2:0;g.d.queue.writeBuffer(this.A,0,o);
  const s=g.pass(e,'the wave',[this.out]);this.p.use(s,{A:this.A,tNow:now,tD:p.gD,tWho:p.g3,tLand:this.land,...this.tex});s.draw(3);s.end();return this.out}
}
export function enter(w,assets){const own=w.own;if(!own||!w.g)return null;const v=new Wave(w,assets),water=own.water,step=own.step;own.water=function(e,t,...r){const a=water?.call(this,e,t,...r)||null;return v.on&&v.ready?v.draw(e,a||t.lit):a};own.step=function(dt,t,...r){step?.call(this,dt,t,...r);v.step(dt,t)};return v}
