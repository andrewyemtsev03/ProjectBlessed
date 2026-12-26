// Loads the browser's own module (game/vista/js/bottledhand.js) into Node, on the bare file: for bake.mjs, check.mjs and timing.mjs
import {registerHooks} from 'node:module';import fs from 'node:fs';import {ROOT,RAW} from './source.mjs';import {pathToFileURL} from 'node:url';
const three=pathToFileURL(ROOT+'game/vista/lib/three.module.js').href;registerHooks({resolve(s,c,n){return s==='three'?{url:three,shortCircuit:true,format:'module'}:n(s,c)},load(u,c,n){return u.includes('/game/vista/')&&u.startsWith('file:')?{format:'module',source:fs.readFileSync(new URL(u),'utf8'),shortCircuit:true}:n(u,c)}});globalThis.self??=globalThis;
export const THREE=await import(three);const {GLTFLoader}=await import(pathToFileURL(ROOT+'game/vista/lib/addons/loaders/GLTFLoader.js').href);const mod=await import(pathToFileURL(ROOT+'game/vista/js/bottledhand.js').href);export const CLIPS=mod.CLIPS;
const b=fs.readFileSync(RAW+'raw.glb');export const gltf=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'');
export const spawn=(o={})=>mod.createBottledHand({gltf,...o});
// the same dice every time
export const seed=(s=7)=>{Math.random=()=>{s=Math.imul(s^s>>>15,2246822519)+0x9e3779b9|0;return((s^s>>>13)>>>0)/4294967296}};
