// WHAT THE GAME DID WITHOUT A SOUND, HEARD: the fall over an edge, his cloak in a roll and the sand under it, the path of ice as it breaks up, fire on a living thing, fire that meets water, the inventory, the card of a find, a refusal; and the Lost Shore's own surf, river and jungle (shore-place-snd.js).
// One line in gpu-fight.html is all of it: <script type="module" src="./js/more-snd.js"></script>. It waits for the page, then listens to what others already tell (ARMS.on, SHEET, LOOT, F.snd.dodge, F.state). No other file knows of it, and without it everything is as before.
//   globalThis.MORE.steam(x,z,k)   for js/fire-wet.js: hiss(), which nobody can hear from outside (design/SOUND-AUDIT.md has the line)
// What nobody has passed yet plays as it was before (js/unheard.js).
// It also gives brothers to sounds that came round too often (EXTRA): they join the list of the fight's own player once they are read, so that nothing is ever asked for that is not there. Files: snd/fight/more/, made by tools/vista/sound/more/more.py. Proof: tools/vista/sound/more/more.mjs
export const SET={steam:4,burn:4,frostway:4,plunge:2,depth:2,cloak:5,ui_open:3,ui_close:3,ui_lift:5,ui_put:5,ui_no:4,ui_look:4,card_turn:3,card_land:3};
// the fight's name for it: [file, how many]
export const EXTRA={'wheel/dig':['dig',4],'hand/handhit':['handhit',3]};
import {heard} from './unheard.js';
const read=f=>fetch(new URL('../snd/'+heard('fight/more/'+f+'.wav'),import.meta.url)).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null);
export class More{
 constructor(F,{arms=null,sheet=null,loot=null,place=null,ear=null}={}){this.F=F;this.S=F.snd;this.place=place;this.ear=ear;this.last={};this.due=[];this.was=F.state;
  for(const [n,c] of Object.entries(SET)){this.S.list['more/'+n]??=c;for(let i=0;i<c;i++)read(n+i).then(b=>{if(b)this.S.raw['more/'+n+i]=b})}
  this.rolls();if(arms)this.arms(arms);if(sheet)this.sheet(sheet);if(loot)this.loot(loot)}
 // gap: seconds in which the same is not begun twice
 say(n,{gap=.05,...o}={}){const T=this.S.c?.currentTime;if(T===undefined||T-(this.last[n]??-9)<gap)return null;const s=this.S.play('more/'+n,{w:.05,...o});if(s)this.last[n]=T;return s}
 // brothers: read when their name is there (weapons and enemies bring theirs late), counted when all of them can be played
 brothers(){const S=this.S;for(const [n,[f,c]] of Object.entries(EXTRA)){const e=this.kin?.[n];if(!e){const base=S.list[n];if(!base)continue;(this.kin??={})[n]={base};for(let i=0;i<c;i++)read(f+i).then(b=>{if(b)S.raw[n+(base+i)]=b})}else if(!e.done&&Array.from({length:c},(_,i)=>S.buf[n+(e.base+i)]).every(Boolean)){e.done=true;S.list[n]=e.base+c}}}

 /* ---- his body ---- */
 /* on dry ground the roll has his coat in it (fight-snd.js: dodge); through water it is heard over the splash */
 rolls(){const S=this.S,d=S.dodge.bind(S);S.dodge=()=>{d();if(S.wet)this.say('cloak',{g:.6})}}

 /* ---- weapons and relics ---- */
 arms(A){const F=this.F;A.on((k,d)=>{
   /* the relic is not ready, or the hand has nothing to strike with */if(k==='waits'||k==='empty'&&!A.hands?.arms?.(d)?.scatter/* an empty gun says so itself (scattergun-fx.js) */)this.say('ui_no',{gap:.35});
   /* the fire on somebody bites again (weapons-fight.js: after) */else if(k==='burn'){const m=A.find?.(d.target);if(m)this.say('burn',{at:[m.x,m.z],gap:.22,far:11,g:.9})}
   /* the breath of ice is out: its path stands .6 s, then breaks up. The file has the same clock (gpu/wgsl/frost-way.wgsl) */else if(k==='does'&&d.e?.do==='frost')this.say('frostway',{at:[F.pos.x+Math.sin(F.face)*3,F.pos.z+Math.cos(F.face)*3],vary:0,far:12,g:.9})});
  /* what he takes, stows or lays down goes into leather; the rest of it is heard in inventory-fight.js (clink) */const B=A.bag;if(B?.clink){const c=B.clink;B.clink=()=>{this.say('ui_put');this.S.play('gear/stow',{g:.6,w:.03})};this.clink=()=>c.call(B)}}

