// The Pilgrim's Coffer beside the path at the snowy shrine: U opens it, and what is in it goes straight into his bag, once for ever. Mounted by fight-cast.js on gpu-fight.html alone.
// Whether it has given already, and whether the gift was saved, only the bag knows (inventory-fight.js: grantWeapon, claimed). If that says no, the lid stays shut and says why.
// Local +Z points from the rear hinge to the latch. Negative X rotation lifts the lid; tools/vista/chest/check.mjs holds lid and coffer clear of each other as far as 1.82.
const REWARD='pistol',ID='shrine-path-01';
// Where it stands, metres: on the shoulder between the cold brazier and the bridge, in sight from where the Frozen Dead are met, with a way round it on both sides. Its face to the camera, tilted as the snow lies there.
// It is 13.7 from the middle of the dead (fight-dead.js: lair), and they let go of whoever is more than 15.2 away (leash): whoever is near enough to open it is still theirs
const X=10.24,Y=-2.535,Z=5.89,YAW=.1,TILT=[.207,-.08],REACH=1.45;
const OPEN=-1.75,DURATION=.94;

export async function mountChest(assets,place){
 let root;
 /* its snow lies on it already (snow_crust), so the wood takes little more of it */try{root=await assets.glb('assets/shrine/chest.glb',{snow:.22,glaze:0,porous:.25,film:.35,vary:.2,ground:false},{snow_crust:{snow:1.3,glaze:0,porous:0,vary:.3,ground:false}})}
 catch(error){console.warn('Shrine chest unavailable',error);return}
 const lid=root.getObjectByName('lid');
 if(!lid){console.warn('Shrine chest missing lid hinge');return}
 const start=place.start,update=place.update;
 place.start=function(world){
  start?.call(place,world);
  root.position.set(X,Y,Z);
  root.rotation.set(TILT[0],YAW,TILT[1],'YXZ');
  world.join({root});
  // three posts in a row, so that nobody and nothing thrown goes through it
  for(const u of [-.27,0,.27])world.place.solids.push([X+u*Math.cos(YAW),Z-u*Math.sin(YAW),.36]);
  const tick=interaction(lid,Y);
  world.place.update=function(t,dt,w){update?.call(this,t,dt,w);if(tick(dt))this.update=update};
 };
}

function interaction(lid,y){
 const closed=lid.rotation.x,ASK='U  \u00b7  Open Pilgrim\u2019s Coffer';
 let opened=false,elapsed=0,told=0;
 function open(saved){
  opened=true;
  if(saved)elapsed=DURATION;
  prompt.remove();
  removeEventListener('keydown',press);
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
  if(b.claimed(ID)){open(true);return false}
  const p=f.pos,d=a.wield?.down;
  return f.input.live&&f.rig.mode==='game'&&!f.paused&&!window.SHEET?.on&&f.hp>0&&!f.fallen&&!f.out&&
   f.state==='free'&&!f.tow&&!f.tugged&&f.stop<=0&&!f.input.fresh&&!f.input.act&&!f.input.again&&
   !a.pick&&!a.ask&&!a.hands.now&&!a.hands.queue.length&&!d?.l&&!d?.r&&
   Math.abs(p.y-y)<.8&&Math.hypot(p.x-X,p.z-Z)<=REACH;
 }
 function sound(n,o){window.FIGHT.snd.play(n,{at:[X,Z],...o})}
 function press(e){
  if(e.code!=='KeyU'||e.repeat||e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||prompt.hidden||!available())return;
  const bag=window.ARMS.bag;
  if(bag.grantWeapon(REWARD,ID)===true){open(false);sound('clink',{g:.7,r:.7});return}
  // shut, and nothing taken: he can try again
  prompt.textContent=bag.room?'The latch is stuck fast':'Your bag is full';told=2.2;sound('clink',{g:.4,r:.9});
 }
 addEventListener('keydown',press);
 return dt=>{
  if(!opened){
   const hide=!available();
   if(prompt.hidden!==hide)prompt.hidden=hide;
   if(told>0&&(told-=dt)<=0)prompt.textContent=ASK;
  }
  if(!opened)return;
  // Slow breakaway, then the lid catches against the stop and settles back.
  if(!window.FIGHT.paused)elapsed=Math.min(DURATION,elapsed+dt);
  const t=elapsed/DURATION,u=Math.min(1,t/.8);
  lid.rotation.x=closed+OPEN*(u*u*(3-2*u)+(t<.8?0:.035*Math.sin((t-.8)*Math.PI*5)));
  return elapsed===DURATION;
 };
}
