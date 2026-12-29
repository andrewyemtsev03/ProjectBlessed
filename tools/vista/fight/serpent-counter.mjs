// node tools/vista/fight/serpent-counter.mjs
// Reproduce the ice slam boundary at 60 Hz with the actual field camera and longsword.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {open} from './lib.mjs';

process.env.FIGHT_PAGE='gpu-fight.html';
const g=await open({tier:'Medium',size:'640x360',query:'enemy=serpent&shake=0',
 init:`{let n=812;window.seed=x=>n=x;Math.random=()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296)}`});
const {p}=g;
try{
 await p.waitForFunction(()=>VISTA.ready);
 await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
 await p.addScriptTag({path:fileURLToPath(new URL('serpent-bot.js',import.meta.url))});
 await p.evaluate(()=>{
  const F=FIGHT,s=F.him.s,h=s.heads.ice;
  VISTA.frames(3,1/60);
  seed(17002);
  s.t=5;
  SNAKE.at(-.6,9);
  // Fixed 6.5 m start from the original fight. Do not reposition after contact.
  SNAKE.at(-2.4836431899638045,9.257541835091377);
  F.auto=null;
  s.play('slam',{head:'ice'});
  const hp=F.him.life.ice.hp,start=F.clock;
  let frame=0,contact,impact,boundary;
  s.onEvent(e=>{if(e.name==='slam_hits')impact=frame});
  window.advance=async last=>{
   while(frame<last){
    seed(142782+(++frame));
    VISTA.frames(1,1/60);
    if(frame%6===0)await VISTA.g.d.queue.onSubmittedWorkDone();
    if(!contact&&F.log.some(l=>l.k==='shoved'))contact=frame;
    if(frame===83)boundary={state:F.state,immune:F.him.slip,active:s.hits.some(b=>b.kind==='slam')};
   }
   const a=F.pos.clone().set(h.pos.x,F.pos.y+.9,h.pos.z).project(F.rig.cam);
   return [(a.x+1)*innerWidth/2,(1-a.y)*innerHeight/2]
  };
  window.report=()=>{
   const event=k=>F.log.find(l=>l.k===k),at=k=>Math.round((event(k)?.t-start)*60);
   return {contact,impact,boundary,roll:at('roll'),swing:at('swing'),strike:at('strike'),
    open:event('strike')?.open,target:event('strike')?.target,hp:F.hp,damage:hp-F.him.life.ice.hp}
  }
 });
 const advance=n=>p.evaluate(n=>window.advance(n),n);
 await advance(60);
 await p.keyboard.down('KeyS');
 await p.keyboard.down('KeyD');
 await p.keyboard.press('Space');
 await advance(61);
 await p.keyboard.up('KeyD');
 await p.keyboard.up('KeyS');
 const [x,y]=await advance(80);
 await p.mouse.click(x,y,{button:'right'});
 await advance(100);
 const r=await p.evaluate(()=>window.report());
 console.log(r);
 assert.deepEqual(g.errors,[]);
 assert.equal(r.roll,61);
 assert.equal(r.impact,80);
 assert.equal(r.swing,83);
 assert.deepEqual(r.boundary,{state:'slash',immune:false,active:true});
 assert.equal(r.hp,100);
 assert.equal(r.contact,72);
 assert.equal(r.strike,96);
 assert.equal(r.target,'ice');
 assert.ok(r.open&&r.damage>=30);

 // Independent bot replay. Keep the encounter resets in sequence so a pose
 // carried over from a previous slam is visible in the next starting position.
 const trials=await p.evaluate(()=>{
  const F=FIGHT,M=F.him,s=M.s,h=s.heads.ice,N=s.necks[0],S=SNAKE;
  const dt=1/60,a=26*Math.PI/180,step=Math.PI/4,results=[];
  S.lean();
  S.at(-.6,9);
  const X=N.x[0]+6.5*Math.sin(N.base),Z=N.z[0]+6.5*Math.cos(N.base);
  for(const mode of ['early','delay roll','delay sword'])for(let j=0;j<10;j++){
   seed(175+j);
   s.t=F.clock=10+j;
   S.at(X,Z);
   F.input.seen=true;
   s.play('slam',{head:'ice'});
   const start=F.clock,hp=M.life.ice.hp,rollAt=1+(mode==='delay roll'?dt:0);
   const counterAt=1.36666+(mode==='delay sword'?dt:0);
   let rolled=false,drift;
   F.auto=()=>{
    if(!rolled&&h.t>=rollAt){
     rolled=true;
     drift=Math.hypot(F.pos.x-X,F.pos.z-Z);
     F.input.queue('dodge');
     return [Math.sin(a),Math.cos(a)]
    }
    if(M.lies(h)&&h.t+1e-8>=counterAt){
     const x=h.pos.x-F.pos.x,z=h.pos.z-F.pos.z;
     F.aim.set(h.pos.x,F.pos.y,h.pos.z);
     if(F.f.part==='open'&&Math.hypot(x,z)<3)F.input.queue('slash');
     else{
      const dir=a+Math.round((Math.atan2(x,z)-a)/step)*step;
      return [Math.sin(dir),Math.cos(dir)]
     }
    }
    return [0,0]
   };
   S.play(2.85);
   const event=k=>F.log.find(l=>l.k===k),at=k=>Math.round((event(k)?.t-start)*60);
   const hit=event('strike');
   results.push({mode,j,drift,roll:at('roll'),swing:at('swing'),strike:at('strike'),
    hp:F.hp,open:hit?.open,target:hit?.target,weapon:event('swing')?.weapon,damage:hp-M.life.ice.hp})
  }
  return {yaw:F.rig.g.yaw,left:ARMS.hands.things.find(t=>t.hand==='l')?.id,results}
 });
 assert.deepEqual(g.errors,[]);
 assert.equal(trials.yaw,-19);
 assert.equal(trials.left,'torch');
 for(const t of trials.results){
  const delay=t.mode==='early'?0:1,caseInfo=JSON.stringify(t);
  assert.ok(t.drift<.001&&t.roll===(t.mode==='delay roll'?62:61),caseInfo);
  assert.ok(t.hp===100&&t.swing===83+delay&&t.strike===96+delay,caseInfo);
  assert.ok(t.weapon==='longsword'&&t.open&&t.target==='ice'&&t.damage>=30,caseInfo)
 }
 console.log(trials.results.length,'seeded counters passed');
}finally{await g.close()}
