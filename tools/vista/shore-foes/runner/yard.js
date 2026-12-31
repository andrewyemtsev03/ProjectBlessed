// The yard, inside the page (yard.mjs puts it there): the fight page's hero, sword and sand, and runners who are led by hand. Nothing here belongs to the game: who goes where is written down in scenes.js as a film is, the pack's own mind is js/roam*.js.
// YARD: A the runners' leaders (Lead), O the middle, y(x,z), cam(fn|null), view(x,z,[yaw,dist]) the game's camera over a place, say(list) what happened
(()=>{const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),diff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),D=Math.PI/180;
class Lead{
 constructor(r,i){this.r=r;this.i=i;this.x=this.z=this.yaw=0;this.vx=this.vz=0;this.want=[0,0];this.face=null;this.turn=5;this.acc=9;this.watch=null;this.job=null;this.fly=null;this.up=0;this.firm=false;this.rad=.42*YARD.K;this.hp=YARD.most;
  r.on((n,d)=>{YARD.log.push([+YARD.t.toFixed(3),i,n,d.clip]);YARD.sand(this,n,d);this.heard?.(n,d)});
  this.target={id:'r'+i,get x(){return this.o.x},get y(){return this.o.y},get z(){return this.o.z},o:this,r:.32*YARD.K,h:1.1*YARD.K,light:true,get max(){return YARD.most},get hp(){return this.o.hp},open:false,hurt:b=>this.hurt(b),burn(){},parried(){},thrown(){}}}
 get y(){return YARD.y(this.x,this.z)}get dead(){return this.hp<=0}
 put(x,z,yaw,clip='idle',from=Math.random()){this.x=x;this.z=z;this.yaw=yaw*D;this.r.place(x,this.y,z,this.yaw);this.r.play(clip,{fade:0,from});this.r.first=true;return this}
 go(g){this.job=g.call(this,this);return this}
 to(x,z){return Math.atan2(x-this.x,z-this.z)}far(x,z){return Math.hypot(x-this.x,z-this.z)}
 play(n,o){return this.r.play(n,o)}
 *wait(s){const e=YARD.t+s;while(YARD.t<e-1e-6)yield}
 // to a place, at that speed; it slows down before it
 *way(x,z,v,{near=.25,clip,ease=1.2,fade}={}){this.play(clip||(v>3?'run':'walk'),{fade});while(this.far(x,z)>near){const d=this.far(x,z),a=this.to(x,z),k=v*cl(.25+d/ease);this.want=[Math.sin(a)*k,Math.cos(a)*k];this.face=a;yield}this.want=[0,0]}
 // round somebody, looking at him
 *ring(who,s,R,dir=1,v=2.4){this.play('circle',{side:dir});const e=YARD.t+s;while(YARD.t<e){const a=this.to(who.x,who.z),d=this.far(who.x,who.z),k=cl((d-R)*1.4,-1.4,2.2),b=a-dir*Math.PI/2,V=v;{/* room between it and the ones before and behind it */let fore=9,back=9;const at=o=>Math.atan2(o.x-who.x,o.z-who.z);for(const o of YARD.A)if(o!==this&&!o.fly&&!o.gone){const q=diff(at(o),at(this))*dir;if(q>0)fore=Math.min(fore,q);else back=Math.min(back,-q)}v=V*cl(1+(Math.min(fore,1.2)-Math.min(back,1.2))*.8,.25,1.7)}this.want=[Math.sin(b)*v+Math.sin(a)*k,Math.cos(b)*v+Math.cos(a)*k];v=V;this.face=a;yield}this.want=[0,0]}
 // one of the attacks, with the times and ways of the clips
 *nip(who){this.play('nip_wind');this.firm=true;let locked=false,off=this.heardOnce('lock',()=>locked=true);const a0=()=>this.to(who.x,who.z);for(let e=YARD.t+.6;YARD.t<e-1e-6;){if(!locked)this.face=a0();yield}yield*this.along('nip',.1);this.r.play('nip_rest');yield*this.wait(.7);this.firm=false}
 *leap(who,over=.3*YARD.K){this.play('leap_wind');this.firm=true;let spot=null;this.heardOnce('lock',()=>spot=[who.x,who.z]);for(let e=YARD.t+.75;YARD.t<e-1e-6;){this.face=spot?this.to(...spot):this.to(who.x,who.z);yield}spot??=[who.x,who.z];const x=this.x,z=this.z,d=this.far(...spot)-over,s=Math.sin(this.yaw),c=Math.cos(this.yaw);this.play('leap');const b=YARD.t;while(YARD.t<b+.4-1e-6){yield;const k=RUN.travel('leap',YARD.t-b);this.set=[x+s*d*k,z+c*d*k]}yield*this.along('leap_rest',.8);this.firm=false}
 // a clip that carries it
 *along(n,s){this.play(n);const x=this.x,z=this.z,b=YARD.t,S=Math.sin(this.yaw),C=Math.cos(this.yaw);while(YARD.t<b+s-1e-6){yield;const k=RUN.travel(n,YARD.t-b);this.set=[x+S*k,z+C*k]}}
 heardOnce(n,f){const was=this.heard;this.heard=(m,d)=>{was?.(m,d);if(m===n){this.heard=was;f(d)}}}
 hurt(b){if(this.dead&&this.fly)return;const w=b.way,P=b.push;this.hp-=b.dmg;YARD.log.push([+YARD.t.toFixed(3),this.i,'struck',b.dmg,P?.kind||'',+(P?.metres||0).toFixed(2)]);if(this.lands||P?.kind==='thrown'||this.hp<=0){const v=P?.kind==='thrown'&&!this.lands?P.v:[w[0]*6.4,3.2,w[1]*6.4];this.throw_(v)}else{this.job=null;this.want=[0,0];this.vx=this.vz=0;this.r.hit(w[0],w[1],.8);const self=this;this.go(function*(){yield*self.along('flinch',.4);self.then&&(yield*self.then())})}}
 throw_(v){this.job=null;this.firm=true;this.r.eat(null);this.yaw=Math.atan2(-v[0],-v[2]);this.r.play('thrown',{fade:.05});if(this.spin)this.r.thrown(...this.spin);this.fly={v:[...v],up:FORCE.mid-FORCE.lies,t:0,on:false}}
 flies(dt){const f=this.fly,G=FORCE,slow=v=>{const l=Math.hypot(f.v[0],f.v[2]),k=l>0?Math.max(0,l-v)/l:0;f.v[0]*=k;f.v[2]*=k};f.t+=dt;if(!f.on)f.v[1]-=G.g*dt;const y=this.y;this.x+=f.v[0]*dt;this.z+=f.v[2]*dt;f.up=f.on?0:Math.max(0,f.up+f.v[1]*dt+y-this.y);/* once down it stays down, downhill as well */if(f.up<=0&&f.v[1]<=0){if(!f.on){f.on=true;YARD.log.push([+YARD.t.toFixed(3),this.i,'down',+(-f.v[1]).toFixed(1)]);this.r.play(this.lands||'land',{fade:.08});YARD.puffs(this.x,this.z,.35,16,2.4,.5,.24,.9,.45,f.v[0]*.3,f.v[2]*.3);slow(-G.drag*(1+G.bounce)*f.v[1])}f.v[1]=0;slow(G.drag*G.g*dt)}
  this.r.place(this.x,this.y+Math.max(0,f.up-(G.mid-G.lies)*cl(1-f.t/.22)),this.z,this.yaw);if(f.on&&Math.hypot(f.v[0],f.v[2])<.05&&f.t>1.5)this.done=true}
 step(dt){if(this.watch){const w=this.watch.call?this.watch():this.watch;w?this.r.lookAt(w.x,(w.y??0)+1.25,w.z):this.r.lookAt(null)}if(this.fly){this.flies(dt);this.r.update(dt);return}
  this.set=null;if(this.job&&this.job.next().done)this.job=null;
  if(this.set){[this.x,this.z]=this.set;this.vx=this.vz=0}else{const k=this.acc*dt,dx=this.want[0]-this.vx,dz=this.want[1]-this.vz,l=Math.hypot(dx,dz)||1,m=Math.min(1,k/l);this.vx+=dx*m;this.vz+=dz*m;this.x+=this.vx*dt;this.z+=this.vz*dt}
  if(!this.firm)for(const o of YARD.A)if(o!==this&&!o.fly){const dx=this.x-o.x,dz=this.z-o.z,d=Math.hypot(dx,dz)||1,q=this.rad+o.rad-d;if(q>0){const w=Math.min(q,1.2*dt)*(o.firm?1:.5);this.x+=dx/d*w;this.z+=dz/d*w}}
  if(this.face!==null){const e=diff(this.face,this.yaw),w=this.turn*dt;this.spin_=cl(e*8*dt,-w,w);this.yaw+=this.spin_}
  this.r.place(this.x,this.y,this.z,this.yaw);this.r.update(dt)}}
