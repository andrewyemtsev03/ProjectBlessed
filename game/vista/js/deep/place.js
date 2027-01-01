/* THE GREY TRIAL AS A PLACE, for gpu/world.js like any other (js/wild/place.js says what each word is), and what of the fight is said otherwise in it. deep-grey.html asks for it as one asks for a place to roam (places.js). No sun, no moon: a little light of its own for each trial, and in the Breath none but the wave's and the small lamp at his belt */
import * as THREE from 'three';import {frame} from '../pipeline.js';import {stage} from '../fight-cast.js';import {before} from '../fight.js';import {VIEWS} from '../views.js';
import {N} from './numbers.js';import {BREATH,LIFT,TURN,TRIALS,which,ground,yaw,carried} from './ground.js';import {shapes} from './shapes.js';import {Wave} from './wave.js';import {Lift} from './lift.js';import {Live} from './footing.js';import {Eye} from './eye.js';import {Noise} from './noise.js';
/* how bright it is where no lamp reaches */const FILL=[null,[.0035,.0045,.006],[.050,.053,.057],[.046,.054,.050]];
const first=(n=>n>=1&&n<=3?n:1)(parseInt(new URLSearchParams(location.search).get('at')));
/* nothing flies in the air here but what wave.js puts there */class Still{constructor(){this.on=false;this.calls=[];this.drops=[]}step(){}tier(){}draw(){}kick(){}splash(){}}
class Own{static weather(){return new Still()}
 constructor(w){this.w=w;this.soil=true;const c=w.clock;if(c)c.paused=true;/* hero-wade.js: how he goes in water */this.sea={level:(x,z)=>which(x,z)===1?TRIAL.wave.level(x,z):-99,wake:{drop(){},swell(){}}}}
 hour(){return false}resize(){}tier(){}start(){}step(){}before(){}tiles(){}get res(){return{}}}
/* the page's handle on it: window.DEEP */export const TRIAL={n:first,N};
export async function build({assets:Q}){const root=new THREE.Group(),lights=[],parts=shapes(root),wave=TRIAL.wave=new Wave(root,lights),lift=TRIAL.lift=new Lift(parts),grit=await Q.set('snow_02'),lamp=(x,y,z,color,power,range,o={})=>lights.push({pos:[x,y,z],color,power,radius:.5,range,kind:'steady',near:.3,...o});
 /* the shaft of light: straight down, and it goes along with the floor */lamp(0,-90,0,[1,.97,.90],360,34,{on:parts.disc,at:[0,12.5,0],each:1});{const g=LIFT.guard;lamp(LIFT.x+g.dir[0]*9+5,-N.deep+9,LIFT.z+g.dir[1]*9+5,[.72,.84,1],70,22,{shadow:false});const s=LIFT.start;lamp(s[0],8,s[1],[1,.93,.80],90,20)}
 /* the hand: a broad fall of light on the palm, a pale one at the finger's tip, one on the road */const {C,F,R}=TURN;lamp(C[0]-3,17,C[1]+2,[.80,1,.88],620,42);lamp(F[2][0]-3,11,F[2][1]-4,[.9,.97,1],190,25);lamp(R[0][0]-22,12,R[0][1]-5,[1,.93,.82],210,26);
 const s0=TRIALS[first].start,V=VIEWS.wild.rest,own=(x,z)=>ground(x,z);
 const place={id:'deep',own:Own,root,walk:parts.disc.children[0],step:.6,bounds:{min:[-52,-36,-42],max:[146,20,146]},room:{min:[-10,-1,-8],max:[10,5,8]},solids:[],wind:{dir:[-.73,-.68],base:.3,gust:.3,roll:5,start:3},lights,flames:[],fires:[],heat:[],drips:[],spill:[],slides:[],clouds:{size:60,dark:0},falls:[],
  belt:{color:[1,.52,.24],power:10,radius:.08,range:11},torch:{color:[1,.40,.12],flame:2.4,power:22,radius:.055,range:13,body:[.296,.518,24,2,.62],sparks:26},
  hero:{hero_cloth:{cloth:.3,foliage:0,saturation:1.10,tint:[.90,.86,.84],emissive:[0,0,0]},hero_halo:{rough:.58,tint:[2.0,1.75,1.5]}},
  sun:{dir:[-.4,.85,.3],color:[1,1,1],power:0,soft:.03},weather:{kind:'none'},snow:{amount:0,frost:0,glaze:0,map:grit},trail:{depth:0,old:0,paths:[]},fog:{density:.0035,height:30,floor:0,wind:.4,color:[0,0,0],far:[0,0,0],shafts:[0,0,0],reach:30,forward:.3,top:9,veil:{density:0,height:.4,size:5,speed:1}},
  look:{ambient:FILL[first],exp:1.1,bloom:.06,grain:.014,vig:.18,sharp:.3,sat:1,con:1.12,black:.002,shadows:[0,0,0],mids:[0,0,0],highs:[0,0,0],near:1,bounce:0,mirror:.5,air:.22,dust:1,sky:[0,0,0],horizon:[0,0,0],glint:0,aperture:.0012,gameAperture:.0003},
  under:()=>'stone',hear:{place:'ossuary',room:{center:[0,-60,0],radius:11,lamps:[],jars:[],stacks:[],roots:[],dust:[],bones:[],glass:[]}},camera:{game:{start:[s0[0],s0[1]],yaw:yaw(s0[0],s0[1]),pitch:V.pitch,dist:V.dist,fov:V.fov,max:V.max,min:8,lift:V.lift,ahead:1/4.2},inspect:{pos:[12,9,16],target:[1,2,-4],fov:46}},views:{},
  start(world){world.ground=own;world.free=()=>true;wave.start(world);/* as large as in the fights: js/hero.js does it only on their page */const h=stage.hero;if(h&&!h.modelScale){h.modelScale=1.1;for(const m of h.root.children)if(m.isMesh){m.scale.setScalar(1.1);m.position.y=.022*(1-1.1)}}
   const foe=stage.foe;stage.foe={...foe,Mind:function(F){F.arena=new Live(world);return new foe.Mind(F)}};stage.closed=true;stage.spots={get first(){return TRIALS[TRIAL.n].start},get again(){return TRIALS[TRIAL.n].start}};before.unshift(async F=>sets(F,world))}};
 return place}
