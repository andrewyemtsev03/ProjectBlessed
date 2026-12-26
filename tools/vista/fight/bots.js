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
 return{to,hit,fighter,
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
