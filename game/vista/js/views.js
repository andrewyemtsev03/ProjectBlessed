// WHERE THE EYE STANDS, fight by fight. One view for all of them is camera.js (VIEW, BIG); here each place and each fight says which one shows it best, and when it changes. ?cam=one: the single old view everywhere, to compare.
//  rest    nobody fights yet (he sleeps), or it is over       fight   as long as it lasts
//  pitch degrees down, dist metres, fov the lens, max how far out the wheel goes. turn:[degrees a metre, most]: the eye goes round him as he nears a side, so that he always has the near wall before him and never the back of one in between
//  keep:[x,z,most]: beyond so many metres from the middle of the place the eye stays behind, most metres at the farthest: where the floor ends there is nothing to see and nobody to come from there. z only toward the eye
//  chest   while he opens one: side, so many degrees round him, ahead, so many metres before him
//  size: in a fight he is never smaller than in the town (camera.js VIEW: 17.3 m, lens 36). dist * tan(fov / 2) says how small he gets: at most 5.7 in every line called fight, and steep enough that what lies between him and the eye does not cover him
//  over:    so many degrees higher while the enemy stands between him and the eye, within 3 m all of it, from 8 m on nothing
//  wake    while she wakes, where a fight has one
//  near:[from, a metre]: from so far toward the eye on, it comes closer by that share with every metre
// Every change runs on a spring: it begins softly, takes about a second and never jumps. While a blow lands nothing new is begun. What the player has turned the wheel to stays on top of it.
// Nothing else needs to know: who asks for the view reads rig.g, as it is at that moment (the keys, the cursor, what opens before him: fight-look.js)
/* the frozen shrine's own view is the one the owner likes best: a little lower until somebody rises, so that the lit altar at the end of the bridge is in the picture, and nearly as it was while they fight. At the golden chest it comes in close and to one side, past his shoulder, and stays as long as he is at it */
const SHRINE={rest:{pitch:38,dist:15.2,fov:42,max:21},fight:{pitch:45,dist:16,fov:39,max:21},chest:{pitch:30,dist:8.2,fov:40,side:34,ahead:.7}};
export const VIEWS={
 dead:SHRINE,wheel:SHRINE,bellshrine:SHRINE,
 /* the arcades and the great gate round the sunlit floor. They come from everywhere: higher as soon as one rolls, so that there is as much to see behind him as before him */
 pack:{rest:{pitch:25,dist:13.5,fov:52,max:22,turn:[2.6,34],keep:[8,20,4]},fight:{pitch:37,dist:14,fov:43,max:26,turn:[2.6,34],keep:[8,20,4]}},
 /* the serpent's field, but a duel with one no taller than he is: nearer. The moon stands over the cross until he climbs down */
 crow:{rest:{pitch:21,dist:13.2,fov:55,max:22},fight:{pitch:34,dist:13,fov:46,max:24}},
 /* the painted window with its moonbeam, the galleries of saints and candles. She is six metres tall: from below her own height she towers. In the fight higher, for the lines and circles on the floor */
 lady:{rest:{pitch:28,dist:16,fov:50,max:23,turn:[3.2,34],keep:[5,10,3]},fight:{pitch:38,dist:14.8,fov:42,max:26,over:9,turn:[3.2,34],keep:[5,9,3.5]}},
 /* the old view of the sun arena: the stone hand against the low sun, the dunes behind. While he fights near and steep: jaws, legs and dust stand round him */
 scorpion:{rest:{pitch:22,dist:15,fov:56,max:22},fight:{pitch:44,dist:13.4,fov:43,max:24,over:9}},
 /* the same arena at peace, and a pack that runs across all of it: steep enough to read the strips on the ground, far enough back to see who stands at the end of them */
 hogs:{rest:{pitch:26,dist:15,fov:52,max:26},fight:{pitch:40,dist:14.6,fov:43,max:28}},
 ropemen:{rest:{pitch:26,dist:15,fov:52,max:26},fight:{pitch:41,dist:16.5,fov:43,max:30}},
 apes:{rest:{pitch:26,dist:15,fov:52,max:26},fight:{pitch:41,dist:16,fov:43,max:30}},
 fordcrabs:{rest:{pitch:30,dist:15,fov:50,max:26},fight:{pitch:43,dist:14.6,fov:43,max:28}},
 palmthieves:{rest:{pitch:30,dist:15,fov:50,max:26},fight:{pitch:43,dist:15.5,fov:43,max:28}},
 watchmen:{rest:{pitch:30,dist:15,fov:50,max:26},fight:{pitch:43,dist:14.6,fov:43,max:28}},
 shelldivers:{rest:{pitch:30,dist:15,fov:50,max:26},fight:{pitch:43,dist:14.6,fov:43,max:28}},
 watch:{rest:{pitch:26,dist:15,fov:52,max:26},fight:{pitch:42,dist:17,fov:43,max:31}},
 haulers:{rest:{pitch:26,dist:15,fov:52,max:26},fight:{pitch:40,dist:15.5,fov:43,max:29}},
 /* a block that goes round him at seven metres, and lanes of eleven: far enough back to see the whole ring */
 quarryking:{rest:{pitch:25,dist:16,fov:52,max:28},fight:{pitch:43,dist:17.5,fov:43,max:32}},
 /* a sledge with a team of fourteen metres, and lanes of sixteen: one has to see the ropes to know where it goes */
 foreman:{rest:{pitch:27,dist:19,fov:50,max:32},fight:{pitch:45,dist:20.8,fov:42,max:36}},
 /* one man, but his chips fly nine metres, and the blocks round him count */
 glasswings:{rest:{pitch:32,dist:15,fov:50,max:26},fight:{pitch:46,dist:15.5,fov:43,max:30}},
 otters:{rest:{pitch:32,dist:16,fov:50,max:28},fight:{pitch:45,dist:16,fov:43,max:30}},
 mantis:{rest:{pitch:30,dist:15,fov:50,max:28},fight:{pitch:44,dist:16,fov:43,max:30}},
 /* it stands four and a half metres high, and its arm sweeps nearly five */
 sloth:{rest:{pitch:32,dist:16,fov:50,max:28},fight:{pitch:45,dist:17,fov:43,max:32}},
 /* eight metres long, and it runs round him */
 plated:{rest:{pitch:34,dist:15,fov:50,max:28},fight:{pitch:50,dist:17,fov:43,max:32}},
 /* it goes round him at ten metres */
 suncats:{rest:{pitch:32,dist:15,fov:50,max:26},fight:{pitch:45,dist:16.5,fov:43,max:30}},
 suncat:{rest:{pitch:32,dist:15,fov:50,max:28},fight:{pitch:48,dist:19,fov:43,max:34}},
 nighthunter:{rest:{pitch:30,dist:15,fov:50,max:28},fight:{pitch:48,dist:16,fov:42,max:30}},
 mason:{rest:{pitch:28,dist:16,fov:50,max:28},fight:{pitch:44,dist:17,fov:42,max:32}},
 /* legs nine metres across, a roll of six and a wave of fourteen: far enough back to see the slabs round him */
 /* asleep he is the picture: the eye looks past the hero, so that the whole head lies in it */hermit:{sleeps:{pitch:38,dist:18,fov:50,max:32,oz:-5},rest:{pitch:30,dist:18,fov:50,max:32},fight:{pitch:45,dist:20,fov:42,max:36}},
 barnhogs:{rest:{pitch:26,dist:15,fov:52,max:26},fight:{pitch:40,dist:14.6,fov:43,max:28}},
 /* the old view of this field: the burning ring lying wide in the dark, the red moon over it. She wakes against the sky. In the fight near and steep: her body lies two metres high all round him, and he has to be seen over it; going back a little for both heads is hers (gpu/foes/serpent-fx.js) */
 serpent:{rest:{pitch:21,dist:14.5,fov:56,max:22},wake:{pitch:31,dist:13,fov:50,max:22},fight:{pitch:46,dist:14,fov:41,max:22}},
 /* the three kilns stand over him like a wall. As soon as the gate wakes the eye rises, for the floor is his weapon */
 door:{rest:{pitch:29,dist:19,fov:46,max:25,turn:[2.2,20],keep:[6.5,5.5,3]},fight:{pitch:38,dist:15.6,fov:40,max:27,turn:[2.2,20],keep:[6.5,5.5,3]}},
 /* a round room whose wall is the sight: low enough to see it lit from foot to arch, and it goes round with him */
 hand:{rest:{pitch:30,dist:15.5,fov:46,max:21,turn:[4.6,40],keep:[5.5,6.5,4]},fight:{pitch:38,dist:15,fov:41,max:22,turn:[4.6,40],keep:[5.5,6.5,4]}},
 /* the clock and the ropes: all of it, from the boards to the hands of the clock. At the arch, where he comes in, the eye turns so far and stands so near that it stays inside the south wall and before its braces: that one opens as soon as the eye is beyond it (z 10.5, place-ringers.js NEAR), and past its end there is nothing */
 /* the open country: the game's own camera (VIEW in camera.js), at rest and in a fight. No horizon, no sky. max: under the crowns of the old trees. low: only to look at the land while building, key L of world.html (js/wild/eye.js) */
 wild:{rest:{pitch:50,dist:17.3,fov:36,max:24,lift:.95},fight:{pitch:50,dist:17.3,fov:36,max:24},low:{pitch:16.5,dist:11.6,fov:54,max:24}},
 bellwraith:{rest:{pitch:36,dist:12,fov:52,max:20,turn:[5,42],keep:[6,2.5,6],near:[3,.03]},fight:{pitch:40,dist:13,fov:46,max:22,turn:[5,42],keep:[6,2.5,6],near:[3,.03]}},
 /* the town: one view for all of it, steep enough to look down past the parapets into the gorge. It never turns; how far it looks ahead says place-town.js (lean) */
 town:{rest:{pitch:50,dist:22,fov:36,max:30},fight:{pitch:50,dist:22,fov:36,max:30}}};
