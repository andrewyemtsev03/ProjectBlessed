// THE LOST SHORE ITSELF, HEARD: surf, waterline, wading, river, jungle, cave, rocks, breeze (snd/place/shore/, made by tools/vista/shore-snd/build_place.py). Which file is what, and the lines that attach it: design/shore/SOUNDS.md.
//   const snd=new ShorePlaceSound(ear,{water,depth,areas})      ear: js/ear.js (VISTA.ear)      snd.step(dt) every picture      snd.dispose()
//   water(x,z)   metres from the water's edge, below 0 in the sea: anchorsOf(place,{}).water (roam-places.js), or {line:[[x,z]..],sea:[x,z]}
//   depth(x,z)   how deep the water is there, metres. Without it: a gentle beach, 8 cm a metre
//   areas        {river,jungle,cave,rocks,fall}, each one area or a list: {position:[x,z],radius} | {line:[[x,z]..],width} | (x,z)=>metres from its edge, below 0 inside
//   snd.wave(x,z,k)                   a wave runs up here and goes back (k 0..1 how big). snd.runUp(x,z,k), snd.drawBack(x,z,k): the two by themselves, for foam that is drawn
//                                     The first of these from outside ends the waves that come by themselves: one that is seen and one that is heard are never two
//   snd.surge(x,z,k)                  a big body goes through the shallows      snd.slap(x,z,k)   a wave meets rock
//   snd.foot(x,z,run)                 a step; true if it was in water deep enough to wade. By itself it takes these out of ear.tell('footstep'), and leaves all others as they are (feet:false: not)
// Every number in LEVEL and ONCE is loudness in LUFS as it leaves the page. The rain of the painted town, which is right as it is, lies at -40 there.
import {held,list} from './unheard.js';
export const LEVEL={surf:-38,surf_edge:-40,slosh:-37,river:-40,pools:-43,jungle:-42,insects:-48,cave_surf:-40,cave_air:-46,beach_wind:-46,fall:-34};
// ref: metres at which it begins to fall off, far: where nothing is left, gap: seconds between two
const ONCE={run_up:{lufs:-34,ref:5,far:60,gap:.9},draw_back:{lufs:-38,ref:4,far:42,gap:.9},wade_slow:{lufs:-29,ref:4,far:30,gap:.12},wade_fast:{lufs:-26,ref:4,far:36,gap:.1},surge:{lufs:-27,ref:6,far:60,gap:.8},rock_slap:{lufs:-34,ref:6,far:60,gap:1.2},leaf_gust:{lufs:-38,ref:10,far:70,gap:4},sand_hiss:{lufs:-42,ref:4,far:36,gap:1.5},far_call:{lufs:-43,ref:60,far:400,gap:25},cave_drip:{lufs:-41,ref:3,far:28,gap:.4}};
const hyp=Math.hypot,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),R=Math.random,rnd=(a,b)=>a+(b-a)*R(),db=x=>10**(x/20),wait=(least,mean)=>least-Math.log(1-R())*mean;
export const ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
// ---- how far ----
const flat=p=>p.length>2?[p[0],p[2]]:p;
const along=(L,x,z)=>{let best=1e9;for(let i=1;i<L.length;i++){const [a,b]=L[i-1],[c,d]=L[i],l=(c-a)**2+(d-b)**2||1,k=cl(((x-a)*(c-a)+(z-b)*(d-b))/l);best=Math.min(best,hyp(x-a-(c-a)*k,z-b-(d-b)*k))}return best};
export const away=a=>{const L=(Array.isArray(a)?a:a?[a]:[]).map(q=>{if(typeof q==='function')return q;if(q.line){const l=q.line.map(flat);return(x,z)=>along(l,x,z)-(q.width??2)/2}const [X,Z]=flat(q.position??q.at),r=q.radius??q.r??3;return(x,z)=>hyp(x-X,z-Z)-r});return L.length?(x,z)=>L.reduce((m,f)=>Math.min(m,f(x,z)),99):()=>99};
const shoreOf=w=>{if(typeof w==='function')return w;if(!w?.line)return()=>99;const L=w.line.map(flat),side=(x,z)=>{let best=1e9,s=1;for(let i=1;i<L.length;i++){const [a,b]=L[i-1],[c,d]=L[i],l=(c-a)**2+(d-b)**2||1,k=cl(((x-a)*(c-a)+(z-b)*(d-b))/l),e=hyp(x-a-(c-a)*k,z-b-(d-b)*k);if(e<best-1e-6){best=e;s=Math.sign((x-a)*(d-b)-(z-b)*(c-a))||1}}return s},sea=side(...flat(w.sea));return(x,z)=>along(L,x,z)*(side(x,z)===sea?-1:1)};
/* ---- how loud: metres in, {name:[loudness as a factor on its file at 0 LUFS, treble in Hz]} out. Pure, so that it can be proved (tools/vista/shore-snd/place.mjs) ----
   sea: from the waterline, below 0 in it   river jungle rocks cave: from the edge of each, below 0 inside   depth: of the water he stands in   moves 0..1   wind, gust 0..1 */
