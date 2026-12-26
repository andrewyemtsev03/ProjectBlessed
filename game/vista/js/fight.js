// The fight: the painted game's rules (game/js/game.js, bell.js, input.js) on the frozen shrine. Rules, state and AI only; what it looks like is fight-fx.js, who plays it fight-cast.js.
// Numbers are the painted game's. New here: the edge. Walking keeps you on stone; a roll or a blow can carry anyone over it, and the crevasse kills either side.
import * as THREE from 'three';
import {stage} from './fight-cast.js';import {FX} from './fight-fx.js';import {Hud} from './fight-hud.js';import {FightSound} from './fight-snd.js';
export const RULE={LIVES:100,RING:20,WAVE:10.5,SPEED:6.1,R0:.42,REACH:2.15,ARC:1.5,ROLL:{cd:.75,len:.44,v:12.5,safe:.42},HP:360,WALK:1.95,SEE:8.5,LOSE:17,SLAM:.10,
 TOLL:[{wind:.95,R:4.1}],FURY:[{wind:.80,R:3.2},{wind:.56,R:4.3},{wind:.74,R:5.6}],DMG:[31,42],CRIT:{plain:.12,open:.34,by:1.8},
 SWING:{slash:{dir:1,step:.16,wind:.13,hit:.2095,cut:.245,dodge:.27,move:.38,again:.44,end:.94,far:.70},back:{dir:-1,step:.17,wind:.115,hit:.1824,cut:.235,dodge:.26,move:.37,again:.42,end:.52,far:0}}};
const L=RULE,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),diff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),TAU=Math.PI*2,rnd=Math.random,tip=new THREE.Quaternion(),axis=new THREE.Vector3();
const HOME=[-7.0,-3.75,1.03],START={shrine:{first:[11.4,12.2,3.3],again:[5.7,3.3,4.2]},'':{first:[6.6,5.6,3.7],again:[4.6,2.9,4.2]}};
const has=(c,n)=>Array.isArray(c)?c.includes(n):c instanceof Map||c instanceof Set?c.has(n):!!c&&n in c,pick=(c,l)=>l.find(n=>has(c,n))||l[0];

/* ---- where one may stand, and what lies beyond the edge ---- */
class Arena{
 constructor(world){this.w=world;const r=world.r,t=world.shadows.roof,N=t.width,d=new Float32Array(N*N*4);r.readRenderTargetPixels(t,0,0,N,N,d);this.N=N;this.h=new Float32Array(N*N);for(let i=0;i<N*N;i++)this.h[i]=d[i*4];this.b=world.bounds;this.sol=(world.place.solids||[]).filter(s=>s.length===3);this.box=(world.place.solids||[]).filter(s=>s.length>3);
  const C=.25,b=this.b,w=this.gw=Math.ceil((b.max.x-b.min.x)/C),h=this.gh=Math.ceil((b.max.z-b.min.z)/C);this.C=C;this.g=new Uint8Array(w*h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=b.min.x+(i+.5)*C,z=b.min.z+(j+.5)*C;let ok=1;for(let a=0;a<8&&ok;a++)if(!this.on(x+Math.cos(a*.785)*.38,z+Math.sin(a*.785)*.38,.3))ok=0;this.g[j*w+i]=ok;}}
 y(x,z){return this.w.ground(x,z)}
 top(x,z){const b=this.b,N=this.N,i=(x-b.min.x)/(b.max.x-b.min.x)*N|0,j=(b.max.z-z)/(b.max.z-b.min.z)*N|0;return i<0||j<0||i>=N||j>=N?-99:this.h[j*N+i]}
 on(x,z,pad=0){if(this.y(x,z)===null)return false;for(const s of this.sol)if(Math.hypot(x-s[0],z-s[1])<s[2]+pad)return false;for(const s of this.box)if(x>s[0]-pad&&x<s[2]+pad&&z>s[1]-pad&&z<s[3]+pad)return false;return true}
 // open air: nothing under it for more than a man's height
 air(x,z,y){return this.y(x,z)===null&&this.top(x,z)<y-1.7}
 // metres from here until the stone ends in open air, going that way. null: it does not, or something stands there. The outermost stones are no place to walk, but one can roll across them
 brink(x,z,dx,dz,y,far=1.4){for(let s=0;s<=far;s+=.1){const X=x+dx*s,Z=z+dz*s;if(this.y(X,Z)!==null)continue;const t=this.top(X,Z);if(t>y+.55)return null;if(t<y-1.7)return s}return null}
 // direction in which the stone ends, or null
 rim(x,z,r=.35){let a=0,b=0;for(let i=0;i<16;i++){const c=Math.cos(i/16*TAU),s=Math.sin(i/16*TAU);if(this.y(x+c*r,z+s*r)===null){a+=c;b+=s}}const l=Math.hypot(a,b);return l>.01?[a/l,b/l]:null}
 // keeps a body on its feet
 keep(p,r,was){for(const s of this.sol){const dx=p.x-s[0],dz=p.z-s[1],d=Math.hypot(dx,dz)||.01,o=s[2]+r*.8-d;if(o>0){p.x+=dx/d*o;p.z+=dz/d*o}}for(let n=0;n<14;n++){let a=0,b=0;for(let i=0;i<16;i++){const c=Math.cos(i/16*TAU),s=Math.sin(i/16*TAU);if(this.y(p.x+c*r*.62,p.z+s*r*.62)===null){a-=c;b-=s}}const l=Math.hypot(a,b);if(!a&&!b)break;if(l<.01)break;p.x+=a/l*.035;p.z+=b/l*.035;}if(was&&this.y(p.x,p.z)===null){p.x=was.x;p.z=was.z}}
 line(ax,az,bx,bz){const n=Math.ceil(Math.hypot(bx-ax,bz-az)/.2);for(let i=1;i<=n;i++)if(!this.g[this.id(ax+(bx-ax)*i/n,az+(bz-az)*i/n)])return false;return true}
 id(x,z){return cl((z-this.b.min.z)/this.C|0,0,this.gh-1)*this.gw+cl((x-this.b.min.x)/this.C|0,0,this.gw-1)}
 path(ax,az,bx,bz){const W=this.gw,G=this.g,near=i=>{if(G[i])return i;for(let r=1;r<9;r++)for(let a=-r;a<=r;a++)for(const [u,v] of [[a,-r],[a,r],[-r,a],[r,a]]){const q=i+u+v*W;if(G[q])return q}return -1},s=near(this.id(ax,az)),e=near(this.id(bx,bz));if(s<0||e<0)return null;const from=new Int32Array(G.length).fill(-1),q=[e];from[e]=e;for(let k=0;k<q.length&&from[s]<0;k++){const c=q[k];for(const o of [1,-1,W,-W])if(G[c+o]&&from[c+o]<0){from[c+o]=c;q.push(c+o)}}if(from[s]<0)return null;const P=[];for(let c=s;c!==e;c=from[c])P.push(c);P.push(e);const at=c=>[this.b.min.x+(c%W+.5)*this.C,this.b.min.z+((c/W|0)+.5)*this.C];let j=P.length-1;while(j>0&&!this.line(ax,az,...at(P[j])))j=Math.floor(j*.7);return at(P[Math.max(j,Math.min(2,P.length-1))])}
}

