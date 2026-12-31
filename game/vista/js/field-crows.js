// The planted Scythecrow: a dead effigy on its stake that answers one thing only, a stroke of a weapon into it. Then it turns once, all the way round, and stands still again. It never hops, leaps, follows, looks at anybody or begins by itself.
// Two use it: the five that stand far apart in the outer wheat round the serpent (SITES, Crows), and the Scythecrow as an enemy of his own in the field (fight-crow.js: Rooted). His body is Otto's scythecrow.js (fieldTrap: nothing in him glows), its clips 'idle', 'drill_quick' and 'spin', its times CROW.
// THE TURN. The steel is only where it is seen: each moment the two blade tips are asked where they are, and whoever stands in the arc between then and now, from the stake out to the tip, is cut, once a turn. There is no quiet place under his hat.
// THE WARNING. With the blow, in the same moment, he strains against his stake (TRAP.strain, the clip 'drill_quick' run through in that time) and it creaks; then he is let go. The steel does nothing while he strains.
// So that the answer can be answered, the first blade reaches whoever struck him TRAP.meets seconds after the blow, from whatever side he struck: the stake is wound back or helped along a little (coil) while the turn gathers way. Both clocks stand still together while the blow holds time (F.stop).
// THE ROLL. From the blow until the steel has passed the hero may leave any stroke for a roll (F.slips, fight.js), however heavy the weapon, and his breath for one is there (F.cd). A roll begun after the blow has answered this turn, whichever way he rolls. Nothing of his own times is touched.
import * as THREE from 'three';
import {createScythecrow,CROW} from './scythecrow.js';
const Q=new THREE.Quaternion(),AXIS=new THREE.Vector3(),V=()=>new THREE.Vector3(),TAU=Math.PI*2,R=Math.random,pn=()=>R()*2-1,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)},fwd=a=>((a%TAU)+TAU)%TAU;
// seconds of the fight's clock after the blow. strain: so long he strains before he turns. meets: the first blade is at him. eased: the stake stands as it was planted. again: still enough to be struck into motion anew. fast: radians a second below which an edge only pushes. wide: half of him, for the steel. thick: the pole, for his feet
export const TRAP={strain:.18,meets:.50,eased:.98,again:1.10,fast:5,wide:.30,thick:.24,big:1.25};
/* where they stand, put there by hand: [x, z, where it faces, id]. Each more than 24 m from the next and from the middle of the ring, none within 9 m of a lane, a path or a spot where the hero begins or anything lies (tools/vista/crow/planted.mjs measures it) */
export const SITES=[
 [-19.5,27.5,2.55,'field crow 1'],/* south-west, beside the foot path he came by, its back to the road */
 [20.5,22.5,-2.20,'field crow 2'],/* south-east, beyond the cart, looking over the ring */
 [31.5,-1.5,-1.35,'field crow 3'],/* east, where somebody ran into the wheat */
 [-8.5,-29,.30,'field crow 4'],/* north, against the glow of the horizon */
 [-31.5,-8,1.25,'field crow 5']];/* west, past the dragged trail */
// is this blow a weapon's own? Steel, or the gout a torch throws at the end of a stroke. Not a relic, not a ring in the ground, and burning never comes this way
export const byHand=b=>{const s=b?.strike;return!!s&&s.weapon!=='relic'&&(!b.event||b.event.do==='cone')};
const TURN=(b,t)=>{const q=cl(t/CROW.turn),a=b.spin;return a+(TAU-a)*q*q*(2.1-1.1*q)};/* his own clip, asked as it begins: where he will stand t seconds on, from wherever the strain has left him. The effigy goes round once and no further */

export class Planted{
 // own: told {struck, cut, dodged, still} as it happens. Optional
 constructor(F,body,{x,z,face,id,made='wood'},own){Object.assign(this,{F,body,x,z,face,id,made,own});this.y=F.arena.y(x,z)??F.world.ground(x,z)??0;this.p=[V(),V()];body.ground=(x,z)=>F.arena.y(x,z);this.off=body.onEvent(e=>{if(e.sound&&e.clip==='spin'&&this.t!==null)this.cue(e.sound,{g:e.g,r:e.r??1})});this.reset()}
 get turning(){return this.t!==null&&(this.t0===null||this.t<this.t0+CROW.turn)}
 cue(n,o={}){const S=this.F.snd;return S.play('crow/'+n in S.list?'crow/'+n:n,{at:[this.x,this.z],w:.10,far:11,...o})}
 note(k,d){this.F.note('planted',{id:this.id,what:k,...d})}
 reset(){const b=this.body;this.free();this.t=this.t0=null;this.coil=0;this.spent=false;this.bent=0;this.push=[0,1];b.reset();b.root.position.set(this.x,this.y,this.z);b.root.rotation.set(0,this.face,0);b.play('idle',{fade:0});b.update(1/60,{wind:this.F.world?.wind})}
 free(){if(this.F.slips===this)this.F.slips=null}
 // frozen (frost-bind.js), one of these is like any enemy: still for so long, and the turn it stopped does not go on. A blow meanwhile sets nothing going
 ices(){this.iced=true;this.free()}melts(){this.iced=false}thaws(){this.iced=false;if(this.t!==null)this.ends()}frame(){return this.body}
 ends(){const b=this.body;if(this.t0!==null)b.spin+=this.lean(this.t);/* his stake stands as it was planted: what it was wound by, he keeps, and swings back himself */this.free();this.spent=true;this.t=this.t0=null;this.coil=0;b.play('idle');this.note('still')}

