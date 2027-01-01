// In the page, once the fight is ready: what the takes (takes.js) have in common.
//   TAKE.auto(F,t)     what he does, t: seconds of the take (below 0: before the film begins)      TAKE.cam(t) => {pos,at,fov}  where a free camera stands; left out it is the game's own
window.SET=(()=>{const F=()=>FIGHT,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
 const S={cl,ease,mix,t:0,
  // from one place to another in sec seconds, without a start and a stop if flat
  push:(a,b,sec,{flat=.0}={})=>t=>{const k=flat?cl(t/sec,-.2,1.2):ease(t/sec);return{pos:mix(a.pos,b.pos,k),at:mix(a.at,b.at,k),fov:(a.fov||38)+((b.fov||a.fov||38)-(a.fov||38))*k}},
  put(x,z,face){const f=F();f.pos.x=x;f.pos.z=z;f.pos.y=f.arena.y(x,z)??f.pos.y;f.pos1.copy(f.pos);f.vel[0]=f.vel[1]=0;if(face!==undefined){f.face=f.turn=face;f.hero.yaw=face}f.hero.on=false;f.rig.look=null;f.rig.cut=true},
  click(h){const H=ARMS.hands;ARMS.press(h);H.release(h)},down(h){ARMS.press(h)},up(h){ARMS.hands.release(h)},
  key(code){for(const k of ['keydown','keyup'])dispatchEvent(new KeyboardEvent(k,{code,bubbles:true}))},
  roll(){F().input.queue('dodge')},
  arm(...l){const A=ARMS,H=A.hands;H.time=()=>F().clock;if(l.length===1)A.give('r',l[0]);else l.forEach((id,i)=>{const h='lr'[i];if(!id){if(H[h].thing)H.lay(h,{x:900,y:0,z:900,yaw:0});return}if(H.arms(h)?.id!==id)A.give(h,id)});A.dress?.()},
  relic(id){ARMS.skills.carry(id);ARMS.skills.relic.held.left=0},
  to(x,z,k=1){const p=F().pos,A=F().arena,q=A.line(p.x,p.z,x,z)?[x,z]:A.path(p.x,p.z,x,z)||[x,z],a=q[0]-p.x,b=q[1]-p.z,l=Math.hypot(a,b)||1;return l<.12?[0,0]:[a/l*k,b/l*k]},
  aim(x,z){const f=F();f.aim.set(x,f.pos.y+.9,z)},d:(a,b=F().pos)=>Math.hypot(a.x-b.x,a.z-b.z),
  near(L){return[...L].sort((a,b)=>S.d(a)-S.d(b))[0]},
  // once: at that second of the take, and not again
  done:new Set(),at(t,s,name,f){if(t>=s&&!S.done.has(name)){S.done.add(name);f();return true}return false},note(...a){S.log.push([+S.t.toFixed(2),...a])},log:[]};
 return S})();
window.TAKES={};
// one picture: the clock, the game, the sound
window.STEP=async(dt,grab)=>{CLOCK.tick(dt*1000);VISTA.frames(1,dt);/* now: the canvas is empty again after the first wait */grab?.();SET.t+=dt;SET.heard=(SET.heard||0)+dt;await CLOCK.hear(SET.heard)};
window.BEGIN=async(name,o)=>{const T=window.TAKE=TAKES[name],F=FIGHT,V=VISTA,rig=V.rig;CLOCK.hold();V.hold();dispatchEvent(new KeyboardEvent('keydown',{code:'ShiftRight'}));dispatchEvent(new KeyboardEvent('keyup',{code:'ShiftRight'}));DICE(o.dice||T.dice||7);F.told={met:1};document.body.classList.toggle('bare',!T.hud);
 const step=rig.step.bind(rig);rig.step=dt=>{step(dt);const c=TAKE.cam?.(SET.t,F);if(c){rig.cam.position.set(...c.pos);rig.cam.up.set(c.roll||0,1,0).normalize();rig.cam.lookAt(...c.at);rig.cam.fov=c.fov||38;if(c.far){rig.cam.far=c.far}rig.cam.updateProjectionMatrix();rig.cam.updateMatrixWorld();rig.focusD=Math.hypot(...c.pos.map((v,i)=>v-c.at[i]));if(c.cut)rig.cut=true}};
 /* a free camera sees the game from where the game's own never does: nothing is opened there round the hero (js/fight-look.js) */if(T.cam&&!T.opens)F.fx.look.see=function(){this.cut=this.flame=this.foe=this.air=0};SET.t=-(T.lead??2);if(T.hour!==undefined)V.clock.set(T.hour);await T.make?.(F,SET);F.auto=f=>{if(T.hp!==0)f.hp=Math.max(f.hp,T.hp||70);return T.auto?.(f,SET.t,SET)||[0,0]}};
