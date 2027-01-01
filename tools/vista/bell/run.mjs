// Loads the browser's own module (game/vista/js/bellwraith.js) into Node, on the bare skeleton file: for bake.mjs and check.mjs
import {registerHooks} from 'node:module';import fs from 'node:fs';import {ROOT} from './source.mjs';import {pathToFileURL} from 'node:url';
const three=pathToFileURL(ROOT+'game/vista/lib/three.module.js').href;registerHooks({resolve(s,c,n){return s==='three'?{url:three,shortCircuit:true,format:'module'}:n(s,c)},load(u,c,n){return u.includes('/game/vista/')&&u.startsWith('file:')?{format:'module',source:fs.readFileSync(new URL(u),'utf8'),shortCircuit:true}:n(u,c)}});globalThis.self??=globalThis;
export const THREE=await import(three);const {GLTFLoader}=await import(pathToFileURL(ROOT+'game/vista/lib/addons/loaders/GLTFLoader.js').href);const {createBellwraith}=await import(pathToFileURL(ROOT+'game/vista/js/bellwraith.js').href);
const file=process.env.BELL_GLB||ROOT+'tools/vista/raw/bell/raw.glb',b=fs.readFileSync(file);export const gltf=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'');
export const spawn=(o={})=>createBellwraith({gltf,material:m=>m,...o});