/* ---- keys and mouse, kept for a moment: a click made early in a swing waits for it ---- */
class Input{
 constructor(el,on=()=>true){this.on=on;this.act=null;this.t=0;this.lmb=this.fresh=false;this.mx=innerWidth/2;this.my=innerHeight/2;this.live=true;addEventListener('keydown',e=>{if(e.code==='Space')e.preventDefault();if(e.repeat||!this.live)return;if(e.code==='Space')this.queue('dodge');if(e.code==='KeyJ')this.queue('slash');if(e.code==='KeyR'||e.code==='Enter')this.again=true;});
  el.addEventListener('pointermove',e=>{this.mx=e.clientX;this.my=e.clientY;this.seen=true});el.addEventListener('pointerdown',e=>{this.mx=e.clientX;this.my=e.clientY;this.seen=true;if(e.button===0&&this.on()){this.lmb=true;this.fresh=true}});addEventListener('pointerup',e=>{if(!(e.buttons&1))this.lmb=false});addEventListener('blur',()=>{this.lmb=false;this.act=null})}
 queue(a){this.act=a;this.t=a==='slash'?.46:.28}take(){const a=this.act;this.act=null;return a}tick(dt){if(this.act&&(this.t-=dt)<0)this.act=null}
}

export class Fight{
 constructor(V){this.V=V;this.world=V.world;this.rig=V.rig;this.hero=stage.hero;this.foe=stage.enemy;this.arena=new Arena(V.world);addEventListener('keydown',e=>{if(e.code==='KeyP'&&!e.repeat)this.paused=!this.paused});this.input=new Input(V.r.domElement,()=>V.rig.mode==='game'&&!this.paused);this.snd=new FightSound(V.ear);this.hud=new Hud();this.told={};this.log=[];
  const q=new URLSearchParams(location.search).get('place');this.spots=START[q]||START[''];this.pos=this.hero.p;this.vel=[0,0];this.kb=[0,0];this.aim=new THREE.Vector3();this.ray=new THREE.Raycaster();
  this.H={};for(const [k,l] of Object.entries({slash:['slash','attack','strike','slash1'],back:['back','attack_back','slash_back','backslash','slash2','slash'],roll:['roll','dodge'],hurt:['hurt','hit'],dead:['dead','death','die'],fall:['fall','falling','hurt','hit']}))this.H[k]=pick(this.hero.clips,l);
  this.E={};for(const [k,l] of Object.entries({sleep:['sleep','slump','idle'],idle:['idle'],walk:['walk'],wake:['wake','alert','idle'],toll:['toll','strike','ring','attack','wind'],dizzy:['dizzy','reel','stunned'],stagger:['stagger','hit','hurt'],die:['die','death','dead'],fall:['fall','stagger','hit']}))this.E[k]=pick(this.foe.clips,l);
  // when does his mallet meet the bell? Measured once, so that sound, ring and iron fall on the same moment whoever plays him
  this.mark=1;{let hit=0,t=0;const f=this.foe;let on=true;this.E.fury=f.clips.includes?.('triple_toll')?'triple_toll':null;if(stage.real.enemy)f.ground=(x,z)=>this.arena.y(x,z);f.onEvent((e,d)=>{if(on){if(e==='mallet_hits_bell')hit=d?.t??t;return}this.heard(e,d)});/* the clip may hold the reeling after the blow as well */const len=f.play(this.E.toll,{fade:0,speed:1});while(!hit&&t<6){t+=1/120;f.update(1/120,{wind:this.world.wind})}if(hit)this.mark=hit;this.whole=len>this.mark+1.5;on=false;}
  this.fx=new FX(this,stage);this.reset(this.spots.first);
  this.body={hold:false,get wind(){return V.world.wind},get trail(){return this.hold?null:V.world.trail},get weather(){return this.hold?null:V.world.weather},free:()=>true,ground:(x,z)=>this.state==='plunge'?this.pos1.y-9:this.arena.y(x,z)??this.pos1?.y??0};
  stage.drive=(dt,t,w,ix,iz)=>this.step(dt,t,ix,iz);const rs=V.rig.step.bind(V.rig);V.rig.step=dt=>{rs(dt);this.fx.camera(dt)};const ws=V.world.step.bind(V.world);V.world.step=(dt,...a)=>{this.fx.before(dt);ws(dt,...a);this.fx.after(dt)};}
 note(k,d){this.log.push({k,t:+this.clock.toFixed(3),...d});if(this.log.length>400)this.log.shift()}
 reset(s){const [x,z,f]=s;this.clock=this.clock||0;Object.assign(this,{out:false,state:'free',st:0,face:f,turn:f,hp:L.LIVES,safe:0,fallen:0,cd:0,far:0,stop:0,waves:[],over:0,sw:L.SWING.slash,lunge:0,held:0,going:0});this.pos.set(x,this.arena.y(x,z)??0,z);this.pos1=this.pos.clone();this.vel=[0,0];this.hero.v.set(0,0,0);this.hero.yaw=f;this.hero.on=false;this.quiet();this.input.act=null;this.V.rig.look=null;this.V.rig.cut=true;
  const [hx,hz,hf]=HOME;this.f={x:hx,z:hz,y:this.arena.y(hx,hz)??0,face:hf,hp:L.HP,state:'sleep',st:0,cool:0,poise:0,pcool:0,firm:0,vx:0,vz:0,kx:0,kz:0,glow:.05,crack:0,dead:false,tolls:null,ti:0,pt:0,to:null,r:this.foe.radius||.55,clip:'',shiver:0,vy:0};this.foe.reset?.();this.act('sleep',{loop:true,fade:0});this.foe.root.visible=true;this.foe.setCracks(0);this.foe.setGlow(.05);this.fx?.clear();this.snd.drop();this.note('reset')}
 // plays a clip so that it lasts as long as the rules want. rate: the same as speed, the word hero.js uses
 perform(k,sec,fade){const h=this.hero,n=this.H[k],c=h.clips,len=(c[n]?.len??c[n]?.duration??c.get?.(n)?.duration);const s=len?len/sec:1;this.lastClip=n;h.play(n,{fade,speed:s,rate:s,loop:false})}
 quiet(fade=.1){const h=this.hero;if(stage.real.hero&&h.stop)h.stop(fade);else h.play('idle',{loop:true,fade})}
 act(k,o){this.f.clip=k;return this.foe.play(this.E[k],o)}
 go(s){this.f.state=s;this.f.st=0;this.f.to=null;this.note('foe',{s})}

