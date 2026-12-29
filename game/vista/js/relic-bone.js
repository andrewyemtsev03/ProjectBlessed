// THE GIANT'S BONE, a relic: for ten seconds arms of bone and sinew grow round his own, and what he holds is monstrous (design/approved/relic-giants-bone-skill.png). Here are its rules. How he moves with it is hero.js (giant, blow: tools/vista/hero/README.md), what the arms and the grown weapons look like is gpu/bone-wear.js, its numbers stand in weapons.json (relics.giants_bone).
//   const B=giantsBone(arms)          once, after skills(arms). It listens, and takes the place of the two hands only while the giant's arms are on him
//   B.phase                           '' | 'grow' | 'on' | 'crumble' | 'back' (broken off while it grew) | 'dead'      B.left   seconds it still lasts      B.grow   0..1, what is drawn
//   B.bars()                          why he cannot use it now, in words, or null. Nothing is charged then
// It is spent when the arms are there (weapons.json: spends), not when the key is pressed: struck before that, he has lost nothing. When its time is over the blow he is in is still brought to its end.
// What a blow meets is measured on the weapon as it is drawn (wear.reach), sword and torch each for itself; an enemy as long as the serpent gives all of itself (him.whole), not only what lies nearest to him.
// An enemy that can be staggered says how (him.reels(id,k): 1 a wide stroke, 2 from overhead).
import {Vector3} from 'three';
export const ID='giants_bone';
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),R=Math.random,pn=()=>R()*2-1,NEEDS={l:'torch',r:'longsword'};
// F before the arms are there from the disk: he is told so until they are. ASKED seconds long they begin by themselves when they come; after that he is told that they are ready, and has to ask again
const ASKED=2.5,WAITS=['The bone is waking','The giant\'s arms are still loading'],READY=['The bone is awake','Press F to use it'],STRUCK=['You lost hold of the bone','You were struck before it woke. Press F again'],FAILED=['The bone does not wake','Its files did not load. Press F to try again'];
export const giantsBone=A=>new Bone(A);
class Bone{
 constructor(A){const F=this.F=A.F,H=A.hands,S=A.skills,r=S.relic;Object.assign(this,{A,H,S,phase:'',left:0,grow:0,wear:null,loading:null,blows:[],on:false,asked:0,waits:0});A.bone=this;this.rule=A.kit.relics[ID];
  /* ---- the key ---- */
  const use=S.use.bind(S);S.use=()=>{if(r.held?.id!==ID||r.left>0||F.fallen)return use();const no=this.bars();if(no){A.tell('waits',{left:0,why:no});F.hud.caption(...no,2.6);F.note('bone',{barred:true});return}if(!this.wear){/* still on its way from the disk */if(!this.waits){this.forget();this.waits=1e-3}this.asked=ASKED;this.load();return}use()};
  /* between the key and the moment it begins he may have changed hands */const go=r.step.bind(r);r.step=(raw,state,...a)=>{if(r.asked>0&&r.held?.id===ID&&(!this.wear||this.bars()))r.asked=0;return go(raw,state,...a)};
  const take=S.take.bind(S);S.take=()=>this.phase?null:take();const carry=S.carry.bind(S);S.carry=id=>{const t=carry(id);if(id===ID)this.load();return t};const soon=A.soon.bind(A);A.soon=fn=>{if(this.phase&&this.phase!=='back')return;soon(fn)};
  /* and nothing offers itself to them */for(const [o,no] of [[H,()=>({l:null,r:null})],[r,()=>null]]){const near=o.near.bind(o);o.near=(...a)=>this.phase?no():near(...a)}
  A.on((k,d)=>{if(k==='relic took'&&d.took.id===ID)this.load();else if(k==='does'&&d.n.id===ID&&d.e.do==='bone')this.begins(d.e)});
  const begin=S.begin.bind(S);S.begin=(n,w)=>{if(n.id===ID){this.forget();this.phase='grow';this.on=true;this.grow=0;F.hero.giant=true;H.drop();F.snd.play('thornheave',{g:.9,r:.72,w:.05});F.snd.play('thornfree',{g:.6,r:.6,wait:.28,w:.05})}begin(n,w)};
  /* ---- his hands ---- */
  const press=H.press.bind(H),step=H.step.bind(H);H.press=h=>this.on?this.press(h):press(h);H.step=(dt,raw,state,st)=>this.on?this.hands(raw,state,st):step(dt,raw,state,st);
  const h1=F.hero1.bind(F);F.hero1=(dt,ix,iz)=>{const k=this.on?this.rule.run/F.rule.SPEED:1;F.shift=this.on?false:undefined;h1(dt,ix*Math.min(1,k),iz*Math.min(1,k))};
  const blade=A.blade.bind(A);A.blade=dt=>{if(!this.on)blade(dt)};const find=A.find.bind(A);A.find=id=>this.met?.id===id?this.met:find(id);
  /* the way of his own small sword is not to be seen in the air */const add=F.fx.edge.add.bind(F.fx.edge);F.fx.edge.add=(...a)=>{if(!this.on)add(...a)};
  /* struck while it still grows: it falls off him, and he is struck as ever */const wound=F.wound.bind(F);F.wound=(...a)=>{const was=this.phase==='grow';if(was)F.hero.giant=false;const hit=wound(...a);if(was){if(hit)this.breaks();else F.hero.giant=true}if(hit&&this.asked>0)this.forget(F.hp>0&&!F.fallen&&STRUCK);return hit};
  const seize=F.seize.bind(F);F.seize=(...a)=>{const was=this.phase==='grow';if(was)F.hero.giant=false;const y=seize(...a);if(was){if(y)this.breaks();else F.hero.giant=true}if(y&&this.asked>0)this.forget(F.hp>0&&!F.fallen&&STRUCK);return y};
  const reset=F.reset.bind(F);F.reset=s=>{this.clear();reset(s)};
  /* after everybody has moved and he stands as he will be drawn */const P=F.world.place,up=P.update;P.update=(t,dt,w)=>{up?.call(P,t,dt,w);this.step(dt)};if(r.held?.id===ID)this.load()}
 bars(){const H=this.H,ok=!H.two&&H.arms('l')?.id===NEEDS.l&&H.arms('r')?.id===NEEDS.r;return ok?null:['The bone finds no hold','It needs the torch in your left hand and the longsword in your right']}
 load(){return this.loading||=import('../gpu/bone-wear.js').then(m=>m.BoneWear.make(this.F.world,this.F.hero,this.F.hero.o.as)).then(w=>{this.wear=w}).catch(e=>{console.error('the Giant\'s Bone: '+(e?.stack||e));this.loading=null;/* what did not come is asked for again the next time (assets.js keeps every answer) */const c=this.F.hero.o.as.c;for(const [k,p] of c)if(k.startsWith('gassets/relics/bone/'))p.catch(()=>c.delete(k));if(this.waits)this.forget(FAILED)})}
 // he does not wait for it any more. why: what he is told
 forget(why){const h=this.F.hud;this.asked=this.waits=0;if(why)h.caption(...why,3.2);else if([WAITS,READY,STRUCK,FAILED].some(w=>w[0]===h.shown))h.left=1e-3}
 // he has pressed F and it is not there yet. Another relic, other weapons, a wound or his death: then he does not mean it any more, and nothing begins by itself
 waiting(dt){const F=this.F,h=F.hud,r=this.S.relic;if(!this.waits)return;if(r.held?.id!==ID||F.fallen)return this.forget();const no=this.bars();if(no)return this.forget(no);
  this.waits+=dt;this.asked=Math.max(0,this.asked-dt);if(!this.wear){if(h.shown===WAITS[0])h.left=.4;else if((!h.shown||h.left<=1e-3)&&this.waits>.15)h.caption(...WAITS,.4);return}
  /* it is there. In a stroke or a roll it waits for the end of that, as long as he still means it */if(this.asked>0)this.S.use();else{r.asked=0;this.forget(READY)}}