Object.assign(SET,{
 // a camera that goes with him: yaw (degrees, added to the place's own), pitch, dist, fov; k: how far it looks toward whom(F) ({x,y,z}); lift over the feet; lag: smaller is slower; turn: degrees a second; creep: metres a second nearer
 chase(o={}){let L=null;const q={yaw:0,pitch:24,dist:10,fov:40,k:.35,lift:1.2,lag:4,turn:0,creep:0,...o};return(t,F)=>{const p=F.pos,w=q.whom?.(F),k=w?q.k:0,T=[p.x+((w?.x??0)-p.x)*k,p.y+q.lift+((w?.y??p.y)-p.y)*k+(w?(q.up||0)*k:0),p.z+((w?.z??0)-p.z)*k];if(!w){T[0]=p.x;T[2]=p.z}if(!L||q.cut?.(t))L=T.slice();else{const a=1-Math.exp(-q.lag/60);L=L.map((v,i)=>v+(T[i]-v)*a)}
  const y=(F.rig.g.yaw+q.yaw+q.turn*t)*Math.PI/180,a=q.pitch*Math.PI/180,d=q.dist-q.creep*t,pos=[L[0]+Math.sin(y)*Math.cos(a)*d,L[1]+Math.sin(a)*d,L[2]+Math.cos(y)*Math.cos(a)*d];const s=F.fx.shake;void s;const g=F.arena.y(pos[0],pos[2]);if(g!==null&&pos[1]<g+.35)pos[1]=g+.35;return{pos,at:L,fov:q.fov}}},
 // a player: goes to the nearest living one, strikes in a rhythm (hands: 'lr'..), rolls at the seconds he is told
 brawl(o={}){const q={hands:'rl',gap:.5,reach:1.9,far:40,from:-99,to:99,...o};let n=0,next=-99,rolled=false;return(F,t)=>{const p=F.pos;if(F.fallen)return[0,0];
  for(const r of q.rolls||[])if(t>=r[0]&&!SET.done.has('roll'+r[0])){SET.done.add('roll'+r[0]);SET.roll();return[r[1],r[2]]}
  const L=F.him.targets().filter(b=>!(b.hp<=0)&&SET.d(b)<q.far&&(!q.only||q.only(b))),b=SET.near(L);if(!b)return q.idle?.(F,t)||[0,0];const gap=SET.d(b)-(b.r||.4);SET.aim(b.x,b.z);SET.foe=b;
  if(t>q.from&&t<q.to&&gap<q.reach&&t>next&&(F.state==='free'||F.state==='slash'&&F.st>.2)){const h=q.hands[n++%q.hands.length];SET.click(h);next=t+q.gap;SET.note('click',h)}
  return gap>q.stand&&t<q.to||gap>(q.stand??1.1)?SET.to(b.x,b.z):q.press?SET.to(b.x,b.z,.4):[0,0]}},
 lone(){return FIGHT.him.alone[0]},
 // a great beast of the shore put there, awake
 great(x,z,face){const F=FIGHT,L=F.him.alone[0],M=L.M,m=M.m;L.dead=false;m.home=[x,z,face];M.reset();L.wakes();L.mode='fight';m.go('hunt');m.f.cool=99;F.told={met:1,tyrant:1,clubtail:1,warned:1};return m}});