 /* ---- one moment ---- */
 step(dt,t,ix,iz){const raw=dt,I=this.input,p=this.pos;if(!(dt>0)||this.paused)return;if(this.auto)[ix,iz]=this.auto(this,dt)||[0,0];this.clock+=dt;if(this.stop>0){this.stop-=dt;dt*=.03}
  const l=Math.hypot(ix,iz);if(l>1){ix/=l;iz/=l}if(this.fallen||this.over){if(this.fallen)ix=iz=0;if(this.fallen){I.act=null;I.fresh=false}}
  if(!this.auto){this.ray.setFromCamera(new THREE.Vector2(I.mx/innerWidth*2-1,1-I.my/innerHeight*2),this.rig.cam);const o=this.ray.ray,k=(p.y+.9-o.origin.y)/o.direction.y;if(k>0)this.aim.copy(o.direction).multiplyScalar(k).add(o.origin)}
  if(this.fallen){this.fallen+=raw;if(this.fallen>3.5||(this.fallen>1.6&&I.again))this.rise()}if(this.over){this.over+=raw;if(this.over>5&&!this.told.over){this.told.over=1;this.hud.caption('The bell is silent','Press R to face him again',9e9)}if(this.over>2.5&&I.again){this.told.over=0;this.hud.left=.01;this.rise()}}I.again=false;
  this.dim=this.fallen?cl((this.fallen-2.1)/1.1):Math.max(0,(this.dim||0)-raw/.9);this.safe=Math.max(0,this.safe-dt);this.cd=Math.max(0,this.cd-dt);
  if(I.fresh){I.fresh=false;if(!this.fallen)I.queue('slash')}this.held=I.lmb?this.held+raw:0;if(this.held>.38&&!I.act&&(this.state==='free'||this.state==='slash'&&this.st>this.sw.again))I.queue('slash');
  this.want=[ix,iz];I.tick(dt);this.st+=dt;if(this.far>0)this.far-=dt;
  if(I.act){const a=I.act,s=this.st,can=this.state==='free'||(this.state==='slash'&&(a==='dodge'?s<this.sw.wind*.6||s>this.sw.dodge:s>this.sw.again))||(this.state==='dodge'&&s>.36&&a!=='dodge')||(this.state==='hurt'&&s>(a==='dodge'?.20:.30));if(can){I.take();this.begin(a)}}
  this.hero1(dt,ix,iz);this.ripple(dt);this.foe1(dt,raw);this.pose(dt,t);this.fx.update(raw,dt);this.snd.step(p,this.rig);this.hud.step(raw,{hp:this.hp/L.LIVES,foe:this.f.hp/L.HP,on:!['sleep','home'].includes(this.f.state)&&!(this.f.dead&&this.f.st>1.4),dim:this.dim});}
 begin(a){const p=this.pos,f=this.f;if(a==='dodge'){if(this.cd>0)return;const d=this.want[0]||this.want[1]?Math.atan2(this.want[0],this.want[1]):this.face;this.face=d;this.state='dodge';this.st=0;this.far=0;this.cd=L.ROLL.cd;this.dd=[Math.sin(d),Math.cos(d)];this.over1=false;this.perform('roll',L.ROLL.len,.05);this.snd.dodge();this.fx.roll(p,this.dd);this.note('roll');return}
  // turn to the cursor, lean toward something worth hitting, and step just far enough to reach it
  let a0=Math.atan2(this.aim.x-p.x,this.aim.z-p.z),t=null;if(!this.input.seen&&!this.auto)a0=this.face;if(!f.dead&&f.state!=='plunge'){const d=Math.hypot(f.x-p.x,f.z-p.z),to=Math.atan2(f.x-p.x,f.z-p.z),o=Math.abs(diff(to,a0));if(d<3.4+f.r&&(o-.35<.55||d<1.5&&Math.hypot(f.x-this.aim.x,f.z-this.aim.z)<1.1||!this.input.seen)){t=f;a0=to}}
  const going=this.vel[0]*Math.sin(a0)+this.vel[1]*Math.cos(a0),gap=t?Math.hypot(t.x-p.x,t.z-p.z)-t.r-.95:9;this.lunge=Math.max(0,Math.min(gap,t?1.7:going>2?1.05:.6));this.turn=a0;this.state='slash';this.st=0;this.did=this.whoosh=false;const back=this.far>0;this.sw=back?L.SWING.back:L.SWING.slash;this.far=this.sw.far;this.perform(back?'back':'slash',this.sw.end,back?.095:.07);this.fx.swing(this.sw,a0);this.note('swing',{back})}
 hero1(dt,ix,iz){const p=this.pos;let vx=0,vz=0;this.pos1.copy(p);
  if(this.state==='plunge'){this.vy-=15*dt;p.x+=this.vel[0]*dt;p.z+=this.vel[1]*dt;p.y+=this.vy*dt;return}
  if(this.state==='free'){vx=ix*L.SPEED;vz=iz*L.SPEED;if(Math.hypot(ix,iz)>.05)this.face+=diff(Math.atan2(ix,iz),this.face)*Math.min(1,dt*14)}
  else if(this.state==='dodge'){const t=this.st/L.ROLL.len;if(t>=1){this.state='free';this.fx.rollEnd(p)}else{const v=L.ROLL.v*(1-t*t*.75);vx=this.dd[0]*v;vz=this.dd[1]*v}}
  else if(this.state==='slash'){const t=this.st,w=this.sw;if(t<w.wind+.03)this.face+=diff(this.turn,this.face)*Math.min(1,dt*34);if(t<w.step){const v=2*this.lunge/w.step*(1-t/w.step);vx=Math.sin(this.turn)*v;vz=Math.cos(this.turn)*v}if(!this.whoosh&&t>w.hit-.115){this.whoosh=true;this.snd.swing(w.dir)}if(!this.did&&t>=w.hit){this.did=true;this.strike()}if(t>=w.move&&Math.hypot(ix,iz)>.05){this.state='free';this.quiet(.16);this.far=Math.min(this.far,.10)}else if(t>=w.end)this.state='free'}
  else if(this.state==='hurt'){const k=Math.max(0,1-this.st/.3);vx=this.kb[0]*k;vz=this.kb[1]*k;this.face+=diff(Math.atan2(-this.kb[0],-this.kb[1]),this.face)*Math.min(1,dt*16);if(this.st>.42)this.state='free'}
  else if(this.state==='fallen'){const k=Math.max(0,1-this.st/.4);vx=this.kb[0]*k;vz=this.kb[1]*k}
  const ac=this.state==='free'?Math.min(1,dt*14):1;this.vel[0]+=(vx-this.vel[0])*ac;this.vel[1]+=(vz-this.vel[1])*ac;const n=Math.ceil(Math.hypot(...this.vel)*dt/.1)||1,f=this.f,loose=['dodge','hurt','fallen'].includes(this.state);
  for(let i=0;i<n;i++){const was={x:p.x,z:p.z};p.x+=this.vel[0]*dt/n;p.z+=this.vel[1]*dt/n;if(loose&&this.leaves(p,was,this.vel,this.left()))return this.plunge();if(this.state!=='dodge'&&!f.dead&&f.state!=='plunge'){const dx=p.x-f.x,dz=p.z-f.z,q=Math.hypot(dx,dz)||.01,o=L.R0+f.r-q;if(o>0&&Math.abs(p.y-f.y)<2){p.x+=dx/q*o*.6;p.z+=dz/q*o*.6;f.x-=dx/q*o*.4;f.z-=dz/q*o*.4}}if(!this.out)this.arena.keep(p,L.R0,was);}
  if(this.out&&this.state!=='dodge'&&this.state!=='hurt'&&this.state!=='fallen')this.out=false;const gy=this.arena.y(p.x,p.z)??p.y;p.y+=(gy-p.y)*Math.min(1,dt*18);if(Math.abs(gy-p.y)>1.2)p.y=gy}
 // metres a roll or a throw still has in it
 left(){if(this.state==='dodge'){const T=L.ROLL.len,t=cl(this.st/T);return L.ROLL.v*T*((1-t)-.25*(1-t*t*t))}const T=this.state==='hurt'?.3:.4;return Math.hypot(...this.kb)*.5*T*Math.max(0,1-this.st/T)**2}
 // over the edge: only outward, only with enough way on it, only where there is nothing below. Otherwise the feet catch the rim
 leaves(p,was,v,left){const A=this.arena,y=this.pos1.y;if(this.out)return A.air(p.x,p.z,y);const l=Math.hypot(...v)||1,dx=v[0]/l,dz=v[1]/l;if(A.y(p.x+dx*.32,p.z+dz*.32)!==null)return false;const rim=A.rim(p.x,p.z,.45)||[dx,dz],to=A.brink(p.x,p.z,dx,dz,y,1.7);if(dx*rim[0]+dz*rim[1]<.5||to===null||left<to+.25)return false;this.out=true;return to<=0}
 plunge(){this.state='plunge';this.st=0;this.vy=1.2;const l=Math.hypot(...this.vel)||1,s=Math.min(l,5.5);this.vel=[this.vel[0]/l*s,this.vel[1]/l*s];this.hp=0;this.fallen=1e-3;this.perform('fall',2.6,.12);this.fx.over(this.pos,this.vel);this.snd.wound();setTimeout(()=>this.fallen&&this.snd.fallen(),900);this.hud.caption('The crevasse takes you','Every soul comes back',3.2);this.note('hero falls')}
 rise(){const won=this.f.dead;this.reset(this.spots.again);this.safe=2;this.dim=1;this.note('retry',{won})}

