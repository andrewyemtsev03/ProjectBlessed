// Players made of a few lines each. A bot sees what the player sees and answers with the same two things: where to walk, and a queued click or roll.
// a click: pressed and let go. A button that stays down goes on striking. FIGHT.input.queue('slash') is a click as well here, not a key held for ever
window.TAP=h=>{const q=ARMS.press(h);ARMS.hands.release(h);return q};if(window.ARMS){/* two clicks are as far apart as the fight's own clock says, not the wall's: the rules run faster here */ARMS.hands.time=null;const I=FIGHT.input,q=I.queue;I.queue=a=>{q.call(I,a);if(a==='slash')ARMS.hands.release('r')}}
window.BOTS=(()=>{
 // his next stroke: with the right hand, as every test before the weapons had it, or as BOTS.way says: 'l' the left one, 'both' hand after hand, as quickly as the rhythm allows
 const stroke=F=>{const A=window.ARMS,w=BOTS.way;if(!A||!w||w==='r'){if(!F.input.act)F.input.queue('slash');return}const H=A.hands;if(H.queue.length)return;/* a slow weapon takes clicks as quick as `tap` for a phrase of three blows, and all three come: who is careful clicks once for each */const k=H.kit.weapons[H.two]?.tap;if(k){if(Math.abs(F.clock-(H.last2??-9))<k+.05)return;H.last2=F.clock}TAP(w==='l'?'l':(H.now?H.now.hand:H.last1)==='l'?H.last1='r':H.last1='l')};
 const to=(F,x,z)=>{const p=F.pos,A=F.arena;const q=A.line(p.x,p.z,x,z)?[x,z]:A.path(p.x,p.z,x,z)||[x,z];const dx=q[0]-p.x,dz=q[1]-p.z,l=Math.hypot(dx,dz)||1;return[dx/l,dz/l]};
 const hit=F=>{F.aim.set(F.f.x,F.pos.y,F.f.z);stroke(F)},free=(F,x,z)=>F.arena.g[F.arena.id(x,z)];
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
 /* ---- against the Last Door ---- */
 // knocks, goes out of whatever is laid on the floor, on foot if there is time and with a roll if there is not, and strikes the nearest of him as long as nothing is coming. He asks the rules (js/door-rules.js) what a player sees drawn: soon(x,z), the seconds until it hurts there
 const knocker=(o={})=>F=>{const f=F.f,p=F.pos,m=F.him.m;if(F.fallen||F.over)return[0,0];const S=f.state,d=Math.hypot(p.x-f.x,p.z-f.z)||1,ux=(p.x-f.x)/d,uz=(p.z-f.z)/d,t=m.soon(p.x,p.z);
  const way=l=>{let b=null;for(let i=0;i<16;i++){const a=i*Math.PI/8,x=Math.sin(a),z=Math.cos(a);if(![.4,.7,1].every(k=>free(F,p.x+x*l*k,p.z+z*l*k)))continue;const X=p.x+x*l,Z=p.z+z*l,[u,w]=m.local(X,Z),e=m.soon(X,Z),v=(e===null?3:Math.min(2,e))-(Math.abs(u)<2.4&&Math.abs(w)<1?1:0)-Math.abs(Math.hypot(X-f.x,Z-f.z)-3.4)*.08;if(!b||v>b.v)b={v,e,go:[x,z]}}return b};
  if(t!==null&&t<1){const near=t>.32&&way(Math.min(3,t*4));if(near&&near.e===null)return near.go;if(t<.3){if(F.cd<=0&&!['dodge','hurt'].includes(F.state)&&F.input.act!=='dodge'){F.input.queue('dodge');F.rolls=(F.rolls||0)+1}return way(3.1)?.go||[-ux,-uz]}return[0,0]}
  if(S==='answer'||S==='wake')return d<3.4?[ux,uz]:[0,0];
  const P=m.parts().sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-a.r-Math.hypot(b.x-p.x,b.z-p.z)+b.r)[0];if(!P)return[0,0];if(Math.hypot(P.x-p.x,P.z-p.z)-P.r>1.05)return to(F,P.x,P.z);if(o.greedy!==false){F.aim.set(P.x,p.y,P.z);stroke(F)}return[0,0]};
 /* ---- against the Bottled Hand ---- */
 // stands still while it taps, goes when the eye shuts (late: seconds after), and comes back to it when its nails are stuck. roll: rolls instead of walking
 const matador=(o={})=>F=>{const f=F.f,p=F.pos;if(F.fallen||F.over)return[0,0];const S=f.state,d=Math.hypot(f.x-p.x,f.z-p.z)||1,ux=(p.x-f.x)/d,uz=(p.z-f.z)/d,late=o.late??.05,t=S==='shut'?f.st:S==='leap'?.14+f.st:-1;
  if(t>=late){const [ax,az]=f.aimed,k=Math.hypot(p.x-ax,p.z-az);if(k>1.35)return[0,0];if(!F.way||F.wayOf!==f.aimed){F.wayOf=f.aimed;let b=null;for(let i=0;i<16;i++){const a=i/16*6.283,x=Math.sin(a),z=Math.cos(a);let q=0;while(q<8&&free(F,p.x+x*(q+1)*.25,p.z+z*(q+1)*.25))q++;const v=q-Math.abs(x*ux+z*uz)*1.5-(x*ux+z*uz>.5?3:0);if(!b||v>b.v)b={v,x,z}}F.way=[b.x,b.z]}if((o.roll||t-late<.02&&late>.2)&&F.cd<=0&&F.state==='free'){F.input.queue('dodge');F.rolls=(F.rolls||0)+1}return F.way}
  if(S==='stuck'){if(d>1.55)return to(F,f.x,f.z);if(o.greedy!==false)hit(F);return[0,0]}
  if(S==='sleep')return to(F,f.x,f.z);if(o.greedy!==false&&d<1.5&&S==='creep'){hit(F);return[0,0]}
  /* waits where there is stone on both sides */const home=[[-5.2,-2.7],[1.0,.6],[6.6,3.6]].sort((a,b)=>Math.hypot(a[0]-p.x,a[1]-p.z)-Math.hypot(b[0]-p.x,b[1]-p.z))[0];return S==='creep'&&Math.hypot(home[0]-p.x,home[1]-p.z)>.5?to(F,...home):[0,0]};
 /* ---- against the Lady ---- */
 // a way there round her pillars and round herself
 const round=(F,x,z)=>{const p=F.pos;let ux=x-p.x,uz=z-p.z;const l=Math.hypot(ux,uz);if(l<.2)return[0,0];ux/=l;uz/=l;for(const q of [...F.him.standing(),{x:F.f.x,z:F.f.z,r:1.75}]){const a=q.x-p.x,b=q.z-p.z,on=a*ux+b*uz,off=a*uz-b*ux,w=q.r+.62;if(on>0&&on<w+1.1&&on<l&&Math.abs(off)<w){const g=off>0?-1:1,m=Math.hypot(a,b)||1;const tx=b/m*g,tz=-a/m*g;const k=m<w+.1?.35:0;return[tx-a/m*k,tz-b/m*k]}}return[ux,uz]};
 // the spot in the shadow of that pillar, m metres behind it
 const behind=(F,q,m=2.2)=>{const G=F.foe.gaze.origin,x=q.x-G.x,z=q.z-G.z,l=Math.hypot(x,z)||1;return[q.x+x/l*m,q.z+z/l*m]};
 // the painted game's own test player: sees a thing .28 s after it begins, hides from her look, steps out of lanes, rings and pools, rolls through charge, turn, glance and panes, and strikes whenever nothing is coming. bait: when she aims he puts a pillar between the two of them. swings: does nothing but strike
 const pilgrim=(o={})=>{let was='',since=0;return(F,dt=1/60)=>{const f=F.f,p=F.pos,b=F.foe,M=F.him;if(F.fallen||F.over)return[0,0];const dx=p.x-f.x,dz=p.z-f.z,d=Math.hypot(dx,dz)||1,S=f.state;if(S!==was){/* one long warning, not three */if(!((was==='seat'||was==='raise')&&(S==='raise'||S==='blaze')))since=0;was=S}since+=dt;const aware=since>(o.late??.28);
  const roll=()=>{if(F.cd<=0&&F.state!=='dodge'&&F.input.act!=='dodge'){F.input.queue('dodge');F.rolls=(F.rolls||0)+1}},swing=()=>{if(d<f.r+2){hit(F);return[0,0]}return round(F,f.x,f.z)},near=(L,x=p.x,z=p.z)=>L.sort((a,b)=>Math.hypot(a[0]-x,a[1]-z)-Math.hypot(b[0]-x,b[1]-z))[0],up=()=>M.standing().filter(q=>q.up>.5);
  if(S==='sleep'||o.swings)return swing();
  const hide=()=>{const h=near(up().map(q=>behind(F,q,f.phase===3?1.7:2.2)));return h?round(F,...h):null};
  if(aware&&(S==='seat'||S==='raise'||S==='blaze'&&f.st<f.T-.05)){const h=hide();if(h)return h}
  if(S==='aim'){const s=Math.sin(b.beamYaw),c=Math.cos(b.beamYaw),q=f.st/f.T;if(o.bait!==false&&q<.62){const g=near(up().filter(q=>Math.hypot(q.x-f.x,q.z-f.z)>2.6).map(q=>{const x=q.x-f.x,z=q.z-f.z,l=Math.hypot(x,z);return[q.x+x/l*1.7,q.z+z/l*1.7]}));if(g&&Math.hypot(g[0]-p.x,g[1]-p.z)<4)return round(F,...g)}
   if(q>.45){const k=dx*c-dz*s,g=k>=0?1:-1;if(Math.abs(k)<2.4)return[c*g,-s*g]}}
  if(S==='rush'&&d<4.5&&!f.did){const s=Math.sin(b.beamYaw),c=Math.cos(b.beamYaw),k=dx*c-dz*s,g=k>=0?1:-1;if(dx*s+dz*c>-.5&&Math.abs(k)<2.4){roll();return[c*g,-s*g]}}
  if(S==='coil'&&f.st/f.T>.25&&d<(f.long?3.3:4.2)){if(f.st/f.T>.75)roll();return[dx/d,dz/d]}
  if(S==='glint'&&f.st>.3||S==='glance'){const a=Math.atan2(dx,dz),e=turn(a,b.beamYaw)*b.dir;if(S==='glance'&&e>0&&e<.55)roll();return[-Math.cos(a)*b.dir,Math.sin(a)*b.dir]}
  if(S==='waltz'&&d<5.5){if(d<3.4)roll();const g=near(up().filter(q=>q.up>.6).map(q=>{const x=q.x-f.x,z=q.z-f.z,l=Math.hypot(x,z)||1;return[q.x+x/l*2,q.z+z/l*2]}));if(g&&Math.hypot(g[0]-p.x,g[1]-p.z)<7)return round(F,...g);return[dx/d,dz/d]}
  if(S==='turn'&&f.st<.45&&d<4){roll();return[dx/d,dz/d]}
  if(S==='break'&&d<5.6&&f.st<1.55)return[dx/d,dz/d];
  const s=b.shards.find(q=>!q.wait&&Math.hypot(q.x-p.x,q.z-p.z)<1.7&&(p.x-q.x)*q.dx+(p.z-q.z)*q.dz>0);if(s){roll();return[s.dz,-s.dx]}
  const t=b.tears.find(q=>{const l=Math.hypot(q.to.x-p.x,q.to.z-p.z);return l<(q.down?1.15:1.6)});if(t){const x=p.x-t.to.x,z=p.z-t.to.z,l=Math.hypot(x,z);return l<.1?[1,0]:[x/l,z/l]}
  if(f.phase===3&&b.lampOn){const a=Math.atan2(p.x,p.z),e=turn(a,b.gaze.yaw);if(Math.abs(e)<.62&&M.sees(p.x,p.z)||Math.abs(e)<.5&&Math.sign(e)===Math.sign(b.lampV)){const g=e>=0?1:-1;if(Math.abs(e)<.3)roll();return[Math.cos(a)*g,-Math.sin(a)*g]}}
  return swing()}},turn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
 return{way:'r',stroke,to,hit,fighter,breaker,dodge,reaper,outer,knocker,matador,pilgrim,round,behind,
  // rolls through the rush and does nothing else
  roller:(o={})=>F=>F.fallen||F.over?[0,0]:dodge(F,o)||[0,0],
  // stands where he is, his back to the brink, and rolls aside
  baiter:(o={})=>F=>F.fallen||F.over?[0,0]:dodge(F,{early:2.6,aside:true,...o})||[0,0],
  // rings his fallen bell: goes to where it lies, waits a moment, strikes
  ringer:(wait=40)=>F=>{const b=F.bell(),p=F.pos;if(!b)return[0,0];const d=Math.hypot(b.x-p.x,b.z-p.z);F.aim.set(b.x,p.y,b.z);if(d>1.35)return to(F,b.x,b.z);if(!F.input.act&&F.state==='free'&&(F.idle=(F.idle||0)+1)>wait){F.idle=0;stroke(F)}return[0,0]},
 // up and down the bridge at a run
  runner:(way=[[4.4,2.7],[-3.6,-2.2],[-6.2,-2.6],[-3.4,-1.9],[4.4,2.7]])=>{let i=0;return F=>{const p=F.pos,w=way[i%way.length];if(Math.hypot(w[0]-p.x,w[1]-p.z)<.4)i++;return to(F,...way[i%way.length])}},
  // walks up and stands there
  idle:()=>F=>{const d=Math.hypot(F.f.x-F.pos.x,F.f.z-F.pos.z);return !F.stay&&d>3?to(F,F.f.x,F.f.z):(F.stay=true,[0,0])},
  // to the middle of the bridge, then over the side with a roll
  jumper:()=>F=>{const p=F.pos;if(F.fallen)return[0,0];if(Math.hypot(p.x,p.z)>.4&&!F.leap)return to(F,0,0);F.leap=1;F.input.queue('dodge');return[-.53,.848]},
  // leans on the side of the bridge with the walking keys alone
  leaner:()=>F=>{const p=F.pos;if(Math.hypot(p.x,p.z)>.5&&!F.leap)return to(F,0,0);F.leap=1;return[-.53,.848]}}})();
