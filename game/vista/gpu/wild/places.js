/* THE PLACES BUILT BY HAND THAT STAND IN THE OPEN COUNTRY, and when each comes in. How a place is set in, without a seam or a load: patch.js. The town is none of these (town.js).
   id, at, half    as the place itself gives them: its middle in the plan, and how far its ground goes. Said here as well, because its files are only asked for when he comes near
   get(env)        => what patch.js asks of a place; or a set of its own, as the town is one: who already has a `state` ('far', 'comes', 'stands') is taken as it comes, and needs id, at, half, what, step(p), early(), closed(x,z,pad), reach(p)
   FETCH metres from its rim it is asked for; from patch.js's LOAD on it is set in. Who begins nearer than that has it before the first picture, behind the curtain
   A new one: its line in PLACES, and where the eye has to look another way one in SPOTS (js/wild/eye.js) */
import {Patch} from './patch.js';
export const FETCH=560,PLACES=[
 {id:'drowned steps',at:[-1610,1327.5],half:[90,47.5],get:async e=>(await import('../../js/steps-patch.js')).steps(e.as,e.land,e.world,e)},
 {id:'watcher\'s house',at:[640,2216],half:[20,20],get:async e=>new(await import('../../js/slow-house.js')).House(e)},
 {id:'blind boats',at:[493,2320.5],half:[20,20],get:async e=>new(await import('../../js/slow-works.js')).Boats(e)},{id:'great lid',at:[289,2306],half:[10,10],get:async e=>new(await import('../../js/slow-works.js')).Lid(e)},
 /* the rows of the Watch and the carvers on the plain metres */...[['hung nets',[591.3,1937.5],[20,25]],['keels',[624,2050],[20,25]],['coming water',[640,2132],[30,65]],['plank way',[641,2211],[15,60]],['eight faces',[95,2221],[30,20]],['long drag',[-281,1908],[25,40]],['uncut reed',[600,1987],[10,10]]].map(([id,at,half])=>({id,at,half,get:async e=>new(await import('../../js/slow-rows.js')).Row(e,id,at,half)}))];
export class Places{
 // sets: the page's list of what stands near by. env: what Patch wants
 constructor(sets,env){this.sets=sets;this.env=env;this.left=PLACES.map(w=>({...w}))}
 away(w,x,z){return Math.hypot(Math.max(Math.abs(x-w.at[0])-w.half[0],0),Math.max(Math.abs(z-w.at[1])-w.half[1],0))}
 async bring(w){w.asked=true;const what=await w.get(this.env);/* asked for on the way, its shaders are made on the way as well */if(what.id!==w.id||what.at.some((v,i)=>v!==w.at[i])||what.half.some((v,i)=>v!==w.half[i]))console.warn(w.id+': its own numbers are others than those in gpu/wild/places.js');const p=what.state?what:new Patch(what,this.env);this.sets.push(p);return p}
 // before the first picture: those he begins beside. x, z in metres of the plan
 async first(x,z){for(const w of this.left)if(this.away(w,x,z)<FETCH)await(await this.bring(w)).early();this.left=this.left.filter(w=>!w.asked)}
 // once in every picture; p: where he is
 step(p){if(!this.left.length)return;const [x,z]=this.env.land.plan(p.x,p.z);for(const w of this.left)if(!w.asked&&this.away(w,x,z)<FETCH)this.bring(w).then(()=>{this.left=this.left.filter(o=>o!==w)},e=>{console.error(w.id+' does not come: '+e.message);this.left=this.left.filter(o=>o!==w)})}
}
