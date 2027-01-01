/* WHERE THE EYE STANDS AT THE SEA CAVE, behind the fall of the glade, and on the flooded stair behind the arrival cove. At the cave the rock is five to six metres high on every side of him, and nothing opens for his sake: so the eye goes to where it can see him.
     sight   before the mouth: from the bay, looking level into the arch, with the headland, its pools and the hills on both sides: what one sees of the island first, coming out. The farther in he goes the lower it is, and he is seen under the vault for as long as may be
     behind  the hollow under the slab of the glade, where he steps in through the falling water: seen from the clearing that stands before him, so the eye goes round to the side on which he is and looks in past it
     hall    behind the arch: it hangs over the back edge of it, above all the rock, and stays there. It only turns and tilts after him, and looks on past him to the gateway; close under the arch it looks at him alone
     stair   he comes up out of the rock: down in the water the eye shows him the mouth, and while he climbs it goes round behind his back and lower, until the whole shore lies before him, the temple in the middle, the sea at his right. It stays so at the head of the steps and out on the sand, and only then goes over into the view of the beach, slowly. Who comes to the steps from the beach sees them as he saw the beach: this is for him who has been below
   Spots like those in views.js (SHORE), and before them: r says which of them holds him. Who is hunted into the cave is seen from the same places there: from where the beach shows a fight the arch would stand in between. To tune: the numbers. tools/vista/shore/hidden.mjs says where rock hides him */
import {SHORE} from './views.js';
/* LATE: every view runs on a spring, and for somebody who runs that one is so many seconds behind: what is asked for here is asked for the place where he will be by then */
const EYE=[96.1,8.6,-2.1],LOOK=[100.3,-10],LATE=.5,SOON=.2,soft=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)},deg=180/Math.PI;
const him=(s=LATE)=>{const F=globalThis.FIGHT,p=F?.pos??{x:97.6,y:.8,z:-5.4},[a,b]=F?.vel??[0,0];return{x:p.x+a*s,y:p.y,z:p.z+b*s}};
// from EYE to a point between him and LOOK, in the numbers of the rig (camera.js): how steep, how far, which way, and how far beside him it looks
const over=()=>{const p=him(),k=.44+.28*soft(-3,-5.5,p.z),ox=(LOOK[0]-p.x)*k,oz=(LOOK[1]-p.z)*k,x=EYE[0]-p.x-ox,y=EYE[1]-p.y-.95,z=EYE[2]-p.z-oz,r=Math.hypot(x,z);return{pitch:Math.atan2(y,r)*deg,dist:Math.hypot(r,y),yaw:Math.atan2(x,z)*deg,ox,oz}};
// which of the two: in the hall, before it, neither. In the east, behind the thicker leg of the arch, the hall begins sooner. Once at one of them he has to go a little farther to be out of it, as everywhere, or the eye would swing to and fro with somebody who walks along the line
let was='';const where=()=>{const {x,z}=globalThis.FIGHT?.pos??{x:97.6,z:-5.4};return was=z>-11&&z<0&&Math.hypot(x-97.6,z+5.4)<8&&him(SOON).z<(was==='hall'?-2.6:-3.4)+1.7*soft(98.4,100.6,x)?'hall':Math.hypot(x-96,z-8.2)<(was==='sight'?10.2:8.2)||z<1&&z>-5&&x>91&&x<102?'sight':''};
export const sight={id:'sight',at:[96,8.2],get r(){return where()==='sight'?99:-9},get pitch(){return 24-8*soft(2.5,-3,him().z)},dist:17,fov:56,yaw:0,max:28},
 hall={id:'hall',at:[97.6,-5.4],get r(){return where()==='hall'?99:-9},fov:60,/* the wheel: hardly farther out, for there is the arch. Never less than the view has come in by now, or it would pull him up close for good */get max(){return 1.15*Math.max(11,globalThis.FIGHT?.rig?.g.dist||0)},get pitch(){return over().pitch},get dist(){return over().dist},get yaw(){return over().yaw},get ox(){return over().ox},get oz(){return over().oz}};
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
