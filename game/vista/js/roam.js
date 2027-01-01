// A PLACE TO ROAM (?roam=<name>, roam-places.js): packs on their grounds, lone beasts at their spots, hidden chests. For the Fight all of it is one enemy (fight-foe.js), who gives out as many targets as live here and passes on by name whatever is asked of one of them. So every weapon, relic, frost and fate works on them as in any fight.
//   roam-pack.js   how a pack lives and hunts     roam-beast.js  one creature     roam-lone.js  one who stands alone     roam-chest.js  the chests     ROAM.md  how a new creature is brought in
// THE WORLD AS HE LEFT IT: who is dead stays dead, a cleared ground stays empty and an open chest open for as long as he is in the place. When he falls he stands at `start` again; who was after him lets him go and walks home, and is whole again only there.
//   FIGHT.him.count   {packs,cleared,beasts,killed,lone,felled,chests,found}     Address: &kind=<name> every pack of that kind (tests)   &packs=<n> &many=<n> so many packs, so many in each
import {Group} from 'three';import {Foe} from './fight-foe.js';import {stage} from './fight-cast.js';import {FightSound} from './fight-snd.js';import {here,KINDS,ALONE,anchorsOf} from './roam-places.js';import {Pack,PACK} from './roam-pack.js';import {Beast,KIND} from './roam-beast.js';import {Lone,castLone} from './roam-lone.js';import {Chests} from './roam-chest.js';import {BIG} from './camera.js';import {Turns,pictured} from './roam-attack.js';import {len as hyp} from './len.js';
const Q=new URLSearchParams(location.search),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),SEEN=36/* metres: nobody farther off is asked for by a weapon */;
let P=null;/* what cast has made for the place */
export const look={};
/* a kind by its name in KINDS, with all that its table leaves unsaid */export const kindOf=async id=>{const t=(await KINDS[id]()).default;return{table:{...KIND,...t,pace:{...KIND.pace,...t.pace},sight:{...KIND.sight,...t.sight}},n:0}};
// (as fight-door.js: LOW)
const LOW='body.lowbar #fight #foe{top:auto;bottom:98px;width:min(620px,100vw - 2*var(--orb,200px) - 70px);margin-left:0;transform:translateX(-50%)}body.lowbar #fight #say{top:auto;bottom:172px}@media(max-width:1500px){body.lowbar #fight #foe{bottom:114px}body.lowbar #fight #say{bottom:188px}}@media(max-width:1150px){body.lowbar #fight #foe{bottom:142px}body.lowbar #fight.vitals #say{bottom:216px}}';
export async function cast({ctx,place}){{const s=document.createElement('style');s.textContent=LOW;document.head?.append(s)}const A=anchorsOf(place),rnd=Math.random,only=Q.get('kind'),packs=A.pack.slice(0,+(Q.get('packs')??99)),kinds=new Map(),grounds=[];
 for(const [i,a] of packs.entries()){const id=only&&KINDS[only]?only:a.kind&&KINDS[a.kind]?a.kind:here.packs[i%here.packs.length];if(!kinds.has(id))kinds.set(id,await kindOf(id));const k=kinds.get(id),[lo,hi]=k.table.pack?.size||PACK.size,n=cl(+Q.get('many')||a.size||Math.round(lo+(hi-lo)*rnd()),1,12)+(k.table.pack?.late?.many||0);grounds.push({a,k,at:k.n,n});k.n+=n}
 const root=new Group();root.name='who lives here';place.root.add(root);for(const k of kinds.values())k.herd=await k.table.load({ctx,place,n:k.n});const alone=[];if(Q.get('lone')!=='0')for(const [i,a] of A.lone.entries()){const kind=ALONE[Q.get('one')]||ALONE[a.kind]||ALONE[here.lone[i%here.lone.length]];if(kind)alone.push(await castLone({ctx,place},(await kind()).default,a,'lone'+(i+1)))}
 const chests=Q.get('chests')==='0'?null:await Chests.make({ctx,place,at:A.chest,gold:here.gold,name:here.name});P={A,kinds:[...kinds.values()],grounds,alone,chests};
 stage.enemy={root,radius:.4,height:1.7,clips:[],play(){return 1},update(){},onEvent(){}};stage.real.enemy=true;stage.size=1;stage.closed=true;const s=A.start,at=[s.x,s.z,s.yaw];stage.spots={first:at,again:at};return[...alone.flatMap(a=>a.lamps),...chests?.lamps||[]]}