 /* ---- the blade ---- */
 strike(){const p=this.pos,f=this.f,fx=Math.sin(this.face),fz=Math.cos(this.face),D=this.sw.dir,sx=fz*D,sz=-fx*D;this.fx.jolt(sx+fx,sz+fz,3.5);const d=Math.hypot(f.x-p.x,f.z-p.z);if(f.dead||f.state==='plunge'||d>=L.REACH+f.r||Math.abs(f.y-p.y)>=2||!(d<.9||Math.abs(diff(Math.atan2(f.x-p.x,f.z-p.z),this.face))<L.ARC))return;
  const open=f.state==='dizzy'||f.state==='stagger',crit=rnd()<(open?L.CRIT.open:L.CRIT.plain),dmg=Math.max(1,Math.round((L.DMG[0]+rnd()*(L.DMG[1]-L.DMG[0]))*(crit?L.CRIT.by:1)));this.stop=.095;this.snd.hold(.095*.97);const ox=sx*.8+fx*.7,oz=sz*.8+fz*.7;this.hurt(dmg,ox,oz);const a=Math.atan2(f.x-p.x,f.z-p.z),r=Math.max(.7,d-f.r*.8);this.fx.hit(new THREE.Vector3(p.x+Math.sin(a)*r,p.y+1.35,p.z+Math.cos(a)*r),[ox,oz],crit,f);this.fx.jolt(sx*.8+fx*.6,sz*.8+fz*.6,13);this.snd.dent(D,[f.x,f.z],crit);this.note('strike',{dmg,crit,open,hp:Math.max(0,f.hp)})}
 hurt(dmg,sx,sz){const f=this.f;f.hp-=dmg;f.poise++;f.pcool=1.6;const push=f.state==='wind'?.5:1.7;f.kx+=sx*push;f.kz+=sz*push;f.shiver=1;this.foe.flinch?.(sx,sz,1);if(f.hp<=0)return this.kill();if(f.state==='sleep'||f.state==='home'){this.go('alert');f.st=.35;this.act('wake',{fade:.1});this.meet()}else if(f.poise>=5&&!(f.firm>0)&&f.state!=='wind'&&f.state!=='stagger'&&f.state!=='dizzy'){f.poise=0;f.firm=6;this.go('stagger');this.act('stagger',{fade:.06})}}
 kill(){const f=this.f;f.dead=true;f.hp=0;this.go('die');f.tolls=null;this.fx.tell(null);this.act('die',{fade:.14});this.stop=.16;this.snd.drop();this.snd.dying([f.x,f.z]);this.fx.kill(f);this.over=1e-3;this.note('kill')}
 meet(){if(this.told.met)return;this.told.met=1;this.hud.caption('Bellwraith','He strikes his own bell. Get outside the ring, or roll through it.',4.5)}

