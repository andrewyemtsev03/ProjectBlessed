// THE CLUB-TAIL, alive: 9.1 m of horn on four pillars, and a tail that does its talking. The body is assets/shore/foes/clubtail/clubtail.glb; how it moves is js/clubtail-pose.js (feet, shell, neck, tail) and js/clubtail-clips.js (the tables). No rules, no damage, no sounds, no sand in here.
//
//   import {createClubtail} from './js/clubtail.js';          // js/fight-great.js does it, with what ROAM.md, section 6, asks for
//   const c=await createClubtail({assets,seed});  c.enter(world);          // once
//   every step:   c.root.position / .rotation.y set by whoever leads it;  c.guide({..});  c.update(dt)
//
//  root                 between hips and shoulders, on the ground, looks along +z. MOVE AND TURN IT YOURSELF, at any speed: steps and footfalls follow from how it really goes and never slide
//  play(name,o)         one of CLIPS. Gives back its seconds at that speed. o: {speed, from: seconds into it, side: 1|-1 for those without _l/_r (hunker, sag, die, circle, shove), chain: goes on by itself into what follows}. Any clip may follow any other at any moment: there is no fade, every part goes over with its own weight.  `glance` and `flinch` are laid over what runs
//                       words: sweep_wind, sweep, drop_wind, drop, turn take o.side
//                       _l and _r: of turn and drop its left and right. Of sweep, as the rules name them (js/fight-clubtail.js: side 1 is _l): the club begins where guide.tail is +, and that is on its RIGHT
//  guide(g)             what no clip can know, just before update: to {x,z} he whom its head follows; tail radians from straight behind (+ to its right) where the club has to be now (sweep, circle, warn, hammer); at {x,z} where the hammer comes down, stuck {x,z} while the club is in the sand; side. All may be missing
//  update(dt)           once a step
//  flinch('flinch'|'glance',x,z,weight)   a blow goes through it, the way x,z. glance: it slid off horn, only the plates ring
//  onEvent(f)           f(name,{x,y,z,v}), in the step in which it happens:
//                         foot_down (each step)   body_down (dead, the shell is down)   thud (the club on the sand: warn at .55 and 1.25 s, die)   bury (hammer: the club is in)   tug   torn (out it comes)   furrow (sweep_wind: the club begins to plough)   scrape (a forefoot)   breath   side_down (drop)   belly_down (hunker)   haunch_down (sag, die)   chin_down   roll (dead, the club turns over)
//  at                   where its parts are in the world [x,y,z], each step: club (its middle; it is 1.1 m thick), head, body, haunch, tail (halfway along)
//  length height        9.1 and 2.8
//  still() reset()      frozen: nothing smears; as new
//  cam                  give it the camera and it sees to its thin form by itself (enter does)
//  ground               (x,z)=>height, or null: flat at root.y. enter() takes the world's
//  its eyes             see to themselves (b.blink, b.lid): it blinks awake, narrows them drinking and under a blow, shuts them hunkered and dead
import {loadFoe,SIZE} from '../assets/shore/foes/body.js';import {CLIPS,OVER} from './clubtail-clips.js';import {Pose,probe} from './clubtail-pose.js';export {CLIPS};
const FAR=34/* metres from the camera: beyond, the form with fewer triangles */,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));let many=0;
export async function createClubtail({assets,seed=++many}={}){return new ClubtailBody(await loadFoe({assets,kind:'clubtail',feel:{see:'foe',over:[1.3,2.2]}/* he stands behind it and under it: it opens round him, and over what it is about to strike (gpu/see-mark.js) */}),seed)}
export const create=createClubtail;
export class ClubtailBody{
 constructor(b,seed=1){this.b=b;this.root=b.root;this.bones=b.bones;this.points=b.points;this.mesh=b.mesh;this.meshes=b.meshes;this.bend=b.bend;this.length=9.1*(SIZE.clubtail??1);this.height=2.8*(SIZE.clubtail??1);this.clips=[...Object.keys(CLIPS),...Object.keys(OVER)];const p=this.pose=new Pose(b.bones,probe(b.bend,Object.keys(b.bones)),seed);p.quick=.96+.08*p.rnd();this.fn=[];p.say=(n,d)=>{for(const f of this.fn)f(n,d)};this.first=true;/* where each part is, its middle: x, y, z and how thick it is there, half (the Widow's Hook bites into that) */this.at={club:[0,0,0,.5],head:[0,0,0,.62],body:[0,0,0,1.5],haunch:[0,0,0,1.3],tail:[0,0,0,.4]};this.at.enemy=this.at.body;this.awake=p.rnd()*60;this.shut=0;this.sore=0;this.lain=0;this.update(0)}
 set ground(f){this.pose.ground=f}get ground(){return this.pose.ground}
 get clip(){return this.pose.name}get time(){return this.pose.t}get over(){return this.pose.over}
 enter(w){w.join(this.b);w.own?.known?.(this.root);this.cam=w.camera??this.cam??null}
 onEvent(f){this.fn.push(f);return()=>{this.fn=this.fn.filter(g=>g!==f)}}
 play(n,o={}){if(OVER[n]){this.flinch(n,-Math.sin(this.root.rotation.y),-Math.cos(this.root.rotation.y));return OVER[n]}if(!CLIPS[n]&&CLIPS[n+'_l'])n+=(o.side||this.pose.side||1)>0?'_l':'_r';if(!CLIPS[n])return 0;const v=o.speed||1;this.pose.play(n,{side:o.side??this.g?.side,speed:v,from:o.from,chain:!!o.chain});return CLIPS[n]/v}
 guide(g){this.g=g;const p=this.pose;p.g=g;if(g.side&&/^(circle|hunker|shove|sag|die)/.test(p.name)&&p.t===0&&p.side!==g.side)p.play(p.name,{side:g.side,speed:p.speed,chain:p.chain});if(g.to){const t=p.to??=[0,0,0];t[0]=g.to.x;t[1]=(g.to.y??this.root.position.y)+1.3;t[2]=g.to.z}else p.to=null}
 flinch(n,x=0,z=0,w=1){const k=Math.min(1.9,Math.max(.45,w)**.7);this.sore=(n==='glance'?.10:.20)*Math.max(1,k);this.pose.struck(x,z,k,n==='glance')}
 far(on){if(on!==this.thin){this.thin=on;this.b.far(on)}}
 hide(on=true){this.root.visible=!on}
 // no clip touches a lid
 eyes(dt){const b=this.b,p=this.pose,n=p.name,k=p.k,dead=n==='die';this.awake+=dt;this.sore=Math.max(0,this.sore-dt);const w=dead?cl((k-.62)/.25):n==='hunker_in'?cl(k*2):n==='hunker'?1:n==='hunker_out'?1-cl((k-.25)*3):this.sore>0||n==='hammer'||n==='shove'?.8:n==='drink'?.35:n==='dazed'?.45:n==='circle_rest'?.4:n==='held'?.30+.25*Math.max(0,Math.sin(k*9)):n==='hammer_stuck'?.25+.5*Math.max(0,p.x.fw)*2:/^drop_(lie|up)/.test(n)?.15:/^sag/.test(n)?.45*(1-k):n==='warn'||p.g?.angry?0:/^(idle|graze|walk|turn)/.test(n)?/* at peace they hang a little, and more as it breathes out; whatever it looks at opens them */(p.to?.05:.17)+.10*Math.max(0,p.d.dip.x)+(p.did==='sighs'&&p.act?.35*Math.max(0,-p.x.br):0):0;this.shut+=(w-this.shut)*(1-Math.exp(-dt*(dead?5:22)));const q=dead||/^(hunker|sweep|hammer_wind|circle|shove_wind|drop_wind)/.test(n)?0/* it stares */:b.blink(this.awake);b.lid=dead&&k>.93?1:Math.max(q,this.shut)}
 still(){this.b.step(false)}
 reset(){this.pose.reset();this.first=true;this.lain=0;this.shut=0;this.g=null}
 update(dt){const p=this.pose,r=this.root,q=this.now??={x:0,y:0,z:0,yaw:0};q.x=r.position.x;q.y=r.position.y;q.z=r.position.z;q.yaw=r.rotation.y;this.lain=p.name==='die'&&p.over?this.lain+dt:0;if(this.lain<3)p.step(dt,q);this.eyes(dt);this.b.step(this.first);this.first=false;
  const A=this.at,P=p.P;p.toW(p.line[p.line.length-1],A.club);p.toW(p.line[6],A.tail);p.toW(P.Head,A.head);p.toW(P.Spine1,A.body);p.toW(P.Hips,A.haunch);if(this.cam){const d=this.cam.position.distanceTo(r.position);this.far(d>FAR-(this.thin?2:0))}}
}