export function mixOf({sea=99,river=99,jungle=99,rocks=99,cave=99,fall=99,depth=0,moves=0,wind=.4,gust=0}={}){
 const c=1-ss(-2,6,cave),out=Math.cos(c*Math.PI/2),ins=Math.sin(c*Math.PI/2)/* the two always make one whole */,leaves=1-ss(-7,3,jungle),s=Math.max(0,sea),r=Math.max(0,river),g=(n,k,cut)=>[db(LEVEL[n])*k,cut];
 return{
  surf:g('surf',out*(1-.4*leaves)/(1+(s/20)**1.5),(1000+13000*Math.exp(-s/24))*(1-.55*leaves)),
  surf_edge:g('surf_edge',out*(1-ss(.5,10,s))*(1-.5*ss(.3,.9,depth)),13000),
  slosh:g('slosh',ss(.1,.5,depth)*(.4+.6*moves),3200+2400*moves),
  river:g('river',out*(1-ss(18,36,r))/(1+(r/7)**2),2200+11000*Math.exp(-r/8)),
  pools:g('pools',out*(1-ss(0,13,rocks))*(1-ss(8,30,s)),12000),
  jungle:g('jungle',out*(1-ss(0,34,jungle))**1.4*db(-1+2*wind+5*gust),2400+9000*Math.exp(-Math.max(0,jungle)/14)),
  insects:g('insects',out*(1-ss(-3,15,jungle))*(1-.8*gust),15000),
  /* a waterfall: metres from its foot. 12 dB less at 30 m, and with every metre it loses more of its splash, until only the rush is left */fall:g('fall',falls(fall)*out,13000*Math.exp(-Math.max(0,fall-2)/13)+750),
  cave_surf:g('cave_surf',ins,2600),cave_air:g('cave_air',ins,1600),
  beach_wind:g('beach_wind',out*(1-.5*leaves)*db(-4+8*wind+6*gust),1800+2600*gust)}}
export const falls=d=>(1-ss(40,64,d))/(1+Math.max(0,d-2)/9.4);
const DIR=new URL('../snd/place/shore/',import.meta.url),QUIET=1.5e-4;
// its one recording lies with those of the green region, which has falls as well
export const FALL=()=>held('glade-fall')?[]:fetch(new URL('../snd/place/green/sounds.json',import.meta.url)).then(r=>r.json()).then(L=>L.filter(l=>l.group==='fall').map(l=>({...l,file:'../green/'+l.file})));
export class ShorePlaceSound{
 constructor(ear,{water,depth,areas={},volume=1,feet=true,calls=true,dir=DIR,mix=mixOf,once=ONCE,files}={}){this.ear=ear;this.K=once;this.how=mix;files??=()=>Promise.all([fetch(new URL('sounds.json',dir)).then(r=>r.json()),areas.fall?FALL():[]]).then(([a,b])=>[...a,...b]);this.volume=volume;this.calls=calls;this.sea=shoreOf(water);this.deep=depth||((x,z)=>Math.max(0,-this.sea(x,z)*.08));this.to={river:away(areas.river),jungle:away(areas.jungle),cave:away(areas.cave),rocks:away(areas.rocks),fall:away(areas.fall)};
  this.beds={};this.sets={};this.last={};this.bag={};this.live=new Set();this.n={};this.tick=0;this.moves=0;this.own=true;this.gone=false;this.due={wave:1,slap:3,leaf:4,hiss:3,call:rnd(20,60),drip:1};this.gust=0;
  this.ready=files().then(L=>Promise.all(list(L,'cave-drops').map(l=>fetch(new URL(l.file,dir)).then(r=>r.ok?r.arrayBuffer():Promise.reject(Error(r.status+' '+l.file))).then(raw=>{const q={...l,raw};if(l.loop)this.beds[l.group]=q;else(this.sets[l.group]??=[]).push(q)})))).then(()=>true).catch(e=>{console.warn('shore-place-snd: '+e.message);return false});
  if(feet&&ear.tell){const tell=ear.tell,L=this;this.untell=()=>{if(ear.tell===mine)ear.tell=tell};const mine=ear.tell=function(k,a,...o){if(k==='footstep'&&a?.pos&&!L.gone){const p=a.pos;if(L.foot(p[0]??p.x,p[2]??p.z,a.run??a.weight>1.1))return}return tell.call(this,k,a,...o)}}}
 dispose(){this.gone=true;this.untell?.();for(const s of this.live)try{s.stop()}catch{}for(const b of Object.values(this.beds))this.ends(b);const o=this.out;this.out=null;setTimeout(()=>o?.disconnect(),300)}
 // a desk of its own, on the page's one way out. Silent with the page's own switch
 join(){const c=this.ear.s.context;if(!c||this.out||!this.ear.s.out)return;this.c=c;this.out=c.createGain();this.out.gain.value=0;this.out.connect(this.ear.s.out)}
 decode(q){q.asks??=this.c.decodeAudioData(q.raw.slice(0)).then(b=>{q.buffer=b;q.idle=0}).catch(()=>console.warn('shore-place-snd: cannot be read: '+q.file))}

