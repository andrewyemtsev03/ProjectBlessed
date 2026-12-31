// A stand-in for the packs of a roaming place: the Frozen Dead. How they go, find the hero, take turns and strike is the common way (roam-pack.js, roam-beast.js) with the table below; how a blow breaks them, how they reel and how their bones fly is their own (bone-hits.js, thrown.js), unchanged: a Mind of fight-dead.js keeps it, and nothing else of that fight is asked.
// `plain` is the same body with nothing of its own: it shows what a table alone gives (?roam=1&kind=plain).
import {Mind,Sound,DEAD,cast,enter} from './fight-dead.js';import {CLIPS,SIZE} from './skeleton-rig.js';import {stage} from './fight-cast.js';
const S=CLIPS.swipe;
class Bones extends Mind{
 constructor(F,host){super(F);this.host=host;this.mode='hunt'}
 get f(){return this.f_??={}}get snd(){return this.voice||this.F.snd}
 // so many bodies of the crowd: they are given out once and never again
 bodies(n){this.reset();for(let i=0;i<n;i++)super.rises(0,0,0);const L=this.all.map(q=>q.b);this.all=[];for(const b of L){const play=b.play.bind(b);b.play=(c,o)=>play(c==='swipe'&&b.gone.has('RightHand')?'swipe_l':c,o)}return L}
 reset(){super.reset();this.mode='hunt';this.to=0;this.left=1e6;this.next=1e9}
 guard(){}rouse(){}choose(){}leave(){}walks(){}meet(){}wake(){}
 go(q,s,o){q.clip='';q.b.play(s==='walk'?'shamble':s,o)}
 thrownAt(q,...a){q.pack?.struck(q);super.thrownAt(q,...a)}
 // by way of the place: whoever has a hand in how one dies there (fate-execute.js) is asked first
 kill(q,h){return this.host.kill(q,h)}
 ends(q,h){q.told=false;q.now=null;this.left=1e6;const B=super.kill(q,h);this.host.killed(q);return B}
 bones(...a){if(!Object.hasOwn(this.host,'bones'))super.bones(...a)}
}
const table={id:'dead',name:'The Frozen Dead',r:.27*SIZE,h:1.68,hp:DEAD.hp,light:true,bony:true,varies:.045,apart:.85,
 pace:{walk:.62,run:1.5,turn:3.2,quick:5},stride:{walk:CLIPS.shamble.goes/CLIPS.shamble.len,run:CLIPS.shamble.goes/CLIPS.shamble.len},
 sight:{far:8.5,arc:1.2,near:2.6},alert:.35,fade:.22,
 pack:{size:[5,8],leash:11,patience:2.4,ring:[2.5,3.6],turns:2},
 moves:{idle:'idle',walk:'shamble',run:'shamble',hurt:'flinch',up:'rise',die:'sink'},rises:CLIPS.rise.len,lies:.2,sinks:.6,
 attacks:[{clip:'swipe',hit:S.hit,len:S.len,reach:DEAD.reach,from:1.93,arc:DEAD.arc,step:DEAD.step,dmg:DEAD.dmg,big:DEAD.big,graze:DEAD.graze,rest:DEAD.rest}],
 // n of them in this place
 async load({ctx,place,n}){DEAD.slots=n;const kept=stage.enemy;await cast({ctx,place});const root=stage.enemy.root;stage.enemy=kept;let M=null,L=null;return{root,Sound,enter:w=>{const was=stage.enemy;stage.enemy={root};enter(w);stage.enemy=was},
  begin(F,host){M=new Bones(F,host);L=M.bodies(n);return M},body:i=>L[i],size:SIZE,step(dt,raw,beasts){M.all=beasts.filter(q=>q.lives||q.B);M.step(dt,raw);M.shakes=0}}},
 own:{hurt:(q,b)=>q.herd.M.hit(q,b),burn:(q,d)=>q.herd.M.burns(q,d),bowled:(q,way,by)=>q.herd.M.thrownAt(q,20,way,.9,'bowled',{},{by:by.id}),
  // while he reels his feet are his own affair
  held(q,dt){const r=q.reel,F=q.herd.M.F;if(!r)return null;r.shiver=F.stop>0&&r.t<.12?Math.min(1,F.stop/.06):0;let d=null;if(q.state==='reel'){d=r.moves(dt);q.face+=d[2]}r.step(dt);if(q.state==='reel'&&!r.on){q.free_();return null}return d},
  dies(q,b){/* burnt or bowled: the bones have it already */},
  chips:(q,...a)=>q.herd.M.chips(...a),
  hears:{alert:'stands',draws:'draws',swipes:'swipes',wounds:'wounds',steps:'steps'}}};
export default table;
export const plain={...table,id:'plain',name:'The Plain Dead',light:false,bony:false,hp:60,pace:{...table.pace,run:2.6},own:{hears:table.own.hears}};