export function enter(w){for(const k of P.kinds)k.herd.enter?.(w);for(const a of P.alone){const was=stage.enemy;stage.enemy=a.body;try{a.m.enter?.(w,stage)}finally{stage.enemy=was}}P.chests?.enter(w)}
export class Sound extends FightSound{}

class Roam extends Foe{
 constructor(F){super(F);this.max=1;this.words={over:['',''],dead:['The dark closes over you','You wake where you came in. What you did here is done']};this.t=0;this.all=[];this.rest={x:0,y:0,z:0,r:.3,face:0,state:'roam',st:0,dead:false,hp:1};
  const M=this,A=this.arena,p_=()=>F.pos,h=this.h={x:0,y:0,z:0,vx:0,vz:0,down:false,held:false,fast:false,rolls:false,safe:false,free:true};
  this.land={get t(){return M.t},rnd:()=>Math.random(),hero:h,y:(x,z)=>A.y(x,z),on:(x,z,r)=>A.on(x,z,r),keep:(p,r,w)=>A.keep(p,r,w),line:(a,b,c,d)=>A.line(a,b,c,d,.45),
   /* the way round is dear: one a picture. undefined: ask again */path:(a,b,c,d)=>M.paths-->0?A.path(a,b,c,d,.45):undefined,sees:(b,g)=>this.sees(b,g),/* metres from the water's edge: more than 0 on dry land. Only where the place says it */water:P.A.water,hunted:p=>this.packs.some(k=>k!==p&&k.mode==='hunt'),near:b=>M.close(b),
   turns:Object.assign(new Turns(()=>M.t),{busy:()=>{let n=0;for(const b of M.all)if(b.lives&&(b.threat||b.due))n++;return n}}),/* does the player see that place? By the view as it is there and then (views.js), however near he has turned the wheel; m below 0: also not a little beyond the edge, nor from as far as he has turned it */seen:(x,y,z,m=0)=>{const R=F.rig,l=R.look||p_(),V=R.g,up=R.look?0:V.lift;return pictured(x-l.x,y-(l.y+up),z-l.z,V,(R.g.yaw||0)*Math.PI/180,Math.min(16/9,innerWidth/innerHeight)*(m<0?Math.max(1,innerWidth/innerHeight/(16/9)):1),m,m<0?Math.max(V.dist,R.gd):V.dist)},
   shove:(x,z)=>{const p=F.pos,w={x:p.x,z:p.z};p.x+=x;p.z+=z;A.keep(p,F.rule.R0,w)},wound:(x,z,o,B)=>this.wounds(x,z,o,B),note:(k,d)=>F.note(k,d),say:(n,b,e)=>this.say(n,b,e),killed:b=>this.killed(b)};
  this.born=0;this.packs=[];for(const k of P.kinds)this.brings(k);P.grounds.forEach((g,i)=>this.settles(g,i));
  this.alone=P.alone.map(a=>new Lone(this,a));this.chests=P.chests;this.count={packs:this.packs.length,cleared:0,beasts:this.all.length,killed:0,lone:this.alone.length,felled:0,chests:P.A.chest.length,found:0};this.chests?.begin(F,this);/* a kind that brings rules of its own has set it already: the show must find nothing before the place begins (fight-show.js: setLamps) */F.f=undefined}
 /* a kind and a pack come in: all of them as the fight begins, or one by one with their ground (js/wild/packs.js), where slots says which of the herd's bodies they have. lifts: the pack is gone again with its ground */
 brings(k){if(!P.kinds.includes(k))P.kinds.push(k);k.of??=[];const H=k.herd;H.M=H.begin?.(this.F,this)||null;if(H.M&&H.Sound)H.M.voice=this.voice(H.Sound);k.voice=H.M?.voice}
 settles({a,k,at=0,n:many,slots},i=this.packs.length){const beasts=Array.from({length:many},(_,j)=>{const b=new Beast(this.land,k.table,'beast'+(++this.born));b.herd=k.herd;b.voice=k.voice;b.b=k.herd.body(slots?.[j]??at+j);if(k.herd.size)b.size*=k.herd.size;if(j>=many-(k.table.pack?.late?.many||0)){b.absent=true;b.b?.hide?.()}if(b.b)b.b.size=b.size;return b});this.all=[...this.all,...beasts];if(a.late)a.late=[a.late.position||a.late].map(q=>q.length>2?[q[0],q[2]]:q)[0];const p=new Pack({id:a.id||'pack'+(i+1),area:a,kind:k.table,W:this.land,beasts});this.packs=[...this.packs,p];return p}
 lifts(p){for(const b of p.all)b.b?.hide?.();this.packs=this.packs.filter(q=>q!==p);this.all=this.all.filter(b=>!p.all.includes(b))}
 // sounds of a creature join the fight's own desk; what he plays goes by way of it, and `at` is where he is if he does not say
 voice(Sound,at=null){const real=this.F.snd,s=new Sound(new Proxy(real.ear,{get:(t,k)=>k==='s'?undefined:k==='blades'?real.blades??=new Set():Reflect.get(t,k)}));for(const [n,c] of Object.entries(s.list))real.list[n]??=c;s.raw=real.raw;s.list=real.list;for(const k of ['c','buf','out','send','x','z','rx','rz'])Object.defineProperty(s,k,{get:()=>real[k],set(){},configurable:true});s.play=(n,o)=>real.play(n,o);if(at&&s.cue){const cue=s.cue;s.cue=(n,o)=>cue.call(s,n,{at:at(),...o})}return s}

