// Rurik's Worn rig, both arms, and the grow / sweep / slam sequence from movelook.
import {Worn} from '/wear.js';
import {BoneTorch} from '/vista/gpu/bone-torch.js';
const options=new URLSearchParams(location.search);
const baseline=options.has('old');
async function demo(){
 while(!window.FIGHT?.ready){
  if(document.querySelector('#load.bad'))return;
  await new Promise(r=>setTimeout(r,40));
 }
 const V=VISTA,F=FIGHT,h=F.hero,{world,rig}=V,torch=world.torch,sim=torch.sim;
 V.hold();
 await new Promise(requestAnimationFrame);
 F.auto=()=>[0,0];F.told.met=1;F.reset([-.6,14.5,Math.PI]);F.him.wait=999;
 F.aim.set(-.6,0,30);
 for(const [side,kind] of [['l','torch'],['r','longsword']]){
  if(h.kind(side)!==kind)ARMS.give(side,kind);
  await h.holds[side]?.userData?.ready;
 }
 const home=h.torch.position.clone(),{c,size}=sim,{bed,high,lift}=sim.o;
 const worn=await Worn.make(h,world,['arm-r','longsword','arm-l','torch']);
 const arm=worn.arms.find(a=>a.flame),fire=baseline?null:await BoneTorch.make(world,arm.flame);
 worn.grow=0;h.giant=false;h.stop(0);
 // Undo wear.js's enlarged gas box inside this test only. Keep its lamp and poses.
 const update=world.place.update;
 world.place.update=function(t,dt,w){
  update.call(this,t,dt,w);
  if(!baseline||!arm.was){
   Object.assign(sim,{c,size});Object.assign(sim.o,{bed,high,lift});
  }
  if(!arm.was)h.torch.position.copy(home);
  if(fire?.active&&!h.giant)torch.n=0;
  fire?.step(dt,arm.was?arm.mesh.matrixWorld:h.torchModel.matrixWorld,arm.was,h.giant);
 };
 // Torch.step runs after the pose and before world.early, re-enabling normal fire.
 // Mask just those two draws/simulation while the giant is wearing the torch.
 world.early.push(()=>{if(fire?.active){sim.on=false;torch.sp.off=true}});
 let view=options.get('view')||'wide';
 function camera(next){
  view=next;rig.cut=true;
  const eye=h.p.clone();
  rig.lens=view==='game'?null:cam=>{
   const near=view==='near';
   eye.copy(h.p);eye.y+=near ? .95 : 3.25;
   cam.position.set(eye.x+.9,eye.y+1.25,eye.z+(near?6.8:10.6));cam.lookAt(eye);cam.fov=42;
  };
 }
 camera(view);
 for(let i=0;i<40;i++){V.frames(1);if(i%4===3)await V.g.d.queue.onSubmittedWorkDone()}
 let t=0,stage=0;
 function frame(dt=1/60){
  const a=h.act,clip=a&&h.data.clips[a.name];
  if(!stage&&t>=.4){stage=1;h.play('bone_grow');h.giant=true}
  if(stage===1&&t>=2.6){stage=2;h.play('bone_sweep_r')}
  if(stage===2&&a?.name==='bone_sweep_r'&&a.t>=clip.again_from){stage=3;h.play('bone_slam_r')}
  if(stage===3&&t>=5.9){stage=4;h.play('bone_sweep_r')}
  if(clip?.grow)worn.grow=Math.max(0,Math.min(1,(a.t-clip.grow[0])/(clip.grow[1]-clip.grow[0])));
  if(t>=8){worn.grow=Math.max(0,1-(t-8)/.54);if(!worn.grow)h.giant=false}
  V.frames(1,dt);t+=dt;
  if(t>=9.5){stage=0;t=0}
 }
 const style=document.createElement('style');
 style.textContent='body>*:not(#view){display:none!important}';document.head.append(style);
 window.torchDemo={frame,camera,worn,arm,fire,get time(){return t}};
 if(options.has('capture'))return;
 let paused=false,then=performance.now(),pending=0;
 addEventListener('keydown',e=>{
  if(e.code==='Space'){if(!e.repeat)paused=!paused;e.preventDefault();e.stopImmediatePropagation()}
  if(e.code==='KeyV'){camera(view==='game'?'wide':'game');e.stopImmediatePropagation()}
 },true);
 function play(now){
  requestAnimationFrame(play);
  if(paused||document.hidden){then=now;return}
  if(pending>=2)return;
  frame(Math.min(.05,Math.max(.001,(now-then)*.001)));then=now;
  pending++;V.g.d.queue.onSubmittedWorkDone().then(()=>pending--);
 }
 requestAnimationFrame(play);
}
demo().catch(e=>{window.demoError=e.message;console.error(e.stack)});

