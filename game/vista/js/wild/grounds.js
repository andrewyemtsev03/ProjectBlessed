// Fetches the pictures the ground is painted with and hands them to the card: the six grounds as two stacks of squares (assets/world/grounds*.avif), and what the worker has painted of the plan.
import * as THREE from 'three';
const N=1024,L=6;
const stack=async(url,srgb)=>{const b=await(await fetch(url)).blob(),i=await createImageBitmap(b,{premultiplyAlpha:'none',colorSpaceConversion:'none'}),c=new OffscreenCanvas(N,N*L),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(i,0,0);i.close();const d=g.getImageData(0,0,N,N*L).data,t=new THREE.DataArrayTexture(new Uint8Array(d.buffer),N,N,L);t.format=THREE.RGBAFormat;t.type=THREE.UnsignedByteType;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t};
const flat=(a,n,mips=true)=>{const t=new THREE.DataTexture(a,n,n,THREE.RGBAFormat,THREE.UnsignedByteType);t.magFilter=THREE.LinearFilter;t.minFilter=mips?THREE.LinearMipmapLinearFilter:THREE.LinearFilter;t.generateMipmaps=mips;t.anisotropy=4;t.needsUpdate=true;return t};
// numbers that no card may smooth by itself: where a slab lies (js/wild/dress/plan.js, slabs)
const raw=R=>{const t=new THREE.DataTexture(R.D,R.w,R.h,THREE.RGBAFormat,THREE.FloatType);t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true;return t};
export const grounds=()=>{const at=f=>new URL('../../assets/world/'+f,import.meta.url).href;return Promise.all([stack(at('grounds.avif'),true),stack(at('groundsn.avif'),false)]).then(([hue,lie])=>({hue,lie}))};
export const painted=p=>({A:flat(p.A,p.n),B:flat(p.B,p.n),D:flat(p.D,p.m),...(p.R?{R:raw(p.R),Rat:[p.R.x0,p.R.z0,p.R.c],end:p.R.ends[0]}:{})});
