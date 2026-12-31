// The film set, inside the page (film.mjs puts it there; built after the runner's yard, tools/vista/shore-foes/runner/yard.js): the fight page's hero, sword and sunlit sand, a flat sheet of clear water, and stalkers who are led by hand. Nothing here belongs to the game: who goes where is written down in scenes.js as a film is; the pack's own mind is js/roam*.js, the real sea is the Lost Shore's.
// SET: A the stalkers' leaders (Lead), O the middle, y(x,z), water (height of the sheet or null), cam(fn|null), view(x,z,[yaw,dist]) the game's camera over a place, close(..), log what happened
(()=>{const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)},diff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),D=Math.PI/180;
const WGSL=`//#use common
struct Sheet{a:vec4f,r:array<vec4f,48>}
@bind var<uniform> A:Sheet;
@bind var tNow:texture_2d<f32>;
@bind var tD:texture_depth_2d;
@bind var oC:texture_storage_2d<rgba16float,write>;
fn small(p:vec2f)->vec2f{let t=A.a.y;var g=vec2f(0.);for(var i=0;i<6;i++){let a=f32(i)*2.17+.6;let k=1.6+f32(i)*1.45;let d=vec2f(cos(a),sin(a));g+=d*cos(dot(p,d)*k+t*sqrt(k*9.8)*.55+f32(i)*3.1)*.020;}return g*(.6+.8*noise(p*.045+t*.006).r);}
fn net(p:vec2f)->f32{let t=A.a.y;let a=noise(p*.115+vec2f(t*.012,t*.007)).r;let b=noise(vec2f(p.x*.76-p.y*.65,p.x*.65+p.y*.76)*.13-vec2f(t*.010,-t*.011)).g;return pow(1.-abs(a-b),9.);}
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){let px=vec2i(id.xy);let now=textureLoad(tNow,px,0);let d=textureLoad(tD,px,0);let uv=(vec2f(px)+.5)/F.uRes;let P=worldAt(uv,min(d,.99999));let h=A.a.x;
 if(d>=1.||P.y>=h+.16){textureStore(oC,px,now);return;}
 /* sand it has been over is dark */if(P.y>=h){let w=1.-smoothstep(.0,.16,P.y-h);textureStore(oC,px,vec4f(now.rgb*mix(1.,.62,w),now.a));return;}
 let V=normalize(F.uCam-P);let up=h-P.y;let Q=P+V*(up/max(V.y,.12));var g=small(Q.xz);var foam=0.;let n=i32(A.a.z);
 for(var i=0;i<n;i++){let r=A.r[i];let e=Q.xz-r.xy;let l=length(e);let age=A.a.y-r.z;if(age<0.||l>7.){continue;}let R=.15+age*1.25;let x=(l-R)/(.10+.10*age);let a=r.w*exp(-age*1.5);let ring=exp(-x*x);g+=e/max(l,.05)*sin(x*3.)*ring*a*.42;foam+=ring*a*.55*smoothstep(1.6,.1,age)+smoothstep(.30+age*.5,0.,l)*a*.5*exp(-age*2.2);}
 let N=normalize(vec3f(-g.x,1.,-g.y));
 // the bottom, bent
 let q=vec2i(clamp(uv+N.xz*min(up,1.2)*vec2f(.030,.045)*min(1.,9./distance(F.uCam,Q)),vec2f(.001),vec2f(.999))*F.uRes);let d2=textureLoad(tD,q,0);let P2=worldAt((vec2f(q)+.5)/F.uRes,min(d2,.99999));let bent=P2.y<h-.02&&d2<1.;let low=select(now.rgb,textureLoad(tNow,q,0).rgb,bent);let B=select(P,P2,bent);
 let sun=F.uMoonCol*max(F.uMoonDir.y,.1);let deep=h-B.y;let way=deep/max(V.y,.2)+deep*.8;let T=exp(-way*vec3f(.62,.155,.125));let lit=.95+.55*net(B.xz)*smoothstep(.05,.5,deep)*exp(-deep*.35);
 var c=low*T*lit+vec3f(.020,.125,.130)*sun*(1.-exp(-way*.42))*.30;
 let fr=.02+.98*pow(1.-sat(dot(N,V)),5.);c=mix(c,vec3f(.16,.27,.40)*sun*.30,fr);let H=normalize(V+F.uMoonDir);c+=sun*pow(sat(dot(N,H)),1600.)*.14;
 let edge=smoothstep(.045,.0,up)*(.35+.65*smoothstep(.35,.65,noise(Q.xz*.9+A.a.y*.02).r));let f=sat(max(foam*smoothstep(.30,.72,noise(Q.xz*.55+vec2f(A.a.y*.013,0.)).g+foam*.35),edge*.14));c=mix(c,vec3f(.80,.86,.86)*sun*.26,f*.85);
 textureStore(oC,px,vec4f(c,now.a));}
`;
class Sheet{constructor(g){this.g=g;g.files['stalker-water']=WGSL;this.f=new Float32Array(4+48*4);this.A=g.buf('stalker water',this.f,GPUBufferUsage.UNIFORM);this.k=g.kernel('stalker water',['stalker-water']);this.n=0;this.at=0}
 ring(x,z,k){const o=4+(this.at++%48)*4;this.f[o]=x;this.f[o+1]=z;this.f[o+2]=SET.t;this.f[o+3]=k;this.n=Math.min(48,this.n+1)}
 draw(e,t){if(SET.water===null||!this.k.p)return null;const w=t.lit.width,h=t.lit.height;if(this.w!==w||this.h!==h){this.out?.destroy();this.out=this.g.tex('stalker water',this.w=w,this.h=h,'rgba16float',{draw:true})}this.f[0]=SET.water;this.f[1]=SET.t;this.f[2]=this.n;this.g.d.queue.writeBuffer(this.A,0,this.f);this.k.run(e,{A:this.A,tNow:t.lit,tD:SET.pipe.gD,oC:this.out},w/8,h/8);return this.out}}