 /* ---- the ring ---- */
 ripple(dt){const p=this.pos;for(const w of [...this.waves]){w.r0=w.r;w.r+=L.WAVE*dt*(1.15-.4*w.r/w.R);w.k=Math.min(1,Math.max(0,(w.R-w.r)/(w.R*.3))**.8);this.fx.pass(w);if(w.r>=w.R){this.waves.splice(this.waves.indexOf(w),1);continue}
   if(!w.done&&this.state!=='plunge'&&Math.abs(p.y-w.y)<1.4){const d=Math.hypot(p.x-w.x,p.z-w.z);if(d-.25<w.r){if(this.state==='dodge'&&this.st<L.ROLL.safe){if(d+.45<w.r){w.done=true;this.note('through')}}else{w.done=true;if(d<w.R-.15)this.wound((p.x-w.x)/(d||1),(p.z-w.z)/(d||1),w)}}}}}
 wound(dx,dz,w){if(this.fallen||this.over||(this.safe>0&&!this.byRing))return;this.byRing=true;this.hp=Math.max(0,this.hp-L.RING);this.safe=1.15;this.kb=[dx*7.5*w.big,dz*7.5*w.big];this.state=this.hp>0?'hurt':'fallen';this.st=0;this.far=0;this.stop=.07;this.perform(this.hp>0?'hurt':'dead',this.hp>0?.62:2.6,.05);this.fx.wound(this.pos,[dx,dz],this.hp<=0);this.hp>0?this.snd.wound():this.snd.fallen();this.note('wound',{hp:this.hp});if(this.hp<=0){this.fallen=1e-3;this.hud.caption('The bell calls you back','Every soul comes back',3.2)}}

