/* WHAT IS HEARD UNDER THE GROUND. Down there the country is silent: its surf, leaves, brooks, birds and town (js/wild-snd.js) and the wind (js/ear.js). What stays are his own steps, on what lies under his boots (under of the stretch), his blows, and whoever lives there.
   HERE THE SOUND ENGINEER GOES ON. A voice is a function (ear, at) => {step(dt,at), stop()}:
     ear     js/ear.js: ear.s.context is the page's AudioContext, null until the player's first key; ear.off: he has switched the sound off
     at.out  the gain everything below goes through. It rises as he comes down and falls as he goes up; do not touch its level
     at.p, at.right     where he stands and where his right hand points, {x,y,z} and {x,z}, as the other sounds have it
     at.here            the stretches that stand round him, his own first: s.id, s.sheet (js/deep/net.js: palette, rooms ..), s.waters, s.nodes
     at.breath          the wave of the Breath (js/deep/breath.js), or null where there is none: {since: seconds since the front came by where he stands, from -6 to 0 the stillness before it; wind: 1 it blows up the pipe, 0 still, less: drawn down; front: metres from him to the front, more than nothing while it is still to come; depth: metres of water he stands in; in: the stretch}
     at.runs            the nearest water that runs down, or null: {d: metres, x,y,z, flow: 0 to 1, speed: metres a second, wide: metres, steep: 0 level to 1 straight down}
     at.door            metres to the nearest door, for what of the surf still comes in
   VOICES by the name of a stretch; '*' is there for as long as he is below. A stretch's module may bring its own as `sound`. One of them begins as its stretch is the one he stands in, and stop() is asked for when he has left it; it may fade by itself */
export const VOICES={};
export class Hush{
 constructor(V,U){this.V=V;this.U=U;this.on=new Map();this.at={p:{x:0,y:0,z:0},right:{x:1,z:0},here:[],door:0,breath:null,runs:null,out:null};const S=V.ear?.s;if(S?.update){const was=S.update;S.update=function(dt,st){return was.call(this,dt,U.down&&st?.wind?{...st,wind:{...st.wind,strength:0,gust:0}}:st)}}}
 /* the beds of the country and of the town, as soon as there are any */beds(){const P=this.V.place;return[P.snd,P.streets].filter(Boolean)}
 quiet(s){if(s.hushed)return;s.hushed=true;let level=s.volume??1;const U=this.U;Object.defineProperty(s,'volume',{configurable:true,get:()=>U.down?0:level,set:v=>{level=v}});/* in the grass, the shallows and the mud of the country it makes his steps itself: not of the floor down here */for(const k of ['foot','lives'])if(typeof s[k]==='function'){const was=s[k];s[k]=function(...a){return U.down?false:was.apply(this,a)}}}
 down(){const ear=this.V.ear,c=ear?.s?.context;if(c&&!this.at.out){const g=this.at.out=c.createGain();g.gain.value=0;g.connect(c.destination)}}
 step(dt,p){const U=this.U,ear=this.V.ear,A=this.at;for(const s of this.beds())this.quiet(s);if(!U.down&&!this.on.size)return;if(U.down&&!A.out)this.down();if(A.out)A.out.gain.setTargetAtTime(U.down&&!ear.off&&!globalThis.document?.hidden?1:0,A.out.context.currentTime,.35);
  const want=new Map();if(U.down&&A.out){A.p=p;A.right=ear.st?.right||A.right;A.here=[U.down,...[...U.here].filter(s=>s!==U.down)];{const q=U.sea_?.on&&U.sea_.at,B=q&&U.sea_.B;A.breath=B&&q.out<40?{since:B.since(q.s),wind:U.sea_.blows,front:-B.since(q.s)*B.N.speed,depth:B.depth||0,in:q.part.id}:null;A.runs=A.here.map(s=>s.runs_?.near(p)).filter(Boolean).sort((a,b)=>a.d-b.d)[0]||null}A.door=Math.min(...U.doors.map(d=>Math.hypot(d.x-p.x,d.z-p.z)));if(VOICES['*'])want.set('*',VOICES['*']);const v=U.down.sound||VOICES[U.down.id];if(v)want.set(U.down.id,v)}
  for(const [k,v] of this.on)if(!want.has(k)){v.stop?.();this.on.delete(k)}for(const [k,f] of want)if(!this.on.has(k))try{this.on.set(k,f(ear,A)||{})}catch(e){console.error('No voice of '+k+': '+e.message);this.on.set(k,{})}for(const v of this.on.values())v.step?.(dt,A)}
}
