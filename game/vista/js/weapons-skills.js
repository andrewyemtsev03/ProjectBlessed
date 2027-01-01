// What both hands together do besides the blade (weapons.js: pairs), and the relic (relics.js), put into a Fight that weapons-fight.js has armed: const S=skills(arms). That one call is all; nothing in fight.js or weapons-fight.js is changed for it.
//   S.relic                     the Relics: S.relic.held, .left (seconds), .part (0..1). F.hero.relic is the name of the one he carries
//   S.carry('ember_step')       gives him one, as a fight begins      S.use()   uses it, as its key does      S.take()   takes up the one at his feet, or changes it
// Who listens with arms.on((what,d)=>…) also hears: 'guard' (n) a guard is raised; 'caught' {n,guard,from,way,p} it turned a blow; 'does' {e,n,at,face,..} an event of weapons.json happens (do or say names it); 'flame' {fire,raw} and 'spreads' {ring} every moment while one goes on;
// 'relic' (n) one is used, 'arrives' {at,met} the step is over, 'waits' {left} it was asked for too soon, 'relic took' {took,laid}
// An enemy whose blow was turned is told so: parried(seconds) in his Mind (fight-foe.js), and there he reels. Whatever he does then, he stands open to the answer for that long (targets).
// A blow that no guard can turn says so: F.wound(x,z,{..,guard:false}). A ring that runs along the ground (F.waves) never is.
import {held} from './unheard.js';
import {Relics,Ground,Rings,stride} from './relics.js';import {reaches} from './weapons.js';import {plain} from './weapons-plain.js';import {Hands} from './relic-hand.js';import {handSounds} from './relic-hand-snd.js';
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)};
/* look: what is to be seen and heard of it, a function (arms,skills) that listens. The one there is now is plain and stands in for the real effects */
export const skills=(A,o={})=>new Skills(A,o);
export class Skills{
 constructor(A,o){const F=this.F=A.F,H=this.H=A.hands;this.A=A;A.skills=this;F.skills=this;this.relic=new Relics(A.kit.relics,A.kit.rhythm);this.fires=new Ground();this.rings=new Rings();this.bare=new Map();/* who stands open, and for how long: after his blow was caught */this.go=null;
  // the two presses are measured by when they happened, not by when a picture was drawn
  H.time=()=>(globalThis.event?.timeStamp||performance.now())/1000;
  // a relic used while he walks (weapons.json: walking): for his feet he is free, for the buttons he is not
  const hs=H.step.bind(H),ps=F.pose.bind(F);H.step=(dt,raw,state,st)=>hs(dt,raw,this.feet?'skill':state,st);F.pose=(dt,t)=>this.afoot(()=>ps(dt,t));
  // a clip begun in its middle, or held still
  A.on((k,n)=>{if(k!=='swing')return;this.pace=null;if(n.from&&F.hero.act)F.hero.act.t=n.from;this.last=n.pair?n:null;if(n.guard)A.tell('guard',n)});
  const h1=F.hero1.bind(F);F.hero1=(dt,ix,iz)=>{const p=F.pos;if(F.fallen){this.relic.drop();this.go=null}else{const n=this.relic.step(F.raw??dt,A.pick?'pick':F.state,F.st,H.now);if(n)this.begin(n,Math.hypot(ix,iz)>.05)}
   this.afoot(()=>h1(dt,ix,iz));if(F.fallen)return;/* H.now begins and ends in there */const n=H.now;if(n&&F.state==='slash'){for(const e of H.due(F.st))this.does(e,n);this.stand(n)}else if(this.last){/* a stand-in may be longer than the stage it is used for */if(F.state==='free'&&F.hero.playing?.name===this.last.clip)F.quiet(.18);this.last=null}
   if(F.state==='skill'){const n=this.relic.now;if(!n){F.state='free';F.quiet(.16);return}for(const e of this.relic.due(F.st))this.does(e,n);this.moves(p);/* a roll asked for meanwhile waits for him to be done, as a click does (weapons.js: step) */const I=F.input;if(I.act)I.t=Math.max(I.t,.28);if(!this.go&&(F.st>=n.end||F.st>=n.free&&(Math.hypot(ix,iz)>.05||H.queue.length||I.act))){F.state='free';if(!n.walks)F.quiet(.16)}}else if(this.go){this.go=null}};
  // whoever is open to the answer is open to the blade
  const tg=A.targets.bind(A);A.targets=()=>{const T=tg();return this.bare.size?T.map(g=>this.bare.has(g.id)&&!g.open?Object.assign(Object.create(g),{open:true}):g):T};
  // fight.js wound(): the first thing asked is whether he turned it
  const wd=F.wound.bind(F);F.wound=(x,z,w)=>{const g=w&&!w.R&&w.guard!==false&&!(F.safe>0&&!w.again)&&!F.fallen&&!F.over&&F.state==='slash'&&H.turns([x,z],F.st,F.face);if(!g)return this.go?false:wd(x,z,w);this.caught(g,x,z,w);return false};
  const rs=F.reset.bind(F);F.reset=s=>{rs(s);this.relic.drop();this.fires.clear();this.rings.clear();this.bare.clear();this.go=null};
  const af=A.after.bind(A);A.after=raw=>{af(raw);this.after(raw)};(o.look??plain)?.(A,this);this.reach()}

