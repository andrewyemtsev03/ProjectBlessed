// THE CLIFF FLYER, alive. The body is assets/shore/foes/flyer/flyer.glb; how it moves is js/flyer-pose.js (wrists, feet, wings, flight, limp), js/flyer-clips.js (the tables) and js/flyer-alive.js (weight, breath, eyes). No rules, no damage, no sounds in here. The same words as js/runner.js.
//
//   import {create,CLIPS,travel,height} from './js/flyer.js';
//   const f=await create({assets,seed:7});        // seed: its own dice. size, pace, pauses and habits differ by a few percent from one to the next
//   world.join(f.b);world.own?.known?.(f.root);   // once, as for every body
//   f.ground=(x,z)=>height of the sand there;     // (null beyond the edge of the ground: it reckons with the last it knew) wrists, feet and the wing tips keep to it, and from it follows how high it flies
//   every picture:   f.place(x,y,z,yaw); f.lookAt(hero.x,hero.y+1.3,hero.z); f.update(dt);
//
//  place(x,y,z,yaw)     where the root is, metres, radians, 0 looks along +z. On foot: on the ground between its limbs. In the air: THE UNDERSIDE OF ITS BELLY, so sand + 5 is five metres up and sand + .6 is the lowest of the dive. On a ledge: the ledge.
//                       MOVE IT YOURSELF, at any speed, any way. Strides and footfalls, and in the air leaning, pointing down or up and how it beats its wings, follow from how the root really goes. (A jump of more than 1.6 m in one step is taken as being put down somewhere else.)
//                       Turn the root into its flight: it flies the way it looks. On foot it may go to one side: it turns its hips along and keeps its neck on him.
//  play(name,o)         one of CLIPS. Returns its seconds. o: {side:1|-1 its left or right, else by chance; speed; fade seconds; from 0..1; chain:false}. Any clip may follow any other at any moment.
//                       By itself goes on (chain:false holds the last picture instead; saying the next one yourself does no harm):
//                         preen > perch   scream > glide in the air, stalk or perch on its feet   drop_off > flap   land > stalk   take_off > flap
//                         dive_wind > dive (.72 s) > dive_rest > glide or stalk   stab_wind > stab > stab_rest > stalk   wing_wind > wing > wing_rest > flap or stalk   tipped, reel, get_up > stalk   fall > fall_land when it meets the ground (it needs `ground`)
//                       notice, shot_down, die, fall_land hold their end. After shot_down play get_up.
//                       dive_rest and wing_rest know two ends by themselves: with the root in the air they pull out and up, with the root on the sand it runs out on all fours. notice and scream know three: on all fours, on the perch, in the air
//  update(dt)           one moment. Dead and quite still it costs nothing more
//                       tipped, said right after hit(): a blow that is not hard enough to throw it over becomes `reel`, forward, back or to the side as the blow goes
//  dies(x,z,k)          a blow it does not live through, said before play('die'): it falls as the blow goes, k 0: nothing pushed it
//  thaws()              the ice has just let go of it: it shivers and shakes itself
//  lookAt(x,y,z) lookAt(null)      what it watches (the hero's chest). Without: it looks about by itself
//  lame=1|-1|0          its left or right wing is broken (`at half health or less`): from then on it drags it in every clip on foot, and lifts that one for the stab. stalk_lame alone does so only while it runs. Do not play take_off, dive or wing then
//  hit(x,z,k=1)         a blow it lives through, on top of any clip: the way it goes in the world, k .3 to 1.5
//  thrown(x,y,z)        optional, right after play('die'|'shot_down'|'tipped'): how it turns over, rad/s round the WORLD's axes. Without: over backwards, the way it is moved
//  on(fn)               fn(name,{clip,side,x,y,z,yaw,..}) in the picture in which it happens:
//                         strike    the moment of the hit: .07 s into stab, .09 s into wing          lock  the place no longer changes (.25, .28 and .40 s before the wind ends). The dive hits by where it is
//                         beat {v,press,down} each beat of the wings, at its top; press, down: seconds from then until they press hardest, and until they are down   snap the skin opens with a crack   fold (before the dive)   off (it leaves the ground)   scream   out (the beak comes free)   clack   nibble   shake
//                         step {foot:'FL'|'FR'|'HL'|'HR',hand,v 0..1}   drag {v} (the broken wing furrows the sand)   body_down {v}
//  far(on)              the thin form. update does it by itself where it has a camera: f.cam=camera
//  b points bones root mesh         the body as loadFoe gives it (assets/shore/foes/body.js)
//  high                 metres of its belly over the sand     at.head at.body   where head and trunk are now, for blows that look for them
//
// WHERE THE ROOT GOES. stalk is made for 1.1 m/s (1.4 s a stride), stalk_side the same, stalk_lame for .8; up to 2.6 the stride grows and quickens by itself. glide, flap, bank_* for 8. Some clips want the root moved:
//   travel(name,seconds,{dist}) metres forward by then     height(name,seconds,{h}) metres over the sand by then, h: at its beginning (drop_off: how high the ledge is)
//   drop_off 2.6 forward, comes out at the height of the ledge at 7 m/s      take_off 1.1 forward, 1.7 up      land 1.5 forward, down from any height (best from 1 to 3)
//   dive_wind .8 forward, hangs      dive `dist` (10.1) in .72 s, .6 over the sand from .31 s on      dive_rest 9 forward and up to 3 (or leave the root on the sand: 2.2 forward)
//   stab 1.5 in .1 s (it throws itself forward: beak 3.2 before where it stood)      wing .35      wing_rest: up 1.6 and .8 back, if it is to fly      tipped 1.5 back; die, shot_down: as the blow throws it (js/hit-force.js)
//   In between, high: move it as you like.
//
// FOR js/roam*.js the same body has the words those rules use: place, play, pace, step (= update), hide, size. A table to begin with (times of DINOSAURS.md, section 5; numbers are the rules' affair):
//   moves:{idle:'stalk',walk:'stalk',circle:'stalk_side',rest:'perch',feed:'preen',watch:'perch',ready:'stalk',alert:'notice',lame:'stalk_lame',glide:'glide',land:'land',up_:'take_off',tipped:'tipped',hurt:'tipped',fly:'fall',down:'shot_down',up:'get_up',die:'die'},
//   attacks:[{clip:'dive_wind',times:[1,.4,.72,.9],air:true,shape:'lane',..},{clip:'stab_wind',times:[.7,.25,.1,.9],shape:'lane',..},{clip:'wing_wind',times:[.8,.28,.16,.6],lame:false,..}]
import {CLIPS} from './flyer-clips.js';import {Pose} from './flyer-pose.js';export {CLIPS};
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=x=>{x=cl(x);return x*x*(3-2*x)},FAR=27/* metres from the camera: beyond, the form with fewer triangles */;
const after=(t,a)=>Math.max(0,t-a);
const WAY={drop_off:t=>{const u=after(t,.29);return 3*u+4*u*u},take_off:t=>{const u=after(t,.27);return 2.4*u+3*u*u},land:t=>1.5*(1-(1-cl(t/.55))**2.2),dive_wind:t=>.8*(1-(1-cl(t/.6))**2),dive:(t,{dist=10.1}={})=>{const k=t/.72;return dist*(k<.2?2.75*k*k:.11+1.1125*(k-.2))},dive_rest:t=>15*t-5.3*t*t,stab:t=>1.5*ss(t/.10),wing:t=>.35*ss(t/.16),wing_rest:t=>-.8*ss(t/.5),tipped:t=>-1.5*(1-(1-cl(t/.42))**2.4)};
const UP={drop_off:(t,h)=>{const u=after(t,.29),v=Math.min(u,.30),w=after(u,.30);return h+.45*ss(u/.24)+.8*v-4.9*v*v-2.1*w+4*w*w},take_off:t=>{const u=after(t,.27);return .30*ss(u/.12)+4.3*u},land:(t,h)=>h*(1-ss(t/.44)),dive_wind:(t,h)=>h+.45*ss(t/.42)-.20*ss((t-.7)/.3),dive:(t,h)=>.6+(h-.6)*(1-ss(t/(h>4?.45:.31))),dive_rest:(t,h)=>h+(3-h)*ss((t-.08)/.85),wing_rest:t=>.05*ss(t/.06)+1.6*ss((t-.02)/.62)};
export const travel=(n,t,o)=>WAY[n]?WAY[n](Math.max(0,t),o):0;
export const height=(n,t,{h=3}={})=>UP[n]?Math.max(0,UP[n](Math.max(0,t),h)):h;
let many=0,clock=0;const ALL=[]/* all of them in the page, so that one takes notice of another without the rules having to say so */,NEAR=5.2/* metres: so far off a blow is felt */,HARD=1.18/* hit(): from so hard on it goes over, below it only gives way */,PAST=.95/* metres its trunk goes past the middle of him in a dive, on foot .3 more */;
const NONE={x:0,z:-1,k:0,t:0};/* fire, or whatever else throws nobody */
export async function create({assets,seed=++many,size,feel}={}){const {loadFoe}=await import('../assets/shore/foes/body.js');/* whatever stands before the hero opens round him, and up there it is nearer to the camera than he is */return new Flyer(await loadFoe({assets,kind:'flyer',feel:{see:'foe',...feel}}),{seed,size})}
export class Flyer{
 constructor(b,{seed=1,size}={}){this.b=b;this.root=b.root;this.bones=b.bones;this.points=b.points;this.mesh=b.mesh;this.meshes=b.meshes;this.bend=b.bend;const rest={};for(const n in b.bones){if(/Web\d/.test(n))continue;const p=b.bones[n].position;rest[n]=[p.x,p.y,p.z]}const v=n=>b.points[n].position.toArray(),p=this.pose=new Pose(rest,seed,{tipL:v('wingL'),tipR:v('wingR'),nose:v('nose'),crest:v('crest'),mouth:v('mouth')}),R=p.rnd;p.wing=b.wing;R();R();p.quick=1+(R()-.5)*.13;p.tempo=1+(R()-.5)*.24;this.size=size??1+(R()-.5)*.09;this.fn=[];p.say=(n,d)=>{for(const f of this.fn)f(n,d)};this.first=true;this.cam=null;this.radius=.45;this.height=1.6;this.at={head:[0,0,0],body:[0,0,0]};this.put_=Object.entries(p.L).filter(([n])=>!/^(root|Breath|LeftLid|RightLid)$/.test(n)&&b.bones[n])/* the lids are the body's own: eyes() */.map(([n,q])=>[b.bones[n],q]);p.beat=R();this.shut=this.sore=0;this.sees=seed*1.7;this.off=[0,0,0];this.ov=[0,0,0];this.lg=null;this.put=null;this.vl=[0,0,0];this.flew=0;this.held_=0;this.blow=null;this.jolt=null;this.by=[0,0];this.rise=0;this.rose=0;this.nr=ALL.length;this.pass=null;this.seen=clock;for(let i=ALL.length;i--;)if(clock-ALL[i].seen>6000)ALL.splice(i,1);ALL.push(this)}
 set size(k){this.k=k;this.pose.s=k;this.root.scale.setScalar(k)}get size(){return this.k}
 set ground(f){this.pose.ground=f}get ground(){return this.pose.ground}
 set lame(s){this.pose.lame=s?s<0?-1:1:0}get lame(){return this.pose.lame}
 get clip(){return this.pose.name}get time(){return this.pose.t}get over(){return this.pose.over}get high(){return this.pose.high}get clips(){return Object.keys(CLIPS)}
 on(f){this.fn.push(f);return()=>{this.fn=this.fn.filter(g=>g!==f)}}
 place(x,y,z,yaw){const r=this.root;r.position.set(x,y,z);if(yaw!==undefined)r.rotation.y=yaw;return this}
 lookAt(x,y,z){const p=this.pose;if(x===null||x===undefined)p.look=null;else if(p.look){p.look[0]=x;p.look[1]=y;p.look[2]=z}else p.look=[x,y,z]}
 play(n,o={}){const p=this.pose;if(o.keep&&p.name===n)return CLIPS[n].len;/* it may just have been put somewhere */const r=p.root,q=this.root.position;r.x=q.x;r.y=q.y;r.z=q.z;r.yaw=this.root.rotation.y;if(p.seat===null)p.high=Math.max(0,q.y-p.under(q.x,q.z));const b=this.blow;o={...o,from:o.from??(n==='held'?p.rnd()*.8:0)};if(b&&b.t>0){if(n==='tipped'&&b.k<HARD&&p.name!=='tipped'){n='reel';this.way(o,b)}else if(n==='die')this.ends(o,b)}else if(n==='die'&&o.form===undefined&&p.name!=='die'&&p.name!=='fall_land')this.ends(o,NONE);if(/^(tipped|shot_down|die|fall)$/.test(n)&&!/^(shot_down|die|fall)$/.test(p.name)&&!this.first)this.shock(n==='tipped'?.7:1.1);return p.play(n,o)}
 // which way it gives: from before it, from the side, from behind. Three struck by one blow do not answer it in step
 way(o,b){const R=this.pose.rnd;o.form=Math.abs(b.z)>Math.abs(b.x)*(.8+1.1*R())?b.z<0?0:2:1;o.side=o.form!==1&&Math.abs(b.x)<.35?R()<.5?1:-1:b.x>0?1:-1;o.speed=(o.speed??1)*(.90+.22*R())}
 ends(o,b){const R=this.pose.rnd;if(b.k<.3){/* nothing throws it: it goes down by itself, each another way and in its own time */const q=R();o.form=q<.45?3:q<.75?1:0;o.speed=.72+.4*R();o.side=R()<.5?1:-1;return}o.form=Math.abs(b.z)>Math.abs(b.x)*(.7+.9*R())?b.z<0?0:2:1;o.side=Math.abs(b.x)<.3?R()<.5?1:-1:b.x>0?1:-1;o.speed=(o.speed??1)*(.88+.26*R())}
 dies(x,z,k=1){this.feels(x,z,k)}
 feels(x,z,k){const h=this.pose.h||0,s=Math.sin(h),c=Math.cos(h),l=Math.hypot(x,z)||1;return this.blow={x:(x*c-z*s)/l,z:(x*s+z*c)/l,k,t:.12}}
 thaws(){const l=this.pose.life;l.act=null;l.force='thaw';l.next=.02+.3*this.pose.rnd()}
 // the others near it feel it, the nearest first and hardest, each after a moment of its own
 shock(k){const r=this.root.position;for(const o of ALL){if(o===this||clock-o.seen>60)continue;const q=o.root.position,d=Math.hypot(q.x-r.x,q.z-r.z);if(d>NEAR)continue;const R=o.pose.rnd;o.jolt={t:.04+.03*d+.10*R(),x:r.x,z:r.z,k:k*(1.15-.17*d)*(.75+.5*R())}}}
 minds(dt){this.seen=++clock;const b=this.blow,J=this.jolt;if(b&&b.t>0)b.t-=dt;if(!J||(J.t-=dt)>0)return;this.jolt=null;const p=this.pose;if(/^(tipped|shot_down|die|fall|fall_land|held|get_up|stab|wing|dive)$/.test(p.name))return;const h=p.h||0,s=Math.sin(h),c=Math.cos(h),r=this.root.position,x=r.x-J.x,z=r.z-J.z,l=Math.hypot(x,z)||1;p.life.startles((x*c-z*s)/l,(x*s+z*c)/l,J.k*(/_wind$/.test(p.name)?.35:1))}
 // A dive goes AT him and the rules let it run on to where he stands, or through him. Its beak finds him; its trunk goes by his shoulder, with the wing on his side thrown up over him; and it does not come to stand in him. The root is the rules': only what is seen goes aside
 aside(dt,x,z){const p=this.pose,l=p.look,B=this.by,n=p.name;if(n==='dive'&&!this.pass&&l){const y=this.root.rotation.y,s=Math.sin(y),c=Math.cos(y),a=(x-l[0])*c-(z-l[2])*s;this.pass={s,c,k:Math.abs(a)>.12?Math.sign(a):p.rnd()<.5?1:-1}}const P=this.pass;if(!P)return;if(!l||/^(shot_down|die|fall|fall_land|tipped|reel)$/.test(n)){p.veer*=Math.exp(-dt*6);if(!l||p.over)this.pass=null;return}
  const dx=x-l[0],dz=z-l[2],on=-(dx*P.s+dz*P.c)/* he is so far ahead */,off=dx*P.c-dz*P.s,fast=/^dive/.test(n)&&p.v1>4,foot=1-cl((p.high-.2)/.6),W=p.high>1.6&&n!=='dive'?0:(PAST+.35*foot*(fast?0:1))*ss((2.3-on)/1.5)*ss((on+2.4)/1.1),want=P.k*Math.max(0,W-off*P.k),q=1-Math.exp(-dt*(n==='dive'?26:fast?14:4.5)),vx=want*P.c-B[0],vz=-want*P.s-B[1];B[0]+=vx*q;B[1]+=vz*q;/* it leans the way it goes aside */const roll=n==='dive'||fast?-P.k*.62*ss((3.2-on)/1.5)*ss((on+2.2)/1.6)*cl((W-off*P.k)/.5):0;p.veer+=(roll-p.veer)*(1-Math.exp(-dt*(n==='dive'?17:7)));if(!/^dive/.test(n)&&Math.abs(B[0])+Math.abs(B[1])<.01&&Math.abs(p.veer)<.01){this.pass=null;B[0]=B[1]=p.veer=0}}
 // Two that cross in the air: the one goes over the other. The rules keep them all at one height; only what is seen goes up or down, and before a dive it is back
 passes(dt){const p=this.pose,r=this.root.position,up=p.high>1.7&&/^(glide|flap|bank)/.test(p.name);let to=0;if(up)for(const o of ALL){if(o===this||clock-o.seen>60||!(o.pose.high>1.5)||o.pose.name==='fall')continue;const q=o.root.position,x=q.x-r.x,z=q.z-r.z,d=x*x+z*z;if(d>42)continue;const k=ss((6.4-Math.sqrt(d))/3),a=q.y-r.y;to+=(/^dive/.test(o.pose.name)?1.9/* one that dives keeps its way: over it */:a>.08||a>-.08&&o.nr>this.nr?-.42:1.05)*k}to=cl(to,-.45,1.9);const w=up?4.6:6;this.rose+=((to-this.rise)*w*w-2*w*this.rose)*dt;this.rise+=this.rose*dt;if(!up&&Math.abs(this.rise)<.004)this.rise=this.rose=0}
 thrown(x,y,z){this.pose.push=[x,y,z]}
 hit(x,z,k=1){this.sore=.14;const b=this.feels(x,z,k);this.pose.life.struck(b.x,b.z,k);this.shock(.4+.2*k)}
 far(on){if(on!==this.thin){this.thin=on;this.b.far(on)}}
 reset(){this.pose.reset();this.shut=this.sore=0;this.lg=this.last_=null;this.blow=this.jolt=this.pass=null;this.by[0]=this.by[1]=this.rise=this.rose=0;this.pose.veer=0;this.first=true}
 pace(){/* its limbs and wings see for themselves how fast it goes */}
 hide(on=true){this.root.visible=!on}
 step(dt){this.update(dt)}
 update(dt){this.carries(dt);const p=this.pose,r=this.root,q=p.root;q.x=r.position.x;q.y=r.position.y;q.z=r.position.z;q.yaw=r.rotation.y;const still=p.asleep>1.2&&this.shut>.97;if(this.first&&dt>0){/* put down somewhere: it is there already when it is first seen */for(let i=0;i<10;i++)p.step(1/40)}p.step(dt);this.eyes(dt);if(!still)this.bones_();this.b.step(this.first);if(dt>0){this.first=false;this.minds(dt)}
  if(this.cam){const d=this.cam.position.distanceTo(r.position);this.far(d>FAR-(this.thin?2:0))}}
 // Rules begin and end a flight from one picture to the next: eight metres a second and then none. A body does not. What its root gains or loses at one stroke it gains or loses over some pictures, and is again where the root is a moment later; struck down it slides on a little, and gets up from there
 carries(dt){const r=this.root.position,p=this.pose,n=p.name,w=this.put,O=this.off,U=this.ov;if(!this.lg||!w||r.x!==w[0]||r.y!==w[1]||r.z!==w[2])this.lg=[r.x,r.y,r.z];const g=this.lg,l=this.last_;this.held_+=dt;const t=this.held_;const B=this.by;if(t<.003){r.set(g[0]+O[0]+B[0],g[1]+O[1]+this.rise,g[2]+O[2]+B[1]);this.put=[r.x,r.y,r.z];return}this.held_=0;
  const X=l?g[0]-l[0]:0,Y=l?g[1]-l[1]:0,Z=l?g[2]-l[2]:0,limp=/^(tipped|shot_down|die|fall|fall_land)$/.test(n);this.flew=p.high>.25?.6:Math.max(0,this.flew-t);if(!l||this.first||Math.hypot(X,Z)>Math.max(1.6,30*t)||Math.abs(Y)>1.6){O[0]=O[1]=O[2]=U[0]=U[1]=U[2]=0;this.vl=[0,0,0]}else{const V=this.vl,v=[X/t,Y/t,Z/t],on=t<.05&&!/^(stab|wing|stab_rest)$/.test(n);if(on){const a=V[0]-v[0],b=V[1]-v[1],c=V[2]-v[2],m=Math.hypot(a,c),k=m>(this.flew>0||limp?1.2:3)?Math.min(1,75/m):0;U[0]+=a*k;U[2]+=c*k;if(limp&&Y<-.07&&b*t>.05){/* the rules have it on the ground at once: it falls there */O[1]-=Y;U[1]=Math.min(0,V[1])}else if(!limp&&this.flew>0&&Math.abs(b)>1.2)U[1]+=cl(b,-6,6)}this.vl=v;
   if(limp&&(p.high<.05||O[1]>0)){const e=Math.exp(-7.5*t),m=Math.hypot(U[0],U[2]),k=m>3.4?3.4/m:1;for(const i of [0,2]){U[i]*=e*k;O[i]+=U[i]*t}if(O[1]>0){U[1]-=9.8*t;O[1]=Math.max(0,O[1]+U[1]*t);if(!O[1])U[1]=0}else{O[1]*=Math.exp(-14*t);U[1]=0}}else{const q=n==='dive'?14:n==='dive_wind'?5:limp?11:n==='dive_rest'?8:6;for(let i=0;i<3;i++){const e=Math.exp(-q*t),b=(U[i]+q*O[i])*t;O[i]=(O[i]+b)*e;U[i]=(U[i]-q*b)*e}}
   if(Math.abs(O[0])+Math.abs(O[1])+Math.abs(O[2])+Math.abs(U[0])+Math.abs(U[1])+Math.abs(U[2])<1e-4)O[0]=O[1]=O[2]=U[0]=U[1]=U[2]=0}this.last_=[...g];if(p.seat===null&&O[1]<0)O[1]=Math.max(O[1],Math.min(0,p.under(g[0],g[2])-g[1]));if(this.pass||n==='dive')this.aside(t,g[0]+O[0],g[2]+O[2]);if(this.rise||p.high>1.7)this.passes(Math.min(t,.05));r.set(g[0]+O[0]+B[0],g[1]+O[1]+this.rise,g[2]+O[2]+B[1]);this.put=[r.x,r.y,r.z]}
 // awake it blinks as the body does it, each in its own time; not while it stares or strikes. A blow shuts them for a moment; stunned they are half shut, dead they stay shut
 eyes(dt){const p=this.pose,n=p.name,b=this.b;if(!b.blink)return;this.sees+=dt;const dead=n==='die'||n==='fall_land',to=dead?ss((p.t+(p.over?9:0)-.30)/.6):n==='shot_down'?1-.75*ss((p.t-.55)/.6):n==='fall'?.3:n==='perch'&&p.form===1&&!p.look?ss(p.t)*.93:n==='held'?.35:(n==='tipped'||n==='reel')&&p.t<.3||this.sore>0?.9:0;this.sore-=dt;const k=to>this.shut?14:n==='notice'||to>0?16:7;this.shut=this.first?to:this.shut+(to-this.shut)*(1-Math.exp(-dt*k));const w=b.blink(this.sees),stares=dead||/^(notice|scream|dive_wind|dive|stab_wind|stab|wing_wind|wing|fall)$/.test(n);b.lid=to>.99&&this.shut>.97?1:cl(Math.max(stares?0:w,this.shut))}
 // it holds still in the ice: nothing smears
 still(){this.b.step(false)}
 // straight into the bones, as js/runner.js does
 bones_(){const p=this.pose;for(const [b,q] of this.put_){const o=b.quaternion;o._x=q[0];o._y=q[1];o._z=q[2];o._w=q[3]}const h=p.hipsAt;this.bones.Hips.position.set(h[0],h[1],h[2]);const s=p.breathes;this.bones.Breath.scale.set(s[0],s[1],s[2]);p.toW(this.at.head,p.P.Head);p.toW(this.at.body,p.P.Spine1)}
}
