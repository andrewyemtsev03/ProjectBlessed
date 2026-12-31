// The flyers' yard, inside the page (yard.mjs puts it there), after the runner's: the fight page's hero, sword and sand, and flyers who are led by hand. Nothing here belongs to the game: who goes where is written down in scenes.js as a film is, the pack's own mind is js/roam*.js.
// YARD: A the leaders (Lead), O the middle, y(x,z) the sand, ledge(x,z,h) something to sit on, cam(fn|null), view(x,z,[yaw,dist]) the game's camera over a place, close(..) a near one, log what happened
(()=>{const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),diff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),D=Math.PI/180,ss=x=>{x=cl(x);return x*x*(3-2*x)};
class Lead{
 constructor(r,i){this.r=r;this.i=i;this.x=this.z=this.yaw=this.up=0;this.vx=this.vz=0;this.want=[0,0];this.face=null;this.turn=3.4;this.acc=5;this.watch=null;this.job=null;this.fly=null;this.firm=false;this.hp=YARD.most;this.v=7.5;
  r.on((n,d)=>{YARD.log.push([+YARD.t.toFixed(3),i,n,d.clip,+(d.v??0).toFixed(2)]);YARD.sand(this,n,d);this.heard?.(n,d)});
  this.target={id:'f'+i,get x(){return this.o.x},get y(){return this.o.y+this.o.up},get z(){return this.o.z},o:this,r:.45,h:1.6,small:true,get max(){return YARD.most},get hp(){return this.o.hp},open:false,hurt:b=>this.hurt(b),burn(){},parried(){},thrown(){}}}
 // the ground under it; up: metres over that
 get y(){return YARD.y(this.x,this.z)}get dead(){return this.hp<=0}
 put(x,z,yaw,clip='stalk',up=0,from=Math.random()){this.x=x;this.z=z;this.up=up;this.yaw=yaw*D;this.r.place(x,this.y+up,z,this.yaw);this.r.play(clip,{fade:0,from});this.r.first=true;return this}
 go(g){this.job=g.call(this,this);return this}
 to(x,z){return Math.atan2(x-this.x,z-this.z)}far(x,z){return Math.hypot(x-this.x,z-this.z)}
 play(n,o){return this.r.play(n,o)}
 *wait(s){const e=YARD.t+s;while(YARD.t<e-1e-6)yield}
 // on foot to a place, at that speed
 *way(x,z,v=1.1,{near=.3,clip='stalk'}={}){this.play(clip,{keep:true});while(this.far(x,z)>near){const d=this.far(x,z),a=this.to(x,z),k=v*cl(.3+d/1.2);this.want=[Math.sin(this.yaw)*k,Math.cos(this.yaw)*k];this.face=a;yield}this.want=[0,0]}
 // on foot round somebody, looking at him
 *ring(who,s,R,dir=1,v=1.3,clip='stalk_side'){this.play(clip,{side:dir,keep:true});const e=YARD.t+s;while(YARD.t<e){const a=this.to(who.x,who.z),d=this.far(who.x,who.z),k=cl((d-R)*1.2,-.8,1.2),b=a-dir*Math.PI/2;this.want=[Math.sin(b)*v+Math.sin(a)*k,Math.cos(b)*v+Math.cos(a)*k];this.face=a;yield}this.want=[0,0]}
 // a clip that carries it: the way and the height js/flyer.js gives for it. air: with height
 *does(n,{s=FLY.CLIPS[n].len,h,air=false,dist,o,turn=0,off}={}){this.play(n,o);const b=YARD.t,x=this.x,z=this.z,h0=h??this.up;let was=0,px=this.x,pz=this.z,y0=this.y;while(YARD.t<b+s-1e-6){yield;const t=YARD.t-b,k=FLY.travel(n,t,{dist}),d=k-was;was=k;px+=Math.sin(this.yaw)*d;pz+=Math.cos(this.yaw)*d;this.set=[px,pz];if(air)this.up=Math.max(0,FLY.height(n,t,{h:h0})+(off?.(t)??0)+(y0-YARD.y(px,pz))*(1-ss(t/s)));if(turn)this.yaw+=turn/60}}
 // through the air: it flies the way it looks, turns no faster than rate, and climbs or sinks to a height
 *soar(goal,s,{v=7.5,h=5,rate=1.5,clip='glide',climb=2.6}={}){if(clip)this.play(clip,{keep:true});const e=YARD.t+s;while(YARD.t<e-1e-6){const g=goal(YARD.t),a=this.to(g[0],g[1]),w=cl(diff(a,this.yaw)*2.2,-rate,rate);this.w_=(this.w_||0)+cl(w-(this.w_||0),-3.2/60,3.2/60);this.yaw+=this.w_/60;this.v+=cl(v-this.v,-4/60,4/60);const up=cl((h-this.up)*1.3,-climb,climb);this.vu=(this.vu||0)+cl(up-(this.vu||0),-6/60,6/60);const X=this.x,Z=this.z;this.x+=Math.sin(this.yaw)*this.v/60;this.z+=Math.cos(this.yaw)*this.v/60;this.up=Math.max(0,this.up+this.vu/60);this.set=[this.x,this.z];if(g[2]&&g[2]())return;yield}}
 // a slow circle round a place
 circle(c,R,dir=1){return()=>{const x=this.x-c.x,z=this.z-c.z,a=Math.atan2(x,z)+dir*(.55),r=R+(Math.hypot(x,z)-R)*.4;return[c.x+Math.sin(a)*r,c.z+Math.cos(a)*r]}}
 *stab(who){this.play('stab_wind');this.firm=true;let locked=false;this.heardOnce('lock',()=>locked=true);for(let e=YARD.t+.7;YARD.t<e-1e-6;){this.face=locked?null:this.to(who.x,who.z);yield}yield*this.does('stab');yield*this.does('stab_rest');this.firm=false}
 // hangs, screams, falls on him. ends: 'up' or 'down'
 *dive(who,{ends='up',dist=10}={}){this.play('dive_wind');let lock=false;this.heardOnce('lock',()=>lock=true);const h=this.up,x=this.x,z=this.z,b=YARD.t;let px=x,pz=z,was=0;while(YARD.t<b+1-1e-6){yield;const t=YARD.t-b,k=FLY.travel('dive_wind',t),d=k-was;was=k;if(!lock)this.yaw+=cl(diff(this.to(who.x,who.z),this.yaw)*3.5,-2.6,2.6)/60;px+=Math.sin(this.yaw)*d;pz+=Math.cos(this.yaw)*d;this.set=[px,pz];this.up=FLY.height('dive_wind',t,{h})}
  yield*this.does('dive',{s:.72,air:true,dist});if(ends==='up'){yield*this.does('dive_rest',{air:true});this.v=6.5;this.vu=1}else{this.play('dive_rest');const b2=YARD.t;let v=13;while(YARD.t<b2+.9-1e-6){yield;this.up=Math.max(0,this.up-2.3/60);v=Math.max(0,v-(this.up>0?9:17)/60);this.set=[this.x+Math.sin(this.yaw)*v/60,this.z+Math.cos(this.yaw)*v/60];this.x=this.set[0];this.z=this.set[1]}}}
 heardOnce(n,f){const was=this.heard;this.heard=(m,d)=>{was?.(m,d);if(m===n){this.heard=was;f(d)}}}
 hurt(b){if(this.dead)return;const w=b.way,P=b.push;this.hp-=b.dmg;YARD.log.push([+YARD.t.toFixed(3),this.i,'struck',b.dmg,P?.kind||'',+(P?.metres||0).toFixed(2)]);this.struck?.(w,P)}
 // thrown: n is what it plays meanwhile
 throw_(v,n='die',o){this.job=null;this.firm=true;this.r.play(n,o);this.fly={v:[...v],t:0,on:false}}
 flies(dt){const f=this.fly,G=FORCE,slow=v=>{const l=Math.hypot(f.v[0],f.v[2]),k=l>0?Math.max(0,l-v)/l:0;f.v[0]*=k;f.v[2]*=k};f.t+=dt;if(!f.on)f.v[1]-=G.g*dt;const y=this.y;this.x+=f.v[0]*dt;this.z+=f.v[2]*dt;this.up=f.on?0:Math.max(0,this.up+f.v[1]*dt+y-this.y);if(this.up<=0&&f.v[1]<=0){if(!f.on){f.on=true;YARD.log.push([+YARD.t.toFixed(3),this.i,'down',+(-f.v[1]).toFixed(1)]);slow(-G.drag*(1+G.bounce)*f.v[1]);f.then?.()}f.v[1]=0;slow(G.drag*G.g*dt)}}
 // what it does now may give it something else to do
 runs(){const j=this.job;if(j&&j.next().done&&this.job===j)this.job=null}
 step(dt){if(this.watch){const w=this.watch.call?this.watch():this.watch;w?this.r.lookAt(w.x,(w.y??0)+1.25,w.z):this.r.lookAt(null)}if(this.fly){this.flies(dt);this.runs();this.r.place(this.x,this.y+this.up,this.z,this.yaw);this.r.update(dt);return}
  this.set=null;this.runs();
  if(this.set){[this.x,this.z]=this.set;this.vx=this.vz=0}else{const k=this.acc*dt,dx=this.want[0]-this.vx,dz=this.want[1]-this.vz,l=Math.hypot(dx,dz)||1,m=Math.min(1,k/l);this.vx+=dx*m;this.vz+=dz*m;/* they keep out of each other's wings */if(!this.up&&Math.hypot(...this.want)>.1)for(const o of YARD.A){if(o===this||o.gone||o.up>1.2)continue;const x=this.x-o.x,z=this.z-o.z,l=Math.hypot(x,z)||1;if(l<3.4){const k=(3.4-l)*9*dt;this.vx+=x/l*k;this.vz+=z/l*k}}this.x+=this.vx*dt;this.z+=this.vz*dt;
   if(this.face!==null){const e=diff(this.face,this.yaw),w=this.turn;this.wy=(this.wy||0)+cl(cl(e*5,-w,w)-(this.wy||0),-14*dt,14*dt);this.yaw+=this.wy*dt}}
  const l=YARD.ledgeAt(this.x,this.z);this.r.place(this.x,this.up>0||l===null?this.y+this.up:l,this.z,this.yaw);this.r.update(dt)}}
