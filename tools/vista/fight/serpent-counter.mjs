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
}finally{await g.close()}