 /* ---- how it comes and goes ---- */
 begins(e){this.phase='on';this.left=e.for;this.F.note('bone',{on:true});this.dust(1)}
 breaks(){this.phase='back';this.on=false;this.blows=[];this.H.queue=[];this.F.note('bone',{broken:true})}
 ends(){const F=this.F,d=F.hero.data.clips.bone_crumble,r=this.S.relic;this.phase='crumble';this.on=false;this.H.now=null;this.blows=[];this.H.drop();F.hero.giant=false;F.hero.play('bone_crumble');F.lastClip='bone_crumble';F.state='skill';F.st=0;F.vel=[0,0];/* the skill's own time runs in weapons-skills.js: a click or a step waits for him to be rid of it */r.now={...this.rule,id:ID,clip:'bone_crumble',events:[],done:0,free:.70,end:d.seconds,struck:new Set()};F.snd.play('thornbury',{g:.8,r:.8,w:.06});F.note('bone',{over:true})}
 // all of it away in this moment: he begins anew
 clear(){const F=this.F;if(this.phase||this.grow){this.phase='';this.on=false;this.left=this.grow=0;this.blows=[];this.H.now=null;this.H.drop();F.hero.giant=false;F.hero.stop(0);this.wear?.clear()}this.forget();F.shift=undefined}
 step(dt){const F=this.F,h=F.hero,c=h.act,W=this.wear;this.waiting(dt);if(!this.phase)return;
  if(this.phase!=='dead'&&F.fallen&&this.on){this.phase='dead';this.on=false;this.blows=[];this.H.now=null}
  const g=c&&h.data.clips[c.name].grow,k=g&&cl((c.t-g[0])/(g[1]-g[0]));
  if(this.phase==='grow'){if(c?.name==='bone_grow')this.grow=k;else if(F.state!=='skill'){h.giant=false;this.breaks()}}
  else if(this.phase==='on'){this.grow=1;this.left=Math.max(0,this.left-dt);if(!(this.left>0)&&F.state==='free')this.ends()}
  else if(this.phase==='crumble'||this.phase==='back')this.grow=this.phase==='crumble'&&c?.name==='bone_crumble'?Math.min(this.grow,k):Math.max(0,this.grow-dt*2.2);
  const away=(this.phase==='crumble'||this.phase==='back')&&this.grow<=0;if(this.phase==='grow'||this.phase==='crumble'||this.phase==='back')this.crumbs(dt);
  W?.step(dt,{left:NEEDS.l,right:NEEDS.r,grow:this.grow});if(away){this.phase='';return}
  this.meets(dt)}

