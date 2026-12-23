import {NodeIO} from '@gltf-transform/core';import {weld,simplify,prune,dedup,textureCompress} from '@gltf-transform/functions';import {MeshoptSimplifier as M} from 'meshoptimizer';import sharp from 'sharp';
const [,,i,o,n,t]=process.argv,io=new NodeIO(),d=await io.read(i);await M.ready;const c=()=>d.getRoot().listMeshes()[0].listPrimitives()[0].getIndices().getCount()/3;
for(const m of d.getRoot().listMaterials()){m.setMetallicFactor(1)}
await d.transform(weld());let g=0;while(c()>n*1.05&&g++<6)await d.transform(simplify({simplifier:M,ratio:n/c(),error:g<3?.004:.02,lockBorder:false}));
await d.transform(prune(),dedup(),textureCompress({encoder:sharp,targetFormat:'jpeg',resize:[+t,+t],quality:88}));await io.write(o,d);console.log(o,'tris',c())
