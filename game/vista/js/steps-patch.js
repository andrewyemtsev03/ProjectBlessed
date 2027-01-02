/* THE DROWNED STEPS SET INTO THE OPEN COUNTRY: the same ground, stones, leaves, sea and tide the page of its own has (js/place-steps.js), in the form gpu/wild/patch.js asks of a place built by hand. Two lines of gpu/wild/main.js bring it in, where the test place stands now:
     const {steps}=await import('../../js/steps-patch.js');sets.push(new Patch(await steps(as,land,world),env))
   What that form has no word for yet is hung on the page's own objects from here, each thing on one that is there already, as the Hermit's wave does it (gpu/hermit-wave.js, enter). Nothing of it is heard before the place stands, nor outside its rim:
     land.ground, water, barred, under, hue     he walks on slabs and treads, which are no ground of the net; the tide is water there; and what may not be walked says the place (W of js/steps-land.js)
     world.own.water, before, step, known       its sea lies over the sea of the country, within its rim (gpu/steps-sea.js: into). Over the last metres before the rim its tide runs out to nothing and the one sea goes over into the other
     world.own.plants                           its leaves are taken in when he comes within NEAR metres and given back beyond AWAY
     world.place.slab, depth, setTide, tides    what the Hermit asks for (js/hermit-rules.js), here in the numbers of the page
   Its numbers: everything of it counts from its own middle, anchors.at in the plan. [X,Z] is where that lies in the page
   What the plan has to have before: tools/vista/steps/README.md, For the open country */
