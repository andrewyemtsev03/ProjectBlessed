/* THE GROUND UNDER THE GROUND: the rules of it, without a picture (what is drawn and lit: gpu/wild/under.js; for builders: README.md, The ground under the ground).
   The open country has one height at each place. The dungeons lie beneath it. So he has a LEVEL, up or down, and every question about the ground is answered by the one he is on. It changes in one place only, a DOOR: a line on the floor under a rock that hides him from the eye as he crosses it. Both grounds have the same height there.
   Down there the dungeons are one net of STRETCHES (js/deep/net.js, made out of the build sheet). Two stretches meet at a NODE; who stands in one has its neighbours round him as soon as he is near their node, and walks over from one into the other without noticing. A stretch may have as many doors as it likes.
   DOORS      id      its name
              to,node the stretch behind it, and which of its nodes the door is
              skip    so many points of the sheet, counted from that node, are left out: the way sets out from the door instead
              at,dir  metres of the plan: the middle of the line, and which way he goes in
              y,half  how high the floor is there, and how many metres he may walk to each side of the line's middle
              back,on so many metres of level floor before and behind the line, which both grounds have
              needs   the place built by hand it belongs to (gpu/wild/places.js, id): it opens when that stands. Left out: the ground there is enough
              open    true: it is there for every player. false: only with ?under=1 in the address. NO DOOR IS OPENED BEFORE A REAL ROCK HIDES HIM THERE (README.md has the measures)
              rock    the module with mouth(door,land,env) => {both, up, below, solid(t,w,pad)?, clears?, runs?, lamps?, rays?, sea?, leaves?}   runs: as a stretch's; lamps: burn while it is seen from below; rays(): a lighter copy for the light; sea, leaves: gpu/wild/under-shore.js, under-leaves.js   both: the rock, seen from above and from below; up, below: only from there; solid: what of it stops him; clears: names of the kit (js/wild/dress/kit.js) that are taken away for it. env: {assets,dress,sets,squares}, what of the country stands round it, so that the same pieces can be shown from below (deep/mouth.js: before; deep/dry-mouth.js)
   STRETCHES  id: () => its module, for those that have one. The others are made in plain grey straight from the sheet (js/deep/grey.js). A module gives make({land,id,sheet,doors,open,beyond,leads}) =>
     what it is given    sheet: its line in NET    doors: those of DOORS that lead into it, with x and z in the numbers of the page    open(node): does a stretch stand behind that node now    beyond(node): the line in NET of the stretch that goes on there    leads(door): can he go up there now    assets, dress: for real pieces (js/deep/pieces.js)
     what it gives       {
              id, root          its name; everything to be seen of it, in the numbers of the page (land.here), in the game's own surfaces
              ground(x,z)       how high the floor is, a number everywhere: beside the way it goes on level for a metre, or the edge stops him too soon
              closed(x,z,pad)   null, or the name of what stops him there. At a node behind which a stretch stands (open) its own floor goes on for a metre
              under(x,z)        what lies under a boot, as js/wild/land.js has it (rock, earth, sand, water, wood); hue: its mean colour
              yaw               which way the eye looks there, a number or p => number. Toward a node or a door with another view it is turned by itself
              light(p)          {day, fill, exp, fog, belt} where he stands: [r,g,b] of daylight still falling in, [r,g,b] where no lamp reaches, the film's exposure, haze for each metre, the lamp at his belt {color,power,radius,range}. Runs over into the next stretch's at a node
              lamps             as many as it likes: {pos,color,power,radius,range, mist: 0 to 1, how much of it is seen in the haze, move, gust ..}. The nearest 27 burn. They count for nothing above ground
              water(x,z)        how high water stands, or null. Left out: none he can walk in
              waters            what is drawn of it: [{x,z,r,y, body: metres to its bed where nothing else is seen, swirl, flow:[x,z], glow:[r,g,b], tint:[r,g,b]}] level rounds of water, x and z in the numbers of the page. Who wants another shape lets floor and walls cut it
              runs              water that runs down a slope, a stair or a wall: gpu/wild/under-breath.js, Runs. A stretch of the Breath that says nothing of it has what the wave leaves behind; []: none
              foam, veins       of the Breath: false: its builder has made the shining edges of the ribs, or the pale veins in the floor, himself. The wave itself asks him nothing: it goes by the sheet (js/deep/breath.js)
              moving            groups of what moves there, not in root; the module sets their place in step
              packs, chests     instead of the sheet's: [{id,kind,at:[x,z],y,r,size}] and [{id,at:[x,z],y,yaw,gold,chance}] in metres of the plan (gpu/wild/under-life.js)
              sound             see js/wild/under-snd.js
              step(dt,p)        once a picture while it stands there, or left out } */
import {NET,MEET} from '../deep/net.js';export {NET,MEET};
export const DOORS=[
 {id:'the last step',to:'swallow',node:'mouth_breath',at:[-1631.8,1325.5],dir:[-Math.SQRT1_2,Math.SQRT1_2],y:.52,half:1.05,back:2.4,on:2.2,needs:'drowned steps',open:false,rock:()=>import('../deep/mouth.js')},
 /* the floor of the pit at the camp goes on level under the real rock over its door (kit.js: rock_door), as far as [-503]. Only the slab that shuts it is in the way */
 {id:'the dry stair',to:'dry_stair',node:'mouth_deep',skip:2,at:[-501.1,1667.5],dir:[-1,0],y:12.5,half:1.5,back:3.4,on:1.9,open:false,rock:()=>import('../deep/dry-mouth.js')}];