 // a blow has landed on him. Gives back whether it set him going
 struck(b){const F=this.F,k=b.weight??1,[x,z]=b.way,hand=byHand(b);if(this.iced){this.cue('crowhit',{g:hand?1:.6});if(hand&&b.p)this.hurts(b);return false}this.body.flinch(x,z,cl(.35+.65*k,.4,1.6));this.cue('crowhit',{g:hand?1:.6});if(hand&&b.p)this.hurts(b);if(!hand||this.t!==null)return false;
  const p=F.pos,d=Math.hypot(p.x-this.x,p.z-this.z);this.at=[Math.atan2(p.x-this.x,p.z-this.z),this.pad(d)];/* where the blow came from. Nobody is followed */
  this.t=0;this.t0=null;this.coil=0;this.spent=false;this.safe=F.safe;this.last=null;F.slips=this;F.cd=0;this.body.play('drill_quick',{speed:CROW.drillQuick/TRAP.strain});this.cue('crowtug',{g:.9,r:1.15});this.note('struck',{d:+d.toFixed(2),hp:F.hp});this.own?.struck?.();this.earth(16);return true}
 pad(d){return Math.asin(cl(TRAP.wide/Math.max(d,.01)))}
 // he is let go, at t0 of the turn's own time
 loose(t0){this.t0=t0;this.body.play('spin');const [at,pad]=this.at,to=TURN(this.body,TRAP.meets-t0);/* so much the stake has to be wound back for the nearer of the two edges to touch him when it should */this.coil=Math.min(...[1,-1].map(s=>fwd(at-this.face-s*Math.PI/2)))-pad-to}
 lean(t){return this.coil*(t<TRAP.meets?ss((t-this.t0)/(TRAP.meets-this.t0)):1-ss((t-TRAP.meets)/(TRAP.eased-TRAP.meets)))}

 // one moment, on the fight's clock. seen: false leaves out what only the eye asks for
 step(dt,seen=true){if(this.iced)return;const F=this.F,b=this.body;if(this.t===null){if(seen||this.bent>0){this.stand(this.face);b.update(dt,{wind:F.world.wind})}return}
  const was=this.t;this.t+=dt;if(this.t0===null&&this.t>=TRAP.strain)this.loose(was);const end=this.t0===null?1/0:this.t0+CROW.turn;if(was<end&&this.t>=end&&b.name==='spin')b.play('idle');this.stand(this.face+this.lean(this.t));b.update(dt,{wind:F.world.wind});
  /* a roll begun since the blow */if(!this.spent&&F.state==='dodge'&&F.st<=this.t+1e-6){this.spent=true;this.free();this.note('dodged',{at:+this.t.toFixed(3),hp:F.hp});this.own?.dodged?.()}
  if(this.t0!==null&&was<end)this.steel(dt);if(this.t>=end)this.free();
  if(this.t>=TRAP.again){this.t=null;this.stand(this.face);this.note('still');this.own?.still?.()}}

 stand(yaw){const r=this.body.root;r.rotation.set(0,yaw,0);if(this.bent>0)r.quaternion.premultiply(Q.setFromAxisAngle(AXIS.set(this.push[1],0,-this.push[0]),this.bent))}
 // something heavy leans on the pole and bends it over: k 0..1, away along x, z. It never sets him off, and when it is gone the pole comes up again
 press(dt,k,x,z){if(this.iced)return;const to=k*1.3,b=this.bent;if(!(to>0||b>0))return;if(to>0){if(b<.05)this.push=[x,z];else{const q=1-Math.exp(-dt*6),[a,c]=this.push,X=a+(x-a)*q,Z=c+(z-c)*q,l=Math.hypot(X,Z)||1;this.push=[X/l,Z/l]}}this.bent=b+(to-b)*(1-Math.exp(-dt*(to>b?12:1.6)));if(to<=0&&this.bent<.004)this.bent=0}

