// What the Drowned Steps (js/place-steps.js) have and no other place: the day, the sun, the leaves and the tracks are the Lost Shore's (gpu/shore.js), its sea has a tide and the breath of the Last Step (gpu/steps-sea.js). No river, no cave, no lamp, no sky: under the game's own look there is none.
// main.js loads this file for the Drowned Steps alone. In the open country the sea of that page has to do what this one does: js/steps-patch.js says how
import {Shore,LIGHT,AIR,TRACKS,LEAF,prepares} from './shore.js';import {Sea,FILES as SEA} from './steps-sea.js';import {Plants} from './shore-plants.js';import {TIDE} from './steps-paint.js';import {HIGH,edge} from '../js/steps-tide.js';
export const CLOCK='vista-clock-steps';
export const prepare=g=>prepares(g,[...LIGHT,...AIR,...SEA,...LEAF,...TRACKS]);
const NONE={res:{},step(){},before(){},hour(){}};
export class Steps extends Shore{
 static weather(w){return Shore.weather(w)}
 makes(world){try{localStorage.removeItem(CLOCK)}catch{}this.sky=NONE;this.sea=new Sea(world);this.plants=new Plants(world,world.place.plants);this.plants.points(world.probes);this.lamp=NONE}
 step(dt,t){const q=this.w.place.tides;q.step(dt,t);TIDE.set(q.level,HIGH*q.wet,q.v,edge(q.v));super.step(dt,t)}
}
