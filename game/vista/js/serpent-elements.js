// Seconds, fractions of full speed and health points. Only the two mouths inflict a burn.
export const elements={
 bite:{ice:19,fire:14},
 breath:{reach:12,every:.25,ice:2,fire:1,from:.25},
 chill:{slow:.30,swing:.30,rollStart:.10,rollCatch:.32,hold:3,thaw:1,breath:1.35,first:.30,ground:.32,from:.20,every:.8,harm:2},
 burn:{last:4,every:.5,steps:[2,1],fade:2.4,flare:.18}
};

/* before the recordings, and while they are held back (unheard.js) */
// A felted rush with a few short ice fractures. No oscillator or pitched tail.
// Local noise generator so the sound never consumes the fight's random numbers.
export function brittle(rate,fire=false){
 const a=new Float32Array(Math.round(rate*(fire?.125:.39)));let seed=912,low=0,high=0;
 for(let i=0;i<a.length;i++){
  const t=i/rate,r=((seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648)-1;
  low+=(r-low)*(1-Math.exp(-3600/rate));high+=(r-high)*(1-Math.exp(-19200/rate));
  let cracks=0;for(const p of [.021,.031,.073,.127,.214])if(t>=p)cracks+=Math.exp((p-t)*142);
  a[i]=fire?(high-low)*(.4+1.9*cracks)*Math.exp(-t*25):Math.min(1,t*130)*(1-t/.39)**2*(low*.83+(high-low)*cracks*.71);
 }
 return a
}
// An ember on him spits, the ice on him cracks: recordings (snd/fight/serpent/tick_*.wav, made by tools/vista/sound/real/real.py), as loud as the noise they took the place of. They go round in order, so the sound never consumes the fight's random numbers.
const turns={tick_fire:0,tick_ice:0};
function crack(m,fire=false,breaks=false){
 const v=m.voice,c=v.c;if(!v.main||c?.state!=='running')return;
 if(!v.sets[fire?'tick_fire':'tick_ice']){
  const key=fire?'crackle':'frost';
  if(!v[key]){const a=brittle(c.sampleRate,fire);v[key]=c.createBuffer(1,a.length,c.sampleRate);v[key].copyToChannel(a,0)}
  const q=c.createBufferSource(),g=c.createGain();q.buffer=v[key];q.playbackRate.value=fire?.91+.06*(m.beat%4):breaks?1.12:.76;g.gain.value=fire?.34:breaks?.50:.78;q.connect(g);g.connect(v.main);q.onended=()=>{q.disconnect();g.disconnect()};q.start();return}
 const n=fire?'tick_fire':'tick_ice',L=v.sets[n],b=L&&v.buf[L[turns[n]++%L.length]];if(!b)return;
 const q=c.createBufferSource(),g=c.createGain();q.buffer=b;q.playbackRate.value=fire?.94+.05*(m.beat%4):breaks?1.18:.96;g.gain.value=!fire&&breaks?.64:1;q.connect(g);g.connect(v.main);q.onended=()=>{q.disconnect();g.disconnect()};q.start()
}
function burnTick(m){
 const b=elements.burn,F=m.F,hp=F.hp;
 m.scald(b.steps[m.beat++%b.steps.length],'burn',0,1);
 if(F.hp===hp)return;
 m.flare=b.flare;crack(m,true);
 // Drop the actual surface immediately and leave the orb's own trail behind.
 const o=F.hud.orb;
 if(o){o.level=F.hp/F.rule.LIVES;o.kick=0}
}
export function clear(m){
 m.chill=m.holdCold=m.burn=m.scorch=m.flare=m.beat=m.nextBurn=0;m.F.rule.SPEED=m.run;
 m.s.affliction={ice:0,fire:0,scorch:0};
 for(const h of m.s.heads)h.breath.reach=elements.breath.reach
}
export function touch(m,head,bite=false,dt=0){
 const {chill:c,burn:b}=elements;
 if(head==='ice'){
  if(m.chill<.1||bite)crack(m);
  m.chill=bite?1:Math.min(1,Math.max(c.first,m.chill)+dt*c.breath);
  m.holdCold=Math.max(m.holdCold,bite?c.hold:c.hold*m.chill);
 }else if(head==='fire'){
  if(m.F.state==='dodge')return;
  const fresh=!m.burn;m.burn=b.last;m.scorch=1;
  if(fresh){m.beat=0;m.nextBurn=b.every;burnTick(m)}
 }
}
// The strike is a fresh copy owned by the hands. Retiming the clip and its
// contacts together keeps the blade in sync, including both hands' stage cues.
export function slowSwing(m,s){
 if(!m.chill||s.guard)return;
 const k=s.coldRate=1-elements.chill.swing*m.chill;s.rate*=k;
 if(s.events)s.events=s.events.map(e=>({...e,t:e.t/k}));
 for(const key of ['wind','step','hit','cut','dodge','move','flow','again','end','buries','frees','far','then'])if(s[key]>0)s[key]/=k
}
export function weather(m,dt,cold,flame){
 const {chill:c,burn:b}=elements,F=m.F;
 if(F.fallen){clear(m);return}
 const was=m.chill;
 m.flare=Math.max(0,m.flare-dt);
 if(F.state==='dodge'){
  m.burn=m.flare=0;
  // Retard the tuck and catch up during the tumble. Keep travel, collision
  // and invulnerability on the original clock from the first input frame.
  const a=F.hero.act;
  if(a&&a.name===F.H.roll){
   if(a.rollRate===undefined){a.rollRate=a.speed;a.drag=c.slow*m.chill}
   const gap=t=>a.drag*Math.max(0,Math.min(t,c.rollStart*(c.rollCatch-t)/(c.rollCatch-c.rollStart)));
   a.speed=a.rollRate*(1-(gap(F.st+dt)-gap(F.st))/dt)
  }
 }
 if(m.burn>0){
  m.nextBurn-=dt;
  if(m.nextBurn<=1e-6&&m.burn-dt-m.nextBurn>1e-6){m.nextBurn+=b.every;burnTick(m)}
  m.burn=Math.max(0,m.burn-dt)
 }else m.scorch=Math.max(0,m.scorch-dt/b.fade);
 const wet=cold>c.from&&!m.slip;
 if(m.cone!=='ice'){
  m.holdCold=Math.max(0,m.holdCold-dt);
  if(wet)m.chill=Math.min(1,m.chill+dt*c.ground*cold);
  else if(!m.holdCold)m.chill=Math.max(0,m.chill-dt*(flame>.2||m.cone==='fire'?2:1)/c.thaw)
 }
 // A bite alone never inflicts frost ticks. Only continued exposure can do that.
 if((wet||m.cone==='ice')&&m.chill>=.99&&m.tick.frost<=0){m.tick.frost=c.every;m.scald(c.harm,'frost',0,1)}
 if(was>0&&!m.chill)crack(m,false,true);
 F.rule.SPEED=m.run*(1-c.slow*m.chill);
 const a=m.s.affliction;a.ice+=(m.chill-a.ice)*(1-Math.exp(-dt*9));a.flare=m.flare/b.flare;a.fire=Math.min(1,m.burn*6);a.scorch=m.scorch
}
export function signs(m){
 if(!m.sign){
  const d=m.sign=document.createElement('div');d.dataset.serpent='states';d.style.cssText='position:absolute;left:calc(var(--orb, 200px) + 4px);bottom:4.8vh;display:grid;gap:4px;pointer-events:none;font:small-caps 600 clamp(15px,1.1vw,21px) Georgia,serif;letter-spacing:.07em;text-shadow:0 1px 3px #000,0 1px 5px #000';
  for(const [text,color] of [['Chilled','#c2e1ee'],['Burning · Space','#ffb17b']]){const s=document.createElement('span');s.textContent=text;s.style.cssText='width:fit-content;background:linear-gradient(90deg,#100e0ddb,transparent);padding:3px 18px 3px 9px;border-left:2px solid;color:'+color;d.append(s)}
  m.hpBar.parentNode.append(d)
 }
 if(m.flare>0||m.wasHot){m.wasHot=m.flare>0;m.sign.children[1].style.color=m.wasHot?'#fff0c9':'#ffb17b'}
 const flags=(m.chill>=.06?1:0)|(m.burn?2:0);
 if(flags!==m.flags){m.flags=flags;m.sign.children[0].hidden=!(flags&1);m.sign.children[1].hidden=!(flags&2)}
}
