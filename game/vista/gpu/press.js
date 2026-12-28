// Pictures lie packed on the graphics card: BC7, a quarter of the room, and faster to read. The files stay as they are (webp, avif, jpg, small to load); the card packs each picture itself the moment it arrives (wgsl/press.wgsl), with all its smaller sizes.
// stock.js sends every picture of every place, character and weapon through here, so a new place has nothing to do for it. What the shaders get is the same three.Texture as before.
// It is made of blocks of four by four points: a picture of 2731 rows becomes one of 2732. Left as they are: data that is no picture, and everything on a card that does not know BC7 (then nothing here does anything). ?press=0 turns it off, to compare.
const base=new URL('./wgsl/',import.meta.url);
export class Press{
 // device: the card. parts: how much trouble it takes with blocks of two colours, 0 to 4
 constructor(device,{parts=2}={}){this.d=device;this.parts=parts;this.on=device.features.has('texture-compression-bc');this.pipes=null;this.was=0;this.is=0;this.count=0;this.ready=this.on?this.make():Promise.resolve()}
 async make(){const d=this.d;try{const r=await fetch(new URL('press.wgsl',base));if(!r.ok)throw Error('shader file missing: press');const module=d.createShaderModule({label:'press',code:await r.text()}),V=GPUShaderStage.COMPUTE,l=this.l=d.createBindGroupLayout({entries:[{binding:0,visibility:V,texture:{sampleType:'float'}},{binding:1,visibility:V,buffer:{type:'storage'}},{binding:2,visibility:V,buffer:{type:'uniform',hasDynamicOffset:true}},{binding:3,visibility:V,sampler:{}}]}),layout=(this.s=d.createSampler({magFilter:'linear',minFilter:'linear'}),d.createPipelineLayout({bindGroupLayouts:[l]}));
   this.pipes=await Promise.all([0,1].map(SRGB=>d.createComputePipelineAsync({label:'press',layout,compute:{module,entryPoint:'main',constants:{SRGB,PARTS:this.parts}}})))}catch(e){console.error(e);this.on=false}}
 fits(t){return this.on&&this.pipes&&t instanceof GPUTexture&&/^rgba8unorm(-srgb)?$/.test(t.format)&&t.dimension==='2d'&&t.depthOrArrayLayers===1&&t.width*t.height>=4096}
 // the same picture, packed. The old one is given back to the card
 pack(t){if(!this.fits(t))return t;const d=this.d,n=t.mipLevelCount,W=Math.ceil(t.width/4)*4,H=Math.ceil(t.height/4)*4,srgb=t.format.endsWith('-srgb'),S=[],J=[];let blocks=0,plain=0;
  // in slices of at most a million points, each handed over by itself: a slow card is never busy with one for so long that the system takes it for dead
  for(let i=0;i<n;i++){const w=Math.max(1,W>>i),h=Math.max(1,H>>i),x=Math.ceil(w/4),y=Math.ceil(h/4),row=Math.ceil(x/16)*16,X=Math.ceil(x/8),Y=Math.ceil(y/8),k=Math.max(1,Math.floor(1024/X));S.push({x,y,row,first:blocks});for(let q=0;q<Y;q+=k)J.push({i,X,Y:Math.min(k,Y-q),u:[Math.max(1,t.width>>i),Math.max(1,t.height>>i),row,blocks,q*8,0,w,h]});blocks+=row*y;plain+=w*h*4}
  const u=new Uint32Array(64*J.length);J.forEach((j,i)=>u.set(j.u,64*i));if(!(this.U?.size>=u.byteLength)){this.U?.destroy();this.U=d.createBuffer({label:'press sizes',size:u.byteLength,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST})}
  if(!(this.B?.size>=blocks*16)){this.B?.destroy();this.B=d.createBuffer({label:'press out',size:blocks*16,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC})}d.queue.writeBuffer(this.U,0,u);
  const o=d.createTexture({label:t.label,size:[W,H],mipLevelCount:n,format:'bc7-rgba-unorm'+(srgb?'-srgb':''),usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST|GPUTextureUsage.COPY_SRC}),
   G=S.map((_,i)=>d.createBindGroup({layout:this.l,entries:[{binding:0,resource:t.createView({baseMipLevel:i,mipLevelCount:1})},{binding:1,resource:{buffer:this.B}},{binding:2,resource:{buffer:this.U,size:32}},{binding:3,resource:this.s}]}));let e=d.createCommandEncoder({label:'press'}),done=0;
  J.forEach((j,i)=>{const p=e.beginComputePass({label:'press'});p.setPipeline(this.pipes[+srgb]);p.setBindGroup(0,G[j.i],[256*i]);p.dispatchWorkgroups(j.X,j.Y);p.end();if((done+=j.X*j.Y)>=1024){d.queue.submit([e.finish()]);e=d.createCommandEncoder({label:'press'});done=0}});
  S.forEach((s,i)=>e.copyBufferToTexture({buffer:this.B,offset:s.first*16,bytesPerRow:s.row*16,rowsPerImage:s.y},{texture:o,mipLevel:i},[s.x*4,s.y*4]));d.queue.submit([e.finish()]);t.destroy();this.was+=plain;this.is+=S.reduce((q,s)=>q+s.x*s.y*16,0);this.count++;return o}
 // everything is loaded: the room it worked in is given back
 rest(){this.B?.destroy();this.U?.destroy();this.B=this.U=null}
}