// steps the game, a frame at a time, until done() or the time is up
window.PLAY=async(secs,done=()=>false,each)=>{const n=Math.round(secs*60);let i=0;for(;i<n;i++){VISTA.frames(1,1/60);each?.(i);if(done(FIGHT))break;if(i%10===9){await new Promise(r=>setTimeout(r));/* and until the card has drawn them: stepped faster than it can, half a minute of pictures waits in its queue, and no browser closes before that is empty */await VISTA.r?.backend?.device?.queue.onSubmittedWorkDone()}}return i/60};
// the rules alone, nothing drawn: many times faster than it is played. For counting, not for looking
window.RULES=async(secs,done=()=>false,each)=>{const F=FIGHT,n=Math.round(secs*60);let i=0;for(;i<n;i++){F.step(1/60,F.clock,0,0);each?.(i);if(done(F))break;if(i%240===239)await new Promise(r=>setTimeout(r))}return i/60};
// hero, enemy, camera, without a picture: rules and view, many times faster than it is played
window.VIEW=async(secs,done=()=>false,each)=>{const F=FIGHT,r=VISTA.rig,n=Math.round(secs*60);let i=0;for(;i<n;i++){r.step(1/60);r.cut=false;each?.(i);if(done(F))break;if(i%240===239)await new Promise(q=>setTimeout(q))}return i/60};
// where the hero (feet and head) and the enemy's middle stand in the picture now, 1 is the edge
window.SEEN=()=>{const F=FIGHT,T=VISTA.THREE,c=VISTA.rig.cam,f=F.f,p=F.pos,at=(x,y,z)=>{const v=new T.Vector3(x,y,z).project(c);return Math.max(Math.abs(v.x),Math.abs(v.y))};c.updateMatrixWorld();return{hero:Math.max(at(p.x,p.y+.05,p.z),at(p.x,p.y+1.8,p.z)),foe:at(f.x,f.y+1,f.z)}};
// does the hero stay in the middle, and the camera as it is. EYE.start(shake) first, EYE.look() after every moment, EYE.end(name) gives {n, off: how far his middle was from the middle of the picture at the most, pixels of a picture 1080 high; turn: how far the camera turned, degrees; far: how much its distance changed, metres; lens: how much it opened, degrees}
window.EYE={async start(shake){const m=await import('/vista/js/fight-show.js');m.SHAKE.on=!!shake;this.begin()},begin(){this.q={off:0,turn:0,far:[9e9,0],lens:[9e9,0]}},look(){const F=FIGHT,r=VISTA.rig,g=r.g,T=VISTA.THREE,c=r.cam,q=this.q,p=F.pos,m=new T.Vector3(p.x,p.y+g.lift,p.z),v=m.clone().project(c),y=g.yaw*Math.PI/180,a=g.pitch*Math.PI/180,d=new T.Vector3(0,0,-1).applyQuaternion(c.quaternion),w=new T.Vector3(-Math.sin(y)*Math.cos(a),-Math.sin(a),-Math.cos(y)*Math.cos(a)),D=c.position.distanceTo(m);q.off=Math.max(q.off,Math.hypot(v.x*c.aspect,v.y)*540);q.turn=Math.max(q.turn,d.angleTo(w)*180/Math.PI);q.far=[Math.min(q.far[0],D),Math.max(q.far[1],D)];q.lens=[Math.min(q.lens[0],c.fov),Math.max(q.lens[1],c.fov)]},end(n){const q=this.q,r=x=>+x.toFixed(2);this.begin();return{n,off:r(q.off),turn:r(q.turn),far:r(q.far[1]-q.far[0]),lens:r(q.lens[1]-q.lens[0])}}};
// what share of the hero's own pixels the enemy leaves to be seen, now: await LEFT(). On the WebGPU page (Dynamo's way, tools/vista/gpu/seen.mjs) his pixels are those of the G-buffer that change when he is taken away and come back with him, all in the same frame number, so that the same grains are open. On the old page he is painted for one frame a colour nothing else has
/* where it rains and fires flicker one count is off now and then: a low one is taken three times, and the middle one holds */window.LEFT=async()=>{if(!VISTA.pipe.g5)return LEFTW();const v=[await LEFTG()];if(v[0]>.7)return v[0];const his=HIS;v.push(await LEFTG(),await LEFTG());window.HIS=Math.max(HIS,his);return v.sort((a,b)=>a-b)[1]};const LEFTG=async()=>{const F=FIGHT,V=VISTA,P=V.pipe,h=F.hero.root,n=P.frameNo,D=(a,c,i)=>Math.abs(a[i]-c[i])+Math.abs(a[i+1]-c[i+1])+Math.abs(a[i+2]-c[i+2]),shot=async()=>{P.frameNo=4096;V.frames(1,1e-4);const d=await V.r.readRenderTargetPixelsAsync(P.g5,0,0,P.iw,P.ih,0);return new Uint8Array(d.buffer.slice(d.byteOffset,d.byteOffset+d.byteLength))},mine=async()=>{const a=await shot();h.visible=false;const c=await shot();h.visible=true;const d=await shot();let k=0;for(let i=0;i<a.length;i+=4)if(D(a,c,i)>6&&D(a,d,i)<4)k++;return k};
 const a=await mine(),was=F.foe.root.visible;F.foe.root.visible=false;const all=await mine();F.foe.root.visible=was;P.frameNo=n+4;window.HIS=all;return all<20?1:Math.min(1,a/all)};
