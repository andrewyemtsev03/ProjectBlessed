// Bounds, triangles, textures of .glb files: node info.mjs <node_modules dir> a.glb b.glb
import {createRequire} from 'module';import path from 'path';import fs from 'fs';import {pathToFileURL} from 'url';
const [nm,...fs_]=process.argv.slice(2);const rq=createRequire(path.resolve(nm,'x.js'));const im=async n=>import(pathToFileURL(rq.resolve(n)));
const {NodeIO,getBounds}=await im('@gltf-transform/core');const {ALL_EXTENSIONS}=await im('@gltf-transform/extensions');const {MeshoptDecoder}=await im('meshoptimizer');await MeshoptDecoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder});
for(const f of fs_){const d=await io.read(f),b=getBounds(d.getRoot().getDefaultScene()||d.getRoot().listScenes()[0]);const r=v=>v.map(x=>+x.toFixed(3));
 let t=0,v=0;for(const m of d.getRoot().listMeshes())for(const p of m.listPrimitives()){t+=(p.getIndices()||p.getAttribute('POSITION')).getCount()/3;v+=p.getAttribute('POSITION').getCount()}
 console.log(path.basename(f),(fs.statSync(f).size/1e6).toFixed(2)+'MB','size',r(b.max.map((x,i)=>x-b.min[i])),'min',r(b.min),'max',r(b.max),'tris',t,'verts',v,'prims',d.getRoot().listMeshes().flatMap(m=>m.listPrimitives()).length);
 for(const x of d.getRoot().listTextures())console.log('   ',x.getName(),x.getMimeType(),x.getSize()?.join('x'),(x.getImage().length/1e6).toFixed(2)+'MB');
 console.log('   ext',d.getRoot().listExtensionsUsed().map(e=>e.extensionName).join())}
