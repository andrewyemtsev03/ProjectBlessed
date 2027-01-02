/* WHO LIVES IN THE OPEN COUNTRY: the packs of the build sheet (js/wild/dress/sheet.js: packs) along the stretches that are dressed. They come and go with their ground:
     LOAD    metres from him at which the animal itself is fetched, once for its kind, and its shaders are made, one body a picture
     COME    a pack is there, each on its seat, long before he can see that far
     GO      it is taken away again. Who is dead stays dead, a cleared ground stays empty for as long as the page is open
   How they live, hunt and die are the rules of every place one can roam: js/roam.js, roam-pack.js, roam-beast.js and the kind's own file.
   A NEW KIND: its line in KINDS (js/roam-places.js), and here which name of the sheet it is. Until then its spots stay empty. Another place, size or kind for one pack: a line in the stretch's own file, packs:{road_hogs:{at:[x,z],r:5,size:3}}, or null for not at all. true: a pack of the sheet on ground that is not dressed yet
   HAULERS go in pairs with a rope: an even size, and some 14 m of flat ground. Their herd ties its pairs once, for a place that is all there from the start; here ties() and frees() do it pack by pack, each pair with a rope nobody else holds
   WHO STANDS ALONE (roam-lone.js; names of ALONE): one body, made when he comes within LOAD of its spot, and it stays: his wounds are his until the page is left. Beyond GO it is only not drawn. yaw: which way he looks as he waits (0 south, in radians)
   in: the place built by hand he belongs to (gpu/wild/places.js, id): he comes only when that stands, for its slabs and its tide are what he fights with. A chest can have it too, and stands on the place's own ground then; dry: it can only be opened while no water stands there
   trees: what apes climb there, [x, z, how thick, how high, leaning to x and z with every metre]
   CHESTS: `chests` of a stretch: [{id, at: [x, z], yaw: degrees, after, gold, chance}], the hidden ones of every place one can roam (js/roam-chest.js), made when he first comes near one of them. after: whose kill opens it (the id of a lone one): until then it cannot be opened
   SHELL DIVERS have a shell each (`shells`), brought in with its own man; they want water .55 to .61 m deep four metres from the beach (`troughs` of a shore, soil.js): less and they cannot go under, more and nobody can stand there
   OTTERS swim a round of their own (`swim`, [x, z] in metres of the plan, a closed line of 18 m or more in water over .6 m deep); what else they need stands at the top of roam-otter.js
   ROPE MEN have a sling and hook each (`lines`), which is brought in with its own man; some 12 m of even ground, and less than 14 m from a pack of Haulers the two wake as one watch */
