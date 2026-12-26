// Loads textures, models and the sky from this folder.
import * as THREE from 'three';import {GLTFLoader} from '../lib/addons/loaders/GLTFLoader.js';import {HDRLoader} from '../lib/addons/loaders/HDRLoader.js';import {MeshoptDecoder} from '../lib/addons/libs/meshopt_decoder.module.js';import {surface,fromGLTF} from './material.js';
const base=new URL('../',import.meta.url);
export class Assets{constructor(r,small,max=4096){this.r=r;this.small=small;this.max=max;this.c=new Map();this.g=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);this.done=0;this.all=0;this.on=()=>{};}
 track(p){this.all++;return p.finally(()=>{this.done++;this.on(this.done,this.all)})}
 once(k,f){if(!this.c.has(k))this.c.set(k,this.track(f()));return this.c.get(k)}
 async tex(url,srgb){return this.once('t'+url,async()=>{const b=await(await fetch(new URL(url,base))).blob();let i=await createImageBitmap(b,{imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'});if(this.small&&i.width>1024)i=await createImageBitmap(i,{resizeWidth:1024,resizeHeight:1024,resizeQuality:'high'});const t=new THREE.Texture(i);t.flipY=false;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=this.small?4:16;t.needsUpdate=true;return t})}
 // {map,normal,pack} of a folder in tex/
 async set(id){const [map,normal,pack]=await Promise.all([this.tex(`tex/${id}/c.webp`,true),this.tex(`tex/${id}/n.avif`),this.tex(`tex/${id}/p.avif`)]);return{map,normal,pack}}
 // the artists' textures come at 4096: the lower tiers take them smaller, right after loading
 async fit(g){const s=new Set(),l=[];g.scene.traverse(m=>{if(m.isMesh)for(const k of ['map','normalMap','roughnessMap','metalnessMap'])if(m.material[k])s.add(m.material[k])});for(const t of s)if(t.image?.width>this.max)l.push(createImageBitmap(t.image,{resizeWidth:this.max,resizeHeight:Math.round(t.image.height*this.max/t.image.width),resizeQuality:'high',premultiplyAlpha:'none',colorSpaceConversion:'none'}).then(i=>{t.image.close?.();t.image=i;t.needsUpdate=true}));await Promise.all(l);return g}
 // glTF model with our surfaces. o: options for surface(), mats: {materialName:options}
 async model(id,o={},mats={}){const g=await this.once('m'+id,()=>this.g.loadAsync(new URL(`models/${id}.glb`,base).href));const s=g.scene.clone(true),M=new Map();s.traverse(m=>{if(!m.isMesh)return;const k=m.material;if(k.transparent){m.userData.glass=true;return;}for(const t of [k.map,k.normalMap,k.roughnessMap])if(t)t.anisotropy=8;if(!M.has(k))M.set(k,fromGLTF(k,{...o,...(mats[k.name]||{})}));m.material=M.get(k);});return s}
 // A glTF file made by an artist, anywhere under this folder, standard PBR materials, nothing special authored. Snow, frost, water and ice come from
 // our material layer. By name of the object, its parents or its material: drift_* is snow, ice_* is ice, ground/terrain/path/stair/bridge/landing takes footprints.
 // o: options for every surface, mats: {materialName:options}. A mesh without uv gets its textures laid by world position.
 async glb(url,o={},mats={}){const g=await this.once('g'+url,()=>this.g.loadAsync(new URL(url,base).href).then(g=>this.fit(g)));const s=g.scene.clone(true),M=new Map();const drop=[];s.traverse(m=>{if(!m.isMesh){if(m.isLight||m.isCamera)drop.push(m);return;}
   if(m.material.transparent){m.userData.glass=true;return;}let n='';for(let q=m;q&&q!==s.parent;q=q.parent)n+=' '+(q.name||'');const k=m.material,mn=k.name||'';n=(n+' '+mn).toLowerCase();const is=p=>new RegExp('(^|[ ])'+p).test(n);const kind=is('drift')?'drift':is('ice')?'ice':/terrain|ground|path|stair|step|bridge|landing|ledge/.test(n)?'ground':'';
   if(!m.geometry.attributes.normal)m.geometry.computeVertexNormals();for(const t of [k.map,k.normalMap,k.roughnessMap,k.metalnessMap])if(t)t.anisotropy=this.small?4:16;
   const vc=!!m.geometry.attributes.color,key=k.uuid+kind+vc;if(!M.has(key)){let q;if(kind==='drift')q=surface({drift:true,vary:0,porous:0,tint:[.6,.65,.7],...(mats[mn]||{})});else if(kind==='ice')q=surface({ice:true,vary:0,porous:0,snow:.8,...(mats[mn]||{})});
    else q=fromGLTF(k,{vertexColors:vc,...(m.geometry.attributes.uv?{}:{world:2}),...(kind==='ground'?{ground:true}:{}),...o,...(mats[mn]||{})});M.set(key,q);}m.material=M.get(key);
   if(!m.geometry.attributes.uv)m.geometry.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(m.geometry.attributes.position.count*2),2));m.userData.kind=kind;});for(const d of drop)d.removeFromParent();return s}
 async has(url){const r=await fetch(new URL(url,base),{method:'HEAD'});return r.ok}
 async json(url){return(await fetch(new URL(url,base))).json()}
 async sky(f){return this.once('s'+f,async()=>{const t=await new HDRLoader().setDataType(THREE.HalfFloatType).loadAsync(new URL('sky/'+f,base).href);t.wrapS=THREE.RepeatWrapping;t.mapping=THREE.EquirectangularReflectionMapping;t.minFilter=t.magFilter=THREE.LinearFilter;return t})}
}