const YARD=window.YARD={A:[],O:[-3,26],t:0,most:60,log:[],Lead,ledges:[],
 y:(x,z)=>FIGHT.arena.y(x,z)??VISTA.world.ground(x,z)??0,ledgeAt(){return null},
 puffs(...a){const X=VISTA.world.scorpionFx;if(X?.ok&&!YARD.quiet)X.puffs(...a)},
 sand(a,n,d){const X=VISTA.world.scorpionFx;if(!X?.ok||YARD.quiet||a.up>1.6&&n!=='beat')return;const v=d.v??0;if(n==='step'){X.op?.(5,d.x,d.z,d.hand?.12:.13,a.yaw,0,.6);if(v>.45)X.puffs(d.x,d.z,.05,2+Math.round(5*v),.5+v*.6,.3+.5*v,.09+.08*v,.5+.25*v,.2+.2*v,-a.vx*.12,-a.vz*.12)}
  if(n==='beat'&&a.up<2.6)X.puffs(a.x,a.z,.9,10,2.2,.3,.22,.9,.22);if(n==='drag')X.puffs(d.x,d.z,.05,4,.4,.3,.09,.6,.25);if(n==='body_down')X.puffs(a.x,a.z,.5,12+Math.round(14*v),2.2,.6,.24,1,.45);if(n==='strike'&&d.clip==='stab')X.puffs(d.x,d.z,.08,14,1.5,1.3,.12,.8,.5);if(n==='out')X.puffs(d.x,d.z,.08,8,1,1.4,.10,.7,.45);if(n==='strike'&&d.clip==='wing')X.puffs(a.x+Math.sin(a.yaw)*1.2,a.z+Math.cos(a.yaw)*1.2,1.1,34,3.2,.7,.26,1,.42,Math.sin(a.yaw)*3,Math.cos(a.yaw)*3);if(n==='off')X.puffs(a.x,a.z,.5,18,2,.7,.2,.9,.4)},
 cam(f){YARD.shot=f},only(...l){for(const a of YARD.A){const on=l.includes(a.i);a.r.hide(!on);a.gone=!on}},
 // the game's camera (js/camera.js: VIEW), over a place of the ground instead of the hero
 view(x,z,yaw=0,d=VIEW_.dist){const a=VIEW_.pitch*D,y=yaw*D,l=[x,YARD.y(x,z)+VIEW_.lift,z];return{p:[l[0]+Math.sin(y)*Math.cos(a)*d,l[1]+Math.sin(a)*d,l[2]+Math.cos(y)*Math.cos(a)*d],l,f:VIEW_.fov}},
 close(x,z,yaw,pitch,d,f=30,h=.9){const a=pitch*D,y=yaw*D,l=[x,YARD.y(x,z)+h,z],p=[l[0]+Math.sin(y)*Math.cos(a)*d,l[1]+Math.sin(a)*d,l[2]+Math.cos(y)*Math.cos(a)*d];p[1]=Math.max(p[1],YARD.y(p[0],p[2])+.35);return{p,l,f}},
 // near, goes along with one, softly
 with(key,a,yaw,pitch,d,{f=32,h=.9,k=.09,lift=1}={}){const S=YARD.shots??={},w=[a.x,a.up*lift,a.z],q=S[key]??=w.slice();for(let i=0;i<3;i++)q[i]+=(w[i]-q[i])*k;const c=YARD.close(q[0],q[2],yaw,pitch,d,f,h+q[1]);return c},
 async make(n){const {create,travel,height,CLIPS}=await import('/vista/js/flyer.js'),{VIEW}=await import('/vista/js/camera.js'),{GROUND}=await import('/vista/js/hit-force.js'),{GLTFLoader}=await import('/vista/lib/addons/loaders/GLTFLoader.js');window.FLY={travel,height,CLIPS};window.VIEW_=VIEW;window.FORCE=GROUND;const g=VISTA,W=g.world,F=FIGHT,M=F.him,q=new GLTFLoader(),assets={once:(k,f)=>f(),g:q};
  g.place.root.traverse(m=>{if(/^sand/.test(m.name)&&m.material.again)m.material.again({tint:[.66,.54,.39]})});
  /* a wider sun than the desert's (.003 to .004 there): so the shadow of one that is five metres up is soft, and sharpens as it comes down. For the shore: sun.soft .018. window.SOFT=0 leaves it as the desert has it */{const {frame}=await import('/vista/gpu/frame.js'),v=window.SOFT??.018;if(v)Object.defineProperty(frame.uMoonSoft,'value',{get:()=>v,set(){}})}
  // the Beast is not here, and neither is anything that speaks of it
  M.body.root.visible=false;F.f.x=0;F.f.z=-60;M.solid=()=>false;M.shown=()=>false;M.targets=()=>YARD.A.filter(a=>!a.gone&&!a.dead&&a.up<1.8).map(a=>a.target);M.thing=()=>null;M.struck=()=>false;M.cut=(p,o,crit,s)=>{try{Object.getPrototypeOf(M).cut.call(M,p,o,crit,s)}catch{}};M.step=dt=>YARD.step(dt);M.body.update=()=>{};
  for(let i=0;i<n;i++){const r=await create({assets,seed:i+1});r.ground=(x,z)=>YARD.y(x,z);W.join(r.b);W.own?.known?.(r.root);YARD.A.push(new Lead(r,i))}
  const S=g.rig.step;g.rig.step=dt=>{S.call(g.rig,dt);const c=g.rig.cam,s=YARD.shot?.(YARD.t);if(s){c.fov=s.f;c.position.set(...s.p);c.up.set(0,1,0);c.lookAt(...s.l);c.updateProjectionMatrix();c.updateMatrixWorld();g.rig.focusD=Math.hypot(s.p[0]-s.l[0],s.p[1]-s.l[1],s.p[2]-s.l[2])}else if(g.rig.gdT!==VIEW.dist){g.rig.gdT=g.rig.gd=VIEW.dist}for(const a of YARD.A)a.r.cam=c};
  await g.g.ready()},
 // a stone of this place, that high, to sit on
 stone(name,x,z,yaw,high,wide=1){const T=VISTA.THREE;let o=null;VISTA.place.root.traverse(m=>{if(!o&&m.isMesh&&m.name===name)o=m});if(!o)throw Error('no '+name);const g=o.geometry.clone();g.computeBoundingBox();const B=g.boundingBox,k=high/(B.max.y-B.min.y);g.translate(-(B.max.x+B.min.x)/2,-B.min.y,-(B.max.z+B.min.z)/2);const m=new T.Mesh(g,o.material);m.scale.set(k*wide,k,k*wide);m.castShadow=m.receiveShadow=true;m.userData={...o.userData};const s=new T.Group();s.add(m);s.position.set(x,YARD.y(x,z)-.12,z);s.rotation.y=yaw*D;s.updateMatrixWorld(true);VISTA.world.join({root:s});VISTA.world.own?.known?.(s);/* its top, metres over the sand, under the middle of it */const R=new T.Raycaster(new T.Vector3(x,YARD.y(x,z)+30,z),new T.Vector3(0,-1,0)),h=R.intersectObject(m,false)[0];s.top=(h?h.point.y:new T.Box3().setFromObject(s).max.y)-YARD.y(x,z);console.log('stone',name,'top',s.top.toFixed(2),!!h);return s},
 hero(x,z,yaw){const F=FIGHT;F.pos.set(x,YARD.y(x,z),z);F.pos1.copy(F.pos);F.vel=[0,0];F.face=F.turn=yaw*D;F.hero.yaw=F.face;F.hero.on=false;F.state='free';F.quiet?.(0);VISTA.rig.cut=true},
 step(dt){YARD.t+=dt;YARD.scene?.(dt);for(const a of YARD.A)if(!a.gone)a.step(dt)},
 // time passes, and nobody looks
 skip(s){YARD.quiet=true;for(let i=0;i<Math.round(s*60);i++)FIGHT.step(1/60,YARD.t,0,0);YARD.quiet=false;VISTA.rig.cut=true}};
})();
