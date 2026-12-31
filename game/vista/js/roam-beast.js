// ONE CREATURE of a roaming place: how it goes, looks, strikes, is hurt, thrown, frozen, burnt and dies. What kind it is stands in one small table (the fields are explained in ROAM.md); what it wants is its pack's affair (roam-pack.js). No three.js in here: its body is whatever the kind makes, with place, play, pace and step.
//   order   what the pack wants of it: {x,z,pace:'walk'|'run',stop,look:'hero'|angle|null} go there, or {pose:'idle'|'rest'|'feed'|'watch',look} stay
//   state   stay go | alert strike hurt fly down up | dead. In the first two it is free and does what it is ordered; the others end by themselves
import {step as slid,KNOCKBACK,GROUND} from './hit-force.js';
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},turn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),hyp=Math.hypot;
export const KIND={ // what a table that says nothing about it gets
 r:.32,h:1.6,hp:60,light:false,apart:.9,pace:{walk:1.4,run:4.8,turn:6,quick:12},
 sight:{far:11,arc:1.15,near:3},poise:.18/* a blow that takes this much of its health spoils what it was about to do */,
 lies:6,sinks:1.6,down:.45,fade:.18};
export const HERO=.42;
let count=0;
export class Beast{
 constructor(W,kind,id){this.W=W;this.K=kind;this.id=id;this.n=++count;this.x=this.y=this.z=this.face=0;this.v=0;this.size=1+(W.rnd()-.5)*2*(kind.varies??.05);this.max=this.hp=kind.hp;this.lives=true;this.stands=true;this.state='stay';this.t=0;this.cool=W.rnd()*.8;this.waited=0;this.order=null;this.b=null;this.clip='';this.saved=0;this.iced=false;this.caught=0;this.now=null;const q=this,K=kind;
  this.target={id,q,get x(){return q.x},get y(){return q.y},get z(){return q.z},r:K.r,get h(){return(q.lies?.45:1)*K.h*q.size},get hp(){return Math.max(0,q.hp)},max:K.hp,open:false,...K.light?{light:true}:{small:true},hurt:b=>q.hurt(b),burn:d=>q.burn(d),parried:s=>q.parried(s),thrown:b=>q.shaken(b)}}
 get free(){return this.lives&&!this.iced&&!(this.caught>0)&&(this.state==='stay'||this.state==='go')}
 get striking(){return this.state==='strike'}
 // on the ground, or in the air: nobody stands on him there
 get lies(){return this.state==='fly'||this.state==='down'||this.state==='dead'}
 go(s){this.state=s;this.t=0}
 // the clip for a word of the table, or the first of the others it has. Not begun again when it runs already
 act(word,o={}){const M=this.K.moves,c=M[word]??M[{rest:'idle',feed:'idle',watch:'idle',alert:'watch',up:'hurt',down:'die',fly:'hurt',run:'walk'}[word]]??M.idle;if(o.keep&&this.clip===c)return;this.clip=c;this.b?.play(c,{fade:this.K.fade,...o})}
 pose(role='idle'){this.go('stay');this.role=role;this.act(role,{from:this.W.rnd()*3,fade:0});this.b?.place(this.x,this.y,this.z,this.face);this.b?.step(0)}

