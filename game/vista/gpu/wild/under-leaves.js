/* THE COUNTRY'S LEAVES OVER AN OPENING, SEEN FROM BELOW: ferns, crowns and bushes are no meshes but lie all in one buffer on the card (gpu/wild/leaves.js), and below none of them is drawn. What of them stands on the ground that is shown below too (js/deep/opening.js) is copied here into a small buffer of its own, and as long as that is in the picture the same passes draw this one instead of the country's: the same fern in the same wind */
import {PAGE} from './leaves.js';
export class Fronds{
 constructor(g,P){this.g=g;this.P=P;this.n=0}
 // pages: which of the country's; keep(x,y,z): does what has its foot there stand on that ground
 async take(pages,keep){const {g,P}=this,d=g.d,size=PAGE*64,out=[];if(!pages.length)return this;const b=d.createBuffer({label:'leaves read back',size:pages.length*size,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST}),e=d.createCommandEncoder();pages.forEach((q,i)=>e.copyBufferToBuffer(P.I,q*size,b,i*size,size));d.queue.submit([e.finish()]);await b.mapAsync(GPUMapMode.READ);const F=new Float32Array(b.getMappedRange());
  for(let i=0;i<F.length;i+=16)if(F[i+6]>0&&keep(F[i],F[i+1],F[i+2]))out.push(...F.subarray(i,i+16));b.destroy();this.many=out.length/16;if(!out.length)return this;this.n=Math.ceil(out.length/16/PAGE)*PAGE;const A=new Float32Array(this.n*16);A.set(out);this.I=g.storage('leaves over an opening',A);return this}
 /* for so long these are all the leaves there are */with(f){if(!this.n)return;const P=this.P,{I,top,n}=P;P.I=this.I;P.top=P.n=this.n;try{f()}finally{P.I=I;P.top=top;P.n=n}}
 cull(e){this.with(()=>this.P.cull(e))}
}
