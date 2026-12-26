// Runs the painted game's own Bellwraith class (game/js/bell.js, untouched) without a picture, so that his real moves can be written down.
import {registerHooks} from 'node:module';import fs from 'node:fs';import {pathToFileURL} from 'node:url';import {ROOT} from './source.mjs';
const three=new URL('../node_modules/three/build/three.module.js',import.meta.url).href;
registerHooks({resolve(s,c,n){return s==='three'?{url:three,shortCircuit:true,format:'module'}:n(s,c)},load(u,c,n){return u.includes('/game/js/')?{format:'module',source:fs.readFileSync(new URL(u),'utf8'),shortCircuit:true}:n(u,c)}});
globalThis.createImageBitmap=async()=>({width:4,height:4});const F=globalThis.fetch;globalThis.fetch=async u=>/^(http|data|blob)/.test(u)?F(u):new Response(fs.readFileSync(ROOT+'game/'+u));
export const THREE=await import(three);export const G=await import(pathToFileURL(ROOT+'game/js/bell.js').href);export const {U}=await import(pathToFileURL(ROOT+'game/js/style.js').href);
await G.loadBell('bell/');
// the world around him: silent, flat and empty
export const calm=()=>{const cam=new THREE.PerspectiveCamera();const snd=new Proxy({},{get:()=>()=>{}});return{pos:new THREE.Vector3(0,0,900),fallen:0,raw:1/120,foes:[],snd,ui:{cam},tolls:[],push(){},walkLine:()=>true,findPath:()=>null,met(){},slain(){},knell(){},scatter(){},jolt(){},toll(b,R,big,i){this.tolls.push({st:b.st,R,i})}}};
export const spawn=()=>{const b=new G.Bellwraith(new THREE.Scene(),0,0,0,()=>0);b.t=0;b.slump=0;b.state='idle';return b};
