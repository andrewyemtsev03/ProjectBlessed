// Weapons in two hands: the rules. Plain numbers in, plain numbers out: nothing here knows three.js, a renderer, a page or an enemy. What each weapon is stands in weapons.json.
// Left button is the left hand's next strike, right button the right hand's. From `flow` on the OTHER hand may strike, only from `again` on the same one: going from hand to hand is quicker by itself, there is nothing to memorise.
// A click made early is kept for a moment (rhythm.keep, or a slow weapon's own keep; with waits as long as the stroke lasts that is in its way), up to two of them if they are for different hands: tapped left-right-left, all three come. Clicking one hand faster than it can strike gains nothing.
//   const kit=arsenal(json,hero.data.clips)          weapons with their moves, every number filled in
//   const h=new TwoHands(kit)
//   h.press('l'), h.release('l')                     the buttons. press gives back false if there is nothing in that hand
//   h.step(dt,raw,state,st)                          once a moment, before the hero moves. state: 'free', 'slash' (a strike), 'dodge', 'hurt', 'pick' (he takes something up: clicks wait) or anything else (he can do nothing); st: seconds in it. Gives back a strike to begin now, or null
//   h.swept(st,path,targets,face)                    after he has been posed: where the blade went, [{base:[x,y,z],tip:[x,y,z]},...], the last one is now. Gives back the blows that landed. targets: upright cylinders {id,x,y,z,r,h,open}
//   h.reached(at,targets,face)                    at the moment `hit`: whoever stands within the weapon's reach is met though the blade passed just short of him, as REACH and ARC of fight.js have it. One only, and only if the blade met nobody
//   h.put(id,at) h.near(p) h.take(hand,p) h.lay(hand,at)    things that lie in the world, {x,y,z,yaw}. A weapon for both hands takes both, whichever asked for it, and each button is one of its two sets of strikes; it leaves both when it is laid down or either hand takes something else
// Both buttons pressed TOGETHER are one move, and what it is depends on the pair he holds (pairs in weapons.json; a pair without an entry has "any"). A single click never waits to see whether the other one comes: its strike begins at once, and if the other button follows within rhythm.together seconds, before the strike has met anybody or got past rhythm.turn, the pair's move takes its place (how:'both').
//   h.pair()                                         the move of what he holds now, {key,name,kind,stages}, or null
//   a pair's move is one or more stages, each a strike like any other, given out by step() one after the other. h.now.pair is its key, h.now.stage which one
//   h.due(st)                                        what a stage does besides its blade (events), each once when its time has come: {do:'cone',reach,arc,damage,..}. reaches(e,at,face,targets) says whom that meets, h.blast(e,at,face,target) what it does to him
//   h.turns(way,st,face)                             somebody's blow comes along way [x,z] (from him to the hero): is it caught? Gives back the guard ({lets,riposte}) or null, and opens the riposte
//   h.time=()=>seconds                               the clock the two presses are measured by (a page: of its events). Without it: the time step() was given
// A strike has the fields of RULE.SWING in fight.js (dir step wind hit cut dodge move again end far), so it can stand where one of those stood (F.sw).
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),other=h=>h==='l'?'r':'l',mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
export const HANDS=['l','r'];
const SECONDS=['step','wind','hit','cut','dodge','move','flow','again','end'];
// one move: what weapons.json says, and for the rest what the hero knows about the clip
export function move(m,w,clip,last,grace=0){const d=clip||{},t=d.timing||{},rate=m.rate||1,/* the clip begun in its middle: everything comes that much sooner */from=m.from||0,hit=t.hit??d.events?.find(e=>e.name==='strike_hits')?.t??.2,dodge=t.dodge??hit+.06,s={step:d.lunge?.to??hit*.8,wind:t.wind??hit*.6,hit,cut:t.cut??hit+.045,dodge,move:t.move??dodge+.11,flow:d.flow_from??Math.max(dodge,hit+.09),again:d.again_from??t.chain??dodge+.17,end:t.end??d.seconds??.6};
 for(const k of SECONDS)s[k]=m[k]??Math.max(0,s[k]-from)/rate;return{...s,rate,from,clip:m.clip,known:!!clip,dir:m.dir??1,far:m.far??(last?0:s.again+.26),fade:m.fade??d.fade??(m.dir<0?.095:.07),damage:m.damage??w.damage,weight:m.weight??w.weight,stop:m.stop??w.stop,/* it sticks in the ground from the one moment to the other: nothing can follow before he has it out */buries:t.buries?(t.buries-from)/rate:0,frees:t.frees?(t.frees-from)/rate:0,burn:m.burn??w.burn??null,thick:m.thick??w.thick,glint:m.glint??w.glint??0,stand:m.stand??w.stand,steps:m.lunge??w.step,reach:m.reach??w.reach??(d.reach?d.reach+(w.grace??grace):0),arc:m.arc??w.arc??1.5}}