class Lead{
 constructor(s,i){this.s=s;this.i=i;this.x=this.z=this.yaw=0;this.vx=this.vz=0;this.want=0;this.face=null;this.turn=1.9;this.acc=5;this.watch=null;this.job=null;this.fly=null;this.hp=170;this.wet=0;
  s.on((n,d)=>{SET.log.push([+SET.t.toFixed(3),i,n,d.clip]);SET.sand(this,n,d);this.heard?.(n,d)});
  const o=this;this.target={id:'s'+i,get x(){return o.x},get y(){return o.y},get z(){return o.z},r:.75,h:1.5,light:false,max:170,get hp(){return o.hp},open:false,hurt:b=>this.hurt(b),burn(){},parried(){},thrown(){}}}
 get y(){return SET.y(this.x,this.z)}get dead(){return this.hp<=0}
 put(x,z,yaw,clip='stand',from){this.x=x;this.z=z;this.yaw=yaw*D;this.s.place(x,this.y,z,this.yaw);this.s.reset();this.s.play(clip,{from});this.want=this.vx=this.vz=0;this.face=null;this.job=null;this.fly=null;this.slide=null;return this}
 go(g){this.job=g.call(this,this);return this}
 to(x,z){return Math.atan2(x-this.x,z-this.z)}far(x,z){return Math.hypot(x-this.x,z-this.z)}
 play(n,o){return this.s.play(n,o)}
 *wait(s){const e=SET.t+s;while(SET.t<e-1e-6)yield}
 *say(n,s,o){this.play(n,o);yield*this.wait(s??SCLIPS[n]??1)}
 // to a place at that speed, always the way it looks, as js/roam-beast.js leads it
 *way(x,z,v,{near=.35,clip,ease=1.4}={}){this.play(clip||(v>2.8?'rush_sand':'walk'));while(this.far(x,z)>near){const d=this.far(x,z),a=this.to(x,z);this.face=a;this.want=v*cl(.3+d/ease)*Math.max(.15,Math.cos(diff(a,this.yaw)));yield}this.want=0}
 *turnTo(a,s=1.2){this.face=a;const e=SET.t+s;while(SET.t<e&&Math.abs(diff(a,this.yaw))>.05)yield}
 // its blows, with the times of the table: it turns after him until the lock
 *blow(n,who,side){const T=SCLIPS,wind=n==='snap'?T.snap_wind_l:T[n+'_wind'],lock={snap:.30,surge:.35,slap:.30}[n],strike=n==='surge'?.48:T[n]??T.snap_l,rest=T[n+'_rest'],b=SET.t,back=n==='slap'?Math.PI:0;this.want=0;const was=this.turn;this.turn=2.4;this.play(n+'_wind',side?{side}:{});while(SET.t<b+wind-1e-6){if(SET.t<b+wind-lock)this.face=this.to(who.x,who.z)-back;yield}this.face=null;this.play(n);this.on_hit=true;while(SET.t<b+wind+strike-1e-6){if(n==='surge')this.set=(7.5-2.7)/.48;this.hits?.(n,SET.t-b-wind);yield}this.set=null;this.vx=this.vz=0;this.play(n+'_rest');yield*this.wait(rest);this.turn=was}
 // struck by the hero's own weapons
 hurt(b){const w=b.way,P=b.push;SET.log.push([+SET.t.toFixed(3),this.i,'struck',b.dmg,P?.kind||'',+(P?.metres||0).toFixed(2)]);if(this.fly||this.dead)return;const how=this.takes||'shoved';if(how==='toppled')return this.throw_([w[0]*3.6,2.5,w[1]*3.6]);if(how==='die'){this.hp=0;this.job=null;this.want=0;this.play('die');this.s.hit(w[0],w[1],1);return}
  this.job=null;this.want=0;this.vx=this.vz=0;this.face=null;this.play('shoved');this.s.hit(w[0],w[1],1);this.slide={v:[w[0]*.9,w[1]*.9],t:0};const next=this.after;this.go(function*(){yield*this.wait(.55);if(next)yield*next.call(this)})}
 throw_(v){this.job=null;this.want=0;this.face=null;this.play('toppled');this.fly={v:[...v],up:FORCE.mid-FORCE.lies,t:0,on:false}}
 flies(dt){const f=this.fly,G=FORCE,slow=v=>{const l=Math.hypot(f.v[0],f.v[2]),k=l>0?Math.max(0,l-v)/l:0;f.v[0]*=k;f.v[2]*=k};f.t+=dt;if(!f.on)f.v[1]-=G.g*dt;const y=this.y;this.x+=f.v[0]*dt;this.z+=f.v[2]*dt;f.up=f.on?0:Math.max(0,f.up+f.v[1]*dt+y-this.y);if(f.up<=0&&f.v[1]<=0){if(!f.on){f.on=true;f.down=f.t;this.s.play('toppled');SET.puffs(this.x,this.z,.35,34,2.6,.9,.3,1.1,.5,f.v[0]*.3,f.v[2]*.3);slow(-G.drag*(1+G.bounce)*f.v[1])}f.v[1]=0;slow(G.drag*G.g*dt)}
  this.s.place(this.x,this.y+Math.max(0,f.up-(G.mid-G.lies)*cl(1-f.t/.22)),this.z,this.yaw);if(f.on&&f.t>f.down+1.2){this.fly=null;const next=this.after;this.go(function*(){yield*this.say('get_up',.7);if(next)yield*next.call(this)})}}
 step(dt){const w=this.watch?.();w?this.s.lookAt(w.x,(w.y??0)+1.25,w.z):this.s.lookAt(null);if(this.fly){this.flies(dt);this.s.step(dt);return}
  if(this.job&&this.job.next().done)this.job=null;let v=this.want;if(this.set){v=this.set;this.v=v}else this.v=(this.v||0)+cl(v-(this.v||0),-this.acc*dt,this.acc*dt);const s=this.set??this.v;this.vx=Math.sin(this.yaw)*s;this.vz=Math.cos(this.yaw)*s;if(this.set===null&&this.stops){this.v=0}this.x+=this.vx*dt;this.z+=this.vz*dt;if(!this.set&&this.v>9)this.v=0;
  if(this.slide){const S=this.slide,k=x=>1-(1-cl(x/.4))**3,e=k(S.t+dt)-k(S.t);S.t+=dt;this.x+=S.v[0]*e;this.z+=S.v[1]*e;if(S.t>.4)this.slide=null}
  if(this.face!==null){const e=diff(this.face,this.yaw);this.w=(this.w||0)+cl(cl(e*4,-this.turn,this.turn)-(this.w||0),-9*dt,9*dt);this.yaw+=this.w*dt}else{this.w=(this.w||0)*Math.exp(-dt*8);this.yaw+=this.w*dt}
  this.s.place(this.x,this.y,this.z,this.yaw);this.s.step(dt);
  /* where it goes through the sheet it leaves rings */if(SET.water!==null){this.wet-=dt;const go=Math.hypot(this.vx,this.vz);if(this.wet<0){this.wet=.10+.45*Math.max(0,1-go/2.5);const T=VISTA.THREE,p=SET.v??=new T.Vector3();for(const n of ['Neck1','Hips','Tail4']){p.setFromMatrixPosition(this.s.bones[n].matrixWorld);if(SET.y(p.x,p.z)<SET.water-.05&&p.y-SET.water<.45&&SET.water-p.y<.55)SET.sheet.ring(p.x,p.z,(.10+.13*Math.min(go,5.5))*(n==='Tail4'?1:.7))}}}}}
