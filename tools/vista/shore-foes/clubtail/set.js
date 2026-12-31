// The film set, inside the page (film.mjs puts it there; the stalker's set.js, for the Club-tail): the fight page's hero, sword and sunlit sand, a flat sheet of clear water, and the beast led by hand. Nothing here belongs to the game: its mind is js/clubtail-rules.js.
// SET: A the leaders (Lead), O the middle, y(x,z), water (height of the sheet or null), cam(fn|null), view(x,z,[yaw,dist]) the game's camera over a place, close(..), log what happened
(()=>{const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)},diff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),D=Math.PI/180,TAU=Math.PI*2;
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
class Sheet{constructor(g){this.g=g;g.files['clubtail-water']=WGSL;this.f=new Float32Array(4+48*4);this.A=g.buf('stalker water',this.f,GPUBufferUsage.UNIFORM);this.k=g.kernel('stalker water',['clubtail-water']);this.n=0;this.at=0}
 ring(x,z,k){const o=4+(this.at++%48)*4;this.f[o]=x;this.f[o+1]=z;this.f[o+2]=SET.t;this.f[o+3]=k;this.n=Math.min(48,this.n+1)}
 draw(e,t){if(SET.water===null||!this.k.p)return null;const w=t.lit.width,h=t.lit.height;if(this.w!==w||this.h!==h){this.out?.destroy();this.out=this.g.tex('stalker water',this.w=w,this.h=h,'rgba16float',{draw:true})}this.f[0]=SET.water;this.f[1]=SET.t;this.f[2]=this.n;this.g.d.queue.writeBuffer(this.A,0,this.f);this.k.run(e,{A:this.A,tNow:t.lit,tD:SET.pipe.gD,oC:this.out},w/8,h/8);return this.out}}