export function arsenal(json,clips={}){const W={};for(const [id,w] of Object.entries(json.weapons)){const moves={};for(const h in w.moves)moves[h]=w.moves[h].map((m,i,a)=>move(m,w,clips[m.clip],i===a.length-1,json.grace));W[id]={...w,id,moves}}return{raw:json.weapons,clips,grace:json.grace,pairs:json.pairs||{},relics:json.relics||{},weapons:W,rhythm:json.rhythm,crit:json.crit,pick:json.pick,ground:json.ground}}

// whom an event meets. cone: before him, reach metres, arc to either side. ring: all round, out to reach (r, if it is still growing). at {x,y,z}
export function reaches(e,at,face,targets){const out=[];for(const g of targets){const dx=g.x-at.x,dz=g.z-at.z,d=Math.hypot(dx,dz),r=e.r??e.reach;if(d-g.r>r||g.y+g.h<at.y-.6||g.y>at.y+(e.up??1.8))continue;if(e.do==='cone'&&d>g.r+.35){const o=Math.atan2(dx,dz)-face;if(Math.abs(Math.atan2(Math.sin(o),Math.cos(o)))>e.arc+Math.asin(Math.min(1,g.r/d)))continue}out.push(g)}return out}

export class TwoHands{
 constructor(kit,rnd=Math.random){this.kit=kit;this.rnd=rnd;this.things=[];this.n=0;this.l=this.hand();this.r=this.hand();this.two=null;this.queue=[];this.now=null;this.count=0;this.clock=0;this.time=null;this.answer=null;/* after a blow was caught: {left,by,weight} for the next strike */}
 hand(){return{thing:null,next:0,mem:0,down:false,held:0,at:0,/* pressed when, and was that press half of a pair's move */t:-9,joined:false}}