const SET=window.SET={A:[],O:[-3,26],t:0,log:[],Lead,water:null,
 y:(x,z)=>FIGHT.arena.y(x,z)??VISTA.world.ground(x,z)??0,
 puffs(...a){const X=VISTA.world.scorpionFx;if(X?.ok&&!SET.quiet)X.puffs(...a)},
 sand(a,n,d){const X=VISTA.world.scorpionFx;if(!X?.ok||SET.quiet)return;const wet=(d.x!==undefined&&SET.water!==null&&SET.water>SET.y(d.x,d.z)+.02);if(wet){if(n==='step')SET.sheet.ring(d.x,d.z,.35+.5*(d.v||0));if(n==='out'||n==='shakes')for(let i=0;i<5;i++)SET.sheet.ring(a.x+Math.sin(a.yaw)*(i*.7-1.2)+.3*Math.sin(i*9),a.z+Math.cos(a.yaw)*(i*.7-1.2)+.3*Math.cos(i*7),.9);if(n==='belly'||n==='leaps')for(let i=0;i<4;i++)SET.sheet.ring(a.x+Math.sin(a.yaw)*(i-1.5),a.z+Math.cos(a.yaw)*(i-1.5),1.1);return}
  const s=Math.sin(a.yaw),c=Math.cos(a.yaw);if(n==='step'){X.op?.(5,d.x,d.z,.19,d.yaw??a.yaw,0,.7);X.puffs(d.x,d.z,.05,2+Math.round(6*d.v),.5+d.v*.6,.35+.4*d.v,.10+.08*d.v,.55+.25*d.v,.20+.2*d.v,-a.vx*.12,-a.vz*.12)}
  if(n==='belly')for(let i=-1;i<2;i++)X.puffs(a.x+s*i,a.z+c*i,.2,16,1.7,.5,.24,1,.42,a.vx*.2,a.vz*.2);if(n==='chin')X.puffs(a.x+s*2.2,a.z+c*2.2,.1,12,1.2,.5,.16,.8,.4,s,c);if(n==='beat'){const T=a.s.pose.tail[5],b=T.y;X.puffs(a.x-s*1.2-Math.sin(b)*1.7,a.z-c*1.2-Math.cos(b)*1.7,.1,12,1.6,.8,.16,.8,.42,-s,-c)}if(n==='leaps')X.puffs(a.x-s*.8,a.z-c*.8,.1,26,2.4,1.1,.22,1,.5,-s*2,-c*2);if(n==='lash')for(const k of [-1,0,1])X.puffs(a.x-s*2.6+c*k,a.z-c*2.6-s*k,.12,14,2.0,.8,.18,.9,.45,c*a.s.pose.side*-1.5,-s*a.s.pose.side*-1.5);if(n==='heaves')X.puffs(a.x,a.z,.15,10,.9,.4,.18,.8,.3)},
 cam(f){SET.shot=f},
 // the game's camera (js/camera.js: VIEW), over a place of the ground instead of the hero
 view(x,z,yaw=0,d=VIEW_.dist){const a=VIEW_.pitch*D,y=yaw*D,l=[x,SET.y(x,z)+VIEW_.lift,z];return{p:[l[0]+Math.sin(y)*Math.cos(a)*d,l[1]+Math.sin(a)*d,l[2]+Math.cos(y)*Math.cos(a)*d],l,f:VIEW_.fov}},
 // f: lens; h: over the ground there (or over the water)
 close(x,z,yaw,pitch,d,f=30,h=.8){const a=pitch*D,y=yaw*D,b=Math.max(SET.y(x,z),SET.water??-99),l=[x,b+h,z];return{p:[l[0]+Math.sin(y)*Math.cos(a)*d,l[1]+Math.sin(a)*d,l[2]+Math.cos(y)*Math.cos(a)*d],l,f}},
 async make(n){const {create,CLIPS}=await import('/vista/js/stalker.js'),{VIEW}=await import('/vista/js/camera.js'),{GROUND}=await import('/vista/js/hit-force.js'),{GLTFLoader}=await import('/vista/lib/addons/loaders/GLTFLoader.js');window.SCLIPS=CLIPS;window.VIEW_=VIEW;window.FORCE=GROUND;const g=VISTA,W=g.world,F=FIGHT,M=F.him,q=new GLTFLoader(),assets={once:(k,f)=>f(),g:q};
  g.place.root.traverse(m=>{if(/^sand/.test(m.name)&&m.material.again)m.material.again({tint:[.66,.54,.39]})});SET.pipe=g.pipe;SET.sheet=new Sheet(g.g);const own=W.own;own.water=(e,t)=>SET.sheet.draw(e,t);
  // the Beast is not here, and neither is anything that speaks of it
  M.body.root.visible=false;F.f.x=0;F.f.z=-60;M.solid=()=>false;M.shown=()=>false;M.targets=()=>SET.A.filter(a=>!a.gone&&!a.dead).map(a=>a.target);M.thing=()=>null;M.struck=()=>false;M.cut=(p,o,crit,s)=>{try{Object.getPrototypeOf(M).cut.call(M,p,o,crit,s)}catch{}};M.step=dt=>SET.step(dt);M.body.update=()=>{};
  for(let i=0;i<n;i++){const s=await create({assets,seed:i*7+3});s.ground=(x,z)=>SET.y(x,z);s.water=()=>SET.water;W.join(s.b);W.own?.known?.(s.root);SET.A.push(new Lead(s,i))}
  const S=g.rig.step;g.rig.step=dt=>{S.call(g.rig,dt);const c=g.rig.cam,s=SET.shot?.(SET.t);if(s){c.fov=s.f;c.position.set(...s.p);c.up.set(0,1,0);c.lookAt(...s.l);c.updateProjectionMatrix();c.updateMatrixWorld();g.rig.focusD=Math.hypot(s.p[0]-s.l[0],s.p[1]-s.l[1],s.p[2]-s.l[2])}else if(g.rig.gdT!==VIEW.dist){g.rig.gdT=g.rig.gd=VIEW.dist}for(const a of SET.A)a.s.cam=c};
  await g.g.ready();while(!SET.sheet.k.p)await new Promise(f=>setTimeout(f,20))},
 hero(x,z,yaw){const F=FIGHT;F.pos.set(x,SET.y(x,z),z);F.pos1.copy(F.pos);F.vel=[0,0];F.face=F.turn=yaw*D;F.hero.yaw=F.face;F.hero.on=false;F.state='free';F.quiet?.(0);VISTA.rig.cut=true},
 step(dt){SET.t+=dt;SET.scene?.(dt);for(const a of SET.A)if(!a.gone)a.step(dt)},
 // time passes, and nobody looks
 skip(s){SET.quiet=true;for(let i=0;i<Math.round(s*60);i++)FIGHT.step(1/60,SET.t,0,0);SET.quiet=false;VISTA.rig.cut=true}};
})();
