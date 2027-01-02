/* A FIRE OUT IN THE COUNTRY: the one in the pit of the Carvers' Camp (js/wild/dress/camp.js: FIRE). The same gas, light, sparks and smoke as the hearth of the town's Rest Place, and as there it burns only as long as the eye can see it. Its coals are a model of the dressing (kit.js: camp_coals).
   lends: before the world is made, after the town has lent its own: the renderer counts lights and fires once. enter: when the world is there. step: once in every picture */
import {Smoke} from '../town-water.js';
const SEEN=46,FLY=170;
export class Hearth{
 constructor(at,land){const [x,z]=land.here(at[0],at[2]);this.at=[x,at[1],z];this.land=land}
 lends(place){const [x,y,z]=this.at;this.n=place.fires.length;place.lights.push({name:'camp fire',pos:[x,y+.62,z],color:[1,.36,.085],power:30,radius:.40,range:11,kind:'fire',near:.1,shadow:false});place.fires.push({pos:[x,y+.10,z],bright:.9,embers:34,height:1.1})}
 enter(world){const [x,y,z]=this.at;this.w=world;new Smoke(world,[[x,y+1.0,z,.62]]);const smoke=world.lays.pop();world.lays.push(p=>{if(this.far()<FLY)smoke(p)})}
 far(){const p=this.land.me;return p?Math.hypot(p.x-this.at[0],p.z-this.at[2]):0}
 step(){const R=this.w?.fires;if(!R)return;const on=this.far()<SEEN;if(on||!this.n)this.gas??=this.n?R.add({n:[40,48,40],cell:.036,at:[this.at[0],this.at[1]+.10,this.at[2]],bed:.42,high:.15,burn:2.0,lift:5.8,swirl:2.1,seed:.43,bright:.9,look:false}):R.big;if(this.gas)this.gas.on=on;const e=R.ps[this.n];if(e&&e!==R.torch?.sp)e.off=!on}
}