 /* ---- the fight begins, and begins again: everybody stays as he is ---- */
 reset(){this.fresh=null;this.F.f=this.rest;this.max=1;this.first??=(this.F.note('roams',{...this.count}),true)}

 /* ---- whom a blow can meet ---- */
 solid(){return false}reach(){return .3}open(){return false}shove(){}
 targets(){const p=this.pos,L=[];for(const b of this.all)if(b.there&&hyp(b.x-p.x,b.z-p.z)<SEEN)L.push(...b.targets);for(const l of this.alone)if(l.dist()<SEEN)L.push(...l.targets());return L}
 who(id){const n=String(id).split(':')[0];return this.all.find(b=>b.id===n)}
 lone(id){return this.alone.find(l=>l.has(id))}
 at_(id,a,b){const q=this.who(id);if(q)return a(q);const l=this.lone(id);return l?b(l.M,l.own_(id),l):undefined}
 lives(id){const q=this.who(id);return q?q.lives:this.at_(id,()=>0,(M,n)=>M.lives?M.lives(n):!M.f.dead)??false}
 ices(id){this.at_(id,q=>q.ices(),(M,n)=>M.ices(n))}
 melts(id){this.at_(id,q=>q.melts(),(M,n)=>M.melts(n))}
 thaws(id){this.at_(id,q=>q.thaws(),(M,n)=>M.thaws(n))}
 frame(id){return this.at_(id,q=>q.herd.frame?.(q)??null,(M,n)=>M.frame(n))??null}
 // no name: the places of one creature over one health, for whoever strikes each once
 kin(id){if(id===undefined)return this.alone.filter(l=>l.awake).flatMap(l=>(l.M.kin.length?[]:l.M.kin()||[]).map(n=>l.named(n)));return this.at_(id,q=>q.targets.map(g=>g.id),(M,n,l)=>M.kin(n).map(n=>l.named(n)))||[id]}
 reels(id,k){this.at_(id,q=>{if(!q.K.light)q.reels(k)},(M,n)=>M.reels?.(n,k))}
 seized(o){return this.at_(o.name,q=>q.seized(),(M,n)=>M.seized?.({...o,name:n}))??false}
 grips(){const L=[],p=this.pos,g=t=>({id:t.id,name:t.id,x:t.x,y:t.y+t.h*.85,z:t.z,nx:0,ny:1,nz:0,r:Math.min(.6,t.r),head:!!(t.small||t.light)});for(const b of this.all)if(b.there&&hyp(b.x-p.x,b.z-p.z)<20)L.push(g(b.target));for(const l of this.alone)if(l.dist()<20)L.push(...l.M.grips?l.M.grips().map(q=>({...q,id:l.named(q.id),name:l.named(q.name)})):l.targets().map(g));return L}
 mired(t){for(const l of this.alone)if(l.dist()<12)l.M.mired?.(t)}
 /* only bones come apart; anyone else just dies of it */kill(q,h){if(!q?.K)return null;if(q.K.bony)return q.herd.M.ends(q,h);q.dies({way:h?.way||[0,1]});return null}
 chips(x,y,z,...a){let b=null,d=2.2;for(const q of this.all){const e=hyp(q.x-x,q.z-z);if(e<d){d=e;b=q}}b?.K.own?.chips?.(b,x,y,z,...a)}
 // for one of them alone, that is awake
 get him_(){const l=this.shows;return l&&l.mode==='fight'?l.M:null}
 thing(){return this.him_?.thing()??null}struck(){return this.him_?.struck()??false}
 standing(){return this.alone.flatMap(l=>l.M.standing?.()||[])}
 adjustSwing(...a){return this.him_?.adjustSwing?.(...a)}shotAt(f){this.him_?.shotAt?.(f)}