 /* ---- one moment ---- */
 // the near ones every picture, the others more seldom and then all of it at once. far: metres from the hero
 tick(dt,far){this.saved+=dt;const e=this.lives&&this.free?far<21?0:far<32?.05:far<48?.16:.5:far<32?0:.1;if(this.saved<e)return false;dt=Math.min(this.saved,.5);this.saved=0;this.step(dt);return true}
 step(dt){const {W,K,b}=this,own=K.own;this.waited+=dt;this.t+=dt;this.cool=Math.max(0,this.cool-dt);if(this.iced){if(this.fly)this.flies(dt);return}if(this.caught>0){this.caught-=dt;b?.step(dt*.25);if(this.caught<=0&&this.lives)this.free_();return}
  if(!this.lives)return own?.dies?undefined:this.lain(dt);
  let vx=0,vz=0,look=null;const S=this.state,h=W.hero,dx=h.x-this.x,dz=h.z-this.z,d=hyp(dx,dz)||.01,to=Math.atan2(dx,dz),held=own?.held?.(this,dt);
  if(held){vx=held[0]/Math.max(dt,1e-4);vz=held[1]/Math.max(dt,1e-4)}
  else if(S==='alert'){if(this.t<this.wait){/* he has not taken it up yet */}else{if(!this.up_){this.up_=true;this.act('alert');W.say?.('alert',this)}look=to;if(this.t>this.wait+(this.K.alert??.45))this.free_()}}
  else if(S==='strike'){const A=this.now,H=[].concat(A.hit),i=this.hits,at=H[i]??1e9,first=H[0],lock=A.lock??.16;if(this.t<at-lock)look=to;/* he comes along with it */const w=A.over??.20,k=ss(first-w,first,this.t);if(A.step&&k>this.came){const go=Math.min(A.step*(k-this.came),Math.max(0,d-K.r-HERO*.7));vx=Math.sin(this.face)*go/dt;vz=Math.cos(this.face)*go/dt;this.came=k}
   if(!this.told&&this.t>first-.12){this.told=true;W.say?.('swipes',this)}while(this.t>=(H[this.hits]??1e9)){this.hits++;this.bites(A,to,d)}if(this.t>=A.len){const r=A.rest||[1,2];this.cool=r[0]+(r[1]-r[0])*W.rnd();this.now=null;this.free_()}}
  else if(S==='hurt'){const s=this.slide;if(s){const k=slid(this.t)-slid(this.t-dt);vx=s[0]*k/dt;vz=s[1]*k/dt;if(this.t>KNOCKBACK.step)this.slide=null}if(this.t>=this.till)this.free_()}
  else if(S==='fly')return this.flies(dt);
  else if(S==='down'){if(this.t>=K.down){this.go('up');this.act('up');this.till=K.rises??.55}}
  else if(S==='up'){if(this.t>=this.till)this.free_()}
  else [vx,vz,look]=this.obeys(dt,to);
  if(look!==null)this.face+=cl(turn(look,this.face),-K.pace.turn*dt,K.pace.turn*dt);this.v=hyp(vx,vz);this.moves(vx,vz,dt);
  b?.place(this.x,this.y,this.z,this.face);b?.step(dt);own?.step?.(this,dt)}
 free_(){this.go('stay');this.act(this.pack?.mode==='calm'?this.role||'idle':'idle',{fade:.2});this.speed=0;this.up_=false}
 // where it goes to do as it was told: always the way it looks, round what stands there
 obeys(dt,to){const o=this.order,{W,K}=this,P=K.pace;let want=0,look=null;if(o&&o.x!==undefined){const ex=o.x-this.x,ez=o.z-this.z,e=hyp(ex,ez);if(e>o.stop+(this.state==='go'?0:.25)){const run=o.pace==='run',full=(run?P.run:P.walk)*this.size;want=full*cl(e/(run?1.1:.6),.4,1);if((this.asks=(this.asks||0)-dt)<=0){const w=W.line(this.x,this.z,o.x,o.z)?null:W.path(this.x,this.z,o.x,o.z);if(w!==undefined){this.way=w;this.asks=.35+W.rnd()*.25}}const w=this.way,a=w?Math.atan2(w[0]-this.x,w[1]-this.z):Math.atan2(ex,ez);look=a;want*=Math.max(.12,Math.cos(turn(a,this.face)))}else if(o.look==='hero')look=to;else if(o.look!==null&&o.look!==undefined)look=o.look}
  else if(o)look=o.look??null;
  this.speed=(this.speed||0)+cl(want-(this.speed||0),-P.quick*dt,P.quick*dt);const s=this.speed,goes=s>.12;if(goes){this.state='go';const run=s>(P.walk+P.run)/2&&!!K.moves.run;this.act(run?'run':'walk',{keep:true});this.b?.pace?.(cl(s/((run?K.stride?.run:K.stride?.walk)??s)/this.size,.4,3));if((this.foot=(this.foot||0)+s*dt)>(K.steps??1.1)){this.foot=0;W.say?.('steps',this,{run})}}
  else{const pose=o?.pose??(this.pack?.mode==='calm'?this.role:o?.look==='hero'?'ready':'idle'),w=K.moves[pose]?pose:'idle';if(this.state!=='stay'){this.state='stay';this.b?.pace?.(1)}this.act(w,{keep:true,from:W.rnd()})}
  return[Math.sin(this.face)*s,Math.cos(this.face)*s,look]}
 // the others and the hero stand in the way, and the ground ends somewhere
 moves(vx,vz,dt){const {W,K}=this;for(const o of W.near(this)){const x=this.x-o.x,z=this.z-o.z,l=hyp(x,z),m=(K.apart+o.K.apart)/2;if(l<m&&l>1e-3&&!o.lies){const k=(m-l)*7+(l<m*.62?(m*.62-l)*.7/Math.max(dt,.008):0);/* nobody goes through another */vx+=x/l*k;vz+=z/l*k}}
  const n=Math.max(1,Math.ceil(hyp(vx,vz)*dt/.3)),at={x:this.x,z:this.z};for(let i=0;i<n;i++){const w={x:at.x,z:at.z};at.x+=vx*dt/n;at.z+=vz*dt/n;W.keep(at,K.r+.06,w);const y=W.y(at.x,at.z);if(y===null||Math.abs(y-this.y)>.6){at.x=w.x;at.z=w.z;break}}this.x=at.x;this.z=at.z;const y=W.y(this.x,this.z)??this.y;this.y+=(y-this.y)*(1-Math.exp(-dt*14))}
 // he walks into it: it gives way, a heavy one less than he does
 pushed(dt){const {W,K}=this,h=W.hero;if(h.held||this.lies||!this.lives||this.state==='strike'&&this.K.heavy)return;const x=this.x-h.x,z=this.z-h.z,l=hyp(x,z)||.01,o=HERO+K.r*.8-l;if(o<=0||Math.abs(this.y-h.y)>1.2)return;const roll=h.rolls;if(this.iced||K.heavy){if(!roll)W.shove(-x/l*Math.min(o,dt*5),-z/l*Math.min(o,dt*5));return}const k=Math.min(1,dt*(roll?6:14)),w={x:this.x,z:this.z},at={x:this.x+x/l*o*k,z:this.z+z/l*o*k};W.keep(at,K.r,w);this.x=at.x;this.z=at.z;if(h.free)W.shove(-x/l*o*k*.15,-z/l*o*k*.15)}