import * as THREE from 'three';
/* THE LOST SHORE, where he roams. What goes on comes first: chest, a great one that fights him (by its name in roam-places.js), hunt (a pack is after him); else the spot he is at (at: x, z; r: metres from there; the first that holds him), else the open beach. To tune a spot change its four numbers; headland, nests and cave are only a first guess */
export const SHORE={
 beach:{pitch:30,dist:15,fov:50,max:28},
 spots:[
  {id:'temple',at:[1,0],r:13,pitch:23,dist:14.3,fov:56,max:26},/* the gate and the great statue stand up against the sky */
  {id:'lair',at:[-29,-33],r:19,pitch:28,dist:15,fov:52,max:28},
  {id:'glade',at:[-64.2,-33.5],r:13,pitch:26,dist:15,fov:54,max:24},/* low enough that the whole fall stands before him, from the way in to the pool */
  /* the sea cave has two of its own, before all of these: js/shore-eye.js. (`cave`, the last one here, is the guess from before it was built: nowhere one can walk is left to it) */
  {id:'nests',at:[54,-18],r:17,pitch:41,dist:16.8,fov:46,max:28},
  {id:'headland',at:[78,-7],r:13,pitch:29,dist:15,fov:51,max:28},
  {id:'cave',at:[98,-5],r:10,pitch:42,dist:13,fov:44,max:20}],
 hunt:{pitch:38,dist:14,fov:43,max:28},
 tyrant:{pitch:40,dist:15.2,fov:41,max:30},/* twelve metres of him, with plough and tail */
 clubtail:{pitch:39,dist:14.6,fov:42,max:28},
 chest:{pitch:36,dist:9.5,fov:42,ahead:.5}};
