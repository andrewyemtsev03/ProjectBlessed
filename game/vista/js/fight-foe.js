// What an enemy of the fight is. Everything that belongs to one of them stands in one file (fight-bellwraith.js, fight-wheel.js) and is listed in fight-foes.js. That file exports:
//  cast({ctx,place,stage})   before the place is lit: makes the body, sets stage.enemy and stage.real.enemy, and returns his lamps for place.lights. They carry fight:'foe', so that only he turns them up and down
//  enter(world,stage)        once the place stands and before the first picture: joins the world, readies his surfaces (prime, fight-fx.js). Optional
//  Mind                      extends Foe: rules, state, what he does to the place. One is made for each fight
//  Sound                     extends FightSound (fight-snd.js) with his recordings. Optional
//  look                      his own numbers laid over LOOK (fight-look.js). Optional
// The Fight (fight.js) keeps the hero, the clock, the edge of the stone and the blade, and asks the Mind only through what is written out below. Anything here can be left as it is.
// F.f is his state, plain numbers: x y z face (where the rules have him), hp, state, st (seconds in it), r (his girth now), dead. The body only follows it.
import {Vector3} from 'three';import {stage} from './fight-cast.js';
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export class Foe{
 constructor(F){this.F=F;this.body=stage.enemy;this.max=100;this.E={};/* the name of the clip for each word act() knows */this.words={over:['It is over','Press R to fight again'],dead:['The dark closes over you','Every soul comes back']}}
 get f(){return this.F.f}get pos(){return this.F.pos}get arena(){return this.F.arena}get world(){return this.F.world}get rig(){return this.F.rig}get fx(){return this.F.fx}get snd(){return this.F.snd}get hud(){return this.F.hud}get told(){return this.F.told}get clock(){return this.F.clock}
 go(s){this.F.go(s)}act(k,o){return this.F.act(k,o)}note(k,d){this.F.note(k,d)}

 /* THE RULE (the owner's, for fights one can leave, as in an open world): a fight he stays in never heals the enemy, one he leaves starts over. As long as the hero is there, nobody sleeps and nobody gets a wound back, however long it takes and at whatever height he stands. If he runs far enough away, in a place without a fence, the enemy gives up, goes home, and is whole when he sleeps (fight-crow.js: lost). The hero's death is a fight left as well */
 /* ---- asked by the rules ---- */
 // sets F.f anew and puts the body where he waits. Runs at the start and at every R
 reset(){}
 // one moment: dt slowed by the blow that just landed, raw not
 step(dt,raw){void dt;void raw}
 // is there someone to hit, and to bump into?
 solid(){const f=this.f;return!f.dead&&f.state!=='plunge'}
 // his girth for the sword, and how he gives way when the hero runs into him
 reach(){return this.f.r}
 shove(x,z){this.f.x-=x;this.f.z-=z}
 // lies or reels before the hero: more strokes find the weak spot
 open(){return false}
 // height the blade meets him at, above the hero's feet
 mid(){return 1.35}
 // a stroke of that much harm, driving him along x, z (not of length one)
 hurt(dmg,x,z){void dmg;void x;void z}
 // whoever of his a stroke of a weapon can meet, always a list: one enemy is a list of one, a pack gives one for each of them. {id,x,y,z,r,h,open,hp} are upright cylinders, hurt(blow) and burn(dmg) what happens to that one. A stroke meets each id once (weapons.js), and the hero leans toward the best of them
 targets(){return this.solid()?[this.target()]:[]}
 target(){const f=this.f;return{id:'enemy',x:f.x,y:f.y,z:f.z,hp:Math.max(0,f.hp),r:this.reach(),h:Math.max(1.2,(this.body.height||2)*.9),open:this.open(),hurt:b=>this.suffer(b),burn:d=>this.afire(d),parried:s=>this.parried(s)}}
 // the blow of a weapon: {dmg,way:[x,z],weight,p,crit,strike}. A light one counts for less towards a stagger (poise counts strokes) and pushes less
 suffer(b){const f=this.f,F=this.F,k=b.weight,q=.45+.55*k,[x,z]=b.way;if(f.poise!==undefined)f.poise+=k-1;this.hurt(b.dmg,x*q,z*q);this.cut(new Vector3(b.p[0],F.pos.y+this.mid(),b.p[2]),b.way,b.crit,b.strike.dir)}
 // fire that burns on him, a little at a time, and never the last of him: the last stroke is steel's. It counts for his halves like every other harm; it does not push, wake or stagger him
 // fury: a getter, is he past the point where he changes. enrage(): what he does in that moment
 afire(dmg){const f=this.f,was=this.fury;if(f.dead||f.state==='sleep')return;f.hp=Math.max(1,f.hp-dmg);if(was===false&&this.fury)this.enrage()}
 enrage(){}
 // The ground is stamped away under him (relic-stomp.js) and the wave throws him back. from: {x,y,z}, where the foot struck; k: how hard, 1 beside it, .34 at the end of the wave (14 m). Called once for each blow, in the step the wave reaches him; the harm has come through hurt() like any other. What that does to him is his own affair (fight-bellwraith.js shows one way); who leaves it as it is only takes the harm. How far the ground he is drawn on lies above or below the rules' ground says world.pit?.lift(x,z), metres; his root is moved by it already (relic-stomp.js: raise)
 thrown(b){void b}
 // the hero turned his blow aside (weapons-skills.js): for that many seconds he stands open to the answer, and here he is to show it. Comes out of the F.wound() he is just calling, which then gives back false
 parried(sec){void sec}
 // what the stroke looks and sounds like. p: where steel meets him, o: its way, D: 1 from the right, -1 from the left
 cut(p,o,crit,D){void p;void o;void crit;void D}
 // something else of his that a stroke turns to, {x,z}, and the stroke on it: true if it was struck (his fallen bell)
 thing(){return null}
 struck(){return false}
 // For one that seizes the hero: F.seize(object) puts the hero into state 'held' and hangs his grip at that object (without one he is held at the height grip() says). As long as that lasts grip(dt) says each moment where he is, {x,y,z,yaw}. null, or F.wound() with a big throw, lets go of him; a throw over the edge is a fall like any other
 grip(dt){void dt;return null}
 // is his bar to be seen
 shown(){const f=this.f;return!['sleep','home'].includes(f.state)&&!(f.dead&&f.st>1.4)}


 /* ---- frozen solid (frost-bind.js), for as long as weapons.json says. id: which of his targets; most have one alone ---- */
 // From ices to thaws his step() and show() give way: nothing of him moves, thinks, warns or strikes, and what was on its way to the hero is gone. A blow takes what it takes and nothing else (hurt); one that kills him melts him first, and he dies as ever.
 // woke: he was struck meanwhile. thaws: what he was about to do is off, he begins anew, and the first of it warns like any other
 ices(id){void id;this.iced=true;this.woke=false;this.poised=this.f.poise;this.up=this.aloft();this.drops=0;const X=this.fx;X.tell(null);X.mark(null);X.band(null);X.eye(null);this.hud.burn(0)}
 // one moment in the ice. In the air he comes down as he is, like a stone
 icy(dt,raw){void raw;const r=this.body.root;if(!(this.up>0))return 0;this.drops+=14*dt;const d=Math.min(this.up,this.drops*dt);this.up-=d;r.position.y-=d;r.updateMatrixWorld(true);return d}
 thaws(id){this.melts(id);if(this.poised!==undefined)this.f.poise=this.poised}
 // out of the ice and nothing more: he dies, or everything begins again
 melts(id){void id;this.iced=false}
 // how high over the ground he is just now, metres
 aloft(){return 0}
 // the body of that one, and which of the names freeze and thaw together
 frame(id){void id;return this.body}
 kin(id){return[id]}

 /* ---- asked by the show (fight-fx.js) ---- */
 // the show has been set up: find lamps, mark meshes
 attach(X){void X}
 // everything of his that is still flying about is gone
 clear(){}
 // every frame, after rings, marks and blade
 show(raw,dt){void raw;void dt}
 // his face and shoulders, where his health bar may not lie over him: {x,z,top,low,r}, heights in the world. fight.js, covered()
 crown(){const f=this.f,h=this.body.height||2;return{x:f.x,z:f.z,top:f.y+h,low:f.y+h*.6,r:.55}}
 // upright cylinders that can hide the hero, {x,y,z,r,h}, and whether they still do
 bulk(){const f=this.f,b=this.body,h=(b.height||2)*.8;return{parts:[{x:f.x,y:f.y,z:f.z,r:(b.radius||.5),h}],alive:this.solid()}}
 // sets the strength of his own lamps, up, and gives them back. k: the Look
 lamps(k){void k;return[]}
}

/* ---- helpers for cast ---- */
const Q=new URLSearchParams(location.search);
export const there=async f=>Q.has('standins')?false:fetch(new URL(f,import.meta.url),{method:'HEAD'}).then(r=>r.ok,()=>false);
export const make=async(m,names,...a)=>{for(const n of names){const f=m[n];if(!f)continue;return f.make?await f.make(...a):/^create/.test(n)?await f(...a):new f(...a)}throw Error('no maker among '+names)};