const YARD=window.YARD={A:[],O:[-3,26],t:0,K:1/* how big they are: SIZE.runner */,most:60,log:[],Lead,
 y:(x,z)=>FIGHT.arena.y(x,z)??VISTA.world.ground(x,z)??0,
 puffs(...a){const X=VISTA.world.scorpionFx;if(X?.ok&&!YARD.quiet)X.puffs(...a)},
 sand(a,n,d){const X=VISTA.world.scorpionFx;if(!X?.ok||YARD.quiet)return;const v=d.v??0;if(n==='step'){if(d.x===undefined)return;X.op?.(5,d.x,d.z,.13*YARD.K,a.yaw,0,.62);if(v>.45)X.puffs(d.x,d.z,.05,2+Math.round(5*v),.5+v*.7,.35+.5*v,.09+.08*v,.5+.25*v,.22+.2*v,-a.vx*.12,-a.vz*.12)}
  if(n==='scrape')X.puffs(d.x,d.z,.05,6,.5,.7,.10,.6,.34,-Math.sin(a.yaw)*1.1,-Math.cos(a.yaw)*1.1);if(n==='plough')X.puffs(d.x,d.z,.08,9,.8,.7,.15,.8,.4,a.vx*.2+Math.sin(a.yaw)*.8,a.vz*.2+Math.cos(a.yaw)*.8);if(n==='body_down')X.puffs(a.x,a.z,.35,14,1.6,.4,.22,.9,.4);if(n==='tail_down')X.puffs(d.x??a.x,d.z??a.z,.1,5,.7,.3,.12,.7,.3)},
 cam(f){YARD.shot=f},only(...l){for(const a of YARD.A)a.r.hide(!l.includes(a.i))},
 // the game's camera (js/camera.js: VIEW), over a place of the ground instead of the hero
 view(x,z,yaw=0,d=VIEW_.dist){const a=VIEW_.pitch*D,y=yaw*D,l=[x,YARD.y(x,z)+VIEW_.lift,z];return{p:[l[0]+Math.sin(y)*Math.cos(a)*d,l[1]+Math.sin(a)*d,l[2]+Math.cos(y)*Math.cos(a)*d],l,f:VIEW_.fov}},
 close(x,z,yaw,pitch,d,f=30,h=.7){const a=pitch*D,y=yaw*D,l=[x,YARD.y(x,z)+h,z];return{p:[l[0]+Math.sin(y)*Math.cos(a)*d,l[1]+Math.sin(a)*d,l[2]+Math.cos(y)*Math.cos(a)*d],l,f}},
 // from beside: across the line from one to the other, as it lay when the shot began. key: one shot, one place; o: d, pitch, side (1|-1), k 0 on him .. 1 on the other, turn degrees off the square, h, f; follow: goes along with the runner
 beside(key,a,b,{d=4.6,pitch=8,side=1,k=.5,turn=0,h=.75,f=32,follow=0}={}){const S=YARD.shots??={},q=S[key]??={x:a.x+(b.x-a.x)*k,z:a.z+(b.z-a.z)*k,yaw:Math.atan2(b.x-a.x,b.z-a.z)/D+90*side+turn};if(follow){q.x+=(a.x-q.x)*follow;q.z+=(a.z-q.z)*follow}return YARD.close(q.x,q.z,q.yaw,pitch,d,f,h)},
 async make(n){const {create,travel,CLIPS}=await import('/vista/js/runner.js'),{VIEW}=await import('/vista/js/camera.js'),{GROUND}=await import('/vista/js/hit-force.js'),{GLTFLoader}=await import('/vista/lib/addons/loaders/GLTFLoader.js');const {SIZE}=await import('/vista/assets/shore/foes/body.js');YARD.K=SIZE.runner;window.RUN={travel,CLIPS};window.VIEW_=VIEW;window.FORCE=GROUND;const g=VISTA,W=g.world,F=FIGHT,M=F.him,q=new GLTFLoader(),assets={once:(k,f)=>f(),g:q};
  g.place.root.traverse(m=>{if(/^sand/.test(m.name)&&m.material.again)m.material.again({tint:[.66,.54,.39]})});
  // the Beast is not here, and neither is anything that speaks of it
  M.body.root.visible=false;F.f.x=0;F.f.z=-60;M.solid=()=>false;M.shown=()=>false;M.targets=()=>YARD.A.filter(a=>!a.gone&&!a.dead).map(a=>a.target);M.thing=()=>null;M.struck=()=>false;M.cut=(p,o,crit,s)=>{try{Object.getPrototypeOf(M).cut.call(M,p,o,crit,s)}catch{}};M.step=dt=>YARD.step(dt);const up=M.body.update?.bind(M.body);M.body.update=()=>{};void up;
  for(let i=0;i<n;i++){const r=await create({assets,seed:i+1});r.ground=(x,z)=>YARD.y(x,z);W.join(r.b);W.own?.known?.(r.root);YARD.A.push(new Lead(r,i))}
  const S=g.rig.step;g.rig.step=dt=>{S.call(g.rig,dt);const c=g.rig.cam,s=YARD.shot?.(YARD.t);if(s){c.fov=s.f;c.position.set(...s.p);c.up.set(0,1,0);c.lookAt(...s.l);c.updateProjectionMatrix();c.updateMatrixWorld();g.rig.focusD=Math.hypot(s.p[0]-s.l[0],s.p[1]-s.l[1],s.p[2]-s.l[2])}else if(g.rig.gdT!==VIEW.dist){g.rig.gdT=g.rig.gd=VIEW.dist}for(const a of YARD.A)a.r.cam=c};
  await g.g.ready()},
 // something long dead: ribs and skull of the great bones that lie in this place, smaller
 async bones(x,z,yaw=0,k=1){const T=VISTA.THREE,s=new T.Group(),y=yaw*D;for(const [n,long,dx,dz,r,sink] of [['ribcage',2.1,0,0,0,.10],['skull',.62,1.35,.25,.5,.06]]){let o=null;VISTA.place.root.traverse(m=>{if(!o&&m.isMesh&&m.name===n)o=m});if(!o)continue;const g=o.geometry.clone();g.computeBoundingBox();const B=g.boundingBox,K=k*long/Math.max(B.max.x-B.min.x,B.max.z-B.min.z);g.translate(-(B.max.x+B.min.x)/2,-B.min.y,-(B.max.z+B.min.z)/2);const m=new T.Mesh(g,o.material);m.scale.setScalar(K);m.position.set(dx*k,-sink*k,dz*k);m.rotation.y=r;m.castShadow=m.receiveShadow=true;m.userData={...o.userData};s.add(m)}s.position.set(x,YARD.y(x,z),z);s.rotation.y=y;s.updateMatrixWorld(true);VISTA.world.join({root:s});VISTA.world.own?.known?.(s);YARD.ox=s;return s},
 hero(x,z,yaw){const F=FIGHT;F.pos.set(x,YARD.y(x,z),z);F.pos1.copy(F.pos);F.vel=[0,0];F.face=F.turn=yaw*D;F.hero.yaw=F.face;F.hero.on=false;F.state='free';F.quiet?.(0);VISTA.rig.cut=true},
 step(dt){YARD.t+=dt;YARD.scene?.(dt);for(const a of YARD.A)if(!a.gone)a.step(dt)},
 // time passes, and nobody looks
 skip(s){YARD.quiet=true;for(let i=0;i<Math.round(s*60);i++)FIGHT.step(1/60,YARD.t,0,0);YARD.quiet=false;VISTA.rig.cut=true}};
})();
