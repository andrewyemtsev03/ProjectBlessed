// IS THE SUN ON IT? For animals whose skin takes the light of the sky in the shade (assets/shore/foes/body.js: SKY; js/roam-flyer.js: shades). The card looks it up in the sun's own shadow picture, a few numbers now and then, and they are read back a picture or two later: exact in every place, whatever throws the shadow.
//   const s=await Shade.make(g)      s.ask([[x,y,z,r],..]) : a promise of how much of the sun is there, 0..1 each, or null while the last question is still on its way
export class Shade{
 static async make(g){await g.load(['flyer-shade']);const s=new Shade(g);await g.ready();return s}
 constructor(g){this.g=g;this.k=g.kernel('sun on the flyers',['flyer-shade']);this.f=new Float32Array(MOST*4);this.P=g.storage('flyers',this.f);this.S=g.storage('sun on the flyers',new Float32Array(MOST),GPUBufferUsage.COPY_SRC);this.B=g.d.createBuffer({size:MOST*4,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST})}
 ask(L){if(this.busy||!L.length||!this.g.shared)return null;this.busy=true;const {g,f}=this,n=Math.min(L.length,MOST);f.fill(0);for(let i=0;i<n;i++)f.set(L[i],i*4);g.d.queue.writeBuffer(this.P,0,f);const e=g.d.createCommandEncoder();this.k.run(e,{P:this.P,oS:this.S},1);e.copyBufferToBuffer(this.S,0,this.B,0,MOST*4);g.d.queue.submit([e.finish()]);
  return this.B.mapAsync(GPUMapMode.READ).then(()=>{const a=[...new Float32Array(this.B.getMappedRange()).slice(0,n)];this.B.unmap();this.busy=false;return a})}
}
const MOST=32;