 /* ---- the Bellwraith ---- */
 foe1(dt,raw){const f=this.f,p=this.pos,A=this.arena;f.st+=dt;const d=Math.hypot(p.x-f.x,p.z-f.z),away=Math.abs(p.y-f.y)>1.3||!!this.fallen,to=Math.atan2(p.x-f.x,p.z-f.z),fury=f.hp<L.HP*.5,S=f.state;f.cool=Math.max(0,f.cool-dt);if(f.pcool>0&&(f.pcool-=dt)<=0)f.poise=0;f.firm=Math.max(0,f.firm-dt);let vx=0,vz=0,look=null;
  const walk=(x,z,sp)=>{f.pt-=dt;if(f.pt<=0||!f.to){f.pt=.35+rnd()*.2;f.to=A.line(f.x,f.z,x,z)?[x,z]:A.path(f.x,f.z,x,z)||[x,z]}const a=Math.atan2(f.to[0]-f.x,f.to[1]-f.z),al=Math.max(0,Math.cos(diff(a,f.face)));look=a;vx=Math.sin(f.face)*sp*al;vz=Math.cos(f.face)*sp*al};
  if(S==='plunge'){if(f.off||(f.off=A.air(f.x,f.z,f.y))){f.vy-=15*dt;f.y+=f.vy*dt}f.x+=f.vx*dt;f.z+=f.vz*dt;if(!f.boom&&f.st>1.9){f.boom=1;this.snd.knell([this.pos.x,this.pos.z]);this.fx.deep()}if(f.st>4)this.foe.root.visible=false}
  else if(S==='sleep'){if(!away&&d<L.SEE){this.go('alert');this.act('wake',{fade:.2});this.meet()}}
  else if(S==='alert'){look=to;if(f.st>.95)this.go('chase')}
  else if(S==='chase'){if(this.fallen||d>L.LOSE)this.go('home');else if(!away&&d<(fury?3.3:2.9)&&f.cool<=0&&(d<2.4||A.line(f.x,f.z,p.x,p.z))){this.go('wind');f.tolls=fury?L.FURY:L.TOLL;f.ti=0;f.fury=fury;this.raise(true)}else if(d>1.75||away)walk(p.x,p.z,L.WALK*(fury?1.25:1));else look=to}
  else if(S==='home'){const [hx,hz,hf]=HOME,q=Math.hypot(hx-f.x,hz-f.z);if(!away&&d<L.SEE*.8)this.go('chase');else if(q>.5)walk(hx,hz,L.WALK*.8);else{look=hf;f.hp=Math.min(L.HP,f.hp+dt*60);if(f.st>1&&f.hp>=L.HP){this.go('sleep');this.act('sleep',{loop:true,fade:.8})}}}
  else if(S==='wind'){const w=f.tolls[f.ti];if(f.st<w.wind*.6)look=to;this.fx.tell({x:f.x,y:f.y,z:f.z,R:w.R,p:cl(f.st/w.wind)});if(f.st>=w.wind){this.toll(w);if(++f.ti>=f.tolls.length){this.fx.tell(null);this.go('dizzy');f.spin=f.tolls===L.FURY?2.5:1.75;f.reel=false}else{f.st=0;this.raise(false)}}}
  else if(S==='dizzy'){if(!f.reel&&f.st>.16){f.reel=true;if(!this.whole)this.act('dizzy',{fade:.2});else f.clip='dizzy'}if(f.st>f.spin){this.go('chase');f.cool=fury?.3:.55}}
  else if(S==='stagger'){if(f.st>.72){this.go('chase');f.cool=0}}
  if(look!==null){const a=diff(look,f.face),m=dt*(S==='wind'?2.4:3.6);f.face+=cl(a,-m,m)}
  if(S!=='plunge'){const ac=Math.min(1,dt*6);f.vx+=(vx-f.vx)*ac;f.vz+=(vz-f.vz)*ac;const kd=Math.exp(-dt*7);f.kx*=kd;f.kz*=kd;const was={x:f.x,z:f.z},q=S==='die'?0:1;f.x+=(f.vx+f.kx)*dt*q;f.z+=(f.vz+f.kz)*dt*q;
   // reeling he does not see the edge
   if((S==='dizzy'||S==='stagger')&&Math.hypot(f.kx,f.kz)>.35){const rim=A.rim(f.x,f.z,.22),l=Math.hypot(f.kx,f.kz);if(rim&&l>.35&&(f.kx*rim[0]+f.kz*rim[1])/l>.35&&A.brink(f.x,f.z,rim[0],rim[1],f.y,1)!==null)return this.topple(rim)}
   const loose=S==='dizzy'||S==='stagger';A.keep(f,loose?.12:.60,was);const gy=A.y(f.x,f.z)??f.y;f.y+=(gy-f.y)*Math.min(1,dt*14)}
  const sp=Math.hypot(f.vx,f.vz);if(['chase','home'].includes(f.state)){const k=sp>.25?'walk':'idle';if(k!==f.clip)this.act(k,{loop:true,fade:.22,speed:k==='walk'?(fury?1.25:1):1})}
  let gl=(S==='sleep'?.16:.32)+.62*f.crack+.05*Math.sin(this.clock*2.3)*(fury?1.6:1);if(S==='alert')gl=.2+.5*Math.max(0,Math.sin(f.st*7));if(S==='wind'&&f.tolls)gl=.34+1.0*(f.st/(f.tolls[Math.min(f.ti,f.tolls.length-1)].wind))**1.6;if(S==='dizzy')gl=.84+.16*Math.sin(f.st*9);if(f.dead)gl=.44+.42*Math.exp(-f.st*.42);f.glow+=(gl-f.glow)*Math.min(1,dt*(f.glow>gl?3.4:12));f.crack+=(cl(1-f.hp/L.HP)-f.crack)*Math.min(1,dt*9);f.shiver*=Math.exp(-raw*13);
  const g=this.foe,j=f.shiver*(g.flinch?.02:.045);g.root.position.set(f.x+(rnd()-.5)*j,f.y-(f.sink||0),f.z+(rnd()-.5)*j);g.root.rotation.set(0,f.face,0);if(f.state==='plunge'){const l=Math.hypot(f.vx,f.vz)||1;g.root.quaternion.premultiply(tip.setFromAxisAngle(axis.set(f.vz/l,0,-f.vx/l),Math.min(1.9,f.st*1.3)))}g.setGlow(cl(f.glow));g.setCracks(f.crack);g.update(dt,{wind:this.world.wind,ground:(x,z)=>A.y(x,z)})}
 raise(first){const f=this.f,w=f.tolls[f.ti];this.snd.raise(w.wind,f.ti,[f.x,f.z],first);if(f.fury&&this.E.fury){if(first)this.act('fury',{fade:.16})}else this.act('toll',{fade:first?.16:.10,speed:this.mark/w.wind});this.note('raise',{i:f.ti,of:f.tolls.length,R:w.R})}
 toll(w){const f=this.f,big=w.R/4.1;const q={x:f.x,y:f.y,z:f.z,r:.35,r0:0,R:w.R,k:1,big};this.byRing=false;this.waves.push(q);this.snd.toll(f.ti,f.crack,[f.x,f.z],big);f.glow=1.6;const d=Math.hypot(this.pos.x-f.x,this.pos.z-f.z)||1,near=cl(1-d/20)**1.4;this.fx.toll(q,near);this.fx.jolt((this.pos.x-f.x)/d,(this.pos.z-f.z)/d,9*near*big);this.note('toll',{i:f.ti,R:w.R,hp:f.hp})}
 topple(rim){const f=this.f;f.dead=true;f.hp=0;f.tolls=null;f.vx=rim[0]*1.7;f.vz=rim[1]*1.7;f.vy=0;f.off=false;this.fx.tell(null);this.go('plunge');this.act('fall',{fade:.2,loop:true});this.snd.drop();this.snd.dying([f.x,f.z]);this.fx.over({x:f.x,y:f.y,z:f.z},[f.vx*3,f.vz*3],true);this.over=1e-3;this.note('kill',{by:'crevasse'})}
 // the bell rolls to where it can be seen: over open stone and toward the eye, not behind the brazier or the wall
 loll(){const f=this.f,o=this.foe.off,A=this.arena,C=this.rig.cam.position;if(!o)return;const eye=Math.atan2(C.x-f.x,C.z-f.z);let best=-9,a=f.face;for(let i=-9;i<=9;i++){const b=f.face+i*.21;let s=Math.cos(b-eye)*1.2-Math.abs(i)*.05;for(let r=.6;r<3.1;r+=.3){const x=o.c.x+Math.sin(b)*r,z=o.c.z+Math.cos(b)*r;if(!A.on(x,z,.42)||Math.abs(A.y(x,z)-f.y)>.12)s-=r<2.4?1:.3}if(s>best){best=s;a=b}}const v=Math.hypot(o.v.x,o.v.z);o.v.x=Math.sin(a)*v;o.v.z=Math.cos(a)*v;o.w.set(Math.cos(a)*5,o.w.y,-Math.sin(a)*5)}
 heard(e,d){const f=this.f,at=[f.x,f.z];if(e==='foot_down'){this.snd.tread(at);this.fx.foot(d&&d.x!==undefined?d:f,f.face)}else if(e==='mallet_hits_bell')this.fx.contact();else if(e==='clapper')this.snd.clank((d?.v??.4)*.8,at);else if(e==='bell_breaks_loose'){this.loll();this.snd.dent(1,at,true);this.fx.cam.shake=Math.max(this.fx.cam.shake,.6)}else if(e==='falls'){this.snd.thud(1,at);this.snd.knell(at);this.fx.drop(f)}else if(e==='bell_lands'){this.snd.thud(d?.v??.5,d?.x!==undefined?[d.x,d.z]:at);this.fx.lands(d)}}