 /* ---- its blow ---- */
 // which of its attacks fits where he stands now
 pick(){const h=this.W.hero,dx=h.x-this.x,dz=h.z-this.z,d=hyp(dx,dz),off=Math.abs(turn(Math.atan2(dx,dz),this.face));if(Math.abs(h.y-this.y)>.9)return null;const L=this.K.attacks.filter(A=>d<=(A.from??A.reach)&&d>=(A.near??0)&&off<(A.aim??.6));return L.length?L[L.length*this.W.rnd()|0]:null}
 strikes(A){this.now=A;this.hits=0;this.came=0;this.told=false;this.speed=0;this.go('strike');this.clip='';this.b?.play(A.clip,{fade:A.fade??.14,speed:A.speed??1});this.b?.pace?.(A.speed??1);this.W.say?.('draws',this,{attack:A})}
 bites(A,to,d){const {W}=this,h=W.hero;if(h.down||d>A.reach+HERO*.5||Math.abs(h.y-this.y)>1||Math.abs(turn(to,this.face))>(A.arc??.75))return;if(h.safe){W.note?.('through',{id:this.id});return}if(W.wound(Math.sin(to),Math.cos(to),{big:A.big??.4,dmg:A.dmg,from:this.id,again:false,as:A.as},A))W.say?.('wounds',this)}
 stops(){this.now=null}
 parried(){if(!this.lives)return;this.stops();this.cool=1.6;this.staggers(.5)}

 /* ---- the others hear it ---- */
 alerted(wait,first){if(!this.lives||this.iced)return;if(['fly','down','up','strike'].includes(this.state)||!this.free)return;this.wait=first?0:wait;this.up_=false;this.go('alert')}

