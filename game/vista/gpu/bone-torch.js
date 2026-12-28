// Giant's Bone only. The caller owns the lamp and the choice of which torch to draw.
// const fire = await BoneTorch.make(world, arm.flame)   // once, during loading
// fire.step(dt, arm.mesh.matrixWorld, weaponSize)       // after posing, seconds, 0..1
// During arm growth before the weapon changes, pass the small torch's matrix,
// size 0 and wearing=true. Otherwise size 0 restores the inactive state.
// fire.clear() on removal or a cut, fire.dispose() when leaving the world.
import {Vector3} from 'three';

const slices=10, samples=64, tick=1/60, grid=48;
const v=()=>new Vector3();

export class BoneTorch {
 static async make(world,flame){
  const g=world.g, files=['bone-coal','bone-heat','bone-torch','bone-sparks'];
  await g.load(files.filter(n=>!g.files[n]));
  const heat=g.kernel('giant torch path',['bone-heat']);
  const body=g.draw('giant torch',['bone-torch'],{targets:['rgba16float'],blend:'over',cull:'front'});
  const sparks=g.draw('giant cinders',['bone-sparks'],{targets:['rgba16float'],blend:'add'});
  await g.ready();
  return new BoneTorch(world,flame,heat,body,sparks);
 }
 constructor(world,flame,heat,body,sparks){
  this.world=world;
  const {small,radius,height}=flame.userData;
  this.small=v().fromArray(small);this.large=flame.position.clone();
  this.radius=radius;this.height=height;
  this.center=v();this.source=v();this.previous=v();this.axis=v();
  this.low=v();this.high=v();this.a=v();this.b=v();this.point=v();this.plume=v();
  const g=world.g;
  // Two ends of the coal, ten samples of its wake, then a second of spark origins.
  this.data=new Float32Array(4*(3+2+slices+samples));
  this.track=this.data.subarray(4*(3+2+slices));
  const A=this.params=g.buf('giant torch',this.data.byteLength,GPUBufferUsage.UNIFORM);
  const volume=this.volume=g.tex('giant heat',grid,grid,'rgba16float',{dim:'3d',d:grid});
  this.compute=e=>{if(this.active)heat.run(e,{A,volume},grid/4,grid/4,grid/4)};
  this.draw=(pass,tD)=>{
   if(!this.active)return;
   body.use(pass,{A,volume,tD});pass.draw(36);
   sparks.use(pass,{A,tD});pass.draw(6,144);
  };
  world.early.push(this.compute);world.shine.push(this.draw);
  this.clear();
 }
 clear(){this.active=false;this.age=this.acc=0}
 dispose(){
  this.clear();
  for(const [list,f] of [[this.world.early,this.compute],[this.world.shine,this.draw]]){
   const i=list.indexOf(f);if(i>=0)list.splice(i,1);
  }
  this.params.destroy();this.volume.destroy();
 }
 // Resample at fixed times, including between frames. Entry zero is the exact
 // current pose, entry one is the last tick (acc seconds ago).
 record(dt,r){
  const {track,previous,source}=this;
  if(!this.active||dt>.15||source.distanceTo(previous)>Math.max(3,dt*95)){
   this.clear();
   for(let i=4;i<track.length;i+=4){source.toArray(track,i);track[i+3]=r}
  }else{
   this.acc+=dt;
   while(this.acc>=tick){
    this.acc-=tick;
    track.copyWithin(8,4);
    const f=1-this.acc/dt;
    this.point.lerpVectors(previous,source,f).toArray(track,4);
    track[7]=track[3]+(r-track[3])*f;
   }
   this.age+=dt;
  }
  source.toArray(track);track[3]=r;previous.copy(source);this.active=true;
 }
 knot(i,p,r){
  const j=12+4*i;
  p.toArray(this.data,j);this.data[j+3]=r;
  // Bound the entire swept radius, including the cooler outside of the gas.
  const pad=r*1.65;
  this.low.min(this.point.copy(p).addScalar(-pad));
  this.high.max(this.point.copy(p).addScalar(pad));
 }
 step(dt,matrix,size,wearing=size>0){
  if(!wearing){this.clear();return}
  const k=Math.min(size,1),s=k*k*(3-2*k),scale=matrix.getMaxScaleOnAxis();
  const r=(.076+(this.radius-.076)*s)*scale,half=(.06+(this.height*.5-.06)*s)*scale;
  const {center,source,axis,low,high,track,data,world}=this;
  center.lerpVectors(this.small,this.large,s).applyMatrix4(matrix);
  axis.set(0,1,0).transformDirection(matrix);
  source.copy(center).addScaledVector(axis,half*.53);
  this.record(dt,r);
  low.setScalar(Infinity);high.setScalar(-Infinity);
  this.knot(0,this.a.copy(center).addScaledVector(axis,-half*.52),r);
  this.knot(1,source,1.16*r);
  const W=world.wind,wind=W.speed(center.x,center.z)*.40;
  const wx=W.x*wind,wz=W.z*wind;
  data.set([wx,this.age,wz,this.acc],8);
  // Pull in the wake as he shrinks so there is no long tongue left to pop off
  // when the ordinary torch takes over again.
  const lifetime=.30+.19*s,reach=.52+3.33*s;
  // Spend the cooling time faster when stretched. A reversal follows the arc
  // through the old poses, even if both ends of the arc coincide.
  let q=0,next=1,time=0;
  const {a,b}=this;
  a.copy(source);
  for(let i=1;next<=slices&&i<samples;i++){
   b.fromArray(track,i*4);
   const t=this.acc+(i-1)*tick;
   const end=q+(t-time)/lifetime+a.distanceTo(b)/reach;
   while(next<=slices&&next/slices<=end){
    const u=next/slices,f=(u-q)/Math.max(end-q,1e-8),age=time+(t-time)*f;
    const radius=track[4*i-1]+(track[4*i+3]-track[4*i-1])*f;
    const rise=age*(1.95+6.8*radius)*(1+.38*age),drift=age*(.22+1.6*age);
    const p=this.plume.lerpVectors(a,b,f);
    p.x+=wx*drift;p.y+=rise;p.z+=wz*drift;
    this.knot(1+next,p,radius*(1.16+.54*Math.sin(u*Math.PI)-.67*u));
    next++;
   }
   q=end;time=t;a.copy(b);
  }
  low.toArray(data);data[3]=r;
  high.sub(low).toArray(data,4);data[7]=s;
  world.g.d.queue.writeBuffer(this.params,0,data);
 }
}