 /* ---- the body follows the rules ---- */
 pose(dt,t){const h=this.hero,p=this.pos,free=this.state==='free',now=p.clone(),down=this.state==='plunge';this.body.hold=down;h.p.copy(this.pos1);h.yaw=this.face;if(!free)h.gone=0;
  if(stage.real.hero&&'drive' in h){const T=Math.max(dt,1e-4);h.drive={x:(now.x-this.pos1.x)/T,z:(now.z-this.pos1.z)/T,yaw:this.face};if(Math.hypot(h.drive.x,h.drive.z)>16)h.drive.x=h.drive.z=0;h.body0(dt,t,this.body,0,0,true)}
  else{const v=Math.hypot(...this.vel),k=stage.real.hero?1:.6,q=free&&v>.1?k:0;h.v.set(this.vel[0]*(free?k:.45),0,this.vel[1]*(free?k:.45));h.body0(dt,t,this.body,q?this.vel[0]/v:0,q?this.vel[1]/v:0,true)}
  const y=down?now.y:h.p.y;h.p.copy(now);h.v.set(this.vel[0]*(free?1:.3),0,this.vel[1]*(free?1:.3));h.yaw=this.face;h.root.position.set(now.x,stage.real.hero&&!down?y-.022:now.y-.035,now.z);{// the blow bends him back over his heels while he slides
   const a=this.state==='hurt'?.50*Math.sin(Math.min(1,this.st/.07)*1.57)*(1-cl((this.st-.14)/.28))**1.5:0;h.root.rotation.set(-a,this.face,0,'YXZ')}h.root.updateMatrixWorld(true)}
}
const boot=async()=>{while(!window.VISTA?.ready){if(document.querySelector('#load.bad'))return;await new Promise(r=>setTimeout(r,60))}window.FIGHT=new Fight(VISTA);FIGHT.ready=true};
boot().catch(e=>{console.error(e);const l=document.querySelector('#load');l.classList.remove('gone');l.classList.add('bad');l.querySelector('p').textContent='The fight could not start: '+e.message});