const KEYS=['pitch','dist','fov','yaw','max','ox','oz'],off=(p,a,most)=>p>a?-most*Math.tanh((p-a)/most):p<-a?most*Math.tanh((-p-a)/most):0,W=3.6;
export const single=()=>new URLSearchParams(globalThis.location?.search||'').get('cam')==='one';
// where the cursor points, at the height of his chest: F.aim. From a low eye it may stand in the sky; then it means the way from him to there, as far as the ground goes
const at=new THREE.Vector2(),him=new THREE.Vector3();
export function pointed(F){const I=F.input,C=F.rig.cam,y=F.pos.y+.9,x=I.mx/innerWidth*2-1,z=1-I.my/innerHeight*2,ray=F.ray,hit=()=>{ray.setFromCamera(at,C);const o=ray.ray,k=(y-o.origin.y)/o.direction.y;if(!(k>0&&k<90))return false;F.aim.copy(o.direction).multiplyScalar(k).add(o.origin);return true};at.set(x,z);if(hit())return;
 him.copy(F.pos).setY(y).project(C);let a=0,b=1;for(let i=0;i<14;i++){const m=(a+b)/2;at.set(him.x+(x-him.x)*m,him.y+(z-him.y)*m);if(hit())a=m;else b=m}}
export class Views{
 constructor(F,who,place){this.F=F;const g=F.rig.g;this.home={pitch:g.pitch,dist:g.dist,fov:g.fov,yaw:g.yaw,max:g.max,min:g.min,ox:0,oz:0};g.ox=g.oz=0;this.V=single()?null:VIEWS[who]||(place==='shore'?SHORE:null);this.v={};this.want={...this.home};this.cut=true}
 // which of them is asked for now
 name(){if(this.V===SHORE)return this.roams();/* alone in his place, and not up yet */if(this.V.sleeps&&/^(sleep|wake)$/.test(this.F.him?.alone?.[0]?.M?.f?.state||''))return'sleeps';const f=this.F.f;return this.V.chest&&this.F.state==='open'?'chest':!f||f.state==='sleep'||f.dead&&f.st>2?'rest':this.V.wake&&this.F.him?.s?.state==='wake'?'wake':'fight'}
 roams(){const F=this.F,R=F.him,V=this.V;if(F.state==='open')return'chest';if(!R?.alone)return this.spot(F.pos);for(const l of R.alone)if(V[l.kind.id]&&(l.dead?l.M.f.st<3:l.mode==='fight'||l.mode==='warn'))return l.kind.id;return R.hunted?'hunt':this.spot(F.pos)}
 // once at a spot he has to go two metres out of it again
 spot(p){const q=this.V.spots.find(q=>Math.hypot(p.x-q.at[0],p.z-q.at[1])<q.r+(this.here===q?2:0));this.here=q;return q||'beach'}
 // a blow is landing, on him or on them
 get hot(){const F=this.F;return F.stop>0||(F.fx?.cam?.shake||0)>.2||F.state==='hurt'||F.state==='held'}
 aim(){const n=this.name(),o=typeof n==='string'?this.V[n]||this.V.fight:n,t=this.want;for(const k of KEYS)t[k]=o[k]??this.home[k];if(o.ahead){t.yaw=this.home.yaw+(o.side||0);t.ox=Math.sin(this.F.face)*o.ahead;t.oz=Math.cos(this.F.face)*o.ahead;return t}if(o.turn){const [by,most]=o.turn;t.yaw=this.home.yaw-most*Math.tanh(this.F.pos.x*by/most)}if(o.over&&this.F.f){const p=this.F.pos,f=this.F.f,x=f.x-p.x,z=f.z-p.z,d=Math.hypot(x,z)||1,a=t.yaw*Math.PI/180;t.pitch+=o.over*Math.max(0,(x*Math.sin(a)+z*Math.cos(a))/d)*Math.max(0,Math.min(1,(8-d)/5))}if(o.near)t.dist*=1-Math.min(.25,Math.max(0,this.F.pos.z-o.near[0])*o.near[1]);if(o.keep){const [x,z,most]=o.keep;t.ox=off(this.F.pos.x,x,most);t.oz=Math.min(0,off(this.F.pos.z,z,most))}return t}
 step(dt){if(!this.V)return;const r=this.F.rig,g=r.g,at={};if(r.mode!=='game')return;if(r.cut||this.cut){this.cut=false;this.aim();for(const k of KEYS){at[k]=this.want[k];this.v[k]=0}}
  else{if(!(dt>0))return;if(!this.hot)this.aim();const n=Math.max(1,Math.ceil(dt/.02)),h=dt/n;for(const k of KEYS){let x=k==='max'?this.want.max:g[k],v=this.v[k]||0;if(k!=='max')for(let i=0;i<n;i++){v+=(W*W*(this.want[k]-x)-2*W*v)*h;x+=v*h}this.v[k]=v;at[k]=x}}
  /* nearer or farther than the view stands, by the wheel: kept */const by=at.dist/g.dist;r.gd*=by;r.gdT*=by;Object.assign(g,at);/* the wheel's nearest goes with it */g.min=this.home.min*Math.min(1,at.dist/this.home.dist);r.gdT=Math.max(g.min,Math.min(g.max,r.gdT));const L=this.F.fx?.look;if(L)L.pitch=g.pitch}
}