const LEFTW=()=>{const F=FIGHT,V=VISTA,r=V.r,ms=new Set(),K=['uSnowK','uGlzK','uVary','uFilm','uSat'],old=[];F.hero.root.traverse(m=>{if(m.isMesh&&m.material.uniforms?.uTint)ms.add(m.material.uniforms)});for(const u of ms){old.push([u,u.uTint.value.clone(),...K.map(k=>u[k]?.value)]);u.uTint.value.set(400,0,400);for(const k of K)if(u[k])u[k].value=k==='uSat'?1:0}
 const count=()=>{V.frames(1,1e-4);const t=V.pipe.t.g,w=t.width,h=t.height,b=new Uint8Array(w*h*4);r.readRenderTargetPixels(t,0,0,w,h,b,undefined,0);let n=0;for(let i=0;i<b.length;i+=4)if(b[i]>90&&b[i+2]>90&&b[i+1]<b[i]*.45)n++;return n};const a=count(),was=F.foe.root.visible;F.foe.root.visible=false;const all=count();F.foe.root.visible=was;for(const [u,c,...v] of old){u.uTint.value.copy(c);K.forEach((k,i)=>{if(u[k])u[k].value=v[i]})}window.HIS=all;return all<20?1:Math.min(1,a/all)};
// what he holds from now on: await EQUIP('dagger','dagger'), null an empty hand. What was there lies far away
window.EQUIP=(l,r)=>{const A=ARMS,H=A.hands,p=FIGHT.pos;for(const h of ['l','r'])if(H[h].thing)H.lay(h,{x:p.x+900,y:0,z:p.z+900,yaw:0});H.things=H.things.filter(t=>!t.at||t.at.x<500||(A.items.get(t.uid)?.removeFromParent(),A.items.delete(t.uid),false));for(const h of ['l','r'])FIGHT.hero.holds[h]&&FIGHT.hero.hold(h,null);if(l)A.give('l',l);if(r)A.give('r',r);A.dress();A.wield?.write()};
// for counting many fights: cloth, chains, flying glass and the hero's limbs are left out. None of it is asked by any rule
window.LEAN=()=>{const b=FIGHT.foe,no=()=>{};if(b.cape){b.cape.run=b.loose.run=b.drops.run=no;b.bends=[]}if(FIGHT.him.cleat){b.chains=[];b.bend.run=no}FIGHT.hero.body0=no;/* his blade is not posed any more: then the rule of reach alone decides */FIGHT.hero.sweep.length=0};
// the Lady where a test or a film wants her. ph her phase, x,z where she stands, hx,hz where he does, next what she does then, a0 where the first pillar stands (bare: none stand). He stays where LADY.hold says and is healed, until something throws him or F.auto is set to something else
window.LADY={hold:null,at(ph,x,z,hx,hz,next=[],{a0=.5,bare=false,hp}={}){const F=FIGHT,M=F.him,b=F.foe,L=this;Object.assign(F.told,{met:1,regard:1,glance:1,crash:1});F.reset([hx,hz,Math.atan2(x-hx,z-hz)]);const f=F.f;F.log=[];b.root.position.set(x,f.y,z);b.root.rotation.y=Math.atan2(hx-x,hz-z);f.x=x;f.z=z;if(!bare){M.raise(a0);for(const p of M.stones){p.wait=0;p.up=.999;p.update(.02)}}f.phase=ph;f.hp=hp??1200*(4-ph)-300;b.setPhase(ph);b.setHealth(.75);M.enterState('stand');M.next=next;f.st=9;L.hold=[hx,hz];F.auto=G=>{G.hp=100;if(L.hold&&G.state==='free'){G.pos.x=L.hold[0];G.pos.z=L.hold[1]}return[0,0]};return f},
 // his place in the lee of a stone, seen from x,z
 lee(q,x,z,far=1.7){const u=q.x-x,w=q.z-z,l=Math.hypot(u,w)||1;return[q.x+u/l*far,q.z+w/l*far]},
 // a spot in her light, or out of it, with room round it: the nearest to where he stands
 spot(lit,room=.45){const M=FIGHT.him,p=FIGHT.pos,C=M.O.C,b=FIGHT.foe;let best=null,d=1e9;for(let r=1;r<10.6;r+=.4)for(let a=0;a<6.28;a+=.4/r){const x=C[0]+Math.sin(a)*r,z=C[1]+Math.cos(a)*r,q=Math.hypot(x-p.x,z-p.z);if(q>=d||M.stones.some(s=>Math.hypot(s.x-x,s.z-z)<1.5))continue;let ok=true;for(let i=0;i<9&&ok;i++){const k=i?room:0,X=x+Math.sin(i*.785)*k,Z=z+Math.cos(i*.785)*k,on=b.inGaze(X,Z,[]);ok=on&&!!b.behind(X,Z)!==lit}if(ok){best=[x,z];d=q}}return best}};
