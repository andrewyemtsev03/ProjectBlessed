// Loads textures, models and the sky from this folder.
import * as THREE from 'three';import {GLTFLoader} from '../lib/addons/loaders/GLTFLoader.js';import {HDRLoader} from '../lib/addons/loaders/HDRLoader.js';import {MeshoptDecoder} from '../lib/addons/libs/meshopt_decoder.module.js';import {surface,fromGLTF} from './material.js';
const base=new URL('../',import.meta.url);
export class Assets{constructor(r,small){this.r=r;this.small=small;this.c=new Map();this.g=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);this.done=0;this.all=0;this.on=()=>{};}
 track(p){this.all++;return p.finally(()=>{this.done++;this.on(this.done,this.all)})}
 once(k,f){if(!this.c.has(k))this.c.set(k,this.track(f()));return this.c.get(k)}
 async tex(url,srgb){return this.once('t'+url,async()=>{const b=await(await fetch(new URL(url,base))).blob();let i=await createImageBitmap(b,{imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'});if(this.small&&i.width>1024)i=await createImageBitmap(i,{resizeWidth:1024,resizeHeight:1024,resizeQuality:'high'});const t=new THREE.Texture(i);t.flipY=false;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=this.small?4:16;t.needsUpdate=true;return t})}
 // {map,normal,pack} of a folder in tex/
 async set(id){const [map,normal,pack]=await Promise.all([this.tex(`tex/${id}/c.webp`,true),this.tex(`tex/${id}/n.avif`),this.tex(`tex/${id}/p.avif`)]);return{map,normal,pack}}
 // glTF model with our surfaces. o: options for surface(), mats: {materialName:options}
 async model(id,o={},mats={}){const g=await this.once('m'+id,()=>this.g.loadAsync(new URL(`models/${id}.glb`,base).href));const s=g.scene.clone(true),M=new Map();s.traverse(m=>{if(!m.isMesh)return;const k=m.material;if(k.transparent){m.userData.glass=true;return;}for(const t of [k.map,k.normalMap,k.roughnessMap])if(t)t.anisotropy=8;if(!M.has(k))M.set(k,fromGLTF(k,{...o,...(mats[k.name]||{})}));m.material=M.get(k);});return s}
 async sky(f){return this.once('s'+f,async()=>{const t=await new HDRLoader().setDataType(THREE.HalfFloatType).loadAsync(new URL('sky/'+f,base).href);t.wrapS=THREE.RepeatWrapping;t.mapping=THREE.EquirectangularReflectionMapping;t.minFilter=t.magFilter=THREE.LinearFilter;return t})}
}