import {KINDS,ALONE} from '../roam-places.js';import {Lone,castLone} from '../roam-lone.js';import {stage} from '../fight-cast.js';import {kindOf} from '../roam.js';import {Chests} from '../roam-chest.js';import {STRETCHES,TILE} from './dress/plan.js';import {SHEET} from './dress/sheet.js';
export const WHO={'Tusk hogs':'hog','Barn hogs':'barnhog','Haulers':'hauler','Rope men':'ropeman','The Quarry King':'quarryking','The Foreman':'foreman','Bough apes':'ape','Ford crabs':'fordcrab','Palm thieves':'palmthief','Shell divers':'shelldiver','The Hermit':'hermit','River otters':'otter'},LOAD=220,COME=150,GO=190,/* these go into deep water (footing.js: swims) */SWIM=new Set(['otter']);
const rest=()=>new Promise(f=>requestAnimationFrame(f)),far=(a,b)=>Math.hypot(a.at[0]-b.at[0],a.at[1]-b.at[1]);
const ALL=Object.values(SHEET).flatMap(s=>s.packs);
export const GROUNDS=STRETCHES.flatMap(s=>{const L=(s.sheet||[]).flatMap(id=>SHEET[id].packs);return[...L,...ALL.filter(p=>s.packs?.[p.id]&&!L.includes(p))].map(p=>{const own=s.packs?.[p.id];return own===null?null:{id:p.id,kind:WHO[p.kind]||p.kind,at:p.at,r:p.r,size:p.count,...own}}).filter(Boolean)});
/* hidden chests, in metres of the plan */export const CHESTS=STRETCHES.flatMap(s=>s.chests||[]);
export class Packs{
 // env: {land, dress, world, ctx, warm}: warm(object) makes its shaders while nobody sees it
 constructor(F,env){Object.assign(this,env);this.F=F;this.M=F.him;this.list=GROUNDS.filter(g=>Object.hasOwn(KINDS,g.kind)).map(g=>({...g,left:g.size}));this.lone=GROUNDS.filter(g=>Object.hasOwn(ALONE,g.kind)).map(g=>({...g}));this.kinds=new Map();this.t=0;this.blocks=[]}
 /* the chests: one set for all of the country, for they share their coins and their light. Their number on the glass is left away: nobody has been told how many there are */
 async hides(){const W=this.world,place=Object.create(W.place,{solids:{value:this.blocks}}),C=await Chests.make({ctx:this.ctx,place,at:CHESTS.map(c=>{const [x,z]=this.land.here(...c.at),g=c.after&&this.lone.find(g=>g.id===c.after);return{...c,x,z,yaw:(c.yaw||0)/57.29578,shut:g?()=>!g.lone?.dead:c.in?()=>!this.stood(c.in)||c.dry&&this.land.deep(x,z)>.06:null}}),gold:[20,45],name:''});C.enter(W);await this.warm(C.root);this.M.chests=C;C.begin(this.F,this.M);C.box.style.display='none';this.sunk=C.all.filter(c=>c.at.in);for(const c of this.sunk)c.root.visible=false}
 // does that place stand yet
 stood(id){return!!this.sets?.some(s=>s.id===id&&s.state==='stands')}
 // chests of a place built by hand: its ground is there only now
 lands(){this.sunk=this.sunk.filter(c=>{if(!this.stood(c.at.in))return true;c.y=this.land.ground(c.at.x,c.at.z);c.root.position.y=c.y-.01;c.root.visible=true;c.root.updateMatrixWorld(true);return false})}
 // the squares of ground it stands on have their trees and stones
 laid(g){const D=this.dress;for(const a of[-1,1])for(const b of[-1,1]){const k=Math.floor((g.at[0]+a*(g.r+6))/TILE)+','+Math.floor((g.at[1]+b*(g.r+6))/TILE);if(D.has.has(k)&&!D.tiles.get(k)?.d)return false}return true}
 // so many of a kind can be there at once: that many bodies are made, and lent to one pack after the other
 most(id){const L=this.list.filter(g=>g.kind===id);return Math.max(...L.map(g=>L.reduce((n,h)=>n+(far(g,h)<2*GO?h.size:0),0)))}
 async fetch(id){const k=await kindOf(id),n=this.most(id);k.herd=await k.table.load({ctx:this.ctx,place:this.world.place,n});const H=k.herd.herd,own=n=>Array.isArray(H?.[n])?H[n]:null/* an otter's `lines` is something it does */,L=H?.L,R=own('ropes'),N=own('lines'),S=own('shells'),root=new Set();const show=(r,on)=>{r.visible=on};
  /* one a picture: each body has corners and shaders of its own */if(L){for(const [i,r] of L.entries()){const rope=i%2?null:R?.[i>>1];H.L=[r];if(R)H.ropes=rope?[rope]:[];if(N)H.lines=[N[i]];if(S)H.shells=[S[i]];k.herd.enter?.(this.world);H.L=L;if(R)H.ropes=R;if(N)H.lines=N;if(S)H.shells=S;for(const b of [r,...rope?.b||[],...N?[N[i].b]:[],...S?[S[i].b]:[]]){root.add(b.root);await this.warm(b.root);show(b.root,false)}await rest()}if(R)H.pairs=[]}else k.herd.enter?.(this.world);
  this.M.brings(k);k.free=Array.from({length:n},(_,i)=>i);return k}
 come(g,k){const n=g.left,[x,z]=this.land.here(...g.at),slots=k.free.splice(0,n),L=k.herd.herd?.L;/* a body that was another's before. Where the figure is itself the body (otters, crabs) its one listener is the herd's and stays */if(L)for(const i of slots){const r=L[i];if(r.fn&&r.r!==r)r.fn.length=0;r.reset?.()}
  const M=this.M,land=M.land,S=this.F.arena.swims;if(SWIM.has(g.kind))M.land=this.wet??=Object.create(land,{y:{value:(x,z)=>S.y(x,z)},on:{value:(x,z,r)=>S.on(x,z,r)},keep:{value:(p,r,w)=>S.keep(p,r,w)},line:{value:(a,b,c,d)=>S.line(a,b,c,d,.45)},path:{value:(a,b,c,d)=>M.paths-->0?S.path(a,b,c,d,.45):undefined}});
  try{g.pack=M.settles({a:{id:g.id,x,z,r:g.r,...(g.swim?{swim:g.swim.map(([a,b])=>this.land.here(a,b))}:{}),...(g.trees?{trees:g.trees.map(([a,b,...w])=>[...this.land.here(a,b),...w])}:{})},k,n,slots})}finally{M.land=land}g.slots=slots;this.ties(g.pack.all,k.herd.herd);for(const b of g.pack.all)if(!b.absent)b.b?.hide?.(false);this.F.arena.readies?.(x,z,g.r+12);const c=this.M.count;if(!g.known){g.known=true;c.packs++;c.beasts+=n}}
 /* one who stands alone: his body, its shaders one piece after the other while nobody is near, and only then is he there */
 async stands(g){const kind=(await ALONE[g.kind]()).default,[x,z]=this.land.here(...g.at),W=this.world,a=await castLone({ctx:this.ctx,place:W.place},kind,{x,z,yaw:g.yaw??0},g.id),had=new Set(W.solid.children),was=stage.enemy;stage.enemy=a.body;try{a.m.enter?.(W,stage)}finally{stage.enemy=was}
  const all=new Set([a.body.root,...W.solid.children.filter(c=>!had.has(c))]),seen=[...all].map(r=>[r,r.visible]);for(const r of all)r.visible=false;for(const r of all){r.visible=true;await this.warm(r);r.visible=false;await rest()}for(const [r,v] of seen)r.visible=v;
  const M=this.M,l=new Lone(M,a);l.attach(this.F.fx);M.alone=[...M.alone,l];M.count.lone++;g.lone=l;g.all=[...all];this.F.arena.readies?.(x,z,24)}
 // near enough to be drawn or not
 shows(g,on){if(on===(g.on??true))return;g.on=on;if(on)for(const [r,v] of g.seen)r.visible=v;else{g.seen=g.all.map(r=>[r,r.visible]);for(const r of g.all)r.visible=false}}
 // the ropes of one pack: those no other pair holds
 ties(all,H){if(!H?.ropes)return;const was=H.pairs,own=H.ropes;H.ropes=own.filter(r=>!was.some(p=>p.rope===r));H.ties(all);H.pairs=[...was,...H.pairs];H.ropes=own}
 frees(all,H){if(!H?.ropes)return;H.loose=H.loose.filter(o=>!all.includes(o.q));H.pairs=H.pairs.filter(p=>{if(!all.includes(p.a)&&!all.includes(p.b))return true;p.rope.hide(0);p.rope.hide(1);p.rope.whole();return false})}
 go(g,k){g.left=g.pack.live.length;this.frees(g.pack.all,k.herd.herd);this.M.lifts(g.pack);k.free.push(...g.slots);g.pack=g.slots=null}
 step(dt){this.F.arena.step?.();if((this.t-=dt)>0)return;this.t=.4;const p=this.F.pos,[x,z]=this.land.plan(p.x,p.z);if(!this.hid&&CHESTS.some(c=>Math.hypot(c.at[0]-x,c.at[1]-z)<LOAD)){this.hid=true;this.hides().catch(e=>console.error('No chests: '+e.message))}if(this.sunk?.length)this.lands();for(const g of this.lone){const d=Math.hypot(g.at[0]-x,g.at[1]-z);if(!g.asked){if(d<LOAD&&(!g.in||this.stood(g.in))){g.asked=true;this.stands(g).catch(e=>console.error('No '+g.kind+': '+e.message))}}else if(g.lone)this.shows(g,d<(g.on===false?COME:GO))}for(const g of this.list){const d=Math.hypot(g.at[0]-x,g.at[1]-z)-g.r,k=this.kinds.get(g.kind);
   if(!k){if(d<LOAD&&g.left){this.kinds.set(g.kind,{});this.fetch(g.kind).then(k=>this.kinds.set(g.kind,k),e=>console.error('No '+g.kind+': '+e.message))}continue}if(!k.free)continue;
   if(!g.pack){if(d<COME&&g.left&&k.free.length>=g.left&&this.laid(g))return this.come(g,k)}else if(d>GO&&g.pack.mode!=='hunt')this.go(g,k)}}
 // metres from there to the nearest ground on which one still lives
 near(x,z){return Math.min(1e9,...this.lone.filter(g=>!g.lone?.dead).map(g=>Math.hypot(g.at[0]-x,g.at[1]-z)-g.r),...this.list.filter(g=>g.pack?g.pack.mode!=='gone':g.left).map(g=>Math.hypot(g.at[0]-x,g.at[1]-z)-g.r))}
}
