// THE GREAT ONES OF THE LOST SHORE in the fight: how their rules (great-rules.js, tyrant-rules.js, clubtail-rules.js) meet it. What is each one's own stands in fight-tyrant.js and fight-clubtail.js. They live at a `lone` spot of a place to roam (roam-lone.js); on the Court: ?roam=1&one=tyrant, one=clubtail. &shapes=1 draws the ground of every blow over the picture.
// Until js/tyrant.js / js/clubtail.js exist, a plain stand-in plays them (great-plain.js).
import * as THREE from 'three';
import {Foe,there} from './fight-foe.js';import {stage} from './fight-cast.js';import {FightSound} from './fight-snd.js';import {prime} from './fight-fx.js';import {cl,turn} from './great-rules.js';import {covers} from './mark-parts.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),TAU=Math.PI*2,R=Math.random,pn=()=>R()*2-1,SHOWS=new URLSearchParams(location.search).get('shapes')==='1';
export const own=async f=>await there(f)?import(f):null;
export async function castGreat({ctx,place},kind,make){const m=await own(`./${kind}.js`);let b;if(m)b=await m[make]({assets:ctx.assets});else{const {SIZE}=await import('../assets/shore/foes/body.js').catch(()=>({SIZE:{}}));b=await (await import('./great-plain.js')).createPlain({assets:ctx.assets,kind,size:SIZE[kind]??1})}
 stage.enemy=b;stage.real.enemy=true;stage.size=1;if(!b.enter&&!b.root.parent)place.root.add(b.root);b.root.traverse(m=>{if(m.isMesh){m.userData.dynamic=true;m.frustumCulled=false}});return b.lamps||[]}
export const enterGreat=w=>{const b=stage.enemy;b.enter?.(w);prime(w,b.root)};

export class GreatMind extends Foe{
 // K {Rules, LENGTH, clip(m) => [name,seconds or 0,loop,fade], guide(m,h) => what no clip can know}
 constructor(F,K){super(F);this.K=K;const A=this.arena,b=this.body,y=(x,z)=>A.y(x,z);b.ground=y;this.m=new K.Rules({rnd:R,hero:()=>({x:this.pos.x,z:this.pos.z,y:this.pos.y,vx:F.vel[0],vz:F.vel[1],dodge:F.state==='dodge'&&F.st<F.rule.ROLL.safe?F.st:-1,out:!!F.fallen||!!F.over||F.state==='plunge'||Math.abs(this.pos.y-(this.m?.f.y??this.pos.y))>1.6}),
   y,stands:(x,z,r)=>A.on(x,z,r),/* also what it only grazes: round about its nose as well. place.soft(x,z): what ends its run there and is neither rock nor tree, it stops short of it */rock:(x,z)=>!A.on(x,z,.4)&&!A.w.place.soft?.(x,z)&&[[0,0],[.45,0],[-.45,0],[0,.45],[0,-.45]].some(([a,b])=>A.top(x+a,z+b)>this.m.f.y+.7),keep:(p,r,was)=>A.keep(p,r,was),route:(x,z,X,Z)=>A.line(x,z,X,Z,.7)?[X,Z]:A.path(x,z,X,Z,.7),wound:(x,z,w)=>F.wound(x,z,{again:false/* hurt once, he is safe a while, as in fight-door.js: what runs on behind a blow does not hurt him twice */,...w}),fits:s=>F.turns?.fits(s)??true,says:s=>F.turns?.says(s),tell:(k,d)=>this.hears(k,d)},(b.length||K.LENGTH)/K.LENGTH);
  this.max=this.m.W.hp;this.len={};for(const n of b.clips)this.len[n]=b.play(n,{fade:0,speed:1})||1;b.onEvent?.((n,d)=>this.heard(n,d))}
 reset(){const b=this.body;this.iced=false;this.F.over=0;this.falls=0;this.m.reset();this.F.f=this.m.f;b.reset?.();b.root.visible=true;this.now=this.ran='';this.stroke=this.burner=null;this.act(...this.K.clip(this.m));this.place()}
 // puts it to sleep somewhere: that is its home
 settle([x,z,yaw],back){const m=this.m,was=m.home;m.home=[x,z,yaw];this.reset();if(back)m.home=was/* it lay down a step beside it; its home stays where it is */}
 act(n,sec=0,loop=false,fade=.16){if(!(n in this.len))n=this.K.like?.[n]||'idle';this.f.clip=this.now=n;this.body.play(n,{fade,loop,speed:sec?this.len[n]/sec:1})}
 place(){const f=this.f,r=this.body.root;r.position.set(f.x,f.y,f.z);r.rotation.set(0,f.face,0);r.updateMatrixWorld(true)}