import * as THREE from 'three';import {surface} from './material.js';import {land as ground} from './steps-land.js';import {Tide,HIGH,edge} from './steps-tide.js';import {things,ropes,DRY} from './steps-things.js';import {plants} from './shore-plants.js';import {grounds} from './wild/grounds.js';import {landing,stone,oak,hemp,HERE,TIDE} from '../gpu/steps-paint.js';import {Sea,FILES as SEA} from '../gpu/steps-sea.js';
const D='assets/steps/',O='assets/shore/',BASE=new URL('../'+D,import.meta.url),/* so far inside its rim its own word holds; outside that the ground is the one both share */RIM=5.2,NEAR=300,AWAY=360,/* from how far its sea is drawn */SEEN=70;
export async function steps(as,land,world){const tide=new Tide(),about=as.json(D+'anchors.json'),g=world.g,own=world.own;
 const [G,A,standing,garden,T,relief,ripple,foam,swell,trunk,rock]=await Promise.all([ground(BASE,about,tide),about,as.json(D+'things.json').then(t=>things(as,t.things,stone)),as.json(D+'plants.json'),grounds(),...['relief','ripple','foam','swell'].map(n=>as.tex(O+n+'.avif')),as.glb(O+'trunk.glb',{...DRY,tint:[.80,.84,.78]}),as.glb(O+'rock.glb',{...DRY,tint:[.72,.78,.82],paint:stone({moss:.7,rock:1})}),g.load(SEA)]);
 const [X,Z]=land.here(...A.at),[HX,HZ]=tide.half=A.half,maps={...G.maps(),...T,relief,ripple,foam,swell},W=plants(garden.plants,G.ground,trunk,rock);HERE.set(X,Z);
 /* metres to the rim, minus outside */const rim=(a,b)=>Math.min(HX-Math.abs(a),HZ-Math.abs(b));
 /* how far he can still walk. The way from the north goes on through the rim */const way=A.way.line,free=(a,b)=>{let w=G.pick('W',a,b);if(b<-30)for(let i=1;i<way.length;i++){const [p,q]=way[i-1],[r,s]=way[i],u=r-p,v=s-q,t=Math.min(1,Math.max(0,((a-p)*u+(b-q)*v)/(u*u+v*v)));w=Math.max(w,2.2-Math.hypot(a-p-u*t,b-q-v*t))}return w};
 let on=false,near=false,pages=null;
 const kind=(a,b)=>G.kind(a,b)>0,sand=[.40,.31,.22],old=[.19,.185,.165];
 /* ---- what the land says there ---- */const says={ground:G.ground,water:(a,b)=>{const y=tide.height(a,b);return y>G.ground(a,b)?y:null},barred:()=>null,under:(a,b)=>G.depth(a,b)>.04?'water':kind(a,b)?'rock':G.pick('J',a,b)>.5?'leaves':'sand',hue:(a,b,to=[0,0,0])=>{const j=G.pick('J',a,b),c=kind(a,b)?old:sand,w=land.kinds.mean(a+A.at[0],b+A.at[1],9,1);for(let i=0;i<3;i++)to[i]=c[i]+(w[i]-c[i])*j;return to}};
 for(const [k,f] of Object.entries(says)){const was=land[k];land[k]=function(x,z,...r){const a=x-X,b=z-Z;return on&&rim(a,b)>RIM?f(a,b,...r):was.call(this,x,z,...r)}}
 /* ---- its sea, and who stirs it ---- */const boxes=standing.filter(m=>/^(mangrove|hull|cliff|spur|rockfall|hollow|laststep)$/.test(m.name)).map(m=>new THREE.Box3().setFromObject(m)).filter(b=>b.min.y<.3).map(({min:a,max:b})=>[a.x+X,a.z+Z,b.x+X,b.z+Z]);
 const sea=new Sea({g,own,get subject(){return world.subject},place:{maps,wades:boxes,land:{pick:(k,x,z)=>G.pick(k,x-X,z-Z)},tides:{numbers:f=>tide.numbers(f,X,Z)}}},{into:true}),{water,before,step,known}=own;
 own.water=function(e,t,room,tD,prev){const out=water.call(this,e,t,room,tD,prev);if(on&&near&&out){const p=this.w.pipe;sea.draw(e,t,tD,p.g2,t.aoZ[t.taa.indexOf(prev)],p.g3,out)}return out};
 own.before=function(e,...r){before.call(this,e,...r);if(on&&near)sea.before(e)};
 own.step=function(dt,t,...r){step.call(this,dt,t,...r);tide.step(dt,t);TIDE.set(tide.level,HIGH*tide.wet,tide.v,edge(tide.v));if(near)sea.step(dt)};
 own.known=function(o,...r){const q=known.call(this,o,...r);sea.wake.joins(o);return q};
 /* ---- what the Hermit asks for ---- */const there=f=>(x,z)=>{const a=x-X,b=z-Z;return on&&rim(a,b)>RIM?f(a,b):undefined};Object.assign(world.place,{tides:tide,setTide:v=>{tide.drive(v)},slab:there(kind),depth:(x,z)=>there(G.depth)(x,z)??land.deep(x,z)});
 /* the leaves, in the numbers of the page */const F=W.fronds;for(let i=0;i<F.length;i+=16){F[i]+=X;F[i+2]+=Z;F[i+12]+=X;F[i+13]+=Z}
 return{id:A.id||'drowned steps',at:A.at,half:A.half,/* as fine as the ground it has by itself, or the sand would look through the glass of the Last Step */cell:.25,band:14,hue:sand,light:{},sign:1,tide,sea,anchors:A,
  height:(a,b)=>G.pick('V',a,b),more:landing(maps,A.at),
  async things(){const q=new THREE.Group();q.add(...W.meshes,...standing,ropes(A.ropes,G.ground,surface,{oak,hemp}));return q},
  /* its light copy is one for the whole place, and a hundred and eighty metres of it at a hand's breadth would be too much for the card: half a metre is enough for points that hang 1.2 m apart */coarse(l){return Object.getPrototypeOf(this).coarse.call(this,l,.5)},
  closed(x,z,pad=.24){if(!on)return null;const a=x-X,b=z-Z;return rim(a,b)>RIM&&free(a,b)<pad-.24?this.id:null},
  step(p){Object.getPrototypeOf(this).step.call(this,p);on=this.state==='stands';if(!on)return;const d=this.away(p);near=d<SEEN;if(!pages&&d<NEAR)pages=own.plants.take(F);else if(pages&&d>AWAY){own.plants.give(pages);pages=null}}}}