 /* ---- what he holds, and what lies about ---- */
 put(id,at){if(!this.kit.weapons[id])throw Error('weapons: there is no '+id);const t={uid:++this.n,id,hand:null,at:{...at}};this.things.push(t);return t}
 // what that button strikes with: a weapon of the kit, or null
 arms(h){return this.two?this.kit.weapons[this.two]:this[h].thing?this.kit.weapons[this[h].thing.id]:null}
 // the move of both hands: the pair as it is held (left+right), the other way round, or what any pair can do. Nothing with an empty hand
 pair(){const a=this.arms('l'),b=this.arms('r'),P=this.kit.pairs;if(!a||!b)return null;const key=this.two?this.two:P[a.id+'+'+b.id]?a.id+'+'+b.id:P[b.id+'+'+a.id]?b.id+'+'+a.id:'any',p=P[key];return p?.stages?{key,...p}:null}
 fits(h,id){const w=this.kit.weapons[id];return w.hands==='two'||!!w.moves[h]}
 // {l,r}: the nearest thing on the ground that each hand could take, or null
 near(p){const R=this.kit.pick,o={l:null,r:null},D={l:R.reach,r:R.reach};for(const t of this.things){if(!t.at)continue;const d=Math.hypot(t.at.x-p.x,t.at.z-p.z);if(Math.abs((t.at.y??0)-(p.y??0))>R.up)continue;for(const h of HANDS)if(d<D[h]&&this.fits(h,t.id)){D[h]=d;o[h]=t}}return o}
 // takes it up; what was in the way is laid where it lay. Gives back {took,laid:[..]} or null
 take(h,p,t=this.near(p)[h]){if(!t||!t.at||!this.fits(h,t.id))return null;const w=this.kit.weapons[t.id],at=t.at,laid=[];const down=k=>{const o=this[k].thing;if(!o)return;o.hand=null;{/* the second one lies beside the first */const k=laid.length?.38:0,a=at.yaw||0;o.at={...at,x:at.x+Math.cos(a)*k,z:at.z-Math.sin(a)*k}}for(const q of HANDS)if(this[q].thing===o)this[q].thing=null;laid.push(o)};
  if(w.hands==='two'){down('l');down('r')}else{down(h);const o=this[other(h)].thing;if(o&&this.kit.weapons[o.id].hands==='two'){o.hand=null;o.at={...at};this.l.thing=this.r.thing=null;laid.push(o)}}
  t.at=null;t.hand=h;this[h].thing=t;this.two=null;if(w.hands==='two'){this.l.thing=this.r.thing=t;this.two=t.id}this.forget();return{took:t,laid}}
 lay(h,at){const t=this[h].thing;if(!t)return null;if(this.l.thing===t)this.l.thing=null;if(this.r.thing===t)this.r.thing=null;t.hand=null;t.at={...at};this.two=null;this.forget();return t}
 forget(){this.before=null;this.answer=null;for(const h of HANDS){this[h].next=0;this[h].mem=0}/* a click made while something changes hands still counts */}

 /* ---- buttons ---- */
 press(h){const s=this[h],t=this.time?this.time():this.clock;s.down=true;s.held=0;s.at=++this.count;s.t=t;s.joined=false;if(!this.arms(h))return false;if(!this.join(h,t))this.want(h);return true}
 // was this the second of two buttons pressed together? Within the window, and the first one still down: whoever only taps quickly from hand to hand has let go of it. (Two taps as short as rhythm.tap apart are one, down or not.)
 join(h,t){const R=this.kit.rhythm,s=this[h],o=this[other(h)],gap=t-o.t;if(!(gap<=R.together)||o.joined||!(o.down||gap<=R.tap)||!this.pair())return false;s.joined=o.joined=true;
  /* the first one's strike: has it begun already? Then the move may take its place (turn), as long as it is young. If not, it never comes */const n=this.now,turn=n&&n.press===o.at?n.id:null;this.before='both';this.queue=[{hand:'both',t:this.pair().keep??(this.two&&this.arms('l').keep)??R.keep,turn}];return true}
 want(h){const keep=this.arms(h)?.keep??this.kit.rhythm.keep;/* clicked twice running: he insists on that hand, whatever else was meant is off */if(this.before===h)this.queue=this.queue.filter(q=>q.hand===h);this.before=h;const q=this.queue.find(q=>q.hand===h);if(q){q.t=keep;q.press=this[h].at}else{this.queue.push({hand:h,t:keep,press:this[h].at});if(this.queue.length>this.kit.rhythm.queue)this.queue.shift()}}
 release(h){this[h].down=false;this[h].held=0}
 // a roll asked for, a wound, a grip: what was meant before it is over
 drop(){this.queue=[];this.answer=null;this.l.mem=this.r.mem=0}
 // may that hand strike in this moment?
 may(h,state,st,turn=null){const R=this.kit.rhythm,n=this.now;if(h==='both'?!this.pair():!this.arms(h))return false;return state==='free'||state==='slash'&&!!n&&(/* a strike of one hand that has hardly begun gives way to the move of both */turn===n.id&&!n.struck.size&&st<Math.min(R.turn,n.hit-.015)||st>(n.hand===h||n.pair||h==='both'?n.again:n.flow))||state==='dodge'&&st>R.after_roll||state==='hurt'&&st>R.after_hurt}

