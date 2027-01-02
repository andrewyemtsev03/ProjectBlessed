// Loads textures, models and the sky from this folder.
import * as THREE from 'three';import {GLTFLoader} from '../lib/addons/loaders/GLTFLoader.js';import {HDRLoader} from '../lib/addons/loaders/HDRLoader.js';import {MeshoptDecoder} from '../lib/addons/libs/meshopt_decoder.module.js';import {surface,fromGLTF} from './material.js';import {loadBounce} from './bounce.js';import {smaller} from './smaller.js';
const base=new URL('../',import.meta.url);
// A model the fight can do without (held.js). quiet: seconds in which nothing at all comes before a try is given up, unpack: the same once it is all here, most: seconds one try may take, rest: before the second. Counted in ticks, so that seconds in which the page itself stood still are not held against the file
export const GEAR={quiet:6,unpack:20,most:60,rest:.4,tick:.25};
export class Assets{constructor(r,small,max=4096){this.r=r;this.small=small;this.max=max;this.c=new Map();this.g=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);this.done=0;this.all=0;this.on=()=>{};}
 track(p){this.all++;return p.finally(()=>{this.done++;this.on(this.done,this.all)})}
 once(k,f){if(!this.c.has(k))this.c.set(k,this.track(f()));return this.c.get(k)}
 async tex(url,srgb){return this.once('t'+url,async()=>{const b=await(await fetch(new URL(url,base))).blob();let i=await createImageBitmap(b,{imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'});if(this.small&&i.width>1024)i=await smaller(i,{resizeWidth:1024,resizeHeight:1024,resizeQuality:'high'});const t=new THREE.Texture(i);t.flipY=false;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=this.small?4:16;t.needsUpdate=true;return t})}
 // {map,normal,pack} of a folder in tex/
 async set(id){const [map,normal,pack]=await Promise.all([this.tex(`tex/${id}/c.webp`,true),this.tex(`tex/${id}/n.avif`),this.tex(`tex/${id}/p.avif`)]);return{map,normal,pack}}
 // the artists' textures come at 4096: the lower tiers take them smaller, right after loading
 async fit(g){const s=new Set(),l=[];g.scene.traverse(m=>{if(m.isMesh)for(const k of ['map','normalMap','roughnessMap','metalnessMap'])if(m.material[k])s.add(m.material[k])});for(const t of s)if(t.image?.width>this.max)l.push(smaller(t.image,{resizeWidth:this.max,resizeHeight:Math.round(t.image.height*this.max/t.image.width),resizeQuality:'high',premultiplyAlpha:'none',colorSpaceConversion:'none'}).then(i=>{t.image.close?.();t.image=i;t.needsUpdate=true}));await Promise.all(l);return g}
 // A glTF file made by an artist, anywhere under this folder, standard PBR materials, nothing special authored. Snow, frost, water and ice come from
 // our material layer. By name of the object, its parents or its material: drift_* is snow, ice_* is ice, ground/terrain/path/stair/bridge/landing takes footprints.
 // o: options for every surface, mats: {materialName:options}. A mesh without uv gets its textures laid by world position.
 // gear: it is asked for once more if it does not come, and a failure is not kept (gear)
 async glb(url,o={},mats={},gear=false){const g=await this.once('g'+url,()=>gear?this.gear(url):this.twice(url).then(g=>this.fit(g)));const s=g.scene.clone(true),M=new Map();const drop=[];s.traverse(m=>{if(!m.isMesh){if(m.isLight||m.isCamera)drop.push(m);return;}
   if(m.material.transparent){m.userData.glass=true;return;}let n='';for(let q=m;q&&q!==s.parent;q=q.parent)n+=' '+(q.name||'');const k=m.material,mn=k.name||'';n=(n+' '+mn).toLowerCase();const is=p=>new RegExp('(^|[ ])'+p).test(n);const kind=is('drift')?'drift':is('ice')?'ice':/terrain|ground|path|stair|step|bridge|landing|ledge/.test(n)?'ground':'';
   if(!m.geometry.attributes.normal)m.geometry.computeVertexNormals();for(const t of [k.map,k.normalMap,k.roughnessMap,k.metalnessMap])if(t)t.anisotropy=this.small?4:16;
   const vc=!!m.geometry.attributes.color,key=k.uuid+kind+vc;if(!M.has(key)){let q;if(kind==='drift')q=surface({drift:true,vary:0,porous:0,tint:[.6,.65,.7],...(mats[mn]||{})});else if(kind==='ice')q=surface({ice:true,vary:0,porous:0,snow:.8,...(mats[mn]||{})});
    else q=fromGLTF(k,{vertexColors:vc,...(m.geometry.attributes.uv?{}:{world:2}),...(kind==='ground'?{ground:true}:{}),...o,...(mats[mn]||{})});M.set(key,q);}m.material=M.get(key);
   if(!m.geometry.attributes.uv)m.geometry.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(m.geometry.attributes.position.count*2),2));m.userData.kind=kind;});for(const d of drop)d.removeFromParent();return s}
 // a hiccup on the way must not leave a hole in the world: asked for once more after a moment. An answer that it is not there (404) is an answer
 async twice(url){const at=new URL(url,base).href;try{return await this.g.loadAsync(at)}catch(e){const s=e?.response?.status;if(s>=400&&s<500)throw e;await new Promise(r=>setTimeout(r,1200));try{return await this.g.loadAsync(at)}catch(e){this.c.delete('g'+url);throw e}}}
 // two tries at the most, the second past the browser's cache. Not there at all (404 and its like) is an answer: no second one. When both fail the promise is rejected and forgotten, so whoever asks later begins anew
 async gear(url){const at=new URL(url,base).href;try{for(let n=0;;n++)try{return await this.fit(await this.fetched(at,n))}catch(e){if(n||e.final)throw e;await new Promise(r=>setTimeout(r,GEAR.rest*1000))}}catch(e){this.c.delete('g'+url);throw e}}
 // fetched here and not by the GLTFLoader, whose request cannot be broken off: a second one for the same file would only wait along with the first
 async fetched(at,again){const n=s=>Math.ceil(s/GEAR.tick),stop=new AbortController();let left=n(GEAR.quiet),all=n(GEAR.most),clock;const late=new Promise((_,no)=>{clock=setInterval(()=>{if(--left<0||--all<0)no(Error('it does not come: '+at))},GEAR.tick*1000)});
  const come=async()=>{const r=await fetch(at,{signal:stop.signal,cache:again?'reload':'default'});if(!r.ok)throw Object.assign(Error(r.status+' '+at),{final:r.status>=400&&r.status<500&&![408,425,429].includes(r.status)});const parts=[],from=r.body.getReader();for(;;){left=n(GEAR.quiet);const {done,value}=await from.read();if(done)break;parts.push(value)}left=n(GEAR.unpack);return this.g.parseAsync(await new Blob(parts).arrayBuffer(),new URL('.',at).href)};
  try{return await Promise.race([come(),late])}finally{clearInterval(clock);stop.abort()}}
 async json(url){return(await fetch(new URL(url,base))).json()}
 // the baked light of a place (tools/vista/bounce.mjs): {box, cells, light, radiance} as 3D textures, or null when nothing has been baked
 async bounce(url){return this.once('b'+url,()=>loadBounce(new URL(url,base)))}
 async sky(f){return this.once('s'+f,async()=>{const t=await new HDRLoader().setDataType(THREE.HalfFloatType).loadAsync(new URL('sky/'+f,base).href);t.wrapS=THREE.RepeatWrapping;t.mapping=THREE.EquirectangularReflectionMapping;t.minFilter=t.magFilter=THREE.LinearFilter;return t})}
}