 /* ---- the interface ---- */
 after(o,k,fn){const f=o[k];if(typeof f==='function')o[k]=(...a)=>{const was=o.on,q=f.apply(o,a);fn(was,q,...a);return q}}
 sheet(H){this.after(H,'open',(was)=>{if(!was&&H.on)this.say('ui_open')});this.after(H,'close',was=>{if(was&&!H.on)this.say('ui_close')});this.after(H,'lift',()=>this.say('ui_lift'));this.after(H,'say',(was,q,t)=>{if(t)this.say('ui_no',{gap:.35})});
  /* over a new thing, not over an empty pocket, and not while something is carried */let at=null;this.after(H,'over',(was,q,e)=>{if(e===at)return;at=e;if(e&&H.on&&!H.drag&&H.card?.classList.contains('on'))this.say('ui_look',{gap:.06})})}
 loot(L){this.after(L,'reveal',(was,q)=>{if(q){this.say('card_turn',{g:.9});this.say('card_land',{wait:.22,g:.8})}});this.after(L,'land',()=>this.say('ui_put',{g:.9}))}

 /* ---- what others tell ---- */
 steam(x,z,k=1){return this.say('steam',{at:[x,z],gap:.09,g:.45+.55*Math.min(1,k),r:1.12-.16*Math.min(1,k),far:11,w:.08})}

 step(dt){const F=this.F,s=F.state;this.brothers();if(s==='plunge'&&this.was!=='plunge'){this.say('plunge',{vary:0,wait:.12});this.say('depth',{wait:1.15,w:.3})}this.was=s;this.shore?.step(dt)}
 // the shore's surf, waves, wading, river, jungle and wind. A place that brings its own gives itself {sounds:true}
 /* the town by itself (gpu-fight.html?place=town), asked once the constructor is through; in the open country wild-snd.js does it */town=Promise.resolve().then(async()=>{const P=this.place;if(P?.id!=='town')return;const {townSound}=await import('./town-snd.js');this.shore=townSound(this.ear,{world:globalThis.VISTA.world,root:P.root})}).catch(e=>console.warn('more-snd: '+e.message));
 async sea(){const P=this.place;if(!/^(shore|steps)$/.test(P?.id)||P.sounds||!P.water)return;const {ShorePlaceSound}=await import('./shore-place-snd.js'),A=P.anchors?.roam||P.anchors||{},L=A.water?.line,up=P.water;
  this.shore=new ShorePlaceSound(this.ear,{water:L?{line:L,sea:[0,200]}:up,depth:P.depth?(x,z)=>P.depth(x,z):undefined,areas:{river:(A.mouths||[]).filter(m=>m.id==='river_mouth'&&m.trough).map(m=>({line:m.trough.line,width:2*m.trough.half})),cave:(A.mouths||[]).filter(m=>m.id==='cave_mouth').map(m=>({position:m.position||m.trough?.line?.at(-1),radius:4})).filter(q=>q.position),rocks:(A.pools||[]).map(p=>({position:p.position,radius:p.radius})),/* the trees stand where the sand ends, some twenty metres from the water */jungle:(x,z)=>22-up(x,z)},/* a place that knows it better says so itself: heard={water,depth,areas} (js/shore-heard.js) */...P.heard})}
}
if(globalThis.document?.querySelector){let m=null,was=0;const go=()=>{const F=globalThis.FIGHT;if(!F?.ready||!F.snd||!globalThis.ARMS||!globalThis.SHEET||!globalThis.LOOT){if(++was<600)setTimeout(go,150);return}
  m=globalThis.MORE=new More(F,{arms:ARMS,sheet:SHEET,loot:LOOT,place:globalThis.VISTA?.place,ear:globalThis.VISTA?.ear});m.sea().catch(e=>console.warn('more-snd: '+e.message));let t=performance.now();const loop=n=>{requestAnimationFrame(loop);m.step(Math.min(.1,Math.max(0,(n-t)/1e3)));t=n};requestAnimationFrame(loop)};go()}