 /* ---- what runs on. A minute of it is 18 MB in memory: a bed is made ready when its place comes near, and let go when that is far behind ---- */
 bed(n,[g,cut],dt){const q=this.beds[n],c=this.c;if(!q)return;if(g<QUIET){if(q.src){q.gain.gain.setTargetAtTime(0,c.currentTime,.25);if((q.off_=(q.off_||0)+dt)>2.5)this.ends(q)}else if(q.buffer&&(q.idle+=dt)>40){q.buffer=null;q.asks=null}return}
  q.off_=q.idle=0;if(!q.buffer)return this.decode(q);if(!q.src){const s=q.src=c.createBufferSource(),f=q.lp=c.createBiquadFilter(),v=q.gain=c.createGain(),[a,b]=q.loop;s.buffer=q.buffer;s.loop=true;s.loopStart=a;s.loopEnd=b;f.type='lowpass';f.Q.value=.3;f.frequency.value=cut;v.gain.value=0;s.connect(f);f.connect(v);v.connect(this.out);s.start(0,a+R()*(b-a))}
  const T=c.currentTime;q.gain.gain.setTargetAtTime(g*db(-q.lufs),T,.35);q.lp.frequency.setTargetAtTime(cl(cut,200,18000),T,.35)}
 ends(q){if(!q.src)return;try{q.src.stop()}catch{}for(const x of [q.src,q.lp,q.gain])x.disconnect();q.src=null}

