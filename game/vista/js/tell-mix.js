// A WARNING IS ALWAYS HEARD. While an enemy's warning sounds, everything else the fight plays (blows, steps, wounds, his bells, their echo) steps back a few dB, and comes back softly when the warning is over.
// One line in gpu-fight.html is all of it: <script type="module" src="./js/tell-mix.js"></script>. It puts one knob between the fight's player (fight-snd.js: out) and its limiter, and lets the warnings past it. No other file knows of it; the place itself (rain, wind, surf: sound.js) is not touched, it lies far below every warning.
// Whose warning it is, is read from the sound's name, so it holds as well where several kinds roam at once. Proof and numbers, before and after: node tools/vista/sound/audit/mix.mjs, design/SOUND-AUDIT.md
//   dip    dB the rest steps back as long as the warning sounds       deep   dB in the third of a second in which the warning itself is loudest       lift   dB the warning itself is louder than its own file has it, one number or one for each {name:dB}
//   own    sounds of his that never step back, though they are no warning: the bell is the star of its fight, and its bronze has to ring out under the next warning
//   from   {name:g} played more softly than that it is no warning: the same beak clacks when a flyer only sits there (flyer-snd.js: calm)
export const TELLS={
 bellwraith:{is:/^(raise|haul)$/,own:/^(toll|tollc|knell|dying|dent|clank|fall)$/,dip:1.5,deep:6,lift:{raise:6.5,haul:9}},
 wheel:{is:/^(wheel\/)?(strain|dig)$/,dip:2,deep:6,lift:0},
 crow:{is:/^crow\/(crowwind|crowfree|crowtell|crowlift|crowturn)$/,dip:2,deep:12,lift:10},
 hand:{is:/^hand\/hand(shut|tap)$/,dip:2,deep:5,lift:{'hand/handshut':5,'hand/handtap':.5}},
 lady:{is:/^lady\/lady(wind|turn|grind|glint|open)$/,dip:2,deep:5,lift:{'lady/ladywind':4.5,'lady/ladyopen':1}},
 door:{is:/^door-warn/,dip:1,deep:4,lift:2},
 scorpion:{is:/^beast-(warn|growl)/,dip:1,deep:5,lift:1.5},
 /* her voice has a player of its own (serpent-sound.js): hers() below asks it */serpent:{is:/^$/,dip:2,deep:5,lift:0},
 runner:{is:/^runner-(nip|scrape)$/,dip:2,deep:6,lift:2},
 stalker:{is:/^surf-(hiss|runoff|rattle)$/,dip:2,deep:10,lift:{'surf-runoff':3.5}},
 flyer:{is:/^flyer-(scream|clack)$/,dip:2,deep:13,lift:{'flyer-scream':.5},from:{'flyer-clack':1.1}},
 clubtail:{is:/^club-(furrow|heave|inhale|scrape|tug|air)$/,dip:2,deep:6,lift:2},
 /* and its roar: once in a fight, and no sword talks over it */tyrant:{is:/^tyrant-(inhale|growl|jaw|lift|claws|roar)$/,dip:2,deep:6,lift:{'tyrant-inhale':2,'tyrant-growl':2,'tyrant-jaw':2,'tyrant-lift':2,'tyrant-claws':2}}};