 // where the blades went in this moment, and who stood there
 steel(dt){const F=this.F,b=this.body,p=F.pos,now=['blade_tip_left','blade_tip_right'].map((n,i)=>{const q=b.sockets[n].getWorldPosition(this.p[i]);return{a:Math.atan2(q.x-this.x,q.z-this.z),r:Math.hypot(q.x-this.x,q.z-this.z),y:q.y}}),old=this.last;this.last=now;if(!old||!(dt>0))return;
  const X=p.x-this.x,Z=p.z-this.z,d=Math.hypot(X,Z),at=Math.atan2(X,Z),pad=this.pad(d);
  if(b.open<.85)return;/* still unfolding */now.forEach((n,i)=>{let w=fwd(n.a-old[i].a);if(w>Math.PI*1.5||w<TRAP.fast*dt)return;/* wound back, or hardly moving */this.reap(n,old[i].a,w);if(this.spent||d>n.r+TRAP.wide*.8||n.y<p.y+.15||n.y>p.y+2.3||fwd(at+pad-old[i].a)>w+pad*2)return;
   this.spent=true;this.free();const l=d||1,x=X/l,z=Z/l,hp=F.hp;/* the turn throws him the way it goes. Whoever something else wounded since the blow is let be for his moment's grace, as ever; an older wound does not cover him */
   const hit=F.wound(x*.6+z*.8,z*.6-x*.8,{big:TRAP.big,dmg:CROW.dmg,again:F.safe<=this.safe,from:this.id});this.note(hit?'cut':'missed',{at:+this.t.toFixed(3),d:+d.toFixed(2),hp:F.hp,was:hp});if(hit)this.own?.cut?.()})}
 // a guard has turned the steel aside: he is thrown back on his pole
 parried(){const b=this.body;this.spent=true;this.free();b.leanV-=5;b.bendV+=3;b.jar=1.4;this.cue('crowhit',{g:.8})}

 // what a weapon's rules see of him (weapons-fight.js: marks). planted: he is no enemy, and what looks for one can pass him over
 target(){return{id:this.id,x:this.x,y:this.y,z:this.z,r:.42,h:2.4,hp:1,open:false,made:this.made,planted:true,who:this,hurt:b=>this.struck(b),burn:()=>{},parried:()=>this.parried()}}

 /* ---- straw, dust and splinters ---- */
 get g(){return this.F.fx.g}
 // steel into straw, sacking and an old pole
 hurts(b){const F=this.F,X=F.fx,g=this.g,[px,,pz]=b.p,py=F.pos.y+1.35,l=Math.hypot(...b.way)||1,x=b.way[0]/l,z=b.way[1]/l,k=cl(.6+.4*(b.weight??1),.6,1.8);for(let i=0;i<30*k;i++){const v=.8+R()*4.2;g.bit(px+pn()*.14,py+pn()*.25,pz+pn()*.14,x*v+pn()*1.4,.4+R()*2.8,z*v+pn()*1.4,.7+R()*1.2,.008+R()*.006,4,1.1)}for(let i=0;i<14*k;i++)g.bit(px+pn()*.1,py+pn()*.15,pz+pn()*.1,x*(1+R()*3.2)+pn()*1.3,.6+R()*2.2,z*(1+R()*3.2)+pn()*1.3,.5+R()*.6,.007+R()*.008,2,1);for(let i=0;i<6;i++)g.puff(px+pn()*.1,py+pn()*.15,pz+pn()*.1,x*(.8+R()*1.4)+pn()*.4,.2+R()*.5,z*(.8+R()*1.4)+pn()*.4,.5+R()*.5,.10+R()*.12,.24);
  X.cam.shake=Math.max(X.cam.shake,.30*k);X.cam.fv-=7*k;this.cue('wheel/oak',{w:.08,far:14,r:F.sw.dir>0?1:.95})}
 // the pole grinds in its hole
 earth(n){const g=this.g;for(let i=0;i<n*2;i++){const a=R()*TAU,v=.8+R()*2;g.bit(this.x+Math.sin(a)*.14,this.y+.05,this.z+Math.cos(a)*.14,Math.sin(a)*v,.6+R()*2,Math.cos(a)*v,.35+R()*.45,.005+R()*.005,0,1)}for(let i=0;i<n*.5;i++){const a=R()*TAU;g.puff(this.x+Math.sin(a)*.15,this.y+.08,this.z+Math.cos(a)*.15,Math.sin(a)*(.6+R()*1.2),.2+R()*.5,Math.cos(a)*(.6+R()*1.2),.5+R()*.5,.12+R()*.14,.3)}}
 // chaff and dry dust torn along behind an edge
 reap(n,from,w){const g=this.g,F=this.F,at=()=>{const a=from+R()*w,r=n.r*Math.sqrt(.25+.75*R());return[a,r,this.x+Math.sin(a)*r,this.z+Math.cos(a)*r]};for(let k=w*26+R()|0;k--;){const [a,r,x,z]=at(),v=(2+R()*5)*r/2.85;g.bit(x,n.y-.45*R(),z,Math.cos(a)*v+Math.sin(a)*R(),.2+R()*1.6,-Math.sin(a)*v+Math.cos(a)*R(),.6+R()*.8,.006+R()*.005,4,.9)}
  for(let k=w*5+R()|0;k--;){const [a,r,x,z]=at(),v=(1.5+R()*2.5)*r/2.85;g.puff(x,this.y+.15+R()*.5,z,Math.cos(a)*v,.2+R()*.6,-Math.sin(a)*v,.5+R()*.5,.15+R()*.2,.22)}const d=Math.hypot(F.pos.x-this.x,F.pos.z-this.z);if(d<7)F.fx.cam.shake=Math.max(F.fx.cam.shake,.28*(1-d/7))}
}