/* the fight, as soon as it can be played */
function sets(F,world){const {wave,lift}=TRIAL,eye=TRIAL.eye=new Eye(F,lift),noise=new Noise(()=>!!F.V.ear.off||F.paused);F.v=F.hero.v;F.views=eye;
 /* his body is stepped as if the floor stood still, and then carried to where it is: else his boots would stay behind in the air */const h=F.hero,body=h.body0;let o=0;h.body0=(dt,t,w,...a)=>{o=carried(h.p.x,h.p.z);if(!o)return body(dt,t,w,...a);const still=w.deep_??=Object.create(w,{ground:{value:(x,z)=>w.ground(x,z)-o}});h.p.y-=o;try{return body(dt,t,still,...a)}finally{h.p.y+=o}};
 /* the sea holds him back */const go=F.hero1.bind(F);F.hero1=(dt,ix,iz)=>{const k=TRIAL.n===1&&F.state!=='dodge'?wave.pace:1;return go(dt,ix*k,iz*k)};
 const step=F.step;F.step=(dt,t,ix,iz)=>{if(dt>0&&!F.paused){const n=TRIAL.n;lift.step(dt,F,n===2);wave.step(dt,F,n===1,world);noise.step(t,wave.blows||0,wave.near||0,n===2&&lift.moves?1:0);const c=FILL[n],a=frame.uSkyA.value;a.set(...c)}[ix,iz]=eye.steer(ix,iz);return step.call(F,dt,t,ix,iz)};
 /* he wakes, or comes: everything in that trial begins anew */const reset=F.reset;F.reset=s=>{reset.call(F,s);TRIAL.begins()};
 TRIAL.begins=()=>{const n=TRIAL.n;if(n===1)wave.begin(BREATH.near(F.pos.x,F.pos.z)?.s??0);if(n===2){lift.begin(F);F.pos.y=0}eye.t=0;eye.leads=false;TRIAL.on?.(n)};
 TRIAL.go=n=>{if(!TRIALS[n])return;TRIAL.n=n;F.reset(TRIALS[n].start)};TRIAL.F=F;TRIAL.begins();TRIAL.ready=true}