// seconds. down, up: how softly it goes and comes (three of them are the whole way: .02 and .36). early: so long before the warning. wide: how long the deep part is. keep: it does not come back for a gap shorter than this
export const EASE={down:.006,up:.12,early:.04,wide:.4,keep:.12};
export const db=x=>10**(x/20),OWN=.92/* fight-snd.js: step */;
export const whose=(n,o)=>{for(const k in TELLS){const T=TELLS[k];if(T.is.test(n))return o&&(o.g??1)<(T.from?.[n]??0)?null:T}return null};
export const keeps=n=>{for(const k in TELLS)if(TELLS[k].own?.test(n))return true;return false};
export const lift=(T,n)=>typeof T.lift==='number'?T.lift:T.lift[n]??0;
// second of the recording at which its loudest .2 s begins
const seen=new WeakMap();export const loudest=b=>{if(seen.has(b))return seen.get(b);const x=b.getChannelData(0),r=b.sampleRate,w=r*.02|0,e=[];for(let i=0;i+w<=x.length;i+=w){let s=0;for(let j=1;j<w;j+=2)s+=(x[i+j]-x[i+j-1])**2+.02*x[i+j]**2/* what the ear weighs: little of the deep */;e.push(s)}let best=0,at=0,s=0;for(let i=0;i<e.length;i++){s+=e[i]-(i>=10?e[i-10]:0);if(s>best){best=s;at=Math.max(0,i-9)}}seen.set(b,at*.02);return at*.02};
export class TellMix{
 constructor(snd){this.snd=snd;this.on=new Set();this.now=0;this.n=0;const play=snd.play,step=snd.step;
  snd.play=(n,o)=>{const T=whose(n,o||{}),own=!T&&keeps(n);if(!T&&!own||!this.join())return play.call(snd,n,o);const rest=snd.out;let s;snd.out=this.past;if(own){try{return play.call(snd,n,o)}finally{snd.out=rest}}const up=db(lift(T,n));try{s=play.call(snd,n,up===1?o:{...o,g:(o?.g??1)*up})}finally{snd.out=rest}if(s){/* for mix.mjs: what was done to it here */s.past=true;s.up=up;this.warns(s,T,o)}return s};
  snd.step=(...a)=>{step.apply(snd,a);this.step()}}
 // as soon as the player has its desk
 join(){const S=this.snd;if(this.past)return true;if(!S.out||!S.lim||!S.c)return false;const c=S.c;this.rest=c.createGain();this.rest.gain.value=1;this.past=c.createGain();this.past.gain.value=OWN;S.out.disconnect();S.out.connect(this.rest);this.rest.connect(S.lim);this.past.connect(S.lim);
  /* a hall answers by the storm's own way (fight-snd.js: indoors): there the echo has to step back by itself */if(S.indoors&&S.send){this.hall=c.createGain();this.hall.gain.value=1;S.send.disconnect();S.send.connect(this.hall);this.hall.connect(S.ear.s.echo)}return true}
 warns(s,T,o={}){const S=this.snd,c=S.c,at=o?.at,k=at?1/(1+(Math.hypot(at[0]-S.x,at[1]-S.z)/(o.far||9))**1.8):1/* one that is far off is no reason to turn the fight down */,q={s,T,k:Math.min(1,k*2.6),from:c.currentTime+(o?.wait||0),off:o?.off||0};q.peak=loudest(s.buffer);this.on.add(q);this.n++;const e=s.onended;s.onended=()=>{this.on.delete(q);this.until=c.currentTime+EASE.keep;e?.()}}
 // the serpent sings through the fight's way out, with everything else. Her whole voice goes past the knob (her own bed steps back by itself), and while a head warns, the others step back
 hers(){const V=globalThis.FIGHT?.him?.voice;if(!V?.main||!V.warns||!V.want)return false;if(this.her!==V.main){this.her=V.main;V.main.disconnect();V.main.connect(this.past)}for(const k in V.warns)if(V.live?.has(V.warns[k])&&/^warn/.test(V.warns[k].n))return true;return false}
 // each picture: how far the rest has to be down
 step(){if(!this.join())return;const S=this.snd,c=S.c,t=c.currentTime,quiet=S.ear.off||globalThis.document?.hidden;let want=0;
  for(const q of this.on){const r=q.s.playbackRate.value||1,p=q.from+(q.peak-q.off)/r;if(t<q.from-EASE.early)continue;const deep=t>p-EASE.early-.03&&t<p+EASE.wide-.06;want=Math.max(want,(deep?q.T.deep:q.T.dip)*q.k)}
  if(this.hers())want=Math.max(want,TELLS.serpent.deep);
  if((this.on.size||t>=(this.until||0))&&(Math.abs(want-this.now)>.2||want===0&&this.now)){const k=want>this.now?EASE.down:EASE.up;this.now=want;for(const n of [this.rest,this.hall])n?.gain.setTargetAtTime(db(-want),t,k)}
  const L=quiet?0:OWN;if(L!==this.L){this.L=L;this.past.gain.setTargetAtTime(L,t,.05)}}
}
if(globalThis.document?.querySelector&&!globalThis.TELLMIX_TEST){let n=0;const go=()=>{const F=globalThis.FIGHT;if(!F?.ready||!F.snd){if(++n<900)setTimeout(go,100);return}globalThis.TELLMIX=new TellMix(F.snd)};go()}