 /* ---- being hit ---- */
 solid(){return!this.f.dead}open(){return this.m.soft}mid(){return 1.35}
 shove(){/* nobody moves it */}
 // each part where it is now, and one health behind them. None says how much it has in full (max), and none is small or light: a boss, whom no blow throws, no Fate ends and the ice holds for a second
 targets(){const f=this.f,A=this.body.at;return this.m.zones().map(q=>{const a=A?.[q.id];if(a){q.x=a[0];q.z=a[2]}return{id:q.id==='body'||q.id==='leg_l'?'enemy':q.id,one:this.K.one,x:q.x,y:q.y,z:q.z,r:q.r,h:q.h,hp:f.hp,open:q.open,hurt:b=>this.met(b,q),burn:d=>this.afire(d,q.id),parried:s=>this.parried(s)}})}
 // one stroke through several parts is one blow, for as much as the best of them counts
 met(b,q){const s=this.stroke;if(this.f.dead)return;if(s&&b.strike&&s.of===b.strike&&this.clock-s.t<.5&&!s.ids.has(q.id)){s.ids.add(q.id);if(q.takes>s.takes){const more=Math.round(s.dmg*(q.takes-s.takes));s.takes=q.takes;this.note('part',{id:q.id,takes:q.takes,more});if(more>0)this.m.hurt(more,{quiet:true})}return}
  this.stroke={of:b.strike,t:this.clock,takes:q.takes,dmg:b.dmg,ids:new Set([q.id])};this.spot=q;this.note('part',{id:q.id,takes:q.takes});this.suffer({...b,dmg:Math.max(1,Math.round(b.dmg*q.takes))})}
 suffer(b){this.hurt(b.dmg,b.way[0],b.way[1],(b.weight??b.dmg/37)*(b.crit?1.3:1));this.cut(V(b.p[0],this.pos.y+this.mid(),b.p[2]),b.way,b.crit)}
 /* w: how much is behind the blow, 1 is a longsword's stroke (weapons.json). Only its body's answer goes by it */hurt(dmg,x=0,z=0,w=dmg/37){if(this.f.dead)return;this.woke=true;if(!this.iced)this.body.flinch?.(this.glances()?'glance':'flinch',x,z,w);this.m.hurt(dmg,{cold:!!this.iced})}
 glances(){return this.spot?.takes<.5}
 afire(dmg,id){const b=this.burner;if(b&&b.id!==id&&this.clock-b.t<1.1)return;this.burner={id,t:this.clock};this.m.burn(dmg)}
 thrown({k}){if(!this.iced)this.m.shaken(k)}
 parried(sec){if(!this.iced)this.m.parried(sec)}
 // flesh: little blood and dark. Horn: chips, and a spark
 cut(p,o,crit){const X=this.fx,g=X.g,l=Math.hypot(...o)||1,x=o[0]/l,z=o[1]/l,horn=this.glances();X.spark=horn?.45:crit?.4:.2;stage.hitAt.position.copy(p);this.snd.cue?.(horn?'horn':'hit',{x:p.x,z:p.z,k:crit?1:.7});if(crit)this.snd.play('crit',{at:[p.x,p.z],w:.12,far:14});for(let i=0;i<(crit?40:24);i++)g.bit(p.x+pn()*.1,p.y+pn()*.2,p.z+pn()*.1,(horn?-x:x)*(1+R()*3.5)+pn()*1.4,.4+R()*2.8,(horn?-z:z)*(1+R()*3.5)+pn()*1.4,.35+R()*.5,.004+R()*(horn?.010:.004),2,horn?1.2:.7);if(!horn)for(let i=0;i<3;i++)g.puff(p.x+pn()*.2,p.y+pn()*.2,p.z+pn()*.2,x+pn()*.5,.2+R()*.3,z+pn()*.5,.4+R()*.3,.10+R()*.10,.12);X.cam.shake=Math.max(X.cam.shake,crit?.6:.34);X.cam.fv-=crit?14:7}
 /* ---- frozen, held ---- */
 ices(id){super.ices(id);this.m.off();this.m.rings=[];this.snd.drop?.()}
 thaws(id){super.thaws(id);const m=this.m,S=m.f.state;m.thaws();if(this.woke&&(S==='sleep'||S==='warn'))m.rouse('struck');this.ran=''}
 lives(){return!this.f.dead}
 kin(){return this.targets().map(t=>t.id)}
 frame(){return this.body}
 // where the Hanged Man's Hand takes hold: head, neck, back and tail, each where the body has it this moment (body.at, else the joint), on its upper skin, and which way it runs there. One name in targets() for all of them, so that four hands are one blow
 grips(){const f=this.f,A=this.body.at,B=this.body.bones,z=this.m.size;if(f.dead)return[];if(!A?.tail||!B?.Neck1){const q=this.m.W.zones.head,[x,z_]=this.m.at(q);return[{id:'enemy',name:'head',x,y:f.y+q.h*.9,z:z_,nx:0,ny:1,nz:0,r:.55*z,head:true}]}
  const J=n=>B[n].getWorldPosition(V()),on=(name,[x,y,z],r,from,to,head=false)=>{const a=J(to).sub(J(from)).normalize(),k=Math.hypot(a.x,a.z)||1e-3,n=[-a.x*a.y/k,k,-a.z*a.y/k];return{id:'enemy',name,x:x+n[0]*r,y:y+n[1]*r,z:z+n[2]*r,nx:n[0],ny:n[1],nz:n[2],ax:a.x,ay:a.y,az:a.z,r,head}};
  return[on('head',A.head,A.head[3],'Neck2','Head',true),on('neck',J('Neck1').toArray(),.8*z,'Neck1','Neck2'),on('back',J('Spine2').toArray(),1.05*z,'Spine2','Spine3'),on('tail',A.tail,A.tail[3],'Tail5','Tail4')]}
 seized({to,k}){if(this.iced)return false;const f=this.f;if(!this.m.pulled)this.lay=[f.x+cl(to.x-f.x,-.6,.6),f.z+cl(to.z-f.z,-.6,.6)];return this.m.seized({x:this.lay[0],z:this.lay[1]},Math.max(k,this.m.pulled?.k??0)/* the firmest of the hands: one that closes later does not let it up again */)?.45:false}
 mired(t){this.m.mire=Math.max(this.m.mire,t)}

