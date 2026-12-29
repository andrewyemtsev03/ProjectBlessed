// The hero (js/hero.js) in plain Node, without a browser or a graphics card: his bones, his feet, what he says. For checks that need no picture. const {T}=await import('./nopicture.mjs') gives what test.html calls T: hero, world, wind, THREE, pick('Stand')
import './modules.mjs';import fs from 'node:fs';import {fileURLToPath} from 'node:url';
globalThis.self??=globalThis;globalThis.location??={pathname:'/',search:'',href:'http://localhost/'};const V='../../../game/vista/',real=globalThis.fetch;globalThis.fetch=async(u,o)=>String(u).startsWith('file:')?new Response(fs.readFileSync(fileURLToPath(String(u)))):real(u,o);
const THREE=await import('three'),{GLTFLoader}=await import(V+'lib/addons/loaders/GLTFLoader.js'),{MeshoptDecoder}=await import(V+'lib/addons/libs/meshopt_decoder.module.js'),{Hero}=await import(process.env.HERO_JS||V+'js/hero.js');
{const say=console.error;console.error=(...a)=>/Couldn't load texture/.test(a[0])||say(...a)}
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).register(()=>({name:'none',loadTexture:async()=>new THREE.Texture()})),buf=fs.readFileSync(new URL(V+'assets/hero/hero.glb',import.meta.url)),glb=await loader.parseAsync(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength),'');
const gl=new Proxy({},{get:(o,k)=>typeof k==='string'&&/^[A-Z_0-9]+$/.test(k)?1:()=>1}),as={r:{getContext:()=>gl,resetState(){}},g:{},once:async()=>glb,glb:async()=>new THREE.Group()};
const wind={x:.94,z:-.34,t:0,gust:()=>0,speed:()=>0},world={wind,free:()=>true,ground:(x,z)=>T.stairs?Math.floor(Math.max(0,Math.min(3,-z))/.32)*.15:0},steps=[];
const hero=await Hero.make(as,{torch:{},camera:{game:{start:[0,0],yaw:0}}},{material:m=>m});hero.onStep=(...a)=>steps.push(a);
export const T={THREE,hero,world,wind,steps,stairs:false,pick(){hero.on=false;hero.p.set(0,0,0);hero.v.set(0,0,0);hero.yaw=0}};
