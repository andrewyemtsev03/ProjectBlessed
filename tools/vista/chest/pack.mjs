import sharp from 'sharp';
import * as T from 'three';
import {writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {validateBytes} from 'gltf-validator';

const finishes={
 // source quadrant, linear RGB multiplier, roughness, metalness
 oak:[0,[.56,.56,.56],.86,0], iron:[1,[.70,.74,.82],.52,.60],
 steel:[1,[1,1,1],.39,.65], brass:[1,[1,.66,.24],.34,.62],
 hide:[2,[.72,.66,.62],.70,0], rag:[3,[.62,.20,.22],.95,0],
 pit:[null,[.008,.004,.002],1,0],thread:[null,[.5,.28,.12],.93,0],
 snow_crust:[null,[.73,.82,.91],.94,0],ice:[null,[.35,.48,.56],.17,.15]
};
const u32=(...a)=>Buffer.from(new Uint32Array(a).buffer);
const pad=(b,c=0)=>Buffer.concat([b,Buffer.alloc((-b.length)&3,c)]);
export async function pack(body,lid,pivot){
 const doc={asset:{version:'2.0',generator:"Pilgrim's Coffer"},scene:0,scenes:[{nodes:[0,1]}],
  nodes:[{name:'coffer',mesh:0},{name:'lid',translation:pivot.map(x=>x/1000),mesh:1}],
  meshes:[],materials:[],images:[],textures:[],accessors:[],bufferViews:[]};
 const chunks=[];
 let offset=0;
 function view(b,target){
  const i=doc.bufferViews.push({buffer:0,byteOffset:offset,byteLength:b.length,target})-1;
  chunks.push(pad(b));offset+=chunks.at(-1).length;return i;
 }
 function accessor(data,size,index=false,bounds=false){
  const a=index?Uint16Array.from(data):Float32Array.from(data);
  const obj={bufferView:view(Buffer.from(a.buffer),index?34963:34962),componentType:index?5123:5126,count:a.length/size,type:['','SCALAR','VEC2','VEC3','VEC4'][size]};
  if(bounds){
   obj.min=[Infinity,Infinity,Infinity];obj.max=obj.min.map(x=>-x);
   a.forEach((v,i)=>{const j=i%3;obj.min[j]=Math.min(v,obj.min[j]);obj.max[j]=Math.max(v,obj.max[j])});
  }
  return doc.accessors.push(obj)-1;
 }
 const atlas=sharp(fileURLToPath(new URL('./materials.png',import.meta.url)));
 const {width,height}=await atlas.metadata();
 const w=Math.floor(width/2),h=Math.floor(height/2);
 for(let i=0;i<4;i++){
  const tile=atlas.clone().extract({left:w*(i%2)+6,top:h*(i>>1)+6,width:w-12,height:h-12}).resize(512,512);
  const lum=await tile.clone().blur(i===0?1.1:.6).greyscale().raw().toBuffer();
  const n=Buffer.alloc(512*512*3);
  for(let j=0;j<lum.length;j++){
   const d=new T.Vector3(lum[(j-1)&262143]-lum[(j+1)&262143],lum[(j+512)&262143]-lum[(j-512)&262143],155).normalize();
   d.toArray().forEach((v,k)=>n[3*j+k]=Math.round(127.5*(1+v)));
  }
  if(i===0)tile.modulate({saturation:.8}).linear(.74,4);
  if(i===2)tile.modulate({saturation:.72});
  if(i===1)tile.linear(1.2,6);
  for(const img of [tile,sharp(n,{raw:{width:512,height:512,channels:3}})]){
   const source=doc.images.push({bufferView:view(await img.jpeg({quality:88,chromaSubsampling:'4:4:4'}).toBuffer()),mimeType:'image/jpeg'})-1;
   doc.textures.push({source});
  }
 }
 for(const [name,[i,c,roughnessFactor,metallicFactor]] of Object.entries(finishes)){
  doc.materials.push({name,doubleSided:['rag','snow_crust'].includes(name),
   pbrMetallicRoughness:{baseColorFactor:[...c.map(v=>Math.min(1,v)),1],baseColorTexture:i===null?undefined:{index:i*2},roughnessFactor,metallicFactor},
   normalTexture:i===null?undefined:{index:i*2+1,scale:i===0?.38:.85}});
 }
 for(const part of [body,lid]){
  const primitives=[];
  for(const [m,b] of Object.entries(part)){
   if(b.p.length/3>65535)throw Error(m);
   const attributes={POSITION:accessor(b.p,3,false,true),NORMAL:accessor(b.n,3),TEXCOORD_0:accessor(b.uv,2)};
   if(finishes[m][0]!==null){
    const g=new T.BufferGeometry().setIndex(b.i);
    for(const [key,values,size] of [['position',b.p,3],['normal',b.n,3],['uv',b.uv,2]])
     g.setAttribute(key,new T.Float32BufferAttribute(values,size));
    g.computeTangents();
    const t=g.attributes.tangent;
    for(let j=0;j<t.count;j++){
     const v=new T.Vector3().fromBufferAttribute(t,j);
     if(v.lengthSq()<.5){
      const n=new T.Vector3().fromBufferAttribute(g.attributes.normal,j);
      v.crossVectors(n,Math.abs(n.x)<.8?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize();
      t.setXYZW(j,...v,1);
     }
    }
    attributes.TANGENT=accessor(t.array,4);
   }
   primitives.push({attributes,indices:accessor(b.i,1,true),material:Object.keys(finishes).indexOf(m)});
  }
  doc.meshes.push({primitives});
 }
 doc.buffers=[{byteLength:offset}];
 const json=pad(Buffer.from(JSON.stringify(doc)),32);
 const bytes=Buffer.concat([u32(0x46546c67,2,28+json.length+offset,json.length,0x4e4f534a),json,u32(offset,0x004e4942),...chunks]);
 const {issues,info}=await validateBytes(bytes);
 console.log(bytes.length,info.totalTriangleCount,issues.numErrors,issues.numWarnings,[...new Set(issues.messages.map(m=>m.code))]);
 if(issues.numErrors)throw Error(JSON.stringify(issues.messages.slice(0,3)));
 await writeFile(new URL('../../../game/vista/assets/shrine/chest.glb',import.meta.url),bytes);
}
