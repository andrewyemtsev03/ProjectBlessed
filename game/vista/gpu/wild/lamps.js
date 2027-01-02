/* LAMPS OUT IN THE COUNTRY (js/wild/dress/lone-fig.js: LAMPS). The card takes 32 lamps in all, and town, torch, belt and camp fire have most of them: so those of a place are lent only while he is near it, and given back. What they hang in is a model of the dressing.
   step: once in every picture. down: he is under the ground, where a stretch has lamps of its own (under.js) */
import * as THREE from 'three';import {frame} from '../frame.js';
const ON=62,OFF=74;
export class Lamps{
 constructor(world,land,sets){this.w=world;this.own=world.lamps.length;this.sets=sets.map(s=>({...s,at:land.here(...s.at),lamps:s.lamps.map(([x,y,z,power=6,range=7])=>{const [X,Z]=land.here(x,z);return{pos:[X,y,Z],color:[1,.46,.15],power,range,radius:.11}})}));this.on=null}
 step(p,down){if(down){this.on=null;return}const d=s=>Math.hypot(p.x-s.at[0],p.z-s.at[1]),s=this.on&&d(this.on)<OFF?this.on:this.sets.find(s=>d(s)<ON)||null;if(s===this.on)return;const A=this.w.lamps;A.length=this.own;this.on=s;
  for(const l of s?.lamps||[]){if(A.length>=32)break;A.push({base:1,slow:.06,fast:.03,move:0,gust:0,kind:'steady',shadow:false,fight:'country',...l,i:A.length,p:new THREE.Vector3(...l.pos),live:{value:new THREE.Vector4(0,0,0,1)},colU:{value:new THREE.Vector3(...l.color).multiplyScalar(l.power)},seed:A.length*17.3})}frame.uLN.value=A.length}
}
