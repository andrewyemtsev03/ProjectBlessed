// What the Broken Wheels write on the ground and nobody else does: the way one of them is about to take (wgsl/wheel-mark.wgsl), in a pass of its own in the place's lays, over the lit ground and under everything that flies.
//  mark(q)   js/fight-wheel.js, lane(): the big one's. He alone says go (0, 1: he is coming); what another says who roams the same ground is torn into it as everywhere (ground-mark.wgsl)
//  ways(L)   js/fight-pack.js: the same for the small ones, one entry for each that has begun to dig: {id,x,z,face,R,half,p,go,rut,sun}
// Told every moment. What is not told any more goes out by itself in a quarter of a second: nothing stays on the ground
const DRY=/court|sundial|shore/;/* where what lies on the ground is sand; elsewhere it is snow */const N=3,OUT=.26,cl=x=>x<0?0:x>1?1:x;
// loaded only where they fight
export const ruts=async w=>{const g=w.g;await g.load(['carve','crust','wheel-mark']);w.fight.ways=g.draw('ways of the wheels',['wheel-mark'],{targets:['rgba16float'],blend:'over'})};
export const rolls=Base=>class extends Base{
 constructor(f,stage){super(f,stage);const w=this.world,g=w.g;this.way=Array.from({length:N},()=>({id:null,on:false,left:0}));this.wf=new Float32Array(N*12);this.wb=g.buf('ways of the wheels',this.wf,GPUBufferUsage.UNIFORM);w.lays.push(p=>{const W=w.fight;if(!this.any||!W.ways)return;W.ways.use(p,{M:this.wb,R:W.R,tGo:W.go,tD:w.pipe.gD,g0:w.pipe.g0,g1:w.pipe.g1});p.draw(3)})}
 clear(first){super.clear(first);for(const q of this.way||[]){q.id=null;q.on=false;q.left=0}}
 mark(q){const his=q?.go!==undefined;super.mark(his?null:q);this.ways(his?[{id:'big',x:q.x,z:q.z,face:q.face,R:q.R,half:q.half,p:q.p,go:q.go,rut:.13,sun:1-cl(this.world.clock?.dark||0)}]:[])}
 ways(L){for(const q of this.way)q.on=false;for(const n of L){let q=this.way.find(q=>q.id===n.id);if(!q){q=this.way.find(q=>!q.id);if(!q)continue;q.seed=Math.abs(n.x*3.7+n.z*5.3)%7}Object.assign(q,n);q.on=true;q.left=1}}
 move(e){super.move(e);const f=this.wf,dt=this.dt||0;let any=false;this.way.forEach((q,i)=>{if(q.id&&!q.on&&(q.left-=dt/OUT)<=0){q.id=null;q.left=0}if(!q.id){f[i*12+6]=0;return}any=true;f.set([q.x,q.z,q.face,q.R, q.half,q.p,cl(q.left)**1.5,q.go, q.rut,q.seed,q.sun,DRY.test(this.world.place.id)?1:0],i*12)});if(this.any=any)this.world.g.d.queue.writeBuffer(this.wb,0,f)}
};