 /* ---- what they do to him ---- */
 // A.graze: small teeth cost him blood and do not stop the blow he is in the middle of (as fight-dead.js: grazes). A guard of two crossed blades turns them all the same
 wounds(x,z,o,A){const F=this.F,H=globalThis.ARMS?.hands;if(A.graze&&(F.state==='slash'||F.state==='skill')&&F.hp>o.dmg&&!F.over&&!F.fallen&&!H?.turns?.([x,z],F.st,F.face)){if(F.safe>0)return false;F.hp-=o.dmg;F.safe=A.graze;F.fx.wound(F.pos,[x,z],false);F.fx.stun=.35;F.fx.dark=.25;F.snd.wound();F.note('hit',{id:o.from,hp:F.hp,graze:true});return true}const r=F.wound(x,z,o);if(r)F.note('hit',{id:o.from,hp:F.hp});return r}
 // may that one see him: nothing higher than its eyes between them
 sees(b,g){const A=this.arena,dx=g.x-b.x,dz=g.z-b.z,l=hyp(dx,dz),n=Math.ceil(l/.6),a=b.y+b.K.h*b.size*.9,c=g.y+1.5;for(let i=1;i<n;i++){const k=i/n;if(A.top(b.x+dx*k,b.z+dz*k)>a+(c-a)*k+.15&&!A.on(b.x+dx*k,b.z+dz*k))return false}return true}
 close(b){const L=this.beside_??=[];L.length=0;/* one list for all: it holds until the next one asks */for(const o of this.all)if(o!==b&&o.stands&&!o.absent&&!o.winged&&Math.abs(o.x-b.x)<2.4&&Math.abs(o.z-b.z)<2.4)L.push(o);return L}
 killed(b){this.count.killed++;b.pack.died(b);this.F.note('left',{pack:b.pack.id,left:b.pack.live.length,killed:this.count.killed})}
 fell(l){this.count.felled++;this.hud.caption(l.kind.name,'It will not get up again',4)}
 say(name,b,e={}){if(name==='cleared')this.count.cleared++;const h=b?.K.own?.hears;if(!h)return;if(typeof h==='function')return h(name,b,e,b.voice||this.snd);if(h[name])b.voice?.hear?.(h[name],{id:b.id,x:b.x,z:b.z,...e})}