class Lead{
 constructor(s,i){this.s=s;this.i=i;this.x=this.z=this.yaw=0;this.v=this.w=0;this.want=0;this.face=null;this.turn=1.1;this.watch=null;this.job=null;this.g={};this.hp=2000;
  s.onEvent((n,d)=>{SET.log.push([+SET.t.toFixed(3),n,s.clip,+(d.v||0).toFixed(2)]);SET.sand(this,n,d)});const o=this;this.target={id:'c'+i,get x(){return o.x},get y(){return o.y},get z(){return o.z},r:1.5,h:2.6,light:false,max:2000,get hp(){return o.hp},open:false,hurt:b=>this.hurt(b),burn(){},parried(){},thrown(){}}}
 get y(){return SET.y(this.x,this.z)}get dead(){return this.hp<=0}
 set(){const r=this.s.root;r.position.set(this.x,this.y,this.z);r.rotation.set(0,this.yaw,0);r.updateMatrixWorld(true)}
 put(x,z,yaw,clip='idle',from){this.x=x;this.z=z;this.yaw=yaw*D;this.want=this.v=this.w=0;this.face=null;this.job=null;this.g={};this.run=null;this.set();this.s.reset();this.s.play(clip,{from});this.s.update(0);return this}
 go(g){this.job=g.call(this,this);return this}
 to(x,z){return Math.atan2(x-this.x,z-this.z)}far(x,z){return Math.hypot(x-this.x,z-this.z)}
 // how far round behind it something is, as the rules count: + to its right
 behind(p){return diff(this.yaw+Math.PI,this.to(p.x,p.z))*-1}
 play(n,o){return this.s.play(n,o)}
 *wait(s){const e=SET.t+s;while(SET.t<e-1e-6)yield}
 *say(n,s,o){this.play(n,o);yield*this.wait(s??CT[n]??1)}
 *way(x,z,v,{near=.4}={}){this.play('walk');while(this.far(x,z)>near){const a=this.to(x,z);this.face=a;this.want=v*cl(.25+this.far(x,z)/2)*Math.max(.1,Math.cos(diff(a,this.yaw)));yield}this.want=0}
 *turnTo(a,tol=.06){const s=diff(a,this.yaw)>0?1:-1;this.play('turn',{side:s});this.face=a;while(Math.abs(diff(a,this.yaw))>tol)yield;this.face=null}
 // its blows, as js/clubtail-rules.js times and leads them
 *sweep(side,who){const n=side>0?'_l':'_r';this.g={side};yield*this.say('sweep_wind'+n);const b=SET.t;this.play('sweep'+n);while(SET.t<b+.36-1e-6){const k=cl((SET.t-b)/.36);this.g={side,quick:true,tail:side*2*(1-2*k)};if(k>.12)this.meets(who,(d,a)=>d<6.37&&d>1.6&&Math.abs(diff(a,this.g.tail))<.35,side,1.1);yield}this.g={side};this.play('sweep_rest',{side});yield*this.wait(1.1)}
 *hammer(p,who){const at={x:p.x,z:p.z},w=this.behind(at);this.g={at,tail:w};yield*this.say('hammer_wind');yield*this.say('hammer');this.g={stuck:at,tail:w};if(who)this.meets(who,()=>Math.hypot(who.x-at.x,who.z-at.z)<1.25,0,1);this.play('hammer_stuck');yield*this.wait(1.1);yield*this.say('hammer_free');this.g={}}
 *circle(side,who){this.play('circle_wind',{side});yield*this.wait(1.3);const b=SET.t,f=this.yaw;this.play('circle',{side});while(SET.t<b+.6-1e-6){const k=cl((SET.t-b)/.6);this.yaw=f-side*TAU*k;this.meets(who,(d,a)=>d<6.4&&d>1.6&&Math.abs(a)<.5&&k>.2,side,1.2);yield}this.yaw=f;this.play('circle_rest',{side});yield*this.wait(1.5)}
 *shove(who){yield*this.say('shove_wind');const b=SET.t;this.play('shove');while(SET.t<b+.52-1e-6){this.run=8;this.meets(who,(d,a)=>d<3.3&&Math.abs(diff(a,Math.PI))<.6,0,1.2,true);yield}this.run=null;this.v=0;yield*this.say('shove_rest')}
 *drop(side,who){const n=side>0?'_l':'_r';this.g={side};yield*this.say('drop_wind'+n);yield*this.say('drop'+n);this.meets(who,(d,a)=>d<3.4,side,1.2);this.play('drop_lie',{side});yield*this.wait(1.5);yield*this.say('drop_up',.5,{side});this.g={}}
 meets(who,f,side,big,fwd){if(!who||this.met===this.s.clip+this.s.pose.side)return;const p=FIGHT.pos,d=this.far(p.x,p.z),a=this.behind(p);if(FIGHT.state==='dodge'||!f(d,a))return;this.met=this.s.clip+this.s.pose.side;const w=fwd?this.yaw:this.to(p.x,p.z)+side*.9;FIGHT.hp=100;FIGHT.wound(Math.sin(w),Math.cos(w),{big,dmg:1,again:true,guard:false});FIGHT.hp=100}
 hurt(b){SET.log.push([+SET.t.toFixed(3),'struck',b.dmg]);const w=b.way,h=this.takes;if(h==='sag'){this.job=null;this.s.flinch('flinch',w[0],w[1]);this.go(function*(){yield*this.say('sag',1.6,{speed:.625,side:-1});this.play('idle')})}else this.s.flinch(h||'glance',w[0],w[1])}
 step(dt){if(this.job&&this.job.next().done)this.job=null;const v=this.run??this.want;this.v=this.run!=null?v:(this.v||0)+cl(v-(this.v||0),-2.2*dt,2.2*dt);if(this.s.clip!=='circle'){let w=0;if(this.face!==null)w=cl(diff(this.face,this.yaw)*3,-this.turn,this.turn);this.w+=cl(w-this.w,-3.5*dt,3.5*dt);this.yaw+=this.w*dt}this.x+=Math.sin(this.yaw)*this.v*dt;this.z+=Math.cos(this.yaw)*this.v*dt;const h=this.watch?.();this.set();this.s.guide({to:h?{x:h.x,z:h.z}:null,...this.g});this.s.update(dt)}}