 /* ---- the pair's move ---- */
 // still: his clip waits at that second of it for as long as the stage lasts
 stand(n){const a=this.F.hero.act;if(n.still===undefined||!a||a.name!==n.clip)return;if(a.t>=n.still){a.t=n.still;a.speed=0}}
 caught(g,x,z,w){const F=this.F,n=this.H.now,of=F.him.targets(),/* whose blow it was. Who does not say it is the only one there is; one of several has to */id=w.from??(of.length===1?of[0].id:undefined),T=g.riposte?.for??1,l=Math.hypot(x,z)||1,p=[F.pos.x-x/l*.55,F.pos.y+1.25,F.pos.z-z/l*.55];F.safe=Math.max(F.safe,.35);if(id!==undefined)this.bare.set(id,T);F.stop=Math.max(F.stop,.09);F.snd.hold?.(.085);
  if(g.lets)F.hp=Math.max(1,F.hp-Math.round((w.dmg??F.rule.RING)*g.lets));const m=this.A.find(id);m?m.parried?.(T):F.him.parried?.(T);/* a guard can have a clip for the blow it catches (guard.clip, one name or {l,r}): he goes through it unless he answers or walks */const c=typeof g.clip==='object'?g.clip[n.hand]:g.clip;if(c&&!n.after){n.clip=F.lastClip=c;n.still=undefined;n.end=F.st+F.hero.data.clips[c].timing.end;F.hero.play(c,{loop:false})}F.note('caught',{by:id,pair:n.pair,at:+F.st.toFixed(3)});this.A.tell('caught',{n,guard:g,from:id,way:[x/l,z/l],p})}

 /* ---- what a stage or a relic does ---- */
 does(e,n){const F=this.F,A=this.A,p=F.pos,at={x:p.x,y:p.y,z:p.z},face=F.face,d={e,n,at,face};
  if(e.do==='cone')for(const g of reaches(e,at,face,A.targets()))this.strike(e,at,face,g,n);
  else if(e.do==='ring')d.ring=this.rings.cast(at,e),d.ring.n=n;
  else if(e.do==='step'){const yaw=this.toward(),to=stride(at,yaw,e,this.ground(),A.targets(),F.input.seen||F.auto?Math.hypot(F.aim.x-p.x,F.aim.z-p.z):9);F.face=F.turn=yaw;this.go={e,n,from:at,to,t:0,yaw};this.way={a:at,b:{x:to.x,y:this.F.arena.y(to.x,to.z)??at.y,z:to.z},met:to.met};F.safe=Math.max(F.safe,e.safe||0);d.face=yaw;d.to=to}
  else if(e.do==='hands')d.hands=this.hands.cast(at,this.toward(),{...e,n});
  else if(e.do==='frost')d.frost=F.frost?.cast(at,face,e);/* frost-bind.js */
  else if(e.do==='fire'){const w=this.way;if(!w||Math.hypot(w.b.x-w.a.x,w.b.z-w.a.z)<.3)return;d.fire=this.fires.light(w.a,w.b,e,w.met.map(m=>m.id));d.fire.n=n;d.fire.face=face}
  F.note('does',{what:e.do||e.say,by:n.pair||n.id});A.tell('does',d)}
 /* hands out of the ground (relic-hand.js). Whom they hold stands open to the blade; what holding does to him is his own affair (grips, seized: written there) */
 reach(){const F=this.F,A=this.A,H=this.hands=new Hands({ground:(x,z)=>F.arena.y(x,z),free:(x,z,r)=>F.arena.on(x,z,r),eye:()=>F.rig.cam.position,hero:()=>F.pos,grips:()=>F.him.grips?.()??A.targets().map(g=>({id:g.id,name:g.id,x:g.x,y:g.y+g.h*.85,z:g.z,nx:0,ny:1,nz:0,r:Math.min(.6,g.r)})),big:g=>{const t=A.find(g.id);return!!t&&!t.small&&!t.light},soon:()=>this.relic.now?.id==='hanged_hand',mire:t=>F.him.mired?.(t),hold:o=>{const r=F.him.seized?.(o),g=H.live?.find(g=>g.name===o.name);if(r!==false&&g?.id!==undefined)this.bare.set(g.id,.12);return r},blow:a=>{const c=H.now,g=A.find(a.grip.id);if(g&&c.e.damage)this.strike(c.e,c.at,c.yaw,g,c.e.n)}});F.fx.hands?.(H);if(!held('hanged-hand'))handSounds(A,H);const rs=F.reset.bind(F);F.reset=s=>{rs(s);H.clear()}}
 strike(e,at,face,g,n){this.A.land(this.H.blast(e,at,face,g,n))}
 toward(){const F=this.F,p=F.pos;return F.input.seen||F.auto?Math.atan2(F.aim.x-p.x,F.aim.z-p.z):F.face}
 // where he can be: on stone, and not inside of anything but those he can strike
 ground(){const A=this.F.arena,M=this.A.marks;return(x,z)=>{const y=A.y(x,z);if(y===null)return null;for(const s of A.sol)if(!s.glass/* he goes through it: fight-glass.js */&&Math.hypot(x-s[0],z-s[1])<s[2]+.30&&!M.some(m=>Math.hypot(m.x-s[0],m.z-s[1])<.05))return null;for(const s of A.box)if(x>s[0]-.3&&x<s[2]+.3&&z>s[1]-.3&&z<s[3]+.3)return null;return y}}