 step(dt,raw,state,st){const R=this.kit.rhythm,was=this.was,n=this.now;this.was={state,st};this.clock+=raw;if(this.answer&&(this.answer.left-=raw)<=0)this.answer=null;/* a wound, a fall, a grip begins; a roll only makes both hands begin anew: what was clicked before it was dropped when it was asked for */if(state!=='free'&&state!=='slash'&&(was?.state!==state||st<was.st)){if(state==='dodge'||state==='pick')this.l.mem=this.r.mem=0;else this.drop()}
  if(n&&state!=='slash'){/* he walked out of it: the next strike begins anew very soon */if(state==='free'&&was?.state==='slash'&&was.st+dt<n.end-.02)for(const h of HANDS)this[h].mem=Math.min(this[h].mem,.10);this.now=null;this.last=null}
  for(const h of HANDS){const s=this[h];if(s.mem>0)s.mem-=dt;if(s.down)s.held+=raw}
  /* the next stage of a move of both hands. One that holds (a guard) goes on for as long as both buttons are down, up to hold.most */if(n?.after&&state==='slash'&&st>=n.then&&(!n.hold||!(this.l.down&&this.r.down)||st>=n.hold.most))return this.stage(n.after,n.stage+1,n.by);
  // a button held down goes on striking, at the pace of one hand. Both held: the one pressed last. Both pressed together and held: the pair's move again, but for a guard, which has to be meant each time
  const two=this.l.down&&this.r.down&&this.l.joined&&this.r.joined;if(two){if(!this.queue.length&&Math.min(this.l.held,this.r.held)>R.hold&&this.pair()&&this.pair().kind!=='guard'&&(state==='free'||state==='slash'&&n&&st>n.again))this.queue.push({hand:'both',t:R.keep,turn:null})}
  else if(!this.queue.length){const h=HANDS.filter(h=>this[h].down&&this[h].held>R.hold&&this.arms(h)).sort((a,b)=>this[b].at-this[a].at)[0];if(h&&(state==='free'||state==='slash'&&this.now&&st>this.now.again))this.want(h)}
  /* while he rolls or takes something up, a click waits for him to be done */if(state!=='dodge'&&state!=='pick')for(const q of this.queue)if(state!=='slash'||!(q.hand==='both'?this.arms('l'):this.arms(q.hand))?.waits)q.t-=dt;this.queue=this.queue.filter(q=>q.t>=0);
  // in the order they were clicked. Whoever hammers both buttons blindly gets the slow repeats along with the quick changes; tapping left and right in turn too quickly costs nothing
  this.queue=this.queue.filter(q=>q.hand==='both'?this.pair():this.arms(q.hand));const q=this.queue[0];if(!q||!this.may(q.hand,state,st,q.turn))return null;this.queue.shift();if(q.hand==='both')return this.stage(this.pair(),0);const s=this.begin(q.hand,state);if(s)s.press=q.press;return s}
 // one stage of a pair's move, as a strike. with: whose blade, a weapon's name or a hand (of a weapon for both hands: the button whose set it is taken from); use: which of that weapon's own moves it is made of, its clip and its times; everything written beside them wins. clip can be one name or one for each hand, {l,r}
 stage(P,i,by=1){const p=P.stages[i],set=p.with==='l'||p.with==='r'?p.with:HANDS.find(h=>this.arms(h)?.id===p.with)||'l',w=this.arms(set),h=this.two?'r':set,last=i===P.stages.length-1,own=p.use===undefined?{dir:h==='l'?-1:1}:{...this.kit.raw[w.id].moves[set][p.use]};/* played at another speed, his own seconds no longer hold: those of the clip do */if(p.rate||p.from||p.clip)for(const k of SECONDS)delete own[k];
  const said={...p,clip:(typeof p.clip==='object'?p.clip[h]:p.clip)??own.clip};if(p.blade===false)Object.assign(said,{hit:99,cut:0});const m=move({...own,...said},w,this.kit.clips[said.clip],true,this.kit.grace);
  if(!last){/* until the next one begins nothing else can: neither a click nor a step. A roll can, if the stage says when */const T=typeof p.then==='string'?m[p.then]+(p.then==='cut'?.035:0):p.then;Object.assign(m,{then:T,after:P,hold:p.hold||null,flow:99,again:99,move:99,end:99});if(p.hold)m.frees=99}
  if(by!==1){m.damage=m.damage.map(v=>v*by)}this.l.next=this.r.next=0;this.l.mem=this.r.mem=0;this.last=null;this.answer=null;
  return this.now={...m,id:++this.count,no:i,hand:h,weapon:w.id,sound:p.sound??w.sound,two:!!this.two,how:i?'stage':'both',pair:P.key,kind:P.kind,name:P.name,stage:i,guard:p.guard||null,still:p.still,events:p.events||[],done:0,by,struck:new Set()}}
 // what a stage does besides its blade, when its time has come
 due(st){const n=this.now,out=[];if(!n?.events)return out;while(n.done<n.events.length&&n.events[n.done].t<=st)out.push(n.events[n.done++]);return out}
 // a blow comes along way: does what he holds turn it? If so the enemy stands open, and what comes next is the answer: either hand at once, or the move's own next stage
 turns(way,st,face){const n=this.now,g=n?.guard;if(!g||st<g.from||g.to!==undefined&&st>=g.to)return null;const o=Math.atan2(-way[0],-way[1])-face;if(Math.abs(Math.atan2(Math.sin(o),Math.cos(o)))>g.arc)return null;const a=g.riposte;n.caught=(n.caught||0)+1;if(n.after){n.then=st+.03;n.hold=null;n.by=a.by}else{n.flow=n.again=n.move=st;n.dodge=Math.min(n.dodge,st);this.answer={left:a.for,by:a.by,weight:a.weight}}return g}
 // an event of n (or of anything else that strikes without a blade) on one of those it reaches: a blow like any other, driving him away from at
 blast(e,at,face,g,n=this.now){const s={...n,damage:e.damage||[1,1],weight:e.weight??1,stop:e.stop??0,burn:e.burn??null,by:1,struck:new Set([g.id])},dx=g.x-at.x,dz=g.z-at.z,d=Math.hypot(dx,dz)||1,b=this.blow(s,g,[g.x-dx/d*g.r,Math.min(g.y+g.h*.7,at.y+(e.high??1.1)),g.z-dz/d*g.r],g.r,face);b.way=d<.05?[Math.sin(face),Math.cos(face)]:[dx/d*1.1,dz/d*1.1];b.event=e;return b}
 begin(h,state='free'){const w=this.arms(h);if(!w)return null;const s=this[h],o=this[other(h)],A=this.answer,set=w.moves[h],i=s.mem>0?s.next%set.length:0,m=set[i],R=this.kit.rhythm,p=this.now,how=A?'riposte':state!=='slash'||!p?'fresh':p.pair?'again':p.hand===h?'again':'flow';s.next=i+1;s.mem=m.far;/* the other hand remembers where it was for as long as this one is busy */if(o.mem>0)o.mem=Math.max(o.mem,m.again+R.rest);
  this.last=null;this.answer=null;return this.now={...m,...(A?{damage:m.damage.map(v=>v*A.by)}:{}),id:++this.count,no:i,hand:h,weapon:w.id,sound:w.sound,two:!!this.two,how,/* a stroke out of the other hand's has less behind it; with both hands on one weapon there is no other hand */weight:how==='riposte'?m.weight*A.weight:m.weight*(how==='flow'&&!this.two?R.flow_weight:R.again_weight),struck:new Set()}}

