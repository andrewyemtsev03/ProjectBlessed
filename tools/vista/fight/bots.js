// Players made of a few lines each. A bot sees what the player sees and answers with the same two things: where to walk, and a queued click or roll.
window.BOTS=(()=>{const to=(F,x,z)=>{const p=F.pos,A=F.arena;const q=A.line(p.x,p.z,x,z)?[x,z]:A.path(p.x,p.z,x,z)||[x,z];const dx=q[0]-p.x,dz=q[1]-p.z,l=Math.hypot(dx,dz)||1;return[dx/l,dz/l]};
 const hit=F=>{F.aim.set(F.f.x,F.pos.y,F.f.z);if(!F.input.act)F.input.queue('slash')},free=(F,x,z)=>F.arena.g[F.arena.id(x,z)];
 // goes up to him, waits for the toll, rolls through the ring, strikes while he reels
 const fighter=(o={})=>F=>{const f=F.f,p=F.pos,d=Math.hypot(f.x-p.x,f.z-p.z);if(F.fallen||F.over)return[0,0];const patient=o.patient&&f.hp<180&&!F.log.some((l,i)=>l.k==='toll'&&l.i===2&&i>F.log.findLastIndex(q=>q.k==='reset'));const w=F.waves.find(w=>!w.done),ux=(p.x-f.x)/d,uz=(p.z-f.z)/d;
  if(w){const gap=Math.hypot(p.x-w.x,p.z-w.z)-w.r;if(o.roll!==false&&gap<1.05&&gap>.1&&F.state!=='dodge'&&F.cd<=0){F.input.queue('dodge');F.rolls=(F.rolls||0)+1;return[-ux,-uz]}}
  if(f.state==='wind'){// steps back a little, on stone, so that the roll through leads to him
   if(d<2.2&&free(F,p.x+ux*.6,p.z+uz*.6))return[ux,uz];return[0,0]}
  if(patient&&!w)return d>2.6?to(F,f.x,f.z):[0,0];/* lets him begin the triple toll before the last blows */
  if(['dizzy','stagger'].includes(f.state)&&!w){if(d>1.7)return to(F,f.x,f.z);hit(F);return[0,0]}
  if(f.state==='chase'&&d<2.1){hit(F);return[0,0]}return d>2.4||f.state==='sleep'?to(F,f.x,f.z):[0,0]};
 /* ---- against the Broken Wheel ---- */
 // waits for the rush and rolls through him at the last moment
 const dodge=(F,o={})=>{const f=F.f,p=F.pos,dx=p.x-f.cx,dz=p.z-f.cz,s=Math.sin(f.face),c=Math.cos(f.face),on=dx*s+dz*c,side=dx*c-dz*s;F.ready=F.ready??0;if(['charge','hunt'].includes(f.state)&&F.cd<=0&&F.state==='free'&&on>0&&on<(f.state==='charge'?(o.early??3.0):1.7)&&Math.abs(side)<.9&&f.sp>3){F.input.queue('dodge');F.rolls=(F.rolls||0)+1;const e=side<0?-1:1;for(const a of o.aside?[1.57,.9,2.2,-1.57]:[2.75,2.4,3.14,2.0]){const x=s*Math.cos(a)+c*e*Math.sin(a),z=c*Math.cos(a)-s*e*Math.sin(a);if(free(F,p.x+x*2,p.z+z*2)&&free(F,p.x+x,p.z+z))return[x,z]}return[-s,-c]}return null};
 // the whole fight as it is meant: roll through, then strike him while he lies
 const breaker=(o={})=>F=>{const f=F.f,p=F.pos;if(F.fallen||F.over)return[0,0];const d=Math.hypot(f.x-p.x,f.z-p.z),r=dodge(F,o);if(r)return r;if(f.state==='down'||f.state==='fall'&&F.foe.fell||f.state==='rise'&&f.st<.7){if(d>f.r+1.5)return to(F,f.x,f.z);hit(F);return[0,0]}if(f.state==='sleep')return to(F,f.x,f.z);if(['wind','charge'].includes(f.state))return[0,0];
  /* keeps to the middle of the open ground, off the brink */const home=[[-4.6,-2.6],[1.0,.6],[6.6,3.6]].sort((a,b)=>Math.hypot(a[0]-p.x,a[1]-p.z)-Math.hypot(b[0]-p.x,b[1]-p.z))[0];return Math.hypot(home[0]-p.x,home[1]-p.z)>.6?to(F,...home):[0,0]};
 /* ---- against the Scythecrow ---- */
 // steps in under his hat when he drills, strikes from there and while he is stuck; when the hat drops he goes away from the falling straw and then in again
 const reaper=(o={})=>F=>{const f=F.f,p=F.pos;if(F.fallen||F.over)return[0,0];const d=Math.hypot(f.x-p.x,f.z-p.z),ux=(p.x-f.x)/(d||1),uz=(p.z-f.z)/(d||1);if(f.state==='sleep')return to(F,f.x,f.z);
  if(f.state==='leap'){const g=f.goal,e=Math.hypot(p.x-g[0],p.z-g[1])||1;return e<1.3?[(p.x-g[0])/e,(p.z-g[1])/e]:[0,0]}
  if(f.state==='drill'||f.state==='spin'){if(d>1.12){if(f.state==='spin'&&d>1.36&&d<3.1&&F.cd<=0&&F.state!=='dodge')F.input.queue('dodge');return to(F,f.x,f.z)}if(o.greedy!==false)hit(F);return[0,0]}
  if(f.state==='stuck'||f.state==='stand'||f.state==='hop'){if(d>1.6)return to(F,f.x,f.z);if(o.greedy!==false||f.state==='stuck')hit(F);return[0,0]}return d>2?to(F,f.x,f.z):[0,0]};
 // waits outside and rolls out past the band when he begins to turn
 const outer=(o={})=>F=>{const f=F.f,p=F.pos;if(F.fallen||F.over)return[0,0];const d=Math.hypot(f.x-p.x,f.z-p.z)||1,ux=(p.x-f.x)/d,uz=(p.z-f.z)/d;if(f.state==='drill'&&d<3.1&&f.len-f.st<(o.early??.34)&&F.cd<=0&&F.state==='free'){F.input.queue('dodge');F.rolls=(F.rolls||0)+1;for(const a of [0,.5,-.5,1,-1]){const x=ux*Math.cos(a)+uz*Math.sin(a),z=uz*Math.cos(a)-ux*Math.sin(a);if([1,2,3].every(s=>free(F,p.x+x*s,p.z+z*s)))return[x,z]}return[ux,uz]}if(f.state==='stuck'){if(d>1.6)return to(F,f.x,f.z);hit(F)}return[0,0]};
 return{to,hit,fighter,breaker,dodge,reaper,outer,
  // rolls through the rush and does nothing else
  roller:(o={})=>F=>F.fallen||F.over?[0,0]:dodge(F,o)||[0,0],
  // stands where he is, his back to the brink, and rolls aside
  baiter:(o={})=>F=>F.fallen||F.over?[0,0]:dodge(F,{early:2.6,aside:true,...o})||[0,0],
  // rings his fallen bell: goes to where it lies, waits a moment, strikes
  ringer:(wait=40)=>F=>{const b=F.bell(),p=F.pos;if(!b)return[0,0];const d=Math.hypot(b.x-p.x,b.z-p.z);F.aim.set(b.x,p.y,b.z);if(d>1.35)return to(F,b.x,b.z);if(!F.input.act&&F.state==='free'&&(F.idle=(F.idle||0)+1)>wait){F.idle=0;F.input.queue('slash')}return[0,0]},
 // up and down the bridge at a run
  runner:(way=[[4.4,2.7],[-3.6,-2.2],[-6.2,-2.6],[-3.4,-1.9],[4.4,2.7]])=>{let i=0;return F=>{const p=F.pos,w=way[i%way.length];if(Math.hypot(w[0]-p.x,w[1]-p.z)<.4)i++;return to(F,...way[i%way.length])}},
  // walks up and stands there
  idle:()=>F=>{const d=Math.hypot(F.f.x-F.pos.x,F.f.z-F.pos.z);return !F.stay&&d>3?to(F,F.f.x,F.f.z):(F.stay=true,[0,0])},
  // to the middle of the bridge, then over the side with a roll
  jumper:()=>F=>{const p=F.pos;if(F.fallen)return[0,0];if(Math.hypot(p.x,p.z)>.4&&!F.leap)return to(F,0,0);F.leap=1;F.input.queue('dodge');return[-.53,.848]},
  // leans on the side of the bridge with the walking keys alone
  leaner:()=>F=>{const p=F.pos;if(Math.hypot(p.x,p.z)>.5&&!F.leap)return to(F,0,0);F.leap=1;return[-.53,.848]}}})();
// steps the game, a frame at a time, until done() or the time is up
window.PLAY=async(secs,done=()=>false,each)=>{const n=Math.round(secs*60);let i=0;for(;i<n;i++){VISTA.frames(1,1/60);each?.(i);if(done(FIGHT))break;if(i%10===9)await new Promise(r=>setTimeout(r))}return i/60};
// the rules alone, nothing drawn: many times faster than it is played. For counting, not for looking
window.RULES=async(secs,done=()=>false,each)=>{const F=FIGHT,n=Math.round(secs*60);let i=0;for(;i<n;i++){F.step(1/60,F.clock,0,0);each?.(i);if(done(F))break;if(i%240===239)await new Promise(r=>setTimeout(r))}return i/60};
