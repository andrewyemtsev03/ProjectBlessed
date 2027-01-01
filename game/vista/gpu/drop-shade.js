// THE SHADOW OF WHAT COMES DOWN FROM ABOVE: a dark, soft-edged place on the ground that grows and hardens while something falls toward it (the Bough apes: out of a tree, or their stone). It darkens the lit ground and nothing else: no colour, no light of its own, no line (wgsl/drop-shade.wgsl). A pass of its own in the place's lays.
//   const s=await new DropShade(world).load()     s.show([{x,y,z,r,k}..])  once a picture, at most four: where, metres across from the middle, how dark 0..1
const MOST=4;
export class DropShade{
 constructor(w){this.w=w;this.f=new Float32Array(MOST*8);this.n=0;this.b=w.g.buf('what falls',this.f,GPUBufferUsage.UNIFORM)}
 async load(){const w=this.w,g=w.g;await g.load(['carve','drop-shade']);const d=g.draw('the shade of what falls',['drop-shade'],{targets:['rgba16float'],blend:'over'});w.lays.push(p=>{const W=w.fight;if(!this.n||!W?.go)return;d.use(p,{K:this.b,R:W.R,tGo:W.go,tD:w.pipe.gD,g1:w.pipe.g1});p.draw(3)});return this}
 show(L){if(!L.length&&!this.n)return;this.n=Math.min(MOST,L.length);this.f.fill(0);for(let i=0;i<this.n;i++){const q=L[i];this.f.set([q.x,q.y,q.z,q.r,q.k,q.soft??.5,0,0],i*8)}this.w.g.d.queue.writeBuffer(this.b,0,this.f)}
}