 /* ---- the relic ---- */
 carry(id){const t=this.relic.put(id,null),was=this.relic.held;this.relic.held=t;this.F.hero.relic=id;if(was)this.relic.things.splice(this.relic.things.indexOf(was),1);return t}
 use(){const F=this.F;if(F.paused||F.fallen||!F.input.live)return;const k=this.relic.press();if(k!=='ok')this.A.tell('waits',{left:this.relic.left,none:k==='none'})}
 take(){const F=this.F;if(F.paused||F.fallen)return null;const q=this.relic.take(F.pos);if(q){F.hero.relic=q.took.id;F.note('relic',{took:q.took.id});this.A.tell('relic took',q);/* he shows it to the dark: head, back and one arm, his feet go on */if(F.state==='free'&&F.hero.film.invoke)F.hero.play('invoke',{loop:false})}return q}
 afoot(fn){const F=this.F;if(F.state!=='skill'||!this.relic.now?.walks)return fn();F.state='free';this.feet=true;fn();this.feet=false;if(F.state==='free')F.state='skill'}
 begin(n,walking){const F=this.F;if(walking&&n.walking&&F.state==='free'&&F.hero.film[n.walking]){n.walks=true;n.clip=F.lastClip=n.walking;F.state='skill';F.st=0;F.hero.play(n.clip,{loop:false});F.note('relic',{used:n.id,walks:true});this.A.tell('relic',n);return}const two=!!this.H.two&&n.clip_two,c=two?n.clip_two:n.clip,f=(two?n.from_two:n.from)||0;n.clip=c;F.state='skill';F.st=0;F.far=0;F.vel=[0,0];F.face=F.turn=this.toward();F.lastClip=c;F.hero.play(c,{fade:.07,loop:false});if(f&&F.hero.act)F.hero.act.t=f;F.note('relic',{used:n.id});this.A.tell('relic',n)}
 // the step itself. Whoever stands in the way is passed, so his place is set, not walked to
 moves(p){const g=this.go,F=this.F;if(!g)return;const k=cl((F.st-g.e.t)/g.e.for),q=ss(k),x=g.from.x+(g.to.x-g.from.x)*q,z=g.from.z+(g.to.z-g.from.z)*q;p.x=x;p.z=z;p.y=F.arena.y(x,z)??p.y;F.vel=[0,0];g.k=k;if(k>=1){this.go=null;/* and he looks back at whom he went through */const m=g.to.met.at(-1);if(m&&g.n.back!==false)F.face=F.turn=Math.atan2(m.x-p.x,m.z-p.z);this.A.tell('arrives',{n:g.n,at:{x:p.x,y:p.y,z:p.z},met:g.to.met})}}

 /* ---- once a frame ---- */
 after(raw){const F=this.F,A=this.A,dt=F.stop>0?raw*.03:raw;for(const [id,t] of this.bare)t-raw>0?this.bare.set(id,t-raw):this.bare.delete(id);this.hands.step(dt);if(!this.fires.fires.length&&!this.rings.all.length)return;const T=A.targets();
  for(const w of this.rings.all)A.tell('spreads',{ring:w,raw});for(const {ring:w,target:g} of this.rings.step(dt,T))this.strike(w.e,w.at,F.face,g,w.n);
  for(const f of this.fires.fires)A.tell('flame',{fire:f,raw});for(const {fire:f,target:g,blow} of this.fires.step(dt,T)){if(blow){const k=cl(((g.x-f.a.x)*(f.b.x-f.a.x)+(g.z-f.a.z)*(f.b.z-f.a.z))/((f.b.x-f.a.x)**2+(f.b.z-f.a.z)**2||1));this.strike(f.e,{x:f.a.x+(f.b.x-f.a.x)*k,y:f.a.y,z:f.a.z+(f.b.z-f.a.z)*k},f.face,g,f.n)}else A.fire.light(A.whole(g.id),f.e.burn)}}
}