 /* ---- the two buttons ---- */
 press(h){const H=this.H,s=H[h],o=H[h==='l'?'r':'l'],t=H.time?H.time():H.clock,T=this.rule.together;s.down=true;s.held=0;s.at=++H.count;const both=t-o.t<=T&&!o.joined;s.t=t;s.joined=both;if(both)o.joined=true;
  /* the newest is what he means */H.queue=[{hand:both?'both':h,t:this.rule.keep,wait:both?0:T}];return true}
 // in the place of TwoHands.step. A blow is hero.blow()'s; it stands in H.now and F.sw like any other, so that his steps, his roll and his wounds go by it
 hands(raw,state,st){const H=this.H,F=this.F;H.clock+=raw;if(H.now&&state!=='slash')H.now=null;if(state==='fallen'||state==='held'){H.queue=[];return null}
  for(const h of ['l','r'])if(H[h].down)H[h].held+=raw;const q0=H.queue[0];
  if(!q0&&this.left>0){const D=['l','r'].filter(h=>H[h].down&&H[h].held>H.kit.rhythm.hold);if(D.length)H.queue=[{hand:D.length>1?'both':D[0],t:.1,wait:0}]}
  const q=H.queue[0];if(!q)return null;if(!(this.left>0)){H.queue=[];return null}if(state==='skill')return null;q.wait-=raw;if(state!=='dodge'&&(q.t-=raw)<0){H.queue=[];return null}
  if(q.wait>0||!(state==='free'||state==='slash'&&H.now))return null;const name=F.hero.blow(q.hand);if(!name)return null;H.queue=[];this.strike(q.hand,name);return null}
 strike(hand,name){const F=this.F,H=this.H,A=this.A,p=F.pos,D=F.hero.data.clips[name],T=D.timing,U=this.rule.blows,over=!/sweep|swing/.test(name),kind=hand==='both'?'both':over?hand==='r'?'slam':'smash':hand==='r'?'sweep':'swing',M=U[kind],dir=/sweep/.test(name)?1:-1;
  const s={id:++H.count,no:0,hand:hand==='l'?'l':'r',weapon:hand==='l'?NEEDS.l:NEEDS.r,clip:name,how:'giant',giant:kind,two:false,rate:1,dir,step:.3,wind:T.free/.6,hit:T.hit,cut:T.cut,dodge:T.dodge,move:T.home,flow:T.chain,again:T.chain,end:T.end,far:0,weight:2,sound:'thorn',events:[],done:0,struck:new Set()};
  this.free=T.free;this.turns();F.lunge=0;F.state='slash';F.st=0;F.did=F.whoosh=false;F.sw=H.now=s;F.lastClip=name;
  this.blows=(hand==='both'?['r','l']:[s.hand]).map(h=>({h,q:Object.assign(Object.create(H),{last:null,now:{...s,hand:h,weapon:NEEDS[h],hit:T.hit-(over?M.before:.05),cut:T.cut+(over?.02:.03),damage:this.rule.damage[h].map(v=>v*M.by),weight:M.weight,stop:M.stop,thick:M.thick,burn:h==='l'?this.rule.burn:null,sound:h==='l'?'torch':'thorn',struck:new Set()}}),met:new Set()}));this.ground=D.impact?.on==='ground'?D.impact.t:9;this.kind=M;
  F.him.adjustSwing?.(s);if(s.rate!==1){F.hero.act.speed=s.rate;this.free/=s.rate;this.ground/=s.rate;for(const {q} of this.blows){q.now.hit/=s.rate;q.now.cut/=s.rate}}
  F.note('swing',{hand:s.hand,weapon:hand==='both'?'both':s.weapon,clip:name,how:'giant'});A.tell('swing',s)}

