/* WHO LIVES IN THE OPEN COUNTRY: the packs of the build sheet (js/wild/dress/sheet.js: packs) along the stretches that are dressed. They come and go with their ground:
     LOAD    metres from him at which the animal itself is fetched, once for its kind, and its shaders are made, one body a picture
     COME    a pack is there, each on its seat, long before he can see that far
     GO      it is taken away again. Who is dead stays dead, a cleared ground stays empty for as long as the page is open
   How they live, hunt and die are the rules of every place one can roam: js/roam.js, roam-pack.js, roam-beast.js and the kind's own file.
   A NEW KIND: its line in KINDS (js/roam-places.js), and here which name of the sheet it is. Until then its spots stay empty. Another place, size or kind for one pack: a line in the stretch's own file, packs:{road_hogs:{at:[x,z],r:5,size:3}}, or null for not at all */
import {KINDS} from '../roam-places.js';import {kindOf} from '../roam.js';import {STRETCHES,TILE} from './dress/plan.js';import {SHEET} from './dress/sheet.js';
export const WHO={'Tusk hogs':'hog','Barn hogs':'barnhog'},LOAD=220,COME=150,GO=190;
const rest=()=>new Promise(f=>requestAnimationFrame(f)),far=(a,b)=>Math.hypot(a.at[0]-b.at[0],a.at[1]-b.at[1]);
export const GROUNDS=STRETCHES.flatMap(s=>(s.sheet||[]).flatMap(id=>SHEET[id].packs).map(p=>{const own=s.packs?.[p.id];return own===null?null:{id:p.id,kind:WHO[p.kind]||p.kind,at:p.at,r:p.r,size:p.count,...own}}).filter(Boolean));
export class Packs{
 // env: {land, dress, world, ctx, warm}: warm(object) makes its shaders while nobody sees it
 constructor(F,env){Object.assign(this,env);this.F=F;this.M=F.him;this.list=GROUNDS.filter(g=>Object.hasOwn(KINDS,g.kind)).map(g=>({...g,left:g.size}));this.kinds=new Map();this.t=0}
 // the squares of ground it stands on have their trees and stones
 laid(g){const D=this.dress;for(const a of[-1,1])for(const b of[-1,1]){const k=Math.floor((g.at[0]+a*(g.r+6))/TILE)+','+Math.floor((g.at[1]+b*(g.r+6))/TILE);if(D.has.has(k)&&!D.tiles.get(k)?.d)return false}return true}
 // so many of a kind can be there at once: that many bodies are made, and lent to one pack after the other
 most(id){const L=this.list.filter(g=>g.kind===id);return Math.max(...L.map(g=>L.reduce((n,h)=>n+(far(g,h)<2*GO?h.size:0),0)))}
 async fetch(id){const k=await kindOf(id),n=this.most(id);k.herd=await k.table.load({ctx:this.ctx,place:this.world.place,n});const H=k.herd.herd,L=H?.L,root=new Set();const show=(r,on)=>{r.visible=on};
  /* one a picture: each body has corners and shaders of its own */if(L){for(const r of L){H.L=[r];k.herd.enter?.(this.world);H.L=L;root.add(r.root);await this.warm(r.root);show(r.root,false);await rest()}}else k.herd.enter?.(this.world);
  this.M.brings(k);k.free=Array.from({length:n},(_,i)=>i);return k}
 come(g,k){const n=g.left,[x,z]=this.land.here(...g.at),slots=k.free.splice(0,n),L=k.herd.herd?.L;/* a body that was another's before */if(L)for(const i of slots){const r=L[i];if(r.fn)r.fn.length=0;r.reset?.()}
  g.pack=this.M.settles({a:{id:g.id,x,z,r:g.r},k,n,slots});g.slots=slots;for(const b of g.pack.all)if(!b.absent)b.b?.hide?.(false);this.F.arena.readies?.(x,z,g.r+12);const c=this.M.count;if(!g.known){g.known=true;c.packs++;c.beasts+=n}}
 go(g,k){g.left=g.pack.live.length;this.M.lifts(g.pack);k.free.push(...g.slots);g.pack=g.slots=null}
 step(dt){this.F.arena.step?.();if((this.t-=dt)>0)return;this.t=.4;const p=this.F.pos,[x,z]=this.land.plan(p.x,p.z);for(const g of this.list){const d=Math.hypot(g.at[0]-x,g.at[1]-z)-g.r,k=this.kinds.get(g.kind);
   if(!k){if(d<LOAD&&g.left){this.kinds.set(g.kind,{});this.fetch(g.kind).then(k=>this.kinds.set(g.kind,k),e=>console.error('No '+g.kind+': '+e.message))}continue}if(!k.free)continue;
   if(!g.pack){if(d<COME&&g.left&&k.free.length>=g.left&&this.laid(g))return this.come(g,k)}else if(d>GO&&g.pack.mode!=='hunt')this.go(g,k)}}
 // metres from there to the nearest ground on which one still lives
 near(x,z){return Math.min(1e9,...this.list.filter(g=>g.pack?g.pack.mode!=='gone':g.left).map(g=>Math.hypot(g.at[0]-x,g.at[1]-z)-g.r))}
}
