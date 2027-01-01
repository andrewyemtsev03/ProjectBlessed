// Put into the page before anything else. Two things: dice that fall the same way each time, and a clock that can be taken over (CLOCK.hold()): from then on the page's own time, its timers, its CSS fades and its SOUND go on by exactly one picture at a time, however long the card needs for it.
// The sound: the page's one AudioContext is an OfflineAudioContext here. It is stopped at every picture and let go on for 1/60 s, so what the game starts during a picture is heard at that picture. WAV is what was played, to the sample, through the game's own desk.
(()=>{let s=+(/[?&]dice=(\d+)/.exec(location.search)?.[1]||7);window.DICE=n=>{if(n)s=n};Math.random=()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const st=window.setTimeout.bind(window),ct=window.clearTimeout.bind(window),si=window.setInterval.bind(window),ci=window.clearInterval.bind(window),raf=window.requestAnimationFrame.bind(window),caf=window.cancelAnimationFrame.bind(window),pn=performance.now.bind(performance);
 let on=false,now=0,id=1e9,Q=[],T=new Map();const C=window.CLOCK={st,pn,get now(){return now},ctx:null,rate:48000,
  hold(){if(on)return;on=true;now=pn()},
  /* one picture on: timers that are due, what waits for the next picture, and the fades of the page's own words */
  tick(ms){now+=ms;for(const [k,t] of [...T])if(t.at<=now&&T.has(k)){if(t.every)t.at+=Math.max(1,t.every);else T.delete(k);try{t.f(...t.a)}catch(e){console.error(e)}}const q=Q;Q=[];for(const [,f] of q)try{f(now)}catch(e){console.error(e)}
   for(const a of document.getAnimations()){if(a.playState==='finished')continue;if(!a.__mine){a.__mine=1;a.pause();a.currentTime??=0}const e=a.effect.getComputedTiming().endTime,t=(+a.currentTime||0)+ms;if(t>=e)a.finish();else a.currentTime=t}},
  /* the sound goes on to there, seconds */async hear(t){const c=C.ctx;if(!c)return;if(!c.runs){c.runs=true;const p=C.stop(t);c.done=OfflineAudioContext.prototype.startRendering.call(c);await p;return}if(t<=c.currentTime+.004)return;const p=C.stop(t);OfflineAudioContext.prototype.resume.call(c);await p},
  stop(t){return OfflineAudioContext.prototype.suspend.call(C.ctx,t)},
  async wav(){const c=C.ctx;if(!c)return null;OfflineAudioContext.prototype.resume.call(c);return await c.done}};
 performance.now=()=>on?now:pn();const d0=Date.now.bind(Date);
 window.requestAnimationFrame=f=>on?(Q.push([++id,f]),id):raf(f);window.cancelAnimationFrame=i=>{Q=Q.filter(q=>q[0]!==i);if(i<1e9)caf(i)};
 window.setTimeout=(f,ms=0,...a)=>on&&ms>=17&&typeof f==='function'?(T.set(++id,{at:now+ms,f,a}),id):st(f,ms,...a);window.clearTimeout=i=>{T.delete(i);if(!(i>=1e9))ct(i)};window.setInterval=(f,ms=0,...a)=>on?(T.set(++id,{at:now+ms,every:ms,f,a}),id):si(f,ms,...a);window.clearInterval=i=>{T.delete(i);if(!(i>=1e9))ci(i)};
 const secs=+(/[?&]hears=(\d+)/.exec(location.search)?.[1]||60),Off=window.OfflineAudioContext;
 class Ctx extends Off{constructor(){if(C.ctx)console.error('a second AudioContext');super(2,secs*C.rate,C.rate);C.ctx=this}get state(){return'running'}get baseLatency(){return 0}get outputLatency(){return 0}async resume(){}async suspend(){}async close(){}}
 window.AudioContext=window.webkitAudioContext=Ctx})();
