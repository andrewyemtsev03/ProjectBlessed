// A short pressure wave under a falling electrical crack. Render once, then
// trigger samples on the game's existing dry and room buses, including mute.
const cache = new WeakMap();
function makeShot(context) {
  const rate=context.sampleRate;
  const b=context.createBuffer(1,Math.ceil(.67*rate),rate), data=b.getChannelData(0);
  let seed=381, bass=0, bolt=0, low=0, mid=0, hi=0, peak=0;
  const alpha=f=>1-Math.exp(-Math.PI*2*f/rate), a=alpha(390), m=alpha(2600), h=alpha(9600);
  for (let i=0;i<data.length;i++) {
    const t=i/rate, decay=k=>Math.exp(-k*t);
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    const n=seed/2147483648-1;
    low+=(n-low)*a; mid+=(n-mid)*m; hi+=(n-hi)*h;
    bass+=(48+154*decay(38))*Math.PI*2/rate;
    bolt+=(145+3300*decay(61)+80*mid)*Math.PI*2/rate;
    const punch=(.85*Math.sin(bass)+1.1*low)*decay(15);
    const snap=(1.8*(hi-mid)+1.4*mid)*decay(57)+.37*Math.sin(bolt)*decay(31);
    const steam=(mid-low)*.58*decay(6.8);
    const latch=Math.max(0,t-.38);
    const vent=latch>0 ? (.75*(hi-mid)+.6*low)*Math.exp(-latch*45) : 0;
    const v=Math.tanh(punch+snap+steam+vent)*Math.min(1,t*2900,(.67-t)*60);
    data[i]=v; peak=Math.max(peak,Math.abs(v));
  }
  for(let i=0;i<data.length;i++) data[i]*=.78/peak;
  return b;
}

export function discharge(sound,target,critical) {
  const c=sound.c;
  if (!c || !sound.on) return;
  if (!cache.has(c)) cache.set(c,makeShot(c));
  const source=c.createBufferSource(), wet=c.createGain();
  source.buffer=cache.get(c); source.playbackRate.value=.975+Math.random()*.05;
  wet.gain.value=.19; source.connect(sound.dry); source.connect(wet); wet.connect(sound.send);
  source.onended=()=>{source.disconnect();wet.disconnect();}; source.start();
  sound.play('clank',{g:.34,r:1.48,w:.04,wait:.41});
  if (target) {
    const at=[target.x,target.z];
    sound.play(target.hound ? 'plank' : target.home ? 'dent' : 'straw',{at,g:.95,r:.84,wait:.038,far:16});
    if (critical) sound.play('crit',{at,g:.72,wait:.04,far:16});
  }
}
