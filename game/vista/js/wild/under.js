/* THE GROUND UNDER THE GROUND: the rules of it, without a picture (what is drawn and lit: gpu/wild/under.js; for builders: README.md, The ground under the ground).
   The open country has one height at each place. The dungeons lie beneath it. So he has a LEVEL, up or down, and every question about the ground is answered by the one he is on. It changes in one place only, a DOOR: a line on the floor under a rock that hides him from the eye as he crosses it. Both grounds have the same height there.
   DOORS      id      its name
              to      the stretch behind it, of STRETCHES
              at,dir  metres of the plan: the middle of the line, and which way he goes in
              y,half  how high the floor is there, and how many metres he may walk to each side of the line's middle
              back,on so many metres of level floor before and behind the line, which both grounds have
              needs   the place built by hand it belongs to (gpu/wild/places.js, id): it opens when that stands
              open    true: it is there for every player. false: only with ?under=1 in the address. NO DOOR IS OPENED BEFORE A REAL ROCK HIDES HIM THERE (README.md has the measures)
              rock    the grey stand-in of that rock (js/deep/mouth.js), until there is a real one
   STRETCHES  id: () => its module. It gives make({land,door}) => {
              id, root          its name; everything to be seen of it, in the numbers of the page (land.here), in the game's own surfaces
              ground(x,z)       how high the floor is, a number everywhere: beside the way it goes on level for a metre, or the edge stops him too soon
              closed(x,z,pad)   null, or the name of what stops him there
              under(x,z)        what lies under a boot, as js/wild/land.js has it (rock, earth, sand, water, wood); water(x,z): how high water stands, or null, or left out; hue: its mean colour
              yaw               which way the eye looks there, a number or p => number
              light(p)          {day, fill, exp, fog, belt} where he stands: [r,g,b] of daylight still falling in, [r,g,b] where no lamp reaches, the film's exposure, haze for each metre, the lamp at his belt {color,power,radius,range}
              lamps             its own, at most 20: {pos,color,power,radius,range}
              step(dt,p)        once a picture while he is down there, or left out } */
export const DOORS=[
 {id:'the last step',to:'swallow',at:[-1631.8,1325.5],dir:[-Math.SQRT1_2,Math.SQRT1_2],y:.52,half:1.05,back:2.4,on:2.2,needs:'drowned steps',open:false,rock:()=>import('../deep/mouth.js')}];
export const STRETCHES={swallow:()=>import('../deep/swallow.js')};
/* the doors this page has. None: nothing of all this is loaded */export const doors=Q=>DOORS.filter(d=>d.open||Q.get('under')==='1');
/* A word of somebody else's object (land.ground, world.own.water) that is answered otherwise down there. Places built by hand lay their own word over the same ones when they come in (gpu/steps-wild.js), at any time: so this one is no layer among the others but always the outermost, and whoever lays one on later finds, as what was there before, the word of the country.
   L: {down}. below(was,...), above(was,...): what is said instead; was: the word itself, bound. above left out: as ever */
export const outermost=(o,k,L,below,above)=>{const wrap=u=>{const was=(a,b,c,d,e)=>u.call(o,a,b,c,d,e);return above?(a,b,c,d,e)=>L.down?below(was,a,b,c,d,e):above(was,a,b,c,d,e):(a,b,c,d,e)=>L.down?below(was,a,b,c,d,e):was(a,b,c,d,e)};let f=wrap(o[k]);Object.defineProperty(o,k,{configurable:true,enumerable:true,get:()=>f,set:v=>{f=wrap(v)}})};
export class Level{
 constructor(land,list){this.land=land;this.down=null;/* the stretch he is in, or null */this.doors=list.map(d=>{const [x,z]=land.here(...d.at);return{...d,plan:d.at,x,z,stretch:null,rocks:null}});const L=this,near=(x,z)=>{for(const d of this.doors){if(!d.rocks)continue;const [t,w]=this.at(d,x,z);if(t>-d.back&&t<d.on&&Math.abs(w)<d.half+.2)return d}return null};this.porch=near;
  outermost(land,'ground',L,(was,x,z)=>L.down.ground(x,z),(was,x,z)=>{const d=near(x,z);return d?d.y:was(x,z)});
  outermost(land,'water',L,(was,x,z)=>L.down.water?.(x,z)??null,(was,x,z)=>near(x,z)?null:was(x,z));
  outermost(land,'barred',L,()=>null,(was,x,z)=>near(x,z)?null:was(x,z));
  outermost(land,'way',L,()=>null);outermost(land,'under',L,(was,x,z)=>L.down.under(x,z),(was,x,z)=>near(x,z)?'rock':was(x,z));
  outermost(land,'hue',L,(was,x,z,to=[0,0,0])=>{L.down.hue.forEach((v,i)=>to[i]=v);return to})}
 // where a spot lies to a door: metres in beyond its line, metres beside its middle, more than 0 to the left of who goes in
 at(d,x,z){const a=x-d.x,b=z-d.z,[p,q]=d.dir;return[a*p+b*q,a*q-b*p]}
 /* what stops him, for the page's own closed(): undefined: ask the country */closed(x,z,pad=.24){if(this.down)return this.down.closed(x,z,pad);for(const d of this.doors){const r=d.rocks;if(!r)continue;const [t,w]=this.at(d,x,z);if(Math.abs(t)>8||Math.abs(w)>8)continue;if(r.solid(t,w,pad))return'the rock';/* not before all behind it is ready; and the level floor is free, whatever lay there */if(t>-d.back&&t<d.on&&Math.abs(w)<d.half)return d.stretch?null:t>-1.2?'the rock':null}return undefined}
 /* he has gone from a to b: the door he has crossed, if any */crosses(a,b){for(const d of this.doors){if(!d.stretch||this.down&&this.down!==d.stretch)continue;const [t0,w0]=this.at(d,a.x,a.z),[t1,w1]=this.at(d,b.x,b.z);if(Math.max(Math.abs(w0),Math.abs(w1))>d.half+.4||Math.max(Math.abs(t0),Math.abs(t1))>2)continue;if(this.down?t0>=0&&t1<0:t0<0&&t1>=0)return d}return null}
}