 /* ---- what happens once, at a place ---- */
 play(n,x,z,{k=1,rate=1,delay=0,y=0,vary=1.5}={}){const c=this.c,K=this.K[n],L=this.sets[n];if(!c||c.state!=='running'||!L||!(k>.01)||this.gone||this.live.size>=16)return null;const T=c.currentTime+delay;if(T-(this.last[n]??-99)<K.gap)return null;const p=this.p,d=hyp(x-p.x,y,z-p.z);if(d>=K.far)return null;
  /* every one of them is heard before one comes back */const bag=this.bag[n]??={left:[],was:null};if(!bag.left.length)bag.left=L.map((_,i)=>i).sort(()=>R()-.5);if(bag.left.at(-1)===bag.was&&bag.left.length>1)bag.left.unshift(bag.left.pop());const q=L[bag.left.at(-1)];if(!q.buffer){this.decode(q);return null}bag.was=bag.left.pop();this.last[n]=T;this.n[n]=(this.n[n]||0)+1;
  const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),o=c.createStereoPanner(),past=Math.max(0,d-K.ref);s.buffer=q.buffer;s.playbackRate.value=rate*rnd(.95,1.05);f.type='lowpass';f.Q.value=.3;f.frequency.value=Math.max(900,18000*Math.exp(-past/22));g.gain.value=db(K.lufs-q.lufs+rnd(-vary,vary))*k*K.ref/(K.ref+past)*(1-ss(K.far*.6,K.far,d));o.pan.value=cl(((x-p.x)*this.rx+(z-p.z)*this.rz)/(d+3),-1,1)*.8;
  s.connect(f);f.connect(g);g.connect(o);o.connect(this.out);this.live.add(s);s.onended=()=>{this.live.delete(s);for(const e of [s,f,g,o])e.disconnect()};s.start(T);return s}
 runUp(x,z,k=.7){this.own=false;return this.up(x,z,k)}drawBack(x,z,k=.7){this.own=false;return this.back(x,z,k)}
 wave(x,z,k=.7){this.own=false;return this.comes(x,z,k)}
 up(x,z,k,delay=0){return this.play('run_up',x,z,{k:(.45+.55*k)*this.open,rate:1.12-.2*k,delay})}
 back(x,z,k,delay=0){return this.play('draw_back',x,z,{k:(.45+.55*k)*this.open,rate:1.1-.16*k,delay})}
 comes(x,z,k){const s=this.up(x,z,k);if(s)this.back(x,z,k,s.buffer.duration/s.playbackRate.value*.62);return s}
 surge(x,z,k=1){return this.play('surge',x,z,{k:.4+.6*cl(k),rate:1.12-.2*cl(k)})}
 slap(x,z,k=.7){return this.play('rock_slap',x,z,{k:(.4+.6*k)*this.open,rate:1.1-.16*k})}
 foot(x,z,run=false){const d=this.deep(x,z);if(!(d>.12)||!this.p||!this.sets.wade_slow)return false;return!!this.play(run?'wade_fast':'wade_slow',x,z,{k:.5+.5*ss(.12,.55,d),rate:1.12-.16*ss(.15,.7,d)})}
 // the nearest point of the waterline, and one so many metres along it
 line(x,z,side=0){const w=this.sea,e=.5;for(let i=0;i<3;i++){const d=w(x,z);let a=(w(x+e,z)-w(x-e,z))/(2*e),b=(w(x,z+e)-w(x,z-e))/(2*e);const l=hyp(a,b)||1;a/=l;b/=l;if(i===0&&side){x-=b*side;z+=a*side;continue}x-=a*d;z-=b*d}return[x,z]}

 /* ---- one moment ---- */
 step(dt){if(this.gone||!(dt>=0))return;this.join();const c=this.c,E=this.ear,p=E.st?.listener??E.w?.subject?.p;if(!c||!p||!this.out)return;const was=this.p,right=E.st?.right;this.rx=right?.x??1;this.rz=right?.z??0;if(was&&dt>0){const v=hyp(p.x-was.x,p.z-was.z)/dt;this.moves+=(cl(v/3)-this.moves)*(1-Math.exp(-dt*4))}this.p={x:p.x,z:p.z};if((this.tick-=dt)>0)return;const T=.05-this.tick;this.tick=.05;
  const W=E.st?.wind,wind=cl(W?.strength??.4),gust=cl(W?.gust??0),x=p.x,z=p.z,A=this.at={sea:this.sea(x,z),river:this.to.river(x,z),jungle:this.to.jungle(x,z),cave:this.to.cave(x,z),rocks:this.to.rocks(x,z),fall:this.to.fall(x,z),depth:this.deep(x,z),moves:this.moves,wind,gust};this.open=Math.cos((1-ss(-2,6,A.cave))*Math.PI/2);
  this.out.gain.setTargetAtTime(E.off||globalThis.document?.hidden?0:this.volume,c.currentTime,.3);const M=this.mix=this.how(A);for(const n in M)this.bed(n,M[n],T);if(c.state!=='running'||!Object.keys(this.sets).length)return;
  /* made ready before they are wanted: all the short ones together are 30 MB */if(!this.warm){this.warm=true;for(const l of Object.values(this.sets))for(const q of l)this.decode(q)}
  const due=(k,on,least,mean)=>{if((this.due[k]-=T)>0)return false;this.due[k]=on?wait(least,mean):1;return on},near=(r0,r1)=>{const a=rnd(0,6.283),d=rnd(r0,r1);return[x+Math.sin(a)*d,z+Math.cos(a)*d]};/* a gust is heard in what it moves: leaves, or sand */const rises=gust>.35&&this.gust<=.35;this.gust=gust;this.lives(A,{x,z,gust,rises,due,near,T})}
 // what happens by itself round him: another country has other things (green-snd.js)
 lives(A,{x,z,gust,rises,due,near}){if(!this.sets.run_up)return;
  if(this.own&&due('wave',A.sea<45,2.2,2.6))this.comes(...this.line(x,z,rnd(-16,16)),rnd(.2,1));
  if(due('slap',A.rocks<30&&A.sea<40,2.5,4)){const q=this.line(x,z,rnd(-10,10));if(this.to.rocks(...q)<4)this.slap(...q,rnd(.3,1))}
  if(due('drip',A.cave<4,.7,2.2)){for(let i=0;i<5;i++){const q=near(1,7);if(this.to.cave(...q)<0){this.play('cave_drip',...q,{k:rnd(.3,1),y:2,vary:3});break}}}
  if((rises||due('leaf',A.jungle<40,9,14))&&A.jungle<50&&this.open>.2){const q=near(6,16);this.play('leaf_gust',...q,{k:(.5+.5*gust)*this.open*(1-ss(12,50,A.jungle))})}
  if(due('hiss',gust>.2&&A.sea>4&&A.jungle>2,2,5)){const q=near(2,8);this.play('sand_hiss',...q,{k:(.3+.7*gust)*this.open})}
  if(this.calls&&due('call',true,50,80)&&A.jungle<90&&this.open>.5){/* from behind the trees: down the way the jungle comes nearer */const e=2,J=this.to.jungle,a=J(x+e,z)-J(x-e,z),b=J(x,z+e)-J(x,z-e),l=hyp(a,b),w=l>.01?Math.atan2(-a,-b)+rnd(-.6,.6):rnd(0,6.283);this.play('far_call',x+Math.sin(w)*90,z+Math.cos(w)*90,{k:this.open})}}
}
