// A blow wakes him and he strikes at once: does his body stay whole?   node tools/vista/scorpion/wake.mjs [-v]   Offline, half a minute.
// No paw has taken a step yet then, and the first one that treads must know where to. Until December 2026 it did not: one number was lost, it spread through his whole body for good, and there was nothing left to hit
const {Trial}=await import('./pose.mjs'),{SCORPION:W}=await import('../../../game/vista/js/scorpion-rules.js'),V=process.argv.includes('-v'),ok=(...a)=>a.every(isFinite);let bad=0;
/* every blow he has, straight from his sleep, while he wakes and as he stands up; from four places; three picture rates */
for(const k of ['crouch','whirl','snap','rake','lash','sting','triple','gape','brace','stampede','quake','fissure','dig']){const lost=[];let n=0,far=0,ran=new Set;
 for(const wait of [0,.1,W.wake])for(const [x,z] of [[0,7],[0,3],[1,5],[3,-3]])for(const dt of [1/60,1/30,1/120]){n++;const Q=new Trial(n,[x,z]),m=Q.m,o=Q.pose;if(z<0)for(let t=0;t<.4;t+=dt)o.step(dt);/* he has lain there; the others strike before he moved a paw at all, and that is where it broke */
  o.flinch(x,z,1,'body');m.hurt(40,0,0);m.choose=()=>{};let on=false,broke='';for(let t=0;t<wait+3.4&&!broke;t+=dt){if(!on&&t>=wait){on=true;m.begin(k)}const was=o.feet?.map(f=>[f.x,f.z]);Q.step(dt);ran.add(m.f.state);
   if(o.feet.some(f=>!ok(f.x,f.y,f.z,f.yaw)))broke='a paw';else if(Q.places().some(p=>!ok(p.x,p.y,p.z)))broke='a joint';else if(Object.values(o.at||{}).some(a=>!ok(a[0],a[1],a[2])))broke='where blows find him';
   if(was)o.feet.forEach((f,i)=>{far=Math.max(far,Math.hypot(f.x-m.f.x,f.z-m.f.z))});if(broke)lost.push(`${broke} after ${t.toFixed(2)} s, ${m.f.state}, woken ${wait} s before, ${(1/dt).toFixed(0)} a second`)}}
 const good=!lost.length&&far<6.5/* a long charge draws them out */;if(!good)bad++;console.log(good?'  ok   ':'  FAILS',k.padEnd(9),`${n} times, ${lost.length} broken, a paw at most ${far.toFixed(1)} m from his middle`,lost[0]||'');if(V){console.log('        ',[...ran].join(' '));for(const l of lost)console.log('        ',l)}}
console.log(bad?bad+' wrong':'he stays whole');process.exitCode=bad?1:0;
