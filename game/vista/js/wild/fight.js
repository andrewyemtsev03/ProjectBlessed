/* THE FIGHT IN THE OPEN COUNTRY. world.html plays the very fight of gpu-fight.html: the same rules, weapons, bag, relics, sounds and glass, file by file, chosen by world.html's import map and its list of scripts. In here stands only what a country without an end needs said differently:
     his footing           js/wild/footing.js instead of a net over the whole place
     who lives there       js/wild/packs.js
     how he wades          js/shore-wade.js, as on the shore
     where he wakes        at the nearest of the page's known spots (WHERE in gpu/wild/main.js) that lies off from every pack
   Until the fight can be played he is led by js/grey/walker.js; then it takes him over where he stands */
import {stage} from '../fight-cast.js';import {before} from '../fight.js';import {wade} from '../shore-wade.js';import {Footing} from './footing.js';import {Packs} from './packs.js';
const SAFE=24;/* metres between where he wakes and the edge of the nearest pack's ground: no hog looks that far */
// V: the page's handle. closed(x,z,pad): what stands there. warm(object): its shaders, unseen
export const open=(V,{closed,warm,where})=>{const {land,walker,rig,eye}=V,foe=stage.foe;stage.foe={...foe,Mind:function(F){F.arena=new Footing(V.world,land,(x,z,pad=.24)=>closed(x,z,pad)||packs?.blocks.some(s=>Math.hypot(x-s[0],z-s[1])<s[2]+pad));return new foe.Mind(F)}};
 let packs=null;const again=()=>{const p=V.fight?.pos||walker.pos,[x,z]=land.plan(p.x,p.z);let best=null,d=1e9;for(const [X,Z] of where){const e=Math.hypot(X-x,Z-z);if(e<d&&!(packs?.near(X,Z)<SAFE)){d=e;best=[X,Z]}}const [a,b]=land.here(...best||[x,z]);return[a,b,V.fight?.face??walker.face]};
 stage.spots={get first(){return[walker.pos.x,walker.pos.z,walker.face]},get again(){return again()}};
 /* the first of all: whatever is laid on the fight after it finds him in the country already */before.unshift(async F=>{V.fight=F;F.v=F.hero.v;rig.sub=F.hero;land.me=F.pos;eye.F=F;F.views=eye;V.walker=F;V.put=(x,z)=>{F.pos.y=1e9;F.reset([x,z,F.face])};wade(F,(x,z)=>land.deep(x,z),(k,x,z)=>k==='H'?land.ground(x,z):9);packs=V.packs=new Packs(F,{land,dress:V.dress,world:V.world,sets:V.sets,ctx:{assets:V.as},warm})})};
