// The gold chest beside the path at the snowy shrine: E opens it (js/interact.js), and what is in it goes straight into his bag, once for ever. Mounted by fight-cast.js on gpu-fight.html alone.
// Whether it has given already, and whether the gift was saved, only the bag knows (inventory-fight.js: grantWeapon, claimed). If that says no, the lid stays shut and says why.
// What one sees and hears of the opening is js/shrine-chest-show.js: it begins when the gift is saved, and nothing waits for it.
import {make} from './shrine-chest-show.js';
import {goldChest,OPEN,POSTS} from './shrine-chest-model.js';import {HeroOpens} from './hero-open.js';import {offer,nearest} from './interact.js';
const REWARD='pistol',ID='shrine-path-01';
// Where it stands, metres: on the shoulder between the cold brazier and the bridge, in sight from where the Frozen Dead are met, its back to the boulder, the way past it before it (tools/vista/chest/gold/ways.mjs). Its face to the camera, tilted as the snow lies there.
// It is 13.7 from the middle of the dead (fight-dead.js: lair), and they let go of whoever is more than 15.2 away (leash): whoever is near enough to open it is still theirs
const X=10.38,Y=-2.505,Z=5.62,YAW=0,TILT=[.232,-.11],REACH=[-.1,.3,1.4];/* right, front, how far round that: he opens it from before it */
// THE MODEL, all that anybody has to know of it. Metres in its own measure: the middle of its foot is 0, +Z points from the rear hinge to the latch, +X to the right. The node `lid` turns about its own place, the hinge: negative X rotation lifts it (tools/vista/chest/gold/check.mjs holds lid and chest clear of each other as far as 2.0).
// A model that brings nodes named seam_l, seam_r, glow, heap_top, coins or coin_0.. is asked first (measure): they replace what stands here.
const MODEL={id:ID,reward:REWARD,open:OPEN,
 seam:[[-.56,.40,-.30],[-.56,.40,.356],[.56,.40,.356],[.56,.40,-.30]],// where lid and coffer meet, seen from outside: back left, front left, front right, back right
 leak:[0,.40,.62],// from where the little light that leaks out falls on the snow
 rim:.45,mouth:.47,deep:.25,// how high the edge of the opened coffer is, half its width and half its depth inside
 rest:.2,// how far above that edge the lamp stays burning low afterwards
 glow:[0,.30,-.01],// the middle of the inside: the light, and where the gift lies
 heap:{y:.23,up:.10,w:.45,d:.235,many:230},// the gold in it: how high at the walls, how much more in the middle, half width, half depth, coins. Not used if the model has a node `coins`
 // what lies loose on the lid and slides off it: every surface of the lid that is made with crust:true (mountChest)
 hang:1.75,grow:2.0,// how high the gift hangs, and how much bigger it is drawn there, so that one sees from up here what it is
 land:{x:1.25,near:.62,far:2.1},// where coins come down before it: so far to both sides, from, to
 sees:11.5,y:Y};// from how far the light under its lid is seen
// ?chest=fresh: shut again and he stands before it, with a bag that is kept in the page alone (unique/arsenal.js: box): what is saved is neither read nor written. For looking at the opening again and again
const FRESH=/[?&]chest=fresh\b/.test(location.search);
function measure(root){const C={...MODEL},at=n=>{const o=root.getObjectByName(n);if(!o)return null;const v=o.position.clone();for(let p=o.parent;p&&p!==root;p=p.parent)v.applyQuaternion(p.quaternion).add(p.position);return v.toArray()},l=at('seam_l'),r=at('seam_r'),g=at('glow'),h=at('heap_top'),b=at('lid');
 if(l&&r){const z=b?b[2]:-l[2];C.seam=[[l[0]-.015,l[1],z],[l[0]-.015,l[1],l[2]+.012],[r[0]+.015,r[1],r[2]+.012],[r[0]+.015,r[1],z]];C.leak=[(l[0]+r[0])/2,l[1]-.05,l[2]+.28];C.rim=l[1];C.mouth=(r[0]-l[0])/2-.09;C.deep=(l[2]-z)/2-.09;C.land={...C.land,near:l[2]+.40,far:l[2]+1.5}}if(g)C.glow=g;if(h)C.rim=Math.max(C.rim,h[1]);return C}