 /* ---- one moment ---- */
 step(dt){const m=this.m,b=this.body;if(this.iced){this.place();b.still?.();this.apart();return}m.step(dt);this.plays();this.place();this.apart();const f=this.f,h=this.pos;b.guide?.({at:m.hit?.kind==='spot'?{x:m.hit.x,z:m.hit.z}:null,look:f.dead||m.asleep?0:cl(m.see().off,-1.2,1.2),to:{x:h.x,z:h.z},side:m.side,p:m.hit?.p??0,speed:Math.hypot(f.vx,f.vz),...this.K.guide(m)});b.update(dt,{wind:this.world.wind});this.signs();this.sand();/* it breathes, chews and growls between its blows (great-snd.js) */this.snd.beds?.(this.m,dt)}
 plays(){const f=this.f,m=this.m,S=f.state;if(S==='hunt'||S==='home'){const v=Math.hypot(f.vx,f.vz),w=turn(f.face,this.was??f.face)/Math.max(1e-3,m.w?1:1);this.was=f.face;const k=v>.35?'walk':Math.abs(w)>.004?w>0?'turn_l':'turn_r':this.K.idles?.(m)||'idle';if(k!==this.gait){this.gait=k;this.gaitN=0}/* not to and fro between two of them */this.gaitN++;if(this.now!==k&&(this.gaitN>8||!this.calm))this.act(k,0,true,.22);this.calm=true;this.ran=S;return}
  this.calm=false;const c=this.K.clip(m),key=c[0]+S+f.move+m.last+m.times+(m.round||0);if(key===this.ran)return;this.ran=key;this.act(...c)}
 // it is long: nobody walks through its legs, its tail root or, where it lies, its body
 apart(){const F=this.F,p=this.pos,f=this.f;if(F.state==='dodge'||F.fallen||F.state==='held'||f.state==='strike'&&this.m.A?.shape!=='none'||Math.abs(p.y-f.y)>2)return;for(const [x,z,r] of this.m.bumps()){const dx=p.x-x,dz=p.z-z,d=Math.hypot(dx,dz)||.01,o=Math.min(r+F.rule.R0-d,.12);if(o>0){const was={x:p.x,z:p.z};p.x+=dx/d*o;p.z+=dz/d*o;this.arena.keep(p,F.rule.R0,was)}}}
 // what the player is warned by, besides its body: the marks every enemy has. They are gone with the blow
 signs(){const q=this.m.hit,X=this.fx,f=this.f,S=f.state,on=q&&(S==='wind'||S==='strike');let mark=null,tell=null;if(on){const y=this.arena.y(q.x,q.z)??f.y;if(q.kind==='lane')mark={x:q.x,y,z:q.z,face:q.face,half:q.half,r:0,R:q.R,p:q.p};else if(q.kind==='sector')mark={x:q.x,y,z:q.z,face:q.face,a:q.a,b:q.b,r:q.r,R:q.R,lead:q.lead,p:q.p,parts:covers(this.m.A,q)};else/* something comes down here: not the ring of the bells, but ground that is pressed in and cracks (gpu/ground-mark.js) */mark={x:q.x,y,z:q.z,face:0,a:-Math.PI,b:Math.PI,r:0,R:q.R,spot:true,p:q.p,/* the sand that runs out from it, weaker, but it hurts as well */ring:this.m.A.ring?.R}}/* it has landed: what the sand has not run over yet stays marked until it has. The next blow's mark comes first */const v=!on&&this.m.rings.at(-1);if(v)mark={x:v.x,y:this.arena.y(v.x,v.z)??f.y,z:v.z,face:0,a:-Math.PI,b:Math.PI,r:0,R:v.r,spot:true,p:1,ring:v.R,out:v.at};/* only what is its own to say: one asleep close by would wipe out the mark of the one that strikes */if(mark||tell||this.marked){X.mark(mark);X.tell(tell);this.marked=!!(mark||tell)}}
 near(r=24){const f=this.f,p=this.pos;return cl(1.1-Math.hypot(p.x-f.x,p.z-f.z)/r)}
 // sand: the ring on its way, and the wave before its jaw or shoulder
 sand(){const m=this.m,f=this.f,X=this.fx;for(const v of m.rings){X.pass({x:v.x,y:this.arena.y(v.x,v.z)??f.y,z:v.z,r0:v.was,r:v.at,k:1});this.wall(v)}if(f.state==='strike'&&m.A.shape==='lane'){const s=Math.sin(f.face),c=Math.cos(f.face),n=m.A.nose*.95;for(let i=0;i<7;i++){const u=pn()*m.A.half,x=f.x+s*n+c*u,z=f.z+c*n-s*u,y=this.arena.y(x,z);if(y!==null)X.g.puff(x,y+.12+R()*.3,z,s*3+c*u*1.6,.5+R()*1.2,c*3-s*u*1.6,.4+R()*.35,.22+R()*.26,.34,.3)}X.cam.shake=Math.max(X.cam.shake,.5*this.near())}}
 // the ring stands as high as his knee, or nobody sees that it can hurt
 wall(v){const g=this.fx.g,n=Math.round(v.at*9);for(let i=0;i<n;i++){const a=R()*TAU,s=Math.sin(a),c=Math.cos(a),x=v.x+s*v.at,z=v.z+c*v.at,y=this.arena.y(x,z);if(y===null)continue;if(i%3)g.bit(x,y+R()*.35,z,s*3+pn()*.6,1.2+R()*2.4,c*3+pn()*.6,.3+R()*.3,.006+R()*.009,2,1);else g.puff(x,y+.15+R()*.15,z,s*2.6,.5+R()*.5,c*2.6,.28+R()*.2,.16+R()*.14,.42,.3)}}
 dust(x,z,r,n){const g=this.fx.g,y=this.arena.y(x,z)??this.f.y;for(let i=0;i<n;i++){const a=i/n*TAU+pn()*.2,s=Math.sin(a),c=Math.cos(a),v=1.4+R()*3.2;g.puff(x+s*r,y+.08+R()*.15,z+c*r,s*v,.25+R()*.9,c*v,.6+R()*.7,.16+R()*.22,.30,.3);for(let j=0;j<3;j++)g.bit(x+s*r,y+.05,z+c*r,s*v*1.3+pn(),.8+R()*2.8,c*v*1.3+pn(),.4+R()*.6,.004+R()*.006,2,.9)}}
 // what the rules tell, as it happens
 hears(k,d={}){const f=this.f,X=this.fx,p=this.pos;if(!f||!X)return;this.body.told?.(k,d);const cue=(n,o)=>this.snd.cue?.(n,{x:f.x,z:f.z,k:1,...o}),shake=(v,r=22)=>{X.cam.shake=Math.max(X.cam.shake,v*this.near(r))};this.snd.told?.(k,d,this.m);if(k==='state'&&d.s==='wind'){/* one throat (great-snd.js): a mere breath gives way to the voice that warns of a blow, or he is not warned */const V=this.snd,q=V.speaks_;if(q&&!q.p){V.hush(q.s,.04);V.mouth=null}}if(k==='state')this.note('foe',d);else this.note(k,{hp:Math.round(f.hp),...d});
  if(k==='state'){if(d.s==='wind')cue(d.move+'_wind');if(d.s==='strike')cue(d.move);if(d.s==='rest'&&['tail','sweep','circle','drop','slam'].includes(d.move))shake(d.move==='drop'?.8:.4);if(d.s==='rest'&&d.move==='drop'){const [x,z]=this.m.at({side:this.m.side*1.6*this.m.size});this.dust(x,z,.8,20)}}
  else if(k==='land'){cue('lands',{x:d.x,z:d.z});this.dust(d.x,d.z,d.r*.6,26);shake(1);X.jolt(0,1,10*this.near(14));X.booms.push({x:d.x,y:f.y,z:d.z,r:.3,k:.5,R:9})}
  else if(k==='crash'){cue('crash',{x:d.x,z:d.z});this.dust(d.x,d.z,.8,26);shake(1.1,30);X.jolt(-Math.sin(f.face),-Math.cos(f.face),12*this.near(20))}
  else if(k==='half'&&this.K.one==='clubtail'/* the club cracks */||k==='beats'||k==='kneels'||k==='sags')cue(k);
  else if(k==='hit')cue('hits',{x:p.x,z:p.z});
  else if(k==='dies'){this.F.stop=.16;this.F.over=1e-3;X.mark(null);X.tell(null);cue('die');shake(.8,30);this.falls=this.K.falls||2}}
 heard(n,d){if(!this.f||!this.fx)return;const q=d?.x!==undefined?d:this.f;if(n==='foot_down'){this.fx.world?.trail?.press(q.x,q.z,.3*this.m.size,.7);this.snd.cue?.('step',{x:q.x,z:q.z,k:d?.v??.5});this.fx.cam.shake=Math.max(this.fx.cam.shake,.16*(d?.v??1)*this.near(14))}else if(n==='body_down'){this.dust(q.x,q.z,1.4*this.m.size,34);this.fx.cam.shake=Math.max(this.fx.cam.shake,1.1*this.near(30));this.snd.cue?.('fall',{x:q.x,z:q.z,k:1})}else this.snd.cue?.(n,{x:q.x,z:q.z,k:d?.v??1})}
 attach(){if(SHOWS)(async()=>{this.over=new (await import('./great-shapes.js')).Shapes(this)})()}
 show(raw){void raw;this.over?.draw()}
 // only its head: the bar may lie over a back so long
 crown(){const f=this.f,h=this.body.height,[x,z]=this.m.at(this.m.W.zones.head);return{x,z,top:f.y+h,low:f.y+h*.6,r:.5*this.m.size}}
 // it hides him when he stands under it: the shared opening (see:'foe')
 bulk(){const f=this.f,h=this.body.height*.95,s=this.m.size,at=(a,r)=>{const [x,z]=this.m.at({ahead:a*s});return{x,y:f.y,z,r:r*s,h}};return{parts:this.K.bulk.map(q=>at(...q)),alive:!f.dead,see:1}}
 shown(){const f=this.f;return!['sleep','warn','home'].includes(f.state)&&!(f.dead&&f.st>1.8)}
 // on its way home, moment by moment (roam-lone.js). true: it is there
 homeward(){const m=this.m;m.homing=true;if(m.arrived){m.arrived=false;return true}return false}
}
// Flesh, weight and air from recordings that are there already, as long as they have none of their own. Nothing here is a voice, and nothing rings
export class GreatVoice extends FightSound{
 constructor(ear){super(ear,{dir:'serpent/',list:{hide_ice:3,lunge_ice:3,slam:2,thud:3,snap_ice:3}})}
 cue(n,{x,z,k=1}={}){const c={hit:['hide_ice',1],horn:['thud',.5],bite:['snap_ice',1],plough:['lunge_ice',.9],run_wind:['thud',.5],run:['lunge_ice',.9],tail:['lunge_ice',.9],slam:['lunge_ice',1],sweep:['lunge_ice',.9],circle:['lunge_ice',1],shove:['lunge_ice',.8],drop:['slam',.9],lands:['slam',1],crash:['slam',1],beats:['slam',.8],hits:['thud',.8],half:['slam',.7],sags:['thud',.8],kneels:['slam',.7],die:['thud',.9],fall:['slam',1],step:['thud',.2]}[n];if(c)this.play(c[0],{at:x===undefined?null:[x,z],g:c[1]*k,w:.10,far:14})}
}