 // where the blow goes: to the cursor, and as long as he still lifts it he goes with that. It leans onto whoever is close to that way, a head before her body, as his ordinary strokes do (weapons-fight.js: begin)
 turns(){const F=this.F,p=F.pos,a=F.input.seen||F.auto?Math.atan2(F.aim.x-p.x,F.aim.z-p.z):F.face,off=x=>Math.atan2(Math.sin(x),Math.cos(x));let to=a,best=this.rule.lean;for(const g of this.A.targets()){const d=Math.hypot(g.x-p.x,g.z-p.z);if(d-g.r>7.4)continue;const w=off(Math.atan2(g.x-p.x,g.z-p.z)-a),k=Math.abs(w)+(g.id==='body'?.2:0);if(k<best){best=k;to=a+w}}F.turn=to}

 /* ---- what they meet ---- */
 meets(dt){const F=this.F,A=this.A,H=this.H,n=H.now;if(!this.on||!n||F.state!=='slash'){this.old=null;return}const st=F.st;if(st<this.free)this.turns();const far=8.5,p=F.pos;let T=null;
  for(const B of this.blows){const w=this.wear?.reach(B.h);if(!w)continue;const f=this.wear.fist?.(B.h)||w.a,/* the arm strikes as well: who stands inside of the fist is not spared */path=[{base:[p.x+(f.x-p.x)*.3,p.y+1.3+(f.y-p.y-1.3)*.3,p.z+(f.z-p.z)*.3],tip:w.b.toArray()}],m=B.q.now;
   if(st>m.hit-.2&&st<m.cut+.2){T||=[...A.marks,...(F.him.whole?.()||F.him.targets())].filter(g=>Math.hypot(g.x-p.x,g.z-p.z)<far+g.r)}
   /* one strike meets each of them once, whatever part of it comes first */for(const b of B.q.swept(st,path,T||[],F.face)){const g=(T||[]).find(g=>g.id===b.target),id=g.of||g.id;if(B.met.has(id))continue;B.met.add(id);this.lands(b,g,id)}
   if(!(F.stop>0)&&n.giant&&st>m.hit-.16&&st<m.cut+.06&&B.h==='r'&&!A.kit.mute)A.add(w.a.toArray(),w.b.toArray(),.30,F.clock-A.held)}
  if(st>=this.ground){this.ground=9;for(const B of this.blows){const w=this.wear?.reach(B.h);if(!w)continue;this.earth(w.a,w.b,B.h);this.bursts(B,w)}}}
 // and the ground it throws up strikes whoever stands close beside it, less hard than the weapon itself
 bursts(B,w){const F=this.F,U=this.rule.earth,X=w.b.x-w.a.x,Z=w.b.z-w.a.z,L=X*X+Z*Z||1,m={...B.q.now,damage:B.q.now.damage.map(v=>v*U.by),burn:null},best=new Map();for(const g of[...this.A.marks,...(F.him.whole?.()||F.him.targets())]){const id=g.of||g.id,k=cl(((g.x-w.a.x)*X+(g.z-w.a.z)*Z)/L),d=Math.hypot(g.x-w.a.x-X*k,g.z-w.a.z-Z*k)-g.r;if(d>U.wide||g.y>F.pos.y+U.high||B.met.has(id)||best.get(id)?.d<=d)continue;best.set(id,{g,d,p:[w.a.x+X*k,F.pos.y+.4,w.a.z+Z*k]})}for(const [id,{g,p}] of best){B.met.add(id);this.lands(B.q.blow(m,g,p,g.r,F.face),g,id)}}
 lands(b,g,id){const F=this.F,A=this.A,k=this.kind;b.target=id;this.met=Object.create(g,{id:{value:id}});A.land(b);this.met=null;if(k.reels&&!g.dull)F.him.reels?.(id,k.reels);F.fx.cam.shake=Math.max(F.fx.cam.shake,k.shake)}
 // it comes down on the ground: earth and stones along all of it, most of them at its point
 earth(a,b,h){const F=this.F,g=F.fx.g,far=new Vector3().subVectors(b,a),u=far.clone().setY(0).normalize(),side=[u.z,-u.x];let hit=0;for(let i=0;i<=8;i++){const k=.25+.75*i/8,x=a.x+far.x*k,z=a.z+far.z*k,y=F.arena.y(x,z)??F.world.ground?.(x,z);if(y===null||y===undefined||a.y+far.y*k-y>.9)continue;hit++;F.world.trail?.press(x,z,.28,.9);
   for(let j=0;j<3;j++){const s=j%2?1:-1,v=.8+R()*2;g.puff(x+pn()*.2,y+.08,z+pn()*.2,side[0]*s*v,.35+R()*.9,side[1]*s*v,.7+R()*.7,.16+R()*.22,.32)}
   for(let j=0;j<9;j++){const s=R()<.5?1:-1,v=.8+R()*3.2;g.bit(x+pn()*.2,y+.05,z+pn()*.2,side[0]*s*v+u.x*k*1.5,1.4+R()*4.2,side[1]*s*v+u.z*k*1.5,.6+R()*.8,.009+R()*.018,2,1);g.bit(x+pn()*.2,y+.04,z+pn()*.2,side[0]*s*v,1+R()*3,side[1]*s*v,.5+R()*.6,.004+R()*.005,0,1.2)}}
  if(!hit)return;F.fx.jolt(0,-1,16);F.fx.cam.shake=Math.max(F.fx.cam.shake,.85);F.stop=Math.max(F.stop,.05);F.snd.play('thornbury',{g:h==='l'?.8:1.25,r:.7,w:.06})}
 // dust and splinters of bone, while it comes and while it falls off him
 dust(k){const F=this.F,p=F.pos,g=F.fx.g;for(let i=0;i<22*k;i++){const a=R()*6.283,v=.8+R()*1.8;g.puff(p.x+Math.sin(a)*.3,p.y+.08,p.z+Math.cos(a)*.3,Math.sin(a)*v,.2+R()*.6,Math.cos(a)*v,.6+R()*.6,.12+R()*.16,.28)}F.fx.cam.shake=Math.max(F.fx.cam.shake,.45*k)}
 crumbs(dt){const F=this.F,g=F.fx.g,B=F.hero.b;if(!(this.grow>.02&&this.grow<.98))return;this.due=(this.due||0)+dt*90;for(;this.due>1;this.due--){const s=R()<.5?'Right':'Left',a=B[s+'Arm'],e=this.wear?.fist?.(s[0].toLowerCase());if(!a)continue;const m=a.matrixWorld.elements,k=R(),q=e?[m[12]+(e.x-m[12])*k,m[13]+(e.y-m[13])*k,m[14]+(e.z-m[14])*k]:[m[12],m[13],m[14]];g.bit(q[0]+pn()*.1,q[1]+pn()*.1,q[2]+pn()*.1,pn()*.8,.2+R()*.8,pn()*.8,.7+R()*.5,.006+R()*.012,2,1);if(R()<.25)g.puff(q[0],q[1],q[2],pn()*.4,-.1,pn()*.4,.6+R()*.4,.07+R()*.09,.16)}}
}