export async function mountChest(assets,place){
 let chest;
 try{chest=await goldChest(assets)}
 catch(error){console.warn('Shrine chest unavailable',error);return}
 const {root,lid}=chest;root.userData.inside=yes=>chest.show(yes);root.userData.heat=k=>{chest.heat.value=k};
 const show=await make(assets,root,lid,measure(root));place.lights=[...show.lamps,...place.lights];
 const start=place.start,update=place.update;
 place.start=function(world){
  start?.call(place,world);
  root.position.set(X,Y,Z);
  root.rotation.set(TILT[0],YAW,TILT[1],'YXZ');
  chest.join(world);
  show.enter(world);
  // posts, so that nobody and nothing thrown goes through it
  for(const [u,v,q] of POSTS)world.place.solids.push([X+u*Math.cos(YAW)+v*Math.sin(YAW),Z-u*Math.sin(YAW)+v*Math.cos(YAW),q]);
  const tick=interaction(show,Y,new HeroOpens({root,lid,show,yaw:YAW}));
  world.place.update=function(t,dt,w){update?.call(this,t,dt,w);tick(dt)};
 };
}

function interaction(show,y,hero){
 const ASK='E  \u00b7  Open the golden chest';
 let opened=false,told=0,put=!FRESH,gift=null;/* his already, and the lid still shut: he has his hands on it (hero-open.js), or was struck before it gave. Then E is there again, and gives nothing more */
 function open(saved){
  opened=true;
  show.begin(saved?null:gift,saved);
  prompt.remove();
  gone();
 }
 const prompt=document.createElement('div');
 prompt.id='shrine-chest';
 prompt.textContent=ASK;
 prompt.style.cssText='position:fixed;bottom:18%;left:50%;transform:translateX(-50%);pointer-events:none;color:#e2d5b7;background:linear-gradient(90deg,transparent,#100e0cdb 24% 76%,transparent);padding:6px 42px;font:small-caps 16px Georgia,serif;letter-spacing:1px;text-shadow:0 1px 3px black;white-space:nowrap';
 prompt.hidden=true;
 document.body.append(prompt);

 function available(){
  const f=window.FIGHT,a=window.ARMS,b=a?.bag;
  if(!f?.ready||!b?.restored)return false;
  if(b.claimed(ID)&&!gift){open(true);return false}
  const p=f.pos;
  return f.input.live&&f.rig.mode==='game'&&!f.paused&&!window.SHEET?.on&&f.hp>0&&!f.fallen&&!f.out&&
   f.state==='free'&&!f.tow&&!f.tugged&&f.stop<=0&&!f.input.fresh&&!f.input.act&&!f.input.again&&
   !a.pick&&!a.ask&&!a.hands.now&&!a.hands.queue.length&&
   Math.abs(p.y-y)<.8&&Math.hypot(p.x-X-REACH[0],p.z-Z-REACH[1])<=REACH[2];
 }
 function sound(n,o){window.FIGHT.snd.play(n,{at:[X,Z],...o})}
 function press(){
  const bag=window.ARMS.bag;
  if(gift||bag.grantWeapon(REWARD,ID)===true){gift??=bag.hands.things.findLast(t=>t.chest===ID)||{id:REWARD};if(!hero.begin(()=>open(false)))open(false);return}
  // shut, and nothing taken: he can try again
  prompt.textContent=bag.room?'The latch is stuck fast':'Your bag is full';told=2.2;show.refuse(told);sound('clink',{g:.4,r:.9});
 }
 /* as near as he is to the place where he opens it */const gone=offer(()=>!opened&&available()?{d:Math.hypot(window.FIGHT.pos.x-X-REACH[0],window.FIGHT.pos.z-Z-REACH[1]),act:press}:null);
 return dt=>{
  if(!opened){
   const hide=nearest()?.act!==press;
   if(prompt.hidden!==hide)prompt.hidden=hide;
   if(told>0&&(told-=dt)<=0)prompt.textContent=ASK;
  }
  if(!put&&window.FIGHT?.ready&&window.ARMS?.bag?.restored){put=true;window.FIGHT.reset([X-.45,Z+1.28,2.8])}
  if(!window.FIGHT?.paused)show.step(dt);
 };
}