 /* ---- it is hurt ---- */
 // b: a blow of the weapons, measured (hit-force.js: b.push)
 hurt(b){if(!this.lives)return;const own=this.K.own;this.pack?.struck(this);if(own?.hurt)return own.hurt(this,b);const P=b.push,by=b.dmg;this.hp-=by;const dies=this.hp<=0;this.W.note?.('struck',{id:this.id,dmg:by,hp:Math.max(0,this.hp),share:+(P?.share??0).toFixed(2),metres:+(P?.metres??0).toFixed(1),dies});this.W.say?.('struck',this,{b,dies,p:b.p});if(dies)return this.dies(b);if(this.iced||this.caught>0)return;if(P?.kind==='thrown')return this.throws(P);if(P?.metres>0||by/this.K.hp>=this.K.poise){this.stops();this.staggers(.42,P?.metres>0?[P.way[0]*P.metres,P.way[1]*P.metres]:null)}}
 staggers(sec,slide=null){this.go('hurt');this.slide=slide;this.till=Math.max(sec,this.K.reels??0);this.act('hurt',{fade:.05});this.cool=Math.max(this.cool,.6)}
 burn(d){if(!this.lives)return;if(this.K.own?.burn){this.pack?.struck(this);return this.K.own.burn(this,d)}this.pack?.struck(this);this.hp-=d;if(this.hp<=0)this.dies({way:[0,0],burnt:true})}
 // the ground is stamped away under it (relic-stomp.js). Its harm comes by itself, as a blow
 shaken({k=1}={}){if(this.free||this.state==='strike'){this.stops();this.staggers(.3+.6*k)}}
 // off its feet, as far as the blow was worth; on the way it knocks down whom it meets
 throws(P){this.stops();this.go('fly');this.act('fly',{fade:.05});this.fly={v:[...P.v],up:GROUND.mid-GROUND.lies/* the middle of it falls so far: hit-force.js reckons with that */,t:0,on:false,met:new Set([this.id]),from:[this.x,this.z]};this.face=Math.atan2(-P.way[0],-P.way[1]);this.b?.place(this.x,this.y,this.z,this.face)}
 flies(dt){const {W,K}=this,f=this.fly,n=Math.max(1,Math.ceil(hyp(...f.v)*dt/.25)),h=dt/n,slow=v=>{const l=hyp(f.v[0],f.v[2]),k=l>0?Math.max(0,l-v)/l:0;f.v[0]*=k;f.v[2]*=k};f.t+=dt;for(let i=0;i<n;i++){const w={x:this.x,z:this.z},at={x:w.x+f.v[0]*h,z:w.z+f.v[2]*h};if(!f.on)f.v[1]-=GROUND.g*h;f.up=Math.max(0,f.up+f.v[1]*h);const y=W.y(at.x,at.z);if(y===null||y>this.y+f.up+.6||!W.on(at.x,at.z,.1)&&f.up<1.6){/* a wall, or where the ground ends: there it drops */f.v[0]*=-.2;f.v[2]*=-.2;W.say?.('wall',this,{v:hyp(f.v[0],f.v[2])})}else{this.x=at.x;this.z=at.z;f.up=Math.max(0,f.up+this.y-y);this.y=y}
   if(f.up<=0&&f.v[1]<=0){if(!f.on){f.on=true;W.say?.('lands',this,{v:-f.v[1]});if(this.lives)this.act('down',{fade:.08});slow(-GROUND.drag*(1+GROUND.bounce)*f.v[1])}f.v[1]=0;slow(GROUND.drag*GROUND.g*h)}
   if(!f.on||hyp(f.v[0],f.v[2])>3)for(const o of W.near(this))if(!f.met.has(o.id)&&o.lives&&!o.lies&&!o.iced&&hyp(o.x-this.x,o.z-this.z)<K.r+o.K.r+.15&&f.up<1.1){f.met.add(o.id);const l=hyp(f.v[0],f.v[2])||1;o.pack?.struck(o);if(o.K.own?.bowled)o.K.own.bowled(o,[f.v[0]/l,f.v[2]/l],this);else{o.stops();o.staggers(.6,[f.v[0]/l*1.1,f.v[2]/l*1.1])}W.note?.('bowled',{id:o.id,by:this.id})}}
  this.b?.place(this.x,this.y+Math.max(0,f.up-(GROUND.mid-GROUND.lies)*cl(1-f.t/.22)),this.z,this.face);this.b?.step(this.iced?0:dt);if(f.on&&hyp(f.v[0],f.v[2])<.5){this.went=hyp(this.x-f.from[0],this.z-f.from[1]);this.fly=null;if(this.lives)this.go('down');else{this.go('dead')}}}
 // it dies: thrown by the last blow, or where it stands
 dies(b){const {W}=this;this.hp=0;this.lives=this.stands=false;this.iced=false;this.caught=0;this.stops();W.note?.('kill',{id:this.id,burnt:!!b.burnt});W.say?.('dies',this,{b});W.killed?.(this);if(this.K.own?.dies)return this.K.own.dies(this,b);if(b.push?.v&&b.push.metres>.5&&!b.burnt)this.throws(b.push);else this.go('dead');this.act('die',{fade:.08})}
 lain(dt){if(this.state==='fly')return this.flies(dt);const K=this.K,t=this.t-K.lies;if(t>0){/* the ground takes it */const k=cl(t/K.sinks);this.b?.place(this.x,this.y-k*k*K.h*.9,this.z,this.face);if(k>=1){this.done=true;this.b?.hide?.();return}}else this.b?.place(this.x,this.y,this.z,this.face);if(this.t<3||t>0)this.b?.step(dt)}
 // whole again, only ever at home (roam-pack.js: calm)
 mends(){this.hp=this.max;this.K.own?.mends?.(this)}

 /* ---- frozen, held (fight-foe.js) ---- */
 ices(){this.iced=true;this.v=this.speed=0;if(this.fly)this.fly.v=[0,Math.min(0,this.fly.v[1]),0];this.K.own?.ices?.(this)}
 melts(){this.iced=false}
 thaws(){this.iced=false;if(this.fly)return;if(this.lives){this.stops();this.cool=Math.max(this.cool,.7);if(!['down','up'].includes(this.state))this.free_()}}
 // the Hanged Man's Hand: as long as the fingers are shut it is said again every moment
 seized(){if(!this.lives||this.state==='fly')return false;if(!(this.caught>0)){this.stops();this.act('hurt',{fade:.1})}this.caught=.12;return .6}
 reels(k){if(this.free||this.striking)this.staggers(Math.min(1.4,k||.6))}
}
