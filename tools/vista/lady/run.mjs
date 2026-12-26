// Loads the browser's own module (game/vista/js/lady.js) into Node, on the bare files: for bake.mjs, check.mjs and timing.mjs
import {registerHooks} from 'node:module';import fs from 'node:fs';import {ROOT,RAW} from './source.mjs';import {pathToFileURL} from 'node:url';
const three=pathToFileURL(ROOT+'game/vista/lib/three.module.js').href;registerHooks({resolve(s,c,n){return s==='three'?{url:three,shortCircuit:true,format:'module'}:n(s,c)},load(u,c,n){return u.includes('/game/vista/')&&u.startsWith('file:')?{format:'module',source:fs.readFileSync(new URL(u),'utf8'),shortCircuit:true}:n(u,c)}});globalThis.self??=globalThis;
// the same dice every time: the module picks Math.random up when it is loaded, so it is taken over before
let dice=Math.random;Math.random=()=>dice();export const fixed=v=>{dice=()=>v},seed=(s=7)=>{dice=()=>{s=Math.imul(s^s>>>15,2246822519)+0x9e3779b9|0;return((s^s>>>13)>>>0)/4294967296}};
export const THREE=await import(three);const {GLTFLoader}=await import(pathToFileURL(ROOT+'game/vista/lib/addons/loaders/GLTFLoader.js').href);const mod=await import(pathToFileURL(ROOT+'game/vista/js/lady.js').href);export const {CLIPS,RULES,ARENA}=mod;
const read=async f=>{const b=fs.readFileSync(RAW+f);return new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'')};export const gltf=await read('raw.glb'),pillarGltf=await read('pillar.glb');
export const spawn=(o={})=>mod.createLady({gltf,...o}),stone=(o={})=>mod.createPillar({pillarGltf,...o});
// only what moves, without skin, cloth and splinters: many times faster, for long comparisons
export const bones=l=>{l.bends=[];l.cape.run=()=>{};for(const k of ['loose','drops'])for(const n of ['update','run','step'])if(l[k][n])l[k][n]=()=>{};return l};
