// The sculpt as Tripo gave it (source/beast.glb), made plain, stood in the game's frame: metres, Y up, looking along +Z, its left is +X, feet on the ground, 7 m from nose to rump.
//   HERO_MODULES=<folder with node_modules> node 1_shape.mjs source/beast.glb W      ->  W/high_p,uv,i.bin (all of it), W/color,orm,normal.png
import '../hero/modules.mjs';import fs from 'node:fs';const {NodeIO}=await import('@gltf-transform/core'),{ALL_EXTENSIONS}=await import('@gltf-transform/extensions'),{MeshoptDecoder}=await import('meshoptimizer'),{dequantize}=await import('@gltf-transform/functions'),{default:sharp}=await import('sharp');await MeshoptDecoder.ready;
const [,,f,W]=process.argv,io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder}),d=await io.read(f);await d.transform(dequantize());fs.mkdirSync(W,{recursive:true});
const p=d.getRoot().listMeshes()[0].listPrimitives()[0],P=new Float32Array(p.getAttribute('POSITION').getArray()),U=new Float32Array(p.getAttribute('TEXCOORD_0').getArray()),I=new Uint32Array(p.getIndices().getArray()),n=P.length/3;
const SCALE=8.285;let low=1e9;for(let i=0;i<n;i++)low=Math.min(low,P[i*3+1]);for(let i=0;i<n;i++){const [x,y,z]=[P[i*3],P[i*3+1],P[i*3+2]];P[i*3]=-z*SCALE;P[i*3+1]=(y-low)*SCALE;P[i*3+2]=x*SCALE}
const w=(k,a)=>fs.writeFileSync(`${W}/${k}.bin`,Buffer.from(a.buffer,a.byteOffset,a.byteLength));w('high_p',P);w('high_uv',U);w('high_i',I);
console.log('corners',n,'triangles',I.length/3);
const M=p.getMaterial();for(const [k,t] of [['color',M.getBaseColorTexture()],['orm',M.getMetallicRoughnessTexture()],['normalgl',M.getNormalTexture()]]){console.log(k,t?.getName(),t?.getSize());if(t)await sharp(t.getImage(),{limitInputPixels:false}).png({compressionLevel:1}).toFile(`${W}/${k}.png`)}