const SET=window.SET={A:[],O:[-3,26],t:0,log:[],Lead,water:null,
 y:(x,z)=>FIGHT.arena.y(x,z)??VISTA.world.ground(x,z)??0,
 puffs(...a){const X=VISTA.world.scorpionFx;if(X?.ok&&!SET.quiet)X.puffs(...a)},
 sand(a,n,d){const X=VISTA.world.scorpionFx;if(!X?.ok||SET.quiet||d.x===undefined)return;const{x,z}=d,v=d.v||0;if(SET.water!==null&&SET.water>SET.y(x,z)+.02){SET.sheet.ring(x,z,.4+.6*v);return}
  const P=(n,s,u,q=.3,w=1.1,h=.5,r=.3)=>X.puffs(x,z,r,n,s,u,q,w,h,0,0);if(n==='foot_down'){X.op?.(5,x,z,.34,d.yaw??a.yaw,0,.9);P(3+Math.round(7*v),.5+v*.6,.3+.3*v,.14+.10*v,.7+.2*v,.22+.2*v)}
  if(n==='thud')P(30,3,1.2);if(n==='bury'){P(50,4.2,2.6,.34,1.3,.6);P(24,1.4,3.4,.28,1.2,.5)}if(n==='tug')P(8,.8,.6,.2,.8,.4);if(n==='torn')P(36,2.4,2.6,.3,1.2,.5);if(n==='furrow'||n==='scrape')P(12,1.2,.5,.2,.9,.4);if(n==='body_down'||n==='side_down')P(60,3.6,1.1,.4,1.4,.6,1.4);if(n==='belly_down'||n==='haunch_down')P(26,2,.6,.3,1.1,.45,.9);if(n==='chin_down')P(8,.9,.4,.16,.8,.35);if(n==='roll')P(10,.8,.4,.2,.9,.35)},
 cam(f){SET.shot=f},
 // the game's camera (js/camera.js: VIEW), over a place of the ground instead of the hero
 view(x,z,yaw=0,d=VIEW_.dist){const a=VIEW_.pitch*D,y=yaw*D,l=[x,SET.y(x,z)+VIEW_.lift,z];return{p:[l[0]+Math.sin(y)*Math.cos(a)*d,l[1]+Math.sin(a)*d,l[2]+Math.cos(y)*Math.cos(a)*d],l,f:VIEW_.fov}},
 // f: lens; h: over the ground there (or over the water)
 close(x,z,yaw,pitch,d,f=30,h=.8){const a=pitch*D,y=yaw*D,b=Math.max(SET.y(x,z),SET.water??-99),l=[x,b+h,z];return{p:[l[0]+Math.sin(y)*Math.cos(a)*d,l[1]+Math.sin(a)*d,l[2]+Math.cos(y)*Math.cos(a)*d],l,f}},
 async make(n,old=[]){const {create,CLIPS}=await import('/vista/js/clubtail.js'),{VIEW}=await import('/vista/js/camera.js'),{GLTFLoader}=await import('/vista/lib/addons/loaders/GLTFLoader.js');window.CT=CLIPS;window.VIEW_=VIEW;const g=VISTA,W=g.world,F=FIGHT,M=F.him,q=new GLTFLoader(),assets={once:(k,f)=>f(),g:q};
  g.place.root.traverse(m=>{if(/^sand/.test(m.name)&&m.material.again)m.material.again({tint:[.66,.54,.39]})});SET.pipe=g.pipe;SET.sheet=new Sheet(g.g);const own=W.own;own.water=(e,t)=>SET.sheet.draw(e,t);
  // the Beast is not here, and neither is anything that speaks of it
  M.body.root.visible=false;F.f.x=0;F.f.z=-60;M.solid=()=>false;M.shown=()=>false;M.targets=()=>SET.A.filter(a=>!a.gone&&!a.dead).map(a=>a.target);M.thing=()=>null;M.struck=()=>false;M.cut=(p,o,crit,s)=>{try{Object.getPrototypeOf(M).cut.call(M,p,o,crit,s)}catch{}};M.step=dt=>SET.step(dt);M.body.update=()=>{};
  for(let i=0;i<n;i++){const s=await (old.includes(i)?(await import('/vista/js/before-clubtail.js')).create:create)({assets,seed:3+7*(old.includes(i)?0:i)});s.enter(W);s.root.traverse(m=>{if(m.isMesh){m.userData.dynamic=true;m.frustumCulled=false}});s.ground=(x,z)=>SET.y(x,z);SET.A.push(new Lead(s,i))}
  const S=g.rig.step;g.rig.step=dt=>{S.call(g.rig,dt);const c=g.rig.cam,s=SET.shot?.(SET.t);if(s){c.fov=s.f;c.position.set(...s.p);c.up.set(0,1,0);c.lookAt(...s.l);c.updateProjectionMatrix();c.updateMatrixWorld();g.rig.focusD=Math.hypot(s.p[0]-s.l[0],s.p[1]-s.l[1],s.p[2]-s.l[2])}else if(g.rig.gdT!==VIEW.dist){g.rig.gdT=g.rig.gd=VIEW.dist}for(const a of SET.A)a.s.cam=c};
  await g.g.ready();while(!SET.sheet.k.p)await new Promise(f=>setTimeout(f,20))},
 hero(x,z,yaw){const F=FIGHT;F.pos.set(x,SET.y(x,z),z);F.pos1.copy(F.pos);F.vel=[0,0];F.face=F.turn=yaw*D;F.hero.yaw=F.face;F.hero.on=false;F.state='free';F.quiet?.(0);VISTA.rig.cut=true},
 step(dt){SET.t+=dt;SET.scene?.(dt);for(const a of SET.A)if(!a.gone){a.step(dt);/* he does not stand in it */const p=FIGHT.pos,c=a.s.at.body,s=Math.sin(a.yaw),k=Math.cos(a.yaw),X=p.x-c[0],Z=p.z-c[2],l=X*k-Z*s,f=X*s+Z*k,e=Math.hypot(l/2.0,f/3.0);if(e<1&&FIGHT.state!=='dodge'){const L=l/e,G=f/e;p.x=c[0]+L*k+G*s;p.z=c[2]-L*s+G*k;p.y=SET.y(p.x,p.z);FIGHT.pos1.copy(p)}}},
 // time passes, and nobody looks
 skip(s){SET.quiet=true;for(let i=0;i<Math.round(s*60);i++)FIGHT.step(1/60,SET.t,0,0);SET.quiet=false;VISTA.rig.cut=true}};
})();
