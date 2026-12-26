// Downloads the CC0 sources from Poly Haven into raw/ and packs them for game/vista.
// node fetch.mjs            everything      node fetch.mjs tex|models|sky [id]
import fs from 'fs';import path from 'path';import sharp from 'sharp';
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {dedup,prune,weld,textureCompress,meshopt,simplify,join,flatten} from '@gltf-transform/functions';import {MeshoptEncoder,MeshoptSimplifier} from 'meshoptimizer';
const OUT='../../game/vista/';
// id: [resolution of the packed files]
const TEX={cobblestone_floor_07:2048,rock_wall_08:2048,worn_mossy_plasterwall:1024,rough_wood:1024,weathered_planks:1024,plastered_stone_wall:1024,rust_coarse_01:1024,roof_slates_03:1024,snow_02:1024,rock_tile_floor:2048,rock_face_03:2048,rough_linen:512};
// id: [source resolution, texture size, triangles to keep 0..1]
const MODELS={street_lamp_01:['2k',1024,1],street_lamp_02:['2k',1024,1],wine_barrel_01:['2k',2048,1],wooden_crate_01:['2k',1024,1],wooden_bucket_01:['2k',1024,1],wooden_bucket_02:['1k',1024,1],large_castle_door:['2k',2048,1],large_iron_gate:['1k',1024,1],gothic_statue:['2k',2048,1],dry_branches_medium_01:['1k',1024,1],wooden_lantern_01:['2k',1024,1],rock_moss_set_02:['1k',1024,.5],street_rat:['1k',1024,1],wooden_axe_03:['1k',1024,1],kite_shield:['1k',1024,1],wicker_basket_01:['1k',1024,1],nettle_plant:['1k',1024,1],fern_02:["1k",1024,1],mountainside:["2k",2048,.3],namaqualand_cliff_02:["2k",2048,.3],rock_face_01:["2k",2048,1],rock_face_02:["2k",2048,1],namaqualand_boulder_03:["2k",1024,.14],namaqualand_boulder_04:["2k",1024,.14],rock_moss_set_01:["2k",1024,.6]};
const SKY={overcast_soil_puresky:"2k",belfast_sunset_puresky:"2k"};
const get=async(url,f)=>{if(!fs.existsSync(f)){fs.mkdirSync(path.dirname(f),{recursive:true});const r=await fetch(url);if(!r.ok)throw Error(url+' '+r.status);fs.writeFileSync(f,Buffer.from(await r.arrayBuffer()))}return f};
const files=async id=>JSON.parse(fs.readFileSync(await get('https://api.polyhaven.com/files/'+id,`raw/api/${id}.json`)));
const [what,only]=process.argv.slice(2);const want=(k,id)=>(!what||what===k)&&(!only||only===id);
const plane=async(f,n)=>{const {data,info}=await sharp(f).removeAlpha().toColourspace("grey16").raw({depth:"ushort"}).toBuffer({resolveWithObject:true});const a=new Uint16Array(data.buffer,data.byteOffset,data.length/2),w=info.width,k=w/n,o=new Float32Array(n*n);let top=0;for(const v of a)if(v>top)top=v;const m=top<256?255:65535; // box filter down
for(let y=0;y<n;y++)for(let x=0;x<n;x++){let t=0;for(let j=0;j<k;j++)for(let i=0;i<k;i++)t+=a[((y*k+j)*w+x*k+i)*info.channels];o[y*n+x]=t/(k*k)/m}return o};
await Promise.all(Object.keys(TEX).filter(id=>want('tex',id)).map(async id=>{const n=TEX[id],j=await files(id),d=OUT+'tex/'+id;fs.mkdirSync(d,{recursive:true});
 const g=async(k,e)=>get(j[k]['2k'][e].url,`raw/tex/${id}/${k}.${e}`);
 const col=await g(Object.keys(j).find(k=>/^diff/i.test(k)),'jpg'),nor=await g('nor_gl','png'),ro=await g('Rough','jpg'),ao=await g('AO','jpg'),di=await g('Displacement','png');
 await sharp(col).resize(n,n).webp({quality:88,smartSubsample:true,effort:6}).toFile(d+'/c.webp');
 // normal: 8 bit xyz without chroma loss
 await sharp(nor).resize(n,n).removeAlpha().toColourspace('srgb').avif({quality:80,chromaSubsampling:'4:4:4',effort:5}).toFile(d+'/n.avif');
 const R=await plane(ro,n),A=await plane(ao,n),H=await plane(di,n);const s=Float32Array.from(H).sort(),lo=s[Math.floor(s.length*.002)],hi=s[Math.floor(s.length*.998)];
 const b=Buffer.alloc(n*n*3);for(let i=0;i<n*n;i++){b[i*3]=A[i]*255;b[i*3+1]=R[i]*255;b[i*3+2]=Math.max(0,Math.min(1,(H[i]-lo)/(hi-lo)))*255}
 await sharp(b,{raw:{width:n,height:n,channels:3}}).avif({quality:80,chromaSubsampling:'4:4:4',effort:5}).toFile(d+'/p.avif');
 let mr=0;for(const v of R)mr+=v;console.log(id,n,'height',lo.toFixed(3),hi.toFixed(3),'rough',(mr/R.length).toFixed(2),fs.readdirSync(d).map(f=>f+' '+(fs.statSync(d+'/'+f).size>>10)+'k').join(' '))}));
await MeshoptEncoder.ready;await MeshoptSimplifier.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder});
await Promise.all(Object.keys(MODELS).filter(id=>want('models',id)).map(async id=>{const [r,n,keep]=MODELS[id],j=(await files(id)).gltf[r].gltf,d=`raw/models/${id}/`;await get(j.url,d+id+'.gltf');for(const k in j.include)await get(j.include[k].url,d+k);
 const doc=await io.read(d+id+'.gltf');fs.mkdirSync(OUT+'models',{recursive:true});
 await doc.transform(dedup(),prune(),weld(),...(keep<1?[simplify({simplifier:MeshoptSimplifier,ratio:keep,error:.002})]:[]),textureCompress({encoder:sharp,targetFormat:'webp',resize:[n,n],quality:86}),meshopt({encoder:MeshoptEncoder,level:'high',quantizePosition:16,quantizeNormal:12,quantizeTexcoord:14}));
 const f=OUT+'models/'+id+'.glb';await io.write(f,doc);console.log(id,(fs.statSync(f).size>>10)+'k',doc.getRoot().listNodes().filter(n=>n.getMesh()).map(n=>n.getName()).join(' '),'|',doc.getRoot().listMaterials().map(m=>m.getName()+':'+m.getAlphaMode()).join(' '))}));
for(const id in SKY)if(want('sky',id)){const f=OUT+'sky/'+id+'.hdr',j=await files(id);fs.mkdirSync(OUT+'sky',{recursive:true});fs.copyFileSync(await get(j.hdri[SKY[id]].hdr.url,`raw/sky/${id}.hdr`),f);console.log(id,fs.statSync(f).size>>10,'k')}