/* ---- the body, ready to stand in the field ---- */
export const effigy=ctx=>createScythecrow({assets:ctx.assets,birds:false,fieldTrap:true});
// the fire he would end in is a gas simulation of his own, eleven megabytes of pictures. Whoever never burns needs none
export const unburnt=c=>{const s=c.gas;if(!s)return;const F=s.F;F.sims=F.sims.filter(q=>q!==s);for(const t of [...s.v,...s.t,...s.p,s.dv,s.x,s.xv])t.destroy();s.b.destroy();s.B.destroy();c.gas=null};

/* ---- the five of them. fight-cast.js makes them with the place, fight-arms.js gives them to the weapons ---- */
export class Crows{
 static async make(ctx,place){const c=new Crows();c.bodies=await Promise.all(SITES.map(()=>effigy(ctx)));SITES.forEach(([x,z,a],i)=>{const r=c.bodies[i].root;r.position.set(x,0,z);r.rotation.y=a;place.solids.push([x,z,TRAP.thick])});return c}
 enter(w){this.w=w;for(const b of this.bodies){b.root.position.y=w.ground(b.root.position.x,b.root.position.z)??0;b.enter(w);unburnt(b);w.bends?.(b)}}
 // F: the fight, A: the weapons in his hands (Armed). Everything of the enemy stays the enemy's: his targets, his bar, his victory
 arm(F,A){this.F=F;for(const [k,n] of [['crowreap',3],['crowhit',6],['crowtug',2]])A.bring('crow/'+k,n,'fight/crow/'+k,'wav',0);A.bring('wheel/oak',4,'fight/wheel/oak','wav',0);this.all=SITES.map(([x,z,face,id],i)=>new Planted(F,this.bodies[i],{x,z,face,id}));A.marks.push(...this.all.map(c=>c.target()));
  const m=F.him,st=m.step.bind(m);m.step=(dt,raw)=>{st(dt,raw);for(const c of this.all){this.passes(c,dt);c.step(dt,c.t!==null||this.seen(c))}};const rs=F.reset.bind(F);F.reset=s=>{rs(s);for(const c of this.all)c.reset()}}
 // a serpent goes round what stands in her way as long as she can (serpent.js: steer). Where she comes over one of them all the same, he is borne down under her instead of standing through her. Asked of her spine as plain numbers: x y z, 256 of them
 passes(c,dt){const s=this.F.him.s,M=s?.spine?.mid;if(!M||s.state==='sleep')return c.press(dt,0);let m=1.7,x=0,z=0;for(let i=0;i<M.length;i+=4){const a=c.x-M[i],b=c.z-M[i+2];if(a>1.7||a<-1.7||b>1.7||b<-1.7||M[i+1]>c.y+2.2)continue;const d=Math.hypot(a,b);if(d<m){m=d;x=a/(d||1);z=b/(d||1)}}c.press(dt,m<1.7?ss((1.7-m)/1.2):0,x,z)}
 seen(c){const v=this.w.view;if(!v)return true;const s=this.ball??=new THREE.Sphere(V(),3.4);s.center.set(c.x,c.y+1.4,c.z);return v.intersectsSphere(s)}
}