export const STRETCHES={swallow:()=>import('../deep/swallow.js')},grey=()=>import('../deep/grey.js');
/* the doors this page has. None: nothing of all this is loaded */export const doors=Q=>DOORS.filter(d=>d.open||Q.get('under')==='1');
/* A word of somebody else's object (land.ground, world.own.water) that is answered otherwise down there. Places built by hand lay their own word over the same ones when they come in (gpu/steps-wild.js), at any time: so this one is no layer among the others but always the outermost, and whoever lays one on later finds, as what was there before, the word of the country.
   L: {down}. below(was,...), above(was,...): what is said instead; was: the word itself, bound. above left out: as ever */
export const outermost=(o,k,L,below,above)=>{const wrap=u=>{const was=(a,b,c,d,e)=>u.call(o,a,b,c,d,e);return above?(a,b,c,d,e)=>L.down?below(was,a,b,c,d,e):above(was,a,b,c,d,e):(a,b,c,d,e)=>L.down?below(was,a,b,c,d,e):was(a,b,c,d,e)};let f=wrap(o[k]);Object.defineProperty(o,k,{configurable:true,enumerable:true,get:()=>f,set:v=>{f=wrap(v)}})};
export class Level{
 constructor(land,list){this.land=land;this.down=null;/* the stretch he is in, or null */this.here=new Set();/* and all that stand round him, his own among them */this.doors=list.map(d=>{const [x,z]=land.here(...d.at);return{...d,plan:d.at,x,z,rocks:null,ready:false}});const L=this;
  outermost(land,'ground',L,(was,x,z)=>L.whose(x,z).ground(x,z),(was,x,z)=>{const d=L.porch(x,z);return d?d.y:was(x,z)});
  outermost(land,'water',L,(was,x,z)=>{const w=L.whose(x,z).water?.(x,z)??null,t=L.sea_?.on?L.sea_.B.level(x,z):null;return t===null?w:Math.max(t,w??-900)},(was,x,z)=>L.porch(x,z)?null:was(x,z));
  outermost(land,'barred',L,()=>null,(was,x,z)=>L.porch(x,z)?null:was(x,z));
  outermost(land,'way',L,()=>null);outermost(land,'under',L,(was,x,z)=>L.whose(x,z).under(x,z),(was,x,z)=>L.porch(x,z)?'rock':was(x,z));
  outermost(land,'hue',L,(was,x,z,to=[0,0,0])=>{L.down.hue.forEach((v,i)=>to[i]=v);return to})}
 // whose floor that is: his own stretch's, and only where that has none the neighbour's
 whose(x,z){const s=this.down;if(this.here.size>1&&s.closed(x,z,0))for(const o of this.here)if(o!==s&&!o.closed(x,z,0))return o;return s}
 // where a spot lies to a door: metres in beyond its line, metres beside its middle, more than 0 to the left of who goes in
 at(d,x,z){const a=x-d.x,b=z-d.z,[p,q]=d.dir;return[a*p+b*q,a*q-b*p]}
 // the door whose level floor that is
 porch(x,z){for(const d of this.doors){if(!d.rocks)continue;const a=x-d.x,b=z-d.z;if(a*a+b*b>64)continue;const [t,w]=this.at(d,x,z);if(t>-d.back&&t<d.on&&Math.abs(w)<d.half+.2)return d}return null}
 /* where nobody goes but he: on both grounds the level floor under the rock. A creature that is after him stops before it */sill(x,z){for(const d of this.doors){if(!d.rocks)continue;const [t,w]=this.at(d,x,z);if(Math.abs(w)<d.half+.7&&t>-d.back-.3&&t<d.on+.8)return d}return null}
 /* what stops him, for the page's own closed(): undefined: ask the country */closed(x,z,pad=.24){if(this.down){const r=this.down.closed(x,z,pad);if(r)for(const s of this.here)if(s!==this.down&&!s.closed(x,z,pad))return null;return r}for(const d of this.doors){const r=d.rocks;if(!r)continue;const [t,w]=this.at(d,x,z);if(Math.abs(t)>8||Math.abs(w)>8)continue;if(r.solid?.(t,w,pad))return'the rock';/* not before all behind it is ready; and the level floor is free, whatever lay there */if(t>-d.back&&t<d.on&&Math.abs(w)<d.half)return d.ready?null:t>-1.2?'the rock':null}return undefined}
 /* he has gone from a to b: the door he has crossed, if any */crosses(a,b){for(const d of this.doors){if(!d.rocks||(this.down?this.down.id!==d.to:!d.ready))continue;const [t0,w0]=this.at(d,a.x,a.z),[t1,w1]=this.at(d,b.x,b.z);if(Math.max(Math.abs(w0),Math.abs(w1))>d.half+.4||Math.max(Math.abs(t0),Math.abs(t1))>2)continue;if(this.down?t0>=0&&t1<0:t0<0&&t1>=0)return d}return null}
}