 /* ---- the blade ---- */
 // up and down it is generous: somebody a ledge higher or lower is met as well, as the old rule had it (2 m)
 // it is followed between two pictures on its arc, not on the line, so that a slow computer misses nothing
 swept(st,path,targets,face=0){const n=this.now,out=[];if(!n||!path.length){this.last=null;return out}const P=[...(this.last?[this.last]:[]),...path.map((q,i)=>({...q,st:path.length===1||!this.last?st:this.last.st+(st-this.last.st)*(i+1)/path.length}))],from=n.hit,to=n.cut+.03;this.last=P[P.length-1];
  for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i];if(b.st<from||a.st>to)continue;const A=a.tip.map((v,k)=>v-a.base[k]),B=b.tip.map((v,k)=>v-b.base[k]),la=Math.hypot(...A)||1e-6,lb=Math.hypot(...B)||1e-6,co=cl((A[0]*B[0]+A[1]*B[1]+A[2]*B[2])/la/lb,-1,1),an=Math.acos(co),N=Math.min(32,Math.max(1,Math.ceil((an*lb+Math.hypot(...b.base.map((v,k)=>v-a.base[k])))/.07)));
   for(let s=1;s<=N;s++){const k=s/N,t=a.st+(b.st-a.st)*k;if(t<from||t>to)continue;const base=mix(a.base,b.base,k),sn=Math.sin(an),u=an<.01?1-k:Math.sin((1-k)*an)/sn,v=an<.01?k:Math.sin(k*an)/sn,L=la+(lb-la)*k,d=A.map((q,j)=>(q/la*u+B[j]/lb*v)*L);
    for(const g of targets){if(n.struck.has(g.id))continue;for(let e=0;e<=5;e++){const f=e/5,x=base[0]+d[0]*f,y=base[1]+d[1]*f,z=base[2]+d[2]*f,q=Math.hypot(x-g.x,z-g.z);if(q<g.r+n.thick&&y>g.y-.65&&y<g.y+g.h+.6){n.struck.add(g.id);out.push(this.blow(n,g,[x,y,z],q,face));break}}}}}
  return out}
 reached(at,targets,face=0){const n=this.now;if(!n||!n.reach||n.struck.size)return[];let best=null,near=9;for(const g of targets){const dx=g.x-at.x,dz=g.z-at.z,d=Math.hypot(dx,dz),o=Math.atan2(dx,dz)-face;if(d<n.reach+g.r&&d-g.r<near&&Math.abs(g.y-at.y)<2&&(d<.9||Math.abs(Math.atan2(Math.sin(o),Math.cos(o)))<n.arc)){near=d-g.r;best=[g,dx/(d||1),dz/(d||1)]}}
  if(!best)return[];const [g,x,z]=best;n.struck.add(g.id);return[this.blow(n,g,[g.x-x*g.r,at.y+.95,g.z-z*g.r],g.r,face)]}
 blow(n,g,p,q,face){const C=this.kit.crit,crit=this.rnd()<(g.open?C.open:C.plain),dmg=Math.max(1,Math.round((n.damage[0]+this.rnd()*(n.damage[1]-n.damage[0]))*(crit?C.by:1))),fx=Math.sin(face),fz=Math.cos(face),sx=fz*n.dir,sz=-fx*n.dir,k=q>g.r?g.r/q:1,b={target:g.id,strike:n,dmg,crit,open:!!g.open,/* where the blade meets it */p:[g.x+(p[0]-g.x)*k,p[1],g.z+(p[2]-g.z)*k],/* the way of the stroke, as fight.js reckons it */way:[sx*.8+fx*.7,sz*.8+fz*.7],weight:n.weight,stop:n.struck.size>1?n.stop*.35:n.stop,burn:n.burn};return b}
}

// Fires that go on burning on whoever was struck. each moment: what it takes from whom, {target,dmg}, in whole points
export class Burning{constructor(){this.on=new Map()}light(id,b){if(!b)return;const o=this.on.get(id);this.on.set(id,{left:b.for,each:b.each,due:o?.due||0})}clear(id){id===undefined?this.on.clear():this.on.delete(id)}
 step(dt){const out=[];for(const [id,o] of this.on){o.due+=o.each*Math.min(dt,o.left);o.left-=dt;const n=o.left<=0?Math.round(o.due):Math.floor(o.due/2)*2;if(n>0){o.due-=n;out.push({target:id,dmg:n})}if(o.left<=0)this.on.delete(id)}return out}}
