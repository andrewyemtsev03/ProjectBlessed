// The yard, inside the page (yard.mjs puts it there): the fight page's hero, sword and sand, and a Tyrant led by hand. Nothing here belongs to the game: who goes where is written in scenes.js as a film is; its own mind is js/fight-tyrant.js.
// YARD: R the Tyrant's leader, O the middle, y(x,z), cam(fn|null), view(x,z) the game's camera for the big ones (js/camera.js BIG), close(x,z,yaw,pitch,dist,fov,height)
(()=>{const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),diff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),D=Math.PI/180;
class Lead{
 constructor(r){this.r=r;this.x=this.z=this.yaw=0;this.v=0;this.w=0;this.want=0;this.acc=2;this.face=null;this.rate=[1.7,.9];this.watch=null;this.job=null;this.carry=null;r.on((n,d)=>{YARD.log.push([+YARD.t.toFixed(3),n,d.clip,d.v===undefined?'':d.v.toFixed(2)]);YARD.sand(this,n,d);this.heard?.(n,d)})}
 get y(){return YARD.y(this.x,this.z)}
 put(x,z,yaw,clip='idle',from=0){this.x=x;this.z=z;this.yaw=yaw*D;this.v=this.w=0;this.r.reset();this.r.place(x,this.y,z,this.yaw);this.r.play(clip,{fade:0,from});return this}
 to(x,z){return Math.atan2(x-this.x,z-this.z)}far(x,z){return Math.hypot(x-this.x,z-this.z)}
 go(g){this.job=g.call(this,this);return this}
 *wait(s){const e=YARD.t+s;while(YARD.t<e-1e-6)yield}
 play(n,o){return this.r.play(n,o)}
 // a clip for its time; it turns to him until the place is locked
 *does(n,o={}){const wind=/_wind|_again/.test(n);let on=wind&&!o.still;const was=this.heard;this.heard=(m,d)=>{was?.(m,d);if(m==='lock')on=false};this.r.play(n,o);const C=RUN.CLIPS;const L=[n];if(wind)L.push(C[n].next,C[C[n].next].next);for(const c of L){if(!c||c==='run')break;const e=YARD.t+C[c].len/(c===n?o.speed||1:1);if(C[c].goes)this.carry={n:c,b:YARD.t,g:0};while(YARD.t<e-1e-6){if(on&&this.watch)this.face=this.to(this.watch().x,this.watch().z);if(!on)this.face=null;yield}this.carry=null}this.heard=was;this.face=null}
 *walks(x,z,v=2.1,near=1.2){this.r.play('walk');while(this.far(x,z)>near){this.want=v*cl(this.far(x,z)/2.4,.35,1);this.face=this.to(x,z);yield}this.want=0;this.face=null;this.r.play('idle')}
 // round to a bearing on the spot, with the clip of that side
 *turns(a){const s=diff(a,this.yaw)>0;this.r.play(s?'turn_l':'turn_r');this.face=a;while(Math.abs(diff(a,this.yaw))>.10)yield;this.face=null;this.r.play('idle')}
 *runs(s,v=11,bend=()=>0){this.r.play('run');this.acc=30;const e=YARD.t+s;while(YARD.t<e-1e-6){this.want=v;this.yaw+=bend()*YARD.dt;yield}this.want=0;this.acc=2}
 step(dt){YARD.dt=dt;if(this.watch){const w=this.watch();w?this.r.lookAt(w.x,(w.y??0)+1.3,w.z):this.r.lookAt(null)}if(this.job&&this.job.next().done)this.job=null;
  this.v+=cl(this.want-this.v,-this.acc*dt*(this.want?1:1.6),this.acc*dt);let g=this.v*dt;if(this.carry){const k=RUN.travel(this.carry.n,YARD.t-this.carry.b);g=k-this.carry.g;this.carry.g=k;this.v=0}
  if(this.face!==null){const e=diff(this.face,this.yaw),m=e>0?this.rate[0]:this.rate[1];this.w+=(cl(e*3.2,-m,m)-this.w)*(1-Math.exp(-dt*6))}else this.w*=Math.exp(-dt*7);if(Math.abs(this.w)<.004)this.w=0;this.yaw+=this.w*dt;this.x+=Math.sin(this.yaw)*g;this.z+=Math.cos(this.yaw)*g;this.r.place(this.x,this.y,this.z,this.yaw);this.r.update(dt)}}
