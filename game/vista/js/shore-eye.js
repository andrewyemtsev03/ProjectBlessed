/* WHERE THE EYE STANDS AT THE SEA CAVE, behind the fall of the glade, and on the flooded stair behind the arrival cove. At the cave the rock is five to six metres high on every side of him, and nothing opens for his sake: so the eye goes to where it can see him. It looks down on him there as everywhere (design/VISION.md: THE GAME IS ISOMETRIC), and no sky is in the picture.
     sight   before the mouth: a little flatter than on the beach and turned until the arch stands open before him, with the headland and its pools on both sides: what one sees of the island first, coming out
     behind  the hollow under the slab of the glade, where he steps in through the falling water: seen from the clearing that stands before him, so the eye goes round to the side on which he is and looks in past it
     hall    behind the arch: it has gone over the rock with him. Close behind it the eye looks down steeply past its back edge; with every step he goes in it sinks to the slant it has on the beach, and looks on past him to the gateway, its stone and its lamp
     stair   he comes up out of the rock: down in the water the eye shows him the mouth, and while he climbs it goes round behind his back and lower, until the whole shore lies before him, the temple in the middle, the sea at his right. It stays so at the head of the steps and out on the sand, and only then goes over into the view of the beach, slowly. Who comes to the steps from the beach sees them as he saw the beach: this is for him who has been below
   Spots like those in views.js (SHORE), and before them: r says which of them holds him. Who is hunted into the cave is seen from the same places there: from where the beach shows a fight the arch would stand in between. To tune: the numbers. tools/vista/shore/hidden.mjs says where rock hides him */
import {SHORE} from './views.js';
/* LATE: every view runs on a spring, and for somebody who runs that one is so many seconds behind: what is asked for here is asked for the place where he will be by then */
const IN=[100.6,-9.2],LATE=.5,SOON=.2,soft=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)},deg=180/Math.PI;
const him=(s=LATE)=>{const F=globalThis.FIGHT,p=F?.pos??{x:97.6,y:.8,z:-5.4},[a,b]=F?.vel??[0,0];return{x:p.x+a*s,y:p.y,z:p.z+b*s}};
// how far beside him it looks, in the hall: toward the gateway, the farther in he is the more
const on=i=>{const p=him();return(IN[i]-(i?p.z:p.x))*.42*soft(-2,-6,p.z)};
// which of the two: in the hall, before it, neither. In the east, behind the thicker leg of the arch, the hall begins sooner. Once at one of them he has to go a little farther to be out of it, as everywhere, or the eye would swing to and fro with somebody who walks along the line
let was='';const where=()=>{const {x,z}=globalThis.FIGHT?.pos??{x:97.6,z:-5.4};return was=z>-11&&z<0&&Math.hypot(x-97.6,z+5.4)<8&&Math.max(him(SOON).z,him().z)<(was==='hall'?-.2:-1)+.9*soft(98.4,100.6,x)?'hall':Math.hypot(x-96,z-8.2)<(was==='sight'?10.2:8.2)||z<1&&z>-5&&x>91&&x<102?'sight':''};
export const sight={id:'sight',at:[96,8.2],get r(){return where()==='sight'?99:-9},pitch:44,dist:17,fov:46,get yaw(){return -20+14*soft(7,1,him().z)},max:28},
 hall={id:'hall',at:[97.6,-5.4],get r(){return where()==='hall'?99:-9},dist:14.5,fov:48,yaw:-33,max:21,get pitch(){const z=Math.max(him().z,him(0).z);return 49+8*soft(-7.4,-5.2,z)+20*soft(-5.2,-2,z)},get ox(){return on(0)},get oz(){return on(1)}};
// behind the fall: metres to the right of its middle and out of the rock (tools/vista/shore/plan.mjs: SPRING); which way round: GAP, the middle of what is open beside the water, FALL how far out that comes down. Over to the other side only when he is well past the middle
const GAP=2.45,FALL=3.9,rock=({x,z})=>{const a=x+57.9,b=z+44.15;return[a*.866+b*.5,b*.866-a*.5]};
let wet=false,side=1;const under=()=>{const [r,o]=rock(globalThis.FIGHT?.pos??{x:0,z:0});return wet=Math.abs(r)<4.3&&o>-4&&o<(wet?4:3.2)},
 past=()=>{const [r,o]=rock(him());if(r>.4)side=1;else if(r<-1)side=-1;return side*Math.max(0,Math.min(36,Math.atan2(GAP-side*r,Math.max(FALL-o,1.9))*deg))};
const inside={get yaw(){return past()-30},get max(){return Math.max(16,1.1*(globalThis.FIGHT?.rig?.g.dist||0))}},low=()=>6*soft(-.8,-2.6,rock(him())[1]),
 behind=Object.defineProperties({id:'behind',at:[-57.9,-44.15],get r(){return under()?99:-9},get pitch(){return 25-low()},dist:14,fov:52},Object.getOwnPropertyDescriptors(inside)),
 fight=Object.defineProperties({get pitch(){return 31-low()},dist:13,fov:47},Object.getOwnPropertyDescriptors(inside));
// the flooded stair: metres to the right of its mouth and out of it (tools/vista/shore/plan.mjs: TIDE). came: he has been down in the water
const flight=({x,z})=>{const a=x+105.2,b=z+1.4;return[a*.9936-b*.1132,a*.1132+b*.9936]};let came=false;
const near=()=>{const [a,n]=flight(globalThis.FIGHT?.pos??{x:0,z:0}),is=a>-9&&a<(came?20:12)&&n>-5&&n<15;if(!is)came=false;else if(a<.8)came=true;return is},
 mix=(a,b,k)=>a+(b-a)*k,climb=(low,sand,up)=>{const [a]=flight(him());return mix(mix(low,sand,soft(4,11,a)),up,came?soft(.5,6.5,a)*soft(20,11.5,a):0)},
 stair={id:'stair',at:[-105.2,-1.4],get r(){return near()?99:-9},max:24,get pitch(){return climb(27,30,19)},get dist(){return climb(14.5,15,13.5)},get fov(){return climb(52,50,55)},get yaw(){return climb(-32,-30,-74)}};
SHORE.spots.unshift(sight,hall,behind,stair);
SHORE.hunt=new Proxy(SHORE.hunt,{get:(o,k)=>{const w=where();return(w==='hall'?hall:w==='sight'&&him().z<0?sight:under()?fight:o)[k]}});
