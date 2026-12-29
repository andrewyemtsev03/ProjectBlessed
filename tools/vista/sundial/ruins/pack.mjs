// $W/low/*.glb -> game/vista/assets/sundial/ruins/*.glb: pictures as webp, points packed small. node pack.mjs [piece ..]
import {createRequire} from 'node:module';import fs from 'node:fs';import {pathToFileURL,fileURLToPath} from 'node:url';
const W=process.env.W,req=createRequire(process.env.NM+'/x.js'),imp=n=>import(pathToFileURL(req.resolve(n)).href);
const {MeshoptEncoder,MeshoptDecoder}=await imp('meshoptimizer'),{NodeIO}=await imp('@gltf-transform/core'),{ALL_EXTENSIONS,EXTTextureWebP}=await imp('@gltf-transform/extensions'),{meshopt}=await imp('@gltf-transform/functions'),sharp=(await imp('sharp')).default;
await MeshoptEncoder.ready;await MeshoptDecoder.ready;const OUT=fileURLToPath(new URL('../../../../game/vista/assets/sundial/ruins/',import.meta.url));fs.mkdirSync(OUT,{recursive:true});
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder});let all=0;
for(const n of process.argv.length>2?process.argv.slice(2):fs.readdirSync(W+'/low').filter(f=>f.endsWith('.glb')).map(f=>f.slice(0,-4))){
 const d=await io.read(`${W}/low/${n}.glb`);d.getRoot().getAsset().generator='tools/vista/sundial/ruins';d.getRoot().getAsset().copyright='The studio; stone photographs Poly Haven CC0, see CREDITS.md';d.createExtension(EXTTextureWebP).setRequired(true);
 for(const m of d.getRoot().listMaterials()){m.setOcclusionTexture(m.getMetallicRoughnessTexture());m.setMetallicFactor(0).setRoughnessFactor(1)}
 for(const t of d.getRoot().listTextures()){const nor=/_nor/.test(t.getName());t.setImage(await sharp(t.getImage()).removeAlpha().webp(nor?{quality:84,effort:4,smartSubsample:true}:{quality:/_orm/.test(t.getName())?74:82,effort:4}).toBuffer()).setMimeType('image/webp')}
 await d.transform(meshopt({encoder:MeshoptEncoder,level:'medium',quantizePosition:16,quantizeNormal:12,quantizeTexcoord:16}));await io.write(OUT+n+'.glb',d);const s=fs.statSync(OUT+n+'.glb').size/1e6;all+=s;console.log(n,s.toFixed(2)+' MB',d.getRoot().listTextures().map(t=>t.getName()+' '+t.getSize()).join(', '))}
console.log('all',all.toFixed(1)+' MB');