const YARD=window.YARD={O:[-3,26],t:0,dt:1/60,log:[],
 y:(x,z)=>FIGHT.arena.y(x,z)??VISTA.world.ground(x,z)??0,
 sand(a,n,d){const X=VISTA.world.scorpionFx;if(!X?.ok||YARD.quiet)return;const v=d.v??0,s=Math.sin(a.yaw),c=Math.cos(a.yaw);
  if(n==='step'){X.op?.(5,d.x+Math.sin(d.yaw)*.35,d.z+Math.cos(d.yaw)*.35,.50,d.yaw,0,.8);X.puffs(d.x,d.z,.45,6+Math.round(16*v),1.0+2.2*v,.3+.45*v,.16+.16*v,.8+.4*v,.26+.24*v);if(v>.8)X.bits(d.x,d.z,.5,Math.round(50*v),2.2,2.2*v,.010);if(v>1.5){for(let i=0;i<30;i++){const q=i/30*6.283;X.puffs(d.x+Math.sin(q)*.9,d.z+Math.cos(q)*.9,.05,1,.1,.5,.42,.75,.6,Math.sin(q)*7.4,Math.cos(q)*7.4)}}FIGHT.shake?.(cl((v-.5)*.25,0,.3),10)}
  if(/^(scrape|dig)/.test(n)){X.puffs(d.x,d.z,.3,18,1.2,1.6,.26,1,.5,-s*4.5,-c*4.5);X.bits(d.x,d.z,.3,90,1.4,3,.012,-s*4,-c*4)}
  if(/^snort/.test(n))X.puffs(d.x+s*.8,d.z+c*.8,.15,10,.9,.4,.16,.7,.42,s*2.6,c*2.6);if(n==='hit'&&d.clip==='bite')X.puffs(d.x+s*.6,d.z+c*.6,.4,14,1.6,.5,.22,.8,.4);
  if(n==='jaw_down')X.puffs(d.x+s*.7,d.z+c*.7,.4,16,1.2,.4,.24,.9,.4);if(n==='body_down'){X.puffs(d.x,d.z,1.6,60,4.6,.7,.5,1.5,.62);X.puffs(d.x+s*2,d.z+c*2,1.2,40,4,.6,.45,1.4,.55);X.bits(d.x,d.z,1.8,160,3,3,.012)}if(n==='head_down')X.puffs(d.x,d.z,.6,20,2.4,.5,.3,1,.5);if(n==='tail_down')X.puffs(d.x,d.z,.4,12,1.4,.4,.2,.8,.4);if(n==='knee_down')X.puffs(d.x,d.z,.6,22,2,.5,.3,1,.45)},
 // while it ploughs, the wave before the jaw; a tail over the sand
 wake(a){const X=VISTA.world.scorpionFx,n=a.r.clip,h=a.r.at;if(!X?.ok||YARD.quiet)return;const s=Math.sin(a.yaw),c=Math.cos(a.yaw);if(n==='plough'||n==='plough_rest'&&a.r.time<.3)for(const q of [-1,1])X.puffs(h.jaws[0]+s*1.0+c*q*.5,h.jaws[2]+c*1.0-s*q*.5,.4,3,1,1.9,.42,1,.62,s*4+c*q*2.6,c*4-s*q*2.6);if(/^(tail_[lr]|slam)$/.test(n)&&h.tail[1]-a.y<1.9)X.puffs(h.tail[0],h.tail[2],.25,2,.8,.5,.26,.8,.42)},
 cam(f){YARD.shot=f},
 view(x,z,yaw=0,d=BIG_.dist){const a=BIG_.pitch*D,y=yaw*D,l=[x,YARD.y(x,z)+BIG_.lift,z];return{p:[l[0]+Math.sin(y)*Math.cos(a)*d,l[1]+Math.sin(a)*d,l[2]+Math.cos(y)*Math.cos(a)*d],l,f:BIG_.fov}},
 close(x,z,yaw,pitch,d,f=34,h=2){const a=pitch*D,y=yaw*D,l=[x,YARD.y(x,z)+h,z],p=[l[0]+Math.sin(y)*Math.cos(a)*d,l[1]+Math.sin(a)*d,l[2]+Math.cos(y)*Math.cos(a)*d];p[1]=Math.max(p[1],YARD.y(p[0],p[2])+.35);return{p,l,f}},
 async make(){const {create,travel,CLIPS}=await import('/vista/js/tyrant.js'),{BIG}=await import('/vista/js/camera.js'),{GLTFLoader}=await import('/vista/lib/addons/loaders/GLTFLoader.js');window.RUN={travel,CLIPS};window.BIG_=BIG;const g=VISTA,W=g.world,F=FIGHT,M=F.him,q=new GLTFLoader(),assets={once:(k,f)=>f(),g:q};
  g.place.root.traverse(m=>{if(/^sand/.test(m.name)&&m.material.again)m.material.again({tint:[.66,.54,.39]})});
  // the Beast is not here, and neither is anything that speaks of it
  M.body.root.visible=false;F.f.x=0;F.f.z=-60;M.solid=()=>false;M.shown=()=>false;M.targets=()=>[];M.thing=()=>null;M.struck=()=>false;M.step=dt=>YARD.step(dt);M.body.update=()=>{};
  const r=await create({assets,seed:4});r.ground=(x,z)=>YARD.y(x,z);W.join(r.b);W.own?.known?.(r.root);YARD.R=new Lead(r);
  const S=g.rig.step;g.rig.step=dt=>{S.call(g.rig,dt);const c=g.rig.cam,s=YARD.shot?.(YARD.t);if(s){c.fov=s.f;c.position.set(...s.p);c.up.set(0,1,0);c.lookAt(...s.l);c.updateProjectionMatrix();c.updateMatrixWorld();g.rig.focusD=Math.hypot(s.p[0]-s.l[0],s.p[1]-s.l[1],s.p[2]-s.l[2])}else if(g.rig.gdT!==BIG.dist)g.rig.gdT=g.rig.gd=BIG.dist;r.cam=c};await g.g.ready()},
 hero(x,z,yaw){const F=FIGHT;F.pos.set(x,YARD.y(x,z),z);F.pos1.copy(F.pos);F.vel=[0,0];F.face=F.turn=yaw*D;F.hero.yaw=F.face;F.hero.on=false;F.state='free';F.quiet?.(0);VISTA.rig.cut=true},
 step(dt){YARD.t+=dt;YARD.scene?.(dt);YARD.R.step(dt);YARD.wake(YARD.R)},
 skip(s){YARD.quiet=true;for(let i=0;i<Math.round(s*60);i++)FIGHT.step(1/60,YARD.t,0,0);YARD.quiet=false;VISTA.rig.cut=true}};
})();