 /* ---- one moment ---- */
 step(dt,raw){const F=this.F,p=this.pos,h=this.h;this.t+=dt;this.rest.st+=dt;this.paths=1;h.x=p.x;h.y=p.y;h.z=p.z;/* he has just come, or woken: nobody finds him before he takes a step */if(!F.fallen){this.fresh??=[p.x,p.z];if(this.fresh.length&&hyp(p.x-this.fresh[0],p.z-this.fresh[1])>.7)this.fresh=[]}h.fresh=this.fresh?.length>0;h.vx=F.vel[0];h.vz=F.vel[1];h.down=!!F.fallen;h.held=F.state==='held'||F.state==='plunge';h.rolls=F.state==='dodge';h.safe=h.rolls&&F.st<F.rule.ROLL.safe;h.free=F.state==='free';h.fast=h.free&&hyp(h.vx,h.vz)>5.4;
  for(const k of this.packs)k.step(dt);let awake=0;for(const b of this.all){const far=hyp(b.x-p.x,b.z-p.z);if(b.tick(dt,far))awake++;if(far<2.5&&!b.lies)b.pushed(dt)}this.ticked=awake;
  if(dt>0)for(const b of this.all)if(b.done){this.all=this.all.filter(b=>!b.done);break}/* whose they are changes only when one is gone */if(this.parted!==this.all){this.parted=this.all;for(const k of P.kinds)k.of=this.all.filter(b=>b.herd===k.herd)}for(const k of P.kinds)k.herd.step?.(dt,raw,k.of);
  for(const l of this.alone)l.step(dt,raw);this.bar()}
 // is anybody after him
 get hunted(){return this.packs.some(k=>k.mode==='hunt')||this.alone.some(l=>l.mode==='fight'&&!l.dead)}
 // a very large one may ask for the farther view (camera.js: BIG) as long as he fights: in and out within two seconds, and what the player has turned the wheel to stays on top of it
 view(dt){if(this.F.views?.V)return;/* js/views.js sees to it */const g=this.F.rig.g,want=this.alone.some(l=>l.kind.view==='far'&&(l.mode==='fight'&&!l.dead||l.dead&&l.M.f.st<3))?1:0;if(want===(this.near_??0)&&this.eye===undefined)return;this.near_=want;const k0=this.eye??0,k=this.eye=cl(k0+Math.sign(want-k0)*dt/1.8),e=x=>x*x*(3-2*x);this.room??=Math.max(0,BIG.dist-g.dist);const d=(e(k)-e(k0))*this.room;g.dist+=d;this.F.rig.gd+=d;this.F.rig.gdT+=d;if(k===0)this.eye=undefined}
 // the bar on the glass is that of the one he has to do with: awake, and the nearest
 bar(){let b=null;for(const l of this.alone)if(l.shown()&&(!b||l.dist()<b.dist()))b=l;if(b!==this.shows){this.shows=b;if(b){this.name??=this.hud.foe.querySelector('b');this.name.textContent=b.kind.name;/* one so tall reaches up to where the bars of the others are: his own lies at the foot of the picture, as the Last Door's */document.body?.classList?.toggle('lowbar',!!b.kind.low);const h=this.hud.b.foe;h[2]=h[3]=b.M.f.hp/b.M.max}}const f=this.rest;if(b){this.max=b.M.max;f.hp=Math.max(0,b.M.f.hp);f.x=b.M.f.x;f.y=b.M.f.y;f.z=b.M.f.z}else f.hp=this.max}
 shown(){return!!this.shows}

 /* ---- asked by the show ---- */
 attach(X){for(const l of this.alone)l.attach(X)}
 clear(){for(const l of this.alone)l.M.clear()}
 show(raw,dt){this.view(raw);const p=this.pos;let n=0;for(const l of this.alone)if(l.dist()<34&&!l.M.iced&&(l.mode!=='sleep'||l.dead)){l.M.show(raw,dt);n++}/* nobody warns any more: the marks on the ground are gone */if(!n&&this.shown_){this.fx.mark(null);this.fx.tell?.(null)}this.shown_=n;for(const k of P.kinds)k.herd.show?.(raw,dt,p)}
 crown(){return this.shows?this.shows.M.crown():super.crown()}
 lamps(k){return!this.F.fx?[]:this.alone.flatMap(l=>l.M.lamps(k))}
}
// one who can come apart into bones is asked for by name (unique/hook.js, fate-execute.js): only a place where such live has these
class Boned extends Roam{get W(){return P.kinds.find(k=>k.herd.M?.W)?.herd.M}bones(){}apart(){}walks(){}}
export const Mind=function(F){const M=new (P.kinds.some(k=>k.table.bony)?Boned:Roam)(F);return M};

